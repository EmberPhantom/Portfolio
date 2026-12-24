import * as THREE from 'three';
import { ENVELOPE_FRAG } from './dotShaders';

/** Builds the floating orange dot-cloud envelope hovering above Pranay on the Contact stop */
export function buildEnvelopeDots(): {
  points: THREE.Points;
  material: THREE.ShaderMaterial;
  dispose: () => void;
} {
  const coords: number[] = [];
  const W = 0.25;
  const H = 0.16;

  let s = 9001;
  const rand = () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 4294967296;
  };

  const addSeg = (
    ax: number, ay: number, az: number,
    bx: number, by: number, bz: number,
    steps: number,
  ) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      coords.push(
        ax + (bx - ax) * t + (rand() - 0.5) * 0.008,
        ay + (by - ay) * t + (rand() - 0.5) * 0.008,
        az + (bz - az) * t + (rand() - 0.5) * 0.008,
      );
    }
  };

  // Outer rectangle border
  addSeg(-W, -H, 0, W, -H, 0, 95);
  addSeg(W, -H, 0, W, H, 0, 60);
  addSeg(W, H, 0, -W, H, 0, 95);
  addSeg(-W, H, 0, -W, -H, 0, 60);

  // Inner flap V lines
  addSeg(-W, H, 0.01, 0, -H * 0.15, 0.025, 85);
  addSeg(W, H, 0.01, 0, -H * 0.15, 0.025, 85);
  // Subtle diagonal bottom folds
  addSeg(-W, -H, 0, -W * 0.34, H * 0.06, 0, 45);
  addSeg(W, -H, 0, W * 0.34, H * 0.06, 0, 45);

  // Light sparse fill stippling inside envelope face
  for (let i = 0; i < 650; i++) {
    coords.push(
      (rand() * 2 - 1) * W * 0.96,
      (rand() * 2 - 1) * H * 0.94,
      (rand() - 0.5) * 0.015,
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));

  const material = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      uniform float uPixelRatio;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(2.1 * (3.1 / max(0.8, -mv.z)) * uPixelRatio, 1.2, 4.5);
      }
    `,
    fragmentShader: ENVELOPE_FRAG,
    uniforms: {
      uOpacity: { value: 0 },
      uPixelRatio: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  return {
    points,
    material,
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}
