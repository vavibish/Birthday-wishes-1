import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Heart, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface OpeningPageProps {
  onAcceptAndContinue: () => void;
}

const OPENING_VIDEO_SRC =
  '/assets/aistudio/Send_this_to_someone_who_deserves_flowers_today____MP4__5c825335.mp4';

const BLOSSOM_PETALS = [
  { left: '10%', dur: '5.4s', delay: '0s', x: '34px', rot: '185deg', size: 12 },
  { left: '24%', dur: '6.2s', delay: '1.1s', x: '-28px', rot: '-160deg', size: 10 },
  { left: '42%', dur: '5.1s', delay: '0.4s', x: '42px', rot: '220deg', size: 13 },
  { left: '58%', dur: '6.6s', delay: '1.6s', x: '-36px', rot: '-190deg', size: 10 },
  { left: '76%', dur: '5.8s', delay: '0.8s', x: '26px', rot: '145deg', size: 12 },
  { left: '89%', dur: '6.0s', delay: '2.0s', x: '-24px', rot: '-210deg', size: 10 },
];

export function OpeningPage({ onAcceptAndContinue }: OpeningPageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [readyToAccept, setReadyToAccept] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);

  // Mirror video frames gently onto full-screen ambient background canvas so sides blend seamlessly on laptops
  useEffect(() => {
    let rafId = 0;
    let lastDraw = 0;
    const drawAmbient = (now: number) => {
      if (now - lastDraw >= 90) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (video && canvas && video.readyState >= 2 && !video.paused) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          }
          lastDraw = now;
        }
      }
      rafId = window.requestAnimationFrame(drawAmbient);
    };
    rafId = window.requestAnimationFrame(drawAmbient);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video
      .play()
      .then(() => {
        setIsMuted(false);
        setIsPlaying(true);
      })
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
        video
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      });
  }, []);

  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    const pct = Math.min(100, (video.currentTime / video.duration) * 100);
    setProgress(pct);

    if (video.currentTime >= Math.max(0, video.duration - 1.5)) {
      setReadyToAccept(true);
    }
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setProgress(100);
    setReadyToAccept(true);
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (video) {
      video.muted = nextMuted;
      if (!nextMuted && video.paused && !video.ended) {
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
        setReadyToAccept(false);
      }
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    setReadyToAccept(false);
    setProgress(0);
    video.currentTime = 0;
    video.muted = false;
    setIsMuted(false);
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      });
  };

  const handleAccept = () => {
    if (isAccepting) return;
    setIsAccepting(true);
    window.setTimeout(() => {
      onAcceptAndContinue();
    }, 380);
  };

  return (
    <section className="fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-black text-white select-none">
      {/* Full-Screen Live Ambient Blurred Backdrop Filling Laptop Side Edges */}
      <canvas
        ref={canvasRef}
        width={64}
        height={112}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-115 blur-2xl saturate-125 brightness-90 opacity-95"
      />

      {/* Full Video Fit to Screen With Zero Cropped Content */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <video
          ref={videoRef}
          src={OPENING_VIDEO_SRC}
          autoPlay
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="h-full w-full object-contain object-center drop-shadow-[0_0_48px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Drifting Cherry Blossom Petals at Bouquet Reveal */}
      {readyToAccept &&
        BLOSSOM_PETALS.map((petal, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            className="animate-petal pointer-events-none absolute top-0 z-20 rounded-[70%_30%_60%_40%/60%_40%_60%_40%] bg-gradient-to-br from-[#F9D5DF] to-[#E892A5]/85 shadow-sm"
            style={
              {
                left: petal.left,
                width: `${petal.size}px`,
                height: `${Math.round(petal.size * 1.35)}px`,
                '--petal-dur': petal.dur,
                '--petal-delay': petal.delay,
                '--petal-x': petal.x,
                '--petal-rot': petal.rot,
              } as React.CSSProperties
            }
          />
        ))}

      {/* Top Floating Controls: Play, Sound, Replay */}
      <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-6 z-30 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label={isPlaying ? 'Pause video' : 'Play video'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-white hover:bg-black/70 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'Playing' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            aria-label="Replay opening video"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-white hover:bg-black/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? 'Tap for video sound' : 'Mute sound'}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg backdrop-blur-md border text-xs font-semibold transition-colors cursor-pointer ${
            isMuted
              ? 'bg-[#F2B8C6] border-[#F2B8C6] text-[#12151C] hover:bg-[#f6cad5]'
              : 'bg-black/50 border-white/20 text-white hover:bg-black/70'
          }`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5" />
              <span>Tap for Sound</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#F2B8C6]" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom Floating Accept & Next Overlay (Clears bottom-center nav dock) */}
      <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-6 pt-16 pb-24 flex flex-col items-center gap-4">
        <div
          className={`flex flex-wrap items-center justify-center gap-4 transition-all duration-500 ${
            readyToAccept ? 'scale-105 opacity-100' : 'scale-100 opacity-95'
          }`}
        >
          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#F2B8C6] text-[#12151C] text-sm font-semibold shadow-2xl hover:bg-[#f6cad5] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Heart className="w-4 h-4 fill-[#12151C]" />
            <span>{isAccepting ? 'Opening Next...' : 'Accept'}</span>
          </button>

          <button
            type="button"
            onClick={handleAccept}
            className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white/95 text-[#12151C] text-sm font-semibold shadow-2xl hover:bg-white active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Next</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bottom Edge Hairline Video Progress */}
      <div className="absolute inset-x-0 bottom-0 z-40 h-1 bg-white/15">
        <div
          className="h-full bg-[#F2B8C6] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  );
}
