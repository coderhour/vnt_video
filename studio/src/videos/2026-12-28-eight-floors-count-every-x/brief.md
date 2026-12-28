# Builder brief: 2026-12-28-eight-floors-count-every-x

Question `amc_practice_amc10_algebra_template:c2-008` (AMC 10, level 4). App-only repeat.
Prompt (verbatim): "How many real numbers \(x\) satisfy \(x^2-8\lfloor x\rfloor+7=0\)? (Here \(\lfloor x\rfloor\) is the greatest integer less than or equal to \(x\).)"
Choices: A 3, B 4, C 5, D 6, E 7. Answer **B, 4** (x = 1, √33, √41, 7). Variant x² − 8⌊x⌋ + 9 = 0 → **5** (n = 2 to 6).
`verify.py` asserts everything here. `narration.json` and `verify.py` are the contract. 58 lines, 0-based within a scene. Badge "AMC 10-style · Level 4".

## Parent
`2026-12-25-square-minus-eight-floors`: SAME equation, but it asks for the sum of the squares (answer D, 124).
- Same words and visuals: `intro`, `try1`, `sol1-name`, `sol1-window`, `sol1-low`, `sol1-high`, `sol1-stop`, `sol2-start`, `try2`. Port those scenes.
- Changed: `question` L1, `asked`, `sol1-count` (the parent's `sol1-sum`), `traps` (all but L4), `variant`, `variant-solve`, `recap` L2 (sign-off). `sol2-end` has the parent's words but NOT its last sum.
- LEFTOVERS to remove from ported code: "sum of the squares", "square each one", "need x²", x² circled, 98 / 108 / 116 / 124 / 132, "1 + 33 + 41 + 49",
  "1 + 49 = 50", "33 + 41 = 74", the variant's "+ 8", 8n − 8 and 104, the answer letter D, "Keep exploring!".

## Not on screen too early
- Never show how many solutions there are, or tick any n, before `sol1-low` / `sol1-high` reach that row. The parent's tag "2 → 4 solutions" may appear only at `sol1-count` L3.
- "4" as a count, "four spots" and the four graph dots: not before `sol1-count` L2. Choice B green only at `sol1-count` L3, on "B, four". The choice row itself is fine earlier.
- The curve-and-stairs graph only in `sol1-count`: not in intro, question, pause or Thumb.
- Variant: no row ticked before its line; "5" only at `variant-solve` L4.
- The values 1 and 7 of the no-floor equation: not before `traps` L0 (intro shows only "2 solutions").

## Global rules
- Never write √33 or √41 as decimals.
- Colours: n and the window green #0cc281, the number 8n − 7 purple #7b61ff, false or rejected red #ef4343.
- Window style everywhere: filled dot at the start (n², counts), hollow ring at the end ((n + 1)², does not count).
- Floor brackets drawn clearly (`\lfloor x \rfloor`), all maths ≥ 48 px, stage above y = 860. Chime at the END of each reveal line.

## Scenes
**intro** L0: from frame 0 "x² − 8x + 7 = 0" big, tag "2 solutions" (no values). On "round one x down" the middle x becomes ⌊x⌋ (green flash): "x² − 8⌊x⌋ + 7 = 0".
L1: two equal chips "more?" and "fewer?", neither highlighted.

**question** L0: full question card with the five choices, complete from the start of the scene; the equation is underlined. L1: "How many real numbers x" underlined.
L2: definition row "⌊x⌋ = greatest whole number ≤ x", "⌊2½⌋ = 2", with a mini number line 2 to 3 and an arrow from 2½ left to 2. L3: name line, nothing new.

**asked** L0: two steps "find every x → count them". L1: "x: any real number" and "⌊x⌋: a whole number", with the mini line's 2½ → 2 again as the example. No solution values.

**try1**: pause, `<Countdown seconds={5}>`, question and choices visible.

**sol1-name** L0: "⌊x⌋ = n, a whole number". L1: "x² − 8n + 7 = 0", then the terms travel: "x² = 8n − 7" (box it; it stays at the top through sol1-stop).
L2: "x² ≥ 0 → 8n ≥ 7 → n ≥ 1" (7/8 is below 1, so the first whole number is 1).

**sol1-window** L0: number line with a filled dot at n and a ring at n + 1, "n ≤ x < n + 1". L1: tag "n ≥ 1, so x is positive too".
L2: "n² ≤ x² < (n + 1)²" on a second line under the first. L3: x² is replaced by 8n − 7: "n² ≤ 8n − 7 < (n + 1)²", pill "window"; the empty table header slides in.

**sol1-low / sol1-high**: one table that keeps growing, one row per n; fill 8n − 7 first, then the window, then ✓ / ✗ on the verdict.

| n | 8n − 7 | window: from n², up to but not (n+1)² | |
|---|---|---|---|
| 1 | 1 | 1 to 4 | ✓ |
| 2 | 9 | 4 to 9 | ✗ |
| 3 | 17 | 9 to 16 | ✗ |
| 4 | 25 | 16 to 25 | ✗ |
| 5 | 33 | 25 to 36 | ✓ |
| 6 | 41 | 36 to 49 | ✓ |
| 7 | 49 | 49 to 64 | ✓ |
| 8 | 57 | 64 to 81 | ✗ |

- Beside the table (x ≥ 1150) one active window strip for the current row: segment from filled n² to hollow (n + 1)², with a purple marker at 8n − 7, to scale within the row.
- sol1-low L0: row 1, "8 − 7 = 1", marker on the filled dot. L1: row 2, marker 9 exactly on the hollow ring. L2: check panel "x² = 9 → x = 3 → ⌊3⌋ = 3, not 2" (x = −3 is out since n ≥ 1).
  L3: row 3, marker 17 past the ring at 16. L4: row 4, marker 25 exactly on the ring.
- sol1-high L0, L1, L2, L3: rows 5, 6, 7, 8. Row 7's marker sits on the filled dot; row 8's marker is left of the start.

**sol1-stop** L0: "n → n + 1: 8n − 7 grows by 8" (57 → 65 → 73). L1: window starts 64 → 81 → 100 with "+17", "+19"; pill "no more matches".

**sol1-count** L0: the four ticked rows as chips "n = 1, 5, 6, 7", with "x = √(8n − 7), x > 0". L1: under each chip, on its word, "x = 1", "x = √33", "x = √41", "x = 7" (√1 = 1, √49 = 7).
L2: the chips shrink into the right panel (x ≥ 1180); the graph draws on the left: y = x² (green) and stairs y = 8n − 7 on [n, n + 1) for n = 1…8 (purple, filled left end, hollow right end, no risers); the four dots pop on "four spots".
Maths → px: x ↦ 160 + 110x, y ↦ 770 − 10.5y, x from 0 to 8.3 for the axis; clip the curve at x = 8 and draw step 8 from x = 8 to 8.3 only, without an end dot. Small note "axes not to the same scale; the floor-0 step is below the axis".
Hits: (1, 1), (√33, 33), (√41, 41), (7, 49) = px (270, 760), (792, 424), (864, 340), (930, 256). Near misses: hollow rings at (3, 9) = (490, 676) and (5, 25) = (710, 508) lie ON the curve: keep them hollow. Compute from the formulas.
L3: tag "2 → 4 solutions" on "MORE"; on "B, four" choice B green, chime at the end.

**sol2-start** L0: the window line returns, its left half lit and labelled "rule 1": "n² ≤ 8n − 7". L1: "n² − 8n + 7 ≤ 0". L2: "(n − 1)(n − 7) ≤ 0".
L3: number line 0 to 9 of whole-number dots, 1 to 7 stay green, 0, 8 and 9 grey; sign tags: left of 1 "− × −", between "+ × −", right of 7 "+ × +". (Dot styles here mean kept / dropped, not window ends.)

**sol2-end** L0: right half lit, "rule 2": "8n − 7 < (n + 1)²". L1: "8n − 7 < n² + 2n + 1". L2: "0 < n² − 6n + 8", i.e. "n² − 6n + 8 > 0" (show 2n − 8n = −6n and 1 + 7 = 8).
L3: "(n − 2)(n − 4) > 0", with "n = 2: 0", "n = 3: 1 × (−1) = −1", "n = 4: 0". L4: on the same number line 2, 3, 4 go red and drop out; 1, 5, 6, 7 stay; "4 solutions".
L5: "When to pick it" card: "too many n to test".

**traps**: the strip of dots n = 1 to 7 stays at the top, 1, 5, 6, 7 green and 2, 3, 4 red; each card shows its own count under it.
- L0: "x² − 8x + 7 = 0 → (x − 1)(x − 7) = 0", "x = 1, 7: only 2", "2 is not a choice" (extra card, not styled as a choice).
- L1: E "n² ≤ 8n − 7 only: n = 1, 2, 3, 4, 5, 6, 7 → 7". L2: "x < n + 1 too": 2, 3, 4 struck out in red.
- L3: D "1, 2, 4, 5, 6, 7 → 6", the 2 and 4 in red (3 stays out: 17 is past 16). L4: the strips for n = 2 (4 to 9) and n = 4 (16 to 25), markers 9 and 25 on the hollow rings, "out".
- L5: C "4 + one extra (n = 2 or n = 4) → 5", the extra in red.
- L6: A "5, 6, 7 → 3" with a red gap at 1; note "x = 1: 1 − 8 + 7 = 0 ✓".
These are "what you'd get if" stories: don't label them as common mistakes.

**variant**: card "x² − 8⌊x⌋ + 9 = 0", "How many real numbers x?", the changed 9 highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** the same table with 8n − 9. L0: "x² = 8n − 9 ≥ 0 → n ≥ 2" (9/8 is above 1).
Rows n: value, window: 2: 7, 4 to 9 ✓ and 3: 15, 9 to 16 ✓ (L1) | 4: 23, 16 to 25 ✓, 5: 31, 25 to 36 ✓, 6: 39, 36 to 49 ✓ (L2) | 7: 47, 49 to 64 ✗ (L3, then "+8 each step, the start jumps +15 or more").
L4: rows 2 to 6 light up together, "n = 2, 3, 4, 5, 6 → 5 solutions", chime at the end.

**recap** L0: "⌊x⌋ = n" and "n ≤ x < n + 1". L1: window strip, filled start "counts ✓", hollow end "doesn't ✗". L2: `<SignOff text="See you at the next one!" />` at 0.1 into the line.

## Packaging
Title "x² − 8⌊x⌋ + 7 = 0: How Many Solutions? | AMC 10 Algebra" + thumb hook "Find Them All" beat "One x Gets Rounded: How Many Answers?" / "Mind the Floor": it names the exact puzzle and reads as search words.

## Thumb
Chip "AMC 10 Practice". Hook "Find Them" / "All" at 96 px, "All" in red. Figure: one big equation card "x² − 8⌊x⌋ + 7 = 0", ⌊x⌋ in green (about 64 px maths, within the 660 px right side),
above a mini number line 2 to 3 with an arrow from 2½ to 2. No counts, no table, no graph.

## Built
QBox shows the question, the definition row and the choices from frame 0 (48 px). Asked has two steps. sol1-count chips travel into the right panel; graph + dots keyed to words.json (wf). Traps strip of n = 1..7 shown from L1. Thumb: equation card + mini line, hook "Find Them / All".
Review: every table cell is keyed to its word; the asked scene also shows the card and choices; graph y scale is 770 − 9.9y; variant-solve shows the window strips too.
