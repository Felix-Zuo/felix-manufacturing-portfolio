// Measure only active animation frames. A wheel gesture after reading for a
// minute, a background tab or one late decode shouldn't change the next cut.
let debt = 0;
let lighterUntil = 0;

export function recordMotionFrame(ms:number) {
  if(ms < 3 || ms > 250 || document.hidden) return;
  // A single dropped refresh between good ones is common when a still
  // first decodes. Repeated misses interleaved with 3–5 good frames were
  // going unnoticed, especially on the return from the inspection bench.
  debt = Math.max(0, debt + (ms >= 45 ? 2.25 : ms >= 28 ? 1 : -.14));
  if(debt >= 5.5) {
    lighterUntil = performance.now() + 30000;
    debt = 0;
  }
}

// Read at the boundary only. Both directions of an in-flight cut always
// share exactly the same geometry, even when the frame rate changes.
export function needsLightComposition() {
  return performance.now() < lighterUntil;
}
