// 2D cartoon character cards drawn on a 600x1000 canvas. Soles at y=975.
const W = 600, H = 1000;
const INK = '#241726';

function bean(ctx, cx, cy, w, h) {
  // bean head: pointier crown, narrower chin
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.bezierCurveTo(cx + w * 0.62, cy - h / 2, cx + w * 0.56, cy + h * 0.36, cx, cy + h / 2);
  ctx.bezierCurveTo(cx - w * 0.56, cy + h * 0.36, cx - w * 0.62, cy - h / 2, cx, cy - h / 2);
  ctx.closePath();
}

function line(ctx, pts, w) {
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function dot(ctx, x, y, r, c = INK) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function fillStroke(ctx, fill, w = 9) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }

export const CHARS = {
  dutch: { coat: '#e8782a', coat2: '#b9541a', hat: 'wide', skin: '#f7efe6', stache: true },
  english: { coat: '#c7343a', coat2: '#8f1f27', hat: 'tricorn', skin: '#f7efe6', wig: true },
  islander: { coat: '#2f8f7a', coat2: '#1f6656', hat: 'peci', skin: '#c98d5e', batik: true },
  raka: { coat: '#f2c14e', coat2: '#d19a2a', hat: 'hair', hairCol: '#6b4a32', shorts: '#3b5ba5' },
  rich: { coat: '#2a2f45', coat2: '#151826', hat: 'hair', hairCol: '#6b4a32', shorts: '#2a2f45', tie: true },
  kakek: { coat: '#f2c14e', coat2: '#d19a2a', hat: 'whitehair', skin: '#d6a070', shorts: '#3b5ba5', beard: true },
  ibu: { coat: '#c4508a', coat2: '#93356a', hat: 'hijab', skin: '#dba878', floral: true },
  sales: { coat: '#f4f4f4', coat2: '#cfd6e0', hat: 'hair', hairCol: '#1d1a22', shorts: '#2a2f45', tie: true },
};

// pose: {expr, arms:'down'|'wave'|'hold'|'up'|'thumb'|'point', prop:null|'scroll'|'nutmeg'|'sack'|'basket'|'deed', blink, step}
export function drawChar(canvas, kind, pose) {
  const c = CHARS[kind];
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const cx = 300;
  const step = pose.step || 0;
  const bob = Math.abs(step) * 12;
  const LW = 17; // limb width, like the reference
  // ---- legs (long thick sticks, small shoes)
  const hipY = 735 - bob, sole = 975, sw = step * 55;
  line(ctx, [[cx - 40, hipY], [cx - 44 + sw, sole - 22]], LW);
  line(ctx, [[cx + 40, hipY], [cx + 44 - sw, sole - 22]], LW);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.ellipse(cx - 58 + sw, sole - 14, 36, 17, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 58 - sw, sole - 14, 36, 17, 0, 0, 7); ctx.fill();
  if (c.shorts) { ctx.beginPath(); ctx.moveTo(cx - 88, hipY - 40); ctx.lineTo(cx + 88, hipY - 40); ctx.lineTo(cx + 84, hipY + 70); ctx.lineTo(cx + 8, hipY + 70); ctx.lineTo(cx, hipY + 25); ctx.lineTo(cx - 8, hipY + 70); ctx.lineTo(cx - 84, hipY + 70); ctx.closePath(); fillStroke(ctx, c.shorts, 10); }
  // ---- torso: upright bean, narrower than the head
  const tTop = 440 - bob, tBot = 770 - bob;
  ctx.beginPath();
  ctx.moveTo(cx, tTop);
  ctx.bezierCurveTo(cx + 95, tTop, cx + 112, tTop + 120, cx + 108, tBot - 70);
  ctx.bezierCurveTo(cx + 104, tBot, cx + 60, tBot, cx, tBot);
  ctx.bezierCurveTo(cx - 60, tBot, cx - 104, tBot, cx - 108, tBot - 70);
  ctx.bezierCurveTo(cx - 112, tTop + 120, cx - 95, tTop, cx, tTop);
  ctx.closePath();
  fillStroke(ctx, c.coat, 12);
  ctx.save(); ctx.clip();
  ctx.fillStyle = c.coat2; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(cx + 120, tBot - 60, 70, 300, 0.12, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.beginPath(); ctx.ellipse(cx - 55, tTop + 90, 22, 60, -0.3, 0, 7); ctx.fill();
  if (c.batik) { ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 6; for (let y = tTop + 60; y < tBot; y += 55) for (let x = cx - 90; x < cx + 100; x += 55) { ctx.beginPath(); ctx.arc(x + ((y / 55) % 2) * 27, y, 14, 0, 7); ctx.stroke(); } }
  if (c.floral) { for (let y = tTop + 70; y < tBot; y += 70) for (let x = cx - 80; x < cx + 100; x += 70) { const xx = x + ((y / 70) % 2) * 35; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; ctx.fillStyle = '#ffd6e8'; ctx.beginPath(); ctx.arc(xx + Math.cos(a) * 11, y + Math.sin(a) * 11, 8, 0, 7); ctx.fill(); } ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(xx, y, 6, 0, 7); ctx.fill(); } }
  ctx.restore();
  // side buttons like the reference
  if (!c.floral && !c.tie) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(cx + 62, tTop + 95 + i * 48, 10, 0, 7); fillStroke(ctx, '#f7efe0', 5); }
  if (c.tie) { ctx.beginPath(); ctx.moveTo(cx - 30, tTop + 8); ctx.lineTo(cx, tTop + 60); ctx.lineTo(cx + 30, tTop + 8); fillStroke(ctx, '#ffffff', 6); ctx.beginPath(); ctx.moveTo(cx - 13, tTop + 40); ctx.lineTo(cx + 13, tTop + 40); ctx.lineTo(cx + 10, tTop + 200); ctx.lineTo(cx, tTop + 225); ctx.lineTo(cx - 10, tTop + 200); ctx.closePath(); fillStroke(ctx, '#c7343a', 6); }
  if (kind === 'raka' || kind === 'kakek') { ctx.font = '900 64px DejaVu Sans, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#b5371f'; ctx.fillText('Rp', cx - 14, tTop + 190); }

  // ---- arms: thick sticks with an elbow bend, round mitten hands
  const shL = [cx - 82, tTop + 85], shR = [cx + 82, tTop + 85];
  const arms = pose.arms || 'down';
  let hL, hR;
  if (arms === 'down') { hL = [cx - 150, tTop + 300]; hR = [cx + 150, tTop + 300]; }
  else if (arms === 'wave') { hL = [cx - 150, tTop + 300]; const w = pose.wave || 0; hR = [cx + 200 + w * 30, tTop - 110]; }
  else if (arms === 'hold') { hL = [cx - 62, tTop + 200]; hR = [cx + 62, tTop + 200]; }
  else if (arms === 'up') { hL = [cx - 215, tTop - 130]; hR = [cx + 215, tTop - 130]; }
  else if (arms === 'thumb') { hL = [cx - 150, tTop + 300]; hR = [cx + 185, tTop + 70]; }
  else if (arms === 'point') { hL = [cx - 150, tTop + 300]; hR = [cx + 270, tTop + 50]; }
  const elbow = (s, h, side) => [(s[0] + h[0]) / 2 + side * 38, (s[1] + h[1]) / 2 + 26];
  line(ctx, [shL, elbow(shL, hL, -1), hL], LW);
  line(ctx, [shR, elbow(shR, hR, 1), hR], LW);
  const mitt = (x, y) => { ctx.beginPath(); ctx.ellipse(x, y, 22, 19, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); };
  mitt(hL[0], hL[1]); mitt(hR[0], hR[1]);
  if (arms === 'thumb') line(ctx, [[hR[0] + 4, hR[1] - 6], [hR[0] + 4, hR[1] - 44]], 15);

  // ---- props
  const prop = pose.prop;
  if (prop === 'nutmeg' || prop === 'bignutmeg') { const s2 = prop === 'bignutmeg' ? 1.7 : 1; nutmeg(ctx, cx, tTop + 180, 70 * s2); }
  if (prop === 'scroll' || prop === 'deed') {
    ctx.save(); ctx.translate(cx, tTop + 195); ctx.rotate(-0.08); ctx.beginPath(); ctx.rect(-95, -70, 190, 140); fillStroke(ctx, '#f4e2b4', 8);
    ctx.strokeStyle = '#9a7b4f'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-70, -40 + i * 26); ctx.lineTo(60 - (i % 2) * 30, -40 + i * 26); ctx.stroke(); }
    dot(ctx, 55, 45, 18, '#c7343a'); ctx.restore();
  }
  if (prop === 'sack') { ctx.beginPath(); ctx.ellipse(cx, tTop + 210, 120, 105, 0, 0, 7); fillStroke(ctx, '#c8a46a', 9); }
  if (prop === 'coin' || prop === 'bigcoin') {
    const r = prop === 'bigcoin' ? 85 : 46; const px = cx, py = tTop + 170;
    ctx.beginPath(); ctx.arc(px, py, r, 0, 7); fillStroke(ctx, '#d9d4c7', 9);
    ctx.beginPath(); ctx.arc(px, py, r * 0.62, 0, 7); fillStroke(ctx, '#e7b84a', 6);
    ctx.font = `900 ${r * 0.5}px DejaVu Sans, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#6a4a12'; ctx.fillText('1000', px, py + 2);
  }
  if (prop === 'cash') { for (let i = 0; i < 5; i++) { ctx.save(); ctx.translate(cx + (i - 2) * 26, tTop + 190); ctx.rotate((i - 2) * 0.22); ctx.beginPath(); ctx.rect(-48, -95, 96, 160); fillStroke(ctx, i % 2 ? '#e8826b' : '#ec7aa0', 7); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(0, -15, 26, 0, 7); ctx.fill(); ctx.restore(); } }
  if (prop === 'tahu') { ctx.beginPath(); ctx.moveTo(cx - 75, tTop + 215); ctx.lineTo(cx, tTop + 130); ctx.lineTo(cx + 75, tTop + 215); ctx.closePath(); fillStroke(ctx, '#d9a03c', 8); ctx.fillStyle = '#8fb85a'; ctx.fillRect(cx - 30, tTop + 180, 60, 14); }
  if (prop === 'nasi') {
    ctx.beginPath(); ctx.moveTo(cx - 110, tTop + 180); ctx.lineTo(cx + 110, tTop + 180); ctx.lineTo(cx + 80, tTop + 260); ctx.lineTo(cx - 80, tTop + 260); ctx.closePath(); fillStroke(ctx, '#a8c97a', 8);
    ctx.beginPath(); ctx.ellipse(cx, tTop + 175, 100, 45, 0, 0, 7); fillStroke(ctx, '#fbfaf3', 7);
    ctx.beginPath(); ctx.ellipse(cx + 35, tTop + 160, 30, 22, 0, 0, 7); fillStroke(ctx, '#fff', 5); dot(ctx, cx + 35, tTop + 160, 13, '#f2b51e');
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.ellipse(cx - 35, tTop + 160, 26, 12, 0.3, 0, 7); ctx.fill();
  }
  if (prop === 'cane') { line(ctx, [[cx + 150, tTop + 300], [cx + 168, 965]], 13); line(ctx, [[cx + 150, tTop + 300], [cx + 112, tTop + 280]], 13); }
  if (prop === 'basket') { ctx.beginPath(); ctx.moveTo(cx - 110, tTop + 160); ctx.lineTo(cx + 110, tTop + 160); ctx.lineTo(cx + 80, tTop + 270); ctx.lineTo(cx - 80, tTop + 270); ctx.closePath(); fillStroke(ctx, '#b07a3c', 9); }

  // ---- head: big round white head, wider than the body
  const hx = cx, hy = 265 - bob, R = 158;
  if (c.hat === 'hijab') {
    ctx.beginPath(); ctx.moveTo(hx, hy - R - 18); ctx.bezierCurveTo(hx + R * 1.3, hy - R - 18, hx + R * 1.25, hy + R * 0.9, hx + R * 0.95, hy + R + 40); ctx.lineTo(hx - R * 0.95, hy + R + 40); ctx.bezierCurveTo(hx - R * 1.25, hy + R * 0.9, hx - R * 1.3, hy - R - 18, hx, hy - R - 18); ctx.closePath();
    fillStroke(ctx, '#2f7d6e', 12);
  }
  const headR = c.hat === 'hijab' ? R * 0.78 : R;
  ctx.beginPath(); ctx.ellipse(hx, hy, headR * 1.03, headR * 0.97, 0, 0, 7);
  ctx.fillStyle = '#f6f3ee'; ctx.fill();
  // soft shade on the lower left like the reference
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(120,110,130,.16)'; ctx.beginPath(); ctx.ellipse(hx - headR * 0.55, hy + headR * 0.45, headR * 0.9, headR * 0.7, 0.5, 0, 7); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(hx, hy, headR * 1.03, headR * 0.97, 0, 0, 7); ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.stroke();
  // hair cap on top (brown / black / white)
  if (c.hat === 'hair' || c.hat === 'whitehair') {
    const hc = c.hat === 'whitehair' ? '#e9e6e0' : (c.hairCol || '#6b4a32');
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, headR * 1.03, headR * 0.97, 0, 0, 7); ctx.clip();
    ctx.beginPath(); ctx.moveTo(hx - headR * 1.1, hy - headR * 0.02); ctx.quadraticCurveTo(hx - headR * 0.8, hy - headR * 0.5, hx - headR * 0.2, hy - headR * 0.52); ctx.lineTo(hx - headR * 0.12, hy - headR * 0.68);
    ctx.quadraticCurveTo(hx + headR * 0.5, hy - headR * 0.6, hx + headR * 1.1, hy - headR * 0.12); ctx.lineTo(hx + headR * 1.1, hy - headR * 1.2); ctx.lineTo(hx - headR * 1.1, hy - headR * 1.2); ctx.closePath();
    ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(hx - headR * 0.75, hy - headR * 0.7); ctx.quadraticCurveTo(hx - headR * 0.3, hy - headR * 0.92, hx + headR * 0.2, hy - headR * 0.85); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(hx, hy, headR * 1.03, headR * 0.97, 0, 0, 7); ctx.lineWidth = 13; ctx.strokeStyle = INK; ctx.stroke();
  }
  // ---- face
  const expr = pose.expr || 'neutral';
  const ex = headR * 0.36, ey = hy - headR * 0.08, k = headR / 158;
  const brow = (side, tilt, lift = 0) => { ctx.save(); ctx.translate(hx + side * ex, ey - 46 * k - lift); ctx.rotate(side * tilt); ctx.beginPath(); ctx.roundRect(-42 * k, -12 * k, 84 * k, 24 * k, 12 * k); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); };
  const almond = (side, lid = 0) => { // thick black almond eye, lid 0..1 = upper lid closed
    ctx.save(); ctx.translate(hx + side * ex, ey); ctx.beginPath(); ctx.ellipse(0, 0, 21 * k, (19 - lid * 10) * k, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.restore(); };
  if (pose.blink) { for (const sd of [-1, 1]) line(ctx, [[hx + sd * ex - 22 * k, ey], [hx + sd * ex + 22 * k, ey]], 9 * k); }
  if (expr === 'smug') { almond(-1, 0.5); almond(1, 0.5); if (!pose.blink) {} brow(-1, 0.18, -6); brow(1, -0.12, 4); }
  else if (expr === 'happy') { for (const sd of [-1, 1]) { ctx.lineWidth = 11 * k; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hx + sd * ex, ey + 10 * k, 20 * k, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } brow(-1, 0.12, 6); brow(1, -0.12, 6); }
  else if (expr === 'shock') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(hx + sd * ex, ey, 30 * k, 34 * k, 0, 0, 7); fillStroke(ctx, '#ffffff', 8 * k); dot(ctx, hx + sd * ex, ey + 3 * k, 12 * k); } brow(-1, 0.25, 22); brow(1, -0.25, 22); }
  else if (expr === 'angry') { if (!pose.blink) { almond(-1, 0.3); almond(1, 0.3); } brow(-1, -0.4, -2); brow(1, 0.4, -2); }
  else { if (!pose.blink) { almond(-1); almond(1); } brow(-1, 0.05); brow(1, -0.05); }
  if (c.beard) { ctx.beginPath(); ctx.moveTo(hx - headR * 0.62, hy + headR * 0.38); ctx.quadraticCurveTo(hx, hy + headR * 1.35, hx + headR * 0.62, hy + headR * 0.38); ctx.quadraticCurveTo(hx + headR * 0.4, hy + headR * 0.95, hx, hy + headR * 0.95); ctx.quadraticCurveTo(hx - headR * 0.4, hy + headR * 0.95, hx - headR * 0.62, hy + headR * 0.38); fillStroke(ctx, '#ece9e3', 9); }
  // mouth
  const my = hy + headR * 0.42;
  const grin = (w, h, tilt = 0) => { // big toothy grin like the reference
    const path = () => { ctx.beginPath(); ctx.moveTo(-w, -h * 0.15); ctx.quadraticCurveTo(0, h * 0.18, w, -h * 0.4); ctx.quadraticCurveTo(w * 0.78, h * 1.1, 0, h * 1.0); ctx.quadraticCurveTo(-w * 0.8, h * 0.95, -w, -h * 0.15); ctx.closePath(); };
    ctx.save(); ctx.translate(hx + 6 * k, my - 6 * k); ctx.rotate(tilt);
    path(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); path(); ctx.clip();
    ctx.strokeStyle = INK; ctx.lineWidth = 5 * k; ctx.beginPath(); ctx.moveTo(-w, h * 0.42); ctx.quadraticCurveTo(0, h * 0.6, w, h * 0.25); ctx.stroke();
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * w / 3.4, -h); ctx.lineTo(i * w / 3.4 + 2, h * 1.4); ctx.stroke(); }
    ctx.restore();
    path(); ctx.lineWidth = 11 * k; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineWidth = 9 * k; ctx.beginPath(); ctx.moveTo(-w - 4 * k, -h * 0.15 - 14 * k); ctx.quadraticCurveTo(-w - 14 * k, -h * 0.05, -w - 4 * k, h * 0.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w + 4 * k, -h * 0.4 - 14 * k); ctx.quadraticCurveTo(w + 14 * k, -h * 0.3, w + 2 * k, -h * 0.05); ctx.stroke();
    ctx.restore();
  };
  if (expr === 'happy') grin(70 * k, 44 * k, 0);
  else if (expr === 'smug') grin(66 * k, 34 * k, -0.08);
  else if (expr === 'shock') { ctx.beginPath(); ctx.ellipse(hx, my + 6 * k, 24 * k, 32 * k, 0, 0, 7); fillStroke(ctx, '#5a1f2a', 9 * k); }
  else if (expr === 'angry') { ctx.lineWidth = 11 * k; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(hx, my + 34 * k, 32 * k, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke(); }
  else { ctx.lineWidth = 11 * k; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx - 30 * k, my + 4 * k); ctx.quadraticCurveTo(hx, my + 14 * k, hx + 30 * k, my); ctx.stroke(); }
  if (c.stache) { ctx.fillStyle = '#5b3a1e'; ctx.beginPath(); ctx.ellipse(hx - 26 * k, my - 18 * k, 30 * k, 11 * k, 0.25, 0, 7); ctx.ellipse(hx + 26 * k, my - 18 * k, 30 * k, 11 * k, -0.25, 0, 7); ctx.fill(); }

  // ---- hats on top of the head
  if (c.hat === 'wide') {
    ctx.beginPath(); ctx.ellipse(hx, hy - R * 0.62, 175, 34, 0, 0, 7); fillStroke(ctx, '#2a2530', 9);
    ctx.beginPath(); ctx.moveTo(hx - 85, hy - R * 0.64); ctx.lineTo(hx - 70, hy - R * 1.45); ctx.lineTo(hx + 70, hy - R * 1.45); ctx.lineTo(hx + 85, hy - R * 0.64); ctx.closePath(); fillStroke(ctx, '#2a2530', 9);
  } else if (c.hat === 'tricorn') {
    ctx.beginPath(); ctx.moveTo(hx - 165, hy - R * 0.6); ctx.quadraticCurveTo(hx, hy - R * 1.6, hx + 165, hy - R * 0.6); ctx.quadraticCurveTo(hx, hy - R * 0.85, hx - 165, hy - R * 0.6); ctx.closePath(); fillStroke(ctx, '#1f1b26', 9);
  } else if (c.hat === 'peci') {
    ctx.beginPath(); ctx.moveTo(hx - 100, hy - R * 0.62); ctx.lineTo(hx - 88, hy - R * 1.08); ctx.quadraticCurveTo(hx, hy - R * 1.18, hx + 88, hy - R * 1.08); ctx.lineTo(hx + 100, hy - R * 0.62); ctx.quadraticCurveTo(hx, hy - R * 0.74, hx - 100, hy - R * 0.62); fillStroke(ctx, '#1d1a22', 9);
  }
}

export function nutmeg(ctx, x, y, r) {
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.82, 0.3, 0, 7); fillStroke(ctx, '#7a4a26', Math.max(4, r * 0.12));
  // red mace lace
  ctx.strokeStyle = '#d7263d'; ctx.lineWidth = Math.max(3, r * 0.12); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - r * 0.8 + i * r * 0.45, y - r * 0.7); ctx.quadraticCurveTo(x - r * 0.4 + i * r * 0.3, y, x - r * 0.6 + i * r * 0.45, y + r * 0.65); ctx.stroke(); }
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.35, r * 0.18, r * 0.1, -0.5, 0, 7); ctx.fill();
}

export function drawFx(canvas, kind) {
  const ctx = canvas.getContext('2d'); const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (kind === 'nutmeg') nutmeg(ctx, w / 2, h / 2, w * 0.38);
  if (kind === 'smoke') {
    for (const [x, y, r] of [[0.5, 0.55, 0.28], [0.32, 0.6, 0.2], [0.68, 0.6, 0.2], [0.5, 0.35, 0.2]]) { ctx.beginPath(); ctx.arc(x * w, y * h, r * w, 0, 7); fillStroke(ctx, '#f1eee8', 8); }
  }
  if (kind === 'boom') {
    ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = (i % 2 ? 0.25 : 0.46) * w; ctx.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } ctx.closePath(); fillStroke(ctx, '#ffd23f', 8);
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 0.15 * w, 0, 7); ctx.fillStyle = '#ff7b2b'; ctx.fill();
  }
  if (kind === 'sparkle') {
    ctx.fillStyle = '#fff6b0'; ctx.strokeStyle = INK; ctx.lineWidth = 6;
    ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 - Math.PI / 2, rr = (i % 2 ? 0.06 : 0.45) * w; ctx.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,240,170,.9)'; ctx.stroke();
  }
  if (kind === 'money') {
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(0.2);
    ctx.beginPath(); ctx.rect(-w * 0.42, -h * 0.22, w * 0.84, h * 0.44); fillStroke(ctx, '#ec7aa0', 8);
    ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-w * 0.15, 0, h * 0.13, 0, 7); ctx.fill();
    ctx.font = `900 ${h * 0.12}px DejaVu Sans, sans-serif`; ctx.fillStyle = '#7a1f45'; ctx.textAlign = 'right'; ctx.fillText('100.000', w * 0.36, h * 0.13);
    ctx.restore();
  }
  if (kind === 'cal') {
    ctx.beginPath(); ctx.rect(w * 0.12, h * 0.1, w * 0.76, h * 0.8); fillStroke(ctx, '#fbfaf3', 9);
    ctx.fillStyle = '#d23a3a'; ctx.fillRect(w * 0.12, h * 0.1, w * 0.76, h * 0.2); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.strokeRect(w * 0.12, h * 0.1, w * 0.76, h * 0.2);
    ctx.font = `900 ${h * 0.34}px DejaVu Sans, sans-serif`; ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('365', w / 2, h * 0.6);
  }
  if (kind === 'question') {
    ctx.font = `900 ${w * 0.8}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText('?', w / 2, h / 2); ctx.fillStyle = '#ffd23f'; ctx.fillText('?', w / 2, h / 2);
  }

  if (kind === 'zzz') {
    ctx.font = `900 ${h * 0.34}px DejaVu Sans, Arial, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = INK; ctx.fillStyle = '#bfe0ff';
    for (const [x, y, k] of [[0.3, 0.72, 0.7], [0.52, 0.48, 0.85], [0.74, 0.24, 1]]) { ctx.save(); ctx.translate(x * w, y * h); ctx.scale(k, k); ctx.strokeText('Z', 0, 0); ctx.fillText('Z', 0, 0); ctx.restore(); }
  }
  if (kind === 'ptero') { // a pterosaur gliding, seen from below-side
    ctx.save(); ctx.translate(w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(-0.46 * w, -0.02 * h); ctx.quadraticCurveTo(-0.2 * w, -0.2 * h, -0.02 * w, 0.02 * h); ctx.quadraticCurveTo(0.2 * w, -0.2 * h, 0.46 * w, -0.02 * h); ctx.quadraticCurveTo(0.2 * w, 0.02 * h, 0.04 * w, 0.1 * h); ctx.lineTo(-0.04 * w, 0.1 * h); ctx.quadraticCurveTo(-0.2 * w, 0.02 * h, -0.46 * w, -0.02 * h); ctx.closePath(); fillStroke(ctx, '#c2603e', 8);
    ctx.beginPath(); ctx.moveTo(0.0, 0.0); ctx.lineTo(0.12 * w, -0.06 * h); ctx.lineTo(0.22 * w, -0.02 * h); ctx.lineTo(0.04 * w, 0.06 * h); ctx.closePath(); fillStroke(ctx, '#e0874f', 7);
    ctx.beginPath(); ctx.moveTo(0.02 * w, -0.02 * h); ctx.lineTo(-0.1 * w, -0.12 * h); ctx.lineTo(0.0, -0.04 * h); ctx.closePath(); fillStroke(ctx, '#e8b04f', 6);
    ctx.restore();
  }
  if (kind === 'star') {
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = (i % 2 ? 0.2 : 0.45) * w; ctx.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } ctx.closePath(); fillStroke(ctx, '#ffe066', 10);
  }
  if (kind === 'confetti') {
    const cols = ['#e2564a', '#f2c14e', '#3fa7d6', '#7fb04a', '#c4508a'];
    for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate((0.1 + ((i * 37) % 80) / 100) * w, (0.1 + ((i * 53) % 80) / 100) * h); ctx.rotate(i * 1.3); ctx.fillStyle = cols[i % 5]; ctx.fillRect(-w * 0.04, -h * 0.015, w * 0.08, h * 0.03); ctx.restore(); }
  }
  if (kind === 'heat') { // wavy steam lines
    ctx.lineCap = 'round';
    for (const x of [0.3, 0.5, 0.7]) { ctx.beginPath(); for (let k = 0; k <= 20; k++) { const y = 0.9 - k * 0.04; ctx.lineTo((x + 0.05 * Math.sin(k * 0.9)) * w, y * h); } ctx.lineWidth = 34; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 18; ctx.strokeStyle = '#ffffff'; ctx.stroke(); }
  }
  if (kind === 'ring') { // highlight ring for counting layers
    ctx.beginPath(); ctx.arc(w / 2, h / 2, w * 0.42, 0, 7); ctx.lineWidth = 26; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = '#ffe066'; ctx.stroke();
  }
}
