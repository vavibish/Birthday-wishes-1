import { useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Feather,
  Gift,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { KEEPSAKE_VOUCHERS } from '../../data/folioData';
import type { GreetingConfig, PageId, WishEntry } from '../../types/folio';

interface WishesPageProps {
  config: GreetingConfig;
  wishes: WishEntry[];
  claimedGiftIds: string[];
  onAddWish: (wish: Omit<WishEntry, 'id' | 'date'>) => void;
  onToggleClaim: (id: string) => void;
  onNavigate: (page: PageId) => void;
}

export function WishesPage({
  config,
  wishes,
  claimedGiftIds,
  onAddWish,
  onToggleClaim,
  onNavigate,
}: WishesPageProps) {
  const [activeTab, setActiveTab] = useState<'deck' | 'vouchers'>('deck');
  const [activeIndex, setActiveIndex] = useState(0);
  const [author, setAuthor] = useState('');
  const [relation, setRelation] = useState('');
  const [city, setCity] = useState('');
  const [message, setMessage] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  const count = wishes.length;
  const safeIndex = count > 0 ? activeIndex % count : 0;

  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);

  const handleShuffle = () => {
    if (count <= 1) return;
    let next = Math.floor(Math.random() * count);
    if (next === safeIndex) {
      next = (safeIndex + 1) % count;
    }
    setActiveIndex(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !message.trim()) return;

    onAddWish({
      author: author.trim(),
      relation: relation.trim() || 'Dear Friend',
      city: city.trim() || 'With Love',
      message: message.trim(),
    });
    setAuthor('');
    setRelation('');
    setCity('');
    setMessage('');
    setActiveIndex(0);
    setJustSubmitted(true);
    window.setTimeout(() => setJustSubmitted(false), 3000);
  };

  return (
    <section className="animate-page-enter w-full min-h-[100dvh] bg-[#FAF3EC] text-[#3A2321]">
      <div className="w-full px-6 sm:px-10 lg:px-14 py-10 lg:py-14">
        {/* Chapter Header + Segmented View Tabs */}
        <div className="border-b border-[#E5D5C8] pb-6 mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8E5B56] tabular-nums">
              <span>Chapter 05</span>
              <span aria-hidden="true">·</span>
              <span>Wishes & Keepsakes</span>
              <span aria-hidden="true">·</span>
              <span>{count} Notes</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl italic font-medium text-[#7C1D2B]">
              Blessings & Gifts for {config.recipientName}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Chapter 05 sections"
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F2E5DA] border border-[#E5D5C8] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'deck'}
              onClick={() => setActiveTab('deck')}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'deck'
                  ? 'bg-[#FCF7F2] text-[#7C1D2B] shadow-xs'
                  : 'text-[#6E4F4B] hover:text-[#3A2321]'
              }`}
            >
              Birthday Wishes ({count})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'vouchers'}
              onClick={() => setActiveTab('vouchers')}
              className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'vouchers'
                  ? 'bg-[#FCF7F2] text-[#7C1D2B] shadow-xs'
                  : 'text-[#6E4F4B] hover:text-[#3A2321]'
              }`}
            >
              Keepsake Vouchers ({claimedGiftIds.length}/{KEEPSAKE_VOUCHERS.length})
            </button>
          </div>
        </div>

        {activeTab === 'deck' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
            {/* Left: Interactive 3D Fanned Wishes Stack */}
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-widest text-[#8E5B56]">
                  Interactive Wishes Stack
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous wish card"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5D5C8] bg-[#FCF7F2] text-[#3A2321] hover:bg-[#F3DFD6] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleShuffle}
                    className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-lg border border-[#E5D5C8] bg-[#FCF7F2] text-xs font-medium text-[#3A2321] hover:bg-[#F3DFD6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Shuffle className="w-3.5 h-3.5 text-[#8E1F2F]" />
                    <span>Shuffle</span>
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next wish card"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5D5C8] bg-[#FCF7F2] text-[#3A2321] hover:bg-[#F3DFD6] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="perspective-1400 relative h-[410px] sm:h-[450px] w-full flex items-center justify-center">
                {wishes.map((wish, idx) => {
                  const offset = (idx - safeIndex + count) % count;
                  const isFront = offset === 0;
                  const stackPos = Math.min(offset, 4);
                  const translateX = stackPos * 18;
                  const translateY = stackPos * 9;
                  const rotateDeg =
                    stackPos === 0 ? 0 : stackPos % 2 === 1 ? stackPos * 2.2 : -stackPos * 1.4;
                  const scale = 1 - stackPos * 0.045;
                  const opacity = offset > 4 ? 0 : 1 - stackPos * 0.14;
                  const zIndex = count - offset;

                  return (
                    <article
                      key={wish.id}
                      onClick={() => (isFront ? goNext() : setActiveIndex(idx))}
                      style={{
                        zIndex,
                        opacity,
                        transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotateDeg}deg) scale(${scale})`,
                      }}
                      className={`absolute inset-x-0 sm:inset-x-6 top-3 bottom-3 rounded-2xl border p-7 sm:p-8 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer flex flex-col justify-between ${
                        isFront
                          ? 'bg-[#FCF7F2] border-[#DFCBBF] shadow-xl'
                          : 'bg-[#F5E9DF] border-[#E5D5C8] shadow-sm hover:border-[#D98494]'
                      }`}
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-xs font-mono uppercase tracking-widest text-[#8E5B56] tabular-nums">
                          <span>
                            Note {String(idx + 1).padStart(2, '0')} of{' '}
                            {String(count).padStart(2, '0')}
                          </span>
                          <span>{wish.date}</span>
                        </div>

                        <div className="h-px bg-[#E5D5C8]" />

                        <p className="font-serif text-2xl sm:text-[1.65rem] italic leading-relaxed text-[#3A2321]">
                          “{wish.message}”
                        </p>
                      </div>

                      <div className="pt-4 border-t border-[#E5D5C8] flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-[#3A2321]">{wish.author}</p>
                          <p className="text-xs text-[#7C5F5B]">
                            {wish.relation} · {wish.city}
                          </p>
                        </div>
                        {isFront && (
                          <span className="text-xs font-medium text-[#8E1F2F] whitespace-nowrap shrink-0">
                            Next note →
                          </span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Right: Write Your Own Birthday Wish Composer */}
            <div className="lg:col-span-5">
              <form
                onSubmit={handleSubmit}
                className="rounded-2xl border border-[#E5D5C8] bg-[#FCF7F2] p-6 sm:p-7 space-y-5 shadow-sm"
              >
                <div className="space-y-1.5 border-b border-[#E5D5C8] pb-4">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8E1F2F]">
                    <Feather className="w-3.5 h-3.5" />
                    <span>Sign the Keepsake</span>
                  </div>
                  <h2 className="font-serif text-2xl font-medium text-[#3A2321]">
                    Add a Birthday Wish
                  </h2>
                </div>

                <div className="space-y-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#3A2321]">Your Name</span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya"
                      value={author}
                      onChange={(e) => setAuthor(e.target.value)}
                      className="w-full rounded-lg border border-[#E5D5C8] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#3A2321] placeholder:text-[#8E5B56]/55 focus:border-[#8E1F2F] focus:outline-none"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#3A2321]">Relationship</span>
                      <input
                        type="text"
                        placeholder="Friend"
                        value={relation}
                        onChange={(e) => setRelation(e.target.value)}
                        className="w-full rounded-lg border border-[#E5D5C8] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#3A2321] placeholder:text-[#8E5B56]/55 focus:border-[#8E1F2F] focus:outline-none"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#3A2321]">City</span>
                      <input
                        type="text"
                        placeholder="Chennai"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-lg border border-[#E5D5C8] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#3A2321] placeholder:text-[#8E5B56]/55 focus:border-[#8E1F2F] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#3A2321]">Birthday Wish</span>
                    <textarea
                      required
                      rows={3}
                      placeholder={`Write a wish for ${config.recipientName}...`}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-lg border border-[#E5D5C8] bg-[#FAF3EC] px-3.5 py-2.5 text-sm text-[#3A2321] placeholder:text-[#8E5B56]/55 focus:border-[#8E1F2F] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="pt-1 flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-[#8E1F2F] text-[#FAF3EC] text-xs font-medium hover:bg-[#741825] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Place Card in Deck
                  </button>

                  {justSubmitted && (
                    <span className="text-xs font-medium text-[#8E1F2F]">
                      Added to top of deck
                    </span>
                  )}
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Keepsake Gift Vouchers View */
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {KEEPSAKE_VOUCHERS.map((voucher) => {
                const isClaimed = claimedGiftIds.includes(voucher.id);
                return (
                  <div
                    key={voucher.id}
                    className={`relative rounded-2xl border p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 bg-[#FCF7F2] ${
                      isClaimed
                        ? 'border-[#8E1F2F]/50 shadow-md'
                        : 'border-[#E5D5C8] hover:border-[#D98494]'
                    }`}
                  >
                    {isClaimed && (
                      <div
                        aria-label="Claimed"
                        className="animate-wax-stamp pointer-events-none absolute top-5 right-5 w-16 h-16 rounded-full border-2 border-[#8E1F2F]/75 bg-[#8E1F2F]/10 flex flex-col items-center justify-center text-[#8E1F2F]"
                      >
                        <Check className="w-4 h-4" />
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-widest">
                          Claimed
                        </span>
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#8E5B56]">
                        <Gift className="w-3.5 h-3.5 text-[#8E1F2F]" />
                        <span>{voucher.edition}</span>
                      </div>

                      <div>
                        <h2 className="font-serif text-2xl font-medium text-[#3A2321] pr-14">
                          {voucher.title}
                        </h2>
                        <p className="font-serif italic text-sm text-[#8E1F2F] mt-0.5">
                          {voucher.subtitle}
                        </p>
                      </div>

                      <p className="text-sm leading-relaxed text-[#6E4F4B]">
                        {voucher.description}
                      </p>
                    </div>

                    <div className="pt-6 mt-6 border-t border-[#E5D5C8]">
                      <button
                        type="button"
                        onClick={() => onToggleClaim(voucher.id)}
                        className={`w-full py-2.5 px-4 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                          isClaimed
                            ? 'border border-[#E5D5C8] bg-[#FAF3EC] text-[#3A2321] hover:bg-[#F2E5DA]'
                            : 'bg-[#8E1F2F] text-[#FAF3EC] hover:bg-[#741825]'
                        }`}
                      >
                        {isClaimed ? 'Stamp Applied — Undo' : 'Claim Keepsake'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-12 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('finale')}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#8E1F2F] text-[#FAF3EC] text-sm font-medium hover:bg-[#741825] transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Continue to Candlelight Finale</span>
          </button>
        </div>
      </div>
    </section>
  );
}
