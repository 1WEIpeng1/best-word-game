# Letterforge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1WEIpeng1/best-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/1WEIpeng1/best-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

You are a smith at the letterforge. From a rack of seven letters, forge real words
before the forge cools — 120 seconds on the clock. Every word you forge feeds the
fire: chain words without a miss and the HEAT rises, multiplying your points. Words
that use the round's GOLD letter pay double on that letter. Once a round you may
transmute the whole rack into fresh letters.

## How to play

- Click tiles or type letters — build a word of 3 letters or more
- Enter or the FORGE button — forge the word; its letters melt away, fresh ones drop in
- Backspace — take a letter back; the CLEAR button empties the tray
- S — shuffle the rack; T — transmute it once per round
- P — pause; M — mute; Space — start / play again

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only: `game/index.html` opens in desktop Chrome and plays with no
network request. All art is drawn in code and all sound is synthesised with
WebAudio; there are no asset files to fetch. The dictionary is a hand-written list
of common English words in `game/src/words.js`.

## Entry

- Owner: 1WEIpeng1
- Competition: u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
- License: MIT

## Files

- `game/src/config.js` — tuning numbers and colours
- `game/src/random.js` — seeded random numbers
- `game/src/words.js` — the dictionary, letter values, rack dealing
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — synthesised sound effects
- `game/src/world.js` — the forge: rack, scoring, heat, clock, words forged
- `game/src/render.js` — canvas drawing, HUD and screens
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot and the game loop
- `main.ts` — the hand-in program (copies `game/` and `screenshots/`, writes `dossier.json`)
