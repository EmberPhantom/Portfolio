import * as THREE from 'three';
import { FontLoader, type Font } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { LETTER_FRAG, LETTER_VERT } from './dotShaders';

export interface InteractiveLetter {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  baseY: number;
  offsetY: number;
  targetY: number;
  hot: number;
  isEmail: boolean;
  char: string;
}

export interface CurvedTitleHandle {
  group: THREE.Group;
  letters: InteractiveLetter[];
  setAlpha: (alpha: number) => void;
  dispose: () => void;
}

let cachedFontPromise: Promise<Font> | null = null;

export function loadTitleFont(url = '/fonts/title-black.typeface.json'): Promise<Font> {
  if (!cachedFontPromise) {
    cachedFontPromise = new Promise((resolve, reject) => {
      const fontLoader = new FontLoader();
      fontLoader.load(url, resolve, undefined, reject);
    });
  }
  return cachedFontPromise;
}

/**
 * Builds crisp extruded 3D block letters curved evenly along the front arc
 * of the minimized circular turntable plinth. Uses taut, non-bouncy hover/tap
 * state and a shared uTitleAlpha uniform for smooth circular arc transitions.
 */
export function buildCurvedTitle(params: {
  text: string;
  font: Font;
  arcRadius: number;
  plinthTopY: number;
  isEmail?: boolean;
  sharedUniforms: Record<string, THREE.IUniform>;
}): CurvedTitleHandle {
  const { text, font, arcRadius, plinthTopY, isEmail = false, sharedUniforms } = params;
  const group = new THREE.Group();
  const letters: InteractiveLetter[] = [];
  const geometries: THREE.BufferGeometry[] = [];

  const isLong = text.length > 16;
  const fontSize = isLong ? 0.118 : text.length > 11 ? 0.19 : 0.215;
  const depth = isLong ? 0.036 : 0.056;
  const condenseX = isLong ? 0.80 : 0.78;
  const trackPad = fontSize * 0.11;
  const spaceW = fontSize * 0.34;

  const measured: Array<{
    char: string;
    geom: THREE.BufferGeometry | null;
    width: number;
  }> = [];

  let totalArcLen = 0;
  for (const ch of text) {
    if (ch === ' ') {
      measured.push({ char: ch, geom: null, width: spaceW });
      totalArcLen += spaceW + trackPad * 0.4;
      continue;
    }

    const geom = new TextGeometry(ch, {
      font,
      size: fontSize,
      depth,
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: depth * 0.08,
      bevelSize: fontSize * 0.013,
      bevelSegments: 2,
    });
    geom.scale(condenseX, 1, 1);
    geom.computeBoundingBox();
    const bb = geom.boundingBox!;
    const w = Math.max(0.035, bb.max.x - bb.min.x);
    geom.translate(-(bb.min.x + w * 0.5), -bb.min.y, -depth * 0.5);
    geom.computeVertexNormals();
    geometries.push(geom);

    measured.push({ char: ch, geom, width: w });
    totalArcLen += w + trackPad;
  }

  const maxArcAngle = isLong ? Math.PI * 0.76 : Math.PI * 0.58;
  const naturalAngle = totalArcLen / arcRadius;
  const scaleFactor = naturalAngle > maxArcAngle ? maxArcAngle / naturalAngle : 1.0;

  let cursor = -totalArcLen * 0.5;
  for (const item of measured) {
    const advance = item.width + (item.char === ' ' ? trackPad * 0.4 : trackPad);
    const center = cursor + item.width * 0.5;
    cursor += advance;

    if (!item.geom) continue;

    const angle = (center / arcRadius) * scaleFactor;
    const x = Math.sin(angle) * arcRadius;
    const z = Math.cos(angle) * arcRadius;

    const material = new THREE.ShaderMaterial({
      vertexShader: LETTER_VERT,
      fragmentShader: LETTER_FRAG,
      uniforms: {
        uScreen: sharedUniforms.uScreen,
        uWipe: sharedUniforms.uWipe,
        uCell: sharedUniforms.uCell,
        uPolA: sharedUniforms.uPolA,
        uPolB: sharedUniforms.uPolB,
        uHot: { value: 0 },
        uTitleAlpha: { value: 1 },
        uIsEmail: { value: isEmail ? 1 : 0 },
      },
      transparent: true,
    });

    const mesh = new THREE.Mesh(item.geom, material);
    if (scaleFactor < 1) {
      mesh.scale.set(scaleFactor, Math.max(0.76, scaleFactor), 1);
    }
    const baseY = plinthTopY + 0.001;
    mesh.position.set(x, baseY, z);
    mesh.rotation.y = angle;
    group.add(mesh);

    letters.push({
      mesh,
      material,
      baseY,
      offsetY: 0,
      targetY: 0,
      hot: 0,
      isEmail,
      char: item.char,
    });
  }

  return {
    group,
    letters,
    setAlpha: (alpha: number) => {
      for (const l of letters) {
        l.material.uniforms.uTitleAlpha.value = alpha;
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const l of letters) l.material.dispose();
    },
  };
}
