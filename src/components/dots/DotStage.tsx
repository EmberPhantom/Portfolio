'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { CHAPTERS } from '@/data/chapters';
import {
  buildMorphTarget,
  loadBustShell,
  loadPortraitDots,
  PLINTH_TOP_Y,
  PORTRAIT_CLOSE_TRANSFORM,
  PORTRAIT_INTRO_TRANSFORM,
  type ShapeBuffer,
} from '@/lib/dotShapes';
import {
  BG_WIPE_FRAG,
  BG_WIPE_VERT,
  DOTS_FRAG,
  DOTS_VERT,
  OCCLUDER_FRAG,
  OCCLUDER_VERT,
  PLINTH_DOTTED_RING_FRAG,
  PLINTH_DOTTED_RING_VERT,
  PLINTH_FRAG,
  PLINTH_RIM_FRAG,
  PLINTH_VERT,
  ROOM_FRAG,
  ROOM_VERT,
} from '@/lib/dotShaders';
import {
  buildCurvedTitle,
  loadTitleFont,
  type CurvedTitleHandle,
  type InteractiveLetter,
} from '@/lib/curvedTitle';
import { buildEnvelopeDots } from '@/lib/envelopeDots';
import styles from './dots.module.css';

interface DotStageProps {
  /** Continuous scroll progress from 0 to CHAPTERS.length - 1 */
  progressRef: React.MutableRefObject<number>;
  activeIndex: number;
  onReady?: () => void;
  onEmailClick?: () => void;
}

const PLINTH_RADIUS = 1.48;
const PLINTH_HEIGHT = 0.105;
const TITLE_ARC_RADIUS = 1.28;

/** Builds the 3D perspective wireframe grid room matching andreysol.in */
function buildPerspectiveRoom(sharedUniforms: Record<string, THREE.IUniform>) {
  const verts: number[] = [];
  const pushLine = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    verts.push(x1, y1, z1, x2, y2, z2);
  };

  const rx = 4.6;
  const ry = 2.6;
  const zBack = -3.4;
  const zFront = 2.8;
  const divsX = 8;
  const divsY = 5;
  const divsZ = 6;

  // Back wall grid
  for (let i = 0; i <= divsX; i++) {
    const x = -rx + (i / divsX) * rx * 2;
    pushLine(x, -ry, zBack, x, ry, zBack);
  }
  for (let j = 0; j <= divsY; j++) {
    const y = -ry + (j / divsY) * ry * 2;
    pushLine(-rx, y, zBack, rx, y, zBack);
  }

  // Depth lines (floor, ceiling, left, right)
  for (let i = 0; i <= divsX; i++) {
    const x = -rx + (i / divsX) * rx * 2;
    pushLine(x, -ry, zBack, x, -ry, zFront);
    pushLine(x, ry, zBack, x, ry, zFront);
  }
  for (let j = 0; j <= divsY; j++) {
    const y = -ry + (j / divsY) * ry * 2;
    pushLine(-rx, y, zBack, -rx, y, zFront);
    pushLine(rx, y, zBack, rx, y, zFront);
  }

  // Horizontal & vertical cross-rings along depth
  for (let k = 1; k <= divsZ; k++) {
    const z = zBack + (k / divsZ) * (zFront - zBack);
    pushLine(-rx, -ry, z, rx, -ry, z);
    pushLine(-rx, ry, z, rx, ry, z);
    pushLine(-rx, -ry, z, -rx, ry, z);
    pushLine(rx, -ry, z, rx, ry, z);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: ROOM_VERT,
    fragmentShader: ROOM_FRAG,
    uniforms: {
      uScreen: sharedUniforms.uScreen,
      uWipe: sharedUniforms.uWipe,
      uCell: sharedUniforms.uCell,
      uPolA: sharedUniforms.uPolA,
      uPolB: sharedUniforms.uPolB,
      uRoomAlpha: { value: 0.11 },
    },
    transparent: true,
    depthWrite: false,
  });

  const lines = new THREE.LineSegments(geom, mat);
  return {
    lines,
    dispose: () => {
      geom.dispose();
      mat.dispose();
    },
  };
}

/** Helper building a horizontal circle line loop */
function buildCircleLoop(radius: number, y: number, segments: number, mat: THREE.ShaderMaterial) {
  const pts: number[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(Math.cos(a) * radius, y, Math.sin(a) * radius);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const loop = new THREE.LineLoop(geom, mat);
  return { loop, geom };
}

/** Helper building dual delicate dotted concentric rings on top of the plinth */
function buildDottedRings(sharedUniforms: Record<string, THREE.IUniform>, dpr: number) {
  const pos: number[] = [];
  const alphas: number[] = [];
  const addRing = (radius: number, count: number, alpha: number) => {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      pos.push(Math.sin(a) * radius, PLINTH_TOP_Y + 0.003, Math.cos(a) * radius);
      alphas.push(alpha);
    }
  };
  addRing(0.84, 240, 0.28);
  addRing(1.14, 340, 0.38);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geom.setAttribute('aAlpha', new THREE.Float32BufferAttribute(alphas, 1));
  const mat = new THREE.ShaderMaterial({
    vertexShader: PLINTH_DOTTED_RING_VERT,
    fragmentShader: PLINTH_DOTTED_RING_FRAG,
    uniforms: { ...sharedUniforms, uSize: { value: 6.0 * dpr } },
    transparent: true,
    depthWrite: false,
  });
  const points = new THREE.Points(geom, mat);
  return {
    points,
    mat,
    dispose: () => {
      geom.dispose();
      mat.dispose();
    },
  };
}

export function DotStage({
  progressRef,
  activeIndex,
  onReady,
  onEmailClick,
}: DotStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const activeIndexRef = useRef(activeIndex);
  const onEmailClickRef = useRef(onEmailClick);
  activeIndexRef.current = activeIndex;
  onEmailClickRef.current = onEmailClick;

  // Polarity wipe trigger ref (whenever active chapter polarity flips)
  const wipeTargetRef = useRef<{
    polA: number;
    polB: number;
    progress: number;
    lastChapter: number;
  }>({
    polA: CHAPTERS[0].polarity === 'light' ? 1 : 0,
    polB: CHAPTERS[0].polarity === 'light' ? 1 : 0,
    progress: 1,
    lastChapter: 0,
  });

  useEffect(() => {
    const prevIdx = wipeTargetRef.current.lastChapter;
    if (prevIdx !== activeIndex) {
      const prevPol = CHAPTERS[prevIdx].polarity === 'light' ? 1 : 0;
      const nextPol = CHAPTERS[activeIndex].polarity === 'light' ? 1 : 0;
      if (prevPol !== nextPol) {
        wipeTargetRef.current.polA = prevPol;
        wipeTargetRef.current.polB = nextPol;
        wipeTargetRef.current.progress = 0;
      }
      wipeTargetRef.current.lastChapter = activeIndex;
    }
  }, [activeIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      36,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      30,
    );

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0c0c0d, 1);
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReduced = reducedMotionQuery.matches;
    const handleReduced = (e: MediaQueryListEvent) => {
      isReduced = e.matches;
    };
    reducedMotionQuery.addEventListener('change', handleReduced);

    // Shared polarity wipe uniforms across every shader in the scene
    const sharedUniforms: Record<string, THREE.IUniform> = {
      uScreen: { value: new THREE.Vector2(window.innerWidth * dpr, window.innerHeight * dpr) },
      uWipe: { value: 1 },
      uCell: { value: 22 * dpr },
      uPolA: { value: CHAPTERS[0].polarity === 'light' ? 1 : 0 },
      uPolB: { value: CHAPTERS[0].polarity === 'light' ? 1 : 0 },
    };

    // 1. Background fullscreen halftone polarity wipe quad
    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgGeom = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BG_WIPE_VERT,
      fragmentShader: BG_WIPE_FRAG,
      uniforms: sharedUniforms,
      depthWrite: false,
      depthTest: false,
    });
    bgScene.add(new THREE.Mesh(bgGeom, bgMat));

    // 2. Perspective wireframe grid room
    const room = buildPerspectiveRoom(sharedUniforms);
    scene.add(room.lines);

    // 3. Scroll-only plinth group (NOT draggable!) + independent controllable figure group!
    const plinthGroup = new THREE.Group();
    const figureGroup = new THREE.Group();
    scene.add(plinthGroup, figureGroup);

    const plinthGeom = new THREE.CylinderGeometry(
      PLINTH_RADIUS,
      PLINTH_RADIUS * 1.015,
      PLINTH_HEIGHT,
      128,
      1,
    );
    const plinthMat = new THREE.ShaderMaterial({
      vertexShader: PLINTH_VERT,
      fragmentShader: PLINTH_FRAG,
      uniforms: sharedUniforms,
    });
    const plinthMesh = new THREE.Mesh(plinthGeom, plinthMat);
    plinthMesh.position.y = PLINTH_TOP_Y - PLINTH_HEIGHT * 0.5;
    plinthGroup.add(plinthMesh);

    const rimMat = new THREE.ShaderMaterial({
      vertexShader: ROOM_VERT,
      fragmentShader: PLINTH_RIM_FRAG,
      uniforms: { ...sharedUniforms, uAlpha: { value: 0.14 } },
      transparent: true,
      depthWrite: false,
    });

    const topRim = buildCircleLoop(PLINTH_RADIUS, PLINTH_TOP_Y + 0.002, 128, rimMat);
    const botRim = buildCircleLoop(PLINTH_RADIUS * 1.015, PLINTH_TOP_Y - PLINTH_HEIGHT, 128, rimMat);
    const dottedRings = buildDottedRings(sharedUniforms, dpr);
    plinthMesh.renderOrder = 0;
    topRim.loop.renderOrder = 0;
    botRim.loop.renderOrder = 0;
    dottedRings.points.renderOrder = 1;
    plinthGroup.add(topRim.loop, botRim.loop, dottedRings.points);

    // 4. Floating orange dot-cloud envelope anchored on plinthGroup (never clips top or hits head on drag!)
    const envelope = buildEnvelopeDots();
    envelope.points.position.set(0.92, 0.68, 0.16);
    envelope.points.scale.setScalar(0.84);
    envelope.points.rotation.set(0.10, -0.26, -0.14);
    envelope.points.renderOrder = 3;
    plinthGroup.add(envelope.points);

    // Pointer, Raycaster, flashlight plane, and figure-only drag physics state
    const pointerNDC = new THREE.Vector2(-9, -9);
    const smoothPointer = new THREE.Vector2(0, 0);
    const targetPointer = new THREE.Vector2(0, 0);
    const raycaster = new THREE.Raycaster();
    const figurePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.02);
    const planeHit = new THREE.Vector3();
    const localMouse = new THREE.Vector3(9, 9, 9);
    let pointerInside = false;
    let mouseOnSmooth = 0;

    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartYaw = 0;
    let dragMoved = false;
    let touchAxis: 'none' | 'x' | 'y' = 'none';
    let userYaw = 0;
    let userYawVel = 0;
    let lastDragX = 0;
    let envBaseY = 0.68;
    let curBaseCamY = 0.62;
    let curLookAtY = -0.10;
    let curPlinthScale = 1;
    let curFigureScale = 1;
    let pointerDirty = true;
    let lastRaycastTitle = -1;
    let cachedHoveredLetter: InteractiveLetter | null = null;
    const pulseCenter = new THREE.Vector3(0, 0, 0);
    let pulseAge = 10;

    // Track active curved titles per chapter so plinth revolves cleanly between them
    const titleHandles: CurvedTitleHandle[] = [];
    let activeTitleIdx = 0;
    let titleGroup: THREE.Group | null = null;

    const getInteractiveLetters = (): InteractiveLetter[] =>
      titleHandles[activeTitleIdx]?.letters ?? [];

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNDC.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      targetPointer.set(pointerNDC.x, pointerNDC.y);
      pointerInside = true;
      pointerDirty = true;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (e.pointerType === 'touch') {
          if (touchAxis === 'none' && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
            touchAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
          }
          // Let vertical page scroll gestures pass untouched without spinning the 3D bust
          if (touchAxis === 'y') return;
        }
        if (Math.abs(dx) > 4) dragMoved = true;
        userYaw = dragStartYaw + dx * 0.0085;
        userYawVel = (e.clientX - lastDragX) * 0.005;
        lastDragX = e.clientX;
      }
    };

    const onPointerLeaveDoc = () => {
      pointerInside = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.target !== renderer.domElement) return;
      isDragging = true;
      dragMoved = false;
      touchAxis = 'none';
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      lastDragX = e.clientX;
      dragStartYaw = userYaw;
      renderer.domElement.style.cursor = 'grabbing';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      renderer.domElement.style.cursor = 'grab';

      if (!dragMoved && e.target === renderer.domElement) {
        // Check if user clicked an individual 3D extruded letter first
        raycaster.setFromCamera(pointerNDC, camera);
        const activeLetters = getInteractiveLetters();
        const hits = raycaster.intersectObjects(activeLetters.map((l) => l.mesh), false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          const letter = activeLetters.find((l) => l.mesh === hitObj);
          if (letter) {
            // Subtle calm tap lift (no exaggerated bounce)
            letter.offsetY = 0.026;
            letter.hot = 1.0;
            if (letter.isEmail) {
              activeLetters.forEach((el) => {
                el.offsetY = 0.022;
                el.hot = 1.0;
              });
              onEmailClickRef.current?.();
            }
          }
        } else {
          // Accurate 3D click shockwave ripple on the figure plane!
          if (raycaster.ray.intersectPlane(figurePlane, planeHit)) {
            pulseCenter.copy(figureGroup.worldToLocal(planeHit.clone()));
            pulseAge = 0;
          }
        }
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeaveDoc);

    let geometry: THREE.BufferGeometry | null = null;
    let dotsMat: THREE.ShaderMaterial | null = null;
    let dotsMesh: THREE.Points | null = null;
    let occluderGeom: THREE.BufferGeometry | null = null;
    let occluderMat: THREE.ShaderMaterial | null = null;
    let occluderMesh: THREE.Mesh | null = null;
    let shapes: ShapeBuffer[] = [];
    let currentPairA = 0;
    let currentPairB = 1;

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const curDpr = Math.min(window.devicePixelRatio || 1, 2);
      const aspect = w / Math.max(1, h);
      const isPhone = w < 600;
      const isTabletPortrait = !isPhone && aspect < 1.15;

      if (isPhone) {
        camera.fov = 40;
        curPlinthScale = Math.min(0.66, Math.max(0.56, aspect * 1.38));
        curFigureScale = Math.min(0.86, Math.max(0.76, aspect * 1.78));
        curBaseCamY = 0.44;
        curLookAtY = -0.62;
        camera.position.set(0, curBaseCamY, 6.2);
        envBaseY = 1.48;
        envelope.points.position.set(0.95, envBaseY, 0.16);
        envelope.points.scale.setScalar(0.92);
      } else if (isTabletPortrait) {
        camera.fov = 38;
        curPlinthScale = Math.min(0.86, Math.max(0.72, aspect * 1.12));
        curFigureScale = 0.94;
        curBaseCamY = 0.56;
        curLookAtY = -0.50;
        camera.position.set(0, curBaseCamY, 5.4);
        envBaseY = 0.96;
        envelope.points.position.set(0.98, envBaseY, 0.16);
        envelope.points.scale.setScalar(0.88);
      } else {
        camera.fov = 36;
        curPlinthScale = 1.0;
        curFigureScale = 1.0;
        curBaseCamY = 0.62;
        curLookAtY = -0.10;
        camera.position.set(0, curBaseCamY, 4.18);
        envBaseY = 0.68;
        envelope.points.position.set(0.92, envBaseY, 0.16);
        envelope.points.scale.setScalar(0.84);
      }

      camera.aspect = aspect;
      camera.lookAt(0, curLookAtY, 0);
      camera.updateProjectionMatrix();

      plinthGroup.scale.setScalar(curPlinthScale);
      figureGroup.scale.setScalar(curFigureScale);
      // Keep figure grounded flush onto PLINTH_TOP_Y even when plinth & figure scale independently
      figureGroup.position.y = PLINTH_TOP_Y * (curPlinthScale - curFigureScale);

      renderer.setPixelRatio(curDpr);
      renderer.setSize(w, h);
      sharedUniforms.uScreen.value.set(w * curDpr, h * curDpr);
      sharedUniforms.uCell.value = (isPhone ? 18 : 22) * curDpr;
      dottedRings.mat.uniforms.uSize.value = (isPhone ? 5.2 : 6.0) * curDpr;
      envelope.material.uniforms.uPixelRatio.value = curDpr;
      if (dotsMat) dotsMat.uniforms.uPixelRatio.value = curDpr;
    };
    window.addEventListener('resize', handleResize);
    handleResize();

    Promise.all([
      loadPortraitDots('/models/portrait-dots.bin'),
      loadBustShell('/models/bust-shell.bin'),
      loadTitleFont('/fonts/title-black.typeface.json'),
    ])
      .then(([portrait, shellGeom, font]) => {
        if (disposed) return;

        // Solid background-matched Z-buffer occluder shell inside figureGroup!
        // Offset vertices uniformly inward along -normal (0.024) so ZERO front dots ever clip
        // at concave lips/eye sockets/chin/throat/collar, while still blocking 100% of plinth rim
        // bleed, room wireframe, and far-side dots across 0°..360°!
        const occPos = shellGeom.getAttribute('position') as THREE.BufferAttribute;
        const occNorm = shellGeom.getAttribute('normal') as THREE.BufferAttribute;
        if (occPos && occNorm) {
          for (let i = 0; i < occPos.count; i++) {
            occPos.setXYZ(
              i,
              occPos.getX(i) - occNorm.getX(i) * 0.024,
              occPos.getY(i) - occNorm.getY(i) * 0.024,
              occPos.getZ(i) - occNorm.getZ(i) * 0.024,
            );
          }
          occPos.needsUpdate = true;
        }
        occluderGeom = shellGeom;
        occluderMat = new THREE.ShaderMaterial({
          vertexShader: OCCLUDER_VERT,
          fragmentShader: OCCLUDER_FRAG,
          uniforms: sharedUniforms,
          side: THREE.FrontSide,
          depthWrite: true,
          depthTest: true,
        });
        occluderMesh = new THREE.Mesh(occluderGeom, occluderMat);
        occluderMesh.renderOrder = 1;
        figureGroup.add(occluderMesh);
        const portraitMinY = portrait.minY;

        // Build all 8 grounded 3D dot shapes
        shapes = CHAPTERS.map((ch) => buildMorphTarget(ch.morph, portrait));
        const seeds = new Float32Array(portrait.count);
        for (let i = 0; i < portrait.count; i++) {
          seeds[i] = ((i * 2654435761) >>> 0) / 4294967296;
        }

        geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.BufferAttribute(shapes[0].positions.slice(), 3));
        geometry.setAttribute('aFrom', new THREE.BufferAttribute(shapes[0].positions.slice(), 3));
        geometry.setAttribute('aTo', new THREE.BufferAttribute(shapes[1].positions.slice(), 3));
        geometry.setAttribute('aBrightFrom', new THREE.BufferAttribute(shapes[0].brightness.slice(), 1));
        geometry.setAttribute('aBrightTo', new THREE.BufferAttribute(shapes[1].brightness.slice(), 1));
        geometry.setAttribute('aAccentFrom', new THREE.BufferAttribute(shapes[0].accent.slice(), 1));
        geometry.setAttribute('aAccentTo', new THREE.BufferAttribute(shapes[1].accent.slice(), 1));
        geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
        geometry.setAttribute('aNormal', new THREE.BufferAttribute(portrait.normals.slice(), 3));

        dotsMat = new THREE.ShaderMaterial({
          vertexShader: DOTS_VERT,
          fragmentShader: DOTS_FRAG,
          uniforms: {
            ...sharedUniforms,
            uMix: { value: 0 },
            uTime: { value: 0 },
            uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
            uMouse: { value: localMouse },
            uMouseOn: { value: 0 },
            uReduced: { value: isReduced ? 1 : 0 },
            uScale: { value: 1.0 },
            uBrightBoost: { value: 1.08 },
            uNormalCull: { value: 1.0 },
            uPortraitMask: { value: 1.0 },
            uFade: { value: isReduced ? 1.0 : 0.0 },
            uGather: { value: isReduced ? 0.0 : 1.0 },
            uSpin: { value: isReduced ? 0.0 : 2.1 },
            uPulse: { value: pulseCenter },
            uPulseAge: { value: 10 },
          },
          transparent: true,
          depthTest: true,
          depthWrite: false,
          blending: THREE.NormalBlending,
        });

        dotsMesh = new THREE.Points(geometry, dotsMat);
        dotsMesh.renderOrder = 2;
        figureGroup.add(dotsMesh);

        // Build curved extruded 3D block titles anchored onto the SCROLL-ONLY plinthGroup!
        titleGroup = new THREE.Group();
        plinthGroup.add(titleGroup);
        CHAPTERS.forEach((ch, idx) => {
          const handle = buildCurvedTitle({
            text: ch.plinthTitle,
            font,
            arcRadius: TITLE_ARC_RADIUS,
            plinthTopY: PLINTH_TOP_Y,
            isEmail: ch.kind === 'contact',
            sharedUniforms,
          });
          handle.group.visible = idx === 0;
          titleHandles.push(handle);
          titleGroup!.add(handle.group);
        });

        onReady?.();

        const clock = new THREE.Clock();
        let lastTime = 0;
        let introTime = isReduced ? 10 : 0;
        let smoothedProgress = progressRef.current;

        const animate = () => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(animate);

          const elapsed = clock.getElapsedTime();
          const dt = Math.min(0.05, Math.max(0.001, elapsed - lastTime));
          lastTime = elapsed;
          introTime += dt;
          pulseAge += dt;

          // 1. Update halftone-circle polarity wipe
          const wt = wipeTargetRef.current;
          if (wt.progress < 1) {
            wt.progress = isReduced ? 1 : Math.min(1, wt.progress + dt * 1.18);
          }
          sharedUniforms.uPolA.value = wt.polA;
          sharedUniforms.uPolB.value = wt.polB;
          sharedUniforms.uWipe.value = wt.progress;

          // 2. Smooth scroll progress & dot morph target pair
          smoothPointer.lerp(targetPointer, isReduced ? 1 : 0.08);
          const maxIdx = shapes.length - 1;
          const targetP = Math.max(0, Math.min(maxIdx, progressRef.current));
          smoothedProgress += (targetP - smoothedProgress) * (isReduced ? 1 : 0.09);

          const idxA = Math.min(maxIdx - 1, Math.max(0, Math.floor(smoothedProgress)));
          const idxB = idxA + 1;
          const frac = smoothedProgress - idxA;

          if (geometry && (idxA !== currentPairA || idxB !== currentPairB)) {
            currentPairA = idxA;
            currentPairB = idxB;
            const setAttr = (name: string, data: Float32Array) => {
              const attr = geometry!.getAttribute(name) as THREE.BufferAttribute;
              (attr.array as Float32Array).set(data);
              attr.needsUpdate = true;
            };
            setAttr('aFrom', shapes[idxA].positions);
            setAttr('aTo', shapes[idxB].positions);
            setAttr('aBrightFrom', shapes[idxA].brightness);
            setAttr('aBrightTo', shapes[idxB].brightness);
            setAttr('aAccentFrom', shapes[idxA].accent);
            setAttr('aAccentTo', shapes[idxB].accent);
          }

          // 3. Circular scroll-only text arc motion (plinth stays anchored facing viewer!)
          const nearest = Math.max(0, Math.min(maxIdx, Math.round(smoothedProgress)));
          activeTitleIdx = nearest;
          for (let i = 0; i < titleHandles.length; i++) {
            const h = titleHandles[i];
            const dist = i - smoothedProgress;
            const absD = Math.abs(dist);
            if (absD < 0.94) {
              h.group.visible = true;
              // Smooth circular scroll turn along the fixed plinth arc
              h.group.rotation.y = dist * 1.45;
              const fade = 1.0 - THREE.MathUtils.smoothstep(absD, 0.22, 0.88);
              h.setAlpha(fade);
            } else {
              h.group.visible = false;
              h.setAlpha(0);
            }
          }

          // 4. Decoupled motion:
          //    - plinthGroup: locked to scroll with only whisper atmospheric parallax
          //    - figureGroup: independently controllable via drag + inertia + gentle sway!
          const plinthTargetX = 0.02 - smoothPointer.y * 0.015;
          const plinthTargetY = smoothPointer.x * 0.035;
          plinthGroup.rotation.x += (plinthTargetX - plinthGroup.rotation.x) * 0.08;
          plinthGroup.rotation.y += (plinthTargetY - plinthGroup.rotation.y) * 0.08;

          if (!isDragging) {
            userYaw += userYawVel;
            userYawVel *= 0.93;
            userYaw += (0 - userYaw) * (isReduced ? 1 : 0.010);
          }
          const targetFigYaw = userYaw + smoothPointer.x * 0.14;
          figureGroup.rotation.y += (targetFigYaw - figureGroup.rotation.y) * 0.12;

          // Subtle camera elevation breathing with mouse Y (respects responsive framing!)
          camera.position.y += (curBaseCamY + smoothPointer.y * 0.09 - camera.position.y) * 0.06;
          camera.lookAt(0, curLookAtY, 0);

          // 5. Dirty-cached raycast for BOTH subtle letter hover AND cursor flashlight on figure!
          const activeLetters = getInteractiveLetters();
          if (isDragging) {
            cachedHoveredLetter = null;
          } else if (pointerDirty || lastRaycastTitle !== activeTitleIdx) {
            pointerDirty = false;
            lastRaycastTitle = activeTitleIdx;
            raycaster.setFromCamera(pointerNDC, camera);
            const hits = raycaster.intersectObjects(activeLetters.map((l) => l.mesh), false);
            cachedHoveredLetter = hits.length > 0
              ? (activeLetters.find((l) => l.mesh === hits[0].object) ?? null)
              : null;
          }
          // Update flashlight hit point in figureGroup local space every frame while hovering
          if (pointerInside && !isDragging) {
            raycaster.setFromCamera(pointerNDC, camera);
            if (raycaster.ray.intersectPlane(figurePlane, planeHit)) {
              const overFigure =
                Math.abs(planeHit.x) < 1.12 && planeHit.y > -0.58 && planeHit.y < 1.32;
              if (overFigure) {
                localMouse.copy(figureGroup.worldToLocal(planeHit.clone()));
              }
              mouseOnSmooth += ((overFigure ? 1 : 0) - mouseOnSmooth) * 0.14;
            }
          } else {
            mouseOnSmooth += (0 - mouseOnSmooth) * 0.14;
          }

          const hoveredLetter = cachedHoveredLetter;
          for (const letter of activeLetters) {
            const isHot = letter === hoveredLetter || (letter.isEmail && hoveredLetter !== null);
            const hotTarget = isHot ? 1.0 : 0.0;
            letter.hot += (hotTarget - letter.hot) * 0.14;
            // Calm, restrained architectural hover micro-lift (0.014)
            letter.targetY = isHot ? 0.014 : 0.0;
            letter.offsetY += (letter.targetY - letter.offsetY) * 0.14;
            letter.mesh.position.y = letter.baseY + letter.offsetY;
            letter.material.uniforms.uHot.value = letter.hot;
          }

          // 6. Intro galaxy gather & spin curve (~1.7s silky settle)
          const introFade = Math.min(1, introTime / 0.8);
          const introGatherRaw = Math.max(0, 1 - introTime / 1.65);
          const introGather = introGatherRaw * introGatherRaw * (3 - 2 * introGatherRaw);

          if (dotsMat) {
            dotsMat.uniforms.uMix.value = frac;
            dotsMat.uniforms.uTime.value = elapsed;
            dotsMat.uniforms.uReduced.value = isReduced ? 1 : 0;
            dotsMat.uniforms.uMouse.value.copy(localMouse);
            dotsMat.uniforms.uMouseOn.value = mouseOnSmooth;
            dotsMat.uniforms.uFade.value = introFade;
            dotsMat.uniforms.uGather.value = introGather;
            dotsMat.uniforms.uSpin.value = introGather * 2.2;
            dotsMat.uniforms.uPulse.value.copy(pulseCenter);
            dotsMat.uniforms.uPulseAge.value = pulseAge;

            const distStart = Math.min(1, smoothedProgress);
            const distEnd = Math.min(1, maxIdx - smoothedProgress);
            const portraitWeight = 1.0 - Math.min(distStart, distEnd);
            dotsMat.uniforms.uPortraitMask.value = portraitWeight;
            // Keep natural stipple contrast on the thin relief; gentle lift on airy wireframes
            dotsMat.uniforms.uBrightBoost.value = THREE.MathUtils.lerp(1.18, 1.08, portraitWeight);
            // Disable normal culling so the pure thin 3D relief stays visible from all 360° angles!
            dotsMat.uniforms.uNormalCull.value = 0.0;

            if (occluderMesh) {
              const showOcc = portraitWeight > 0.86 && introGather < 0.08 && !isReduced;
              const isEnd = smoothedProgress > maxIdx * 0.5;
              const tf = isEnd ? PORTRAIT_CLOSE_TRANSFORM : PORTRAIT_INTRO_TRANSFORM;
              const dy = PLINTH_TOP_Y + tf.yPad - portraitMinY * tf.scale;
              // Exact same transform as portrait dots (vertices are already uniformly shrunk -0.024 along normal!)
              const occS = showOcc || (isReduced && portraitWeight > 0.86) ? tf.scale : 0;
              occluderMesh.visible = occS > 0;
              if (occS > 0) {
                occluderMesh.scale.setScalar(occS);
                occluderMesh.position.set(0, dy, tf.zShift);
              }
            }
          }

          // 7. Show & bob floating orange envelope beside Pranay's shoulder on Contact stop
          const envTarget = Math.max(0, Math.min(1, smoothedProgress - (maxIdx - 0.65)) / 0.65);
          envelope.material.uniforms.uOpacity.value = envTarget * 0.94;
          envelope.points.visible = envTarget > 0.01;
          envelope.points.position.y = envBaseY + Math.sin(elapsed * 1.3) * 0.032;
          envelope.points.rotation.y = -0.26 + Math.sin(elapsed * 0.8) * 0.18;

          // Render background wipe pass, then full 3D room/plinth/titles/dots pass
          renderer.clear();
          renderer.render(bgScene, bgCam);
          renderer.clearDepth();
          renderer.render(scene, camera);
        };

        animate();
      })
      .catch(() => {
        onReady?.();
      });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeaveDoc);
      window.removeEventListener('resize', handleResize);
      reducedMotionQuery.removeEventListener('change', handleReduced);
      bgGeom.dispose();
      bgMat.dispose();
      room.dispose();
      plinthGeom.dispose();
      plinthMat.dispose();
      rimMat.dispose();
      topRim.geom.dispose();
      botRim.geom.dispose();
      dottedRings.dispose();
      envelope.dispose();
      titleHandles.forEach((h) => h.dispose());
      geometry?.dispose();
      dotsMat?.dispose();
      occluderGeom?.dispose();
      occluderMat?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, onReady]);

  return <div ref={containerRef} className={styles.canvas} />;
}
