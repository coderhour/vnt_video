# Build brief: 2026-11-12-trapezoid-area

**AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`, read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Models to match: `2026-11-11-pythagorean-theorem`, `2026-11-11-triangle-area`
(the sibling: same conventions for base/height). No `question_id`: `meta.json` already has `"contest": "AMC 8"`,
`"formula": "amc8-trapezoid"` (add the chapter list from `tts.py` into the description, after the 3rd line, before the footer).
Badge (top right, Explainer `badge` prop): `AMC 8 Core Formula`. `narration.json` and `verify.py` are the contract: do not
change maths or meaning (reword only for TTS, and list it). Line numbers below are 1-based within each scene.
83 lines, ≈ 8.3 min at 6 s/line.

## Colours (one per variable, whole video, figure AND KaTeX)
- bottom base **b₁** = amber `C.amber` #f59f0a (also the parallelogram's base **b**, and every base used as b₁: 7, 11, 20, 14)
- top base **b₂** = teal #14b8a6 (3, 5, 8, 6)
- height **h** = violet `C.violet` #7b61ff, always DASHED with a small right-angle mark at its foot (as in triangle-area)
- area **A** and outlines of "the made shape" (the parallelogram from two copies, the rectangle) = primary green `C.primary` #0cc281
- shape tints (not variables): original piece = blue #3c83f6 (14 % fill), copy / moved piece = pink #e0559b (14 % fill),
  third piece = slate #64748b (14 % fill). Each piece keeps its own outline in its own colour while it moves.
- legs / slanted sides: plain ink; when called out as "not the height" they turn grey with a tag.
- traps red `C.red` #ef4343, correct answers success green `C.green` #21c45d.
KaTeX formula: `{\color{#0cc281}A} = \dfrac12\,({\color{#f59f0a}b_1} + {\color{#14b8a6}b_2})\,{\color{#7b61ff}h}` and
`{\color{#0cc281}A} = {\color{#f59f0a}b}\,{\color{#7b61ff}h}` (always `\dfrac`, digits ≥ 48 px). Spoken "b one" = `b_1`.

## Figure 1: the trapezoid T (intro, names, formula, check, proof2, proof3, traps L5–L6, tips L4, summary, thumb). Maths coords, y up
T = (0,0) (7,0) (5,4) (2,4): bottom base b₁ = 7 from (0,0) to (7,0), top base b₂ = 3 from (2,4) to (5,4), height 4.
Left leg (0,0)–(2,4), right leg (7,0)–(5,4) (deliberately not isosceles, so it looks general). Scale ~90 px/unit.
Height drawn at x = 3.5 (dashed violet from (3.5,4) to (3.5,0), right-angle mark at the foot), unless stated otherwise.

**intro** (no letters, no numbers):
- frame 0: T is on screen (blue), centred-left at ~90 px/unit. L1 "Make a copy": a pink copy appears ON T (same place,
  slightly offset glow), "turn it upside down": the copy turns 180° about (6,2) (midpoint of the right leg) over ~40 frames
  (a single rigid rotation; tween it, it never passes through a wrong shape) and lands at (12,4) (5,4) (7,0) (10,0);
  "snap together": the union outline (0,0) (10,0) (12,4) (2,4) flashes green, small "snap" pop. Pan/scale the stage so
  the 12-wide result fits (≈ 1080 px).
- L2: title card "Trapezoid Area" (≥ 96 px) above the figure; the figure stays. Small sub-title "and parallelogram".

**names**: back to T alone (pink copy fades out).
- L1 the two parallel sides glow: bottom amber with label `b_1`, top teal with label `b_2`; small parallel arrow-marks (">")
  on both. L2 dashed violet height at x = 3.5, label `h`, right-angle marks at BOTH ends (it meets both bases).
- L3 the two legs flash ink, tag "legs"; a red ✗ tag "slanted leg ≠ h" next to the left leg.

**formula**: L1 build `A = ½ (b₁ + b₂) h` term by term at ≥ 96 px on the left half, each term glowing with its figure part
(`b₁` amber bottom, `b₂` teal top, `h` violet). L2 three small word chips under it in order: "add the bases" → "take half"
→ "× height".

**check**: L1 labels on T change: `b_1` → `7`, `b_2` → `3`, `h` → `4`. L2 rows one at a time, on the words:
`3 + 7 = 10` → `10 \div 2 = 5` → `5 \times 4 = 20` → `A = 20` (green check).

## Figure 2: the parallelogram Q (para, proof1, traps L4, summary). Maths coords
Q = (0,0) (9,0) (12,4) (3,4): base 9 (amber), slanted sides (0,0)–(3,4) and (9,0)–(12,4), each 5 (3-4-5), height 4.
Scale ~80 px/unit (12 × 4 → 960 × 320).
- **para** L1 Q draws (ink outline, pale fill), parallel marks: single ">" on top and bottom, double ">>" on the two slanted sides.
  L2 base glows amber `b`, dashed violet height from (3,4) down to (3,0) `h`, right-angle mark; the left slanted side gets
  a grey tag "not h". Row `A = b\,h` (coloured). L3 labels: `9` on the base, `4` on the height (no number on the slanted side: its `5`
  first appears in traps L4); row `9 \times 4 = 36`.

## Proof (proof1, proof2, proof3) — THE key visual, build it exactly. Letters only on the figures, never numbers.

**proof1 (parallelogram → rectangle).** Figure 2's Q, labels `b` (base) and `h` only (remove 9, 4, 5).
- L1 Q alone, base `b` amber.
- L2 dashed violet height from the top-left corner (3,4) to (3,0), right-angle mark. The left-end triangle
  (0,0) (3,0) (3,4) tints pink (own pink outline); the rest of Q stays blue.
- L3 the pink triangle slides by a PURE TRANSLATION (+9, 0) (~40 frames) to (9,0) (12,0) (12,4), filling the gap at the
  right end. While it slides, the two slanted sides (0,0)–(3,4) and (9,0)–(12,4) glow with matching ">>" marks (they're
  parallel and equal — that's why it fits). When it lands, the triangle's slanted side sits exactly on (9,0)–(12,4): flash.
- L4 the green rectangle outline (3,0)–(12,4) draws, labels `b` on its bottom (from (3,0) to (12,0)) and `h` on its left
  side. Row (top of right panel, keep it) `\text{parallelogram} = b\,h` ✓.

**proof2 (two trapezoids → parallelogram).** Figure 1's T (blue), labels `b_1`, `b_2`, `h`. Scale ~85 px/unit; T at left.
- L1 the right leg (7,0)–(5,4) glows ("right side"); a pink copy appears on T (outline offset glow), then turns half a turn (180°) about the midpoint of the right leg,
  M = (6,2), over ~45 frames. Mark M with a small dot first. Vertex map (verify.py): (0,0)→(12,4), (7,0)→(5,4),
  (5,4)→(7,0), (2,4)→(10,0). Final copy = (7,0) (10,0) (12,4) (5,4). The copy's labels turn with it: its `b_1` (amber)
  ends on TOP from (5,4) to (12,4); its `b_2` (teal) ends on the BOTTOM from (7,0) to (10,0).
- L2 the shared leg (7,0)–(5,4) flashes in both colours at once (blue + pink side by side, then merged), tag "no gap".
- L3 the bottom line y = 0 from (0,0) to (10,0) and the top line y = 4 from (2,4) to (12,4) each glow as one straight
  line; `h` double arrow (violet) on the far left between the lines.
- L4 bottom labels read `b_1` (0→7, amber) + `b_2` (7→10, teal); top labels `b_2` (2→5, teal) + `b_1` (5→12, amber).
  Brace under the bottom: `b_1 + b_2`, brace over the top: `b_1 + b_2`. Green outline of the union (0,0) (10,0) (12,4) (2,4)
  draws, pill "parallelogram!".
- L5 row 2 under row 1: `\text{parallelogram} = (b_1 + b_2)\,h`.
- L6 the pink copy fades to a 25 % ghost; the blue T pulses; row 3: `\text{trapezoid} = \dfrac12\,(b_1 + b_2)\,h` —
  big, strong motion beat (shotcraft reveal), soft chime at the END of the line. Hold 1 s.

**proof3 (second way: a diagonal).** T again (blue), alone, at the same place.
- L1 the diagonal from (2,4) to (7,0) draws (ink).
- L2 triangle t1 = (0,0) (7,0) (2,4) tints blue, its base `b_1` amber on the bottom, dashed violet height from (2,4) to (2,0);
  triangle t2 = (2,4) (5,4) (7,0) tints pink, its base `b_2` teal on top, dashed violet height from (7,0) UP to (7,4) —
  that foot is past the end of b₂, so draw the top line extended dashed from (5,4) to (7,4) (the "height lands outside"
  case, same look as the sibling video). Both heights labelled `h`.
- L3 rows: `\dfrac12\,b_1 h + \dfrac12\,b_2 h` then `= \dfrac12\,(b_1 + b_2)\,h` ✓ (each its own row).
- L4 small side-by-side card: [two trapezoids → parallelogram] and [parallelogram → rectangle] mini figures with arrows,
  caption "half a parallelogram · a rectangle in disguise". Hold 1.5 s.

## Figure 3: Ex 1 right trapezoid (ex1, ex1-solve, traps L1–L3, tips L3). Maths coords
E1 = (0,0) (11,0) (5,8) (0,8). Bottom 11 (amber, b₁), top (0,8)–(5,8) = 5 (teal, b₂), left side (0,0)–(0,8) = 8 is vertical
(it IS the height: draw it violet SOLID-and-dashed overlay with right-angle marks at (0,0) and (0,8)), slanted side
(11,0)–(5,8) = 10 (ink). Scale ~45 px/unit (495 × 360). No choices (none spoken).
- ex1 L1 E1 draws, labels `5` (top), `11` (bottom), `8` (left). L2 label `10` on the slanted side, "?" inside.
- ex1-solve L1 row `A = \dfrac12\,(b_1 + b_2)\,h` (coloured). L2 the 11 glows amber, the 5 teal, the left side violet
  with both right-angle marks pulsing; row `\dfrac12\,(5 + 11) \times 8`. L3 the 10 side greys out, tag "not the height".
  L4 rows `5 + 11 = 16`, `16 \div 2 = 8`. L5 row `8 \times 8 = 64`, answer chip `A = 64` (success green, chime at END of line).
  Do not show 64 before L5.

## Figure 4: Ex 2 isosceles trapezoid (ex2, try2, ex2-solve). Bank c1-338 has no figure — draw with these coords
A = (0,0), B = (20,0), C = (14,8), D = (6,8). Bottom AB = 20 (amber), top DC = 8 (teal), legs AD = BC = 10. Scale ~40 px/unit
(800 × 320). Matching tick marks on the two legs (equal). Do NOT draw the figure's height or label the legs before solve.
Leak rules: no `10` on the legs before ex2-solve L3, no `6` before L5, no `8` as a height before L8, no `112` before L10.
- ex2 L1 trapezoid draws, labels `8` (top) and `20` (bottom). L2 tick marks on both legs, pill "isosceles: legs equal",
  pill "perimeter 48", "?" inside. L3 chips A–E: `56`, `84`, `112`, `140`, `224`.
- try2: pause card (`<Countdown seconds={5}>`), figure + chips stay.
- ex2-solve L1 row `A = \dfrac12\,(8 + 20)\,h`, `h` violet with a "?" next to it. L2 row `48 - 8 - 20 = 20`, both legs
  glow, tag "both legs". L3 row `20 \div 2 = 10`, labels `10` on both legs.
  L4 dashed violet heights from D down to (6,0) and from C down to (14,0), right-angle marks; the rectangle (6,0)–(14,8) under the top
  outlines faintly and the middle bottom piece (6,0)–(14,0) glows teal, label `8` (matches the top). L5 the two end pieces (0,0)–(6,0) and (14,0)–(20,0) glow, the equal-leg ticks pulse; row `20 - 8 = 12`,
  `12 \div 2 = 6`, labels `6` and `6`. L6 left end triangle A (0,0), (6,0), D (6,8) tints blue; labels `6`, `h`, `10`
  (10 green as hypotenuse), right-angle mark at (6,0). Rows on the right panel, one per line, never skip:
  L7 `6^2 + h^2 = 10^2` then `36 + h^2 = 100`. L8 `h^2 = 100 - 36 = 64` then `h = 8`; the `h` label becomes `8`.
  L9 rows `8 + 20 = 28`, `28 \div 2 = 14`. L10 `14 \times 8 = 112` — answer reveal, chip 112 green, chime at END of line.
  L11 chips 224 (`28 \times 8`, "no half") and 56 (`112 \div 2`, "halved twice") grey. L12 chips 140 (`14 \times 10`, the
  leg flashes red "not ⟂") and 84 (`14 \times 6`, the end piece flashes red) grey. L13 pill "height missing? drop it → right triangle".

## Figure 5: Ex 3 perpendicular diagonals (ex3, try3, ex3-solve1, ex3-solve2). Bank c1-352 has a figure — redraw with these coords
A = (0,0), B = (14,0), C = (10,10), D = (4,10). AB = 14 bottom (amber), DC = 6 top (teal). Diagonals AC (slope 1) and BD
(slope −1) cross at P = (7,7) at a right angle. M = (7,0) (middle of AB), N = (7,10) (middle of DC). Mirror line x = 7.
Scale ~42 px/unit (588 × 420). Corner labels A B C D (A bottom-left, B bottom-right, C top-right, D top-left).
Leak rules: no 45° before ex3-solve1 L3, no `7` before L4, no `3` before ex3-solve2 L2, no `10` (height) before L3,
no `100` before L4.
- ex3 L1 trapezoid draws with labels `14`, `6`, A B C D, equal-leg tick marks. L2 diagonals draw, right-angle mark at
  their crossing (no P label yet), "?" inside. L3 chips A–E: `50`, `60`, `100`, `140`, `200`.
- try3: pause card.
- ex3-solve1 L1 label P at (7,7); row `A = \dfrac12\,(14 + 6)\,h`, `h` with "?". L2 dashed thin ink mirror line x = 7 from
  (7,−0.5) to (7,10.5) (draw it ink/grey, NOT violet: it's a mirror, the height comes later); the left half flashes, a
  mirror-flip shimmer to the right half; PA and PB get equal tick marks (double ticks, not the legs' single ticks).
  L3 triangle APB tints blue; right-angle mark at P pulses; the angles at A and B get matching arcs, then both labels `45°`.
  L4 dashed violet segment from P down to M, right-angle mark at M, label M; AM glows amber, row `14 \div 2 = 7`, label `7`
  on AM. L5 triangle AMP outlined (slate), its angles labelled 90° at M, 45° at A, then 45° at P appears. L6 PM and AM get
  the same tick mark; label `7` on PM.
- ex3-solve2 L1 triangle DPC tints pink, right-angle mark at P (vertical angle), PD and PC equal ticks.
  L2 dashed violet from P up to N, label N, row `6 \div 2 = 3`, label `3` on PN. L3 the full height M→N glows violet,
  row `h = 7 + 3 = 10`, label `10` beside the figure. L4 rows `14 + 6 = 20`, `20 \div 2 = 10`, `10 \times 10 = 100` —
  answer reveal (THE strong motion beat of the video: shotcraft reveal card), chip 100 green, chime at END of line.
  L5 chips 200 (`20 \times 10`, "no half") and 50 (`100 \div 2`, "halved twice") grey. L6 chips 140 (`14 \times 10`) and
  60 (`6 \times 10`) grey, tag "one base only". L7 card: `h = \dfrac{b_1 + b_2}{2}` with the small figure and its condition
  "isosceles + diagonals ⟂" (both conditions written; the voice says "this kind of trapezoid").

## Traps (traps)
- L1 Figure 3 (E1 with 5, 11, 8, 10). L2 red row `16 \times 8 = 128` ✗; a pink copy of E1 (turned half a turn about the
  middle of the slanted side, (8,4): vertices map (x,y) → (16−x, 8−y)) appears dashed beside it; together they make the 16 × 8
  rectangle (0,0)–(16,8), tag "two trapezoids". L3 the 10 side glows red, red row `\dfrac12 \times 16 \times 10 = 80` ✗.
- L4 Figure 2 (Q with 9 and 4; the label `5` appears on the left slanted side on "five"): the slanted side glows red,
  red row `9 \times 5 = 45` ✗, then the dashed height 4 glows violet with a green ✓ (no `= 36` row: 36 isn't said here).
- L5 Figure 1's T turned a quarter turn: vertices (0,0) (0,7) (−4,5) (−4,2) (bases now VERTICAL: x = 0 from y 0..7 is b₁,
  x = −4 from y 2..5 is b₂). Its two vertical sides glow amber/teal with ">" parallel marks; tag "bases = the parallel pair".
  L6 dashed violet height horizontal from (−4,3.5) to (0,3.5), right-angle marks, label `h`; pill "h = distance between them".

## Pro tips (tips)
- L1 T with letters: the top base (2,4)–(5,4) shrinks to the point (3.5,4) (both ends slide inward ~40 frames; the shape
  stays a valid trapezoid → triangle). Row `\dfrac12\,(b + 0)\,h = \dfrac12\,bh` ✓, label "triangle".
- L2 T morphs to a parallelogram: top (2,4)–(5,4) stretches to (2,4)–(9,4) (b₂ = b₁ = 7, teal now as long as amber).
  Row `\dfrac12\,(b + b)\,h = \dfrac12 \cdot 2b \cdot h = bh` ✓.
- L3 row `b_1 + b_2 = \dfrac{2A}{h}` (coloured), small Figure 3 icon. No numbers (none spoken).
- L4 T with the midline from (1,2) to (6,2) (green, the middles of the two legs, each with a midpoint tick), label
  `\dfrac{b_1 + b_2}{2}`; row `A = \text{midline} \times h`.

## Summary
Formula card (screenshot frame, clean): `A = \dfrac12\,(b_1 + b_2)\,h` big with T (labels b₁, b₂, h) beside it, and below
it `A = b\,h` with a small Q. Two short lines: "bases = the parallel sides", "h meets them at 90°". L4 the proof card mini
(two trapezoids → parallelogram → rectangle). L5 three mini reminders: "Right trapezoid: straight", "Missing height: drop it",
"Crossing diagonals: 45°". Last line = `<SignOff start={at(scene, 5, 0.6)} text="Go hunt some trapezoids!" />`
(line 6, 0-based index 5; start late so the card is visible first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why` / `½(b₁+b₂)h?` (b₁ amber, b₂ teal, h violet, 96 px — it must fit the
560 px column; if it doesn't, use `Trapezoid` / `area: why ½?`). Figure big: the proof2 result — blue T (0,0) (7,0) (5,4) (2,4)
plus pink copy (7,0) (10,0) (12,4) (5,4), green union outline, dashed violet h, labels b₁/b₂ on the bottom. No numbers,
never an example's answer.

## Short (`short/narration.json`, 1080 × 1920, see math-short + math-formula "## Short")
Chip `AMC 8 · Core Formula`. Frame 0 figure = the Thumb figure (T + pink copy forming the parallelogram) with
`A = ½ (b₁ + b₂) h` big above it; the last frame returns to exactly that figure in the same place (clean loop).
- hook (~3 s): "AMC eight formula! Why is a trapezoid's area one half, times b one plus b two, times h?" — formula + figure
  from frame 0; `½`, `b₁ + b₂`, `h` pulse on their words.
- proof (15–18 s, re-laid out big, ~110 px/unit, something changes every 2–3 s): T alone → pink copy turns half a turn
  about (6,2) and lands → bottom/top braces `b₁ + b₂` → row `(b₁ + b₂) h` = parallelogram → pink fades, row `½ (b₁ + b₂) h`
  lands big → quick proof1: a parallelogram's end triangle slides (+9, 0) into a rectangle, tag "b × h".
- use (~8 s, Ex 1, Figure 3): E1 with 5, 11, 8, 10; 10 greys "not h"; rows `½ (5 + 11) × 8` → `8 × 8`; answer chip `64`
  on the word "sixty-four" (riser + chime).
- reveal (~5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" back to the frame-0 figure +
  formula, `<CtaPill start={at(scene, 0)} />`.
Short meta is already in `meta.json` (`short` block, no Example 2/3 answer in it).

## Examples (sources, all re-solved in verify.py)
- Ex 1: own (right trapezoid 5, 11, height 8, slanted side 10), answer 64, no choices.
- Ex 2: bank `amc_practice_amc8_geometry_template:c1-338` (d3), answer 112; choices unchanged (56/84/112/140/224, every
  wrong one explained in ex2-solve L11–L12).
- Ex 3: bank `amc_practice_amc8_geometry_template:c1-352` (d4), answer 100; choices unchanged (50/60/100/140/200,
  explained in ex3-solve2 L5–L6).
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-trapezoid-area <sec>` (step 7).
