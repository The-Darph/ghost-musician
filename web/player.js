// Queue a short window of timestamped Web MIDI messages. Loop times derive
// from one origin, not from timer intervals, so loops don't accumulate drift.
export class MidiPlayer {
  constructor({ now = () => performance.now(),
    setTimer = (fn, delay) => setTimeout(fn, delay),
    clearTimer = id => clearTimeout(id) } = {}) {
    Object.assign(this, { now, setTimer, clearTimer });
    this.run = null;
  }

  start({ output, channel, phrase, loops = Infinity, onEnd = () => {}, onError = () => {} }) {
    if (!Number.isInteger(channel) || channel < 1 || channel > 16) {
      throw new RangeError('Choose a MIDI channel from 1 to 16.');
    }
    if (loops !== Infinity && (!Number.isInteger(loops) || loops < 1 || loops > 9999)) {
      throw new RangeError('Choose 1 to 9999 loops.');
    }
    if (typeof output.clear !== 'function') {
      throw new Error('This browser cannot reliably stop queued MIDI. Use an updated Chrome.');
    }
    this.stop();
    const run = {
      output, channel: channel - 1, phrase, loops, onEnd, onError,
      origin: this.now() + 40, loop: 0, index: 0, timer: null, queued: [],
    };
    this.run = run;
    this.tick(run);
  }

  tick(run) {
    if (this.run !== run) return;
    const now = this.now();
    const { duration, events } = run.phrase;
    try {
      run.queued = run.queued.filter(note => note.off >= now);
      if (now >= run.origin + duration * run.loops) {
        this.run = null;
        run.onEnd();
        return;
      }

      const current = Math.max(0, Math.floor((now - run.origin) / duration));
      if (current > run.loop) {
        run.loop = current;
        run.index = 0;
      }
      while (run.loop < run.loops) {
        const note = events[run.index];
        const at = run.origin + run.loop * duration + note.at;
        if (at > now + 120) break;
        if (at >= now) {
          const off = at + note.length;
          run.output.send([0x90 + run.channel, note.pitch, note.velocity], at);
          run.queued.push({ at, off, pitch: note.pitch });
          run.output.send([0x80 + run.channel, note.pitch, 0], off);
        }
        run.index++;
        if (run.index === events.length) {
          run.index = 0;
          run.loop++;
        }
      }
      run.timer = this.setTimer(() => this.tick(run), 25);
    } catch (error) {
      this.stop();
      run.onError(error);
    }
  }

  stop() {
    const run = this.run;
    if (!run) return;
    this.run = null;
    if (run.timer !== null) this.clearTimer(run.timer);
    try {
      run.output.clear();
      const now = this.now();
      for (const note of run.queued) {
        if (note.at <= now && note.off >= now) {
          run.output.send([0x80 + run.channel, note.pitch, 0]);
        }
      }
    } catch {
      // Physical disconnection can make delivery impossible.
    }
  }
}
