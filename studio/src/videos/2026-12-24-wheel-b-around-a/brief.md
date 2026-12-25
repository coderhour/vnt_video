# Brief: 2026-12-24-wheel-b-around-a

Answer **600, choice D (index 3)**. Variant answer **1260**. Parent `2026-11-18-coin-rolls-around` (only its one-coin warm-up and test fit).
Prompt (verbatim): "Wheel A has a radius of 4 cm and is held still. Wheel B has a radius of 6 cm and rolls without slipping once around the outside of A, until it is back where it started. Through how many degrees does wheel B turn?"
Choices A–E: 240, 360, 540, 600, 900 (degrees). Lines are 0-based within each scene. The bank has no figure.

## Figure
- A gray, fixed, center (0, 0). B green tint with a purple arrow from its center to its rim, starting on top, arrow up, moving CLOCKWISE.
- **Before the pause (intro to try1) OFF-scale**: A 90 px, B 190 px radius, small tag "not to scale" (measuring it gives about 530,
  nearest 540; asserted in verify.py). B stays on top: no trip, no arrow turning.
- **From `roll` on TRUE scale**: radii 4 : 6 (A 80 px, B 120 px; center circle 200 px). For sweep s, B's arrow is at φ = s × 10/4 × 4/6 = s × 5/3.
  After a full trip φ = 600 = 1 turn + 240, so the arrow does NOT end upright.

## Not on screen before
- 600 or 5/3: before `carry` 3 and `center` 6. The 240° and 360° parts: before `roll` 2 and `carry` 1. 1260 or 3½: before `variant-answer`.

## Scenes
- intro 0: NEW. Big wheel resting on the small one (off-scale); "?" on "turns".
- question 0–3: NEW 0–2: label A `4 cm`, "held still"; label B `6 cm`, curved direction arrow; choice row on "choices". 3 same.
- asked 0: question card + choice row beside the figure; NEW, matching tick marks on the two rims at the contact. 1: same, goal chip "total turn = ?°". try1: same pause card.
- warmup 0–4: parent's one-coin warm-up figure (two equal coins). 0 and 3 NEW words; 3 shows "2 turns", equal rims unrolled as equal bars.
  4: chips "rolling along the edge" and "carried around".
- roll 0–2: NEW. Unroll A's rim to a bar `2π × 4 = 8π`, B's rim to a bar `2π × 6 = 12π`; 8π fills 8/12 = 2/3 of B's bar; `2/3 × 360° = 240°`.
- carry 0–1: NEW. A glue dot at the contact; A and B rotate together once as a rigid piece (φ = s here), arrow makes one full turn; `360°`.
  2: `240° + 360°`. 3: `= 600°`, chip D green, chime; then one true roll around (φ = 5/3 s).
- center 0: true-scale wheels, center path. 8: a wheel rolling around a box. 1: flat road, one turn per circumference. 2–3: warm-up coins, center circle radius 2, `4π ÷ 2π = 2`.
  4: `4 + 6 = 10`. 5: center circle `20π`. 6: `20π ÷ 12π = 5/3`. 7: `5/3 × 360° = 600°`, check.
- traps 0–6: below; 6 is a habit card with the two chips "how much rolling?" and "how much carrying?".
- variant 0–1: NEW. Still wheel radius 5, rolling wheel radius 2. No arrow turning. try2: same.
- variant-answer 0: rims `10π`, `4π`, `10/4 = 2½`. 1: `2½ + 1 = 3½`. 2: `3½ × 360°`. 3: `1260°`, green, chime (arrow ends pointing DOWN).
  4: center circle radius 7, `14π`. 5: `14π ÷ 4π = 3½`, check.
- recap 0: NEW, "rolling + 1 full turn" (once around the OUTSIDE). 1: NEW, "center's path ÷ rolling wheel's circumference". 2: same, "Keep rolling!".

## Traps
- A 240 (line 0): only the rolling (bank note).
- B 360 (line 1): only the trip around (bank note).
- C 540 (lines 2–4): flipped ratio 6/4 = 1½ turns, and no trip. Bars: 8π is shorter than 12π, so less than one turn.
- E 900 (line 5): flipped ratio plus the trip, 540 + 360 (bank note).

## Thumb
Chip "AMC 8 Practice". Hook "Once Around A" ("Around" red). Figure: off-scale wheels with labels 4 and 6 and a "?". No arrow trail, no numbers from the choices.
