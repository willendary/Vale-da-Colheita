import React, { useEffect, useRef, useState } from 'react';
import { Fish, Sparkles, X } from 'lucide-react';

interface FishingMinigameProps {
  fishingSkillLevel: number;
  onFinish: (result: 'miss' | 'good' | 'perfect') => void;
  onCancel: () => void;
}

export const FishingMinigame: React.FC<FishingMinigameProps> = ({
  fishingSkillLevel,
  onFinish,
  onCancel,
}) => {
  const [cursorPct, setCursorPct] = useState(12);
  const [locked, setLocked] = useState(false);
  const posRef = useRef(12);
  const dirRef = useRef(1);
  const finishedRef = useRef(false);

  // Higher Pesca skill widens the catch zone and slows the bobber slightly for rewarding progression!
  const goodWidth = Math.min(44, 24 + (fishingSkillLevel - 1) * 2.2);
  const perfectWidth = Math.min(18, 9 + (fishingSkillLevel - 1) * 1.0);
  const goodStart = 50 - goodWidth / 2;
  const goodEnd = 50 + goodWidth / 2;
  const perfectStart = 50 - perfectWidth / 2;
  const perfectEnd = 50 + perfectWidth / 2;
  const speedPctPerSec = Math.max(76, 122 - (fishingSkillLevel - 1) * 4.5);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (finishedRef.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let next = posRef.current + dirRef.current * speedPctPerSec * dt;
      if (next >= 96) {
        next = 96;
        dirRef.current = -1;
      } else if (next <= 4) {
        next = 4;
        dirRef.current = 1;
      }
      posRef.current = next;
      setCursorPct(next);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [speedPctPerSec]);

  const handleReel = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setLocked(true);
    const p = posRef.current;
    const outcome: 'miss' | 'good' | 'perfect' =
      p >= perfectStart && p <= perfectEnd
        ? 'perfect'
        : p >= goodStart && p <= goodEnd
        ? 'good'
        : 'miss';
    window.setTimeout(() => onFinish(outcome), 160);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleReel();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        if (!finishedRef.current) {
          finishedRef.current = true;
          onCancel();
        }
      }
    };
    const onGamepadAction = (ev: Event) => {
      const action = (ev as CustomEvent<string>).detail;
      if (action === 'confirm') {
        handleReel();
      } else if (action === 'cancel' || action === 'pause') {
        if (!finishedRef.current) {
          finishedRef.current = true;
          onCancel();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('gamepad-action', onGamepadAction);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('gamepad-action', onGamepadAction);
    };
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Minigame de Pesca"
      data-testid="fishing-minigame"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f1f2b]/70"
    >
      <div className="hm-wood-panel w-full max-w-md rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#2f7ec0] border-2 border-[#1b4e7a] flex items-center justify-center text-white shadow-sm">
              <Fish className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-pixel text-sm font-bold text-[#3f210d]">Peixe na Linha!</h2>
              <p className="text-xs font-bold text-[#754f2e]">
                Perícia Pesca Nv.{fishingSkillLevel} — Puxe na zona dourada!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancelar pesca"
            className="w-9 h-9 rounded-lg hm-btn-cream flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Timing Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="relative h-10 rounded-xl bg-[#1f425e] border-2 border-[#4d2f16] overflow-hidden shadow-inner">
            {/* Good Catch Zone */}
            <div
              className="absolute inset-y-0 bg-[#48b868]/85 border-x-2 border-[#c8ffd6]"
              style={{ left: `${goodStart}%`, width: `${goodWidth}%` }}
            />
            {/* Perfect Gold Catch Zone */}
            <div
              className="absolute inset-y-0 bg-[#f6c438] border-x-2 border-[#fff7c2]"
              style={{ left: `${perfectStart}%`, width: `${perfectWidth}%` }}
            />
            {/* Moving Bobber Marker */}
            <div
              className="absolute top-0.5 bottom-0.5 w-3 -ml-1.5 rounded-full bg-white border-2 border-[#b82828] shadow"
              style={{ left: `${cursorPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-extrabold text-[#6e4b2b] px-1">
            <span>Escapou</span>
            <span className="text-[#2c7a44]">Bom</span>
            <span className="text-[#a86c08] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Perfeito (Peixe Raro!)
            </span>
            <span>Escapou</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleReel}
          disabled={locked}
          className="hm-btn-green min-h-[48px] rounded-xl font-pixel text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <Fish className="w-5 h-5" />
          <span>{locked ? 'Puxando...' : 'Puxar Vara! (Espaço / A / Toque)'}</span>
        </button>
      </div>
    </div>
  );
};
