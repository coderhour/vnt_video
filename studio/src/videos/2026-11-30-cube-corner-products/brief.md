# Build brief: 2026-11-30-cube-corner-products

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-093` (difficulty 5). Answer **190**
(second choice, index 1, "Choice B"). Variant (numbers 2 through 9, same rule) answer **310**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS and
list every reworded line). `caption_digits` is on, plus a `captions` map. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "The numbers \(1\) through \(8\) are placed at the eight vertices of a cube,
one number at each vertex. For each of the \(12\) edges, the two numbers at its ends are multiplied. What is the smallest
possible sum of the \(12\) products?" Choices (in order): 184, 190, 196, 200, 204 (lettered A–E). No figure in the bank:
draw the cube yourself (below).

Hook pattern: **real-world setup** (a cube-shaped climbing frame, corners tagged 1 to 8, each bar scores a product).
Sign-off: "Keep that pencil moving!" (`<SignOff ... text="Keep that pencil moving!" />` on recap L3).
Title: "Numbers 1–8 on a Cube: How Low Can It Go? | AMC 10 Algebra". Thumb hook: **"Smallest Edge Sum?"**
(shares no word with the title).

## Global rules
- Question card + choice row on screen by ~8 s: both appear at question L1 ("Hi, I'm Vantee."); L5 highlights each chip as said.
- Never show 190 (or a ✓ on chip B, or "48 + 49 + 48 + 45", or "260 − 70") before sol1-total L6. Never show 310,
  420 − 110 or 110 before variant-answer L3/L4/L5 as listed below. Before the pause (intro → try1) show NO numbers on the
  cube corners except in the intro tags (see intro) and no purple/orange colouring.
- Shown == said: every number spoken is on screen during its line, and no extra numbers.
- Reveal lines: sol1-total L6 ("One hundred ninety!") and variant-answer L5 ("Three hundred ten!") are their own lines;
  chime at the END of each; chip B turns green with ✓ on sol1-total L6 (the one strong motion beat).
- Trap cards red `#ef4343`; correct green `#21c45d`. Numbers ≥ 48 px, KaTeX ≥ 56 px.
- **Two corner colours** (the checkerboard): purple `#7b61ff` (holds the small numbers 1–4) and orange `#f59e0b`
  (holds 5–8). Corner = filled disc Ø 64 px with the number in white bold 44–48 px (use ≥ 48 px if it fits; disc Ø 72).
  Uncoloured corners (before sol1-split L3): white disc with 3 px `#333` border, dark number.
- Never use letters P/Q/B/W as variables on screen (B collides with choice B). Write "purple total", "orange total" in words.

## Shared visual: `Cube` component (oblique drawing; checked)
Corners (x,y,z) ∈ {0,1}³. Front face (z = 0) is a 340 px square; the back face is shifted (+170, −130).
Default placement (cube on the left of the stage):

| corner | screen (px) | role | number in the worked layout | colour |
|---|---|---|---|---|
| (0,0,0) | (220, 720) | front bottom-left | 1 | purple |
| (1,0,0) | (560, 720) | front bottom-right | 8 | orange |
| (1,1,0) | (560, 380) | front top-right | 2 | purple |
| (0,1,0) | (220, 380) | front top-left | 7 | orange |
| (0,0,1) | (390, 590) | back bottom-left (HIDDEN) | 6 | orange |
| (1,0,1) | (730, 590) | back bottom-right | 3 | purple |
| (1,1,1) | (730, 250) | back top-right | 5 | orange |
| (0,1,1) | (390, 250) | back top-left | 4 | purple |

(screen y = 720 − 340·y − 130·z, x = 220 + 340·x + 170·z.)
Edges = corners differing in one coordinate (12). The three edges at the hidden corner (0,0,1) are dashed
(`#9aa3ab`, 4 px, dash 12/10); the other nine solid `#333` 5 px. The hidden corner's disc is drawn at 70 % opacity.
This layout is verify.py's `lab` and gives exactly 190: 8 touches 1,2,3; 7 touches 1,2,4; 6 touches 1,3,4; 5 touches 2,3,4.
Opposite corners (space diagonals, the pairs 1–5, 2–6, 3–7, 4–8):
1–5 (220,720)→(730,250); 2–6 (560,380)→(390,590); 3–7 (730,590)→(220,380); 4–8 (390,250)→(560,720).
They all cross at the cube's centre (475, 485); draw them only when named (dashed, 4 px, the colour of the highlight).
Off-scale check: an oblique cube can't mislead lengths here (no lengths are used); keep the back offset so no corner disc
overlaps another and no space diagonal passes through a third corner's disc (checked with the coordinates above).
Edge-score label (when shown): small white pill on the edge midpoint with "8×1 = 8" style text, ≥ 40 px; show at most
3 at a time so they never overlap.
Right panel for maths: x 860–1860, rows of KaTeX, one idea per row.

## Scenes
**intro** (L1–L2, ≤ 8 s). Frame 0: the cube (as above, but corners as uncoloured discs, no numbers) drawn as a
"climbing frame": edges 10 px rounded caps, colour `#5b6770` (metal bars). L1: on "eight corners" corners pulse in
turn (fast, 0.5 s total); on "twelve bars" bars flash in turn; small counters "8 corners" / "12 bars" top-right
(x ≈ 1300). L2: corners get tags 1–8 in a SCRAMBLED (non-optimal) order, e.g. (0,0,0)=5, (1,0,0)=8, (1,1,0)=7,
(0,1,0)=1, (0,0,1)=2, (1,0,1)=4, (1,1,1)=3, (0,1,1)=6 (sum 227 — do NOT show it); one bar 8–7 glows with a pill
"8 × 7 = 56" and a "?" total badge. No other numbers.

**question** (L1–L5). Cube shrinks to the left (scale 0.8, keep tags off: plain discs), question card (bank prompt,
KaTeX) right panel x 860–1860, y 140–600; choice chips 184 · 190 · 196 · 200 · 204 at y ≈ 690. All at L1.
L3: one edge flashes with its two end discs. L4: all 12 edges flash once. L5: chips highlight in turn.

**asked** (L1–L2). L1: on the cube, one corner gets "?" then one edge pill "a × b". L2: a running "Total = ?" badge;
the goal pill "smallest total" (primary `#0cc281`).

**try1** pause card, `hold: 5`, `<Countdown seconds={5}>`, the question card still visible.

**sol1-split** (L1–L6). Cube full size left. L1: two adjacent corners labelled 8 and 7, their edge red with pill
"8 × 7 = 56". L2: labels 5,6,7,8 appear as a set at the right "5 6 7 8: never touch?". L3: checkerboard colouring
sweeps: purple corners (0,0,0),(1,1,0),(1,0,1),(0,1,1); orange the other four; each edge briefly shows it joins purple
to orange. L4: draw the purple tetrahedron's links faintly (the 6 purple–purple pairs are face diagonals, dashed purple,
NOT edges) with a caption pill "no purple–purple edge". Remove them at the end of L4. L5: numbers drop in: 1,2,3,4 on
purple (positions per table), 5,6,7,8 on orange (positions per table). L6: every edge gets a small/big check; pill
"small × big only".

**sol1-skip** (L1–L6). L1: highlight corner 8 (1,0,0); its 3 edges to 1, 2, 3 glow. L2: the space diagonal 8→4
(560,720)→(390,250) dashed; corner 4 gets the label "opposite". L3: quickly repeat for corner 5: edges to 2,3,4 and
the dashed diagonal to 1. L4: right panel row "skipped product = saved". L5: row "8 skips 4: saves 8 × 4 = 32".
L6: three more rows "7 skips 3", "6 skips 2", "5 skips 1"; show the four dashed diagonals on the cube with matching
pairs 4–8, 3–7, 2–6, 1–5.

**sol1-total** (L1–L6). Right panel rows, one per line: L1 "8 × (1 + 2 + 3) = 8 × 6 = 48" with the 3 edges at 8
glowing; L2 "7 × (1 + 2 + 4) = 7 × 7 = 49"; L3 "6 × (1 + 3 + 4) = 6 × 8 = 48" (corner 6 is the hidden one: its dashed
edges glow); L4 "5 × (2 + 3 + 4) = 5 × 9 = 45". L5 "48 + 49 + 48 + 45 =" (no result). L6: "190" big green + chip B ✓
+ chime at line end. Each big number's 3 edges are DIFFERENT, so all 12 edges are counted once: after L4 show
"12 edges" tick.

**sol2-formula** (L1–L4). Cube small at the left (scale 0.6, x ≤ 640). L1: two total badges: "purple total" and
"orange total" with a × between. L2: a 4 × 4 table, rows = purple 1,2,3,4, columns = orange 5,6,7,8, cells fill with
the 16 products (5 6 7 8 / 10 12 14 16 / 15 18 21 24 / 20 24 28 32), cell ≥ 48 px. L3: the 12 off-diagonal cells
outline green "edges"; the 4 diagonal cells (5, 12, 21, 32) outline orange "opposite corners", and the 4 dashed
space diagonals light on the small cube. L4: formula row: "edge sum = purple total × orange total − opposite products".

**sol2-best** (L1–L10). L1: row "purple + orange = 36"; small sketch "far apart → smaller product" (e.g. a tiny note
"10 × 26 vs 18 × 18" is NOT said: don't show it). Just the row and the words "far apart". L2: "1 + 2 + 3 + 4 = 10",
"orange = 26". L3: "10 × 26 = 260". L4: "pair big with big" with the pairs 1–5, 2–6, 3–7, 4–8 as linked chips.
L5: "5 + 12 + 21 + 32 = 70". L6: "260 − 70 = 190" (green). L7: new mini-row "purple: 1, 2, 3, 5" (orange 4, 6, 7, 8).
L8: "11 × 25 = 275", "275 − 77 = 198" in red with "worse". L9: pill "every other split: 198 or more". L10: tip card
"messy sum of products → one big product".

**traps** (L1–L7, chapter "Common traps"). Trap cards red, one per wrong choice, each with its chip:
- L1–L3 **D 200**: cube with 8 opposite 1 (show the 4 pairs as chips: 1–8, 2–7, 3–6, 4–5); row
  "8 + 14 + 18 + 20 = 60", "260 − 60 = 200" ✗. L3: "skip 8 × 1 saves 8" vs "skip 8 × 4 saves 32".
- L4 **A 184**: "5 + 12 + 27 + 32 = 76" with 27 struck red ("3 × 7 ≠ 27"), "260 − 76 = 184" ✗.
- L5 **C 196**: "5 + 6 + 21 + 32 = 64" with 6 struck ("2 × 6 ≠ 6"), "260 − 64 = 196" ✗.
- L6 **E 204**: "5 + 12 + 7 + 32 = 56" with 7 struck ("3 × 7 ≠ 7"), "260 − 56 = 204" ✗.
- L7: green check row "5 + 12 + 21 + 32 = 70".

**variant** (L1–L2). Fresh cube, uncoloured discs, chips "2 3 4 5 6 7 8 9" floating above. L2: "smallest sum = ?".
**try2** pause card `hold: 5`, `<Countdown seconds={5}>`, the variant card visible.

**variant-answer** (L1–L5). Cube with 2,3,4,5 on purple and 6,7,8,9 on orange (same positions as 1→2, 2→3, 3→4,
4→5, 5→6, 6→7, 7→8, 8→9). L1: "2 + 3 + 4 + 5 = 14", "orange = 30". L2: "14 × 30 = 420". L3: "12 + 21 + 32 + 45 = 110"
(pairs 2–6, 3–7, 4–8, 5–9 dashed diagonals). L4: "420 − 110 =". L5: "310" green, chime at line end.

**recap** (L1–L3). L1: checkerboard cube (purple/orange, no numbers). L2: card "edge sum = big product − opposite
corners" + "make the totals lopsided". L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb` export on `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Smallest Edge Sum?" at 96 px. Figure: the cube big on the right (scale ~1.4), corners as
discs with "?" except two adjacent corners showing 8 and 7 with their edge glowing red and a pill "8 × 7?". No other
numbers, no 190, no purple/orange split (that's the method), no choice row.
