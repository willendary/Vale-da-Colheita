import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAMEPAD_CONTROLS_GUIDE,
  GamepadPoller,
  formatControllerName,
  readGamepadAxes,
  selectActiveGamepad,
  type GamepadLike,
} from './gamepad';

function makePad(overrides: Partial<GamepadLike> = {}): GamepadLike {
  const buttons = Array.from({ length: 16 }, () => ({ pressed: false, value: 0 }));
  return {
    id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)',
    index: 0,
    connected: true,
    mapping: 'standard',
    axes: [0, 0, 0, 0],
    buttons,
    ...overrides,
  };
}

function withButtons(pad: GamepadLike, pressedIndices: number[]): GamepadLike {
  const buttons = pad.buttons.map((b, i) =>
    pressedIndices.includes(i) ? { pressed: true, value: 1 } : b
  );
  return { ...pad, buttons };
}

describe('Gamepad Controller Input Engine', () => {
  it('cleans verbose Bluetooth/USB HID controller names and selects first active gamepad', () => {
    assert.equal(
      formatControllerName('Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'),
      'Xbox Wireless Controller'
    );
    assert.equal(formatControllerName('DualSense Wireless Controller'), 'DualSense Wireless Controller');
    assert.equal(formatControllerName(''), 'Controle Conectado');

    const pad = makePad({ index: 1 });
    assert.equal(selectActiveGamepad([null, pad]), pad);
    assert.equal(selectActiveGamepad([makePad({ connected: false })]), null);
    assert.ok(GAMEPAD_CONTROLS_GUIDE.length >= 8);
  });

  it('applies radial deadzone to left stick and prioritizes D-pad & Android HAT axes', () => {
    // Inside deadzone -> zero movement
    const small = readGamepadAxes(makePad({ axes: [0.1, -0.15, 0, 0.05] }));
    assert.equal(small.moveX, 0);
    assert.equal(small.moveY, 0);
    assert.equal(small.scrollY, 0);

    // Full right stick push -> smooth rescaled vector
    const right = readGamepadAxes(makePad({ axes: [1, 0, 0, 0.8] }));
    assert.ok(right.moveX > 0.99);
    assert.equal(right.moveY, 0);
    assert.equal(right.scrollY, 0.8);

    // D-pad Up (button 12) overrides stick
    const dpadUp = readGamepadAxes(withButtons(makePad({ axes: [0.8, 0, 0, 0] }), [12]));
    assert.equal(dpadUp.moveY, -1);
    assert.equal(dpadUp.dpadDir, 'up');

    // Android generic HID HAT axes[6]/axes[7]
    const androidHat = readGamepadAxes(makePad({ axes: [0, 0, 0, 0, 0, 0, -1, 0] }));
    assert.equal(androidHat.moveX, -1);
    assert.equal(androidHat.dpadDir, 'left');
  });

  it('edge-triggers all gameplay buttons cleanly without repeating while held', () => {
    const poller = new GamepadPoller();

    // Frame 1: press A (0), RB (5), Start (9), Select (8)
    const frame1 = poller.poll([withButtons(makePad(), [0, 5, 8, 9])], 0.016);
    assert.equal(frame1.connected, true);
    assert.equal(frame1.controllerName, 'Xbox Wireless Controller');
    assert.ok(frame1.justPressed.includes('confirm'));
    assert.ok(frame1.justPressed.includes('next_slot'));
    assert.ok(frame1.justPressed.includes('map'));
    assert.ok(frame1.justPressed.includes('pause'));

    // Frame 2: still held -> no duplicate button triggers
    const frame2 = poller.poll([withButtons(makePad(), [0, 5, 8, 9])], 0.016);
    assert.equal(frame2.justPressed.length, 0);

    // Frame 3: release all, then press LB (4), X (2), Y (3), B (1), LT (6), RT (7)
    poller.poll([makePad()], 0.016);
    const frame4 = poller.poll([withButtons(makePad(), [1, 2, 3, 4, 6, 7])], 0.016);
    assert.deepEqual(
      [...frame4.justPressed].sort(),
      ['bag', 'cancel', 'equip_item', 'horse', 'prev_slot', 'quests']
    );
  });

  it('generates D-pad edges for Konami code and timed UI navigation repeat pulses', () => {
    const poller = new GamepadPoller();

    // Press D-pad Down (13)
    const f1 = poller.poll([withButtons(makePad(), [13])], 0.016);
    assert.equal(f1.dpadJustPressed, 'down');
    assert.ok(f1.justPressed.includes('nav_down'));

    // Hold for 100ms -> no repeat yet
    const f2 = poller.poll([withButtons(makePad(), [13])], 0.1);
    assert.equal(f2.dpadJustPressed, null);
    assert.equal(f2.justPressed.includes('nav_down'), false);

    // Hold past initial delay (200ms more -> 300ms total > 280ms) -> repeats nav_down!
    const f3 = poller.poll([withButtons(makePad(), [13])], 0.2);
    assert.equal(f3.dpadJustPressed, null);
    assert.ok(f3.justPressed.includes('nav_down'));

    // Disconnect resets state cleanly
    const f4 = poller.poll([], 0.016);
    assert.equal(f4.connected, false);
    assert.equal(f4.moveX, 0);
  });
});
