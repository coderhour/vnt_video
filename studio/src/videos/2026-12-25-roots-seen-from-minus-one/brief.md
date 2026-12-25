# Builder brief: 2026-12-25-roots-seen-from-minus-one

Question `amc_practice_amc10_mock_test_template:c3-001` (AMC 10, level 4).
Prompt: A polynomial P(x) = x^4 + ax^3 + bx^2 + cx + d has four positive integer roots, not necessarily distinct. Given that P(1) = 45 and P(-1) = 525, what is P(0)? Choices A 96, B 192, C 240, D 256, E 525. **Answer 192 (B)**, roots 2, 4, 4, 6.
Core trick: P(1) = product of (r − 1), P(−1) = product of (r + 1). Split 45 into four and test "+2"; or split 525 = 3 · 5 · 5 · 7, exactly four primes for four spots.
Variant: x³ + ax² + bx + c, three positive integer roots, P(1) = −45, P(−1) = −231 → roots 2, 6, 10 → **−120** (twist: an odd number of sign flips).
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.
`verify.py` asserts every number below. Hook pattern: **trap-first** (as assigned): 240 passes the clue P(1) = 45 and fails P(−1) = 525.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

Title: "You Only Need One of These Two Clues | AMC 10 Polynomials". **Thumb hook: "Think it's 240?"**
Pairs considered: (1) the chosen one; (2) "P(1) = 45, P(−1) = 525. Find P(0)! | AMC 10 Algebra" + "Think it's 240?"; (3) "Four Hidden Roots, Two Clues | AMC 10 Polynomials" + "Not 240!"; (4) "240 Fits One Clue, Fails the Other | AMC 10 Algebra" + "Which roots?"; (5) "Don't Look for a, b, c, d | AMC 10 Polynomial Roots" + "Hunt the roots!".
(1) beat (2) because "which clue?" is a true, open question that Solution 2 pays off; (2) is only the problem statement.

56 narration lines. Line refs are `scene[line]`, 0-based.

## Global rules
- Colours: the r − 1 row and the 45 clue blue (theme.ts); the r row green `#0cc281`; the r + 1 row and the 525 clue purple `#7b61ff`. Red `#ef4343` only for failed splits and traps.
- **Never show the split 1, 3, 3, 5 before `sol1-list[2]`, 3, 5, 5, 7 before `sol1-test[3]`, the roots 2, 4, 4, 6 before `sol1-answer[0]`, or highlight choice B / show 192 outside the choice chips before `sol1-answer[2]`.** Before that, root slots hold "r" or "?" only.
- **Never tell which clue is extra before `sol2-roots[1]`** (the title's payoff).
- **Variant: never show 3, 7, 11 before `variant-a[1]`, 2, 6, 10 before `[2]`, −120 before `[4]`.** Don't pre-place root dots on a line.
- The two clues "P(1) = 45" and "P(−1) = 525" stay in a strip at the top (y ≈ 90) in every Solution scene and in `traps`.
- "Four flips": show it as the four minus signs pairing off, (−)(−) = + twice. For the variant, one pair cancels and one minus is left.
- Maths ≥ 48 px; stage above y ≈ 860; rows end before x ≈ 1880; KaTeX in JS strings needs doubled backslashes.

## Shared pieces
**Slots**: four square cards, 150 px, centred x ≈ 520, 740, 960, 1180 with "×" between and "= 45" / "= 525" at x ≈ 1400. Rows, top to bottom: r − 1 (y ≈ 330), r (y ≈ 510), r + 1 (y ≈ 690), row labels at x ≈ 300. Vertically: r − 1 → r is "+1", r → r + 1 is "+1", so the outer rows are "+2" apart. The variant uses three slots (x ≈ 630, 850, 1070).
**Number line** (`sol1-minus-one`): x = 960 + 110·(v − 3), v from −2 to 8, y ≈ 560; ticks at every integer, only −1, 0 and 1 labelled. Sample root dot labelled "r" at v = 5: it is NOT one of the roots and must carry no number. Bracket above from 1 to r labelled "r − 1"; bracket below from −1 to r labelled "r + 1"; the piece from −1 to 1 is labelled "2". Equal spacing, to scale.

## Scenes
**intro** (≤ 8 s). Frame 0: two clue cards "P(1) = 45" and "P(−1) = 525" side by side, big, a "240?" card under them. Line 0: green tick on the first clue at "fits", then red strike on 240 at "wrong". Line 1: the second card gets a glow, no cross yet.

**question**: the full card is up from the scene's first frame: "A polynomial P(x) = x⁴ + ax³ + bx² + cx + d has four positive integer roots, not necessarily distinct. Given that P(1) = 45 and P(−1) = 525, what is P(0)?" Line 0 sweeps x⁴; 1 lights a, b, c, d; 2 underlines "four positive integer roots, not necessarily distinct"; 3 lights the two clues, then P(0); 4 lights chips A–E in turn, all the same neutral style; 5 (name line) nothing new.

**asked**: line 0: "P(r) = 0 → r is a root", generic letter only. Line 1: a short number line −1, 0, 1 with "525", "?", "45" above the three ticks, "?" pulsing.

**try1** (pause): `<Countdown seconds={5}>`, question + choices visible.

**sol1-one** (chapter):
- 0: a, b, c, d fade; four empty cards "r" appear (labels r₁, r₂, r₃, r₄ small).
- 1: "P(x) = (x − r₁)(x − r₂)(x − r₃)(x − r₄)".
- 2: the invisible "1" in front of x⁴ glows, then "1 ·" in front of the product fades away.
- 3: "P(1) = (1 − r₁)(1 − r₂)(1 − r₃)(1 − r₄)"; small note "r ≥ 1, so 1 − r ≤ 0".
- 4: each factor turns over into (r − 1); four minus signs pair off: "(−)(−) = +" twice.
- 5: "(r₁ − 1)(r₂ − 1)(r₃ − 1)(r₄ − 1) = 45"; the blue slot row.

**sol1-minus-one**:
- 0: "P(−1) = (−1 − r₁)(−1 − r₂)(−1 − r₃)(−1 − r₄)", each turns over into (r + 1).
- 1: "(r₁ + 1)(r₂ + 1)(r₃ + 1)(r₄ + 1) = 525"; purple row.
- 2: the number line; bracket r − 1.
- 3: bracket r + 1, then the piece "2" glows; row "(r − 1) + 2 = r + 1".

**sol1-list**: list builds on the left as four-slot rows, blue.
- 0: empty four slots "= 45"; note "r − 1 is a whole number, and not 0, since the product is 45".
- 1: "45 = 3 · 3 · 5" as three prime tiles, four empty spots under them.
- 2: tiles drop in: row 1, 3, 3, 5 (the 1 fills in last, grey).
- 3: 3 and 3 glue into 9 → 1, 1, 5, 9; then 3 and 5 glue into 15 → 1, 1, 3, 15.
- 4: all glue → 1, 1, 1, 45; "4 ways, that's all" with a bracket.

**sol1-test**: the four rows keep their order; right column "+2 each".
- 0: header "+2", target "525".
- 1: 3 × 3 × 3 × 47 = 1269, struck; "> 1,000".
- 2: 3 × 3 × 5 × 17 = 765, struck; then 3 × 3 × 7 × 11 = 693, struck.
- 3 (aha beat): 3 × 5 × 5 × 7 = 525, tick, row glows.

**sol1-answer**:
- 0: slot rows: 1, 3, 3, 5 (r − 1), then "+1" arrows → 2, 4, 4, 6 (r).
- 1: "P(0) = (0 − r₁)(0 − r₂)(0 − r₃)(0 − r₄) = r₁r₂r₃r₄", signs pairing off.
- 2: "2 × 4 × 4 × 6 = 192" → chip **192 · B**, light confetti, chime at the END of the line.

**sol2-primes** (chapter): fresh stage, the purple slot row empty, "= 525".
- 0: the 525 clue moves to the centre, the 45 clue dims.
- 1: "525 = 3 · 5 · 5 · 7", four prime tiles; counter "4 primes".
- 2: "r ≥ 1 → r + 1 ≥ 2"; a "1" tile tries a slot and bounces off.
- 3: each tile drops into its own slot; "4 primes, 4 spots".

**sol2-roots**:
- 0: "−1" arrows → 2, 4, 4, 6; "2 × 4 × 4 × 6 = 192".
- 1 (title payoff): the dimmed 45 clue lights: "not needed!"; then the r − 1 row 1, 3, 3, 5 with "1 × 3 × 3 × 5 = 45 ✓".
- 2: two cards: "45: spots can be 1 → 4 ways" ; "525: no 1s → 1 way" (the second glows).

**traps** (chapter): one card per choice, struck red at the end of its lines, slot rows as the working.
- 0, C: r − 1: 1, 1, 5, 9 → r: 2, 2, 6, 10 → "2 × 2 × 6 × 10 = 240".
- 1: "1 × 1 × 5 × 9 = 45 ✓" ; "3 × 3 × 7 × 11 = 693 ≠ 525 ✗".
- 2, D: r: 2, 2, 4, 16 → "= 256" ; "1 × 1 × 3 × 15 = 45 ✓" ; "3 × 3 × 5 × 17 = 765 ≠ 525 ✗".
- 3, E: "3 × 5 × 5 × 7 = 525" labelled r + 1, with the missing "−1" arrows drawn dashed.
- 4, A: r: 2, 2, 4, 6 → "= 96" ; "1 × 1 × 3 × 5 = 15 ≠ 45 ✗".

**variant-q** (chapter): new card. Line 0: "P(x) = x³ + ax² + bx + c, three positive integer roots (some may be equal)"; line 1: "P(1) = −45, P(−1) = −231, P(0) = ?".

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-a**: three slots.
- 0: "P(−1) = (−1 − r₁)(−1 − r₂)(−1 − r₃) = −(r₁ + 1)(r₂ + 1)(r₃ + 1) = −231" ; "(r₁ + 1)(r₂ + 1)(r₃ + 1) = 231".
- 1: "231 = 3 · 7 · 11", one tile per slot; small "r + 1 ≥ 2, so no 1s".
- 2: "−1" arrows → 2, 6, 10.
- 3: "1 × 5 × 9 = 45" → "P(1) = −45 ✓".
- 4: "2 × 6 × 10 = 120" → "P(0) = −120" chip, chime at END of line.

**recap** (chapter): line 0: "P(1) = (r₁ − 1)(r₂ − 1)… = 45" and "P(−1) = (r₁ + 1)(r₂ + 1)… = 525" with "whole-number roots" and "x⁴, nothing in front" ticked. Line 1: "r − 1 → +1 → r" and "r + 1 → −1 → r". Line 2: `SignOff`. The chapter must last ≥ 10 s after TTS (raise the hold if not).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook in two lines, "Think it's" / "240?", 96 px, "240?" in red. Figure: two huge stacked clue cards, "P(1) = 45" (blue) and "P(−1) = 525" (purple), over four green root cards showing "?". No roots, no 192, no choices. Check at scale 0.25.
