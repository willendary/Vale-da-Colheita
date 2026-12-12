import {
  CROPS,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  SEASON_META,
  TOOL_UPGRADE_COSTS,
  VILLAGERS,
  VILLAGER_LIST,
  ZONE_MAPS,
} from './data';
import { getFacingTile, getVillagerLocation } from './engine';
import { getToolAreaTiles } from './depth';
import { riverLevel } from './finale';
import { getFestivalOn } from './festivals';
import { INTERIORS, interiorCols, interiorRows, interiorTileAt } from './interiors';
import { childStageForAge, getChildLocation } from './relationships';
import { getFogStrength, getSunState, getWetGroundStrength, type SunState } from './atmosphere';
import type {
  Animal,
  Beehive,
  Direction,
  FarmPlot,
  GamePhase,
  ItemId,
  MineNode,
  OrchardTree,
  Season,
  ToolId,
  VillagerId,
  WorldState,
  ZoneId,
} from './types';

// High-definition 2D illustrated tile unit (48px per tile -> 1536x1056 lush hand-painted 32x22 world)
export const RENDER_TILE = 48;

interface Particle {
  active: boolean;
  kind: 'dirt' | 'water' | 'sparkle' | 'heart' | 'leaf' | 'coin' | 'steam' | 'weather' | 'smoke' | 'ore';
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface FloatingText {
  active: boolean;
  text: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Footprint {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  zone: ZoneId;
}

const PARTICLE_POOL_SIZE = 120;
const FLOAT_TEXT_POOL_SIZE = 14;

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export class FarmRenderer {
  private particles: Particle[];
  private floatTexts: FloatingText[];
  private footprints: Footprint[] = [];
  private footprintTimer = 0;
  private particleCursor = 0;
  private textCursor = 0;
  private weatherTimer = 0;
  private smokeTimer = 0;
  private cameraX = 0;
  private cameraY = 0;
  private cameraInitialized = false;
  private lastAmbientSeason: Season | null = null;

  // Cached offscreen hand-painted world layer per (zone, season, night)
  private terrainCache: HTMLCanvasElement | null = null;
  private terrainCacheKey = '';

  // v0.3.0 dynamic light state for the current frame (computed once in render)
  private sun: SunState = getSunState(720, 'ensolarado');
  private visualLeve = false;
  private puddleCache = new Map<ZoneId, Array<{ x: number; y: number; r: number; phase: number }>>();

  public lastScale = 1;
  public lastOffsetX = 0;
  public lastOffsetY = 0;

  constructor() {
    this.particles = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      kind: 'sparkle',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      rot: 0,
      vrot: 0,
      life: 0,
      maxLife: 1,
      size: 4,
      color: '#ffffff',
    }));
    this.floatTexts = Array.from({ length: FLOAT_TEXT_POOL_SIZE }, () => ({
      active: false,
      text: '',
      x: 0,
      y: 0,
      life: 0,
      maxLife: 1.3,
      color: '#fff9e0',
    }));
  }

  public spawnBurst(
    kind: Particle['kind'],
    tileX: number,
    tileY: number,
    color?: string
  ): void {
    const px = tileX * RENDER_TILE + RENDER_TILE * 0.5;
    const py = tileY * RENDER_TILE + RENDER_TILE * 0.5;
    const count = kind === 'heart' ? 3 : kind === 'coin' ? 6 : 9;
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const speed = kind === 'heart' || kind === 'steam' ? 24 + Math.random() * 20 : 48 + Math.random() * 56;
      p.active = true;
      p.kind = kind;
      p.x = px + (Math.random() - 0.5) * 16;
      p.y = py + (Math.random() - 0.5) * 10;
      p.vx = kind === 'heart' || kind === 'steam' ? (Math.random() - 0.5) * 20 : Math.cos(angle) * speed;
      p.vy =
        kind === 'heart' || kind === 'steam'
          ? -36 - Math.random() * 22
          : Math.sin(angle) * speed - 36;
      p.rot = Math.random() * Math.PI * 2;
      p.vrot = (Math.random() - 0.5) * 6;
      p.life = 0;
      p.maxLife = kind === 'heart' ? 0.95 : kind === 'steam' ? 1.2 : 0.6;
      p.size = kind === 'heart' ? 7 : kind === 'steam' ? 10 : 4.5;
      p.color =
        color ??
        (kind === 'dirt'
          ? '#6f4222'
          : kind === 'water'
          ? '#58c4f6'
          : kind === 'heart'
          ? '#e84366'
          : kind === 'coin'
          ? '#f8c630'
          : kind === 'leaf'
          ? '#4ea847'
          : kind === 'steam'
          ? 'rgba(240, 250, 255, 0.7)'
          : '#fff199');
    }
  }

  public spawnFloatingText(text: string, tileX: number, tileY: number, color = '#fff9d6'): void {
    const f = this.floatTexts[this.textCursor];
    this.textCursor = (this.textCursor + 1) % FLOAT_TEXT_POOL_SIZE;
    f.active = true;
    f.text = text;
    f.x = tileX * RENDER_TILE + RENDER_TILE * 0.5;
    f.y = tileY * RENDER_TILE - 8;
    f.life = 0;
    f.maxLife = 1.4;
    f.color = color;
  }

  public screenToTile(
    clientX: number,
    clientY: number,
    rect: DOMRect
  ): { tx: number; ty: number } {
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const worldPx = (localX - this.lastOffsetX) / this.lastScale;
    const worldPy = (localY - this.lastOffsetY) / this.lastScale;
    return {
      tx: Math.floor(worldPx / RENDER_TILE),
      ty: Math.floor(worldPy / RENDER_TILE),
    };
  }

  public updateParticles(dt: number, world: WorldState): void {
    if (this.lastAmbientSeason !== null && this.lastAmbientSeason !== world.season) {
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        const p = this.particles[i];
        if (p.active && (p.kind === 'weather' || p.kind === 'leaf')) {
          p.active = false;
        }
      }
    }
    this.lastAmbientSeason = world.season;

    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.kind === 'dirt' || p.kind === 'water' || p.kind === 'coin') {
        p.vy += 180 * dt;
      }
      if (p.kind === 'smoke' || p.kind === 'steam') {
        p.size += 4.5 * dt;
      }
    }

    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      const f = this.floatTexts[i];
      if (!f.active) continue;
      f.life += dt;
      f.y -= 28 * dt;
      if (f.life >= f.maxLife) f.active = false;
    }

    // Fading footsteps on snowy winter ground or rainy soil
    for (let i = this.footprints.length - 1; i >= 0; i--) {
      this.footprints[i].life += dt;
      if (this.footprints[i].life >= this.footprints[i].maxLife) {
        this.footprints.splice(i, 1);
      }
    }
    if (world.player.isMoving && (world.season === 'inverno' || world.weather === 'chuvoso')) {
      this.footprintTimer += dt;
      if (this.footprintTimer >= 0.22) {
        this.footprintTimer = 0;
        this.footprints.push({
          x: world.player.x * RENDER_TILE + 24 + (Math.random() - 0.5) * 6,
          y: world.player.y * RENDER_TILE + 41,
          life: 0,
          maxLife: 2.2,
          zone: world.zone,
        });
        if (this.footprints.length > 26) this.footprints.shift();
      }
    }

    // Soft chimney smoke, forge smoke & steaming hot spring mist
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.46) {
      this.smokeTimer = 0;
      if (world.zone === 'farm') {
        const p = this.particles[this.particleCursor];
        this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
        p.active = true;
        p.kind = 'smoke';
        p.x = 3 * RENDER_TILE + 155;
        p.y = 2 * RENDER_TILE - 16;
        p.vx = 10 + Math.random() * 9;
        p.vy = -20 - Math.random() * 9;
        p.rot = 0;
        p.vrot = 0;
        p.life = 0;
        p.maxLife = 2.0;
        p.size = 6.5;
        p.color = 'rgba(255, 250, 244, 0.5)';
      } else if (world.zone === 'village') {
        // Blacksmith Forge warm chimney smoke
        const p = this.particles[this.particleCursor];
        this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
        p.active = true;
        p.kind = 'smoke';
        p.x = 26 * RENDER_TILE + 148;
        p.y = 2 * RENDER_TILE - 14;
        p.vx = 8 + Math.random() * 10;
        p.vy = -24 - Math.random() * 10;
        p.rot = 0;
        p.vrot = 0;
        p.life = 0;
        p.maxLife = 1.9;
        p.size = 7;
        p.color = 'rgba(215, 200, 188, 0.48)';
      } else if (world.zone === 'lake') {
        const p = this.particles[this.particleCursor];
        this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
        p.active = true;
        p.kind = 'steam';
        p.x = (3.4 + Math.random() * 2.8) * RENDER_TILE;
        p.y = (4.4 + Math.random() * 2.4) * RENDER_TILE;
        p.vx = (Math.random() - 0.5) * 10;
        p.vy = -22 - Math.random() * 10;
        p.rot = 0;
        p.vrot = 0;
        p.life = 0;
        p.maxLife = 1.5;
        p.size = 9;
        p.color = 'rgba(235, 250, 255, 0.42)';
      }
    }

    if (world.settings.particleQuality === 'low' || world.settings.reducedMotion) {
      return;
    }

    // Drifting seasonal cherry petals, autumn leaves, rain, snow, cave dust, or summer fireflies
    const spawnInterval =
      world.zone === 'mine'
        ? 0.35
        : world.weather === 'chuvoso'
        ? 0.045
        : world.weather === 'nevando'
        ? 0.08
        : 0.24;
    // Cap ambient weather particles so rain never saturates the pool (perf).
    let weatherActive = 0;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      if (this.particles[i].active && this.particles[i].kind === 'weather') weatherActive++;
    }
    const weatherCap = world.settings.reducedMotion ? 0 : world.settings.visualQuality === 'leve' ? 36 : 72;
    this.weatherTimer += dt;
    while (this.weatherTimer >= spawnInterval && weatherActive < weatherCap) {
      weatherActive++;
      this.weatherTimer -= spawnInterval;
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      p.active = true;
      p.kind = 'weather';
      p.x = Math.random() * MAP_COLS * RENDER_TILE;
      p.y = world.zone === 'mine' ? Math.random() * MAP_ROWS * RENDER_TILE : -10;
      p.rot = Math.random() * Math.PI * 2;
      p.vrot = (Math.random() - 0.5) * 3;
      p.life = 0;

      if (world.zone === 'mine') {
        p.vx = (Math.random() - 0.5) * 12;
        p.vy = -8 - Math.random() * 10;
        p.maxLife = 4.2;
        p.size = 2.6 + Math.random() * 1.6;
        p.color = Math.random() > 0.45 ? 'rgba(255, 224, 140, 0.55)' : 'rgba(130, 232, 255, 0.55)';
      } else if (world.weather === 'chuvoso') {
        p.vx = -60;
        p.vy = 380;
        p.maxLife = 2.6;
        p.size = 2;
        p.color = 'rgba(185, 228, 255, 0.65)';
      } else if (world.weather === 'nevando' || world.season === 'inverno') {
        p.vx = -18 + Math.random() * 36;
        p.vy = 52 + Math.random() * 36;
        p.maxLife = 9.0;
        p.size = 3 + Math.random() * 2.5;
        p.color = 'rgba(255, 255, 255, 0.9)';
      } else if (world.season === 'primavera') {
        p.vx = 34 + Math.random() * 24;
        p.vy = 42 + Math.random() * 20;
        p.maxLife = 8.5;
        p.size = 4.5;
        p.color = Math.random() > 0.35 ? '#ffb3d1' : '#ffe4ef';
      } else if (world.season === 'outono') {
        p.vx = -38 - Math.random() * 22;
        p.vy = 48 + Math.random() * 24;
        p.maxLife = 8.2;
        p.size = 5.5;
        p.color = Math.random() > 0.5 ? '#df6a28' : '#ebb842';
      } else {
        const isDusk = world.minutes >= 1020;
        p.vx = (Math.random() - 0.5) * 28;
        p.vy = isDusk ? -14 + (Math.random() - 0.5) * 18 : 22;
        p.y = isDusk ? Math.random() * MAP_ROWS * RENDER_TILE : -10;
        p.maxLife = 5.5;
        p.size = isDusk ? 4 : 3;
        p.color = isDusk ? '#e0ff82' : 'rgba(255, 248, 195, 0.68)';
      }
    }
  }

  /**
   * Pre-paints the entire seamless 2D watercolor/illustrated ground, natural water basins,
   * organic dirt/stone roads, handcrafted buildings, fences, and lush varied botanical trees
   * into an offscreen canvas so active rendering is both ultra-detailed and super fast.
   */
  private ensureTerrainCache(zone: ZoneId, season: Season, isNight: boolean, river = 1): HTMLCanvasElement {
    const key = `${zone}_${season}_${isNight ? 'n' : 'd'}_r${Math.round(river * 20)}`;
    if (this.terrainCache && this.terrainCacheKey === key) {
      return this.terrainCache;
    }

    const worldW = MAP_COLS * RENDER_TILE;
    const worldH = MAP_ROWS * RENDER_TILE;
    const off = this.terrainCache ?? document.createElement('canvas');
    off.width = worldW;
    off.height = worldH;
    const ctx = off.getContext('2d')!;
    ctx.imageSmoothingEnabled = true;

    const map = ZONE_MAPS[zone];
    const isWinter = season === 'inverno';

    // 1. Continuous sunlit painterly meadow, cavern floor, or coastal base (zero tile seams!)
    const bgGrad = ctx.createLinearGradient(0, 0, worldW, worldH);
    if (zone === 'mine') {
      bgGrad.addColorStop(0, '#5a4d45');
      bgGrad.addColorStop(0.5, '#473c36');
      bgGrad.addColorStop(1, '#352c27');
    } else if (season === 'primavera') {
      bgGrad.addColorStop(0, '#78be56');
      bgGrad.addColorStop(0.5, '#60a944');
      bgGrad.addColorStop(1, '#4c9036');
    } else if (season === 'verao') {
      bgGrad.addColorStop(0, '#5bb047');
      bgGrad.addColorStop(0.5, '#459838');
      bgGrad.addColorStop(1, '#347d2c');
    } else if (season === 'outono') {
      bgGrad.addColorStop(0, '#cfa64e');
      bgGrad.addColorStop(0.5, '#b68a38');
      bgGrad.addColorStop(1, '#986d28');
    } else {
      bgGrad.addColorStop(0, '#e8f2f9');
      bgGrad.addColorStop(0.5, '#d5e4f0');
      bgGrad.addColorStop(1, '#c0d4e5');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, worldW, worldH);

    // 1b. Golden Beach Sand Shore (rows 4..14) when in Praia do Rio Claro
    if (zone === 'beach') {
      const sandGrad = ctx.createLinearGradient(0, 4 * RENDER_TILE, 0, 14.5 * RENDER_TILE);
      if (isWinter) {
        sandGrad.addColorStop(0, '#e6dcc8');
        sandGrad.addColorStop(0.6, '#d9cbb0');
        sandGrad.addColorStop(1, '#bfb095');
      } else {
        sandGrad.addColorStop(0, '#f5dd9f');
        sandGrad.addColorStop(0.65, '#e8c47a');
        sandGrad.addColorStop(1, '#cfa45c');
      }
      ctx.fillStyle = sandGrad;
      ctx.fillRect(0, 4 * RENDER_TILE - 8, worldW, 11 * RENDER_TILE);

      // Soft scalloped grass-to-sand dune transition ridge along row 4
      ctx.fillStyle = isWinter ? '#d8e6f0' : season === 'outono' ? '#bf9540' : '#5ea844';
      for (let x = 0; x < worldW; x += 64) {
        ctx.beginPath();
        ctx.ellipse(x + 32, 4 * RENDER_TILE - 6, 44, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Gentle wind-swept sand ripples & scattered tiny seashells
      ctx.strokeStyle = 'rgba(175, 130, 62, 0.22)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 65; i++) {
        const sx = seededRand(i * 19 + 4) * (worldW - 60) + 30;
        const sy = (4.4 + seededRand(i * 23 + 7) * 8.8) * RENDER_TILE;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + 18, sy - 3, sx + 36, sy);
        ctx.stroke();
      }
    }

    // 2. Watercolor sunlit & dappled shade patches across the valley
    for (let i = 0; i < 120; i++) {
      const rx = seededRand(i * 3.1 + 1) * worldW;
      const ry = seededRand(i * 7.3 + 2) * worldH;
      const rad = 36 + seededRand(i * 11.7 + 3) * 76;
      const g = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
      g.addColorStop(
        0,
        zone === 'mine'
          ? i % 2 === 0
            ? 'rgba(130,108,92,0.16)'
            : 'rgba(18,12,10,0.22)'
          : isWinter
          ? 'rgba(255,255,255,0.24)'
          : i % 2 === 0
          ? 'rgba(255,248,185,0.13)'
          : 'rgba(26,68,18,0.10)'
      );
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Seamless organic packed-earth & cobblestone pathways (layered union, no grid edges!)
    const isPathTile = (tx: number, ty: number) => {
      if (tx < 0 || tx >= MAP_COLS || ty < 0 || ty >= MAP_ROWS) return false;
      const t = map.tiles[ty][tx];
      return t === 'path' || t.startsWith('portal_');
    };

    const paintSeamlessPathUnion = (pad: number, radius: number) => {
      for (let ty = 0; ty < MAP_ROWS; ty++) {
        for (let tx = 0; tx < MAP_COLS; tx++) {
          if (!isPathTile(tx, ty)) continue;
          const px = tx * RENDER_TILE;
          const py = ty * RENDER_TILE;
          roundRectPath(ctx, px - pad, py - pad, RENDER_TILE + pad * 2, RENDER_TILE + pad * 2, radius);
          ctx.fill();
          if (isPathTile(tx + 1, ty)) {
            ctx.fillRect(px + RENDER_TILE * 0.5, py - pad, RENDER_TILE, RENDER_TILE + pad * 2);
          }
          if (isPathTile(tx, ty + 1)) {
            ctx.fillRect(px - pad, py + RENDER_TILE * 0.5, RENDER_TILE + pad * 2, RENDER_TILE);
          }
          if (isPathTile(tx + 1, ty) && isPathTile(tx, ty + 1) && isPathTile(tx + 1, ty + 1)) {
            ctx.fillRect(px + RENDER_TILE * 0.5, py + RENDER_TILE * 0.5, RENDER_TILE, RENDER_TILE);
          }
        }
      }
    };

    // 3a. Soft dark-earth verge / grass transition shadow around roads
    ctx.fillStyle = isWinter ? 'rgba(135, 148, 160, 0.40)' : 'rgba(92, 68, 36, 0.30)';
    paintSeamlessPathUnion(4, 16);

    // 3b. Unified warm sunlit earth road surface (global gradient so adjacent tiles blend invisibly!)
    const roadGrad = ctx.createLinearGradient(0, 0, worldW, worldH);
    if (isWinter) {
      roadGrad.addColorStop(0, '#dad0c0');
      roadGrad.addColorStop(0.5, '#cdc1af');
      roadGrad.addColorStop(1, '#bfb19d');
    } else {
      roadGrad.addColorStop(0, '#e3c594');
      roadGrad.addColorStop(0.5, '#d6b47e');
      roadGrad.addColorStop(1, '#c7a26a');
    }
    ctx.fillStyle = roadGrad;
    paintSeamlessPathUnion(1, 13);

    // 3c. Natural soft earth mottling & smooth worn flagstones on paths
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (!isPathTile(tx, ty)) continue;
        const px = tx * RENDER_TILE;
        const py = ty * RENDER_TILE;
        const seed = tx * 31 + ty * 97;

        // Subtle lighter wheel-worn sand center
        ctx.fillStyle = isWinter ? 'rgba(255,255,255,0.16)' : 'rgba(255,242,208,0.18)';
        ctx.beginPath();
        ctx.ellipse(
          px + 18 + seededRand(seed + 1) * 12,
          py + 18 + seededRand(seed + 2) * 12,
          15 + seededRand(seed + 3) * 8,
          10 + seededRand(seed + 4) * 6,
          seededRand(seed + 5),
          0,
          Math.PI * 2
        );
        ctx.fill();

        // Rounded river flagstones with warm top-left highlight & bottom shade
        const stoneCount = zone === 'village' ? 3 : 2;
        for (let s = 0; s < stoneCount; s++) {
          const sx = px + 9 + seededRand(seed + s * 13 + 7) * 30;
          const sy = py + 9 + seededRand(seed + s * 17 + 9) * 30;
          const rx = zone === 'village' ? 6.5 + seededRand(seed + s * 19) * 4.5 : 4.2 + seededRand(seed + s * 19) * 3.5;
          const ry = rx * (0.62 + seededRand(seed + s * 23) * 0.22);
          const rot = (seededRand(seed + s * 29) - 0.5) * 0.7;

          ctx.fillStyle = isWinter ? 'rgba(120,115,108,0.28)' : 'rgba(130,96,58,0.25)';
          ctx.beginPath();
          ctx.ellipse(sx + 0.8, sy + 1.2, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = zone === 'village'
            ? isWinter ? 'rgba(225,222,216,0.52)' : 'rgba(218,204,182,0.48)'
            : isWinter ? 'rgba(195,186,174,0.34)' : 'rgba(196,162,118,0.36)';
          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'rgba(255,250,238,0.26)';
          ctx.beginPath();
          ctx.ellipse(sx - rx * 0.22, sy - ry * 0.22, rx * 0.5, ry * 0.4, rot, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 4. Unified continuous loamy farmland field (160 fertile plots: cols 3..18, rows 8..17!)
    if (zone === 'farm') {
      const fx = 3 * RENDER_TILE;
      const fy = 8 * RENDER_TILE;
      const fw = 16 * RENDER_TILE;
      const fh = 10 * RENDER_TILE;

      // Soft organic earthen embankment shadow
      ctx.fillStyle = isWinter ? 'rgba(120, 145, 165, 0.35)' : 'rgba(72, 50, 22, 0.28)';
      roundRectPath(ctx, fx - 5, fy - 4, fw + 10, fh + 10, 18);
      ctx.fill();

      // Continuous rich topsoil clearing gradient
      const fieldGrad = ctx.createLinearGradient(fx, fy, fx + fw, fy + fh);
      if (isWinter) {
        fieldGrad.addColorStop(0, '#d2dfe9');
        fieldGrad.addColorStop(1, '#bcccd9');
      } else {
        fieldGrad.addColorStop(0, '#c69d67');
        fieldGrad.addColorStop(0.5, '#b88d58');
        fieldGrad.addColorStop(1, '#a97e4a');
      }
      ctx.fillStyle = fieldGrad;
      roundRectPath(ctx, fx - 1, fy - 1, fw + 2, fh + 2, 14);
      ctx.fill();

      // Soft watercolor earth mottling & tiny topsoil clods across the entire field
      for (let i = 0; i < 90; i++) {
        const mx = fx + 12 + seededRand(i * 17 + 4) * (fw - 24);
        const my = fy + 12 + seededRand(i * 23 + 8) * (fh - 24);
        const mr = 14 + seededRand(i * 31) * 30;
        const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, i % 2 === 0 ? 'rgba(92, 58, 24, 0.11)' : 'rgba(245, 222, 178, 0.10)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Very delicate subtle plot guide speckles (feels natural, keeps 160-plot farming readable!)
      ctx.fillStyle = isWinter ? 'rgba(130,152,172,0.25)' : 'rgba(98,64,28,0.20)';
      for (let ty = 8; ty <= 17; ty++) {
        for (let tx = 3; tx <= 18; tx++) {
          const seed = tx * 41 + ty * 83;
          for (let d = 0; d < 3; d++) {
            const dx = tx * RENDER_TILE + 8 + seededRand(seed + d * 11) * 32;
            const dy = ty * RENDER_TILE + 8 + seededRand(seed + d * 19) * 32;
            ctx.beginPath();
            ctx.ellipse(dx, dy, 2.1, 1.2, seededRand(seed + d) * 2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Rustic timber edging trim around the field
      ctx.strokeStyle = isWinter ? 'rgba(145,165,180,0.5)' : 'rgba(105,68,32,0.38)';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, fx - 1, fy - 1, fw + 2, fh + 2, 14);
      ctx.stroke();
    }

    // 5. Lush curved grass tufts, clover patches & botanical wildflowers on grass tiles
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (map.tiles[ty][tx] !== 'grass') continue;
        const px = tx * RENDER_TILE;
        const py = ty * RENDER_TILE;
        const seed = tx * 31 + ty * 97;

        // Multi-blade curved grass tuft
        if (seededRand(seed + 1) < 0.65) {
          const gx = px + 10 + seededRand(seed + 2) * 28;
          const gy = py + 18 + seededRand(seed + 3) * 22;
          ctx.strokeStyle = isWinter ? 'rgba(155,180,202,0.45)' : 'rgba(34,82,24,0.42)';
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx - 3, gy - 6, gx - 6, gy - 8);
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + 0.5, gy - 8, gx + 1.5, gy - 11);
          ctx.moveTo(gx, gy);
          ctx.quadraticCurveTo(gx + 4, gy - 6, gx + 6.5, gy - 8);
          ctx.stroke();

          if (!isWinter) {
            ctx.strokeStyle = 'rgba(158, 224, 102, 0.35)';
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(gx + 1, gy - 1);
            ctx.quadraticCurveTo(gx + 1.5, gy - 7, gx + 2, gy - 10);
            ctx.stroke();
          }
        }

        // Botanical wildflower cluster
        if (seededRand(seed + 5) < 0.28 && !isWinter) {
          const fx = px + 11 + seededRand(seed + 6) * 26;
          const fy = py + 12 + seededRand(seed + 7) * 24;
          const petalColor =
            season === 'primavera'
              ? seededRand(seed + 8) > 0.45
                ? '#ffd1e3'
                : '#fff9c4'
              : season === 'verao'
              ? '#ffeb70'
              : '#e0722b';
          // Small green leaves underneath
          ctx.fillStyle = '#3c8533';
          ctx.beginPath();
          ctx.ellipse(fx - 3.5, fy + 2.5, 3.2, 1.6, -0.4, 0, Math.PI * 2);
          ctx.ellipse(fx + 3.5, fy + 2.5, 3.2, 1.6, 0.4, 0, Math.PI * 2);
          ctx.fill();
          // Petals
          ctx.fillStyle = petalColor;
          for (let k = 0; k < 5; k++) {
            const a = (Math.PI * 2 * k) / 5;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 1.85, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#f2b830';
          ctx.beginPath();
          ctx.arc(fx, fy, 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 5b. v0.3.0 terrain texture variation (cached, zero per-frame cost):
    // meadow patchwork, dirt speckles and worn path edges.
    if (zone !== 'mine') {
      for (let i = 0; i < 260; i++) {
        const px = seededRand(i * 13.7 + zone.length) * worldW;
        const py = seededRand(i * 17.3 + 5) * worldH;
        const rx = 14 + seededRand(i * 7.1) * 34;
        ctx.fillStyle = isWinter
          ? i % 2 === 0
            ? 'rgba(255,255,255,0.10)'
            : 'rgba(150,175,200,0.10)'
          : season === 'outono'
            ? i % 2 === 0
              ? 'rgba(255,214,120,0.10)'
              : 'rgba(122,78,24,0.10)'
            : i % 2 === 0
              ? 'rgba(214,255,160,0.09)'
              : 'rgba(24,84,28,0.10)';
        ctx.beginPath();
        ctx.ellipse(px, py, rx, rx * 0.42, seededRand(i * 3.3) * 0.8 - 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Dirt noise + tiny stones scattered on and around paths
      for (let ty = 0; ty < MAP_ROWS; ty++) {
        for (let tx = 0; tx < MAP_COLS; tx++) {
          if (!isPathTile(tx, ty)) continue;
          const seed = tx * 57 + ty * 131;
          for (let k = 0; k < 5; k++) {
            const sx = tx * RENDER_TILE + 4 + seededRand(seed + k * 11) * 40;
            const sy = ty * RENDER_TILE + 4 + seededRand(seed + k * 17) * 40;
            ctx.fillStyle =
              k % 2 === 0 ? 'rgba(110,78,42,0.20)' : 'rgba(255,240,205,0.20)';
            ctx.beginPath();
            ctx.ellipse(sx, sy, 1.6 + seededRand(seed + k) * 2.4, 1.2 + seededRand(seed + k * 3) * 1.6, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          // Worn darker edge where path meets grass (path-edge definition)
          ctx.fillStyle = isWinter ? 'rgba(120,130,145,0.18)' : 'rgba(96,66,32,0.16)';
          if (!isPathTile(tx, ty - 1)) ctx.fillRect(tx * RENDER_TILE, ty * RENDER_TILE, RENDER_TILE, 3);
          if (!isPathTile(tx, ty + 1)) ctx.fillRect(tx * RENDER_TILE, ty * RENDER_TILE + RENDER_TILE - 3, RENDER_TILE, 3);
          if (!isPathTile(tx - 1, ty)) ctx.fillRect(tx * RENDER_TILE, ty * RENDER_TILE, 3, RENDER_TILE);
          if (!isPathTile(tx + 1, ty)) ctx.fillRect(tx * RENDER_TILE + RENDER_TILE - 3, ty * RENDER_TILE, 3, RENDER_TILE);
        }
      }
    }

    // 6. Seamless Natural Water Basins, Crystal Pool, Ocean & Hot Spring
    this.drawSeamlessWaterBase(ctx, zone, season, river);

    // 6b. Wooden Fishing Piers extending over water
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (map.tiles[ty][tx] === 'pier') {
          this.drawWoodenPierTile(ctx, tx * RENDER_TILE, ty * RENDER_TILE);
        }
      }
    }

    // 7. Hand-Painted Wooden Fences & Sculpted Cave Walls
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        const t = map.tiles[ty][tx];
        if (t === 'fence') {
          this.drawPaintedFence(ctx, tx * RENDER_TILE, ty * RENDER_TILE);
        } else if (t === 'cave_wall') {
          this.drawCaveWallBlock(ctx, tx * RENDER_TILE, ty * RENDER_TILE, tx * 29 + ty * 61);
        }
      }
    }

    // 8. Detailed Illustrated Architecture across all 5 zones
    this.drawZoneStructuresStatic(ctx, zone, season, isNight);

    // 9. Lush Overlapping Botanical Forest Border (natural varied trees)
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (map.tiles[ty][tx] === 'tree') {
          this.drawBotanicalTree(ctx, tx * RENDER_TILE, ty * RENDER_TILE, season, tx * 19 + ty * 47);
        }
      }
    }

    this.terrainCache = off;
    this.terrainCacheKey = key;
    return off;
  }

  private drawWoodenPierTile(ctx: CanvasRenderingContext2D, px: number, py: number): void {
    // Timber support shadow in water
    ctx.fillStyle = 'rgba(14, 34, 48, 0.35)';
    ctx.fillRect(px + 2, py + 4, RENDER_TILE - 4, RENDER_TILE + 4);
    // Plank deck
    const deckGrad = ctx.createLinearGradient(px, py, px + RENDER_TILE, py);
    deckGrad.addColorStop(0, '#c68a4d');
    deckGrad.addColorStop(0.5, '#b2753c');
    deckGrad.addColorStop(1, '#945c2a');
    ctx.fillStyle = deckGrad;
    ctx.fillRect(px, py, RENDER_TILE, RENDER_TILE);
    // Horizontal plank seams & nail dots
    ctx.strokeStyle = '#5e3615';
    ctx.lineWidth = 1.4;
    for (let y = py + 8; y < py + RENDER_TILE; y += 12) {
      ctx.beginPath();
      ctx.moveTo(px, y);
      ctx.lineTo(px + RENDER_TILE, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#47270d';
    ctx.fillRect(px + 3, py + 3, 4, 4);
    ctx.fillRect(px + RENDER_TILE - 7, py + 3, 4, 4);
    ctx.fillRect(px + 3, py + RENDER_TILE - 7, 4, 4);
    ctx.fillRect(px + RENDER_TILE - 7, py + RENDER_TILE - 7, 4, 4);
  }

  private drawCaveWallBlock(ctx: CanvasRenderingContext2D, px: number, py: number, seed: number): void {
    // Rocky subterranean cliff face
    const g = ctx.createLinearGradient(px, py, px, py + RENDER_TILE);
    g.addColorStop(0, '#5a504b');
    g.addColorStop(0.45, '#3b3330');
    g.addColorStop(1, '#221c1a');
    ctx.fillStyle = g;
    roundRectPath(ctx, px - 2, py - 2, RENDER_TILE + 4, RENDER_TILE + 4, 10);
    ctx.fill();

    // Sculpted faceted rock highlight ridges
    ctx.fillStyle = 'rgba(138, 124, 114, 0.28)';
    ctx.beginPath();
    ctx.moveTo(px + 6, py + 12);
    ctx.lineTo(px + 20 + seededRand(seed) * 12, py + 5);
    ctx.lineTo(px + 42, py + 18);
    ctx.lineTo(px + 28, py + 24);
    ctx.closePath();
    ctx.fill();

    // Occasional tiny glowing crystal speck embedded in cave wall
    if (seededRand(seed + 7) > 0.78) {
      ctx.fillStyle = seededRand(seed + 9) > 0.5 ? '#7ae4ff' : '#ffd166';
      ctx.beginPath();
      ctx.arc(px + 14 + seededRand(seed + 3) * 20, py + 14 + seededRand(seed + 5) * 18, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawSeamlessWaterBase(ctx: CanvasRenderingContext2D, zone: ZoneId, season: Season, river = 1): void {
    const isWinter = season === 'inverno';

    const paintNaturalPond = (x: number, y: number, w: number, h: number, radius: number, isSpring = false) => {
      // Soft wet-earth / mossy-stone outer bank
      ctx.fillStyle = isSpring ? '#6c6a64' : isWinter ? '#9db5c7' : '#857050';
      roundRectPath(ctx, x - 7, y - 6, w + 14, h + 13, radius + 6);
      ctx.fill();

      // Inner sandy/pebbly shallow rim
      ctx.fillStyle = isSpring ? '#8d8b82' : isWinter ? '#bfd2e0' : '#bda377';
      roundRectPath(ctx, x - 3, y - 2, w + 6, h + 5, radius + 3);
      ctx.fill();

      // v0.6.0: seca do ano 2 — margem de lama rachada e água encolhida.
      const droughtInset = !isSpring && river < 0.9 ? (1 - river) * Math.min(w, h) * 0.3 : 0;
      if (droughtInset > 2) {
        ctx.fillStyle = '#c9a86a';
        roundRectPath(ctx, x, y, w, h, radius);
        ctx.fill();
        ctx.strokeStyle = 'rgba(122, 84, 40, 0.55)';
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 7; i++) {
          const cx = x + ((i * 53) % Math.max(20, w - 24)) + 12;
          const cy = y + ((i * 37) % Math.max(16, h - 18)) + 9;
          ctx.beginPath();
          ctx.moveTo(cx - 9, cy);
          ctx.lineTo(cx, cy + 4);
          ctx.lineTo(cx + 9, cy - 2);
          ctx.stroke();
        }
      }
      const wx = x + droughtInset;
      const wy = y + droughtInset * 0.8;
      const ww = Math.max(24, w - droughtInset * 2);
      const wh = Math.max(20, h - droughtInset * 1.6);

      // Continuous deep-to-shallow natural water gradient
      const cx = x + w * 0.5;
      const cy = y + h * 0.48;
      const rad = Math.max(w, h) * 0.72;
      const wGrad = ctx.createRadialGradient(cx, cy, rad * 0.12, cx, cy, rad);
      if (isSpring) {
        wGrad.addColorStop(0, '#72e3da');
        wGrad.addColorStop(0.65, '#46b5b0');
        wGrad.addColorStop(1, '#2d8485');
      } else if (isWinter) {
        wGrad.addColorStop(0, '#8cc2de');
        wGrad.addColorStop(0.65, '#68a2c4');
        wGrad.addColorStop(1, '#4f86a8');
      } else {
        wGrad.addColorStop(0, '#2a85bf');
        wGrad.addColorStop(0.62, '#3499cc');
        wGrad.addColorStop(1, '#58b8cc');
      }
      ctx.fillStyle = wGrad;
      roundRectPath(ctx, wx, wy, ww, wh, Math.max(6, radius - droughtInset * 0.4));
      ctx.fill();

      // Soft inner bank reflection & underwater stones
      ctx.strokeStyle = isSpring ? 'rgba(220,255,252,0.35)' : 'rgba(210,244,255,0.28)';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, wx + 3, wy + 3, ww - 6, wh - 6, Math.max(4, radius - 3));
      ctx.stroke();

      // Winter crystalline ice sheen reflections on frozen ponds
      if (isWinter && !isSpring) {
        ctx.save();
        ctx.strokeStyle = 'rgba(242, 250, 255, 0.55)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x + w * 0.16, y + h * 0.25);
        ctx.lineTo(x + w * 0.42, y + h * 0.16);
        ctx.moveTo(x + w * 0.54, y + h * 0.68);
        ctx.lineTo(x + w * 0.82, y + h * 0.56);
        ctx.moveTo(x + w * 0.28, y + h * 0.74);
        ctx.lineTo(x + w * 0.48, y + h * 0.64);
        ctx.stroke();
        ctx.restore();
      }

      // Decorative natural shoreline boulders & reeds
      const stonePositions = isSpring
        ? [
            [x - 4, y + 6, 11, 7],
            [x + w + 2, y + 10, 12, 8],
            [x + 12, y - 4, 14, 8],
            [x + w - 18, y - 3, 13, 8],
            [x - 2, y + h - 8, 12, 8],
            [x + w - 6, y + h - 4, 14, 9],
          ]
        : [
            [x + 8, y - 3, 9, 5],
            [x + w - 14, y + 2, 10, 6],
            [x + 6, y + h - 2, 11, 6],
            [x + w - 10, y + h - 3, 9, 5],
          ];
      for (const [sx, sy, rx, ry] of stonePositions) {
        ctx.fillStyle = '#5e605d';
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isWinter ? '#cfdce6' : '#969891';
        ctx.beginPath();
        ctx.ellipse(sx, sy, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(sx - rx * 0.25, sy - ry * 0.25, rx * 0.45, ry * 0.35, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cattails & swaying reeds along shoreline (non-winter, non-hotspring)
      if (!isSpring && !isWinter) {
        const reedSpots = [
          [x - 4, y + h * 0.35],
          [x + w + 4, y + h * 0.65],
        ];
        for (const [rx, ry] of reedSpots) {
          ctx.strokeStyle = '#337530';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rx, ry + 8);
          ctx.quadraticCurveTo(rx - 4, ry - 4, rx - 6, ry - 12);
          ctx.moveTo(rx, ry + 8);
          ctx.quadraticCurveTo(rx + 2, ry - 6, rx + 3, ry - 15);
          ctx.moveTo(rx, ry + 8);
          ctx.quadraticCurveTo(rx + 5, ry - 2, rx + 8, ry - 9);
          ctx.stroke();
          // Cattail head
          ctx.fillStyle = '#6b3e1e';
          ctx.beginPath();
          ctx.ellipse(rx + 3, ry - 11, 2.3, 4.5, 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    if (zone === 'farm') {
      // Farm Pond: cols 23..28, rows 13..18
      paintNaturalPond(23 * RENDER_TILE, 13 * RENDER_TILE, 6 * RENDER_TILE, 6 * RENDER_TILE, 28);
    } else if (zone === 'lake') {
      // Mother's Mountain Lake: cols 9..22, rows 2..9
      paintNaturalPond(9 * RENDER_TILE, 2 * RENDER_TILE, 14 * RENDER_TILE, 8 * RENDER_TILE, 38);
      // Steaming Mountain Hot Spring: cols 3..6, rows 4..7
      paintNaturalPond(3 * RENDER_TILE, 4 * RENDER_TILE, 4 * RENDER_TILE, 4 * RENDER_TILE, 30, true);
    } else if (zone === 'mine') {
      // Underground Crystal Pool: cols 3..8, rows 3..7
      paintNaturalPond(3 * RENDER_TILE, 3 * RENDER_TILE, 6 * RENDER_TILE, 5 * RENDER_TILE, 28, true);
    } else if (zone === 'beach') {
      // Mineral Ocean along southern shoreline (rows 14..21)
      const oy = 14 * RENDER_TILE;
      const oh = 8 * RENDER_TILE;
      // Wet sand tidal border
      ctx.fillStyle = isWinter ? '#a89f8e' : '#b88c48';
      ctx.fillRect(0, oy - 12, MAP_COLS * RENDER_TILE, 18);
      // Ocean depth gradient
      const oceanGrad = ctx.createLinearGradient(0, oy, 0, oy + oh);
      if (isWinter) {
        oceanGrad.addColorStop(0, '#7cc0d8');
        oceanGrad.addColorStop(0.35, '#468bb5');
        oceanGrad.addColorStop(1, '#265885');
      } else {
        oceanGrad.addColorStop(0, '#5ee0de');
        oceanGrad.addColorStop(0.28, '#28a4cc');
        oceanGrad.addColorStop(0.7, '#1d78b5');
        oceanGrad.addColorStop(1, '#14518c');
      }
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(0, oy, MAP_COLS * RENDER_TILE, oh);
    } else if (zone === 'orchard') {
      // Orchard Hills Irrigation Pond: cols 14..18, rows 16..19
      paintNaturalPond(14 * RENDER_TILE, 16 * RENDER_TILE, 5 * RENDER_TILE, 4 * RENDER_TILE, 24);
    }
  }

  private drawPaintedFence(ctx: CanvasRenderingContext2D, px: number, py: number): void {
    ctx.fillStyle = 'rgba(20, 32, 14, 0.26)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 41, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    const railGrad = ctx.createLinearGradient(px, py + 17, px, py + 35);
    railGrad.addColorStop(0, '#be8449');
    railGrad.addColorStop(1, '#7a4b22');
    ctx.fillStyle = railGrad;
    roundRectPath(ctx, px - 2, py + 17, RENDER_TILE + 4, 5.5, 2.5);
    ctx.fill();
    roundRectPath(ctx, px - 2, py + 29, RENDER_TILE + 4, 5.5, 2.5);
    ctx.fill();

    for (const ox of [7, 33]) {
      const postGrad = ctx.createLinearGradient(px + ox, py + 10, px + ox + 8, py + 10);
      postGrad.addColorStop(0, '#cb9054');
      postGrad.addColorStop(0.55, '#965e2d');
      postGrad.addColorStop(1, '#663c18');
      ctx.fillStyle = postGrad;
      roundRectPath(ctx, px + ox, py + 10, 8, 31, 3);
      ctx.fill();
      ctx.strokeStyle = '#47260d';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  /**
   * Draws an organic, hand-painted botanical tree with varied proportions,
   * gnarled bark trunk, deep foliage shadow, layered leafy clusters, and sunlit crown.
   */
  private drawBotanicalTree(
    ctx: CanvasRenderingContext2D,
    px: number,
    py: number,
    season: Season,
    seed: number
  ): void {
    const jitterX = (seededRand(seed + 1) - 0.5) * 8;
    const jitterY = (seededRand(seed + 2) - 0.5) * 5;
    const scale = 0.92 + seededRand(seed + 3) * 0.2;
    const cx = px + RENDER_TILE * 0.5 + jitterX;
    const cy = py + RENDER_TILE * 0.42 + jitterY;

    // Dappled cast shadow
    ctx.fillStyle = 'rgba(18, 36, 14, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx + 3, py + 43, 21 * scale, 8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Organic bark trunk with slight flare at roots
    const trunkGrad = ctx.createLinearGradient(cx - 7, py + 20, cx + 7, py + 20);
    trunkGrad.addColorStop(0, '#855732');
    trunkGrad.addColorStop(0.55, '#5e381c');
    trunkGrad.addColorStop(1, '#3b210e');
    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, py + 20);
    ctx.quadraticCurveTo(cx - 5, py + 34, cx - 8, py + 43);
    ctx.lineTo(cx + 8, py + 43);
    ctx.quadraticCurveTo(cx + 5, py + 34, cx + 4.5, py + 20);
    ctx.closePath();
    ctx.fill();

    // Seasonal botanical palette (deep shade, rich midtone, sunlit leaf highlight, accent blossom)
    const palette =
      season === 'primavera'
        ? seededRand(seed + 9) > 0.32
          ? { deep: '#a84f73', mid: '#e588ad', light: '#ffcce0', spark: '#fff0f6' } // Cherry blossom
          : { deep: '#2b6b30', mid: '#4ca146', light: '#8cd46c', spark: '#ffe0ed' } // Lush spring green
        : season === 'verao'
        ? { deep: '#1f5928', mid: '#38853a', light: '#6fbf52', spark: '#a8e372' }
        : season === 'outono'
        ? seededRand(seed + 9) > 0.45
          ? { deep: '#8a3216', mid: '#cf5b24', light: '#f29838', spark: '#ffd266' }
          : { deep: '#8c5a18', mid: '#cc8f28', light: '#f2c444', spark: '#ffe680' }
        : { deep: '#2e525c', mid: '#4c7580', light: '#d6e8f2', spark: '#ffffff' };

    // Asymmetric natural leaf lobes
    const lobes = [
      { dx: -13, dy: 5, rx: 14, ry: 12 },
      { dx: 13, dy: 4, rx: 14, ry: 12 },
      { dx: 0, dy: 9, rx: 16, ry: 12 },
      { dx: -10, dy: -6, rx: 14, ry: 12 },
      { dx: 10, dy: -7, rx: 13, ry: 12 },
      { dx: -2, dy: -12, rx: 15, ry: 12 },
    ];

    // Layer 1: Deep underside canopy shadow
    ctx.fillStyle = palette.deep;
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const ox = (seededRand(seed + i * 5) - 0.5) * 4;
      const oy = (seededRand(seed + i * 7) - 0.5) * 3;
      ctx.beginPath();
      ctx.ellipse(
        cx + (l.dx + ox) * scale,
        cy + (l.dy + oy + 3.5) * scale,
        l.rx * scale,
        l.ry * scale,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // Layer 2: Rich painterly midtone leaf clusters
    for (let i = 0; i < lobes.length; i++) {
      const l = lobes[i];
      const lx = cx + (l.dx + (seededRand(seed + i * 5) - 0.5) * 4) * scale;
      const ly = cy + (l.dy + (seededRand(seed + i * 7) - 0.5) * 3) * scale;
      const r = l.rx * scale;
      const grad = ctx.createRadialGradient(lx - r * 0.3, ly - r * 0.3, 1.5, lx, ly, r);
      grad.addColorStop(0, palette.light);
      grad.addColorStop(0.55, palette.mid);
      grad.addColorStop(1, palette.deep);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(lx, ly, l.rx * 0.94 * scale, l.ry * 0.94 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Layer 3: Sunlit leaf / blossom brushwork highlights on top-left crown
    ctx.fillStyle = palette.spark;
    for (let i = 0; i < 7; i++) {
      const bx = cx + (-13 + seededRand(seed + i * 11) * 24) * scale;
      const by = cy + (-15 + seededRand(seed + i * 13) * 16) * scale;
      const br = (2.4 + seededRand(seed + i * 17) * 2.4) * scale;
      ctx.globalAlpha = season === 'inverno' ? 0.85 : 0.65;
      ctx.beginPath();
      ctx.ellipse(bx, by, br, br * 0.72, seededRand(seed + i) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawZoneStructuresStatic(
    ctx: CanvasRenderingContext2D,
    zone: ZoneId,
    season: Season,
    isNight: boolean
  ): void {
    const isWinter = season === 'inverno';

    const drawQuestBoard = (tx: number, ty: number) => {
      const qx = tx * RENDER_TILE;
      const qy = ty * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
      ctx.beginPath();
      ctx.ellipse(qx + 24, qy + 44, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Wooden legs
      ctx.fillStyle = '#6b3e1b';
      roundRectPath(ctx, qx + 7, qy + 20, 6, 24, 2);
      ctx.fill();
      roundRectPath(ctx, qx + 35, qy + 20, 6, 24, 2);
      ctx.fill();
      // Framed notice board
      ctx.fillStyle = '#a36530';
      roundRectPath(ctx, qx + 3, qy + 4, 42, 28, 4);
      ctx.fill();
      ctx.strokeStyle = '#47250c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#c98e4e';
      roundRectPath(ctx, qx + 7, qy + 8, 34, 20, 2);
      ctx.fill();
      // Pinned paper mission flyers
      ctx.fillStyle = '#fff9e6';
      ctx.fillRect(qx + 10, qy + 11, 11, 13);
      ctx.fillStyle = '#ffeeb8';
      ctx.fillRect(qx + 24, qy + 10, 13, 14);
      ctx.fillStyle = '#d93838';
      ctx.beginPath();
      ctx.arc(qx + 15.5, qy + 12.5, 1.8, 0, Math.PI * 2);
      ctx.arc(qx + 30.5, qy + 11.5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    };

    if (zone === 'farm') {
      // 1. Hand-Painted Farmhouse (cols 3..6, rows 2..4 -> 192x144px, door at 5,4)
      const hx = 3 * RENDER_TILE;
      const hy = 2 * RENDER_TILE;

      ctx.fillStyle = 'rgba(20, 16, 10, 0.28)';
      roundRectPath(ctx, hx + 5, hy + 132, 186, 19, 9);
      ctx.fill();

      // Stone & Brick Chimney
      const chimGrad = ctx.createLinearGradient(hx + 142, hy - 18, hx + 168, hy - 18);
      chimGrad.addColorStop(0, '#a69d92');
      chimGrad.addColorStop(0.6, '#827a71');
      chimGrad.addColorStop(1, '#5e5851');
      ctx.fillStyle = chimGrad;
      roundRectPath(ctx, hx + 142, hy - 18, 26, 44, 3);
      ctx.fill();
      ctx.strokeStyle = '#47423c';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#c2bab0';
      roundRectPath(ctx, hx + 139, hy - 20, 32, 6, 2);
      ctx.fill();
      ctx.stroke();

      // Stone foundation plinth
      ctx.fillStyle = '#8b857b';
      roundRectPath(ctx, hx + 7, hy + 130, 178, 13, 3);
      ctx.fill();

      // Warm cream stucco walls
      const wallGrad = ctx.createLinearGradient(hx, hy + 62, hx, hy + 134);
      wallGrad.addColorStop(0, '#f7e9cc');
      wallGrad.addColorStop(1, '#e0c699');
      ctx.fillStyle = wallGrad;
      roundRectPath(ctx, hx + 8, hy + 62, 176, 72, 3);
      ctx.fill();
      ctx.strokeStyle = '#663c1e';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Oak half-timber framing beams
      ctx.fillStyle = '#734522';
      ctx.fillRect(hx + 8, hy + 62, 8, 72);
      ctx.fillRect(hx + 176, hy + 62, 8, 72);
      ctx.fillRect(hx + 86, hy + 64, 6, 70);
      ctx.fillRect(hx + 8, hy + 128, 176, 5);

      // Sloped terracotta shingled roof
      const roofGrad = ctx.createLinearGradient(hx, hy + 4, hx, hy + 68);
      if (isWinter) {
        roofGrad.addColorStop(0, '#f8fcff');
        roofGrad.addColorStop(1, '#c4d8e8');
      } else {
        roofGrad.addColorStop(0, '#d4583d');
        roofGrad.addColorStop(0.55, '#b83f28');
        roofGrad.addColorStop(1, '#852918');
      }
      ctx.fillStyle = roofGrad;
      ctx.beginPath();
      ctx.moveTo(hx - 8, hy + 68);
      ctx.lineTo(hx + 16, hy + 6);
      ctx.lineTo(hx + 176, hy + 6);
      ctx.lineTo(hx + 200, hy + 68);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isWinter ? '#8ca6bc' : '#571a0f';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Overlapping roof shingle courses
      ctx.strokeStyle = isWinter ? 'rgba(130,160,185,0.35)' : 'rgba(72,20,10,0.28)';
      ctx.lineWidth = 1.4;
      for (let r = 1; r <= 4; r++) {
        const ry = hy + 6 + r * 12.5;
        ctx.beginPath();
        ctx.moveTo(hx + 12 - r * 4, ry);
        ctx.lineTo(hx + 180 + r * 4, ry);
        ctx.stroke();
        for (let sx = hx + 22 - r * 3; sx < hx + 174 + r * 3; sx += 16) {
          ctx.beginPath();
          ctx.moveTo(sx + (r % 2) * 8, ry - 12);
          ctx.lineTo(sx + (r % 2) * 8, ry);
          ctx.stroke();
        }
      }

      ctx.fillStyle = 'rgba(38, 18, 6, 0.24)';
      ctx.fillRect(hx + 8, hy + 68, 176, 9);

      if (!isWinter) {
        ctx.fillStyle = '#388234';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.ellipse(hx + 14 + (i % 2) * 5, hy + 78 + i * 9, 5, 3.2, i * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Winter snow eaves & sparkling crystal icicles hanging from farmhouse roof
        ctx.fillStyle = '#eef8ff';
        for (let ix = hx - 2; ix <= hx + 190; ix += 14) {
          ctx.beginPath();
          ctx.arc(ix + 5, hy + 68, 6.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = 'rgba(186, 232, 255, 0.9)';
        for (let ix = hx + 4; ix <= hx + 184; ix += 18) {
          const dropH = 7 + ((ix * 7) % 8);
          ctx.beginPath();
          ctx.moveTo(ix - 2.5, hy + 70);
          ctx.lineTo(ix + 2.5, hy + 70);
          ctx.lineTo(ix, hy + 70 + dropH);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Paned Cottage Window & Flowerbox
      const winGrad = ctx.createLinearGradient(hx + 28, hy + 80, hx + 68, hy + 112);
      if (isNight) {
        winGrad.addColorStop(0, '#fff0a6');
        winGrad.addColorStop(1, '#f0a030');
      } else {
        winGrad.addColorStop(0, '#b5e2f7');
        winGrad.addColorStop(1, '#5a9cc4');
      }
      ctx.fillStyle = winGrad;
      roundRectPath(ctx, hx + 28, hy + 80, 42, 32, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.moveTo(hx + 32, hy + 108);
      ctx.lineTo(hx + 48, hy + 82);
      ctx.lineTo(hx + 56, hy + 82);
      ctx.lineTo(hx + 40, hy + 108);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5c3317';
      ctx.lineWidth = 3;
      roundRectPath(ctx, hx + 28, hy + 80, 42, 32, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(hx + 49, hy + 80);
      ctx.lineTo(hx + 49, hy + 112);
      ctx.moveTo(hx + 28, hy + 96);
      ctx.lineTo(hx + 70, hy + 96);
      ctx.stroke();

      ctx.fillStyle = '#7c4822';
      roundRectPath(ctx, hx + 24, hy + 111, 50, 10, 3);
      ctx.fill();
      for (let f = 0; f < 4; f++) {
        ctx.fillStyle = '#3b8f39';
        ctx.beginPath();
        ctx.arc(hx + 32 + f * 11, hy + 110, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = f % 2 === 0 ? '#eb5271' : '#ffd55a';
        ctx.beginPath();
        ctx.arc(hx + 32 + f * 11, hy + 108, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Porch Step & Arched Door at col 5, row 4
      ctx.fillStyle = '#b5aaa0';
      roundRectPath(ctx, hx + 101, hy + 139, 46, 11, 4);
      ctx.fill();
      ctx.strokeStyle = '#756d65';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const doorGrad = ctx.createLinearGradient(hx + 106, hy + 82, hx + 142, hy + 142);
      doorGrad.addColorStop(0, '#9c5d2c');
      doorGrad.addColorStop(1, '#5e3214');
      ctx.fillStyle = doorGrad;
      ctx.beginPath();
      ctx.moveTo(hx + 106, hy + 142);
      ctx.lineTo(hx + 106, hy + 96);
      ctx.arc(hx + 124, hy + 96, 18, Math.PI, 0);
      ctx.lineTo(hx + 142, hy + 142);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(54, 26, 8, 0.45)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hx + 118, hy + 80);
      ctx.lineTo(hx + 118, hy + 142);
      ctx.moveTo(hx + 130, hy + 80);
      ctx.lineTo(hx + 130, hy + 142);
      ctx.stroke();
      ctx.strokeStyle = '#42220c';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(hx + 106, hy + 142);
      ctx.lineTo(hx + 106, hy + 96);
      ctx.arc(hx + 124, hy + 96, 18, Math.PI, 0);
      ctx.lineTo(hx + 142, hy + 142);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = '#f6cc52';
      ctx.beginPath();
      ctx.arc(hx + 135, hy + 116, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Shipping Bin (col 7, row 4)
      const sx = 7 * RENDER_TILE;
      const sy = 4 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 24, sy + 44, 21, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      const binGrad = ctx.createLinearGradient(sx + 4, sy + 10, sx + 4, sy + 42);
      binGrad.addColorStop(0, '#c88642');
      binGrad.addColorStop(1, '#824c1f');
      ctx.fillStyle = binGrad;
      roundRectPath(ctx, sx + 4, sy + 10, 40, 32, 6);
      ctx.fill();
      ctx.strokeStyle = '#47260d';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#dc9b53';
      roundRectPath(ctx, sx + 3, sy + 8, 42, 11, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5ca48';
      roundRectPath(ctx, sx + 20, sy + 17, 8, 8, 2);
      ctx.fill();

      // 2b. Farm Quest Board (col 8, row 4)
      drawQuestBoard(8, 4);

      // 2c. Stone Farm Well (col 10, row 4)
      const wlx = 10 * RENDER_TILE;
      const wly = 4 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.26)';
      ctx.beginPath();
      ctx.ellipse(wlx + 24, wly + 42, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Stone rim cylinder
      ctx.fillStyle = '#8b9299';
      roundRectPath(ctx, wlx + 6, wly + 20, 36, 22, 10);
      ctx.fill();
      ctx.strokeStyle = '#474e54';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#3ba6d6';
      ctx.beginPath();
      ctx.ellipse(wlx + 24, wly + 23, 14, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      // Well timber canopy posts & mini roof
      ctx.fillStyle = '#784720';
      ctx.fillRect(wlx + 9, wly + 3, 4.5, 22);
      ctx.fillRect(wlx + 34.5, wly + 3, 4.5, 22);
      ctx.fillStyle = isWinter ? '#e6f2fa' : '#b8482f';
      ctx.beginPath();
      ctx.moveTo(wlx + 3, wly + 9);
      ctx.lineTo(wlx + 24, wly - 6);
      ctx.lineTo(wlx + 45, wly + 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#521e12';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 2d. Artisan Workshop Bench (col 11, row 4)
      const abx = 11 * RENDER_TILE;
      const aby = 4 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
      ctx.beginPath();
      ctx.ellipse(abx + 24, aby + 43, 21, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b3e1b';
      ctx.fillRect(abx + 7, aby + 24, 6, 18);
      ctx.fillRect(abx + 35, aby + 24, 6, 18);
      const benchGrad = ctx.createLinearGradient(abx + 4, aby + 12, abx + 4, aby + 28);
      benchGrad.addColorStop(0, '#d69c5c');
      benchGrad.addColorStop(1, '#9c622b');
      ctx.fillStyle = benchGrad;
      roundRectPath(ctx, abx + 3, aby + 14, 42, 16, 4);
      ctx.fill();
      ctx.strokeStyle = '#4a260c';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      // Artisan Cheese Press & Jam Jar props on workbench
      ctx.fillStyle = '#f7d154';
      roundRectPath(ctx, abx + 9, aby + 7, 13, 10, 3);
      ctx.fill();
      ctx.strokeStyle = '#855610';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#e04f5f';
      roundRectPath(ctx, abx + 27, aby + 6, 11, 11, 3.5);
      ctx.fill();
      ctx.fillStyle = '#f5e2ba';
      ctx.fillRect(abx + 28, aby + 4, 9, 3);
    

      // 3. Expanded Chicken Coop (cols 13..16, rows 2..3 -> 192x96px)
      const cx = 13 * RENDER_TILE;
      const cy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,14,8,0.25)';
      roundRectPath(ctx, cx + 6, cy + 88, 180, 13, 6);
      ctx.fill();
      const coopWall = ctx.createLinearGradient(cx, cy + 44, cx, cy + 94);
      coopWall.addColorStop(0, '#ebd0a2');
      coopWall.addColorStop(1, '#cfa972');
      ctx.fillStyle = coopWall;
      roundRectPath(ctx, cx + 8, cy + 44, 176, 50, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(105, 64, 28, 0.25)';
      ctx.lineWidth = 1.2;
      for (let ly = cy + 54; ly < cy + 90; ly += 9) {
        ctx.beginPath();
        ctx.moveTo(cx + 9, ly);
        ctx.lineTo(cx + 183, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = '#6c4221';
      ctx.lineWidth = 2;
      roundRectPath(ctx, cx + 8, cy + 44, 176, 50, 4);
      ctx.stroke();
      const coopRoof = ctx.createLinearGradient(cx, cy + 6, cx, cy + 48);
      coopRoof.addColorStop(0, isWinter ? '#f0f7fc' : '#da843a');
      coopRoof.addColorStop(1, isWinter ? '#c3d8e8' : '#964c1a');
      ctx.fillStyle = coopRoof;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy + 48);
      ctx.lineTo(cx + 18, cy + 8);
      ctx.lineTo(cx + 174, cy + 8);
      ctx.lineTo(cx + 194, cy + 48);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5c2c0e';
      ctx.stroke();
      ctx.fillStyle = '#4a2811';
      roundRectPath(ctx, cx + 80, cy + 62, 32, 32, 10);
      ctx.fill();
      ctx.fillStyle = '#ba8146';
      roundRectPath(ctx, cx + 85, cy + 90, 22, 8, 2);
      ctx.fill();

      // 4. Grand Red Cow & Sheep Barn (cols 18..22, rows 2..3 -> 240x96px)
      const bx = 18 * RENDER_TILE;
      const by = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,14,8,0.28)';
      roundRectPath(ctx, bx + 6, by + 88, 228, 13, 6);
      ctx.fill();
      const barnWall = ctx.createLinearGradient(bx, by + 42, bx, by + 94);
      barnWall.addColorStop(0, '#cc4839');
      barnWall.addColorStop(1, '#962b20');
      ctx.fillStyle = barnWall;
      roundRectPath(ctx, bx + 8, by + 42, 224, 52, 4);
      ctx.fill();
      ctx.strokeStyle = 'rgba(72, 18, 12, 0.25)';
      ctx.lineWidth = 1.2;
      for (let lx = bx + 20; lx < bx + 228; lx += 12) {
        ctx.beginPath();
        ctx.moveTo(lx, by + 44);
        ctx.lineTo(lx, by + 94);
        ctx.stroke();
      }
      ctx.strokeStyle = '#5a1a13';
      ctx.lineWidth = 2;
      roundRectPath(ctx, bx + 8, by + 42, 224, 52, 4);
      ctx.stroke();

      const barnRoof = ctx.createLinearGradient(bx, by, bx, by + 46);
      barnRoof.addColorStop(0, isWinter ? '#f4f9fd' : '#ac3629');
      barnRoof.addColorStop(1, isWinter ? '#bfd5e6' : '#6c1d15');
      ctx.fillStyle = barnRoof;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by + 46);
      ctx.lineTo(bx + 24, by + 2);
      ctx.lineTo(bx + 216, by + 2);
      ctx.lineTo(bx + 244, by + 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#4a1510';
      ctx.stroke();

      // Hayloft window
      ctx.fillStyle = '#4a2611';
      roundRectPath(ctx, bx + 106, by + 15, 28, 22, 4);
      ctx.fill();
      ctx.strokeStyle = '#f8f0df';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e5b842';
      ctx.beginPath();
      ctx.ellipse(bx + 120, by + 34, 11, 5, 0, Math.PI, 0);
      ctx.fill();

      // White X-braced double barn doors
      ctx.fillStyle = '#f8f0df';
      roundRectPath(ctx, bx + 90, by + 50, 60, 44, 3);
      ctx.fill();
      ctx.fillStyle = '#8b3e2b';
      ctx.fillRect(bx + 95, by + 55, 23, 39);
      ctx.fillRect(bx + 122, by + 55, 23, 39);
      ctx.strokeStyle = '#f8f0df';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx + 95, by + 55);
      ctx.lineTo(bx + 118, by + 94);
      ctx.moveTo(bx + 118, by + 55);
      ctx.lineTo(bx + 95, by + 94);
      ctx.moveTo(bx + 122, by + 55);
      ctx.lineTo(bx + 145, by + 94);
      ctx.moveTo(bx + 145, by + 55);
      ctx.lineTo(bx + 122, by + 94);
      ctx.stroke();

      // 5. Iconic Farm Windmill & Silo Tower (cols 25..27, rows 2..4 -> 144x144px)
      const wx = 25 * RENDER_TILE;
      const wy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,14,8,0.28)';
      ctx.beginPath();
      ctx.ellipse(wx + 72, wy + 136, 56, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      // Copper Grain Silo cylinder on right
      const siloGrad = ctx.createLinearGradient(wx + 94, wy + 28, wx + 134, wy + 28);
      siloGrad.addColorStop(0, '#e3ceb0');
      siloGrad.addColorStop(0.55, '#c4ab88');
      siloGrad.addColorStop(1, '#947c5c');
      ctx.fillStyle = siloGrad;
      roundRectPath(ctx, wx + 94, wy + 34, 40, 102, 8);
      ctx.fill();
      ctx.strokeStyle = '#5c462b';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = isWinter ? '#e6f2fa' : '#4a8572';
      ctx.beginPath();
      ctx.arc(wx + 114, wy + 38, 20, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main Tapered Stone & Stucco Windmill Tower
      const millGrad = ctx.createLinearGradient(wx + 24, wy + 16, wx + 100, wy + 16);
      millGrad.addColorStop(0, '#f5ead6');
      millGrad.addColorStop(0.65, '#dbcaa8');
      millGrad.addColorStop(1, '#b59f7a');
      ctx.fillStyle = millGrad;
      ctx.beginPath();
      ctx.moveTo(wx + 22, wy + 138);
      ctx.lineTo(wx + 36, wy + 24);
      ctx.lineTo(wx + 88, wy + 24);
      ctx.lineTo(wx + 102, wy + 138);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5c3f21';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Conical windmill cap roof
      ctx.fillStyle = isWinter ? '#f0f7fc' : '#b8422b';
      ctx.beginPath();
      ctx.moveTo(wx + 28, wy + 28);
      ctx.lineTo(wx + 62, wy - 12);
      ctx.lineTo(wx + 96, wy + 28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Arched mill door
      ctx.fillStyle = '#6b3e1b';
      roundRectPath(ctx, wx + 49, wy + 104, 26, 34, 8);
      ctx.fill();
      ctx.strokeStyle = '#3d200c';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    if (zone === 'village') {
      // 1. Helena's Clinic (cols 3..6, rows 2..4)
      const hx = 3 * RENDER_TILE;
      const hy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,16,10,0.22)';
      roundRectPath(ctx, hx + 6, hy + 134, 180, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#f6f2e8';
      roundRectPath(ctx, hx + 8, hy + 62, 176, 80, 4);
      ctx.fill();
      ctx.strokeStyle = '#5f6f7d';
      ctx.lineWidth = 2;
      ctx.stroke();
      const clinicRoof = ctx.createLinearGradient(hx, hy + 6, hx, hy + 66);
      clinicRoof.addColorStop(0, isWinter ? '#eef6fc' : '#5b8fb0');
      clinicRoof.addColorStop(1, isWinter ? '#bfd5e6' : '#38607a');
      ctx.fillStyle = clinicRoof;
      ctx.beginPath();
      ctx.moveTo(hx - 6, hy + 66);
      ctx.lineTo(hx + 16, hy + 8);
      ctx.lineTo(hx + 176, hy + 8);
      ctx.lineTo(hx + 198, hy + 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#d94848';
      roundRectPath(ctx, hx + 86, hy + 74, 20, 7, 2);
      ctx.fill();
      roundRectPath(ctx, hx + 92.5, hy + 67.5, 7, 20, 2);
      ctx.fill();
      ctx.fillStyle = '#6f4828';
      roundRectPath(ctx, hx + 80, hy + 98, 32, 44, 6);
      ctx.fill();

      // Village Quest Board (col 8, row 4)
      drawQuestBoard(8, 4);

      // 2. Jorge's General Store (cols 10..14, rows 2..4, counter at 12,4)
      const sx = 10 * RENDER_TILE;
      const sy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,16,10,0.24)';
      roundRectPath(ctx, sx + 6, sy + 134, 228, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#f6e6c8';
      roundRectPath(ctx, sx + 8, sy + 60, 224, 82, 5);
      ctx.fill();
      ctx.strokeStyle = '#633c1e';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      const shopRoof = ctx.createLinearGradient(sx, sy + 4, sx, sy + 64);
      shopRoof.addColorStop(0, isWinter ? '#f0f7fc' : '#4a9454');
      shopRoof.addColorStop(1, isWinter ? '#c0d6e6' : '#2e6936');
      ctx.fillStyle = shopRoof;
      ctx.beginPath();
      ctx.moveTo(sx - 6, sy + 64);
      ctx.lineTo(sx + 16, sy + 6);
      ctx.lineTo(sx + 224, sy + 6);
      ctx.lineTo(sx + 246, sy + 64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(42, 24, 10, 0.2)';
      ctx.fillRect(sx + 14, sy + 82, 212, 6);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d9534f' : '#fffaf0';
        roundRectPath(ctx, sx + 14 + i * 26.5, sy + 62, 26.5, 22, 6);
        ctx.fill();
      }
      const cntGrad = ctx.createLinearGradient(sx + 80, sy + 110, sx + 80, sy + 142);
      cntGrad.addColorStop(0, '#c98846');
      cntGrad.addColorStop(1, '#7d4920');
      ctx.fillStyle = cntGrad;
      roundRectPath(ctx, sx + 78, sy + 110, 84, 34, 6);
      ctx.fill();
      ctx.strokeStyle = '#47250c';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#9e632f';
      roundRectPath(ctx, sx + 22, sy + 114, 36, 24, 5);
      ctx.fill();
      roundRectPath(ctx, sx + 182, sy + 114, 36, 24, 5);
      ctx.fill();
      for (let k = 0; k < 3; k++) {
        ctx.fillStyle = '#e54242';
        ctx.beginPath();
        ctx.arc(sx + 30 + k * 10, sy + 115, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5c73d';
        ctx.beginPath();
        ctx.arc(sx + 190 + k * 10, sy + 115, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Ana Clara's Cozy Village Inn (cols 17..21, rows 2..4)
      const ix = 17 * RENDER_TILE;
      const iy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,16,10,0.24)';
      roundRectPath(ctx, ix + 6, iy + 134, 228, 14, 7);
      ctx.fill();
      ctx.fillStyle = '#f5dfba';
      roundRectPath(ctx, ix + 8, iy + 60, 224, 82, 5);
      ctx.fill();
      ctx.strokeStyle = '#663c1d';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      const innRoof = ctx.createLinearGradient(ix, iy + 4, ix, iy + 64);
      innRoof.addColorStop(0, isWinter ? '#f0f7fc' : '#d67e36');
      innRoof.addColorStop(1, isWinter ? '#c0d6e6' : '#8f4716');
      ctx.fillStyle = innRoof;
      ctx.beginPath();
      ctx.moveTo(ix - 6, iy + 64);
      ctx.lineTo(ix + 16, iy + 6);
      ctx.lineTo(ix + 224, iy + 6);
      ctx.lineTo(ix + 246, iy + 64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Warm inn windows & wooden sign
      ctx.fillStyle = isNight ? '#ffe380' : '#a8dbf5';
      roundRectPath(ctx, ix + 28, iy + 82, 44, 28, 4);
      ctx.fill();
      roundRectPath(ctx, ix + 168, iy + 82, 44, 28, 4);
      ctx.fill();
      ctx.strokeStyle = '#5c3317';
      ctx.lineWidth = 2.2;
      roundRectPath(ctx, ix + 28, iy + 82, 44, 28, 4);
      ctx.stroke();
      roundRectPath(ctx, ix + 168, iy + 82, 44, 28, 4);
      ctx.stroke();
      ctx.fillStyle = '#73421e';
      roundRectPath(ctx, ix + 100, iy + 96, 40, 46, 8);
      ctx.fill();
      ctx.stroke();
      // Hanging Inn plaque
      ctx.fillStyle = '#fff3cf';
      roundRectPath(ctx, ix + 88, iy + 68, 64, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#6b3e1b';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.font = '800 10px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5c2f10';
      ctx.fillText('POUSADA', ix + 120, iy + 80.5);

      // 4. Firmino's Blacksmith Forge (cols 26..29, rows 2..4, counter at 28,4)
      const fx = 26 * RENDER_TILE;
      const fy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,16,10,0.28)';
      roundRectPath(ctx, fx + 6, fy + 134, 180, 14, 7);
      ctx.fill();
      // Forge stone chimney
      ctx.fillStyle = '#635c56';
      roundRectPath(ctx, fx + 136, fy - 16, 26, 42, 3);
      ctx.fill();
      ctx.strokeStyle = '#38332f';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Stone walls
      const forgeWall = ctx.createLinearGradient(fx, fy + 62, fx, fy + 142);
      forgeWall.addColorStop(0, '#9e978e');
      forgeWall.addColorStop(1, '#706a63');
      ctx.fillStyle = forgeWall;
      roundRectPath(ctx, fx + 8, fy + 62, 176, 80, 4);
      ctx.fill();
      ctx.strokeStyle = '#3d3935';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Slate roof
      const forgeRoof = ctx.createLinearGradient(fx, fy + 6, fx, fy + 66);
      forgeRoof.addColorStop(0, isWinter ? '#e8f3fa' : '#586370');
      forgeRoof.addColorStop(1, isWinter ? '#b6cddf' : '#323a42');
      ctx.fillStyle = forgeRoof;
      ctx.beginPath();
      ctx.moveTo(fx - 6, fy + 66);
      ctx.lineTo(fx + 14, fy + 8);
      ctx.lineTo(fx + 178, fy + 8);
      ctx.lineTo(fx + 198, fy + 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing furnace hearth window
      const hearthGrad = ctx.createRadialGradient(fx + 48, fy + 104, 4, fx + 48, fy + 104, 24);
      hearthGrad.addColorStop(0, '#fff29c');
      hearthGrad.addColorStop(0.6, '#f27829');
      hearthGrad.addColorStop(1, '#782210');
      ctx.fillStyle = hearthGrad;
      roundRectPath(ctx, fx + 26, fy + 88, 44, 34, 14);
      ctx.fill();
      ctx.strokeStyle = '#3b332e';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Blacksmith Anvil & Counter at col 28, row 4
      ctx.fillStyle = '#8f592c';
      roundRectPath(ctx, fx + 92, fy + 112, 74, 30, 5);
      ctx.fill();
      ctx.strokeStyle = '#47250c';
      ctx.stroke();
      // Iron anvil silhouette
      ctx.fillStyle = '#42474d';
      roundRectPath(ctx, fx + 112, fy + 100, 32, 12, 3);
      ctx.fill();
      ctx.fillRect(fx + 120, fy + 110, 16, 8);

      // 5. Grand Sculpted Tiered Stone Fountain base (cols 15..16, rows 11..12)
      const fcx = 16 * RENDER_TILE;
      const fcy = 12 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,18,14,0.22)';
      ctx.beginPath();
      ctx.ellipse(fcx, fcy + 6, 48, 40, 0, 0, Math.PI * 2);
      ctx.fill();
      const rimGrad = ctx.createLinearGradient(fcx - 44, fcy - 40, fcx + 44, fcy + 40);
      rimGrad.addColorStop(0, '#d6dce0');
      rimGrad.addColorStop(1, '#858e96');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 46, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c6369';
      ctx.lineWidth = 2;
      ctx.stroke();
      const basinGrad = ctx.createRadialGradient(fcx, fcy - 4, 6, fcx, fcy, 38);
      basinGrad.addColorStop(0, '#72cff2');
      basinGrad.addColorStop(1, '#2b7db0');
      ctx.fillStyle = basinGrad;
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 38, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c2c9cf';
      ctx.beginPath();
      ctx.arc(fcx, fcy - 4, 12, 0, Math.PI * 2);
      ctx.fill();

      // 6. Marina's Library & Valley Museum (cols 2..5, rows 15..17, counter at 4,17)
      const lx = 2 * RENDER_TILE;
      const ly = 15 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 16, 10, 0.24)';
      roundRectPath(ctx, lx + 6, ly + 132, 180, 16, 8);
      ctx.fill();
      const libWall = ctx.createLinearGradient(lx, ly + 58, lx, ly + 138);
      libWall.addColorStop(0, '#f4ebd8');
      libWall.addColorStop(1, '#d9cbb0');
      ctx.fillStyle = libWall;
      roundRectPath(ctx, lx + 8, ly + 58, 176, 80, 5);
      ctx.fill();
      ctx.strokeStyle = '#4e485c';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      const libRoof = ctx.createLinearGradient(lx, ly + 4, lx, ly + 62);
      libRoof.addColorStop(0, isWinter ? '#eef6fc' : '#65599e');
      libRoof.addColorStop(1, isWinter ? '#bfd5e6' : '#3d346b');
      ctx.fillStyle = libRoof;
      ctx.beginPath();
      ctx.moveTo(lx - 6, ly + 62);
      ctx.lineTo(lx + 16, ly + 8);
      ctx.lineTo(lx + 176, ly + 8);
      ctx.lineTo(lx + 198, ly + 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Library arched windows & bookish sign
      ctx.fillStyle = isNight ? '#ffe68c' : '#b2dcf5';
      roundRectPath(ctx, lx + 24, ly + 82, 38, 32, 8);
      ctx.fill();
      roundRectPath(ctx, lx + 130, ly + 82, 38, 32, 8);
      ctx.fill();
      ctx.strokeStyle = '#45385c';
      ctx.lineWidth = 2;
      roundRectPath(ctx, lx + 24, ly + 82, 38, 32, 8);
      ctx.stroke();
      roundRectPath(ctx, lx + 130, ly + 82, 38, 32, 8);
      ctx.stroke();
      ctx.fillStyle = '#6c4224';
      roundRectPath(ctx, lx + 78, ly + 94, 36, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff5d9';
      roundRectPath(ctx, lx + 64, ly + 65, 64, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#45385c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '800 10px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#3d2d5c';
      ctx.fillText('MUSEU', lx + 96, ly + 77.5);
    }

    if (zone === 'lake') {
      // Fonte Cristalina da Clara at (11, 10) — natural carved mountain stone spring fountain
      const gx = 11 * RENDER_TILE;
      const gy = 10 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 26, 22, 0.24)';
      ctx.beginPath();
      ctx.ellipse(gx + 24, gy + 42, 21, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Natural river-stone basin
      ctx.fillStyle = '#a8b5ad';
      roundRectPath(ctx, gx + 6, gy + 24, 36, 18, 7);
      ctx.fill();
      ctx.strokeStyle = '#536158';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Sparkling mineral water pool inside basin
      ctx.fillStyle = '#73d6eb';
      ctx.beginPath();
      ctx.ellipse(gx + 24, gy + 28, 13, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Carved stone spout wall
      ctx.fillStyle = '#ced6d0';
      roundRectPath(ctx, gx + 14, gy + 8, 20, 18, 6);
      ctx.fill();
      ctx.strokeStyle = '#536158';
      ctx.stroke();
      // Crystal spring water arc
      ctx.strokeStyle = '#e0faff';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(gx + 24, gy + 15);
      ctx.quadraticCurveTo(gx + 24, gy + 22, gx + 24, gy + 28);
      ctx.stroke();
      // Little lakeside wildflowers at the foot of the spring
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(gx + 10, gy + 40, 2.6, 0, Math.PI * 2);
      ctx.arc(gx + 38, gy + 39, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Casa dos Aprendizes Rurais (cols 2..4, rows 16..18 -> 144x144px) — cozy rustic timber cabin
      const shx = 2 * RENDER_TILE;
      const shy = 16 * RENDER_TILE;
      ctx.fillStyle = 'rgba(18, 28, 16, 0.26)';
      ctx.beginPath();
      ctx.ellipse(shx + 72, shy + 132, 60, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      // Rustic timber cabin walls
      const hutWall = ctx.createLinearGradient(shx + 18, shy + 58, shx + 126, shy + 58);
      hutWall.addColorStop(0, '#ecd3a9');
      hutWall.addColorStop(1, '#c9a473');
      ctx.fillStyle = hutWall;
      roundRectPath(ctx, shx + 18, shy + 58, 108, 76, 8);
      ctx.fill();
      ctx.strokeStyle = '#5c3b1e';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Timber beams
      ctx.strokeStyle = '#7d522c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(shx + 18, shy + 82);
      ctx.lineTo(shx + 126, shy + 82);
      ctx.moveTo(shx + 18, shy + 108);
      ctx.lineTo(shx + 126, shy + 108);
      ctx.stroke();
      // Chimney
      ctx.fillStyle = '#9c6244';
      roundRectPath(ctx, shx + 98, shy + 14, 16, 30, 3);
      ctx.fill();
      ctx.strokeStyle = '#4f2c1a';
      ctx.stroke();
      // Gabled warm wood-shingle cottage roof
      const roofGrad = ctx.createLinearGradient(shx + 72, shy + 16, shx + 72, shy + 64);
      roofGrad.addColorStop(0, isWinter ? '#f5fbff' : '#c95c38');
      roofGrad.addColorStop(1, isWinter ? '#bfd6e8' : '#8a351b');
      ctx.fillStyle = roofGrad;
      ctx.beginPath();
      ctx.moveTo(shx + 8, shy + 62);
      ctx.lineTo(shx + 72, shy + 16);
      ctx.lineTo(shx + 136, shy + 62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#522010';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Wooden door & warm cottage windows
      ctx.fillStyle = '#734520';
      roundRectPath(ctx, shx + 56, shy + 90, 32, 44, 6);
      ctx.fill();
      ctx.strokeStyle = '#3d220c';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.fillStyle = '#f2c94c';
      ctx.beginPath();
      ctx.arc(shx + 82, shy + 114, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isNight ? '#ffe985' : '#a8e2ff';
      roundRectPath(ctx, shx + 26, shy + 88, 22, 20, 4);
      ctx.fill();
      roundRectPath(ctx, shx + 96, shy + 88, 22, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#5c3b1e';
      roundRectPath(ctx, shx + 26, shy + 88, 22, 20, 4);
      ctx.stroke();
      roundRectPath(ctx, shx + 96, shy + 88, 22, 20, 4);
      ctx.stroke();
      // Flower boxes beneath windows
      ctx.fillStyle = '#589c48';
      ctx.fillRect(shx + 25, shy + 108, 24, 5);
      ctx.fillRect(shx + 95, shy + 108, 24, 5);
      ctx.fillStyle = '#ff99b8';
      ctx.beginPath();
      ctx.arc(shx + 31, shy + 109, 2.2, 0, Math.PI * 2);
      ctx.arc(shx + 42, shy + 109, 2.2, 0, Math.PI * 2);
      ctx.arc(shx + 102, shy + 109, 2.2, 0, Math.PI * 2);
      ctx.arc(shx + 112, shy + 109, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (zone === 'mine') {
      // Wooden Depth Ladder at cols 15..16, row 3 (descend floors 1..5!)
      const ldx = 15 * RENDER_TILE;
      const ldy = 3 * RENDER_TILE;
      ctx.fillStyle = '#151018';
      roundRectPath(ctx, ldx + 12, ldy + 6, 72, 38, 10);
      ctx.fill();
      ctx.strokeStyle = '#6e5c4e';
      ctx.lineWidth = 3;
      ctx.stroke();
      // Timber rails & rungs
      ctx.fillStyle = '#a86b34';
      ctx.fillRect(ldx + 28, ldy + 4, 7, 42);
      ctx.fillRect(ldx + 61, ldy + 4, 7, 42);
      ctx.fillStyle = '#d49a5a';
      for (let r = 0; r < 4; r++) {
        ctx.fillRect(ldx + 31, ldy + 10 + r * 9.5, 34, 4.5);
      }
    }

    if (zone === 'orchard') {
      // 1. Crystal All-Season Greenhouse (cols 4..11, rows 3..8; interior soil cols 5..10, rows 4..7)
      const gx = 4 * RENDER_TILE;
      const gy = 3 * RENDER_TILE;
      const gw = 8 * RENDER_TILE;
      const gh = 6 * RENDER_TILE;

      // Rich all-season dark loam floor inside greenhouse
      ctx.fillStyle = '#9c7448';
      roundRectPath(ctx, gx + 12, gy + 12, gw - 24, gh - 20, 12);
      ctx.fill();
      // Translucent crystal glass perimeter framing
      ctx.strokeStyle = '#529eb5';
      ctx.lineWidth = 6;
      roundRectPath(ctx, gx + 6, gy + 6, gw - 12, gh - 12, 16);
      ctx.stroke();
      ctx.strokeStyle = '#c8f5ff';
      ctx.lineWidth = 2.4;
      roundRectPath(ctx, gx + 10, gy + 10, gw - 20, gh - 20, 13);
      ctx.stroke();
      // Archway Glass Roof Header along top border (row 3)
      const domeGrad = ctx.createLinearGradient(gx, gy, gx, gy + 44);
      domeGrad.addColorStop(0, 'rgba(182, 240, 255, 0.85)');
      domeGrad.addColorStop(1, 'rgba(116, 206, 232, 0.45)');
      ctx.fillStyle = domeGrad;
      roundRectPath(ctx, gx + 8, gy + 4, gw - 16, 38, 12);
      ctx.fill();
      // Vertical glass mullions
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 2;
      for (let c = 1; c < 8; c++) {
        ctx.beginPath();
        ctx.moveTo(gx + c * RENDER_TILE, gy + 6);
        ctx.lineTo(gx + c * RENDER_TILE, gy + 42);
        ctx.stroke();
      }
      // Greenhouse Entrance Mat (cols 7..8, row 8)
      ctx.fillStyle = '#d9b47c';
      roundRectPath(ctx, gx + 3 * RENDER_TILE + 6, gy + gh - 20, 2 * RENDER_TILE - 12, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#fff9e6';
      roundRectPath(ctx, gx + 3 * RENDER_TILE + 14, gy + 12, 2 * RENDER_TILE - 28, 18, 5);
      ctx.fill();
      ctx.font = '800 10px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1d5d73';
      ctx.fillText('ESTUFA', gx + 4 * RENDER_TILE, gy + 24.5);

      // 2. Otávio's Lumber & Carpenter Cabin (cols 23..27, rows 2..5, counter at 25,5)
      const cx = 23 * RENDER_TILE;
      const cy = 2 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.28)';
      roundRectPath(ctx, cx + 6, cy + 178, 228, 18, 9);
      ctx.fill();
      // Warm Cedar Log Cabin Walls
      const logWall = ctx.createLinearGradient(cx, cy + 68, cx, cy + 186);
      logWall.addColorStop(0, '#c28144');
      logWall.addColorStop(1, '#854e20');
      ctx.fillStyle = logWall;
      roundRectPath(ctx, cx + 10, cy + 68, 220, 118, 6);
      ctx.fill();
      ctx.strokeStyle = '#47250b';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      // Horizontal timber log seams
      ctx.strokeStyle = 'rgba(66, 33, 10, 0.35)';
      ctx.lineWidth = 1.6;
      for (let ly = cy + 82; ly < cy + 182; ly += 14) {
        ctx.beginPath();
        ctx.moveTo(cx + 12, ly);
        ctx.lineTo(cx + 228, ly);
        ctx.stroke();
      }
      // Steep Alpine Forest-Green Roof
      const cabinRoof = ctx.createLinearGradient(cx, cy + 4, cx, cy + 74);
      cabinRoof.addColorStop(0, isWinter ? '#eef6fc' : '#3a7a4a');
      cabinRoof.addColorStop(1, isWinter ? '#bed4e6' : '#214d2c');
      ctx.fillStyle = cabinRoof;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy + 74);
      ctx.lineTo(cx + 22, cy + 8);
      ctx.lineTo(cx + 218, cy + 8);
      ctx.lineTo(cx + 248, cy + 74);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#183820';
      ctx.stroke();
      // Warm Cabin Window & Stacked Lumber Logs
      ctx.fillStyle = isNight ? '#ffe380' : '#a8dbf5';
      roundRectPath(ctx, cx + 28, cy + 96, 44, 34, 5);
      ctx.fill();
      ctx.strokeStyle = '#47250b';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Carpenter Counter at col 25, row 5
      ctx.fillStyle = '#a3642d';
      roundRectPath(ctx, cx + 92, cy + 146, 56, 38, 6);
      ctx.fill();
      ctx.stroke();
      // Stacked cedar logs on right
      for (let l = 0; l < 3; l++) {
        ctx.fillStyle = '#d9b077';
        ctx.beginPath();
        ctx.arc(cx + 182 + l * 14, cy + 168, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5c3312';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.fillStyle = '#fff5d9';
      roundRectPath(ctx, cx + 80, cy + 74, 80, 18, 4);
      ctx.fill();
      ctx.strokeStyle = '#47250b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.font = '800 10px "Nunito", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#4a260c';
      ctx.fillText('OFICINA GOTZ', cx + 120, cy + 86.5);
    }

    if (zone === 'beach') {
      // Caio's Tropical Beach Shack (cols 22..26, rows 4..6 -> 240x144px)
      const kx = 22 * RENDER_TILE;
      const ky = 4 * RENDER_TILE;
      ctx.fillStyle = 'rgba(40, 28, 12, 0.24)';
      roundRectPath(ctx, kx + 6, ky + 130, 228, 18, 9);
      ctx.fill();
      // Bamboo-timber walls
      const shackGrad = ctx.createLinearGradient(kx, ky + 56, kx, ky + 138);
      shackGrad.addColorStop(0, '#ebd09b');
      shackGrad.addColorStop(1, '#c49656');
      ctx.fillStyle = shackGrad;
      roundRectPath(ctx, kx + 10, ky + 56, 220, 82, 6);
      ctx.fill();
      ctx.strokeStyle = '#6b421c';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // Tropical purple-and-gold roof & striped awning
      const kRoof = ctx.createLinearGradient(kx, ky + 4, kx, ky + 62);
      kRoof.addColorStop(0, '#8d52ba');
      kRoof.addColorStop(1, '#582980');
      ctx.fillStyle = kRoof;
      ctx.beginPath();
      ctx.moveTo(kx - 8, ky + 62);
      ctx.lineTo(kx + 20, ky + 8);
      ctx.lineTo(kx + 220, ky + 8);
      ctx.lineTo(kx + 248, ky + 62);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#381554';
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#ffd159' : '#7b3fa8';
        roundRectPath(ctx, kx + 14 + i * 26.5, ky + 60, 26.5, 20, 5);
        ctx.fill();
      }
      // Beach bar counter & tropical surfboards
      ctx.fillStyle = '#9c5d2c';
      roundRectPath(ctx, kx + 62, ky + 106, 116, 32, 6);
      ctx.fill();
      ctx.strokeStyle = '#4f2a10';
      ctx.stroke();
      // Colorful leaning surfboards
      ctx.fillStyle = '#38c4d9';
      ctx.beginPath();
      ctx.ellipse(kx + 34, ky + 112, 9, 26, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f26a4b';
      ctx.beginPath();
      ctx.ellipse(kx + 206, ky + 112, 9, 26, 0.18, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    world: WorldState,
    phase: GamePhase,
    showHeldOverhead: boolean,
    timeSec: number,
    dt: number,
    activeToolId?: ToolId
  ): void {
    // v0.3.1: interior caminhável tem cena própria (mapa menor, luz quente).
    if (world.interior && phase !== 'title') {
      this.drawInteriorScene(ctx, canvasW, canvasH, world, phase, showHeldOverhead, timeSec);
      return;
    }
    const worldW = MAP_COLS * RENDER_TILE;
    const worldH = MAP_ROWS * RENDER_TILE;

    const isNarrow = canvasW < 768;
    const scale = isNarrow
      ? Math.max(1.02, canvasW / (9.6 * RENDER_TILE))
      : Math.max(1.22, canvasW / (21 * RENDER_TILE));

    let targetCamX = world.player.x * RENDER_TILE + RENDER_TILE * 0.5;
    let targetCamY = world.player.y * RENDER_TILE + RENDER_TILE * 0.5;

    if (phase === 'title') {
      targetCamX = 11 * RENDER_TILE + Math.sin(timeSec * 0.22) * 90;
      targetCamY = 8.5 * RENDER_TILE + Math.cos(timeSec * 0.16) * 45;
    }

    if (!this.cameraInitialized) {
      this.cameraX = targetCamX;
      this.cameraY = targetCamY;
      this.cameraInitialized = true;
    } else {
      const lerp = Math.min(1, dt * 6.5);
      this.cameraX += (targetCamX - this.cameraX) * lerp;
      this.cameraY += (targetCamY - this.cameraY) * lerp;
    }

    const viewWorldW = canvasW / scale;
    const viewWorldH = canvasH / scale;
    let offsetX: number;
    let offsetY: number;

    if (viewWorldW >= worldW) {
      offsetX = (canvasW - worldW * scale) * 0.5;
    } else {
      const minX = viewWorldW * 0.5;
      const maxX = worldW - viewWorldW * 0.5;
      const cx = Math.max(minX, Math.min(maxX, this.cameraX));
      offsetX = canvasW * 0.5 - cx * scale;
    }

    if (viewWorldH >= worldH) {
      offsetY = (canvasH - worldH * scale) * 0.5;
    } else {
      const minY = viewWorldH * 0.5;
      const maxY = worldH - viewWorldH * 0.5;
      const cy = Math.max(minY, Math.min(maxY, this.cameraY));
      offsetY = canvasH * 0.5 - cy * scale;
    }

    this.lastScale = scale;
    this.lastOffsetX = offsetX;
    this.lastOffsetY = offsetY;

    // v0.3.0: dynamic light state for this frame + parallax sky/hills backdrop
    this.sun = getSunState(world.minutes, world.weather);
    this.visualLeve = world.settings.visualQuality === 'leve';
    this.drawParallaxBackdrop(ctx, canvasW, canvasH, world, timeSec, scale);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // 1. Blit pre-painted seamless 2D world + buildings + botanical trees (1 single drawImage!)
    const isNight = world.minutes >= 1060;
    const terrain = this.ensureTerrainCache(world.zone, world.season, isNight, riverLevel(world));
    ctx.drawImage(terrain, 0, 0);

    // 1b. Distant treeline parallax along the top edge (moves slower than camera)
    this.drawDistantTreeline(ctx, worldW, world);

    // 1c. Long building shadows that swing with the sun (v0.3.0)
    this.drawBuildingShadows(ctx, world);

    // 2. Live animated water ripples, lotus pads, fountain jets, rain rings & portal glows
    this.drawLiveWaterAndDetails(ctx, world, timeSec);

    // 2a. Rain puddles with ripples on paths (v0.3.0)
    this.drawPuddles(ctx, world, timeSec);

    // 2b. Soft footsteps in snow or rain
    for (const fp of this.footprints) {
      if (fp.zone !== world.zone) continue;
      const a = Math.max(0, (1 - fp.life / fp.maxLife) * 0.35);
      ctx.fillStyle = world.season === 'inverno' ? `rgba(110, 145, 175, ${a})` : `rgba(54, 34, 16, ${a})`;
      ctx.beginPath();
      ctx.ellipse(fp.x, fp.y, 4.2, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2c. Interactive Farm Mailbox (col 1, row 3) with unread red flag
    if (world.zone === 'farm') {
      this.drawMailbox(ctx, world, timeSec);
    }

    // 3. Sculpted Farm Plots, Stones, Branches, Weeds & Botanical Crops
    if (world.zone === 'farm') {
      for (const plot of Object.values(world.plots)) {
        this.drawFarmPlot(ctx, plot, world.season, timeSec);
      }
    }

    // 3a. All-Season Crystal Greenhouse Plots + Perennial Fruit Trees + Beehives in Orchard
    if (world.zone === 'orchard') {
      for (const plot of Object.values(world.greenhousePlots)) {
        this.drawFarmPlot(ctx, plot, world.season, timeSec);
      }
      if (world.upgrades.greenhouse) {
        // Subtle sunlit crystal glass shimmer over active greenhouse
        ctx.fillStyle = 'rgba(205, 248, 255, 0.11)';
        roundRectPath(ctx, 5 * RENDER_TILE, 4 * RENDER_TILE, 6 * RENDER_TILE, 4 * RENDER_TILE, 8);
        ctx.fill();
      }
    }

    // 3a2. Beehives (on farm or orchard)
    for (const hive of world.beehives) {
      if (hive.zone === world.zone) {
        this.drawBeehive(ctx, hive, timeSec);
      }
    }

    // 3b. Glowing Subterranean Ore Veins inside Mina do Vale
    if (world.zone === 'mine') {
      for (const node of world.mineNodes) {
        if (!node.mined) {
          this.drawMineNode(ctx, node, timeSec);
        }
      }
    }

    // 4. Ground Forageables & Eggs
    for (const g of world.groundItems) {
      if (g.zone !== world.zone) continue;
      this.drawGroundItem(ctx, g.x, g.y, g.itemId, timeSec);
    }

    // 5. Soft Glowing Target Tile Reticle (multi-tile reach when holding upgraded tools!)
    if (phase === 'playing') {
      const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
      const upgradeable =
        activeToolId !== undefined && activeToolId !== 'mao' && activeToolId !== 'vara';
      const tier = upgradeable ? world.player.toolTiers[activeToolId] : 0;
      // v0.5.0: prévia da área de efeito real (linha + faixa larga no Ouro+).
      const area = getToolAreaTiles(tx, ty, world.player.dir, tier);
      area.forEach((t, i) => {
        if (t.tx >= 0 && t.tx < MAP_COLS && t.ty >= 0 && t.ty < MAP_ROWS) {
          this.drawTargetReticle(ctx, t.tx, t.ty, timeSec, i > 0);
        }
      });
    }

    // 6. Handcrafted Wooden Signposts
    this.drawZoneSignposts(ctx, world.zone, timeSec);

    // 6b. Village/farm lamp posts (light pools drawn in the daylight overlay)
    this.drawLampPosts(ctx, world);

    // 7. Y-Sorted Realistic Illustrated Characters, Animals, Fruit Trees & Aprendizes da Cooperativa
    type Drawable = { sortY: number; draw: () => void };
    const actors: Drawable[] = [];

    if (world.zone === 'orchard') {
      for (const tree of world.orchardTrees) {
        actors.push({
          sortY: tree.y,
          draw: () => this.drawOrchardTree(ctx, tree, world.season, timeSec),
        });
      }
    }

    actors.push({
      sortY: world.player.y,
      draw: () => this.drawPlayer(ctx, world, showHeldOverhead && phase === 'playing', timeSec),
    });

    for (const animal of world.animals) {
      if (animal.zone !== world.zone) continue;
      if (animal.type === 'horse' && world.player.ridingHorse) continue;
      actors.push({
        sortY: animal.y,
        draw: () => this.drawAnimal(ctx, animal, timeSec),
      });
    }

    // Active Aprendizes da Cooperativa dancing on the farm when hired!
    if (world.zone === 'farm') {
      const activeSprites: Array<{ x: number; y: number; color: string; label: string }> = [];
      if (world.sprites.waterDaysLeft > 0) {
        activeSprites.push({ x: 6.2 + Math.sin(timeSec * 0.9) * 1.4, y: 10.5, color: '#3b9ae1', label: 'Chef' });
      }
      if (world.sprites.harvestDaysLeft > 0) {
        activeSprites.push({ x: 12.2 + Math.cos(timeSec * 0.8) * 1.4, y: 12.4, color: '#e85a4f', label: 'Nappy' });
      }
      if (world.sprites.animalsDaysLeft > 0) {
        activeSprites.push({ x: 17.5 + Math.sin(timeSec * 0.7) * 1.2, y: 5.5, color: '#43a84a', label: 'Timid' });
      }
      for (const sp of activeSprites) {
        actors.push({
          sortY: sp.y,
          draw: () => this.drawHarvestSprite(ctx, sp.x, sp.y, sp.color, timeSec),
        });
      }
    }

    for (const vid of VILLAGER_LIST) {
      const loc = getVillagerLocation(world, vid);
      if (loc.interior) continue; // v0.3.1: está dentro de um prédio
      if (loc.zone !== world.zone) continue;
      actors.push({
        sortY: loc.y,
        draw: () => this.drawVillager(ctx, vid, loc.x, loc.y, world, timeSec, loc.moving),
      });
    }

    // v0.4.0: filha brincando no quintal quando já é criança
    const childOut = getChildLocation(world);
    if (childOut && !childOut.interior && world.zone === 'farm') {
      actors.push({
        sortY: childOut.y,
        draw: () => this.drawChild(ctx, world, childOut.x, childOut.y, timeSec),
      });
    }

    actors.sort((a, b) => a.sortY - b.sortY);
    for (const actor of actors) actor.draw();

    // 8. Festival Pennants on Festival Day
    if (world.zone === 'village' && getFestivalOn(world.season, world.day)) {
      this.drawFestivalDecorations(ctx, timeSec);
    }

    // 8b. Drifting Soft Cloud Shadows & Seasonal Butterflies/Songbirds
    this.drawAmbientWildlifeAndClouds(ctx, worldW, worldH, world, timeSec);

    // 9. Smooth Organic Particles
    this.drawParticles(ctx, world);

    // 10. Floating Feedback Labels
    ctx.font = '800 13px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      const f = this.floatTexts[i];
      if (!f.active) continue;
      const alpha = Math.max(0, 1 - f.life / f.maxLife);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(32, 18, 8, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // 10b. Morning fog layers that fade as the sun climbs (v0.3.0)
    this.drawFog(ctx, worldW, worldH, world, timeSec);

    // 11. Atmospheric Time-of-Day, Warm Window/Lantern Glow & Fireflies
    this.drawDaylightOverlay(ctx, worldW, worldH, world, SEASON_META[world.season].skyTint, timeSec);

    ctx.restore();
  }


  /**
   * v0.3.1 — Cena de interior caminhável: piso de madeira, paredes com
   * janelas que mostram o céu/clima lá fora, móveis desenhados por código,
   * moradores presentes conforme a rotina e luz quente de lampião.
   * O mapa é menor que o mundo externo, então a câmera fica centrada e
   * `screenToTile` continua valendo para o toque-para-andar.
   */
  private drawInteriorScene(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    world: WorldState,
    phase: GamePhase,
    showHeldOverhead: boolean,
    timeSec: number
  ): void {
    const def = INTERIORS[world.interior!];
    const cols = interiorCols(def);
    const rows = interiorRows(def);
    const worldW = cols * RENDER_TILE;
    const worldH = rows * RENDER_TILE;
    // Sala inteira visível em qualquer tela (iPhone em pé incluído).
    const scale = Math.max(
      0.5,
      Math.min(canvasW / ((cols + 0.7) * RENDER_TILE), canvasH / ((rows + 2.4) * RENDER_TILE))
    );
    const offsetX = (canvasW - worldW * scale) * 0.5;
    const offsetY = (canvasH - worldH * scale) * 0.5;
    this.lastScale = scale;
    this.lastOffsetX = offsetX;
    this.lastOffsetY = offsetY;
    this.sun = getSunState(world.minutes, world.weather);
    this.visualLeve = world.settings.visualQuality === 'leve';

    // Fundo escuro e aconchegante ao redor da sala
    const bg = ctx.createRadialGradient(canvasW / 2, canvasH / 2, 80, canvasW / 2, canvasH / 2, Math.max(canvasW, canvasH) * 0.75);
    bg.addColorStop(0, '#3a2a1c');
    bg.addColorStop(1, '#17100a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    const isNight = world.minutes >= 1060 || world.minutes < 400;
    const raining = world.weather === 'chuvoso' || world.weather === 'nevando';

    // Sombra da sala sobre o fundo
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRectPath(ctx, 6, 14, worldW, worldH, 10);
    ctx.fill();

    // Piso em tábuas + tapetes
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const ch = interiorTileAt(def, tx, ty);
        const px = tx * RENDER_TILE;
        const py = ty * RENDER_TILE;
        if (ch === '#') continue;
        ctx.fillStyle = (tx + ty) % 2 === 0 ? def.floorColor : def.floorAltColor;
        ctx.fillRect(px, py, RENDER_TILE, RENDER_TILE);
        ctx.strokeStyle = 'rgba(90,55,25,0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py + RENDER_TILE - 0.5);
        ctx.lineTo(px + RENDER_TILE, py + RENDER_TILE - 0.5);
        ctx.stroke();
        if (ch === 'R') {
          ctx.fillStyle = def.accentColor;
          roundRectPath(ctx, px + 3, py + 5, RENDER_TILE - 6, RENDER_TILE - 10, 5);
          ctx.globalAlpha = 0.82;
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.strokeStyle = 'rgba(255,244,214,0.65)';
          ctx.lineWidth = 1.6;
          roundRectPath(ctx, px + 7, py + 9, RENDER_TILE - 14, RENDER_TILE - 18, 4);
          ctx.stroke();
        }
      }
    }

    // Paredes (topo mais alto, com lambril) e janelas com o céu lá fora
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        if (interiorTileAt(def, tx, ty) !== '#') continue;
        const px = tx * RENDER_TILE;
        const py = ty * RENDER_TILE;
        const grad = ctx.createLinearGradient(px, py, px, py + RENDER_TILE);
        grad.addColorStop(0, def.wallColor);
        grad.addColorStop(1, '#d9c49c');
        ctx.fillStyle = grad;
        ctx.fillRect(px, py, RENDER_TILE, RENDER_TILE);
        if (ty === 0) {
          ctx.fillStyle = 'rgba(120,80,40,0.35)';
          ctx.fillRect(px, py + RENDER_TILE - 9, RENDER_TILE, 9);
        }
        ctx.strokeStyle = 'rgba(110,75,40,0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, RENDER_TILE - 1, RENDER_TILE - 1);
      }
    }
    // Janelas na parede do topo
    for (const wx of [2, 6, 10]) {
      if (wx >= cols - 1) continue;
      const px = wx * RENDER_TILE + 7;
      const py = 6;
      const sky = ctx.createLinearGradient(px, py, px, py + 34);
      if (isNight) {
        sky.addColorStop(0, '#1d2a4a');
        sky.addColorStop(1, '#3a4a72');
      } else if (raining) {
        sky.addColorStop(0, '#8fa5b5');
        sky.addColorStop(1, '#c3d2da');
      } else if (world.minutes >= 1020) {
        sky.addColorStop(0, '#f7a54a');
        sky.addColorStop(1, '#ffd98a');
      } else {
        sky.addColorStop(0, '#9fd8f2');
        sky.addColorStop(1, '#e6f7ff');
      }
      ctx.fillStyle = sky;
      roundRectPath(ctx, px, py, 34, 34, 4);
      ctx.fill();
      if (isNight) {
        ctx.fillStyle = '#fff3b0';
        ctx.beginPath();
        ctx.arc(px + 24, py + 10, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      if (raining) {
        ctx.strokeStyle = 'rgba(240,250,255,0.8)';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < 5; i++) {
          const rx = px + 5 + ((i * 7 + Math.floor(timeSec * 26)) % 26);
          const ry = py + 3 + ((i * 11 + Math.floor(timeSec * 34)) % 28);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 2, ry + 6);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 3;
      roundRectPath(ctx, px, py, 34, 34, 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + 17, py);
      ctx.lineTo(px + 17, py + 34);
      ctx.moveTo(px, py + 17);
      ctx.lineTo(px + 34, py + 17);
      ctx.stroke();
      // Cortina
      ctx.fillStyle = def.accentColor;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px - 3, py - 2, 7, 38);
      ctx.fillRect(px + 30, py - 2, 7, 38);
      ctx.globalAlpha = 1;
    }
    // Placa com o nome do lugar
    ctx.font = '800 15px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const labelW = ctx.measureText(def.name).width + 26;
    ctx.fillStyle = '#6b4423';
    roundRectPath(ctx, worldW / 2 - labelW / 2, 4, labelW, 24, 6);
    ctx.fill();
    ctx.strokeStyle = '#472a12';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(def.name, worldW / 2, 21);

    // Móveis
    for (let ty = 0; ty < rows; ty++) {
      for (let tx = 0; tx < cols; tx++) {
        const ch = interiorTileAt(def, tx, ty);
        if (ch === '.' || ch === 'R' || ch === '#') continue;
        this.drawInteriorFurniture(ctx, ch, tx, ty, def.accentColor, timeSec, world);
      }
    }

    // Retícula do tile encarado
    if (phase === 'playing') {
      const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
      if (tx >= 0 && tx < cols && ty >= 0 && ty < rows) {
        this.drawTargetReticle(ctx, tx, ty, timeSec, false);
      }
    }

    // Moradores presentes + jogador (ordenados por Y)
    type Drawable = { sortY: number; draw: () => void };
    const actors: Drawable[] = [];
    for (const vid of VILLAGER_LIST) {
      const loc = getVillagerLocation(world, vid);
      if (loc.interior !== world.interior) continue;
      actors.push({
        sortY: loc.y,
        draw: () => this.drawVillager(ctx, vid, loc.x, loc.y, world, timeSec, false),
      });
    }
    const childIn = getChildLocation(world);
    if (childIn && childIn.interior === world.interior) {
      actors.push({
        sortY: childIn.y,
        draw: () => this.drawChild(ctx, world, childIn.x, childIn.y, timeSec),
      });
    }
    actors.push({
      sortY: world.player.y,
      draw: () => this.drawPlayer(ctx, world, showHeldOverhead && phase === 'playing', timeSec),
    });
    actors.sort((a, b) => a.sortY - b.sortY);
    for (const actor of actors) actor.draw();

    this.drawParticles(ctx, world);

    // Textos flutuantes
    ctx.font = '800 13px "Nunito", system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < FLOAT_TEXT_POOL_SIZE; i++) {
      const f = this.floatTexts[i];
      if (!f.active) continue;
      ctx.globalAlpha = Math.max(0, 1 - f.life / f.maxLife);
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(32, 18, 8, 0.85)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Luz quente de lampião + leve escurecimento nas bordas à noite
    const lamp = ctx.createRadialGradient(worldW / 2, worldH * 0.42, 60, worldW / 2, worldH * 0.42, worldW * 0.72);
    lamp.addColorStop(0, isNight ? 'rgba(255,196,96,0.20)' : 'rgba(255,226,160,0.10)');
    lamp.addColorStop(1, isNight ? 'rgba(16,20,44,0.34)' : 'rgba(60,40,16,0.10)');
    ctx.fillStyle = lamp;
    ctx.fillRect(0, 0, worldW, worldH);

    ctx.restore();
  }

  /** v0.4.0: Lia, a filha do vale, em cada estágio de crescimento. */
  private drawChild(
    ctx: CanvasRenderingContext2D,
    world: WorldState,
    tileX: number,
    tileY: number,
    timeSec: number
  ): void {
    const child = world.story.child;
    if (!child) return;
    const stage = childStageForAge(child.ageDays);
    const cx = tileX * RENDER_TILE + 24;
    const cy = tileY * RENDER_TILE + 24;
    const scale = stage === 'bebe' ? 0.52 : stage === 'engatinhando' ? 0.62 : stage === 'andando' ? 0.74 : 0.88;
    const bob = Math.abs(Math.sin(timeSec * 3.2)) * (stage === 'bebe' ? 1 : 2.6);
    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -(cy + 16));
    // sombra
    ctx.fillStyle = 'rgba(40,24,10,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 17, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const y = cy - bob;
    if (stage === 'bebe') {
      // bercinho com cobertor
      ctx.fillStyle = '#8a5a2b';
      roundRectPath(ctx, cx - 20, y + 2, 40, 16, 5);
      ctx.fill();
      ctx.fillStyle = '#ffd4de';
      roundRectPath(ctx, cx - 17, y - 2, 34, 13, 6);
      ctx.fill();
      ctx.fillStyle = '#fce0c4';
      ctx.beginPath();
      ctx.arc(cx - 8, y - 4, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5e3a18';
      ctx.beginPath();
      ctx.arc(cx - 8, y - 8, 5, Math.PI, 0);
      ctx.fill();
    } else {
      // vestidinho, bracinhos e cabelo com lacinho
      ctx.fillStyle = '#e85d75';
      ctx.beginPath();
      ctx.moveTo(cx, y - 4);
      ctx.lineTo(cx - 11, y + 15);
      ctx.lineTo(cx + 11, y + 15);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,30,45,0.55)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.fillStyle = '#fce0c4';
      ctx.beginPath();
      ctx.ellipse(cx - 10, y + 3, 3.2, 5.5, 0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + 10, y + 3, 3.2, 5.5, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, y - 12, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5e3a18';
      ctx.beginPath();
      ctx.arc(cx, y - 15, 9.4, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(cx + 7, y - 19, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d1a0d';
      ctx.beginPath();
      ctx.arc(cx - 3.2, y - 11, 1.3, 0, Math.PI * 2);
      ctx.arc(cx + 3.2, y - 11, 1.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b55b4b';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, y - 7.5, 2.4, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
    ctx.restore();
    const dist = Math.hypot(world.player.x - tileX, world.player.y - tileY);
    if (dist < 3.6) {
      ctx.font = '800 12px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.85)';
      ctx.strokeText(`♥ ${child.name}`, cx, cy - 30 * scale);
      ctx.fillStyle = '#ffd4de';
      ctx.fillText(`♥ ${child.name}`, cx, cy - 30 * scale);
    }
  }

  private drawInteriorFurniture(
    ctx: CanvasRenderingContext2D,
    ch: string,
    tx: number,
    ty: number,
    accent: string,
    timeSec: number,
    world: WorldState
  ): void {
    const px = tx * RENDER_TILE;
    const py = ty * RENDER_TILE;
    const wood = '#8a5a2b';
    const woodDark = '#5e3a18';
    const shadow = () => {
      ctx.fillStyle = 'rgba(40,24,10,0.28)';
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 43, 19, 5, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    switch (ch) {
      case 'D': {
        // Porta de saída com tapete e luz por baixo
        ctx.fillStyle = '#7c4a22';
        roundRectPath(ctx, px + 6, py - 6, 36, 50, 5);
        ctx.fill();
        ctx.strokeStyle = '#472a12';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#96602e';
        ctx.fillRect(px + 12, py + 2, 10, 34);
        ctx.fillRect(px + 26, py + 2, 10, 34);
        ctx.fillStyle = '#f6cc52';
        ctx.beginPath();
        ctx.arc(px + 36, py + 22, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,220,140,0.75)';
        ctx.fillRect(px + 8, py + 42, 32, 3);
        ctx.fillStyle = accent;
        roundRectPath(ctx, px + 4, py + 30, 40, 15, 4);
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.font = '800 10px "Nunito", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fff8e0';
        ctx.fillText('SAIR', px + 24, py + 41);
        break;
      }
      case 'C': {
        shadow();
        ctx.fillStyle = wood;
        roundRectPath(ctx, px + 1, py + 14, 46, 28, 4);
        ctx.fill();
        ctx.fillStyle = '#c98e5a';
        roundRectPath(ctx, px - 1, py + 8, 50, 12, 4);
        ctx.fill();
        ctx.strokeStyle = woodDark;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.fillRect(px + 6, py + 26, 36, 5);
        // Lampiãozinho sobre o balcão
        const flicker = 0.85 + Math.sin(timeSec * 7 + tx) * 0.15;
        ctx.fillStyle = `rgba(255,205,105,${0.55 * flicker})`;
        ctx.beginPath();
        ctx.arc(px + 24, py + 2, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffdf8a';
        ctx.beginPath();
        ctx.arc(px + 24, py + 2, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'B':
      case 'G':
      case 'N': {
        shadow();
        ctx.fillStyle = woodDark;
        roundRectPath(ctx, px + 3, py + 4, 42, 40, 5);
        ctx.fill();
        ctx.fillStyle = ch === 'N' ? '#eef6f2' : '#fff6e0';
        roundRectPath(ctx, px + 6, py + 8, 36, 33, 4);
        ctx.fill();
        ctx.fillStyle = ch === 'N' ? '#2e9e8b' : accent;
        roundRectPath(ctx, px + 6, py + 22, 36, 19, 4);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        roundRectPath(ctx, px + 12, py + 10, 24, 11, 4);
        ctx.fill();
        break;
      }
      case 'T': {
        shadow();
        ctx.fillStyle = wood;
        roundRectPath(ctx, px + 3, py + 12, 42, 24, 5);
        ctx.fill();
        ctx.strokeStyle = woodDark;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fff8e8';
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 24, 11, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px + 24, py + 23, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'H': {
        ctx.fillStyle = wood;
        roundRectPath(ctx, px + 13, py + 10, 22, 26, 4);
        ctx.fill();
        ctx.fillStyle = accent;
        roundRectPath(ctx, px + 16, py + 24, 16, 9, 3);
        ctx.fill();
        break;
      }
      case 'K': {
        shadow();
        ctx.fillStyle = '#5a5a62';
        roundRectPath(ctx, px + 4, py + 8, 40, 34, 5);
        ctx.fill();
        ctx.fillStyle = '#33333a';
        ctx.beginPath();
        ctx.arc(px + 16, py + 20, 7, 0, Math.PI * 2);
        ctx.arc(px + 33, py + 20, 7, 0, Math.PI * 2);
        ctx.fill();
        const flame = 0.7 + Math.sin(timeSec * 9 + tx * 2) * 0.3;
        ctx.fillStyle = `rgba(255,140,50,${flame})`;
        ctx.beginPath();
        ctx.arc(px + 16, py + 20, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c9ccd4';
        roundRectPath(ctx, px + 10, py + 32, 28, 7, 3);
        ctx.fill();
        break;
      }
      case 'V': {
        shadow();
        ctx.fillStyle = '#2c2c34';
        roundRectPath(ctx, px + 4, py + 6, 40, 30, 4);
        ctx.fill();
        const screen = ctx.createLinearGradient(px, py, px, py + 36);
        screen.addColorStop(0, '#7fd4f7');
        screen.addColorStop(1, '#3a7bd5');
        ctx.fillStyle = screen;
        roundRectPath(ctx, px + 8, py + 10, 32, 22, 3);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '800 9px "Nunito", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TV DO VALE', px + 24, py + 24);
        ctx.fillStyle = woodDark;
        ctx.fillRect(px + 10, py + 38, 28, 5);
        break;
      }
      case 'S':
      case 'L': {
        shadow();
        ctx.fillStyle = woodDark;
        roundRectPath(ctx, px + 3, py + 2, 42, 42, 4);
        ctx.fill();
        const colors = ['#d94f4f', '#3a7bd5', '#3ea84b', '#f2be22', '#9b59d0', '#e67e22'];
        for (let shelf = 0; shelf < 3; shelf++) {
          const sy = py + 7 + shelf * 13;
          for (let i = 0; i < 6; i++) {
            ctx.fillStyle = colors[(i + shelf * 2 + tx) % colors.length];
            const h = 8 + ((i * 3 + shelf) % 3);
            ctx.fillRect(px + 7 + i * 6, sy + 10 - h, 4.4, h);
          }
          ctx.fillStyle = wood;
          ctx.fillRect(px + 5, sy + 10, 38, 3);
        }
        break;
      }
      case 'M': {
        shadow();
        ctx.fillStyle = woodDark;
        roundRectPath(ctx, px + 4, py + 16, 40, 26, 4);
        ctx.fill();
        ctx.fillStyle = 'rgba(190,235,250,0.55)';
        roundRectPath(ctx, px + 7, py + 4, 34, 24, 4);
        ctx.fill();
        ctx.strokeStyle = '#7fb6c9';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#f2be22';
        ctx.beginPath();
        ctx.arc(px + 24, py + 16, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'X':
      case 'W': {
        shadow();
        ctx.fillStyle = wood;
        roundRectPath(ctx, px + 2, py + 14, 44, 24, 4);
        ctx.fill();
        ctx.strokeStyle = woodDark;
        ctx.stroke();
        ctx.fillStyle = '#fff8e8';
        ctx.fillRect(px + 12, py + 18, 16, 11);
        ctx.strokeStyle = 'rgba(90,60,30,0.6)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(px + 14, py + 21 + i * 3);
          ctx.lineTo(px + 26, py + 21 + i * 3);
          ctx.stroke();
        }
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.arc(px + 37, py + 22, 4.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'O': {
        shadow();
        ctx.fillStyle = accent;
        roundRectPath(ctx, px + 2, py + 12, 44, 28, 8);
        ctx.fill();
        ctx.globalAlpha = 0.75;
        ctx.fillStyle = '#ffffff';
        roundRectPath(ctx, px + 8, py + 18, 14, 12, 4);
        roundRectPath(ctx, px + 26, py + 18, 14, 12, 4);
        ctx.fill();
        ctx.globalAlpha = 1;
        break;
      }
      case 'P': {
        ctx.fillStyle = '#b8482f';
        ctx.beginPath();
        ctx.moveTo(px + 15, py + 30);
        ctx.lineTo(px + 33, py + 30);
        ctx.lineTo(px + 30, py + 44);
        ctx.lineTo(px + 18, py + 44);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2e8b47';
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + Math.sin(timeSec * 1.6 + tx) * 0.06;
          ctx.beginPath();
          ctx.ellipse(px + 24 + Math.cos(a) * 8, py + 20 + Math.sin(a) * 6, 8, 4.5, a, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }
      case 'F': {
        shadow();
        ctx.fillStyle = '#4a4a52';
        roundRectPath(ctx, px + 3, py + 10, 42, 32, 6);
        ctx.fill();
        const glow = 0.65 + Math.sin(timeSec * 8 + tx) * 0.35;
        ctx.fillStyle = `rgba(255,120,40,${glow})`;
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 24, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.ellipse(px + 24, py + 25, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'A': {
        shadow();
        ctx.fillStyle = '#a8763e';
        roundRectPath(ctx, px + 6, py + 16, 36, 26, 3);
        ctx.fill();
        ctx.strokeStyle = woodDark;
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(px + 6, py + 16);
        ctx.lineTo(px + 42, py + 42);
        ctx.moveTo(px + 42, py + 16);
        ctx.lineTo(px + 6, py + 42);
        ctx.stroke();
        ctx.fillStyle = '#c98e5a';
        roundRectPath(ctx, px + 13, py + 4, 22, 15, 3);
        ctx.fill();
        ctx.stroke();
        break;
      }
      default:
        break;
    }
    void world;
  }

  /**
   * v0.3.0 — Soft cast shadow: contact ellipse + elongated projection whose
   * direction/length/opacity follow the sun. In 'leve' quality (or at night /
   * underground) only the cheap contact ellipse is drawn.
   */
  private drawCastShadow(
    ctx: CanvasRenderingContext2D,
    cx: number,
    groundY: number,
    radiusX: number,
    radiusY: number,
    heightPx: number
  ): void {
    const sun = this.sun;
    if (!this.visualLeve && sun.shadowAlpha > 0.01) {
      const len = heightPx * (sun.shadowLength - 0.35);
      const dx = sun.shadowDx * heightPx * 0.55;
      const dy = sun.shadowDy * heightPx * 0.32;
      ctx.fillStyle = `rgba(24, 30, 18, ${sun.shadowAlpha})`;
      ctx.beginPath();
      ctx.ellipse(
        cx + dx,
        groundY + dy,
        radiusX + len * 0.42,
        radiusY + len * 0.1,
        Math.atan2(dy, dx === 0 ? 0.001 : dx) * 0.35,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(20, 14, 8, 0.26)';
    ctx.beginPath();
    ctx.ellipse(cx, groundY, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Sky gradient + sun/moon + two hill layers in screen space (parallax). */
  private drawParallaxBackdrop(
    ctx: CanvasRenderingContext2D,
    canvasW: number,
    canvasH: number,
    world: WorldState,
    timeSec: number,
    scale: number
  ): void {
    const sun = this.sun;
    const sky = ctx.createLinearGradient(0, 0, 0, canvasH);
    if (world.zone === 'mine') {
      sky.addColorStop(0, '#241a20');
      sky.addColorStop(1, '#171116');
    } else if (sun.darkness > 0.55) {
      sky.addColorStop(0, '#101a3d');
      sky.addColorStop(0.7, '#1d2c52');
      sky.addColorStop(1, '#2a3a5e');
    } else if (sun.warmth > 0.35) {
      sky.addColorStop(0, '#7fb2dd');
      sky.addColorStop(0.55, '#f2c184');
      sky.addColorStop(1, '#f7a56b');
    } else if (world.weather === 'chuvoso') {
      sky.addColorStop(0, '#5d7488');
      sky.addColorStop(1, '#8498a8');
    } else {
      sky.addColorStop(0, '#8fd0f2');
      sky.addColorStop(0.6, '#c4e9f7');
      sky.addColorStop(1, '#e8f7e2');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvasW, canvasH);
    if (world.zone === 'mine') return;

    // Stars at night (seeded, capped; skipped in leve quality)
    if (sun.darkness > 0.4 && !this.visualLeve) {
      ctx.fillStyle = `rgba(255, 252, 230, ${(sun.darkness - 0.4) * 1.4})`;
      for (let i = 0; i < 42; i++) {
        const sx = seededRand(i * 31 + 7) * canvasW;
        const sy = seededRand(i * 47 + 3) * canvasH * 0.45;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // Sun disc travelling east->west, or moon at night
    const bodyX = canvasW * (0.5 + sun.azimuth * 0.38);
    if (sun.elevation > 0.02 && world.weather !== 'chuvoso') {
      const bodyY = canvasH * (0.42 - sun.elevation * 0.34);
      const glow = ctx.createRadialGradient(bodyX, bodyY, 6, bodyX, bodyY, 90);
      glow.addColorStop(0, `rgba(255, 236, 170, ${0.55 + sun.warmth * 0.3})`);
      glow.addColorStop(1, 'rgba(255, 220, 140, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sun.warmth > 0.4 ? '#ffb45e' : '#fff3b0';
      ctx.beginPath();
      ctx.arc(bodyX, bodyY, 26, 0, Math.PI * 2);
      ctx.fill();
    } else if (sun.darkness > 0.3) {
      const moonX = canvasW * 0.78;
      const moonY = canvasH * 0.14;
      ctx.fillStyle = 'rgba(240, 244, 255, 0.92)';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(16, 26, 61, 0.85)';
      ctx.beginPath();
      ctx.arc(moonX + 9, moonY - 5, 17, 0, Math.PI * 2);
      ctx.fill();
    }

    // Two distant hill layers; nearer layer parallaxes faster.
    const layers = this.visualLeve
      ? [{ par: 0.06, base: 0.16, amp: 26, color: 'rgba(74, 116, 84, 0.55)' }]
      : [
          { par: 0.05, base: 0.13, amp: 34, color: 'rgba(96, 140, 110, 0.45)' },
          { par: 0.11, base: 0.2, amp: 26, color: 'rgba(58, 102, 66, 0.6)' },
        ];
    for (let li = 0; li < layers.length; li++) {
      const layer = layers[li];
      const off = -this.cameraX * scale * layer.par + timeSec * (li === 0 ? 1.2 : 2.4);
      ctx.fillStyle =
        sun.darkness > 0.5 ? 'rgba(24, 40, 44, 0.75)' : layer.color;
      ctx.beginPath();
      ctx.moveTo(0, canvasH);
      for (let x = 0; x <= canvasW; x += 48) {
        const y =
          canvasH * layer.base +
          Math.sin((x + off) * 0.006 + li * 2.1) * layer.amp +
          Math.sin((x + off) * 0.017 + li) * layer.amp * 0.35;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(canvasW, canvasH);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** Translucent distant treeline inside the world top edge, parallax-shifted. */
  private drawDistantTreeline(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    world: WorldState
  ): void {
    if (world.zone === 'mine' || this.visualLeve) return;
    const off = -this.cameraX * 0.12;
    const winter = world.season === 'inverno';
    ctx.fillStyle = winter ? 'rgba(90, 120, 140, 0.20)' : 'rgba(30, 74, 38, 0.20)';
    for (let x = -60; x < worldW + 60; x += 42) {
      const px = x + ((off % 42) + 42) % 42;
      const h = 34 + seededRand(Math.floor((x - off) / 42) * 13 + world.zone.length) * 26;
      ctx.beginPath();
      ctx.moveTo(px, 52);
      ctx.lineTo(px + 21, 52 - h);
      ctx.lineTo(px + 42, 52);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** Elongated soft shadows at building bases, swinging with the sun. */
  private drawBuildingShadows(ctx: CanvasRenderingContext2D, world: WorldState): void {
    const sun = this.sun;
    if (world.zone === 'mine' || this.visualLeve || sun.shadowAlpha <= 0.01) return;
    const rects: Record<string, Array<[number, number, number, number]>> = {
      farm: [
        [3, 4.6, 4, 0.5],
        [13, 5.6, 4, 0.5],
        [18, 5.6, 5, 0.5],
        [25, 4.6, 3, 0.5],
      ],
      village: [
        [3, 4.6, 4, 0.5],
        [10, 4.6, 5, 0.5],
        [17, 4.6, 5, 0.5],
        [26, 4.6, 4, 0.5],
        [2, 17.6, 4, 0.5],
      ],
      orchard: [
        [23, 5.6, 5, 0.5],
        [4, 8.6, 8, 0.5],
      ],
      beach: [[22, 6.6, 5, 0.5]],
      lake: [[2, 18.6, 3, 0.5]],
    };
    const list = rects[world.zone];
    if (!list) return;
    const dx = sun.shadowDx * 34;
    const dy = 10 + sun.shadowDy * 26;
    ctx.fillStyle = `rgba(22, 30, 16, ${sun.shadowAlpha * 0.75})`;
    for (const [tx, ty, tw, th] of list) {
      const x = tx * RENDER_TILE;
      const y = ty * RENDER_TILE;
      const w = tw * RENDER_TILE;
      const h = th * RENDER_TILE;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w + dx, y + h + dy);
      ctx.lineTo(x + dx, y + h + dy);
      ctx.closePath();
      ctx.fill();
    }
  }

  private puddlesFor(zone: ZoneId): Array<{ x: number; y: number; r: number; phase: number }> {
    const cached = this.puddleCache.get(zone);
    if (cached) return cached;
    const map = ZONE_MAPS[zone];
    const spots: Array<{ x: number; y: number; r: number; phase: number }> = [];
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        const t = map.tiles[ty][tx];
        if (t !== 'path' && t !== 'grass' && t !== 'sand') continue;
        const seed = tx * 73 + ty * 149 + zone.length * 31;
        if (seededRand(seed) > (t === 'path' ? 0.16 : 0.05)) continue;
        spots.push({
          x: (tx + 0.25 + seededRand(seed + 1) * 0.5) * RENDER_TILE,
          y: (ty + 0.35 + seededRand(seed + 2) * 0.4) * RENDER_TILE,
          r: 11 + seededRand(seed + 3) * 13,
          phase: seededRand(seed + 4),
        });
        if (spots.length >= 30) break;
      }
      if (spots.length >= 30) break;
    }
    this.puddleCache.set(zone, spots);
    return spots;
  }

  /** Reflective rain puddles with expanding ripple rings. */
  private drawPuddles(ctx: CanvasRenderingContext2D, world: WorldState, timeSec: number): void {
    if (world.weather !== 'chuvoso' || world.zone === 'mine') return;
    const spots = this.puddlesFor(world.zone);
    const count = this.visualLeve ? Math.min(12, spots.length) : spots.length;
    for (let i = 0; i < count; i++) {
      const p = spots[i];
      // Water body reflecting the grey sky
      ctx.fillStyle = 'rgba(120, 165, 205, 0.42)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(225, 242, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(p.x - p.r * 0.25, p.y - p.r * 0.12, p.r * 0.45, p.r * 0.16, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Ripple rings from raindrops
      const cycle = (timeSec * 0.9 + p.phase) % 1;
      ctx.strokeStyle = `rgba(230, 246, 255, ${0.55 * (1 - cycle)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * cycle, p.r * 0.42 * cycle, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  /** Lamp post positions per zone (tile coords); pools drawn at dusk/night. */
  private lampPositions(zone: ZoneId): Array<[number, number]> {
    switch (zone) {
      case 'village':
        return [
          [9.2, 9.2],
          [22.4, 9.2],
          [9.2, 15.4],
          [22.4, 15.4],
          [15.5, 7.4],
        ];
      case 'farm':
        return [
          [7.6, 5.9],
          [20.5, 5.9],
        ];
      case 'orchard':
        return [[20.5, 8.4]];
      case 'lake':
        return [[24.5, 10.4]];
      case 'beach':
        return [[15.5, 6.4]];
      default:
        return [];
    }
  }

  private drawLampPosts(ctx: CanvasRenderingContext2D, world: WorldState): void {
    if (world.zone === 'mine') return;
    const lit = this.sun.lampGlow;
    for (const [tx, ty] of this.lampPositions(world.zone)) {
      const x = tx * RENDER_TILE;
      const y = ty * RENDER_TILE;
      this.drawCastShadow(ctx, x, y + 16, 7, 2.6, 34);
      ctx.strokeStyle = '#3d2c1c';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y + 16);
      ctx.lineTo(x, y - 22);
      ctx.stroke();
      // Lantern head: glass brightens as night falls
      const warm = Math.round(150 + lit * 105);
      ctx.fillStyle = `rgb(255, ${warm}, ${Math.round(120 + lit * 60)})`;
      roundRectPath(ctx, x - 5.5, y - 33, 11, 13, 3);
      ctx.fill();
      ctx.strokeStyle = '#2c1e10';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#2c1e10';
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 33);
      ctx.lineTo(x, y - 40);
      ctx.lineTo(x + 8, y - 33);
      ctx.closePath();
      ctx.fill();
    }
  }

  /** Drifting morning fog bands (strongest at dawn, lake/farm, winter). */
  private drawFog(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    worldH: number,
    world: WorldState,
    timeSec: number
  ): void {
    const fog = getFogStrength(world.minutes, world.weather, world.zone, world.season);
    if (fog <= 0.03) return;
    const bands = this.visualLeve ? 2 : 4;
    for (let i = 0; i < bands; i++) {
      const cy = worldH * (0.16 + i * 0.24) + Math.sin(timeSec * 0.12 + i * 1.7) * 14;
      const drift = ((timeSec * (7 + i * 3) + i * 420) % (worldW + 520)) - 260;
      for (let k = 0; k < 2; k++) {
        const cx = drift + k * (worldW * 0.55);
        const rx = 330;
        const ry = 54 + i * 10;
        const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
        g.addColorStop(0, `rgba(238, 246, 250, ${fog * 0.34})`);
        g.addColorStop(1, 'rgba(238, 246, 250, 0)');
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, ry / rx);
        ctx.translate(-cx, -cy);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rx, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  private drawMineNode(ctx: CanvasRenderingContext2D, node: MineNode, timeSec: number): void {
    const px = node.x * RENDER_TILE;
    const py = node.y * RENDER_TILE;
    const palette =
      node.tier === 'crystal'
        ? { main: '#cdb4f6', glow: '#f3eaff', rock: '#3a3350' }
        : node.tier === 'titanium'
        ? { main: '#d7e6f5', glow: '#ffffff', rock: '#39434e' }
        : node.tier === 'treasure'
        ? { main: '#ffd166', glow: '#fff3b0', rock: '#6b4a2a' }
        : node.tier === 'hotspring'
        ? { main: '#5ce0d4', glow: '#d8fffb', rock: '#3d4a4a' }
        : node.tier === 'mithril'
        ? { main: '#5ef2ff', glow: '#e2b8ff', rock: '#3b4259' }
        : node.tier === 'gem'
        ? { main: '#7ae4ff', glow: '#e0fbff', rock: '#4b5059' }
        : node.tier === 'gold'
        ? { main: '#f5c23b', glow: '#fff2a6', rock: '#595044' }
        : node.tier === 'silver'
        ? { main: '#c5d3de', glow: '#f2f8fc', rock: '#52575c' }
        : { main: '#d9763b', glow: '#f7ba86', rock: '#5c4d44' };

    // Ground shadow
    ctx.fillStyle = 'rgba(10, 8, 8, 0.38)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 36, 17, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted cave boulder
    ctx.fillStyle = palette.rock;
    ctx.strokeStyle = '#292421';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px + 8, py + 34);
    ctx.lineTo(px + 11, py + 15);
    ctx.lineTo(px + 24, py + 10);
    ctx.lineTo(px + 38, py + 17);
    ctx.lineTo(px + 40, py + 33);
    ctx.lineTo(px + 24, py + 38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Embedded metallic / gem crystal clusters
    ctx.fillStyle = palette.main;
    ctx.beginPath();
    ctx.moveTo(px + 15, py + 23);
    ctx.lineTo(px + 21, py + 14);
    ctx.lineTo(px + 27, py + 21);
    ctx.lineTo(px + 21, py + 28);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(px + 26, py + 27);
    ctx.lineTo(px + 33, py + 20);
    ctx.lineTo(px + 36, py + 29);
    ctx.closePath();
    ctx.fill();

    // Animated glint sparkle on ore veins
    const glint = 0.4 + Math.sin(timeSec * 4.5 + node.x * 1.7 + node.y) * 0.45;
    ctx.fillStyle = palette.glow;
    ctx.globalAlpha = glint;
    ctx.beginPath();
    ctx.arc(px + 22, py + 16, node.tier === 'gem' || node.tier === 'crystal' || node.tier === 'treasure' ? 3.8 : 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  private drawMailbox(ctx: CanvasRenderingContext2D, world: WorldState, timeSec: number): void {
    const mx = 2 * RENDER_TILE + 24;
    const my = 4 * RENDER_TILE + 24;
    const hasUnread = world.mailbox.some((m) => !m.read);

    // Soft cast shadow
    ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(mx, my + 19, 12, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Timber post
    ctx.fillStyle = '#7c4c24';
    roundRectPath(ctx, mx - 3.5, my - 2, 7, 22, 2);
    ctx.fill();
    ctx.strokeStyle = '#47270e';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Painted rural mailbox dome
    const boxGrad = ctx.createLinearGradient(mx - 12, my - 16, mx + 12, my);
    boxGrad.addColorStop(0, '#5a8cb8');
    boxGrad.addColorStop(1, '#365f85');
    ctx.fillStyle = boxGrad;
    roundRectPath(ctx, mx - 12, my - 15, 24, 15, 6);
    ctx.fill();
    ctx.strokeStyle = '#233f59';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Mail slot front accent
    ctx.fillStyle = '#243c54';
    roundRectPath(ctx, mx - 9, my - 11, 10, 8, 3);
    ctx.fill();

    // Red signal flag (raised if unread mail!)
    ctx.strokeStyle = '#d93838';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (hasUnread) {
      ctx.moveTo(mx + 10, my - 7);
      ctx.lineTo(mx + 10, my - 21);
      ctx.stroke();
      ctx.fillStyle = '#e53935';
      roundRectPath(ctx, mx + 10, my - 22, 9, 6, 1.5);
      ctx.fill();

      // Gentle bobbing parchment envelope indicator
      const bob = Math.sin(timeSec * 4.5) * 2.5;
      const ex = mx;
      const ey = my - 30 + bob;
      ctx.fillStyle = '#fff9e6';
      ctx.strokeStyle = '#75461f';
      ctx.lineWidth = 1.4;
      roundRectPath(ctx, ex - 9, ey - 6, 18, 12, 3);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(ex - 8, ey - 5);
      ctx.lineTo(ex, ey + 1);
      ctx.lineTo(ex + 8, ey - 5);
      ctx.stroke();
    } else {
      ctx.moveTo(mx + 10, my - 7);
      ctx.lineTo(mx + 16, my - 7);
      ctx.stroke();
    }
  }

  private drawLiveWaterAndDetails(
    ctx: CanvasRenderingContext2D,
    world: WorldState,
    timeSec: number
  ): void {
    const isWinter = world.season === 'inverno';
    ctx.lineCap = 'round';

    const drawRipple = (x: number, y: number, len: number, phaseOffset: number, stroke = 'rgba(215, 245, 255, 0.45)') => {
      const drift = Math.sin(timeSec * 2.0 + phaseOffset) * 5;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x + drift, y);
      ctx.quadraticCurveTo(x + len * 0.5 + drift, y - 3, x + len + drift, y);
      ctx.stroke();
    };

    const drawLotus = (cx: number, cy: number, phaseOffset: number) => {
      if (world.season !== 'primavera' && world.season !== 'verao') return;
      const bob = Math.sin(timeSec * 1.9 + phaseOffset) * 1.4;
      ctx.fillStyle = 'rgba(18, 52, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx + 1, cy + 3 + bob, 12, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#368d43';
      ctx.beginPath();
      ctx.arc(cx, cy + bob, 11.5, 0.25, Math.PI * 2 - 0.25);
      ctx.lineTo(cx, cy + bob);
      ctx.fill();
      ctx.fillStyle = '#53b55a';
      ctx.beginPath();
      ctx.arc(cx - 2, cy - 1 + bob, 7, 0.5, Math.PI * 1.6);
      ctx.fill();
      ctx.fillStyle = '#ffa6c9';
      ctx.beginPath();
      ctx.arc(cx - 1.5, cy - 2.5 + bob, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe57f';
      ctx.beginPath();
      ctx.arc(cx - 1.5, cy - 2.5 + bob, 1.8, 0, Math.PI * 2);
      ctx.fill();
    };

    if (world.zone === 'farm') {
      // Pond ripples (cols 23..28, rows 13..18)
      drawRipple(23.8 * RENDER_TILE, 13.9 * RENDER_TILE, 26, 0.4);
      drawRipple(26.0 * RENDER_TILE, 14.8 * RENDER_TILE, 24, 1.7);
      drawRipple(24.4 * RENDER_TILE, 16.5 * RENDER_TILE, 28, 2.8);
      drawRipple(26.6 * RENDER_TILE, 17.6 * RENDER_TILE, 22, 4.1);
      drawLotus(25.2 * RENDER_TILE, 15.1 * RENDER_TILE, 0.5);
      drawLotus(27.3 * RENDER_TILE, 16.9 * RENDER_TILE, 2.1);

      // Animated Spinning Wooden Windmill Sails (centered on windmill tower cols 25..27, rows 2..4)
      const hubX = 25 * RENDER_TILE + 62;
      const hubY = 2 * RENDER_TILE + 42;
      const spin = timeSec * (world.weather === 'ventando' ? 1.75 : 0.75);
      ctx.save();
      ctx.translate(hubX, hubY);
      ctx.rotate(spin);
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI * 0.5);
        // Timber spar
        ctx.strokeStyle = '#5c3314';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -48);
        ctx.stroke();
        // Canvas sail lattice
        ctx.fillStyle = 'rgba(252, 245, 228, 0.92)';
        ctx.strokeStyle = '#8a592b';
        ctx.lineWidth = 1.4;
        roundRectPath(ctx, 2, -46, 14, 34, 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(2, -35);
        ctx.lineTo(16, -35);
        ctx.moveTo(2, -23);
        ctx.lineTo(16, -23);
        ctx.stroke();
      }
      ctx.fillStyle = '#854e22';
      ctx.strokeStyle = '#3d1f0a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else if (world.zone === 'lake') {
      // Mountain Lake ripples (cols 9..22, rows 2..9)
      for (let i = 0; i < 12; i++) {
        const rx = (9.8 + (i % 4) * 3.1 + (i % 2) * 0.5) * RENDER_TILE;
        const ry = (3.0 + Math.floor(i / 4) * 2.1) * RENDER_TILE;
        drawRipple(rx, ry, 28, i * 1.1, isWinter ? 'rgba(240,250,255,0.48)' : 'rgba(205,244,255,0.42)');
      }
      drawLotus(11.2 * RENDER_TILE, 4.2 * RENDER_TILE, 0.4);
      drawLotus(19.4 * RENDER_TILE, 6.8 * RENDER_TILE, 1.9);
      drawLotus(14.5 * RENDER_TILE, 3.5 * RENDER_TILE, 3.1);

      // Hot Spring soothing turquoise shimmer (cols 3..6, rows 4..7)
      drawRipple(3.6 * RENDER_TILE, 5.1 * RENDER_TILE, 24, 0.8, 'rgba(230,255,252,0.58)');
      drawRipple(4.5 * RENDER_TILE, 6.4 * RENDER_TILE, 20, 2.3, 'rgba(230,255,252,0.52)');

      // Fonte Cristalina da Guardiã da Nascente gentle emerald aura at (11, 10)
      const glow = 0.35 + Math.sin(timeSec * 3.1) * 0.25;
      ctx.fillStyle = `rgba(92, 245, 190, ${glow})`;
      ctx.beginPath();
      ctx.arc(11 * RENDER_TILE + 24, 10 * RENDER_TILE + 18, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (world.zone === 'village') {
      // Animated arcing fountain water jets (cols 15..16, rows 11..12)
      const fcx = 16 * RENDER_TILE;
      const fcy = 12 * RENDER_TILE;
      const jetH = 12 + Math.sin(timeSec * 5.5) * 3;
      ctx.strokeStyle = 'rgba(230, 249, 255, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fcx, fcy - 8);
      ctx.quadraticCurveTo(fcx - 14, fcy - 18 - jetH, fcx - 22, fcy + 2);
      ctx.moveTo(fcx, fcy - 8);
      ctx.quadraticCurveTo(fcx + 14, fcy - 18 - jetH, fcx + 22, fcy + 2);
      ctx.stroke();
    } else if (world.zone === 'mine') {
      // Crystal Pool shimmer (cols 3..8, rows 3..7)
      drawRipple(4.0 * RENDER_TILE, 4.4 * RENDER_TILE, 26, 0.6, 'rgba(180, 252, 255, 0.52)');
      drawRipple(5.8 * RENDER_TILE, 5.9 * RENDER_TILE, 24, 2.1, 'rgba(180, 252, 255, 0.45)');
      // Flickering wall torches lighting the mining chambers
      const torches = [
        [14.5, 19.2],
        [17.5, 19.2],
        [11.5, 8.2],
        [20.5, 8.2],
        [5.5, 13.8],
        [25.5, 13.8],
      ];
      for (let i = 0; i < torches.length; i++) {
        const [tx, ty] = torches[i];
        const cx = tx * RENDER_TILE;
        const cy = ty * RENDER_TILE;
        const fl = 1 + Math.sin(timeSec * 11 + i * 2.1) * 0.14;
        ctx.fillStyle = '#5c3416';
        ctx.fillRect(cx - 2.5, cy, 5, 14);
        ctx.fillStyle = '#ff9824';
        ctx.beginPath();
        ctx.arc(cx, cy - 2, 6 * fl, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff199';
        ctx.beginPath();
        ctx.arc(cx, cy - 3, 3.2 * fl, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (world.zone === 'beach') {
      // Rolling white ocean surf foam waves along row 14
      const waveY = 14 * RENDER_TILE + Math.sin(timeSec * 1.9) * 5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let x = 0; x <= MAP_COLS * RENDER_TILE; x += 48) {
        const sy = waveY + Math.sin(x * 0.018 + timeSec * 2.1) * 5;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();

      // Sparkling deep ocean ripples
      for (let i = 0; i < 14; i++) {
        const rx = (1.5 + (i % 7) * 4.3 + (i % 2) * 1.2) * RENDER_TILE;
        const ry = (15.4 + Math.floor(i / 7) * 2.6) * RENDER_TILE;
        drawRipple(rx, ry, 34, i * 0.9, 'rgba(220, 250, 255, 0.45)');
      }
    } else if (world.zone === 'orchard') {
      // Orchard Pond ripples & lily pad (cols 14..18, rows 16..19)
      drawRipple(14.8 * RENDER_TILE, 17.0 * RENDER_TILE, 24, 0.5);
      drawRipple(16.6 * RENDER_TILE, 18.4 * RENDER_TILE, 22, 1.9);
      drawLotus(15.6 * RENDER_TILE, 17.8 * RENDER_TILE, 1.1);
    }

    // Concentric raindrop rings on ponds & lake when raining
    if (world.weather === 'chuvoso' && (world.zone === 'farm' || world.zone === 'lake' || world.zone === 'beach')) {
      const ringCount = world.zone === 'farm' ? 5 : 8;
      for (let i = 0; i < ringCount; i++) {
        const phase = (timeSec * 1.4 + i * 0.37) % 1;
        const rx =
          world.zone === 'farm'
            ? (23.4 + seededRand(i * 19 + 1) * 4.8) * RENDER_TILE
            : world.zone === 'lake'
            ? (9.6 + seededRand(i * 23 + 2) * 12.2) * RENDER_TILE
            : (2 + seededRand(i * 23 + 2) * 27) * RENDER_TILE;
        const ry =
          world.zone === 'farm'
            ? (13.4 + seededRand(i * 29 + 3) * 4.8) * RENDER_TILE
            : world.zone === 'lake'
            ? (2.6 + seededRand(i * 31 + 4) * 6.4) * RENDER_TILE
            : (15.2 + seededRand(i * 31 + 4) * 5.2) * RENDER_TILE;
        ctx.strokeStyle = `rgba(220, 245, 255, ${(1 - phase) * 0.6})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(rx, ry, 2 + phase * 11, 1.2 + phase * 6.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Gentle sunlit portal shimmer at map exits
    const map = ZONE_MAPS[world.zone];
    const pulse = 0.22 + Math.sin(timeSec * 3.2) * 0.1;
    ctx.fillStyle = `rgba(255, 242, 175, ${pulse})`;
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (!map.tiles[ty][tx].startsWith('portal_')) continue;
        ctx.beginPath();
        ctx.ellipse(tx * RENDER_TILE + 24, ty * RENDER_TILE + 24, 16, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawFarmPlot(
    ctx: CanvasRenderingContext2D,
    plot: FarmPlot,
    season: Season,
    timeSec: number
  ): void {
    const px = plot.x * RENDER_TILE;
    const py = plot.y * RENDER_TILE;

    if (plot.tilled) {
      // Raised sculpted dark-loam soil bed with soft cast shadow
      ctx.fillStyle = 'rgba(42, 24, 8, 0.22)';
      roundRectPath(ctx, px + 4, py + 5, RENDER_TILE - 7, RENDER_TILE - 7, 9);
      ctx.fill();

      ctx.fillStyle = plot.watered ? '#4e2e17' : '#8a572d';
      roundRectPath(ctx, px + 3, py + 3, RENDER_TILE - 6, RENDER_TILE - 6, 9);
      ctx.fill();

      // Sunlit top soil ridge highlight
      ctx.fillStyle = plot.watered ? 'rgba(130, 185, 230, 0.14)' : 'rgba(218, 162, 102, 0.20)';
      roundRectPath(ctx, px + 5, py + 5, RENDER_TILE - 10, 9, 5);
      ctx.fill();

      // Organic curved soil furrows
      ctx.strokeStyle = plot.watered ? 'rgba(26, 13, 4, 0.55)' : 'rgba(68, 38, 14, 0.42)';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      for (const fy of [15, 24, 33]) {
        ctx.beginPath();
        ctx.moveTo(px + 9, py + fy);
        ctx.quadraticCurveTo(px + 24, py + fy + 1.5, px + RENDER_TILE - 9, py + fy);
        ctx.stroke();
      }

      // Organic fertilizer emerald-gold flecks
      if (plot.fertilized) {
        const glint = 0.55 + Math.sin(timeSec * 3.8 + plot.x + plot.y) * 0.35;
        ctx.fillStyle = `rgba(148, 245, 118, ${glint})`;
        ctx.beginPath();
        ctx.arc(px + 12, py + 12, 2.2, 0, Math.PI * 2);
        ctx.arc(px + 35, py + 18, 2.0, 0, Math.PI * 2);
        ctx.arc(px + 18, py + 35, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (plot.stone) {
      // Sculpted mossy field boulder (clearable with Enxada -> +1 Pedra)
      ctx.fillStyle = 'rgba(22, 16, 10, 0.28)';
      ctx.beginPath();
      ctx.ellipse(px + 25, py + 34, 15, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const rockGrad = ctx.createRadialGradient(px + 19, py + 21, 2, px + 24, py + 26, 16);
      rockGrad.addColorStop(0, '#c4c9cc');
      rockGrad.addColorStop(0.6, '#8c9296');
      rockGrad.addColorStop(1, '#585d61');
      ctx.fillStyle = rockGrad;
      ctx.beginPath();
      ctx.moveTo(px + 10, py + 31);
      ctx.quadraticCurveTo(px + 11, py + 15, px + 24, py + 14);
      ctx.quadraticCurveTo(px + 37, py + 15, px + 38, py + 31);
      ctx.quadraticCurveTo(px + 24, py + 36, px + 10, py + 31);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3d4145';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Subtle moss tuft on stone (non-winter)
      if (season !== 'inverno') {
        ctx.fillStyle = 'rgba(72, 138, 62, 0.72)';
        ctx.beginPath();
        ctx.ellipse(px + 17, py + 29, 5.5, 2.8, -0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    if (plot.branch) {
      // Dry weathered timber branch (clearable with Foice -> +1 Madeira)
      ctx.fillStyle = 'rgba(22, 16, 10, 0.25)';
      ctx.beginPath();
      ctx.ellipse(px + 24, py + 34, 16, 5, -0.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#4f2c14';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px + 11, py + 31);
      ctx.lineTo(px + 36, py + 20);
      ctx.stroke();

      ctx.strokeStyle = '#8f592c';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(px + 11, py + 31);
      ctx.lineTo(px + 36, py + 20);
      ctx.stroke();

      // Side twig fork
      ctx.strokeStyle = '#73441e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px + 23, py + 25);
      ctx.lineTo(px + 28, py + 15);
      ctx.stroke();

      // Cut end pale wood grain
      ctx.fillStyle = '#e0be8b';
      ctx.beginPath();
      ctx.ellipse(px + 36, py + 20, 2.4, 3.2, 0.3, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    if (plot.weed) {
      const sway = Math.sin(timeSec * 2.4 + plot.x) * 2;
      ctx.strokeStyle = season === 'outono' ? '#8c6b27' : '#2d7d34';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (const [bx, h, lean] of [
        [15, 16, -6],
        [24, 21, 1],
        [33, 15, 6],
      ]) {
        ctx.beginPath();
        ctx.moveTo(px + bx, py + 37);
        ctx.quadraticCurveTo(px + bx + lean * 0.5, py + 37 - h * 0.6, px + bx + lean + sway, py + 37 - h);
        ctx.stroke();
      }
      return;
    }

    if (!plot.cropId) return;

    if (plot.wilted) {
      ctx.strokeStyle = '#6f5c43';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px + 24, py + 35);
      ctx.quadraticCurveTo(px + 18, py + 24, px + 14, py + 28);
      ctx.moveTo(px + 24, py + 35);
      ctx.quadraticCurveTo(px + 30, py + 22, px + 35, py + 27);
      ctx.stroke();
      return;
    }

    const crop = CROPS[plot.cropId];
    const progress = plot.mature ? 1 : plot.growthDays / Math.max(1, crop.daysToGrow);
    const sway = Math.sin(timeSec * 2.3 + plot.x + plot.y) * 1.8;

    if (progress < 0.34) {
      ctx.strokeStyle = '#479e3e';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + 24, py + 34);
      ctx.lineTo(px + 24 + sway * 0.4, py + 23);
      ctx.stroke();
      ctx.fillStyle = '#73d45c';
      ctx.beginPath();
      ctx.ellipse(px + 19 + sway * 0.4, py + 22, 5.2, 3, -0.4, 0, Math.PI * 2);
      ctx.ellipse(px + 29 + sway * 0.4, py + 22, 5.2, 3, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (progress < 0.99) {
      const cx = px + 24 + sway * 0.6;
      const cy = py + 27;
      ctx.fillStyle = '#2a7831';
      for (const [dx, dy, ang] of [
        [-9, 2, -0.5],
        [9, 2, 0.5],
        [0, -6, 0],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, cy + dy, 9.5, 5, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#5ec454';
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy - 3, 6.2, 3.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + 5, cy - 3, 6.2, 3.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      if (plot.giant) {
        ctx.save();
        ctx.translate(px + 24 + sway, py + 28);
        ctx.scale(1.28, 1.28);
        this.drawMatureBotanicalCrop(ctx, 0, 0, plot.cropId, timeSec, plot.x);
        ctx.restore();
      } else {
        this.drawMatureBotanicalCrop(ctx, px + 24 + sway, py + 28, plot.cropId, timeSec, plot.x);
      }
    }
  }

  private drawOrchardTree(
    ctx: CanvasRenderingContext2D,
    tree: OrchardTree,
    season: Season,
    timeSec: number
  ): void {
    const cx = tree.x * RENDER_TILE + 24;
    const cy = tree.y * RENDER_TILE + 16;
    const sway = Math.sin(timeSec * 1.8 + tree.x) * 1.4;
    const fruitDef = ITEMS[tree.fruitItemId];

    // Dynamic cast shadow (v0.3.0)
    this.drawCastShadow(ctx, cx, cy + 28, 24, 8, 52);

    // Trunk
    ctx.fillStyle = '#6b3f1d';
    roundRectPath(ctx, cx - 6, cy + 2, 12, 26, 4);
    ctx.fill();
    ctx.strokeStyle = '#3d200c';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Lush Fruit Tree Canopy
    const leafMid = season === 'inverno' ? '#6c95a6' : season === 'outono' ? '#d47f2f' : '#439c44';
    const leafLight = season === 'inverno' ? '#d4e8f2' : season === 'outono' ? '#f5b84c' : '#73cc5e';
    ctx.fillStyle = leafMid;
    ctx.beginPath();
    ctx.arc(cx - 12 + sway * 0.4, cy - 4, 16, 0, Math.PI * 2);
    ctx.arc(cx + 12 + sway * 0.4, cy - 4, 16, 0, Math.PI * 2);
    ctx.arc(cx + sway * 0.5, cy - 16, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = leafLight;
    ctx.beginPath();
    ctx.arc(cx - 5 + sway * 0.5, cy - 18, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hanging Ripe Fruits!
    if (tree.fruitReady) {
      const fruitPos = [
        [-11, -3],
        [10, -5],
        [0, -14],
        [6, 3],
      ];
      for (const [fx, fy] of fruitPos) {
        ctx.fillStyle = fruitDef.color;
        ctx.strokeStyle = '#5c2614';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx + fx + sway * 0.6, cy + fy, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(cx + fx - 1.5 + sway * 0.6, cy + fy - 1.5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      const glow = 0.5 + Math.sin(timeSec * 4 + tree.x) * 0.4;
      ctx.fillStyle = `rgba(255, 245, 160, ${glow})`;
      ctx.beginPath();
      ctx.arc(cx + 14, cy - 22, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawBeehive(ctx: CanvasRenderingContext2D, hive: Beehive, timeSec: number): void {
    const px = hive.x * RENDER_TILE;
    const py = hive.y * RENDER_TILE;

    ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(px + 24, py + 41, 16, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wooden legs & slatted hive box
    ctx.fillStyle = '#6e421c';
    ctx.fillRect(px + 12, py + 31, 4, 10);
    ctx.fillRect(px + 32, py + 31, 4, 10);
    ctx.fillStyle = '#e3a942';
    roundRectPath(ctx, px + 9, py + 13, 30, 21, 5);
    ctx.fill();
    ctx.strokeStyle = '#6e4216';
    ctx.lineWidth = 1.7;
    ctx.stroke();
    // Slatted horizontal grooves
    ctx.strokeStyle = 'rgba(110, 66, 22, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px + 11, py + 20);
    ctx.lineTo(px + 37, py + 20);
    ctx.moveTo(px + 11, py + 27);
    ctx.lineTo(px + 37, py + 27);
    ctx.stroke();
    // Pitched lid
    ctx.fillStyle = '#b86826';
    roundRectPath(ctx, px + 6, py + 8, 36, 7, 3);
    ctx.fill();
    ctx.strokeStyle = '#52280a';
    ctx.stroke();

    // Orbiting tiny golden honeybees
    for (let i = 0; i < 2; i++) {
      const a = timeSec * (3.2 + i) + hive.x + i * Math.PI;
      const bx = px + 24 + Math.cos(a) * 18;
      const by = py + 14 + Math.sin(a * 1.4) * 7;
      ctx.fillStyle = '#ffd54f';
      ctx.beginPath();
      ctx.ellipse(bx, by, 3, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2b1e0a';
      ctx.fillRect(bx - 0.8, by - 1.5, 1.4, 3);
    }

    // Honey-ready golden drop bubble
    if (hive.honeyReady) {
      const bob = Math.sin(timeSec * 4.5 + hive.x) * 2;
      ctx.fillStyle = '#fff9d9';
      ctx.strokeStyle = '#b36b00';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(px + 24, py - 4 + bob, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hive.floralBonus ? '#ff9f1a' : '#f5b800';
      ctx.beginPath();
      ctx.arc(px + 24, py - 3 + bob, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawHarvestSprite(
    ctx: CanvasRenderingContext2D,
    tx: number,
    ty: number,
    hatColor: string,
    timeSec: number
  ): void {
    const cx = tx * RENDER_TILE + 24;
    const cy = ty * RENDER_TILE + 26;
    const hop = Math.abs(Math.sin(timeSec * 5.2 + tx)) * 5.5;
    const y = cy - hop;

    ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, 9, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tunic
    ctx.fillStyle = hatColor;
    roundRectPath(ctx, cx - 6.5, y - 2, 13, 12, 4);
    ctx.fill();
    // Face
    ctx.fillStyle = '#fde0c4';
    ctx.beginPath();
    ctx.arc(cx, y - 8, 6.2, 0, Math.PI * 2);
    ctx.fill();
    // Pointed Harvest Sprite Hat
    ctx.fillStyle = hatColor;
    ctx.beginPath();
    ctx.moveTo(cx - 8, y - 10);
    ctx.quadraticCurveTo(cx, y - 25, cx + 8, y - 10);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff4b8';
    ctx.beginPath();
    ctx.arc(cx, y - 19, 2, 0, Math.PI * 2);
    ctx.fill();
    // Twinkling eyes
    ctx.fillStyle = '#24140a';
    ctx.beginPath();
    ctx.arc(cx - 2, y - 8, 1.1, 0, Math.PI * 2);
    ctx.arc(cx + 2, y - 8, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawMatureBotanicalCrop(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    cropId: NonNullable<FarmPlot['cropId']>,
    timeSec: number,
    seedX: number
  ): void {
    const crop = CROPS[cropId];

    // Soft ground shadow
    ctx.fillStyle = 'rgba(20, 12, 4, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 9, 13, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lush botanical leaves behind the fruit
    ctx.fillStyle = '#2a7a32';
    ctx.beginPath();
    ctx.ellipse(cx - 9.5, cy - 9, 9.5, 5, -0.55, 0, Math.PI * 2);
    ctx.ellipse(cx + 9.5, cy - 9, 9.5, 5, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5ac250';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 12.5, 7.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    if (cropId === 'nabo') {
      // Botanical shaded turnip with delicate violet-tinted shoulder
      ctx.fillStyle = '#f5eedc';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 11, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(182, 115, 196, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 5, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.ellipse(cx - 4, cy - 1, 3.2, 4.5, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(92, 62, 34, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 11, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (cropId === 'milho') {
      // Golden corn cob peeking through green husks
      ctx.fillStyle = '#f4c838';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 2, 7.5, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b57b18';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = '#479c40';
      ctx.beginPath();
      ctx.ellipse(cx - 6, cy + 3, 4.5, 9, -0.3, 0, Math.PI * 2);
      ctx.ellipse(cx + 6, cy + 3, 4.5, 9, 0.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'pimentao') {
      // Ribbed glossy autumn bell pepper
      ctx.fillStyle = crop.accentColor;
      ctx.beginPath();
      ctx.ellipse(cx - 5, cy + 1, 6.5, 9.5, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 5, cy + 1, 6.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 6.2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1f4f24';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    } else {
      // Glossy shaded fruit / root bulb for tomato, strawberry, potato, eggplant, etc.
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 10.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.accentColor;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.arc(cx + 2.5, cy + 3.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(cx - 3.8, cy - 2.5, 3, 4, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(54, 28, 12, 0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 1, 10.5, 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Soft golden harvest-ready sparkle
    const glow = 0.55 + Math.sin(timeSec * 4.2 + seedX) * 0.4;
    ctx.fillStyle = `rgba(255, 248, 180, ${glow})`;
    ctx.beginPath();
    ctx.arc(cx + 9, cy - 11, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawGroundItem(
    ctx: CanvasRenderingContext2D,
    tx: number,
    ty: number,
    itemId: ItemId,
    timeSec: number
  ): void {
    const cx = tx * RENDER_TILE + 24;
    const cy = ty * RENDER_TILE + 26 + Math.sin(timeSec * 3 + tx) * 2;
    const item = ITEMS[itemId];

    ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, ty * RENDER_TILE + 38, 10.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    if (itemId === 'ovo') {
      ctx.fillStyle = '#f8f1e1';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.2, 9.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(cx - 2.2, cy - 2.5, 2.2, 3.6, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8c6f4a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.2, 9.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = item.color;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = item.accentColor;
      ctx.beginPath();
      ctx.arc(cx - 2.5, cy - 2.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(42, 26, 12, 0.5)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.8, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  private drawTargetReticle(
    ctx: CanvasRenderingContext2D,
    tx: number,
    ty: number,
    timeSec: number,
    secondary = false
  ): void {
    const px = tx * RENDER_TILE;
    const py = ty * RENDER_TILE;
    const alpha = (secondary ? 0.3 : 0.48) + Math.sin(timeSec * 4.2) * 0.18;
    ctx.strokeStyle = secondary ? `rgba(185, 238, 255, ${alpha})` : `rgba(255, 246, 190, ${alpha})`;
    ctx.lineWidth = secondary ? 1.8 : 2.4;
    roundRectPath(ctx, px + 4, py + 4, RENDER_TILE - 8, RENDER_TILE - 8, 9);
    ctx.stroke();
  }

  /**
   * Illustrated 2D Farmer with natural storybook proportions, denim overalls,
   * neckerchief, rolled shirt sleeves, expressive face, hair bangs & signature cap.
   */
  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    world: WorldState,
    showHeldOverhead: boolean,
    timeSec: number
  ): void {
    const { player } = world;
    const app = player.appearance;
    const cx = player.x * RENDER_TILE + 24;
    const cy = player.y * RENDER_TILE + 24;
    const mounted = player.ridingHorse;
    const bob = player.isMoving
      ? Math.abs(Math.sin(player.walkCycle * (mounted ? 8 : 6))) * (mounted ? 4.4 : 3.8)
      : Math.sin(timeSec * 2.2) * 1.0;
    const swing = player.isMoving ? Math.sin(player.walkCycle * 6) * 4 : 0;

    // Dynamic cast shadow (direction/length follow the sun, v0.3.0)
    this.drawCastShadow(ctx, cx, cy + 19, mounted ? 22 : 13.5, mounted ? 6.5 : 5.2, mounted ? 44 : 38);

    // If riding horse Relâmpago, paint chestnut steed beneath farmer!
    if (mounted) {
      const hFlip = player.dir === 'left' ? -1 : 1;
      const gallop = player.isMoving ? Math.sin(player.walkCycle * 9) * 5 : 0;
      ctx.save();
      ctx.translate(cx, cy + 4 - bob * 0.4);
      ctx.scale(hFlip, 1);
      // Legs
      ctx.strokeStyle = '#5e3214';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 5);
      ctx.lineTo(-13 - gallop, 15);
      ctx.moveTo(-5, 5);
      ctx.lineTo(-4 + gallop, 15);
      ctx.moveTo(6, 5);
      ctx.lineTo(5 - gallop, 15);
      ctx.moveTo(12, 5);
      ctx.lineTo(14 + gallop, 15);
      ctx.stroke();
      // Flowing tail
      ctx.strokeStyle = '#3d1e0c';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.quadraticCurveTo(-26, 2 + gallop * 0.3, -24, 10);
      ctx.stroke();
      // Chestnut horse body & saddle
      ctx.fillStyle = '#a85a2a';
      ctx.strokeStyle = '#4d260e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-1, 0, 18.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#c93a32';
      roundRectPath(ctx, -8, -9, 14, 7, 3);
      ctx.fill();
      // Neck & proud head
      ctx.fillStyle = '#a85a2a';
      ctx.beginPath();
      ctx.ellipse(15, -9, 7, 10.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3d1e0c';
      ctx.beginPath();
      ctx.ellipse(11, -11, 3.2, 8.5, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath();
      ctx.ellipse(21, -11, 2.2, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const y = cy - bob - (mounted ? 11 : 0);

    // Sturdy leather farm boots & denim legs
    ctx.fillStyle = app.outfitColor;
    roundRectPath(ctx, cx - 7.5, y + 8, 6, 9 + (swing > 0 ? -1.5 : 1), 2.5);
    ctx.fill();
    roundRectPath(ctx, cx + 1.5, y + 8, 6, 9 + (swing < 0 ? -1.5 : 1), 2.5);
    ctx.fill();

    if (!mounted) {
      ctx.fillStyle = '#633a1d';
      ctx.strokeStyle = '#381f0d';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx - 4.5, cy + 16.5 + (swing > 0 ? -2 : 0), 4.6, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 4.5, cy + 16.5 + (swing < 0 ? -2 : 0), 4.6, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cream shirt sleeves & hands
    ctx.fillStyle = '#faf2e1';
    ctx.strokeStyle = '#59391f';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(cx - 11.5, y + 1 + swing * 0.55, 3.6, 6.2, 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 11.5, y + 1 - swing * 0.55, 3.6, 6.2, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Hands
    ctx.fillStyle = app.skinColor;
    ctx.beginPath();
    ctx.arc(cx - 12.2, y + 6.5 + swing * 0.55, 2.7, 0, Math.PI * 2);
    ctx.arc(cx + 12.2, y + 6.5 - swing * 0.55, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Contoured Overalls Torso (customizable appearance!)
    ctx.fillStyle = app.outfitColor;
    roundRectPath(ctx, cx - 9, y - 5, 18, 17, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 42, 85, 0.22)';
    roundRectPath(ctx, cx + 1, y - 4, 7.5, 15, 3);
    ctx.fill();
    ctx.strokeStyle = '#1b3866';
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, cx - 9, y - 5, 18, 17, 5);
    ctx.stroke();

    // Front overall pocket & golden brass buttons
    ctx.strokeStyle = 'rgba(255, 245, 220, 0.45)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, cx - 5, y + 1, 10, 6, 2);
    ctx.stroke();
    ctx.fillStyle = '#f5ca48';
    ctx.beginPath();
    ctx.arc(cx - 4.8, y - 1.5, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 4.8, y - 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Classic Neckerchief
    ctx.fillStyle = '#d94436';
    ctx.beginPath();
    ctx.moveTo(cx - 7.5, y - 5.5);
    ctx.quadraticCurveTo(cx, y - 1, cx + 7.5, y - 5.5);
    ctx.quadraticCurveTo(cx, y - 8, cx - 7.5, y - 5.5);
    ctx.fill();

    // Head with natural jawline & ear accents
    ctx.fillStyle = app.skinColor;
    ctx.beginPath();
    ctx.arc(cx - 9.5, y - 13, 2.4, 0, Math.PI * 2);
    ctx.arc(cx + 9.5, y - 13, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = app.skinColor;
    ctx.beginPath();
    ctx.ellipse(cx, y - 14.5, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(180, 115, 78, 0.18)';
    ctx.beginPath();
    ctx.arc(cx + 2, y - 12.5, 8.2, 0.1, Math.PI * 0.9);
    ctx.fill();
    ctx.strokeStyle = '#6c4223';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, y - 14.5, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Layered Hair Bangs & Side Tufts
    ctx.fillStyle = app.hairColor;
    ctx.beginPath();
    ctx.ellipse(cx - 8.5, y - 15.5, 3.2, 5.2, 0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 8.5, y - 15.5, 3.2, 5.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    if (player.dir === 'up') {
      ctx.beginPath();
      ctx.arc(cx, y - 14, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boné do fazendeiro (cor personalizável)
    ctx.fillStyle = app.hatColor;
    ctx.beginPath();
    ctx.arc(cx, y - 17.5, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#241b14';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Curved visor facing direction
    ctx.fillStyle = '#d9483b';
    const brimDx = player.dir === 'right' ? 5.5 : player.dir === 'left' ? -5.5 : 0;
    ctx.beginPath();
    ctx.ellipse(cx + brimDx, y - 17.5, 9.5, 3.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7d241b';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Expressive eyes, warm smile & subtle rosy cheeks
    if (player.dir !== 'up') {
      const eyeShift = player.dir === 'right' ? 2.4 : player.dir === 'left' ? -2.4 : 0;
      ctx.fillStyle = '#2d1a0d';
      ctx.beginPath();
      ctx.ellipse(cx - 3.4 + eyeShift, y - 12.5, 1.4, 2.0, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 3.4 + eyeShift, y - 12.5, 1.4, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - 3.8 + eyeShift, y - 13.3, 0.65, 0, Math.PI * 2);
      ctx.arc(cx + 3.0 + eyeShift, y - 13.3, 0.65, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(235, 115, 115, 0.36)';
      ctx.beginPath();
      ctx.ellipse(cx - 5.8 + eyeShift, y - 10, 2.1, 1.1, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 5.8 + eyeShift, y - 10, 2.1, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      // Gentle smile
      ctx.strokeStyle = '#9c523e';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx + eyeShift * 0.7, y - 9.2, 2.1, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }

    if (player.actionAnimTimer > 0 && player.actionTool) {
      this.drawToolSwing(ctx, cx, y, player.dir, player.actionTool);
    }

    // PS1-style animated sweat-drop fatigue indicator when exhausted
    if (player.stamina <= 20 || player.fatigue >= 50) {
      const dropPhase = (timeSec * 2.2) % 1;
      const sx = cx + 13;
      const sy = y - 22 + dropPhase * 10;
      ctx.globalAlpha = 1 - dropPhase * 0.7;
      ctx.fillStyle = player.fatigue >= 75 ? '#80c4ff' : '#9ee2ff';
      ctx.strokeStyle = '#255e8a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 4.5);
      ctx.quadraticCurveTo(sx + 3.8, sy + 1, sx, sy + 3.5);
      ctx.quadraticCurveTo(sx - 3.8, sy + 1, sx, sy - 4.5);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Overhead Held Item Bubble (only when slot 6 active)
    if (showHeldOverhead && player.heldItem && world.inventory[player.heldItem]) {
      const def = ITEMS[player.heldItem];
      ctx.fillStyle = 'rgba(255, 248, 232, 0.94)';
      ctx.strokeStyle = '#5c3619';
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(cx, y - 36, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = def.color;
      ctx.beginPath();
      ctx.arc(cx, y - 36, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = def.accentColor;
      ctx.beginPath();
      ctx.arc(cx - 2, y - 38, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawToolSwing(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    dir: Direction,
    tool: string
  ): void {
    const dx = dir === 'left' ? -22 : dir === 'right' ? 22 : 4;
    const dy = dir === 'up' ? -18 : dir === 'down' ? 18 : 4;
    ctx.save();
    ctx.translate(cx + dx, cy + dy);
    if (tool === 'regador') {
      ctx.fillStyle = '#3b8ad1';
      roundRectPath(ctx, -9, -7, 16, 13, 4);
      ctx.fill();
      ctx.strokeStyle = '#1d4f7a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (tool === 'vara') {
      ctx.strokeStyle = '#8b572a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.quadraticCurveTo(4, -14, 14, -18);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(220, 245, 255, 0.85)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(14, -18);
      ctx.lineTo(18, 12);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#8c5527';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 8);
      ctx.lineTo(8, -8);
      ctx.stroke();
      ctx.fillStyle = '#dce4e8';
      ctx.strokeStyle = '#546e7a';
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, 4, -14, 10, 9, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawVillager(
    ctx: CanvasRenderingContext2D,
    vid: VillagerId,
    tileX: number,
    tileY: number,
    world: WorldState,
    timeSec: number,
    moving = false
  ): void {
    const def = VILLAGERS[vid];
    const cx = tileX * RENDER_TILE + 24;
    const cy = tileY * RENDER_TILE + 24;
    // Walking bob while gliding between routine stops (v0.3.0)
    const bob = moving
      ? Math.abs(Math.sin(timeSec * 9 + tileX)) * 3.2
      : Math.sin(timeSec * 2.1 + tileX) * 1.2;
    const y = cy - bob;

    this.drawCastShadow(ctx, cx, cy + 19, 13, 5, 38);

    // Boots
    ctx.fillStyle = '#59371e';
    ctx.beginPath();
    ctx.ellipse(cx - 4.5, cy + 16.5, 4, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 4.5, cy + 16.5, 4, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Arms
    ctx.fillStyle = def.outfitColor;
    ctx.strokeStyle = 'rgba(42, 24, 12, 0.55)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(cx - 11, y + 2, 3.4, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 11, y + 2, 3.4, 6, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Contoured Dress / Tunic
    ctx.fillStyle = def.outfitColor;
    roundRectPath(ctx, cx - 9.5, y - 5, 19, 20, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(42, 24, 12, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Accent Apron / Collar
    ctx.fillStyle = def.accentColor;
    roundRectPath(ctx, cx - 5, y, 10, 12, 3.5);
    ctx.fill();

    // Head
    ctx.fillStyle = def.skinColor;
    ctx.beginPath();
    ctx.ellipse(cx, y - 14.5, 9.6, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6c4223';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Layered Hair
    ctx.fillStyle = def.hairColor;
    ctx.beginPath();
    ctx.arc(cx, y - 16.8, 10.6, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 9, y - 11.5, 3.4, 7.2, 0.14, 0, Math.PI * 2);
    ctx.ellipse(cx + 9, y - 11.5, 3.4, 7.2, -0.14, 0, Math.PI * 2);
    ctx.fill();

    // Eyes & Smile
    ctx.fillStyle = '#2d1a0d';
    ctx.beginPath();
    ctx.ellipse(cx - 3.4, y - 12.5, 1.4, 2.0, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 3.4, y - 12.5, 1.4, 2.0, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 3.8, y - 13.3, 0.65, 0, Math.PI * 2);
    ctx.arc(cx + 3.0, y - 13.3, 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b55b4b';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(cx, y - 9.4, 2.3, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Warm name label when player is nearby (with heart badge for married spouse!)
    const dist = Math.hypot(world.player.x - tileX, world.player.y - tileY);
    if (dist < 3.4) {
      const label = world.story.spouseId === vid ? `♥ ${def.name}` : def.name;
      ctx.font = '800 12px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.85)';
      ctx.strokeText(label, cx, y - 30);
      ctx.fillStyle = world.story.spouseId === vid ? '#ffb3c6' : '#fff6d6';
      ctx.fillText(label, cx, y - 30);
    }
  }

  /**
   * Natural semi-realistic 2D animal silhouettes (feathered hen, quadruped dairy cow, loyal farm dog).
   */
  private drawAnimal(ctx: CanvasRenderingContext2D, animal: Animal, timeSec: number): void {
    const cx = animal.x * RENDER_TILE + 24;
    const cy = animal.y * RENDER_TILE + 26;
    const facingLeft = animal.dir === 'left';
    const flip = facingLeft ? -1 : 1;
    const hop = Math.abs(Math.sin(timeSec * 3.4 + animal.x * 2)) * (animal.type === 'cow' ? 1.4 : 2.6);
    const y = cy - hop;

    this.drawCastShadow(ctx, cx, cy + 13, animal.type === 'cow' ? 21 : 13, 5, animal.type === 'cow' ? 30 : 20);

    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(flip, 1);

    if (animal.type === 'chicken') {
      // Slender legs
      ctx.strokeStyle = '#d98c24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, 7);
      ctx.lineTo(-4, 13);
      ctx.moveTo(3, 7);
      ctx.lineTo(4, 13);
      ctx.stroke();

      // Tail feathers
      ctx.fillStyle = '#e8dec8';
      ctx.strokeStyle = '#7d654d';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(-11, -3, 6, 4, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Plump feathered body
      ctx.fillStyle = '#fbf7ee';
      ctx.beginPath();
      ctx.ellipse(-1, 2, 11.5, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wing contour
      ctx.fillStyle = '#efe5d1';
      ctx.beginPath();
      ctx.ellipse(-2, 2.5, 7, 4.5, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Upright head
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8, -5, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Red comb & wattle
      ctx.fillStyle = '#de3535';
      ctx.beginPath();
      ctx.arc(7, -11.5, 2.8, 0, Math.PI * 2);
      ctx.arc(10, -10.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(11.5, -1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Golden pointed beak & eye
      ctx.fillStyle = '#f2a224';
      ctx.beginPath();
      ctx.moveTo(13, -5.5);
      ctx.lineTo(17.5, -4);
      ctx.lineTo(13, -2.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#2a180d';
      ctx.beginPath();
      ctx.arc(10, -6, 1.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.type === 'cow') {
      // Four hooves & legs
      ctx.fillStyle = '#e6ded1';
      ctx.strokeStyle = '#5c4d40';
      ctx.lineWidth = 1.3;
      for (const lx of [-13, -6, 6, 12]) {
        roundRectPath(ctx, lx - 2.5, 5, 5, 9, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3b332d';
        ctx.fillRect(lx - 2.3, 11.5, 4.6, 2.5);
        ctx.fillStyle = '#e6ded1';
      }

      // Tail with tuft
      ctx.strokeStyle = '#635346';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-18, -3);
      ctx.quadraticCurveTo(-24, 2, -22, 8);
      ctx.stroke();

      // Quadruped dairy cow body
      ctx.fillStyle = '#faf6ee';
      ctx.strokeStyle = '#5c4d40';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-2, -1, 18.5, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Organic dark Holstein patches
      ctx.fillStyle = '#302a26';
      ctx.beginPath();
      ctx.ellipse(-8, -4, 6.5, 4.8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(5, 2, 5.2, 4.5, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Head & Ears
      ctx.fillStyle = '#faf6ee';
      ctx.beginPath();
      ctx.ellipse(15, -6, 8.5, 7.2, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Floppy ear & small ivory horns
      ctx.fillStyle = '#302a26';
      ctx.beginPath();
      ctx.ellipse(9, -9, 3.8, 2.2, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e5cf9c';
      ctx.beginPath();
      ctx.ellipse(12, -13, 2, 3.2, -0.25, 0, Math.PI * 2);
      ctx.ellipse(17, -13, 2, 3.2, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Soft pink muzzle & nostrils
      ctx.fillStyle = '#f5b8c8';
      ctx.beginPath();
      ctx.ellipse(20, -3.5, 5.5, 4.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#854c5a';
      ctx.beginPath();
      ctx.arc(19.5, -4, 1, 0, Math.PI * 2);
      ctx.arc(22.2, -3.5, 1, 0, Math.PI * 2);
      ctx.fill();

      // Gentle dark eye
      ctx.fillStyle = '#2a180d';
      ctx.beginPath();
      ctx.arc(15.5, -7.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.type === 'sheep') {
      // Four slender dark hooves
      ctx.fillStyle = '#4a3d36';
      for (const lx of [-9, -3, 4, 9]) {
        roundRectPath(ctx, lx - 2, 5, 4, 8, 1.6);
        ctx.fill();
      }
      // Fluffy cloud-like woolly fleece body (puffier when wool is ready to shear!)
      const woolColor = animal.productReady ? '#fdfaf2' : '#e8decb';
      const woolR = animal.productReady ? 9.5 : 7.2;
      ctx.fillStyle = woolColor;
      ctx.strokeStyle = '#857766';
      ctx.lineWidth = 1.3;
      for (const [wx, wy, r] of [
        [-9, 0, woolR * 0.85],
        [-2, -5, woolR],
        [6, -3, woolR * 0.9],
        [-3, 3, woolR * 0.9],
        [5, 3, woolR * 0.82],
      ]) {
        ctx.beginPath();
        ctx.arc(wx, wy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Cute dark sheep face & floppy ears
      ctx.fillStyle = '#5c4b42';
      ctx.beginPath();
      ctx.ellipse(13, -3.5, 6.2, 5.4, 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(9, -6.5, 3.2, 2.0, -0.5, 0, Math.PI * 2);
      ctx.fill();
      // Wool tuft on forehead
      ctx.fillStyle = woolColor;
      ctx.beginPath();
      ctx.arc(11.5, -8, 3.2, 0, Math.PI * 2);
      ctx.fill();
      // Gentle bright eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(14.5, -4.5, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241812';
      ctx.beginPath();
      ctx.arc(14.9, -4.5, 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (animal.type === 'horse') {
      // Noble Chestnut Farm Horse (Relâmpago)
      ctx.fillStyle = '#733b18';
      ctx.strokeStyle = '#3d1d0a';
      ctx.lineWidth = 1.3;
      for (const lx of [-12, -5, 6, 12]) {
        roundRectPath(ctx, lx - 2.4, 4, 4.8, 10.5, 2);
        ctx.fill();
        ctx.stroke();
      }
      // Flowing tail
      ctx.strokeStyle = '#3a1b0a';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.quadraticCurveTo(-25, 2, -23, 10);
      ctx.stroke();
      // Sleek chestnut body
      ctx.fillStyle = '#a85a2a';
      ctx.strokeStyle = '#4d260e';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-1, -1, 18.5, 10.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Red saddle blanket
      ctx.fillStyle = '#c93a32';
      roundRectPath(ctx, -7, -10, 13, 8, 3);
      ctx.fill();
      // Neck, dark mane & head with white blaze
      ctx.fillStyle = '#a85a2a';
      ctx.beginPath();
      ctx.ellipse(14, -9, 7, 10.5, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a1b0a';
      ctx.beginPath();
      ctx.ellipse(10, -11, 3.2, 8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff5e6';
      ctx.beginPath();
      ctx.ellipse(20, -10, 2.2, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241208';
      ctx.beginPath();
      ctx.arc(16.5, -12, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Loyal Golden Farm Dog (Bolinha)
      const tailWag = Math.sin(timeSec * 10) * 3;
      ctx.strokeStyle = '#b56e2d';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.quadraticCurveTo(-16, -4 + tailWag, -14, -9 + tailWag);
      ctx.stroke();

      // Paws
      ctx.fillStyle = '#c47d38';
      ctx.strokeStyle = '#5e3412';
      ctx.lineWidth = 1.2;
      for (const lx of [-8, -2, 4, 9]) {
        roundRectPath(ctx, lx - 2, 5, 4.2, 7.5, 2);
        ctx.fill();
        ctx.stroke();
      }

      // Golden retriever body
      ctx.fillStyle = '#d9934a';
      ctx.beginPath();
      ctx.ellipse(-1, 2, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Red neckerchief bandana
      ctx.fillStyle = '#e53946';
      ctx.beginPath();
      ctx.ellipse(7.5, 1, 4.5, 5.2, 0.25, 0, Math.PI * 2);
      ctx.fill();

      // Head & friendly snout
      ctx.fillStyle = '#e39f54';
      ctx.beginPath();
      ctx.arc(9.5, -5.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f2bd7c';
      ctx.beginPath();
      ctx.ellipse(14.5, -4, 4.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Floppy brown ear
      ctx.fillStyle = '#854c1e';
      ctx.beginPath();
      ctx.ellipse(5.5, -4.5, 3, 5.5, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Eye & dark nose
      ctx.fillStyle = '#2a180d';
      ctx.beginPath();
      ctx.arc(11.5, -7, 1.5, 0, Math.PI * 2);
      ctx.arc(17.5, -4.8, 1.9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Floating product-ready bubble (with golden aura for 6+ heart Grade-S animals!)
    if (animal.productReady) {
      const bY = y - 24 + Math.sin(timeSec * 4.2) * 2.2;
      const isGold = animal.hearts >= 6;
      ctx.fillStyle = isGold ? '#fff2a6' : '#fff9e6';
      ctx.strokeStyle = isGold ? '#c98a0c' : '#6c4221';
      ctx.lineWidth = isGold ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.arc(cx, bY, 9.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isGold ? '#f5b800' : animal.type === 'cow' ? '#58a8e2' : '#f2b830';
      ctx.beginPath();
      ctx.arc(cx, bY, 4.4, 0, Math.PI * 2);
      ctx.fill();
    }

    if (animal.heartBubbleTimer > 0) {
      this.drawSmoothHeart(ctx, cx, y - 24, 7, '#e84366');
    }
  }

  private drawSmoothHeart(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    color: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.65);
    ctx.bezierCurveTo(-size, 0, -size, -size * 0.8, 0, -size * 0.25);
    ctx.bezierCurveTo(size, -size * 0.8, size, 0, 0, size * 0.65);
    ctx.fill();
    ctx.restore();
  }

  private drawFestivalDecorations(ctx: CanvasRenderingContext2D, timeSec: number): void {
    const colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'];
    ctx.strokeStyle = '#5c3a1f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(9 * RENDER_TILE, 7 * RENDER_TILE);
    ctx.quadraticCurveTo(16 * RENDER_TILE, 8.0 * RENDER_TILE, 23 * RENDER_TILE, 7 * RENDER_TILE);
    ctx.stroke();
    for (let i = 0; i < 15; i++) {
      const t = i / 14;
      const x = (9 + t * 14) * RENDER_TILE;
      const sag = Math.sin(t * Math.PI) * 24;
      const y = 7 * RENDER_TILE + sag + Math.sin(timeSec * 3 + i) * 2;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.moveTo(x - 7, y);
      ctx.lineTo(x + 7, y);
      ctx.lineTo(x, y + 13);
      ctx.closePath();
      ctx.fill();
    }
  }

  private drawZoneSignposts(ctx: CanvasRenderingContext2D, zone: string, timeSec: number): void {
    const drawSign = (tx: number, ty: number, dir: 'right' | 'left' | 'up' | 'down', label: string) => {
      const cx = tx * RENDER_TILE + 24;
      const cy = ty * RENDER_TILE + 20 + Math.sin(timeSec * 2.8) * 1.0;
      ctx.fillStyle = 'rgba(20, 14, 8, 0.22)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 20, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6c3e1c';
      roundRectPath(ctx, cx - 3, cy + 4, 6, 17, 2);
      ctx.fill();
      ctx.fillStyle = '#c28342';
      roundRectPath(ctx, cx - 28, cy - 10, 56, 18, 5);
      ctx.fill();
      ctx.strokeStyle = '#4a260d';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const arrow = dir === 'right' ? '→' : dir === 'left' ? '←' : dir === 'up' ? '↑' : '↓';
      ctx.font = '800 10px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff9e0';
      ctx.fillText(`${label} ${arrow}`, cx, cy + 2.5);
    };

    if (zone === 'farm') {
      drawSign(29.8, 4.2, 'right', 'Vila');
      drawSign(28.5, 1.0, 'up', 'Lago');
      drawSign(20.5, 19.6, 'down', 'Praia');
      drawSign(1.2, 12.2, 'left', 'Pomar');
    } else if (zone === 'village') {
      drawSign(1.2, 4.2, 'left', 'Fazenda');
      drawSign(23.5, 1.0, 'up', 'Lago');
      drawSign(15.5, 19.6, 'down', 'Praia');
    } else if (zone === 'lake') {
      drawSign(6.5, 19.6, 'down', 'Fazenda');
      drawSign(24.5, 19.6, 'down', 'Vila');
      drawSign(25.5, 1.2, 'up', 'Mina');
      drawSign(1.2, 11.2, 'left', 'Pomar');
    } else if (zone === 'mine') {
      drawSign(17.5, 19.2, 'down', 'Lago');
    } else if (zone === 'beach') {
      drawSign(6.5, 1.1, 'up', 'Fazenda');
      drawSign(15.5, 1.1, 'up', 'Vila');
    } else if (zone === 'orchard') {
      drawSign(30.0, 12.2, 'right', 'Fazenda');
      drawSign(30.0, 4.2, 'right', 'Lago');
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, world: WorldState): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = p.kind === 'weather' ? 0.85 : alpha;

      if (p.kind === 'heart') {
        this.drawSmoothHeart(ctx, p.x, p.y, p.size, p.color);
      } else if (p.kind === 'weather' && world.weather === 'chuvoso') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 3, p.y + 13);
        ctx.stroke();
      } else if (p.kind === 'weather' && (world.season === 'primavera' || world.season === 'outono')) {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawAmbientWildlifeAndClouds(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    worldH: number,
    world: WorldState,
    timeSec: number
  ): void {
    // 1. Slow drifting soft cloud shadows across sunlit valley
    if (world.weather === 'ensolarado' || world.weather === 'ventando') {
      const speed = world.weather === 'ventando' ? 28 : 13;
      ctx.fillStyle = 'rgba(20, 42, 32, 0.055)';
      for (let i = 0; i < 3; i++) {
        const cx = ((timeSec * speed + i * 380) % (worldW + 260)) - 130;
        const cy = 110 + i * 210 + Math.sin(timeSec * 0.25 + i) * 20;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 110 + i * 18, 42 + i * 6, -0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1b. Golden Summer sunlit diagonal sunbeams
    if (world.season === 'verao' && world.weather === 'ensolarado' && world.minutes >= 420 && world.minutes < 1020) {
      ctx.save();
      const beamAlpha = 0.065 + Math.sin(timeSec * 0.6) * 0.015;
      ctx.fillStyle = `rgba(255, 240, 175, ${beamAlpha})`;
      for (let i = 0; i < 3; i++) {
        const bx = 220 + i * 420;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx + 115, 0);
        ctx.lineTo(bx - 90, worldH);
        ctx.lineTo(bx - 210, worldH);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Fluttering butterflies in Spring/Summer daylight
    if (
      (world.season === 'primavera' || world.season === 'verao') &&
      world.weather === 'ensolarado' &&
      world.minutes < 1050
    ) {
      const count = world.season === 'primavera' ? 5 : 3;
      for (let i = 0; i < count; i++) {
        const bx = ((timeSec * (16 + i * 4) + i * 240) % (worldW - 120)) + 60;
        const by = 140 + i * 145 + Math.sin(timeSec * 3.1 + i * 2) * 28;
        const flap = Math.abs(Math.sin(timeSec * 12 + i)) * 4.5 + 1.5;
        ctx.fillStyle = i % 3 === 0 ? '#ffe066' : i % 3 === 1 ? '#ffb8d9' : '#9be8ff';
        ctx.beginPath();
        ctx.ellipse(bx - 2.5, by, flap, 2.8, -0.4, 0, Math.PI * 2);
        ctx.ellipse(bx + 2.5, by, flap, 2.8, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 3. Living flocks of songbirds (or white coastal seagulls on Beach) gliding across the valley
    if (world.weather !== 'chuvoso' && world.minutes < 1120) {
      const isBeach = world.zone === 'beach';
      const birdCount = world.season === 'inverno' ? 2 : 4;
      for (let i = 0; i < birdCount; i++) {
        const speed = (isBeach ? 36 : 44) + i * 7;
        const birdX = ((timeSec * speed + i * 310) % (worldW + 320)) - 160;
        const birdY = 72 + i * 120 + Math.sin(timeSec * 0.9 + i * 1.4) * 22;
        const wing = Math.sin(timeSec * (8.5 + i * 0.7) + i) * 4.6;
        // Soft ground shadow below gliding bird
        ctx.fillStyle = 'rgba(20, 28, 22, 0.14)';
        ctx.beginPath();
        ctx.ellipse(birdX + 8, birdY + 34, 6, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = isBeach ? 'rgba(252, 252, 255, 0.88)' : 'rgba(54, 42, 34, 0.62)';
        ctx.lineWidth = isBeach ? 2.4 : 2.0;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(birdX - 9, birdY + wing);
        ctx.quadraticCurveTo(birdX - 3, birdY - 3.5, birdX, birdY);
        ctx.quadraticCurveTo(birdX + 3, birdY - 3.5, birdX + 9, birdY + wing);
        ctx.stroke();
      }
    }

    // 4. Easter Egg Visual: Cute Golden River Otter peeking in Mountain Lake (in rain or once discovered!)
    if (
      world.zone === 'lake' &&
      (world.weather === 'chuvoso' || world.discoveredSecrets.includes('kappa_lake'))
    ) {
      const kx = 15.5 * RENDER_TILE;
      const ky = 6.1 * RENDER_TILE + Math.sin(timeSec * 2.4) * 2.5;
      const bobVisible = Math.sin(timeSec * 0.55) > -0.35;
      if (bobVisible) {
        // Water ripple rings around the Golden Otter
        ctx.strokeStyle = 'rgba(220, 248, 255, 0.65)';
        ctx.lineWidth = 1.6;
        const ripR = 14 + ((timeSec * 12) % 10);
        ctx.beginPath();
        ctx.ellipse(kx, ky + 6, ripR, ripR * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Little rounded otter ears
        ctx.fillStyle = '#b57b3c';
        ctx.strokeStyle = '#5c3a18';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(kx - 8, ky - 6, 3.6, 0, Math.PI * 2);
        ctx.arc(kx + 8, ky - 6, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Warm golden-brown otter head
        ctx.fillStyle = '#cf9248';
        ctx.beginPath();
        ctx.ellipse(kx, ky, 10.8, 9.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Soft cream muzzle
        ctx.fillStyle = '#f7e5c3';
        ctx.beginPath();
        ctx.ellipse(kx, ky + 3, 6.2, 4.2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Cute eyes & dark button nose
        ctx.fillStyle = '#24170c';
        ctx.beginPath();
        ctx.arc(kx - 4, ky - 1.2, 1.5, 0, Math.PI * 2);
        ctx.arc(kx + 4, ky - 1.2, 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(kx, ky + 1.5, 2.2, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Tiny whiskers
        ctx.strokeStyle = '#6e4c2b';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(kx - 5, ky + 2.5);
        ctx.lineTo(kx - 11, ky + 1.8);
        ctx.moveTo(kx - 5, ky + 4);
        ctx.lineTo(kx - 11, ky + 4.8);
        ctx.moveTo(kx + 5, ky + 2.5);
        ctx.lineTo(kx + 11, ky + 1.8);
        ctx.moveTo(kx + 5, ky + 4);
        ctx.lineTo(kx + 11, ky + 4.8);
        ctx.stroke();
      }
    }

    // 5. Easter Egg Visual: Hand-painted Rainbow Arc during Rain outdoors!
    if (world.weather === 'chuvoso' && world.zone !== 'mine') {
      const rx = worldW * 0.56;
      const ry = 235;
      const rainbowColors = [
        'rgba(255, 92, 114, 0.22)',
        'rgba(255, 168, 76, 0.22)',
        'rgba(255, 232, 92, 0.22)',
        'rgba(102, 224, 138, 0.22)',
        'rgba(92, 196, 255, 0.22)',
        'rgba(166, 128, 255, 0.22)',
      ];
      ctx.save();
      ctx.lineWidth = 9;
      for (let i = 0; i < rainbowColors.length; i++) {
        ctx.strokeStyle = rainbowColors[i];
        ctx.beginPath();
        ctx.arc(rx, ry, 240 - i * 9, Math.PI * 1.08, Math.PI * 1.92);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private drawDaylightOverlay(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    worldH: number,
    world: WorldState,
    seasonTint: string,
    timeSec: number
  ): void {
    if (world.zone === 'mine') {
      // Underground cavern warm torchlight atmosphere (independent of outdoor sun)
      ctx.fillStyle = 'rgba(18, 12, 22, 0.24)';
      ctx.fillRect(0, 0, worldW, worldH);
      const torches = [
        [14.5, 19.2],
        [17.5, 19.2],
        [11.5, 8.2],
        [20.5, 8.2],
        [5.5, 13.8],
        [25.5, 13.8],
      ];
      for (const [tx, ty] of torches) {
        const gx = tx * RENDER_TILE;
        const gy = ty * RENDER_TILE;
        const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, 155);
        g.addColorStop(0, 'rgba(255, 208, 112, 0.32)');
        g.addColorStop(0.55, 'rgba(255, 154, 52, 0.10)');
        g.addColorStop(1, 'rgba(255, 140, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, 155, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    const sun = this.sun;
    ctx.fillStyle = seasonTint;
    ctx.fillRect(0, 0, worldW, worldH);

    // Wet-ground darkening + grey rain veil (v0.3.0)
    const wet = getWetGroundStrength(world.weather);
    if (wet > 0) {
      ctx.fillStyle = `rgba(28, 44, 66, ${0.16 * wet})`;
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // Directional warm wash at dawn/dusk, coming from the sun's side
    if (sun.warmth > 0.03) {
      const fromLeft = sun.azimuth < 0;
      const grad = ctx.createLinearGradient(fromLeft ? worldW : 0, 0, fromLeft ? 0 : worldW, worldH * 0.7);
      grad.addColorStop(0, `rgba(255, 150, 64, ${sun.warmth * 0.30})`);
      grad.addColorStop(0.55, `rgba(255, 176, 92, ${sun.warmth * 0.12})`);
      grad.addColorStop(1, 'rgba(255, 176, 92, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // Night darkness (respecting the player's night-brightness setting)
    if (sun.darkness > 0.01) {
      const nightScale = world.settings.nightBrightness === 'bright' ? 0.58 : 1;
      ctx.fillStyle = `rgba(14, 22, 62, ${(0.10 + sun.darkness * 0.42) * nightScale})`;
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // Soft vignette to seat the scene (skipped in leve quality)
    if (!this.visualLeve) {
      const vig = ctx.createRadialGradient(
        worldW / 2, worldH / 2, Math.min(worldW, worldH) * 0.42,
        worldW / 2, worldH / 2, Math.max(worldW, worldH) * 0.72
      );
      vig.addColorStop(0, 'rgba(10, 16, 8, 0)');
      vig.addColorStop(1, `rgba(10, 16, 8, ${0.13 + sun.darkness * 0.12})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, worldW, worldH);
    }

    // Warm cozy window & lantern halos + dancing golden fireflies at dusk/night!
    if (world.minutes >= 1060) {
      const glowStrength = Math.min(1, (world.minutes - 1060) / 140);
      const drawWarmHalo = (gx: number, gy: number, rad: number) => {
        const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, rad);
        g.addColorStop(0, `rgba(255, 224, 130, ${0.42 * glowStrength})`);
        g.addColorStop(0.55, `rgba(255, 178, 72, ${0.16 * glowStrength})`);
        g.addColorStop(1, 'rgba(255, 160, 50, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(gx, gy, rad, 0, Math.PI * 2);
        ctx.fill();
      };

      // Light pools on the ground around lamp posts (v0.3.0)
      for (const [tx, ty] of this.lampPositions(world.zone)) {
        const gx = tx * RENDER_TILE;
        const gy = ty * RENDER_TILE + 14;
        const pool = ctx.createRadialGradient(gx, gy, 6, gx, gy, 92);
        pool.addColorStop(0, `rgba(255, 216, 130, ${0.34 * glowStrength})`);
        pool.addColorStop(1, 'rgba(255, 180, 80, 0)');
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(1, 0.55);
        ctx.translate(-gx, -gy);
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.arc(gx, gy, 92, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawWarmHalo(gx, gy - 40, 54);
      }

      // Farmer's handheld evening lantern halo
      if (world.minutes >= 1100) {
        drawWarmHalo(world.player.x * RENDER_TILE + 24, world.player.y * RENDER_TILE + 24, 96);
      }

      if (world.zone === 'farm') {
        drawWarmHalo(3 * RENDER_TILE + 49, 2 * RENDER_TILE + 96, 72);
        drawWarmHalo(5 * RENDER_TILE + 24, 4 * RENDER_TILE + 28, 56);
        drawWarmHalo(26.2 * RENDER_TILE, 4.2 * RENDER_TILE, 64);
      } else if (world.zone === 'village') {
        drawWarmHalo(4.9 * RENDER_TILE, 3.9 * RENDER_TILE, 74);
        drawWarmHalo(12.5 * RENDER_TILE, 3.9 * RENDER_TILE, 86);
        drawWarmHalo(19.5 * RENDER_TILE, 3.9 * RENDER_TILE, 86);
        drawWarmHalo(27.0 * RENDER_TILE, 4.1 * RENDER_TILE, 88);
        drawWarmHalo(16 * RENDER_TILE, 12 * RENDER_TILE, 82);
        drawWarmHalo(4.0 * RENDER_TILE, 16.5 * RENDER_TILE, 78);
      } else if (world.zone === 'beach') {
        drawWarmHalo(24.5 * RENDER_TILE, 6.2 * RENDER_TILE, 92);
      } else if (world.zone === 'lake') {
        drawWarmHalo(3.5 * RENDER_TILE, 17.5 * RENDER_TILE, 78);
      } else if (world.zone === 'orchard') {
        drawWarmHalo(24.5 * RENDER_TILE, 4.5 * RENDER_TILE, 86);
        drawWarmHalo(8.0 * RENDER_TILE, 6.0 * RENDER_TILE, 110);
      }

      // Festival Evening Sky Fireworks bursts!
      if (getFestivalOn(world.season, world.day) && world.minutes >= 1020 && world.settings.particleQuality !== 'low') {
        const fwColors = ['#ff5983', '#ffd166', '#64dfdf', '#c77dff'];
        for (let b = 0; b < 3; b++) {
          const cycle = (timeSec * 0.7 + b * 0.37) % 1;
          const fx = (6 + b * 9) * RENDER_TILE;
          const fy = (3.5 + (b % 2) * 2.5) * RENDER_TILE;
          const rad = cycle * 48;
          ctx.fillStyle = fwColors[b % fwColors.length];
          ctx.globalAlpha = Math.max(0, 1 - cycle) * 0.85;
          for (let ray = 0; ray < 8; ray++) {
            const ang = (Math.PI * 2 * ray) / 8;
            ctx.beginPath();
            ctx.arc(fx + Math.cos(ang) * rad, fy + Math.sin(ang) * rad, 3.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }

      // Drifting golden fireflies in Spring/Summer/Autumn nights
      if (world.season !== 'inverno' && world.settings.particleQuality !== 'low') {
        for (let i = 0; i < 12; i++) {
          const fx = seededRand(i * 17 + 3) * (worldW - 120) + 60 + Math.sin(timeSec * 0.9 + i * 2) * 26;
          const fy = seededRand(i * 29 + 5) * (worldH - 120) + 60 + Math.cos(timeSec * 1.1 + i) * 22;
          const pulse = (0.35 + Math.sin(timeSec * 4 + i * 1.7) * 0.35) * glowStrength;
          ctx.fillStyle = `rgba(226, 255, 130, ${pulse})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Shimmering Aurora Borealis ribbons on Winter nights!
      if (world.season === 'inverno' && world.minutes >= 1140) {
        ctx.save();
        for (let band = 0; band < 3; band++) {
          const grad = ctx.createLinearGradient(0, 20 + band * 55, worldW, 130 + band * 55);
          grad.addColorStop(0, 'rgba(62, 238, 198, 0)');
          grad.addColorStop(0.32, `rgba(72, 242, 196, ${0.14 * glowStrength})`);
          grad.addColorStop(0.66, `rgba(146, 118, 255, ${0.15 * glowStrength})`);
          grad.addColorStop(1, 'rgba(72, 242, 196, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 26 - band * 5;
          ctx.beginPath();
          for (let sx = 0; sx <= worldW; sx += 80) {
            const sy = 65 + band * 48 + Math.sin(sx * 0.005 + timeSec * 0.7 + band * 1.6) * 28;
            if (sx === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Easter Egg Visual: Streaking Shooting Star after 21:00 outdoors!
      if (world.minutes >= 1260 && world.weather !== 'chuvoso') {
        const cycle = (timeSec * 0.22) % 1;
        if (cycle < 0.35) {
          const t = cycle / 0.35;
          const mx = worldW * 0.15 + t * worldW * 0.7;
          const my = 55 + t * 185;
          const tailGrad = ctx.createLinearGradient(mx - 65, my - 22, mx, my);
          tailGrad.addColorStop(0, 'rgba(255, 255, 230, 0)');
          tailGrad.addColorStop(1, 'rgba(255, 250, 205, 0.92)');
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(mx - 65, my - 22);
          ctx.lineTo(mx, my);
          ctx.stroke();
          ctx.fillStyle = '#fffef0';
          ctx.beginPath();
          ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}
