import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Cloud,
  Crown,
  Heart,
  Mail,
  Moon,
  Music,
  Paperclip,
  RotateCcw,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LETTER_IMAGE_URL } from '../../data/folioData';
import type { GreetingConfig, PageId } from '../../types/folio';
import {
  InteractiveMakeAWishCake,
  PinkRibbonGiftIcon,
  ShinchanCharacter,
} from '../ShinchanIllustrations';
import { FlowerGardenBackdrop } from '../FlowerGardenBackdrop';
import { CelebrationBurstOverlay } from '../CelebrationBurstOverlay';
import { playGiftOpenSound } from '../../utils/celebrationSounds';

interface SurprisePageProps {
  config: GreetingConfig;
  onNavigate: (page: PageId) => void;
  isMusicPlaying: boolean;
  currentSongLabel?: string;
  onToggleMusic: () => void;
  onEnsureMusic: () => void;
}

type SurpriseStep =
  | 'ask'
  | 'how-dare'
  | 'excited'
  | 'gifts'
  | 'story-card'
  | 'birthday-card'
  | 'make-a-wish'
  | 'name-meaning'
  | 'fav-person'
  | 'final-blessing';

interface StoryChapter {
  id: 'part1' | 'part2' | 'part3';
  tabLabel: string;
  heading: string;
  paragraphs: string[];
}

const GIFT1_STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'part1',
    tabLabel: 'பகுதி 1',
    heading: 'பகுதி 1 · நிலாவின் புதிர்',
    paragraphs: [
      'சந்தியா, நான் ஒன்னு சொல்றேன்... அதை நீ நல்லா ரொம்ப கவனமா கேட்டுக்கோ, ஓகேவா? இப்போ நிலா இருக்குல்ல நிலா... அந்த நிலா வந்து இப்போ பௌர்ணமியா கொஞ்ச நாள் இருக்கும், அமாவாசையா ஒரு கொஞ்ச நாள் இருக்கும். ஒரு பதினைஞ்சு நாளைக்கு ஒருக்க அந்த மாதிரி மாத்தி மாத்தி வரும்.',
      'இது வந்து எதனால நடக்கும்? எல்லா மாசமும் ஒரு வாட்டி அமாவாசை வருது, ஒரு வாட்டி பௌர்ணமி வருது — இது எதனால வருதுன்னு உனக்கு தெரியுமா? கொஞ்சம் நல்லா யோசிச்சு சொல்லு.',
    ],
  },
  {
    id: 'part2',
    tabLabel: 'பகுதி 2',
    heading: 'பகுதி 2 · பௌர்ணமியும் அமாவாசையும் ஏன் வருது?',
    paragraphs: [
      'எனக்கு தெரிஞ்சி உனக்கு தெரியாதுன்னு நினைக்கிறேன். நான் சொல்றதை நல்லா கவனிச்சுக்கோ, ஓகேவா? இப்போ எக்ஸாம்பிளுக்கு இன்னைக்கு பௌர்ணமியா இருந்துச்சுன்னா, பௌர்ணமியில நிலா வந்து ஃபுல்லா இருக்கும், ஓகேவா? அது வானத்துல வரும், வந்து நம்ம எர்த்ல எல்லா இடமும் பார்க்கும். பார்க்கும்போது அது உன்னை பார்க்கும்.',
      'உன்னை பார்த்தவுடனே அதுக்கு தோணும்: "என்ன இந்த பொண்ணு நம்மள விட ரொம்ப அழகா இருக்கே! பொண்ணு ரொம்ப அழகா இருக்கா, என்ன பண்ணலாம்? நம்மள விட அழகா இருக்காங்களே" அப்படின்னு சொல்லிட்டு, தன்னோட அழகை அதுவே அழிச்சுக்க ட்ரை பண்ணும். எப்படி ட்ரை பண்ணும்னா, அதோட முழு முகத்தையும் கொஞ்ச கொஞ்சமா எரேஸ் பண்ணிட்டே வரும், அழிச்சிட்டே வரும். அழிச்சிட்டே ஒரு பதினைஞ்சு நாளைக்கு அப்புறம் ஃபுல் அமாவாசையா இருக்கும் — எதுவுமே இல்லாம ஒரு டார்க்கா ரவுண்டா இருக்கும்.',
      'இப்ப அந்த டார்க்கா இருந்த அப்புறம் என்ன ஆகும்னா, அது திரும்ப உன்னை பார்க்கும்; ஃபுல்லா அப்சர்வ் பண்ணும் — உன்னோட ஃபேஸ் எப்படி இருக்கு, நீ எப்படி இருக்கன்னு பார்த்துட்டு, "இதைப் போல நம்மளும் இதை விட அழகா ஆகி காமிக்கணும்"னு சொல்லி கொஞ்ச கொஞ்சமா தன்னை அழகாக்கிட்டே வளர்ந்துகிட்டே வரும்.',
      'அது கொஞ்ச கொஞ்சமா வளர்ந்து வளர்ந்து திரும்ப ஒரு பதினைஞ்சு நாளைக்கு அப்புறம் பௌர்ணமி ஆகும். அப்படி பௌர்ணமி ஆன அப்புறம் திரும்பவும் உன்னை வந்து பார்க்கும் — "இந்த பொண்ணை விட அழகா இருக்கோமா?" அப்படின்னு. அப்பவும் அது அழகா இருக்காது. அதனால திரும்பவும் இந்த மாதிரி அழிச்சிட்டு, திரும்பவும் வளர்ந்து வளர்ந்து ரொட்டேஷனல் நடந்துகிட்டே இருக்கும். இதுதான் பௌர்ணமி அமாவாசை வர்றதுக்கு காரணம்! இதை இன்னைக்கு நான் மதியம் சாப்பிடும் போதுதான் கண்டுபிடிச்சேன், ஓகேவா? இந்த காரணம் யாருக்குமே தெரியாது உலகத்துல; எனக்கு மட்டும்தான் தெரியும்.',
    ],
  },
  {
    id: 'part3',
    tabLabel: 'பகுதி 3',
    heading: 'பகுதி 3 · சூரியனும் பூமியின் வெயிலும்',
    paragraphs: [
      'அப்புறம் இன்னொன்னு கண்டுபிடிச்சிருக்கேன், என்ன தெரியுமா? இப்போ வந்து இந்த நிலாவோட லவ்வர் யாருன்னா சூரியன், ஓகேவா? இவங்க ரெண்டு பேரும் ரொம்ப சின்சியரா, ரொம்ப டீப்பா, ரொம்ப வருஷமா லவ் பண்ணிட்டு இருக்காங்க. இப்போ அந்த நிலா இப்படி கஷ்டப்படுறதைப் பார்த்து சூரியனுக்கு மனசு கேட்கல.',
      'அந்த சூரியன் என்ன பண்ணுது? "இதுக்கெல்லாமே காரணம் இந்த சந்தியாங்கிற ஒரு பொண்ணு! இந்த பொண்ணை நம்ம ஏதாவது பண்ணனும், கொஞ்சம் கஷ்டப்படுத்தணும், இந்த பொண்ணோட அழகை கம்மி பண்ணனும்"னு சொல்லி, பூமியில ரொம்ப அதிகமா வெயிலை அடிக்குது! உன்னை கஷ்டப்படுத்தணும், நீ கொஞ்சம் டல் ஆகணும்னு சொல்லி ரொம்ப அதிகமா வெயில் எல்லாம் கொடுத்து, உன்னை எப்படியாவது நிலாவை விட டல் ஆக்கி காமிக்கணும்னு ட்ரை பண்ணுது.',
      'ஆனா அதுக்கு தெரியாது — என்னதான் பண்ணாலும் சந்தியாவை டல் ஆக்கவும் முடியாது, அவ அழகை யாரும் எடுக்கவும் முடியாதுனு!',
    ],
  },
];

const LETTER_S_TREASURES = [
  {
    word: 'Sun',
    detail: 'Pure golden warmth that wakes the whole world with light.',
  },
  {
    word: 'Sea',
    detail: 'Endless depth, gentle waves, and calm beauty beyond measure.',
  },
  {
    word: 'Sky',
    detail: 'Open horizons with room for every dream to soar freely.',
  },
  {
    word: 'Success',
    detail: 'Every victory that naturally follows your quiet determination.',
  },
  {
    word: 'Stars',
    detail: 'Soft lights that glow brightest even through quiet nights.',
  },
  {
    word: 'Serenity',
    detail: 'A peaceful presence that puts every restless heart at ease.',
  },
  {
    word: 'Smile',
    detail: 'The single curve that softens hard days in a heartbeat.',
  },
  {
    word: 'Soul',
    detail: 'Rare kindness, honesty, and grace that can never be copied.',
  },
];

function SkyPillButton({
  label,
  onClick,
  variant = 'solid',
}: {
  label: string;
  onClick: () => void;
  variant?: 'solid' | 'wide';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center rounded-full border-[3px] border-[#090410] bg-gradient-to-b from-[#2E1065] via-[#1B0B3B] to-[#0D051F] font-black tracking-wide text-[#FFE8A3] shadow-[0_6px_0_#090410,0_0_24px_rgba(244,114,182,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:text-white hover:border-[#F472B6] hover:shadow-[0_6px_0_#090410,0_0_32px_rgba(56,189,248,0.7)] active:translate-y-1 active:shadow-[0_2px_0_#090410] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3] ${
        variant === 'wide'
          ? 'px-8 py-3 text-lg sm:text-xl'
          : 'min-w-[118px] sm:min-w-[138px] px-7 py-3 text-lg sm:text-2xl'
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 top-1 h-1.5 rounded-full bg-white/30"
      />
      <span>{label}</span>
    </button>
  );
}

function StepNextArrow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-[#090410] bg-gradient-to-br from-[#3B0764] to-[#120724] text-[#FFE8A3] shadow-[0_0_22px_rgba(244,114,182,0.52)] transition-all duration-200 hover:scale-110 hover:border-[#FFE8A3] hover:text-white active:scale-95 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE8A3]"
    >
      <ChevronRight className="w-7 h-7 stroke-[2.75]" />
    </button>
  );
}

export function SurprisePage({
  config,
  onNavigate,
  isMusicPlaying,
  currentSongLabel = 'Aeroplane',
  onToggleMusic,
  onEnsureMusic,
}: SurprisePageProps) {
  const [step, setStep] = useState<SurpriseStep>('ask');
  const [openedGifts, setOpenedGifts] = useState<number[]>([]);
  const [storyFilter, setStoryFilter] = useState<'all' | 'part1' | 'part2' | 'part3'>('all');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [burstingGiftNum, setBurstingGiftNum] = useState<1 | 2 | 3 | null>(null);

  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onEnsureMusic();
    return () => {
      if (burstTimerRef.current) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, [onEnsureMusic]);

  const markGiftOpened = (giftNum: number) => {
    setOpenedGifts((prev) => (prev.includes(giftNum) ? prev : [...prev, giftNum]));
  };

  const handleOpenGift = (giftNum: 1 | 2 | 3) => {
    if (burstingGiftNum !== null) return;
    onEnsureMusic();
    markGiftOpened(giftNum);
    playGiftOpenSound();
    setBurstingGiftNum(giftNum);

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    burstTimerRef.current = window.setTimeout(
      () => {
        setBurstingGiftNum(null);
        if (giftNum === 1) {
          setStoryFilter('all');
          setStep('story-card');
        }
        if (giftNum === 2) setStep('name-meaning');
        if (giftNum === 3) setStep('fav-person');
      },
      reducedMotion ? 260 : 1450
    );
  };

  const goStep = (next: SurpriseStep) => {
    onEnsureMusic();
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleStoryChapters =
    storyFilter === 'all'
      ? GIFT1_STORY_CHAPTERS
      : GIFT1_STORY_CHAPTERS.filter((ch) => ch.id === storyFilter);

  return (
    <section className="relative w-full min-h-[100dvh] px-3 pt-6 pb-28 sm:px-8 sm:pt-8 sm:pb-28 lg:px-10 flex items-center justify-center overflow-x-hidden text-white bg-[#1b1623]">
      <FlowerGardenBackdrop />
      <CelebrationBurstOverlay
        active={burstingGiftNum !== null}
        mode="gift"
        headline={burstingGiftNum ? `Opening Gift Box ${burstingGiftNum}...` : undefined}
      />

      <div className="animate-page-enter animate-dark-glow relative z-10 w-full max-w-5xl min-h-[540px] sm:min-h-[650px] rounded-[28px] sm:rounded-[34px] border-[3px] border-[#090410] bg-[#0B0614]/42 overflow-hidden flex flex-col justify-between p-4 sm:p-9 lg:p-11 transition-all duration-300">
        {/* Soft Luminous Inner Edge Accent for Gift Box 3 */}
        {step === 'fav-person' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-12 bg-gradient-to-b from-[#F472B6]/35 via-[#A855F7]/25 to-[#38BDF8]/35 border-l-4 border-dotted border-[#FFE8A3]/70"
          />
        )}

        {/* Top Control Strip */}
        <div className="relative z-20 flex items-center justify-between gap-3">
          {step !== 'ask' ? (
            <button
              type="button"
              onClick={() => {
                if (step === 'how-dare' || step === 'excited') goStep('ask');
                else if (step === 'gifts') goStep('excited');
                else if (step === 'birthday-card') goStep('story-card');
                else if (step === 'make-a-wish') goStep('birthday-card');
                else goStep('gifts');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] bg-[#12091E]/88 text-xs font-bold text-[#FFE8A3] shadow-[0_0_14px_rgba(244,114,182,0.3)] hover:border-[#F472B6] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] bg-[#12091E]/82 text-xs font-bold text-[#FFE8A3] shadow-[0_0_12px_rgba(0,0,0,0.45)]">
              <Cloud className="w-3.5 h-3.5 text-[#7DD3FC]" />
              <span>For {config.recipientName}</span>
            </span>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] bg-[#12091E]/88 text-xs font-bold text-[#FFE8A3] shadow-[0_0_14px_rgba(56,189,248,0.28)] hover:border-[#38BDF8] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isMusicPlaying ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#34D399]" />
                  <span>{currentSongLabel} On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#FBCFE8]" />
                  <span>Play {currentSongLabel}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => goStep('ask')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border-2 border-[#090410] bg-[#12091E]/88 text-xs font-bold text-[#FFE8A3] shadow-[0_0_14px_rgba(244,114,182,0.28)] hover:border-[#F472B6] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FFE8A3]" />
              <span>Start Over</span>
            </button>
          </div>
        </div>

        {/* STEP 1: "I have made something for you / Do you wanna see it?" */}
        {step === 'ask' && (
          <div
            key="step-ask"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col items-center justify-center text-center py-3 space-y-3"
          >
            <svg
              viewBox="0 0 600 98"
              className="w-full max-w-xl overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            >
              <defs>
                <path id="arch-ask-top" d="M 45,90 Q 300,10 555,90" />
              </defs>
              <text
                fill="#FFFFFF"
                stroke="#090410"
                strokeWidth="7"
                paintOrder="stroke"
                fontWeight="900"
                className="font-serif tracking-tight"
                fontSize="37"
              >
                <textPath href="#arch-ask-top" startOffset="50%" textAnchor="middle">
                  I have made something for you
                </textPath>
              </text>
            </svg>
            <h1 className="sr-only">I have made something for you</h1>

            <div className="relative animate-pop-in flex flex-col items-center justify-center py-1">
              <ShinchanCharacter pose="welcome" className="w-48 sm:w-60 h-auto relative z-10" />
              <div
                aria-hidden="true"
                className="-mt-4 h-7 w-48 rounded-full bg-gradient-to-r from-[#F472B6]/60 via-[#090410]/85 to-[#38BDF8]/60 shadow-[0_0_26px_rgba(244,114,182,0.65)] blur-[2px]"
              />
            </div>

            <p className="font-serif text-2xl sm:text-4xl font-black text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.95)]">
              Do you wanna see it?
            </p>

            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 pt-2">
              <SkyPillButton label="YES" onClick={() => goStep('excited')} />
              <SkyPillButton label="NO" onClick={() => goStep('how-dare')} />
            </div>
          </div>
        )}

        {/* STEP 1B: "HOW DARE YOU!?" */}
        {step === 'how-dare' && (
          <div
            key="step-how-dare"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col items-center justify-center text-center py-4 space-y-5"
          >
            <h1
              className="animate-text-wipe font-serif text-4xl sm:text-6xl font-black tracking-wide text-[#FFE8A3] drop-shadow-[0_5px_14px_rgba(0,0,0,0.95)]"
              style={{ WebkitTextStroke: '2px #090410' }}
            >
              HOW DARE YOU!?
            </h1>

            <div className="animate-pop-in flex items-center justify-center py-1">
              <ShinchanCharacter pose="upside-down" className="w-52 sm:w-64 h-auto" />
            </div>

            <div className="pt-2">
              <SkyPillButton label="TRY AGAIN" variant="wide" onClick={() => goStep('ask')} />
            </div>
          </div>
        )}

        {/* STEP 2: "Are you really excited?" */}
        {step === 'excited' && (
          <div
            key="step-excited"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col items-center justify-center text-center py-3 space-y-4"
          >
            <svg
              viewBox="0 0 600 92"
              className="w-full max-w-xl overflow-visible animate-pop-in drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            >
              <defs>
                <path id="arch-excited-top" d="M 60,84 Q 300,14 540,84" />
              </defs>
              <text
                fill="#FFFFFF"
                stroke="#090410"
                strokeWidth="7"
                paintOrder="stroke"
                fontWeight="900"
                className="font-serif tracking-tight"
                fontSize="39"
              >
                <textPath href="#arch-excited-top" startOffset="50%" textAnchor="middle">
                  Are you really excited?
                </textPath>
              </text>
            </svg>
            <h1 className="sr-only">Are you really excited?</h1>

            <div className="relative animate-pop-in flex flex-col items-center justify-center py-1">
              <ShinchanCharacter pose="back-turn" className="w-48 sm:w-56 h-auto relative z-10" />
              <div
                aria-hidden="true"
                className="-mt-4 h-7 w-44 rounded-full bg-gradient-to-r from-[#A855F7]/60 via-[#090410]/85 to-[#FFE8A3]/60 shadow-[0_0_26px_rgba(168,85,247,0.65)] blur-[2px]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8 pt-2">
              <SkyPillButton label="YES" onClick={() => goStep('gifts')} />
              <SkyPillButton label="YES" onClick={() => goStep('gifts')} />
            </div>
          </div>
        )}

        {/* STEP 3: "Each gift has something for you.." */}
        {step === 'gifts' && (
          <div
            key="step-gifts"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col items-center justify-between text-center py-2 space-y-5"
          >
            <svg
              viewBox="0 0 620 88"
              className="w-full max-w-2xl overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            >
              <defs>
                <path id="arch-gifts-top" d="M 35,80 Q 310,12 585,80" />
              </defs>
              <text
                fill="#FFFFFF"
                stroke="#090410"
                strokeWidth="7"
                paintOrder="stroke"
                fontWeight="900"
                className="font-serif tracking-tight"
                fontSize="36"
              >
                <textPath href="#arch-gifts-top" startOffset="50%" textAnchor="middle">
                  Each gift has something for you..
                </textPath>
              </text>
            </svg>
            <h1 className="sr-only">Each gift has something for you</h1>

            <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8 lg:gap-10">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 lg:gap-12 items-center">
                {[
                  { num: 1 as const, label: 'Gift 1 · Story', variant: 'pink' as const },
                  { num: 2 as const, label: 'Gift 2 · Name "S"', variant: 'blue' as const },
                  { num: 3 as const, label: 'Gift 3 · For You', variant: 'purple' as const },
                ].map((gift, index) => {
                  const isOpened = openedGifts.includes(gift.num);
                  return (
                    <button
                      key={gift.num}
                      type="button"
                      onClick={() => handleOpenGift(gift.num)}
                      aria-label={`Open ${gift.label}`}
                      style={{ animationDelay: `${index * 110}ms` }}
                      className="animate-pop-in group flex flex-col items-center space-y-2.5 p-2 rounded-2xl transition-transform duration-200 hover:-translate-y-2 active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFE8A3]"
                    >
                      <div className="relative flex flex-col items-center">
                        <div
                          aria-hidden="true"
                          className="animate-heaven-shine pointer-events-none absolute -inset-3 rounded-full blur-xl"
                          style={{
                            background:
                              'radial-gradient(circle, rgba(244,114,182,0.55) 0%, rgba(253,224,71,0.32) 55%, rgba(9,4,16,0) 80%)',
                          }}
                        />
                        <div className="animate-gift-bob relative z-10 drop-shadow-[0_0_8px_#090410]">
                          <PinkRibbonGiftIcon
                            opened={isOpened}
                            variant={gift.variant}
                            labelName={config.recipientName}
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="-mt-3 h-5 w-28 sm:w-32 rounded-full bg-gradient-to-r from-[#38BDF8]/65 via-[#FFE8A3]/85 to-[#F472B6]/65 shadow-[0_0_20px_rgba(253,224,71,0.65)]"
                        />
                      </div>
                      <span className="px-3 py-1 rounded-full border-2 border-[#090410] bg-[#12091E]/90 text-xs sm:text-sm font-black text-[#FFE8A3] whitespace-nowrap shadow-[0_0_14px_rgba(0,0,0,0.65)]">
                        {isOpened ? `${gift.label} · Opened` : gift.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <StepNextArrow
                label="Continue to final birthday blessing"
                onClick={() => goStep('final-blessing')}
              />
            </div>

            <div className="relative z-20 flex flex-wrap items-center justify-center gap-3 sm:gap-4 pt-1">
              <button
                type="button"
                onClick={() => {
                  onEnsureMusic();
                  playGiftOpenSound();
                  setOpenedGifts([1, 2, 3]);
                }}
                className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl border-2 border-[#FFE8A3] bg-[#1A0D2E]/92 text-[#FFE8A3] text-xs sm:text-sm font-black shadow-[0_4px_0_#090410,0_0_20px_rgba(253,224,71,0.3)] hover:bg-[#2B144A] hover:text-white active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                <span>{openedGifts.length >= 3 ? 'All 3 Gifts Opened!' : 'Open All Gifts'}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('balloons')}
                className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] text-white text-xs sm:text-sm font-black shadow-[0_5px_0_#090410,0_0_24px_rgba(244,114,182,0.48)] hover:-translate-y-0.5 hover:brightness-115 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Continue to Balloon Surprises</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <svg
              viewBox="0 0 600 80"
              className="animate-text-wipe w-full max-w-xl overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.85)]"
              aria-hidden="true"
            >
              <defs>
                <path id="arch-gifts-bottom" d="M 40,20 Q 300,82 560,20" />
              </defs>
              <text
                fill="#FFE8A3"
                stroke="#090410"
                strokeWidth="7"
                paintOrder="stroke"
                fontWeight="900"
                className="font-serif tracking-wide"
                fontSize="34"
              >
                <textPath href="#arch-gifts-bottom" startOffset="50%" textAnchor="middle">
                  CLICK ON THE GIFT BOXES
                </textPath>
              </text>
            </svg>
          </div>
        )}

        {/* GIFT 1 STORY CARD: Dark Velvet Theme + Shinchan Intro + Tamil Story */}
        {step === 'story-card' && (
          <div
            key="step-story-card"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col justify-between py-2 space-y-5"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 lg:pl-14">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FFE8A3] font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  <BookOpen className="w-3.5 h-3.5 text-[#FDE68A]" />
                  <span>Gift Box 1 · Story Card</span>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl sm:text-4xl font-black text-white leading-snug drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
                    சந்தியாவுக்காக ஒரு சின்ன கதை
                  </h1>
                  <span className="inline-flex items-center gap-1.5 text-[#FFE8A3]" aria-hidden="true">
                    <Moon className="w-5 h-5 fill-[#7DD3FC] text-[#7DD3FC]" />
                    <Sun className="w-5 h-5 text-[#FDE047]" />
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#FBCFE8] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  A little sky story about the Moon, the Sun, Earth, and you.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Story chapters"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0D0718]/92 border-2 border-[#090410] shadow-[0_0_16px_rgba(253,224,71,0.28)] self-start lg:self-auto"
              >
                {[
                  { id: 'all' as const, label: 'முழு கதை' },
                  { id: 'part1' as const, label: 'பகுதி 1' },
                  { id: 'part2' as const, label: 'பகுதி 2' },
                  { id: 'part3' as const, label: 'பகுதி 3' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={storyFilter === tab.id}
                    onClick={() => setStoryFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      storyFilter === tab.id
                        ? 'bg-[#FFE8A3] text-[#090410] shadow-xs'
                        : 'text-[#E9D5FF] hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
              <div className="lg:col-span-9 rounded-2xl border-2 border-[#FDE68A]/75 bg-[#0D0718]/92 px-5 sm:px-8 py-6 shadow-[0_0_32px_rgba(253,224,71,0.22),0_20px_50px_rgba(0,0,0,0.65)] max-h-[385px] sm:max-h-[405px] overflow-y-auto space-y-5 text-white">
                {/* Shinchan Intro Banner */}
                <div className="rounded-xl border border-[#F472B6]/60 bg-gradient-to-r from-[#3B0F3D]/90 via-[#1E0C3A]/90 to-[#0C2D48]/90 px-4 py-3 text-sm sm:text-base font-extrabold text-[#FFE8A3] shadow-[0_0_18px_rgba(244,114,182,0.25)]">
                  Hi buddy, I&apos;m Shinchan! 😂 I found a super secret Moon &amp; Sun story just for you — read it carefully, okay? 🌙☀️
                </div>

                {visibleStoryChapters.map((chapter, idx) => (
                  <div
                    key={chapter.id}
                    className={`space-y-3 ${idx > 0 ? 'pt-5 border-t border-white/15' : ''}`}
                  >
                    <h2 className="text-base sm:text-lg font-black text-[#FFE8A3]">
                      {chapter.heading}
                    </h2>
                    <div className="space-y-3.5">
                      {chapter.paragraphs.map((para, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-[15px] sm:text-[17px] leading-[1.9] font-semibold text-[#F8FAFC]"
                        >
                          {para}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-3 flex flex-row lg:flex-col items-center justify-between lg:justify-end gap-4">
                <ShinchanCharacter pose="welcome" className="w-28 sm:w-36 h-auto" />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goStep('birthday-card')}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#4C1D95] to-[#9D174D] text-[#FFE8A3] text-xs font-black shadow-[0_0_20px_rgba(244,114,182,0.45)] hover:text-white hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Birthday Card</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <StepNextArrow
                    label="Open Birthday Card"
                    onClick={() => goStep('birthday-card')}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GIFT 1B: "HAPPY Birthday" Card (Dark Velvet Edition) */}
        {step === 'birthday-card' && (
          <div
            key="step-birthday-card"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col justify-center py-3"
          >
            <div className="mx-auto w-full rounded-[28px] border-2 border-[#F472B6]/80 bg-[#0D0718]/88 p-6 sm:p-9 shadow-[0_0_36px_rgba(244,114,182,0.3),0_24px_56px_rgba(0,0,0,0.7)]">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                <div className="lg:col-span-6 lg:pl-6 text-center lg:text-left space-y-4">
                  <div className="inline-block rounded-xl border border-[#F472B6]/60 bg-gradient-to-r from-[#3B0F3D] to-[#1D0B38] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#FFE8A3]">
                    Hi buddy, I&apos;m Shinchan! 🎶 I even warmed up my singing voice for you!
                  </div>

                  <div className="space-y-1">
                    <div className="inline-flex items-center gap-2 justify-center lg:justify-start">
                      <p className="text-4xl sm:text-6xl font-black tracking-tight text-white">
                        HAPPY
                      </p>
                      <Sparkles className="w-6 h-6 text-[#FFE8A3]" />
                    </div>
                    <h1 className="font-serif italic text-5xl sm:text-7xl font-black text-[#F472B6] leading-none drop-shadow-[0_0_18px_rgba(244,114,182,0.55)]">
                      Birthday
                    </h1>
                  </div>

                  <p className="text-sm sm:text-base leading-relaxed font-semibold text-[#F1F5F9] max-w-md mx-auto lg:mx-0">
                    Happy birthday! Wishing you a little bit of happiness, love, laughter, and joy
                    today always.
                  </p>

                  <div className="inline-block rounded-xl border-2 border-[#FFE8A3] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] px-9 py-2 shadow-[0_0_22px_rgba(253,224,71,0.35)]">
                    <span className="font-serif italic text-2xl font-black text-white">
                      {config.recipientName}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-4">
                  <div className="relative flex flex-col items-center">
                    <div className="relative p-3 bg-gradient-to-br from-[#F472B6] to-[#38BDF8] border-[3px] border-[#090410] rounded-2xl shadow-[0_0_28px_rgba(56,189,248,0.45)] rotate-2">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-4 right-5 z-20 rotate-12 text-[#FFE8A3] drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                      >
                        <Paperclip className="w-8 h-8 stroke-[2.4]" />
                      </div>

                      <div className="bg-[#090410] p-2 rounded-xl shadow-inner">
                        {!failedImages['card-photo'] ? (
                          <img
                            src={LETTER_IMAGE_URL}
                            alt="Birthday keepsake photo"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, 'card-photo': true }))
                            }
                            className="w-48 h-48 sm:w-56 sm:h-56 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-lg bg-[#1F0F33] flex items-center justify-center">
                            <Heart className="w-12 h-12 text-[#F472B6] fill-[#F472B6]" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative -mt-10 sm:-mt-12 self-end mr-[-12px] z-20 flex items-end gap-1">
                      <Music className="animate-note-float w-4 h-4 text-[#FFE8A3] mb-16" />
                      <ShinchanCharacter pose="singer" className="w-36 sm:w-44 h-auto" />
                    </div>
                  </div>

                  <div className="flex flex-row sm:flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => goStep('make-a-wish')}
                      className="w-16 h-16 rounded-full border-[3px] border-[#090410] bg-gradient-to-br from-[#F472B6] to-[#7C3AED] text-white font-serif text-[11px] font-black leading-tight shadow-[0_0_22px_rgba(244,114,182,0.55)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center text-center"
                    >
                      CLICK
                      <br />
                      ME
                    </button>
                    <StepNextArrow
                      label="Go to Make a Wish cake"
                      onClick={() => goStep('make-a-wish')}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GIFT 1C: "MAKE A WISH" Cake + Balloon Shinchan */}
        {step === 'make-a-wish' && (
          <div
            key="step-make-a-wish"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col justify-center items-center py-2 space-y-3"
          >
            <div className="mx-auto w-full rounded-[28px] border-2 border-[#FFE8A3]/75 bg-[#0D0718]/86 px-5 sm:px-8 py-6 shadow-[0_0_38px_rgba(253,224,71,0.28),0_24px_56px_rgba(0,0,0,0.72)] flex flex-col items-center space-y-3">
              <div className="rounded-xl border border-[#FFE8A3]/55 bg-gradient-to-r from-[#3B0F3D] via-[#1E0C3A] to-[#0C2D48] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#FFE8A3] text-center">
                Hi buddy, I&apos;m Shinchan! 🎂 Close your eyes and make the biggest birthday wish ever!
              </div>

              <svg
                viewBox="0 0 600 84"
                className="w-full max-w-xl overflow-visible drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
                aria-hidden="true"
              >
                <defs>
                  <path id="arch-wish-top" d="M 60,76 Q 300,10 540,76" />
                </defs>
                <text
                  fill="#FFE8A3"
                  stroke="#090410"
                  strokeWidth="6"
                  paintOrder="stroke"
                  fontWeight="900"
                  className="font-serif tracking-wide"
                  fontSize="42"
                >
                  <textPath href="#arch-wish-top" startOffset="50%" textAnchor="middle">
                    MAKE A WISH
                  </textPath>
                </text>
              </svg>
              <h1 className="sr-only">MAKE A WISH</h1>

              <div className="w-full flex flex-col md:flex-row items-center md:items-end justify-center gap-4 sm:gap-8">
                <div className="hidden md:flex flex-col items-center pb-12 text-[#FBCFE8] font-serif italic text-2xl font-black -rotate-6 space-y-2 drop-shadow-[0_2px_10px_rgba(244,114,182,0.5)]">
                  <span>i love</span>
                  <span className="-mt-2">you</span>
                  <Heart className="w-5 h-5 fill-[#F472B6] text-[#F472B6]" />
                </div>

                <InteractiveMakeAWishCake />

                <div className="flex items-end gap-3">
                  <div className="animate-gift-bob md:-mr-5 lg:-mr-7">
                    <ShinchanCharacter pose="balloons" className="w-36 sm:w-44 h-auto" />
                  </div>
                  <div className="pb-6">
                    <StepNextArrow label="Return to gift boxes" onClick={() => goStep('gifts')} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* GIFT 2: Why Her Name Starts With "S" (Dark Velvet Edition + Shinchan Intro) */}
        {step === 'name-meaning' && (
          <div
            key="step-name-meaning"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col justify-between py-2 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 lg:pl-14">
              <div className="space-y-1">
                <p className="text-xs font-mono uppercase tracking-widest text-[#7DD3FC] font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                  Gift Box 2 · The Meaning Behind Your Name
                </p>
                <h1 className="font-serif italic text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
                  Why Your Name Begins With “S”
                </h1>
              </div>

              <StepNextArrow label="Return to gift boxes" onClick={() => goStep('gifts')} />
            </div>

            <div className="rounded-2xl border-2 border-[#38BDF8]/80 bg-[#0D0718]/92 px-6 sm:px-9 py-6 shadow-[0_0_34px_rgba(56,189,248,0.26),0_20px_50px_rgba(0,0,0,0.68)] space-y-5 text-white">
              {/* Shinchan Intro Banner */}
              <div className="rounded-xl border border-[#38BDF8]/60 bg-gradient-to-r from-[#0C2D48]/95 via-[#1E0C3A]/95 to-[#3B0F3D]/95 px-4 py-3 text-sm sm:text-base font-extrabold text-[#FFE8A3] shadow-[0_0_18px_rgba(56,189,248,0.22)]">
                Hi buddy, I&apos;m Shinchan! 🤭 Do you know why your name starts with &apos;S&apos;? I cracked the coolest secret for you! ✨
              </div>

              <p className="text-sm sm:text-base leading-relaxed font-semibold text-[#F1F5F9]">
                Your parents named you{' '}
                <span className="font-serif italic font-black text-lg text-[#7DD3FC] underline decoration-2">
                  {config.recipientName}
                </span>
                —beginning with the letter <strong className="text-[#FFE8A3] font-black">S</strong>. And there
                is one wonderful truth you should always know: the most breathtaking, powerful, and
                precious things in all of nature and life begin with that exact same letter.
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-1 border-t border-white/15">
                {LETTER_S_TREASURES.map((item) => (
                  <div
                    key={item.word}
                    className="mt-2 rounded-xl border border-white/15 bg-white/5 p-3 space-y-1 hover:border-[#38BDF8]/70 transition-colors"
                  >
                    <p className="font-serif text-xl sm:text-2xl font-black text-[#FFE8A3]">
                      <span className="text-[#38BDF8]">S</span>
                      {item.word.slice(1)}
                    </p>
                    <p className="text-xs sm:text-[13px] leading-snug font-medium text-[#E2E8F0]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <p className="font-serif italic text-xl sm:text-2xl font-black text-[#FBCFE8]">
                    And out of all of them—You are the one.
                  </p>
                  <p className="text-sm sm:text-base leading-relaxed font-medium text-[#E2E8F0]">
                    The Sun shines above, the Sea carries endless grace, the Sky holds every
                    horizon, and Success crowns every step—yet your parents gave you the letter{' '}
                    <strong className="font-black text-[#38BDF8]">S</strong> because{' '}
                    <strong className="font-black text-[#FFE8A3]">{config.recipientName}</strong>{' '}
                    brings every single one of those precious qualities together into one rare,
                    irreplaceable soul.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => goStep('gifts')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#0284C7] to-[#7C3AED] text-white text-xs font-black shadow-[0_0_20px_rgba(56,189,248,0.45)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>Back to Gifts</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GIFT 3: Playful Birthday Message from Shinchan (Dark Velvet Edition) */}
        {step === 'fav-person' && (
          <div
            key="step-fav-person"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col justify-center py-2 pr-4 sm:pr-10 space-y-5"
          >
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FFE8A3] font-bold drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
                <Crown className="w-3.5 h-3.5 text-[#F472B6]" />
                <span>Gift Box 3 · A Note from Shinchan</span>
              </div>
              <h1 className="font-serif italic text-3xl sm:text-5xl font-black text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
                Heyyy Santhiya! I&apos;m Shinchan! 😂
              </h1>
            </div>

            <div className="relative mx-auto w-full max-w-4xl flex flex-col sm:flex-row items-end gap-5">
              <div className="flex-1 rounded-2xl border-2 border-[#F472B6]/80 bg-[#0D0718]/92 px-6 sm:px-9 py-7 shadow-[0_0_36px_rgba(244,114,182,0.28),0_20px_50px_rgba(0,0,0,0.7)] space-y-4 text-white text-center sm:text-left">
                {/* Shinchan Intro Tag */}
                <div className="inline-block rounded-xl border border-[#FFE8A3]/60 bg-gradient-to-r from-[#3B0F3D] via-[#1E0C3A] to-[#0C2D48] px-4 py-2 text-xs sm:text-sm font-extrabold text-[#FFE8A3]">
                  Hi buddy, I&apos;m Shinchan! 😂 Read my special note!
                </div>

                <p className="text-base sm:text-lg leading-relaxed font-semibold text-[#F8FAFC]">
                  Heyyy Santhiya! I&apos;m Shinchan! 😂 I think you like me, right? Don&apos;t lie,
                  I can understand everything! 🤭 So, can I tell you something? Okay, but don&apos;t
                  get angry! First, Happy Birthday! 🎂🎉
                </p>

                <p className="text-base sm:text-lg leading-relaxed font-semibold text-[#F8FAFC]">
                  I came here especially to check whether you&apos;re smiling or not. If you&apos;re
                  not smiling, I&apos;ll start my famous dance! 💃😂 By the way, today you&apos;re
                  the queen, so no homework, no scolding, only cake, chocolates, gifts and unlimited
                  happiness! 🍫🎁
                </p>

                <p className="text-base sm:text-lg leading-relaxed font-semibold text-[#F8FAFC]">
                  One more thing, don&apos;t think you&apos;re getting older… you&apos;re just
                  upgrading to a new version with more bugs and better features! 🤣 Anyway, keep
                  smiling, stay crazy, enjoy your special day, and don&apos;t forget that Shinchan
                  is always watching your smile! 😜❤️🍒
                </p>

                <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider font-black text-[#FFE8A3]">
                    From Your Biggest Fan · Shinchan
                  </span>
                  <button
                    type="button"
                    onClick={() => goStep('gifts')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#9D174D] to-[#4C1D95] text-white text-xs font-black shadow-[0_0_20px_rgba(244,114,182,0.45)] hover:brightness-110 transition-all cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Back to Gifts</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-row sm:flex-col items-center gap-3 self-center sm:self-end sm:-mr-2">
                <ShinchanCharacter pose="welcome" className="w-32 sm:w-40 h-auto" />
                <StepNextArrow label="Return to gift boxes" onClick={() => goStep('gifts')} />
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Final Blessing + Continue to 4 Interactive Balloons Page */}
        {step === 'final-blessing' && (
          <div
            key="step-final-blessing"
            className="animate-canva-slide relative z-20 flex-1 flex flex-col items-center justify-center text-center py-4 space-y-5"
          >
            <div className="max-w-2xl space-y-3 rounded-3xl border-2 border-[#090410] bg-[#0D0718]/78 px-6 sm:px-9 py-6 shadow-[0_0_32px_rgba(244,114,182,0.3)]">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F472B6] to-[#7C3AED] border-2 border-[#090410] text-white shadow-[0_0_20px_rgba(244,114,182,0.5)]">
                <Mail className="w-7 h-7" />
              </div>
              <h1 className="animate-ink-reveal font-serif text-3xl sm:text-5xl font-black leading-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)]">
                May all the good things you&apos;ve been waiting for finally find you this year
              </h1>
            </div>

            <div className="relative animate-pop-in flex flex-col items-center justify-center">
              <ShinchanCharacter pose="welcome" className="w-36 sm:w-44 h-auto relative z-10" />
              <div
                aria-hidden="true"
                className="-mt-3 h-6 w-40 rounded-full bg-gradient-to-r from-[#F472B6]/60 via-[#090410]/85 to-[#38BDF8]/60 shadow-[0_0_24px_rgba(244,114,182,0.6)] blur-[2px]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('balloons')}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border-[3px] border-[#090410] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] text-white text-sm font-black shadow-[0_6px_0_#090410,0_0_26px_rgba(244,114,182,0.5)] hover:-translate-y-0.5 hover:brightness-115 active:translate-y-0.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Open 4 Balloon Surprises</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => goStep('gifts')}
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border-2 border-[#090410] bg-[#12091E]/90 text-sm font-bold text-[#FFE8A3] hover:border-[#FFE8A3] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Gifts</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
