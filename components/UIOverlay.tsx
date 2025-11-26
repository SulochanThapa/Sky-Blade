import React, { useEffect, useState } from 'react';
import { GameEvent, LeaderboardEntry } from '../types';

interface UIOverlayProps {
  boost: number;
  aliveCount: number;
  leaderboard: LeaderboardEntry[];
  events: GameEvent[];
  aiCommentary: string;
  skill?: {
      name: string;
      cooldown: number;
      maxCooldown: number;
      active: boolean;
  };
}

const UIOverlay: React.FC<UIOverlayProps> = ({ boost, aliveCount, leaderboard, events, aiCommentary, skill }) => {
  const [recentEvents, setRecentEvents] = useState<GameEvent[]>([]);

  useEffect(() => {
    // Keep only last 5 events
    setRecentEvents(events.slice(-5));
  }, [events]);

  return (
    <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
      
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        <div className="bg-black/40 text-white px-4 py-2 rounded-lg backdrop-blur-sm">
           <span className="text-gray-300 text-sm uppercase">Alive</span>
           <div className="text-3xl font-bold">{aliveCount}</div>
        </div>

        <div className="bg-black/40 text-white p-4 rounded-lg backdrop-blur-sm min-w-[200px]">
          <h3 className="text-xs font-bold uppercase text-gray-400 mb-2">Leaderboard</h3>
          {leaderboard.map((entry, i) => (
            <div key={i} className="flex justify-between text-sm mb-1">
              <span className={entry.alive ? 'text-white' : 'text-red-400 line-through'}>
                {i+1}. {entry.name}
              </span>
              <span className="font-mono text-yellow-400">{entry.kills}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Kill Feed (Left) */}
      <div className="absolute top-24 left-4 w-64 space-y-2">
        {recentEvents.filter(e => e.type === 'KILL').map((e, i) => (
           <div key={e.timestamp + i} className="bg-red-900/60 text-white px-3 py-1 rounded text-sm animate-pulse border-l-4 border-red-500">
             {e.message}
           </div>
        ))}
         {recentEvents.filter(e => e.type === 'SKILL').map((e, i) => (
           <div key={e.timestamp + i} className="bg-blue-900/60 text-white px-3 py-1 rounded text-sm border-l-4 border-blue-500">
             {e.message}
           </div>
        ))}
      </div>

      {/* Bottom Area */}
      <div className="flex flex-col items-center space-y-4">
        
        {/* AI Commentary Box */}
        {aiCommentary && (
            <div className="bg-gradient-to-r from-sky-900/80 to-purple-900/80 text-white p-3 rounded-xl border border-white/20 max-w-lg text-center backdrop-blur-md shadow-lg transition-all duration-500">
                <div className="text-xs font-bold text-sky-300 uppercase mb-1 tracking-widest">AI Caster</div>
                <div className="italic font-serif text-lg">"{aiCommentary}"</div>
            </div>
        )}

        {/* Action Bar */}
        <div className="flex items-end gap-6 pb-4">
            
            {/* Boost Meter */}
            <div className="flex flex-col items-center">
                <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden border border-white/20 mb-1">
                    <div 
                        className="h-full bg-yellow-400 transition-all duration-100 ease-out"
                        style={{ width: `${boost}%` }}
                    />
                </div>
                <div className="text-white text-[10px] uppercase tracking-widest font-bold shadow-black drop-shadow-md">
                    Boost [Space]
                </div>
            </div>

            {/* Skill Button */}
            {skill && (
                <div className="flex flex-col items-center">
                    <div className={`relative w-16 h-16 rounded-full border-4 flex items-center justify-center transition-all ${
                        skill.active ? 'border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.6)]' : 
                        skill.cooldown > 0 ? 'border-gray-600 bg-gray-800' : 'border-white bg-sky-900'
                    }`}>
                        
                        {/* Cooldown Overlay */}
                        {skill.cooldown > 0 && !skill.active && (
                            <div 
                                className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center text-white font-mono text-xl"
                            >
                                {Math.ceil(skill.cooldown / 60)}
                            </div>
                        )}
                        
                        {/* Icon placeholder (First Letter) */}
                        <span className={`text-2xl font-black ${skill.active ? 'text-white animate-pulse' : 'text-gray-200'}`}>
                            {skill.name[0]}
                        </span>
                        
                        {/* Key Hint */}
                        <div className="absolute -top-2 -right-2 bg-white text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center border border-gray-400">
                            E
                        </div>
                    </div>
                    <div className="text-white text-[10px] uppercase tracking-widest font-bold mt-1 shadow-black drop-shadow-md text-center">
                        {skill.name}
                    </div>
                </div>
            )}

        </div>
      </div>

    </div>
  );
};

export default UIOverlay;