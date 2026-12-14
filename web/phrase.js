export const KEYS = ['C', 'C♯ / D♭', 'D', 'D♯ / E♭', 'E', 'F',
  'F♯ / G♭', 'G', 'G♯ / A♭', 'A', 'A♯ / B♭', 'B'];

const scales = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
};

export function maxNotes(numerator, denominator, bars) {
  return numerator * (16 / denominator) * bars;
}

export function generatePhrase(settings, random = Math.random) {
  const { bpm, notes, numerator, denominator, bars, key, scale } = settings;
  const ranges = [
    ['BPM', bpm, 20, 300], ['Beats per bar', numerator, 1, 16],
    ['Bars per loop', bars, 1, 16], ['Key', key, 0, 11],
  ];
  for (const [name, value, min, max] of ranges) {
    if (!Number.isInteger(value) || value < min || value > max) {
      throw new RangeError(name + ' must be an integer from ' + min + ' to ' + max + '.');
    }
  }
  if (![2, 4, 8, 16].includes(denominator)) throw new RangeError('Invalid beat unit.');
  if (!Object.prototype.hasOwnProperty.call(scales, scale)) throw new RangeError('Invalid scale.');
  const slots = maxNotes(numerator, denominator, bars);
  if (!Number.isInteger(notes) || notes < 1 || notes > slots) {
    throw new RangeError('Choose 1 to ' + slots + ' notes or change the meter or bar count.');
  }

  const step = 60000 / bpm / 4;
  const positions = Array.from({ length: slots }, (_, i) => i);
  for (let i = 0; i < notes; i++) {
    const j = i + Math.floor(random() * (slots - i));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }

  // One octave rooted between C4 and B4. Every pitch is in the chosen key.
  const pitches = scales[scale].map(interval => 60 + key + interval);
  const events = positions.slice(0, notes).sort((a, b) => a - b).map(slot => ({
    at: slot * step,
    length: step * (0.5 + random() * 0.35),
    pitch: pitches[Math.floor(random() * pitches.length)],
    velocity: 72 + Math.floor(random() * 29),
  }));

  return { events, duration: slots * step };
}
