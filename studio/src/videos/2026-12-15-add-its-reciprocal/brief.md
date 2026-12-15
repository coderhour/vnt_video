# Builder brief: 2026-12-15-add-its-reciprocal

Question `amc_practice_amc10_algebra_template:c2-019` (AMC 10, level 5): a_1 = 1, a_{n+1} = a_n + 1/a_n; floor(a_100)?
Choices A 10, B 13, **C 14** (correct_index 2), D 15, E 20. Variant: a_1 = 2, same rule, floor(a_50) = **10**.
`verify.py` asserts every number below (a_100 ≈ 14.2137, a_100² ≈ 202.03, the 99 extras sum ≈ 3.03).
App-first (`"mp4": "pending"`): build the scenes and stills, but do NOT render video.mp4.

Hook pattern: which is bigger / guess first ("Do you end up past fifteen? Guess now!"), as assigned.
Sign-off: "You have got this!" → `<SignOff text="You have got this!" />` on recap line 3 (index 2).

## Packaging
- Title (58 chars): **Start at 1, Add Its Reciprocal 99 Times | AMC 10 Sequences**
- Thumb hook: **"Past 15?"** (no word shared with the title).
- Pairs considered:
  1. "Start at 1, Add Its Reciprocal 99 Times | AMC 10 Sequences" / "Past 15?"  ← chosen
  2. "Add 1/x Ninety-Nine Times: Where Do You Land? | AMC 10 Algebra" / "Guess a₁₀₀!" (over 60 chars)
  3. "Find a₁₀₀ Without a Calculator | AMC 10 Sequences" / "1 + 1/x … ?" (subscript in titles renders badly)
  4. "The Square Trick for a + 1/a | AMC 10 Algebra" / "100 Steps Later?" (gives the method away)
  5. "100 Terms of a + 1/a: How Big? | AMC 10 Algebra" / "Past 15?" (weaker, vague)
  Why #1 beat #2: it states the whole puzzle in plain words with the problem's numbers (1, 99), fits in 60, and ends in the
  search words "AMC 10 Sequences"; #2 runs over 60 chars and its "1/x" is not the problem's notation.
- Query test: "AMC 10 sequence problem", "a(n+1) = a(n) + 1/a(n)", "recursive sequence greatest integer" → title + description lines 1/4.
- Description: the `CHAPTERS` line is a placeholder; replace with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Past 15?" at 96 px, "15" in red `#ef4343`.
- Figure (right ~60%): a rising staircase of dots on a number axis, the steps shrinking: dots at a_1..a_5 = 1, 2, 2.5, 2.9, 3.245
  (exact: 1, 2, 5/2, 29/10, 2.9+10/29 ≈ 3.2448), each hop drawn as an arc labelled "+1", "+½", "+⅖", "+…"; then a gap "⋯ 99 steps ⋯",
  then a big "a₁₀₀ = ?" box, with a dashed red horizontal/vertical marker at 15 labelled "15". Do NOT place the a₁₀₀ marker on the axis
  (it must not reveal 14). Below the dots, the rule in KaTeX: \(a_{n+1}=a_n+\dfrac{1}{a_n}\).
- Never 14, never 14.21, no choice row.

## Global rules
- Never show 14 as the answer, "C", 14.21 or a green check before sol2-trap line 9 ("…The answer is C, fourteen.").
  Exception: "14²" / "196" as a bound appear from sol1 line 10 on (that is a guess, keep it styled as a guess: "guess: 14?" in grey/amber, no green).
- Never show the variant's answer 10 (or "> 10²" result) before variant-answer line 3; "answer 10" badge only on line 6.
- No animation that slides a readout through numbers (e.g. a counter running up to 14.21): set values directly.
- Captions use digits (`caption_digits: true`). Use `\dfrac` for all fractions (≥ 48 px).
- Notation on screen: \(a_1, a_{100}\) etc. Spoken "a one hundred" = \(a_{100}\).

## Scenes
(L-numbers are 1-based; `at(scene, i, t)` is 0-based, so L9 = i 8.)

### intro (chapter "The question", 2 lines, ≤ 8 s)
Figure from frame 0: a number line 0 → 16 (ticks every 1, labels every 1 or every 2), a dot at 1 hopping right with shrinking arcs
(1 → 2 → 2.5 → 2.9 → 3.24, each arc labelled "+1/1", "+1/2", "+1/2.5"… or as \(+\tfrac{1}{a}\)) on line 1; then "× 99" counter
badge (static text "repeat 99 times", not a running count). Line 2: a dashed red vertical line at 15 with "15?" and a big "Guess!" pill.
Do not draw the endpoint of the hops anywhere near 14.

### question (6 lines)
Full question card by ~8 s: \(a_1=1,\quad a_{n+1}=a_n+\dfrac{1}{a_n}\). "Greatest integer ≤ \(a_{100}\)?" Choices row A 10, B 13, C 14, D 15, E 20
(KaTeX chips ≥ 48 px). Line 1 "Hi, I'm Vantee." (shared clip). Highlight \(a_1 = 1\) on line 2, the rule on line 3, the goal on line 4,
choices A–C on line 5, D–E on line 6.

### asked (2 lines)
Line 1: Mark the "+ 1/aₙ" term, side note "one over the term = its reciprocal", "99 steps: \(a_1 \to a_{100}\)".
Line 2: "round down" shown as \(\lfloor a_{100} \rfloor\) with a small example "⌊3.7⌋ = 3".

### try1 (pause, hold 5, Countdown seconds={5})
Question card still visible, countdown ring.

### sol1 (chapter "Solution 1: make a table", 11 lines)
Left: a table with columns n | \(a_n\) | step | \(a_n^2\) | jump. Fill row by row:
- L2: n=1: a=1; step +1 (=1/1); n=2: a=2.
- L3: step +1/2; n=3: a = 5/2 (show "2½").
- L4: step \(\dfrac{1}{5/2}=\dfrac{2}{5}\); n=4: a = \(\dfrac{29}{10}\) (show "2.9" next to it).
- L5: highlight the step column 1, ½, ⅖ shrinking (arrow "smaller").
- L6: the \(a_n^2\) column header glows (trick).
- L7: fill squares: 1, 4, 6.25, 8.41.
- L8: jump column: +3, +2.25, +2.16 (between the squares). Mark each as "≈ 2".
- L9: right panel: \(a_{100}^2 \approx 1 + 99\times 2 = 199\).
- L10: number strip of squares: 196 = 14², 199 (dot), 225 = 15². 199 sits between them.
- L11: amber "guess: 14?" pill (not green), and a "+ extras?" question mark on the jumps column ("each jump is a bit MORE than 2").

### sol2-square (chapter "Solution 2: square it and trap it", 7 lines)
- L1: rule \(a_{n+1}=a_n+\dfrac1{a_n}\) → square both sides: \(a_{n+1}^2=\left(a_n+\dfrac1{a_n}\right)^2\).
- L2–L4: a 2×2 area box: columns a | 1/a, rows a | 1/a. Cells: \(a^2\) (L3), \(a\cdot\dfrac1a=1\) twice (L3, both middle cells
  highlighted, sum "1 + 1 = 2"), \(\dfrac1{a^2}\) (L4). Result row on L4: \(a_{n+1}^2=a_n^2+2+\dfrac{1}{a_n^2}\), with "+2" green and
  "\(+\dfrac1{a_n^2}\)" labelled "tiny extra" (secondary purple `#7b61ff`).
- L5–L6: a stack of 99 bars: base bar "1" (= \(a_1^2\)), then 99 jumps, each a "2" block plus a thin purple "extra" sliver (show ~6 blocks,
  "⋯", last one; label "× 99"). Row: \(a_{100}^2 = 1 + \underbrace{2+\cdots+2}_{99} + (\text{99 extras})\).
- L7: \(a_{100}^2 = 199 + \text{extras}\).

### sol2-trap (11 lines)
A horizontal number strip for \(a_{100}^2\) from 190 to 230, ticks at 196 (14², green-ish) and 225 (15², red), the unknown as a bracket.
- L1: extras > 0 → \(a_{100}^2 > 199\); left bracket edge at 199.
- L2: \(199 > 196 = 14^2\) → \(a_{100} > 14\).
- L3: extras list: first extra \(\dfrac{1}{a_1^2}=\dfrac11=1\).
- L4: "\(a_2 = 2\), and each step adds a positive amount" → \(a_n \ge 2\) for n ≥ 2 (show the table's a column 2, 2.5, 2.9, … rising).
- L5: \(\dfrac1{a_n^2}\le\dfrac14\); \(98\times\dfrac14 = 24.5\).
- L6: extras ≤ 1 + 24.5 = 25.5.
- L7: \(a_{100}^2 \le 199 + 25.5 = 224.5\); right bracket edge at 224.5.
- L8: \(224.5 < 225 = 15^2\); zoom/emphasise the tiny 0.5 gap ("just barely").
- L9: bracket between 196 and 225 → \(14 < a_{100} < 15\) → answer badge "C · 14" (green, Answer + chime at the END of the line).
- L10: small grey note "computer: \(a_{100}\approx 14.21\), \(a_{100}^2\approx 202.03\)" (place a dot at 202.03 on the strip, inside the bracket).
- L11: two small cards "Table → quick guess" | "Square it → proof".

### traps (chapter "Common traps", 7 lines). Trap cards in red with the sums:
- L1–L2 card A: "if each square grew by 1": \(1 + 99\times1 = 100 = 10^2\) → 10 ✗; then "but each jump ≈ 2".
- L3 card B: \(13^2 = 169 < 199\) → too small ✗ (show 169 left of 199 on the strip).
- L4–L5 card D: "15 needs extras ≥ 225 − 199 = 26"; "but extras ≤ 25.5" ✗.
- L6–L7 card E: \(20^2 = 400\); \((400-1)/99 \approx 4\) per jump ✗; "jumps ≈ 2".

### variant (chapter "Your turn: a variant", 2 lines)
Card: \(a_1 = 2,\quad a_{n+1}=a_n+\dfrac1{a_n}\). "Greatest integer ≤ \(a_{50}\)?" No choices.

### try2 (pause, hold 5, Countdown seconds={5}) — variant card visible.

### variant-answer (6 lines)
Same number-strip style, range 95 to 125, ticks 100 = 10², 121 = 11².
- L1: \(a_1^2 = 4\), 49 jumps.
- L2: \(4 + 49\times 2 = 102\), "+ extras".
- L3: \(a_{50}^2 > 102 > 100 = 10^2\).
- L4: \(a_n \ge 2\) for every n → each extra \(\le \dfrac14\).
- L5: \(49\times\dfrac14 = 12.25\); \(a_{50}^2 \le 102 + 12.25 = 114.25\).
- L6: \(114.25 < 121 = 11^2\) → answer badge "10" (green, chime at line end).
(Note for builder: here all 49 extras are ≤ 1/4 because a_1 = 2 already; no special first extra.)

### recap (chapter "Recap", 3 lines)
- L1: key-idea card: "Rule adds \(\dfrac{1}{a}\)? Square it."
- L2: \(a_{n+1}^2 = a_n^2 + 2 + \text{(small extra)}\) → "trap it between two squares".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.
