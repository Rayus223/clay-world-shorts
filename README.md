# Clay World Shorts

A skill for Claude that turns a voiceover into a finished, animated 9:16 Short: tiny planets, cartoon people, falling money and word-timed captions. It has four looks: **clay**, **comic** (flat 2D cartoon), **stop-motion** and **wallet** (a flat 2D world where everyone is a wallet). Everything is drawn in code, so no footage or image model is needed.

Clay:

![Clay frames](assets/preview.jpg)

Comic:

![Comic frames](assets/preview-comic.jpg)

Wallet:

![Wallet frames](assets/preview-wallet.jpg)

## Install

Claude Code:

```
git clone https://github.com/Rayus223/clay-world-shorts ~/.claude/skills/clay-world-shorts
```

Then send Claude your voiceover and say: *"Make a clay world Short from this voiceover"*, or *"...in the comic style"* or *"...in the wallet style"*.

Claude app: download this repo as a ZIP and add it as a skill in Claude's settings.

## Needs

Node.js 18+, ffmpeg, and Python 3 with `pip install faster-whisper numpy pillow`. three.js, Playwright and the font install themselves on first use.

## Inside

- `SKILL.md`: workflow, directing and framing rules
- `engine/`: characters, props, captions and renderer
- `examples/millionaire/shots.js`: a complete 138-second episode to copy scenes from (`millionaire-wallet` is the wallet version)
- `scripts/`: set up an episode, time the voice, check frames, render
