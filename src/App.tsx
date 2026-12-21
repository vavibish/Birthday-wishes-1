/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { BalloonsPage } from './components/pages/BalloonsPage';
import { FinalePage } from './components/pages/FinalePage';
import { FlowersPage } from './components/pages/FlowersPage';
import { LetterPage } from './components/pages/LetterPage';
import { LockPage } from './components/pages/LockPage';
import { OpeningPage } from './components/pages/OpeningPage';
import { PandaPage } from './components/pages/PandaPage';
import { SurprisePage } from './components/pages/SurprisePage';
import { TeddySongsPage } from './components/pages/TeddySongsPage';
import { WishesPage } from './components/pages/WishesPage';
import { DEFAULT_GREETING_CONFIG, INITIAL_WISHES } from './data/folioData';
import type { GreetingConfig, PageId, WishEntry } from './types/folio';

const CONFIG_STORAGE_KEY = 'birthday_folio_config_v3';
const WISHES_STORAGE_KEY = 'birthday_folio_wishes_v2';
const CLAIMS_STORAGE_KEY = 'birthday_folio_claims_v2';

const AEROPLANE_AUDIO_SRC = '/assets/aistudio/Aeroplane_cut15s.mp3';
const KONJAM_AUDIO_SRC = '/assets/aistudio/Konjam-Konjam_4b410ef1.mp3';
const KURUNCHIRAGU_AUDIO_SRC = '/assets/aistudio/Kurunchiragu-MassTamilan.dev_d1488536.mp3';
// Aeroplane_cut15s.mp3 fades to silence at 129.43s (ends at 132.36s); hand off cleanly with zero dead gap
const AEROPLANE_HANDOFF_SECONDS = 129.6;
const NORMAL_BG_VOLUME = 0.62;
const DUCKED_BG_VOLUME = 0.045;
const KURUNCHIRAGU_VOLUME = 0.85;

const PAGE_SEQUENCE: PageId[] = [
  'opening',
  'panda',
  'flowers',
  'surprise',
  'balloons',
  'lock',
  'songs',
  'finale',
];

const BG_MUSIC_PAGES = new Set<PageId>(['flowers', 'surprise', 'balloons', 'lock', 'songs']);

const PAGE_LABELS: Record<PageId, string> = {
  opening: 'Welcome',
  panda: 'Panda',
  flowers: 'Flowers',
  surprise: 'Shinchan',
  balloons: 'Balloons',
  lock: 'Lock',
  songs: 'Songs',
  letter: 'Letter',
  wishes: 'Wishes',
  finale: 'Greeting Card',
};

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('opening');
  const [isPasskeyUnlocked, setIsPasskeyUnlocked] = useState(false);
  const [activeBgTrack, setActiveBgTrack] = useState<'aeroplane' | 'konjam'>('aeroplane');
  const [isAeroplaneActive, setIsAeroplaneActive] = useState(false);
  const [isAeroplanePlaying, setIsAeroplanePlaying] = useState(false);
  const [isAeroplaneMutedByUser, setIsAeroplaneMutedByUser] = useState(false);
  const [isVideoDucking, setIsVideoDucking] = useState(false);
  const [isKurunchiraguPlaying, setIsKurunchiraguPlaying] = useState(false);
  const [isKurunchiraguMutedByUser, setIsKurunchiraguMutedByUser] = useState(false);

  // Single reusable unlocked <audio> element ensures mobile/desktop browsers allow switching from
  // Aeroplane -> Konjam Konjam inside onEnded/timeupdate without hitting autoplay blocks.
  const bgAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeBgTrackRef = useRef<'aeroplane' | 'konjam'>('aeroplane');
  const isBgActiveRef = useRef(false);
  const isBgMutedRef = useRef(false);
  const activePageRef = useRef<PageId>('opening');
  const isVideoDuckingRef = useRef(false);
  const isSwitchingBgTrackRef = useRef(false);
  const hasAttemptedHandoffRef = useRef(false);
  const kurunchiraguAudioRef = useRef<HTMLAudioElement | null>(null);
  const kurunchiraguMutedRef = useRef(false);
  const volumeTimerRef = useRef<number | null>(null);

  activePageRef.current = activePage;
  isBgActiveRef.current = isAeroplaneActive;
  isBgMutedRef.current = isAeroplaneMutedByUser;
  isVideoDuckingRef.current = isVideoDucking;

  const [config] = useState<GreetingConfig>(() => {
    try {
      const saved = window.localStorage.getItem(CONFIG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as GreetingConfig) : DEFAULT_GREETING_CONFIG;
    } catch {
      return DEFAULT_GREETING_CONFIG;
    }
  });

  const [wishes, setWishes] = useState<WishEntry[]>(() => {
    try {
      const saved = window.localStorage.getItem(WISHES_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as WishEntry[]) : INITIAL_WISHES;
    } catch {
      return INITIAL_WISHES;
    }
  });

  const [claimedGiftIds, setClaimedGiftIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(CLAIMS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage errors
    }
  }, [wishes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claimedGiftIds));
    } catch {
      // Ignore storage errors
    }
  }, [claimedGiftIds]);

  const loadBgTrackSource = useCallback((track: 'aeroplane' | 'konjam') => {
    const audio = bgAudioRef.current;
    if (!audio) return;
    const nextSrc = track === 'konjam' ? KONJAM_AUDIO_SRC : AEROPLANE_AUDIO_SRC;
    const shouldLoop = track === 'konjam';
    const currentAttrSrc = audio.getAttribute('src');

    activeBgTrackRef.current = track;
    setActiveBgTrack(track);
    audio.loop = shouldLoop;

    if (currentAttrSrc !== nextSrc) {
      isSwitchingBgTrackRef.current = true;
      audio.src = nextSrc;
      audio.load();
      window.setTimeout(() => {
        isSwitchingBgTrackRef.current = false;
      }, 150);
    }
  }, []);

  const transitionToKonjam = useCallback(() => {
    if (
      activeBgTrackRef.current === 'konjam' ||
      hasAttemptedHandoffRef.current ||
      !isBgActiveRef.current ||
      isBgMutedRef.current ||
      !BG_MUSIC_PAGES.has(activePageRef.current)
    ) {
      return;
    }

    const audio = bgAudioRef.current;
    if (!audio) {
      setIsAeroplanePlaying(false);
      return;
    }

    hasAttemptedHandoffRef.current = true;
    const targetVol = isVideoDuckingRef.current ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;

    isSwitchingBgTrackRef.current = true;
    activeBgTrackRef.current = 'konjam';
    setActiveBgTrack('konjam');
    audio.loop = true;
    audio.src = KONJAM_AUDIO_SRC;
    audio.currentTime = 0;
    audio.volume = targetVol;
    audio
      .play()
      .then(() => {
        isSwitchingBgTrackRef.current = false;
        setIsAeroplanePlaying(true);
      })
      .catch(() => {
        isSwitchingBgTrackRef.current = false;
        setIsAeroplanePlaying(false);
      });
  }, []);

  // Smoothly ramp active background song volume low when other gift videos/songs play
  useEffect(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;

    const targetVol = isVideoDucking ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;
    if (volumeTimerRef.current) {
      window.clearInterval(volumeTimerRef.current);
      volumeTimerRef.current = null;
    }

    volumeTimerRef.current = window.setInterval(() => {
      const current = audio.volume;
      const diff = targetVol - current;
      if (Math.abs(diff) <= 0.025) {
        audio.volume = targetVol;
        if (volumeTimerRef.current) {
          window.clearInterval(volumeTimerRef.current);
          volumeTimerRef.current = null;
        }
      } else {
        audio.volume = Math.min(1, Math.max(0, current + diff * 0.28));
      }
    }, 30);

    return () => {
      if (volumeTimerRef.current) {
        window.clearInterval(volumeTimerRef.current);
        volumeTimerRef.current = null;
      }
    };
  }, [isVideoDucking]);

  const startAeroplaneMusic = useCallback(
    (forceRestartFromAeroplane = false) => {
      const audio = bgAudioRef.current;
      isBgActiveRef.current = true;
      setIsAeroplaneActive(true);

      if (forceRestartFromAeroplane) {
        isBgMutedRef.current = false;
        setIsAeroplaneMutedByUser(false);
        hasAttemptedHandoffRef.current = false;
      } else if (isBgMutedRef.current) {
        return;
      }

      if (!audio) return;
      const targetVol = isVideoDuckingRef.current ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;

      if (forceRestartFromAeroplane) {
        loadBgTrackSource('aeroplane');
        audio.volume = targetVol;
        audio.currentTime = 0;
        audio
          .play()
          .then(() => {
            isSwitchingBgTrackRef.current = false;
            setIsAeroplanePlaying(true);
          })
          .catch(() => {
            isSwitchingBgTrackRef.current = false;
            setIsAeroplanePlaying(false);
          });
        return;
      }

      audio.volume = targetVol;
      if (audio.paused) {
        audio
          .play()
          .then(() => setIsAeroplanePlaying(true))
          .catch(() => setIsAeroplanePlaying(false));
      } else {
        setIsAeroplanePlaying(true);
      }
    },
    [loadBgTrackSource]
  );

  const handleBgEnded = useCallback(() => {
    if (activeBgTrackRef.current === 'aeroplane') {
      transitionToKonjam();
    }
  }, [transitionToKonjam]);

  const handleBgTimeUpdate = useCallback(() => {
    const audio = bgAudioRef.current;
    if (
      !audio ||
      activeBgTrackRef.current !== 'aeroplane' ||
      hasAttemptedHandoffRef.current ||
      audio.paused ||
      !Number.isFinite(audio.duration) ||
      audio.duration <= 0
    ) {
      return;
    }

    const handoffAt = Math.min(AEROPLANE_HANDOFF_SECONDS, audio.duration - 0.15);
    if (audio.currentTime >= handoffAt) {
      transitionToKonjam();
    }
  }, [transitionToKonjam]);

  const stopAeroplaneMusic = useCallback(() => {
    const audio = bgAudioRef.current;
    isBgActiveRef.current = false;
    setIsAeroplaneActive(false);
    setIsVideoDucking(false);
    isVideoDuckingRef.current = false;
    hasAttemptedHandoffRef.current = false;
    isSwitchingBgTrackRef.current = false;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    loadBgTrackSource('aeroplane');
    setIsAeroplanePlaying(false);
  }, [loadBgTrackSource]);

  const toggleAeroplaneMusic = useCallback(() => {
    const audio = bgAudioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      isBgMutedRef.current = true;
      setIsAeroplaneMutedByUser(true);
      setIsAeroplanePlaying(false);
    } else {
      isBgActiveRef.current = true;
      isBgMutedRef.current = false;
      setIsAeroplaneActive(true);
      setIsAeroplaneMutedByUser(false);
      audio.volume = isVideoDuckingRef.current ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;
      audio
        .play()
        .then(() => setIsAeroplanePlaying(true))
        .catch(() => setIsAeroplanePlaying(false));
    }
  }, []);

  const ensureAeroplaneIfActive = useCallback(() => {
    if (!isBgActiveRef.current || isBgMutedRef.current) return;
    if (!BG_MUSIC_PAGES.has(activePageRef.current)) return;
    const audio = bgAudioRef.current;
    if (audio && audio.paused) {
      audio.volume = isVideoDuckingRef.current ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;
      audio
        .play()
        .then(() => setIsAeroplanePlaying(true))
        .catch(() => {
          // Wait for explicit interaction
        });
    }
  }, []);

  // Global tap-to-resume safety net if a strict browser pauses/blocks autoplay during track switch or page entry
  useEffect(() => {
    const onFirstPointer = () => {
      if (!isBgActiveRef.current || isBgMutedRef.current) return;
      if (!BG_MUSIC_PAGES.has(activePageRef.current)) return;
      const audio = bgAudioRef.current;
      if (audio && audio.paused) {
        audio.volume = isVideoDuckingRef.current ? DUCKED_BG_VOLUME : NORMAL_BG_VOLUME;
        audio
          .play()
          .then(() => setIsAeroplanePlaying(true))
          .catch(() => {});
      }
    };
    window.addEventListener('pointerdown', onFirstPointer, { passive: true });
    return () => window.removeEventListener('pointerdown', onFirstPointer);
  }, []);

  const startKurunchiraguMusic = useCallback((forceRestart = false) => {
    const audio = kurunchiraguAudioRef.current;
    if (!audio) return;
    if (forceRestart) {
      kurunchiraguMutedRef.current = false;
      setIsKurunchiraguMutedByUser(false);
      audio.currentTime = 0;
    } else if (kurunchiraguMutedRef.current) {
      return;
    }

    audio.muted = false;
    audio.volume = KURUNCHIRAGU_VOLUME;
    if (audio.paused || forceRestart) {
      audio
        .play()
        .then(() => setIsKurunchiraguPlaying(true))
        .catch(() => setIsKurunchiraguPlaying(false));
    } else {
      setIsKurunchiraguPlaying(true);
    }
  }, []);

  const stopKurunchiraguMusic = useCallback(() => {
    const audio = kurunchiraguAudioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsKurunchiraguPlaying(false);
  }, []);

  const toggleKurunchiraguMusic = useCallback(() => {
    const audio = kurunchiraguAudioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      kurunchiraguMutedRef.current = true;
      setIsKurunchiraguMutedByUser(true);
      setIsKurunchiraguPlaying(false);
    } else {
      kurunchiraguMutedRef.current = false;
      setIsKurunchiraguMutedByUser(false);
      audio.muted = false;
      audio.volume = KURUNCHIRAGU_VOLUME;
      audio
        .play()
        .then(() => setIsKurunchiraguPlaying(true))
        .catch(() => setIsKurunchiraguPlaying(false));
    }
  }, []);

  const ensureKurunchiraguMusic = useCallback(() => {
    if (kurunchiraguMutedRef.current) return;
    const audio = kurunchiraguAudioRef.current;
    if (audio && audio.paused) {
      audio.muted = false;
      audio.volume = KURUNCHIRAGU_VOLUME;
      audio
        .play()
        .then(() => setIsKurunchiraguPlaying(true))
        .catch(() => {
          // Wait for explicit interaction
        });
    }
  }, []);

  // Clear video ducking whenever navigating pages; stop Aeroplane/Konjam & play Kurunchiragu on Greeting Card page
  useEffect(() => {
    setIsVideoDucking(false);
    isVideoDuckingRef.current = false;

    if (activePage === 'finale') {
      stopAeroplaneMusic();
      if (!kurunchiraguMutedRef.current) {
        const kAudio = kurunchiraguAudioRef.current;
        if (kAudio && kAudio.paused) {
          kAudio.muted = false;
          kAudio.volume = KURUNCHIRAGU_VOLUME;
          kAudio
            .play()
            .then(() => setIsKurunchiraguPlaying(true))
            .catch(() => setIsKurunchiraguPlaying(false));
        }
      }
      return;
    }

    stopKurunchiraguMusic();

    if (activePage === 'opening' || activePage === 'panda') {
      stopAeroplaneMusic();
      return;
    }

    if (BG_MUSIC_PAGES.has(activePage)) {
      if (isBgActiveRef.current && !isBgMutedRef.current) {
        const audio = bgAudioRef.current;
        if (audio && audio.paused) {
          audio.volume = NORMAL_BG_VOLUME;
          audio
            .play()
            .then(() => setIsAeroplanePlaying(true))
            .catch(() => setIsAeroplanePlaying(false));
        }
      } else if (activePage === 'flowers' && !isBgMutedRef.current) {
        startAeroplaneMusic(true);
      }
    }
  }, [
    activePage,
    isKurunchiraguMutedByUser,
    startAeroplaneMusic,
    stopAeroplaneMusic,
    stopKurunchiraguMusic,
  ]);

  const handleNavigate = (page: PageId) => {
    if (page === 'finale') {
      stopAeroplaneMusic();
      startKurunchiraguMusic(true);
    } else if (page === 'opening' || page === 'panda') {
      stopAeroplaneMusic();
      stopKurunchiraguMusic();
    } else {
      stopKurunchiraguMusic();
      if (
        page === 'flowers' &&
        (!isBgActiveRef.current || activePage === 'opening' || activePage === 'panda' || activePage === 'finale')
      ) {
        startAeroplaneMusic(true);
      }
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAcceptOpening = () => {
    handleNavigate('panda');
  };

  const handleAddWish = (entry: Omit<WishEntry, 'id' | 'date'>) => {
    const newWish: WishEntry = {
      ...entry,
      id: `wish-${Date.now()}`,
      date: 'Just Added',
    };
    setWishes((prev) => [newWish, ...prev]);
  };

  const handleToggleClaim = (id: string) => {
    setClaimedGiftIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const isDarkStage = activePage === 'opening' || activePage === 'finale';

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-300 ${
        isDarkStage ? 'bg-[#12151C] text-[#FAF8F3]' : 'bg-[#FAF3EC] text-[#3A2321]'
      }`}
    >
      <audio
        ref={bgAudioRef}
        src={AEROPLANE_AUDIO_SRC}
        preload="auto"
        onPlay={() => setIsAeroplanePlaying(true)}
        onPause={() => {
          if (!isSwitchingBgTrackRef.current) setIsAeroplanePlaying(false);
        }}
        onTimeUpdate={handleBgTimeUpdate}
        onEnded={handleBgEnded}
      />
      {/* Preload-only element so Konjam Konjam starts instantaneously after Aeroplane finishes */}
      <audio
        src={KONJAM_AUDIO_SRC}
        preload="auto"
        muted
        aria-hidden="true"
        className="hidden"
      />
      <audio
        ref={kurunchiraguAudioRef}
        src={KURUNCHIRAGU_AUDIO_SRC}
        loop
        preload="auto"
        onPlay={() => setIsKurunchiraguPlaying(true)}
        onPause={() => setIsKurunchiraguPlaying(false)}
      />

      <main className="flex-1">
        {activePage === 'opening' && (
          <OpeningPage onAcceptAndContinue={handleAcceptOpening} />
        )}
        {activePage === 'panda' && (
          <PandaPage
            config={config}
            onNavigate={handleNavigate}
            onPandaReplayStarted={stopAeroplaneMusic}
          />
        )}
        {activePage === 'flowers' && (
          <FlowersPage
            config={config}
            onNavigate={handleNavigate}
            onEnsureBackgroundMusic={ensureAeroplaneIfActive}
          />
        )}
        {activePage === 'surprise' && (
          <SurprisePage
            config={config}
            onNavigate={handleNavigate}
            isMusicPlaying={isAeroplanePlaying}
            currentSongLabel={activeBgTrack === 'konjam' ? 'Konjam Konjam' : 'Aeroplane'}
            onToggleMusic={toggleAeroplaneMusic}
            onEnsureMusic={ensureAeroplaneIfActive}
          />
        )}
        {activePage === 'balloons' && (
          <BalloonsPage
            config={config}
            onNavigate={handleNavigate}
            onSetVideoDucking={setIsVideoDucking}
          />
        )}
        {activePage === 'lock' && (
          <LockPage
            config={config}
            isUnlocked={isPasskeyUnlocked}
            onUnlockSuccess={() => setIsPasskeyUnlocked(true)}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'songs' && (
          <TeddySongsPage
            config={config}
            onNavigate={handleNavigate}
            onSetVideoDucking={setIsVideoDucking}
          />
        )}
        {activePage === 'letter' && (
          <LetterPage config={config} onNavigate={handleNavigate} />
        )}
        {activePage === 'wishes' && (
          <WishesPage
            config={config}
            wishes={wishes}
            claimedGiftIds={claimedGiftIds}
            onAddWish={handleAddWish}
            onToggleClaim={handleToggleClaim}
            onNavigate={handleNavigate}
          />
        )}
        {activePage === 'finale' && (
          <FinalePage
            config={config}
            onNavigate={handleNavigate}
            isMusicPlaying={isKurunchiraguPlaying}
            onToggleMusic={toggleKurunchiraguMusic}
            onEnsureMusic={ensureKurunchiraguMusic}
          />
        )}
      </main>

      {/* Global High-Visibility Glowing Previous / Next Navigation Dock Across All Pages */}
      {(() => {
        const currentIndex = PAGE_SEQUENCE.indexOf(activePage);
        const prevPage = currentIndex > 0 ? PAGE_SEQUENCE[currentIndex - 1] : null;
        const nextPage =
          currentIndex >= 0 && currentIndex < PAGE_SEQUENCE.length - 1
            ? PAGE_SEQUENCE[currentIndex + 1]
            : null;
        const displayIndex = currentIndex >= 0 ? currentIndex + 1 : 1;

        return (
          <nav
            aria-label="Page navigation"
            className="pointer-events-none fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-[70] px-2 max-w-[96vw]"
          >
            <div className="pointer-events-auto animate-nav-glow inline-flex items-center gap-1.5 sm:gap-2 rounded-full border-2 border-[#FFE8A3] bg-[#0F061E]/95 px-2 py-1.5">
              <button
                type="button"
                disabled={!prevPage}
                onClick={() => prevPage && handleNavigate(prevPage)}
                aria-label={prevPage ? `Previous page: ${PAGE_LABELS[prevPage]}` : 'No previous page'}
                className={`inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-black transition-all whitespace-nowrap ${
                  prevPage
                    ? 'bg-gradient-to-r from-[#2E1065] to-[#4C1D95] text-[#FFE8A3] border border-[#FFE8A3]/70 shadow-[0_0_16px_rgba(253,224,71,0.45)] hover:brightness-125 hover:text-white active:scale-95 cursor-pointer'
                    : 'bg-white/10 text-white/35 border border-white/10 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4 shrink-0" />
                <span>Prev</span>
              </button>

              <span className="px-2 sm:px-3 text-[11px] sm:text-xs font-mono font-bold text-[#FFE8A3] whitespace-nowrap tabular-nums">
                {displayIndex}/{PAGE_SEQUENCE.length}
                <span className="hidden sm:inline text-white/90"> · {PAGE_LABELS[activePage]}</span>
              </span>

              <button
                type="button"
                disabled={!nextPage}
                onClick={() => nextPage && handleNavigate(nextPage)}
                aria-label={nextPage ? `Next page: ${PAGE_LABELS[nextPage]}` : 'No next page'}
                className={`inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-black transition-all whitespace-nowrap ${
                  nextPage
                    ? 'bg-gradient-to-r from-[#EC4899] via-[#A855F7] to-[#3B82F6] text-white border border-[#FFE8A3] shadow-[0_0_20px_rgba(244,114,182,0.65)] hover:brightness-115 active:scale-95 cursor-pointer'
                    : 'bg-white/10 text-white/35 border border-white/10 cursor-not-allowed'
                }`}
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </nav>
        );
      })()}
    </div>
  );
}
