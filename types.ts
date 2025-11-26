export enum GamePhase {
  LOBBY = 'LOBBY',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER'
}

export enum KiteType {
  SPEEDSTER = 'SPEEDSTER', // Fast, wide turns
  TANK = 'TANK', // Slow, hard to cut, tight turns
  SNIPER = 'SNIPER' // Long string, balanced
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface KiteConfig {
  type: KiteType;
  name: string;
  color: string;
  speed: number;
  turnSpeed: number;
  stringLength: number;
  width: number;
  height: number;
  skillName: string;
  skillCooldown: number; // Total cooldown in frames
  skillDuration: number; // Active duration in frames
}

export interface KiteEntity {
  id: string;
  isPlayer: boolean;
  config: KiteConfig;
  position: Vector2;
  velocity: Vector2;
  angle: number; // Radians
  stringPath: Vector2[]; // Trail history
  isDead: boolean;
  killCount: number;
  boostEnergy: number; // 0-100
  isBoosting: boolean;
  
  // Skill State
  skillCooldownTimer: number; // Frames until ready (0 = ready)
  skillActiveTimer: number;   // Frames remaining active (0 = inactive)
  
  name: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

export interface GameEvent {
  type: 'KILL' | 'BOOST' | 'START' | 'WIN' | 'SKILL';
  message: string;
  timestamp: number;
}

export interface LeaderboardEntry {
  name: string;
  kills: number;
  alive: boolean;
}