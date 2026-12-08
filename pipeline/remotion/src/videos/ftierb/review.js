// Review views for Ravin before the shot plan (inputProps {view: name}): cast sheet, faces, Queen Pip, every set.
import { X } from './world';
const S = X.square, C = X.cafe, H = X.hall, K = X.cls, P = X.panel;
const PH = { raka: 1.5, blaze: 1.85, nova: 1.4, mia: 1.45, theo: 2.0, strand: 2.2 };
const portrait = (kind, pose) => ({ set: 'town', light: 'day', dof: 10, cam: { pos: [19.6, PH[kind] * 0.55, -15.2 + PH[kind] * 2.2], look: [19, PH[kind] * 0.5, -17], fov: 30 }, setup(a, f) {
  a.chars([{ kind, pos: [19, 0, -17], ry: 0.25, pose }, ...(kind === 'mia' ? [{ kind: 'dog', pos: [19.55, 1.35, -16.8], ry: -0.5 }] : [])], f); } });
export const VIEWS = {
  p_raka: portrait('raka', { expr: 'smile', arms: 'down' }),
  p_blaze: portrait('blaze', { expr: 'smug', arms: 'palms' }),
  p_nova: portrait('nova', { expr: 'happy', arms: 'wave', wave: 2 }),
  p_mia: portrait('mia', { expr: 'happy', arms: 'wave', wave: 1 }),
  p_theo: portrait('theo', { expr: 'happy', arms: 'hips' }),
  p_strand: portrait('strand', { expr: 'smile', arms: 'clip', prop: 'clipboard', stretch: 0.15 }),
  cast: { set: 'town', light: 'day', dof: 0, cam: { pos: [19, 1.8, -8.7], look: [19, 1.2, -18], fov: 46 }, setup(a, f) {
    a.chars([
      { kind: 'theo', pos: [17.3, 0, -19.6], ry: 0.2, pose: { expr: 'happy', arms: 'hips' } },
      { kind: 'strand', pos: [19.0, 0, -20.0], ry: 0, pose: { expr: 'smile', arms: 'clip', prop: 'clipboard', stretch: 0.12 } },
      { kind: 'blaze', pos: [20.7, 0, -19.6], ry: -0.25, pose: { expr: 'smug', arms: 'palms' } },
      { kind: 'nova', pos: [17.75, 0, -17.2], ry: 0.25, pose: { expr: 'happy', arms: 'wave', wave: 2 } },
      { kind: 'raka', pos: [19.0, 0, -16.9], ry: 0, pose: { expr: 'smile', arms: 'down' } },
      { kind: 'mia', pos: [20.25, 0.35, -17.2], ry: -0.25, pose: { expr: 'happy', arms: 'wave', wave: 1, legsOut: true } },
      { kind: 'dog', pos: [20.75, 1.8, -17.6], ry: -0.6 },
    ], f);
  } },
  faces: { set: 'town', light: 'day', cam: { pos: [19.3, 1.3, -9.6], look: [19.3, 1.15, -13], fov: 30 }, setup(a, f) {
    a.chars([
      { kind: 'raka', pos: [18.2, 0, -12.8], ry: 0.2, pose: { expr: 'worried' } },
      { kind: 'raka', pos: [19.3, 0, -12.8], ry: 0, pose: { expr: 'happy' } },
      { kind: 'blaze', pos: [20.5, -0.35, -13.2], ry: -0.2, pose: { expr: 'smug' } },
    ], f);
  } },
  crowd: { set: 'square', light: 'day', cam: { pos: [S, 2.0, 12.5], look: [S, 1.5, 1.8], fov: 44 }, setup(a, f) {
    const ids = ['x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10', 'x11'];
    a.chars(ids.map((k, i) => ({ kind: k, pos: [S - 3.6 + (i % 6) * 1.45 + (i > 5 ? 0.7 : 0), 0, 4 - Math.floor(i / 6) * 2.4], ry: (i % 6 - 2.5) * -0.08, seed: i, pose: { expr: ['smile', 'happy', 'smug', 'happy', 'smile', 'neutral'][i % 6], arms: ['down', 'cheer', 'hips', 'wave', 'down', 'cheer'][i % 6], wave: i } })), f);
  } },
  pip: { set: 'town', light: 'day', near: 0.01, dof: 14, cam: { pos: [12.2, 0.2, -10.85], look: [11.95, 0.09, -11.65], fov: 36 }, setup(a, f) {
    a.chars([{ kind: 'pip', pos: [11.95, 0.03, -11.6], ry: 0.35, size: 0.13, wave: true, lookUp: true }], f);
    a.ants.begin(); a.ants.line([[11.45, 0.03, -11.1], [11.75, 0.03, -11.9], [12.35, 0.03, -12.3]], 8, f, 0.004, 0.8); a.ants.end();
  } },
  pipHi: { set: 'town', light: 'day', cam: { pos: [21, 3.5, -9.0], look: [19.0, 0.06, -12.75], fov: 50 }, setup(a, f) { a.chars([{ kind: 'pip', pos: [19.0, 0.03, -12.7], ry: 0.5, size: 0.3, wave: true, lookUp: true }], f); } },
  street: { set: 'town', light: 'day', cam: { pos: [-9, 3.2, 9.5], look: [-24, 2.2, 0], fov: 46 }, setup(a, f) {
    a.chars([{ kind: 'theo', pos: [-19.6, 0, 3.4], ry: -1.2, pose: { expr: 'determined', arms: 'lift' } }, { kind: 'mia', pos: [-14, 6.5, 0], ry: -Math.PI / 2, pose: { fly: true, expr: 'happy', arms: 'fly' } }, { kind: 'dog', pos: [-11.6, 6.0, 0.3], ry: -Math.PI / 2 }], f);
  } },
  gate: { set: 'town', light: 'day', cam: { pos: [1.5, 2.4, 8.5], look: [-3, 4.0, -10], fov: 50 }, setup(a, f) {
    a.chars([{ kind: 'raka', pos: [-4.2, 0, -7.2], ry: Math.PI - 0.3, pose: { expr: 'sad', arms: 'down' } }, { kind: 'x4', pos: [1.6, 0, -2.5], ry: -2.4, pose: { step: f * 0.3, expr: 'smile' } }, { kind: 'x7', pos: [3.0, 0, -4.5], ry: -2.4, pose: { step: f * 0.3 + 1, expr: 'happy' } }], f);
  } },
  play: { set: 'town', light: 'day', cam: { pos: [26, 3.4, -4], look: [18, 1.0, -16], fov: 48 }, setup(a, f) {
    a.chars([{ kind: 'raka', pos: [19.4, 0, -12.6], ry: 0.3, pose: { expr: 'happy', arms: 'wave', wave: f / 3 } }, { kind: 'x3', pos: [13, 0, -19], ry: 0.8, pose: { expr: 'happy', arms: 'cheer' } }], f);
  } },
  shed: { set: 'town', light: 'day', dof: 10, cam: { pos: [39.1, 0.75, -8.9], look: [38.4, 0.35, -10.5], fov: 44 }, setup(a, f) {
    a.ants.begin(); a.ants.patch(38.5, 0.04, -10.5, 1.1, 50, f, null, 0.9); a.ants.end();
  } },
  cafe: { set: 'cafe', light: 'indoor', cam: { pos: [C - 11, 4.2, 10.5], look: [C + 4, 3.2, -2], fov: 52 }, setup(a, f) {
    const seat = (k, a, pose) => ({ kind: k, pos: [C + 3 + 2.3 * Math.cos(a), 0, -2 + 2.3 * Math.sin(a)], ry: Math.atan2(-Math.cos(a), -Math.sin(a)), pose: { sit: 4.95, ...pose } });
    a.chars([
      seat('blaze', 0.4, { expr: 'laugh', arms: 'palms' }), seat('mia', 0.4 + Math.PI, { expr: 'happy' }), seat('theo', 0.4 + Math.PI / 2, { expr: 'smile' }),
      { kind: 'raka', pos: [C + 13.0, 0, 8.6], ry: -1.9, pose: { sit: 0.62, expr: 'sad', arms: 'hold', prop: 'tray' } },
      { kind: 'x3', pos: [C - 6.7, 0, -4], ry: -Math.PI / 2, pose: { sit: 0.65, expr: 'happy', arms: 'hold' } }, { kind: 'x8', pos: [C - 11.3, 0, 4], ry: Math.PI / 2, pose: { sit: 0.65, expr: 'smile' } },
    ], f);
  } },
  bins: { set: 'cafe', light: 'indoor', cam: { pos: [C + 9.5, 1.6, 10.8], look: [C + 14.4, 1.0, 7.4], fov: 44 }, setup(a, f) {
    a.chars([{ kind: 'raka', pos: [C + 13.0, 0, 8.6], ry: -1.9, pose: { sit: 0.62, expr: 'sad', arms: 'hold', prop: 'tray' } }], f);
    a.ants.begin(); a.ants.line([[C + 13.2, 0.01, 8.3], [C + 14.6, 0.01, 8.8], [C + 15.75, 0.01, 9.2]], 22, f, 0.01, 0.9); a.ants.end();
  } },
  hall: { set: 'hall', light: 'indoor', cam: { pos: [H + 1.8, 2.0, 9], look: [H - 1.5, 1.4, -2], fov: 46 }, setup(a, f) {
    a.chars([{ kind: 'raka', pos: [H - 3.3, 0, -1.5], ry: 0.9, pose: { expr: 'worried', arms: 'shrug' } }, { kind: 'blaze', pos: [H - 1.6, 0, 0.2], ry: -2.3, pose: { expr: 'shock', trip: 0.4, arms: 'up', knot: true } }], f);
  } },
  cls: { set: 'cls', light: 'indoor', cam: { pos: [K + 6.5, 3.4, 6.5], look: [K - 1, 1.6, -4], fov: 50 }, setup(a, f) {
    a.chars([{ kind: 'raka', pos: [K + 4.8, 0, 2.05], ry: Math.PI, pose: { sit: 0.72, expr: 'shock', arms: 'hold' } }, { kind: 'nova', pos: [K - 1.6, 0, 2.05], ry: Math.PI, pose: { sit: 0.72, expr: 'smile' } }], f);
  } },
  clsNight: { set: 'cls', light: 'night', cam: { pos: [K + 6.0, 1.6, 2.2], look: [K + 4.8, 1.0, 1.0], fov: 40 }, setup(a, f) {
    a.ants.begin(); a.ants.line([[K + 5.0, 1.22, 1.1], [K + 5.4, 1.22, 1.5], [K + 5.45, 1.19, 1.6], [K + 5.5, 0.01, 1.62], [K + 6.5, 0.01, 3.0]], 40, f, 0.006, 0.9); a.ants.end();
  } },
  square: { set: 'square', light: 'day', cam: { pos: [S + 6, 3.0, 22], look: [S, 9, -14], fov: 55 }, setup(a, f) {
    const ids = ['x0', 'x1', 'x2', 'x3', 'x4', 'x5', 'x6', 'x7', 'x8', 'x9', 'x10', 'x11'];
    a.chars([...ids.map((k, i) => ({ kind: k, pos: [S - 10 + (i % 6) * 4 + (i > 5 ? 2 : 0), 0, 2 + Math.floor(i / 6) * 4], ry: Math.PI + (i % 6 - 2.5) * 0.1, seed: i, pose: { expr: 'happy', arms: i % 3 ? 'cheer' : 'down' } })),
      { kind: 'strand', pos: [S - 1.5, 1.0, -11], ry: 0, pose: { expr: 'smile', arms: 'clip', prop: 'clipboard', stretch: 0.4 } }, { kind: 'blaze', pos: [S + 2, 1.0, -10.5], ry: 0, pose: { expr: 'smug', arms: 'cheer' } }], f);
  } },
  ants: { set: 'square', light: 'golden', cam: { pos: [S + 14, 7, 18], look: [S, 3, -8], fov: 50 }, setup(a, f) {
    a.carpetAt(16, [[S, -8, 1.2], [S - 16, 8, 0.8], [S + 7, 2, 0.8], [S - 6, 4, 0.7]]);
    a.statue([S, 4.2, -6.5], 0.4, 0.1); a.ants.begin(); a.ants.patch(S + 9, 0.07, 9, 4.5, 1800, f, null, 2.2, 3); a.ants.end(); a.pillar(0, S - 1.2, -6.5, 0, 4.3); a.pillar(1, S + 1.5, -6.2, 0, 4.3);
    a.chars([{ kind: 'blaze', pos: [S + 0.3, 0, -4.8], ry: 0.5, pose: { expr: 'shock', arms: 'cover' } }, { kind: 'raka', pos: [S + 5, 0, -1], ry: -0.6, pose: { expr: 'determined', arms: 'down' } }], f);
  } },
  panel: { set: 'panel', light: 'panel', cam: { pos: [P - 0.5, 5.5, 19], look: [P - 0.5, 5.2, 0], fov: 50 }, setup(a, f) {
    a.setCounter('20,000,000,000,000,000', 'ANTS ON EARTH'); a.PN.beam.rotation.z = -0.28; for (const p of a.PN.pans) p.hang.rotation.z = 0.28;
  } },
};
