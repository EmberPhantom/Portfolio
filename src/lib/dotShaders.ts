/**
 * Shared GLSL shaders powering the dual-polarity halftone-circle wipe stage:
 * - Dark ground:  #0c0c0d -> vec3(0.047, 0.047, 0.051)
 * - Light paper:  #f3f3f0 -> vec3(0.953, 0.953, 0.941)
 * - Orange hot:   #ff4a1c -> vec3(1.000, 0.290, 0.110)
 */

const SHARED_PAPER_GLSL = /* glsl */ `
  uniform vec2 uScreen;
  uniform float uWipe;
  uniform float uCell;
  uniform float uPolA;
  uniform float uPolB;

  const vec3 COL_DARK = vec3(0.047, 0.047, 0.051);
  const vec3 COL_PAPER = vec3(0.953, 0.953, 0.941);
  const vec3 COL_ORANGE = vec3(1.000, 0.290, 0.110);

  /** Returns 0.0 for dark mode, 1.0 for light paper mode at this screen pixel */
  float paperAt(vec2 frag) {
    vec2 cell = (floor(frag / uCell) + 0.5) * uCell;
    float sweep = 0.80 * (1.0 - cell.x / max(1.0, uScreen.x)) + 0.20 * (cell.y / max(1.0, uScreen.y));
    float grow = clamp((uWipe - sweep * 0.62) / 0.38, 0.0, 1.0);
    float r = grow * grow * (3.0 - 2.0 * grow) * uCell * 0.74;
    float inside = 1.0 - smoothstep(r - 1.0, r + 1.0, distance(frag, cell));
    return mix(uPolA, uPolB, inside);
  }
`;

export const BG_WIPE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

export const BG_WIPE_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  void main() {
    float p = paperAt(gl_FragCoord.xy);
    gl_FragColor = vec4(mix(COL_DARK, COL_PAPER, p), 1.0);
  }
`;

export const ROOM_VERT = /* glsl */ `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const ROOM_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  uniform float uRoomAlpha;
  void main() {
    float p = paperAt(gl_FragCoord.xy);
    vec3 lineCol = mix(COL_PAPER, COL_DARK, p);
    gl_FragColor = vec4(lineCol, uRoomAlpha);
  }
`;

export const PLINTH_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const PLINTH_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  varying vec3 vNormal;
  void main() {
    float p = paperAt(gl_FragCoord.xy);
    vec3 bg = mix(COL_DARK, COL_PAPER, p);
    vec3 opp = mix(COL_PAPER, COL_DARK, p);
    vec3 n = normalize(vNormal);

    float topMask = smoothstep(0.65, 0.95, n.y);
    float light = clamp(dot(n, normalize(vec3(-0.35, 0.85, 0.55))), 0.0, 1.0);

    // Dark slide: subtle graphite plinth with slightly lighter top face
    // Light slide: crisp warm-stone plinth with cool-grey vertical rim
    vec3 topDark = vec3(0.085, 0.085, 0.090);
    vec3 sideDark = mix(vec3(0.145, 0.145, 0.155), vec3(0.24, 0.24, 0.25), light);
    vec3 topLight = vec3(0.915, 0.912, 0.902);
    vec3 sideLight = mix(vec3(0.76, 0.76, 0.75), vec3(0.86, 0.86, 0.85), light);

    vec3 darkCol = mix(sideDark, topDark, topMask);
    vec3 lightCol = mix(sideLight, topLight, topMask);
    vec3 base = mix(darkCol, lightCol, p);
    // Tiny subtle edge vignette mixing slightly toward opposite ink
    base = mix(base, opp, 0.025 * (1.0 - topMask));
    gl_FragColor = vec4(base, 1.0);
  }
`;

export const PLINTH_RIM_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  uniform float uAlpha;
  void main() {
    float p = paperAt(gl_FragCoord.xy);
    vec3 col = mix(COL_PAPER, COL_DARK, p);
    gl_FragColor = vec4(col, uAlpha);
  }
`;

export const PLINTH_DOTTED_RING_VERT = /* glsl */ `
  attribute float aAlpha;
  uniform float uSize;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = clamp(uSize / max(0.8, -mv.z), 1.0, 4.0);
    vAlpha = aAlpha;
  }
`;

export const PLINTH_DOTTED_RING_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float p = paperAt(gl_FragCoord.xy);
    vec3 col = mix(COL_PAPER, COL_DARK, p);
    gl_FragColor = vec4(col, vAlpha * (1.0 - smoothstep(0.28, 0.5, d)));
  }
`;

export const LETTER_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying float vFront;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    // Local Z normal distinguishes crisp front face vs darker extruded sides
    vFront = abs(normal.z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const LETTER_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  uniform float uHot;
  uniform float uTitleAlpha;
  uniform float uIsEmail;
  varying vec3 vNormal;
  varying float vFront;
  void main() {
    if (uTitleAlpha < 0.01) discard;
    float p = paperAt(gl_FragCoord.xy);
    vec3 bg = mix(COL_DARK, COL_PAPER, p);
    vec3 ink = mix(COL_PAPER, COL_DARK, p);
    vec3 n = normalize(vNormal);

    float light = clamp(dot(n, normalize(vec3(-0.42, 0.72, 0.58))), 0.0, 1.0);
    // Calm sculptural front face with restrained shaded extruded sides (matches reference!)
    float isFront = smoothstep(0.55, 0.85, vFront);
    float sideAmt = 0.16 + 0.56 * light;
    float faceAmt = mix(sideAmt, 0.96, isFront);

    vec3 body = mix(bg, ink, faceAmt);
    // Subtle warm highlight on regular titles; stronger copy affordance on Contact email
    float hotStrength = mix(0.38, 0.92, uIsEmail) * clamp(uHot, 0.0, 1.0);
    vec3 hotCol = mix(COL_ORANGE * mix(0.65, 1.0, light), COL_ORANGE, isFront);
    vec3 color = mix(body, hotCol, hotStrength);
    gl_FragColor = vec4(color, uTitleAlpha);
  }
`;

export const OCCLUDER_VERT = /* glsl */ `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const OCCLUDER_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  void main() {
    // Pure polarity background color writing solid hardware Z-depth!
    // Prevents plinth rim, room wireframe, and far cheek/back dots from bleeding through the bust.
    vec3 bg = mix(COL_DARK, COL_PAPER, paperAt(gl_FragCoord.xy));
    gl_FragColor = vec4(bg, 1.0);
  }
`;

export const DOTS_VERT = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aBrightFrom;
  attribute float aBrightTo;
  attribute float aAccentFrom;
  attribute float aAccentTo;
  attribute float aSeed;
  attribute vec3 aNormal;

  uniform float uMix;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uMouse;
  uniform float uMouseOn;
  uniform float uReduced;
  uniform float uScale;
  uniform float uBrightBoost;
  uniform float uNormalCull;
  uniform float uPortraitMask;
  uniform float uFade;
  uniform float uGather;
  uniform float uSpin;
  uniform vec3 uPulse;
  uniform float uPulseAge;

  varying float vBright;
  varying float vAccent;
  varying float vDepth;
  varying float vAlpha;
  varying float vCullVis;

  void main() {
    // Avalanche staggered morph so dots cascade organically across chapters
    float t = clamp((uMix - aSeed * 0.42) / 0.58, 0.0, 1.0);
    float m = t * t * (3.0 - 2.0 * t);

    vec3 pos = mix(aFrom, aTo, m) * uScale;
    float bright = clamp(mix(aBrightFrom, aBrightTo, m) * uBrightBoost, 0.0, 1.0);
    float accent = mix(aAccentFrom, aAccentTo, m);

    // Mid-transition organic burst swirl
    float arc = sin(m * 3.14159265) * (1.0 - uReduced);
    float angle = aSeed * 6.2831853 + uTime * 0.55;
    pos.x += cos(angle) * arc * 0.28;
    pos.y += sin(angle * 1.25) * arc * 0.22;
    pos.z += sin(angle * 0.9 + pos.x * 1.9) * arc * 0.34;

    // Intro galaxy gather / spin entrance (uGather: 1 -> 0, uSpin: angle -> 0)
    float gather = uGather * (1.0 - uReduced);
    if (gather > 0.001) {
      float sp = uSpin * (0.4 + aSeed * 1.2);
      float cs = cos(sp), sn = sin(sp);
      vec3 gPos = pos + vec3(cos(aSeed * 19.3), sin(aSeed * 27.1), sin(aSeed * 11.7)) * gather * 2.4;
      pos.x = gPos.x * cs - gPos.z * sn;
      pos.z = gPos.x * sn + gPos.z * cs;
      pos.y = gPos.y;
    }

    // Quiet living breath (subtle so pinpoint stipple stays razor sharp)
    float breath = (1.0 - uReduced) * 0.003;
    pos.y += sin(uTime * 1.05 + pos.x * 2.1 + aSeed * 6.28) * breath;
    pos.z += cos(uTime * 0.85 + pos.y * 1.7) * breath;

    // Click radial shockwave ripple radiating from exact raycasted 3D hit point
    float wave = 0.0;
    if (uPulseAge < 2.2 && uReduced < 0.5) {
      vec3 away = pos - uPulse;
      float front = uPulseAge * 1.15;
      wave = exp(-pow((length(away) - front) / 0.085, 2.0)) * exp(-uPulseAge * 1.35);
      pos += normalize(away + vec3(0.0001)) * wave * 0.075;
    }

    // Cursor flashlight hover light: brightens & subtly swells nearby dots IN PLACE (no scatter!)
    float vLight = (1.0 - smoothstep(0.0, 0.38, length(pos.xy - uMouse.xy))) * uMouseOn;

    // Whisper-soft wide scanlight shimmer (never creates a harsh line across the chest)
    float scanY = mod(uTime * 0.18, 2.6) - 1.2;
    float scan = exp(-pow((pos.y - scanY) / 0.12, 2.0)) * uPortraitMask * (1.0 - uReduced);

    // Outward normal culling + gentle balanced studio key/fill + Fresnel rim driven by smooth mesh normals
    float cullAmt = uNormalCull * (1.0 - clamp(arc * 2.0 + gather * 2.0, 0.0, 1.0));
    vec3 nView = normalize(normalMatrix * aNormal);
    float facing = nView.z;
    float cullVis = mix(1.0, smoothstep(-0.28, 0.04, facing), cullAmt);
    vec3 keyDir = normalize(vec3(0.30, 0.45, 0.84));
    vec3 fillDir = normalize(vec3(-0.62, 0.28, 0.65));
    float ndlKey = max(0.0, dot(nView, keyDir));
    float ndlFill = max(0.0, dot(nView, fillDir));
    float studioLight = mix(1.0, 0.84 + 0.20 * ndlKey + 0.12 * ndlFill, cullAmt);
    float rimLight = mix(0.0, pow(1.0 - max(0.0, facing), 2.3) * 0.26, cullAmt);
    bright = clamp(bright * studioLight + rimLight + vLight * 0.56 + scan * 0.05, 0.0, 1.0);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    if (cullVis < 0.015) {
      gl_PointSize = 0.0;
    } else {
      // Reference-exact razor-fine pinpoint stipple dots (1.0-1.6px) on 120k portrait!
      // Slightly larger dots on airy chapter wireframes (1-6).
      float portraitSz = (0.98 + aSeed * 0.62) * (1.0 + vLight * 0.68 + wave * 0.85);
      float shapeSz = (1.05 + aSeed * 0.62) * (1.0 + vLight * 0.42 + wave * 0.75);
      float sizeBase = mix(shapeSz, portraitSz, uPortraitMask);
      float depthScale = 3.65 / max(0.85, -mvPosition.z);
      gl_PointSize = clamp(sizeBase * depthScale * uPixelRatio, 0.90, 3.8);
    }

    float baseAlpha = mix(0.42, 0.22 + bright * 0.78, uPortraitMask);
    vAlpha = (baseAlpha + scan * 0.06 + vLight * 0.60 + wave * 0.65) * uFade;
    vBright = bright;
    vAccent = accent;
    vDepth = smoothstep(-5.8, -1.5, mvPosition.z);
    vCullVis = cullVis;
  }
`;

export const DOTS_FRAG = /* glsl */ `
  ${SHARED_PAPER_GLSL}
  varying float vBright;
  varying float vAccent;
  varying float vDepth;
  varying float vAlpha;
  varying float vCullVis;

  void main() {
    if (vCullVis < 0.015) discard;
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;

    float p = paperAt(gl_FragCoord.xy);
    // Pure gallery monochrome: bone-white (#ece9e3) on dark, deep charcoal ink on paper!
    // Density & crisp alpha carry photographic tone (zero muddy grey smear).
    vec3 monoDark = vec3(0.925, 0.914, 0.890);
    vec3 monoLight = vec3(0.050, 0.050, 0.056);
    vec3 mono = mix(monoDark, monoLight, p);

    vec3 accentColor = mix(vec3(1.0, 0.43, 0.08), vec3(0.91, 0.36, 0.0), p);
    vec3 finalColor = mix(mono, accentColor, vAccent * 0.92);

    float soft = 1.0 - smoothstep(0.32, 0.5, d);
    float alpha = clamp(vAlpha * mix(1.0, 1.50, p) * mix(0.75, 1.0, vDepth) + vAccent * 0.45, 0.0, 1.0) * vCullVis * soft;
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const ENVELOPE_FRAG = /* glsl */ `
  uniform float uOpacity;
  void main() {
    vec2 c = gl_PointCoord - vec2(0.5);
    float d = length(c);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.12, d) * uOpacity;
    gl_FragColor = vec4(1.0, 0.38, 0.07, alpha);
  }
`;
