import { Vector2 } from '../types';

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const distance = (p1: Vector2, p2: Vector2) => {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.sqrt(dx * dx + dy * dy);
};

// Check if line segment (p1-p2) intersects with circle (c, r)
// Simplified for this game: checking if point is near a line segment
export const pointToSegmentDistance = (p: Vector2, v: Vector2, w: Vector2) => {
  const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
  if (l2 === 0) return distance(p, v);
  let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
  t = Math.max(0, Math.min(1, t));
  return distance(p, {
    x: v.x + t * (w.x - v.x),
    y: v.y + t * (w.y - v.y)
  });
};

export const randomRange = (min: number, max: number) => Math.random() * (max - min) + min;

export const clampVector = (v: Vector2, min: Vector2, max: Vector2) => ({
  x: Math.max(min.x, Math.min(max.x, v.x)),
  y: Math.max(min.y, Math.min(max.y, v.y))
});

export const normalizeAngle = (angle: number) => {
    let a = angle % (2 * Math.PI);
    if (a < 0) a += 2 * Math.PI;
    return a;
}

// Shortest angle difference
export const angleDifference = (target: number, current: number) => {
    return Math.atan2(Math.sin(target - current), Math.cos(target - current));
}
