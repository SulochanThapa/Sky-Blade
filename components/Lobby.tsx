import React, { useState, useEffect } from 'react';
import { KITE_CONFIGS } from '../constants';
import { KiteType, KiteConfig } from '../types';
import { generateKiteLore } from '../services/geminiService';

interface LobbyProps {
  onStart: (name: string, type: KiteType) => void;
}

const Lobby: React.FC<LobbyProps> = ({ onStart }) => {
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState<KiteType>(KiteType.SPEEDSTER);
  const [lore, setLore] = useState<string>('');
  const [loadingLore, setLoadingLore] = useState(false);

  useEffect(() => {
    const fetchLore = async () => {
        setLoadingLore(true);
        const config = KITE_CONFIGS[selectedType];
        const text = await generateKiteLore(config.name);
        setLore(text);
        setLoadingLore(false);
    };
    fetchLore();
  }, [selectedType]);

  const handleStart = () => {
    const finalName = name.trim() || "Player1";
    onStart(finalName, selectedType);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-gradient-to-b from-sky-400 to-sky-200 p-4">
      <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-2xl p-8 max-w-4xl w-full flex flex-col md:flex-row gap-8 animate-float">
        
        {/* Left: Configuration */}
        <div className="flex-1 space-y-6">
          <h1 className="text-4xl font-black text-sky-800 tracking-tighter uppercase italic">Sky Blade</h1>
          <p className="text-gray-600 font-medium">Dominate the skies. Cut the strings.</p>
          
          <div className="space-y-2">
            <label className="block text-sm font-bold text-gray-700">Pilot Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your callsign..."
              className="w-full px-4 py-3 rounded-xl border-2 border-sky-100 focus:border-sky-500 focus:outline-none transition-colors text-lg"
              maxLength={12}
            />
          </div>

          <div className="space-y-4">
            <label className="block text-sm font-bold text-gray-700">Select Class</label>
            <div className="grid grid-cols-1 gap-3">
              {Object.values(KITE_CONFIGS).map((config) => (
                <button
                  key={config.type}
                  onClick={() => setSelectedType(config.type)}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    selectedType === config.type
                      ? 'border-sky-600 bg-sky-50 ring-2 ring-sky-200 shadow-lg scale-105'
                      : 'border-gray-200 hover:border-sky-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg text-gray-800">{config.name}</span>
                    {selectedType === config.type && <span className="text-sky-600">●</span>}
                  </div>
                  <div className="text-xs text-gray-500 mt-1 uppercase tracking-wide">{config.skillName}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleStart}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white font-bold py-4 rounded-xl shadow-lg transform transition-all hover:scale-105 active:scale-95 text-xl mt-4"
          >
            LAUNCH KITE
          </button>
        </div>

        {/* Right: Preview */}
        <div className="flex-1 bg-sky-50 rounded-xl border-2 border-sky-100 p-6 flex flex-col items-center justify-center relative overflow-hidden">
             {/* Decorative Background Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-sky-400 via-transparent to-transparent" />
            
            <div className="relative w-64 h-64 flex items-center justify-center mb-6">
                 {/* Kite Preview */}
                 <div 
                    className="relative transition-all duration-500"
                    style={{
                        width: KITE_CONFIGS[selectedType].width * 3,
                        height: KITE_CONFIGS[selectedType].height * 3,
                    }}
                 >
                    <div 
                        className="w-full h-full transform rotate-45 shadow-2xl"
                        style={{ backgroundColor: KITE_CONFIGS[selectedType].color }}
                    ></div>
                    {/* Tail */}
                    <div className="absolute top-full left-1/2 w-1 h-32 bg-white/50 -translate-x-1/2 origin-top animate-pulse"></div>
                 </div>
            </div>

            <div className="text-center space-y-2 relative z-10">
                <h3 className="text-2xl font-bold text-gray-800">{KITE_CONFIGS[selectedType].name}</h3>
                <p className="text-sm text-gray-500 min-h-[40px] px-4 italic">
                    {loadingLore ? "Consulting the archives..." : `"${lore}"`}
                </p>
                
                <div className="grid grid-cols-2 gap-4 mt-6 w-full text-sm">
                    <div className="bg-white p-2 rounded shadow-sm">
                        <div className="text-gray-400 text-xs">Speed</div>
                        <div className="font-bold text-gray-700">{(KITE_CONFIGS[selectedType].speed * 10).toFixed(0)}</div>
                    </div>
                    <div className="bg-white p-2 rounded shadow-sm">
                        <div className="text-gray-400 text-xs">Turn</div>
                        <div className="font-bold text-gray-700">{(KITE_CONFIGS[selectedType].turnSpeed * 100).toFixed(0)}</div>
                    </div>
                    <div className="bg-white p-2 rounded shadow-sm">
                        <div className="text-gray-400 text-xs">String</div>
                        <div className="font-bold text-gray-700">{KITE_CONFIGS[selectedType].stringLength}m</div>
                    </div>
                     <div className="bg-white p-2 rounded shadow-sm">
                        <div className="text-gray-400 text-xs">Ability</div>
                        <div className="font-bold text-sky-600">{KITE_CONFIGS[selectedType].skillName}</div>
                    </div>
                </div>
            </div>
        </div>
      </div>
      
      <div className="absolute bottom-4 text-sky-900/50 text-xs">
         Use Mouse to Steer • Hold Click/Space to Boost • Cut Enemy Strings
      </div>
    </div>
  );
};

export default Lobby;