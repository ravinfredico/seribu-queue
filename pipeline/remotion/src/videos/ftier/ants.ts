// The ants: real 3D glossy black ants (instanced, three body segments + six legs + antennae, two-tone lit with a
// soft specular so they read as "tiny shiny black dots" in wides and as ants in close-ups), plus painted ant-carpet
// patches for the dense black sea (dotted glossy texture that crawls) and the pillar that holds the statue.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { twoTone } from "./shade";
import { ctex } from "./paint";

const antGeo = () => {
  const parts: THREE.BufferGeometry[] = [];
  const s = (r: number, x: number, sx = 1, sy = 0.8, sz = 0.8) => parts.push(new THREE.SphereGeometry(r, 8, 6).scale(sx, sy, sz).translate(x, 0.12, 0));
  s(0.2, -0.28, 1.25, 0.95, 0.95); s(0.11, 0.0, 1.3); s(0.13, 0.22, 1.05, 0.95, 1.0);
  for (const xx of [-0.08, 0.02, 0.12]) for (const zz of [-1, 1]) {
    const g = new THREE.BoxGeometry(0.02, 0.02, 0.28); g.rotateX(zz * 0.55); g.translate(xx, 0.05, zz * 0.12); parts.push(g);
  }
  for (const zz of [-1, 1]) { const g = new THREE.BoxGeometry(0.2, 0.015, 0.015); g.rotateZ(0.6); g.rotateY(zz * 0.5); g.translate(0.36, 0.22, zz * 0.06); parts.push(g); }
  const m = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)).map((p) => { p.deleteAttribute("uv"); return p; }), false);
  m.computeVertexNormals();
  return m;
};
export const antMat = () => twoTone(new THREE.MeshPhongMaterial({ color: "#1f1a24", specular: "#b8c0ff", shininess: 70 }), 0.0);

/** instanced ants: begin(), add(...) per ant, end() */
export class Ants {
  mesh: THREE.InstancedMesh; private n = 0; private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private e = new THREE.Euler();
  constructor(parent: THREE.Object3D, max = 30000) {
    this.mesh = new THREE.InstancedMesh(antGeo(), antMat(), max);
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.count = 0;
    parent.add(this.mesh);
  }
  begin() { this.n = 0; }
  add(x: number, y: number, z: number, yaw: number, size: number, pitch = 0, roll = 0) {
    if (this.n >= this.mesh.instanceMatrix.count) return;
    this.e.set(roll, yaw, pitch, "YXZ"); this.q.setFromEuler(this.e);
    this.mesh.setMatrixAt(this.n++, this.m.compose(this.p.set(x, y, z), this.q, this.s.set(size, size, size)));
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; this.mesh.visible = this.n > 0; }
}

/** dense ant carpet texture: glossy black ovals on near-black, tileable */
export const carpetTex = () => ctex("antCarpet", 512, 512, (g, r) => {
  g.fillStyle = "#2b2533"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    const x = r() * 512, y = r() * 512, a = r() * Math.PI, l = 7 + r() * 5;
    for (const ox of [-512, 0, 512]) for (const oy of [-512, 0, 512]) {
      g.save(); g.translate(x + ox, y + oy); g.rotate(a);
      g.fillStyle = "#16121b"; g.beginPath(); g.ellipse(-l * 0.5, 0, l * 0.55, l * 0.38, 0, 0, 7); g.ellipse(l * 0.5, 0, l * 0.35, l * 0.3, 0, 0, 7); g.fill();
      g.fillStyle = "rgba(190,200,255,.55)"; g.beginPath(); g.ellipse(-l * 0.6, -l * 0.12, l * 0.2, l * 0.08, 0, 0, 7); g.fill();
      g.restore();
    }
  }
});
/** carpet patch material: crawls by sliding its texture (offset set per frame by the world) */
export const carpetMat = () => {
  const t = carpetTex().clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
  return twoTone(new THREE.MeshPhongMaterial({ map: t, color: "#ffffff", specular: "#8890c0", shininess: 50, polygonOffset: true, polygonOffsetFactor: -2 }), 0.0);
};
