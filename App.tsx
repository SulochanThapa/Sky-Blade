import React, { useState, useEffect } from 'react';
import Lobby from './components/Lobby';
import GameCanvas from './components/GameCanvas';
import UIOverlay from './components/UIOverlay';
import { GamePhase, KiteType, GameEvent } from './types';
import { generateBattleCommentary } from './services/geminiService';

export default function App() {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.LOBBY);
  const [playerName, setPlayerName] = useState('Player');
  const [playerType, setPlayerType] = useState<KiteType>(KiteType.SPEEDSTER);
  const [gameStats, setGameStats] = useState({ kills: 0, rank: 0 });
  
  // HUD State
  const [hudStats, setHudStats] = useState<{
      health: number;
      boost: number;
      leaderboard: any[];
      aliveCount: number;
      skill?: { name: string, cooldown: number, maxCooldown: number, active: boolean };
  }>({ health: 100, boost: 100, leaderboard: [], aliveCount: 0 });
  
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [commentary, setCommentary] = useState("");

  const startGame = (name: string, type: KiteType) => {
    setPlayerName(name);
    setPlayerType(type);
    setPhase(GamePhase.PLAYING);
    setEvents([]);
    setCommentary("");
  };

  const handleGameOver = async (stats: { kills: number; rank: number }) => {
    setGameStats(stats);
    setPhase(GamePhase.GAME_OVER);
    
    // Generate post-game commentary
    const finalComment = await generateBattleCommentary(events);
    setCommentary(finalComment);
  };

  const handleEvent = (event: GameEvent) => {
    setEvents(prev => [...prev, event]);
    // Trigger commentary update on significant events occasionally
    if (event.type === 'KILL' && Math.random() > 0.6) {
        updateCommentary([...events, event]);
    }
  };

  const updateCommentary = async (currentEvents: GameEvent[]) => {
      const text = await generateBattleCommentary(currentEvents);
      setCommentary(text);
  };

  const returnToLobby = () => {
    setPhase(GamePhase.LOBBY);
  };

  return (
    <div className="w-full h-screen relative overflow-hidden bg-gray-900 font-sans select-none">
      
      {phase === GamePhase.LOBBY && (
        <Lobby onStart={startGame} />
      )}

      {phase === GamePhase.PLAYING && (
        <>
          <GameCanvas 
            playerName={playerName}
            playerType={playerType}
            onGameOver={handleGameOver}
            onUpdateHUD={(stats) => setHudStats(prev => ({...prev, ...stats}))}
            onEvent={handleEvent}
          />
          <UIOverlay 
            boost={hudStats.boost}
            aliveCount={hudStats.aliveCount}
            leaderboard={hudStats.leaderboard}
            events={events}
            aiCommentary={commentary}
            skill={hudStats.skill}
          />
        </>
      )}

      {phase === GamePhase.GAME_OVER && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center shadow-2xl animate-float">
            <h2 className="text-5xl font-black text-gray-800 mb-2 uppercase">
                {gameStats.rank === 1 ? <span className="text-yellow-500">Victory!</span> : "Eliminated"}
            </h2>
            <div className="text-6xl mb-6">{gameStats.rank === 1 ? '👑' : '💀'}</div>
            
            <div className="space-y-4 mb-8">
                <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Rank</span>
                    <span className="font-bold text-2xl">#{gameStats.rank}</span>
                </div>
                <div className="flex justify-between border-b pb-2">
                    <span className="text-gray-500">Kills</span>
                    <span className="font-bold text-2xl">{gameStats.kills}</span>
                </div>
            </div>

            <div className="bg-gray-100 p-4 rounded-lg mb-6 text-sm italic text-gray-600">
                "{commentary || "Good game!"}"
            </div>

            <button 
                onClick={returnToLobby}
                className="w-full bg-sky-600 text-white font-bold py-4 rounded-xl hover:bg-sky-700 transition-colors"
            >
                PLAY AGAIN
            </button>
          </div>
        </div>
      )}
    </div>
  );
}