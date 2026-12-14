import test from 'node:test';
import assert from 'node:assert/strict';
import { generatePhrase, maxNotes } from '../web/phrase.js';

const base = { bpm: 120, numerator: 6, denominator: 8, bars: 2, notes: 11, key: 9, scale: 'minor' };

test('generates exactly the requested notes in key, with no overlapping slots', () => {
  const phrase = generatePhrase(base);
  assert.equal(phrase.duration, 3000);
  assert.equal(phrase.events.length, 11);
  assert.equal(maxNotes(6, 8, 2), 24);
  const allowed = [0, 2, 3, 5, 7, 8, 10].map(x => x + 69);
  for (const [i, note] of phrase.events.entries()) {
    assert.ok(allowed.includes(note.pitch));
    assert.equal(note.at % 125, 0);
    assert.ok(note.at + note.length < (phrase.events[i + 1]?.at ?? phrase.duration));
  }
});

test('BPM and meter determine loop duration and random input determines the phrase', () => {
  const slow = generatePhrase({ ...base, bpm: 60 }, () => 0);
  const fast = generatePhrase({ ...base, bpm: 120 }, () => 0);
  assert.equal(slow.duration, fast.duration * 2);
  assert.notDeepEqual(fast, generatePhrase(base, () => 0.99));
  assert.equal(generatePhrase({ ...base, numerator: 3, denominator: 4, bars: 1 }).duration, 1500);
  assert.throws(() => generatePhrase({ ...base, notes: 25 }), RangeError);
  assert.throws(() => generatePhrase({ ...base, bpm: 0 }), RangeError);
});
