import test from 'node:test';
import assert from 'node:assert/strict';
import { MidiPlayer } from '../web/player.js';

function setup() {
  let time = 0;
  let timer;
  let clears = 0;
  const sent = [];
  const player = new MidiPlayer({
    now: () => time,
    setTimer: fn => { timer = fn; return 1; },
    clearTimer: () => { timer = undefined; },
  });
  const output = { send: (bytes, at) => sent.push([bytes, at]), clear: () => clears++ };
  const advance = next => {
    time = next;
    const tick = timer;
    timer = undefined;
    if (tick) tick();
  };
  return { player, output, advance, sent, clears: () => clears };
}

const phrase = { events: [{ at: 0, length: 70, pitch: 61, velocity: 90 }], duration: 500 };

test('plays the same phrase twice on the selected channel and finishes', () => {
  const { player, output, advance, sent } = setup();
  let ended = 0;
  player.start({ output, channel: 3, phrase, loops: 2, onEnd: () => ended++ });
  advance(450);
  advance(1050);
  assert.deepEqual(sent, [
    [[0x92, 61, 90], 40], [[0x82, 61, 0], 110],
    [[0x92, 61, 90], 540], [[0x82, 61, 0], 610],
  ]);
  assert.equal(ended, 1);
});

test('forever repeats and Stop drops pending MIDI and releases the active pitch', () => {
  const { player, output, advance, sent, clears } = setup();
  player.start({ output, channel: 1, phrase });
  advance(450);
  advance(560);
  player.stop();
  advance(1100);
  assert.equal(clears(), 1);
  assert.deepEqual(sent.at(-1), [[0x80, 61, 0], undefined]);
  assert.equal(sent.length, 5);
});

test('after timer throttling it skips stale events instead of blasting them', () => {
  const { player, output, advance, sent } = setup();
  player.start({ output, channel: 1, phrase });
  advance(2490);
  assert.equal(sent.length, 4);
  assert.equal(sent[2][1], 2540);
  player.stop();
});
