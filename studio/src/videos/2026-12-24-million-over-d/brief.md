# Build brief: 2026-12-24-million-over-d
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-283`. Answer **21** (choice C, index 2). Variant (10,000 over d) answer **12**.
Parent `2026-11-19-million-square-cube-factors`. Line numbers are 1-based within a scene; `at()` is 0-indexed.
Prompt (verbatim): "How many positive divisors \(d\) of \(10^6\) make \(\frac{10^6}{d}\) a perfect square or a perfect cube?"
Choices: A 16, B 20, C 21, D 25, E 49. No bank figure. Colours and Figures T (prime tiles) and G (7×7 grid) as in the parent's brief.

## Must not be on screen early
- 21, a ✓ or a C badge before `sol1-both` L6. 12 before `variant-answer` L5.
- Before the pause: no grid, no tiles, no "49 factors" note (49 is choice E here), no hint that the results are factors.
- On the grid a dot is a **result** 10⁶/d, not d. Label the grid "results" (small tag), and never write d values on dots.

## Scenes
**intro** 1 line. Frame 0: big `\dfrac{1{,}000{,}000}{d}` = "?", with two empty stamps "square?" and "cube?".
**question** Full card at scene start. L2 marks 10⁶ (grey "= 1,000,000") and "d"; L3 marks the fraction, "perfect square or a perfect cube"; L4 chips
16, 20, 21, 25, 49 pulse as read.
**asked** L1 green chip `3 × 3 = 9` "square"; L2 violet chip `2 × 2 × 2 = 8` "cube". L3 the two overlapping empty bubbles, tag "count each d once".
**try1** PauseCard, `<Countdown seconds={5}>`.
**sol1-flip** (new; carries the chapter)
- L1 parent's six "10" tiles = 1,000,000.
- L2 row `1{,}000{,}000 ÷ 8 = 125{,}000 = 50 × 50 × 50`, green check "d = 8 works", violet "cube".
- L3 two columns "d" and "result" joined by arrows crossing: 1 ↔ 1,000,000, 2 ↔ 500,000, 8 ↔ 125,000, 125,000 ↔ 8, 1,000,000 ↔ 1, with "⋮" between; tag "d × result = 1,000,000, so one d ↔ one factor".
- L4 the d column fades, the result column stays; card "count the factors that are squares or cubes".
**sol1-grid** Parent scene from its L2 on (its L1 now lives in sol1-flip): L1 split tens, L2 pick tiles, L3 options 0–6, L4 7 × 7 = 49.
**sol1-squares, sol1-cubes, sol1-both** As parent, unchanged (16; 9; corners 1, 64, 15,625, 1,000,000; reveal at sol1-both L6).
**sol2** As parent without its L3 ("three twos times three fives is one thousand"), so drop that row and its "root divides 1000" tag.
Here: L1 root, L2 doubled ≤ 6, L3 4 × 4 = 16, L4 tripled, L5 roots of cubes 1, 2, 4, 5, 10, 20, 25, 50, 100, L6 root used six times,
L7 roots 1, 2, 5, 10, L8 16 + 9 − 4 = 21.
**traps** Letters differ from the parent (no 9 and no 29 card):
- L1 A 16: green dots only, "cubes left out" (bank note).
- L2 B 20: row "d = 1,000,000 → 1", with 1 = 1 × 1 and 1 = 1 × 1 × 1; "21 − 1 = 20".
- L3–L4 D 25: 16 + 9 = 25, then the four corners pulse twice and the row is struck (bank note).
- L5 E 49: whole grid lit; row `1{,}000{,}000 ÷ 2 = 500{,}000`, "not a square, not a cube".
**variant / try2** Card: "How many divisors d of 10,000 make 10,000 ÷ d a perfect square or a perfect cube?" No choices.
**variant-answer** 5×5 grid, labels 0–4, same style.
- L1 four "10" tiles → "four twos × four fives". L2 columns/rows 0, 2, 4 green: 3 × 3 = 9; columns/rows 0, 3 violet: 2 × 2 = 4.
- L3 only the corner (0, 0) goes amber, value "1"; tag "6 is past 4". L4 row `9 + 4 − 1`. L5 `= 12`, green badge (chime at the end).
**recap** As parent L1–L2; L3 `<SignOff text="Count the results!" />`.

## Thumb
Chip "AMC 8 Practice". Hook **"Which d Works?"** ("d" green). Figure: big fraction 10⁶ over d inside a rounded card, with a green square outline and a violet cube
outline, both holding "?". Don't use the parent's grid: its figure shows the method. No numbers but 10⁶.

## As built (differences from the plan above)
- Figure = `Fig` in parts.tsx: the fraction, "=", a green square stamp "or" a violet cube stamp, both "?"; used in intro, try1, variant, try2 (and redrawn on the Thumb).
- question: "10^6 = 1,000,000" and "divisor = factor" are notes under the verbatim card. asked: both example chips stay up next to the bubbles.
- sol1-grid to sol1-both: tag "each dot = one result" beside the grid; sol2 keeps a running tally (squares 16, cubes 9, both 4).
- Trap D: the row 16 + 9 = 25 is a true equation, so it is NOT struck; the red verdict says "4 counted twice".
- variant-answer: the "10" tiles give way to the green 12 badge at the reveal. recap: SignOff starts on "try counting".
- Voice: asked L3 now ends "that divisor still counts just once" ("its d" was heard as "it").
- sol1-flip L3: the columns list the real first factors with no gaps: d 1, 2, 4, 5, 8, ⋮, 1,000,000 and result 1, ⋮, 125,000, 200,000, 250,000, 500,000, 1,000,000.
