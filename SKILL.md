---
name: clay-world-shorts
description: Make 9:16 animated story Shorts/Reels (1080x1920) from a voiceover, like "This man just solved poverty" - tiny-planet worlds, cartoon people, falling money, signs and props, word-timed captions - in a smooth clay, flat 2D comic, stop-motion plasticine, or flat 2D wallet-people look, fully animated in code with three.js, canvas, Playwright and ffmpeg. Use whenever the user has a voiceover MP3 (ElevenLabs etc.) or a script and wants an animated explainer, finance/economics/psychology/history Short, "tiny world", "clay people", "wallet people" or "comic cartoon" video, a faceless animated channel episode, or asks to change, re-time or re-render one made this way.
---

# Clay World Shorts

Turn a voiceover into a finished vertical video in which a tiny planet acts the story out. No footage, image models or paid services. Every frame is a pure function of time, so a hit on a word is just `pop(t, 40.65)`, and re-rendering is exact.

Needs Node.js 18+, ffmpeg/ffprobe, Python 3 with `faster-whisper numpy pillow`. A normal laptop GPU renders about 10 frames per second per worker; `SOFT=1` works without a GPU, slowly.

## Four looks

The same `shots.js` renders in the first three styles, so offering a second look costs one render, not a new video.

| `--style` | Look | Good for |
|---|---|---|
| `clay` (default) | Smooth bright 3D clay, simple round-headed people, soft rounded captions | Friendly, clean, premium |
| `comic` | Flat 2D cartoon: ink outlines, sun rays, print dots, bulgy-eyed characters, comic lettering | Loud, funny, not clay at all |
| `stopmotion` | Lumpy plasticine, thumbprints, 12 poses a second, soft focus, tabletop set | Handmade, moody |
| `wallet` | Flat 2D world with the ground cut open; everyone is a wallet, the president a safe; key words on price tags | Money stories, original characters |

**`wallet` needs its own `shots.js`.** Read `references/wallet.md` instead of `api.md`, and copy scenes from `examples/millionaire-wallet/shots.js`. The workflow, directing advice and scripts below are the same; the 3D framing numbers are not.

Ask which look the user wants if it is unclear, or show the same six stills in two styles. "A different style" usually means a different *medium*: go from clay to comic, not clay to another clay. Check stills again per style, because the cartoon people have bigger noses and hands than the clay ones and props can poke through.

## Workflow

`SKILL` = this folder. Project layout: `<project>/engine/` (shared) and `<project>/<episode>/` (`vo.mp3`, `words.json`, `shots.js`).

1. **Set up.** `python SKILL/scripts/new_episode.py <project> <episode> <voice.mp3>` (add `wallet` at the end for that style) copies the engine and installs three.js, Playwright and the font.
2. **Time the voice.** `python SKILL/scripts/transcribe.py <project>/<episode> [script.txt]` writes `words.json` and prints each sentence with its start time. Read all of it. Two things go wrong here:
   - The voice may read a *different* script from the one discussed. Animate what the voice says and tell the user.
   - Whisper can invent a sentence over the final silence ("Thank you for watching"). The script drops such endings when it can; check the last line anyway and delete any leftover words from `words.json`. Fix other mis-hearings with `FIX`.
3. **Plan shots in a table before coding**: start time, line, what we *see*. See "Directing".
4. **Write `shots.js`.** Read `references/api.md` first, then copy scenes from `examples/millionaire/shots.js`, a complete 138-second episode.
5. **Check stills** (from `<project>/engine`):
   `node render_film.cjs ../<ep>/shots.js ../<ep>/words.json --style clay --stills auto --out ../<ep>/stills`
   then `python SKILL/scripts/sheet.py ../<ep>/stills sheet.jpg 0 28` and **look at the sheet**. `auto` takes two stills per shot; add `--part 0/2` and `--part 1/2` in two processes to go faster. Also check the exact moments things land. Fix, repeat. The first pass always has cropping problems.
6. **Render**: `python SKILL/scripts/render_all.py <project>/<ep> out.mp4 3 clay` (workers, then style). It renders parts in parallel, resumes if stopped, and levels the voice toward -14 LUFS (single pass, so expect -14 to -16). Parts are cached: **delete `<ep>/parts_<style>` after editing shots.** Run it in the background.
7. **Check the finished file**: ffprobe the duration and streams, make a contact sheet from the MP4, and look at consecutive frames around the fast moments.

If the user is undecided on the look, show about six stills before animating everything. Add no music or effects unless asked; many users mix their own.

## Directing (what makes these work)

- **Show the sentence, don't write it.** Every line needs a physical event: money raining = "print money"; a sign flipping $200k → $500k → $950k over a jumping crowd = "raises the price"; cash with legs chasing a running loaf = "more money chasing fewer things".
- **Frame 0 is the hook.** Start with the action already happening. No fade-in, no title card.
- **A new shot every 2–5 seconds**, and a visible event at least every 1–2 seconds inside it: something lands, flips, pops, counts, runs in.
- **Land events on the word.** Start a pop about 0.05 s before its word. End drops exactly on it, then squash and shake.
- **Alternate scales**: whole planet (`small`) → ground scene (`big`) → close-up.
- **Change the background colour with the mood**: yellow = confident, blue = calm, coral = conflict, dark purple = spotlight or consequence, grey-blue = broke or confused.
- **Recurring cast.** Same character = same suit and hat in every shot.
- **Emotion flips are the comedy**: grin → shock → sad, timed to the turn in the sentence.
- **Few words on screen**: captions, prices and signs only.
- **Final frame = the moral as an image.** Stop on the last strong line.
- Avoid real logos and trademarked designs. Draw a generic version even if the voice names a brand.

## Framing rules for the 3D styles (learned from mistakes)

- Visible width in a `big` scene is about `0.30 × camera distance`: distance 12 → ±1.8 units, 15 → ±2.25. A guy with arms out is about 1.5 wide × scale. Compute this before placing things at the sides.
- Captions sit at y=1500 of 1920 to clear the Shorts buttons. Keep faces and signs above that.
- Things more than ~1.7 units off-centre lean outward on the curved ground. For a row of subjects, roll the planet to each one with `w.rotation.z = x / 7`; do not slide the camera.
- Several drops into one pile will hide a face. Keep piles to one side of the actor or in front of the feet.
- Use `glyph()` for floating letters (?, Z); a sign shows its box.
- Long bread or car shapes look like blobs end-on. Rock them ±0.5 rad instead of spinning.
- Sun, sparkles and lightning need `MeshBasicMaterial({ toneMapped: false })` or they turn grey.

## Tell the user

What was made, its length, anything the voice says that differs from the script, captions you corrected, and any claims or numbers in the script that look wrong. Say what you did not check.
