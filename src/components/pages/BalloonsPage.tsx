import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  X,
} from 'lucide-react';
import type { GreetingConfig, PageId } from '../../types/folio';
import { FlowerGardenBackdrop } from '../FlowerGardenBackdrop';
import { CelebrationBurstOverlay } from '../CelebrationBurstOverlay';
import { playCrackerPopSound } from '../../utils/celebrationSounds';

interface BalloonsPageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  onSetVideoDucking?: (ducked: boolean) => void;
}

interface BalloonSurprise {
  id: number;
  labelLine1: string;
  labelLine2: string;
  title: string;
  caption: string;
  kind: 'video' | 'image';
  src: string;
  alt: string;
  gradTop: string;
  gradMid: string;
  gradBot: string;
  textColor: string;
  floatDur: string;
  floatDelay: string;
}

const BALLOON_SURPRISES: BalloonSurprise[] = [
  {
    id: 1,
    labelLine1: 'Nee Siricha',
    labelLine2: 'Azhagu ♡',
    title: 'Pongal-la Irukkum Milagu...',
    caption: 'Nee siricha romba azhagu — indha smile-ku naan dhaan fan-u.',
    kind: 'video',
    src: '/assets/aistudio/_Pongal-la_irukkum_Milagu_madhiri..._____Nee_siricha_romba_azhagu______Indha_smile-ku_naan_dhaan_fan-u______Tag_that_special_person__fd68a280.mp4',
    alt: 'Shinchan blushing animated video with Tamil birthday compliment',
    gradTop: '#FDA4AF',
    gradMid: '#F43F5E',
    gradBot: '#BE123C',
    textColor: '#FFFFFF',
    floatDur: '4.2s',
    floatDelay: '0s',
  },
  {
    id: 2,
    labelLine1: 'Pure Effort',
    labelLine2: 'Matters ♥',
    title: "It's the Effort That Makes It Priceless",
    caption: 'Every little bloom gathered by hand, just to watch your face light up.',
    kind: 'video',
    src: '/assets/aistudio/It_s_the_effort_that_makes_it_priceless_____dudububulove__dudububu__foreverlove__effortsmatter__handmade_MP4__e5e39675.mp4',
    alt: 'Dudu weaving a flower crown for Bubu in a sunny meadow video',
    gradTop: '#FDE68A',
    gradMid: '#F59E0B',
    gradBot: '#B45309',
    textColor: '#1E1B18',
    floatDur: '4.8s',
    floatDelay: '0.45s',
  },
  {
    id: 3,
    labelLine1: 'Prettiest',
    labelLine2: 'Girl ♡',
    title: 'The Prettiest Smile',
    caption: '“I see the prettiest girl I have ever seen in my whole life...”',
    kind: 'video',
    src: '/assets/aistudio/Sundays_at_Tiffany_s_is_a_2010_American_romantic_fantasy_television_film_based_on_the_novel_by_James_Patterson_and_Gabrielle_Charbonnet._The_story_follows_J__ad6e5e3a.mp4',
    alt: 'Sweet scene saying I see the prettiest girl I ever seen in my whole life',
    gradTop: '#BAE6FD',
    gradMid: '#0EA5E9',
    gradBot: '#0369A1',
    textColor: '#FFFFFF',
    floatDur: '4.5s',
    floatDelay: '0.9s',
  },
  {
    id: 4,
    labelLine1: 'Un Kannu',
    labelLine2: 'Azhagu ♡',
    title: 'Kadaiyila Irukku Bunu...',
    caption: 'Avlo azhaga irukku un kannu — shining brighter than every star.',
    kind: 'image',
    src: '/assets/aistudio/Cringe_meme___tag_that_girl__.._.._..__memes__shinchanmemes__tamilmemes__like_WEBP__a50db756.webp',
    alt: 'Bunny-hood Shinchan with sparkly eyes saying Avlo azhaga irukku un kannu',
    gradTop: '#DDD6FE',
    gradMid: '#8B5CF6',
    gradBot: '#5B21B6',
    textColor: '#FFFFFF',
    floatDur: '5.1s',
    floatDelay: '1.3s',
  },
];

export function BalloonsPage({ config, onNavigate, onSetVideoDucking }: BalloonsPageProps) {
  const [openedIds, setOpenedIds] = useState<number[]>([]);
  const [activeBalloonId, setActiveBalloonId] = useState<number | null>(null);
  const [burstingBalloonId, setBurstingBalloonId] = useState<number | null>(null);
  const [mediaError, setMediaError] = useState(false);

  const modalVideoRef = useRef<HTMLVideoElement | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  const activeIndex = BALLOON_SURPRISES.findIndex((b) => b.id === activeBalloonId);
  const activeBalloon = activeIndex >= 0 ? BALLOON_SURPRISES[activeIndex] : null;

  useEffect(() => {
    setMediaError(false);
    const videoEl = modalVideoRef.current;
    if (!videoEl || !activeBalloon || activeBalloon.kind !== 'video') {
      onSetVideoDucking?.(false);
      return;
    }
    onSetVideoDucking?.(true);
    videoEl.currentTime = 0;
    videoEl.muted = false;
    videoEl
      .play()
      .then(() => onSetVideoDucking?.(true))
      .catch(() => {
        onSetVideoDucking?.(false);
      });
  }, [activeBalloon, onSetVideoDucking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveBalloonId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      onSetVideoDucking?.(false);
      window.removeEventListener('keydown', onKeyDown);
      if (burstTimerRef.current) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, [onSetVideoDucking]);

  const handleOpenBalloon = (id: number) => {
    if (burstingBalloonId !== null) return;
    setOpenedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    playCrackerPopSound();
    setBurstingBalloonId(id);

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    burstTimerRef.current = window.setTimeout(
      () => {
        setBurstingBalloonId(null);
        setActiveBalloonId(id);
      },
      reducedMotion ? 240 : 1450
    );
  };

  const handleStepBalloon = (dir: -1 | 1) => {
    if (activeIndex < 0) return;
    const nextIdx = (activeIndex + dir + BALLOON_SURPRISES.length) % BALLOON_SURPRISES.length;
    const next = BALLOON_SURPRISES[nextIdx];
    setOpenedIds((prev) => (prev.includes(next.id) ? prev : [...prev, next.id]));
    playCrackerPopSound();
    setActiveBalloonId(next.id);
  };

  return (
    <section className="relative w-full min-h-[100dvh] px-4 sm:px-8 lg:px-12 pt-6 pb-28 sm:pt-8 sm:pb-28 flex flex-col justify-between overflow-x-hidden bg-[#120b1c]">
      <FlowerGardenBackdrop />
      <CelebrationBurstOverlay
        active={burstingBalloonId !== null}
        mode="balloon"
        headline={burstingBalloonId ? 'Pop! Surprise Opening...' : undefined}
      />

      {/* Top Navigation Back + Progress Counter */}
      <div className="relative z-10 mx-auto w-full max-w-6xl flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('surprise')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#090410] bg-[#12091E]/88 text-xs font-bold text-[#FFE8A3] shadow-[0_0_18px_rgba(244,114,182,0.4)] hover:bg-[#23123A] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Gifts</span>
        </button>

        <span className="text-xs sm:text-sm font-mono font-bold text-[#FFE8A3] tabular-nums bg-[#12091E]/88 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] shadow-[0_0_18px_rgba(56,189,248,0.35)]">
          {openedIds.length} of {BALLOON_SURPRISES.length} Balloons Opened
        </span>
      </div>

      {/* Center Stage: Header + 4 Floating Balloons */}
      <div className="animate-page-enter relative z-10 mx-auto w-full max-w-6xl py-6 flex-1 flex flex-col items-center justify-center space-y-8 sm:space-y-12">
        <div className="animate-dark-glow text-center space-y-2.5 max-w-2xl rounded-3xl border-[3px] border-[#090410] bg-[#12081F]/84 px-6 sm:px-10 py-5">
          <p className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.22em] text-[#FDE68A] font-bold">
            <Sparkles className="w-3.5 h-3.5 text-[#F472B6]" />
            <span>Four Hidden Surprises for {config.recipientName}</span>
          </p>
          <h1 className="font-serif italic text-4xl sm:text-6xl font-bold text-white tracking-tight drop-shadow-[0_2px_10px_rgba(244,114,182,0.55)]">
            Pop Each Balloon to Reveal
          </h1>
          <p className="text-sm sm:text-base font-medium text-[#FCE7F3]">
            Every balloon holds something special just for you—tap any one of them to open it.
          </p>
        </div>

        {/* 4 Attractive Sculpted Balloons Grid */}
        <div className="w-full grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 items-end justify-items-center pt-2">
          {BALLOON_SURPRISES.map((balloon) => {
            const isOpened = openedIds.includes(balloon.id);
            const gradId = `balloon-grad-${balloon.id}`;
            return (
              <button
                key={balloon.id}
                type="button"
                onClick={() => handleOpenBalloon(balloon.id)}
                aria-label={`Open balloon ${balloon.id}: ${balloon.labelLine1} ${balloon.labelLine2}`}
                style={
                  {
                    '--balloon-dur': balloon.floatDur,
                    '--balloon-delay': balloon.floatDelay,
                  } as React.CSSProperties
                }
                className="animate-balloon-float group relative flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#0369A1] rounded-3xl p-2"
              >
                <div className="relative transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                  <svg
                    viewBox="0 0 180 270"
                    className="w-36 sm:w-44 lg:w-48 h-auto"
                    style={{
                      filter: `drop-shadow(0 0 2px #090410) drop-shadow(0 0 14px ${balloon.gradMid}) drop-shadow(0 18px 26px rgba(0,0,0,0.68))`,
                    }}
                    aria-hidden="true"
                  >
                    <defs>
                      <radialGradient id={gradId} cx="34%" cy="28%" r="68%">
                        <stop offset="0%" stopColor={balloon.gradTop} />
                        <stop offset="55%" stopColor={balloon.gradMid} />
                        <stop offset="100%" stopColor={balloon.gradBot} />
                      </radialGradient>
                    </defs>

                    {/* Gentle Curvy Balloon Ribbon String */}
                    <path
                      d="M90 198 Q78 220 94 238 Q105 252 88 268"
                      fill="none"
                      stroke="#FFE8A3"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      opacity="0.95"
                    />

                    {/* Balloon Tie Knot */}
                    <polygon points="82,199 98,199 90,187" fill={balloon.gradBot} stroke="#090410" strokeWidth="2.8" />

                    {/* Glossy Teardrop Balloon Body with Bold Dark Outline */}
                    <path
                      d="M90 12 C42 12, 16 50, 16 94 C16 142, 56 178, 90 190 C124 178, 164 142, 164 94 C164 50, 138 12, 90 12 Z"
                      fill={`url(#${gradId})`}
                      stroke={isOpened ? '#FFE8A3' : '#090410'}
                      strokeWidth={isOpened ? '5' : '4.5'}
                    />

                    {/* Specular Gloss Highlight */}
                    <ellipse
                      cx="54"
                      cy="54"
                      rx="14"
                      ry="28"
                      transform="rotate(-24 54 54)"
                      fill="rgba(255,255,255,0.45)"
                    />
                    <circle cx="44" cy="90" r="5" fill="rgba(255,255,255,0.4)" />

                    {/* Text Written Cleanly Inside Each Balloon */}
                    <text
                      x="90"
                      y="94"
                      textAnchor="middle"
                      fill={balloon.textColor}
                      className="font-serif italic font-bold"
                      fontSize="20"
                    >
                      {balloon.labelLine1}
                    </text>
                    <text
                      x="90"
                      y="119"
                      textAnchor="middle"
                      fill={balloon.textColor}
                      className="font-serif italic font-bold"
                      fontSize="19"
                    >
                      {balloon.labelLine2}
                    </text>
                    <text
                      x="90"
                      y="150"
                      textAnchor="middle"
                      fill={balloon.textColor}
                      fontSize="10"
                      fontWeight="700"
                      opacity="0.92"
                    >
                      {isOpened ? 'OPENED · REPLAY' : 'TAP TO POP'}
                    </text>
                  </svg>

                  {isOpened && (
                    <span className="absolute top-3 right-3 inline-flex items-center justify-center w-7 h-7 rounded-full bg-white text-[#0369A1] shadow-md border border-[#7DD3FC]">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Bar -> Continue to Heart Lock */}
      <div className="relative z-10 mx-auto w-full max-w-6xl pt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('lock')}
          className="animate-dark-glow inline-flex items-center gap-2.5 px-8 py-4 rounded-xl border-2 border-[#090410] bg-gradient-to-r from-[#1A0B2E] via-[#3B0F47] to-[#1A0B2E] text-[#FFE8A3] text-sm sm:text-base font-bold hover:brightness-125 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3]"
        >
          <span>Continue to Heart Lock</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Fullscreen Lightbox Modal Highlighting the Opened Balloon's Uploaded Content */}
      {activeBalloon && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeBalloon.title}
          onClick={() => setActiveBalloonId(null)}
          className="fixed inset-0 z-50 bg-[#05020C]/88 p-4 sm:p-8 flex items-center justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop-in relative w-full max-w-2xl rounded-[28px] border-2 border-[#FFE8A3] bg-[#0F081D]/96 p-5 sm:p-7 shadow-[0_0_65px_rgba(244,114,182,0.45)] space-y-5 text-white"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#FDE68A] font-semibold">
                  Balloon {activeBalloon.id} of {BALLOON_SURPRISES.length}
                </p>
                <h2 className="font-serif italic text-2xl sm:text-3xl font-bold text-white">
                  {activeBalloon.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setActiveBalloonId(null)}
                aria-label="Close surprise"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#FFE8A3]/45 bg-[#1E1036] text-[#FFE8A3] hover:bg-[#311A54] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#040812] overflow-hidden flex items-center justify-center min-h-[280px] sm:min-h-[360px] ring-4 ring-[#FDE68A] shadow-[0_0_42px_rgba(253,230,138,0.4)]">
              {!mediaError ? (
                activeBalloon.kind === 'video' ? (
                  <video
                    key={activeBalloon.id}
                    ref={modalVideoRef}
                    src={activeBalloon.src}
                    controls
                    autoPlay
                    playsInline
                    onPlay={() => onSetVideoDucking?.(true)}
                    onPause={() => onSetVideoDucking?.(false)}
                    onEnded={() => onSetVideoDucking?.(false)}
                    onError={() => {
                      setMediaError(true);
                      onSetVideoDucking?.(false);
                    }}
                    className="max-h-[60dvh] w-full object-contain"
                  />
                ) : (
                  <img
                    key={activeBalloon.id}
                    src={activeBalloon.src}
                    alt={activeBalloon.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setMediaError(true)}
                    className="max-h-[60dvh] w-full object-contain"
                  />
                )
              ) : (
                <div className="p-8 text-center text-white space-y-2">
                  <Sparkles className="w-8 h-8 mx-auto text-[#7DD3FC]" />
                  <p className="font-serif italic text-xl">{activeBalloon.title}</p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <p className="text-sm sm:text-base font-medium text-[#FCE7F3]">
                {activeBalloon.caption}
              </p>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => handleStepBalloon(-1)}
                  aria-label="Previous balloon"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#FFE8A3]/45 bg-[#1E1036] text-[#FFE8A3] hover:bg-[#311A54] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepBalloon(1)}
                  aria-label="Next balloon"
                  className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-gradient-to-r from-[#E11D48] to-[#9333EA] text-white text-xs font-bold hover:brightness-110 transition-all cursor-pointer whitespace-nowrap"
                >
                  <span>Next Balloon</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
