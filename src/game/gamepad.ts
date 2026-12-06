import type { Direction } from './types';

export interface GamepadButtonLike {
  readonly pressed: boolean;
  readonly value?: number;
}

export interface GamepadVibrationActuatorLike {
  playEffect?: (
    type: 'dual-rumble',
    params?: {
      startDelay?: number;
      duration?: number;
      weakMagnitude?: number;
      strongMagnitude?: number;
    }
  ) => Promise<unknown> | unknown;
}

export interface GamepadLike {
  readonly id: string;
  readonly index: number;
  readonly connected: boolean;
  readonly mapping?: string;
  readonly axes: readonly number[];
  readonly buttons: readonly GamepadButtonLike[];
  readonly vibrationActuator?: GamepadVibrationActuatorLike | null;
}

export type GamepadAction =
  | 'confirm'
  | 'cancel'
  | 'bag'
  | 'quests'
  | 'prev_slot'
  | 'next_slot'
  | 'horse'
  | 'equip_item'
  | 'map'
  | 'pause'
  | 'photo_mode'
  | 'nav_up'
  | 'nav_down'
  | 'nav_left'
  | 'nav_right';

export interface GamepadFrameState {
  connected: boolean;
  controllerName: string;
  moveX: number;
  moveY: number;
  scrollY: number;
  justPressed: GamepadAction[];
  dpadJustPressed: Direction | null;
}

export interface GamepadControlBinding {
  buttons: string;
  label: string;
}

export const GAMEPAD_CONTROLS_GUIDE: GamepadControlBinding[] = [
  { buttons: 'Analógico / D-Pad', label: 'Mover e navegar menus' },
  { buttons: 'A / ✕', label: 'Agir, pescar e confirmar' },
  { buttons: 'B / ○', label: 'Voltar ou assobiar' },
  { buttons: 'LB / RB', label: 'Trocar ferramenta / aba' },
  { buttons: 'X / □', label: 'Abrir Mochila' },
  { buttons: 'Y / △', label: 'Abrir Missões' },
  { buttons: 'LT / L2', label: 'Cavalo ou Oficina' },
  { buttons: 'RT / R2', label: 'Equipar item (Slot 6)' },
  { buttons: 'Select / View', label: 'Abrir Mapa do Vale' },
  { buttons: 'Start / Options', label: 'Pausar e Opções' },
  { buttons: 'Analógico Dir.', label: 'Rolar listas · R3 Foto' },
];

const BUTTON_ACTION_MAP: ReadonlyArray<[number, GamepadAction]> = [
  [0, 'confirm'],
  [1, 'cancel'],
  [2, 'bag'],
  [3, 'quests'],
  [4, 'prev_slot'],
  [5, 'next_slot'],
  [6, 'horse'],
  [7, 'equip_item'],
  [8, 'map'],
  [9, 'pause'],
  [11, 'photo_mode'],
];

const STICK_DEADZONE = 0.24;
const TRIGGER_THRESHOLD = 0.45;
const NAV_INITIAL_DELAY = 0.28;
const NAV_REPEAT_INTERVAL = 0.12;

export function formatControllerName(rawId: string): string {
  if (!rawId) return 'Controle Conectado';
  const cleaned = rawId
    .replace(/\s*\((?:STANDARD GAMEPAD|Vendor:|0x)[^)]*\)/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (!cleaned) return 'Controle Conectado';
  return cleaned.length > 34 ? `${cleaned.slice(0, 31).trim()}...` : cleaned;
}

export function isButtonDown(gp: GamepadLike, index: number): boolean {
  const btn = gp.buttons[index];
  if (!btn) return false;
  if (btn.pressed) return true;
  if (typeof btn.value === 'number' && btn.value >= TRIGGER_THRESHOLD) return true;
  return false;
}

export function readGamepadAxes(
  gp: GamepadLike,
  deadzone = STICK_DEADZONE
): { moveX: number; moveY: number; scrollY: number; dpadDir: Direction | null } {
  let dpadX = 0;
  let dpadY = 0;

  // Standard W3C D-pad buttons (12=Up, 13=Down, 14=Left, 15=Right)
  if (isButtonDown(gp, 12)) dpadY -= 1;
  if (isButtonDown(gp, 13)) dpadY += 1;
  if (isButtonDown(gp, 14)) dpadX -= 1;
  if (isButtonDown(gp, 15)) dpadX += 1;

  // Fallback for generic Android/HID controllers that report D-pad on axes[6]/axes[7]
  if (dpadX === 0 && dpadY === 0 && gp.axes.length >= 8) {
    const hatX = gp.axes[6] ?? 0;
    const hatY = gp.axes[7] ?? 0;
    if (Math.abs(hatX) > 0.5) dpadX = hatX > 0 ? 1 : -1;
    if (Math.abs(hatY) > 0.5) dpadY = hatY > 0 ? 1 : -1;
  }

  let stickX = gp.axes[0] ?? 0;
  let stickY = gp.axes[1] ?? 0;
  const mag = Math.hypot(stickX, stickY);
  if (mag < deadzone) {
    stickX = 0;
    stickY = 0;
  } else {
    // Rescale smoothly from deadzone..1 to 0..1
    const rescaled = Math.min(1, (mag - deadzone) / (1 - deadzone));
    stickX = (stickX / mag) * rescaled;
    stickY = (stickY / mag) * rescaled;
  }

  const hasDpad = dpadX !== 0 || dpadY !== 0;
  let moveX = hasDpad ? dpadX : stickX;
  let moveY = hasDpad ? dpadY : stickY;

  const moveLen = Math.hypot(moveX, moveY);
  if (moveLen > 1) {
    moveX /= moveLen;
    moveY /= moveLen;
  }

  // Right analog stick vertical axis for smooth modal scrolling
  let scrollY = gp.axes[3] ?? 0;
  if (Math.abs(scrollY) < deadzone) {
    scrollY = 0;
  }

  let dpadDir: Direction | null = null;
  if (dpadX !== 0 || dpadY !== 0) {
    if (Math.abs(dpadX) >= Math.abs(dpadY)) {
      dpadDir = dpadX > 0 ? 'right' : 'left';
    } else {
      dpadDir = dpadY > 0 ? 'down' : 'up';
    }
  }

  return { moveX, moveY, scrollY, dpadDir };
}

export function selectActiveGamepad(
  gamepads: ReadonlyArray<GamepadLike | null | undefined>
): GamepadLike | null {
  for (let i = 0; i < gamepads.length; i++) {
    const gp = gamepads[i];
    if (gp && gp.connected) return gp;
  }
  return null;
}

export class GamepadPoller {
  private prevButtons = new Map<number, boolean>();
  private prevDpadDir: Direction | null = null;
  private prevNavDir: Direction | null = null;
  private navHoldTimer = 0;
  private navRepeated = false;

  public reset(): void {
    this.prevButtons.clear();
    this.prevDpadDir = null;
    this.prevNavDir = null;
    this.navHoldTimer = 0;
    this.navRepeated = false;
  }

  public poll(
    gamepads: ReadonlyArray<GamepadLike | null | undefined>,
    dt: number
  ): GamepadFrameState {
    const gp = selectActiveGamepad(gamepads);
    if (!gp) {
      this.reset();
      return {
        connected: false,
        controllerName: '',
        moveX: 0,
        moveY: 0,
        scrollY: 0,
        justPressed: [],
        dpadJustPressed: null,
      };
    }

    const justPressed: GamepadAction[] = [];
    for (const [btnIndex, action] of BUTTON_ACTION_MAP) {
      const down = isButtonDown(gp, btnIndex);
      const wasDown = this.prevButtons.get(btnIndex) ?? false;
      if (down && !wasDown) {
        justPressed.push(action);
      }
      this.prevButtons.set(btnIndex, down);
    }

    const { moveX, moveY, scrollY, dpadDir } = readGamepadAxes(gp);

    // Pure D-pad edge for Konami Code Easter Egg
    let dpadJustPressed: Direction | null = null;
    if (dpadDir && dpadDir !== this.prevDpadDir) {
      dpadJustPressed = dpadDir;
    }
    this.prevDpadDir = dpadDir;

    // Combined D-pad + Left Stick directional pulse for UI & modal focus navigation
    let navDir: Direction | null = dpadDir;
    if (!navDir && (Math.abs(moveX) > 0.55 || Math.abs(moveY) > 0.55)) {
      if (Math.abs(moveX) > Math.abs(moveY)) {
        navDir = moveX > 0 ? 'right' : 'left';
      } else {
        navDir = moveY > 0 ? 'down' : 'up';
      }
    }

    if (navDir) {
      if (navDir !== this.prevNavDir) {
        this.prevNavDir = navDir;
        this.navHoldTimer = 0;
        this.navRepeated = false;
        justPressed.push(`nav_${navDir}`);
      } else {
        this.navHoldTimer += dt;
        const threshold = this.navRepeated ? NAV_REPEAT_INTERVAL : NAV_INITIAL_DELAY;
        if (this.navHoldTimer >= threshold) {
          this.navHoldTimer -= threshold;
          this.navRepeated = true;
          justPressed.push(`nav_${navDir}`);
        }
      }
    } else {
      this.prevNavDir = null;
      this.navHoldTimer = 0;
      this.navRepeated = false;
    }

    return {
      connected: true,
      controllerName: formatControllerName(gp.id),
      moveX,
      moveY,
      scrollY,
      justPressed,
      dpadJustPressed,
    };
  }
}

export function readBrowserGamepads(): ReadonlyArray<GamepadLike | null> {
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return [];
  }
  try {
    return Array.from(navigator.getGamepads() ?? []);
  } catch {
    return [];
  }
}

export function triggerGamepadRumble(strength: 'light' | 'medium' | 'strong' = 'light'): void {
  const gp = selectActiveGamepad(readBrowserGamepads());
  if (!gp?.vibrationActuator?.playEffect) return;
  const presets = {
    light: { duration: 45, weakMagnitude: 0.25, strongMagnitude: 0.1 },
    medium: { duration: 95, weakMagnitude: 0.5, strongMagnitude: 0.35 },
    strong: { duration: 170, weakMagnitude: 0.85, strongMagnitude: 0.7 },
  } as const;
  try {
    void gp.vibrationActuator.playEffect('dual-rumble', {
      startDelay: 0,
      ...presets[strength],
    });
  } catch {
    // Ignore unsupported vibration implementations
  }
}

function getVisibleModalFocusables(): HTMLElement[] {
  if (typeof document === 'undefined') return [];
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
  const activeRoot = dialogs[dialogs.length - 1] ?? document.body;
  const candidates = Array.from(
    activeRoot.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  );
  return candidates.filter((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  });
}

export function navigateModalFocus(dir: Direction): boolean {
  const items = getVisibleModalFocusables();
  if (items.length === 0) return false;

  const active = document.activeElement as HTMLElement | null;
  const currentIdx = active ? items.indexOf(active) : -1;

  if (currentIdx === -1) {
    const target = dir === 'up' || dir === 'left' ? items[items.length - 1] : items[0];
    target.focus({ preventScroll: false });
    target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    return true;
  }

  // Handle range slider adjustment directly with left/right!
  if (
    active instanceof HTMLInputElement &&
    active.type === 'range' &&
    (dir === 'left' || dir === 'right')
  ) {
    const step = Number(active.step || 5);
    const min = Number(active.min || 0);
    const max = Number(active.max || 100);
    const current = Number(active.value || 0);
    const next = Math.max(min, Math.min(max, current + (dir === 'right' ? step : -step)));
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    nativeSetter?.call(active, String(next));
    active.dispatchEvent(new Event('input', { bubbles: true }));
    active.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }

  // Spatial nearest-neighbor search in the requested direction for intuitive 2D grid navigation
  const curRect = items[currentIdx].getBoundingClientRect();
  const curCx = curRect.left + curRect.width / 2;
  const curCy = curRect.top + curRect.height / 2;

  let bestEl: HTMLElement | null = null;
  let bestScore = Infinity;

  for (let i = 0; i < items.length; i++) {
    if (i === currentIdx) continue;
    const r = items[i].getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = cx - curCx;
    const dy = cy - curCy;

    let valid = false;
    let primary = 0;
    let secondary = 0;

    if (dir === 'right' && dx > 8) {
      valid = true;
      primary = dx;
      secondary = Math.abs(dy);
    } else if (dir === 'left' && dx < -8) {
      valid = true;
      primary = -dx;
      secondary = Math.abs(dy);
    } else if (dir === 'down' && dy > 8) {
      valid = true;
      primary = dy;
      secondary = Math.abs(dx);
    } else if (dir === 'up' && dy < -8) {
      valid = true;
      primary = -dy;
      secondary = Math.abs(dx);
    }

    if (valid) {
      const score = primary + secondary * 2.4;
      if (score < bestScore) {
        bestScore = score;
        bestEl = items[i];
      }
    }
  }

  // Wrap smoothly in DOM order if at the edge
  if (!bestEl) {
    const delta = dir === 'down' || dir === 'right' ? 1 : -1;
    const nextIdx = (currentIdx + delta + items.length) % items.length;
    bestEl = items[nextIdx];
  }

  bestEl.focus({ preventScroll: false });
  bestEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  return true;
}

export function clickFocusedModalElement(): boolean {
  const items = getVisibleModalFocusables();
  if (items.length === 0) return false;
  const active = document.activeElement as HTMLElement | null;
  if (active && items.includes(active)) {
    active.click();
    return true;
  }
  // If nothing focused yet, focus & click the first primary action button
  const primary =
    items.find((el) => el.classList.contains('hm-btn-green') || el.classList.contains('hm-btn')) ??
    items[0];
  primary.focus();
  primary.click();
  return true;
}

export function cycleActiveModalTab(delta: -1 | 1): boolean {
  if (typeof document === 'undefined') return false;
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
  const activeRoot = dialogs[dialogs.length - 1];
  if (!activeRoot) return false;

  // Locate the modal's top tab bar (first flex container with 2+ buttons)
  const tabContainers = Array.from(activeRoot.querySelectorAll<HTMLElement>('div.flex')).filter((div) => {
    const directButtons = Array.from(div.children).filter(
      (c): c is HTMLButtonElement => c.tagName === 'BUTTON' && !c.hasAttribute('aria-label')
    );
    return directButtons.length >= 2 && directButtons.length <= 8;
  });

  const tabBar = tabContainers[0];
  if (!tabBar) return false;

  const tabs = Array.from(tabBar.children).filter(
    (c): c is HTMLButtonElement => c.tagName === 'BUTTON' && !c.hasAttribute('aria-label')
  );
  if (tabs.length < 2) return false;

  const activeIdx = tabs.findIndex(
    (btn) =>
      btn.className.includes('bg-[#5b361a]') ||
      btn.className.includes('bg-[#4f321c]') ||
      btn.getAttribute('aria-selected') === 'true'
  );
  const nextIdx = activeIdx === -1 ? 0 : (activeIdx + delta + tabs.length) % tabs.length;
  tabs[nextIdx].click();
  tabs[nextIdx].focus();
  return true;
}

export function scrollActiveModalContent(scrollY: number, dt: number): void {
  if (Math.abs(scrollY) < 0.1 || typeof document === 'undefined') return;
  const dialogs = Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]'));
  const activeRoot = dialogs[dialogs.length - 1];
  if (!activeRoot) return;
  const scrollables = Array.from(activeRoot.querySelectorAll<HTMLElement>('*')).filter(
    (el) => el.scrollHeight > el.clientHeight + 8
  );
  const target = scrollables[0] ?? activeRoot;
  target.scrollTop += scrollY * 420 * dt;
}
