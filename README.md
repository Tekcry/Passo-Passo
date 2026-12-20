# Passo Passo

*Hop your way to Santa, one Italian word at a time.*

A picture-matching game that teaches young children their first Italian words. Everything is in English
except the words being learnt: an Italian word appears in
the middle of the screen and is read aloud in Italian, and the child taps the matching picture around it.

- 12 topic levels ("books"), 202 everyday words, on a stepping-stone trail from home to Santa.
- Tapping a book slides its cover in from the side; it opens onto a teaching session first: one page per word with
  the picture, the English word, then the Italian word spelt out letter by letter and read aloud. Then the game.
- Speaker buttons next to every English and Italian word, so the child can hear either one again.
- Every page change turns like a book page, including between questions.
- Right first time: fireworks, a cheer, a tick in the tracker and a cookie that flies into the jar.
  The English meaning appears under the Italian word and is read aloud. Wrong first: a cross in the tracker.
- Treats: 1 cookie per word right first time (replays earn more), 1 glass of milk per star (best stars per book).
  The child's buddy rides a sleigh everywhere (dashboard, map trail, player cards). At the end of each level the
  cookies and milk just won jump into the back of the sleigh, and the pile grows with the child's totals.
- A book opens only when the one before it is finished **and** the child has enough cookies
  (`COOKIE_NEED` in `game.js`: 0, 10, 20, 30, 45, 55, 65, 80, 90, 100, 110, 120). Santa also needs 22 milk
  (`MILK_NEED`). Locked books show what they need.
- "My words": every word with its picture. Words got right first time are coloured in and say their English and
  Italian names when tapped; the rest are greyed out.
- Wrong taps say the Italian name of the picture tapped; after two misses the right picture glows.
- One profile per child. Progress saves after every word: close the game mid-level and, next time the child
  picks their profile, they carry on from the same word or teaching page.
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
- After any change, raise the version in `sw.js` (e.g. `passo-passo-v6` -> `v7`). Devices pick up the new version
  the next time the game is opened online, and use it from the launch after that.

## Credits and licences

- Code, layout and the drawings in `src/custom/`: original to this project.
- Emoji graphics: Twemoji, Copyright 2019 Twitter, Inc and other contributors, licensed under
  [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/) (`src/twemoji/LICENSE-GRAPHICS`). Credited in the game's Settings.
- Font: Fredoka, SIL Open Font License 1.1 (`fonts/OFL.txt`).
- Sound effects are generated in code; speech uses the device's own voices.
