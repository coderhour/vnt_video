# Build brief: 2026-12-28-five-rising-digits-by-nine

Question `amc_practice_amc10_number_theory_template:c4-080` (level 4). Answer **C = 14** (index 2). Variant (six digits) answer **10**.
Parent: `2026-11-18-multiples-9-increasing` (four digits). App-only repeat, no mp4.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge **"AMC 10-style · Level 4"**, both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "How many five-digit positive integers have digits in strictly increasing order and are divisible by \(9\)?"
Choices: A \(3\), B \(11\), C \(14\), D \(22\), E \(28\).

## What differs from the parent (replace every leftover)
- FIVE digits, not four. The answer is choice **C**, not D. Choices D 22 and E 28 are new; the parent's 12, 15, `1357`, `5589`, `9640` and 24 never appear.
- The four-digit sets (`list18`, `list27`) are the same, but here they are the digits **LEFT OUT**, not the numbers. Draw them as chip rows
  `3 7 8 9` with a "left out" tag, never as a number 3789 and never on a staircase.
- Solution 2 climbs from `12345` (sum 15, add 3) and down from `56789` (sum 35, take 8), so its splits differ from the parent's.
- The variant is six rising digits (no falling digits). No "four or five digits" hook and no tie in the recap.

## Colors
Used digits = blue `#3c83f6`; left-out digits = grey outline chips; left-out sum 18 = green `#0cc281`; left-out sum 27 = purple `#8b5cf6`;
extra / taken steps = amber `#f59f0a`; traps red `#ef4343`; answer `#21c45d`.
A left-out sum of 18 goes with a number of digit sum 27, and the other way round. In Solution 2 give the numbers blue tiles plus a "digit sum" tag; don't reuse green / purple.

## Figures (nothing to measure, no scale traps)
- Staircase of 5 tiles, 130x150 each, pitch 150, centers x = 660, 810, 960, 1110, 1260; every tile's top 40 px higher than the one on its left
  (tops y = 620, 580, 540, 500, 460). Equal steps show order only, not digit size. The variant's 6 tiles: pitch 150, centers x = 585 ... 1335, same 40 px rise.
- Nine-chip strip `1 ... 9`: 110x110, pitch 130, centers x = 440 ... 1480, y = 330. Used chips drop to the staircase, left-out chips stay, outlined.

## Not on screen too early
- 12348 is on screen from frame 0 as an example: never number it "1 of ...".
- The strip with left-out chips: not before sets L2. The words "left out" and 18 / 27 not before `sets`. The chapter pill names the method only from `sets`.
- Total 14 and a tick on C: not before list27 L3 (show `11 + 3 = ?` until the word). No choice chips lit in Solution 1 before that.
- Variant 10: not before variant-answer L4 (show `3 + 7 = ?` first).

## Scenes
- **intro** L0: staircase `1 2 3 4 8`, tag "9 divides it" lands on "nine divides it", a "?" counter beside it.
- **question**: full prompt card. L1 highlight "five-digit", "strictly increasing order", "divisible by 9". L2 choices light up as read.
- **asked**: L0 on a blank 5-step staircase, a repeated tile sits level and greys out; a grey `0` tile slides to the front and is struck. L1 pill "digit sum is a multiple of 9 <-> number is a multiple of 9".
- **try1**: countdown, card and choices visible.
- **sets**: L0 loose tiles `6 3 9 1 8`. L1 they sort onto the staircase as `1 3 6 8 9`; pill "1 set -> 1 number". L2 the nine-chip strip: `2 4 5 7` outlined "left out".
  L3 `1 + 2 + ... + 9 = 45`, then `sum of our 5 = 45 - (sum of the 4 left out)`. L4 45 tagged "multiple of 9", then the left-out part tagged "must be a multiple of 9".
  L5 `1 + 2 + 3 + 4 = 10`, `6 + 7 + 8 + 9 = 30`. L6 number line 10 to 30, ticks at 18 (green) and 27 (purple).
- **list18**: parent's table with header "LEFT OUT, sum 18", rows by biggest digit. L1 row 9: 126, 135, 234. L2 row 8: 127, 136, 145, 235. L3 row 7: 146, 236, 245. L4 row 6: 345.
  L5 `5 + 4 + 3 + 2 = 14`, whole equation struck, "too small". L6 row counts `3 + 4 + 3 + 1 = 11`.
- **list27**: header "LEFT OUT, sum 27". L0 `8 + 7 + 6 + 5 = 26` struck. L1 a locked 9 and "others add to 18": `8 7 3`, `8 6 4`, `7 6 5`. L2 chip rows `3 7 8 9`, `4 6 8 9`, `5 6 7 9`. L3 `11 + 3 = 14`, choice C green.
- **bottom**: L0 staircase `12345`, tag "sum 15". L1 staircase `56789`, tag "sum 35"; number line 15 to 35 with ticks 18 and 27. L2 `18 - 15 = 3`, three amber blocks.
  L3 rule tag "extras never shrink, left to right". L4 three small staircases with their amber blocks: 12348 (0,0,0,0,3), 12357 (0,0,0,1,2), 12456 (0,0,1,1,1).
- **top**: L0 `35 - 27 = 8`, staircase `56789`. L1 rule tag "losses never grow, left to right". L2 the 5 drops to 1: "at most 4". L3 losses (4,2,2,0,0): 56789 -> **14589**.
  L4 chips `4+4`, `4+3+1`, `4+2+2`, `3+3+2`. L5 `4+2+1+1`, `3+3+1+1`, `3+2+2+1`, `2+2+2+2`. L6 `4+1+1+1+1`, `3+2+1+1+1`, `2+2+2+1+1`. L7 `4 + 4 + 3 = 11`, `11 + 3 = 14`.
  L8 both ends (`12345`, `56789`) glow: "near an end = few splits".
- **traps**: L0 card A, only the purple group lit. L1 card B, only the green group lit. L2 card D `11 + 11 = 22`, second 11 struck, "27 has 3". L3 card E, `0 1 2 6 9` with the 0 in front in red.
  L4 the 0 falls off, leaving `1269` ("4 digits"); `14 + 14 = 28`. The 14 fakes are the four-digit rising multiples of 9.
- **variant**: 6-tile staircase `1 2 3 4 8 9`, question card. **try2**: countdown, card visible.
- **variant-answer**: L0 strip with 3 chips outlined "left out". L1 `1 + 2 + 3 = 6`, `7 + 8 + 9 = 24`. L2 ticks 9 and 18; chip rows 126, 135, 234, "3 sets".
  L3 all seven rows 189, 279, 369, 378, 459, 468, 567, "7 sets" (the voice names the first two and the last). L4 `3 + 7 = 10`.
- **recap**: L0 "1 set -> 1 number". L1 the nine-chip strip splits into 5 used and 4 left out. L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 3: only left-out sum 27 · B 11: only left-out sum 18 · D 22: 11 + 11, as if both sums had 11 sets · E 28: zero allowed in front, 14 four-digit numbers sneak in.

## Thumb
Chip "AMC 10 Practice", hook **"Count the Staircases"** ("Staircases" red). Figure: the 5-tile staircase `1 2 3 4 8`, with two faded blank staircases behind it. No left-out chips, no 14.

## As built
Solution 1 L2 copies the used digits onto a small staircase while the strip keeps them blue; bottom L1 shows both staircases side by side with a 15..35 number line; top L4-L7 keep three chip rows of splits (purple); traps E lifts the 0 off a row of 5 tiles; recap L0 shows the set chip 6 3 9 1 8 turning into the staircase 13689. Unknown results show `= ?` until spoken (`Reveal`).

After review: the card and choices fade in on the intro's "how many"; both pauses show the example staircase; sets L5 uses grey left-out chips; list27 L0 greys the 26 sum (no strike).
