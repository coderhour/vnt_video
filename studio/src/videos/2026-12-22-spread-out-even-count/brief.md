# Builder brief: 2026-12-22-spread-out-even-count

Question `amc_practice_amc10_mock_test_template:c2-116` (AMC 10, level 5). Answer **C, 3383** (even 3383, odd 3382, total 6765).
Variant (1 to 15): **798** (odd 799, total 1597). `verify.py` (asserts every number below) and `narration.json` (59 lines) are the contract.
Hook pattern: real-world setup (18 parking spots, no two cars side by side, even number of cars). Sign-off: "Keep that pencil moving!"
(`<SignOff start={at('recap', 1, 0.1)} text="Keep that pencil moving!" />`).
Title: "No Neighbors, Even Size: How Many Subsets? | AMC 10 Counting". **Thumb hook: "Half of 6765?"**

Title + thumb pairs considered:
1. "No Neighbors, Even Size: How Many Subsets? | AMC 10 Counting" + "Half of 6765?"  (chosen)
2. "18 Parking Spots, No Two Side by Side | AMC 10 Counting" + "Even Cars Only?"
3. "Even vs Odd Subsets: Which Side Wins? | AMC 10 Counting" + "Off by One?"
4. "Spread-Out Subsets of 1 to 18: Even Size? | AMC 10 Counting" + "Pair Them Up"
5. "Half of 6765? Not Quite! | AMC 10 Counting" + "Even Size Only"
Why 1 beat 2: it carries the search words ("subsets", "even size", "no neighbors") and the puzzle in 42 chars, while the thumb's
"Half of 6765?" adds the tension (an odd total can't be halved) without the answer; 2 hides that it is a subset question.

## Global rules
- Never show **3383** before `sol1-sizes` L5 (the sum row stays blank until then; answer badge + chime at the END of L5). Choice chips on the question card are fine.
- Never show **6765** before `sol2-total` L5; never show 3382 as "odd count" before `traps` L0.
- Never show the leftover set {2, 5, 8, 11, 14, 17} before `sol2-left` L0.
- Variant: never show 1597 before `var-sol` L0, 798 before `var-sol` L3 (chime at END of `var-sol` L3).
- Spread-out sets drawn on the number row: chosen cell = green `#0cc281` fill, a forbidden neighbour pair = red `#ef4343` link + ✗,
  pairing/flip highlights purple `#7b61ff`. Never animate through an invalid set (no two adjacent green cells ever, except on a red ✗ demo).
- Binomials as KaTeX `\binom{17}{2}` at ≥ 48 px digits (use `\dbinom`). Spoken "seventeen choose two" = `\dbinom{17}{2}`.

## Shared figure: the number row
18 rounded cells 80×80, number centred ≥ 40 px (use 44), centres x = 195 + 90·(i−1) for i = 1..18 (195 … 1725), y = 260.
Stage stays above y 860. Right/bottom panel for rows: y 380–840.
In the intro the same 18 cells are parking spots (grey asphalt fill, white stripe dividers, numbers small beneath at y ≈ 330),
cars = rounded car icons (top view) in green.

## Scenes
**intro** (figure from frame 0): 18 parking spots. L0: cars drop into spots 2, 6, 9, 15 (valid, spaced). Then a car tries spot 10 next to 9:
red ✗ link "side by side". L1: counter chip "4 cars" → word "EVEN?" pulses; no numbers beyond that.
**question**: spots morph into the number row 1…18. Full question card by ~8 s (KaTeX prompt + chips A 2091, B 3382, C 3383, D 3384, E 5473).
L3 "Hi, I'm Vantee." no change needed.
**asked**: L0 green 3 + 5 with ✓, then 3 + 4 with red ✗ link. L1 chips "size 0, 2, 4, …" and "{ } → size 0 ✓".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-start**: L0 a table on the panel: columns "size | count", rows 0, 2, 4, 6, 8, 10 (count cells empty). L1 row "0 | 1", the empty set chip.
**sol1-squeeze** (aha motion beat): row shows 3, 7, 9, 15 green. L1: a second, shorter row below (y ≈ 480, same pitch, 15 cells 1…15)
receives the four tokens one by one: 3 drops straight down ("−0"), 7 slides to 6 ("−1"), 9 to 7 ("−2"), 15 to 12 ("−3"); each token carries its
"−k" tag. Step dot to dot, never smooth through between cells. L2 result {3, 6, 7, 12} glows; note 6 and 7 are now neighbours (fine: the
squeezed row has no rule). L3 brace on the lower row "1 to 15" with "18 − 3 = 15". L4 arrows reverse (+0, +1, +2, +3) and the tokens spread
back; then the table row "4 | \dbinom{15}{4}" (value still blank).
**sol1-sizes**: fill one table row per line. L0 "2 | \dbinom{17}{2} = 136" (small demo: 5, 9 → 5, 8, "−1"). L1 "4 | \dbinom{15}{4} = 1365".
L2 "6 | \dbinom{13}{6} = 1716". L3 "8 | \dbinom{11}{8} = 165". L4 "10 | 0": on the row, show 10 tokens on 1, 3, 5, …, 19 with the 10th token
falling off the end past cell 18 (red), "needs 19 spots". L5 sum row "1 + 136 + 1365 + 1716 + 165 = 3383", answer badge "C 3383" + chime at the END of L5.
**sol2-total**: right panel strip of totals under labels n = 1 … 18. L1 tiny pictures: n=1 → { }, {1} → "2"; n=2 → { }, {1}, {2} → "3".
L2/L3 split the new count into two boxes "without n: old count" + "with n: two back" (arrows from the two previous cells). L4 strip fills
2, 3, 5, 8, 13 with "+" arcs. L5 the rest fills fast left to right: 21, 34, 55, 89, 144, 233, 377, 610, 987, 1597, 2584, 4181, 6765 (6765 boxed;
1597 at n = 15 and 4181 at n = 17, 10946 is NOT shown). Keep this strip available for `traps` and `var-sol`.
**sol2-half**: L0 "6765 ÷ 2 = ?" L1 "6765 is odd" in red, a balance scale "even | odd" tilting with a "?" (do not say which side yet).
**sol2-pair**: number row back. L0 two sets side by side joined by a purple double arrow, sizes "3 ↔ 4". L1 example {3, 6, 9}: 2 empty
(grey ring), cell 1 flashes purple, partner {1, 3, 6, 9}; label "flip 1". L2 tick "2 missing → 1 is safe", "size ±1". L3 arrow back from
{1, 3, 6, 9} to {3, 6, 9} ("still no 2"). L4 example {2, 7, 11}: 2 green, 3 greyed (✗ out), 5 empty → 4 flips purple → {2, 4, 7, 11};
label "flip 4". L5 checkpoints 1, 4, 7, 10, 13, 16 get purple rings, each paired with its "test" cell 2, 5, 8, 11, 14, 17 (small brackets).
**sol2-left**: L0 the chain: 2, 5, 8, 11, 14, 17 turn green one by one (each "test" cell is in, so we move on); no checkpoint left → "no partner".
L1 every other cell gets a faint red "touches" mark (1, 3 by 2; 4, 6 by 5; … 16, 18 by 17); size chip "6 → even". L2 scale tilts to EVEN by 1:
"even = odd + 1". L3 "\dfrac{6765 + 1}{2}" L4 "= 3383" green, matches the badge (soft chime at END of L4).
**sol2-when**: two cards "Sizes: every count" / "Pairing: the difference, fast".
**traps** (red cards, one per choice): L0 B "3382 = odd sets" (from verify: 18 + 560 + 2002 + 792 + 10 may be shown small), L1 scale tilted the
wrong way. L2 D "3383 + 1 = 3384" with the { } chip duplicated, L3 the duplicate crossed out, table row "0 | 1" highlighted. L4 A "2091":
strip cell n = 17 (4181) highlighted, "1 to 17". L5 E "5473": a ghost cell n = 19 = 10946 appended to the strip in red, "1 to 19"
(10946 only appears here, and is NOT spoken: show just "1 to 19", not the total).
**var-q**: row of 15 cells (same pitch, centred: x = 285 + 90·(i−1)). Card with the question, no choices. **try2**: pause card `<Countdown seconds={5}>`.
**var-sol**: L0 strip cell n = 15 "1597" lights. L1 2, 5, 8, 11, 14 green; 13 and 15 marked "touches". L2 size chip "5 → ODD", scale tilts to odd.
L3 "\dfrac{1597 − 1}{2} = 798", chime at END. L4 row "1 + 91 + 495 + 210 + 1" with binomials small above (\dbinom{16}{0}, \dbinom{14}{2},
\dbinom{12}{4}, \dbinom{10}{6}, \dbinom{8}{8}). L5 "= 798" ✓ green.
**recap**: L0 key-idea card "Pair sets by adding or removing one number". L1 "Only the leftovers decide the difference", then SignOff at t ≈ 0.1.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Half of 6765?" at 96 px, "6765" in red. Figure: the 18-cell number row big (two rows of 9 if it reads better
at phone size), cells 2, 6, 9, 15 green with a big red ✗ link on a 9–10 neighbour pair, a small "EVEN?" tag. No answer, no choices.
