# Builder brief: 2026-12-25-secret-number-in-a-quartic
Question `amc_practice_amc10_algebra_template:c6-114` (AMC 10, level 4).
Prompt: What is the largest real solution of \(x^4-10x^2-x+20=0\)?
Choices A (−1+√17)/2, B (1+√13)/2, C (1+√17)/2, D (1+√21)/2, E (1+√29)/2. **Answer (1+√21)/2 ≈ 2.79 (D).**
Core trick: 10 = 2·5 and 20 = 5² − 5, so treat 5 as the unknown and solve a quadratic in it; the quartic splits into (x² + x − 4)(x² − x − 5).
Variant: x⁴ − 18x² + x + 72 = 0 (secret number 9, sign of x flipped) → **(1+√33)/2 ≈ 3.37**. It splits into (x² + x − 9)(x² − x − 8).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts every number below. Line refs are `scene[line]`, 0-based.
Hook pattern: **which is bigger / guess first** (as assigned): "above 3, or below 3?", answered in `sol1-pick[3]`. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.
`narration.json` has `caption_digits` + a `captions` map (math captions in symbols): keep both.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.
Nearest relatives (none is the same problem): `2026-12-21-flip-to-a-quadratic-in-a` (a visible dial a, counts solutions, bowls graph), `2026-12-21-root-equals-square-minus-two`, `2026-12-25-quartic-hidden-square`. Stay different: no bowls or parabola graph here; the pictures are the 3×3 product table, the orange secret number and a number line.

## Global rules
- Colours: first bracket (x² + x − 4) = green `#0cc281`; second bracket (x² − x − 5) = purple `#7b61ff`; the secret number (5, 9, and the letter a) = orange `#f59e0b`. Traps red `#ef4343`, correct `#21c45d` with ✓. Brackets are also told apart by position (first left, second right).
- Main equation `x^4-10x^2-x+20=0`: ≥ 72 px on cards, pinned at the top (≥ 48 px) in every sol1 and sol2 scene. All fractions `\dfrac`, digits ≥ 48 px.
- Never show 5 or "2 × 5" as the secret number before `sol2-hidden[0]`. In the intro it is only an orange "?".
- Never show −4 or −5 before `sol1-match[5]`; no roots before `sol1-solve[3]`; no "below 3" mark, no highlight on D before `sol1-pick[3]`. On the variant: no 9 before `variant-sol[0]`, no answer badge before `variant-sol[5]`.
- No sweeping readout of x on the number line (it would pass choice values). Dots pop in place. Decimals stay on screen only as small grey "≈" notes, never spoken.

## Number line (sol1-pick, traps, variant-sol)
x from −4 to 4, x_px = 960 + 200·x, ticks and labels at every whole number, 3 marked with a dashed vertical line.
Main dots: (−1−√17)/2 ≈ −2.56 → 448 px; (1−√21)/2 ≈ −1.79 → 602; (−1+√17)/2 ≈ 1.56 → 1272; (1+√21)/2 ≈ 2.79 → 1518; line at 3 → 1560.
Variant dots: (−1+√37)/2 ≈ 2.54 → 1468; (1+√33)/2 ≈ 3.37 → 1634. Put the root labels alternately above and below the line, with leaders, because 1518 is close to 1560.

## Product table (sol1-split, sol1-match)
3×3 area-style table, column heads (purple bracket) `x^2`, `-kx`, `w`; row heads (green bracket) `x^2`, `+kx`, `+m`. Cells:
| | x² | −kx | w |
|---|---|---|---|
| **x²** | x⁴ | −kx³ | wx² |
| **+kx** | kx³ | −k²x² | kwx |
| **+m** | mx² | −kmx | mw |
Equal cells, tag "table, not to scale". Working rows go in a panel to the right of the table.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: the equation, big. Under it a number line with only 3 marked, an arrow left "below 3?" and an arrow right "above 3?". [0] an orange "?" tag pulses beside the equation (do not point at 10 or 20). [1] the two arrows pulse in turn.

**question** (hold 0.5). Full card (equation, "largest real solution?", five choices) is up from the first frame. [0] terms underline as read. [1] "largest" and "real" highlighted. [2]–[4] choices A–E pop on the words, neutral. [5] name line, no change.

**asked** [0] `x = ?` → arrow into the left side → "= 0"; goal pill "largest x that works".

**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-split** (chapter "Solution 1: Split it in two", hold 0.5).
[0] equation → `(\;?\;)(\;?\;)=0`, green and purple empty brackets. [1] x² drops into both; `x^2\cdot x^2=x^4`. [2] `+kx` green, `-kx` purple; side check `-kx^3+kx^3=0`, tag "no x³". [3] m and w drop in: `(x^2+kx+m)(x^2-kx+w)`; the table draws, cells fill row by row; the two x³ cells strike out.

**sol1-match** (hold 0.5). Table stays, matching cells glow on each line.
[0] cell mw; `mw=20`. [1] cells kwx and −kmx; `kw-km=k(w-m)=-1`. [2] `k=1` or `k=-1`; the two brackets swap places and back; keep `k=1`. [3] `w-m=-1`, `w=m-1`. [4] cells wx², −k²x², mx²; `m+w-k^2=-10`, `k^2=1`. [5] `m+w=-9`; then `m=-4`, `w=-5`, with `-4+(-5)=-9`. [6] cell mw: `(-4)(-5)=20` ✓.

**sol1-solve** (hold 0.5). Table gone; two columns, green and purple.
[0] `(x^2+x-4)(x^2-x-5)=0`. [1] it splits: `x^2+x-4=0` | `x^2-x-5=0`. [2] small formula reminder `x=\dfrac{-b\pm\sqrt{b^2-4c}}{2}` (for x² + bx + c = 0); green `1^2-4(-4)=1+16=17`. [3] `x=\dfrac{-1\pm\sqrt{17}}2`. [4] purple `(-1)^2-4(-5)=1+20=21`. [5] `x=\dfrac{1\pm\sqrt{21}}2`.

**sol1-pick** (hold 1). Number line, 3 dashed.
[0] four dots pop, green pair and purple pair; the two negative ones fade to grey. [1] `\sqrt{16}<\sqrt{17}<\sqrt{25}`, so `\dfrac{-1+\sqrt{17}}2<\dfrac42=2`; green dot labelled. [2] `\sqrt{16}<\sqrt{21}<\sqrt{25}`, so between `\dfrac{1+4}2=2\tfrac12` and `\dfrac{1+5}2=3`; purple dot, band 2½–3 shaded. [3] "below 3" pill ✓ (the opening guess), badge "D · (1+√21)/2", chime at the END of the line.

**sol2-hidden** (chapter "Solution 2: The secret number", hold 0.5).
[0] 10 and 20 turn orange; `10=2\cdot5`, `20=5^2-5`. [1] row `x^4-2\cdot5x^2-x+5^2-5=0`; every 5 morphs into a: `x^4-2ax^2-x+a^2-a=0`. [2] tags swap: "x: fixed", "a: unknown". [3] terms travel to `a^2-(2x^2+1)a+(x^4-x)=0`; side check `-2x^2a-a=-(2x^2+1)a`. [4] tag "a = 5 is one solution".

**sol2-formula** (hold 0.5).
[0] `(2x^2+1)^2-4(x^4-x)`, middle and end highlighted. [1] `4x^4+4x^2+1-4x^4+4x`, strike both 4x⁴, `=4x^2+4x+1`. [2] `=(2x+1)^2`, side check `(2x+1)(2x+1)=4x^2+2x+2x+1`; `a=\dfrac{2x^2+1\pm(2x+1)}2`. [3] plus: `\dfrac{2x^2+2x+2}2=x^2+x+1`; minus: `\dfrac{2x^2-2x}2=x^2-x`.

**sol2-back** (hold 0.5).
[0] a → 5: `x^2+x+1=5` (green), `x^2-x=5` (purple). [1] `x^2+x-4=0`, `x^2-x-5=0`; a small copy of the Solution 1 split lands beside them, "same!"; choice D chip, chime at the end. [2] pill "One number builds the others? Solve for that number."

**traps** (chapter "Common traps", hold 0.5). Cards with red border, letter + value.
[0] **A**: number line, dot at 1272 px ✓ "a solution", dot at 1518 px "larger". [1] **C**: `(x^2+x-5)(x^2-x-4)`, −4 and −5 swapped in red. [2] x terms `-4x+5x=+x` in red, against `-x` in the question; full product `x^4-10x^2+x+20`. [3] **B**: `x^2-x-3=0`, `1+12=13`; **E**: `x^2-x-7=0`, `1+28=29`. [4] both ✗; the four true solutions listed in grey; `20\div3` and `20\div7` "not whole".

**variant** (chapter "Your turn: a variant"). [0] card `x^4-18x^2+x+72=0`, up from the first frame; the `+x` pulses on "PLUS". [1] "largest real solution?".
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1).
[0] `18=2\cdot9`, `72=9^2-9` in orange. [1] `a^2-(2x^2+1)a+(x^4+x)=0`, `(2x^2+1)^2-4(x^4+x)=4x^2-4x+1=(2x-1)^2`. [2] `a=x^2+x` or `a=x^2-x+1`, then a → 9. [3] `x^2+x-9=0`, `1+36=37`, `\dfrac{-1+\sqrt{37}}2`; `x^2-x-8=0`, `1+32=33`, `\dfrac{1+\sqrt{33}}2`. [4] `\dfrac{-1+7}2=3`, first `<3`; `\dfrac{1+5}2=3`, second `>3`. [5] number line with both dots and the dashed 3; green badge `\dfrac{1+\sqrt{33}}2`, chime at the end.

**recap** (chapter "Recap", hold 1.5). [0] orange 5 → 10 and 20, then orange a in its place. [1] pill "only a and a² → quadratic in a". [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Above 3?"** ("3?" in red). Figure: `x^4-10x^2-x+20=0` big, under it the number line with only 3 marked and an "x = ?" flag sitting exactly over the 3 with an arrow each way. No orange 5, no factors, no roots, no choices.
Title: "A Secret Number Hides in This Quartic | AMC 10 Algebra".
Pairs considered: (1) the chosen one; (2) "Can You Solve This Fourth Power Equation? | AMC 10 Algebra" + "Above 3?" (runner-up); (3) "4 Solutions: Which Is Largest? | AMC 10 Algebra" + "Above 3?"; (4) "It Looks Impossible: x to the Fourth | AMC 10 Algebra" + "Split It?"; (5) "The Trick for This Quartic Equation | AMC 10 Algebra" + "Flip the Roles".
(1) beat (2) because it promises a find instead of hard work, and it has the search word "quartic".
Query test: "quartic equation AMC 10", "factor quartic into two quadratics", "largest real solution x^4": covered by the title and description lines 1 and 4.
