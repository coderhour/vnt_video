# Build brief: 2026-11-11-triangle-area

**AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`, read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model to match: `2026-11-11-pythagorean-theorem`. No `question_id`:
`meta.json` gets `"contest": "AMC 8"`, `"formula": "amc8-triangle-area"`. Badge (top right, Explainer `badge` prop):
`AMC 8 Core Formula`. `narration.json` and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list it). Line numbers below are 1-based within each scene.

## Colours (one per variable, whole video, figure AND KaTeX)
- base **b** = amber `C.amber` #f59f0a (every base that is used as "the base", incl. 12 in Ex 1, AB / BC in Ex 3, 4 in trap 3)
- height **h** = violet `C.violet` #7b61ff, always drawn DASHED with a small right-angle mark at its foot
- extra piece **e** (proof3, trap 3) = teal #14b8a6, dashed (it's an extension of the base line, not part of the base)
- area **A** and the "b × h rectangle" outline = primary green `C.primary` #0cc281
- shape tints (not variables): shape 1 = blue #3c83f6 (14 % fill), shape 2 = pink #e0559b (14 % fill), shape 3 =
  slate #64748b (14 % fill). Each piece keeps its own outline in its own colour.
- traps red `C.red`, correct answers success green `C.green`.
KaTeX formula: `{\color{#0cc281}A} = \dfrac{1}{2}\,{\color{#f59f0a}b}\,{\color{#7b61ff}h}` (always `\dfrac`, digits ≥ 48 px).
Spoken "one half b h" = on screen `\dfrac12 bh`.

## Figure 1: the hook pair (intro, names, formula, check, proof4, tips L1). Maths coords, y up.
Base A = (0,0), B = (6,0). Parallel lines y = 0 and y = 4, both drawn from x = −2 to x = 15 (thin ink).
- ordinary triangle ABP, P = (3,4): blue (shape 1)
- slanted triangle ABQ, Q = (13,4): pink (shape 2)
Scale ~75 px/unit (17 × 4 units → 1275 × 300 px), centred, stage above y ≈ 860. Both triangles share the base AB, so
they overlap near AB: draw ABQ first, ABP on top; keep both outlines visible. NO letters, numbers, b or h in the intro.
- **intro L1**: from frame 0 both parallel lines and both triangles are on screen (they may draw in during the first
  ~15 frames, but something is visible at frame 0). On "same base" the base AB pulses; on "parallel lines" the two lines
  pulse; on "Guess now!" a big "?" and two chips "blue?" / "pink?" (coloured swatches, no words needed). L2: title card
  "Triangle Area" (≥ 96 px) above the figure; the figure stays.
- **names** ABQ fades to a 25 % ghost (keep it; it returns in proof4). L1 AB glows amber, label `b` under it. L2 dashed
  violet height from P (3,4) to (3,0), label `h`. L3 right-angle mark at (3,0) pulses, label "90°".
- **formula** L1 `A = ½ b h` built term by term at ≥ 96 px (left half): `A`, `=`, `½`, `b`, `h`; `b` and `h` glow
  together with their figure parts.
- **check** L1 label `b` → `6`, `h` → `4`. L2 rows `6 × 4 = 24` → `24 ÷ 2 = 12` → `A = 12`. (The number 12 is only for
  ABP; never put a number on ABQ in this video.) L3 three small triangles in a row with their dashed heights and a ✓
  each: a right triangle (height = a side), a pointy (acute) one (height inside), a leaning (obtuse) one (height outside,
  base line extended dashed teal). Labels "right", "pointy", "leaning".

## Figure 2: the proof (proof1–proof4) — THE key visual, build it exactly
Scale ~90 px/unit, figure on the left/centre, KaTeX rows in a right panel. Only letters b, h, e on the figures, never numbers.

**proof1 (right triangle).** Rectangle R = (0,0)–(6,4), green outline. T1 = (0,0) (6,0) (0,4) (right angle at the origin),
blue. T2 = (6,0) (6,4) (0,4), pink. Diagonal from (6,0) to (0,4).
- L1 T1 alone, right-angle mark at (0,0), labels `b` (bottom, amber) and `h` (left side, violet; here the height IS a side,
  draw that side violet).
- L2 the rectangle outline draws around it (green), the diagonal flashes, T2 appears pink.
- L3 a copy of T1 turns HALF A TURN (180°) about the rectangle's centre (3,2) and lands exactly on T2 (~35 frames).
  Check: (0,0)→(6,4), (6,0)→(0,4), (0,4)→(6,0) = T2. When it lands, both outlines flash together, "same size" tag.
- L4 row `\text{right triangle} = \dfrac12\,bh` (keep it at the top of the right panel).

**proof2 (any triangle, height inside).** Same rectangle (0,0)–(6,4). Triangle (0,0) (6,0) (2,4), foot H = (2,0).
- L1 the triangle (ink outline, pale fill), base `b` amber; the dashed violet height drops from (2,4) to H, right-angle mark.
- L2 the height line extends as a thin line through the whole rectangle (x = 2), splitting it into a left rectangle
  (0,0)–(2,4) and a right rectangle (2,0)–(6,4). The two inside pieces tint: left right triangle (0,0) (2,0) (2,4) blue,
  right right triangle (2,0) (6,0) (2,4) pink. Green rectangle outline around the whole 6 × 4.
- L3 the same move as proof1, one piece at a time (~35 frames each): a copy of the blue piece turns half a turn about
  (1,2) onto the outside piece (0,0) (0,4) (2,4); then a copy of the pink piece turns half a turn about (4,2) onto
  (6,0) (6,4) (2,4). Each copy keeps its own tint and outline. Now the rectangle shows blue, blue, pink, pink.
- L4 row `\text{any triangle} = \dfrac12\,bh` under row 1 (green check).

**proof3 (top corner leans past the base, height outside).** Scale ~90 px/unit. A = (0,0), B = (4,0), T = (6,3),
foot H = (6,0) (outside AB). Our triangle ABT blue.
- L1 triangle ABT, base `b` amber on AB; the dashed violet height from T drops to (6,0), which is past B: show the empty
  gap B→H with a small "?" until L2.
- L2 the base line extends from B to H, dashed teal, label `e`.
- L3 the big right triangle (0,0) (6,0) (6,3) outlines in slate (shape 3); the small right triangle (4,0) (6,0) (6,3)
  tints pink. Our blue triangle ABT = slate big minus pink small (they share side B T).
- L4 row `\text{big} = \dfrac12\,(b+e)\,h`.
- L5 row `= \dfrac12\,bh + \dfrac12\,eh` (its own row, under L4's).
- L6 row `\text{small} = \dfrac12\,eh`; the pink piece glows.
- L7 the pink piece slides away to the right by a pure translation (+3, 0) and fades; row
  `\dfrac12\,bh + \dfrac12\,eh - \dfrac12\,eh = \dfrac12\,bh` with the two `\dfrac12 eh` struck through (cancel), green check.
  Pill "every triangle".

**proof4 (slide the top corner).** Back to Figure 1 (A (0,0), B (6,0), lines y = 0 and y = 4), ABP blue, ABQ as a ghost.
Label `b` on AB; a fixed violet double arrow `h` between the two lines at x = −1 (the gap between the lines).
- L1 P slides along y = 4 from (3,4) to (13,4) (~60 frames, pure translation of the top vertex; the blue triangle follows).
  The dashed height follows P straight down; once P passes x = 6 the foot is outside AB and the base line past B shows
  dashed teal (the proof3 case). No numbers on screen.
- L2 `b` glows, then the `h` arrow glows.
- L3 the blue triangle now covers the pink ghost ABQ exactly: both flash, badge "same area" with `=`; the answer to the
  hook: "It's a tie!" (strong motion beat, soft chime at the END of the line).
- L4 small card: a triangle inside its b × h rectangle with caption `A = \dfrac12 \times b \times h` and "half the
  rectangle". Hold 1.5 s.

## Figure 3: Ex 1 right triangle (ex1, ex1-solve, traps L1–L4)
Right angle R = (0,0), leg up to (0,9), leg right to (12,0), hypotenuse from (0,9) to (12,0). Scale ~45 px/unit
(540 × 405). Labels: `9` (left leg), `12` (bottom leg), `15` (hypotenuse), right-angle mark at R. No choices (none spoken).
- ex1 L1 triangle draws with its three labels.
- ex1-solve L1 row `A = \dfrac12\,b\,h` (coloured). L2 bottom leg glows amber ("base 12"), left leg glows violet ("height
  9"), right-angle mark pulses. L3 the 15 side greys out, tag "not a height". L4 dashed green 12 × 9 rectangle
  (0,0)–(12,9) behind the triangle; rows `\dfrac12 \times 12 \times 9` and `12 \times 9 = 108`. L5 `108 \div 2 = 54`, then
  answer chip `A = 54` (success green, chime at END of line). Do not show 54 before L5.

## Figure 4: Ex 2 box minus corners (ex2, try2, ex2-solve). Bank figure exists (c1-289) — redraw with these coords
A = (0,0), B = (12,0), C = (12,8), D = (0,8) (A bottom-left, counter-clockwise). E = (12,4) midpoint of BC,
F = (6,8) midpoint of CD. Scale ~50 px/unit (600 × 400), faint unit grid inside the rectangle (it's a lattice triangle).
Triangle AEF tinted light grey with ink outline. Labels A B C D E F at the corners/points, `12` under AB, `8` right of BC.
Single tick marks on BE and EC, double ticks on CF and FD (midpoints).
Do NOT label any side length of AEF (AF is 10 — don't show it), and no 36 before ex2-solve L9.
- ex2 L1 rectangle and labels. L2 E and F appear with their tick marks, triangle AEF tints. L3 "?" inside AEF.
  L4 choice chips A–E: `12`, `24`, `36`, `48`, `60`.
- ex2-solve L1 the three sides of AEF flash; pill "no side along the rectangle". L2 pill "box minus corners"; the
  rectangle outline glows green. L3 row `12 \times 8 = 96`. L4 labels `4`, `4` on BE, EC and `6`, `6` on CF, FD.
  L5 corner ABE (A, B, E) tints blue, its legs AB (12) and BE (4) glow, row `\dfrac12 \times 12 \times 4 = 24`, `24`
  written inside the corner. L6 corner ECF tints pink, row `\dfrac12 \times 4 \times 6 = 12`, `12` inside.
  L7 corner FDA tints slate, row `\dfrac12 \times 6 \times 8 = 24`, `24` inside. L8 row `24 + 12 + 24 = 60`.
  L9 row `96 - 60 = 36`; the three corners lift off (fade), AEF turns success green, chip 36 green, chime at END of line.
  L10 chips 12 ("one corner"), 24 ("one corner"), 60 ("forgot to subtract") grey. L11 chip 48 grey with `\dfrac12 \times 12
  \times 8`, the bottom side AB flashes with tag "not a side of AEF". L12 pill "height hard? box minus corners".

## Figure 5: Ex 3 the point inside (ex3, try3, ex3-solve1, ex3-solve2)
Same rectangle size: A = (0,0), B = (12,0), C = (12,8), D = (0,8), scale ~50 px/unit. P = (7,3) (draw it there from the
start, it's the true spot). Grid hidden until ex3-solve1 L1.
- ex3 L1 rectangle, `12` under AB, `8` right of BC, corner labels. L2 P appears; triangle PAB tints blue with `18`
  inside, triangle PBC tints pink with `20` inside. L3 triangle PAC dashed outline with "?" and choice chips A–E:
  `2`, `10`, `28`, `38`, `58`.
  Do NOT show 3, 5, 7 (distances) before ex3-solve1 L2–L4, and never 10 or 30 before ex3-solve2 L5.
- ex3-solve1 L1 faint unit grid fades in; AB glows amber "base 12". Row `\dfrac12 \times 12 \times h = 18`.
  L2 row `6 \times h = 18`, then `h = 3`; dashed violet height from P down to (7,0), label `3`.
  L3 BC glows amber "base 8"; rows `\dfrac12 \times 8 \times h = 20` → `4 \times h = 20` → `h = 5`; dashed violet from P
  to (12,3), label `5`. L4 row `12 - 5 = 7`; thin dashed ink from (0,3) to P, label `7`.
- ex3-solve2 L1 diagonal AC draws (green); triangle ABC (A, B, C) tints pale green, tag "half the rectangle" and `48`
  inside it (no 96 on screen here: 96 is first said in L7).
  L2 the grid points the diagonal passes through, (3,2), (6,4), (9,6), get small dots; P (7,3) pulses below the line
  between (6,4) and (9,6). Pill "P is inside ABC". L3 the three pieces outline in turn: PAB blue `18`, PBC pink `20`,
  PAC dashed "?". L4 row `48 - 18 - 20`. L5 rows `48 - 18 = 30`, `30 - 20 = 10`; PAC turns success green with `10`,
  chip 10 green — strong motion beat, chime at END of line. L6 chips 2 (`20 - 18`) and 38 (`18 + 20`) grey.
  L7 chip 58 grey (`96 - 18 - 20`); triangle ACD (A, C, D) and PAC glow together, tag "other half + PAC".
  L8 triangle PDA (P, D, A) glows slate, row `\dfrac12 \times 8 \times 7 = 28`, chip 28 grey, tag "a different triangle".

## Traps (traps)
- L1 Figure 3 again (9, 12, 15). L2 red row `12 \times 9 = 108` ✗ with the dashed 12 × 9 rectangle, tag "whole rectangle".
  L3 the 15 side glows red, red row `\dfrac12 \times 12 \times 15 = 90` ✗. L4 the right-angle mark at R pulses; the
  15 side gets "not ⟂" tag; the 9 side glows violet "height ✓".
- L5 the proof3 shape with numbers: A = (0,0), B = (4,0), T = (6,3), foot (6,0); labels `4` on AB (amber), `3` on the dashed
  height (violet), the dashed teal extension B→(6,0) with NO number until L7 (its `2` appears on "two" in L7). L6 green row `\dfrac12 \times 4 \times 3 = 6` ✓. L7 red row `\dfrac12 \times 6 \times 3 = 9`
  ✗ with tag "base ≠ 4 + 2", the teal piece flashes red.

## Pro tips (tips)
- L1 Figure 1 (no numbers): P slides back and forth along y = 4 once; pill "same b, same h → same area".
- L2 triangle A = (0,0), B = (8,0), T = (3,5); midpoint M = (4,0); segment TM. Halves ATM blue, MBT pink. L3 equal
  tick marks on AM and MB (amber), ONE dashed violet height from T to (3,0) shared by both halves (for MBT it lands outside
  MB, fine — that's the leaning case), tag "equal bases, same height".
- L4 a lattice triangle on a grid with one horizontal side, e.g. (1,1) (7,1) (4,6): the flat base glows amber, the height
  is counted by tick marks up the grid (violet). No numbers (none are said).
- L5 row `h = \dfrac{2A}{b}` (coloured), small icon of Figure 5's P with its dashed height. No numbers.

## Summary
Formula card (screenshot frame, clean): `A = \dfrac12\,b\,h` big, the proof2 triangle-in-rectangle mini figure, and two
lines "h meets the base at 90°" / "can land outside". L5 three mini reminders: "Right triangle: straight",
"Box minus corners", "Point inside: backwards". Last line =
`<SignOff start={at(scene, 6, 0.6)} text="Until next time, keep drawing!" />`.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why half` / `of b × h?` (b amber, h violet, ≥ 96 px, must fit the 560 px
column), figure: the proof2 picture big — triangle (0,0) (6,0) (2,4) in its 6 × 4 green rectangle, inside pieces blue and
pink, outside twins in lighter blue / pink, dashed violet height. No numbers, never an example's answer.

## Short (`short/narration.json`, 1080 × 1920, see math-short + math-formula "## Short")
Chip `AMC 8 · Core Formula`. Frame 0 figure = the Thumb figure (proof2 triangle in its rectangle) with `A = ½ b h` big
above it; the last frame returns to exactly that figure in the same place (clean loop).
- hook L1: formula big + figure from frame 0; `½`, `b`, `h` pulse on "one half", "base", "height".
- proof (reuses proof1, proof2 and proof4, re-laid out big, ~90 px/unit scaled up): L1 proof1 — right triangle in its
  rectangle, the copy turns half a turn onto the other half. L2 proof2 — drop the dashed height, the two pieces tint,
  each copy turns half a turn onto its twin (faster, ~25 frames each). L3 row `\dfrac12\,bh` lands big. L4 proof4 — Figure 1
  (lines y = 0 and y = 4, A B and P) and P slides along the top line; "same b, same h" tags. Something changes every 2–3 s.
- use (Ex 1, Figure 3): L1 the 9-12-15 triangle with labels. L2 12 amber, 9 violet, 15 grey; row
  `\dfrac12 \times 12 \times 9`; answer chip `54` on the word "fifty-four" (riser + chime).
- reveal L1: back to the frame-0 figure + formula, `<CtaPill start={at(scene, 0)} />`.

## Meta (videos/2026-11-11-triangle-area/meta.json)
```json
{"title": "AMC 8 Core Formula: Triangle Area — Proof + 3 Problems",
 "description": "AMC 8 core formula: triangle area, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is a triangle's area one half times base times height? We prove it with rectangles for every kind of triangle, even when the height lands outside, then use it on a right triangle, a box-minus-corners problem, and a point inside a rectangle.\nPlus the three traps to avoid and the pro tips that save time.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Rectangle ABCD has AB = 12 and BC = 8. E is the midpoint of BC and F is the midpoint of CD. What is the area of triangle AEF? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-triangle-area",
 "tags": ["AMC 8", "AMC 8 formulas", "triangle area", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Why is triangle area ½ × b × h? The 20-second proof #Shorts",
  "description": "Why is a triangle's area one half times base times height? Two rectangles and one slide explain it.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula",
  "tags": ["AMC 8", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-triangle-area <sec>` (step 7).

## Examples (sources, all re-solved in verify.py)
- Ex 1: bank `amc_practice_amc8_geometry_template:c1-277` (d1), answer 54, shown with no choices.
- Ex 2: bank `amc_practice_amc8_geometry_template:c1-289` (d3), answer 36; choices changed from 24/30/36/48/60 to
  12/24/36/48/60 (30 had no natural wrong step).
- Ex 3: bank `amc_practice_amc8_geometry_template:c1-868` (d4), answer 10; choices changed from 2/8/10/28/30 to
  2/10/28/38/58 (8 and 30 had weak stories; 38 = added, 58 = from the whole rectangle are natural slips).
