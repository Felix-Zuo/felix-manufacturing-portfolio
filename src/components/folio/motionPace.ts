// Measure only active animation frames. A wheel gesture after reading for a
// minute, a background tab or one late decode shouldn't change the next cut.
let debt = 0;
let lighterUntil = 0;

export function recordMotionFrame(ms:number) {
  if(ms < 3 || ms > 250 || document.hidden) return;
  debt = Math.max(0, debt + (ms >= 45 ? 3 : ms >= 28 ? 1 : -.7));
  if(debt >= 8) {
    lighterUntil = performance.now() + 30000;
    debt = 0;
  }
}

// Read at the boundary only. Both directions of an in-flight cut always
// share exactly the same geometry, even when the frame rate changes.
export function needsLightComposition() {
  return performance.now() < lighterUntil;
}
