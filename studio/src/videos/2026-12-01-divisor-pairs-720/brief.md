# Build brief: 2026-12-01-divisor-pairs-720

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-133` (difficulty 5). Answer **16/29**
(choice C, index 2). Variant (divisors of 72) answer **8/11**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for every fraction line (shown as 1/2, 16/29 ...).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y ~ 860. App-first: no full render (`"mp4": "pending"`).

Bank prompt (verbatim on the question card): "Two different positive divisors of \(720\) are chosen at random. What is the
probability that one of them divides the other?" Choices: A 1/2, B 8/15, C 16/29, D 18/29, E 2/3 (KaTeX `\dfrac`, >= 48 px).

Hook pattern: **which is bigger / guess first** ("Yes or no: which is more likely? Guess now!"). Paid off in sol1-count L13.
Sign-off: `<SignOff text="You have got this!" />` on recap L4.
Thumb hook: **"Yes or No?"** (title: "Divisors of 720: One Divides Another? | AMC 10 Probability"; no shared word).

## Global rules
- Full question card + choice chips A-E on screen by ~8 s (card enters on question L1 "Hi, I'm Vantee."; chips light on L4-L5).
- No ✓ on C, no "16/29" result, no green answer badge before sol1-count L12 (chime at END of L12). Don't show a percent
  (55%) or a "yes wins" banner before L13. The fraction 240/435 may appear on L11 (not yet simplified).
- Variant: no "8/11" before variant-answer L3 (chime at END of L3).
- Never write "poset", "tau", "sigma", "d(n)" on screen. Words: "divisor count", "partners", "yes pair".
- Numbers in table cells >= 48 px; KaTeX >= 48 px; use `\dfrac`.

## Figure A: the divisor table (720) -- main visual of Solution 1
6 columns x 5 rows, cell 120 w x 100 h, grid box x 300-1020, y 170-670 (right panel x 1100-1880 holds equation rows).
**Row x1 at the BOTTOM**, rows go up x2, x4, x8, x16. Row labels "×1 … ×16" at x ~ 240, left of the grid.
Columns in increasing order 1, 3, 5, 9, 15, 45 (odd divisors of 45, secondary `#7b61ff` in the bottom row).

| row (y band)        | numbers                          | divisor counts (sol1-count)  | row sum |
|---------------------|----------------------------------|------------------------------|---------|
| ×16 (y 170-270)     | 16, 48, 80, 144, 240, 720        | 5, 10, 10, 15, 20, 30        | 90      |
| ×8  (y 270-370)     | 8, 24, 40, 72, 120, 360          | 4, 8, 8, 12, 16, 24          | 72      |
| ×4  (y 370-470)     | 4, 12, 20, 36, 60, 180           | 3, 6, 6, 9, 12, 18           | 54      |
| ×2  (y 470-570)     | 2, 6, 10, 18, 30, 90             | 2, 4, 4, 6, 8, 12            | 36      |
| ×1  (y 570-670)     | 1, 3, 5, 9, 15, 45               | 1, 2, 2, 3, 4, 6             | 18      |

All values are asserted in verify.py (`table`). No geometry, so nothing can mislead; keep cells equal size.
When a cell switches to its divisor count, show the count small-and-green in the cell corner (number stays visible),
or flip the number out and the count in; row sums appear in a column at x ~ 1060 ("= 18" etc.).

## Scenes

### intro (chapter "The question"), 2 lines, figure from frame 0
- Frame 0: big "720" at top centre (x 960, y 200, 120 px). Below it a loose cloud of ~12 divisor chips (1, 2, 3, 4, 5, 6,
  9, 10, 12, 15, 36, 45, ...; no answer info). L1: two chips light up (12 and 45, purple outline) and a dashed arrow
  between them with a "÷ ?" label.
- L2: two big buttons slide in under the cloud: "YES, one divides the other" (green outline) vs "NO" (red outline), with
  a pulsing "?" between them. No bias in size/colour intensity.

### question, 5 lines
- L1: question card (prompt verbatim, KaTeX) top half; L4-L5: chips A-E row under it, each lights as read
  (A, B, C on L4; D, E on L5). Card stays until asked.

### asked, 3 lines
- L1: "720" with chips 12 and 45 underlined, label "goes in evenly": 720 ÷ 12 = 60, 720 ÷ 45 = 16 (small rows).
- L2: pair card "12 & 36 → YES" (green check, show 36 ÷ 12 = 3), pair card "12 & 45 → NO" (red cross: 12 ∤ 45, 45 ∤ 12).
- L3: fraction frame "yes pairs / all pairs" (words, not numbers), "yes pairs" highlighted green.

### try1 (pause, hold 5): `<PauseCard>` with `<Countdown seconds={5}>`; question card + choices visible, calm.

### sol1-table (chapter "Solution 1: a divisor table"), 7 lines
- L1: title pill "Divisor table"; empty grid frame fades in.
- L2: right panel row: `720 = 16 \times 45` with "45 is odd" note.
- L3: row labels ×1, ×2, ×4, ×8, ×16 appear one by one at the left (bottom to top), matching the words.
- L4: bottom row fills left to right 1, 3, 5, 9, 15, 45 (purple).
- L5: remaining rows fill bottom-to-top (row-by-row stagger, each cell = column head × row label); counter "30 divisors".
- L6: right panel: `30 \times 29` (first pick 30, second 29: two small arrows / labels "1st", "2nd").
- L7: `\dfrac{30 \times 29}{2} = 435` with "each pair counted twice" note; "435 pairs" boxed (neutral colour, it's the bottom).

### sol1-count, 13 lines
- L1: banner "The BIGGER number counts its partners".
- L2: highlight cell 12 (row ×4, col 3). Pull out its divisors as chips: 1, 2, 3, 4, 6, 12 → "6 divisors".
- L3: the five chips 1, 2, 3, 4, 6 glow inside the table (their cells: 1 [×1,c1], 2 [×2,c1], 3 [×1,c3], 4 [×4,c1],
  6 [×2,c3]) with thin lines to 12; label "5 partners below 12".
- L4: right panel rule: "partners = divisor count − 1".
- L5: table dims; bottom row brightens.
- L6: bottom-row cells show counts 1, 2, 2, 3, 4, 6 one by one; row sum "= 18" at the right.
- L7: ×2 row: counts 2, 4, 4, 6, 8, 12 appear (each one ×2 of the cell below: tiny "×2" arrow from below); sum "= 36".
- L8: ×4 row: 3, 6, 6, 9, 12, 18 ("×3" arrows); sum "= 54".
- L9: ×8 row (4, 8, 8, 12, 16, 24, sum 72) and ×16 row (5, 10, 10, 15, 20, 30, sum 90) fill; the multipliers ×4, ×5 shown
  beside those rows. Then the sums column adds: `18+36+54+72+90 = 270` (or `18 \times (1+2+3+4+5) = 270`) on the right.
- L10: `270 - 30 = 240` with the note "each number counted itself"; "240 yes pairs" in green.
- L11: `P = \dfrac{240}{435}`.
- L12: `\dfrac{240 \div 15}{435 \div 15} = \dfrac{16}{29}`; on "sixteen over twenty-nine": answer badge "C  16/29 ✓"
  (strong motion beat, `Answer` with chime at END of the line).
- L13: "≈ 55%" chip and a small bar: YES 240 (green) vs NO 195 (grey) -> callback to the intro buttons, "YES wins, just".

### sol2 (chapter "Solution 2: prime by prime"), 4 lines
- L1: `720 = 2^4 \times 3^2 \times 5`, each prime in its own colour (2 green, 3 purple, 5 orange-ish neutral).
- L2: a divisor as three sliders/dials: "twos: 0-4", "threes: 0-2", "fives: 0-1". Example 12 = (2, 1, 0).
- L3: example pair 12 = (2,1,0) and 36 = (2,2,0) side by side: each count ≤ → green check "12 divides 36".
  Counter-example 12 = (2,1,0) vs 45 = (0,2,1): twos go DOWN (2 → 0) in red -> no.
- L4: rule card: "small → big: no count goes down".

### sol2-count, 7 lines
- L1-L2: a 5×5 staircase grid for the twos: rows = small number's twos (0-4), columns = big number's twos (0-4); fill the
  allowed cells (column ≥ row). L1 fills row 0 (5 cells, "5"), L2 fills row 1 (4 cells, "4").
- L3: rows 2, 3, 4 fill (3, 2, 1); `5+4+3+2+1 = 15`.
- L4: small staircases for threes (3×3 → `3+2+1 = 6`) and fives (2×2 → `2+1 = 3`) beside it.
- L5: `15 \times 6 \times 3 = 270` (matches the table total; flash the 270 from Solution 1 as a ghost callback).
- L6: the diagonal cells of each staircase (equal counts) tinted grey = "a number with itself"; `270 - 30 = 240` ✓ (green).
- L7: two small cards "table: small numbers, see it" vs "prime by prime: big numbers, fast".

### traps (chapter "Common traps"), 8 lines, one red trap card per choice, each with its sum
- L1-L2: card D: `\dfrac{270}{435} = \dfrac{18}{29}`, red note "forgot −30 on top" (top 270 struck, 240 shown green).
- L3-L4: card E: `\dfrac{270}{435-30} = \dfrac{270}{405} = \dfrac{2}{3}`, note "took 30 from the bottom".
- L5-L6: card B: `\dfrac{240}{450} = \dfrac{8}{15}`, `450 = \dfrac{30 \times 30}{2}`, struck, correct `\dfrac{30 \times 29}{2} = 435`.
- L7-L8: card A: `\dfrac12` "coin flip?"; bar YES 240 vs NO 195 (195 = 435 − 240).
- Keep the true 16/29 small in a corner as the reference (already revealed).

### variant (chapter "Your turn: seventy-two"), 2 lines + try2 pause (hold 5, Countdown 5)
- Card: "Two different positive divisors of 72 are chosen at random. What is the probability that one divides the other?"
  No choices needed. try2: PauseCard with the card visible.

### variant-answer (chapter "Seventy-two: the answer"), 3 lines
- L1: `72 = 2^3 \times 3^2`; `4 \times 3 = 12` divisors; `\dfrac{12 \times 11}{2} = 66` pairs.
- L2: `4+3+2+1 = 10`, `3+2+1 = 6`, `10 \times 6 = 60`.
- L3: `60 - 12 = 48`, `\dfrac{48}{66} = \dfrac{8}{11}` ✓ (chime at END of L3).

### recap (chapter "Recap"), 4 lines
- L2: rule card: "Count prime by prime: no count goes down" with mini staircase icon.
- L3: "− the self-pairs" chip.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice"; hook **"Yes or No?"** at 96 px. Figure: big "720" with two large divisor chips (12 and 45) and a
dashed arrow between them labelled "÷ ?", optionally the faded 5×6 divisor table behind. No answer, no fractions, no choice row.
