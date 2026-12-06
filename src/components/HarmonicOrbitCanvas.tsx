import { useEffect, useRef } from 'react';
import { generateTrackGlyphRings } from '../lib/portfolioHelpers';

interface HarmonicOrbitCanvasProps {
  seed: number;
  bpm: number;
  isPlaying: boolean;
  palette: [string, string];
  title: string;
}

/**
 * Real-time 3D-projected harmonic orbital field for Trey Michaels singles.
 * Renders tilted elliptical frequency rings and orbital particles, pausing automatically when off-screen.
 */
export function HarmonicOrbitCanvas({
  seed,
  bpm,
  isPlaying,
  palette,
  title,
}: HarmonicOrbitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ seed, bpm, isPlaying, palette });

  useEffect(() => {
    stateRef.current = { seed, bpm, isPlaying, palette };
  }, [seed, bpm, isPlaying, palette]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let visible = true;
    let destroyed = false;
    let timerId = 0;
    let phase = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.round(rect.width));
      const h = Math.max(180, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !timerId) {
          draw();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(canvas);

    const draw = () => {
      if (destroyed) return;
      if (!visible) {
        timerId = 0;
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(180, rect.height);
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.42;

      const { seed: curSeed, bpm: curBpm, isPlaying: playing, palette: curPal } = stateRef.current;
      const rings = generateTrackGlyphRings(curSeed, 7);

      const speed = playing ? (curBpm / 120) * 0.036 : 0.008;
      phase += speed;

      ctx.clearRect(0, 0, w, h);

      // Subtle atmospheric aura behind the harmonic sculpture
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, maxR * 1.15);
      aura.addColorStop(0, playing ? 'rgba(239, 229, 207, 0.16)' : 'rgba(239, 229, 207, 0.08)');
      aura.addColorStop(0.55, 'rgba(138, 155, 184, 0.04)');
      aura.addColorStop(1, 'rgba(5, 5, 7, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Draw 3D-projected inclined harmonic orbits
      for (let i = 0; i < rings.length; i++) {
        const ring = rings[i];
        const normR = (ring.r / 122) * maxR;
        const dashParts = ring.dash.split(' ').map((v) => Number(v) || 8);
        const tilt = 0.34 + (i % 3) * 0.18 + Math.sin(phase * 0.6 + i) * (playing ? 0.09 : 0.02);
        const rotZ = ((ring.rotation * Math.PI) / 180) + phase * (i % 2 === 0 ? 0.55 : -0.4);
        const pulse = playing ? 1 + Math.sin(phase * 2.4 + i * 0.9) * 0.055 : 1;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rotZ);
        ctx.scale(pulse, pulse * tilt);

        ctx.beginPath();
        ctx.arc(0, 0, normR, 0, Math.PI * 2);
        ctx.strokeStyle = i % 2 === 0 ? curPal[0] : curPal[1];
        ctx.globalAlpha = playing ? Math.min(0.85, ring.opacity + 0.18) : ring.opacity;
        ctx.lineWidth = i === 0 ? 1.6 : 1.05;
        ctx.setLineDash(i % 2 === 0 ? [dashParts[0] * 1.2, dashParts[1] * 1.2] : []);
        ctx.stroke();
        ctx.setLineDash([]);

        // Orbiting harmonic node on each ring
        const nodeAngle = phase * (1.2 + i * 0.25) + i * 1.1;
        const nx = Math.cos(nodeAngle) * normR;
        const ny = Math.sin(nodeAngle) * normR;
        ctx.beginPath();
        ctx.arc(nx, ny, i === 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? '#F4F5F8' : curPal[0];
        ctx.globalAlpha = playing ? 0.95 : 0.72;
        ctx.fill();

        ctx.restore();
      }

      // Central 4-point Alcyone harmonic diffraction core
      const coreScale = playing ? 1 + Math.sin(phase * 3.2) * 0.14 : 1;
      const s = 14 * coreScale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = '#EFE5CF';
      ctx.globalAlpha = 0.92;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.18, -s * 0.18);
      ctx.lineTo(s, 0);
      ctx.lineTo(s * 0.18, s * 0.18);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.18, s * 0.18);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-s * 0.18, -s * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      timerId = window.setTimeout(draw, playing ? 32 : 55);
    };

    draw();

    return () => {
      destroyed = true;
      if (timerId) window.clearTimeout(timerId);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label={`Interactive 3D harmonic visualizer for ${title}`}
      className="h-full w-full block"
    />
  );
}
