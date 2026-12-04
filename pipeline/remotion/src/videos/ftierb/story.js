// placeholder until the shot plan (after Ravin's review of the cast and sets)
import WORDS from './words.json';
export const FPS = 30;
export const TOTAL = Math.round(WORDS.dur * FPS);
export const FLASHES = [];
export const layersAt = () => [{ id: 1, alpha: 1 }];
export const dofAt = () => ({ cInf: 0 });
export function poseShot(api, id, f, cam) { api.set('town'); api.reset(); cam.position.set(0, 3, 12); cam.lookAt(0, 2, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); api.frame(f); return { look: [0, 2, 0], grade: api.setLight('day', [0, 2, 0]) }; }
