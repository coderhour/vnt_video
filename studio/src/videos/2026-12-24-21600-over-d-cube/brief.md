# Build brief: 2026-12-24-21600-over-d-cube

Question `amc_practice_amc8_number_theory_template:c1-270` (level 4). Answer **C = 4** (index 2). Variant (same for 8000) answer **6**.
TWIN of `2026-12-14-beads-square-shares` (720 ÷ d a perfect square): same flip idea, cubes instead of squares, no Greta and no beads.
`narration.json` and `verify.py` are the contract. L0 = first line. 1920×1080, stage above y ≈ 860, maths ≥ 48 px. Badge "AMC 8-style". Pauses hold 5. Chime at the end of both reveals.

Prompt (verbatim): "How many positive divisors \(d\) of \(21600\) make \(\frac{21600}{d}\) a perfect cube?" (render with `\dfrac`)
Choices: A 2, B 3, C 4, D 6, E 8.

## Reuse from the parent
The exponent dials of its `sol2`: new ranges 2: 0–5, 3: 0–3, 5: 0–2; green ticks 0 and 3 (not the even ones). The `share ↔ d` arrow of `sol1-flip`, relabelled "cube ↔ d". Drop the bead jar, the bead piles and the square list.
New: isometric unit-block cubes (1, 2, 3 on a side; 216 as a 6-wide cube).

## Not on screen too early
- 4 as a count, ✓ on C, or a set of 4 cubes: not before sol1-count L6 (L5 shows `2 × 2 × 1`, no result). The four cubes are listed first in sol2 L4.
- No factorization and no "multiple of three" before the pause.
- Variant count 6 not before variant-answer L4. Nothing to scale (no figure).

## Scenes
- **intro**: `21600 ÷ ▢ =` and an outlined cube with "?".
- **question**: prompt card at L0; L1 marks "divisors d of 21600"; L2 marks `\dfrac{21600}{d}` and "perfect cube"; L3 pulses the choices.
- **asked**: L0 a 2×2×2 block, `2 × 2 × 2 = 8`. L1 one block, `1 × 1 × 1 = 1`. L2 `21600 ÷ 21600 = 1` (a quotient, never the word "remainder").
- **try1**: pause card, question and choices visible.
- **sol1-flip**: L0 "hunt for d" greyed, "hunt for the cube" green. L1 arrow cube ↔ d. L2 `21600 = 216 × 100`. L3 `216 = 6 × 6 × 6`, tiles 2 2 2 3 3 3. L4 `100 = 2·2·5·5`, tiles added. L5 tiles sorted: five 2s, three 3s, two 5s.
- **sol1-count**: L0 rule card, three equal groups. L1 multiples of three: 0, 3, 6, 9. L2 dial 2: ticks 0 and 3 green, a ghost 6 past the end, "2 choices". L3 dial 3: 0 and 3, "2 choices". L4 dial 5: only 0, a ghost 3 past the end, "1 choice". L5 `2 × 2 × 1`. L6 `= 4` big green. L7 ✓ on C.
- **sol2**: L0 `cube = root × root × root`. L1 two 2s ×3 = 6 > 5, struck. L2 two 3s ×3 = 6 > 3, struck; one 5 ×3 = 3 > 2, struck. L3 `2 × 3 = 6`, roots 1, 2, 3, 6. L4 cubes 1, 8, 27, 216 under them. L5 d under each: 21600, 2700, 800, 100. L6 "see every d".
- **traps** (red cards): L0 A 2 dial 2 only. L1 B 3: list 1, 8, 27 with 216 missing. L2 D 6: tick 1 lit on dial 3, `2 × 3 = 6`. L3 E 8: tick 2 lit on dial 5, `2 × 2 × 2 = 8`, 25 struck.
- **variant**: same prompt with 8000. **try2**: pause.
- **variant-answer**: L0 `8000 = 8 × 1000`, tiles six 2s, three 5s. L1 dial 2: 0, 3, 6. L2 dial 5: 0, 3. L3 `3 × 2`. L4 `= 6` green. L5 cubes 1, 8, 64, 125, 1000, 8000.
- **recap**: L0 arrow cube ↔ d. L1 dial ticks 0, 3, 6. L2 `<SignOff start={at(scene, 2, 0.5)} text="Happy hunting!" />`.

## Traps in one line each
A 2 counts the 2s only · B 3 misses 216 · D 6 allows a single 3 · E 8 allows two 5s.

## Thumb
Chip "AMC 8 Practice", hook **"What Makes a Cube?"**. Figure: `21600 ÷ ?` with an outlined block cube. No count, no list.
