import { useEffect, useState } from 'react';
import { ArrowRight, Camera, RotateCcw, RotateCw } from 'lucide-react';
import { MEMORY_PLATES } from '../../data/folioData';
import type { GreetingConfig, PageId } from '../../types/folio';

interface LetterPageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
}

const FULL_LETTER_TEMPLATE = (name: string) =>
  `To My Dearest ${name}, I am writing this little birthday note just because you have been on my mind all day long, which is nothing new since you pretty much live there anyway. Every single time I think about your smile, my heart does a tiny happy dance. You have this wonderful way of making the whole world feel brighter and sweeter just by being you. Thank you for all the warm laughs, the quiet mornings, and the comfort of knowing you are near. Please never forget how deeply you are loved and cherished. Today and every year ahead, I wish you endless peace, joy, and everything your heart hopes for. Forever and always wishing you the happiest birthday.`;

const POLAROID_TILTS = ['-3deg', '2.5deg', '-2deg', '3deg'];

export function LetterPage({ config, onNavigate }: LetterPageProps) {
  const fullText = FULL_LETTER_TEMPLATE(config.recipientName);
  const [charCount, setCharCount] = useState(0);
  const [isTyping, setIsTyping] = useState(true);
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!isTyping) return;
    if (charCount >= fullText.length) {
      setIsTyping(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setCharCount((prev) => Math.min(fullText.length, prev + 2));
    }, 24);

    return () => window.clearTimeout(timer);
  }, [charCount, isTyping, fullText.length]);

  const handleReplayTyping = () => {
    setCharCount(0);
    setIsTyping(true);
  };

  const handleShowAllText = () => {
    setCharCount(fullText.length);
    setIsTyping(false);
  };

  const togglePolaroid = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const displayedText = fullText.slice(0, charCount);

  return (
    <section className="animate-page-enter w-full min-h-[100dvh] bg-[#FAF3EC] text-[#3A2321]">
      <div className="w-full px-6 sm:px-10 lg:px-14 py-10 lg:py-14 space-y-12">
        {/* Chapter Header */}
        <div className="border-b border-[#E5D5C8] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8E5B56] tabular-nums">
              <span>Chapter 04</span>
              <span aria-hidden="true">·</span>
              <span>Polaroids & Handwritten Note</span>
              <span aria-hidden="true">·</span>
              <span>{config.dateLabel}</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl italic font-medium text-[#7C1D2B]">
              Moments & Words for {config.recipientName}
            </h1>
          </div>

          <span className="font-serif italic text-base text-[#7C5F5B]">
            Click any Polaroid to read its story
          </span>
        </div>

        {/* Taped Polaroid Scrapbook Row (Full-Page Spread) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {MEMORY_PLATES.map((plate, idx) => {
            const isFlipped = Boolean(flippedIds[plate.id]);
            const hasImgError = Boolean(failedImages[plate.id]);

            return (
              <div key={plate.id} className="perspective-1200 pt-3">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => togglePolaroid(plate.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      togglePolaroid(plate.id);
                    }
                  }}
                  aria-pressed={isFlipped}
                  style={{
                    transform: isFlipped
                      ? 'rotateY(180deg)'
                      : `rotate(${POLAROID_TILTS[idx % POLAROID_TILTS.length]})`,
                  }}
                  className="preserve-3d relative w-full h-[360px] xl:h-[400px] cursor-pointer transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8E1F2F]"
                >
                  {/* Decorative Translucent Masking Tape Strip */}
                  <span
                    aria-hidden="true"
                    className="backface-hidden pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-20 h-6 bg-[#EFE4D6]/85 border border-[#DECBB7]/60 rotate-[-2deg] shadow-xs"
                  />

                  {/* Polaroid Front */}
                  <div className="backface-hidden absolute inset-0 rounded-md bg-white border border-[#E7DDD3] p-3.5 pb-5 shadow-md flex flex-col justify-between">
                    <div className="relative flex-1 overflow-hidden bg-[#F3EAE0]">
                      {plate.imageUrl && !hasImgError ? (
                        <img
                          src={plate.imageUrl}
                          alt={plate.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [plate.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                          <Camera className="w-6 h-6 text-[#8E1F2F] mb-2" />
                          <p className="font-serif italic text-lg">{plate.title}</p>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 flex items-center justify-between gap-2">
                      <p className="font-serif italic text-sm text-[#4A2E2B] truncate">
                        {plate.title}
                      </p>
                      <RotateCw className="w-3.5 h-3.5 text-[#8E1F2F] shrink-0" />
                    </div>
                  </div>

                  {/* Polaroid Back Story */}
                  <div className="backface-hidden rotate-y-180 absolute inset-0 rounded-md bg-[#FCF7F2] border border-[#E5D5C8] p-5 shadow-md flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[11px] font-mono uppercase tracking-widest text-[#8E5B56]">
                        {plate.date} · {plate.location}
                      </p>
                      <h2 className="font-serif text-xl font-medium text-[#7C1D2B]">
                        {plate.title}
                      </h2>
                      <p className="text-xs sm:text-sm leading-relaxed text-[#4A2E2B]">
                        {plate.story}
                      </p>
                    </div>
                    <span className="text-xs font-serif italic text-[#8E1F2F]">
                      Tap to flip back →
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full-Width Cream Ruled Stationery Sheet With Self-Writing Typewriter Letter */}
        <div className="w-full space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono uppercase tracking-widest text-[#8E5B56]">
              Handwritten Birthday Letter
            </span>

            <div className="flex items-center gap-2">
              {isTyping && (
                <button
                  type="button"
                  onClick={handleShowAllText}
                  className="px-3.5 py-1.5 rounded-lg border border-[#E0CFC2] text-xs font-medium text-[#6E4F4B] hover:bg-[#F3E7DC] transition-colors cursor-pointer"
                >
                  Show Full Note
                </button>
              )}
              <button
                type="button"
                onClick={handleReplayTyping}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-[#E0CFC2] text-xs font-medium text-[#6E4F4B] hover:bg-[#F3E7DC] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay Writing</span>
              </button>
            </div>
          </div>

          <div
            className="w-full rounded-2xl border border-[#E5D5C8] bg-[#FDF9F4] px-7 sm:px-14 py-10 sm:py-12 shadow-md min-h-[340px]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent 0px, transparent 35px, rgba(214, 194, 178, 0.5) 36px)',
              backgroundPosition: '0 22px',
            }}
          >
            <p className="font-serif italic text-xl sm:text-2xl leading-[36px] text-[#3A2321]">
              {displayedText}
              {isTyping && (
                <span
                  aria-hidden="true"
                  className="inline-block w-[2px] h-5 bg-[#8E1F2F] ml-1 align-middle animate-pulse"
                />
              )}
            </p>
          </div>

          {/* Closing Signature Block */}
          <div className="pt-4 text-center space-y-3">
            <h2 className="font-serif text-4xl sm:text-5xl italic font-semibold text-[#8E1F2F]">
              Happy Birthday, {config.recipientName}
            </h2>
            <p className="font-serif italic text-base text-[#7C5F5B]">
              {config.senderName}
            </p>
            <div className="pt-3">
              <button
                type="button"
                onClick={() => onNavigate('wishes')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#8E1F2F] text-[#FAF3EC] text-sm font-medium hover:bg-[#741825] transition-colors cursor-pointer"
              >
                <span>Open Wishes & Keepsakes</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
