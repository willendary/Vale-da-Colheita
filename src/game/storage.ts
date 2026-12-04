import { deserializeWorld, serializeWorld } from './engine';
import type { WorldState } from './types';

const STORAGE_KEY = 'vale_da_colheita_save_v1';

export function saveWorldOffline(world: WorldState): boolean {
  try {
    const payload = serializeWorld(world);
    window.localStorage.setItem(STORAGE_KEY, payload);
    world.savedAt = new Date().toISOString();
    return true;
  } catch {
    return false;
  }
}

export function loadWorldOffline(): WorldState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return deserializeWorld(raw);
  } catch {
    return null;
  }
}

export function hasOfflineSave(): boolean {
  return loadWorldOffline() !== null;
}

export function clearOfflineSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
