import { useEffect, useId, useState, type CSSProperties } from 'react';

export type ShinchanPose =
  | 'welcome'
  | 'upside-down'
  | 'back-turn'
  | 'singer'
  | 'balloons'
  | 'peek-wave';

const POSE_ASSETS: Record<
  ShinchanPose,
  { animatedSrc: string; fallbackSrc: string; alt: string }
> = {
  welcome: {
    animatedSrc: '/assets/aistudio/shinchan_welcome.webp',
    fallbackSrc: '/assets/aistudio/shinchan_welcome_clean.png',
    alt: 'Shinchan dancing and waving happily',
  },
  'upside-down': {
    animatedSrc: '/assets/aistudio/shinchan_howdare.webp',
    fallbackSrc: '/assets/aistudio/shinchan_howdare_clean.png',
    alt: 'Shinchan tumbling upside down in a funny tantrum',
  },
  'back-turn': {
    animatedSrc: '/assets/aistudio/shinchan_excited.webp',
    fallbackSrc: '/assets/aistudio/shinchan_excited_clean.png',
    alt: 'Shinchan shyly looking over his shoulder with blushing cheeks',
  },
  singer: {
    animatedSrc: '/assets/aistudio/shinchan_singer.webp',
    fallbackSrc: '/assets/aistudio/shinchan_singer_clean.png',
    alt: 'Shinchan singing happily into his yellow broom microphone',
  },
  balloons: {
    animatedSrc: '/assets/aistudio/shinchan_balloons.webp',
    fallbackSrc: '/assets/aistudio/shinchan_balloons_clean.png',
    alt: 'Shinchan holding blue and pink heart balloons',
  },
  'peek-wave': {
    animatedSrc: '/assets/aistudio/shinchan_blessing.webp',
    fallbackSrc: '/assets/aistudio/shinchan_blessing_clean.png',
    alt: 'Shinchan blinking sweetly while hugging a little red heart',
  },
};

// Cached transparent-background cutout from the uploaded plush teddy photo
let cachedTeddySpriteUrl: string | null = null;
let teddySpritePromise: Promise<string | null> | null = null;

function getCleanPlushTeddyUrl(): Promise<string | null> {
  if (cachedTeddySpriteUrl) return Promise.resolve(cachedTeddySpriteUrl);
  if (teddySpritePromise) return teddySpritePromise;

  teddySpritePromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth || 480;
        const h = img.naturalHeight || 639;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        // Edge-seeded flood fill removes only outer white backdrop while protecting cream snout & paws
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isOuterWhite = (idx4: number) => {
          const r = data[idx4];
          const g = data[idx4 + 1];
          const b = data[idx4 + 2];
          return r >= 232 && g >= 232 && b >= 230 && Math.max(r, g, b) - Math.min(r, g, b) <= 18;
        };

        const pushPixel = (pIdx: number) => {
          if (visited[pIdx]) return;
          if (!isOuterWhite(pIdx * 4)) return;
          visited[pIdx] = 1;
          queue[tail++] = pIdx;
        };

        for (let x = 0; x < w; x++) {
          pushPixel(x);
          pushPixel((h - 1) * w + x);
        }
        for (let y = 0; y < h; y++) {
          pushPixel(y * w);
          pushPixel(y * w + (w - 1));
        }

        while (head < tail) {
          const cur = queue[head++];
          data[cur * 4 + 3] = 0;
          const cx = cur % w;
          const cy = (cur - cx) / w;

          if (cx > 0) pushPixel(cur - 1);
          if (cx < w - 1) pushPixel(cur + 1);
          if (cy > 0) pushPixel(cur - w);
          if (cy < h - 1) pushPixel(cur + w);
        }

        ctx.putImageData(imgData, 0, 0);
        cachedTeddySpriteUrl = canvas.toDataURL('image/png');
        resolve(cachedTeddySpriteUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = '/assets/aistudio/shared_image_f4b6d9a2.jpg';
  });

  return teddySpritePromise;
}

export function FluffyCloudSvg({
  className = 'w-64 h-auto',
  opacity = 0.98,
  variant = 'day',
}: {
  className?: string;
  opacity?: number;
  variant?: 'day' | 'galaxy';
}) {
  const uid = useId().replace(/:/g, '');
  const gradId = `cloud3d-${variant}-${uid}`;
  const highlightId = `cloud3d-rim-${variant}-${uid}`;

  return (
    <svg viewBox="0 0 340 154" className={className} style={{ opacity }} aria-hidden="true">
      <defs>
        {variant === 'day' ? (
          <>
            <linearGradient id={gradId} x1="15%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="48%" stopColor="#F8FCFF" />
              <stop offset="82%" stopColor="#DDF2FE" />
              <stop offset="100%" stopColor="#B8E5FC" />
            </linearGradient>
            <linearGradient id={highlightId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="100%" stopColor="#FFFDF5" stopOpacity="0.1" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient id={gradId} x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#4F66B8" stopOpacity="0.96" />
              <stop offset="52%" stopColor="#263775" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#121C46" stopOpacity="0.96" />
            </linearGradient>
            <linearGradient id={highlightId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E2E8F0" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* Bottom 3D Volume Shadow Ridge */}
      <path
        d="M52 136 C25 136, 12 118, 14 96 C16 74, 34 58, 54 56 C61 28, 86 12, 114 12 C138 12, 158 24, 168 42 C180 30, 198 22, 218 22 C248 22, 272 44, 276 72 C304 75, 326 94, 324 115 C322 128, 310 136, 294 136 Z"
        fill={variant === 'day' ? '#7DD3FC' : '#060A1D'}
        opacity={variant === 'day' ? 0.32 : 0.78}
        transform="translate(5, 8)"
      />

      {/* Crisp Sculpted Cloud Silhouette */}
      <path
        d="M52 132 C25 132, 12 114, 14 92 C16 70, 34 54, 54 52 C61 24, 86 8, 114 8 C138 8, 158 20, 168 38 C180 26, 198 18, 218 18 C248 18, 272 40, 276 68 C304 71, 326 90, 324 111 C322 124, 310 132, 294 132 Z"
        fill={`url(#${gradId})`}
        stroke={variant === 'day' ? '#FFFFFF' : 'rgba(191, 219, 254, 0.58)'}
        strokeWidth="2.5"
      />

      {/* Upper 3D Puff Specular Lobe */}
      <path
        d="M66 56 C74 30, 96 18, 118 18 C138 18, 154 30, 162 46 C174 34, 194 28, 214 30 C236 32, 254 46, 260 66 C230 60, 196 68, 168 62 C134 54, 96 58, 66 56 Z"
        fill={`url(#${highlightId})`}
      />
    </svg>
  );
}

// 14 Crisp 3D Floating Clouds Arranged Across Layered Depths
const FOURTEEN_3D_CLOUDS: Array<{
  id: number;
  posClass: string;
  sizeClass: string;
  x: string;
  y: string;
  dur: string;
  delay: string;
  opacity: number;
  zDepth: number;
}> = [
  { id: 1, posClass: '-top-6 -left-12 sm:left-2', sizeClass: 'w-56 sm:w-80', x: '28px', y: '-10px', dur: '11s', delay: '0s', opacity: 0.98, zDepth: 2 },
  { id: 2, posClass: '-top-2 left-[22%]', sizeClass: 'w-44 sm:w-64', x: '18px', y: '8px', dur: '13.5s', delay: '0.8s', opacity: 0.92, zDepth: 1 },
  { id: 3, posClass: 'top-2 left-[52%]', sizeClass: 'w-48 sm:w-72', x: '-22px', y: '-9px', dur: '12.2s', delay: '1.4s', opacity: 0.92, zDepth: 1 },
  { id: 4, posClass: '-top-4 -right-12 sm:right-2', sizeClass: 'w-56 sm:w-84', x: '-26px', y: '10px', dur: '11.8s', delay: '0.4s', opacity: 0.98, zDepth: 2 },
  { id: 5, posClass: 'top-[20%] -left-14', sizeClass: 'w-52 sm:w-76', x: '24px', y: '-12px', dur: '14s', delay: '1.1s', opacity: 0.94, zDepth: 2 },
  { id: 6, posClass: 'top-[22%] -right-14', sizeClass: 'w-52 sm:w-76', x: '-24px', y: '12px', dur: '14.5s', delay: '0.5s', opacity: 0.94, zDepth: 2 },
  { id: 7, posClass: 'top-[42%] left-[8%]', sizeClass: 'w-44 sm:w-56', x: '20px', y: '-8px', dur: '15.2s', delay: '2.1s', opacity: 0.85, zDepth: 0 },
  { id: 8, posClass: 'top-[44%] right-[10%]', sizeClass: 'w-48 sm:w-60', x: '-20px', y: '9px', dur: '16s', delay: '1.7s', opacity: 0.85, zDepth: 0 },
  { id: 9, posClass: 'top-[62%] -left-14', sizeClass: 'w-56 sm:w-80', x: '26px', y: '-11px', dur: '12.8s', delay: '0.3s', opacity: 0.94, zDepth: 2 },
  { id: 10, posClass: 'top-[64%] -right-14', sizeClass: 'w-56 sm:w-80', x: '-26px', y: '11px', dur: '13.2s', delay: '0.9s', opacity: 0.94, zDepth: 2 },
  { id: 11, posClass: '-bottom-8 -left-10 sm:left-4', sizeClass: 'w-64 sm:w-96', x: '30px', y: '-8px', dur: '14.8s', delay: '0.2s', opacity: 0.98, zDepth: 3 },
  { id: 12, posClass: '-bottom-10 left-[26%]', sizeClass: 'w-60 sm:w-88', x: '-18px', y: '7px', dur: '15.6s', delay: '1.5s', opacity: 0.94, zDepth: 2 },
  { id: 13, posClass: '-bottom-10 right-[24%]', sizeClass: 'w-56 sm:w-88', x: '20px', y: '-7px', dur: '16.2s', delay: '2.0s', opacity: 0.94, zDepth: 2 },
  { id: 14, posClass: '-bottom-8 -right-10 sm:right-4', sizeClass: 'w-64 sm:w-96', x: '-30px', y: '8px', dur: '14.2s', delay: '0.7s', opacity: 0.98, zDepth: 3 },
];

export interface WingedTeddyPalette {
  id: number;
  name: string;
  primaryHex: string;
  secondaryHex: string;
  creamHex: string;
  darkHex: string;
  bowHex: string;
  bowAccentHex: string;
  wingHex: string;
  photoFilter: string;
}

export const TEDDY_COLOR_PALETTES: WingedTeddyPalette[] = [
  { id: 1, name: 'Honey Caramel', primaryHex: '#DFB68C', secondaryHex: '#C59668', creamHex: '#FBF1E3', darkHex: '#4A2C16', bowHex: '#78350F', bowAccentHex: '#F59E0B', wingHex: '#FFFFFF', photoFilter: 'saturate(1.08) brightness(1.06)' },
  { id: 2, name: 'Rose Blush', primaryHex: '#F9A8D4', secondaryHex: '#EC4899', creamHex: '#FDF2F8', darkHex: '#500724', bowHex: '#BE185D', bowAccentHex: '#FBCFE8', wingHex: '#FFF1F2', photoFilter: 'sepia(0.18) hue-rotate(316deg) saturate(1.28) brightness(1.08)' },
  { id: 3, name: 'Heavenly Pearl', primaryHex: '#F8FAFC', secondaryHex: '#CBD5E1', creamHex: '#FFFFFF', darkHex: '#1E293B', bowHex: '#0284C7', bowAccentHex: '#BAE6FD', wingHex: '#FFFFFF', photoFilter: 'saturate(0.32) brightness(1.18) contrast(0.98)' },
  { id: 4, name: 'Soft Sky', primaryHex: '#93C5FD', secondaryHex: '#3B82F6', creamHex: '#EFF6FF', darkHex: '#1E3A8A', bowHex: '#1D4ED8', bowAccentHex: '#DBEAFE', wingHex: '#F0F9FF', photoFilter: 'sepia(0.16) hue-rotate(176deg) saturate(1.25) brightness(1.09)' },
  { id: 5, name: 'Lilac Dream', primaryHex: '#D8B4FE', secondaryHex: '#9333EA', creamHex: '#FAF5FF', darkHex: '#3B0764', bowHex: '#6B21A8', bowAccentHex: '#E9D5FF', wingHex: '#FAF5FF', photoFilter: 'sepia(0.16) hue-rotate(256deg) saturate(1.24) brightness(1.07)' },
  { id: 6, name: 'Golden Sunlight', primaryHex: '#FDE68A', secondaryHex: '#F59E0B', creamHex: '#FFFBEB', darkHex: '#451A03', bowHex: '#B45309', bowAccentHex: '#FDE68A', wingHex: '#FFFBEB', photoFilter: 'sepia(0.22) hue-rotate(8deg) saturate(1.32) brightness(1.1)' },
  { id: 7, name: 'Peach Cream', primaryHex: '#FDBA74', secondaryHex: '#EA580C', creamHex: '#FFF7ED', darkHex: '#431407', bowHex: '#C2410C', bowAccentHex: '#FED7AA', wingHex: '#FFF7ED', photoFilter: 'sepia(0.12) hue-rotate(344deg) saturate(1.22) brightness(1.08)' },
  { id: 8, name: 'Mint Pastel', primaryHex: '#A7F3D0', secondaryHex: '#10B981', creamHex: '#ECFDF5', darkHex: '#064E3B', bowHex: '#047857', bowAccentHex: '#A7F3D0', wingHex: '#ECFDF5', photoFilter: 'sepia(0.18) hue-rotate(116deg) saturate(1.18) brightness(1.09)' },
  { id: 9, name: 'Warm Cocoa', primaryHex: '#C49A6C', secondaryHex: '#8C6239', creamHex: '#FAF0E6', darkHex: '#3E2723', bowHex: '#5D4037', bowAccentHex: '#E6CCB2', wingHex: '#FFFDF9', photoFilter: 'saturate(1.12) brightness(0.98) contrast(1.04)' },
  { id: 10, name: 'Celestial Cream', primaryHex: '#FDE2E4', secondaryHex: '#E29578', creamHex: '#FFF8F6', darkHex: '#3D1E26', bowHex: '#9D174D', bowAccentHex: '#FBCFE8', wingHex: '#FFFFFF', photoFilter: 'sepia(0.14) hue-rotate(326deg) saturate(1.14) brightness(1.12)' },
];

export function WingedPlushTeddySvg({
  palette = TEDDY_COLOR_PALETTES[0],
  className = 'w-28 sm:w-36 h-auto',
}: {
  palette?: WingedTeddyPalette;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const furGradId = `teddy-fur-${palette.id}-${uid}`;
  const wingGradId = `teddy-wing-${palette.id}-${uid}`;
  const haloGradId = `teddy-halo-${palette.id}-${uid}`;
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(cachedTeddySpriteUrl);

  useEffect(() => {
    let active = true;
    if (!cachedTeddySpriteUrl) {
      getCleanPlushTeddyUrl().then((url) => {
        if (active && url) setCutoutUrl(url);
      });
    }
    return () => {
      active = false;
    };
  }, []);

  if (cutoutUrl) {
    return (
      <div className={`relative inline-flex items-center justify-center select-none ${className}`}>
        {/* Heavenly Radiant Golden-White Shining Halo Aura Around Teddy */}
        <div
          aria-hidden="true"
          className="animate-heaven-shine pointer-events-none absolute -inset-4 rounded-full blur-xl"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.92) 0%, rgba(254,243,199,0.52) 48%, rgba(186,230,253,0) 76%)',
          }}
        />

        {/* Feathered Pearl-White Heavenly Angel Wings Behind the Real Plush Teddy */}
        <svg
          viewBox="0 0 280 190"
          className="pointer-events-none absolute -inset-x-[26%] top-[14%] w-[152%] h-auto z-0 drop-shadow-[0_0_16px_rgba(255,255,255,0.95)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="65%" stopColor="#F8FCFF" stopOpacity="0.94" />
              <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.82" />
            </linearGradient>
            <radialGradient id={haloGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFFDF5" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="140" cy="94" rx="72" ry="52" fill={`url(#${haloGradId})`} />

          {/* Left Feathered Wing */}
          <g className="animate-wing-flutter origin-[94px_96px]">
            <path
              d="M90 84 C52 24, 4 30, 8 70 C10 92, 34 98, 20 112 C12 122, 42 128, 32 140 C26 148, 60 144, 92 114 Z"
              fill={`url(#${wingGradId})`}
              stroke="rgba(255,255,255,0.98)"
              strokeWidth="2"
            />
            <path
              d="M84 92 C58 58, 28 60, 26 78 M84 102 C60 88, 38 94, 34 108 M86 110 C66 112, 48 122, 46 130"
              fill="none"
              stroke="rgba(186,230,253,0.75)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>

          {/* Right Feathered Wing */}
          <g className="animate-wing-flutter origin-[186px_96px]">
            <path
              d="M190 84 C228 24, 276 30, 272 70 C270 92, 246 98, 260 112 C268 122, 238 128, 248 140 C254 148, 220 144, 188 114 Z"
              fill={`url(#${wingGradId})`}
              stroke="rgba(255,255,255,0.98)"
              strokeWidth="2"
            />
            <path
              d="M196 92 C222 58, 252 60, 254 78 M196 102 C220 88, 242 94, 246 108 M194 110 C214 112, 232 122, 234 130"
              fill="none"
              stroke="rgba(186,230,253,0.75)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        </svg>

        <img
          src={cutoutUrl}
          alt=""
          aria-hidden="true"
          style={{
            filter: `${palette.photoFilter} drop-shadow(0 0 12px rgba(255,255,255,0.95)) drop-shadow(0 10px 18px rgba(7,89,133,0.22))`,
          }}
          className="relative z-10 w-full h-auto object-contain pointer-events-none"
        />
      </div>
    );
  }

  return (
    <svg viewBox="0 0 220 230" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={furGradId} cx="42%" cy="34%" r="68%">
          <stop offset="0%" stopColor={palette.primaryHex} />
          <stop offset="78%" stopColor={palette.primaryHex} />
          <stop offset="100%" stopColor={palette.secondaryHex} />
        </radialGradient>
        <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.wingHex} stopOpacity="0.98" />
          <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.72" />
        </linearGradient>
      </defs>

      <g className="animate-wing-flutter origin-[82px_108px]">
        <path
          d="M78 106 C46 72, 10 68, 12 96 C14 114, 38 118, 28 128 C20 136, 46 144, 78 124 Z"
          fill={`url(#${wingGradId})`}
          stroke="#7DD3FC"
          strokeWidth="2"
        />
      </g>
      <g className="animate-wing-flutter origin-[138px_108px]">
        <path
          d="M142 106 C174 72, 210 68, 208 96 C206 114, 182 118, 192 128 C200 136, 174 144, 142 124 Z"
          fill={`url(#${wingGradId})`}
          stroke="#7DD3FC"
          strokeWidth="2"
        />
      </g>

      <circle cx="64" cy="40" r="22" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <circle cx="156" cy="40" r="22" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <ellipse cx="52" cy="138" rx="18" ry="34" transform="rotate(24 52 138)" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <ellipse cx="168" cy="138" rx="18" ry="34" transform="rotate(-24 168 138)" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <ellipse cx="110" cy="144" rx="52" ry="50" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <ellipse cx="110" cy="126" rx="34" ry="26" fill={palette.creamHex} opacity="0.92" />
      <ellipse cx="110" cy="68" rx="52" ry="44" fill={`url(#${furGradId})`} stroke={palette.secondaryHex} strokeWidth="2" />
      <circle cx="91" cy="56" r="5" fill="#18120F" />
      <circle cx="129" cy="56" r="5" fill="#18120F" />
      <ellipse cx="110" cy="80" rx="28" ry="20" fill={palette.creamHex} />
      <ellipse cx="110" cy="71" rx="12" ry="7" fill={palette.secondaryHex} />
      <ellipse cx="64" cy="186" rx="28" ry="27" fill={`url(#${furGradId})`} />
      <ellipse cx="64" cy="188" rx="21" ry="20" fill={palette.creamHex} />
      <ellipse cx="156" cy="186" rx="28" ry="27" fill={`url(#${furGradId})`} />
      <ellipse cx="156" cy="188" rx="21" ry="20" fill={palette.creamHex} />
    </svg>
  );
}

// 10 BIG Different-Coloured Flying Winged Teddies (5 Left->Right, 5 Right->Left)
const TEN_FLYING_TEDDIES = [
  { palette: TEDDY_COLOR_PALETTES[0], dir: 'right' as const, top: '4%', dur: '16s', delay: '-2s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[1], dir: 'left' as const, top: '12%', dur: '18s', delay: '-6s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[2], dir: 'right' as const, top: '21%', dur: '15s', delay: '-9s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[3], dir: 'left' as const, top: '31%', dur: '19s', delay: '-13s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[4], dir: 'right' as const, top: '40%', dur: '17s', delay: '-4s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[5], dir: 'left' as const, top: '49%', dur: '16.5s', delay: '-11s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[6], dir: 'right' as const, top: '59%', dur: '18.5s', delay: '-14s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[7], dir: 'left' as const, top: '67%', dur: '15.5s', delay: '-3s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[8], dir: 'right' as const, top: '74%', dur: '17.5s', delay: '-8s', size: 'w-24 sm:w-32 lg:w-40' },
  { palette: TEDDY_COLOR_PALETTES[9], dir: 'left' as const, top: '81%', dur: '19.5s', delay: '-16s', size: 'w-24 sm:w-32 lg:w-40' },
];

const SKY_NAME_BALLOONS = [
  { id: 1, label: 'Santhiya', left: '2.5%', top: '16%', topHex: '#FDA4AF', midHex: '#F43F5E', botHex: '#BE123C', dur: '4.6s', delay: '0s', size: 'w-16 sm:w-20' },
  { id: 2, label: 'சாந்தியா', left: '87%', top: '13%', topHex: '#FDE68A', midHex: '#F59E0B', botHex: '#B45309', dur: '5.1s', delay: '0.5s', size: 'w-16 sm:w-20' },
  { id: 3, label: 'Santhiya ♡', left: '3%', top: '67%', topHex: '#DDD6FE', midHex: '#8B5CF6', botHex: '#5B21B6', dur: '4.9s', delay: '0.8s', size: 'w-14 sm:w-18' },
  { id: 4, label: 'Santhiya', left: '88%', top: '63%', topHex: '#A7F3D0', midHex: '#10B981', botHex: '#047857', dur: '5.3s', delay: '1.1s', size: 'w-14 sm:w-18' },
  { id: 5, label: '✨ S ✨', left: '48%', top: '2%', topHex: '#BAE6FD', midHex: '#0EA5E9', botHex: '#0369A1', dur: '4.4s', delay: '0.3s', size: 'w-12 sm:w-16' },
];

const HEAVEN_STARDUST_MOTES = [
  { id: 1, left: '8%', top: '14%', dur: '5.6s', delay: '0s', size: 7 },
  { id: 2, left: '19%', top: '34%', dur: '6.8s', delay: '0.7s', size: 5 },
  { id: 3, left: '34%', top: '9%', dur: '5.2s', delay: '1.2s', size: 8 },
  { id: 4, left: '52%', top: '18%', dur: '6.4s', delay: '0.3s', size: 6 },
  { id: 5, left: '68%', top: '8%', dur: '5.9s', delay: '1.5s', size: 8 },
  { id: 6, left: '82%', top: '26%', dur: '6.1s', delay: '0.9s', size: 6 },
  { id: 7, left: '91%', top: '48%', dur: '5.5s', delay: '1.8s', size: 7 },
  { id: 8, left: '12%', top: '76%', dur: '6.6s', delay: '0.4s', size: 6 },
  { id: 9, left: '46%', top: '86%', dur: '5.8s', delay: '1.1s', size: 7 },
  { id: 10, left: '85%', top: '82%', dur: '6.2s', delay: '0.6s', size: 8 },
];

export function SkyCloudBackdrop({
  recipientName = 'Santhiya',
  variant = 'day',
  hideTeddies = false,
}: {
  recipientName?: string;
  variant?: 'day' | 'galaxy';
  hideTeddies?: boolean;
}) {
  const uid = useId().replace(/:/g, '');

  return (
    <>
      {/* Layer 1 (Background Sky, Sunbeams & 14 3D Clouds) */}
      <div
        aria-hidden="true"
        className="perspective-1200 preserve-3d pointer-events-none fixed inset-0 overflow-hidden z-[1]"
      >
        {/* Heavenly Golden-White Sunbeams & Pearl Glow */}
        {variant === 'day' ? (
          <>
            <svg
              viewBox="0 0 1200 800"
              preserveAspectRatio="xMidYMin slice"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-75"
            >
              <defs>
                <linearGradient id={`heaven-beam-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
                  <stop offset="45%" stopColor="#FFFDF5" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </linearGradient>
              </defs>
              <polygon points="560,-20 80,800 320,800" fill={`url(#heaven-beam-${uid})`} />
              <polygon points="600,-20 430,800 770,800" fill={`url(#heaven-beam-${uid})`} />
              <polygon points="640,-20 880,800 1120,800" fill={`url(#heaven-beam-${uid})`} />
            </svg>
            <div
              className="absolute -top-28 left-1/2 -translate-x-1/2 w-[960px] h-[440px] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.9) 0%, rgba(254, 249, 195, 0.36) 44%, rgba(186, 230, 253, 0) 74%)',
              }}
            />
            {HEAVEN_STARDUST_MOTES.map((mote) => (
              <span
                key={mote.id}
                className="animate-mote absolute rounded-full bg-white"
                style={
                  {
                    left: mote.left,
                    top: mote.top,
                    width: `${mote.size}px`,
                    height: `${mote.size}px`,
                    boxShadow: '0 0 14px 4px rgba(255, 255, 255, 0.95)',
                    '--mote-dur': mote.dur,
                    '--mote-delay': mote.delay,
                  } as CSSProperties
                }
              />
            ))}
          </>
        ) : (
          <div
            className="absolute -top-24 left-1/2 -translate-x-1/2 w-[880px] h-[400px] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(147, 197, 253, 0.2) 0%, rgba(99, 102, 241, 0.08) 52%, transparent 76%)',
            }}
          />
        )}

        {FOURTEEN_3D_CLOUDS.map((cloud) => (
          <div
            key={cloud.id}
            className={`animate-cloud-3d absolute ${cloud.posClass}`}
            style={
              {
                zIndex: cloud.zDepth,
                '--c3d-x': cloud.x,
                '--c3d-y': cloud.y,
                '--c3d-dur': cloud.dur,
                '--c3d-delay': cloud.delay,
              } as CSSProperties
            }
          >
            <FluffyCloudSvg
              variant={variant}
              opacity={variant === 'galaxy' ? Math.min(0.86, cloud.opacity) : cloud.opacity}
              className={`${cloud.sizeClass} h-auto ${
                variant === 'day'
                  ? 'drop-shadow-[0_0_20px_rgba(255,255,255,0.8)] drop-shadow-[0_14px_22px_rgba(7,89,133,0.14)]'
                  : 'drop-shadow-[0_14px_26px_rgba(2,6,23,0.8)]'
              }`}
            />
          </div>
        ))}
      </div>

      {/* Layer 2 (Behind Content Cards z-[2], Zero Overlap on Shinchan or Text): 10 Shining Winged Teddies + Name Balloons */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-[2]"
      >
        {SKY_NAME_BALLOONS.map((balloon) => {
          const displayLabel = balloon.id === 1 || balloon.id === 4 ? recipientName : balloon.label;
          const gradId = `sky-bal-${uid}-${balloon.id}`;
          return (
            <div
              key={balloon.id}
              style={
                {
                  left: balloon.left,
                  top: balloon.top,
                  '--balloon-dur': balloon.dur,
                  '--balloon-delay': balloon.delay,
                } as CSSProperties
              }
              className={`animate-balloon-float absolute ${balloon.size} opacity-95`}
            >
              <svg
                viewBox="0 0 110 165"
                className="w-full h-auto drop-shadow-[0_12px_18px_rgba(7,89,133,0.28)]"
              >
                <defs>
                  <radialGradient id={gradId} cx="34%" cy="28%" r="68%">
                    <stop offset="0%" stopColor={balloon.topHex} />
                    <stop offset="55%" stopColor={balloon.midHex} />
                    <stop offset="100%" stopColor={balloon.botHex} />
                  </radialGradient>
                </defs>
                <path
                  d="M55 114 Q45 130 58 144 Q64 154 52 164"
                  fill="none"
                  stroke={variant === 'galaxy' ? '#FFE8A3' : '#0B2545'}
                  strokeWidth="1.9"
                  opacity="0.72"
                />
                <polygon points="49,114 61,114 55,105" fill={balloon.botHex} />
                <path
                  d="M55 8 C24 8, 9 32, 9 60 C9 89, 34 108, 55 112 C76 108, 101 89, 101 60 C101 32, 86 8, 55 8 Z"
                  fill={`url(#${gradId})`}
                  stroke="rgba(255,255,255,0.85)"
                  strokeWidth="2"
                />
                <ellipse
                  cx="34"
                  cy="34"
                  rx="8"
                  ry="16"
                  transform="rotate(-24 34 34)"
                  fill="rgba(255,255,255,0.45)"
                />
                <text
                  x="55"
                  y="67"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  className="font-serif italic font-bold"
                  fontSize="16"
                  style={{ textShadow: '0 1px 3px rgba(0,0,0,0.42)' }}
                >
                  {displayLabel}
                </text>
              </svg>
            </div>
          );
        })}

        {/* 10 BIG Different-Coloured Winged Plush Teddies Flying Left->Right & Right->Left */}
        {!hideTeddies &&
          TEN_FLYING_TEDDIES.map((teddy) => (
            <div
              key={teddy.palette.id}
              style={
                {
                  top: teddy.top,
                  left: 0,
                  '--fly-dur': teddy.dur,
                  '--fly-delay': teddy.delay,
                } as CSSProperties
              }
              className={`absolute ${
                teddy.dir === 'right' ? 'animate-teddy-right' : 'animate-teddy-left'
              }`}
            >
              <WingedPlushTeddySvg
                palette={teddy.palette}
                className={`${teddy.size} h-auto`}
              />
            </div>
          ))}
      </div>
    </>
  );
}

export function CloudCornerSwirls() {
  return (
    <>
      <svg
        viewBox="0 0 280 200"
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-44 sm:w-64 h-auto"
      >
        <path
          d="M0 0 L260 0 C225 46, 175 44, 152 72 C128 102, 74 96, 54 134 C34 166, 14 176, 0 184 Z"
          fill="#BAE6FD"
          opacity="0.58"
        />
        <path
          d="M0 0 L215 0 C184 36, 146 34, 122 58 C96 82, 54 78, 36 112 C20 138, 10 148, 0 154 Z"
          fill="#E0F2FE"
          opacity="0.88"
        />
        <path
          d="M0 0 L155 0 C134 24, 104 26, 86 44 C64 66, 36 62, 22 90 C12 108, 6 116, 0 120 Z"
          fill="#FFFFFF"
          opacity="0.95"
        />
      </svg>

      <svg
        viewBox="0 0 280 160"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-40 sm:w-56 h-auto"
      >
        <path
          d="M0 160 L0 44 C36 48, 56 76, 92 78 C134 80, 154 114, 198 118 C228 120, 248 140, 266 160 Z"
          fill="#BAE6FD"
          opacity="0.52"
        />
        <path
          d="M0 160 L0 74 C30 78, 50 100, 82 102 C116 104, 134 128, 172 134 C194 138, 210 148, 224 160 Z"
          fill="#FFFFFF"
          opacity="0.92"
        />
      </svg>
    </>
  );
}

export function ShinchanCharacter({
  pose,
  className = 'w-48 sm:w-56 h-auto',
  heavenGlow = true,
}: {
  pose: ShinchanPose;
  className?: string;
  heavenGlow?: boolean;
}) {
  const [useFallback, setUseFallback] = useState(false);
  const [failed, setFailed] = useState(false);
  const asset = POSE_ASSETS[pose];

  if (failed) {
    return (
      <div
        className={`${className} min-h-[8rem] rounded-2xl bg-[#E0F2FE] flex items-center justify-center px-3 text-center text-xs font-bold text-black`}
      >
        {asset.alt}
      </div>
    );
  }

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`}>
      {heavenGlow && (
        <div
          aria-hidden="true"
          className="animate-heaven-shine pointer-events-none absolute -inset-8 rounded-full opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(16,8,28,0.72) 0%, rgba(190,24,93,0.34) 44%, rgba(251,191,36,0.16) 64%, rgba(0,0,0,0) 78%)',
          }}
        />
      )}
      <img
        src={useFallback ? asset.fallbackSrc : asset.animatedSrc}
        alt={asset.alt}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => {
          if (!useFallback) {
            setUseFallback(true);
          } else {
            setFailed(true);
          }
        }}
        style={{
          filter:
            'drop-shadow(0 0 2px #090410) drop-shadow(0 0 4px #090410) drop-shadow(0 0 7px rgba(9,4,16,0.9)) drop-shadow(0 14px 24px rgba(0,0,0,0.72))',
        }}
        className="relative z-10 w-full h-auto max-w-full object-contain select-none pointer-events-none contrast-[1.06] saturate-[1.08]"
      />
    </div>
  );
}

export type GiftBoxColorVariant = 'pink' | 'blue' | 'purple' | 'gold';

const GIFT_BOX_THEMES: Record<
  GiftBoxColorVariant,
  {
    lidTop: string;
    lidRim: string;
    frontFace: string;
    sideFace: string;
    stroke: string;
    ribbonLight: string;
    ribbonMid: string;
    ribbonDark: string;
    scriptInk: string;
  }
> = {
  pink: {
    lidTop: '#FBB6CE',
    lidRim: '#F48FB1',
    frontFace: '#F0719A',
    sideFace: '#E35B88',
    stroke: '#AD1457',
    ribbonLight: '#FFF5F8',
    ribbonMid: '#FDE2EC',
    ribbonDark: '#E9B9CA',
    scriptInk: '#4A0E24',
  },
  blue: {
    lidTop: '#93C5FD',
    lidRim: '#60A5FA',
    frontFace: '#3B82F6',
    sideFace: '#2563EB',
    stroke: '#1E3A8A',
    ribbonLight: '#F0F9FF',
    ribbonMid: '#DBEAFE',
    ribbonDark: '#93C5FD',
    scriptInk: '#082F49',
  },
  purple: {
    lidTop: '#D8B4FE',
    lidRim: '#C084FC',
    frontFace: '#A855F7',
    sideFace: '#9333EA',
    stroke: '#4C1D95',
    ribbonLight: '#FAF5FF',
    ribbonMid: '#F3E8FF',
    ribbonDark: '#D8B4FE',
    scriptInk: '#2E1065',
  },
  gold: {
    lidTop: '#FDE68A',
    lidRim: '#F59E0B',
    frontFace: '#D97706',
    sideFace: '#B45309',
    stroke: '#78350F',
    ribbonLight: '#FFFBEB',
    ribbonMid: '#FEF3C7',
    ribbonDark: '#FCD34D',
    scriptInk: '#451A03',
  },
};

export function PinkRibbonGiftIcon({
  opened = false,
  variant = 'pink',
  labelName = 'Santhiya',
  className = 'w-32 sm:w-44 h-auto',
}: {
  opened?: boolean;
  variant?: GiftBoxColorVariant;
  labelName?: string;
  className?: string;
}) {
  const uid = useId().replace(/:/g, '');
  const theme = GIFT_BOX_THEMES[variant];

  return (
    <svg
      viewBox="0 0 240 195"
      aria-hidden="true"
      className={`${className} select-none transition-transform duration-300 drop-shadow-[0_18px_26px_rgba(7,89,133,0.28)] ${
        opened ? 'scale-95 opacity-95' : 'group-hover:scale-105'
      }`}
    >
      <defs>
        <linearGradient id={`box-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.lidTop} />
          <stop offset="100%" stopColor={theme.lidRim} />
        </linearGradient>
        <linearGradient id={`box-front-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={theme.frontFace} />
          <stop offset="100%" stopColor={theme.sideFace} />
        </linearGradient>
        <linearGradient id={`box-rib-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.ribbonLight} />
          <stop offset="55%" stopColor={theme.ribbonMid} />
          <stop offset="100%" stopColor={theme.ribbonDark} />
        </linearGradient>
      </defs>

      <polygon
        points="20,68 92,102 92,166 20,130"
        fill={theme.sideFace}
        stroke={theme.stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="92,102 222,74 222,138 92,166"
        fill={`url(#box-front-${uid})`}
        stroke={theme.stroke}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <g className={opened ? 'origin-[20px_68px] -rotate-6 -translate-y-3' : ''}>
        <polygon
          points="16,52 92,88 92,126 16,90"
          fill={theme.lidRim}
          stroke={theme.stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="92,88 226,60 226,98 92,126"
          fill={theme.lidRim}
          stroke={theme.stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="16,52 148,26 226,60 92,88"
          fill={`url(#box-top-${uid})`}
          stroke={theme.stroke}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <text
          x="120"
          y="60"
          textAnchor="middle"
          transform="rotate(-11 120 60)"
          fill={theme.scriptInk}
          className="font-serif italic font-bold"
          fontSize="21"
        >
          {labelName}
        </text>
      </g>

      <polygon points="150,76 164,73 164,151 150,154" fill={theme.stroke} opacity="0.22" />
      <path
        d="M156 105 C154 134, 158 164, 178 186 L196 180 C179 156, 171 128, 165 103 Z"
        fill={`url(#box-rib-${uid})`}
        stroke={theme.stroke}
        strokeWidth="1.5"
      />
      <path
        d="M163 102 C182 130, 206 154, 232 162 L236 149 C211 140, 189 119, 171 99 Z"
        fill={`url(#box-rib-${uid})`}
        stroke={theme.stroke}
        strokeWidth="1.5"
      />
      <path
        d="M156 96 C128 78, 114 98, 126 112 C136 120, 148 110, 156 102 Z"
        fill={`url(#box-rib-${uid})`}
        stroke={theme.stroke}
        strokeWidth="1.6"
      />
      <path
        d="M164 95 C192 72, 212 90, 202 106 C194 116, 174 108, 164 101 Z"
        fill={`url(#box-rib-${uid})`}
        stroke={theme.stroke}
        strokeWidth="1.6"
      />
      <ellipse
        cx="160"
        cy="98"
        rx="8"
        ry="7"
        fill={theme.ribbonLight}
        stroke={theme.stroke}
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function BlueClotheslineBow({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 30 L18 54 L26 50 L32 34 Z" fill="#0369A1" />
      <path d="M32 30 L46 54 L38 50 L32 34 Z" fill="#0369A1" />
      <path
        d="M32 28 C16 14, 6 26, 14 36 C20 42, 28 36, 32 30 Z"
        fill="#38BDF8"
        stroke="#0C4A6E"
        strokeWidth="2"
      />
      <path
        d="M32 28 C48 14, 58 26, 50 36 C44 42, 36 36, 32 30 Z"
        fill="#38BDF8"
        stroke="#0C4A6E"
        strokeWidth="2"
      />
      <circle cx="32" cy="29" r="5.5" fill="#7DD3FC" stroke="#0C4A6E" strokeWidth="2" />
    </svg>
  );
}

const CANDLE_FLAME_POSITIONS = [
  { left: '27.2%', top: '3.2%' },
  { left: '36.6%', top: '3.5%' },
  { left: '46.2%', top: '2.4%' },
  { left: '55.4%', top: '3.8%' },
  { left: '66.4%', top: '3.2%' },
  { left: '75.8%', top: '4.5%' },
  { left: '85.8%', top: '3.4%' },
];

export function InteractiveMakeAWishCake() {
  const [wishMade, setWishMade] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex flex-col items-center space-y-3">
      <div
        onClick={() => setWishMade((prev) => !prev)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setWishMade((prev) => !prev);
          }
        }}
        aria-label={wishMade ? 'Wish made! Tap cake to relight candles' : 'Tap cake to make a wish'}
        className="relative cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0369A1] rounded-2xl p-1"
      >
        {!failed ? (
          <div className="relative w-64 sm:w-80">
            <img
              src="/assets/aistudio/shinchan_cake.png"
              alt="Two-tier birthday cake with seven lit candles"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setFailed(true)}
              className={`w-full h-auto object-contain transition-all duration-300 ${
                wishMade ? 'brightness-95 scale-[0.98]' : 'hover:scale-[1.02]'
              }`}
            />

            {!wishMade ? (
              CANDLE_FLAME_POSITIONS.map((pos, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{ left: pos.left, top: pos.top }}
                  className="pointer-events-none absolute -translate-x-1/2"
                >
                  <span className="animate-flame-halo absolute left-1/2 top-1/2 h-5 w-5 rounded-full bg-amber-300/60 blur-[3px]" />
                  <span className="animate-flame block h-3.5 w-2 rounded-full bg-gradient-to-t from-orange-500 via-amber-300 to-yellow-100 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />
                </span>
              ))
            ) : (
              CANDLE_FLAME_POSITIONS.map((pos, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{
                    left: pos.left,
                    top: pos.top,
                    ['--smoke-drift' as string]: `${(idx % 2 === 0 ? 1 : -1) * 10}px`,
                  }}
                  className="animate-smoke pointer-events-none absolute h-3 w-3 rounded-full bg-[#CBD5E1]/80 blur-[1.5px]"
                />
              ))
            )}
          </div>
        ) : (
          <div className="w-64 h-52 sm:w-80 sm:h-64 rounded-2xl bg-[#E0F2FE] border-2 border-[#0284C7] flex items-center justify-center font-serif font-bold text-xl text-black">
            Birthday Cake
          </div>
        )}

        {wishMade && (
          <div className="animate-pop-in pointer-events-none absolute inset-x-0 top-10 flex justify-center">
            <span className="rounded-full bg-white/95 border border-black/25 px-4 py-1.5 font-serif italic text-base sm:text-lg font-bold text-black shadow-md">
              Wish sent with love!
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setWishMade((prev) => !prev)}
        className="px-5 py-2.5 rounded-full border-2 border-black bg-gradient-to-b from-[#FFFFFF] via-[#BAE6FD] to-[#7DD3FC] text-black text-xs sm:text-sm font-bold shadow-sm hover:brightness-105 transition-all cursor-pointer whitespace-nowrap"
      >
        {wishMade ? 'Wish Made! Tap to Relight' : 'Tap Cake to Make a Wish'}
      </button>
    </div>
  );
}
