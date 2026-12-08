import test from 'node:test';
import assert from 'node:assert/strict';
import { detectTouchCapability } from './useIsTouchDevice';

test('detectTouchCapability: coarse pointer alone means touch', () => {
  assert.equal(
    detectTouchCapability({ coarsePointer: true, hasTouchStart: false, maxTouchPoints: 0 }),
    true
  );
});

test('detectTouchCapability: touch points alone mean touch (tablet landscape)', () => {
  assert.equal(
    detectTouchCapability({ coarsePointer: false, hasTouchStart: false, maxTouchPoints: 5 }),
    true
  );
});

test('detectTouchCapability: ontouchstart alone means touch', () => {
  assert.equal(
    detectTouchCapability({ coarsePointer: false, hasTouchStart: true, maxTouchPoints: 0 }),
    true
  );
});

test('detectTouchCapability: desktop keyboard/mouse reports no touch signal', () => {
  assert.equal(
    detectTouchCapability({ coarsePointer: false, hasTouchStart: false, maxTouchPoints: 0 }),
    false
  );
});
