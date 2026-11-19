# Builder brief: 2026-11-18-octagon-acute-triangle

Question `amc_practice_amc8_mock_test_template:c2-405` (no bank figure). Answer **B = 1/7** (8 acute of 56).
Variant (regular decagon) answer **1/6** (20 of 120).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: which is bigger / guess first.

Choices (letters fixed): A `\dfrac{1}{14}`, B `\dfrac{1}{7}`, C `\dfrac{3}{14}`, D `\dfrac{2}{7}`, E `\dfrac{3}{7}`.
Prompt on screen (bank text): "Three different vertices of a regular octagon are chosen at random. What is the probability that
they form a triangle in which all three angles are less than 90°?" (The voice says "corners"; same meaning.)

## Global rules
- Never show 1/7, 8/56 or "B" as the answer before `sol1-count` L3 (after the short pause). Never show 1/6, 20 or 120
  for the decagon before `variant-answer` (20 first appears at L3, 120 at L4, 1/6 at L5). No counter that ticks through
  a choice value (the ×8 rotation counter in `sol1-count` L2 is fine: 8 is not a choice).
- **Octagon figure** (central object, stage left): regular octagon, corner 0 at the top, numbered clockwise
  (numbers are internal; do NOT label corners on screen, the narration never names them). Circumcircle drawn thin grey,
  center dot visible. Screen coordinates (center (560, 450), R = 320, y down):
  `0 (560,130)  1 (786.3,223.7)  2 (880,450)  3 (786.3,676.3)  4 (560,770)  5 (333.7,676.3)  6 (240,450)  7 (333.7,223.7)`.
  Corner dots r ≈ 12; a chosen corner = filled primary `#0cc281`, r ≈ 16. Equation rows / chips go on a right panel
  (x ≈ 1000–1860). Stage above y ≈ 860 (bottom corner 4 is at 770, keep its labels above 840).
- **Gaps** = steps between consecutive chosen corners going around clockwise. Show a gap as a colored arc on the
  circumcircle (outside the octagon) with its number (≥ 48 px) at the arc's midpoint, outside the circle.
- Colors: acute / correct = success `#21c45d`; right or obtuse example = red `#ef4343` (trap use only); neutral
  triangle = purple `#7b61ff`. Angle labels in degrees, ≥ 48 px, `22.5^\circ`, `67.5^\circ` (decimals on screen are fine;
  the voice says "twenty-two and a half").
- No "!" factorial, no `C(n,k)`, no Σ. Write `\dfrac{8\times7\times6}{3\times2\times1}`. Fractions `\dfrac`, ≥ 48 px.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.
- Triangles used below (all checked in `verify.py`): right example `{0,1,4}` (gaps 1,3,4; right angle at corner 1;
  side 0–4 is a vertical diameter); acute model `{1,4,7}` (short side 7–1 skips corner 0; gaps 7→1 = 2, 1→4 = 3,
  4→7 = 3; angle 45° at corner 4, 67.5° at corners 1 and 7); fixed-corner triangles `{0,3,5}` (tip),
  `{0,2,5}` and `{0,3,6}` (corner 0 at an end of the short side); right-isosceles trap `{0,2,4}` (gaps 2,2,4).

## intro (1 line, chapter "The question")
- L0 (frame 0): octagon big, centerd. Two small octagons (or two overlaid triangles, faded alternately) labeled
  "all sharp" (green triangle `{1,4,7}`) and "not" (red triangle `{0,1,2}`, the wide one), a big "?" or balance scale
  between the labels "majority?" / "minority?". No numbers.

## question (5 lines) — full prompt + choices on screen by ~8 s
- L0: octagon moves left; prompt card on the right (bank text). Chip "AMC 8-style". Three corners light up (1, 3 and 0: triangle `{0,1,3}`, gaps 1,2,5, obtuse)
  and a triangle draws between them. Shown: 3 (in the prompt).
- L1: Mark-sweep "all three angles are less than 90°". Shown: 90°.
- L2: choices row A–E appears (all five at once; L2 voices A–C). Shown: 1/14, 1/7, 3/14.
- L3: pulse D and E. Shown: 2/7, 3/7.
- L4: name line (shared clip). Nothing new. Poster fallback: ~1 s into L2.

## asked (2 lines)
- L0: chip "every angle < 90°" → "acute triangle" (green). Shown: 90°.
- L1: fraction card `\dfrac{\text{acute triangles}}{\text{ALL triangles}}`. No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-total, Solution 1: count the gaps (3 lines). Right panel rows.
- L0: three empty slots "1st, 2nd, 3rd corner" fill with "8", "7", "6". Shown: 8, 7, 6.
- L1: one triangle's three corners shown as A-B-C mini tiles reshuffling through the 6 orders (6 small rows, or a ×6
  counter); row `3\times2\times1 = 6`. Shown: 3, 2, 1, 6.
- L2: row `\dfrac{8\times7\times6}{3\times2\times1} = \dfrac{336}{6} = 56` "triangles" (boxed, keep in a corner chip
  for later). Shown: 8, 7, 6, 336, 6, 56.

## sol1-angle (5 lines). Key visual: center angle vs corner angle on the same arc.
- L0: circumcircle draws through all 8 corners. Shown: 8 (chip "8 corners", optional).
- L1: radii from the center to corners 0 and 1; wedge at the center labeled `45^\circ`; row `360^\circ \div 8 = 45^\circ`.
  The 8 equal arcs tick in one by one (one step = one arc). Shown: 360, 8, 45.
- L2: keep the arc 0→1 highlighted (thick purple). Draw chords from corner 5 to corners 0 and 1: the corner angle at 5
  facing that arc, label "half". Rule chip: "corner angle = ½ × center angle". No new numbers (½ is the "HALF").
- L3: corner-5 angle labeled `22.5^\circ`; row `45^\circ \div 2 = 22.5^\circ` "per step". Shown: 45, 22.5.
- L4: octagon's own corner 0: angle between sides 0–7 and 0–1. Highlight the arc it faces: 1→2→…→7, six steps, number
  "6" on the arc. Row `6 \times 22.5^\circ = 135^\circ` with a green check chip "= octagon's angle". Shown: 6, 22.5, 135.

## sol1-gaps (5 lines). Triangle `{0,1,4}`.
- L0: triangle `{0,1,4}` (purple) draws; three gap arcs grow around the circle in three colors, no numbers yet;
  chip "gaps add up to 8". Shown: 8.
- L1: gap numbers appear: 0→1 "1", 1→4 "3", 4→0 "4". Side 0–4 turns red and a dashed line shows it passing through
  the center dot, label "diameter". Shown: 1, 3, 4.
- L2: right-angle square mark at corner 1 (it faces the 4-step arc 4→0); row `4\times22.5^\circ = 90^\circ`, red X
  on the triangle. Shown: 4, 22.5, 90.
- L3: rule chip "every gap ≤ 3" (green). Shown: 3, 90 (chip "under 90°" if you show it).
- L4: row `3+3+3 = 9` then, under it, `2+3+3 = 8` ("one gap drops to 2"). Do NOT strike 9 (the row stays true).
  Shown: 3, 9, 8, 2.

## sol1-count (4 lines). Triangle `{1,4,7}`.
- L0: green triangle `{1,4,7}`, gap arcs "2" (7→1), "3" (1→4), "3" (4→7). Angle labels: `45^\circ` at corner 4,
  `67.5^\circ` at corners 1 and 7. Shown: 2, 3, 3, 45, 67.5 (twice).
- L1: short side 7–1 glows; corner 0 (the skipped one) pulses; then corner 4 (straight across from 0) pulses with a dashed
  line 0–4 through the center. Shown: 2 (the "two-step gap").
- L2: slide ONE green triangle around through its 8 rotations (step corner to corner, never a smooth tween through
  in-between positions), leaving faint ghosts, counter `×8`. Ghosts very faint (opacity ≈ 0.12) so it doesn't mesh.
  Shown: 8.
- L3: row `\dfrac{8}{56} = \dfrac{1}{7}` (1/7 appears after the short pause); answer badge **B · 1/7**, chime at the END
  of the line. Strong motion beat #1. Then the intro's "majority? / minority?" chip returns with "minority" ticked.
  Shown: 8, 56, 1/7.

## sol2, Solution 2: fix one corner (5 lines).
- L0: corner 0 (top) turns purple and gets a pin icon; the other 7 dim. No numbers.
- L1: the 7 other corners light; row `\dfrac{7\times6}{2} = 21` "pairs". Shown: 7, 6, 2, 21.
- L2: triangle `{0,3,5}` (green) with gap arcs 3 (0→3), 2 (3→5), 3 (5→0); corner 0 labeled "tip". Chip "2, 3, 3".
  Shown: 2, 3, 3.
- L3: two more mini-octagons beside it: `{0,2,5}` (short side 0–2) and `{0,3,6}` (short side 6–0), corner 0 marked
  "end". Tally `1 + 2 = 3`; row `\dfrac{3}{21} = \dfrac{1}{7}` with a green check. Shown: 3, 21, 1/7 (and 1, 2 in the tally).
- L4: chip "every corner looks the same → fix one". No numbers.

## traps, Common traps (7 lines). One red card per wrong choice; the correct 8 stays as a green chip.
- L0 (chapter card "Common traps" carries the title; the voice starts on the trap): card **E 3/7**: row `3 \times 8 = 24`, `\dfrac{24}{56} = \dfrac{3}{7}`. Shown: 3, 8, 24, 3/7 (56 in the fraction).
- L1: on the 8 rotation ghosts: the green triangle `{1,4,7}` lights from each of its 3 corners (3 pins on one triangle);
  row `24 \div 3 = 8` (green). Shown: 3, 24, 8.
- L2: card **C 3/14**: handshake icon, row `24 \div 2 = 12`, `\dfrac{12}{56} = \dfrac{3}{14}`, red X. Shown: 24, 2, 12, 56, 3/14.
- L3: card **D 2/7**: `\dfrac{16}{56} = \dfrac{2}{7}`, row `8 \times 2 = 16` "counted twice". Shown: 2/7, 16, 56 (8 and 2 in the row).
- L4: same card: red triangle `{0,2,4}` with gap arcs 2, 2, 4, a right-angle mark at corner 2 and side 0–4 through the
  center; row `8 + 8 = 16`; `4\times22.5^\circ = 90^\circ`. Shown: 2, 2, 4, 8, 90 (16 kept from L3).
- L5: card **A 1/14**: row `\dfrac{336}{3} = 112` (red) next to the correct `\dfrac{336}{6} = 56` (green). Shown: 336, 3, 6, 112.
- L6: `\dfrac{8}{112} = \dfrac{1}{14}`, red X; small chip "3 corners → 6 orders". Shown: 8, 112, 1/14, 3, 6.

## variant, Your turn: a variant (2 lines)
- L0: regular decagon, corner 0 at top, center (560, 450), R = 320, clockwise:
  `0 (560,130) 1 (748.1,191.1) 2 (864.3,351.1) 3 (864.3,548.9) 4 (748.1,708.9) 5 (560,770) 6 (371.9,708.9)
  7 (255.7,548.9) 8 (255.7,351.1) 9 (371.9,191.1)`. Chip "10 sides". Card: "Three different corners of a regular
  decagon are chosen at random. P(acute triangle)?" Shown: 10, 3.
- L1: three corners light, a "?" triangle. No numbers. No choices row (open answer).

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer (6 lines)
- L0: dashed diameter 0–5 through the center; arc 0→5 labeled "5" "half way"; right-angle hint `90^\circ`. Shown: 10, 5, 90.
- L1: chip "every gap ≤ 4"; row `4+4+4 = 12` "2 too many" (vs 10). Shown: 4, 12, 2, 10.
- L2: two pattern rows: `2+4+4 = 10` and `3+3+4 = 10`, each with a mini decagon: `{0,2,6}` (gaps 2,4,4) and `{0,3,6}`
  (gaps 3,3,4). Shown: 2, 4, 4, 3, 3, 4 (and 10).
- L3: the odd gap (2 in the first, 4 in the second) glows; `×10` under each; row `10 + 10 = 20`. Shown: 10, 10, 20.
- L4: row `\dfrac{10\times9\times8}{6} = 120`. Do NOT show 720 (not said). Shown: 10, 9, 8, 6, 120.
- L5: row `\dfrac{20}{120} = \dfrac{1}{6}` (1/6 after the short pause), success badge, chime at END of line. Shown: 20, 120, 1/6.

## recap (3 lines)
- L0: octagon with green triangle `{1,4,7}` and its gap arcs 2, 3, 3. Shown: (the arc numbers 2, 3, 3 may stay).
- L1: rule card: "Acute ⇔ every gap < half the way around". The diameter dashed for reference. No other numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Go find sharp triangles!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook at 96 px: **"All angles under 90°?"** (90° can be red/accent).
- Figure: the octagon big, three corners lit (use `{0,1,3}`, the obtuse triangle from the question scene, NOT the acute
  shape), a dashed purple triangle with a big "?" inside. No fractions, no choices, no captions.

## meta.json (videos/<slug>/meta.json, no `status`)
- `title`: `Octagon Triangles: How Rare Is All-Sharp? | AMC 8 Probability` (61 chars)
- `description`:
  ```
  Pick 3 corners of a regular octagon at random. What's the chance all three angles of the triangle are under 90°?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on geometric probability with acute triangles in a regular octagon, solved by counting the gaps between corners around a circle and by fixing one corner. (Level 5 of 5)
  Learn why an angle on a circle is half the center angle, how a diameter makes a right angle, and how to count triangles without double counting.
  Then try the decagon version yourself!

  <chapter lines from tts.py>
  ```
- `pinned_comment`: `Three different corners of a regular octagon are picked at random. What's the probability all three angles of the triangle are less than 90°? A) 1/14  B) 1/7  C) 3/14  D) 2/7  E) 3/7. Comment your answer before you watch the solution!`
- `created`: `2026-11-18`, `question_id`: `amc_practice_amc8_mock_test_template:c2-405`, `posts`: [].
