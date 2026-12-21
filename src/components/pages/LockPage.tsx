import { useEffect, useRef, useState } from 'react';
import { Check, Delete, Heart, Lock, Unlock } from 'lucide-react';
import type { GreetingConfig, PageId } from '../../types/folio';
import { FlowerGardenBackdrop } from '../FlowerGardenBackdrop';

interface LockPageProps {
  config: GreetingConfig;
  isUnlocked: boolean;
  onUnlockSuccess: () => void;
  onNavigate: (page: PageId) => void;
}

const FALLBACK_VALID_CODES = new Set(['2812']);
const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function LockPage({
  config,
  isUnlocked,
  onUnlockSuccess,
  onNavigate,
}: LockPageProps) {
  const [stage, setStage] = useState<'closed' | 'keypad' | 'loading' | 'unlocked'>(
    isUnlocked ? 'unlocked' : 'closed'
  );
  const [visitorName, setVisitorName] = useState('');
  const [nameError, setNameError] = useState(false);
  const [digits, setDigits] = useState('');
  const [hasError, setHasError] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const ensureNameEntered = (): boolean => {
    if (!visitorName.trim()) {
      setNameError(true);
      nameInputRef.current?.focus();
      return false;
    }
    setNameError(false);
    return true;
  };

  const verifyAndNotifyUnlock = async (code: string) => {
    if (!ensureNameEntered()) {
      setDigits('');
      return;
    }
    setHasError(false);
    setStage('loading');

    let isValid = false;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    try {
      const timezone =
        typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone || '' : '';
      const screenSize =
        typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : '';
      const language = typeof navigator !== 'undefined' ? navigator.language || '' : '';

      const res = await fetch('/api/unlock-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          passkey: code,
          visitorName: visitorName.trim(),
          timezone,
          screenSize,
          language,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as { unlocked?: boolean };
        isValid = Boolean(data.unlocked) || FALLBACK_VALID_CODES.has(code);
      } else {
        isValid = FALLBACK_VALID_CODES.has(code);
      }
    } catch {
      isValid = FALLBACK_VALID_CODES.has(code);
    } finally {
      window.clearTimeout(timeoutId);
    }

    if (isValid) {
      window.setTimeout(() => {
        setStage('unlocked');
        onUnlockSuccess();
      }, 650);
    } else {
      setStage('keypad');
      setHasError(true);
      window.setTimeout(() => {
        setDigits('');
        setHasError(false);
      }, 550);
    }
  };

  const handleDigit = (digit: string) => {
    if (stage !== 'keypad' || digits.length >= 4) return;
    if (!ensureNameEntered()) return;
    const next = digits + digit;
    setDigits(next);
    setHasError(false);

    if (next.length === 4) {
      void verifyAndNotifyUnlock(next);
    }
  };

  const handleClear = () => {
    setDigits('');
    setHasError(false);
  };

  const handleQuickUnlock = () => {
    if (stage !== 'keypad') return;
    if (!ensureNameEntered()) return;
    setDigits('2812');
    void verifyAndNotifyUnlock('2812');
  };

  useEffect(() => {
    if (stage !== 'keypad') return;
    const onKeyDown = (event: KeyboardEvent) => {
      const activeEl = document.activeElement;
      if (activeEl === nameInputRef.current) return;
      if (event.key >= '0' && event.key <= '9') {
        handleDigit(event.key);
      } else if (event.key === 'Backspace') {
        setDigits((prev) => prev.slice(0, -1));
        setHasError(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <section className="relative w-full min-h-[100dvh] text-white flex items-center justify-center px-4 sm:px-10 lg:px-14 pt-6 pb-28 sm:pt-8 sm:pb-28 overflow-x-hidden bg-[#1b1623]">
      <FlowerGardenBackdrop />

      <div className="animate-page-enter relative z-10 w-full max-w-2xl text-center">
        {stage === 'closed' && (
          /* Stage A: Full-Page Sculpted Heart Padlock ("Tap to open") */
          <div className="animate-dark-glow space-y-8 py-8 px-6 sm:px-10 rounded-[34px] border-[3px] border-[#090410] bg-[#0F081C]/86">
            <div className="flex items-center justify-center gap-2 text-xs font-mono uppercase tracking-widest text-[#FFE8A3] font-bold tabular-nums">
              <span>Chapter 06</span>
              <span aria-hidden="true">·</span>
              <span>Private Keepsake Lock</span>
            </div>

            <button
              type="button"
              onClick={() => setStage('keypad')}
              aria-label="Tap heart padlock to enter passkey"
              className="group mx-auto flex flex-col items-center justify-center space-y-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#FFE8A3] rounded-3xl p-4 sm:p-6"
            >
              {/* Sculpted Heart Padlock Illustration */}
              <div className="animate-gift-bob pointer-events-none">
                <svg
                  viewBox="0 0 180 180"
                  className="w-44 h-44 sm:w-52 sm:h-52 drop-shadow-[0_10px_28px_rgba(244,114,182,0.55)] transition-transform duration-300 group-hover:scale-105"
                >
                  {/* Shackle */}
                  <path
                    d="M58 76 V52 C58 32, 122 32, 122 52 V76"
                    fill="none"
                    stroke="#FFE8A3"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  {/* Heart Body */}
                  <path
                    d="M90 154 C90 154, 30 116, 30 78 C30 58, 46 44, 65 44 C77 44, 86 51, 90 58 C94 51, 103 44, 115 44 C134 44, 150 58, 150 78 C150 116, 90 154, 90 154 Z"
                    fill="#EC4899"
                    stroke="#090410"
                    strokeWidth="4.5"
                  />
                  {/* Keyhole */}
                  <circle cx="90" cy="92" r="9" fill="#FFFDF7" stroke="#090410" strokeWidth="2.5" />
                  <path d="M86 98 L94 98 L96 116 L84 116 Z" fill="#FFFDF7" stroke="#090410" strokeWidth="2.5" />
                </svg>
              </div>

              <div className="space-y-2 pointer-events-none">
                <h1 className="font-serif text-4xl sm:text-6xl italic font-bold text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.85)]">
                  Tap to open
                </h1>
                <p className="text-xs sm:text-sm font-mono font-bold text-[#FBCFE8]">
                  For {config.recipientName}’s Private Letter
                </p>
              </div>
            </button>
          </div>
        )}

        {stage === 'keypad' && (
          /* Stage B: Full-Page 4-Digit Passkey Keypad */
          <div className="animate-dark-glow mx-auto max-w-lg rounded-[34px] border-[3px] border-[#090410] bg-[#0F081C]/88 p-6 sm:p-11 space-y-5 sm:space-y-6 text-white">
            <div className="flex flex-col items-center gap-2.5">
              <div className="w-12 h-12 rounded-full bg-[#1E1036] border-2 border-[#F472B6] shadow-[0_0_20px_rgba(244,114,182,0.45)] flex items-center justify-center text-[#FFE8A3]">
                <Lock className="w-5 h-5" />
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl italic font-bold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
                Enter Passkey
              </h1>
              <p className="text-xs sm:text-sm text-[#E9D5FF]">
                Passkey Hint: <span className="font-mono font-bold text-[#FFE8A3]">2812</span>
              </p>
            </div>

            {/* Required Visitor Name Field */}
            <div className="max-w-[290px] mx-auto text-left space-y-1.5">
              <label
                htmlFor="lock-visitor-name"
                className="block text-[11px] font-mono uppercase tracking-[0.18em] text-[#FFE8A3]/95 text-center"
              >
                Your Name
              </label>
              <input
                ref={nameInputRef}
                id="lock-visitor-name"
                type="text"
                maxLength={60}
                value={visitorName}
                onChange={(e) => {
                  setVisitorName(e.target.value);
                  if (nameError && e.target.value.trim()) setNameError(false);
                }}
                placeholder={`Type your name (e.g. ${config.recipientName})`}
                autoComplete="name"
                className={`w-full rounded-xl border-2 bg-[#1B0F30]/90 px-4 py-2.5 text-center text-sm font-medium text-white placeholder:text-white/40 focus:outline-none transition-colors ${
                  nameError
                    ? 'border-[#FB7185] focus:border-[#FB7185]'
                    : 'border-[#C084FC]/50 focus:border-[#FFE8A3]'
                }`}
              />
              {nameError && (
                <p className="text-center text-xs font-semibold text-[#FDA4AF]">
                  Please type your name first before entering the passkey.
                </p>
              )}
            </div>

            {/* 4 Passkey Dot Indicators */}
            <div
              className={`flex items-center justify-center gap-4 py-1 ${
                hasError ? 'animate-keypad-shake' : ''
              }`}
            >
              {[0, 1, 2, 3].map((slot) => {
                const filled = slot < digits.length;
                return (
                  <span
                    key={slot}
                    className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                      hasError
                        ? 'bg-[#FB7185] border-[#FFE4E6] shadow-[0_0_12px_rgba(251,113,133,0.8)]'
                        : filled
                          ? 'bg-[#34D399] border-[#D1FAE5] scale-115 shadow-[0_0_14px_rgba(52,211,153,0.85)]'
                          : 'bg-[#1D1032] border-[#C084FC]/70'
                    }`}
                  />
                );
              })}
            </div>

            {hasError && (
              <p className="text-xs font-semibold text-[#FDA4AF]">
                Try the secret code 2812
              </p>
            )}

            {/* 1-9, 0, Clear Tactile Keypad */}
            <div className="grid grid-cols-3 gap-3.5 max-w-[290px] mx-auto">
              {KEYPAD_KEYS.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleDigit(num)}
                  className="h-15 rounded-full border-2 border-[#090410] bg-gradient-to-b from-[#2A1647] to-[#140A24] font-serif text-2xl font-bold text-[#FFE8A3] shadow-[0_4px_0_#090410,0_0_16px_rgba(192,132,252,0.28)] hover:border-[#F472B6] hover:text-white hover:shadow-[0_4px_0_#090410,0_0_22px_rgba(244,114,182,0.55)] active:translate-y-0.5 active:scale-95 transition-all cursor-pointer tabular-nums"
                >
                  {num}
                </button>
              ))}
              <div />
              <button
                type="button"
                onClick={() => handleDigit('0')}
                className="h-15 rounded-full border-2 border-[#090410] bg-gradient-to-b from-[#2A1647] to-[#140A24] font-serif text-2xl font-bold text-[#FFE8A3] shadow-[0_4px_0_#090410,0_0_16px_rgba(192,132,252,0.28)] hover:border-[#F472B6] hover:text-white hover:shadow-[0_4px_0_#090410,0_0_22px_rgba(244,114,182,0.55)] active:translate-y-0.5 active:scale-95 transition-all cursor-pointer tabular-nums"
              >
                0
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear passkey"
                className="h-15 rounded-full border-2 border-[#090410] bg-gradient-to-b from-[#3B1733] to-[#1F0B1B] inline-flex items-center justify-center text-xs font-medium text-[#FBCFE8] shadow-[0_4px_0_#090410,0_0_16px_rgba(244,114,182,0.25)] hover:border-[#FBCFE8] active:translate-y-0.5 active:scale-95 transition-all cursor-pointer"
              >
                <Delete className="w-4 h-4" />
              </button>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleQuickUnlock}
                className="text-xs font-bold text-[#7DD3FC] hover:text-[#FFE8A3] hover:underline cursor-pointer"
              >
                Quick Fill Passkey (2812)
              </button>
            </div>
          </div>
        )}

        {stage === 'loading' && (
          /* Stage C: Spinning Rose Wreath Loader */
          <div className="animate-dark-glow py-14 px-8 rounded-[34px] border-[3px] border-[#090410] bg-[#0F081C]/86 flex flex-col items-center justify-center space-y-6">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg
                viewBox="0 0 140 140"
                className="animate-wreath-spin w-full h-full drop-shadow-[0_0_18px_rgba(244,114,182,0.6)]"
                aria-hidden="true"
              >
                {Array.from({ length: 10 }, (_, idx) => {
                  const angle = (idx * 36 * Math.PI) / 180;
                  const cx = 70 + Math.cos(angle) * 46;
                  const cy = 70 + Math.sin(angle) * 46;
                  const fill = idx % 2 === 0 ? '#F472B6' : '#FFE8A3';
                  return (
                    <g key={idx}>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="14"
                        fill={fill}
                        stroke="#090410"
                        strokeWidth="2"
                      />
                      <circle cx={cx} cy={cy} r="5" fill="#9D174D" opacity="0.55" />
                    </g>
                  );
                })}
              </svg>
              <Heart className="absolute w-7 h-7 text-[#F472B6] fill-[#F472B6] drop-shadow-[0_0_10px_rgba(244,114,182,0.9)]" />
            </div>
            <p className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#FFE8A3]">
              Unlocking...
            </p>
          </div>
        )}

        {stage === 'unlocked' && (
          /* Stage D: Unlocked Confirmation -> Continue to Secret Songs */
          <div className="animate-dark-glow mx-auto max-w-xl rounded-[34px] border-[3px] border-[#090410] bg-[#0F081C]/88 p-7 sm:p-12 space-y-6 text-white">
            <div className="mx-auto w-16 h-16 rounded-full bg-[#102E2A] border-2 border-[#34D399] shadow-[0_0_24px_rgba(52,211,153,0.55)] text-[#6EE7B7] flex items-center justify-center">
              <Check className="w-8 h-8 stroke-[2.75]" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-[#FFE8A3] font-bold">
                <Unlock className="w-3.5 h-3.5" />
                <span>Unlocked</span>
              </div>
              <h1 className="font-serif text-4xl sm:text-5xl italic font-bold text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.8)]">
                Welcome Inside, {config.recipientName}
              </h1>
              <p className="text-sm sm:text-base text-[#E9D5FF]">
                A secret surprise with 3 Tamil songs is ready for you.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('songs')}
              className="w-full py-4 px-6 rounded-xl border-2 border-[#FFE8A3] bg-gradient-to-r from-[#4C1D95] via-[#9D174D] to-[#0E7490] text-white text-sm font-black shadow-[0_0_26px_rgba(244,114,182,0.45)] hover:brightness-115 transition-all cursor-pointer"
            >
              Open Your 3 Secret Songs →
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
