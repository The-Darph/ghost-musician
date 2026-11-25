# Ghost Musician

> A browser based virtual session player

Ghost musician is a browser based "session player". It does not rely on AI. It is meant to run on a phone or small tablet or even a computer (though it is meant for portability) next to your MIDI synths and sequencers. Its purpose is to send notes over MIDI and make musical choices that only a machine would. The browser interface is there to let you control the parameters of the virtual player.

I made this as part of the experiments for my upcoming album, Futurism. I firmly believe that machines cannot create art and that there is no such thing as "AI art". However, anyone with a creative bone in their body knows that using technology alone doesn't make art illegitimate. AI can be used as part of a process. How it is used and where we draw those lines are arguments worth having. This particular project does not use AI but rather is deterministic and pseudo-random.

## Installation

This is meant to be installed on any device that can run Python and support a small local server. It was originally built for aging Android phones and tablets. You will need Termux and Chrome to run this on Android. The project is meant to run on Android mobile devices. For computers, any Mac or Linux machine should have no issue running this and it should be straightforward.

Simply clone the project, enter the project directory, and run `bash ghost_musician.py` to launch it. Proceed to `localhost:8000` __in Chrome__ (unfortunately this only works in Chrome due to web serial depedency) and use the interface to connect to your desired device that support MIDI over USB.

