# Builder brief: 2026-12-31-cut-and-rearrange (AMC 8 Core Strategies #11: Cut and rearrange)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow math-explainer
steps 4–7 plus the short. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a
line only when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard usage: copy from a built strategy video
(`2026-11-24-symmetry`, `2026-11-24-parity`) and reuse its `parts.tsx` helpers.

Voice: default (leave `voice` out). `caption_digits` is on and lines with letters or fractions have a `captions` override: if you
reword a line, move its override too. Check that segments are read as letters ("A N", "B P", "D M") and "A" is never read as "uh".

74 lines, ≈ 7.5 min.

## Visual language for this video

- **The moving piece = amber `#f59e0b`** (30% fill, 5 px outline). Signature motion: a dashed cut line runs along the edge (~15 frames), the piece
  lifts (shadow, scale 1.03), slides or turns (~35 frames, one piece at a time), then settles flat with a soft snap. Amber means "a piece WE moved or copied"; it turns green once it fits.
- **Easy shape found = green `#0cc281`**, 18% fill, drawn when the last piece lands.
- **What we want = blue `#3b82f6`** light fill with "?". Taken away = grey hatch. Errors `#ef4343`, success `#21c45d`.
- **Purple `#7b61ff`** = the purple line of Example 3 only (narration says "purple").
- Pieces are never stretched: move them with translate / rotate only (scale back to exactly 1 on landing).
- Figures left (x < 1130), rows and choices right (x 1170–1840). Nothing below y 860 (captions).
- Coordinates are maths coordinates, y up, with the mapping to screen; `verify.py` asserts them. Don't move any point.

## Figures

**R (bite and bump; intro, demo, trap 1)**: screen = (200 + 70x, 730 − 70y). Top edge (0,6)–(10,6) → (200,310)–(900,310); bottom edge (0,0)–(10,0) →
(200,730)–(900,730). Left edge = half circle INTO the shape: centre (0,3) → (200,520), radius 3 = 210 px, deepest point (3,3) → (410,520).
Right edge = half circle OUT: centre (10,3) → (900,520), radius 210 px, tip (13,3) → (1110,520). The bump (half disc with straight side x = 10) slides 10 units
= 700 px left and fills the bite. Labels: "10" above the top edge, "6" as a dashed height bracket at the left (x 160). The radius is never written.

**L (lawn; ex1, trap 3, tip 3)**: screen = (140 + 44x, 780 − 44y). Rectangle 20 × 12 → (140,252)–(1020,780). Winding path: left edge x = 9 + 2·sin(πy/6),
right edge x = 11 + 2·sin(πy/6), y from 0 to 12 (sample every 0.1). After the slide the right piece moves 2 units = 88 px left; the grass is 18 wide → x 140–932.
Labels "20 m" on top, "12 m" at the left, and a horizontal double arrow "2 m" across the path (always horizontal, never tilted).
Straight version (trap 3): path x 8–10 and path y 5–7, crossing square 8–10 × 5–7.

**T (four triangles; ex2)**: screen = (280 + 56x, 800 − 56y). First triangle (0,0) → (280,800), (10,0) → (840,800), right-angle corner V₁ = (5 + 0.4√46, 4.2) → (711.9,564.8).
The longest side is at the bottom; the long leg goes from the left end to V₁, the short leg from V₁ to the right end. Copies: quarter turns ANTICLOCKWISE on screen about the
centre (5,5) → (560,520). Right-angle corners in order: (711.9,564.8), (604.8,368.1), (408.1,475.2), (515.2,671.9) = the corners of the hole (side 4 = 224 px).
Outside = square (280,240)–(840,800). Never write the leg lengths: they aren't whole numbers. Labels: "10", and a chip "legs differ by 4".

**S (square with corner lines; ex3)**: screen = (330 + 46x, 710 − 46y). A (0,0) → (330,710) bottom left; B (10,0) → (790,710); C (10,10) → (790,250); D (0,10) → (330,250).
M (5,0) → (560,710) on AB; N (10,5) → (790,480) on BC; P (5,10) → (560,250) on CD; Q (0,5) → (330,480) on DA. Lines AN, BP, CQ, DM.
Middle square: K (4,2) → (514,618), L (8,4) → (698,526), (6,8) → (606,342), (2,6) → (422,434). K and L are NOT labelled on screen.
The little triangle next to M = A, M, K. Its neighbour = M, B, L, K. A half turn about M sends A → B and K → (6,−2) → (606,802).
The other three little triangles do a half turn about N, P, Q; their outer corners land at (12,6) → (882,434), (4,12) → (514,158), (−2,4) → (238,526).

## Scenes (what must be on screen, on which line)

- **intro** (lines 0–1 ≤ 8 s): frame 0 = figure R complete, blue fill, "10" and "6", "?" in the middle. Line 0: the bite edge pulses, then the bump edge. Line 1: the bump
  gets its dashed cut line and twitches left, but does not slide yet. Line 2 "Hi, I'm Vantee." Line 3: title card "Cut and rearrange": a lumpy shape made of three pieces that snap into a rectangle.
- **signals**: three cards, trigger phrase highlighted (Mark sweep), small sketch on each: 1. "an odd shape with **matching edges**": mini R. 2. "**the part that's left**" and
  "**lengths missing**": a square with a tilted hole. 3. "**what fraction** is shaded?": a 2 × 3 grid of equal cells, 2 cells shaded, no numbers written.
- **steps**: rows ① Which easy shape is hiding? (icons rectangle, square) ② Pick your move: slide · build bigger and subtract · equal pieces (three icons)
  ③ Check the fit: no gaps, no overlaps, no stretching ④ Find the area. ③ and ④ appear at "Step three" / "Step four".
- **demo**: figure R, the steps ①–④ as small chips on the right, the active one lit. Line 0: "10" on the top and bottom edges, "6" bracket. Line 1: both half circles outlined amber. Line 2: ghost
  rectangle 10 × 6 (dashed green). Line 3: cut line at x = 10, the bump slides 700 px left and snaps into the bite. Line 4: rectangle green, `10 × 6 = 60` (chime), a small "π" chip crossed out.
- **safe**: line 0: one L-shaped piece slides, turns a quarter, flips over; tag "same area" stays. Line 1: puzzle pieces close to a rectangle, ticks "no gaps", "no overlaps". Line 2: `whole = part + rest`, then `part = whole − rest`.
- **ex1**: line 0: figure L, "20 m", "12 m". Line 1: the "2 m" arrow slides up along the path, staying horizontal; "grass = ?". Line 2: both path edges amber; a copy of the left edge moves 2 m right and lands on the right edge.
  Line 3: the path fades out, the right piece lifts and slides 88 px left. Line 4: the seam glows, then disappears. Line 5: `20 − 2 = 18`, labels 18 m and 12 m, rectangle green. Line 6: `18 × 12 = 216`, "216 m²" (chime).
- **ex2 / try2**: only the first triangle of figure T, right-angle mark at V₁, "10" under it, chip "legs differ by 4", light blue fill. Choices A 21, B 25, C 29, D 42, E 84. `PauseCard`, `<Countdown seconds={5}>`.
- **ex2-solve**: line 0: both legs pulse with "?". Line 1 (**the big motion**): three copies peel off one at a time, each a quarter turn (90°) further about (560,520); "10" on each outside edge. Line 2: at the
  corner (280,800) the two small angles light up (one dark arc, one grey arc), `small + small = 90°`. Line 3: `180° − 90° = 90°`. Line 4: outside square outlined green, `10 × 10 = 100`.
  Line 5: the short leg (280,800)–(515.2,671.9) of the left copy glows on the long leg (280,800)–(711.9,564.8) of the bottom triangle. Line 6: what sticks out, (515.2,671.9)–(711.9,564.8), labelled 4; then 4 on all sides of the hole.
  Line 7: corner squares in the hole; hatch it, `4 × 4 = 16`. Line 8: `100 − 16 = 84`, the hole drops out. Line 9: `84 ÷ 4 = 21`, one triangle lifts, choice A green (strong beat, chime).
- **ex2-check**: B `100 ÷ 4 = 25` "no hole taken away"; C `(100 + 16) ÷ 4 = 29` "hole added"; D 42 two triangles lit; E 84 four triangles lit. Red crosses on their choices.
- **ex3 / try3**: figure S. Line 0: square with A, B, C, D, then the dots M, N, P, Q with equal ticks on the half sides. Line 1: the four lines draw themselves as they are named. Line 2: the middle square fills blue, "?".
  Choices A 1/20, B 1/9, C 1/5, D 1/4, E 4/5 (stacked fractions).
- **ex3-solve**: line 0: chip "equal pieces". Line 1: the nine pieces flash one by one, counter to 9; then the little triangle and the middle square side by side with "≠". Line 2: triangle A-M-K amber, cut line, half turn (180°) about M.
  Line 3: a dot travels A → B; ticks on AM and MB. Line 4: outline of the new shape K, L, B, (606,802) with "square?". Line 5: a ghost of line AN turns 90° anticlockwise about the centre (560,480) and lands on BP; right-angle
  marks at L, then at the other corners. Line 6: purple line from A (330,710) to L (698,526), 8 px. Line 7: arrows on DM and BP (parallel), ticks AM = MB, then the purple line gets a cut mark at K and two equal ticks.
  Line 8: the half K–L pulses on the edge shared by the middle square and the new shape; the other half A–K quarter-turns about the centre onto B–L; tick there too. Line 9: "square!" replaces "square?", a copy of the middle square slides over the new one and matches.
  Line 10 (**the payoff motion**): the triangles next to N, P, Q make their half turns one after the other; a plus sign of five equal squares, numbered 1–5. Line 11: the middle one bright blue, `1/5`, choice C green (strong beat, chime, confetti).
- **ex3-check**: figure S back in its first form. A: one little triangle lit, 1/20. B: nine unequal pieces, "not equal". D: a dashed 5 × 5 square, half as wide as the big one, centred over the middle square (corners (445,365)–(675,595)): it's a bit wider, 1/4. E: everything outside lit, 4/5.
- **traps** (red trap cards): line 0–1: figure R beside its rectangle; `2 × (10 + 6) = 32` for the rectangle; the curved edge peels off and straightens next to the side "6": it's longer. Write "curved edge > 6" and "perimeter > 32", no value for the curve.
  Line 2–3: a square cut by one vertical line in the middle, and its right half cut by one horizontal line; the top right piece shaded; red "1/3 ✗", then the left half is cut too: four equal pieces, green "1/4".
  Line 4–5: straight version of figure L; both paths hatched, the crossing turns dark red "counted twice"; then the paths fade, the right pieces slide 2 m left and the top pieces 2 m down: `18 × 10 = 180`.
  Line 6: a triangle with base b and height h, chip "Core Formula: Triangle area". Line 7: a pizza slice, chip "Core Formula: Arcs and sectors".
- **tips**: line 0: two equal straight edges snap together, then two equal curves. Line 1: an equilateral triangle cut into rows, the grid growing 2, 3, 4 parts per side; write only `n × n`. Line 2: figure L with the path pushed straight against the right edge:
  `20 × 12 = 240`, `2 × 12 = 24`, `240 − 24 = 216`.
- **summary** (screenshot frame): title "Cut and rearrange". SIGNALS: "matching edges" · "a leftover part, missing lengths" · "what fraction?". STEPS: hiding shape? · pick your move · check the fit · find the area.
  Line 2: three finished thumbnails: L "slide", T "build bigger, subtract", S as a plus sign "equal pieces". Memory hook: "Strange shape? Rearrange it!" Then `SignOff` text "Keep your scissors ready!" on the last line.

Every number the voice says is on screen at that moment; add no others.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 8 Strategy", hook "What's the Area?", figure R big with "10", "6" and "?". No cut line, no arrow, no ghost rectangle: they give it away.

## Short (`short/`, math-short + math-formula "Short" with math-strategy's differences)

Chip "Core Strategy", 30–40 s: `hook` (~3 s): "Math strategy! A bite on one side, a bump on the other. What's the area?" with figure R from frame 0 → `steps` (15–18 s): the demo through the
steps, the slide as the strongest motion → `use` (~8 s): Example 1 (take out the winding path, slide, `18 × 12 = 216`) → `reveal` (written by `challenges.py`: Example 3 as the question).
Last frame = frame 0's figure. meta `short` is filled in.

## Neutral content (every scene and the short)

The video never names a contest: badge "Core Strategy", formula labels "Core Formula: <name>", short chip "Core Strategy". AMC 8 stays in the title, description,
tags, playlist and the thumbnail chip.

## As built (Dec 31, app preview)

- Files: `kit.tsx` (colours, exact figures R / L / T / S, `Piece` = rigid move), `parts.tsx` (word cues), `choices.tsx`, `s1`–`s4`. No short yet.
- Grass is light green with a darker outline and the path grey (blue grass looked wrong); the moving grass is amber, the finished rectangle green.
- ex3 / try3: choices in two columns under the question card. "square?" / "square!" is the heading at the right, a "?" sits in the new shape.
- Half turns in ex3 go clockwise on screen, through the inside of the square, so nothing reaches the caption.
- Tip 3: the right piece of grass slides 2 m left and the path returns as a straight 2 m strip at the right edge.
- After review: figure T is drawn at screen = (300 + 52x, 760 − 52y) (was 56), so the "10" and the turning copies clear the caption, chapter chip and text.
  Trap 1 order is shape, curve against the straight 6, rectangle, so the unrolling curve crosses nothing.
