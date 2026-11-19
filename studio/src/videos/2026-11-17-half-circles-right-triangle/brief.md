# Build brief: 2026-11-17-half-circles-right-triangle

AMC 8-style practice explainer (skill `.claude/skills/math-explainer/SKILL.md`, steps 4–8).
Question: `amc_practice_amc8_geometry_template:c1-759` (`python3 .claude/skills/math-explainer/scripts/pick_question.py --show amc_practice_amc8_geometry_template:c1-759`).
Answer: **C, 54**. `narration.json` (57 lines) and `verify.py` are the contract: do not change maths or meaning
(reword only when TTS mishears, and list every reworded line). Line numbers below are 1-based within each scene.
Reference builds: `2026-11-16-square-in-semicircle` (half circle + equation rows on a right panel), `2026-10-29-triangle-in-square`.
Hook pattern: surprise (the moons are bounded only by arcs, yet their area has no pi).

The maths: shaded = two "moons" (lunes of Hippocrates; never say that name on screen or aloud). Half circle on a side s has
area (π/8)·s², and 81 + 144 = 225, so the two small half circles = the big one; therefore moons = triangle = ½·9·12 = 54.
Never show 54 before `caps` L3, and never show the moons' separate areas (22.6 / 31.4, not said).

Likely TTS reword spots: "pi" (heard "pie"); "eighty-one over eight pi"; "Half the side, squared" (halves L5). If "over eight pi"
mishears, "eighty-one eighths of pi" is an OK reword.

## Colours (one per quantity, whole video, figure AND KaTeX)
- **leg 9 + its half circle** = blue #3c83f6 (outline tint when highlighted, the "9", every 81 / `\dfrac{81}{8}\pi`).
- **leg 12 + its half circle** = amber #f59f0a (the "12", 6, 36π, 18π, 144, `\dfrac{144}{8}\pi`).
- **longest side 15 + big half circle** = violet `C.violet` #7b61ff (the "15", 225, `\dfrac{225}{8}\pi`, caps).
- **triangle / 54** = primary green `C.primary` #0cc281 (triangle fill when its area is found; the moons tint green on the answer).
- **moons (shaded)** = the bank's grey #d9d9d9 (keep a dark-mode token); outlines ink.
- Traps red `C.error` #ef4343; correct answer success green.

## Figure H (base = bank SVG, same orientation: screen y down)
Transform every bank coordinate: screen = (320 + 48/14 · x_bank, 540 + 48/14 · y_bank) (1 unit = 48 px; bank 14 px/unit).
- C (right angle) = (320, 540). A (top of leg 9) = (320, 108). B (end of leg 12) = (896, 540). Hypotenuse A–B.
- Small half circle on CA: center (320, 324), r 216, bulges LEFT to x 104. Path `M 320 108 A 216 216 0 0 0 320 540`.
- Small half circle on CB: center (608, 540), r 288, bulges DOWN to y 828. Path `M 320 540 A 288 288 0 0 0 896 540`.
- Big half circle on AB: center (608, 324), r 360, bulges toward C and passes exactly through C.
  Path `M 320 108 A 360 360 0 0 0 896 540` (same flags as the bank). Its deepest points past the legs: x 248 (at y 324), y 684 (at x 608).
- Shading exactly as the bank: grey small half discs, white big half disc on top (covers the triangle), ink outlines 3 px, right-angle
  mark at C (bank polyline scaled: 34 px square). Labels 48 px: "9" at about (362, 330) (inside, right of leg CA), "12" at about (608, 505)
  (inside, above leg CB). Label "15" appears only from `hyp` L3, outside the hypotenuse at about (645, 280).
- **Caps** (used from `caps`): cap A = big disc ∩ {x < 320} (a thin lens left of leg CA, inside the left half circle, max width 72 px);
  cap B = big disc ∩ {y > 540} (lens below CB, max depth 144 px). Build them as the big circle clipped by those half-planes.
- **Moons** = small half disc minus its cap. Moon A spans x 104–248 at y 324; moon B spans y 684–828 at x 608.
- Stage: figure on the left (x 104–896, y 108–828); right panel x 1000–1880 for question card / equation rows (KaTeX ≥ 56 px, `\dfrac`),
  rows from y 160, ~105 px apart. Keep every row inside x 1880. Captions own y > 860.

## Scenes
- **intro** L1 (frame 0: Figure H on screen, labels 9 and 12): the two moons glow (pulse their grey to a brighter tint and back); their
  bounding arcs re-trace in ink. On "no pi!" a red chip with `\pi` and a red strike through it pops beside the figure at about (1200, 400).
  Text on screen: nothing else (no 54, no choices yet).
- **question** L1–L4: question card (prompt text, 48 px) on the right panel. L1 "9" and "12" pulse (blue / amber). L2 the two small
  half circles' outlines tint blue / amber. L3 the big arc traces in violet. L4 the moons pulse; choices row (chips A–E, ≥ 48 px):
  A 27, B 36, C 54, D 72, E 108. Full question + choices on screen by ~8 s. L5 name line: nothing new.
- **asked** L1 C dot pulses with a tag "on the big arc"; the big arc glows violet from A through C to B. L2 moons pulse; a moon's outer arc
  glows blue/amber (its small half circle), its inner arc violet (the big one). L3 row `\text{moons, total} = \,?` .
- **try1** pause card, `<Countdown seconds={5}>`, figure + choices still visible.

## Solution 1: count every piece (hyp, halves, caps, shaded)
- **hyp** rows: L1 `9^2 + 12^2`. L2 `81 + 144 = 225`. L3 `225 = 15^2`, then label "15" (violet) on the hypotenuse; row `\text{longest side} = 15`.
- **halves** (clear rows; keep a small "15" chip if needed):
  L1 row `\text{circle} = \pi \times r \times r`, then `\text{half circle} = \tfrac{1}{2} \times \text{circle}` (use `\dfrac12`).
  L2 amber radius from (608, 540) down to (608, 828), label "6"; row `r = 12 \div 2 = 6`.
  L3 rows `\pi \times 6 \times 6 = 36\pi` and `\dfrac{36\pi}{2} = 18\pi`; the lower half circle tints amber.
  L4 boxed row `\text{half circle} = \dfrac{\pi}{8} \times \text{side} \times \text{side}`.
  L5 rows `(\text{side} \div 2)^2 = \dfrac{\text{side}^2}{4}` and `\dfrac12 \times \dfrac14 = \dfrac18`.
  L6 rows `12 \times 12 = 144` and `\dfrac{144}{8} = 18\ \checkmark`; then the first legend row (swatch + value): amber `\dfrac{144}{8}\pi`.
  L7–L8 the legend grows: blue `9 \times 9 = 81 \;\to\; \dfrac{81}{8}\pi` (L7, left half circle tints blue), violet `15 \times 15 = 225 \;\to\; \dfrac{225}{8}\pi`
  (L8, big half circle outline glows violet).
  L9 row `81 + 144 = 225` (colored). L10 row `\dfrac{81}{8}\pi + \dfrac{144}{8}\pi = \dfrac{225}{8}\pi`; both small half discs glow,
  then the big half circle glows; a "=" badge. Keep this row as a chip for the next scenes.
- **caps** L1 the big half disc tints pale violet; then its triangle part turns pale green and the two caps stay darker violet; label "cap"
  (40–48 px) on each with a short leader line, labels placed in the moon areas (about (176, 324) → cap A, (608, 760) → cap B).
  L2 leg CA highlights blue and cap A flashes, then cap B with leg CB amber; the caps visibly sit inside the small half circles.
  L3 row `\dfrac12 \times 9 \times 12 = 54`; green "54" (≥ 72 px) in the triangle at about (512, 396).
  L4 row `\text{caps} = \dfrac{225}{8}\pi - 54`.
- **shaded** L1 each small half circle (blue / amber tint) has its cap cut away (cap slides/fades out), leaving the moon.
  L2 the reminder row `\dfrac{81}{8}\pi + \dfrac{144}{8}\pi = \dfrac{225}{8}\pi` glows (both small half discs glow). L3 row
  `\text{moons} = \dfrac{225}{8}\pi - \text{caps}`. L4 row `= \dfrac{225}{8}\pi - \left(\dfrac{225}{8}\pi - 54\right)`, then
  `= \dfrac{225}{8}\pi - \dfrac{225}{8}\pi + 54` with BOTH π terms struck through (the row still reads `+ 54`, true).
  L5 row `= 54`; the moons tint green; after the `<short pause>`, choice C chip turns success green with ✓, soft chime at the END of
  the line (Answer component). This is the strong motion beat.

## Solution 2: the whole outline (outline)
- L1 the outer boundary of the whole picture traces thick ink: A → (left arc) → C → (bottom arc) → B → (hypotenuse) → A. Inside arcs dim.
- L2 the region fills as green triangle + blue and amber small half discs; row `\text{triangle} + \text{small halves}`.
- L3 the same region re-fills as violet big half disc + grey moons; row `\text{big half} + \text{moons}`.
- L4 the two rows join: `\text{triangle} + \text{small halves}` / `= \text{big half} + \text{moons}` (two lines aligned at "=", it is too wide for one).
- L5 reminder chip `\dfrac{81}{8}\pi + \dfrac{144}{8}\pi = \dfrac{225}{8}\pi`; then strike "+ small halves" and "big half +" (strike each term WITH its plus sign,
  so the struck row reads triangle = moons).
- L6 row `\text{triangle} = \text{moons} = 54` (green). L7 pill "curvy parts match → cross them off, skip the π".

## traps (Figure H small on the left; one trap card per choice on the right, red header with the choice chip)
- L1 card E `108`: row `9 \times 12 = 108` (red), under it `\dfrac12 \times 9 \times 12 = 54` (green).
- L2 card A `27`: row `54 \div 2 = 27`; one moon only highlighted.
- L3 the word "total" in a question snippet underlined; both moons tinted in two different colors with a "≠ same size" tag (no areas).
- L4 card B `36`: the triangle's three sides trace red with labels 9, 12, 15; row `9 + 12 + 15 = 36`.
- L5 tag "length, not area".
- L6 card D `72`: row `\dfrac12 \times 12 \times 12 = 72`.
- L7 small diagram in the card: a right triangle with legs labelled 12 and 12 (red ✗) next to the real 9 and 12.
- L8 habit pill "half circles on a right triangle → Pythagoras on their areas".

## variant (Figure V: legs 5 and 12, longest side 13; same construction and transform idea, 1 unit = 48 px)
C = (320, 540), A = (320, 300), B = (896, 540). Left half circle center (320, 420), r 120 (to x 200). Bottom half circle center (608, 540),
r 288 (to y 828). Big half circle center (608, 420), r 312, through C: `M 320 300 A 312 312 0 0 0 896 540`. Shade like Figure H.
- **variant** L1 Figure V with labels "5" (vertical leg, blue), "13" (hypotenuse, violet) and "?" on the horizontal leg. NEVER show 12 or 30 here.
  L2 row `\text{total shaded} = \,?` (no choices). **try2** pause card, `<Countdown seconds={5}>`.
- **variant-answer** L1 row `13^2 - 5^2`. L2 rows `169 - 25 = 144`, `144 = 12^2`; "?" turns into "12" (amber).
  L3 row `\text{moons} = \text{triangle}`, then `\dfrac12 \times 5 \times 12`; after the `<short pause>` answer badge `30` (success green,
  chime at end of line), moons + triangle tint green. L4 row `25 + 144 = 169 = 13^2\ \checkmark`.

## recap
L1 Figure H with the small half circles blue / amber and the big one violet; row `\text{leg halves} = \text{big half}`.
L2 moons and triangle tint green; row `\text{moons} = \text{triangle}`; tag "small ones bulge out, big one bulges in".
L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook 96 px: **"Where did π go?"** (π in red); Figure H big (grey moons, labels 9 and 12, big arc).
Never 54, never the answer, no choices, no captions.

## Chapters (expected)
The question 0:00 · Solution 1: count every piece · Solution 2: the whole outline · Common traps · Your turn: a new triangle ·
New triangle: the answer · Recap. (Each ≥ 10 s; "Your turn" covers variant + try2.)

## meta.json text
- **title** (67 chars): `AMC 8 Practice: Half Circles on a Right Triangle — Where Did Pi Go?`
- **description** (line 1, then 3 kid lines, then the chapter lines from tts.py):
  ```
  AMC 8 practice problem on half circles drawn on the sides of a right triangle, solved with the Pythagorean theorem and area bookkeeping. (Level 5 of 5)
  A right triangle with legs 9 and 12 has a half circle on every side. What is the total area of the two shaded moon shapes?
  Vantee works out every half circle's area, then shows a slicker way that compares whole shapes.
  Plus the traps behind every wrong choice, and a new triangle for you to try.
  ```
- **pinned_comment**: `A right triangle has legs 9 and 12. Half circles are drawn outward on the two legs, and a half circle is drawn on the longest side toward the right angle. What is the total area of the two shaded regions? Comment your answer before you watch the solution!`
- `"created": "2026-11-17"`, `"question_id": "amc_practice_amc8_geometry_template:c1-759"`, `"posts": []`.
