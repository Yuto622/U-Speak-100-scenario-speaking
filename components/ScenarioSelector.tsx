import React, { useState } from 'react';
import { SCENARIOS, SCENARIO_CATEGORIES } from '../constants';
import { Scenario } from '../types';
import { 
  Plane, Briefcase, Users, Utensils, ShoppingBag, 
  HeartPulse, AlertTriangle, Heart, UserCheck, MessageCircle,
  Sparkles, Plus, X
} from 'lucide-react';

interface ScenarioSelectorProps {
  onSelect: (scenario: Scenario) => void;
}

const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({ onSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customTopic, setCustomTopic] = useState("");
  const [customQuestion, setCustomQuestion] = useState("");

  const filteredScenarios = selectedCategory === "All" 
    ? SCENARIOS 
    : SCENARIOS.filter(s => s.category === selectedCategory);

  const getIcon = (category: string) => {
    switch(category) {
      case 'Travel': return <Plane size={40} />;
      case 'Business': return <Briefcase size={40} />;
      case 'Social': return <Users size={40} />;
      case 'Dining': return <Utensils size={40} />;
      case 'Shopping': return <ShoppingBag size={40} />;
      case 'Health': return <HeartPulse size={40} />;
      case 'Emergency': return <AlertTriangle size={40} />;
      case 'Romance': return <Heart size={40} />;
      case 'Job Interview': return <UserCheck size={40} />;
      case 'Debate': return <MessageCircle size={40} />;
      case 'Custom': return <Sparkles size={40} />;
      default: return <MessageCircle size={40} />;
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopic.trim()) return;

    const newScenario: Scenario = {
      id: `custom-${Date.now()}`,
      category: 'Custom',
      title: customTopic,
      titleJa: 'カスタムシナリオ',
      initialQuestion: customQuestion.trim() || `I am ready to practice conversation about ${customTopic}. Shall we start?`,
      prompt: `Roleplay a scenario about ${customTopic}. You are the tutor/counterpart. Keep it engaging.`,
      icon: 'Custom'
    };

    onSelect(newScenario);
  };

  return (
    <div className="w-full h-full flex flex-col p-4 md:p-8 animate-[fadeIn_1s_ease-in] pb-32">
      <header className="mb-8 text-center pt-8">
        <h1 className="text-4xl md:text-6xl font-orbitron font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-600 neon-text">
          SELECT SIMULATION
        </h1>
        <p className="text-slate-400 mt-2 font-rajdhani text-lg md:text-xl">
          Choose a scenario to begin neural link.<br/>
          <span className="text-sm opacity-70">シナリオを選択して英会話を開始します</span>
        </p>
      </header>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-2 mb-8 sticky top-0 bg-black/80 backdrop-blur-md py-4 z-30 border-b border-white/10 -mx-4 px-4 shadow-2xl">
        <button
           onClick={() => setSelectedCategory("All")}
           className={`px-4 py-2 rounded-full border transition-all text-sm font-bold tracking-wider ${selectedCategory === "All" ? "bg-cyan-500/20 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.3)]" : "border-slate-700 text-slate-500 hover:border-slate-500"}`}
        >
          ALL
        </button>
        {SCENARIO_CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-full border transition-all text-sm font-bold tracking-wider ${selectedCategory === cat ? "bg-cyan-500/20 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.3)]" : "border-slate-700 text-slate-500 hover:border-slate-500"}`}
          >
            {cat.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 max-w-7xl mx-auto w-full">
        {filteredScenarios.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => onSelect(scenario)}
            className="group relative overflow-hidden bg-slate-900/40 border border-white/10 p-6 rounded-xl hover:border-cyan-400/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,255,255,0.15)] flex flex-col items-center justify-between text-center min-h-[200px]"
          >
             <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
             
             <div className="mt-2 text-slate-600 group-hover:text-cyan-400 transition-colors duration-500 transform group-hover:scale-110 group-hover:-rotate-3">
               {getIcon(scenario.category)}
             </div>

             <div className="flex flex-col gap-2 z-10 w-full">
               <h3 className="font-bold text-slate-200 group-hover:text-white text-base md:text-lg leading-tight">
                 {scenario.title}
               </h3>
               <p className="text-cyan-400/80 text-xs md:text-sm font-sans font-medium">
                 {scenario.titleJa}
               </p>
             </div>

             <span className="text-[10px] text-slate-600 mt-2 uppercase tracking-widest group-hover:text-cyan-200/50 border-t border-white/5 pt-2 w-full">
               {scenario.category}
             </span>
          </button>
        ))}
      </div>

      {/* Fixed Bottom Button */}
      <div className="fixed bottom-0 left-0 w-full p-6 z-40 bg-gradient-to-t from-black via-black/95 to-transparent flex justify-center pointer-events-none">
        <button
          onClick={() => setShowCustomModal(true)}
          className="pointer-events-auto flex items-center gap-3 px-8 py-4 bg-cyan-950/80 border border-cyan-500/50 hover:border-cyan-400 hover:bg-cyan-900 rounded-full text-cyan-400 hover:text-cyan-200 shadow-[0_0_20px_rgba(34,211,238,0.2)] transition-all hover:scale-105 group backdrop-blur-md"
        >
          <div className="p-1 rounded-full border border-cyan-500/30 group-hover:border-cyan-400 group-hover:rotate-90 transition-transform duration-500">
             <Plus size={20} />
          </div>
          <div className="flex flex-col items-start leading-none">
             <span className="font-orbitron font-bold tracking-widest text-lg">CREATE CUSTOM SCENARIO</span>
             <span className="text-[10px] opacity-70">好きなシナリオを作成</span>
          </div>
        </button>
      </div>

      {/* Custom Modal */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-slate-900 border border-cyan-500/30 w-full max-w-lg rounded-2xl p-6 shadow-[0_0_50px_rgba(34,211,238,0.15)] relative">
            <button 
              onClick={() => setShowCustomModal(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors"
            >
              <X size={24} />
            </button>

            <h2 className="text-2xl font-orbitron font-bold text-white mb-1 flex items-center gap-2">
              <Sparkles className="text-cyan-400" />
              CUSTOM SCENARIO
            </h2>
            <p className="text-slate-400 text-sm mb-6">Create your own conversation simulation.</p>

            <form onSubmit={handleCustomSubmit} className="space-y-4">
              <div>
                <label className="block text-cyan-400 text-xs font-bold tracking-widest mb-2 uppercase">Topic / Situation (English)</label>
                <input 
                  type="text" 
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  placeholder="e.g., Discussing Quantum Physics, Returning a defective robot..."
                  className="w-full bg-black/50 border border-slate-700 rounded-lg p-3 text-white focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-all placeholder:text-slate-600"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-cyan-400 text-xs font-bold tracking-widest mb-2 uppercase">First AI Question (Optional)</label>
                <textarea 
                  value={customQuestion}
                  onChange={(e) => setCustomQuestion(e.target.value)}
                  placeholder="e.g., Hello! What do you think about the theory of relativity?"
                  className="w-full bg-black/50 border border-slate-700 rounded-lg p-3 text-white focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400 transition-all placeholder:text-slate-600 h-24 resize-none"
                />
                <p className="text-[10px] text-slate-500 mt-1">Leave empty to auto-generate.</p>
              </div>

              <div className="pt-4">
                <button 
                  type="submit"
                  disabled={!customTopic.trim()}
                  className={`w-full py-4 rounded-lg font-orbitron font-bold tracking-widest transition-all ${
                    customTopic.trim() 
                    ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_20px_rgba(8,145,178,0.4)]' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  INITIALIZE SIMULATION
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioSelector;