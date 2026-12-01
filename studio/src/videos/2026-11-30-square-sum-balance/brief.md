# Build brief: 2026-11-30-square-sum-balance

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c3-017` (difficulty 5).
Positive integers a ≤ b with a² + b² = 25(a + b); sum of a + b over all pairs. Answer **216** (choice D, index 3).
Pairs: (4, 28), (10, 30), (15, 30), (21, 28), (25, 25).
Variant a² + b² = 13(a + b): pairs (3, 15), (10, 15), (13, 13), answer **69**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down) unless marked "math". Stage above y ≈ 860.
Hook pattern: "guess first" (as assigned). Sign-off: `<SignOff text="Now go try the variant again without me!" />`.
Write a, b as italic KaTeX letters everywhere on screen.

**No bank figure.** Two hero visuals:
1. **Balance scale** (intro, question, sol1-sides): beam centred x 960, pans at x 620 and 1300, pans hold KaTeX cards
   "a² + b²" (left) and "25(a + b)" (right), ≥ 64 px. Beam level (balanced). Used in the intro and the Thumb.
2. **The 25-stick rectangle** (sol1-stick): a horizontal stick 25 units long (e.g. x 260–1010, 30 px/unit), split by a
   cut mark at a; the two pieces a and 25 − a swing into the two sides of a rectangle (a wide, 25 − a tall) whose area
   label reads "a(25 − a)".
3. **Circle on a grid** (sol2 L11 only): math plane, a to the right, b up, 20 px/unit, origin at screen (1180, 720)
   (so a = −6 is at x 1060, a = 32 at x 1820; b = −6 at y 840, b = 32 at y 80). Light grid lines every 5 units, axes
   labelled a and b. Circle centre math (12.5, 12.5) → screen (1430, 470), radius √312.5 ≈ 17.68 units = 353.6 px. It
   passes through (0,0), (25,0), (0,25), (25,25). Dashed diagonal b = a. Green dots at the five answer points
   (4,28), (10,30), (15,30), (21,28), (25,25) above/on the diagonal; faint grey dots at their mirrors (28,4), (30,10),
   (30,15), (28,21) and at (0,0), (25,0); a red hollow dot at (0, 25) (the trap pair, a = 0). Don't label coordinates
   other than the five green ones (small labels, ≥ 40 px if they fit, else skip labels). The figure is to scale; nothing
   misleading.

## intro (The question)
- Frame 0: the balance scale, pans "a² + b²" and "25(a + b)", beam level. Pill "Guess first!" on L1.
- L2: three guess cards "1 pair?", "3?", "10?" pop in turn (none is a choice value; do NOT show 5 or 216).

## question
- L1 name line. L2–L4: full question card (KaTeX prompt: "Positive integers (a, b) with a ≤ b satisfy a² + b² = 25(a + b).
  Find the sum of a + b over all such pairs."), up by ~8 s. L5–L6: choices A 125, B 166, C 176, D 216, E 241 (≥ 48 px),
  A–C appear on L5, D–E on L6.

## asked
- L1 Mark sweep on "a² + b² = 25(a + b)" (goal: both sides exactly equal). L2 Mark on "positive", "a ≤ b", then on
  "sum of a + b" (we add each pair's total).

## try1 — PauseCard, Countdown seconds={5}, question + choices stay visible.

## sol1-sides (Solution 1: Balancing sides) — equation rows on the left/centre
- L1 row: "a² − 25a + b² − 25b = 0" (the 25a and 25b terms travel left, signs flip).
- L2 row: "a(a − 25) + b(b − 25) = 0"; tint a(a − 25) green-ish, b(b − 25) purple.
- L3: sign strip for a(a − 25): number line 0…40 with 25 marked; left of 25 red "−", right green "+", at 25 "0".
  Example chips optional (only if spoken; they're not, so no example values).
- L4: two pieces "(−) + (+) = 0" or "0 + 0 = 0".
- L5: "a = b = 25" pair card (first pair, green). Small check under it is NOT spoken, so don't show 625 + 625.
- L6: "a < 25 < b" row (a is the smaller one).

## sol1-stick
- L1 row: "b(b − 25) = a(25 − a)" (the a piece travels to the right side; boxed, it stays for the next scenes).
- L2: the 25-stick draws in (ticks every unit, label 25), a cut at a splits it into "a" and "25 − a"; the pieces swing
  into a rectangle; area label "a(25 − a)".
- L3: show cut at 4 → rectangle 4 × 21; then cut at 21 → 21 × 4, the same rectangle turned (ghost of the first).
  Label "mirror twins: a and 25 − a".
- L4: cut slides dot to dot (whole-number cuts only, step, don't tween) to 12 → 12 × 13 = 156, badge "max 156".
- L5 row: "b(b − 25) ≤ 156".

## sol1-table — two lists side by side
- Left list "b side: b(b − 25)": b = 26 → 26 × 1 = 26 (L1); 27 → 54, 28 → 84, 29 → 116, 30 → 150 (L2, appear in turn);
  31 → 186 in red with "> 156", stop line under 30 (L3).
- Right list "a side: a(25 − a)" (L4): 1 × 24 = 24, 2 × 23 = 46, 3 × 22 = 66, 4 × 21 = 84, 5 × 20 = 100, 6 × 19 = 114,
  7 × 18 = 126, 8 × 17 = 136, 9 × 16 = 144, 10 × 15 = 150, 11 × 14 = 154, 12 × 13 = 156 (fast cascade; small note
  "13 to 24: mirror twins, same values").
- L5: 84 and 150 highlighted green in BOTH lists with a link line; 26, 54, 116 greyed (no match).
- L6: pair cards "(4, 28)" and its twin "(21, 28)". L7: "(10, 30)" and "(15, 30)". Plus the earlier "(25, 25)":
  five pair cards in a row.

## sol1-total
- L1 row: "4 + 21 + 28 + 28 = 81". L2 row: "10 + 15 + 30 + 30 = 85".
- L3 row: "81 + 85 + 50 = 216": Answer reveal "216" (choice D) with chime at the END of the line; the one strong
  motion beat. Don't show 216 before L3.

## sol2 (Solution 2: Complete the square) — equation rows, one idea per row
- L1: "a² − 25a + b² − 25b = 0" then "× 4" chip → "4a² − 100a + 4b² − 100b = 0".
- L2: "4a² − 100a = (2a − 25)² − 625" (show the check "(2a − 25)² = 4a² − 100a + 625" in a small side row).
- L3: "(2a − 25)² − 625 + (2b − 25)² − 625 = 0" → the 625s move right.
- L4: boxed "(2a − 25)² + (2b − 25)² = 1250".
- L5: chip "2a even ⇒ 2a − 25 odd". L6: list of odd squares under 1250 (1, 9, 25, …, 1225) with three hits:
  "35² + 5² = 1225 + 25", "31² + 17² = 961 + 289", "25² + 25² = 625 + 625" (all = 1250).
- L7: "2b − 25 = the bigger number". L8: "2a − 25 = ± the smaller number".
- L9: table: 2b − 25 = 35, 2a − 25 = ±5 → b = 30, a = 15 or 10; 2b − 25 = 31, 2a − 25 = ±17 → b = 28, a = 21 or 4.
- L10: 2a − 25 = −25 → a = 0, red X; 25 & 25 → (25, 25). "Same five pairs" with the five pair cards.
- L11: the circle-on-grid figure (see top), five green points.
- L12: "When would you pick this one?" card: "squares + plain terms → complete the square".

## traps (Common traps) — four red trap cards, one per line
- L1 card E "241": "(0, 25): 0² + 25² = 625 = 25 × 25 … but 0 isn't positive" → "216 + 25 = 241".
- L2 card C "176": "found (15, 30), missed its twin (10, 30)" → "216 − 40 = 176".
- L3 card B "166": "forgot the tie (25, 25)" → "216 − 50 = 166".
- L4 card A "125": "too small: 45 + 49 + 50 = 144 > 125" (pairs (15, 30), (21, 28), (25, 25)).

## variant (Your turn: a variant)
- L1–L2: card "Positive integers a ≤ b, a² + b² = 13(a + b). Sum of a + b over all pairs?". try2: PauseCard 5 s.

## variant-answer
- L1: "(13, 13)" tie card; row "b(b − 13) = a(13 − a)".
- L2: "a side max: 6 × 7 = 42"; b list: 14 → 14, 15 → 30, (16 → 48 > 42 grey, not spoken; optional faint).
- L3: a list 12, 22, 30, 36, 40, 42 with 30 = 3 × 10 green; pairs "(3, 15)", "(10, 15)".
- L4: "3 + 10 + 15 + 15 = 43", "43 + 26 = 69", answer badge "69" with chime at end of line.

## recap (Recap)
- L1: key-idea card: "Two sides that must balance, or complete the square". L2: chips "mirror twins a ↔ 25 − a" and
  "don't forget the tie (25, 25)". L3: `<SignOff text="Now go try the variant again without me!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook at 96 px: **"How Many Pairs?"** (title is "When Does a² + b² = 25(a + b)?", no shared key word).
- Figure: the balance scale big, left pan "a² + b²", right pan "25(a + b)", beam level, a small "?" over the pivot.
  No answer, no pair values, no circle points.
