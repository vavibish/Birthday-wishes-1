import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crown,
  Gift,
  Heart,
  Lock,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import semponPrincessImg from '../../assets/images/sempon_silayo_princess_1797215324015.jpg';
import type { GreetingConfig, PageId } from '../../types/folio';
import { FlowerGardenBackdrop } from '../FlowerGardenBackdrop';

interface TeddySongsPageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  onSetVideoDucking?: (ducked: boolean) => void;
}

interface TamilSongTrack {
  id: 'sempon' | 'bomma' | 'chellame';
  order: number;
  mysteryLabel: string;
  mysteryTeaser: string;
  ribbonColor: string;
  cardGrad: string;
  title: string;
  tamilSubtitle: string;
  mode: 'princess-audio' | 'video';
  mediaSrc: string;
  captionTitle: string;
  captionBody: string;
  dhishtiNote?: string;
}

const TAMIL_SONGS: TamilSongTrack[] = [
  {
    id: 'sempon',
    order: 1,
    mysteryLabel: 'Mystery Song 01',
    mysteryTeaser: 'A hidden golden melody is waiting inside this card.',
    ribbonColor: '#F43F5E',
    cardGrad: 'from-[#3B0D22]/90 via-[#190A1F]/90 to-[#2D0E28]/90',
    title: 'Sempon Silayo',
    tamilSubtitle: 'செம்பொன் சிலையோ · இவள் ஐம்பொன் அழகோ',
    mode: 'princess-audio',
    mediaSrc: '/assets/aistudio/sempon_silayo_audio.mp3',
    captionTitle: 'Fairytale Princess Edition',
    captionBody:
      'Every golden note of Sempon Silayo celebrates your natural grace—radiant like a storybook princess beneath lantern light.',
  },
  {
    id: 'bomma',
    order: 2,
    mysteryLabel: 'Mystery Song 02',
    mysteryTeaser: 'A playful surprise with a sweet family reminder inside.',
    ribbonColor: '#F59E0B',
    cardGrad: 'from-[#382107]/90 via-[#1B0E1D]/90 to-[#331B06]/90',
    title: 'Bomma Kutty',
    tamilSubtitle: 'பொம்மக்குட்டிக்கு கண்ணு பட்டுடுமே',
    mode: 'video',
    mediaSrc:
      '/assets/aistudio/Send_to_your_bomma_kutty____._._._.__._.__girl__explore__trending__instagram__explore_MP4__d4f48d7c.mp4',
    captionTitle: 'Sweetest Little Bomma Kutty',
    captionBody:
      'Because your smile is too adorable to go unguarded, let this playful song bring a bright grin to your face.',
    dhishtiNote:
      'Tell your mom or family members to do dhishti suttify (திருஷ்டி சுத்திப் போடச் சொல்லு) for you today—because anyone who sees your smile will fall in awe!',
  },
  {
    id: 'chellame',
    order: 3,
    mysteryLabel: 'Mystery Song 03',
    mysteryTeaser: 'One more warm melody saved specially for the third card.',
    ribbonColor: '#A855F7',
    cardGrad: 'from-[#2A1148]/90 via-[#140A24]/90 to-[#1F0F3B]/90',
    title: 'Chellame Magale',
    tamilSubtitle: 'செல்லமே மகளே · சந்தனம் அகலே',
    mode: 'video',
    mediaSrc: '/assets/aistudio/Chellame_makale___MP4__1873027c.mp4',
    captionTitle: 'Cherished Beyond Words',
    captionBody:
      'A warm, tender Tamil melody reminding you how deeply treasured, protected, and celebrated you are today and always.',
  },
];

const SKY_BIRDS_AND_BUTTERFLIES = [
  { id: 'b1', emoji: '🕊️', left: '22%', top: '10%', kind: 'bird', dur: '6.4s', delay: '0.4s' },
  { id: 'f1', emoji: '🦋', left: '32%', top: '26%', kind: 'butterfly', dur: '5.1s', delay: '0.2s' },
  { id: 'b2', emoji: '🕊️', left: '72%', top: '11%', kind: 'bird', dur: '6.8s', delay: '1.1s' },
  { id: 'f2', emoji: '🦋', left: '66%', top: '25%', kind: 'butterfly', dur: '4.9s', delay: '0.8s' },
  { id: 'f3', emoji: '🦋', left: '16%', top: '82%', kind: 'butterfly', dur: '5.4s', delay: '0.3s' },
  { id: 'b3', emoji: '🕊️', left: '79%', top: '80%', kind: 'bird', dur: '6.1s', delay: '0.9s' },
];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TeddySongsPage({
  config,
  onNavigate,
  onSetVideoDucking,
}: TeddySongsPageProps) {
  const [openedOrderList, setOpenedOrderList] = useState<number[]>([]);
  const [activeSongOrder, setActiveSongOrder] = useState<number | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioCurrent, setAudioCurrent] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [princessImgError, setPrincessImgError] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeSong = TAMIL_SONGS.find((song) => song.order === activeSongOrder) ?? null;
  const highestOpened = openedOrderList.length > 0 ? Math.max(...openedOrderList) : 0;
  const nextRecommendedOrder = Math.min(3, highestOpened + 1);

  useEffect(() => {
    setVideoError(false);

    if (!activeSong) {
      onSetVideoDucking?.(false);
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      return;
    }

    onSetVideoDucking?.(true);

    if (activeSong.mode === 'video') {
      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setIsAudioPlaying(false);
      }
      const videoEl = videoRef.current;
      if (videoEl) {
        videoEl.currentTime = 0;
        videoEl.muted = false;
        videoEl
          .play()
          .then(() => onSetVideoDucking?.(true))
          .catch(() => onSetVideoDucking?.(false));
      }
    } else {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
      const audioEl = audioRef.current;
      if (audioEl) {
        audioEl.currentTime = 0;
        audioEl
          .play()
          .then(() => {
            setIsAudioPlaying(true);
            onSetVideoDucking?.(true);
          })
          .catch(() => {
            setIsAudioPlaying(false);
            onSetVideoDucking?.(false);
          });
      }
    }
  }, [activeSong, onSetVideoDucking]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveSongOrder(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      onSetVideoDucking?.(false);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onSetVideoDucking]);

  const canOpenCard = (order: number) => {
    return openedOrderList.includes(order) || order <= highestOpened + 1;
  };

  const handleOpenCard = (order: number) => {
    if (!canOpenCard(order)) return;
    setOpenedOrderList((prev) => (prev.includes(order) ? prev : [...prev, order]));
    setActiveSongOrder(order);
  };

  const toggleAudioPlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => setIsAudioPlaying(true))
        .catch(() => setIsAudioPlaying(false));
    } else {
      audio.pause();
      setIsAudioPlaying(false);
    }
  };

  const restartAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    setAudioCurrent(0);
    audio
      .play()
      .then(() => setIsAudioPlaying(true))
      .catch(() => setIsAudioPlaying(false));
  };

  const handleAudioSeek = (nextTime: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = nextTime;
    setAudioCurrent(nextTime);
  };

  return (
    <section className="relative w-full min-h-[100dvh] text-white px-4 sm:px-8 lg:px-12 pt-6 pb-28 sm:pt-8 sm:pb-28 flex flex-col justify-between overflow-x-hidden bg-[#1b1623]">
      {/* Silent Bright Glowing Flower Garden Video Backdrop */}
      <FlowerGardenBackdrop />

      {/* Gliding Sky Birds 🕊️ & Butterflies 🦋 */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {SKY_BIRDS_AND_BUTTERFLIES.map((flyer) => {
          const animClass =
            flyer.kind === 'bird'
              ? 'animate-bird-glide text-3xl sm:text-4xl'
              : 'animate-butterfly-flight text-3xl sm:text-4xl';
          const vars =
            flyer.kind === 'bird'
              ? { '--glide-dur': flyer.dur, '--glide-delay': flyer.delay }
              : { '--bfly-dur': flyer.dur, '--bfly-delay': flyer.delay };

          return (
            <div
              key={flyer.id}
              style={{ left: flyer.left, top: flyer.top, ...(vars as React.CSSProperties) }}
              className={`absolute select-none drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)] ${animClass}`}
            >
              <span>{flyer.emoji}</span>
            </div>
          );
        })}
      </div>

      {/* Top Back Bar & Counter */}
      <div className="relative z-10 mx-auto w-full max-w-6xl flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('lock')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#090410] bg-[#12091E]/88 text-xs font-bold text-[#FFE8A3] shadow-[0_0_18px_rgba(244,114,182,0.3)] hover:border-[#F472B6] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Lock</span>
        </button>

        <span className="text-xs sm:text-sm font-mono font-bold text-[#FFE8A3] tabular-nums bg-[#12091E]/88 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] shadow-[0_0_18px_rgba(56,189,248,0.28)]">
          {openedOrderList.length} of {TAMIL_SONGS.length} Mystery Cards Opened
        </span>
      </div>

      {/* Center Stage: Mystery Prompt + 3 Sealed Mystery Song Cards */}
      <div className="animate-page-enter relative z-10 mx-auto w-full max-w-6xl py-6 flex-1 flex flex-col items-center justify-center space-y-8 sm:space-y-10">
        {/* Header Card Announcing the 3 Mystery Song Cards */}
        <div className="animate-dark-glow w-full max-w-2xl rounded-3xl border-[3px] border-[#090410] bg-[#0F081C]/82 p-6 sm:p-8 text-center space-y-4 text-white">
          <div className="flex items-center justify-center gap-5">
            <span className="text-2xl sm:text-3xl animate-butterfly-flight" aria-hidden="true">
              🦋
            </span>
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#F472B6] via-[#A855F7] to-[#38BDF8] border-[3px] border-[#090410] shadow-[0_0_26px_rgba(244,114,182,0.55)] flex items-center justify-center text-white">
              <Music className="w-8 h-8 sm:w-9 sm:h-9" />
            </div>
            <span className="text-2xl sm:text-3xl animate-bird-glide" aria-hidden="true">
              🕊️
            </span>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#FFE8A3] font-bold">
              A Musical Surprise for {config.recipientName}
            </p>
            <h1 className="font-serif italic text-3xl sm:text-5xl font-bold text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)] leading-[1.12]">
              “Open one by one — I have 3 Tamil songs hidden for you!”
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#E9D5FF] max-w-xl mx-auto">
              {openedOrderList.length === 0
                ? 'Start by opening Mystery Card 01 below. Each card keeps its song secret until you tap it open!'
                : openedOrderList.length < 3
                  ? `Mystery Card 0${nextRecommendedOrder} is unlocked next—tap it to discover what song is inside!`
                  : 'All 3 surprise songs have been revealed! Replay any card or open your final greeting card below.'}
            </p>
          </div>
        </div>

        {/* 3 Sealed Mystery Song Cards (No Song Names Visible Before Opening!) */}
        <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {TAMIL_SONGS.map((track) => {
            const isOpened = openedOrderList.includes(track.order);
            const isAvailable = canOpenCard(track.order);
            const isNextUp = !isOpened && track.order === nextRecommendedOrder;

            return (
              <button
                key={track.id}
                type="button"
                disabled={!isAvailable}
                onClick={() => handleOpenCard(track.order)}
                aria-label={
                  isOpened
                    ? `Replay song ${track.order}: ${track.title}`
                    : isAvailable
                      ? `Open ${track.mysteryLabel}`
                      : `${track.mysteryLabel} locked until previous card is opened`
                }
                className={`group relative rounded-[28px] border-[3px] p-6 sm:p-8 text-center transition-all duration-300 flex flex-col items-center justify-between min-h-[290px] sm:min-h-[320px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3] ${
                  isOpened
                    ? `animate-dark-glow bg-gradient-to-b ${track.cardGrad} border-[#090410] text-white cursor-pointer hover:-translate-y-1`
                    : isAvailable
                      ? 'animate-dark-glow bg-[#0F081C]/84 border-[#090410] text-white cursor-pointer hover:-translate-y-1.5 hover:brightness-110'
                      : 'bg-[#0F081C]/62 border-[#090410]/80 text-white/75 opacity-85 cursor-not-allowed'
                }`}
              >
                {/* Decorative Gift Ribbon Stripe Across Top of Sealed Mystery Card */}
                <div
                  aria-hidden="true"
                  className="w-24 h-2.5 rounded-full shadow-[0_0_16px_rgba(255,232,163,0.45)]"
                  style={{ backgroundColor: isOpened ? '#FFE8A3' : track.ribbonColor }}
                />

                {!isOpened ? (
                  /* SEALED STATE: Zero Spoilers About Song Title */
                  <div className="space-y-4 my-auto py-4">
                    <div
                      className={`mx-auto w-20 h-20 rounded-full border-2 border-[#090410] flex items-center justify-center transition-transform duration-300 ${
                        isAvailable
                          ? 'bg-gradient-to-br from-[#F472B6] via-[#A855F7] to-[#38BDF8] text-white shadow-[0_0_24px_rgba(244,114,182,0.5)] group-hover:scale-110'
                          : 'bg-[#1D1230] text-[#94A3B8]'
                      }`}
                    >
                      {isAvailable ? (
                        <Gift className="w-9 h-9" />
                      ) : (
                        <Lock className="w-8 h-8" />
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#FFE8A3] font-bold">
                        {track.mysteryLabel}
                      </p>
                      <h2 className="font-serif italic text-3xl font-bold text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]">
                        {isAvailable ? 'Secret Song Gift' : 'Locked Surprise'}
                      </h2>
                      <p className="text-sm text-[#E9D5FF] leading-relaxed px-2">
                        {isAvailable
                          ? track.mysteryTeaser
                          : `Open Mystery Song 0${track.order - 1} first to unlock this card.`}
                      </p>
                    </div>
                  </div>
                ) : (
                  /* REVEALED STATE: Shows Song Title After Opening */
                  <div className="space-y-4 my-auto py-4">
                    <div className="mx-auto w-16 h-16 rounded-full border-2 border-[#090410] bg-gradient-to-br from-[#34D399] to-[#059669] text-white flex items-center justify-center shadow-[0_0_22px_rgba(52,211,153,0.55)]">
                      <Check className="w-8 h-8 stroke-[2.5]" />
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#FFE8A3] font-bold">
                        Revealed · Song 0{track.order}
                      </p>
                      <h2 className="font-serif italic text-3xl font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
                        {track.title}
                      </h2>
                      <p className="text-xs sm:text-sm font-medium text-[#FBCFE8]">
                        {track.tamilSubtitle}
                      </p>
                    </div>
                  </div>
                )}

                {/* Bottom Card Action Line */}
                <div
                  className={`w-full pt-3 border-t text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 ${
                    isOpened
                      ? 'border-[#FFE8A3]/40 text-[#FFE8A3]'
                      : isNextUp
                        ? 'border-[#F472B6]/45 text-[#7DD3FC]'
                        : 'border-white/15 text-white/60'
                  }`}
                >
                  {isOpened ? (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Tap to Watch / Listen Again</span>
                    </>
                  ) : isAvailable ? (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Tap to Open Card 0{track.order}</span>
                    </>
                  ) : (
                    <span>Waiting in Sequence</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Action Button -> Separate Final Greeting Card Page */}
      <div className="relative z-10 mx-auto w-full max-w-6xl pt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate('finale')}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] text-white text-sm sm:text-base font-black shadow-[0_0_30px_rgba(244,114,182,0.5)] hover:brightness-115 transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3]"
        >
          <Sparkles className="w-4 h-4 text-[#FDE68A]" />
          <span>Open Final Greeting Card</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Spotlight Reveal Modal Highlighting Any Opened Song or Video */}
      {activeSong && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeSong.title}
          onClick={() => setActiveSongOrder(null)}
          className="fixed inset-0 z-50 bg-[#05030B]/90 p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop-in relative w-full max-w-2xl rounded-[28px] border-[3px] border-[#FFE8A3] bg-[#0F081D]/96 p-5 sm:p-8 shadow-[0_0_70px_rgba(253,230,138,0.38)] space-y-5 text-white my-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#FFE8A3] font-bold">
                  Surprise Song 0{activeSong.order} of 03
                </p>
                <h2 className="font-serif italic text-3xl sm:text-4xl font-bold text-white">
                  {activeSong.title}
                </h2>
                <p className="text-xs sm:text-sm font-medium text-[#FBCFE8]">
                  {activeSong.tamilSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveSongOrder(null)}
                aria-label="Close song modal"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border-2 border-[#FFE8A3]/70 bg-[#1D1133] text-[#FFE8A3] hover:bg-[#2F1A52] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeSong.mode === 'princess-audio' ? (
              /* Song 1: Separate Fairytale Princess Portrait + Extracted MP3 Audio */
              <div className="space-y-5">
                <div className="relative mx-auto w-full max-w-sm rounded-2xl overflow-hidden border-2 border-[#FFE8A3]/70 bg-[#1E1A2B] aspect-[3/4] shadow-[0_0_32px_rgba(244,114,182,0.35)]">
                  {!princessImgError ? (
                    <img
                      src={semponPrincessImg}
                      alt="Dreamy fairytale storybook painting of a princess under golden garden lanterns"
                      referrerPolicy="no-referrer"
                      onError={() => setPrincessImgError(true)}
                      className={`w-full h-full object-cover transition-transform duration-700 ${
                        isAudioPlaying ? 'scale-[1.03]' : 'scale-100'
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-b from-[#2A203B] to-[#1A1625] text-white space-y-3">
                      <Crown className="w-10 h-10 text-[#FDE68A]" />
                      <p className="font-serif italic text-2xl">{activeSong.title}</p>
                    </div>
                  )}

                  {isAudioPlaying && (
                    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
                      <span className="animate-note-float absolute top-4 left-4 text-2xl text-[#FFE8A3] drop-shadow">
                        ♪
                      </span>
                      <span
                        className="animate-note-float absolute top-9 right-5 text-2xl text-[#FFD1DC] drop-shadow"
                        style={{ animationDelay: '0.6s' }}
                      >
                        ♫
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-4 text-white">
                    <p className="font-serif italic text-lg">{activeSong.captionTitle}</p>
                  </div>
                </div>

                {/* Extracted MP3 Audio Controls */}
                <div className="rounded-2xl border-2 border-[#F472B6]/60 bg-[#1B0F30] p-4 space-y-3 shadow-[0_0_24px_rgba(244,114,182,0.28)]">
                  <audio
                    ref={audioRef}
                    src={activeSong.mediaSrc}
                    preload="metadata"
                    onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration)}
                    onTimeUpdate={(e) => setAudioCurrent(e.currentTarget.currentTime)}
                    onPlay={() => {
                      setIsAudioPlaying(true);
                      onSetVideoDucking?.(true);
                    }}
                    onPause={() => {
                      setIsAudioPlaying(false);
                      onSetVideoDucking?.(false);
                    }}
                    onEnded={() => {
                      setIsAudioPlaying(false);
                      onSetVideoDucking?.(false);
                    }}
                  />

                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={toggleAudioPlay}
                        aria-label={isAudioPlaying ? 'Pause audio' : 'Play audio'}
                        className="w-11 h-11 rounded-full border-2 border-[#090410] bg-gradient-to-br from-[#F472B6] to-[#A855F7] text-white inline-flex items-center justify-center hover:brightness-110 transition-all cursor-pointer shrink-0"
                      >
                        {isAudioPlaying ? (
                          <Pause className="w-5 h-5" />
                        ) : (
                          <Play className="w-5 h-5 ml-0.5" />
                        )}
                      </button>

                      <div>
                        <p className="text-sm font-bold text-[#FFE8A3] flex items-center gap-1.5">
                          <Music className="w-3.5 h-3.5 text-[#F472B6]" />
                          <span>{isAudioPlaying ? 'Playing Song Audio' : 'Tap Play to Listen'}</span>
                        </p>
                        <p className="text-xs text-[#E9D5FF]">{activeSong.captionBody}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={restartAudio}
                      aria-label="Restart song"
                      className="w-9 h-9 rounded-lg border border-[#FFE8A3]/50 bg-[#120822] text-[#FFE8A3] inline-flex items-center justify-center hover:bg-[#2A154A] transition-colors cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-[#E9D5FF] tabular-nums w-10">
                      {formatTime(audioCurrent)}
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={audioDuration || 25}
                      step={0.1}
                      value={audioCurrent}
                      onChange={(e) => handleAudioSeek(Number(e.target.value))}
                      aria-label="Seek song audio"
                      className="w-full accent-[#F472B6] cursor-pointer"
                    />
                    <span className="text-xs font-mono text-[#E9D5FF] tabular-nums w-10 text-right">
                      {formatTime(audioDuration)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              /* Song 2 (Bomma Kutty) & Song 3 (Chellame Magale) Video View */
              <div className="space-y-4">
                <div className="rounded-2xl overflow-hidden bg-[#040812] flex items-center justify-center min-h-[260px] ring-4 ring-[#FDE68A] shadow-[0_0_42px_rgba(253,230,138,0.4)]">
                  {!videoError ? (
                    <video
                      key={activeSong.id}
                      ref={videoRef}
                      src={activeSong.mediaSrc}
                      controls
                      autoPlay
                      playsInline
                      onPlay={() => onSetVideoDucking?.(true)}
                      onPause={() => onSetVideoDucking?.(false)}
                      onEnded={() => onSetVideoDucking?.(false)}
                      onError={() => {
                        setVideoError(true);
                        onSetVideoDucking?.(false);
                      }}
                      className="max-h-[54dvh] w-full object-contain"
                    />
                  ) : (
                    <div className="p-8 text-center text-white space-y-2">
                      <Music className="w-8 h-8 mx-auto text-[#7DD3FC]" />
                      <p className="font-serif italic text-xl">{activeSong.title}</p>
                    </div>
                  )}
                </div>

                <p className="text-sm sm:text-base text-[#F3E8FF] leading-relaxed">
                  {activeSong.captionBody}
                </p>

                {activeSong.dhishtiNote && (
                  <div className="rounded-2xl border-2 border-[#FCD34D] bg-[#2B1B06]/90 p-4 sm:p-5 space-y-1.5 shadow-[0_0_24px_rgba(252,211,77,0.28)]">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#FDE68A] font-bold flex items-center gap-1.5">
                      <Heart className="w-4 h-4 fill-[#F43F5E] text-[#F43F5E]" />
                      <span>Special Note · Dhishti Suttify</span>
                    </p>
                    <p className="font-serif italic text-lg sm:text-xl font-semibold text-white leading-relaxed">
                      {activeSong.dhishtiNote}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/15">
              <button
                type="button"
                onClick={() => setActiveSongOrder(null)}
                className="px-4 py-2.5 rounded-xl border border-[#FFE8A3]/50 bg-[#1B0F30] text-xs font-semibold text-[#FFE8A3] hover:bg-[#2E1952] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Back to 3 Mystery Cards
              </button>

              {activeSong.order < 3 ? (
                <button
                  type="button"
                  onClick={() => handleOpenCard(activeSong.order + 1)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border-2 border-[#FFE8A3] bg-gradient-to-r from-[#4C1D95] to-[#9D174D] text-white text-xs font-bold hover:brightness-115 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Open Mystery Card 0{activeSong.order + 1}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveSongOrder(null);
                    onNavigate('finale');
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border-2 border-[#FFE8A3] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] text-white text-xs font-bold hover:brightness-115 transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                  <span>Open Final Greeting Card</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
