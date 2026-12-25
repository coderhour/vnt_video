# Builder brief: 2026-12-25-factorial-box-square-floor

Question `amc_practice_amc10_number_theory_template:c4-097` (AMC 10, level 4, no bank figure).
Prompt: How many ordered pairs \((x,y)\) of positive integers satisfy \(x^2=y!+2024\)? (Here \(y!=1\cdot2\cdots y\).)
Choices A 0, **B 1 (correct_index 1)**, C 2, D 3, E 4. The only pair is (45, 1). Variant \(x^2=y!+3\): **2** pairs, (2, 1) and (3, 3).
Core trick: once y is big, y! is a multiple of a well-chosen number (16, or just 3), so y! + 2024 can't be a square; then check the few small y.
`verify.py` asserts every number below. 53 lines, about 790 words. `narration.json` and `verify.py` are the contract. L1 = first line of a scene.
Hook pattern: "real-world setup" (as assigned): 2024 tiles plus one box, one square floor. Sign-off: `<SignOff text="Happy solving!" />` on recap L3.
App-first: `meta.json` has `"mp4": "pending"`; don't render an mp4. Replace the `CHAPTERS` line in its description after the voice step.
Not a duplicate: the other factorial videos count zeros, divisors or prime powers; none solves "square = factorial + number".

Title: "x² = y! + 2024: How Many Pairs? | AMC 10 Number Theory" (54). Thumb hook: **"Square Floor?"**
Pairs considered: this one; "2024 Tiles + 1 Box: Which Fit? | AMC 10 Number Theory" + "Square Floor?"; "0 or 1? Factorial Meets Square | AMC 10 Number Theory" + "Any Match?";
"It Looks Endless: x² = y! + 2024 | AMC 10 Factorials" + "Where to Stop?"; "Can a Factorial + 2024 Be a Square? | AMC 10 Problem" + "Which Box?".
The winner beats the runner-up because a parent or kid would search for the equation itself, and the thumb adds the tile story.

## Global rules
- Colours: factorial / box = purple `#7b61ff`, the 2024 tiles = blue-grey, a square that works = green `#0cc281`. Red `#ef4343` only for traps and crossed-out boxes.
- **"!" is maths here**: on screen use it only for a factorial, never for excitement after a number.
- **Spoilers.** Never show 2025, 45, 45² or a 45 × 45 floor before `sol1-check` L2 (2025) / L3 (45²). Never draw 2024 tiles as a square with one tile missing. No highlight of choice B before `sol1-check` L6.
  No "even number of 2s" before `sol1-twos` L3; no "÷ 3" before `sol2` L1. Variant: totals 4, 5, 9, 27 only at `variant-sol` L4, the answer 2 only at L5.
- Never draw an exact-looking pile with a wrong count. The 2024 tiles are a labelled stack ("2024 tiles"), not countable tiles. Box 3 (6 tiles) is small enough to draw exactly.
- Prime 2s are round tokens "2"; write remainders as "leaves 1", never "mod".
- Captions are overridden in `narration.json` (`captions`, keyed by the exact line text): if a line is reworded, update its key. Stage above y ≈ 860. Digits ≥ 48 px.

## Scenes
**intro** (figure at frame 0): left a tile stack "2024 tiles", a "+", a closed purple box with "?" on it; an arrow to a dashed empty square on the right.
L1 stack, then box pulses. L2 the dashed square pulses with "perfect square?".

**question**: full prompt card from the first frame, KaTeX as in the bank. L1 underline "ordered pairs (x, y) of positive integers", L2 `x^2 = y! + 2024`, L3 `y! = 1 × 2 × 3 × … × y`,
L4 choice row (each pulses, none stays lit), L5 name line.

**asked**: equation on top, each part linked to the picture. L1 `y!` → "box y", `2024` → stack, `x^2` → square with both sides labelled x. L2 box 3 opens: `3! = 1 × 2 × 3 = 6`, exactly 6 tiles (2 rows of 3).
L3 boxes 1, 2, 3, 4, … in an endless row with "?" on each; tag "1 box that works = 1 pair (x > 0)".

**try1**: calm pause card, prompt and choices visible, `<Countdown seconds={5}>`.

**sol1-twos**
- L1 the box row runs off the right edge with "…"; heading "Count the 2s".
- L2 `12 = 2 × 2 × 3` (2s as tokens), then `144 = 12 × 12 = (2 × 2 × 3) × (2 × 2 × 3)`: four 2 tokens. L3 the tokens pair up, one from each copy; badge "square → even number of 2s". Keep the badge until the end of `sol1-big`.
- L4 `2024 = 8 × 253`, 253 tagged "odd". L5 8 opens into three 2 tokens: "exactly three 2s".

**sol1-big**
- L1 `6! = 1 × 2 × 3 × 4 × 5 × 6`; under 2, 4, 6 drop 1, 2, 1 tokens; "four 2s".
- L2 three tokens merge into `8`, one is left: `6! = 720 = 8 × 90`, 90 tagged "even".
- L3 `7! = 6! × 7`, `8! = 6! × 7 × 8`, …; each tagged `8 × even`.
- L4 `y! + 2024 = 8 × even + 8 × 253 = 8 × (even + odd) = 8 × odd`, one step per row. Side example: `720 + 2024 = 2744 = 8 × 343`.
- L5 three 2 tokens: two pair up, one stays alone in red; "never a square". This is the "aha": one motion beat.
- L6 box row: 6, 7, 8, … crossed out in red, 1 to 5 stay.

**sol1-check**: table with columns y, y!, y! + 2024, verdict.
- L1 fills y! = 1, 2, 6, 24, 120. L2 fills 2025, 2026, 2030, 2048, 2144.
- L3 a number line appears below with ticks at `45² = 2025` and `46² = 2116`. L4 row 1 green ✓; dots 2026, 2030, 2048 land between the ticks (to scale), rows 2–4 ✗.
- L5 add the tick `47² = 2209`; dot 2144 is between 2116 and 2209; row 5 ✗. To-scale line: x px = 200 + (n − 2015) × 7.5 (2025 → 275, 2026 → 282, 2030 → 312, 2048 → 447, 2116 → 957, 2144 → 1167, 2209 → 1655).
  2025 and 2026 are only 7 px apart: use a tall tick for squares and a small dot for totals, and put the labels on two levels.
- L6 `(x, y) = (45, 1)`, choice B turns green, Answer chime at line END.

**sol2**
- L1 heading "Divide by 3". L2 number line in threes: `3k − 1`, `3k`, `3k + 1`, 3k marked purple.
- L3 `(3k)^2 = 9k^2` "leaves 0". L4 `(3k ± 1)^2 = 9k^2 ± 6k + 1`: bracket `9k^2 ± 6k` "multiple of 3", the 1 stays: "leaves 1".
- L5 card "squares leave 0 or 1", a 2 crossed out in red.
- L6 `2024 = 3 × 674 + 2` "leaves 2"; `3! = 1 × 2 × 3`, `4! = 1 × 2 × 3 × 4`, … with the factor 3 lit, "leaves 0".
- L7 `y! + 2024` → `0 + 2 = 2` "leaves 2"; boxes 3, 4, 5, … crossed out. L8 box 1: `2025 = 45^2` ✓; box 2: `2026` ✗ (between 45² and 46²); "1 pair ✓".
- L9 tip card: "First: a small number like 3" / "No help? Count the 2s".

**traps**: one red card per choice, matching chip lit; a small green "1 ✓" chip in a corner.
- L1 A: boxes 6 and up crossed out, box 1 with a forgotten "?" → `1 + 2024 = 45^2`.
- L2 C: `(−45)^2 = 2025` true, but "x must be positive" → ✗.
- L3 D: `√2026 ≈ 45.01`, `√2030 ≈ 45.06`; 1 + 2 = 3 counted. L4 E: add `√2048 ≈ 45.25`; "all round to 45"; 1 + 3 = 4 counted.
- L5 `45^2 = 2025` only; 2026, 2030, 2048 crossed out.

**variant**: card "How many ordered pairs \((x,y)\) of positive integers satisfy \(x^2=y!+3\)?" L1 the 3 replaces 2024, L2 underline the question.
**try2**: pause card with the variant visible, `<Countdown seconds={5}>`.

**variant-sol**
- L1 `y! + 3` "÷ 3 leaves 0" next to "squares leave 0 or 1": 0 is allowed, so "no help". L2 `5! = 1 × 2 × 3 × 4 × 5`, the 2 and the 5 lit, `2 × 5 = 10`.
- L3 `…0 + 3 = …3`; strip of square endings 0, 1, 4, 5, 6, 9 (with 0² to 9² = 0, 1, 4, 9, 16, 25, 36, 49, 64, 81 above it), 3 is missing. Boxes 5 and up crossed out.
- L4 table: 1 + 3 = 4, 2 + 3 = 5, 6 + 3 = 9, 24 + 3 = 27. L5 `4 = 2^2` ✓, `9 = 3^2` ✓, 5 and 27 ✗; pairs (2, 1) and (3, 3); answer 2, chime at line END.

**recap**: L1 `y! + number` with the `y!` fading to 0 ("leaves 0"). L2 endless box row crossed out, the few small boxes stay with a magnifier. L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook **"Square Floor?"** ("Floor?" in red). Figure: the stack labelled "2024", "+", a purple box labelled `y!`, an arrow to a dashed empty square.
No 45, no 2025, no crossed-out boxes, no 2 tokens, no choice row.
