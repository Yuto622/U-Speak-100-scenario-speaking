import React, { useState } from 'react';
import ScenarioSelector from './components/ScenarioSelector';
import LiveSession from './components/LiveSession';
import { AppState, Scenario } from './types';

const App: React.FC = () => {
  // Start directly at Scenario Selection
  const [appState, setAppState] = useState<AppState>(AppState.SELECT_SCENARIO);
  const [currentScenario, setCurrentScenario] = useState<Scenario | null>(null);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const handleScenarioSelect = async (scenario: Scenario) => {
    // Create and resume AudioContext immediately on user interaction (Click)
    // This unlocks the audio engine on browsers like iOS Safari / Chrome
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass({ sampleRate: 24000 });
      await ctx.resume();
      setAudioContext(ctx);
    } catch (error) {
      console.error("Failed to initialize AudioContext:", error);
    }

    setCurrentScenario(scenario);
    setAppState(AppState.CONVERSATION);
  };

  const handleExitSession = () => {
    // Cleanup audio context when exiting to menu
    if (audioContext) {
      audioContext.close();
      setAudioContext(null);
    }
    setCurrentScenario(null);
    setAppState(AppState.SELECT_SCENARIO);
  };

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative font-rajdhani selection:bg-cyan-500 selection:text-black flex flex-col">
      {/* Background Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none" 
           style={{
             backgroundImage: `linear-gradient(rgba(0, 255, 255, 0.03) 1px, transparent 1px), 
                             linear-gradient(90deg, rgba(0, 255, 255, 0.03) 1px, transparent 1px)`,
             backgroundSize: '40px 40px'
           }}>
      </div>
      
      {/* Vignette */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[radial-gradient(transparent_0%,_#000000_100%)]"></div>

      <main className="relative z-10 w-full flex-1 flex flex-col">
        {/* Navigation / Logo Area */}
         <div className={`fixed top-0 left-0 p-4 z-50 pointer-events-none ${appState === AppState.CONVERSATION ? 'hidden' : ''}`}>
            <span className="font-orbitron font-bold text-xl text-white">U-SPEAK <span className="text-cyan-400">//</span></span>
         </div>

        {appState === AppState.SELECT_SCENARIO && (
          <div className="pt-16 min-h-screen">
            <ScenarioSelector onSelect={handleScenarioSelect} />
          </div>
        )}

        {appState === AppState.CONVERSATION && currentScenario && (
          <div className="h-full flex-1">
            <LiveSession 
              scenario={currentScenario} 
              audioContext={audioContext}
              onExit={handleExitSession} 
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default App;