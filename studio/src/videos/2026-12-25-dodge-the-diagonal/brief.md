# Builder brief: 2026-12-25-dodge-the-diagonal

Question `amc_practice_amc10_counting_template:c1-310` (AMC 10, level 4, no bank figure).
Prompt: A path goes from \((0,0)\) to \((6,6)\). Each step moves \(1\) unit right or \(1\) unit up. How many such paths touch the line \(y = x\) only at their two endpoints?
Choices A 42 | **B 84** | C 132 | D 264 | E 924. Answer **84 (B)**. Variant ((0,0) to (7,3), touching y = x only at the start): **48**.
Core trick: a no-touch lattice path is stuck on one side of y = x; count strictly below (42), double.
Contract: `narration.json` (59 lines; `caption_digits: true` + `captions` overrides, whose keys must equal the line text) and `verify.py` (asserts every number and example path below). Do not change the maths.
App-first (`"mp4": "pending"`): do NOT render an mp4. Replace the `CHAPTERS` line in `videos/<slug>/meta.json` after step 4.
Hook pattern: **which is bigger / guess first** (dodge vs bump; paid off in `traps` L5–L6: 840 vs 84, ten to one). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />` (`at` counts lines from 0; L1 below = first line).

Not a duplicate, but close relatives (code bases for grid + table; do not copy their maths): `2026-11-19-paths-under-diagonal` (5×5, touching allowed, the reflecting line is one step above the diagonal), `2026-11-30-one-touch-diagonal` (exactly one touch, cut into pieces), `2026-12-24-both-teams-led` (visits both sides, total minus misses). Here the forbidden line and the mirror are y = x itself, and the touch count is zero.

## Figure (one component for the whole video)
Lattice dots (x, y), 0 ≤ x, y ≤ 6, **y UP**, equal units of about 105 px (630 × 630), grid on the left, bottom row at about y = 810 px, whole stage above y ≈ 860. Panel on the right, rows ending before x ≈ 1880.
Light grey unit streets. Dashed dark line y = x from (0,0) to (6,6), labelled "y = x". Endpoints (0,0) and (6,6): filled dark dots with coordinate labels; they are allowed touches, never red. The 5 dots (1,1)…(5,5) are the "no-touch" dots (hollow; red ring when hit).
Below the line (x > y): faint green `#0cc281` tint, paths green. Above: faint purple `#7b61ff` tint, paths purple. Red only for touches / traps.
Paths always advance dot to dot, never a diagonal tween. The only exception is a mirror flip, which rotates a whole finished piece about the line y = x.

Example paths (R right, U up):
- GOOD `RRURRUURURUU`: (0,0)(1,0)(2,0)(2,1)(3,1)(4,1)(4,2)(4,3)(5,3)(5,4)(6,4)(6,5)(6,6). Strictly below.
- MIRROR of GOOD: swap x and y in every point (`UURUURRURURR`). Strictly above.
- BAD `RRURUURRRUUU`: (0,0)(1,0)(2,0)(2,1)(3,1)(3,2)(3,3)(4,3)(5,3)(6,3)(6,4)(6,5)(6,6). Touches only (3,3); never crosses.
- MID (bad middle) from (1,0), `RUUURRRURU`: (1,0)(2,0)(2,1)(2,2)(2,3)(3,3)(4,3)(5,3)(5,4)(6,4)(6,5). First touch (2,2), a later touch (3,3).
- TWIN = MID with the part before (2,2) flipped, `URRURRRURU` from (0,1): (0,1)(0,2)(1,2)(2,2), then the same as MID.

## Never show early
- **84** (and a highlight on choice B) only as an unmarked choice until `sol1-answer` L2, at the word. **42** not before `sol1-fill` L4 (except as an unmarked choice). In L4 show "14 + 28 = ?" first.
- **840** and "10 to 1" only in `traps` L5 / L6. The intro shows no counts.
- **252** not before `sol2-middle` L6 (L4–L5 show the fraction with "= ?"); **210** not before `sol2-count` L2.
- Variant: column x = 7 stays empty until `variant-sol` L3; **48** only at the word in L4. Before that no hint about doubling beyond the spoken line.
- Every table number appears on its word, never a whole row at once. Never extend the table to x = 7 inside Solution 1.

## Scenes
**intro**: grid and line on screen from frame 0. L1 GOOD already drawn at frame 0, tagged "dodges"; BAD draws beside it on a second small grid, (3,3) flashes red, tagged "bumps". L2 two pills "Dodge" and "Bump" with "?" between, then "Guess now!".

**question**: grid left with the line; full prompt card right from L1 (fully up by about 8–10 s from the video start). L1 (0,0) and (6,6) pulse. L2 arrows "→ 1 unit", "↑ 1 unit". L3 the line pulses, "only at their two endpoints" is highlighted in the card and the two end dots ring. L4 choice row A–E, each pulses on its number. L5 small name moment, no wordmark.

**asked**: L1 GOOD drawn step by step, end dots ringed green, ✓. L2 BAD drawn, (3,3) ringed red, "touch at (3, 3)", ✕; hold so it is visible that the path stays below. L3 the five dots (1,1)…(5,5) turn into red hollow rings, "no touches in between".

**try1**: `<Countdown seconds={5}>`, question and choices visible, plain grid.

**sol1-side**: L1 step (0,0) → (1,0), green side tints in, "below the line". L2 a walker at (3,2): its two next steps are (4,2) and (3,3); (3,3) ringed "on the line", and only from there a ghost step up to (3,4) "above". L3 the ghost step gets ✕; GOOD draws, "stuck below". L4 GOOD flips over y = x into MIRROR (purple), "stays above"; keep both on screen. L5 panel: "below × 2".

**sol1-rule**: big grid with the table. Number tags on dots, digits ≥ 48 px (scale the grid up or put white tags on the dots). L1 empty tags on the 21 dots with x > y, y ≤ 5. L2 mini rule: arrows into (4,2) from (3,2) and (4,1), "left + below", no numbers yet. L3 line dots and the dots above become grey "0" / blocked (including (0,0) as a start dot with no number). L4 "1" lands on (1,0), then 1s run along to (6,0).

**sol1-fill**: rows bottom up; show each sum beside the dot as it is spoken.
| y | x = 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| 5 | | | | | | 42 |
| 4 | | | | | 14 | 42 |
| 3 | | | | 5 | 14 | 28 |
| 2 | | | 2 | 5 | 9 | 14 |
| 1 | | 1 | 2 | 3 | 4 | 5 |
| 0 | 1 | 1 | 1 | 1 | 1 | 1 |
L1 y = 1: (2,1) = 0 + 1 = 1, then 1 + 1 = 2, 2 + 1 = 3, 3 + 1 = 4, 4 + 1 = 5. L2 y = 2: copy 2, 2 + 3 = 5, 5 + 4 = 9, 9 + 5 = 14. L3 y = 3: copy 5, 5 + 9 = 14, 14 + 14 = 28. L4 y = 4: copy 14, 14 + 28 = 42. L5 y = 5: (6,5) copies 42. "Copy" = an arrow from the dot below, with the blocked left dot's 0.

**sol1-answer**: L1 arrow (6,5) → (6,6), panel "below: 42". L2 the table flips over the line in purple, "above: 42", then "42 × 2 = 84", badge "B · 84", chime at line end (the one strong beat).

**sol2-middle**: table gone, plain grid. L1 title "below paths first". L2 fixed steps (0,0) → (1,0) and (6,5) → (6,6) drawn thick and locked. L3 (1,0) and (6,5) labelled; ten empty step boxes, "5 × →, 5 × ↑". L4 numerator `10\cdot9\cdot8\cdot7\cdot6`, one factor per number. L5 denominator `5\cdot4\cdot3\cdot2\cdot1`, "same 5 picks, other order". L6 `\dfrac{10\cdot9\cdot8\cdot7\cdot6}{5\cdot4\cdot3\cdot2\cdot1} = 252`; MID draws, its touches (2,2), (3,3) ring red.

**sol2-flip**: L1 MID in green up to (2,2), grey after; (2,2) ringed "first touch", (3,3) only a small mark. L2 the piece (1,0)(2,0)(2,1)(2,2) flips over y = x to (0,1)(0,2)(1,2)(2,2), purple; the rest does not move; (0,1) labelled. L3 (0,1) tagged "above", (6,5) tagged "below"; TWIN runs from start to finish. L4 TWIN's crossing at (2,2) rings; its first piece flips back to MID. L5 two columns joined by ↔: "bad middles from (1, 0)" and "all paths from (0, 1)", both ending at (6, 5).

**sol2-count**: L1 "(0,1) → (6,5): 6 × →, 4 × ↑". L2 `\dfrac{10\cdot9\cdot8\cdot7}{4\cdot3\cdot2\cdot1} = 210`. L3 "252 − 210 = 42", then "42 × 2 = 84", chime at line end. L4 two small cards: "small grid: table", "big grid: mirror".

**traps**: red cards, one per line, with a mini figure each. L1 A "42 = below only" (MIRROR greyed out as missing). L2 C "132 = below, touching allowed" (BAD inside). L3 D "132 × 2 = 264, touches still in" (BAD and its mirror). L4 E "924 = every path". L5 the intro pills return: "924 − 84 = 840", "Bump: 840", "Dodge: 84". L6 a bar pair with lengths exactly 10 : 1.

**variant**: NEW grid x 0–7, y 0–3 (unit about 120 px), y = x drawn from (0,0) to (3,3), finish (7,3). Card: "A path goes from (0,0) to (7,3), each step 1 right or 1 up. How many paths touch the line y = x only at the starting point?" L2 (0,0) ringed as the allowed touch, (1,1), (2,2), (3,3) as red hollow rings. L3 (7,3) pulses. No tints yet.
**try2**: `<Countdown seconds={5}>`, grid and card visible.
**variant-sol**: L1 a purple walker (0,0)(0,1)(0,2)(1,2)(2,2): touch at (2,2) ringed, ✕; (7,3) tagged "below". L2 first step right locked, green tint, "× 2" struck out. L3 the Solution 1 table rows y = 0–3 return for x ≤ 6; new column x = 7: 1, then 5 + 1 = 6. L4 14 + 6 = 20, 28 + 20 = 48; badge "48", chime at line end.

**recap**: L1 GOOD, "stuck on one side". L2 two mini grids: 6 × 6 "both sides reach it → × 2", 7 × 3 "one side only". L3 SignOff.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook at 96 px: **"Think it's 42?"** with 42 in red. Figure big on the right: 6 × 6 grid, thick dashed y = x, GOOD drawn thick in green below it, end dots marked. No table numbers, no 84, no mirror path (that would give the doubling away).

## Title + thumb pairs considered
1. "Dodge the Diagonal: How Many Ways? | AMC 10 Grid Paths" + "Think it's 42?" (chosen: a clear challenge in 34 characters, and the thumb adds the trap without giving the method away)
2. "Never Touch y = x: How Many Paths? | AMC 10 Counting" + "Think it's 42?" (runner-up: exact, but a formula in the hook is colder)
3. "Dodge or Bump: Which Wins? | AMC 10 Grid Paths" + "Not 50–50!" (does not say what is being counted)
4. "924 Paths: How Many Dodge the Line? | AMC 10 Counting" + "Not 42!" (too close to the existing "924 Grid Paths, One Narrow Lane")
5. "Stuck Below the Line? | AMC 10 Counting" + "Count One Side" (gives the method away)
Query test: "AMC 10 lattice paths", "grid paths not touching diagonal", "reflection trick counting": all in the title or the first description lines.
