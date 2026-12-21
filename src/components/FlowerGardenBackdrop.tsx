import { useEffect, useRef, useState } from 'react';

const GARDEN_BG_VIDEO_SRC = '/assets/aistudio/flower_garden_santhiya.mp4';

interface FlowerGardenBackdropProps {
  /** Slightly stronger veil behind dense text cards */
  tintClassName?: string;
}

export function FlowerGardenBackdrop({
  tintClassName = 'bg-transparent',
}: FlowerGardenBackdropProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = true;
    vid.defaultMuted = true;
    vid.volume = 0;
    vid.play().catch(() => {
      // Browser may defer autoplay until interaction; safe to ignore silently
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-gradient-to-b from-[#4d2642] via-[#212b40] to-[#121622]"
    >
      {!hasError && (
        <video
          ref={videoRef}
          src={GARDEN_BG_VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onError={() => setHasError(true)}
          onVolumeChange={(e) => {
            if (!e.currentTarget.muted || e.currentTarget.volume !== 0) {
              e.currentTarget.muted = true;
              e.currentTarget.volume = 0;
            }
          }}
          className="h-full w-full object-cover object-center scale-[1.03] brightness-[1.12] contrast-[1.06] saturate-[1.18]"
        />
      )}

      {/* Optional ultra-light tint only when explicitly requested */}
      {tintClassName && tintClassName !== 'bg-transparent' && (
        <div className={`absolute inset-0 ${tintClassName}`} />
      )}
    </div>
  );
}
