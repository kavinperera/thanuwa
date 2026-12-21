import { now } from './engine';

/**
 * Look-ahead scheduler shared by the metronome, strum trainer and play-along: every 25 ms the
 * callback schedules audio slightly ahead of the clock. (Phase 5 moves the tick into a Worker.)
 */
export class Loop {
  private timer: ReturnType<typeof setInterval> | 0 = 0;
  constructor(private readonly tick: () => void) {}
  start(): void {
    this.stop();
    this.timer = setInterval(this.tick, 25);
  }
  stop(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = 0;
  }
  get running(): boolean {
    return this.timer !== 0;
  }
}

/** Runs a UI update when the audio clock reaches `at`. */
export function atAudioTime(at: number, fn: () => void): void {
  setTimeout(fn, Math.max(0, (at - now()) * 1000));
}
