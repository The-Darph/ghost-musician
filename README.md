# Ghost Musician

> A browser based virtual session player

Ghost musician is a browser based "session player". It does not rely on AI. It is meant to run on a phone or small tablet or even a computer (though it is meant for portability) next to your MIDI synths and sequencers. Its purpose is to send notes over MIDI and make musical choices that only a machine would. The browser interface is there to let you control the parameters of the virtual player.

I made this as part of the experiments for my upcoming album, Futurism. I firmly believe that machines cannot create art and that there is no such thing as "AI art". However, anyone with a creative bone in their body knows that using technology alone doesn't make art illegitimate. AI can be used as part of a process. How it is used and where we draw those lines are arguments worth having. This particular project does not use AI but rather is deterministic and pseudo-random.

## Run on Android (Termux + Chrome)

In Termux, install Git and Python once and run the local server:

```sh
pkg install git python
git clone https://github.com/The-Darph/ghost-musician.git
cd ghost-musician
python ghost_musician.py
```

Leave Termux running and open **http://localhost:8000/** in Chrome on the
same device. Plug the synth into the tablet with a USB data connection,
choose **Find MIDI outputs**, allow MIDI access if prompted, and pick
the synth and its MIDI channel. **Play test note** sends middle C so you
can check the connection. If Chrome doesn't list the synth, check that
the cable supports data, the tablet supports USB host mode, and Chrome
has permission to use MIDI. The browser needs Web MIDI support on that
specific Android version/device. Keep Chrome in the foreground while
playing; Android can pause or throttle browser timers in the background.

The same Python command works on desktop with compatible Chrome.
The Python server only serves the browser files on loopback; all MIDI
access and playback happen in Chrome. There are no Python or JavaScript
dependencies to install.

## Play

- Set **BPM**, **notes per loop**, **time signature**, **bars per loop**,
  and a **key** with a major or natural minor scale. BPM counts quarter
  notes: at 120 BPM, one bar of 6/8 is 1.5 seconds.
- Each press of **Play random phrase** generates a fresh monophonic
  phrase with random pitches and positions on a sixteenth-note grid.
  The note count is exact. If you need more grid slots, add bars.
  With fewer notes than slots, there can be rests, including at the start
  or end.
- **Forever** repeats the same phrase until **Stop**. **Fixed count**
  plays it the requested number of times, including the first play.
  Stop playback to change settings; pressing Play again regenerates.

## Code layout

- `ghost_musician.py`: Python standard-library static server.
- `web/index.html` and `web/style.css`: browser form and layout.
- `web/phrase.js`: random phrase generation and musical timing.
- `web/player.js`: timestamped MIDI scheduling, looping, and note cleanup.
- `web/app.js`: form controls and device selection.

Run the JavaScript tests with `node --test` (Node.js 18+). Node isn't
required on the tablet.
