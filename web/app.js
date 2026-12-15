import { KEYS, generatePhrase, maxNotes } from './phrase.js';
import { MidiPlayer } from './player.js';

const byId = id => document.getElementById(id);
const value = id => byId(id).valueAsNumber;
const status = message => { byId('status').textContent = message; };
const player = new MidiPlayer();
let midi;
let busy = false;
let connecting = false;
let selectedOutput;
let playRequest = 0;

for (const [index, key] of KEYS.entries()) byId('key').add(new Option(key, index));

function updateControls() {
  const counted = byId('repeat').value === 'count';
  byId('count-label').hidden = !counted;
  byId('loops').disabled = !counted;
  const cap = maxNotes(Number(byId('numerator').value), Number(byId('denominator').value), value('bars'));
  if (Number.isInteger(cap) && cap > 0) {
    byId('notes').max = cap;
    byId('density').textContent = 'Up to ' + cap + ' notes on the sixteenth-note grid.';
  } else {
    byId('density').textContent = 'Choose a valid bar count to set the note limit.';
  }
  byId('controls').disabled = busy;
  byId('connect').disabled = busy || connecting;
  const canPlay = !busy && !connecting && Boolean(byId('port').value);
  byId('play').disabled = !canPlay;
  byId('test').disabled = !canPlay;
  byId('stop').disabled = !busy;
}

function refreshOutputs() {
  const port = byId('port');
  const previous = port.value;
  port.textContent = '';
  const outputs = Array.from(midi.outputs.values()).filter(output => output.state === 'connected');
  for (const output of outputs) port.add(new Option(output.name || 'Unnamed MIDI output', output.id));
  if (outputs.some(output => output.id === previous)) port.value = previous;
  if (busy && selectedOutput && !outputs.some(output => output.id === selectedOutput.id)) {
    finish('MIDI output disconnected. Reconnect and try again.');
  } else if (!busy && !connecting) {
    status(outputs.length ? 'Choose a MIDI output, then play.'
      : 'No MIDI outputs detected. Check the USB cable and Android USB permissions.');
  }
  updateControls();
}

byId('connect').addEventListener('click', async () => {
  if (!navigator.requestMIDIAccess) {
    status('Web MIDI is unavailable here. Open http://localhost:8000/ in a compatible Chrome.');
    return;
  }
  connecting = true;
  updateControls();
  try {
    if (!midi) {
      midi = await navigator.requestMIDIAccess({ sysex: false });
      midi.addEventListener('statechange', refreshOutputs);
    }
    connecting = false;
    refreshOutputs();
  } catch (error) {
    connecting = false;
    updateControls();
    status('Could not access MIDI: ' + error.message);
  }
});

function finish(message) {
  playRequest++;
  player.stop();
  busy = false;
  selectedOutput = undefined;
  updateControls();
  status(message);
}

async function play(test) {
  try {
    const channel = value('channel');
    if (!Number.isInteger(channel) || channel < 1 || channel > 16) {
      throw new Error('Choose a MIDI channel from 1 to 16.');
    }
    const loops = test ? 1 : byId('repeat').value === 'forever' ? Infinity : value('loops');
    const phrase = test ? {
      events: [{ at: 0, length: 400, pitch: 60, velocity: 90 }], duration: 400,
    } : generatePhrase({
      bpm: value('bpm'), notes: value('notes'), numerator: Number(byId('numerator').value),
      denominator: Number(byId('denominator').value), bars: value('bars'),
      key: Number(byId('key').value), scale: byId('scale').value,
    });
    const output = midi && midi.outputs.get(byId('port').value);
    if (!output || output.state !== 'connected') throw new Error('Find a connected MIDI output first.');
    const request = ++playRequest;
    busy = true;
    selectedOutput = output;
    updateControls();
    status('Opening MIDI output…');
    try {
      await output.open();
    } catch (error) {
      if (request !== playRequest) return;
      throw error;
    }
    if (request !== playRequest) return;
    status(test ? 'Playing the middle C test note.'
      : loops === Infinity ? 'Playing until stopped.' : 'Playing ' + loops + (loops === 1 ? ' loop.' : ' loops.'));
    player.start({
      output, channel, phrase, loops,
      onEnd: () => finish(test ? 'Test note finished.' : 'Finished ' + loops + (loops === 1 ? ' loop.' : ' loops.')),
      onError: error => finish('Playback stopped: ' + error.message),
    });
  } catch (error) {
    finish(error.message);
  }
}

byId('settings').addEventListener('input', updateControls);
byId('settings').addEventListener('submit', event => {
  event.preventDefault();
  if (!busy) play(false);
});
byId('test').addEventListener('click', () => {
  if (!busy) play(true);
});
byId('stop').addEventListener('click', () => finish('Stopped.'));
window.addEventListener('pagehide', () => finish('Stopped.'));
updateControls();
