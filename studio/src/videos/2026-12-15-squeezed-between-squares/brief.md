# Builder brief: 2026-12-15-squeezed-between-squares

Question `amc_practice_amc10_number_theory_template:c1-641` (AMC 10, level 5): sum of all positive integers n for which
N = n⁴ + 2n³ + 2n² + 81 is a perfect square. Choices A 2, B 8, **C 10** (correct_index 2), D 16, E 18.
`verify.py` passes (brute force to 200 000: n = 2, 8; variant with +25: n = 4 only, sum 4).
60 narration lines, `caption_digits: true` (+ one `captions` override for "(n² + n)²"). Hook pattern: **trap-first** (as assigned).
Sign-off: "Keep exploring, and I'll see you next time!" → `<SignOff start={at('recap', 3, 0.1)} text="Keep exploring!" />`.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Duplicate check: no existing video or 2026-12-15 sibling uses "polynomial squeezed between consecutive squares"
(closest: `2026-12-01-quartic-square-split` is a root-sum quartic, unrelated).
Chosen thumb hook: **"One More Hides!"**

## Visual language (number theory, no bank figure)
- Main object: the expression **N = n⁴ + 2n³ + 2n² + 81** in KaTeX (≥ 64 px), top centre (y ≈ 170) through most scenes.
- **Square ladder** (the recurring figure): a vertical number line (x ≈ 1450, y 200 → 800) with rungs at perfect squares, labelled
  "b²" and "(b+1)²" (later actual numbers). N is an amber dot sitting on the ladder; the space between b² and (b+1)² is a shaded
  band labelled "gap = 2b + 1"; the distance from b² up to N is a green brace labelled "extra = n² + 81". This is the "squeeze".
- Working panel on the left (x 120 → 1250): one idea per row, KaTeX ≥ 56 px, rows end before x ≈ 1880, stage above y ≈ 860.
- Colours: primary #0cc281 (extra), secondary #7b61ff (base b and the squares), amber for N, traps #ef4343, correct #21c45d.
- Choices row (A 2, B 8, C 10, D 16, E 18) with `Choices` + `<Tex>`.

## Global rules
- Never show n = 2 working (121, 11², a green tick on n = 2) before line 32. Never show 10 or mark C before line 34
  (chime at the END of line 34).
- 73² / 5329 appear only from line 25 / 26. The race table shows ONLY the rows spoken: n = 8 (L21) and n = 9 (L22). No n = 7 row.
- The intro may show "8" as the red trap (it is the hook); never show 2 or 10 in the intro, question card or thumbnail.
- Variant: 441 only from line 54; "sum = 4" only on line 56.
- n = −10 / 8281 / 91² appear only in the traps scene (L47–48). (verify.py: N(−10) = 8281 = 91²; not spoken, so put at most
  a tiny grey side note "n = −10 is not positive"; do NOT show 8281 or 91², since the voice doesn't say them.)

## Scenes (line numbers are global, 1-based; `at(scene, i)` is 0-based within the scene)
**intro** (L1–2, chapter "The question"): from frame 0 the expression "n⁴ + 2n³ + 2n² + 81 = □²" big in the centre.
L1: a red chip "n = 8?" stamps in under it, then a red "✗ not the whole story" strike/shake. L2: a magnifying-glass sweep moves
down-left from the 8 to a dim "n = ?" chip (small, below it). Full question card must be up by ~8 s.
**question** (L3–7): question card: the prompt in KaTeX + choices row; L5 highlight the expression term by term as read;
L6 highlight "perfect square" and "sum of all such n"; L7 choices pop A–E as read.
**asked** (L8–9): label the expression "N" (L8) with a goal row "N = (whole number)²". L9: a "Σ n = ?" chip with
two empty slots "n₁ + n₂ + …" (hint: maybe more than one).
**try1** (L10): pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-rewrite** (L11–15, chapter "Solution 1: Squeeze between squares"): L11 underline "n⁴ + 2n³ + 2n²" in purple.
L12 row "(n² + n)² = n⁴ + 2n³ + n²" (show the in-between row "(n² + n)(n² + n)" first, then expand).
L13 split "2n²" into "n² + n²" (one n² flies into the square, one stays outside in green).
L14 row "N = (n² + n)² + n² + 81" boxed. L15 check row "n = 3: 12² + 9 + 81 = 144 + 90 = 234" and "N(3) = 81 + 54 + 18 + 81 = 234" ✓.
**sol1-squeeze** (L16–19): L16 "b = n² + n", row "N = b² + (n² + 81)"; the square ladder appears with N's amber dot just above the
b² rung and the green "extra" brace. L17 the next rung "(b+1)²" lights up. L18 row "(b+1)² = b² + 2b + 1"; shade the band between
rungs and write "no square in here". L19 row "N square ⟹ N ≥ (b+1)² ⟹ n² + 81 ≥ 2b + 1".
**sol1-race** (L20–24): L20 row "gap = 2b + 1 = 2n² + 2n + 1"; a 3-column race table header "n | extra n² + 81 | gap 2n² + 2n + 1".
L21 row "8 | 145 | 145" with a gold "TIE" tag. L22 row "9 | 162 | 181", gap column red-bold "gap wins".
L23 row "n² + 81 ≥ 2n² + 2n + 1 ⟹ 81 ≥ n² + 2n + 1" (strike the n² on both sides as it cancels: show "− n²" on both sides).
L24 row "81 ≥ (n + 1)² ⟹ n + 1 ≤ 9 ⟹ n ≤ 8" boxed (strong motion beat #1: the cap).
**sol1-eight** (L25–27): ladder update: L25 "b = 72", the amber dot slides UP exactly onto the "(b+1)² = 73²" rung (step, no smooth
pass through other values). L26 "73² = 5329", green tick "n = 8 ✓". L27 a small ladder for n ≥ 9: dot strictly inside the shaded band,
"b² < N < (b+1)²" with a red ✗ "never a square".
**sol1-small** (L28–33): L28 red "Trap!" flag next to "n ≤ 8". L29 row "n < 8: extra > gap". L30 ladder: the dot jumps OVER the
(b+1)² rung toward higher rungs (b+2)², (b+3)² … (dashed). L31–33 a 7-row table "n | N | between": fill row 1 on L31 "1 | 86 | 9² < 86 < 10²";
row 2 on L32 "2 | 121 | = 11²" green with tick; L33 rows 3–7 fill in quickly:
"3 | 234 | 15² < 234 < 16²", "4 | 497 | 22² < 497 < 23²", "5 | 1006 | 31² < 1006 < 32²", "6 | 1881 | 43² < 1881 < 44²",
"7 | 3266 | 57² < 3266 < 58²" (all from verify.py), row 3 pulses as "234" is spoken. Table must fit above y ≈ 860 (use 48 px rows,
two columns of rows if needed).
**sol1-answer** (L34): "2 + 8 = 10", choice C turns green, `Answer` badge + chime at the end of the line (strong motion beat #2).
**sol2-setup** (L35–38, chapter "Solution 2: Difference of squares"): L35 "N = m²". L36 "m² − b² = n² + 81". L37
"(m − b)(m + b) = n² + 81" with a bracket "differ by 2b" between the two factors. L38 "m > b ⟹ m − b ≥ 1 ⟹ n² + 81 ≥ 1 · (2b + 1)"
and a small "same squeeze!" tag linking back to the L19 row.
**sol2-pairs** (L39–43): a pair card per n: L39 "n = 8: target 145, 2b = 144"; L40 "1 × 145, 145 − 1 = 144 ✓" (m = 72 + 1 = 73 optional
small); L41 "n = 2: target 85, 2b = 12" → "5 × 17, 17 − 5 = 12 ✓"; L42 "n = 3: target 90, 2b = 24" → list the pairs
"1×90, 2×45, 3×30, 5×18, 6×15, 9×10" with their differences "89, 43, 27, 13, 9, 1" all red ✗ (none is 24).
L43 "when to pick it" card: "square − square → factor pairs".
**traps** (L44–48, chapter "Common traps"): one red trap card per wrong choice, with its sum:
 - B 8 (L44): "n ≤ 8 → only n = 8? ✗ the cap is not the list".
 - A 2 (L45): "test 1, 2, 3 … stop early → 2 ✗ (missed 8)".
 - D 16 (L46): "2 × 8 = 16 ✗ (multiplied, didn't add)".
 - E 18 (L47–48): L47 "(n + 1)² = 81 ⟹ n + 1 = −9 ⟹ n = −10"; L48 "8 + 10 = 18 ✗  n must be positive".
**variant** (L49–50, chapter "Your turn: a variant"): card "n⁴ + 2n³ + 2n² + 25" (the 25 in purple where 81 was), "sum of all positive n?".
**try2** (L51): pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-solve** (L52–56): L52 "N = b² + n² + 25". L53 "25 ≥ (n + 1)² ⟹ n ≤ 4". L54 "n = 4: b = 20, N = 21² = 441 ✓" (mini ladder: dot on
the rung). L55 three chips "n = 1: 30", "n = 2: 65", "n = 3: 178" each red ✗, with "64 < 65" under the 65 chip (5² < 30 < 6², 8² < 65 < 9²,
13² < 178 < 14² as small grey notes). L56 "sum = 4" green.
**recap** (L57–60, chapter "Recap"): L57 card "N = (square) + extra"; L58 the ladder icon: "extra ≥ gap → caps n";
L59 "then test every small n!" with a magnifying glass; L60 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"One More Hides!"** (no shared word with the title "Only n = 8 Works? Perfect Square Trap").
Figure: the expression "n⁴ + 2n³ + 2n² + 81 = □²" big (purple □), a red trap chip "n = 8?" under it, and a magnifying glass over a
dim "n = ?" chip lower-left. No 2, no 10, no choices, no captions.

## meta.json
Title chosen: "Only n = 8 Works? Perfect Square Trap | AMC 10 Number Theory" (60 chars). Considered:
1. "Only n = 8 Works? Perfect Square Trap | AMC 10 Number Theory" + "One More Hides!" ← chosen
2. "The n = 8 Trap: When Is It a Square? | AMC 10 Number Theory" + "Look Lower!"
3. "Squeeze It Between Two Squares | AMC 10 Number Theory" + "Just n = 8?"
4. "Is n⁴+2n³+2n²+81 a Square? Not Just n=8 | AMC 10 Algebra" + "Find Them All"
5. "Only n = 8? Hunt Every Perfect Square | AMC 10 Number Theory" + "Something's Hiding"
#1 beat #2: the hook names the real trap as a question a kid would ask, and "Perfect Square" is the search word parents type;
#2's "When Is It a Square?" is vaguer. Query test: "AMC 10 perfect square problem", "when is n^4 + 2n^3 + 2n^2 + 81 a perfect square",
"between consecutive squares AMC" all hit the title or the first 3 description lines.
Description chapter lines: replace the "CHAPTERS" placeholder with tts.py's chapter list.
