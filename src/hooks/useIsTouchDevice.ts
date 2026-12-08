import { useEffect, useState } from 'react';

/**
 * Pure, testable core of the touch detection: a device counts as a touch
 * device when it reports a coarse pointer, exposes touch events, or reports
 * at least one touch point. Any single signal is enough, because tablets
 * (and touch laptops) do not always report all three.
 */
export function detectTouchCapability(input: {
  coarsePointer: boolean;
  hasTouchStart: boolean;
  maxTouchPoints: number;
}): boolean {
  return input.coarsePointer || input.hasTouchStart || input.maxTouchPoints > 0;
}

function readTouchCapability(): boolean {
  if (typeof window === 'undefined') return false;
  const coarsePointer =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  const hasTouchStart = 'ontouchstart' in window;
  const maxTouchPoints =
    typeof navigator !== 'undefined' ? navigator.maxTouchPoints ?? 0 : 0;
  return detectTouchCapability({ coarsePointer, hasTouchStart, maxTouchPoints });
}

/**
 * True on real touch devices (phones, tablets) regardless of screen width.
 *
 * The old HUD logic hid the virtual D-pad on screens >= 768px (`md:hidden`),
 * which removed the only touch movement control on tablets in landscape
 * (800–1280px wide) — devices that have neither a keyboard nor a gamepad.
 * This hook drives the D-pad by input capability instead of viewport width,
 * and it re-evaluates live when the pointer type changes.
 */
export function useIsTouchDevice(): boolean {
  const [isTouch, setIsTouch] = useState<boolean>(() => readTouchCapability());

  useEffect(() => {
    setIsTouch(readTouchCapability());
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const media = window.matchMedia('(pointer: coarse)');
    const onChange = () => setIsTouch(readTouchCapability());
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    }
    // Fallback for older WebViews (e.g. some Android System WebViews).
    media.addListener(onChange);
    return () => media.removeListener(onChange);
  }, []);

  return isTouch;
}
