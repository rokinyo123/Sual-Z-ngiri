import React, { useLayoutEffect, useRef } from 'react';
import { useCurrentFrame, useVideoConfig, random } from 'remotion';

/** Gold dust floating in the lamp light, drawn on a <canvas> every frame (deterministic, seeded). */
export const GoldParticles: React.FC<{ count?: number; lamp?: [number, number] }> = ({ count = 90, lamp = [560, 140] }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  useLayoutEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d')!; ctx.clearRect(0, 0, width, height);
    const t = frame / fps;
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < count; i++) {
      const r = (k: string) => random(`gp-${i}-${k}`);
      const depth = 0.3 + r('d') * 0.7;
      const x = (r('x') * width + Math.sin(t * (0.2 + r('f') * 0.5) + r('p') * 6.3) * 40 * depth + t * 6 * (r('w') - 0.5)) % width;
      const y = ((r('y') * height - t * (8 + 22 * depth) * (0.6 + r('s'))) % height + height) % height;
      const near = Math.max(0, 1 - Math.hypot(x - lamp[0], y - lamp[1]) / 1300);
      const tw = 0.55 + 0.45 * Math.sin(t * (1.5 + r('tw') * 3) + r('q') * 9);
      const a = (0.15 + 0.75 * near) * tw * depth;
      const s = 1.2 + 3.8 * depth;
      const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3);
      g.addColorStop(0, `rgba(255,228,150,${a})`); g.addColorStop(0.35, `rgba(240,190,90,${a * 0.45})`); g.addColorStop(1, 'rgba(240,190,90,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s * 3, 0, Math.PI * 2); ctx.fill();
    }
  }, [frame, width, height, fps, count, lamp]);
  return <canvas ref={ref} width={width} height={height} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />;
};
