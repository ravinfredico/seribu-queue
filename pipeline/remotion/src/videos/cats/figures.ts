// "In This Town: The Cats Choose" characters. Ravin's exception for this video (8 Dec 2026): instead of the usual flat
// 2D cards (in-this-town 0.14), the cast are 3D designer-toy figures in Ravin's OWN vinyl-toy style (his character
// sheets): an oversized round matte head with small rounded ears, a tiny body under a wide flared robe that reaches the
// ground, little dark shoes, a minimal painted face (slit or dot eyes, tiny mouth, tilting brows) with round rosy
// cheeks, bold simple hats and bead collars. Dressed for the idea's clay Egypt (linen, broad collars, nemes, leopard
// sash) with his accent palette (cream #FFF6E2, gold #F5BA1F, red #BB3226, navy #203a6f). All parts are lit by the
// scene (two-tone Lambert from build.ts lam), cast real shadows, and get the world ink.
//   raka   fish boy (kid), black bowl hair, short linen robe with a gold belt, fish basket
//   sennu  high priest (tall), shaved head, leopard sash, broad collar, perfume jar
//   kamose priest's son (kid), shaved head with the sidelock of youth, gold collar, fish-oil sheen and drips
//   baker  the last chosen pharaoh (stout), striped nemes, a loaf
//   dad / mum / kid  the family with no eyebrows, trav  a Greek traveller with a straw hat and a scroll
//   v0..v5 town folk, p0..p1 temple priests, ears  the one-eared cat, CatCrowd  ten thousand instanced toy cats
import * as THREE from "three";
import { lam } from "./build";
import { ctex } from "./paint";
import { clayTex, GOLD, TURQ, LAPIS, CREAM } from "./sets";

const NAVY = "#203a6f", RED = "#bb3226", TOYGOLD = "#f5ba1f", TOYCREAM = "#fff6e2", INK = "#2a1a14";
// soft vinyl: smooth Lambert (no two-tone terminator), lifted shadows so faces never split in half under a low sun
const toyMats = new Map<string, THREE.MeshLambertMaterial>();
const toyMat = (k: string, p: THREE.MeshLambertMaterialParameters) => { let m = toyMats.get(k); if (!m) { m = new THREE.MeshLambertMaterial(p); const c = new THREE.Color(p.color ?? "#ffffff"); m.emissive = (p.map ? new THREE.Color("#ffffff") : c).multiplyScalar(0.0); toyMats.set(k, m); } return m; };
const mat = (c: string) => { const m = toyMat("toy" + c, { map: clayTex(c) }); m.emissive.set(c).multiplyScalar(0.16); return m; };
const plain = (c: string) => { const m = toyMat("toyP" + c, { color: c }); m.emissive.set(c).multiplyScalar(0.16); return m; };

export type Expr = "neutral" | "happy" | "grin" | "smug" | "grumpy" | "shock" | "sad" | "worried" | "squint" | "proud" | "soft" | "miserable" | "shout" | "awe";
export type Held = "basket" | "basketEmpty" | "jar" | "loaf" | "fish" | "scroll" | "razor" | "none";
export type Pose = {
  expr?: Expr; arms?: "down" | "wave" | "up" | "out" | "hold" | "palms"; wave?: number; step?: number; look?: number; nod?: number;
  tilt?: number; lean?: number; cheat?: number; held?: Held; crown?: number; oil?: number; blink?: number; squash?: number; hop?: number;
  /** smooth motion (src/lib/smoothMotion.ts, 10 Dec 2026): gait = stride amplitude 0..1 (sin squared bob, no hard bounce),
   *  arms2 + armsK = blend the arm angles from `arms` toward `arms2`, breathe = idle body scale offset */
  gait?: number; arms2?: "down" | "wave" | "up" | "out" | "hold" | "palms"; armsK?: number; breathe?: number;
};
type Look = { bandCol?: string; build: "kid" | "kidStout" | "adult" | "stout" | "tall"; skin: string; robe: string; trim: string; hair?: "bowl" | "bob" | "bald" | "sidelock"; hairCol?: string;
  hat?: "nemes" | "straw" | "none" | "band"; collar?: "broad" | "gold" | "beads" | "none"; sash?: "leopard" | "none"; belt?: string; brows?: boolean; shoes?: string; beard?: boolean };
export const LOOKS: Record<string, Look> = {
  rakaSea: { build: "kid", skin: "#c08a5e", robe: TOYCREAM, trim: NAVY, hair: "bowl", hairCol: "#1e1418", collar: "none", belt: RED, brows: true, shoes: "#6a3e22" }, // Whistle Post harbour look (motion test, 10 Dec 2026)
  raka: { build: "kid", skin: "#c08a5e", robe: TOYCREAM, trim: TOYGOLD, hair: "bowl", hairCol: "#1e1418", collar: "beads", belt: TOYGOLD, brows: true, shoes: "#6a3e22" },
  sennu: { build: "tall", skin: "#a8724c", robe: TOYCREAM, trim: NAVY, hair: "bald", collar: "broad", sash: "leopard", brows: true, shoes: "#3a2418" },
  kamose: { build: "kidStout", skin: "#ecbf96", robe: RED, trim: TOYGOLD, hair: "sidelock", hairCol: "#1e1418", hat: "band", bandCol: TOYGOLD, collar: "gold", belt: TOYGOLD, brows: true, shoes: "#7a4a2a" }, // Ravin 8 Dec: clearly not Raka (lighter, chubbier, red and gold, big sidelock, gold band)
  baker: { build: "stout", skin: "#c08a5e", robe: TOYCREAM, trim: TOYGOLD, hair: "bald", hat: "nemes", collar: "broad", belt: RED, brows: true, shoes: "#3a2418" },
  dad: { build: "adult", skin: "#b9805a", robe: "#efe0bf", trim: RED, hair: "bald", collar: "none", belt: NAVY, brows: false, shoes: "#3a2418" },
  mum: { build: "adult", skin: "#c58e62", robe: TOYCREAM, trim: TURQ, hair: "bob", hairCol: "#16121a", hat: "band", collar: "beads", brows: false, shoes: "#3a2418" },
  kid: { build: "kid", skin: "#c58e62", robe: "#f2e3c2", trim: TOYGOLD, hair: "sidelock", hairCol: "#16121a", collar: "none", brows: false, shoes: "#3a2418" },
  trav: { build: "adult", skin: "#f0c8a0", robe: "#4f7fc0", trim: TOYCREAM, hair: "bowl", hairCol: "#5a3b2a", hat: "straw", collar: "none", belt: "#8a5a32", brows: true, shoes: "#6a3e22", beard: true },
  v0: { build: "adult", skin: "#a86e48", robe: "#efe0bf", trim: TURQ, hair: "bowl", hairCol: "#1e1418", collar: "none", belt: RED, brows: true },
  v1: { build: "adult", skin: "#c58e62", robe: TOYCREAM, trim: RED, hair: "bob", hairCol: "#16121a", collar: "beads", brows: true },
  v2: { build: "stout", skin: "#8d5a3c", robe: "#e8d6b0", trim: NAVY, hair: "bald", hat: "band", collar: "none", belt: TOYGOLD, brows: true },
  v3: { build: "adult", skin: "#b07850", robe: "#d8ecea", trim: LAPIS, hair: "bob", hairCol: "#16121a", collar: "broad", brows: true },
  v4: { build: "kid", skin: "#b9805a", robe: "#f2e3c2", trim: RED, hair: "bowl", hairCol: "#1e1418", collar: "none", brows: true },
  v5: { build: "adult", skin: "#9a6440", robe: "#efe0bf", trim: TOYGOLD, hair: "bowl", hairCol: "#2a1a14", collar: "broad", belt: NAVY, brows: true },
  p0: { build: "tall", skin: "#a86e48", robe: TOYCREAM, trim: TOYGOLD, hair: "bald", collar: "broad", brows: true },
  p1: { build: "stout", skin: "#8d5a3c", robe: TOYCREAM, trim: TURQ, hair: "bald", collar: "beads", brows: true },
};
const BUILD = { kid: { head: 0.3, robeH: 0.5, robeR: 0.36, sh: 0.17 }, kidStout: { head: 0.33, robeH: 0.5, robeR: 0.46, sh: 0.21 }, adult: { head: 0.34, robeH: 0.82, robeR: 0.48, sh: 0.22 }, stout: { head: 0.36, robeH: 0.72, robeR: 0.56, sh: 0.27 }, tall: { head: 0.34, robeH: 0.98, robeR: 0.5, sh: 0.21 } };

// ---------------- painted face decals (one canvas per look + expression + blink, cached) ----------------
const faceTex = (who: string, e: Expr, blink: number, brows: boolean, beard: boolean) => ctex(`face|${who}|${e}|${blink > 0.6 ? 1 : 0}|${brows ? 1 : 0}`, 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  const L = (pts: number[][], w = 7) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.lineWidth = w; g.strokeStyle = INK; g.lineCap = "round"; g.lineJoin = "round"; g.stroke(); };
  const dot = (x: number, y: number, r: number, c = INK) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  // rosy cheeks (the style's round blush), slightly soft
  for (const x of [70, 186]) { const gr = g.createRadialGradient(x, 150, 2, x, 150, 26); gr.addColorStop(0, "rgba(214,70,70,.85)"); gr.addColorStop(0.75, "rgba(214,70,70,.75)"); gr.addColorStop(1, "rgba(214,70,70,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, 150, 26, 0, 7); g.fill(); }
  const ey = 118, ex = 44, shut = blink > 0.6;
  const eyes = () => {
    if (shut || e === "squint" || e === "proud" || e === "soft") { for (const s of [-1, 1]) L([[128 + s * ex - 13, ey + 2], [128 + s * ex, ey - 6], [128 + s * ex + 13, ey + 2]], 6); return; }
    if (e === "grumpy" || e === "smug" || e === "neutral" || e === "sad") { for (const s of [-1, 1]) { L([[128 + s * ex - 15, ey], [128 + s * ex + 15, ey]], 7); dot(128 + s * ex + (e === "smug" ? s * 4 : 0), ey + 4, 6); } return; } // half-lidded slit eyes
    if (e === "shock" || e === "awe" || e === "shout") { for (const s of [-1, 1]) { dot(128 + s * ex, ey, 15, "#ffffff"); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); dot(128 + s * ex, ey + 1, 6); } return; }
    if (e === "miserable" || e === "worried") { for (const s of [-1, 1]) { dot(128 + s * ex, ey, 7); } return; }
    for (const s of [-1, 1]) dot(128 + s * ex, ey, 8); // happy, grin: dot eyes
  };
  eyes();
  if (brows) {
    const b: Record<string, number> = { grumpy: 0.35, smug: 0.2, shout: 0.45, worried: -0.4, miserable: -0.45, sad: -0.35, shock: -0.15, awe: -0.15, proud: 0.1 };
    const k = b[e] ?? 0;
    for (const s of [-1, 1]) L([[128 + s * (ex + 16), 86 - k * 10 * -1 - (k < 0 ? -k * 12 : 0)], [128 + s * (ex - 14), 86 + k * 12]], 7);
  }
  // mouth: tiny
  if (e === "happy" || e === "proud" || e === "soft") { g.beginPath(); g.arc(128, 150, 11, 0.15 * Math.PI, 0.85 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  else if (e === "grin") { g.beginPath(); g.moveTo(112, 146); g.quadraticCurveTo(128, 170, 144, 146); g.closePath(); g.fillStyle = "#7a2a2a"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  else if (e === "shock" || e === "shout") { g.beginPath(); g.ellipse(128, 158, e === "shout" ? 14 : 9, e === "shout" ? 18 : 12, 0, 0, 7); g.fillStyle = "#6a2222"; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
  else if (e === "awe") { g.beginPath(); g.ellipse(128, 156, 7, 9, 0, 0, 7); g.fillStyle = "#6a2222"; g.fill(); }
  else if (e === "miserable" || e === "sad" || e === "worried" || e === "grumpy") { g.beginPath(); g.arc(128, 166, 11, 1.15 * Math.PI, 1.85 * Math.PI); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); }
  else if (e === "smug") L([[118, 154], [134, 152], [142, 146]], 6);
  else L([[121, 154], [135, 154]], 6); // the "x"-less small flat mouth
  if (beard) { g.fillStyle = "#5a3b2a"; g.beginPath(); g.ellipse(128, 196, 46, 26, 0, 0, Math.PI); g.fill(); }
});

const UNIT_SPH = new THREE.SphereGeometry(1, 28, 20);
const FACE_GEO = new THREE.SphereGeometry(1.012, 24, 18, Math.PI / 2 - 0.95, 1.9, Math.PI / 2 - 0.85, 1.7);
const robeGeo = (h: number, r0: number, r1: number) => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(r1 * 0.97, 0), new THREE.Vector2(r1, 0.05), new THREE.Vector2(r1 * 0.84, h * 0.25), new THREE.Vector2(r0 * 1.15, h * 0.7), new THREE.Vector2(r0, h), new THREE.Vector2(0, h + 0.02)], 32); // points bottom to top: outward normals, a solid closed bell
const geoCache = new Map<string, THREE.BufferGeometry>();
const G = (k: string, f: () => THREE.BufferGeometry) => { let g = geoCache.get(k); if (!g) { g = f(); geoCache.set(k, g); } return g; };
const leopard = () => lam("toyLeopard", () => ({ map: ctex("toyLeopardT", 256, 256, (g, r) => { g.fillStyle = "#e7b45a"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { const x = r() * 256, y = r() * 256; g.fillStyle = "#6a3a1a"; g.beginPath(); g.ellipse(x, y, 11, 8, r() * 3, 0, 7); g.fill(); g.fillStyle = "#c98a3a"; g.beginPath(); g.arc(x + 1, y, 4, 0, 7); g.fill(); } }) }));
const nemesM = () => lam("toyNemes", () => ({ map: ctex("toyNemesT", 256, 256, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? TOYGOLD : NAVY; g.fillRect(0, i * 16, 256, 16); } }) }));
const collarM = (gold: boolean) => lam("toyCollar" + gold, () => ({ map: ctex("toyCollarT" + gold, 256, 64, (g) => { const c = gold ? [TOYGOLD, "#ffd76a", TOYGOLD, "#c98a20"] : [TOYGOLD, TURQ, NAVY, TOYGOLD]; for (let i = 0; i < 4; i++) { g.fillStyle = c[i]; g.fillRect(0, i * 16, 256, 16); } g.fillStyle = "rgba(40,20,10,.4)"; for (let i = 0; i < 32; i++) g.fillRect(i * 8, 0, 2, 64); }) }));
const fishMat = () => mat("#9fb6c8");
/** woven linen with soft vertical pleats and a hem stripe, tinted per robe colour */
const linen = (c: string) => { const m = toyMat("toyLinen" + c, { map: ctex("linenT" + c, 512, 256, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 32; i++) { const x = i * 16; const gr = g.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, "rgba(90,60,30,.10)"); gr.addColorStop(0.5, "rgba(255,250,235,.10)"); gr.addColorStop(1, "rgba(90,60,30,.10)"); g.fillStyle = gr; g.fillRect(x, 0, 16, 256); } for (let y = 0; y < 256; y += 4) { g.fillStyle = "rgba(120,90,50,.05)"; g.fillRect(0, y, 512, 1); } for (let i = 0; i < 400; i++) { g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(r() * 512, r() * 256, 2, 1); } }) }); m.emissive.set(c).multiplyScalar(0.16); return m; };

/** one designer-toy figure; pose() is a pure function of the pose fields (no state between frames) */
export class Figure {
  root = new THREE.Group(); body = new THREE.Group(); head = new THREE.Group();
  face: THREE.Mesh; faceMat: THREE.MeshLambertMaterial; armL = new THREE.Group(); armR = new THREE.Group();
  held: Record<string, THREE.Object3D> = {}; crown: THREE.Group; drips: THREE.Group; sheen: THREE.Mesh | null = null;
  who: string; L: Look; B: { head: number; robeH: number; robeR: number; sh: number };
  constructor(who: string) {
    this.who = who; const L = (this.L = LOOKS[who] ?? LOOKS.v0); const B = (this.B = BUILD[L.build]);
    const R = this.root, bd = this.body, hd = this.head; R.add(bd); bd.add(hd);
    const add = (p: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, s: [number, number, number] = [1, 1, 1], rx = 0, rz = 0) => { const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.scale.set(...s); me.rotation.set(rx, 0, rz); me.castShadow = true; me.receiveShadow = true; p.add(me); return me; };
    // shoes peek out under the robe
    for (const s of [-1, 1]) add(bd, UNIT_SPH, plain(L.shoes ?? "#3a2418"), s * B.robeR * 0.36, 0.04, B.robeR * 0.86, [0.1, 0.06, 0.14]); // toe caps peeking out at the front of the hem
    // robe: flared lathe, a hem band in the trim colour, belt
    add(bd, G(`robe${L.build}`, () => robeGeo(B.robeH, B.sh, B.robeR)), linen(L.robe), 0, 0, 0);
    add(bd, G(`hem${L.build}`, () => new THREE.TorusGeometry(B.robeR * 0.99, 0.035, 6, 28).rotateX(Math.PI / 2)), mat(L.trim), 0, 0.05, 0);
    add(bd, G(`hem2${L.build}`, () => new THREE.CylinderGeometry(B.robeR * 0.995, B.robeR * 1.0, 0.09, 28, 1, true)), mat(L.trim), 0, 0.06, 0);
    if (L.belt) add(bd, G(`belt${L.build}`, () => new THREE.TorusGeometry(B.robeR * 0.62, 0.035, 6, 24).rotateX(Math.PI / 2)), mat(L.belt), 0, B.robeH * 0.5, 0);
    // front panel: the style's square badge on the chest (a fish for Raka, an eye for the priests, plain otherwise)
    const badge = add(bd, G("badge", () => new THREE.PlaneGeometry(1, 1)), lam("toyBadge" + who, () => ({ map: ctex("toyBadgeT" + who, 128, 128, (g) => { g.fillStyle = L.trim; g.fillRect(0, 0, 128, 128); g.fillStyle = TOYCREAM === L.trim ? NAVY : TOYCREAM; g.fillRect(10, 10, 108, 108); g.strokeStyle = L.trim; g.lineWidth = 6; g.strokeRect(20, 20, 88, 88); g.fillStyle = L.trim; if (who === "raka") { g.beginPath(); g.ellipse(60, 64, 30, 14, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(86, 64); g.lineTo(104, 50); g.lineTo(104, 78); g.fill(); } else if (L.collar === "broad") { g.beginPath(); g.ellipse(64, 64, 28, 14, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(64, 64, 9, 0, 7); g.fill(); } else { for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(34 + i * 30, 64, 9, 0, 7); g.fill(); } } }), side: THREE.DoubleSide })), 0, B.robeH * 0.66, 0, [B.robeR * 0.5, B.robeR * 0.5, 1]);
    badge.position.z = B.sh * 1.05 + 0.03; badge.rotation.x = -0.18; badge.castShadow = false;
    // collar
    const ny = B.robeH;
    if (L.collar === "broad" || L.collar === "gold") add(bd, G(`col${L.build}`, () => new THREE.CylinderGeometry(B.sh * 1.05, B.sh * 1.75, 0.13, 28, 1, true)), collarM(L.collar === "gold"), 0, ny - 0.07, 0);
    if (L.collar === "beads") for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; add(bd, UNIT_SPH, plain(i % 4 === 0 ? RED : TOYGOLD), Math.sin(a) * B.sh * 1.2, ny - 0.05 - 0.04 * Math.cos(a) ** 2, Math.cos(a) * B.sh * 1.2, [0.035, 0.035, 0.035]); }
    if (L.sash === "leopard") add(bd, G(`sash${L.build}`, () => new THREE.CylinderGeometry(B.robeR * 0.7, B.robeR * 0.74, 0.18, 28)), leopard(), 0, B.robeH * 0.46, 0); // a closed leopard band around the robe
    // arms: short sleeves with round hands, pivot at the shoulder
    for (const [arm, s] of [[this.armL, -1], [this.armR, 1]] as const) {
      arm.position.set(s * B.sh * 1.15, ny - 0.1, 0); bd.add(arm);
      add(arm, G(`sleeve${L.build}`, () => new THREE.CylinderGeometry(0.075, 0.12, B.robeH * 0.42, 12).translate(0, -B.robeH * 0.21, 0)), mat(L.robe));
      add(arm, G(`cuff${L.build}`, () => new THREE.CylinderGeometry(0.124, 0.124, 0.05, 16, 1, true)), mat(L.trim), 0, -B.robeH * 0.42 + 0.025, 0); // a band hugging the sleeve end
      add(arm, UNIT_SPH, mat(L.skin), 0, -B.robeH * 0.42 - 0.05, 0, [0.075, 0.075, 0.075]);
    }
    // head: big round matte head, small ears, face decal, hair or hat
    const hr = B.head; hd.position.set(0, ny + hr * 0.92, 0);
    add(hd, UNIT_SPH, mat(L.skin), 0, 0, 0, [hr, hr * 0.94, hr * 0.96]);
    for (const s of [-1, 1]) { add(hd, UNIT_SPH, mat(L.skin), s * hr * 0.98, -hr * 0.05, 0, [hr * 0.17, hr * 0.24, hr * 0.12]); }
    this.faceMat = lam("toyFace" + who, () => ({ map: faceTex(who, "neutral", 0, L.brows !== false, !!L.beard), transparent: true, depthWrite: false })) as THREE.MeshLambertMaterial;
    this.faceMat = this.faceMat.clone(); this.faceMat.transparent = true; this.faceMat.depthWrite = false; this.faceMat.polygonOffset = true; this.faceMat.polygonOffsetFactor = -2;
    this.face = add(hd, FACE_GEO, this.faceMat, 0, 0, 0, [hr, hr * 0.94, hr * 0.96]); this.face.castShadow = false; this.face.renderOrder = 2;
    const hc = L.hairCol ?? "#1e1418";
    if (L.hair === "bowl") add(hd, G("bowl", () => new THREE.SphereGeometry(1.015, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.4)), mat(hc), 0, hr * 0.01, -hr * 0.01, [hr, hr * 0.95, hr * 0.97], -0.2);
    if (L.hair === "bob") { add(hd, G("bob", () => new THREE.SphereGeometry(1.06, 28, 16, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.62)), mat(hc), 0, 0, 0, [hr, hr, hr]); add(hd, G("fringe", () => new THREE.SphereGeometry(1.05, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.3)), mat(hc), 0, hr * 0.05, 0, [hr, hr, hr], -0.15); }
    if (L.hair === "sidelock") { add(hd, G("lock", () => new THREE.CapsuleGeometry(0.075, 0.46, 6, 10)), mat(hc), hr * 0.82, -hr * 0.45, -hr * 0.15, [1, 1, 1], 0, 0.1); add(hd, UNIT_SPH, mat(TOYGOLD), hr * 0.84, -hr * 0.05, -hr * 0.12, [0.06, 0.04, 0.06]); add(hd, UNIT_SPH, mat(hc), hr * 0.8, hr * 0.15, -hr * 0.1, [0.09, 0.09, 0.09]); }
    if (L.hat === "nemes") { add(hd, G("nemes", () => new THREE.SphereGeometry(1.08, 28, 14, Math.PI * 0.6, Math.PI * 1.8, 0, Math.PI * 0.55)), nemesM(), 0, hr * 0.04, 0, [hr, hr, hr]); for (const s of [-1, 1]) add(hd, UNIT_SPH, nemesM(), s * hr * 1.02, -hr * 0.78, -hr * 0.12, [hr * 0.2, hr * 0.55, hr * 0.12]); add(hd, UNIT_SPH, mat(TOYGOLD), 0, hr * 0.78, hr * 0.62, [0.05, 0.08, 0.05]); }
    if (L.hat === "straw") { add(hd, G("brim", () => new THREE.CylinderGeometry(1.7, 1.75, 0.08, 28)), mat("#d9b26a"), 0, hr * 0.62, 0, [hr, 1, hr], -0.12); add(hd, G("crownS", () => new THREE.CylinderGeometry(0.55, 0.7, 0.6, 20)), mat("#d9b26a"), 0, hr * 0.88, -hr * 0.05, [hr, hr, hr]); }
    if (L.hat === "band") add(hd, G("band", () => new THREE.TorusGeometry(1.0, 0.06, 6, 28).rotateX(Math.PI / 2)), mat(L.bandCol ?? TURQ), 0, hr * 0.42, 0, [hr, hr, hr], -0.18);
    // held props (shown per pose), the crown, fish-oil drips
    const mk = (k: string, f: (g: THREE.Group) => void) => { const g = new THREE.Group(); f(g); g.visible = false; g.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.castShadow = true; }); this.armL.add(g); g.position.set(0, -B.robeH * 0.42 - 0.12, 0.08); this.held[k] = g; };
    const fishG = (g: THREE.Group, x: number, y: number, z: number, s: number, ry = 0) => { const a = new THREE.Mesh(UNIT_SPH, fishMat()); a.scale.set(0.5 * s, 0.16 * s, 0.07 * s); a.position.set(x, y, z); a.rotation.y = ry; g.add(a); const t = new THREE.Mesh(G("ftail", () => new THREE.ConeGeometry(0.1, 0.16, 4).rotateZ(Math.PI / 2)), fishMat()); t.position.set(x + Math.cos(ry) * 0.56 * s, y, z - Math.sin(ry) * 0.56 * s); t.rotation.y = ry; t.scale.setScalar(s); g.add(t); };
    const basketG = (g: THREE.Group, full: boolean) => { const b = new THREE.Mesh(G("bask", () => new THREE.CylinderGeometry(0.2, 0.15, 0.2, 14, 1, true)), lam("toyBasket", () => ({ map: clayTex("#c99a52"), side: THREE.DoubleSide }))); g.add(b); const bt = new THREE.Mesh(G("baskB", () => new THREE.CircleGeometry(0.15, 14).rotateX(-Math.PI / 2)), mat("#a87a3a")); bt.position.y = -0.1; g.add(bt); if (full) { fishG(g, -0.05, 0.1, 0.02, 0.32, 0.3); fishG(g, 0.04, 0.13, -0.04, 0.3, -0.4); fishG(g, 0, 0.16, 0.05, 0.28, 1.2); } };
    mk("basket", (g) => basketG(g, true)); mk("basketEmpty", (g) => basketG(g, false));
    mk("jar", (g) => { const j = new THREE.Mesh(G("pjar", () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.08, 0.01), new THREE.Vector2(0.11, 0.1), new THREE.Vector2(0.06, 0.2), new THREE.Vector2(0.05, 0.25), new THREE.Vector2(0, 0.25)], 14)), mat(TURQ)); j.position.y = -0.05; g.add(j); });
    mk("loaf", (g) => { const l = new THREE.Mesh(UNIT_SPH, mat("#d9963f")); l.scale.set(0.2, 0.11, 0.13); g.add(l); });
    mk("fish", (g) => fishG(g, 0, 0, 0, 0.42, Math.PI / 2));
    mk("scroll", (g) => { const s = new THREE.Mesh(G("scr", () => new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10).rotateZ(Math.PI / 2)), mat("#f3e2b8")); g.add(s); });
    mk("razor", (g) => { const s = new THREE.Mesh(G("raz", () => new THREE.BoxGeometry(0.03, 0.18, 0.06)), mat("#d8a050")); s.position.y = 0.08; g.add(s); });
    this.crown = new THREE.Group(); { const c = new THREE.Mesh(G("khep", () => new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.78, 0), new THREE.Vector2(0.8, 0.05), new THREE.Vector2(0.62, 0.35), new THREE.Vector2(0.35, 0.6), new THREE.Vector2(0, 0.62)], 24)), lam("toyKhep", () => ({ map: ctex("toyKhepT", 256, 128, (g) => { g.fillStyle = NAVY; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 60; i++) { g.fillStyle = TOYGOLD; g.beginPath(); g.arc((i * 37) % 256, 10 + ((i * 53) % 108), 4, 0, 7); g.fill(); } }) }))); c.scale.setScalar(hr * 1.05); c.castShadow = true; this.crown.add(c); const band = new THREE.Mesh(G("khepB", () => new THREE.TorusGeometry(0.8, 0.07, 6, 24).rotateX(Math.PI / 2)), mat(TOYGOLD)); band.scale.setScalar(hr * 1.05); band.position.y = 0.03; this.crown.add(band); const ur = new THREE.Mesh(UNIT_SPH, mat(TOYGOLD)); ur.scale.set(0.05, 0.08, 0.04); ur.position.set(0, hr * 0.3, hr * 0.78); this.crown.add(ur); }
    this.crown.visible = false; hd.add(this.crown);
    this.drips = new THREE.Group();
    if (who === "kamose") {
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, d = new THREE.Mesh(G("drip", () => new THREE.SphereGeometry(1, 10, 8).scale(1, 1.6, 1)), lam("toyOil", () => ({ color: "#efdc80", emissive: "#5a4a10" }))); d.scale.setScalar(0.025); d.position.set(Math.sin(a) * B.robeR * 0.7, B.robeH * (0.2 + 0.1 * (i % 3)), Math.cos(a) * B.robeR * 0.7); this.drips.add(d); }
      const sh = new THREE.Mesh(UNIT_SPH, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.35, 1.0), transparent: true, opacity: 0.3, depthWrite: false })); sh.scale.set(hr * 0.24, hr * 0.1, 0.02); sh.position.set(-hr * 0.35, hr * 0.62, hr * 0.62); sh.rotation.z = 0.5; hd.add(sh); this.sheen = sh;
    }
    bd.add(this.drips);
  }
  /** world height of the top of the head */
  get height() { return this.B.robeH + this.B.head * 1.9; }
  pose(p: Pose, t: number) {
    const B = this.B, L = this.L;
    const step = p.step, walking = step !== undefined;
    const smoothGait = p.gait !== undefined, amp = p.gait ?? 1, ph = walking ? Math.sin((step! / 4) * Math.PI * 2) : 0;
    const bob = walking ? (smoothGait ? ph * ph * 0.05 * amp : Math.abs(ph) * 0.05) : 0, sway = walking ? ph * 0.07 * amp : 0;
    const hop = p.hop ?? 0, sq = p.squash ?? 0;
    this.body.position.y = bob + hop; this.body.rotation.set(-(p.lean ?? 0), 0, sway + ((p.tilt ?? 0) * Math.PI) / 180);
    const br = p.breathe ?? 0; this.body.scale.set(1 + sq * 0.12 - br * 0.5, 1 - sq * 0.15 + br, 1 + sq * 0.12 - br * 0.5);
    this.head.rotation.set((p.nod ?? 0) * 0.3, (p.look ?? 0) * 0.45, ((p.tilt ?? 0) * Math.PI) / 360);
    const arms = p.arms ?? "down", w = p.wave ?? 0;
    const A: Record<string, [number, number]> = { down: [0.12, 0.12], wave: [0.15, 2.4 + 0.35 * Math.sin(w * Math.PI * 2)], up: [2.05, 2.05], out: [0.75, 0.75], hold: [0.45, 0.2], palms: [0.55, 0.55] };
    const swing = walking ? ph * 0.35 * amp : 0;
    const rot = (a: string) => { const [l, r] = A[a]; const fw = a === "palms" || a === "out" ? -0.7 : a === "hold" ? -0.5 : 0; return [walking ? swing : fw, -l, walking ? -swing : a === "hold" ? 0 : fw, r]; };
    const r0 = rot(arms), k = p.arms2 ? Math.min(1, Math.max(0, p.armsK ?? 0)) : 0, r1 = p.arms2 ? rot(p.arms2) : r0, R4 = r0.map((v, i) => v + (r1[i] - v) * k);
    this.armL.rotation.set(R4[0], 0, R4[1]); this.armR.rotation.set(R4[2], 0, R4[3]);
    for (const k in this.held) this.held[k].visible = k === p.held;
    if (p.held && p.held !== "none") this.armL.rotation.set(-0.55, 0, -0.35);
    const e = p.expr ?? "neutral";
    this.faceMat.map = faceTex(this.who, e, p.blink ?? 0, L.brows !== false, !!L.beard);
    const c = p.crown ?? 0; this.crown.visible = c > 0; this.crown.position.y = B.head * 0.62 + (1 - c) * 0.9;
    const oil = p.oil ?? (this.who === "kamose" ? 1 : 0);
    this.drips.visible = oil > 0; this.drips.children.forEach((d, i) => { d.position.y = B.robeH * (0.15 + ((t * 0.35 + i * 0.37) % 1) * 0.55) * -1 + B.robeH * 0.75; });
    if (this.sheen) this.sheen.visible = oil > 0;
  }
}

// ---------------- toy cats ----------------
/** a chunky toy cat (sitting): round body, big round head, cone ears, tail curl, painted face, as merged geometry
 *  in two materials (coat, tinted per instance, and ink details), unit height ~0.5 m */
const catParts = (oneEar = false, skinny = false) => {
  const coat: THREE.BufferGeometry[] = [], ink: THREE.BufferGeometry[] = [], pink: THREE.BufferGeometry[] = [];
  const S = (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, arr = coat) => { const g = new THREE.SphereGeometry(r, 28, 20); g.scale(sx, sy, sz); g.translate(x, y, z); arr.push(g); };
  const k = skinny ? 0.8 : 1;
  S(0.17, 0, 0.16, -0.02, 1.0 * k, 1.05, 1.0 * k);             // body
  S(0.16, 0, 0.38, 0.03, 1.08, 0.96, 1.0);                      // head
  for (const s of [-1, 1]) { if (oneEar && s < 0) continue; const c = new THREE.ConeGeometry(0.06, 0.12, 14); c.rotateZ(-s * 0.35); c.translate(s * 0.095, 0.52, 0.02); coat.push(c); const p = new THREE.ConeGeometry(0.032, 0.07, 6); p.rotateZ(-s * 0.35); p.translate(s * 0.093, 0.51, 0.045); pink.push(p); }
  if (oneEar) { const c = new THREE.SphereGeometry(0.035, 8, 6); c.translate(-0.09, 0.5, 0.02); coat.push(c); } // the ragged stub
  for (const s of [-1, 1]) S(0.045, s * 0.07, 0.03, 0.11, 1, 0.8, 1.3);  // front paws
  const tail = new THREE.TorusGeometry(0.12, 0.03, 10, 24, Math.PI * 1.2); tail.rotateX(Math.PI / 2); tail.rotateY(Math.PI * 0.3); tail.translate(0.02, 0.04, -0.02); coat.push(tail);
  for (const s of [-1, 1]) S(0.022, s * 0.06, 0.4, 0.17, 1, 1.25, 0.6, ink);  // eyes (dots)
  S(0.016, 0, 0.36, 0.185, 1.2, 0.8, 0.7, pink);                              // nose
  return { coat, ink, pink };
};
const merge = (list: THREE.BufferGeometry[]) => {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0; for (const g of parts) { pos.set(g.attributes.position.array as Float32Array, o * 3); nor.set(g.attributes.normal.array as Float32Array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array as Float32Array, o * 2); o += g.attributes.position.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute("position", new THREE.BufferAttribute(pos, 3)); m.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); m.setAttribute("uv", new THREE.BufferAttribute(uv, 2)); return m;
};
export const COATS = ["#ece4d6", "#d9a05a", "#8a8a8e", "#3a3030", "#f2d6a8", "#c8743a", "#b8b2a8", "#5a4a40", "#e9c890", "#a0a4ac"];
export type CatCmd = { x: number; y: number; z: number; yaw: number; coat: number; s?: number; pitch?: number; bob?: number };
/** ten thousand toy cats: instanced coat / ink / pink meshes (coat tinted per instance), positions per frame */
export class CatCrowd {
  coat: THREE.InstancedMesh; ink: THREE.InstancedMesh; pink: THREE.InstancedMesh; n = 0; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private e = new THREE.Euler(); private c = new THREE.Color();
  constructor(parent: THREE.Object3D, max: number) {
    const P = catParts();
    this.coat = new THREE.InstancedMesh(merge(P.coat), lam("catCoatW", () => ({ map: clayTex("#ffffff") })), max);
    this.ink = new THREE.InstancedMesh(merge(P.ink), plain(INK), max);
    this.pink = new THREE.InstancedMesh(merge(P.pink), plain("#e8909a"), max);
    for (const im of [this.coat, this.ink, this.pink]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; parent.add(im); }
    this.ink.castShadow = this.pink.castShadow = false;
    for (let i = 0; i < max; i++) this.coat.setColorAt(i, this.c.set("#ffffff"));
  }
  set(list: CatCmd[]) {
    const N = Math.min(list.length, this.coat.instanceMatrix.count);
    for (let i = 0; i < N; i++) {
      const k = list[i], s = k.s ?? 1;
      this.e.set(k.pitch ?? 0, k.yaw, 0, "YXZ"); this.q.setFromEuler(this.e); this.m.compose(new THREE.Vector3(k.x, k.y + (k.bob ?? 0), k.z), this.q, new THREE.Vector3(s, s, s));
      this.coat.setMatrixAt(i, this.m); this.ink.setMatrixAt(i, this.m); this.pink.setMatrixAt(i, this.m);
      this.coat.setColorAt(i, this.c.set(COATS[k.coat % COATS.length]));
    }
    for (const im of [this.coat, this.ink, this.pink]) { im.count = N; im.instanceMatrix.needsUpdate = true; }
    if (this.coat.instanceColor) this.coat.instanceColor.needsUpdate = true;
  }
}
/** Ears: the one-eared skinny grey toy cat with a faint gold forehead mark (its own object, poses by transform) */
export class EarsFig {
  root = new THREE.Group(); body = new THREE.Group(); mark: THREE.Mesh; markMat: THREE.MeshBasicMaterial; eyesOpen: THREE.Mesh; eyesShut: THREE.Mesh;
  constructor() {
    const P = catParts(true, true);
    const coatM = toyMat("earsCoat", { map: ctex("earsFur", 256, 256, (g, r) => { g.fillStyle = "#8f8c90"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 70; i++) { g.fillStyle = r() > 0.5 ? "rgba(60,58,64,.35)" : "rgba(200,196,200,.25)"; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 3 + r() * 6, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(50,48,54,.45)"; g.fillRect(0, 30 + i * 40, 256, 8); } }) }); coatM.emissive.set("#8f8c90").multiplyScalar(0.16); const coat = new THREE.Mesh(merge(P.coat), coatM), pink = new THREE.Mesh(merge(P.pink), plain("#e8909a"));
    this.eyesOpen = new THREE.Mesh(merge(P.ink), plain(INK));
    const shut = P.ink.map((g) => g.clone().scale(1, 0.25, 1)); this.eyesShut = new THREE.Mesh(merge(shut), plain(INK));
    for (const m of [coat, pink, this.eyesOpen, this.eyesShut]) { m.castShadow = true; m.receiveShadow = true; this.body.add(m); }
    this.markMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.75, 0.25), transparent: true, opacity: 0.6 });
    this.mark = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), this.markMat); this.mark.position.set(0, 0.47, 0.178); this.mark.rotation.x = -0.3; this.body.add(this.mark);
    // scruffy fur tufts
    for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 4), mat("#8f8c90")); t.position.set(-0.08 + i * 0.04, 0.33 - (i % 2) * 0.03, -0.15); t.rotation.x = -0.9; this.body.add(t); }
    this.root.add(this.body);
  }
  /** pose: sit (default), walk (bob), bow (pitch forward), rub (lean + roll), eat (head down); glow = gold mark strength */
  pose(o: { mode?: "sit" | "walk" | "bow" | "rub" | "eat" | "jump"; t: number; blink?: number; glow?: number; jump?: number }) {
    const b = this.body; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1);
    const t = o.t;
    if (o.mode === "walk") { b.position.y = Math.abs(Math.sin(t * 9)) * 0.03; b.rotation.z = Math.sin(t * 9) * 0.08; }
    if (o.mode === "bow") b.rotation.x = 0.5;
    if (o.mode === "eat") b.rotation.x = 0.7;
    if (o.mode === "rub") { b.rotation.z = 0.25 * Math.sin(t * 5); b.rotation.x = 0.15; }
    if (o.mode === "jump") { const j = o.jump ?? 0; b.position.y = Math.sin(Math.PI * j) * 0.5; b.rotation.x = -0.4 * Math.sin(Math.PI * j); }
    const sh = (o.blink ?? 0) > 0.6; this.eyesOpen.visible = !sh; this.eyesShut.visible = sh;
    const g = o.glow ?? 0; this.markMat.opacity = 0.55 + 0.35 * g; this.markMat.color.setRGB(0.9 + 0.2 * g, 0.64 + 0.1 * g, 0.16); // gold, never a blown white disc
  }
}
void GOLD; void CREAM; void LAPIS;
