# Build brief: 2026-11-12-angle-bisector-theorem

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-pythagorean-theorem` (figure + right-panel rows, the fold animation) and `2026-11-11-mean-sum`.
No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-angle-bisector"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (60 lines, 1,002 words, expect ≈ 7.5–8 min) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list each rewording). Line numbers below are 1-based per scene.
All figures: maths coords, y up, B at the origin, BC along the x-axis. Figures on the left/centre, equation rows on a right panel.
Keep the stage above y ≈ 860. Vertex labels A, B, C, D, E, I ≥ 48 px, just outside the vertex.

## Colours (by PAIR: the anti-flip visual. Fixed meaning for the whole video, figure AND KaTeX)
- **Pair 1** = violet `C.violet` #7b61ff: the side AB AND the piece BD that touches it (in Example 2: BA and AE).
- **Pair 2** = amber `C.amber` #f59f0a: the side AC AND the piece DC (in Example 2: BC and EC).
- **Bisector** and its two equal angle arcs = primary green `C.primary` #0cc281 (4 px line; two arcs with one tick mark each = "equal").
- Height **h** from A = blue `C.blue` #3c83f6, dashed. The two drops **d** from D = slate `#475569` dashed (dark mode: a light slate token).
- Areas: triangle ABD tint `C.violetSoft`, triangle ADC tint `rgba(245,159,10,0.16)`.
- Wrong moves red `C.red`, correct answers success green `C.green`.
- KaTeX card: `\dfrac{{\color{#7b61ff}BD}}{{\color{#f59f0a}DC}} = \dfrac{{\color{#7b61ff}AB}}{{\color{#f59f0a}AC}}`.
- Example 3 applies the theorem twice: on solve2 L2 the step-1 colours fade to grey, then pair 1 = BA + AI (violet), pair 2 = BD + ID
  (amber). Same meaning (violet = first side + its piece), new segments. Say nothing about it; just recolour.

## Figure F: the formula triangle (intro, says, check, proof1, proof2, summary, Thumb, short)
B = (0,0), C = (7,0), A = (1.5, 5.809), D = (3,0). AB = 6, AC = 8, BC = 7, BD = 3, DC = 4 (verify.py). Midpoint of BC M = (3.5, 0).
Scale ≈ 100 px/unit (700 × 581 px), on the left half. Height foot H = (1.5, 0) (inside BD). Drop feet: P = (0.188, 0.726) on AB,
Q = (5.109, 1.997) on AC (d ≈ 2.905, not shown). Fold image of B: B' = (5.625, 1.452) on AC.
- **intro** L1 (frame 0, no fade): triangle drawn, NO numbers anywhere. The green bisector draws from A to D; the two green arcs
  with tick marks. A grey dashed tick at M labelled "middle?" on "in half too"; the two halves of BC get equal-tick marks with a "?". L2 on "NO": the ticks turn red and vanish, a small arrow shows D sitting left of M
  (D is 0.5 units = 50 px left of M: zoom 1.3 on the D/M gap if needed so it's visible), M's tick fades; title card
  "The Angle Bisector Theorem" (≥ 96 px) top right.
- **says** L1 small chip "AMC 10" top right as the line starts; then the arcs pulse, label "angle bisector" on AD. L2 D labelled; BD glows violet, DC amber. L3 the KaTeX card builds term
  by term (≥ 96 px, right side): BD, over DC, =, AB, over AC. L4 AB glows violet together with BD (a soft bracket joining them at B),
  then AC with DC (at C); pill "each piece pairs with the side it touches".
- **check** L1 labels 6 on AB (violet), 8 on AC (amber). L2 a ruler-tick sweep along BC; labels 3 (BD), 4 (DC). L3 rows (fractions only, no decimals): `\dfrac{3}{4}` on "three
  quarters", then `\dfrac{6}{8} = \dfrac{3}{4}` ✓ on "three quarters too". L4 pill "shorter side → shorter piece", the 6 and the 3 glow together.

## The proof (proof1, proof2) — THE key visual, build it exactly
Figure F stays (numbers 6, 8, 3, 4 fade out at proof1 L1: the proof is in letters). Rows on the right panel, one per line.
- **proof1** L1 triangles ABD (violet tint) and ADC (amber tint) fill in turn; chip "same 2 areas, 2 ways".
  L2 blue dashed height from A to H = (1.5,0), right-angle mark at H, label `h`; both tints pulse (both use it).
  L3 row `\text{area} = \tfrac12 \times \text{base} \times \text{height}`. L4 row
  `\dfrac{[ABD]}{[ADC]} = \dfrac{\tfrac12 \cdot {\color{#7b61ff}BD} \cdot h}{\tfrac12 \cdot {\color{#f59f0a}DC} \cdot h} = \dfrac{BD}{DC}`
  (the ½ and the h strike through, then the result). Keep this row (row ①) visible, top right.
- **proof2** L1 the height fades; slate dashed drops D→P and D→Q with right-angle marks at P and Q, each labelled `?`.
  L2 the bisector AD becomes a dashed "fold line". L3 THE fold (≈ 45 frames, one rigid reflection tween across line AD, like the
  Pythagorean fold): the left half (triangle ABD + drop DP) flips over onto the right side; B lands at B' on AC, ray AB lies along
  AC, leave a faint ghost of the original left half. L4 D pulses (it stays put); the flipped drop lies exactly on DQ (flash),
  then the flap flips back, and both drops get the same label `d`. L5 rows: area ABD with base AB and height d, area ADC with base AC and
  height d (highlight each base: AB violet, AC amber), row ② `\dfrac{[ABD]}{[ADC]} = \dfrac{\tfrac12 \cdot {\color{#7b61ff}AB} \cdot d}{\tfrac12 \cdot {\color{#f59f0a}AC} \cdot d} = \dfrac{AB}{AC}`.
  L6 rows ① and ② both glow on their `[ABD]/[ADC]` part, then merge into the boxed card `BD/DC = AB/AC`, big and centred —
  strong motion beat (shotcraft reveal), soft chime at line end. L7 small tag under it: "one pair of areas, two ways". Hold 1.5 s.

## Figure E1: Example 1 (ex1, ex1-solve, traps, short `use`) — bank c1-303, no choices
B = (0,0), C = (8,0), A = (0,6), D = (3,0). (It is truly a 6-8-10 triangle with a right angle at B, but that is NOT given: no
right-angle mark, no 8 on BC.) Scale ≈ 70 px/unit.
- ex1 L1 triangle, green bisector + arcs, labels 3 (BD, violet) and 5 (DC, amber). L2 label 6 on AB (violet), "?" on AC (amber).
- ex1-solve L1 chip "bisector → theorem". L2 BD+AB pair glows, DC+AC pair glows; row `\dfrac{3}{5} = \dfrac{6}{AC}`.
  L3 row `6 = 2 \times 3` (arrow "×2" from 3 to 6), then `AC = 2 \times 5 = 10` — the "?" becomes 10 on the word "ten" (answer
  reveal, chime at line end). Never show 10 before that word.
- **traps** reuse E1 (AC back to "?"): L2 red row `\dfrac{3}{5} = \dfrac{AC}{6} \Rightarrow AC = \dfrac{18}{5}` ✗ with the wrong
  pairing drawn as crossed colour links (3 linked to AC). L3 the long piece 5 and the long side AC glow together, pill
  "longer side ↔ longer piece". L4 red rows `6 = 3 + 3`, `AC = 5 + 3 = 8` ✗, then `\times 2`, not `+3` (green). L5 three mini triangles
  side by side: one with a dashed height from A (red ✗), one with some other line from A making two clearly UNequal angle arcs
  (red ✗), both tagged "not a bisector"; a third with the green bisector and two equal arcs ✓, pill "cut the ANGLE in half".

## Figure E2: Example 2 (ex2, try2, ex2-solve) — bank c1-318, own choices
B = (0,0), C = (4.8,0), A = (2.4, 7.632), E = (3.9, 2.862) on AC (AE = 5, EC = 3). Tall isosceles triangle; scale ≈ 72 px/unit
(≈ 350 × 550 px). Equal-side tick marks on AB and AC. Green bisector from B to E with two equal arcs at B.
- ex2 L1 triangle + tick marks, pill `AB = AC`. L2 bisector BE, labels 5 on AE and 3 on EC, "?" on BC. L3 choice chips
  A `3`, B `\tfrac{24}{5}`, C `5`, D `8`, E `\tfrac{40}{3}`.
- **try2** (pause): figure + chips only. Nothing on BC, no 8 on AB/AC, no colour pairs yet.
- ex2-solve L1 rows `AC = 5 + 3 = 8`, then `AB = AC = 8`, label 8 on AB. L2 a green ring at B; BA and BC glow ("the sides at B").
  L3 pair colours: BA + AE violet, BC + EC amber; row `\dfrac{5}{3} = \dfrac{8}{BC}`. L4 row `5 \cdot BC = 3 \cdot 8 = 24`.
  L5 row `BC = \dfrac{24}{5}` — answer reveal: "?" → 24/5, chip B green, chime at line end. L6 chips 3 and 5 grey with tags
  "piece", chip 40/3 grey with tag "flipped". L7 chip 8 grey: a ghost equilateral triangle with E at the middle (equal tick
  marks on AE and EC, no digits) and a red `5 \ne 3`.

## Figure E3: Example 3 (ex3, try3, ex3-solve1/2) — bank c1-411, own choices
B = (0,0), C = (5,0), A = (−1.5, 8.874). **Angle B is obtuse: A sits LEFT of B** (draw it so; don't make an acute triangle).
Incenter I = (1.5, 1.775), D = (2.25, 0) (on AD, AI : ID = 4 : 1). Scale ≈ 60 px/unit (≈ 390 × 530 px).
- ex3 L1 triangle, labels 9 (AB), 11 (AC), 5 (BC). L2 the three bisectors draw from A, B, C to I (green, thin; the one from A
  continues through I to D, thicker), I labelled, pill "I = where all 3 bisectors meet"; "?" chip `AI / ID`. L3 choice chips
  A `\tfrac{9}{11}`, B `\tfrac{9}{5}`, C `\tfrac{11}{5}`, D `\tfrac94`, E `4`.
- **try3** (pause): figure + chips only. No BD/DC lengths, no tints.
- ex3-solve1 L1 AB + BD violet, AC + DC amber; row `BD : DC = 9 : 11`. L2 BC turns into a bar of 20 equal cells (9 violet,
  11 amber) under the figure, label `5`; row `9 + 11 = 20` parts. L3 rows `\text{1 part} = \dfrac{5}{20} = \dfrac14`,
  `BD = \dfrac94`, `DC = \dfrac{11}{4}` (labels on BD and DC).
- ex3-solve2 L1 triangle ABD tints, the rest dims. L2 the arcs at B pulse (BI bisects B); old colours grey, new pairs:
  BA + AI violet, BD + ID amber. L3 labels 9 (BA) and 9/4 (BD) glow. L4 row `\dfrac{AI}{ID} = \dfrac{9}{9/4}`. L5 row
  `\dfrac{9}{9/4} = 4` — answer reveal (strong beat), chip E green, chime at line end. L6 triangle ADC
  tints instead, row `\dfrac{11}{11/4} = 4` ✓. L7 chip 9/11 grey "BD : DC"; chips 9/5 and 11/5 grey "used all of BC". L8 chip 9/4
  grey "that's BD".

## Summary
The screenshot frame: card with Figure F small (bisector, colour pairs, letters only) + the KaTeX card big + "pairs: each piece
↔ the side it touches" + "bisector of the ANGLE". L2 three mini reminders "1: find a side", "2: another corner", "3: twice in a
row". Last line = `<SignOff start={at(scene, 2, 0.6)} text="Go find a bisector!" />` (0-based index 2 = line 3; start late so the
card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Not the` / `Middle!` (96 px; check the 560 px column), Figure F big: green
bisector + arcs, BD violet, DC amber, a grey dashed midpoint tick with a red ✗. The card `BD/DC = AB/AC` may appear small under
the figure. Never an example's answer (no 10, 24/5, 4).

## Meta
`videos/2026-11-12-angle-bisector-theorem/meta.json` is written (description has `<chapters from tts.py>`: replace it with the
chapter list after the voice check).

## Short (`short/narration.json`, ~32–36 s; 1080 × 1920; chip "AMC 10 · Core Formula", no challenge number)
Figure F re-laid out big (≈ 130 px/unit, centred at y ≈ 1050), the card `BD/DC = AB/AC` on top (≥ 84 px, y ≈ 400).
Suggested lines (builder may tune for TTS, keep the numbers):
- **hook** "AMC ten formula! Where does an angle bisector land?" — frame 0: Figure F (bisector, arcs, D, letters, no numbers) +
  card, no fade.
- **proof** (proof1 + proof2 compressed, something changes every 2–3 s): "Both halves share the height from A. So their areas
  compare like B D and D C." (tints + blue height) / "Now fold along the bisector. Side A B lands on A C, so the drops from D match."
  (the fold tween, `SFX.whoosh`) / "With those drops as heights, the areas compare like A B and A C." / "Same areas, so B D over D C
  equals A B over A C!" (zoom ~1.3 on the card, glow).
- **use** = Example 1: "B D is three, D C is five, and A B is six. A B is twice B D, so A C is twice five: ten!" — Figure E1, answer
  chip `10` pops on "ten" (`SFX.riser` 31 frames before, chime at line end).
- **reveal** "Save this for the AMC 10! Which formula should I do next? Tell me below!" with `<CtaPill start={at(scene, 0)} />`;
  the last frame returns to frame 0's figure + card (same place) for a clean loop.
Numbers in the short: 3, 5, 6, 10 only (Example 1, checked in verify.py). No Example 2/3 answers.
