/**
 * Boot sequence.
 *
 *   sceneReady  – the 3D scene is running (nebula baked, shaders compiled, first frames drawn)
 *   reveal      – the loading veil starts to lift; the camera's arrival and the page copy begin *now*,
 *                 so nothing plays out unseen behind the veil
 */
type Fn = () => void;

let scene = false;
let revealed = false;
const sceneSubs = new Set<Fn>();
const revealSubs = new Set<Fn>();

function subscribe(done: boolean, subs: Set<Fn>, cb: Fn) {
  if (done) {
    cb();
    return () => {};
  }
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
}

export const boot = {
  isReady: () => revealed,
  sceneReady() {
    if (scene) return;
    scene = true;
    sceneSubs.forEach((f) => f());
    sceneSubs.clear();
  },
  onScene: (cb: Fn) => subscribe(scene, sceneSubs, cb),
  reveal() {
    if (revealed) return;
    revealed = true;
    document.documentElement.dataset.boot = "ready";
    revealSubs.forEach((f) => f());
    revealSubs.clear();
  },
  onReveal: (cb: Fn) => subscribe(revealed, revealSubs, cb),
};
