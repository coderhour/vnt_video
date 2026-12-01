# Build brief: 2026-11-30-angles-under-170

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c1-894` (difficulty 5). Answer **18** (choice B,
index 1). Variant (same rules, all interior angles under 160°) answer **13** (not a main-question choice).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for (n − 2) × 180, 17 × 180, 19 × 160, 16 × 180,
2889, 152 → 143, 180 − interior. Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are
px on the 1920×1080 frame (y down). Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"` (no full render).

Bank prompt (verbatim on the question card): "The interior angles of a convex polygon are all whole numbers of degrees,
all different, and all less than \(170^\circ\). What is the largest possible number of sides?"
Choices (in this order, lettered A–E): A 17, B 18, C 19, D 25, E 26.

Hook pattern: **which is bigger / guess first** (as assigned): "More than twenty sides, or fewer? Make your guess now."
No method, no choice ruled out. (Answer 18 = "fewer", but the choices 25 and 26 keep the guess honest.)

**Timing: the full question card AND the choice row must be on screen by ~8 s** (card in on question L1 "Hi, I'm
Vantee." at the latest; choices pulse one by one on question L5).

## Global rules
- Never show 18 as an answer, a ✓ on B, the 143 fix or the 18-gon before sol1-18 L8 ("Eighteen!"). sol1-18 L7 shows
  `n = ?` with an empty box only. Never let any counter run through 18 earlier (sol1-19 is fine: it shows 19).
- Never show the variant's answer 13, "21…33" or 42 before variant-answer (inside it, 13 × 27 on L3 is fine: it is said). variant / try2 cards show only the variant question
  (no choices). variant-answer L4 shows an empty box; 13 appears on L5.
- Pre-pause scenes (intro, question, asked, try1) must not show "exterior", turns, (n − 2) × 180, 11, 351, 360 or any
  hint of the method.
- Shown == said: the numbers per line below are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Degrees with `^\circ`.
- Colour code: interior angles = primary `#0cc281` (arcs inside corners); exterior turns = secondary `#7b61ff`
  (arcs outside, on the extended side); trap cards error `#ef4343`; kept / correct `#21c45d`.
- Answer reveals (sol1-18 L8, variant-answer L5): soft chime at the END of the line.

## Figure A: the example 12-gon (intro, question, asked, try1, sol2 walk, Thumb)
A convex 12-gon with all-different whole angles, each under 170 (it is just "a polygon like this", NOT the answer;
don't label its side count). Screen px vertices (from `verify.py`, closes exactly, convex, angles measured to ±1.5°):
`(817,790) (979,790) (1133,737) (1238,612) (1285,457) (1235,302) (1120,187) (958,170) (801,212) (692,333) (635,521) (694,683)`
Interior angles at those vertices, same order: 139, 161, 149, 157, 145, 153, 141, 159, 147, 155, 143, 151.
Exterior turn at each vertex = 180 − interior. Box 560–1360 × 170–790: in scenes with a right panel, scale it by 0.7
about its centre and shift left (e.g. centre at x ≈ 560). Don't print its 12 angle values in the pre-pause scenes; small
green arcs at every corner (no numbers) show "all different". It is fine to show "< 170°" as a tag.

## Figure B: the answer 18-gon (sol1-18 after L8, sol2 L8–L9, recap)
Turns order 11,19,13,21,15,23,17,25,37,12,20,14,22,16,24,18,26,27 (all of 11..27 plus 37). Screen px vertices:
`(1318,800) (1428,800) (1537,779) (1633,724) (1714,648) (1762,549) (1783,440) (1760,332) (1707,235) (1617,170) (1461,173)
(1334,202) (1241,262) (1166,343) (1126,447) (1117,557) (1153,661) (1219,750)`
Interior angles in vertex order: 153,169,161,167,159,165,157,163,155,143,168,160,166,158,164,156,162,154.
The 143 corner is vertex (1617,170): highlight it (that's the "shrunk by nine" / "turn of 37" corner).

## Scenes

**intro** (chapter "The question"). Figure A full size from frame 0, corners getting green arcs one by one.
L1: big "More than 20 sides — or fewer?" two pills: "> 20" and "< 20" (neutral colours), with a "Guess!" tag.
L2: tags "every angle different" and "every angle < 170°" pop next to the figure.

**question**. L1 question card (verbatim prompt) slides in on the right; figure A shrinks left. Choices row A–E under it.
L2–L4: highlight "whole numbers", "all different", "less than 170°", "largest possible number of sides" in turn.
L5: choices pulse as read.

**asked**. L1: next to figure, a dented (non-convex) mini pentagon crossed out in red, the convex one ticked; tag
"every angle < 180°". L2: three checklist rows: "whole degrees", "no two the same", "each < 170°" → goal "most sides n = ?".

**try1** pause card, `<Countdown seconds={5}>`, the question still visible.

**sol1-sum** (chapter "Solution 1: add up the angles").
L1 title "Interior angle sum". L2: a hexagon (n = 6) with diagonals from ONE corner, splitting into 4 triangles (shade
each in turn), label "n − 2 triangles". L3: formula row `\text{sum} = (n-2)\times 180^\circ`.
L4: header "Biggest possible total?". L5: a column/strip of angle chips starts: `169°`. L6: `168°`, `167°`, `…` appear
below it (descending strip, green chips).

**sol1-19**. Left: the strip; right panel rows.
L1: row `n = 19:\; 17 \times 180 = 3060` ("target"). L2: strip shows `169, 168, …, 151` (19 chips, bracket "19 angles").
L3: row `\dfrac{169+151}{2} = 160`, then `19 \times 160 = 3040` ("biggest total").
L4: bar comparison: target bar 3060 vs biggest bar 3040, red gap labelled "20 short"; stamp "19 ✗" in red.
L5–L6: small table, n = 19, 20, 21: target 3060 → 3240 → 3420 (+180 each, show "+180"), biggest total 3040 → 3190 →
3339 (+150, +149, show "+ angle < 170"); gap 20 → 50 → 81, growing (verified). Arrow "gap only grows".

**sol1-18**. L1: row `n = 18:\; 16 \times 180 = 2880`. L2: strip `169, 168, …, 152` (18 chips).
L3: arc linking 169 and 152 with `169 + 152 = 321`; then the other pairs (168+153, …) link up faintly.
L4: `9 \times 321 = 2889`; bar: biggest 2889 over target 2880, overflow "+9" in purple ("too MUCH" = good, not red).
L5: the 152 chip slides down and changes to 143 (`152 − 9 = 143`). L6: three green ticks "whole / all different /
< 170°", total row `= 2880 ✓`. L7: `n = \;\boxed{\phantom{00}}`. L8: box fills 18 + chime, ✓ on choice B. Figure B can
fade in here (clear the right-panel rows first: it spans x 1117–1783), with its 143 corner marked.

**sol2** (chapter "Solution 2: walk and turn"). Figure A (left/centre). L1: a small arrow (walker) moves along side 1
to a corner. L2: at that corner, extend the side as a dashed line; purple arc between the extension and the next side
labelled "turn"; `\text{turn} = 180^\circ - \text{interior}`. L3: the walker goes all the way round; at each corner the
purple turn arc pops; a heading-dial (small circle with a pointer) in the corner of the stage accumulates the turns and
completes one full revolution → `\text{turns add to } 360^\circ`. (Walk corner to corner — no tweening through
off-polygon positions.) L4: rows `\text{interior} < 170^\circ \Rightarrow \text{turn} > 10^\circ`, then
`\text{turn} \ge 11^\circ`. L5: purple chips `11, 12, 13, …` (ascending).
L6: chips 11..29 (19 chips), `\dfrac{11+29}{2} = 20`, `19 \times 20 = 380 > 360` red ✗.
L7: chips 11..28, pair arcs `11 + 28 = 39`, `9 \times 39 = 351`. L8: `360 - 351 = 9`; the BIGGEST chip grows,
28 → 37 (`28 + 9 = 37`); sum row `= 360 ✓`. L9: Figure B draws in
(18 sides), purple turn arcs; the 37 turn (at vertex (1617,170)) highlighted. L10: tag "angles capped → use turns".

**traps** (chapter "Common traps"). One red trap card per choice, sums on the cards:
- L1–L2, card A 17: "351 ≠ 360, so 18 fails?" ✗; then "11 + 12 + … + 27 + 37 = 360" green (the stretched turn).
- L3–L4, card C 19: list 11, 12, …, 29 with the last chip (29) red-flagged; "11 + … + 29 = 380 > 360".
- L5–L7, card D/E 25 & 26: "no 170° cap?" L6: "1 + 2 + … + 26 = 351" → 26; L7: "2 + 3 + … + 26 = 350" → 25; then a
  green stamp "turn ≥ 11°". (Verified: 1..27 = 378 and 2..27 = 377 both overshoot.)

**variant** (chapter "Your turn: angles under 160"). Card: "Convex polygon. Interior angles: whole, all different, all
< 160°. Largest possible number of sides?" Figure A small. **try2** pause card `<Countdown seconds={5}>`.

**variant-answer** (chapter "Under 160: the answer"). L1: `\text{interior} < 160^\circ \Rightarrow \text{turn} \ge 21^\circ`.
L2: chips 21..34, `21 + 34 = 55`, `7 \times 55 = 385 > 360` ✗. L3: chips 21..33, `\dfrac{21+33}{2} = 27`,
`13 \times 27 = 351`. L4: `33 + 9 = 42`, sum `= 360 ✓`, empty answer box. L5: 13 + chime.

**recap** (chapter "Recap"). L1: Figure B with turns, dial showing 360°. L2: three-step card in words: "1. smallest turn", "2. add the smallest different turns", "3. how many fit in 360°".
L3: `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"More Than 20?"** (title is "How Many Sides Fit Under 170°? | AMC 10 Polygon
Angles" — no shared words). Figure A big on the right, green arcs at every corner, a tag "< 170°" and a small "all
different" note is optional (max 3–4 words overall in the hook). No answer, no choice row.
