import { KiteType, KiteConfig } from './types';

export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 3000;
export const VIEWPORT_PADDING = 100;

export const KITE_CONFIGS: Record<KiteType, KiteConfig> = {
  [KiteType.SPEEDSTER]: {
    type: KiteType.SPEEDSTER,
    name: "Falcon Wing",
    color: "#ef4444", // Red-500
    speed: 5.5,
    turnSpeed: 0.08,
    stringLength: 40,
    width: 25,
    height: 35,
    skillName: "Nitro Dash",
    skillCooldown: 300, // 5s
    skillDuration: 60   // 1s
  },
  [KiteType.TANK]: {
    type: KiteType.TANK,
    name: "Iron Shield",
    color: "#3b82f6", // Blue-500
    speed: 3.5,
    turnSpeed: 0.05,
    stringLength: 60,
    width: 40,
    height: 50,
    skillName: "Invulnerability",
    skillCooldown: 600, // 10s
    skillDuration: 180  // 3s
  },
  [KiteType.SNIPER]: {
    type: KiteType.SNIPER,
    name: "Viper Tail",
    color: "#22c55e", // Green-500
    speed: 4.5,
    turnSpeed: 0.07,
    stringLength: 80,
    width: 30,
    height: 40,
    skillName: "Razor Wire",
    skillCooldown: 450, // 7.5s
    skillDuration: 240  // 4s
  }
};

export const BOT_NAMES = [
  "SkyWalker", "CloudChaser", "WindFury", "AeroAce", "Zephyr",
  "Gusty", "StormBringer", "KiteMaster99", "StringSlayer", "PaperPilot",
  "Drifter", "Tornado", "Hurricane", "Breeze", "Lofty",
  "GlideMaster", "Soarer", "Stratosphere", "Altitude", "Thermal"
];

export const FPS = 60;
export const FRAME_TIME = 1000 / FPS;