// Two-tone world shading from the skill (templates/bridge/shade.ts, lighting.md 9.2), ported to JS, plus the
// F Tier comic-book addition: halftone dots in the shade. Every world AND character material goes through twoTone()
// (characters here are 3D toon kids, so they share the world light like the skill's cardShade cards do).
//   colour = albedo x mix(shadeCol, litCol, sunTerm) x skyK (+ lift in shade)
//   sunTerm = real shadow-map visibility x soft N.L terminator
//   halftone: screen-space dot grid rotated 45 deg, cell 9 px at 1920 high (uPx = buffer height / 1920), dot radius
//   grows with (1 - sunTerm), dots darken the shade by uDot. So the terminator gets a printed dot gradient and cast
//   shadows a full dot field, like a comic page.
import * as THREE from 'three';

export const TONE = {
  uLitCol: { value: new THREE.Vector3(1.5, 1.44, 1.32) }, uShadeCol: { value: new THREE.Vector3(0.42, 0.4, 0.62) },
  uShadeLift: { value: new THREE.Vector3(0.04, 0.05, 0.1) }, uLambert: { value: 0.35 }, uSideK: { value: 0.84 }, uTerm: { value: 0.2 },
  uSat: { value: 1.08 }, uPx: { value: 1 }, uDot: { value: 0.34 }, uCell: { value: 9 },
};

export const LFB = THREE.ShaderChunk.lights_fragment_begin
  .replace('directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
    'sunVis = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]')
  .replace('vDirectionalShadowCoord[ i ] ) : 1.0;', 'vDirectionalShadowCoord[ i ] ) : 1.0;\n\t\tdirectLight.color *= sunVis;');
if (!LFB.includes('directLight.color *= sunVis')) throw new Error('shade.js: three lights_fragment_begin changed');

const TWO_TONE = /* glsl */ `
#if NUM_DIR_LIGHTS > 0
{
  vec3 sunV = directionalLights[ 0 ].direction;
  vec3 upV = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
  float ndl = max( dot( geometryNormal, sunV ), 0.0 );
  float sunTerm = sunVis * smoothstep( 0.0, uTerm, ndl );
  float skyK = mix( uSideK, 1.0, 0.5 + 0.5 * dot( geometryNormal, upV ) );
  vec3 lit = uLitCol * mix( 1.0, ndl, uLambert );
  vec3 alb = max( mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, uSat ), 0.0 );
  // halftone (screen space, 45 deg grid)
  float cell = uCell * uPx;
  vec2 p = gl_FragCoord.xy / cell; p = mat2( 0.7071, -0.7071, 0.7071, 0.7071 ) * p;
  vec2 q = fract( p ) - 0.5;
  float shadeAmt = clamp( 1.0 - sunTerm, 0.0, 1.0 );
  float r = 0.62 * sqrt( shadeAmt ) * HT_K;
  float d = length( q );
  float aa = 0.9 / cell;
  float dotM = 1.0 - smoothstep( r - aa, r + aa, d );
  float dotK = 1.0 - uDot * dotM * smoothstep( 0.05, 0.35, shadeAmt );
  reflectedLight.directDiffuse = alb * mix( uShadeCol, lit, sunTerm ) * skyK * dotK + uShadeLift * LIFT_K * ( 1.0 - sunTerm );
  reflectedLight.indirectDiffuse = vec3( 0.0 );
}
#endif
`;
const DECL = '#include <common>\nuniform vec3 uLitCol; uniform vec3 uShadeCol; uniform vec3 uShadeLift; uniform float uLambert; uniform float uSideK; uniform float uTerm; uniform float uSat; uniform float uPx; uniform float uDot; uniform float uCell;';

/** Lambert or Phong -> two-tone with halftone shade. ht = halftone strength (0 = none, 1 = full). */
export function twoTone(m, liftK = 1, ht = 1) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TONE);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', DECL + `\n#define LIFT_K ${liftK.toFixed(3)}\n#define HT_K ${ht.toFixed(3)}`)
      .replace('#include <lights_fragment_begin>', 'float sunVis = 1.0;\n' + LFB)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + TWO_TONE);
  };
  m.customProgramCacheKey = () => 'ftTone2_' + liftK.toFixed(3) + '_' + ht.toFixed(3);
  return m;
}

// tone-map inversion (shade.ts untone): linear value that the Neutral tone map turns into the given on-screen colour
const neutral = (c) => {
  const x = Math.min(c[0], c[1], c[2]), off = x < 0.08 ? x - 6.25 * x * x : 0.04;
  const v = c.map((k) => k - off), peak = Math.max(v[0], v[1], v[2]), S = 0.76;
  if (peak < S) return v;
  const d = 1 - S, np = 1 - (d * d) / (peak + d - S), g = 1 - 1 / (0.15 * (peak - np) + 1);
  return v.map((k) => (k * np) / peak * (1 - g) + np * g);
};
export const untone = (target, out = new THREE.Color()) => {
  const t = new THREE.Color(target); const tt = [t.r, t.g, t.b].map((k) => Math.min(k, 0.985)); let c = tt.slice();
  for (let i = 0; i < 60; i++) { const y = neutral(c); c = c.map((k, j) => Math.max(0, k + (tt[j] - y[j]))); }
  return out.setRGB(c[0], c[1], c[2]);
};

// Light presets (lights.ts shape). az = degrees from the shot camera's forward axis (180 = behind camera), el = elevation.
export const LIGHTS = {
  day: { az: 125, el: 42, lit: [1.62, 1.52, 1.34], shade: [0.42, 0.42, 0.66], lift: [0.05, 0.06, 0.12], term: 0.2, sat: 1.1,
    top: '#2f78d6', hor: '#bfe0fb', fog: '#bfe0fb', fogNear: 40, fogFar: 340, grade: 'day', amb: 0 },
  golden: { az: 40, el: 24, lit: [1.75, 1.22, 0.78], shade: [0.44, 0.38, 0.64], lift: [0.06, 0.05, 0.14], term: 0.12, sat: 1.12,
    top: '#5a63b8', hor: '#ffd08a', fog: '#f4c08e', fogNear: 45, fogFar: 360, grade: 'golden', amb: 0 },
  indoor: { dir: [-1, 0.72, 0.38], lit: [1.7, 1.5, 1.2], shade: [0.6, 0.55, 0.66], lift: [0.06, 0.05, 0.08], term: 0.22, sat: 1.08,
    top: '#8fc6f2', hor: '#e8f4ff', fog: '#efe2c8', fogNear: 30, fogFar: 200, grade: 'day', amb: 0 },
  night: { dir: [-1, 0.62, 0.3], lit: [0.62, 0.78, 1.25], shade: [0.16, 0.18, 0.38], lift: [0.03, 0.04, 0.12], term: 0.2, sat: 1.0,
    top: '#0d1a4a', hor: '#2f4a8a', fog: '#24386e', fogNear: 30, fogFar: 260, grade: 'golden', amb: 0 },
  panel: { az: 130, el: 40, lit: [1.6, 1.5, 1.34], shade: [0.42, 0.4, 0.68], lift: [0.05, 0.06, 0.12], term: 0.2, sat: 1.12,
    top: '#ffd84a', hor: '#fff1b0', fog: '#fff1b0', fogNear: 200, fogFar: 900, grade: 'day', amb: 0 },
};
