# Builder brief: 2026-12-25-square-minus-eight-floors

Question `amc_practice_amc10_algebra_template:c3-016` (AMC 10, level 4).
Prompt: What is the sum of the squares of all real solutions to the equation \[x^2 - 8\lfloor x \rfloor + 7 = 0?\]
Core trick: name the floor n, so x² = 8n − 7 must land in the window n² ≤ x² < (n+1)²; only n = 1, 5, 6, 7 fit.

Choices A 98, B 108, C 116, D 124, E 132. Answer **D, 124** (1 + 33 + 41 + 49). Variant x² − 8⌊x⌋ + 8 = 0 → **104** (8 + 24 + 32 + 40).
`verify.py` asserts everything here. 59 lines. Hook: which is bigger / guess first (assigned). Sign-off "Keep exploring!".
Line numbers are 0-based within a scene.

## Packaging
Title: "Round Down One x: More Solutions or Fewer? | AMC 10 Algebra". Thumb hook: **"Same Answers?"** ("Answers?" in red).
Pairs considered (title hook / thumb hook):
1. "Round Down One x: More Solutions or Fewer?" / "Same Answers?" (chosen)
2. "x² − 8⌊x⌋ + 7 = 0: Find Every x" / "Mind the Floor"
3. "It Looks Easy: x² − 8⌊x⌋ + 7 = 0" / "1 and 7?"
4. "A Quadratic With a Floor in It" / "Who Survives?"
5. "The Open End Trap: x² − 8⌊x⌋ + 7 = 0" / "In or Out?"
1 beats 2: it reads without notation and asks for a guess, and the thumb shows the one changed symbol. 3's thumb points at the trap and 5 names the key step.

## Global rules
- Never show how many solutions there are, or tick any n, before `sol1-low` / `sol1-high` reach that row. The word "four" / "4 solutions" first at `sol1-sum` L0.
- The curve-and-stairs graph appears only in `sol1-sum`: not in intro, question, pause or Thumb.
- Never show 124 or highlight D before `sol1-sum` L3 (the choice row itself is fine). 104 only at `variant-solve` L5.
- Never write √33 or √41 as decimals. If x is shown, use √33 and √41.
- Colours: n and the window green #0cc281, the number 8n − 7 purple #7b61ff, false or rejected red #ef4343.
- Window style everywhere: filled dot at the start (n², counts), hollow ring at the end ((n+1)², does not count).
- Floor brackets drawn clearly (`\lfloor x \rfloor`), all maths ≥ 48 px, stage above y = 860.

## Scenes
**intro** L0: from frame 0 "x² − 8x + 7 = 0" big, tag "2 solutions" (no values). On "round one x down" the middle x becomes ⌊x⌋ (green flash): "x² − 8⌊x⌋ + 7 = 0".
L1: two equal chips "more?" and "fewer?", neither highlighted.

**question** L0: full question card with the five choices, complete from the start of the scene; the equation is underlined. L1: "sum of the squares" and "all real solutions" underlined.
L2: definition row "⌊x⌋ = greatest whole number ≤ x", "⌊2½⌋ = 2", with a mini number line 2 to 3 and an arrow from 2½ left to 2. L3: name line, nothing new.

**asked** L0: three steps "find every x → square each → add". L1: "need x², not x", with x² circled in the equation.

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

- Beside the table (x ≥ 1150) one active window strip for the current row: segment from filled n² to hollow (n+1)², with a purple marker at 8n − 7, to scale within the row.
- sol1-low L0: row 1, "8 − 7 = 1", marker on the filled dot. L1: row 2, marker 9 exactly on the hollow ring. L2: check panel "x² = 9 → x = 3 → ⌊3⌋ = 3, not 2" (x = −3 is out since n ≥ 1).
  L3: row 3, marker 17 past the ring at 16. L4: row 4, marker 25 exactly on the ring.
- sol1-high L0, L1, L2, L3: rows 5, 6, 7, 8. Row 7's marker sits on the filled dot; row 8's marker is left of the start.

**sol1-stop** L0: "n → n + 1: 8n − 7 grows by 8" (57 → 65 → 73). L1: window starts 64 → 81 → 100 with "+17", "+19"; pill "no more matches".

**sol1-sum** the graph: y = x² (green) and stairs y = 8n − 7 on [n, n + 1) for n = 1…8 (purple, filled left end, hollow right end, no risers).
Maths → px: x ↦ 160 + 110x, y ↦ 770 − 10.5y, x from 0 to 8.3 for the axis; clip the curve at x = 8 and draw step 8 from x = 8 to 8.3 only, without an end dot. Small note "axes not to the same scale; the floor-0 step is below the axis".
Hits: (1, 1), (√33, 33), (√41, 41), (7, 49) = px (270, 760), (792, 424), (864, 340), (930, 256). Near misses: hollow rings at (3, 9) = (490, 676) and (5, 25) = (710, 508) lie ON the curve: keep them hollow. Compute from the formulas.
- L0: curve, stairs, then four green dots pop; tag "2 → 4 solutions". L1: height labels 1, 33, 41, 49 with dashed lines to the y axis, on their words.
- L2 (panel x ≥ 1180): "1 + 49 = 50", "33 + 41 = 74". L3: "50 + 74 = 124", choice D green, chime at the END of the line.

**sol2-start** L0: the window line returns, its left half lit: "n² ≤ 8n − 7". L1: "n² − 8n + 7 ≤ 0". L2: "(n − 1)(n − 7) ≤ 0".
L3: number line 0 to 9 of whole-number dots, 1 to 7 stay green, 0, 8 and 9 grey; sign tags: left of 1 "− × −", between "+ × −", right of 7 "+ × +". (Dot styles here mean kept / dropped, not window ends.)

**sol2-end** L0: right half lit: "8n − 7 < (n + 1)²". L1: "8n − 7 < n² + 2n + 1". L2: "0 < n² − 6n + 8", i.e. "n² − 6n + 8 > 0" (show 2n − 8n = −6n and 1 + 7 = 8).
L3: "(n − 2)(n − 4) > 0", with "n = 2: 0", "n = 3: 1 × (−1) = −1", "n = 4: 0". L4: on the same number line 2, 3, 4 go red and drop out; 1, 5, 6, 7 stay; "1 + 33 + 41 + 49 = 124".
L5: "When to pick it" card: "too many n to test".

**traps**: the correct sum 1 + 33 + 41 + 49 stays at the top; each card swaps terms in it in red.
- L0: "x² − 8x + 7 = 0 → (x − 1)(x − 7) = 0", "1² + 7² = 50", "50 is not a choice" (extra card, not styled as a choice).
- L1: E "9 + 33 + 41 + 49 = 132". L2: C "1 + 25 + 41 + 49 = 116". L3: the strips for n = 2 (4 to 9) and n = 4 (16 to 25), markers on the hollow rings, "out".
- L4: B "1 + 17 + 41 + 49 = 108". L5: "√17 > √16 = 4, so ⌊√17⌋ = 4, not 3".
- L6: A "1 + 41 + 49 + 7 = 98", the 7 in red, red note "33 skipped, stray 7 added" below.
These are "what you'd get if" stories: don't label them as common mistakes.

**variant**: card "x² − 8⌊x⌋ + 8 = 0", "sum of the squares of all real solutions?", the changed 8 at the end highlighted. **try2**: pause, `<Countdown seconds={5}>`, the variant visible.

**variant-solve** the same table with 8n − 8. L0: "x² = 8n − 8 ≥ 0 → n ≥ 1".
Rows n: value, window: 1: 0, 1 to 4 ✗ (L1) | 2: 8, 4 to 9 ✓ and 3: 16, 9 to 16 ✗ (L2) | 4: 24, 16 to 25 ✓, 5: 32, 25 to 36 ✓, 6: 40, 36 to 49 ✓ (L3) | 7: 48, 49 to 64 ✗ (L4, then "+8 each step, the start jumps +15 or more").
L5: "8 + 24 + 32 + 40 = 104", chime at the end.

**recap** L0: "⌊x⌋ = n" and "n ≤ x < n + 1". L1: window strip, filled start "counts ✓", hollow end "doesn't ✗". L2: `<SignOff text="Keep exploring!" />` at 0.1 into the line.

## Thumb
Chip "AMC 10 Practice". Hook "Same" / "Answers?" at 96 px, "Answers?" in red. Figure: two big stacked equation cards, "x² − 8x + 7 = 0" above "x² − 8⌊x⌋ + 7 = 0",
a "?" between them, ⌊x⌋ in green in the lower one. About 64 px maths so each fits the 660 px right side. No numbers of solutions, no graph.
