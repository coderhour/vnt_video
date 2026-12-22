# Builder brief: 2026-12-21-pairs-divisible-by-63

Question `amc_practice_amc10_mixed_template:c3-008` (AMC 10, level 5). Answer **52 (E)**. Variant answer **100**.
`verify.py` asserts every number below. 60 lines, about 4.5–5 min. Hook pattern: real-world setup (Maya and Leo pick numbers).
Related earlier video: `2026-12-15-pairs-divisible-by-65` (a² + b², split 65 = 5 × 13). Its remainder-grid look can be reused,
but this one's core trick is different (the 9 forces both numbers to be multiples of 3, then cube-root partners mod 7).

## Global rules
- Never show 52 (or "E" highlighted, or a 4 × 13 product) before `sol1-blocks` L3 ("Four times thirteen is … fifty-two").
- Never show 100 before `variant-sol` L5.
- Line numbers below are 1-based within each scene (L1 = first line).
- Never show the count 13 (green cells total) before `sol1-table` L9. Color green cells one row at a time (row 0 on L5,
  rows 1–6 on L6); no running count until L9. No animated counter passing 26/28/48/52.
- Math on screen as KaTeX ≥ 48 px, `\dfrac` not `\frac`. Keep the stage above y ≈ 860.
- Spoken "a b" / "x y" = KaTeX `ab` / `xy`. "a minus b, all squared" = `(a-b)^2`.
- Colors: green `#21c45d` = cells/pairs that work; red `#ef4343` = traps; secondary `#7b61ff` for the 9-part, primary `#0cc281` for the 7-part.

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: two big number cards side by side, "Maya: a" and "Leo: b", each a tile
labelled `1 … 42` (a simple vertical strip of 42 small squares or a card reading "1 – 42"). Between/under them, the prize
condition `a^2 + ab + b^2` with "÷ 63 ?" and a small trophy/star icon. L2: a few sample pairs flick past on the cards (use
non-winning ones only, e.g. (5, 17), (20, 3), (41, 41)) with a grey ✗; never a winning pair.

**question**. Full question card by ~8 s: "For how many ordered pairs of integers (a, b) with 1 ≤ a ≤ 42 and 1 ≤ b ≤ 42 is
a² + ab + b² divisible by 63?" L3: choice row A 13 · B 26 · C 28 · D 48 · E 52 (KaTeX chips).

**name**: "Hi, I'm Vantee." (shared clip). Keep question visible.

**asked**. L1: two small chips "(1, 2)" and "(2, 1)" with "≠", plus "(5, 5) is allowed" (no check mark: it is not a winning pair). L2: `42 \times 42 = 1764` pairs.

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-rewrite** (chapter "Solution 1: nine, then seven"). Right panel equation rows, one idea per row.
- L1: `63 = 9 \times 7`; the 9 in purple, the 7 in green. A small tag "9 first".
- L2: row `a^2+ab+b^2 = (a-b)^2 + 3ab`.
- L3: working row `(a-b)^2 = a^2 - 2ab + b^2`, then `+3ab` slides in, `-2ab+3ab = +ab` → back to `a^2+ab+b^2` (show the in-between).
- L4: highlight `3ab` with tag "multiple of 3" → so `(a-b)^2` tagged "must be a multiple of 3".
- L5: `3 \mid (a-b)` (write it as "a − b is a multiple of 3", plain words, not the bar symbol).

**sol1-nine**.
- L1: `(a-b)^2` tag changes to "multiple of 9".
- L2: so `3ab` "must be a multiple of 9" → `ab` "multiple of 3".
- L3: "a or b is a multiple of 3" + "a − b is a multiple of 3" ⇒ "BOTH are" (stamp).
- L4: example card: a = 1, b = 4: `1 + 4 + 16 = 21 = 3 \times 7` with "÷ 3 ✓, ÷ 9 ✗" (21 isn't a multiple of 9).
- L5: `(3x)^2 + (3x)(3y) + (3y)^2` → every term has a 9 (circle the 9s). Purple check "9 done".

**sol1-table**.
- L1: `a = 3x,\; b = 3y`, `1 \le x, y \le 14` (since 42 = 3 × 14).
- L2: `a^2+ab+b^2 = 9(x^2+xy+y^2)`; box `x^2+xy+y^2` with a "needs a 7" tag.
- L3: small row: x → x + 7 changes the sum by `14x + 49 + 7y` = multiple of 7 (on screen only as "+ multiple of 7").
- L4: draw a 7 × 7 grid, rows x = 0…6 (top to bottom), columns y = 0…6 (left to right), headers outside. Cells empty, then
  fill with the remainder of x² + xy + y² by 7 (a quick sweep row by row; values in verify's `table`). Numbers only on L4,
  no green yet: zeros turn green on L5–L6 as below.
- L5: row x = 0 lights up: only cell (0, 0) green.
- L6: rows 1–6: the two green cells per row light up, row by row: row 1 → y = 2, 4; row 2 → 4, 1; row 3 → 6, 5; row 4 → 1, 2;
  row 5 → 3, 6; row 6 → 5, 3. Label pattern "y = 2x" (one color outline) and "y = 4x" (another outline), both mod 7.
- L7: row `x^2 + x(2x) + (2x)^2 = x^2 + 2x^2 + 4x^2 = 7x^2`.
- L8: row `x^2 + x(4x) + (4x)^2 = 21x^2`.
- L9: `1 + 6 \times 2 = 13` green cells (first time 13 appears).
  Row-x=1 check if room: values 1 + y + y² for y = 0..6: 1, 3, 7, 13, 21, 31, 43 (7 and 21 are multiples of 7). Optional.

**sol1-blocks**.
- L1: a 14 × 14 frame made of 2 × 2 copies of the 7 × 7 grid (x 1–14 down, y 1–14 across). Show the axis: 1–7 then 8–14;
  remainders 1,2,…,6,0 repeat twice. Copy the 13 green cells into each block one block at a time (slide one copy through
  the 4 spots, ghosts stay, "×2 across", "×2 down").
- L2: "each green cell × 4".
- L3: `4 \times 13 = 52`, answer chip E glows. Chime at the END of the line.

**sol2-factor** (chapter "Solution 2: hidden factors").
- L1: reminder chip `a = 3x, b = 3y`, box `x^2+xy+y^2`.
- L2: `(x - 2y)(x - 4y)`.
- L3: `= x^2 - 6xy + 8y^2`.
- L4: `(x^2+xy+y^2) - (x^2-6xy+8y^2) = 7xy - 7y^2` (= 7(xy − y²)); tag "multiple of 7".
- L5: "7 divides the sum ⇔ 7 divides (x − 2y)(x − 4y)".
- L6: "7 is prime" → two branches: `x - 2y` or `x - 4y` is a multiple of 7.

**sol2-count**.
- L1: row of y = 1…7 with 2y mod 7 under it: 2, 4, 6, 1, 3, 5, 0 (each remainder once).
- L2: example x = 3: y = 5 (2·5 = 10, 10 − 3 = 7) and y = 12 (24 − 3 = 21). Two y values out of 1–14.
- L3: `14 \times 2 = 28` (first family), `+ 28` (second family, 4y mod 7 = 4, 1, 5, 2, 6, 3, 0 can flash).
- L4: overlap: a Venn of the two families, intersection with "?".
- L5: `2y \equiv x \equiv 4y` (say "match x by seven") → gap `2y` is a multiple of 7.
- L6: y ∈ {7, 14}, x ∈ {7, 14}: the four pairs (7,7), (7,14), (14,7), (14,14) in the intersection; `2 \times 2 = 4`.
- L7: `28 + 28 - 4 = 52` (green check).
- L8: tip card "Sum stuck? Look for a hidden product."

**traps** (chapter "Common traps"). Four red trap cards, each with its arithmetic:
- A: `13` = one 7 × 7 block (show the single block, the other 3 greyed with "?").
- B: `13 \times 2 = 26` (crossed, `13 \times 4` correct beside it).
- C: `4 \times 7 = 28` (one partner per row: 1 + 6 = 7 cells per block).
- D: `4 \times 12 = 48` (the (0, 0) cell missing in each block).

**variant** (chapter "Your turn: a variant"). Card: "1 ≤ a, b ≤ 78. How many ordered pairs make a² + ab + b² divisible by 117?"

**try2**: pause card, `<Countdown seconds={5}>`, variant still visible.

**variant-sol**.
- L1: `117 = 9 \times 13`; `a = 3x, b = 3y`.
- L2: `x = 1,\; y = 3: 1 + 3 + 9 = 13`.
- L3: `x = 1,\; y = 9: 1 + 9 + 81 = 91 = 7 \times 13`; "only two in row 1".
- L4: "y = 3x or y = 9x"; `1 + 12 \times 2 = 25`.
- L5: `x, y \le 26` (78 = 3 × 26, 26 = 2 × 13): two blocks each way; `4 \times 25 = 100`. Chime at line end.

**recap** (chapter "Recap").
- L1: Maya and Leo cards again: "52 winning pairs out of 1764".
- L2: rule card: "Split the divisor: 63 = 9 × 7. The 9 forces a, b to be multiples of 3. A remainder table handles the 7."
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice".
- Hook (96 px): **"Which Pairs Win?"** (shares no key word with the title "a² + ab + b² Divisible by 63? | AMC 10 Number Theory").
- Figure: the two number cards "a" and "b" (1 – 42) with the expression `a^2 + ab + b^2` big and "÷ 63" under it, plus a faint
  7 × 7 grid of grey cells with "?" marks (no green cells, no 13, no 52, no choice row).

## Title pairs considered
1. "a² + ab + b² Divisible by 63? | AMC 10 Number Theory" + thumb "Which Pairs Win?" (chosen)
2. "a² + ab + b² by 63: Count the Pairs | AMC 10 Number Theory" + "Only 3s Survive?" (gives away step one)
3. "Think It's 48? Count Pairs for 63 | AMC 10 Number Theory" + "Spot the Missing Cell" (the 48 trap means nothing before solving)
4. "The 9 Hiding in 63 | AMC 10 Number Theory" + "Which Pairs Win?" (no search words for the expression)
5. "Pick Two Numbers to 42: Which Pairs Win? | AMC 10 Number Theory" (63 chars, too long)
Chosen 1 over 2: the bare question is exactly what a parent or kid types ("a^2+ab+b^2 divisible by 63"), and the thumb
hook ties to the Maya/Leo story without revealing a step.
