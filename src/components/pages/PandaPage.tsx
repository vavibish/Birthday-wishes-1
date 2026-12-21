import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Play, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { GreetingConfig, PageId } from '../../types/folio';

interface PandaPageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  onPandaVideoFinished?: () => void;
  onPandaReplayStarted?: () => void;
}

const PANDA_VIDEO_SRC =
  '/assets/aistudio/___Happy_Birthday_To_You______Happiness_fits_in_everywhere.______happybirthday__birthday__cake__cute__pipandpo_MP4__038d611a.mp4';

export function PandaPage({
  config,
  onNavigate,
  onPandaVideoFinished,
  onPandaReplayStarted,
}: PandaPageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [videoEnded, setVideoEnded] = useState(false);

  // Mirror Panda video frames onto full-screen ambient backdrop canvas so sides blend seamlessly on laptops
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
    setProgress(Math.min(100, (video.currentTime / video.duration) * 100));
  };

  const handleVideoEnded = () => {
    setIsPlaying(false);
    setProgress(100);
    setVideoEnded(true);
    onPandaVideoFinished?.();
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      if (video.ended) {
        video.currentTime = 0;
        setVideoEnded(false);
        onPandaReplayStarted?.();
      }
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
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

  const handleReplay = () => {
    const video = videoRef.current;
    if (!video) return;
    onPandaReplayStarted?.();
    setVideoEnded(false);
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

  return (
    <section className="animate-page-enter fixed inset-0 z-50 h-[100dvh] w-screen overflow-hidden bg-[#1D1226] text-white select-none">
      {/* Full-Screen Live Ambient Blurred Backdrop Filling Laptop Side Edges */}
      <canvas
        ref={canvasRef}
        width={64}
        height={112}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover scale-115 blur-2xl saturate-125 brightness-90 opacity-95"
      />

      {/* Full Panda Video Fit to Screen With Zero Cropped Content */}
      <div className="relative z-10 flex h-full w-full items-center justify-center">
        <video
          ref={videoRef}
          src={PANDA_VIDEO_SRC}
          autoPlay
          playsInline
          onTimeUpdate={handleTimeUpdate}
          onEnded={handleVideoEnded}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="h-full w-full object-contain object-center drop-shadow-[0_0_48px_rgba(0,0,0,0.45)]"
        />
      </div>

      {/* Top Controls */}
      <div className="absolute top-4 inset-x-4 sm:top-6 sm:inset-x-6 z-30 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-white hover:bg-black/70 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isPlaying ? 'Playing' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-black/50 backdrop-blur-md border border-white/20 text-xs font-medium text-white hover:bg-black/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Replay</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg backdrop-blur-md border text-xs font-semibold transition-colors cursor-pointer ${
            isMuted
              ? 'bg-[#E9D5FF] border-[#E9D5FF] text-[#1D1226] hover:bg-[#f3e8ff]'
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
              <Volume2 className="w-3.5 h-3.5 text-[#E9D5FF]" />
              <span>Sound On</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom Floating Next Control -> Opens Gift & Flowers Page */}
      <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-6 pt-16 pb-24 flex flex-col items-center gap-3">
        <p className="font-serif italic text-base sm:text-lg text-[#F3E8FF] drop-shadow">
          Happy Birthday, {config.recipientName}
        </p>

        <button
          type="button"
          onClick={() => onNavigate('flowers')}
          className={`inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-[#E9D5FF] text-[#1D1226] text-sm font-semibold shadow-2xl hover:bg-[#f3e8ff] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            videoEnded ? 'scale-105' : 'scale-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#6B21A8]" />
          <span>Next · Open Your Gift</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Hairline Progress Bar */}
      <div className="absolute inset-x-0 bottom-0 z-40 h-1 bg-white/15">
        <div
          className="h-full bg-[#D8B4FE] transition-all duration-150"
          style={{ width: `${progress}%` }}
        />
      </div>
    </section>
  );
}
