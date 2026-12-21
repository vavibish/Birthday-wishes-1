import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { FOLIO_PAGES } from '../data/folioData';
import type { PageId } from '../types/folio';

interface TopBarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  isDarkStage?: boolean;
}

export function TopBar({ activePage, onNavigate, isDarkStage = false }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navPages = FOLIO_PAGES.slice(0, -1);
  const finalePage = FOLIO_PAGES[FOLIO_PAGES.length - 1];

  const handleSelect = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors duration-300 backdrop-blur-md ${
        isDarkStage
          ? 'bg-[#12151C]/90 border-white/10 text-[#FAF8F3]'
          : 'bg-[#FAF3EC]/92 border-[#E5D5C8] text-[#3A2321]'
      }`}
    >
      <div className="flex h-16 w-full items-center justify-between gap-8 px-6 sm:px-10 lg:px-14">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('opening')}
          className="font-serif text-xl font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A3B]"
        >
          Birthday Folio
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Folio Chapters"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          {navPages.map((page) => {
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => handleSelect(page.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9E2A3B] ${
                  isActive
                    ? isDarkStage
                      ? 'text-[#FAF8F3]'
                      : 'text-[#9E2A3B]'
                    : isDarkStage
                      ? 'text-[#FAF8F3]/70 hover:text-[#FAF8F3]'
                      : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {page.navLabel}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] origin-left transition-transform duration-300 ${
                    isDarkStage ? 'bg-[#D6B066]' : 'bg-[#9E2A3B]'
                  } ${isActive ? 'scale-x-100' : 'scale-x-0'}`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect(finalePage.id)}
            className={`px-4 py-2 text-xs font-medium rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9E2A3B] ${
              activePage === 'finale'
                ? 'bg-[#B88A38] text-[#12151C]'
                : isDarkStage
                  ? 'bg-[#FAF8F3] text-[#12151C] hover:bg-[#EFECE4]'
                  : 'bg-[#9E2A3B] text-[#FAF8F3] hover:bg-[#82202F]'
            }`}
          >
            {finalePage.navLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors cursor-pointer ${
              isDarkStage
                ? 'border-white/15 text-[#FAF8F3] hover:bg-white/10'
                : 'border-[#DED8CB] text-[#1C1917] hover:bg-[#EFECE4]'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Sheet */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Folio Chapters"
          className={`md:hidden border-t px-6 py-4 space-y-1 ${
            isDarkStage
              ? 'bg-[#12151C] border-white/10 text-[#FAF8F3]'
              : 'bg-[#FAF8F3] border-[#DED8CB] text-[#1C1917]'
          }`}
        >
          {FOLIO_PAGES.map((page) => {
            const isActive = activePage === page.id;
            return (
              <button
                key={page.id}
                type="button"
                onClick={() => handleSelect(page.id)}
                className={`flex w-full items-center justify-between py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? isDarkStage
                      ? 'bg-white/10 text-[#D6B066]'
                      : 'bg-[#EFECE4] text-[#9E2A3B]'
                    : isDarkStage
                      ? 'text-[#FAF8F3]/80 hover:bg-white/5'
                      : 'text-[#57534E] hover:bg-[#EFECE4]/60'
                }`}
              >
                <span>{page.navLabel}</span>
                <span className="font-mono text-xs tabular-nums opacity-70">
                  {page.chapterNumber}
                </span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
