/** Mutable simulation clock — read every frame, not via React state. */
export const simClock = {
  t: 0,
  playing: true,
};

export function resetClock() {
  simClock.t = 0;
}

export function stepClock(dt: number, timeScale: number) {
  if (!simClock.playing) return;
  simClock.t += Math.min(dt, 0.08) * timeScale;
}
