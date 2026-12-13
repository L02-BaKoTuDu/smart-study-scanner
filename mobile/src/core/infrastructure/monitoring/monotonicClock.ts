import type { MonotonicClock } from '../../contracts/clock';
export const monotonicClock: MonotonicClock = Object.freeze({ nowMs: () => performance.now() });
