import {
  CROPS,
  FESTIVAL_DAY,
  ITEMS,
  MAP_COLS,
  MAP_ROWS,
  SEASON_META,
  VILLAGERS,
  VILLAGER_LIST,
  ZONE_MAPS,
} from './data';
import { getFacingTile } from './engine';
import type {
  Animal,
  Direction,
  FarmPlot,
  GamePhase,
  ItemId,
  Season,
  VillagerId,
  WorldState,
  ZoneId,
} from './types';

// High-definition 2D illustrated tile unit (48px per tile -> 960x672 lush hand-painted world)
export const RENDER_TILE = 48;

interface Particle {
  active: boolean;
  kind: 'dirt' | 'water' | 'sparkle' | 'heart' | 'leaf' | 'coin' | 'steam' | 'weather' | 'smoke';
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
  private particleCursor = 0;
  private textCursor = 0;
  private weatherTimer = 0;
  private smokeTimer = 0;
  private cameraX = 0;
  private cameraY = 0;
  private cameraInitialized = false;

  // Cached offscreen hand-painted world layer per (zone, season, night)
  private terrainCache: HTMLCanvasElement | null = null;
  private terrainCacheKey = '';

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

    // Soft chimney smoke & steaming hot spring mist
    this.smokeTimer += dt;
    if (this.smokeTimer >= 0.48) {
      this.smokeTimer = 0;
      if (world.zone === 'farm') {
        const p = this.particles[this.particleCursor];
        this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
        p.active = true;
        p.kind = 'smoke';
        p.x = 2 * RENDER_TILE + 155;
        p.y = 1 * RENDER_TILE - 16;
        p.vx = 10 + Math.random() * 9;
        p.vy = -20 - Math.random() * 9;
        p.rot = 0;
        p.vrot = 0;
        p.life = 0;
        p.maxLife = 2.0;
        p.size = 6.5;
        p.color = 'rgba(255, 250, 244, 0.5)';
      } else if (world.zone === 'lake') {
        const p = this.particles[this.particleCursor];
        this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
        p.active = true;
        p.kind = 'steam';
        p.x = (2.4 + Math.random() * 2.2) * RENDER_TILE;
        p.y = (2.4 + Math.random() * 1.6) * RENDER_TILE;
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

    // Drifting seasonal cherry petals, autumn leaves, rain, snow, or summer fireflies
    const spawnInterval =
      world.weather === 'chuvoso' ? 0.05 : world.weather === 'nevando' ? 0.09 : 0.28;
    this.weatherTimer += dt;
    while (this.weatherTimer >= spawnInterval) {
      this.weatherTimer -= spawnInterval;
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      p.active = true;
      p.kind = 'weather';
      p.x = Math.random() * MAP_COLS * RENDER_TILE;
      p.y = -10;
      p.rot = Math.random() * Math.PI * 2;
      p.vrot = (Math.random() - 0.5) * 3;
      p.life = 0;

      if (world.weather === 'chuvoso') {
        p.vx = -60;
        p.vy = 380;
        p.maxLife = 2.0;
        p.size = 2;
        p.color = 'rgba(185, 228, 255, 0.65)';
      } else if (world.weather === 'nevando' || world.season === 'inverno') {
        p.vx = -18 + Math.random() * 36;
        p.vy = 52 + Math.random() * 36;
        p.maxLife = 7.0;
        p.size = 3 + Math.random() * 2.5;
        p.color = 'rgba(255, 255, 255, 0.9)';
      } else if (world.season === 'primavera') {
        p.vx = 34 + Math.random() * 24;
        p.vy = 42 + Math.random() * 20;
        p.maxLife = 6.5;
        p.size = 4.5;
        p.color = Math.random() > 0.35 ? '#ffb3d1' : '#ffe4ef';
      } else if (world.season === 'outono') {
        p.vx = -38 - Math.random() * 22;
        p.vy = 48 + Math.random() * 24;
        p.maxLife = 6.2;
        p.size = 5.5;
        p.color = Math.random() > 0.5 ? '#df6a28' : '#ebb842';
      } else {
        const isDusk = world.minutes >= 1020;
        p.vx = (Math.random() - 0.5) * 28;
        p.vy = isDusk ? -14 + (Math.random() - 0.5) * 18 : 22;
        p.y = isDusk ? Math.random() * MAP_ROWS * RENDER_TILE : -10;
        p.maxLife = 4.5;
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
  private ensureTerrainCache(zone: ZoneId, season: Season, isNight: boolean): HTMLCanvasElement {
    const key = `${zone}_${season}_${isNight ? 'n' : 'd'}`;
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

    // 1. Continuous sunlit painterly meadow base (zero tile seams!)
    const bgGrad = ctx.createLinearGradient(0, 0, worldW, worldH);
    if (season === 'primavera') {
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

    // 2. Watercolor sunlit & dappled shade patches across the valley
    for (let i = 0; i < 85; i++) {
      const rx = seededRand(i * 3.1 + 1) * worldW;
      const ry = seededRand(i * 7.3 + 2) * worldH;
      const rad = 36 + seededRand(i * 11.7 + 3) * 68;
      const g = ctx.createRadialGradient(rx, ry, 2, rx, ry, rad);
      g.addColorStop(
        0,
        isWinter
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

    // 4. Unified continuous loamy farmland field (no rectangular tile seams!)
    if (zone === 'farm') {
      const fx = 2 * RENDER_TILE;
      const fy = 6 * RENDER_TILE;
      const fw = 9 * RENDER_TILE;
      const fh = 6 * RENDER_TILE;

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
      for (let i = 0; i < 42; i++) {
        const mx = fx + 12 + seededRand(i * 17 + 4) * (fw - 24);
        const my = fy + 12 + seededRand(i * 23 + 8) * (fh - 24);
        const mr = 14 + seededRand(i * 31) * 28;
        const mg = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
        mg.addColorStop(0, i % 2 === 0 ? 'rgba(92, 58, 24, 0.11)' : 'rgba(245, 222, 178, 0.10)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, mr, 0, Math.PI * 2);
        ctx.fill();
      }

      // Very delicate subtle plot guide dots (feels natural, keeps farming readable!)
      ctx.fillStyle = isWinter ? 'rgba(130,152,172,0.25)' : 'rgba(98,64,28,0.20)';
      for (let ty = 6; ty <= 11; ty++) {
        for (let tx = 2; tx <= 10; tx++) {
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

    // 6. Seamless Natural Water Basins & Hot Spring (no horizontal banded tiles!)
    this.drawSeamlessWaterBase(ctx, zone, season);

    // 7. Hand-Painted Wooden Fences
    for (let ty = 0; ty < MAP_ROWS; ty++) {
      for (let tx = 0; tx < MAP_COLS; tx++) {
        if (map.tiles[ty][tx] === 'fence') {
          this.drawPaintedFence(ctx, tx * RENDER_TILE, ty * RENDER_TILE);
        }
      }
    }

    // 8. Detailed Illustrated Architecture (farmhouse, coop, barn, clinic, store, fountain base)
    this.drawZoneStructuresStatic(ctx, zone, season, isNight);

    // 9. Lush Overlapping Botanical Forest Border (natural varied trees, zero cookie-cutter stamps!)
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

  private drawSeamlessWaterBase(ctx: CanvasRenderingContext2D, zone: ZoneId, season: Season): void {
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
      roundRectPath(ctx, x, y, w, h, radius);
      ctx.fill();

      // Soft inner bank reflection & underwater stones
      ctx.strokeStyle = isSpring ? 'rgba(220,255,252,0.35)' : 'rgba(210,244,255,0.28)';
      ctx.lineWidth = 2.5;
      roundRectPath(ctx, x + 3, y + 3, w - 6, h - 6, Math.max(4, radius - 3));
      ctx.stroke();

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
      // Farm Pond: cols 14..17, rows 9..11
      paintNaturalPond(14 * RENDER_TILE, 9 * RENDER_TILE, 4 * RENDER_TILE, 3 * RENDER_TILE, 22);
    } else if (zone === 'lake') {
      // Mother's Lake: cols 6..15, rows 2..7
      paintNaturalPond(6 * RENDER_TILE, 2 * RENDER_TILE, 10 * RENDER_TILE, 6 * RENDER_TILE, 34);
      // Steaming Mountain Hot Spring: cols 2..4, rows 2..4
      paintNaturalPond(2 * RENDER_TILE, 2 * RENDER_TILE, 3 * RENDER_TILE, 3 * RENDER_TILE, 28, true);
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

    if (zone === 'farm') {
      // 1. Hand-Painted Farmhouse (cols 2..5, rows 1..3 -> 192x144px)
      const hx = 2 * RENDER_TILE;
      const hy = 1 * RENDER_TILE;

      // Ground contact & soft diagonal shadow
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
      // Stone chimney cap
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

      // Overlapping roof shingle texture courses
      ctx.strokeStyle = isWinter ? 'rgba(130,160,185,0.35)' : 'rgba(72,20,10,0.28)';
      ctx.lineWidth = 1.4;
      for (let r = 1; r <= 4; r++) {
        const ry = hy + 6 + r * 12.5;
        ctx.beginPath();
        ctx.moveTo(hx + 12 - r * 4, ry);
        ctx.lineTo(hx + 180 + r * 4, ry);
        ctx.stroke();
        // Scalloped vertical tile joints
        for (let sx = hx + 22 - r * 3; sx < hx + 174 + r * 3; sx += 16) {
          ctx.beginPath();
          ctx.moveTo(sx + (r % 2) * 8, ry - 12);
          ctx.lineTo(sx + (r % 2) * 8, ry);
          ctx.stroke();
        }
      }

      // Roof eave cast shadow on wall
      ctx.fillStyle = 'rgba(38, 18, 6, 0.24)';
      ctx.fillRect(hx + 8, hy + 68, 176, 9);

      // Climbing green ivy along left wall corner (non-winter)
      if (!isWinter) {
        ctx.fillStyle = '#388234';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.ellipse(hx + 14 + (i % 2) * 5, hy + 78 + i * 9, 5, 3.2, i * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Paned Cottage Window with Glass Glint & Flowerbox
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
      // Subtle diagonal glass highlight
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

      // Flowerbox with blooming flowers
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

      // Stone Porch Step & Arched Planked Oak Door at col 4, row 3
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
      // Plank seams on door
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
      // Brass doorknob
      ctx.fillStyle = '#f6cc52';
      ctx.beginPath();
      ctx.arc(hx + 135, hy + 116, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // 2. Shipping Bin (col 6, row 3)
      const sx = 6 * RENDER_TILE;
      const sy = 3 * RENDER_TILE;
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

      // 3. Chicken Coop (cols 9..11, rows 1..2)
      const cx = 9 * RENDER_TILE;
      const cy = 1 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,14,8,0.25)';
      roundRectPath(ctx, cx + 6, cy + 88, 132, 13, 6);
      ctx.fill();
      const coopWall = ctx.createLinearGradient(cx, cy + 44, cx, cy + 94);
      coopWall.addColorStop(0, '#ebd0a2');
      coopWall.addColorStop(1, '#cfa972');
      ctx.fillStyle = coopWall;
      roundRectPath(ctx, cx + 8, cy + 44, 128, 50, 4);
      ctx.fill();
      // Horizontal plank siding lines
      ctx.strokeStyle = 'rgba(105, 64, 28, 0.25)';
      ctx.lineWidth = 1.2;
      for (let ly = cy + 54; ly < cy + 90; ly += 9) {
        ctx.beginPath();
        ctx.moveTo(cx + 9, ly);
        ctx.lineTo(cx + 135, ly);
        ctx.stroke();
      }
      ctx.strokeStyle = '#6c4221';
      ctx.lineWidth = 2;
      roundRectPath(ctx, cx + 8, cy + 44, 128, 50, 4);
      ctx.stroke();
      const coopRoof = ctx.createLinearGradient(cx, cy + 6, cx, cy + 48);
      coopRoof.addColorStop(0, isWinter ? '#f0f7fc' : '#da843a');
      coopRoof.addColorStop(1, isWinter ? '#c3d8e8' : '#964c1a');
      ctx.fillStyle = coopRoof;
      ctx.beginPath();
      ctx.moveTo(cx - 2, cy + 48);
      ctx.lineTo(cx + 16, cy + 8);
      ctx.lineTo(cx + 128, cy + 8);
      ctx.lineTo(cx + 146, cy + 48);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5c2c0e';
      ctx.stroke();
      // Arched coop door & mini ramp
      ctx.fillStyle = '#4a2811';
      roundRectPath(ctx, cx + 56, cy + 62, 32, 32, 10);
      ctx.fill();
      ctx.fillStyle = '#ba8146';
      roundRectPath(ctx, cx + 61, cy + 90, 22, 8, 2);
      ctx.fill();

      // 4. Classic Red Cow Barn (cols 13..16, rows 1..2)
      const bx = 13 * RENDER_TILE;
      const by = 1 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,14,8,0.28)';
      roundRectPath(ctx, bx + 6, by + 88, 180, 13, 6);
      ctx.fill();
      const barnWall = ctx.createLinearGradient(bx, by + 42, bx, by + 94);
      barnWall.addColorStop(0, '#cc4839');
      barnWall.addColorStop(1, '#962b20');
      ctx.fillStyle = barnWall;
      roundRectPath(ctx, bx + 8, by + 42, 176, 52, 4);
      ctx.fill();
      // Vertical barn board lines
      ctx.strokeStyle = 'rgba(72, 18, 12, 0.25)';
      ctx.lineWidth = 1.2;
      for (let lx = bx + 20; lx < bx + 180; lx += 12) {
        ctx.beginPath();
        ctx.moveTo(lx, by + 44);
        ctx.lineTo(lx, by + 94);
        ctx.stroke();
      }
      ctx.strokeStyle = '#5a1a13';
      ctx.lineWidth = 2;
      roundRectPath(ctx, bx + 8, by + 42, 176, 52, 4);
      ctx.stroke();

      const barnRoof = ctx.createLinearGradient(bx, by, bx, by + 46);
      barnRoof.addColorStop(0, isWinter ? '#f4f9fd' : '#ac3629');
      barnRoof.addColorStop(1, isWinter ? '#bfd5e6' : '#6c1d15');
      ctx.fillStyle = barnRoof;
      ctx.beginPath();
      ctx.moveTo(bx - 4, by + 46);
      ctx.lineTo(bx + 22, by + 2);
      ctx.lineTo(bx + 170, by + 2);
      ctx.lineTo(bx + 196, by + 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#4a1510';
      ctx.stroke();

      // Hayloft window with golden hay peeking out
      ctx.fillStyle = '#4a2611';
      roundRectPath(ctx, bx + 82, by + 16, 28, 22, 4);
      ctx.fill();
      ctx.strokeStyle = '#f8f0df';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#e5b842';
      ctx.beginPath();
      ctx.ellipse(bx + 96, by + 35, 11, 5, 0, Math.PI, 0);
      ctx.fill();

      // White X-braced double barn doors
      ctx.fillStyle = '#f8f0df';
      roundRectPath(ctx, bx + 66, by + 50, 60, 44, 3);
      ctx.fill();
      ctx.fillStyle = '#8b3e2b';
      ctx.fillRect(bx + 71, by + 55, 23, 39);
      ctx.fillRect(bx + 98, by + 55, 23, 39);
      ctx.strokeStyle = '#f8f0df';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(bx + 71, by + 55);
      ctx.lineTo(bx + 94, by + 94);
      ctx.moveTo(bx + 94, by + 55);
      ctx.lineTo(bx + 71, by + 94);
      ctx.moveTo(bx + 98, by + 55);
      ctx.lineTo(bx + 121, by + 94);
      ctx.moveTo(bx + 121, by + 55);
      ctx.lineTo(bx + 98, by + 94);
      ctx.stroke();
    }

    if (zone === 'village') {
      // Clinic (cols 2..5, rows 1..3)
      const hx = 2 * RENDER_TILE;
      const hy = 1 * RENDER_TILE;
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

      // Jeff's General Store (Armazém) cols 8..12, rows 1..3
      const sx = 8 * RENDER_TILE;
      const sy = 1 * RENDER_TILE;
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
      // Scalloped red-and-cream striped cloth awning + soft shadow
      ctx.fillStyle = 'rgba(42, 24, 10, 0.2)';
      ctx.fillRect(sx + 14, sy + 82, 212, 6);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#d9534f' : '#fffaf0';
        roundRectPath(ctx, sx + 14 + i * 26.5, sy + 62, 26.5, 22, 6);
        ctx.fill();
      }
      // Wooden shop counter at col 10, row 3
      const cntGrad = ctx.createLinearGradient(sx + 80, sy + 110, sx + 80, sy + 142);
      cntGrad.addColorStop(0, '#c98846');
      cntGrad.addColorStop(1, '#7d4920');
      ctx.fillStyle = cntGrad;
      roundRectPath(ctx, sx + 78, sy + 110, 84, 34, 6);
      ctx.fill();
      ctx.strokeStyle = '#47250c';
      ctx.lineWidth = 2;
      ctx.stroke();
      // Overflowing produce crates outside store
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

      // Sculpted Tiered Stone Fountain base (cols 9..10, rows 7..8)
      const fcx = 10 * RENDER_TILE;
      const fcy = 8 * RENDER_TILE;
      ctx.fillStyle = 'rgba(20,18,14,0.22)';
      ctx.beginPath();
      ctx.ellipse(fcx, fcy + 6, 46, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      const rimGrad = ctx.createLinearGradient(fcx - 42, fcy - 40, fcx + 42, fcy + 40);
      rimGrad.addColorStop(0, '#d6dce0');
      rimGrad.addColorStop(1, '#858e96');
      ctx.fillStyle = rimGrad;
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 44, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#5c6369';
      ctx.lineWidth = 2;
      ctx.stroke();
      const basinGrad = ctx.createRadialGradient(fcx, fcy - 4, 6, fcx, fcy, 36);
      basinGrad.addColorStop(0, '#72cff2');
      basinGrad.addColorStop(1, '#2b7db0');
      ctx.fillStyle = basinGrad;
      ctx.beginPath();
      ctx.ellipse(fcx, fcy, 36, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c2c9cf';
      ctx.beginPath();
      ctx.arc(fcx, fcy - 4, 12, 0, Math.PI * 2);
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
    dt: number
  ): void {
    const worldW = MAP_COLS * RENDER_TILE;
    const worldH = MAP_ROWS * RENDER_TILE;

    const isNarrow = canvasW < 768;
    const scale = isNarrow
      ? Math.max(canvasH / worldH, canvasW / (9.2 * RENDER_TILE))
      : Math.max(canvasW / worldW, canvasH / worldH);

    let targetCamX = world.player.x * RENDER_TILE + RENDER_TILE * 0.5;
    let targetCamY = world.player.y * RENDER_TILE + RENDER_TILE * 0.5;

    if (phase === 'title') {
      targetCamX = worldW * 0.5 + Math.sin(timeSec * 0.2) * 55;
      targetCamY = worldH * 0.48 + Math.cos(timeSec * 0.15) * 26;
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

    ctx.fillStyle = world.season === 'inverno' ? '#2c4154' : '#1f361c';
    ctx.fillRect(0, 0, canvasW, canvasH);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    // 1. Blit pre-painted seamless 2D world + buildings + botanical trees (1 single drawImage!)
    const isNight = world.minutes >= 1060;
    const terrain = this.ensureTerrainCache(world.zone, world.season, isNight);
    ctx.drawImage(terrain, 0, 0);

    // 2. Live animated water ripples, lotus pads, fountain jets & portal glows
    this.drawLiveWaterAndDetails(ctx, world, timeSec);

    // 3. Sculpted Farm Plots & Botanical Crops
    if (world.zone === 'farm') {
      for (const plot of Object.values(world.plots)) {
        this.drawFarmPlot(ctx, plot, world.season, timeSec);
      }
    }

    // 4. Ground Forageables & Eggs
    for (const g of world.groundItems) {
      if (g.zone !== world.zone) continue;
      this.drawGroundItem(ctx, g.x, g.y, g.itemId, timeSec);
    }

    // 5. Soft Glowing Target Tile Reticle
    if (phase === 'playing') {
      const { tx, ty } = getFacingTile(world.player.x, world.player.y, world.player.dir);
      if (tx >= 0 && tx < MAP_COLS && ty >= 0 && ty < MAP_ROWS) {
        this.drawTargetReticle(ctx, tx, ty, timeSec);
      }
    }

    // 6. Handcrafted Wooden Signposts
    this.drawZoneSignposts(ctx, world.zone, timeSec);

    // 7. Y-Sorted Realistic Illustrated Characters & Animals
    type Drawable = { sortY: number; draw: () => void };
    const actors: Drawable[] = [];

    actors.push({
      sortY: world.player.y,
      draw: () => this.drawPlayer(ctx, world, showHeldOverhead && phase === 'playing', timeSec),
    });

    for (const animal of world.animals) {
      if (animal.zone !== world.zone) continue;
      actors.push({
        sortY: animal.y,
        draw: () => this.drawAnimal(ctx, animal, timeSec),
      });
    }

    for (const vid of VILLAGER_LIST) {
      const def = VILLAGERS[vid];
      if (def.homeZone !== world.zone) continue;
      actors.push({
        sortY: def.y,
        draw: () => this.drawVillager(ctx, vid, world, timeSec),
      });
    }

    actors.sort((a, b) => a.sortY - b.sortY);
    for (const actor of actors) actor.draw();

    // 8. Festival Pennants on Day 10
    if (world.zone === 'village' && world.day === FESTIVAL_DAY) {
      this.drawFestivalDecorations(ctx, timeSec);
    }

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

    // 11. Lightweight Atmospheric Time-of-Day & Weather Lighting
    this.drawDaylightOverlay(ctx, worldW, worldH, world, SEASON_META[world.season].skyTint);

    ctx.restore();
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
      // Pond ripples (cols 14..17, rows 9..11)
      drawRipple(14.6 * RENDER_TILE, 9.6 * RENDER_TILE, 24, 0.4);
      drawRipple(16.2 * RENDER_TILE, 10.1 * RENDER_TILE, 20, 1.7);
      drawRipple(14.9 * RENDER_TILE, 10.9 * RENDER_TILE, 26, 2.8);
      drawRipple(16.6 * RENDER_TILE, 11.4 * RENDER_TILE, 18, 4.1);
      drawLotus(15.6 * RENDER_TILE, 10.45 * RENDER_TILE, 0.5);
      drawLotus(17.1 * RENDER_TILE, 9.8 * RENDER_TILE, 2.1);
    } else if (world.zone === 'lake') {
      // Mother's Lake ripples
      for (let i = 0; i < 9; i++) {
        const rx = (6.6 + (i % 3) * 3.1 + (i % 2) * 0.6) * RENDER_TILE;
        const ry = (2.7 + Math.floor(i / 3) * 1.8) * RENDER_TILE;
        drawRipple(rx, ry, 28, i * 1.1, isWinter ? 'rgba(240,250,255,0.48)' : 'rgba(205,244,255,0.42)');
      }
      drawLotus(7.5 * RENDER_TILE, 3.6 * RENDER_TILE, 0.4);
      drawLotus(13.8 * RENDER_TILE, 6.2 * RENDER_TILE, 1.9);

      // Hot Spring soothing turquoise shimmer
      drawRipple(2.6 * RENDER_TILE, 3.1 * RENDER_TILE, 22, 0.8, 'rgba(230,255,252,0.58)');
      drawRipple(3.4 * RENDER_TILE, 4.1 * RENDER_TILE, 18, 2.3, 'rgba(230,255,252,0.52)');
    } else if (world.zone === 'village') {
      // Animated arcing fountain water jets
      const fcx = 10 * RENDER_TILE;
      const fcy = 8 * RENDER_TILE;
      const jetH = 12 + Math.sin(timeSec * 5.5) * 3;
      ctx.strokeStyle = 'rgba(230, 249, 255, 0.88)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(fcx, fcy - 8);
      ctx.quadraticCurveTo(fcx - 14, fcy - 18 - jetH, fcx - 22, fcy + 2);
      ctx.moveTo(fcx, fcy - 8);
      ctx.quadraticCurveTo(fcx + 14, fcy - 18 - jetH, fcx + 22, fcy + 2);
      ctx.stroke();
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
      this.drawMatureBotanicalCrop(ctx, px + 24 + sway, py + 28, plot.cropId, timeSec, plot.x);
    }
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
    timeSec: number
  ): void {
    const px = tx * RENDER_TILE;
    const py = ty * RENDER_TILE;
    const alpha = 0.45 + Math.sin(timeSec * 4.2) * 0.2;
    ctx.strokeStyle = `rgba(255, 246, 190, ${alpha})`;
    ctx.lineWidth = 2.4;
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
    const cx = player.x * RENDER_TILE + 24;
    const cy = player.y * RENDER_TILE + 24;
    const bob = player.isMoving
      ? Math.abs(Math.sin(player.walkCycle * 6)) * 3.8
      : Math.sin(timeSec * 2.2) * 1.0;
    const swing = player.isMoving ? Math.sin(player.walkCycle * 6) * 4 : 0;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(20, 14, 8, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 19, 13.5, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();

    const y = cy - bob;

    // Sturdy leather farm boots & denim legs
    ctx.fillStyle = '#254e8f';
    roundRectPath(ctx, cx - 7.5, y + 8, 6, 9 + (swing > 0 ? -1.5 : 1), 2.5);
    ctx.fill();
    roundRectPath(ctx, cx + 1.5, y + 8, 6, 9 + (swing < 0 ? -1.5 : 1), 2.5);
    ctx.fill();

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
    ctx.fillStyle = '#f5cfa8';
    ctx.beginPath();
    ctx.arc(cx - 12.2, y + 6.5 + swing * 0.55, 2.7, 0, Math.PI * 2);
    ctx.arc(cx + 12.2, y + 6.5 - swing * 0.55, 2.7, 0, Math.PI * 2);
    ctx.fill();

    // Contoured Denim Overalls Torso
    ctx.fillStyle = '#366ec2';
    roundRectPath(ctx, cx - 9, y - 5, 18, 17, 5);
    ctx.fill();
    // Subtle fabric shade on right side
    ctx.fillStyle = 'rgba(20, 42, 85, 0.25)';
    roundRectPath(ctx, cx + 1, y - 4, 7.5, 15, 3);
    ctx.fill();
    ctx.strokeStyle = '#1b3866';
    ctx.lineWidth = 1.4;
    roundRectPath(ctx, cx - 9, y - 5, 18, 17, 5);
    ctx.stroke();

    // Front overall pocket & golden brass buttons
    ctx.strokeStyle = 'rgba(180, 212, 255, 0.45)';
    ctx.lineWidth = 1;
    roundRectPath(ctx, cx - 5, y + 1, 10, 6, 2);
    ctx.stroke();
    ctx.fillStyle = '#f5ca48';
    ctx.beginPath();
    ctx.arc(cx - 4.8, y - 1.5, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 4.8, y - 1.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Classic Red Neckerchief
    ctx.fillStyle = '#d94436';
    ctx.beginPath();
    ctx.moveTo(cx - 7.5, y - 5.5);
    ctx.quadraticCurveTo(cx, y - 1, cx + 7.5, y - 5.5);
    ctx.quadraticCurveTo(cx, y - 8, cx - 7.5, y - 5.5);
    ctx.fill();

    // Head with natural jawline & ear accents
    ctx.fillStyle = '#f6cfa9';
    ctx.beginPath();
    ctx.arc(cx - 9.5, y - 13, 2.4, 0, Math.PI * 2);
    ctx.arc(cx + 9.5, y - 13, 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde0c2';
    ctx.beginPath();
    ctx.ellipse(cx, y - 14.5, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft chin/cheek contour shade
    ctx.fillStyle = 'rgba(210, 145, 98, 0.25)';
    ctx.beginPath();
    ctx.arc(cx + 2, y - 12.5, 8.2, 0.1, Math.PI * 0.9);
    ctx.fill();
    ctx.strokeStyle = '#6c4223';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, y - 14.5, 9.8, 10.2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Layered chestnut hair bangs & side tufts
    ctx.fillStyle = '#663c1e';
    ctx.beginPath();
    ctx.ellipse(cx - 8.5, y - 15.5, 3.2, 5.2, 0.15, 0, Math.PI * 2);
    ctx.ellipse(cx + 8.5, y - 15.5, 3.2, 5.2, -0.15, 0, Math.PI * 2);
    ctx.fill();
    if (player.dir === 'up') {
      ctx.beginPath();
      ctx.arc(cx, y - 14, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Iconic Harvest Moon Cap
    ctx.fillStyle = '#336ac0';
    ctx.beginPath();
    ctx.arc(cx, y - 17.5, 10.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#1b3661';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Curved red visor facing direction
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
    world: WorldState,
    timeSec: number
  ): void {
    const def = VILLAGERS[vid];
    const cx = def.x * RENDER_TILE + 24;
    const cy = def.y * RENDER_TILE + 24;
    const bob = Math.sin(timeSec * 2.1 + def.x) * 1.2;
    const y = cy - bob;

    ctx.fillStyle = 'rgba(20, 14, 8, 0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 19, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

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

    // Warm name label when player is nearby
    const dist = Math.hypot(world.player.x - def.x, world.player.y - def.y);
    if (dist < 3.4) {
      ctx.font = '800 12px "Nunito", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(42, 22, 10, 0.85)';
      ctx.strokeText(def.name, cx, y - 30);
      ctx.fillStyle = '#fff6d6';
      ctx.fillText(def.name, cx, y - 30);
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

    ctx.fillStyle = 'rgba(20, 14, 8, 0.24)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 13, animal.type === 'cow' ? 21 : 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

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

    // Floating product-ready bubble
    if (animal.productReady) {
      const bY = y - 24 + Math.sin(timeSec * 4.2) * 2.2;
      ctx.fillStyle = '#fff9e6';
      ctx.strokeStyle = '#6c4221';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, bY, 8.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = animal.type === 'cow' ? '#58a8e2' : '#f2b830';
      ctx.beginPath();
      ctx.arc(cx, bY, 4.2, 0, Math.PI * 2);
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
    ctx.moveTo(5 * RENDER_TILE, 5 * RENDER_TILE);
    ctx.quadraticCurveTo(10 * RENDER_TILE, 5.8 * RENDER_TILE, 15 * RENDER_TILE, 5 * RENDER_TILE);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = i / 10;
      const x = (5 + t * 10) * RENDER_TILE;
      const sag = Math.sin(t * Math.PI) * 18;
      const y = 5 * RENDER_TILE + sag + Math.sin(timeSec * 3 + i) * 2;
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
      roundRectPath(ctx, cx - 25, cy - 10, 50, 18, 5);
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
      drawSign(18, 3.2, 'right', 'Vila');
      drawSign(16.6, 0.9, 'up', 'Lago');
    } else if (zone === 'village') {
      drawSign(1.2, 3.2, 'left', 'Fazenda');
      drawSign(14.6, 0.9, 'up', 'Lago');
    } else if (zone === 'lake') {
      drawSign(3.5, 11.7, 'down', 'Fazenda');
      drawSign(13.5, 11.7, 'down', 'Vila');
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

  private drawDaylightOverlay(
    ctx: CanvasRenderingContext2D,
    worldW: number,
    worldH: number,
    world: WorldState,
    seasonTint: string
  ): void {
    ctx.fillStyle = seasonTint;
    ctx.fillRect(0, 0, worldW, worldH);

    if (world.weather === 'chuvoso') {
      ctx.fillStyle = 'rgba(32, 62, 102, 0.18)';
      ctx.fillRect(0, 0, worldW, worldH);
    }

    if (world.minutes < 450) {
      const t = 1 - (world.minutes - 360) / 90;
      ctx.fillStyle = `rgba(255, 192, 138, ${Math.max(0, t * 0.14)})`;
      ctx.fillRect(0, 0, worldW, worldH);
    } else if (world.minutes >= 1000 && world.minutes < 1160) {
      const t = (world.minutes - 1000) / 160;
      ctx.fillStyle = `rgba(235, 120, 48, ${t * 0.24})`;
      ctx.fillRect(0, 0, worldW, worldH);
    } else if (world.minutes >= 1160) {
      const t = Math.min(1, (world.minutes - 1160) / 180);
      ctx.fillStyle = `rgba(18, 28, 72, ${0.24 + t * 0.32})`;
      ctx.fillRect(0, 0, worldW, worldH);
    }
  }
}
