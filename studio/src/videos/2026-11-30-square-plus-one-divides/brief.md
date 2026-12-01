# Builder brief: 2026-11-30-square-plus-one-divides

Question `amc_practice_amc10_number_theory_template:c4-132`: sum of all positive n with n²+1 | n³+2025.
Answer 2046 (choice E, correct_index 4). Solutions n = 1, 20, 2025. Variant (n²+1 | n³+21): n = 1, 4, 21, sum 26.
`verify.py` asserts everything below. 59 lines. Hook: "which is bigger / guess first" (as assigned).
No geometry figure: the "figure" is the big division card  (n³ + 2025) ÷ (n² + 1)  drawn with `Tex` at ≥ 72 px.

Title: "n²+1 Divides n³+2025: Don't Miss One | AMC 10 Number Theory" (59 chars).
Thumb hook: **"Under 50? Guess!"** (no shared word with the title).
Pairs considered: (1) "Every n Where n²+1 Divides n³+2025 | AMC 10 Number Theory" / "Find Them All"; (2) "Don't Miss One: n²+1 Divides n³+2025 | AMC 10 Divisibility" / "Biggest n?";
(3) chosen; (4) "The Hidden Third Answer: n²+1 Divides n³+2025 | AMC 10" (too vague, drops topic words); (5) "Divisibility Trap with 2025 | AMC 10 Number Theory" / "Find Every n" (loses the expression people search).
Chosen over (2): the expression leads (search hits "n^2+1 divides n^3"), and the thumb hook carries the guess-first promise without repeating "n".

## Scenes

**intro** (chapter "The question", 0:00, ≤ 8 s). Frame 0: the division card (n³ + 2025) ÷ (n² + 1) centred, big.
Line 0: two guess pills appear under it, left "under 50" (blue/secondary), right "over 2000" (primary), with a "?" between. Line 1: both pills pulse once; no answer shown.

**question**. Card moves up; full question text in KaTeX: "What is the sum of all positive integers n for which n² + 1 divides n³ + 2025?"
Line 3–4: Choices row A 20 · B 21 · C 2025 · D 2045 · E 2046 (A–C appear on line 3, D–E on line 4). Line 5 name line: no extra visual.

**asked**. Line 0: small side note "divides = goes in evenly, remainder 0". Line 1: Mark-highlight "all" and "sum" in the question text; pill "find EVERY n, then add".

**try1** pause card, Countdown seconds=5, question + choices visible.

**sol1-idea** (chapter "Solution 1: take out copies"). Line 1: block bar of 23 units split into four groups of 5 (green) + 3 left (orange); rows `23 = 4·5 + 3`, "remainder 3". Line 0 headline: "taking away copies of the divisor keeps the remainder".

**sol1-subtract** (equation rows on a right/centre panel, one idea per row):
- L0: `n³ + 2025` with "how many (n² + 1)'s?"
- L1: `n(n² + 1) = n³ + n` (the n multiplying travels in).
- L2–L3: `(n³ + 2025) − (n³ + n) = 2025 − n`; n³ terms strike out together (\cancel both), result box "2025 − n" (leftover).
- L4: key row boxed in primary: `n² + 1  divides  2025 − n`. Keep this box on screen (top) through sol1-scan.

**sol1-zero**. L0: "leftover = 0?" → `2025 − n = 0`. L1: `n = 2025` ✓ green chip (collect it in a "found" tray at the top right: chips 2025). L2: row `2025³ + 2025 = 2025·(2025² + 1)`.

**sol1-bound**. Number line from 0 to beyond 2025 (ticks 0, 44, 45, 2025). 
- L0: row "nonzero multiple of d  ⇒  size ≥ d".
- L1–L2: region n > 2025 shaded red; row `|2025 − n| = n − 2025 < n² + 1` ✗ (L1 says negative, L2 the size). Cross the region.
- L3: row `n² + 1 ≤ 2025 − n`.
- L4: `45² = 2025` highlighted; test n = 45: `2026 > 1980` ✗ (n²+1 = 2026, 2025 − n = 1980). Show those two numbers.
- L5: n = 44: `1937 ≤ 1981` ✓ (44²+1 = 1937, 2025−44 = 1981).
- L6: number line segment 1…44 lights green; label "n ≤ 44".

**sol1-scan**. Grid of 1..44 (4 rows × 11, or 11 × 4), cells ≥ 48 px digits.
- L0–L1: cells ending in 2, 3, 7, 8 (18 cells) fade and get a red strike, with a side note `n ends in 2,3,7,8 ⇒ 5 | n²+1` and `5 ∤ 2025 − n`. 26 cells remain.
- L2: a highlight sweeps through the 26 remaining cells; cells turn grey (no) except 1 and 20, which turn green. Do NOT show decimals.
- L3: row `2024 ÷ 2 = 1012` ✓ (n = 1, n²+1 = 2). L4: row `2005 ÷ 401 = 5` ✓ (n = 20, 20²+1 = 401). Chips 1 and 20 fly into the found tray.

**sol1-answer**. L0: tray shows 1, 20, 2025. L1: `1 + 20 + 2025 = 2046`, Answer badge "E · 2046", chime at END of line 1.

**sol2** (chapter "Solution 2: swap n² for minus one"). Rows:
- L1: `n² + 1 → remainder 0` (mod n²+1 shown as a label "dividing by n²+1").
- L2: `n² → −1` (swap card: n² morphs into −1).
- L3: `n³ = n · n² → n · (−1) = −n`.
- L4: `n³ + 2025 → 2025 − n` (same box as Solution 1, same colour, so the match is visible).
- L5: two-step badge "2 moves"; L6: tip card "short divisor, high power → swap".

**traps** (chapter "Common traps"): one red card per line with its sum:
- A 20 = "only n = 20" (1 and 2025 crossed grey);
- B 21 = `1 + 20` (2025 missing, red dashed slot);
- C 2025 = "only the zero case";
- D 2045 = `20 + 2025` (1 missing, red dashed slot);
- L4: green card E 2046 = `1 + 20 + 2025` with rule "zero leftover counts · test small n".

**variant** (chapter "Your turn: a variant"): card `(n³ + 21) ÷ (n² + 1)`, "sum of all positive n?". **try2** pause Countdown 5.

**variant-solve**: L0 row `n² + 1 | 21 − n`. L1 `n = 21` ✓ (zero). L2 `n² + 1 ≤ 21 − n ⇒ n ≤ 4` (5: 26 > 16).
L3–L4 table: n=1: 2 | 20 ✓; n=2: 5 | 19 ✗; n=3: 10 | 18 ✗; n=4: 17 | 17 ✓ (rows appear as spoken). L4 also shows 1, 4, 21. L5: `1 + 4 + 21 = 26`, chime at end of L5.

**recap** (chapter "Recap"): L0: the intro guess pills return; "over 2000" lights green with 2025. L1–L2: key idea card: "take out copies of the divisor → leftover", "nonzero leftover ≥ divisor · zero leftover counts". L3: `<SignOff text="You've got this!" />`.

## Thumb
`ThumbFrame` chip "AMC 10 Practice"; hook "Under 50? Guess!" at 96 px ("Guess!" in primary). Figure: the big division card
(n³ + 2025) ÷ (n² + 1) with a large "n = ?" tag. No answer, no choices.
