import React, { useRef, useEffect, useState, useCallback } from 'react';
import { 
  WORLD_WIDTH, WORLD_HEIGHT, FPS, KITE_CONFIGS, BOT_NAMES
} from '../constants';
import { KiteEntity, Vector2, KiteType, GameEvent, Particle } from '../types';
import { 
  distance, pointToSegmentDistance, randomRange, normalizeAngle, angleDifference, clampVector, lerp
} from '../utils/math';

interface GameCanvasProps {
  playerName: string;
  playerType: KiteType;
  onGameOver: (stats: { kills: number; rank: number }) => void;
  onUpdateHUD: (stats: { 
    health: number; 
    boost: number; 
    leaderboard: any[]; 
    aliveCount: number;
    skill: { name: string; cooldown: number; maxCooldown: number; active: boolean; }
  }) => void;
  onEvent: (event: GameEvent) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ 
  playerName, 
  playerType, 
  onGameOver,
  onUpdateHUD,
  onEvent
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Game State Refs (Mutable for performance)
  const kitesRef = useRef<KiteEntity[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const cameraRef = useRef<Vector2>({ x: 0, y: 0 });
  const mouseRef = useRef<Vector2>({ x: 0, y: 0 });
  const isMouseDownRef = useRef(false);
  const frameCountRef = useRef(0);
  const gameActiveRef = useRef(true);

  // Initialize Game
  useEffect(() => {
    // 1. Create Player
    const player: KiteEntity = createKite(
      'player-1', 
      playerName, 
      playerType, 
      true, 
      { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 }
    );

    // 2. Create Bots
    const bots: KiteEntity[] = [];
    for (let i = 0; i < 19; i++) {
      const type = Object.values(KiteType)[Math.floor(Math.random() * 3)];
      const name = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)] || `Bot${i}`;
      bots.push(createKite(
        `bot-${i}`, 
        name, 
        type, 
        false, 
        { x: Math.random() * WORLD_WIDTH, y: Math.random() * WORLD_HEIGHT }
      ));
    }

    kitesRef.current = [player, ...bots];
    gameActiveRef.current = true;
    onEvent({ type: 'START', message: 'Battle Started!', timestamp: Date.now() });

    // Start Loop
    requestRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  // Input Listeners
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Convert screen coordinates to relative vector from center
      mouseRef.current = {
        x: e.clientX - window.innerWidth / 2,
        y: e.clientY - window.innerHeight / 2
      };
    };
    
    const handleMouseDown = (e: MouseEvent) => {
        if (e.button === 0) isMouseDownRef.current = true; // Left click boost
        if (e.button === 2) triggerPlayerSkill(); // Right click skill
    };
    const handleMouseUp = () => { isMouseDownRef.current = false; };
    const handleKeyDown = (e: KeyboardEvent) => { 
        if (e.code === 'Space') isMouseDownRef.current = true; 
        if (e.code === 'KeyE') triggerPlayerSkill();
    };
    const handleKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space') isMouseDownRef.current = false; };
    const handleContextMenu = (e: MouseEvent) => e.preventDefault(); // Disable context menu

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('contextmenu', handleContextMenu);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, []);

  const triggerPlayerSkill = () => {
      const player = kitesRef.current.find(k => k.isPlayer);
      if (player && player.skillCooldownTimer <= 0 && !player.isDead) {
          player.skillActiveTimer = player.config.skillDuration;
          player.skillCooldownTimer = player.config.skillCooldown;
          onEvent({ type: 'SKILL', message: `${player.config.skillName} Activated!`, timestamp: Date.now() });
      }
  };

  const createKite = (id: string, name: string, type: KiteType, isPlayer: boolean, pos: Vector2): KiteEntity => {
    return {
      id,
      name,
      isPlayer,
      config: KITE_CONFIGS[type],
      position: pos,
      velocity: { x: 0, y: 0 },
      angle: Math.random() * Math.PI * 2,
      stringPath: [],
      isDead: false,
      killCount: 0,
      boostEnergy: 100,
      isBoosting: false,
      skillCooldownTimer: 0,
      skillActiveTimer: 0
    };
  };

  const spawnParticles = (x: number, y: number, color: string, count: number) => {
    for (let i = 0; i < count; i++) {
        particlesRef.current.push({
            x, y,
            vx: (Math.random() - 0.5) * 10,
            vy: (Math.random() - 0.5) * 10,
            life: 1.0,
            color
        });
    }
  };

  const gameLoop = useCallback(() => {
    if (!gameActiveRef.current) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas if needed
    if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }

    updateGameState();
    render(ctx);

    requestRef.current = requestAnimationFrame(gameLoop);
  }, []); // No dependencies to keep loop stable

  const updateGameState = () => {
    frameCountRef.current++;
    const kites = kitesRef.current;
    const player = kites.find(k => k.isPlayer);
    
    // Check Win/Loss
    if (player && player.isDead) {
      gameActiveRef.current = false;
      const rank = kites.filter(k => !k.isDead).length + 1;
      onGameOver({ kills: player.killCount, rank });
      return;
    }
    
    const aliveCount = kites.filter(k => !k.isDead).length;
    if (aliveCount === 1 && player && !player.isDead) {
        // Player won
        gameActiveRef.current = false;
        onEvent({ type: 'WIN', message: "Victory Royale!", timestamp: Date.now() });
        onGameOver({ kills: player.killCount, rank: 1 });
        return;
    }

    // --- Physics & Logic ---
    kites.forEach(kite => {
      if (kite.isDead) return;

      // 0. Update Timers
      if (kite.skillCooldownTimer > 0) kite.skillCooldownTimer--;
      if (kite.skillActiveTimer > 0) kite.skillActiveTimer--;

      // 1. Steering
      let targetAngle = kite.angle;
      if (kite.isPlayer) {
        // Steer towards mouse relative to screen center
        targetAngle = Math.atan2(mouseRef.current.y, mouseRef.current.x);
      } else {
        // Bot AI
        const distToCenter = distance(kite.position, { x: WORLD_WIDTH/2, y: WORLD_HEIGHT/2 });
        if (distToCenter > WORLD_WIDTH * 0.45) {
            targetAngle = Math.atan2(WORLD_HEIGHT/2 - kite.position.y, WORLD_WIDTH/2 - kite.position.x);
        } else {
             if (frameCountRef.current % 60 === 0 && Math.random() > 0.5) {
                 const randomTurn = (Math.random() - 0.5) * 2;
                 targetAngle = kite.angle + randomTurn;
             } else {
                 targetAngle = kite.angle + Math.sin(frameCountRef.current * 0.05 + parseInt(kite.id.slice(-1))) * 0.05;
             }
        }

        // Bot Skill Usage
        if (kite.skillCooldownTimer <= 0 && Math.random() < 0.005) { // 0.5% chance per frame if ready
             kite.skillActiveTimer = kite.config.skillDuration;
             kite.skillCooldownTimer = kite.config.skillCooldown;
        }
      }

      // Smooth Turn
      const diff = angleDifference(targetAngle, kite.angle);
      const turnAmount = Math.min(Math.abs(diff), kite.config.turnSpeed);
      kite.angle = normalizeAngle(kite.angle + Math.sign(diff) * turnAmount);

      // 2. Movement
      kite.isBoosting = kite.isPlayer ? isMouseDownRef.current : (Math.random() > 0.98);
      
      // Manage Boost Energy
      if (kite.isBoosting && kite.boostEnergy > 0) {
          kite.boostEnergy -= 1;
      } else {
          kite.isBoosting = false;
          if (kite.boostEnergy < 100) kite.boostEnergy += 0.2;
      }

      // Calculate Speed
      let currentSpeed = kite.config.speed;
      if (kite.isBoosting) currentSpeed *= 1.5;

      // Skill: NITRO DASH (Speedster)
      if (kite.config.type === KiteType.SPEEDSTER && kite.skillActiveTimer > 0) {
          currentSpeed *= 2.0; 
      }

      kite.position.x += Math.cos(kite.angle) * currentSpeed;
      kite.position.y += Math.sin(kite.angle) * currentSpeed;

      // Clamp to World
      kite.position = clampVector(kite.position, {x: 0, y: 0}, {x: WORLD_WIDTH, y: WORLD_HEIGHT});

      // 3. String Trail
      if (frameCountRef.current % 3 === 0) {
        kite.stringPath.unshift({ ...kite.position });
        if (kite.stringPath.length > kite.config.stringLength) {
          kite.stringPath.pop();
        }
      }
    });

    // --- Collision Detection (Cutting Strings) ---
    const activeKites = kites.filter(k => !k.isDead);
    
    for (let i = 0; i < activeKites.length; i++) {
        const attacker = activeKites[i];
        
        // Skill: INVULNERABILITY (Tank) - Attacker ignores string damage if they are a Tank using skill
        if (attacker.config.type === KiteType.TANK && attacker.skillActiveTimer > 0) {
            continue; 
        }

        for (let j = 0; j < activeKites.length; j++) {
            if (i === j) continue;
            const victim = activeKites[j];

            // Skill: RAZOR WIRE (Sniper) - Larger collision radius
            const collisionRadius = (victim.config.type === KiteType.SNIPER && victim.skillActiveTimer > 0) ? 45 : 15;

            // Check intersection of Attacker Body with Victim String
            let hit = false;
            for (let k = 0; k < victim.stringPath.length - 1; k++) {
                const p1 = victim.stringPath[k];
                const p2 = victim.stringPath[k+1];
                const dist = pointToSegmentDistance(attacker.position, p1, p2);
                
                if (dist < collisionRadius) {
                    hit = true;
                    break;
                }
            }

            if (hit) {
                attacker.isDead = true;
                victim.killCount++;
                spawnParticles(attacker.position.x, attacker.position.y, attacker.config.color, 20);
                
                if (victim.isPlayer) {
                    onEvent({ type: 'KILL', message: `You cut ${attacker.name}!`, timestamp: Date.now() });
                } else if (attacker.isPlayer) {
                    onEvent({ type: 'KILL', message: `Cut by ${victim.name}`, timestamp: Date.now() });
                }
                break;
            }
        }
    }

    // --- Update Particles ---
    for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life -= 0.05;
        if (p.life <= 0) particlesRef.current.splice(i, 1);
    }

    // --- Camera Update ---
    if (player) {
      cameraRef.current.x = lerp(cameraRef.current.x, player.position.x - window.innerWidth / 2, 0.1);
      cameraRef.current.y = lerp(cameraRef.current.y, player.position.y - window.innerHeight / 2, 0.1);
    }

    // --- HUD Update ---
    if (frameCountRef.current % 10 === 0 && player) {
        const leaderboard = kites
            .filter(k => !k.isDead)
            .sort((a, b) => b.killCount - a.killCount)
            .slice(0, 5)
            .map(k => ({ name: k.name, kills: k.killCount, alive: !k.isDead }));
            
        onUpdateHUD({
            health: 100, 
            boost: player.boostEnergy,
            leaderboard,
            aliveCount,
            skill: {
                name: player.config.skillName,
                cooldown: player.skillCooldownTimer,
                maxCooldown: player.config.skillCooldown,
                active: player.skillActiveTimer > 0
            }
        });
    }
  };

  const render = (ctx: CanvasRenderingContext2D) => {
    const { width, height } = ctx.canvas;
    const camera = cameraRef.current;

    // Background
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, width, height);

    // Draw Grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    const gridSize = 200;
    const offsetX = -camera.x % gridSize;
    const offsetY = -camera.y % gridSize;
    
    ctx.beginPath();
    for (let x = offsetX; x < width; x += gridSize) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = offsetY; y < height; y += gridSize) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // World Boundary
    ctx.save();
    ctx.translate(-camera.x, -camera.y);
    
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.2)';
    ctx.lineWidth = 10;
    ctx.strokeRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    // Draw Kites
    kitesRef.current.forEach(kite => {
        if (kite.isDead) return;

        // Skill Visual: RAZOR WIRE (Glowing String)
        const isRazorWire = kite.config.type === KiteType.SNIPER && kite.skillActiveTimer > 0;

        // Draw String
        ctx.beginPath();
        if (kite.stringPath.length > 0) {
            ctx.moveTo(kite.position.x, kite.position.y);
            for (const p of kite.stringPath) {
                ctx.lineTo(p.x, p.y);
            }
        }
        
        if (isRazorWire) {
             ctx.strokeStyle = `rgba(255, 0, 0, ${0.5 + Math.sin(frameCountRef.current * 0.5) * 0.5})`;
             ctx.lineWidth = 6;
             ctx.stroke();
             ctx.strokeStyle = 'white';
             ctx.lineWidth = 2;
             ctx.stroke();
        } else {
             ctx.strokeStyle = 'white';
             ctx.lineWidth = 2;
             ctx.stroke();
        }

        // Draw Kite Body
        ctx.save();
        ctx.translate(kite.position.x, kite.position.y);
        ctx.rotate(kite.angle + Math.PI / 2); 

        // Skill Visual: NITRO DASH (Speed lines)
        if (kite.config.type === KiteType.SPEEDSTER && kite.skillActiveTimer > 0) {
             ctx.beginPath();
             ctx.strokeStyle = 'rgba(255, 255, 0, 0.5)';
             ctx.lineWidth = 4;
             ctx.moveTo(0, 40);
             ctx.lineTo(0, 80);
             ctx.moveTo(-10, 30);
             ctx.lineTo(-20, 70);
             ctx.moveTo(10, 30);
             ctx.lineTo(20, 70);
             ctx.stroke();
        }

        // Diamond Shape
        ctx.fillStyle = kite.config.color;
        ctx.beginPath();
        ctx.moveTo(0, -kite.config.height / 2);
        ctx.lineTo(kite.config.width / 2, 0);
        ctx.lineTo(0, kite.config.height / 2);
        ctx.lineTo(-kite.config.width / 2, 0);
        ctx.closePath();
        ctx.fill();
        
        // Detail (Spine)
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -kite.config.height/2);
        ctx.lineTo(0, kite.config.height/2);
        ctx.moveTo(-kite.config.width/2, 0);
        ctx.lineTo(kite.config.width/2, 0);
        ctx.stroke();
        
        // Skill Visual: INVULNERABILITY (Shield Bubble)
        if (kite.config.type === KiteType.TANK && kite.skillActiveTimer > 0) {
            ctx.rotate(-(kite.angle + Math.PI / 2)); // Counter-rotate to keep circle static or specific spin? Let's just draw circle.
            // Actually let's keep it local
            ctx.beginPath();
            ctx.arc(0, 0, 40, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(100, 200, 255, 0.3)`;
            ctx.fill();
            ctx.strokeStyle = `rgba(100, 200, 255, 0.8)`;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.restore();

        // Draw Name
        ctx.fillStyle = 'white';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(kite.name, kite.position.x, kite.position.y - 40);
    });

    // Draw Particles
    particlesRef.current.forEach(p => {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;
    });

    ctx.restore();

    // --- MINIMAP RENDER ---
    const mapSize = 180;
    const mapPadding = 24;
    const mapX = width - mapSize - mapPadding;
    const mapY = height - mapSize - mapPadding;
    const scale = mapSize / WORLD_WIDTH;

    ctx.save();
    ctx.translate(mapX, mapY);
    
    // Background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)'; // Dark Slate
    ctx.fillRect(0, 0, mapSize, mapSize);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, mapSize, mapSize);

    // Kites on Map
    kitesRef.current.forEach(kite => {
      if (kite.isDead) return;
      
      const kx = kite.position.x * scale;
      const ky = kite.position.y * scale;
      
      ctx.beginPath();
      if (kite.isPlayer) {
          ctx.fillStyle = '#facc15'; // Yellow
          ctx.arc(kx, ky, 4, 0, Math.PI * 2);
      } else {
          ctx.fillStyle = '#ef4444'; // Red
          ctx.arc(kx, ky, 2.5, 0, Math.PI * 2);
      }
      ctx.fill();
    });

    // Camera Viewport on Map
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
        camera.x * scale, 
        camera.y * scale, 
        width * scale, 
        height * scale
    );

    ctx.restore();
  };

  return <canvas ref={canvasRef} className="block w-full h-full cursor-none" />;
};

export default GameCanvas;