import React, { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { Scenario } from '../types';
import { arrayBufferToBase64, base64ToUint8Array, decodeAudioData, float32ToInt16 } from '../services/audioUtils';
import AudioVisualizer from './AudioVisualizer';
import { ArrowLeft, Mic, Square, User, Bot, Loader2, Sparkles } from 'lucide-react';

interface LiveSessionProps {
  scenario: Scenario;
  audioContext: AudioContext | null;
  onExit: () => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isFirst?: boolean;
  rank?: string;
  analysis?: string;
}

const LiveSession: React.FC<LiveSessionProps> = ({ scenario, audioContext, onExit }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isMicOn, setIsMicOn] = useState(false);
  // Initialize with the predetermined question immediately
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-0',
      role: 'model',
      text: scenario.initialQuestion,
      timestamp: Date.now(),
      isFirst: true
    }
  ]);
  const [error, setError] = useState<string | null>(null);
  
  // Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const inputAnalyserRef = useRef<AnalyserNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const micStateRef = useRef(isMicOn);
  
  // Logic refs
  const currentInputTransRef = useRef("");
  const currentOutputTransRef = useRef("");
  const isFirstTurnRef = useRef(true); // Track if it's the initial auto-greeting

  useEffect(() => { micStateRef.current = isMicOn; }, [isMicOn]);

  // Auto-scroll to bottom of chat
  useLayoutEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isConnected]);

  // Helper to parse rank and analysis from raw text
  const parseModelMessage = (rawText: string) => {
    // Regex to find [RANK: X] and [ANALYSIS: ...]
    // We use [\s\S] to match across newlines if necessary
    const rankMatch = rawText.match(/\[RANK:\s*([A-S])\]/i);
    const analysisMatch = rawText.match(/\[ANALYSIS:\s*([\s\S]*?)\]/i);

    const rank = rankMatch ? rankMatch[1] : undefined;
    const analysis = analysisMatch ? analysisMatch[1] : undefined;

    // Clean the tags from the spoken text
    // We replace the matched blocks with empty string
    let spokenText = rawText
        .replace(/\[RANK:\s*[A-S]\]/i, '')
        .replace(/\[ANALYSIS:\s*[\s\S]*?\]/i, '')
        .trim();

    return { rank, analysis, spokenText };
  };

  useEffect(() => {
    let mounted = true;
    let stream: MediaStream | null = null;
    let inputCtx: AudioContext | null = null;
    let processor: ScriptProcessorNode | null = null;
    
    // We use the passed audioContext for output to ensure it's "unlocked" by user interaction
    audioContextRef.current = audioContext;

    const initSession = async () => {
      try {
        if (!process.env.API_KEY) {
            throw new Error("API_KEY not found in environment.");
        }

        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // 1. Setup Audio Contexts
        // Fallback if prop is null (shouldn't happen with updated App.tsx)
        let ctx = audioContextRef.current;
        if (!ctx) {
             const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
             ctx = new AudioContextClass({ sampleRate: 24000 });
             audioContextRef.current = ctx;
        }
        
        if (ctx.state === 'suspended') {
            await ctx.resume().catch(e => console.warn("Auto-resume failed", e));
        }
        
        const outAnalyser = ctx.createAnalyser();
        outAnalyser.fftSize = 256; 
        outputAnalyserRef.current = outAnalyser;
        
        // 2. Setup Input Stream
        stream = await navigator.mediaDevices.getUserMedia({ audio: {
            sampleRate: 16000,
            channelCount: 1,
            echoCancellation: true,
            autoGainControl: true,
            noiseSuppression: true
        } });

        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        inputCtx = new AudioContextClass({ sampleRate: 16000 });
        const source = inputCtx.createMediaStreamSource(stream);
        const inAnalyser = inputCtx.createAnalyser();
        inAnalyser.fftSize = 256;
        inputAnalyserRef.current = inAnalyser;
        
        processor = inputCtx.createScriptProcessor(4096, 1, 1);
        
        source.connect(inAnalyser);
        inAnalyser.connect(processor);
        processor.connect(inputCtx.destination);

        // 3. Connect to Gemini Live
        const sessionPromise = ai.live.connect({
          model: 'gemini-2.5-flash-native-audio-preview-09-2025',
          callbacks: {
            onopen: () => {
              console.log('Gemini Live Connected');
              if (mounted) setIsConnected(true);
            },
            onmessage: async (message: LiveServerMessage) => {
               if (!mounted) return;

               // 1. Handle Transcriptions
               const inputTrans = message.serverContent?.inputTranscription;
               const outputTrans = message.serverContent?.outputTranscription;

               if (inputTrans) {
                 currentInputTransRef.current += inputTrans.text;
                 updateLastMessage('user', currentInputTransRef.current);
                 
                 // SAFETY LOCK: If the user is speaking, the first turn (greeting) is definitely over.
                 if (isFirstTurnRef.current) {
                     isFirstTurnRef.current = false;
                 }
               }

               if (outputTrans) {
                 // For the first turn, we don't stream the text because we pre-filled it.
                 // We only play the audio.
                 if (!isFirstTurnRef.current) {
                    currentOutputTransRef.current += outputTrans.text;
                    const { rank, analysis, spokenText } = parseModelMessage(currentOutputTransRef.current);
                    updateLastMessage('model', spokenText, rank, analysis);
                 }
               }

               // Handle Turn Complete (Reset accumulators)
               if (message.serverContent?.turnComplete) {
                  currentInputTransRef.current = "";
                  currentOutputTransRef.current = "";
                  
                  if (isFirstTurnRef.current) {
                      isFirstTurnRef.current = false;
                  }
               }

               // 2. Handle Audio Output
               const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
               if (base64Audio && audioContextRef.current) {
                 const ctx = audioContextRef.current;
                 const audioData = base64ToUint8Array(base64Audio);
                 const audioBuffer = await decodeAudioData(audioData, ctx, 24000, 1);
                 
                 const source = ctx.createBufferSource();
                 source.buffer = audioBuffer;
                 source.connect(outAnalyser); 
                 outAnalyser.connect(ctx.destination);
                 
                 const now = ctx.currentTime;
                 // Ensure next start time is at least now
                 if (nextStartTimeRef.current < now) {
                     nextStartTimeRef.current = now;
                 }
                 
                 source.start(nextStartTimeRef.current);
                 nextStartTimeRef.current += audioBuffer.duration;
                 
                 sourcesRef.current.add(source);
                 source.onended = () => sourcesRef.current.delete(source);
               }

               // 3. Handle Interruption
               if (message.serverContent?.interrupted) {
                 sourcesRef.current.forEach(s => {
                    try { s.stop(); } catch(e){}
                 });
                 sourcesRef.current.clear();
                 nextStartTimeRef.current = 0;
                 currentOutputTransRef.current = ""; 
                 isFirstTurnRef.current = false; // Reset lock if interrupted
               }
            },
            onclose: () => {
               if (mounted) setIsConnected(false);
            },
            onerror: (e) => {
                console.error("Session error", e);
                if (mounted) setError("Connection error. Please try again.");
            }
          },
          config: {
            responseModalities: [Modality.AUDIO],
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
            },
            systemInstruction: `You are an advanced English Tutor AI. 
            Scenario: "${scenario.title}" (${scenario.titleJa}).

            PROTOCOL:
            1. FIRST TURN: The system will send you a prompt to read a specific opening line. You MUST read that line exactly. Do NOT output analysis for the first turn.
            
            2. SUBSEQUENT TURNS:
               - First, analyze the user's input.
               - Output a block EXACTLY like this: [RANK: X] [ANALYSIS: ...Japanese analysis...]
               - RANK options: S, A, B, C, D (S is native level, D is beginner).
               - ANALYSIS: Provide brief, constructive feedback in Japanese.
               - THEN, provide your natural conversational response in English.
               - Do NOT read the bracketed tags aloud. (Try to be silent for the tags).

            Example Output:
            [RANK: B] [ANALYSIS: 文法は正しいですが、"I want"よりも"I'd like"の方が丁寧です。] That sounds wonderful! I'd be happy to help you with that.
            
            Keep the conversation moving naturally.`,
          }
        });
        
        sessionPromiseRef.current = sessionPromise;
        
        // Trigger the AI to start speaking immediately
        // We use a stronger prompt to ensure it reads the text verbatim
        sessionPromise.then(session => {
             session.sendRealtimeInput({
                 clientContent: {
                     turns: [{
                         role: 'user',
                         parts: [{ text: `[SYSTEM_INSTRUCTION: The user has joined. IMMEDIATELY read the following line aloud to them with a natural tone, do not add any other words, do not add analysis]: "${scenario.initialQuestion}"` }]
                     }],
                     turnComplete: true
                 }
             });
        });

        // 4. Send Audio Input
        processor.onaudioprocess = (e) => {
            if (!micStateRef.current) return;
            
            const inputData = e.inputBuffer.getChannelData(0);
            const int16Data = float32ToInt16(inputData);
            const base64Data = arrayBufferToBase64(int16Data.buffer);

            sessionPromise.then(session => {
                session.sendRealtimeInput({
                    media: {
                        mimeType: 'audio/pcm;rate=16000',
                        data: base64Data
                    }
                });
            });
        };

      } catch (err: any) {
        console.error(err);
        if (mounted) setError(err.message || "Failed to initialize session");
      }
    };

    initSession();

    return () => {
      mounted = false;
      if (sessionPromiseRef.current) {
          sessionPromiseRef.current.then(session => session.close());
      }
      
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (processor) processor.disconnect();
      if (inputCtx) inputCtx.close();
      // Note: We do not close audioContextRef.current (output) here as it is owned by App.tsx
    };
  }, [scenario, audioContext]); // Re-run if context changes (unlikely)

  const updateLastMessage = (role: 'user' | 'model', text: string, rank?: string, analysis?: string) => {
    setMessages(prev => {
      const lastMsg = prev[prev.length - 1];
      if (lastMsg && lastMsg.role === role) {
        const newMsgs = [...prev];
        newMsgs[newMsgs.length - 1] = { ...lastMsg, text, rank, analysis };
        return newMsgs;
      } else {
        const isFirst = role === 'model' && prev.filter(m => m.role === 'model').length === 0;
        return [...prev, { id: Date.now().toString(), role, text, timestamp: Date.now(), isFirst, rank, analysis }];
      }
    });
  };

  const toggleMic = () => {
     setIsMicOn(prev => !prev);
     // Ensure context is running when user interacts
     if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
         audioContextRef.current.resume();
     }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-black relative overflow-hidden font-rajdhani">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-900 via-black to-black opacity-80 z-0 pointer-events-none"></div>

      {/* Header */}
      <div className="relative z-20 flex items-center justify-between p-4 bg-black/60 backdrop-blur-md border-b border-white/10 shrink-0 shadow-lg">
        <button onClick={onExit} className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 group p-2">
           <div className="p-1.5 rounded-full border border-slate-700 group-hover:border-red-500 group-hover:bg-red-900/20 transition-all">
             <ArrowLeft size={16} />
           </div>
           <div className="flex flex-col items-start leading-none">
             <span className="font-orbitron text-xs font-bold tracking-wider">EXIT</span>
             <span className="text-[9px] text-slate-500 hidden sm:inline">END SCENARIO</span>
           </div>
        </button>
        
        <div className="text-center flex flex-col items-center flex-1 mx-4">
            <h2 className="text-cyan-400 font-bold tracking-widest text-sm md:text-lg font-orbitron truncate max-w-[200px] md:max-w-md">{scenario.title}</h2>
            <p className="text-slate-500 text-[10px] md:text-xs tracking-wider">{scenario.titleJa}</p>
        </div>

        {/* Visualizer Mini */}
        <div className="w-16 h-8 md:w-24 opacity-60">
           <AudioVisualizer analyser={outputAnalyserRef.current} isActive={true} />
        </div>
      </div>

      {/* Chat Area (Scrollable) */}
      <div className="relative z-10 flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-6 space-y-6 scroll-smooth" ref={chatContainerRef}>
         
         {messages.map((msg, idx) => {
             const isModel = msg.role === 'model';
             
             return (
                 <div key={idx} className={`flex w-full flex-col ${!isModel ? 'items-end' : 'items-start'} animate-[fadeIn_0.3s_ease-out]`}>
                     
                     {/* ANALYSIS CARD (Only for Model, if data exists) */}
                     {isModel && msg.analysis && (
                       <div className="mb-2 ml-10 md:ml-12 max-w-[90%] md:max-w-[70%] animate-[fadeIn_0.5s_ease-out]">
                          <div className="border border-emerald-500/30 bg-black/90 rounded-sm p-3 relative overflow-hidden group">
                             {/* Decorative corners */}
                             <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-emerald-500"></div>
                             <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-emerald-500"></div>
                             <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-emerald-500"></div>
                             <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-emerald-500"></div>
                             
                             <div className="flex items-center gap-2 mb-2 border-b border-emerald-500/20 pb-1">
                                <Sparkles size={12} className="text-emerald-400" />
                                <span className="text-emerald-400 font-orbitron text-xs tracking-widest">RANK: {msg.rank || 'N/A'}</span>
                             </div>
                             
                             <div>
                                <h4 className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">ANALYSIS / 分析:</h4>
                                <p className="text-xs md:text-sm text-emerald-100/90 font-sans leading-relaxed">
                                  {msg.analysis}
                                </p>
                             </div>
                          </div>
                       </div>
                     )}

                     <div className={`flex max-w-[90%] md:max-w-[85%] gap-3 ${!isModel ? 'flex-row-reverse' : 'flex-row'}`}>
                         {/* Avatar */}
                         <div className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 border shadow-[0_0_15px_rgba(0,0,0,0.6)] mt-1 ${
                             !isModel 
                             ? 'bg-gradient-to-br from-cyan-900 to-slate-900 border-cyan-500/50 text-cyan-400' 
                             : 'bg-gradient-to-br from-purple-900 to-slate-900 border-purple-500/50 text-purple-400'
                         }`}>
                             {!isModel ? <User size={16} /> : <Bot size={16} />}
                         </div>
                         
                         <div className="flex flex-col gap-2 w-full">
                            {/* User Bubble */}
                            {!isModel && (
                                <div className="relative p-3 md:p-4 rounded-2xl border backdrop-blur-md shadow-lg transition-all bg-cyan-950/40 border-cyan-500/20 text-cyan-100 rounded-tr-none">
                                    <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            )}

                            {/* Model Bubble */}
                            {isModel && (
                                <div className="relative p-3 md:p-4 rounded-2xl rounded-tl-none border backdrop-blur-md shadow-lg transition-all bg-slate-900/60 border-white/10 text-slate-200">
                                    <p className="text-sm md:text-base leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                                </div>
                            )}
                         </div>
                     </div>
                 </div>
             );
         })}
         
         {/* Typing Indicator if Mic is On */}
         {isMicOn && (
            <div className="flex w-full justify-end animate-pulse">
                 <div className="flex items-center gap-2 text-cyan-500/50 text-xs mr-12">
                     <span>Listening</span>
                     <div className="flex gap-1">
                        <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0s'}}></div>
                        <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-1 h-1 bg-cyan-500 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></div>
                     </div>
                 </div>
            </div>
         )}
         
         <div className="h-4" /> {/* Spacer */}
      </div>

      {/* Controls Footer (Fixed) */}
      <div className="relative z-20 p-4 bg-gradient-to-t from-black via-black/95 to-transparent pt-12 shrink-0">
         <div className="max-w-2xl mx-auto flex flex-col items-center gap-4">
             
             {/* Dynamic Instruction Text */}
             <div className="h-6 text-center flex flex-col justify-center">
                 {!isConnected ? (
                    <span className="text-cyan-600/50 text-xs font-orbitron tracking-[0.2em] animate-pulse">
                        ESTABLISHING NEURAL LINK...
                    </span>
                 ) : isMicOn ? (
                     <span className="text-red-400 text-xs font-orbitron tracking-[0.2em] animate-pulse flex items-center gap-2 justify-center drop-shadow-[0_0_5px_rgba(248,113,113,0.5)]">
                         LISTENING // 話してください
                     </span>
                 ) : (
                     <div className="flex flex-col items-center">
                        <span className="text-cyan-600/80 text-xs font-orbitron tracking-[0.2em]">
                            PUSH TO TALK // マイクを押して会話
                        </span>
                     </div>
                 )}
             </div>

             {/* Main Action Button */}
             <div className="flex items-center gap-6 w-full justify-center pb-2">
                 <button 
                    onClick={toggleMic}
                    disabled={!isConnected}
                    className={`
                        relative group flex items-center justify-center w-20 h-20 md:w-24 md:h-24 rounded-full border-2 transition-all duration-300
                        ${!isConnected ? 'opacity-50 cursor-not-allowed border-slate-700 bg-slate-900' : ''}
                        ${isMicOn 
                            ? 'bg-red-500/10 border-red-500 shadow-[0_0_40px_rgba(239,68,68,0.3)] scale-110' 
                            : 'bg-cyan-500/5 border-cyan-500/50 hover:bg-cyan-500/10 hover:border-cyan-400 hover:scale-105 shadow-[0_0_20px_rgba(34,211,238,0.1)]'
                        }
                    `}
                 >
                    {/* Ring Animations */}
                    {isMicOn && (
                        <>
                            <div className="absolute inset-0 rounded-full border border-red-500 animate-[ping_2s_infinite] opacity-30"></div>
                            <div className="absolute inset-[-4px] rounded-full border border-red-500/50 animate-[pulse_1.5s_infinite]"></div>
                        </>
                    )}
                    
                    {isMicOn ? (
                        <div className="flex flex-col items-center gap-1">
                            <Square size={24} className="text-red-500 fill-current drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" />
                            <span className="text-[9px] font-bold text-red-400 tracking-wider">STOP</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-1">
                            {/* Show Loader if not connected, else Mic */}
                            {!isConnected ? (
                                <Loader2 size={32} className="text-cyan-800 animate-spin" />
                            ) : (
                                <Mic size={32} className="text-cyan-400 group-hover:text-cyan-200 transition-colors drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                            )}
                        </div>
                    )}
                 </button>
             </div>
         </div>
      </div>

      {error && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
            <div className="bg-red-950/90 border border-red-500 p-8 rounded-xl text-center max-w-sm m-4 shadow-[0_0_50px_rgba(220,38,38,0.3)]">
               <div className="mb-4 text-red-400 flex justify-center"><AlertTriangleIcon size={40} /></div>
               <h3 className="text-xl font-bold mb-2 text-white font-orbitron">LINK FAILED</h3>
               <p className="mb-6 text-red-200 text-sm">{error}</p>
               <button onClick={onExit} className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-bold transition-colors w-full uppercase tracking-widest text-sm">
                   Return to Base
               </button>
            </div>
        </div>
      )}
    </div>
  );
};

// Helper icon
const AlertTriangleIcon = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
    </svg>
);

export default LiveSession;