# Builder brief: 2026-12-25-two-wait-three-loop

Question `amc_practice_amc10_number_theory_template:c1-887` (AMC 10, level 4).
Prompt: What is the smallest positive integer n for which the decimal for 1/n has exactly two digits before its repeating block, and the shortest repeating block has exactly 3 digits?
Choices A 54 | B 108 | C 135 | D 148 | E 675. Answer **B, 108 = 4 × 27** (1/108 = 0.00 925 925 925…).
Core trick: waiting digits come from 2s and 5s, the block length from the other primes; smallest piece for each job, multiplied.
Variant: exactly 3 waiting digits, shortest block exactly 2 → **88 = 8 × 11** (1/88 = 0.011 36 36…).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. 58 lines. Line refs are L0 = first line of the scene.
Hook pattern: **surprise** (as assigned): the bigger denominator 12 has the shorter loop.
Replace the `CHAPTERS` line in meta.json with the chapter lines from tts.py.
Not a duplicate: `2026-12-21-block-of-three` (smallest n, block of 3, no waiting-digit condition) and `2026-12-24-one-digit-then-loop` (counts n below 100 with one waiting digit) are cousins; this one needs both conditions at once.

Title: "2 Digits Wait, 3 Loop: What's n? | AMC 10 Repeating Decimals" (60 chars). **Thumb hook: "Smallest One?"**
Pairs considered: (1) the chosen one; (2) "Which 1/n Waits, Then Loops? | AMC 10 Repeating Decimals" + "Smallest One?"; (3) "Can You Build This Decimal? | AMC 10 Repeating Decimals" + "Find n"; (4) "1/n = 0.??abcabc…: Find n | AMC 10 Number Theory" + "Late Start?"; (5) "The Decimal That Starts Late | AMC 10 Repeating Decimals" + "What's n?".
(1) beat (2) because its two numbers state the whole puzzle, and the thumb adds the missing word: smallest.

## Global rules
- **Digit strip = the recurring visual.** After "0." one tile per digit: WAITING digit = amber tile, label "waits"; repeating block = green `#0cc281` tiles with an overline over ONE block and a loop arrow. Always end with "…", never round. Same colours everywhere.
- **Factor tiles:** 2s and 5s amber (the waiting job), 3s and 37 (later 11) green (the looping job).
- 108 appears only as a plain choice chip before `sol1-answer` L1. Never highlight choice B, or show the strip 0.00925925…, before then. "4 × 27" only from `sol1-answer` L0.
- 4 is picked at `sol1-wait` L3 and 27 at `sol1-block` L4, not earlier.
- Solution 1 before that uses blank tiles (□) for 1/n: never real digits of 1/108.
- Variant: 8, 11, 88 and the digits 0.01136… only in `variant-answer`, on their lines.
- Maths ≥ 48 px, `\dfrac`, rows end before x ≈ 1880, stage above y ≈ 860. No geometric figure in this video, so nothing is to scale.
- Suggested strip: tiles 110 × 130, gap 14, "0." at x ≈ 300, y ≈ 420.

## Scenes
**intro** (≤ 8 s; figure from frame 0): two strips stacked. Top (y ≈ 300): 1/7 = 0.\overline{142857}…, all six tiles green. Bottom (y ≈ 560): 1/12 = 0.08\overline{3}…. L0: top block glows with counter "6", then bottom 3 glows with counter "1". L1: tiles 0 and 8 turn amber with "waits".

**question**: full question card up from the first frame, wording as in the prompt. L1 underlines "exactly two digits before its repeating block" (amber), L2 underlines "shortest repeating block has exactly 3 digits" (green), L3 lights the chips A–E in turn. L4 (name line): nothing new.

**asked**: blank strip 1/n = 0.[□][□][a][b][c][a][b][c]… L0: two amber blanks labelled "waits", then a, b, c green with a loop arrow. L1: chip "smallest n = ?".

**try1** (pause): question and choices visible, `<Countdown seconds={5}>`.

**sol1-nines** (chapter):
- L0: x = 0.123123123…
- L1: 1000x = 123.123123…, drawn right under x with the decimal points lined up.
- L2: subtract: the tails strike out; 1000x − x = 999x = 123.
- L3: x = 123/999, then the general card "0.\overline{abc} = \dfrac{abc}{999}" (small note: abc = the three-digit block, not a × b × c).

**sol1-slide**:
- L0: blank strip of 1/n; a "× 100" pill; the point hops over the two amber blanks: 100/n = □□.\overline{abc}…
- L1: □□ + abc/999, then joined into one fraction (whole × 999 + block) / 999.
- L2: \dfrac{100}{n} = \dfrac{K}{999}.
- L3: n × K = 100 × 999, then "n divides 100 × 999".

**sol1-tiles**: L0: tiles 2 2 5 5 (amber) drop out of 100. L1: tiles 3 3 3 37 (green) drop out of 999. L2: all eight in one tray (y ≈ 400), an empty box "n = " below. The tray stays on screen through `sol1-answer`.

**sol1-wait**:
- L0: box "at most one 2, one 5": one 2 and one 5 stay lit, the other 2 and 5 dim; all green tiles stay lit.
- L1: "n divides 10 × 999", so 10/n = (whole number)/999: the point hops ONE place and the loop has already begun.
- L2: red cross on "at most 1 waits"; brackets around "2 · 2" and "5 · 5" with "or".
- L3: 2 × 2 = 4, 5 × 5 = 25; 4 is ticked and flies to the n box.

**sol1-block**:
- L0: strip of three green blanks with a "?".
- L1: they fill 7 7 7; note 7/9 = 0.777…. Small on-screen note: "a shorter loop must fit into 3 evenly: only length 1".
- L2: 9 = 3 × 3; one 3 and the 37 dim; row "n divides 100 × 9, so 100/n = K/9: a one-digit loop, or it ends".
- L3: brackets around "3 · 3 · 3" and "37" with "or".
- L4: 3 × 3 × 3 = 27, 27 < 37; 27 is ticked and flies to the n box.

**sol1-answer**: L0: n = 4 × 27. L1: = 108, answer badge **108 · B**, light confetti, chime at the END of the line. L2: strip 1/108 = 0.00\overline{925}…: the two 0s amber, 9 2 5 green, looping during the hold.

**sol2-rule** (chapter): L0: choices in order 54, 108, 135, 148, 675; 54 gets a pointer. L1: one division step: remainder r → 10r ÷ n → digit + next remainder. L2: card "same remainder again → same digits again, from its first appearance".

**sol2-54**: a chain of remainder circles, left to right, with the digit written on each arrow.
- L0: 1 —0→ 10 —1→ 46 —8→ 28 —5→ back to 10. Steps for the side column: 10 = 0·54 + 10; 100 = 1·54 + 46; 460 = 8·54 + 28; 280 = 5·54 + 10.
- L1: circle 1 amber (before the loop), circles 10, 46, 28 green. Strip 1/54 = 0.0\overline{185}….
- L2: 54 struck out in the choices row.

**sol2-108**: same chain.
- L0: 1 —0→ 10 —0→ 100 —9→ 28 —2→ 64 —5→ back to 100. Steps: 10 = 0·108 + 10; 100 = 0·108 + 100; 1000 = 9·108 + 28; 280 = 2·108 + 64; 640 = 5·108 + 100.
- L1: 1 and 10 amber, 100, 28, 64 green; strip 1/108 = 0.00\overline{925}….
- L2: 135, 148, 675 dim with "bigger"; badge **108 · B**.
- L3: two tip cards: "choices given → test, smallest first"; "no choices → build it".

**traps** (chapter): one card per choice, struck red after its line; strip under each.
- L0, A: 54 = 2 × 27; 0.0\overline{185}… ; "waits 1, needs 2".
- L1, C: 135 = 5 × 27; 0.0\overline{074}… ; "waits 1, needs 2".
- L2, D: 148 = 4 × 37; 0.00\overline{675}… ; "fits, but 4 × 27 is smaller".
- L3, E: 675 = 25 × 27; 0.00\overline{148}… ; "fits, but 4 × 27 is smaller".
(The digits 675 in D and 148 in E are correct: 148 × 675 = 99900.)

**variant-q** (chapter): L0: blank strip with three amber blanks and a two-tile green block a b. L1: "smallest n = ?".

**try2** (pause): variant card visible, `<Countdown seconds={5}>`.

**variant-answer**:
- L0: 1000 = 2·2·2·5·5·5 tiles; 2·2·2 = 8 ticked against 5·5·5 = 125.
- L1: 99 = 3 × 3 × 11 tiles.
- L2: the two 3s lit alone give ninths (one-digit loop), red cross; 11 ticked.
- L3: 8 × 11 = 88, strip 1/88 = 0.011\overline{36}…, chime at END of line.
- L4: red card 72 = 8 × 9, strip 1/72 = 0.013\overline{8}…, "loop of 1".

**recap** (chapter): L0: two job cards: amber "2s and 5s → how many wait", green "other primes → how long the loop is". L1: "smallest piece × smallest piece", with 4 × 27 = 108 small. L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`. Check the chapter is ≥ 10 s after TTS.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Smallest One?" at 96 px, "One?" in red. Figure: one very large strip "1/n = 0.[?][?][□][□][□]…": two amber "?" tiles, three green blank tiles under a loop arrow. No digits, no 2s/5s hint, no choices, no 108.
