import { deserializeWorld, serializeWorld } from './engine';
import type { Season, WorldState } from './types';

const STORAGE_KEY_SLOT_1 = 'vale_da_colheita_save_v1';
const STORAGE_KEY_SLOT_PREFIX = 'vale_da_colheita_save_slot_';

export type SaveSlotNumber = 1 | 2 | 3;

export interface SaveSlotMeta {
  slot: SaveSlotNumber;
  occupied: boolean;
  farmName?: string;
  season?: Season;
  day?: number;
  year?: number;
  gold?: number;
  savedAt?: string;
}

function keyForSlot(slot: SaveSlotNumber): string {
  return slot === 1 ? STORAGE_KEY_SLOT_1 : `${STORAGE_KEY_SLOT_PREFIX}${slot}`;
}

export function saveWorldOffline(world: WorldState, slot?: SaveSlotNumber): boolean {
  const targetSlot = slot ?? world.settings.activeSaveSlot ?? 1;
  try {
    world.settings.activeSaveSlot = targetSlot;
    world.savedAt = new Date().toISOString();
    const payload = serializeWorld(world);
    window.localStorage.setItem(keyForSlot(targetSlot), payload);
    return true;
  } catch {
    return false;
  }
}

export function loadWorldOffline(slot: SaveSlotNumber = 1): WorldState | null {
  try {
    const raw = window.localStorage.getItem(keyForSlot(slot));
    if (!raw) return null;
    const world = deserializeWorld(raw);
    if (world) {
      world.settings.activeSaveSlot = slot;
    }
    return world;
  } catch {
    return null;
  }
}

export function hasOfflineSave(slot?: SaveSlotNumber): boolean {
  if (slot) return loadWorldOffline(slot) !== null;
  return (
    loadWorldOffline(1) !== null ||
    loadWorldOffline(2) !== null ||
    loadWorldOffline(3) !== null
  );
}

export function listSaveSlotsMeta(): SaveSlotMeta[] {
  const slots: SaveSlotNumber[] = [1, 2, 3];
  return slots.map((slot) => {
    const world = loadWorldOffline(slot);
    if (!world) {
      return { slot, occupied: false };
    }
    return {
      slot,
      occupied: true,
      farmName: world.farmName,
      season: world.season,
      day: world.day,
      year: world.year,
      gold: world.gold,
      savedAt: world.savedAt ?? undefined,
    };
  });
}

export function clearOfflineSave(slot: SaveSlotNumber = 1): void {
  try {
    window.localStorage.removeItem(keyForSlot(slot));
  } catch {
    // ignore storage errors
  }
}
