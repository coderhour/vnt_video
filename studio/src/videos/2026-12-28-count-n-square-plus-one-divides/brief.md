# Build brief: 2026-12-28-count-n-square-plus-one-divides

Question `amc_practice_amc10_mock_test_template:c4-115` (level 4). Answer **D = 3** (index 3; n = 1, 20, 2025). Variant (n³ + 38) answer **2** (n = 4, 38).
Parent: `2026-11-30-square-plus-one-divides` (same expression; it asks for the SUM, 2046, choice E). Reuse its scene components.
`narration.json` and `verify.py` are the contract. 57 lines, 0-indexed below (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px.
Badge "AMC 10-style · Level 4". Both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many positive integers \(n\) is \(n^3+2025\) divisible by \(n^2+1\)?"
Choices: A \(0\), B \(1\), C \(2\), D \(3\), E \(4\).

## What differs from the parent
- The ask is a COUNT. Remove every sum: no `1 + 20 + 2025`, no 2046, no "add", no "sum" in the question card, the tray or the traps.
- Choices, level badge, correct letter (D, not E), all trap cards, the variant (38, not 21), the sign-off.
- Voice and visuals of sol1-idea to sol1-scan and sol2 are the parent's, unchanged.

## Not on screen too early
- 2025 as a value of n: not before sol1-zero L1. The intro pills say only "under 50" and "over 2000".
- n = 1 and n = 20 not singled out before sol1-scan L3 and L4 (at L2 they may turn green only at the end of the line).
- The found tray has no counter and no empty slots (that would give away the count). "3" and a tick on D: not before sol1-answer L1.
- Variant: 4 not marked before variant-solve L4; "2 values" not before L5.

## Scenes
- **intro** (chapter "The question"): from frame 0 the division card `(n³ + 2025) ÷ (n² + 1)`, centred, `Tex` >= 72 px. L0 pills "under 50" and "over 2000" with "?" between. Both pulse once at the end of L0.
- **question**: card moves up, full prompt in KaTeX. L0 marks "positive integers n". L1 marks "how many" and "divisible by". L2 choices A 0, B 1, C 2, D 3, E 4 as read. L3 name line, nothing new.
- **asked**: L0 note "divisible = goes in evenly, remainder 0". L1 pill "find EVERY n, then count".
- **try1**: pause card, question and choices visible.
- **sol1-idea** (chapter "Solution 1: take out copies"): L0 headline "taking away copies of the divisor keeps the remainder". L1 bar of 23 units, four groups of 5 (green) and 3 left (amber), `23 = 4·5 + 3`.
- **sol1-subtract**, one row per idea: L0 `n³ + 2025`, "how many (n² + 1)'s?". L1 `n(n² + 1) = n³ + n`. L2 `(n³ + 2025) − (n³ + n)`, both n³ struck together. L3 `= 2025 − n`, boxed as the leftover.
  L4 key box `n² + 1  divides  2025 − n`; it stays at the top through sol1-scan.
- **sol1-zero**: L0 `2025 − n = 0`, "0 = 0 × anything". L1 `n = 2025` tick, chip into the found tray (top right). L2 `2025³ + 2025 = 2025·(2025² + 1)`.
- **sol1-bound**: number line, ticks 0, 44, 45, 2025, drawn with a break mark between 45 and 2025 ("not to scale").
  L0 "nonzero multiple of d: size >= d". L1 region right of 2025 shaded red, "2025 − n < 0". L2 `n − 2025 < n² + 1`, region crossed. L3 `n² + 1 <= 2025 − n`.
  L4 `45² = 2025`, test n = 45: `2026 > 1980` cross. L5 test n = 44: `1937 <= 1981` tick. L6 segment 1 to 44 turns green, "n <= 44".
- **sol1-scan**: grid 1 to 44 (4 rows of 11). L0 the 18 cells ending in 2, 3, 7, 8 are marked, `5 | n² + 1`. L1 `5 ∤ 2025 − n`, they are struck; 26 cells stay (no count on screen).
  L2 a sweep turns the rest grey except two. No decimals. L3 `2024 ÷ 2 = 1012`, cell 1 green, chip 1 to the tray. L4 `2005 ÷ 401 = 5`, cell 20 green, chip 20 to the tray.
- **sol1-answer**: L0 the tray opens: 1, 20, 2025 as three chips. L1 numerals 1st, 2nd, 3rd tick under the chips, `Answer` "D · 3", chime at the end.
- **sol2** (chapter "Solution 2: swap n² for minus one"): label "dividing by n² + 1". L0 heading only. L1 `n² + 1 → 0`. L2 `n² → −1`. L3 `n³ = n·n² → n·(−1) = −n`.
  L4 `n³ + 2025 → 2025 − n`, same box and colour as Solution 1. L5 badge "2 moves", then the note "n <= 44, or leftover 0". L6 tip card "short divisor, high power: swap".
- **traps** (chapter "Common traps"), one red card at a time: L0 A 0: leftover `2025 − n`, "nothing works?". L1 B 1: only chip 2025; 1 and 20 grey. L2 C 2: chips 1 and 20, dashed red slot for 2025.
  L3 E 4: chips 0, 1, 20, 2025; `0³ + 2025 = 2025`, `0² + 1 = 1`, `2025 ÷ 1 = 2025`. L4 chip 0 struck, "positive" marked in the prompt. L5 green card "zero leftover counts · n must be positive".
- **variant** (chapter "Your turn: a variant"): card `(n³ + 38) ÷ (n² + 1)`, "how many positive n?". **try2** pause card.
- **variant-solve**: L0 `n² + 1  divides  38 − n`. L1 `n = 38` tick. L2 `n² + 1 <= 38 − n`, so `n <= 5` (side note: n = 6 gives `37 > 32`).
  L3 to L4 table, rows appear as spoken: n = 1: 2 into 37 no; n = 2: 5 into 36 no; n = 3: 10 into 35 no; n = 4: 17 into 34 yes; n = 5: 26 into 33 no. L5 chips 4 and 38, then "2 values", chime at the end.
- **recap** (chapter "Recap"): L0 the intro pills return, "over 2000" turns green with 2025. L1 "take out copies of the divisor: leftover". L2 "nonzero leftover: size >= divisor · zero leftover counts".
  L3 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 0: sees a leftover and stops · B 1: only the zero case (n = 2025) · C 2: misses the zero case (the bank's note) · E 4: counts n = 0, which is not positive (the bank's note).

## Thumb
Chip "AMC 10 Practice", hook **"Catch Them All"** ("All" red). Figure: the big division card with an "n = ?" tag. No choices, no 1, 20 or 44, no count.
Title "How Many n? n³+2025 Divisible by n²+1 | AMC 10 Number Theory" (60 chars; shares no word with the hook). Runner-up "Which n Work? …": weaker, because the question asks for a count.

## As built (Composition.tsx)
Reveals keyed to words.json via `wf`. Differences: intro has one line; question-scene choices appear with the card (by frame 240); sol1-scan has no "26 left" tag; sol1-answer adds "3 values of n" and 1st/2nd/3rd ticks under the chips; traps layout A/B top row, C + "how many positive n?" card, full-width E card with the 0 check row, green rule card at the bottom; sol2 shows "then n <= 44, or leftover 0" under the box; variant table has a fifth row (n = 5: 26 ∤ 33).
