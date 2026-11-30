# Builder brief: 2026-11-19-angle-chase-44

Question `amc_practice_amc8_mixed_template:c1-624` (bank SVG figure, but it is drawn TO SCALE, so use the off-scale
redraw below instead). Answer **D = 68**. Triangle ABC, AB = AC, ∠A = 44°; D on AC with BD = BC; E on AB with EA = ED;
x = ∠BDE.
Solution 1: base angles 68 → ∠BDC = 68 (BD = BC) and ∠ADE = 44 (EA = ED) → straight line at D: 180 − 44 − 68 = 68.
Solution 2: triangle EBD: ∠DBC = 44, ∠EBD = 68 − 44 = 24; ∠AED = 92, ∠BED = 88; x = 180 − 24 − 88 = 68.
Variant: ∠A = 40°, BD = BC, but **DA = DE** (E on AB) → x = **10**.
`narration.json` (49 lines) + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). Hook pattern: **surprise** ("nine angles, only one given").
A different video, `2026-10-31-isosceles-angle-chase`, is also isosceles angle chasing: do not reuse its look, title
style or thumb ("one mystery angle"). This one's visual signature is the **nine angle arcs** filling in one by one.

Choices (letters fixed): A `24°`, B `44°`, C `64°`, D `68°`, E `88°`.
Prompt on screen: "In triangle ABC, AB = AC and ∠A = 44°. Point D is on AC with BD = BC, and point E is on AB with
EA = ED. What is the value of x?"

## Global rules
- **Never show 68 as x / "D" as the answer before `s1-line` L3.** Never show 10 before `variant-answer` L5.
  Before `s1-big` L2, no 68 on the figure or in rows (only in the choice row); no base-angle labels before then.
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra. Degree signs on all
  angle labels.
- Words on screen: "equal sides", "matching angles", "straight line", "across from". No "isosceles base angle theorem",
  no "exterior angle", no ∠ jargon beyond `∠BDE`-style names (fine on screen; the voice says "angle B D E").
- Colors: figure ink `#333` 3 px; tick marks ink. Each pair of matching angles gets a tint: ABC base angles (B, C)
  primary `#0cc281`; BDC pair (C, ∠BDC) amber `#f59f0a`; AED pair (∠A, ∠ADE) violet `#7b61ff`; x success `#21c45d`
  once solved (ink before). Traps red `#ef4343`. Unknown arcs are grey `#c9c9c9` with a "?".
  (∠C belongs to two pairs: show it green in `s1-big`, then add an amber outline in `s1-small` L0–L1.)
- Equation rows on a right panel, one idea per row, KaTeX ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860.
- Every arc: filled sector, radius ≈ 28 viewBox units (smaller, ≈ 18, for the thin ∠EBD at B), ~35 % tint + 3 px outline.

## Figure F (OFF-SCALE, used everywhere for the main problem; chip "not drawn to scale" from `asked` L2 onward)
viewBox `0 0 320 370`, y DOWN (screen). Scale ≈ ×2.2 to fit the left ~55 % of the stage.
- A = (160, 35), B = (21.5, 332), C = (298.5, 332), D = (209.9, 141.9) on AC, E = (121.2, 118.2) on AB.
- Segments: triangle ABC, BD, DE. Labels A–E at 48 px, outside the figure.
- Ticks: AB and AC one tick each; BD and BC two ticks; EA and ED three ticks.
- Drawn on purpose with ∠A = 50° (label says 44°) and BD ≈ 0.97 BC: drawn x ≈ 60.3°, nearest choice 64, NOT 68
  (verify.py `OFF main`; the line sum at D and the triangle EBD sum also read ≈ 60). Never redraw it to scale.
- The nine arcs (three small triangles AED, EBD, BDC), names as used below:
  1 `∠A` (between AE and AD) · 2 `∠AED` · 3 `∠ADE` · 4 `∠BED` · 5 `∠EBD` · 6 `x = ∠BDE` · 7 `∠DBC` · 8 `∠BDC` · 9 `∠C`.
  Arcs 2 and 4 sit at E on either side of ED; 3, 6, 8 at D on the AC side, between DE/DB, and DB/DC.
- After the pause the same figure stays (labels carry the truth); keep the "not drawn to scale" chip.

## intro (The question) — 1 line, ≤ 8 s
- Frame 0: figure F with ticks and the `44°` label at A; the other eight arcs grey with "?" (x's arc reads `x°`).
- L0: on "nine angles" the nine arcs pulse in order 1→9 with a counter `9` ticking up top right; on "just one" arc 1
  (`44°`) glows violet; on "find them all" a chip `9 angles · 1 clue`. Shown: 9, 44°.

## question (same chapter)
- Prompt card on the right appears in full at L0 (with the figure still left). Each clue highlights as said:
- L0: AB and AC (one tick) flash; `44°` at A. Shown: 44°.
- L1: BD and BC (two ticks) flash.
- L2: EA and ED (three ticks) flash.
- L3: arc 6 `x°` glows; choice row in full at the line's start: (A) 24° (B) 44° (C) 64° (D) 68° (E) 88°.

## asked
- L0 "Hi, I'm Vantee." (shared clip, nothing new).
- L1: the three tick pairs pulse in turn; legend card: "same marks = equal sides".
- L2: arc 6 and rays DE, DB thicken; tag "x = ∠BDE"; chip "not drawn to scale" (stays to the end of `s2`/`traps`).

## try1 — pause card (`hold 5`, `<Countdown seconds={5}>`), figure + prompt + choices visible.

## s1-big (Solution 1: a straight line at D)
- L0: triangle ABC outline glows green; AB, AC ticks pulse; arcs 9 (∠C) and the whole ∠ABC (draw a separate green arc
  for the full angle at B, between BA and BC, outside the small arcs) get green tint, tag "match".
- L1: rows `44^\circ + \angle B + \angle C = 180^\circ`, `180^\circ - 44^\circ = 136^\circ`. Shown: 180, 44, 136.
- L2: row `136^\circ \div 2 = 68^\circ`; labels `68°` on the full ∠B arc and on arc 9. Shown: 136, 2, 68.

## s1-small
- L0: triangle BDC tints faint amber; BD, BC ticks pulse; arcs 9 and 8 amber outline, tag "across from equal sides".
  Draw short dashed arrows: BD → ∠C, BC → ∠BDC (each side to the angle across from it).
- L1: arc 8 label `68°` (amber); row `\angle BDC = \angle C = 68^\circ`. Shown: 68.
- L2: triangle AED tints faint violet; EA, ED ticks pulse; arcs 1 and 3 violet; dashed arrows ED → ∠A, EA → ∠ADE.
- L3: arc 3 label `44°`; row `\angle ADE = \angle A = 44^\circ`. Shown: 44.

## s1-line
- L0: line AC glows green end to end; the three arcs at D (3, 6, 8) pulse; tag "straight line: 180°". Shown: 180.
- L1: row `44^\circ + x + 68^\circ = 180^\circ`. Shown: 44, 68, 180.
- L2: rows `44^\circ + 68^\circ = 112^\circ`, `x = 180^\circ - 112^\circ`. Shown: 44, 68, 112, 180.
- L3: row completes `= 68^\circ`; arc 6 label → `68°` success green; choice (D) ticks green. **Strong motion beat**
  (answer reveal card/burst), chime at the END of the line.

## s2 (Solution 2: triangle E B D)
- L0: triangle EBD tints faint grey-blue; arcs 5 and 4 glow (they're the "?" we need).
- L1: triangle BDC: arcs 8, 9 `68°` pulse; row `68^\circ + 68^\circ = 136^\circ`. Shown: 68, 136.
- L2: row `\angle DBC = 180^\circ - 136^\circ = 44^\circ`; arc 7 label `44°`. Shown: 180, 136, 44.
- L3: the full ∠B arc `68°` pulses, then splits: row `\angle EBD = 68^\circ - 44^\circ = 24^\circ`; arc 5 `24°`. Shown: 68, 44, 24.
- L4: triangle AED: arcs 1, 3 `44°` pulse; row `44^\circ + 44^\circ = 88^\circ`. Shown: 44, 88.
- L5: row `\angle AED = 180^\circ - 88^\circ = 92^\circ`; arc 2 `92°`. Shown: 180, 88, 92.
- L6: line AB glows green; arcs 2 and 4 pulse together; row `\angle BED = 180^\circ - 92^\circ = 88^\circ`; arc 4 `88°`.
  Shown: 180, 92, 88.
- L7: triangle EBD glows; row `24^\circ + 88^\circ = 112^\circ`. Shown: 24, 88, 112.
- L8: row `x = 180^\circ - 112^\circ = 68^\circ` ✓. Shown: 180, 112, 68.
- L9: payoff: all nine arcs light in order 1→9 with their labels (44, 92, 44, 88, 24, 68, 44, 68, 68) and the counter
  `9 / 9`; small tag "double-check ✓". Shown: those nine labels, 9.

## traps (Common traps) — one red card per choice on the right; figure stays left
- L0: card (A) 24°: row `68^\circ - 44^\circ = 24^\circ` with "∠BDC − ∠A" under it; arcs 8 and 1 pulse red. Shown: 24, 68, 44.
- L1: arc 5 `24°` (at B) glows, tag "real angle, at B" and a red ✗ by arc 6. Shown: 24.
- L2: card (B) 44°: arcs 3 (`44°`) and 6 side by side pulse; tag "neighbor, not x". Shown: 44.
- L3: card (C) 64°: red row `180^\circ - 24^\circ - 92^\circ = 64^\circ` ✗. Shown: 64, 180, 24, 92.
- L4: arc 2 `92°` glows (inside AED), arc 4 `88°` glows green; row `180^\circ - 24^\circ - 88^\circ` ✓ (no result written:
  68 is already known, but keep this row short). Shown: 92, 88.
  (Struck rows must stay true: don't strike just the 92; strike the whole red row including `= 64°`.)
- L5: card (E) 88°: arc 4 `88°` at E with tag "corner E", red ✗; arc 6 tag "corner D". Shown: 88.

## variant (Your turn: new tick marks)
**OFF-SCALE figure V** (variant, try2; viewBox `0 0 320 370`, y down): A = (160, 35), B = (27.8, 332), C = (292.2, 332),
D = (204.7, 135.5) on AC, E = (100.1, 169.4) on AB. Segments ABC, BD, DE. Ticks: AB, AC one; BD, BC two; **DA and DE three**
(the three ticks move from E's sides to D's sides: animate them hopping). Drawn with ∠A = 48° (label `40°`): drawn x ≈ 30°,
far from 10 (verify.py `OFF variant`). Chip "not drawn to scale".
- L0: figure V with `40°` at A; AB, AC ticks. Shown: 40°.
- L1: BD, BC ticks; then the three-tick marks animate onto DA and DE; tag "new: DA = DE".
- L2: arc at D between DE and DB, `x°`, glows.
- try2: pause card (`hold 5`, `<Countdown seconds={5}>`), figure V + the variant text visible.

## variant-answer
- L0: rows `180^\circ - 40^\circ = 140^\circ`, `140^\circ \div 2 = 70^\circ`; `70°` at B and C. Shown: 180, 40, 140, 70.
- L1: ∠BDC `70°` (amber pair with ∠C). Shown: 70.
- L2: triangle AED: DA, DE ticks pulse; arcs at A and at E (∠AED) violet, `40°` each; dashed arrows DE → ∠A, DA → ∠AED.
  Shown: 40.
- L3: row `\angle ADE = 180^\circ - 40^\circ - 40^\circ = 100^\circ`; arc at D `100°`. Shown: 180, 40, 100.
- L4: line AC glows; rows `100^\circ + 70^\circ = 170^\circ`, `x = 180^\circ - 170^\circ`. Shown: 100, 70, 170, 180.
- L5: row completes `= 10^\circ`; x label `10°` green; chime at line end.

## recap (Recap)
- L0: card: two equal ticked sides with dashed arrows to the two angles across from them: "equal sides → equal angles
  across from them".
- L1: two mini icons: a straight line with three arcs `= 180°`, a triangle with three arcs `= 180°`. Shown: 180.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Spot the tick marks!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"9 Angles. 1 Clue."**; figure F (OFF-scale) big, with ticks, `44°` at A, `x°`
glowing at D, and the other seven arcs grey with "?". No answer, no choices, no 68 / 24 / 88 anywhere.

## meta.json (`videos/2026-11-19-angle-chase-44/meta.json`)
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-624`, posts `[]`, `"mp4": "pending"` if app-first.
- title (46 chars): `Nine Angles, One Clue: Find x | AMC 8 Geometry`
- description:
```
One angle is given, three pairs of sides match, and x hides at point D. Can you chase it down?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on angle chasing with equal sides, solved two ways: angles on a straight line and the angles of a triangle. (Level 5 of 5)
Vantee fills in all nine angles of the picture, one clue at a time, and shows why each wrong choice is tempting.
Then try a new set of tick marks on your own.

<chapter lines from tts.py>

Sound effects: Freesound (CC0).
```
- pinned_comment: `In triangle ABC, AB = AC and angle A = 44°. D is on AC with BD = BC, and E is on AB with EA = ED. What is x, angle BDE? Comment your answer before you watch the solution!`
