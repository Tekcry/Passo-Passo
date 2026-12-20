# Passo Passo

*Hop your way to Santa, one Italian word at a time.*

A picture-matching game that teaches young children their first Italian words. Everything is in English
except the words being learnt: an Italian word appears in
the middle of the screen and is read aloud in Italian, and the child taps the matching picture around it.

- 12 topic levels, 207 everyday words, on a stepping-stone trail from home to Santa.
- A level opens only when the one before it is finished. Santa (Christmas) is the final level.
- 1 point for each word matched on the first try. 1-3 stars per level. Best scores are kept.
- Wrong taps say the Italian name of the picture tapped; after two misses the right picture glows.
- One profile per child. Progress saves after every word: close the game mid-level and, next time the child
  picks their profile, they carry on from the same word with the same score. The map shows how far in they are.
- Works offline once it has been opened once (service worker caches every file, including the font).
- Parent settings (gear icon): 4, 6 or 8 pictures per word, voice on/off, sounds on/off,
  unlock all levels, reset progress, delete player.

Pure static files: no build step needed to run it.

## Put it on GitHub Pages

1. Create a new repository on GitHub (e.g. `passo-passo`).
2. Upload everything in this folder (or `git push` it).
3. Repository **Settings -> Pages -> Build and deployment**: Source *Deploy from a branch*, Branch `main`, folder `/ (root)`. Save.
4. After a minute the game is at `https://<your-user>.github.io/passo-passo/`.

Note: Pages from a *private* repository needs a paid GitHub plan, and the published site is still reachable
by anyone with the link.

## Install on the iPad / iPhone (offline + safe saves)

1. Open the game's address in **Safari** while online.
2. Share -> **Add to Home Screen**. Open it from the new icon once while still online.
3. From then on it runs full screen with no internet.

Saves live on the device. Safari can clear website data that hasn't been used for a few weeks; apps added to the
Home Screen are exempt, so install it as above. Each device keeps its own profiles.

## Voice

Italian words use the device's Italian text-to-speech voice; praise and instructions use an English voice.
Both work offline on iPad/iPhone. If Settings in the game says no Italian voice was found, add one in the
device settings (iPad/iPhone: Settings -> Accessibility -> Spoken Content -> Voices -> Italian).

## Changing words or pictures

- Words, levels and English level names: `data.js`.
- Pictures are original drawings in `src/custom/` (`c:name` in `data.js`) and emoji drawn with
  [Twemoji](https://github.com/jdecked/twemoji) (cached in `src/twemoji/`).
- After changing either, run `python3 tools/build_icons.py` to regenerate `icons.js`.
- After any change, raise the version in `sw.js` (`passo-passo-v4` -> `v5`). Devices pick up the new version
  the next time the game is opened online, and use it from the launch after that.

## Credits and licences

- Code, layout and the drawings in `src/custom/`: original to this project.
- Emoji graphics: Twemoji, Copyright 2019 Twitter, Inc and other contributors, licensed under
  [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/twemoji/LICENSE-GRAPHICS`). Credited in the game's Settings.
- Font: Fredoka, SIL Open Font License 1.1 (`fonts/OFL.txt`).
- Sound effects are generated in code; speech uses the device's own voices.
