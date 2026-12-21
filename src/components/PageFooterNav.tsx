import { ArrowLeft, ArrowRight } from 'lucide-react';
import { FOLIO_PAGES } from '../data/folioData';
import type { PageId } from '../types/folio';

interface PageFooterNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  recipientName: string;
  isDarkStage?: boolean;
}

export function PageFooterNav({
  activePage,
  onNavigate,
  recipientName,
  isDarkStage = false,
}: PageFooterNavProps) {
  const currentIndex = FOLIO_PAGES.findIndex((p) => p.id === activePage);
  const prevPage = currentIndex > 0 ? FOLIO_PAGES[currentIndex - 1] : null;
  const nextPage = currentIndex < FOLIO_PAGES.length - 1 ? FOLIO_PAGES[currentIndex + 1] : null;

  return (
    <footer
      className={`border-t transition-colors duration-300 ${
        isDarkStage
          ? 'bg-[#12151C] border-white/10 text-[#FAF8F3]'
          : 'bg-[#FAF3EC] border-[#E5D5C8] text-[#3A2321]'
      }`}
    >
      <div className="w-full px-6 sm:px-10 lg:px-14 py-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          {/* Previous Page Control */}
          <div className="w-full sm:w-auto flex justify-start">
            {prevPage ? (
              <button
                type="button"
                onClick={() => onNavigate(prevPage.id)}
                className={`group inline-flex items-center gap-3 px-4 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkStage
                    ? 'border-white/15 text-[#FAF8F3]/85 hover:border-white/35 hover:bg-white/5'
                    : 'border-[#DED8CB] text-[#1C1917] hover:border-[#1C1917]/30 hover:bg-[#EFECE4]/60'
                }`}
              >
                <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
                <span>Previous: {prevPage.navLabel}</span>
              </button>
            ) : (
              <span
                className={`text-xs font-mono tabular-nums ${
                  isDarkStage ? 'text-[#FAF8F3]/50' : 'text-[#57534E]'
                }`}
              >
                Chapter 01 of {String(FOLIO_PAGES.length).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Center Chapter Dots Indicator */}
          <div className="flex items-center gap-2" role="navigation" aria-label="Page sequence">
            {FOLIO_PAGES.map((page, idx) => {
              const isCurrent = page.id === activePage;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onNavigate(page.id)}
                  aria-label={`Go to Chapter ${page.chapterNumber}: ${page.navLabel}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`h-8 px-2.5 rounded-md font-mono text-xs tabular-nums transition-all duration-200 cursor-pointer ${
                    isCurrent
                      ? isDarkStage
                        ? 'bg-[#D6B066] text-[#12151C] font-medium'
                        : 'bg-[#1C1917] text-[#FAF8F3] font-medium'
                      : isDarkStage
                        ? 'text-[#FAF8F3]/60 hover:text-[#FAF8F3] hover:bg-white/10'
                        : 'text-[#57534E] hover:text-[#1C1917] hover:bg-[#EFECE4]'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          {/* Next Page Control */}
          <div className="w-full sm:w-auto flex justify-end">
            {nextPage ? (
              <button
                type="button"
                onClick={() => onNavigate(nextPage.id)}
                className={`group inline-flex items-center gap-3 px-5 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkStage
                    ? 'bg-[#D6B066] text-[#12151C] hover:bg-[#e1be77]'
                    : 'bg-[#1C1917] text-[#FAF8F3] hover:bg-[#332E2A]'
                }`}
              >
                <span>Next: {nextPage.navLabel}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('opening')}
                className={`group inline-flex items-center gap-3 px-5 py-2.5 rounded-lg border text-sm font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isDarkStage
                    ? 'border-white/20 text-[#FAF8F3] hover:bg-white/10'
                    : 'border-[#DED8CB] text-[#1C1917] hover:bg-[#EFECE4]'
                }`}
              >
                <span>Return to Opening</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            )}
          </div>
        </div>

        {/* Quiet Editorial Colophon */}
        <div
          className={`mt-8 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs ${
            isDarkStage
              ? 'border-white/10 text-[#FAF8F3]/50'
              : 'border-[#DED8CB]/70 text-[#57534E]'
          }`}
        >
          <span>Birthday Folio · Prepared for {recipientName}</span>
          <span className="font-mono tabular-nums">Seven-Chapter Edition</span>
        </div>
      </div>
    </footer>
  );
}
