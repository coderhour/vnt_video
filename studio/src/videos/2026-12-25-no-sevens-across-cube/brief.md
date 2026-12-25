# Builder brief: 2026-12-25-no-sevens-across-cube

Question `amc_practice_amc10_counting_template:c5-069` (AMC 10, level 4).
Prompt (on-screen text, exact): "The numbers 1 to 6 are written on the faces of a cube, one on each face. Two cubes count as the same if one can be turned to look like the other. How many different cubes have no two opposite faces with numbers adding to 7?"
Choices A 8, B 12, C 16, D 18, E 30. **Answer 16 (C)**. Variant (no two opposite faces add to 6): **20**.
Core trick: count pairings into opposite faces that avoid {1,6}, {2,5}, {3,4} (8 of 15), then × 2 for mirror-image cubes.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace the `CHAPTERS` line in meta.json with the tts.py chapter lines.
`verify.py` (brute force over all 720 fillings and 24 turns) asserts every number and list below. 56 lines. Captions are in `captions`; if you reword a line, change its key too.
Hook pattern: **trap-first** (as assigned; choice A). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Not duplicates: `2026-11-30-five-couples-split` (people, no cube step), `2026-11-17-cube-two-of-each-color` (paint, repeated colors).

Title: "Opposite Faces Can't Add to 7 | AMC 10 Counting". **Thumb hook: "Think It's 8?"**
Pairs considered: (1) chosen; (2) "How Many Dice With No 7s Across? | AMC 10 Counting" / "Think It's 30?"; (3) "Number a Cube 1 to 6, With One Rule | AMC 10 Counting" / "Spot the Twin"
(gives away the mirror step); (4) "Break Every Die's Rule of 7 | AMC 10 Counting" / "How Many Cubes?"; (5) "Same Cube or New Cube? | AMC 10 Counting" / "Turn It!".
(1) beat (2): it states the whole rule in 29 characters, and the thumb names the main trap.

Line refs are `scene[line]`, 0-based. Screen px on 1920×1080, y down.

## Global rules
- Colours: the pair with 1 purple `#7b61ff`, the pair with 3 green `#0cc281`, the last pair blue `#3b82f6`. Red `#ef4343` only for a bad pair (sum 7; sum 6 in the variant), crosses and traps.
- Digits stay upright on every face. No pips: digits only. Digits ≥ 60 px on faces, ≥ 48 px elsewhere. Stage above y = 860.
- **Never show 16 as the answer (or C highlighted) before the END of `sol1-answer[1]`.** The plain choice row is fine.
- **Never show a second, mirrored cube, the words "mirror" or "twin", or "× 2" before `sol1-build[4]`.**
- **Never show the count 8 of pairings before `sol1-list[2]`** (intro and choices excepted); 7 bad pairings only on `sol2-bad[5]`; 20 only at the end of `variant-answer[5]`.
- In the intro and question, never draw a finished numbered cube that breaks or passes the rule with a tick or cross.

## Reused figure 1: the cube
Reuse the projected 3D cube `CubeG` / `matAt` (camera 30° / 22°, up-right-front) from `2026-12-15-turn-the-painted-cube/Composition.tsx`: we see top, front and right.
Put a digit on each visible face. The three hidden faces get a round chip (r 38, digit 52 px) outside the cube, on a line from that face's centre along its normal `n`:
bottom at 1.95·n, left at 1.95·n, **back at 3.2·n** (at the original 1.95 the back chip would lie on top of the right face). Dashed line inside the outline, solid outside. Small tags "bottom", "left", "back".
- Single cube: centre (560, 470), s = 150. Two cubes: centres (500, 460) and (1380, 460), s = 125.
- **Cube P**: top 1, bottom 2, front 3, back 5, **left 4, right 6**. **Cube Q**: the same with **left 6, right 4**. They are different cubes (checked).

## Reused figure 2: a pairing card
White rounded card, about 330×120, holding three dominoes "1–2", "3–5", "4–6" (two digits joined by a short bar, 52 px). A domino means "across from". Never write a pairing as a number like 12.

## Scenes
**intro** (≤ 8 s). Frame 0: a big cube, single position but centred at x = 960, with "?" on its faces, turning slowly by quarter turns.
- [0]: big "8" beside it, then a red cross on it. [1]: under the 8, the tag "8 of what?".

**question**: the FULL question card (text and choice row) is up from [0], small "?" cube beside it.
- [0] highlight "one on each face"; [1] highlight "can be turned", the cube makes one quarter turn; [2] highlight "no two opposite faces … adding to 7"; [3] choices light up as read.

**asked**
- [0] no change. [1] the cube: top and bottom glow with an arrow straight through; then front/back and left/right glow in turn.
- [2] three dominoes in red: "1–6", "2–5", "3–4", each with its sum "1 + 6 = 7", "2 + 5 = 7", "3 + 4 = 7" and a red cross.
- [3] tag "turning is free"; a tile "4" upright and a tile "4" lying sideways with "=" between them.

**try1** (pause): question + choices + `<Countdown seconds={5}>`.

**sol1-pairs** (chapter "Solution 1: Pair Up the Faces"): flat work, no cube except a small one in the corner.
- [0] six loose number tiles 1–6 in a row; an arrow between two blank tiles, tag "across".
- [1] tile 1 goes left; 6 gets a red cross; lines run from 1 to 2, 3, 4, 5; tag "4 choices".
- [2] domino 1–2 locks (purple); tiles 3, 4, 5, 6 stay loose.
- [3] a red bar between 3 and 4 with a cross; then two branches: "3–5, 4–6" and "3–6, 4–5", each with a green tick; tag "2 ways".

**sol1-list**
- [0] four columns headed 1–2, 1–3, 1–4, 1–5 (purple). Under each, the four leftovers with the whole bad pair in red: 3 4 (left 3 4 5 6), 2 5 (left 2 4 5 6), 2 5 (left 2 3 5 6), 3 4 (left 2 3 4 6).
- [1] each column's leftovers become two cards, column by column:
  1–2: 3–5 4–6 / 3–6 4–5 · 1–3: 2–4 5–6 / 2–6 4–5 · 1–4: 2–3 5–6 / 2–6 3–5 · 1–5: 2–3 4–6 / 2–4 3–6.
- [2] `4 × 2 = 8 pairings` under the grid. [3] the 8 pulses, tag "pairings, not cubes yet".

**sol1-build**: the card 1–2, 3–5, 4–6 stays at the top right.
- [0] its dominoes light up in turn beside a blank cube.
- [1] the cube tips so that 1 lands on top; chip 2 on the bottom. [2] the cube spins about the up-down axis until 3 is in front; chip 5 at the back. Left and right stay "?" the whole time.
- [3] a lock icon on the cube, faces 1 and 3 ringed.
- [4] the cube splits into two copies: cube P, then cube Q (4 and 6 fly to left/right, then right/left). Tag "2 ways".
- [5] a vertical dashed mirror line at x = 940 between them, a left and a right glove below, tag "mirror images". Then Q makes one quarter spin and spins back: 3 leaves the front, so it doesn't match. Don't morph P into Q.

**sol1-answer**
- [0] the 8 cards in a grid, each one sprouting two small cube icons (no digits on the icons).
- [1] `8 × 2 = 16`, answer chip **16 · C**, light confetti, chime at the END of the line.

**sol2-all** (chapter "Solution 2: Toss the Bad Ones")
- [0] a heap of blank pairing cards; a bin on the right labelled "adds to 7". No counts yet.
- [1] tile 1 with lines to 2, 3, 4, 5, 6: "5". [2] example: 1–4 locked, left 2, 3, 5, 6; tile 2 with lines to 3, 5, 6: "3"; then the last two join: "1".
- [3] `5 × 3 = 15 pairings`.

**sol2-bad**: three columns, three cards each, the bad domino in red. The shared card is the top card of every column, but don't mark it before [2].
- [0] column "1–6": (1–6, 2–5, 3–4), (1–6, 2–3, 4–5), (1–6, 2–4, 3–5); "3". In this column only 1–6 is red for now.
- [1] column "2–5": (1–6, 2–5, 3–4), (2–5, 1–3, 4–6), (2–5, 1–4, 3–6); "3". Column "3–4": (1–6, 2–5, 3–4), (3–4, 1–2, 5–6), (3–4, 1–5, 2–6); "3".
- [2] "3 + 3 + 3 = 9?" with the "?" in red; the three top cards glow amber: the same card.
- [3] an ordinary cube with 1 on top / 6 bottom, 2 front / 5 back, 3 right / 4 left next to it, tag "a normal die".
- [4] small row: `1 + 2 + 3 + 4 + 5 + 6 = 21`, then `21 − 7 − 7 = 7`.
- [5] the three amber cards slide into ONE card in the middle; under the columns "2", "2", "2" and under the shared card "1": `2 + 2 + 2 + 1 = 7`.

**sol2-total**
- [0] `15 − 7 = 8`, then `8 × 2 = 16`, green tick, "It matches!".
- [1] two tags: "Pair up: list the good ones" vs "Toss: list the bad ones"; "7 bad < 8 good".

**traps** (chapter): one card per choice, each with its sum; red header.
- [0] A: `8 pairings`, one card icon and two cube icons, "× 2 forgotten". [1] E: `15 × 2 = 30`, tag "no rule".
- [2] B: `15 − 9 = 6`, `6 × 2 = 12`. [3] the all-7s card (1–6, 2–5, 3–4) tossed into the bin three times, counter ×3 in red, "only once!".
- [4] D: `15 − 6 = 9`, `9 × 2 = 18`; the all-7s card is still on the "good" pile, in red. (6 = the bad pairings with just one pair that adds to 7.)

**variant** (chapter): blank cube, the rule card; the "7" flips to "6" on [0]; [1] "How many different cubes?". **try2**: same card + `<Countdown seconds={5}>`.

**variant-answer**
- [0] red dominoes 1–5 and 2–4 with `1 + 5 = 6`, `2 + 4 = 6`.
- [1] column "1–5": (1–5, 2–4, 3–6), (1–5, 2–3, 4–6), (1–5, 2–6, 3–4); "3".
- [2] column "2–4": (1–5, 2–4, 3–6), (2–4, 1–3, 5–6), (2–4, 1–6, 3–5); "3"; the shared card glows amber in both and merges into one.
- [3] `2 + 2 + 1 = 5 bad`. [4] `15 − 5 = 10 pairings`, with a small reminder "15 = all pairings".
- [5] `10 × 2 = 20 cubes`, chime at the END of the line.

**recap** (chapter): [0] card 1–2, 3–5, 4–6 with an arrow to cubes P and Q; [1] the mirror line between P and Q glows, tag "mirror twin?"; [2] SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's 8?" at 96 px with "8?" in red. Figure: one big cube with top 1, front 3 and right "?" (digits ≥ 110 px), purple / green / white faces.
No hidden-face chips, no second cube, no 16, no choice row.
