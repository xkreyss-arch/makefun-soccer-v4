# COUNTER — 5v5 soccer where every through ball risks a counter-attack

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v4/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/xkreyss-arch/makefun-soccer-v4/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A complete, original soccer game for the best soccer game bounty ($100 in USDC).

## The game

5v5 open play on a full pitch, 2 minutes real time = 90:00 simulated.
BLU vs RED, yellow keeper, humanoid players, live scoreboard and clock.

**The mechanic: the through ball is a gamble.** Press X / K (or click) to
play a through ball into space ahead of your most advanced runner, down a
thick glowing gold lane. If the lane beats the RED line (2+ defenders left
behind) it is a **SPLIT** — the receiver gets a speed boost and a 1v1 with
the keeper. But if a RED defender stands on the lane, he cuts it out:
**COUNTER!** — RED sprints the other way down a red counter lane, and BLU
players who sprint back drain stamina until they are **GASSED** (slow,
tagged). A through ball can win the game or lose it.

## Controls

- WASD / arrows — move (gold ring = controlled player, auto-switches to the receiver)
- X / K / click — through ball
- SPACE hold — shot power, release — shoot toward the mouse
- SHIFT — sprint (drains stamina; recovers when your team has the ball)
- P — pause, R — restart

## Screenshots

Four different moments of one match: (1) cover — GOAL from a through ball,
BLU 2–1, 34:24; (2) buildup — lane preview behind the RED line, 1–1, 34:12;
(3) the consequence — interception, COUNTER!, a GASSED chaser, 2–1, 67:24;
(4) FULL TIME, BLU 2–1, 90:00, with the match stats.

## Run it

Serve `game/` with any static server and open `game/index.html`
(`?shot=1..4` renders one deterministic screenshot frame).
`node --test tests/` runs the mechanics tests.

## Entry

Built from scratch in a fresh session for this bounty. Entry for the best
soccer game bounty, $100 in USDC.
