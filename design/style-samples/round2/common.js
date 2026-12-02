import * as THREE from 'three';
export const C = { skin: '#b9784f', skinD: '#9a5f3b', hair: '#1d1418', shirt: '#d9692b', motif: '#8a2e14', gold: '#f2c14e', tee: '#f4efe6', jeans: '#3b5ba5', shoe: '#f4f4f4', sole: '#c7343a', ink: '#241726', peci: '#15121a' };

export function renderer(w = 600, h = 1000) {
  const r = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1); r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.toneMapping = THREE.NeutralToneMapping; r.outputColorSpace = THREE.SRGBColorSpace;
  return r;
}
export function canvasTex(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
// Bayu's face: big friendly eyes with highlight, thick brows, open grin
export function drawFace(g, cx, cy, s, { skin = C.skin, blush = true } = {}) {
  g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineCap = 'round';
  g.lineWidth = 9 * s;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(cx + k * 70 * s - 26 * s, cy - 58 * s + (k > 0 ? 0 : 4 * s)); g.quadraticCurveTo(cx + k * 70 * s, cy - 72 * s, cx + k * 70 * s + 26 * s, cy - 60 * s); g.stroke(); }
  for (const k of [-1, 1]) {
    g.fillStyle = C.ink; g.beginPath(); g.ellipse(cx + k * 66 * s, cy, 17 * s, 25 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + k * 66 * s + 6 * s, cy - 9 * s, 6 * s, 0, 7); g.fill();
  }
  g.fillStyle = '#6e1d28'; g.beginPath(); g.moveTo(cx - 52 * s, cy + 46 * s); g.quadraticCurveTo(cx, cy + 112 * s, cx + 52 * s, cy + 46 * s); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(cx - 42 * s, cy + 50 * s); g.lineTo(cx + 42 * s, cy + 50 * s); g.lineTo(cx + 36 * s, cy + 62 * s); g.lineTo(cx - 36 * s, cy + 62 * s); g.fill();
  g.fillStyle = '#e8737a'; g.beginPath(); g.ellipse(cx, cy + 86 * s, 20 * s, 9 * s, 0, 0, 7); g.fill();
  if (blush) { g.fillStyle = 'rgba(224,110,90,.45)'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(cx + k * 112 * s, cy + 40 * s, 22 * s, 11 * s, 0, 0, 7); g.fill(); } }
}
export function batik(g, w, h, cell = 64) {
  g.fillStyle = C.shirt; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += cell) for (let x = 0; x < w; x += cell) {
    g.fillStyle = C.motif; g.beginPath(); g.moveTo(x + cell / 2, y + cell * 0.12); g.lineTo(x + cell * 0.82, y + cell / 2); g.lineTo(x + cell / 2, y + cell * 0.88); g.lineTo(x + cell * 0.18, y + cell / 2); g.fill();
    g.fillStyle = C.gold; g.beginPath(); g.arc(x + cell / 2, y + cell / 2, cell * 0.1, 0, 7); g.fill(); g.beginPath(); g.arc(x, y, cell * 0.11, 0, 7); g.fill();
  }
}
