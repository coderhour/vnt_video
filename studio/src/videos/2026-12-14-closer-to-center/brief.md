# Build brief: 2026-12-14-closer-to-center

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-587` (difficulty 5). Answer **7/16** (second choice,
index 1). Variant (same square, rivals = 4 corners + all 4 side midpoints) answer **1/4**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for fractions (`7/16`, `1/2 × 2 × 2`). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-topic (not a twin): `2026-11-12-geometric-probability` (AMC 10 formula video) has a "closer to (0,0) than to (3,4)"
example with one bisector in a square. Keep visuals different: no coordinate axes/tick labels here, no "perpendicular
bisector" wording on screen (say "halfway line"), and use the race/rival framing.
Nearest by wording `2026-11-15-folded-square-corner` is a different problem (folding), same ABCD + midpoint M labels only.

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side length \(4\), center \(O\), and \(M\) is the
midpoint of side \(CD\). A point is chosen at random inside the square. What is the probability that it is closer to \(O\)
than to each of \(A\), \(B\), \(C\), \(D\) and \(M\)?"
Choices (in this order): 3/8, 7/16, 1/2, 9/16, 5/8 (render with `\dfrac`, ≥ 48 px).

Hook pattern: **direct challenge** ("Orla drops a random dot. Can you find the odds the center is closest?"). No
size claim, no method named, no choice ruled out. Orla appears only in the hook; draw her dot as a small orange dot
(`#f59e0b`), no character art needed.

## LETTER COLLISION (hard rule)
Points A, B, C, D (square corners) share letters with the usual A–E choice labels, so the narration NEVER says "choice X":
choices are read by value. On screen the five choice chips show only the fractions, **no A–E labels anywhere**. The reveal
and the trap cards refer to a chip by its value. Point labels on the figure: italic, secondary `#7b61ff` (O and M too).

## Figure (one shared component, used everywhere)
Square side 4 units at **150 px/unit** (600 px). Default placement: left stage, x 180→780, y 150→750 (y down). Maths coords
(y up, A at origin) → screen: `X = 180 + 150·x`, `Y = 750 − 150·y`.
- A(0,0) bottom-left (180,750), B(4,0) bottom-right (780,750), C(4,4) top-right (780,150), D(0,4) top-left (180,150).
- O(2,2) = (480,450): filled dot, primary green `#0cc281` (O is "our" point).
- M(2,4) = (480,150): on the top side, filled violet dot. Rivals (A, B, C, D, M) are drawn as hollow/red-outline dots
  once the race framing starts (asked L1), so "five rivals" is visible.
- Labels outside the square: A below-left, B below-right, C above-right, D above-left, M above (y ≈ 105), O just below-right
  of its dot. All ≥ 48 px.
- Side label "4" under AB only (centered, y ≈ 800). No other lengths before the pause.
- It's a true square (equal sides, right angles): nothing can be "off-scale" here. **Pre-pause rule: no grid, no
  halfway lines, no shading, no midpoints of AB/BC/DA, no distance numbers**: nothing that lets the viewer measure the
  answer region before try1. (verify.py notes this; the answer is a share, so the side 4 can't act as a ruler for it.)

Key shapes (maths coords; convert with the formula above):
- Halfway line O|A: from (2,0) to (0,2) (passes through the midpoints of AB and AD). Similarly O|B: (2,0)–(4,2);
  O|C: (4,2)–(2,4); O|D: (2,4)–(0,2). Corner triangles: A (0,0),(2,0),(0,2); B (4,0),(2,0),(4,2); etc., each area 2.
- Tilted square (O's region vs corners): (2,0),(4,2),(2,4),(0,2), area 8.
- Halfway line O|M: y = 3, full width (0,3)–(4,3).
- Top tip: (1,3),(3,3),(2,4), area 1 (base 2 from x=1 to x=3, height 1).
- **Answer region** (pentagon): (2,0),(4,2),(3,3),(1,3),(0,2), area 7.
- Sol 2 strip: (0,0)–(4,0)–(4,3)–(0,3), area 12. Small corner nicks inside the strip: C's (3,3),(4,3),(4,2); D's
  (1,3),(0,3),(0,2), each area 1/2.
- Variant region: square (1,1),(3,1),(3,3),(1,3), area 4. Variant tips: top (1,3),(3,3),(2,4); right (3,1),(3,3),(4,2);
  bottom (1,1),(3,1),(2,0); left (1,1),(1,3),(0,2).

Colours: O's region success-tinted (`#0cc281` @ 0.25 fill, green outline); regions a rival takes: light grey-violet
@ 0.25; trap cards error red `#ef4343`; correct answer `#21c45d`. Don't stack many transparent layers: when a corner triangle
is "taken", fade it to one flat grey and keep it that way.

## Global rules
- Never show 7/16, a ✓ on the 7/16 chip, the area 7, or the pentagon's "7" before sol1-answer L3. `8 − 1` (no result)
  first appears on sol1-answer L1. The area "8" of the tilted square first appears on sol1-diamond L4; "1" (tip area) on sol1-m L4.
- Never show the variant's answer 1/4, the inner square [1,3]², or the four midpoint tips before variant-answer L2 (tips) /
  L4 (1/4). The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. `\dfrac`, never `\tfrac`.
  Never chain equations (`16 − 8 = 8`, then a separate row `8 − 1 = 7`).
- Answer reveals (sol1-answer L3, variant-answer L4): chime at the END of the line. Countdown ticks quiet.
- Full question card AND the choice row must be on screen by ~8 s (question L1 starts ≈ 5 s: show the full card + choice
  row together at the start of the question scene).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, centered (x 660→1260), with A–D, O, M labelled. Orla's orange dot drops in (small bounce) at
maths (3.1, 1.2) at ~0.5 s; faint dashed lines from it to O, M and the 4 corners pulse once (no lengths). A
"Can you?" pill on "Can you find the odds". Numbers on screen: none (side 4 label may be shown).

### question, 5 lines
Figure slides to the left default placement; the full prompt card (right, x ≈ 860→1860) + the 5 choice chips under it appear
on L1 together. Orla's dot fades out.
- L1: highlight "side length 4" and "center O" in the prompt; pulse O. Numbers: 4.
- L2: highlight "midpoint of side CD"; pulse M. "chosen at random" highlighted.
- L3: highlight "closer to O than to each of A, B, C, D and M"; the five rival dots blink in order A, B, C, D, M.
- L4: choice chips light up one by one as read: 3/8, 7/16, 1/2, 9/16, 5/8 (no letters).
- L5 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
- L1: rival dots turn red-outlined, a label "5 rivals" near the figure; O green with label "us". Numbers: 5, 4 (corners).
- L2: a row "Goal: (area where O wins) ÷ (area of square)". Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt + chips + figure (no lines/shading) still visible.

### sol1-corner (chapter "Solution 1: halfway lines"), 5 lines
Figure enlarged? Keep 150 px/unit, figure left. Right panel for rows.
- L1: dim all rivals except A; a "O vs A" pill.
- L2: draw segment O→A (grey), then a small dot at its middle (1,1).
- L3: draw the line through (1,1) at a right angle to OA, with a right-angle mark at (1,1); extend it to the square's
  sides; label it "halfway line".
- L4: two equal tick-marked dashed segments from a sample point on the line, e.g. (1.5,0.5), to O and to A (same tick
  mark = same length). Then tint O's side faintly green, A's side faintly grey.
- L5: the line's endpoints (2,0) and (0,2) get small dots + a "midpoint" tick on AB and AD. Numbers: 2 (the "two sides").

### sol1-diamond, 4 lines
- L1: corner triangle A fills grey; legs labelled 2 and 2; row `area = 1/2 × 2 × 2 = 2` (`\dfrac12 \times 2 \times 2 = 2`).
- L2: triangles at B, C, D are cut the same way, one after another (draw each halfway line, then fill).
- L3: O's region outlined green: the tilted square through (2,0),(4,2),(2,4),(0,2). Label "tilted square".
- L4: row `16 − 4 × 2 = 8`; the tilted square gets "8" in its middle.

### sol1-m, 4 lines
- L1: M highlighted, others dim; "O vs M" pill.
- L2: vertical bracket O→M labelled 2; the halfway line y = 3 drawn level across the square, a bracket "1" from O up to it.
- L3: the part of the tilted square above y = 3 (the tip) flashes violet, then fades grey ("M's").
- L4: tip labelled: base 2 (from (1,3) to (3,3)), height 1; row `area = 1/2 × 2 × 1 = 1`.

### sol1-answer, 3 lines
- L1: the green pentagon (answer region) pulses; row `8 − 1` (NO "= 7" yet).
- L2: row `probability = ? / 16`: the fraction bar and denominator 16 appear; the numerator stays "?" until L3.
- L3: the row completes `8 − 1 = 7`, numerator fills: big answer `7/16` badge + ✓ on the 7/16 chip (success green).
  Chime at the end of the line. One strong motion beat here.

### sol2 (chapter "Solution 2: start with M"), 6 lines
Fresh figure (no corner lines).
- L1: draw only the y = 3 line.
- L2: the strip below it tints green; brackets 3 (height) and 4 (width); row `3 × 4 = 12`.
- L3: corner triangles A and B cut grey from the strip, legs 2; each labelled area "2" (no sum row yet).
- L4: the two tiny nicks at C (3,3),(4,3),(4,2) and D (1,3),(0,3),(0,2) cut grey, legs 1; each labelled `1/2`.
- L5: row `12 − 4 − 1 = 7` (4 under the big corners, 1 under the small ones); the pentagon outline matches Solution 1's (flash a ghost of it).
- L6: `7/16` again (green), and a small "When? one rival cuts a simple strip" note.

### traps (chapter "Common traps"), 5 lines
Four red trap cards, each with a mini figure (scale ~60 px/unit) + the fraction:
Cards are titled by the fraction only (no choice letters). Only numbers that are spoken:
- L1: card 1/2: mini tilted square, M ignored (M greyed with a ✗); row `8/16` (spoken "eight out of sixteen").
- L2: card 9/16: tilted square + tip added back on top (tip tinted green, wrongly). Only `9/16` (no `8 + 1` row).
- L3: card 3/8: row `3/8 = 6/16`; mini figure = pentagon with the BOTTOM tip (1,1)-(3,1)-(2,0) also removed.
- L4: on that card, a red ✗ under side AB: "no rival here". Nothing new numerically.
- L5: card 5/8: row `5/8 = 10/16`, then a mini tilted square with O's region inside it (no `8/16` row: not spoken).

### variant (chapter "Your turn: a variant"), 3 lines
New card: the square with A–D, O, and four side midpoints (2,0),(4,2),(2,4),(0,2) as red rival dots (no labels needed besides
"midpoint" ticks). Question text: "Same square. Rivals: the 4 corners and all 4 side midpoints. P(closer to O than to all
8)?" No choices.
- L1: "8 rivals" label. L2: the 4 corners blink, then the 4 midpoints blink. L3: question row.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 5 lines
- L1: tilted square appears (green), "8".
- L2: each midpoint's halfway line (y=3, x=3, y=1, x=1 — each one unit in from that side) slices its tip, one after another;
  each tip labelled 1.
- L3: the 4 tips fade grey; a fraction bar with `16` as denominator and a "?" numerator. Do NOT show `8 − 4 = 4` yet
  (it would give the answer before L4).
- L4: `1/4` badge (chime at end of line).
- L5: row `4/16 = 1/4`; the leftover outlined as a plain upright square (1,1)–(3,3), pulse once.

### recap (chapter "Recap"), 2 lines, hold 2.5
- L1: key-idea card: "For each rival: draw the halfway line. Keep your point's side." Small figure with the answer pentagon.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Picture the halfway line. See you soon!" />`
  (spoken line: "Next time you stand between two friends, picture the halfway line. See you soon!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook **"Where Does O Win?"** (96 px, O in violet); the figure big on the right: square with A–D, O
(green), M (violet), Orla's orange dot with dashed lines to O and M. No shading, no halfway lines, no fractions, no answer.

## Title + thumb-hook candidates (picked #1)
1. "Closer to the Center Than 5 Points? | AMC 8 Probability" (55) + "Where Does O Win?"
2. "Center vs 4 Corners and a Midpoint | AMC 8 Probability" (54) + "Who's Closest?"
3. "Can the Center Win? Random Point Odds | AMC 8 Probability" (57) + "Beat 5 Rivals?"
4. "Random Dot, Square of Side 4: Nearest O? | AMC 8 Geometry" (57) + "Five Rivals!"
5. "One Center, Five Rivals: Who's Closest? | AMC 8 Probability" (59) + "Odds O Wins?"
#1 beat #3: it states the exact puzzle (closer to the center than 5 points) in search words ("closer", "center",
"probability"); #3's "Can the Center Win?" is vaguer. Thumb hook shares no word with the title.
