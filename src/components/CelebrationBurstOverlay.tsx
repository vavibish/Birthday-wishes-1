import { useEffect, useRef } from 'react';

interface CelebrationBurstOverlayProps {
  active: boolean;
  mode: 'gift' | 'balloon';
  headline?: string;
}

const CONFETTI_COLORS = [
  '#F43F5E',
  '#FBBF24',
  '#38BDF8',
  '#A855F7',
  '#10B981',
  '#FB7185',
  '#F97316',
  '#E879F9',
  '#22D3EE',
  '#FDE047',
  '#FFFFFF',
];

const FLOWER_COLORS = ['#FF7EB6', '#FF4D8D', '#FDE047', '#C084FC', '#FB7185', '#FDA4AF'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  flip: number;
  vFlip: number;
  color: string;
  kind: 'paper' | 'cracker' | 'flower';
  alpha: number;
  gravity: number;
  drag: number;
}

// 1,090 particles rendered at 60fps on a full-viewport hardware-accelerated canvas
const PARTICLE_COUNT = 1090;

export function CelebrationBurstOverlay({
  active,
  mode,
  headline,
}: CelebrationBurstOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);

    // Spawn 1,090 colour papers, extra crackers & blossoms from burst origins
    const particles: Particle[] = new Array(PARTICLE_COUNT);
    const origins =
      mode === 'balloon'
        ? [
            { ox: vw * 0.5, oy: vh * 0.45 },
            { ox: vw * 0.3, oy: vh * 0.38 },
            { ox: vw * 0.7, oy: vh * 0.38 },
          ]
        : [
            { ox: vw * 0.5, oy: vh * 0.5 },
            { ox: vw * 0.25, oy: vh * 0.42 },
            { ox: vw * 0.75, oy: vh * 0.42 },
          ];

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const origin = origins[i % origins.length];
      const angle = Math.random() * Math.PI * 2;
      const isCracker = i % 5 === 0;
      const isFlower = mode === 'gift' ? i % 6 === 1 : i % 11 === 1;
      const speed = isCracker ? 9 + Math.random() * 19 : 4 + Math.random() * 17;

      particles[i] = {
        x: origin.ox + (Math.random() - 0.5) * 30,
        y: origin.oy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (isCracker ? 5 : 4.5),
        w: isCracker ? 12 + Math.random() * 10 : 7 + Math.random() * 8,
        h: isCracker ? 2.5 : 10 + Math.random() * 9,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        flip: Math.random() * Math.PI,
        vFlip: 0.08 + Math.random() * 0.14,
        color: isFlower
          ? FLOWER_COLORS[i % FLOWER_COLORS.length]
          : CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        kind: isCracker ? 'cracker' : isFlower ? 'flower' : 'paper',
        alpha: 1,
        gravity: isCracker ? 0.19 : 0.23 + Math.random() * 0.08,
        drag: isCracker ? 0.965 : 0.978,
      };
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const globalFade = elapsed > 1100 ? Math.max(0, 1 - (elapsed - 1100) / 450) : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;
        p.flip += p.vFlip;

        if (p.y > vh + 40) continue;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = globalFade;

        if (p.kind === 'cracker') {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 6;
          ctx.fillRect(-p.w * 0.5, -1.5, p.w, 3);
        } else if (p.kind === 'flower') {
          ctx.fillStyle = p.color;
          const petalR = p.w * 0.34;
          for (let k = 0; k < 5; k++) {
            const pa = (k * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.arc(Math.cos(pa) * petalR, Math.sin(pa) * petalR, petalR * 0.72, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(0, 0, petalR * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.scale(1, Math.cos(p.flip));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w * 0.5, -p.h * 0.5, p.w, p.h);
        }

        ctx.restore();
      }

      if (elapsed < 1600) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, mode]);

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75] flex items-center justify-center overflow-hidden"
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {headline && (
        <div className="animate-pop-in relative z-10 rounded-full border-2 border-white bg-[#0B2545]/92 px-7 py-3 text-center shadow-2xl">
          <p className="font-serif italic text-2xl sm:text-3xl font-bold text-[#FFE8A3]">
            {headline}
          </p>
        </div>
      )}
    </div>
  );
}
