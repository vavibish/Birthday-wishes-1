import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { SANTHIYA_100_NAMES } from '../../data/folioData';
import type { GreetingConfig, PageId } from '../../types/folio';

interface FlowersPageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  onEnsureBackgroundMusic?: () => void;
}

type FlowerKind = 'lotus' | 'sunflower' | 'rose';

interface CanvasFlowerSpec {
  side: 'left' | 'right';
  kind: FlowerKind;
  xNorm: number; // 0..1 across full viewport width
  yNorm: number; // 0..1 across full viewport height
  sizePx: number;
  rotStart: number;
  rotEnd: number;
  swayPx: number;
  startMs: number;
  durMs: number;
}

const FLOWER_ASSETS: Record<
  FlowerKind,
  { src: string; alt: string; zoom: number; focusX: number; focusY: number; fallbackColor: string }
> = {
  lotus: {
    src: '/assets/aistudio/shared_image_ed56c5de.jpg',
    alt: 'Pink and golden lotus flower',
    zoom: 1.06,
    focusX: 0.5,
    focusY: 0.49,
    fallbackColor: '#F39CB4',
  },
  sunflower: {
    src: '/assets/aistudio/shared_image_0a668cb5.jpg',
    alt: 'Bright golden sunflower',
    zoom: 1.24,
    focusX: 0.5,
    focusY: 0.47,
    fallbackColor: '#F5C43D',
  },
  rose: {
    src: '/assets/aistudio/shared_image_58cd7df9.jpg',
    alt: 'Dewdrop coral scarlet rose',
    zoom: 1.2,
    focusX: 0.48,
    focusY: 0.38,
    fallbackColor: '#EA532C',
  },
};

const JEWEL_3D_BADGES = [
  'bg-gradient-to-br from-[#FF5C93] via-[#D81B60] to-[#6E0D33] text-white border-[#FFB3CE] border-b-[#3F041B] shadow-[0_12px_26px_rgba(244,63,94,0.48),inset_0_2px_2px_rgba(255,255,255,0.45)]',
  'bg-gradient-to-br from-[#B57BFF] via-[#7C3AED] to-[#3B0F7A] text-white border-[#E5D0FF] border-b-[#22064A] shadow-[0_12px_26px_rgba(139,92,246,0.48),inset_0_2px_2px_rgba(255,255,255,0.45)]',
  'bg-gradient-to-br from-[#38BDF8] via-[#0284C7] to-[#0B3B6B] text-white border-[#BAE6FD] border-b-[#06213D] shadow-[0_12px_26px_rgba(56,189,248,0.48),inset_0_2px_2px_rgba(255,255,255,0.45)]',
  'bg-gradient-to-br from-[#FDE047] via-[#F59E0B] to-[#92400E] text-[#1A0D02] border-[#FEF9C3] border-b-[#552204] shadow-[0_12px_26px_rgba(251,191,36,0.48),inset_0_2px_2px_rgba(255,255,255,0.65)]',
  'bg-gradient-to-br from-[#34D399] via-[#059669] to-[#064E3B] text-white border-[#A7F3D0] border-b-[#022E22] shadow-[0_12px_26px_rgba(52,211,153,0.45),inset_0_2px_2px_rgba(255,255,255,0.45)]',
  'bg-gradient-to-br from-[#FB7185] via-[#EA580C] to-[#7C2D12] text-white border-[#FED7AA] border-b-[#431407] shadow-[0_12px_26px_rgba(249,115,22,0.48),inset_0_2px_2px_rgba(255,255,255,0.45)]',
];

const AURORA_STARS = Array.from({ length: 42 }, (_, i) => ({
  id: i,
  left: `${(seededNoise(i * 17 + 3) * 96 + 2).toFixed(1)}%`,
  top: `${(seededNoise(i * 29 + 11) * 94 + 3).toFixed(1)}%`,
  size: i % 5 === 0 ? 4 : i % 3 === 0 ? 3 : 2,
  delay: `${(seededNoise(i * 7 + 5) * 4.5).toFixed(2)}s`,
  dur: `${(2.2 + seededNoise(i * 13 + 9) * 3.2).toFixed(2)}s`,
}));

function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smooth01(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

// ~168 lush, larger green-free flowers filling the viewport seamlessly at buttery-smooth 60fps
function buildFlowerForestSpecs(): CanvasFlowerSpec[] {
  const list: CanvasFlowerSpec[] = [];
  const forestKinds: FlowerKind[] = ['lotus', 'sunflower', 'rose'];

  // Layer 1: 72 Large Base Canopy Blooms (9 cols x 8 rows)
  const lRows = 8;
  const lCols = 9;
  for (let r = 0; r < lRows; r++) {
    for (let c = 0; c < lCols; c++) {
      const seed = 100 + r * 29 + c * 43;
      const n1 = seededNoise(seed);
      const n2 = seededNoise(seed + 3);
      const n3 = seededNoise(seed + 7);
      const n4 = seededNoise(seed + 13);

      const xNorm = -0.02 + (c / (lCols - 1)) * 1.04 + (n1 - 0.5) * 0.06;
      const yNorm = -0.02 + (r / (lRows - 1)) * 1.04 + (n2 - 0.5) * 0.05;
      const side: 'left' | 'right' = xNorm < 0.5 ? 'left' : 'right';
      const kind: FlowerKind = (r + c) % 3 === 0 ? (n4 > 0.5 ? 'sunflower' : 'rose') : 'lotus';

      const rowProgress = (lRows - 1 - r) / (lRows - 1);
      const startMs = Math.min(3150, Math.round(rowProgress * 2550 + n3 * 550));

      list.push({
        side,
        kind,
        xNorm,
        yNorm,
        sizePx: Math.round(215 + n4 * 48),
        rotStart: (n1 - 0.5) * 0.85,
        rotEnd: (n2 - 0.5) * 0.45,
        swayPx: (n3 - 0.5) * 34,
        startMs,
        durMs: Math.round(1650 + n4 * 360),
      });
    }
  }

  // Layer 2: 56 Staggered Row-Bridge Blooms centered BETWEEN Layer 1 rows
  const mRows = 7;
  const mCols = 8;
  for (let r = 0; r < mRows; r++) {
    for (let c = 0; c < mCols; c++) {
      const seed = 1400 + r * 31 + c * 53;
      const n1 = seededNoise(seed);
      const n2 = seededNoise(seed + 5);
      const n3 = seededNoise(seed + 11);
      const n4 = seededNoise(seed + 17);

      const xNorm = ((c + 0.5) / mCols) * 1.06 - 0.03 + (n1 - 0.5) * 0.05;
      const yNorm = -0.02 + ((r + 0.5) / (lRows - 1)) * 1.04 + (n2 - 0.5) * 0.045;
      const side: 'left' | 'right' = xNorm < 0.5 ? 'left' : 'right';
      const kind: FlowerKind = forestKinds[(r * 2 + c + 1) % forestKinds.length];

      const distFromCenter = Math.hypot(xNorm - 0.5, yNorm - 0.5);
      const startMs = Math.min(
        3300,
        Math.round(distFromCenter * 1850 + ((mRows - 1 - r) / mRows) * 1350 + n3 * 520)
      );

      list.push({
        side,
        kind,
        xNorm,
        yNorm,
        sizePx: Math.round(176 + n4 * 42),
        rotStart: (n2 - 0.5) * 0.9,
        rotEnd: (n1 - 0.5) * 0.5,
        swayPx: (n4 - 0.5) * 36,
        startMs,
        durMs: Math.round(1650 + n3 * 360),
      });
    }
  }

  // Layer 3: 40 Organic Accent Blooms filling edges and corners naturally
  for (let i = 0; i < 40; i++) {
    const seed = 6200 + i * 71;
    const n1 = seededNoise(seed);
    const n2 = seededNoise(seed + 11);
    const n3 = seededNoise(seed + 23);
    const n4 = seededNoise(seed + 37);

    const xNorm = -0.02 + n1 * 1.04;
    const yNorm = -0.02 + n2 * 1.04;
    const side: 'left' | 'right' = xNorm < 0.5 ? 'left' : 'right';
    const kind: FlowerKind = forestKinds[i % forestKinds.length];
    const startMs = Math.min(3400, Math.round((1 - yNorm) * 2650 + n3 * 650));

    list.push({
      side,
      kind,
      xNorm,
      yNorm,
      sizePx: Math.round(138 + n4 * 48),
      rotStart: (n1 - 0.5) * 0.95,
      rotEnd: (n2 - 0.5) * 0.55,
      swayPx: (n3 - 0.5) * 34,
      startMs,
      durMs: Math.round(1600 + n4 * 360),
    });
  }

  return list.sort((a, b) => a.startMs - b.startMs);
}

const ALL_FOREST_FLOWERS = buildFlowerForestSpecs();
const TOTAL_FALL_DURATION_MS = 5100;
const CURTAIN_PART_DURATION_MS = 1050;

// Extract clean petals with ZERO dark green outer shading or bokeh halo
function createCleanFlowerSprite(
  img: HTMLImageElement,
  kind: FlowerKind,
  asset: (typeof FLOWER_ASSETS)[FlowerKind]
): HTMLCanvasElement {
  const spriteSize = 180;
  const off = document.createElement('canvas');
  off.width = spriteSize;
  off.height = spriteSize;
  const ctx = off.getContext('2d');
  if (!ctx) return off;

  const iw = img.naturalWidth || spriteSize;
  const ih = img.naturalHeight || spriteSize;
  const baseScale = Math.max(spriteSize / iw, spriteSize / ih) * asset.zoom;
  const drawW = iw * baseScale;
  const drawH = ih * baseScale;
  const dx = spriteSize * 0.5 - drawW * asset.focusX;
  const dy = spriteSize * 0.5 - drawH * asset.focusY;

  ctx.drawImage(img, dx, dy, drawW, drawH);

  const imageData = ctx.getImageData(0, 0, spriteSize, spriteSize);
  const data = imageData.data;
  const half = spriteSize * 0.5;

  for (let py = 0; py < spriteSize; py++) {
    const ny = (py - half) / half;
    for (let px = 0; px < spriteSize; px++) {
      const nx = (px - half) / half;
      const dist = Math.hypot(nx, ny);
      const i = (py * spriteSize + px) * 4;

      if (dist >= 0.99) {
        data[i + 3] = 0;
        continue;
      }

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Gentle perimeter safety taper near 0.88..0.99 so outer square border never clips a petal
      const edgeMask = dist <= 0.88 ? 1 : 1 - smooth01((dist - 0.88) / 0.11);
      let chromaMask = 1;

      if (kind === 'lotus') {
        // Protect central golden-lime lotus seed pod & stamens; strip all outer dark green leaves & bokeh
        if (dist > 0.25) {
          const pinkLead = r - g;
          const petalTone = smooth01((pinkLead - 4) / 20);
          const lumaMask = smooth01((r - 66) / 34);
          const rawKey = petalTone * lumaMask;
          const coreBlend = dist < 0.33 ? smooth01((dist - 0.25) / 0.08) : 1;
          chromaMask = 1 - coreBlend + coreBlend * rawKey;

          // Despill subtle green cast on semi-transparent lotus petal rims
          if (chromaMask > 0 && chromaMask < 0.96 && g > r * 0.92) {
            data[i + 1] = Math.round(r * 0.92);
          }
        }
      } else if (kind === 'sunflower') {
        // Protect brown/gold seed disc; strip green leaves & dark background around yellow petals
        if (dist > 0.25) {
          const goldLead = smooth01((r - g + 10) / 22);
          const warmSat = smooth01(((r + g) * 0.5 - b - 32) / 38);
          const lumaMask = smooth01((r - 92) / 38);
          const rawKey = goldLead * warmSat * lumaMask;
          const coreBlend = dist < 0.32 ? smooth01((dist - 0.25) / 0.07) : 1;
          chromaMask = 1 - coreBlend + coreBlend * rawKey;
        }
      } else {
        // Protect inner coral rose swirl; strip green leaves, dark bud & forest bokeh
        if (dist > 0.22) {
          const coralLead = smooth01((r - g - 24) / 26);
          const lumaMask = smooth01((r - 95) / 36);
          const bottomFade = ny > 0.66 && dist > 0.72 ? 1 - smooth01((ny - 0.66) / 0.24) : 1;
          const rawKey = coralLead * lumaMask * bottomFade;
          const coreBlend = dist < 0.29 ? smooth01((dist - 0.22) / 0.07) : 1;
          chromaMask = 1 - coreBlend + coreBlend * rawKey;
        }
      }

      const finalAlpha = edgeMask * chromaMask;
      data[i + 3] = Math.round(data[i + 3] * finalAlpha);
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return off;
}

const TOP_NAME_ROWS = [
  SANTHIYA_100_NAMES.slice(0, 17),
  SANTHIYA_100_NAMES.slice(17, 34),
  SANTHIYA_100_NAMES.slice(34, 51),
];

const BOTTOM_NAME_ROWS = [
  SANTHIYA_100_NAMES.slice(51, 68),
  SANTHIYA_100_NAMES.slice(68, 84),
  SANTHIYA_100_NAMES.slice(84, 100),
];

export function FlowersPage({
  config,
  onNavigate,
  onEnsureBackgroundMusic,
}: FlowersPageProps) {
  const [boxOpened, setBoxOpened] = useState(false);
  const [curtainsParted, setCurtainsParted] = useState(false);
  const [stageTilt, setStageTilt] = useState({ rx: 0, ry: 0 });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const spritesRef = useRef<Partial<Record<FlowerKind, HTMLCanvasElement>>>({});
  const partStartRef = useRef<number | null>(null);
  const curtainsPartedRef = useRef(false);

  useEffect(() => {
    curtainsPartedRef.current = curtainsParted;
    if (curtainsParted && partStartRef.current === null) {
      partStartRef.current = performance.now();
    } else if (!curtainsParted) {
      partStartRef.current = null;
    }
  }, [curtainsParted]);

  // Preload & extract green-free clean flower sprites on idle frame so Stage 1 stays instant
  useEffect(() => {
    let cancelled = false;
    const loadSprites = () => {
      (Object.keys(FLOWER_ASSETS) as FlowerKind[]).forEach((kind, idx) => {
        const asset = FLOWER_ASSETS[kind];
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          window.setTimeout(() => {
            if (!cancelled) {
              spritesRef.current[kind] = createCleanFlowerSprite(img, kind, asset);
            }
          }, idx * 40);
        };
        img.src = asset.src;
      });
    };
    const timer = window.setTimeout(loadSprites, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  // Silky smooth lag-free canvas flower forest: flowing from top & parting seamlessly to reveal the card
  useEffect(() => {
    if (!boxOpened) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.35);

    const resize = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    const startTime = performance.now();
    let rafId = 0;

    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
    const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

    const renderFrame = (now: number) => {
      const elapsed = reducedMotion ? TOTAL_FALL_DURATION_MS : now - startTime;

      if (!curtainsPartedRef.current && elapsed >= TOTAL_FALL_DURATION_MS) {
        curtainsPartedRef.current = true;
        partStartRef.current = now;
        setCurtainsParted(true);
      }

      let partEase = 0;
      if (partStartRef.current !== null) {
        const partElapsed = now - partStartRef.current;
        const p = Math.min(1, Math.max(0, partElapsed / CURTAIN_PART_DURATION_MS));
        partEase = easeInOutSine(p);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const responsiveScale = Math.max(0.72, Math.min(1.16, Math.max(vw / 11.5, vh / 10.5) / 108));
      const curtainShiftPx = partEase * (vw * 0.68);

      for (let i = 0; i < ALL_FOREST_FLOWERS.length; i++) {
        const f = ALL_FOREST_FLOWERS[i];
        const rawProgress = (elapsed - f.startMs) / f.durMs;
        if (rawProgress <= 0) continue;

        const p = Math.min(1, rawProgress);
        const eased = easeOutCubic(p);

        const targetX = f.xNorm * vw;
        const targetY = f.yNorm * vh;
        const circleStartX = vw * 0.5 + (f.xNorm - 0.5) * vw * 0.34;
        const startY = -f.sizePx * 0.85;

        const baseX = circleStartX + (targetX - circleStartX) * eased;
        const swayX = Math.sin(p * Math.PI) * f.swayPx;
        const sideOffset = f.side === 'left' ? -curtainShiftPx : curtainShiftPx;

        const drawX = baseX + swayX + sideOffset;
        const drawY = startY + (targetY - startY) * eased;
        const drawSize = f.sizePx * responsiveScale * (0.45 + 0.55 * eased);
        const half = drawSize * 0.5;

        // Skip blooms that have already parted off-screen
        if (drawX + half < 0 || drawX - half > vw || drawY - half > vh) {
          continue;
        }

        const rot = f.rotStart + (f.rotEnd - f.rotStart) * eased;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);

        const rawAlpha = p < 0.22 ? p * 4.5 : 1;
        const centerFade =
          partEase > 0
            ? Math.max(0.18, 1 - partEase * (1 - Math.min(1, Math.abs(f.xNorm - 0.5) * 2.2)))
            : 1;
        ctx.globalAlpha = rawAlpha * centerFade;
        ctx.setTransform(
          cos * dpr,
          sin * dpr,
          -sin * dpr,
          cos * dpr,
          drawX * dpr,
          drawY * dpr
        );

        const sprite = spritesRef.current[f.kind];
        if (sprite) {
          ctx.drawImage(sprite, -half, -half, drawSize, drawSize);
        } else {
          ctx.fillStyle = FLOWER_ASSETS[f.kind].fallbackColor;
          ctx.beginPath();
          ctx.arc(0, 0, drawSize * 0.38, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (partEase < 1) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [boxOpened]);

  const handleOpenBox = () => {
    onEnsureBackgroundMusic?.();
    setCurtainsParted(false);
    curtainsPartedRef.current = false;
    partStartRef.current = null;
    setBoxOpened(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseToBox = () => {
    setCurtainsParted(false);
    curtainsPartedRef.current = false;
    partStartRef.current = null;
    setBoxOpened(false);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setStageTilt({
      rx: Number((-py * 15).toFixed(2)),
      ry: Number((px * 18).toFixed(2)),
    });
  };

  return (
    <section
      className={`animate-page-enter w-full min-h-[100dvh] relative overflow-x-hidden flex flex-col ${
        !boxOpened
          ? 'bg-gradient-to-br from-[#140529] via-[#2D0A4E] to-[#0B173D] text-white'
          : 'bg-gradient-to-b from-[#FFF7E6] via-[#FAF0D8] to-[#F5E3C3] text-[#3A2321]'
      }`}
    >
      {!boxOpened ? (
        /* Stage 1: Vivid 3D Jewel-Toned Aurora Stage + Non-Overlapping 100 Multilingual Name Ribbons */
        <div
          onPointerMove={handleStagePointerMove}
          onPointerLeave={() => setStageTilt({ rx: 0, ry: 0 })}
          className="perspective-1400 relative w-full flex-1 min-h-[100dvh] pt-4 sm:pt-7 pb-24 sm:pb-28 flex flex-col items-center justify-between gap-4 sm:gap-6 overflow-x-hidden"
        >
          {/* Multi-Color Glowing Aurora Nebulae */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 22% 24%, rgba(236, 72, 153, 0.42) 0%, rgba(236, 72, 153, 0) 48%), radial-gradient(circle at 78% 22%, rgba(56, 189, 248, 0.36) 0%, rgba(56, 189, 248, 0) 48%), radial-gradient(circle at 50% 82%, rgba(168, 85, 247, 0.45) 0%, rgba(168, 85, 247, 0) 52%), radial-gradient(circle at 50% 50%, rgba(251, 191, 36, 0.22) 0%, rgba(17, 5, 36, 0) 68%)',
            }}
          />

          {/* Twinkling Starlight Bokeh Particles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {AURORA_STARS.map((star) => (
              <span
                key={star.id}
                className="animate-star-twinkle absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.95)]"
                style={{
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  animationDelay: star.delay,
                  animationDuration: star.dur,
                }}
              />
            ))}
          </div>

          {/* 3D Perspective Rotating Orbital Halo Rings */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center preserve-3d"
          >
            <div className="animate-ring-3d absolute w-[360px] h-[360px] sm:w-[620px] sm:h-[620px] rounded-full border-2 border-[#F472B6]/45 shadow-[0_0_32px_rgba(244,114,182,0.4),inset_0_0_26px_rgba(56,189,248,0.28)]" />
            <div className="animate-ring-3d-rev absolute w-[480px] h-[480px] sm:w-[820px] sm:h-[820px] rounded-full border border-dashed border-[#FFE8A3]/55 shadow-[0_0_34px_rgba(253,224,71,0.3)]" />
            <div className="animate-ring-3d absolute w-[590px] h-[590px] sm:w-[1000px] sm:h-[1000px] rounded-full border border-[#38BDF8]/35 shadow-[0_0_40px_rgba(56,189,248,0.28)]" />
          </div>

          {/* Upper 3D Non-Overlapping Name Ribbons (51 languages) */}
          <div
            aria-hidden="true"
            className="relative z-20 w-full space-y-2.5 sm:space-y-3 overflow-hidden transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${Math.max(-6, Math.min(12, 8 + stageTilt.rx * 0.35))}deg) rotateY(${stageTilt.ry * 0.25}deg)`,
            }}
          >
            {TOP_NAME_ROWS.map((row, rowIdx) => (
              <div key={`top-${rowIdx}`} className="w-full overflow-hidden">
                <div
                  className={`flex w-max items-center gap-2.5 sm:gap-3.5 px-2 ${
                    rowIdx % 2 === 0 ? 'animate-marquee' : 'animate-marquee-rev'
                  }`}
                >
                  {[...row, ...row].map((item, copyIdx) => {
                    const badgeStyle = JEWEL_3D_BADGES[(item.index + rowIdx) % JEWEL_3D_BADGES.length];
                    return (
                      <span
                        key={`top-${rowIdx}-${item.index}-${copyIdx}`}
                        className={`inline-flex shrink-0 items-center px-3 sm:px-4 py-1 sm:py-1.5 rounded-xl border border-b-[4px] text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap select-none ${badgeStyle}`}
                      >
                        {item.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Center Illuminated 3D Gift Pedestal (100% Unobstructed) */}
          <div className="relative z-30 shrink-0 px-4 flex flex-col items-center justify-center">
            <div
              aria-hidden="true"
              className="animate-heaven-shine pointer-events-none absolute -inset-12 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(244,114,182,0.48) 0%, rgba(253,224,71,0.26) 42%, rgba(56,189,248,0) 72%)',
              }}
            />

            <button
              type="button"
              onClick={handleOpenBox}
              aria-label="Tap to open pink gift box"
              className="animate-dark-glow relative group flex flex-col items-center justify-center text-center space-y-2.5 sm:space-y-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FFE8A3] rounded-[34px] bg-[#140826]/92 border-[3px] border-[#090410] px-6 sm:px-10 py-4 sm:py-7 transition-transform duration-300 hover:scale-[1.04] active:scale-[0.98]"
            >
              <div className="animate-gift-bob pointer-events-none relative">
                <svg
                  viewBox="0 0 220 210"
                  className="w-28 h-28 sm:w-44 sm:h-44 drop-shadow-[0_12px_28px_rgba(244,114,182,0.65)] transition-transform duration-300 group-hover:scale-105"
                >
                  <path
                    d="M110 62 C86 24, 52 34, 62 60 C70 72, 96 68, 110 62 Z"
                    fill="#FF6B9D"
                    stroke="#090410"
                    strokeWidth="4"
                  />
                  <path
                    d="M110 62 C134 24, 168 34, 158 60 C150 72, 124 68, 110 62 Z"
                    fill="#FF6B9D"
                    stroke="#090410"
                    strokeWidth="4"
                  />
                  <circle cx="110" cy="60" r="9.5" fill="#FDE047" stroke="#090410" strokeWidth="4" />
                  <rect
                    x="38"
                    y="62"
                    width="144"
                    height="30"
                    rx="7"
                    fill="#F9A8D4"
                    stroke="#090410"
                    strokeWidth="4"
                  />
                  <rect
                    x="46"
                    y="92"
                    width="128"
                    height="90"
                    rx="7"
                    fill="#EC4899"
                    stroke="#090410"
                    strokeWidth="4"
                  />
                  <rect
                    x="97"
                    y="62"
                    width="26"
                    height="120"
                    fill="#FDE047"
                    stroke="#090410"
                    strokeWidth="3.5"
                  />
                  <path
                    d="M56 105 L78 168 M68 105 L90 168 M132 105 L154 168 M144 105 L164 164"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    opacity="0.32"
                  />
                </svg>

                {/* Glowing 3D Pedestal Disc Under Box */}
                <div
                  aria-hidden="true"
                  className="-mt-3 mx-auto h-4 w-36 sm:w-44 rounded-full bg-gradient-to-r from-[#38BDF8]/70 via-[#FFE8A3]/90 to-[#F472B6]/70 shadow-[0_0_26px_rgba(253,224,71,0.75)] blur-[1px]"
                />
              </div>

              <div className="space-y-1 pointer-events-none">
                <p className="text-[11px] font-mono font-bold uppercase tracking-[0.26em] text-[#7DD3FC]">
                  100 Languages · One Name
                </p>
                <h1 className="font-serif text-3xl sm:text-5xl italic font-bold text-white drop-shadow-[0_3px_14px_rgba(244,114,182,0.65)]">
                  For you, {config.recipientName}.
                </h1>
                <p className="font-serif italic text-base font-semibold text-[#FFE8A3]">
                  (tap to open your surprise)
                </p>
              </div>
            </button>
          </div>

          {/* Lower 3D Non-Overlapping Name Ribbons (49 languages) */}
          <div
            aria-hidden="true"
            className="relative z-20 w-full space-y-2.5 sm:space-y-3 overflow-hidden transition-transform duration-200 ease-out"
            style={{
              transform: `rotateX(${Math.max(-12, Math.min(6, -8 + stageTilt.rx * 0.35))}deg) rotateY(${stageTilt.ry * 0.25}deg)`,
            }}
          >
            {BOTTOM_NAME_ROWS.map((row, rowIdx) => (
              <div key={`bot-${rowIdx}`} className="w-full overflow-hidden">
                <div
                  className={`flex w-max items-center gap-2.5 sm:gap-3.5 px-2 ${
                    rowIdx % 2 === 0 ? 'animate-marquee-rev' : 'animate-marquee'
                  }`}
                >
                  {[...row, ...row].map((item, copyIdx) => {
                    const badgeStyle = JEWEL_3D_BADGES[(item.index + rowIdx + 2) % JEWEL_3D_BADGES.length];
                    return (
                      <span
                        key={`bot-${rowIdx}-${item.index}-${copyIdx}`}
                        className={`inline-flex shrink-0 items-center px-3 sm:px-4 py-1 sm:py-1.5 rounded-xl border border-b-[4px] text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap select-none ${badgeStyle}`}
                      >
                        {item.name}
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Stage 2 & 3: 60fps Full-Screen Canvas With Flowers Flowing & Shining Revealed Card */
        <div
          className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #3B1248 0%, #1F0930 58%, #0E041A 100%)',
          }}
        >
          {/* Ambient Luminous Aurora Behind the Parted Flowers */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 25% 25%, rgba(244,114,182,0.28) 0%, transparent 48%), radial-gradient(circle at 75% 28%, rgba(253,224,71,0.24) 0%, transparent 48%), radial-gradient(circle at 50% 80%, rgba(56,189,248,0.22) 0%, transparent 52%)',
            }}
          />

          {/* Full-Screen 60fps Canvas Drawing All Smooth-Edged Lotus, Sunflower & Coral Rose Blooms */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Subtle Top-Right Close Button Back to Gift Box */}
          <button
            type="button"
            onClick={handleCloseToBox}
            aria-label="Back to gift box"
            className="fixed top-5 right-5 z-40 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#190829]/90 border-2 border-[#FFE8A3]/80 text-[#FFE8A3] shadow-[0_0_18px_rgba(253,224,71,0.35)] hover:bg-[#2F114C] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Shining Birthday Disclaimer Card Revealed Above the Parted Flower Curtains */}
          <div
            className={`relative z-30 w-full max-w-3xl max-h-[100dvh] overflow-y-auto px-4 sm:px-8 pt-16 sm:pt-16 pb-32 sm:pb-32 text-center space-y-5 will-change-[transform,opacity] transition-[opacity,transform] duration-700 ease-out ${
              curtainsParted ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4 pointer-events-none'
            }`}
          >
            <div className="relative mx-auto max-w-2xl">
              {/* Compositor-Only Soft Outer Aura Behind Card (No Blur Filter Lag) */}
              <div
                aria-hidden="true"
                className="animate-heaven-shine pointer-events-none absolute -inset-8 rounded-[44px]"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(253,224,71,0.34) 0%, rgba(244,114,182,0.26) 46%, rgba(56,189,248,0) 74%)',
                }}
              />

              {/* Twinkling Sparkle Glints Around Corners */}
              <Sparkles
                aria-hidden="true"
                className="animate-glint pointer-events-none absolute -top-4 -left-3 z-20 w-7 h-7 text-[#FDE047] drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]"
              />
              <Sparkles
                aria-hidden="true"
                style={{ animationDelay: '0.8s' }}
                className="animate-glint pointer-events-none absolute -top-3 -right-3 z-20 w-6 h-6 text-[#F472B6] drop-shadow-[0_0_12px_rgba(244,114,182,0.95)]"
              />
              <Sparkles
                aria-hidden="true"
                style={{ animationDelay: '1.4s' }}
                className="animate-glint pointer-events-none absolute -bottom-3 -left-2 z-20 w-6 h-6 text-[#7DD3FC] drop-shadow-[0_0_12px_rgba(125,211,252,0.95)]"
              />
              <Sparkles
                aria-hidden="true"
                style={{ animationDelay: '0.4s' }}
                className="animate-glint pointer-events-none absolute -bottom-4 -right-2 z-20 w-7 h-7 text-[#FDE047] drop-shadow-[0_0_12px_rgba(253,224,71,0.95)]"
              />

              {/* Main Shining Card */}
              <div className="animate-gold-frame relative overflow-hidden rounded-[32px] border-[3px] border-[#FFE8A3] bg-gradient-to-br from-[#1B062E]/95 via-[#2C093B]/95 to-[#120726]/95 px-5 sm:px-10 py-6 sm:py-9 space-y-4 text-white">
                {/* Sweeping Diagonal Glossy Light Shimmer */}
                <div
                  aria-hidden="true"
                  className="animate-card-shimmer pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />

                {/* Corner Filigree Accents */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-[#FFE8A3]/75 rounded-tl-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-[#FFE8A3]/75 rounded-tr-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-[#FFE8A3]/75 rounded-bl-xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-[#FFE8A3]/75 rounded-br-xl"
                />

                {/* Header Title & Greeting */}
                <div className="relative z-10 space-y-2.5">
                  <p className="inline-block max-w-full rounded-2xl border border-[#FFE8A3]/60 bg-[#3B104E]/85 px-4 py-2 text-xs sm:text-sm font-bold leading-snug tracking-wide text-[#FFE8A3] shadow-[0_0_18px_rgba(253,224,71,0.28)]">
                    🎂 A Little Birthday Disclaimer for 🍒🍒🍒🍒Santhiya A I 🍒🍒🍒🍒
                  </p>
                  <h1 className="font-serif text-3xl sm:text-5xl italic font-black leading-[1.2] pb-1 tracking-tight bg-gradient-to-r from-[#FFF8DC] via-[#FDE047] to-[#F9A8D4] bg-clip-text text-transparent drop-shadow-[0_4px_16px_rgba(244,114,182,0.4)]">
                    Happy Birthday, Santhiya A I ! ❤️
                  </h1>
                </div>

                {/* Opening Smile Quote */}
                <p className="relative z-10 text-base sm:text-lg leading-relaxed text-[#FFF7ED] font-semibold">
                  They say that some person&apos;s smile is the one beautiful thing that money can
                  never buy. So, keep smiling, keep laughing, and make today as special as you are!
                  😊
                </p>

                <div className="relative z-10 mx-auto w-28 h-[2px] bg-gradient-to-r from-transparent via-[#FFE8A3] to-transparent shadow-[0_0_12px_rgba(253,224,71,0.8)]" />

                {/* Disclaimer Section */}
                <div className="relative z-10 rounded-2xl border border-[#F472B6]/45 bg-[#120621]/72 px-5 sm:px-7 py-5 space-y-2.5 shadow-[inset_0_0_24px_rgba(244,114,182,0.12)]">
                  <h2 className="font-serif italic text-2xl sm:text-3xl font-bold text-[#FBCFE8] drop-shadow-[0_0_12px_rgba(244,114,182,0.45)]">
                    A Small Disclaimer 💌
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-[#F1F5F9]">
                    All the pages, messages, animations, graphics, jokes, and other content on this
                    website are created purely to share birthday wishes, spread happiness, and bring
                    a smile to your face.
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed text-[#F1F5F9]">
                    Everything here is just for fun, love, and celebration. Please don&apos;t take
                    any message, joke, or content too seriously. It&apos;s simply a little birthday
                    surprise made to make you smile!
                  </p>
                </div>

                <div className="relative z-10 mx-auto w-28 h-[2px] bg-gradient-to-r from-transparent via-[#F472B6] to-transparent shadow-[0_0_12px_rgba(244,114,182,0.8)]" />

                {/* Closing Birthday Wish */}
                <div className="relative z-10 space-y-1.5">
                  <p className="font-serif italic text-xl sm:text-2xl font-black text-[#FFE8A3] drop-shadow-[0_0_12px_rgba(253,224,71,0.45)]">
                    Once again, Happy Birthday, Santhiya! 🍒🎉
                  </p>
                  <p className="text-base sm:text-lg font-bold text-white">
                    Keep smiling, because your smile is priceless! ❤️
                  </p>
                </div>

                {/* Primary Surprise Button */}
                <div className="relative z-10 pt-2 flex justify-center">
                  <button
                    type="button"
                    onClick={() => onNavigate('surprise')}
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl border-2 border-[#FFE8A3] bg-gradient-to-r from-[#6D28D9] via-[#BE185D] to-[#0284C7] text-white text-sm sm:text-base font-black shadow-[0_0_28px_rgba(244,114,182,0.55)] hover:scale-[1.03] hover:brightness-115 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3]"
                  >
                    <Sparkles className="w-4 h-4 text-[#FFE8A3]" />
                    <span>Open Your Birthday Surprise</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Subtle Part Flowers Button While Flowing (Clears bottom-center nav dock) */}
          {!curtainsParted && (
            <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40">
              <button
                type="button"
                onClick={() => setCurtainsParted(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1A082C]/92 border-2 border-[#FFE8A3] text-xs font-bold text-[#FFE8A3] shadow-[0_0_22px_rgba(253,224,71,0.45)] hover:bg-[#2F104E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Part Flowers</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
