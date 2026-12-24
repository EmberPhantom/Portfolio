import * as THREE from 'three';
import type { MorphShape } from '@/data/chapters';

export interface DotCloudData {
  count: number;
  positions: Float32Array;
  brightness: Float32Array;
  normals: Float32Array;
  minY: number;
}

export interface ShapeBuffer {
  positions: Float32Array;
  brightness: Float32Array;
  accent: Float32Array;
}

/** Deterministic PRNG (Mulberry32) */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Load binary stipple portrait point cloud.
 * Supports compact quantized PDT3 (12B/dot), float PDT2 (28B/dot), and legacy v1 (16B/dot).
 * Deterministically caps coarse/touch mobile devices to 65k pre-shuffled dots.
 */
export async function loadPortraitDots(url: string): Promise<DotCloudData> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch dot cloud: ${res.status}`);
  const buffer = await res.arrayBuffer();
  const view = new DataView(buffer);
  const firstWord = view.getUint32(0, true);
  const isV3 = firstWord === 0x33544450; // "PDT3"
  const isV2 = firstWord === 0x32544450; // "PDT2"
  const rawCount = isV3 || isV2 ? view.getUint32(4, true) : firstWord;

  const isCoarse =
    typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches;
  const count = isCoarse ? Math.min(rawCount, 65000) : rawCount;

  const positions = new Float32Array(count * 3);
  const brightness = new Float32Array(count);
  const normals = new Float32Array(count * 3);
  let minY = Infinity;

  if (isV3) {
    const scale = view.getFloat32(8, true) / 32767;
    let offset = 12;
    for (let i = 0; i < count; i++) {
      const px = view.getInt16(offset, true) * scale;
      const py = view.getInt16(offset + 2, true) * scale;
      const pz = view.getInt16(offset + 4, true) * scale;
      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;
      if (py < minY) minY = py;
      brightness[i] = view.getUint8(offset + 6) / 255;
      normals[i * 3] = view.getInt8(offset + 7) / 127;
      normals[i * 3 + 1] = view.getInt8(offset + 8) / 127;
      normals[i * 3 + 2] = view.getInt8(offset + 9) / 127;
      offset += 12;
    }
  } else {
    let offset = isV2 ? 8 : 4;
    for (let i = 0; i < count; i++) {
      const py = view.getFloat32(offset + 4, true);
      positions[i * 3] = view.getFloat32(offset, true);
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = view.getFloat32(offset + 8, true);
      if (py < minY) minY = py;
      brightness[i] = view.getFloat32(offset + 12, true);
      if (isV2) {
        normals[i * 3] = view.getFloat32(offset + 16, true);
        normals[i * 3 + 1] = view.getFloat32(offset + 20, true);
        normals[i * 3 + 2] = view.getFloat32(offset + 24, true);
        offset += 28;
      } else {
        normals[i * 3 + 2] = 1;
        offset += 16;
      }
    }
  }

  return { count, positions, brightness, normals, minY: Number.isFinite(minY) ? minY : -0.82 };
}

/** Load watertight BSH1 bust shell mesh used as solid hardware Z-buffer occluder */
export async function loadBustShell(url: string): Promise<THREE.BufferGeometry> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch bust shell: ${res.status}`);
  const buffer = await res.arrayBuffer();
  const view = new DataView(buffer);
  const magic = view.getUint32(0, true);
  if (magic !== 0x31485342) throw new Error('Invalid BSH1 shell magic');
  const vertCount = view.getUint32(4, true);
  const indexCount = view.getUint32(8, true);

  let offset = 12;
  const posBytes = vertCount * 3 * 4;
  const positions = new Float32Array(buffer.slice(offset, offset + posBytes));
  offset += posBytes;
  const normals = new Float32Array(buffer.slice(offset, offset + posBytes));
  offset += posBytes;
  const indices = new Uint16Array(buffer.slice(offset, offset + indexCount * 2));

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geom.setIndex(new THREE.BufferAttribute(indices, 1));
  return geom;
}

/** Helper to rotate a point around Y then X */
function rotYX(x: number, y: number, z: number, ry: number, rx: number): [number, number, number] {
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const x1 = x * cy + z * sy;
  const z1 = -x * sy + z * cy;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const y2 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y2, z2];
}

export const PLINTH_TOP_Y = -0.46;

/** Grounds any shape buffer flush onto y = PLINTH_TOP_Y behind the curved front title arc */
function groundOnPlinth(
  buf: ShapeBuffer,
  scale: number,
  yPad: number,
  zShift: number,
): ShapeBuffer {
  const n = buf.brightness.length;
  let minY = Infinity;
  for (let i = 0; i < n; i++) {
    const y = buf.positions[i * 3 + 1] * scale;
    if (y < minY) minY = y;
  }
  const dy = PLINTH_TOP_Y + yPad - minY;
  for (let i = 0; i < n; i++) {
    buf.positions[i * 3] *= scale;
    buf.positions[i * 3 + 1] = buf.positions[i * 3 + 1] * scale + dy;
    buf.positions[i * 3 + 2] = buf.positions[i * 3 + 2] * scale + zShift;
  }
  return buf;
}

export const PORTRAIT_INTRO_TRANSFORM = { scale: 0.90, yPad: 0.00, zShift: -0.02 } as const;
export const PORTRAIT_CLOSE_TRANSFORM = { scale: 0.93, yPad: 0.00, zShift: -0.02 } as const;

/**
 * Generates crisp, unmistakable, meaningful 3D sculptures matched to the exact dot count.
 * Every shape is grounded physically ON the minimized turntable plinth behind its 3D title.
 */
export function buildMorphTarget(
  shape: MorphShape,
  portrait: DotCloudData,
): ShapeBuffer {
  const raw = buildRawMorphTarget(shape, portrait);
  if (shape === 'portrait') {
    return groundOnPlinth(raw, PORTRAIT_INTRO_TRANSFORM.scale, PORTRAIT_INTRO_TRANSFORM.yPad, PORTRAIT_INTRO_TRANSFORM.zShift);
  }
  if (shape === 'portrait-close') {
    return groundOnPlinth(raw, PORTRAIT_CLOSE_TRANSFORM.scale, PORTRAIT_CLOSE_TRANSFORM.yPad, PORTRAIT_CLOSE_TRANSFORM.zShift);
  }
  if (shape === 'voice-mic') return groundOnPlinth(raw, 0.88, 0.03, -0.14);
  if (shape === 'firewall-shield') return groundOnPlinth(raw, 0.78, 0.05, -0.16);
  if (shape === 'vr-pavilion') return groundOnPlinth(raw, 0.82, 0.05, -0.16);
  if (shape === 'telemetry-sweep') return groundOnPlinth(raw, 0.84, 0.05, -0.16);
  if (shape === 'health-helix') return groundOnPlinth(raw, 0.86, 0.05, -0.14);
  return groundOnPlinth(raw, 0.80, 0.04, -0.16);
}

function buildRawMorphTarget(
  shape: MorphShape,
  portrait: DotCloudData,
): ShapeBuffer {
  const n = portrait.count;
  const pos = new Float32Array(n * 3);
  const bright = new Float32Array(n);
  const accent = new Float32Array(n);
  const rand = mulberry32(shape.length * 1337 + 73);

  const set = (i: number, x: number, y: number, z: number, b: number, a = 0) => {
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    bright[i] = b;
    accent[i] = a;
  };

  /* 00: Refined Halftone Portrait (Intro) */
  if (shape === 'portrait') {
    pos.set(portrait.positions);
    bright.set(portrait.brightness);
    return { positions: pos, brightness: bright, accent };
  }

  /* 07: Refined Halftone Portrait, closer bookend (Contact) */
  if (shape === 'portrait-close') {
    pos.set(portrait.positions);
    bright.set(portrait.brightness);
    return { positions: pos, brightness: bright, accent };
  }

  /* 01: AnserTech / OBI: Studio Condenser Microphone + Live 3D Acoustic Waveform */
  if (shape === 'voice-mic') {
    const capsuleCount = Math.floor(n * 0.34);
    const yokeCount = Math.floor(n * 0.16);
    const baseCount = Math.floor(n * 0.08);
    const waveCount = n - capsuleCount - yokeCount - baseCount;

    let cursor = 0;
    for (let i = 0; i < capsuleCount; i++, cursor++) {
      const u = i / capsuleCount;
      const ringRows = 16;
      const row = Math.floor(u * ringRows);
      const t = (row + 0.5) / ringRows;
      const angle = rand() * Math.PI * 2;
      const y = (t - 0.5) * 0.72 + 0.24;
      let r = 0.215;
      if (t > 0.76) {
        const dt = (t - 0.76) / 0.24;
        r = 0.215 * Math.sqrt(Math.max(0.02, 1 - dt * dt));
      } else if (t < 0.2) {
        const dt = (0.2 - t) / 0.2;
        r = 0.215 * Math.sqrt(Math.max(0.15, 1 - dt * dt * 0.7));
      }
      const isGrilleRing = t > 0.26 && t < 0.88 && row % 2 === 0;
      set(cursor, Math.cos(angle) * r, y, Math.sin(angle) * r, isGrilleRing ? 0.94 : 0.44, 0);
    }

    for (let i = 0; i < yokeCount; i++, cursor++) {
      if (rand() < 0.65) {
        const theta = Math.PI + rand() * Math.PI;
        const r = 0.30 + (rand() - 0.5) * 0.014;
        set(cursor, Math.cos(theta) * r, Math.sin(theta) * r + 0.14, (rand() - 0.5) * 0.025, 0.82, 0);
      } else {
        const y = -0.16 - rand() * 0.44;
        const a = rand() * Math.PI * 2;
        const r = 0.032 + rand() * 0.01;
        set(cursor, Math.cos(a) * r, y, Math.sin(a) * r, 0.78, 0);
      }
    }

    for (let i = 0; i < baseCount; i++, cursor++) {
      const a = rand() * Math.PI * 2;
      const r = 0.08 + Math.sqrt(rand()) * 0.24;
      set(cursor, Math.cos(a) * r, -0.60 + (rand() - 0.5) * 0.018, Math.sin(a) * r, r > 0.295 ? 0.92 : 0.40, 0);
    }

    const bars = 22;
    for (let i = 0; i < waveCount; i++, cursor++) {
      const barIdx = i % bars;
      const side = barIdx < bars / 2 ? -1 : 1;
      const local = (barIdx % (bars / 2)) / (bars / 2 - 1);
      const x = side * (0.38 + local * 0.50) + (rand() - 0.5) * 0.012;
      const envelope = Math.sin(local * Math.PI) * (0.32 + 0.14 * Math.sin(barIdx * 1.9));
      const y = (rand() * 2 - 1) * envelope + 0.20;
      const z = Math.sin(local * Math.PI * 1.5) * side * 0.14 + (rand() - 0.5) * 0.016;
      const isPeak = Math.abs(y - 0.20) > envelope * 0.72;
      set(cursor, x, y, z, isPeak ? 0.98 : 0.56, isPeak ? 1.0 : 0.15);
    }

    return { positions: pos, brightness: bright, accent };
  }

  /* 02: SkillSentry: Faceted Security Shield + Inner Sandbox Vault Cube + Decoy Ring */
  if (shape === 'firewall-shield') {
    const shieldEdge = Math.floor(n * 0.34);
    const shieldFill = Math.floor(n * 0.22);
    const vaultCount = Math.floor(n * 0.26);
    const decoyCount = n - shieldEdge - shieldFill - vaultCount;

    const shieldHalfWidth = (t: number) => {
      if (t < 0.42) return Math.pow(t / 0.42, 0.72) * 0.60;
      if (t < 0.86) return 0.60 + Math.sin(((t - 0.42) / 0.44) * Math.PI * 0.5) * 0.12;
      return 0.72 - ((t - 0.86) / 0.14) * 0.06;
    };

    let cursor = 0;
    for (let i = 0; i < shieldEdge; i++, cursor++) {
      const seg = rand();
      let x = 0, y = 0, z = 0;
      if (seg < 0.76) {
        const side = rand() < 0.5 ? -1 : 1;
        const t = rand();
        y = -0.86 + t * 1.60;
        x = side * shieldHalfWidth(t) + (rand() - 0.5) * 0.018;
        z = (rand() - 0.5) * 0.08 + (1 - Math.abs(x) / 0.75) * 0.10;
      } else {
        const u = rand() * 2 - 1;
        x = u * 0.66;
        y = 0.74 + Math.cos(u * Math.PI * 0.5) * 0.10 + (rand() - 0.5) * 0.016;
        z = (rand() - 0.5) * 0.08 + 0.04;
      }
      set(cursor, x, y, z, 0.96, seg > 0.88 ? 0.55 : 0.0);
    }

    for (let i = 0; i < shieldFill; i++, cursor++) {
      const t = rand();
      const hw = shieldHalfWidth(t);
      const u = (rand() * 2 - 1) * hw;
      const y = -0.82 + t * 1.54;
      const ridgeZ = (1 - Math.abs(u) / Math.max(0.05, hw)) * 0.16 - 0.06;
      set(cursor, u, y, ridgeZ, 0.30, 0);
    }

    for (let i = 0; i < vaultCount; i++, cursor++) {
      const edgeIdx = i % 12;
      const t = rand() * 2 - 1;
      const s = 0.29;
      let cx = 0, cy = 0, cz = 0;
      if (edgeIdx < 4) {
        cx = edgeIdx & 1 ? s : -s; cy = edgeIdx & 2 ? s : -s; cz = t * s;
      } else if (edgeIdx < 8) {
        cx = edgeIdx & 1 ? s : -s; cz = edgeIdx & 2 ? s : -s; cy = t * s;
      } else {
        cy = edgeIdx & 1 ? s : -s; cz = edgeIdx & 2 ? s : -s; cx = t * s;
      }
      const [rx, ry, rz] = rotYX(cx, cy, cz, 0.65, 0.42);
      set(cursor, rx, ry - 0.02, rz + 0.18, 0.95, 0.0);
    }

    for (let i = 0; i < decoyCount; i++, cursor++) {
      const a = (i / decoyCount) * Math.PI * 2 * 3 + rand() * 0.05;
      const r = 0.92 + (rand() - 0.5) * 0.04;
      const isBlip = i % 18 === 0;
      const [rx, ry, rz] = rotYX(Math.cos(a) * r, Math.sin(a) * 0.08, Math.sin(a) * r, 0.15, 0.52);
      set(cursor, rx, ry - 0.02, rz, isBlip ? 0.99 : 0.50, 1.0);
    }

    return { positions: pos, brightness: bright, accent };
  }

  /* 03: Cymatic: Bold Isometric 3D Room Cube + Hovering Orange VR Headset Visor */
  if (shape === 'vr-pavilion') {
    const roomEdgeCount = Math.floor(n * 0.34);
    const floorGridCount = Math.floor(n * 0.24);
    const archCount = Math.floor(n * 0.12);
    const visorCount = n - roomEdgeCount - floorGridCount - archCount;

    let cursor = 0;
    const S = 0.62;
    const H = 0.44;
    // Crisp isometric 3D room wireframe cube (open front-right feel)
    const edges: Array<[[number, number, number], [number, number, number]]> = [
      [[-S, -H, -S], [S, -H, -S]],
      [[S, -H, -S], [S, -H, S]],
      [[S, -H, S], [-S, -H, S]],
      [[-S, -H, S], [-S, -H, -S]],
      [[-S, H, -S], [S, H, -S]],
      [[S, H, -S], [S, H, S]],
      [[-S, H, S], [-S, H, -S]],
      [[-S, -H, -S], [-S, H, -S]],
      [[S, -H, -S], [S, H, -S]],
      [[S, -H, S], [S, H, S]],
      [[-S, -H, S], [-S, H, S]],
    ];
    for (let i = 0; i < roomEdgeCount; i++, cursor++) {
      const [a, b] = edges[i % edges.length];
      const t = rand();
      const x = a[0] + (b[0] - a[0]) * t + (rand() - 0.5) * 0.01;
      const y = a[1] + (b[1] - a[1]) * t + (rand() - 0.5) * 0.01;
      const z = a[2] + (b[2] - a[2]) * t + (rand() - 0.5) * 0.01;
      const [rx, ry, rz] = rotYX(x, y, z, 0.56, 0.34);
      set(cursor, rx, ry - 0.06, rz, 0.96, 0);
    }

    // Crisp architectural floor grid inside the 3D room
    const lines = 7;
    for (let i = 0; i < floorGridCount; i++, cursor++) {
      const lineIdx = i % (lines * 2);
      const t = rand() * 2 - 1;
      let x = 0, z = 0;
      if (lineIdx < lines) {
        x = ((lineIdx / (lines - 1)) * 2 - 1) * S;
        z = t * S;
      } else {
        z = (((lineIdx - lines) / (lines - 1)) * 2 - 1) * S;
        x = t * S;
      }
      const [rx, ry, rz] = rotYX(x, -H + 0.005, z, 0.56, 0.34);
      set(cursor, rx, ry - 0.06, rz, 0.54, 0);
    }

    // Interior doorway / architectural arch inside room back wall
    for (let i = 0; i < archCount; i++, cursor++) {
      const seg = rand();
      let x = 0, y = 0;
      if (seg < 0.55) {
        const a = rand() * Math.PI;
        x = Math.cos(a) * 0.24;
        y = 0.02 + Math.sin(a) * 0.26;
      } else {
        x = rand() < 0.5 ? -0.24 : 0.24;
        y = -H + rand() * (H + 0.02);
      }
      const [rx, ry, rz] = rotYX(x, y, -S + 0.02, 0.56, 0.34);
      set(cursor, rx, ry - 0.06, rz, 0.90, 0);
    }

    // Bold hovering orange VR headset visor + twin lens rings in front of the room!
    for (let i = 0; i < visorCount; i++, cursor++) {
      const part = rand();
      let x = 0, y = 0, z = 0, b = 0.98;
      if (part < 0.48) {
        // Rounded VR goggle frame
        const a = rand() * Math.PI * 2;
        const rx = 0.42;
        const ry = 0.175;
        const sq = Math.pow(Math.abs(Math.cos(a)), 0.55) * Math.sign(Math.cos(a));
        const sy = Math.pow(Math.abs(Math.sin(a)), 0.55) * Math.sign(Math.sin(a));
        x = sq * rx;
        y = sy * ry;
        z = -0.06 * sq * sq + (rand() - 0.5) * 0.09;
      } else if (part < 0.88) {
        // Twin lens rings inside visor
        const lens = rand() < 0.5 ? -0.17 : 0.17;
        const a = rand() * Math.PI * 2;
        const r = 0.105 + (rand() - 0.5) * 0.01;
        x = lens + Math.cos(a) * r;
        y = Math.sin(a) * r;
        z = 0.04;
      } else {
        // Subtle headstrap band curving behind
        const t = (rand() * 2 - 1) * 0.42;
        x = t;
        y = 0.02;
        z = -0.06 - (0.42 - Math.abs(t)) * 0.35;
        b = 0.65;
      }
      const [rx, ry, rz] = rotYX(x, y, z, -0.18, 0.10);
      set(cursor, rx, ry + 0.52, rz + 0.32, b, 1.0);
    }

    return { positions: pos, brightness: bright, accent };
  }

  /* 04: NextENT / NanoPanda (Confidential): Bold Endpoint Laptop + Concentric Radar Threat Scanner */
  if (shape === 'telemetry-sweep') {
    const ringCount = Math.floor(n * 0.36);
    const crosshairCount = Math.floor(n * 0.10);
    const sweepCount = Math.floor(n * 0.18);
    const laptopCount = Math.floor(n * 0.28);
    const blipCount = n - ringCount - crosshairCount - sweepCount - laptopCount;

    let cursor = 0;
    // 3 bold concentric radar rings (dark high-contrast ink on light paper!)
    for (let i = 0; i < ringCount; i++, cursor++) {
      const rIdx = i % 3;
      const r = 0.36 + rIdx * 0.28 + (rand() - 0.5) * 0.01;
      const a = rand() * Math.PI * 2;
      const [rx, ry, rz] = rotYX(Math.cos(a) * r, Math.sin(a) * r * 0.88, -0.08 + rIdx * 0.02, 0.0, 0.0);
      set(cursor, rx, ry + 0.08, rz, rIdx === 2 ? 0.96 : 0.78, 0);
    }

    // Crisp horizontal/vertical radar crosshairs
    for (let i = 0; i < crosshairCount; i++, cursor++) {
      const isHoriz = i % 2 === 0;
      const t = (rand() * 2 - 1) * 0.94;
      set(cursor, isHoriz ? t : 0, (isHoriz ? 0 : t * 0.88) + 0.08, -0.06, 0.52, 0);
    }

    // Vivid orange sweeping radar detection sector
    for (let i = 0; i < sweepCount; i++, cursor++) {
      const r = 0.18 + Math.sqrt(rand()) * 0.74;
      const a = 0.48 + rand() * 0.52; // ~30 deg wedge upper-right
      const isLeadEdge = a > 0.96;
      set(
        cursor,
        Math.cos(a) * r,
        Math.sin(a) * r * 0.88 + 0.08,
        -0.02,
        isLeadEdge ? 1.0 : 0.62,
        1.0,
      );
    }

    // Centered bold endpoint laptop outline (high-level endpoint telemetry metaphor)
    for (let i = 0; i < laptopCount; i++, cursor++) {
      const part = rand();
      let x = 0, y = 0, z = 0.08;
      if (part < 0.62) {
        // Screen rectangle border + crisp inner lines
        const w = 0.28, h = 0.18;
        const e = Math.floor(rand() * 4);
        const t = rand() * 2 - 1;
        if (e === 0) { x = t * w; y = h; }
        else if (e === 1) { x = t * w; y = -h; }
        else if (e === 2) { x = -w; y = t * h; }
        else { x = w; y = t * h; }
        y += 0.16;
      } else if (part < 0.84) {
        // Angled laptop keyboard base
        const u = rand() * 2 - 1;
        const row = rand() < 0.5 ? 0 : 1;
        x = u * (row === 0 ? 0.29 : 0.36);
        y = row === 0 ? -0.03 : -0.10;
        z = row === 0 ? 0.09 : 0.18;
      } else {
        // Tiny inner screen activity lines
        const line = Math.floor(rand() * 3);
        x = -0.18 + rand() * (line === 1 ? 0.26 : 0.36);
        y = 0.22 - line * 0.065;
      }
      set(cursor, x, y, z, 0.98, 0);
    }

    // 3 bold orange anomaly ping markers inside radar rings
    const blips: Array<[number, number]> = [
      [0.44, 0.42],
      [-0.50, 0.26],
      [0.24, -0.34],
    ];
    for (let i = 0; i < blipCount; i++, cursor++) {
      const [bx, by] = blips[i % blips.length];
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 0.055;
      set(cursor, bx + Math.cos(a) * r, by + Math.sin(a) * r + 0.08, 0.12, 1.0, 1.0);
    }

    return { positions: pos, brightness: bright, accent };
  }

  /* 05: HappyPay / HealthX: Smartphone Nutrition App + Sculpted Apple & Heartbeat Pulse */
  if (shape === 'health-helix') {
    const phoneEdge = Math.floor(n * 0.32);
    const phoneUi = Math.floor(n * 0.18);
    const appleCount = Math.floor(n * 0.32);
    const pulseCount = n - phoneEdge - phoneUi - appleCount;

    let cursor = 0;
    // Left: Crisp rounded Smartphone frame (Flutter + Node.js mobile health app)
    const px0 = -0.34;
    const pw = 0.31;
    const ph = 0.56;
    for (let i = 0; i < phoneEdge; i++, cursor++) {
      const a = rand() * Math.PI * 2;
      // Superellipse rounded phone rectangle
      const sx = Math.pow(Math.abs(Math.cos(a)), 0.28) * Math.sign(Math.cos(a));
      const sy = Math.pow(Math.abs(Math.sin(a)), 0.28) * Math.sign(Math.sin(a));
      const x = px0 + sx * pw;
      const y = sy * ph + 0.06;
      const z = (rand() - 0.5) * 0.05;
      set(cursor, x, y, z, 0.98, 0);
    }

    // Minimal macro/nutrition UI inside the phone screen
    for (let i = 0; i < phoneUi; i++, cursor++) {
      const part = rand();
      let x = px0, y = 0, a = 0;
      if (part < 0.14) {
        // Notch / status bar
        x = px0 + (rand() * 2 - 1) * 0.08;
        y = 0.53;
      } else if (part < 0.54) {
        // Daily nutrition progress ring inside phone
        const ang = rand() * Math.PI * 2;
        const r = 0.155 + (rand() - 0.5) * 0.012;
        x = px0 + Math.cos(ang) * r;
        y = 0.24 + Math.sin(ang) * r;
        a = ang > 0.2 && ang < 4.5 ? 1.0 : 0.0;
      } else {
        // 3 macro horizontal bars (Protein / Carbs / Fats)
        const row = Math.floor(rand() * 3);
        const len = row === 0 ? 0.20 : row === 1 ? 0.15 : 0.12;
        x = px0 - 0.20 + rand() * (len * 2);
        y = -0.06 - row * 0.12 + (rand() - 0.5) * 0.018;
        a = row === 0 ? 0.85 : 0.0;
      }
      set(cursor, x, y, 0.03, 0.94, a);
    }

    // Right: Crisp iconic two-lobe apple silhouette + curved stem + pointed leaf
    const ax0 = 0.42;
    const ay0 = 0.06;
    for (let i = 0; i < appleCount; i++, cursor++) {
      const part = rand();
      let x = 0, y = 0, z = 0, b = 0.98, a = 0;
      if (part < 0.80) {
        // Classic apple parametric curve (tall symmetric twin lobes + bottom taper)
        const t = rand() * Math.PI * 2;
        const onOutline = rand() < 0.72;
        const shell = onOutline ? 1.0 : Math.sqrt(rand());
        const cx = Math.sin(t) * (0.31 - 0.04 * Math.cos(t));
        const cy =
          Math.cos(t) * 0.27 -
          0.075 * Math.cos(2 * t) -
          0.025 * Math.cos(3 * t) +
          0.02;
        x = ax0 + cx * shell;
        y = ay0 + cy * shell;
        z = (rand() - 0.5) * 0.05;
        b = onOutline ? 0.99 : 0.28;
      } else if (part < 0.88) {
        // Gently curved stem rising from top cleft
        const t = rand();
        x = ax0 + t * t * 0.06;
        y = ay0 + 0.19 + t * 0.17;
        b = 0.98;
      } else {
        // Smooth pointed orange leaf arching right
        const t = rand();
        const side = rand() < 0.5 ? 1 : -1;
        const w = Math.sin(t * Math.PI) * 0.07;
        x = ax0 + 0.05 + t * 0.22;
        y = ay0 + 0.30 + t * 0.07 + side * w * (rand() < 0.7 ? 1 : rand());
        b = 0.99;
        a = 1.0;
      }
      set(cursor, x, y, z, b, a);
    }

    // Subtle vivid orange heartbeat line linking phone & apple
    for (let i = 0; i < pulseCount; i++, cursor++) {
      const t = i / pulseCount; // 0..1 across bottom connecting phone to apple
      const x = -0.10 + t * 0.52;
      const peak =
        Math.exp(-Math.pow((t - 0.48) * 20, 2)) * 0.18 -
        Math.exp(-Math.pow((t - 0.56) * 24, 2)) * 0.09 +
        Math.exp(-Math.pow((t - 0.34) * 18, 2)) * 0.05;
      const y = -0.44 + peak + (rand() - 0.5) * 0.01;
      set(cursor, x, y, 0.10, 1.0, 1.0);
    }

    return { positions: pos, brightness: bright, accent };
  }

  /* 06: Stack / Core Stack: 4 Precision Isometric Architecture Plates + Vertical Data-Bus Pillars */
  const layers = 4;
  const plateDots = Math.floor(n * 0.80);
  const pillarDots = n - plateDots;

  let cursor = 0;
  for (let i = 0; i < plateDots; i++, cursor++) {
    const l = i % layers;
    const ly = -0.46 + l * 0.31;
    const half = 0.64 - l * 0.03;
    const onBorder = rand() < 0.42;
    let x = 0, z = 0;
    if (onBorder) {
      const edge = Math.floor(rand() * 4);
      const t = (rand() * 2 - 1) * half;
      if (edge === 0) { x = half; z = t; }
      else if (edge === 1) { x = -half; z = t; }
      else if (edge === 2) { x = t; z = half; }
      else { x = t; z = -half; }
    } else {
      x = (rand() * 2 - 1) * half;
      z = (rand() * 2 - 1) * half;
    }
    const y = ly + (rand() < 0.5 ? 0 : 0.025);
    const [rx, ry, rz] = rotYX(x, y, z, 0.68, 0.44);
    set(cursor, rx, ry, rz, onBorder ? 0.96 : 0.32, l === 2 && onBorder ? 0.5 : 0);
  }

  const corners: Array<[number, number]> = [
    [-0.42, -0.42],
    [0.42, -0.42],
    [-0.42, 0.42],
    [0.42, 0.42],
  ];
  for (let i = 0; i < pillarDots; i++, cursor++) {
    const [cx, cz] = corners[i % 4];
    const y = -0.50 + rand() * 1.02;
    const [rx, ry, rz] = rotYX(cx + (rand() - 0.5) * 0.012, y, cz + (rand() - 0.5) * 0.012, 0.68, 0.44);
    set(cursor, rx, ry, rz, 0.98, 1.0);
  }

  return { positions: pos, brightness: bright, accent };
}
