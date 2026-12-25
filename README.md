# Clay World Shorts

A skill for Claude that turns a voiceover into a finished, animated 9:16 Short: tiny clay planets, clay people, falling money and word-timed captions. Everything is drawn in code, so no footage or image model is needed.

![Sample frames](assets/preview.jpg)

## Install

Claude Code:

```
git clone https://github.com/Rayus223/clay-world-shorts ~/.claude/skills/clay-world-shorts
```

Then send Claude your voiceover and say: *"Make a clay world Short from this voiceover."*

Claude app: download this repo as a ZIP and add it as a skill in Claude's settings.

## Needs

Node.js 18+, ffmpeg, and Python 3 with `pip install faster-whisper numpy pillow`. three.js, Playwright and the font install themselves on first use.

## Inside

- `SKILL.md`: workflow, directing and framing rules
- `engine/`: characters, props, captions and renderer
- `examples/millionaire/shots.js`: a complete 138-second episode to copy scenes from
- `scripts/`: set up an episode, time the voice, check frames, render
