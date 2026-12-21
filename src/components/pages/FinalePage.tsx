import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  Wand2,
  Wind,
} from 'lucide-react';
import realCakeImg from '../../assets/images/finale_artisan_cake_1796656414416.jpg';
import type { GreetingConfig, PageId } from '../../types/folio';
import { CelebrationBurstOverlay } from '../CelebrationBurstOverlay';
import { PinkRibbonGiftIcon, SkyCloudBackdrop } from '../ShinchanIllustrations';
import {
  playCandleBlowSound,
  playCrackerPopSound,
  playGiftOpenSound,
  playMagicShowSound,
} from '../../utils/celebrationSounds';

interface FinalePageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  isMusicPlaying?: boolean;
  onToggleMusic?: () => void;
  onEnsureMusic?: () => void;
}

type FinaleStage = 'video' | 'cake' | 'magic' | 'card';

const OPENING_VIDEO_SRC =
  '/assets/aistudio/Your_brain_processes_music_differently_than_words.__Heard_enough_times_inside_the_music__the_words_settle_in_and_start_to_feel_like_your_own_thoughts._Sort_o_b9e688fb.mp4';

const FINAL_FLORAL_CARD_IMG = '/assets/aistudio/shared_image_493a34d9.png';

// Five candles anchored by their base firmly along the open top buttercream rim of finale_artisan_cake_1796656414416.jpg
const CAKE_CANDLE_SLOTS = [
  { left: '46.5%', top: '37.2%', heightPct: '11.5%' },
  { left: '51.8%', top: '37.6%', heightPct: '12.5%' },
  { left: '57.1%', top: '37.8%', heightPct: '13.5%' },
  { left: '62.4%', top: '37.6%', heightPct: '12.5%' },
  { left: '67.7%', top: '37.2%', heightPct: '11.5%' },
];

const GALAXY_STARS = Array.from({ length: 54 }, (_, idx) => ({
  id: idx,
  left: `${(idx * 17.7 + 2.5) % 98}%`,
  top: `${(idx * 13.9 + 3) % 95}%`,
  size: idx % 7 === 0 ? 4.5 : idx % 3 === 0 ? 3 : 2,
  dur: `${2.2 + (idx % 5) * 0.6}s`,
  delay: `${(idx % 8) * 0.35}s`,
  minOpacity: idx % 2 === 0 ? '0.25' : '0.5',
  gold: idx % 4 === 0,
}));

const SHOOTING_STARS = [
  { id: 1, left: '10%', top: '9%', dur: '6.2s', delay: '0.4s' },
  { id: 2, left: '48%', top: '7%', dur: '7.8s', delay: '2.5s' },
  { id: 3, left: '26%', top: '18%', dur: '8.8s', delay: '4.8s' },
];

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, idx) => {
  const colors = ['#FFE7A3', '#F43F5E', '#7DD3FC', '#E4C584', '#FFFFFF', '#C084FC'];
  return {
    left: `${(idx * 3.55) % 98}%`,
    color: colors[idx % colors.length],
    width: idx % 3 === 0 ? 10 : 7,
    height: idx % 2 === 0 ? 16 : 9,
    dur: `${3.6 + (idx % 5) * 0.5}s`,
    delay: `${(idx % 7) * 0.25}s`,
    x: `${(idx % 2 === 0 ? 1 : -1) * (24 + (idx % 4) * 20)}px`,
    rot: `${180 + (idx % 5) * 70}deg`,
  };
});

function GalaxyWhiteMoonAndRays() {
  const uid = useId().replace(/:/g, '');

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {/* Bold Diagonal White Moonlight Rays Streaming Across Dark Galaxy Sky */}
      <svg
        viewBox="0 0 1200 800"
        preserveAspectRatio="xMaxYMin slice"
        className="absolute inset-0 w-full h-full opacity-70"
      >
        <defs>
          <linearGradient id={`ray-grad-${uid}`} x1="88%" y1="10%" x2="12%" y2="88%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
            <stop offset="40%" stopColor="#E2E8F0" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points="1075,88 0,280 0,415" fill={`url(#ray-grad-${uid})`} />
        <polygon points="1075,88 30,690 250,800" fill={`url(#ray-grad-${uid})`} />
        <polygon points="1075,88 470,800 690,800" fill={`url(#ray-grad-${uid})`} />
        <polygon points="1075,88 860,800 1040,800" fill={`url(#ray-grad-${uid})`} />
        <polygon points="1075,88 0,65 0,170" fill={`url(#ray-grad-${uid})`} />
      </svg>

      {/* Luminous White Full Moon + Crisp Corona Halo */}
      <div className="absolute top-6 right-6 sm:top-10 sm:right-14 flex items-center justify-center">
        <div
          className="absolute w-56 h-56 sm:w-80 sm:h-80 rounded-full opacity-70"
          style={{
            background:
              'radial-gradient(circle, rgba(255,255,255,0.75) 0%, rgba(191,219,254,0.28) 45%, transparent 74%)',
          }}
        />
        <svg
          viewBox="0 0 120 120"
          className="relative w-20 h-20 sm:w-28 sm:h-28 drop-shadow-[0_0_28px_rgba(255,255,255,0.98)]"
        >
          <defs>
            <radialGradient id={`white-moon-${uid}`} cx="36%" cy="34%" r="66%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="72%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="60" r="50" fill={`url(#white-moon-${uid})`} />
          <circle cx="42" cy="46" r="6.5" fill="#E2E8F0" opacity="0.65" />
          <circle cx="74" cy="40" r="4.5" fill="#CBD5E1" opacity="0.55" />
          <circle cx="68" cy="74" r="8" fill="#E2E8F0" opacity="0.55" />
          <circle cx="46" cy="78" r="3.5" fill="#CBD5E1" opacity="0.5" />
        </svg>
      </div>
    </div>
  );
}

export function FinalePage({
  config,
  onNavigate,
  isMusicPlaying = false,
  onToggleMusic,
  onEnsureMusic,
}: FinalePageProps) {
  const [stage, setStage] = useState<FinaleStage>('video');
  const [videoError, setVideoError] = useState(false);
  const [cakeError, setCakeError] = useState(false);
  const [candlesLit, setCandlesLit] = useState<boolean[]>([true, true, true, true, true]);
  const [boxClicked, setBoxClicked] = useState(false);
  const [showMagicBurst, setShowMagicBurst] = useState(false);
  const [cardTilt, setCardTilt] = useState({ rx: 0, ry: 0 });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const ambientCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageTimerRef = useRef<number | null>(null);
  const magicTimersRef = useRef<number[]>([]);

  const litCount = candlesLit.filter(Boolean).length;
  const allCandlesOff = litCount === 0;

  useEffect(() => {
    return () => {
      if (stageTimerRef.current) {
        window.clearTimeout(stageTimerRef.current);
      }
      magicTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Mirror video frames smoothly onto full-screen ambient backdrop canvas so sides blend seamlessly on laptops
  useEffect(() => {
    if (stage !== 'video') return;
    let rafId = 0;
    let lastDraw = 0;
    const drawAmbient = (now: number) => {
      if (now - lastDraw >= 90) {
        lastDraw = now;
        const vid = videoRef.current;
        const canvas = ambientCanvasRef.current;
        if (vid && canvas && vid.readyState >= 2) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          }
        }
      }
      rafId = window.requestAnimationFrame(drawAmbient);
    };
    rafId = window.requestAnimationFrame(drawAmbient);
    return () => window.cancelAnimationFrame(rafId);
  }, [stage]);

  // Auto-play full-screen opening flower video strictly MUTED so Kurunchiragu plays cleanly
  useEffect(() => {
    if (stage !== 'video') return;
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    vid.muted = true;
    vid.volume = 0;
    vid.play().catch(() => {
      // User can tap native play button
    });
    onEnsureMusic?.();
  }, [stage, onEnsureMusic]);

  // Choreography for Act 3: 3D Magic Box spins & bursts open -> reveals final greeting card
  useEffect(() => {
    if (stage !== 'magic') return;
    setBoxClicked(false);
    playMagicShowSound();

    const t1 = window.setTimeout(() => {
      setBoxClicked(true);
      playGiftOpenSound();
      playCrackerPopSound();
      setShowMagicBurst(true);
    }, 1150);
    const t2 = window.setTimeout(() => {
      setStage('card');
    }, 2400);
    const t3 = window.setTimeout(() => {
      setShowMagicBurst(false);
    }, 3000);

    magicTimersRef.current = [t1, t2, t3];
    return () => {
      [t1, t2, t3].forEach((id) => window.clearTimeout(id));
    };
  }, [stage]);

  const triggerMagicShowTransition = () => {
    if (stageTimerRef.current) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      setStage('magic');
    }, 900);
  };

  const handleExtinguishCandle = (index: number) => {
    onEnsureMusic?.();
    playCandleBlowSound();
    setCandlesLit((prev) => {
      const next = prev.map((lit, i) => (i === index ? false : lit));
      if (next.every((v) => !v)) {
        triggerMagicShowTransition();
      }
      return next;
    });
  };

  const handleBlowAllCandles = () => {
    onEnsureMusic?.();
    playCandleBlowSound();
    setCandlesLit([false, false, false, false, false]);
    triggerMagicShowTransition();
  };

  const handleClickMagicBox = () => {
    if (boxClicked) return;
    magicTimersRef.current.forEach((id) => window.clearTimeout(id));
    setBoxClicked(true);
    playGiftOpenSound();
    playCrackerPopSound();
    setShowMagicBurst(true);
    const t1 = window.setTimeout(() => setStage('card'), 1250);
    const t2 = window.setTimeout(() => setShowMagicBurst(false), 1750);
    magicTimersRef.current = [t1, t2];
  };

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setCardTilt({
      rx: Number((-py * 6).toFixed(2)),
      ry: Number((px * 7).toFixed(2)),
    });
  };

  const handleFireworksBurst = () => {
    if (stageTimerRef.current) {
      window.clearTimeout(stageTimerRef.current);
    }
    playCrackerPopSound();
    setShowMagicBurst(false);
    window.requestAnimationFrame(() => {
      setShowMagicBurst(true);
      stageTimerRef.current = window.setTimeout(() => setShowMagicBurst(false), 1650);
    });
  };

  return (
    <section
      className="relative w-full min-h-[100dvh] text-[#FAF8F3] px-4 sm:px-8 lg:px-14 pt-6 pb-28 sm:pt-8 sm:pb-28 flex flex-col justify-between overflow-x-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 78% 12%, #1B2B63 0%, #09102A 42%, #030510 100%)',
      }}
    >
      {/* Galaxy Universe Stars, Milky Way Nebula, Shooting Stars */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-45"
          style={{
            background:
              'linear-gradient(125deg, rgba(16, 28, 72, 0) 20%, rgba(99, 102, 241, 0.22) 48%, rgba(236, 72, 153, 0.14) 64%, rgba(5, 9, 24, 0) 88%)',
          }}
        />

        {GALAXY_STARS.map((star) => (
          <span
            key={star.id}
            className="animate-star-twinkle absolute rounded-full"
            style={
              {
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
                backgroundColor: star.gold ? '#FFE8A3' : '#FFFFFF',
                boxShadow: star.gold
                  ? '0 0 12px rgba(255, 232, 163, 0.95)'
                  : '0 0 8px rgba(255, 255, 255, 0.9)',
                '--star-dur': star.dur,
                '--star-delay': star.delay,
                '--star-min': star.minOpacity,
              } as CSSProperties
            }
          />
        ))}

        {SHOOTING_STARS.map((s) => (
          <span
            key={s.id}
            className="animate-shooting-star absolute h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-[#FFE8A3] to-white opacity-0"
            style={
              {
                left: s.left,
                top: s.top,
                '--shoot-dur': s.dur,
                '--shoot-delay': s.delay,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {/* Prominent White Full Moon With Shining Light Rays */}
      <GalaxyWhiteMoonAndRays />

      {/* 14 Midnight-Lit 3D Clouds + Floating Name Balloons (No Teddies) */}
      <SkyCloudBackdrop variant="galaxy" recipientName={config.recipientName} hideTeddies />

      {/* Continuous Starry Confetti Cascade On Opened Grand Gold Card */}
      {stage === 'card' && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
          {CONFETTI_PIECES.map((piece, idx) => (
            <span
              key={idx}
              className="animate-confetti absolute top-0 rounded-[2px]"
              style={
                {
                  left: piece.left,
                  width: `${piece.width}px`,
                  height: `${piece.height}px`,
                  backgroundColor: piece.color,
                  '--confetti-dur': piece.dur,
                  '--confetti-delay': piece.delay,
                  '--confetti-x': piece.x,
                  '--confetti-rot': piece.rot,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* 1,090 Colour Papers, Crackers & Flower Burst */}
      <CelebrationBurstOverlay
        active={showMagicBurst}
        mode="gift"
        headline={stage === 'magic' ? 'Opening Your Grand Greeting Card...' : undefined}
      />

      {/* ACT 1: FULL-SCREEN PRELUDE VIDEO (Fits Entire Video With Blended Ambient Sides) */}
      {stage === 'video' && (
        <div className="fixed inset-0 z-40 h-[100dvh] w-screen bg-black flex items-center justify-center overflow-hidden">
          <canvas
            ref={ambientCanvasRef}
            width={64}
            height={112}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-115 blur-2xl saturate-125 brightness-90 opacity-95"
          />

          {!videoError ? (
            <video
              ref={videoRef}
              src={OPENING_VIDEO_SRC}
              controls
              autoPlay
              muted
              playsInline
              onPlay={() => onEnsureMusic?.()}
              onVolumeChange={(e) => {
                if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
                  e.currentTarget.muted = true;
                  e.currentTarget.volume = 0;
                }
              }}
              onEnded={() => setStage('cake')}
              onError={() => setVideoError(true)}
              className="relative z-10 h-full w-full object-contain object-center drop-shadow-[0_0_48px_rgba(0,0,0,0.45)]"
            />
          ) : (
            <div className="relative z-10 p-10 text-center space-y-3 text-[#FAF8F3]">
              <Sparkles className="w-10 h-10 mx-auto text-[#FFE8A3]" />
              <p className="font-serif italic text-3xl">Good things are coming, {config.recipientName}</p>
            </div>
          )}

          {/* Top-Left Back + Bottom-Right Kurunchiragu Song & Continue Controls Over Full-Screen Video */}
          <button
            type="button"
            onClick={() => onNavigate('songs')}
            className="fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-white/25 bg-black/65 text-xs font-semibold text-white hover:bg-black/85 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Songs</span>
          </button>

          <div className="fixed bottom-24 sm:bottom-20 right-4 sm:right-8 z-50 flex flex-wrap items-center justify-end gap-3">
            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-black/75 border border-white/30 text-xs font-semibold text-white hover:bg-black/90 transition-colors cursor-pointer"
              >
                {isMusicPlaying ? (
                  <>
                    <Volume2 className="w-4 h-4 text-[#FFE8A3]" />
                    <span>Kurunchiragu On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-4 h-4 text-[#FFE8A3]" />
                    <span>Play Kurunchiragu</span>
                  </>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onEnsureMusic?.();
                setStage('cake');
              }}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#E4C584] to-[#F7DC94] text-[#0B1120] text-xs sm:text-sm font-bold shadow-xl hover:brightness-105 transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Continue to Birthday Cake</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Top Navigation Bar (Acts 2, 3, 4) */}
      {stage !== 'video' && (
        <div className="relative z-30 mx-auto w-full max-w-6xl flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('songs')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-white/25 bg-[#0A1128]/90 text-xs font-medium text-[#FAF8F3] hover:bg-[#16234D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Songs</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            {onToggleMusic && (
              <button
                type="button"
                onClick={onToggleMusic}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#FFE8A3]/40 bg-[#0A1128]/90 text-xs font-semibold text-[#FFE8A3] hover:bg-[#16234D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isMusicPlaying ? (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Kurunchiragu On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Play Kurunchiragu</span>
                  </>
                )}
              </button>
            )}

            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#FFE8A3] bg-[#0A1128]/85 px-3.5 py-1.5 rounded-xl border border-[#FFE8A3]/30">
              {stage === 'cake' && `3D Birthday Cake · ${config.recipientName}`}
              {stage === 'magic' && 'Royal 3D Magic Box'}
              {stage === 'card' && `Grand Royal Greeting Card · ${config.recipientName}`}
            </span>
          </div>
        </div>
      )}

      {/* Main Dynamic Stage */}
      {stage !== 'video' && (
        <div className="animate-page-enter relative z-30 mx-auto w-full max-w-5xl py-4 flex-1 flex flex-col items-center justify-center">
          {/* ACT 2: SMOOTH 3D ANIMATED CAKE CUTTING STAGE (NO TEDDY) */}
          {stage === 'cake' && (
            <div className="perspective-1400 relative animate-pop-in w-full max-w-3xl rounded-[32px] border-2 border-[#E4C584]/65 bg-[#09102A]/90 p-6 sm:p-10 shadow-[0_32px_90px_rgba(0,0,0,0.85)] text-center space-y-6 overflow-hidden">
              {/* Rotating 3D Golden Orbital Halo Rings Behind the Cake */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center preserve-3d opacity-75"
              >
                <div className="animate-ring-3d absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full border-2 border-[#FFE8A3]/40 shadow-[0_0_24px_rgba(253,224,71,0.3)]" />
                <div className="animate-ring-3d-rev absolute w-[420px] h-[420px] sm:w-[660px] sm:h-[660px] rounded-full border border-dashed border-[#F472B6]/40 shadow-[0_0_24px_rgba(244,114,182,0.28)]" />
              </div>

              <div className="relative z-10 space-y-2">
                <p className="text-xs font-mono uppercase tracking-[0.24em] text-[#FFE8A3]">
                  Make Your Birthday Wish · {litCount} of 5 Candles Lit
                </p>
                <h1 className="font-serif italic text-3xl sm:text-5xl font-semibold text-[#FAF8F3]">
                  {allCandlesOff
                    ? `Wish Sent to the Stars, ${config.recipientName}!`
                    : `Blow Off the Candles, ${config.recipientName}`}
                </h1>
                <p className="text-sm text-[#CBD5E1] max-w-lg mx-auto">
                  {allCandlesOff
                    ? 'Make a silent wish—your golden magic gift box is arriving to reveal your card!'
                    : 'Tap each flickering candle flame on your cake—or press the button below to blow them off!'}
                </p>
              </div>

              {/* 3D Floating Artisan Cake With 5 Candles Inserted On Rim & Her Name Above */}
              <div className="perspective-1400 relative z-10 mx-auto w-full max-w-[440px]">
                <div className="animate-cake-3d-float relative w-full rounded-2xl overflow-hidden border-2 border-[#E4C584]/65 shadow-[0_28px_68px_rgba(0,0,0,0.78),0_0_32px_rgba(253,224,71,0.22)] bg-[#141720]">
                  {!cakeError ? (
                    <img
                      src={realCakeImg}
                      alt="Artisan buttercream birthday cake decorated with daisies, figs, glowing candles, and Santhiya's name"
                      referrerPolicy="no-referrer"
                      onError={() => setCakeError(true)}
                      className={`w-full aspect-square object-cover transition-[filter,transform] duration-700 ${
                        allCandlesOff ? 'brightness-90 scale-[1.01]' : 'brightness-100'
                      }`}
                    />
                  ) : (
                    <div className="w-full aspect-square bg-gradient-to-b from-[#1D243B] to-[#0B1120] flex items-center justify-center p-8">
                      <p className="font-serif italic text-3xl text-[#FFE8A3]">
                        Happy Birthday, {config.recipientName}
                      </p>
                    </div>
                  )}

                {/* 5 Inserted Wax Candles Anchored By Base Directly On Top Frosting Rim */}
                <div className="pointer-events-none absolute inset-0 z-10">
                  {CAKE_CANDLE_SLOTS.map((slot, idx) => {
                    const isLit = candlesLit[idx];
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => (isLit ? handleExtinguishCandle(idx) : undefined)}
                        disabled={!isLit}
                        aria-label={isLit ? `Blow out candle ${idx + 1}` : `Candle ${idx + 1} blown out`}
                        style={{ left: slot.left, top: slot.top, height: slot.heightPct }}
                        className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-full flex flex-col items-center justify-end w-6 ${
                          isLit ? 'cursor-pointer group' : 'cursor-default'
                        }`}
                      >
                        <div className="relative w-full h-[38%] mb-0.5 shrink-0">
                          {isLit ? (
                            <>
                              <span
                                aria-hidden="true"
                                className="animate-flame-halo absolute left-1/2 top-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full"
                                style={{
                                  background:
                                    'radial-gradient(circle, rgba(253,224,71,0.7) 0%, rgba(251,146,60,0.25) 55%, transparent 78%)',
                                }}
                              />
                              <span
                                aria-hidden="true"
                                className="animate-flame absolute left-1/2 bottom-0 w-2.5 sm:w-3 h-full rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-gradient-to-t from-[#EA580C] via-[#FACC15] to-[#FEF9C3] shadow-[0_0_16px_rgba(253,224,71,0.95)] group-hover:scale-125 transition-transform"
                              />
                            </>
                          ) : (
                            <span
                              aria-hidden="true"
                              className="animate-smoke absolute left-1/2 bottom-0 w-2.5 h-2.5 rounded-full bg-white/75 blur-[2px]"
                              style={{ '--smoke-drift': idx % 2 === 0 ? '10px' : '-10px' } as CSSProperties}
                            />
                          )}
                        </div>

                        <span className="w-[2px] h-[6%] bg-[#1F2937] shrink-0" />
                        <span
                          className="w-2 sm:w-2.5 flex-1 rounded-t-sm border-b border-black/50 shadow-[0_2px_4px_rgba(0,0,0,0.45)]"
                          style={{
                            background:
                              idx % 2 === 0
                                ? 'repeating-linear-gradient(135deg, #F43F5E 0 4px, #FFFDF7 4px 8px)'
                                : 'repeating-linear-gradient(135deg, #E4C584 0 4px, #FFFDF7 4px 8px)',
                          }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Recipient Name Centered Cleanly Above the Cake & Lit Candles (Zero Overlap) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[3%] z-20 flex flex-col items-center justify-center px-4 text-center"
                >
                  <p
                    className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.28em] text-[#FFE8A3] font-bold leading-none"
                    style={{ textShadow: '0 2px 8px rgba(0, 0, 0, 0.95)' }}
                  >
                    Happy Birthday
                  </p>
                  <p
                    className="font-courgette text-2xl sm:text-4xl text-[#FFF7E2] leading-tight mt-1"
                    style={{ textShadow: '0 2px 12px rgba(0, 0, 0, 0.96), 0 0 18px rgba(253, 224, 71, 0.45)' }}
                  >
                    {config.recipientName}
                  </p>
                </div>
                </div>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-3 pt-1">
                {!allCandlesOff ? (
                  <button
                    type="button"
                    onClick={handleBlowAllCandles}
                    className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#E4C584] via-[#F7DC94] to-[#E4C584] text-[#0B1120] text-sm sm:text-base font-bold shadow-[0_12px_32px_rgba(228,197,132,0.35)] hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Wind className="w-4 h-4" />
                    <span>Blow Off Candles & Make a Wish</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setStage('magic')}
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#9E2A3B] text-white text-sm font-bold shadow-lg hover:bg-[#7C1D2B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Wand2 className="w-4 h-4 text-[#FFE8A3]" />
                    <span>Open the 3D Magic Box</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ACT 3: 3D GOLDEN MAGIC GIFT BOX REVEAL (NO TEDDY) */}
          {stage === 'magic' && (
            <div className="perspective-1400 animate-pop-in relative w-full max-w-2xl rounded-[34px] border-2 border-[#FFE8A3]/75 bg-[#09112D]/92 p-8 sm:p-12 shadow-[0_34px_95px_rgba(228,197,132,0.3)] text-center space-y-7 overflow-hidden">
              <div className="relative h-64 flex items-center justify-center preserve-3d">
                {/* 3D Orbital Golden & Rose Halo Rings */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 flex items-center justify-center preserve-3d"
                >
                  <div className="animate-ring-3d absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border-2 border-[#FFE8A3]/65 shadow-[0_0_26px_rgba(253,224,71,0.45)]" />
                  <div className="animate-ring-3d-rev absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border border-dashed border-[#F472B6]/60 shadow-[0_0_26px_rgba(244,114,182,0.38)]" />
                </div>

                {/* Soft Luminous Aura Under Box */}
                <div
                  aria-hidden="true"
                  className="animate-heaven-shine pointer-events-none absolute w-64 h-64 rounded-full"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(253,224,71,0.38) 0%, rgba(244,114,182,0.22) 48%, transparent 74%)',
                  }}
                />

                {/* Clickable Gold Satin-Bow 3D Gift Box */}
                <button
                  type="button"
                  onClick={handleClickMagicBox}
                  aria-label="Open greeting card box"
                  className={`group relative z-10 cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FFE8A3] rounded-2xl ${
                    boxClicked ? 'animate-box-3d-pop' : 'animate-cake-3d-float'
                  }`}
                >
                  <PinkRibbonGiftIcon
                    opened={boxClicked}
                    variant="gold"
                    labelName={config.recipientName}
                    className="w-44 sm:w-56 h-auto"
                  />
                  {boxClicked && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border-4 border-[#FFE8A3] animate-ping opacity-75"
                    />
                  )}
                </button>
              </div>

              <div className="relative z-10 space-y-2.5">
                <p className="text-xs font-mono uppercase tracking-[0.26em] text-[#FFE8A3]">
                  Special Delivery · 3D Magic Reveal
                </p>
                <h1 className="font-serif italic text-3xl sm:text-5xl font-bold text-[#FAF8F3]">
                  {boxClicked
                    ? 'Magic Bursting Open!'
                    : 'Opening Your Golden 3D Gift Box...'}
                </h1>
                <p className="text-sm sm:text-base text-[#CBD5E1]">
                  Hold tight, {config.recipientName}—your royal gold greeting card is unfolding!
                </p>
              </div>

              <button
                type="button"
                onClick={handleClickMagicBox}
                className="relative z-10 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#E4C584] text-[#0B1120] text-xs font-bold hover:bg-[#F7DC94] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Open Greeting Card Now</span>
              </button>
            </div>
          )}

          {/* ACT 4: 3D UNFURLED FLORAL GOLD GREETING CARD WITH DARK COURGETTE CONTENT */}
          {stage === 'card' && (
            <div className="perspective-1400 w-full max-w-[660px] mx-auto space-y-6">
              <div
                onPointerMove={handleCardPointerMove}
                onPointerLeave={() => setCardTilt({ rx: 0, ry: 0 })}
                className="animate-card-3d-reveal"
              >
                <div
                  className="font-courgette relative w-full rounded-[22px] overflow-hidden border border-[#D4AF6A]/60 shadow-[0_36px_100px_rgba(2,6,23,0.92)] text-[#140A05] transition-transform duration-200 ease-out"
                  style={{
                    backgroundImage: `url('${FINAL_FLORAL_CARD_IMG}')`,
                    backgroundSize: '100% 100%',
                    backgroundRepeat: 'no-repeat',
                    backgroundColor: '#F3E8CB',
                    textShadow: '0 1px 1px rgba(255, 250, 236, 0.72)',
                    transform: `rotateX(${cardTilt.rx}deg) rotateY(${cardTilt.ry}deg)`,
                  }}
                >
                  {/* Soft subtle warm-ivory readability veil strictly inside the inner gold frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[11%] top-[21%] bottom-[15%] rounded-2xl"
                    style={{
                      background:
                        'radial-gradient(ellipse at center, rgba(252, 246, 228, 0.48) 0%, rgba(252, 246, 228, 0.22) 72%, rgba(252, 246, 228, 0) 100%)',
                    }}
                  />

                  {/* Card Letter Content (Positioned cleanly inside the double gold border, clear of top-right roses & bottom flowers) */}
                  <div className="relative z-10 pl-10 pr-12 sm:pl-[82px] sm:pr-[86px] pt-36 sm:pt-[204px] pb-28 sm:pb-[132px] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#241208]/35 pb-2.5">
                      <span className="text-[12px] sm:text-[13px] tracking-wide text-[#2A0810] flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 fill-[#4A0918] text-[#4A0918]" />
                        <span>Grand Birthday Greeting Card</span>
                      </span>
                      <span className="text-[12px] sm:text-[13px] text-[#1C0D06]">
                        28 · 12 · {config.dateLabel}
                      </span>
                    </div>

                    <div className="text-center pt-1">
                      <h1
                        className="font-courgette text-[26px] sm:text-[34px] text-[#3B0612] leading-[1.22]"
                        style={{ fontFamily: 'var(--font-courgette)' }}
                      >
                        🍒 A Final Birthday Wish from me ❤️
                      </h1>
                    </div>

                    <div className="space-y-3.5 text-[14.5px] sm:text-[16.5px] text-[#110804] leading-[1.7]">
                      <p>
                        May this year bring you endless happiness, success in your career, peace in
                        your life, and beautiful opportunities in everything you begin. May all your
                        dreams slowly turn into reality, and may every new step you take lead you
                        towards something wonderful.
                      </p>
                      <p>
                        Eat well, stay healthy, take good care of yourself, and never forget to give
                        yourself time and happiness. Keep spreading love, being kind to everyone, and
                        making the world a little brighter with your presence.
                      </p>
                      <p>
                        No matter what comes your way, face it with courage, confidence, and that
                        beautiful smile of yours. Never stop believing in yourself!
                      </p>
                      <p>
                        Wishing you a year full of beautiful memories, unexpected happiness, and
                        countless reasons to smile.
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#241208]/35 text-center sm:text-right space-y-1">
                      <p className="text-[14px] sm:text-[16px] text-[#1E0E06]">
                        With lots of warmth and birthday wishes,
                      </p>
                      <p className="text-[24px] sm:text-[30px] text-[#3B0612]">
                        🍒🍒
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Fireworks & Replay Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleFireworksBurst}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E4C584] to-[#F7DC94] text-[#0B1120] text-xs font-bold shadow-lg hover:brightness-105 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Launch Magic Fireworks</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStage('video')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 bg-[#0A1128]/90 text-xs font-medium text-[#FAF8F3] hover:bg-[#16234D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Watch Fullscreen Video</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCandlesLit([true, true, true, true, true]);
                    setStage('cake');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/25 bg-[#0A1128]/90 text-xs font-medium text-[#FAF8F3] hover:bg-[#16234D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Flame className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span>Relight Cake Candles</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('opening')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FAF8F3] text-[#0B1120] text-xs font-bold hover:bg-[#FFE8A3] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Replay From Start</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
