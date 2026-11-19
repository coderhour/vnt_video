# Build brief: 2026-11-17-terminating-three-digits

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-138` (difficulty 5). Answer **7, choice E**.
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it).
`caption_digits` is on, and many captions are overridden in `narration.json` `captions` (keep them: they write 1/8, 0.125, 125/1000).
Decimals are spoken digit by digit on purpose ("zero point one two five" = 0.125, exact values, not approximations).
If `--check` stalls on one, reword only the form (e.g. "zero point one, two, five"), never the value.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above
y ≈ 860 (captions). The bank has no figure. Key visuals: the **decimal slots** `1/n = 0.▢▢▢`, the **divisor pair list**,
the **16-card decimal table**, and the **4×4 twos-and-fives grid** with its L-shaped ring.

Choices (letters fixed): A 2, B 3, C 4, D 6, E 7. Hook pattern: trap-first (3).

## Colors (one meaning each, whole video, shapes AND KaTeX)
- factor **2** / "twos" = blue `#3c83f6`; factor **5** / "fives" = amber `#f59f0a`.
- "exactly 3 digits" (the ring, the keepers) = primary green `#0cc281`; "stops too early" = grey `#9aa3ad` (faded, not red);
  "never stops" (1/3) = grey with a `…`.
- traps red `#ef4343`; the correct answer success green `#21c45d`.

## Figure A: the decimal slots (intro, question, asked, Thumb)
Big KaTeX `\dfrac{1}{n} = 0.\,\square\,\square\,\square` at ≥ 96 px, centered x = 960, y ≈ 520 (under the question card),
three rounded slots after the point, each ~110×130, with a small grey tag `exactly 3 digits` under the slots.

## Figure B: the twos-and-fives grid (grid, bigger, ring, traps, variant-answer)
4×4 grid of cells 150×110 (gap 10), left edge x ≈ 520, top y ≈ 200 (so it ends at x ≈ 1150, y ≈ 670); equation rows
go on a right panel x ≈ 1230–1880. Row headers on the left (blue, 48 px): `0 twos, 1 two, 2 twos, 3 twos`
(or `×1, ×2, ×4, ×8`); column headers on top (amber): `0 fives … 3 fives` (or `×1, ×5, ×25, ×125`). Rows = number of 2s
going DOWN, columns = number of 5s going ACROSS. Cell values (row a = twos, column b = fives), 56 px bold:

|          | 0 fives | 1 five | 2 fives | 3 fives |
|----------|---------|--------|---------|---------|
| 0 twos   | 1       | 5      | 25      | 125     |
| 1 two    | 2       | 10     | 50      | 250     |
| 2 twos   | 4       | 20     | 100     | 500     |
| 3 twos   | 8       | 40     | 200     | 1000    |

Bottom row = 8, 40, 200, 1000. Right column = 125, 250, 500, 1000. Corner 1000 is shared. The top-left 3×3 block
(1, 5, 25 / 2, 10, 50 / 4, 20, 100) is the "2 or fewer of each" block = divisors of 100.
Variant (variant-answer): the same grid grown to 5×5 (0–4 twos, 0–4 fives). Cell values are NOT needed there (and
must not be shown before variant-answer L1 anyway); draw empty cells, color the bottom row + right column, mark the corner.

## Scenes

**intro** (frame 0: the full question card: prompt in KaTeX ≥ 48 px across the top, the 5 choice chips in a row
under it, Figure A below with empty slots).
- L1 chip B **3** pulses red with a small red tag "tempting". Then 3 faint grey `?` shapes peek out behind the chips
  ("sneaky numbers hide"). Don't mark E. Don't show any of the seven numbers.

**question** (card stays; don't repeat the hook)
- L1 name line: no extra visual.
- L2 `Mark` "terminating decimal" in the prompt. L3 `Mark` "exactly 3 digits after the decimal point"; the Figure A slots glow.
- L4 chips A 2, B 3, C 4, D 6, E 7 light up in turn.

**asked** (shrink the card to a strip at the top; Figure A moves right)
- L1 row `\dfrac{1}{8} = 0.125` with the three digits dropping into three slots, green check "stops".
- L2 row `\dfrac{1}{3} = 0.333\ldots`, the 3s keep sliding off to the right and fading (grey `…`), tag "never stops".
- L3 goal pill: `\dfrac{1}{n}` stops after exactly 3 digits → "how many n?"

**try1** pause card (`hold: 5`, `<Countdown seconds={5}>`), the question card visible.

**thousandths** (Solution 1; equation rows on the left/center)
- L1 title "Think in thousandths".
- L2 row `0.125 = \dfrac{125}{1000}`; highlight that 3 digits ↔ the 3 zeros of 1000.
- L3 row `\dfrac{1}{n} = \dfrac{m}{1000}` (m in violet `#7b61ff`, tag "m = a whole number").
- L4 row `n \times m = 1000` (arrows from the cross-multiply), then a green pill "n divides 1000".

**divisors** (a column of pair cards `a × b = 1000`, 2 columns of 4 pairs, each pair card ~380×80, 52 px)
- L1 header "Divisor pairs of 1000".
- L2 pairs appear one by one as said: `1 × 1000`, `2 × 500`, `4 × 250`, `5 × 200`.
- L3 `8 × 125`, `10 × 100`, `20 × 50`, `25 × 40`.
- L4 small grey strip "26, 27, …, 39: none divide 1000", the 40 in `25 × 40` flashes "already paired";
  counter `8 \text{ pairs} \to 16 \text{ divisors}`.

**check** (the 16 divisors re-flow into a 4×4 table of cards sorted ascending, each card `1/n = decimal`, ≥ 48 px:
1/1 = 1, 1/2 = 0.5, 1/4 = 0.25, 1/5 = 0.2, 1/8 = 0.125, 1/10 = 0.1, 1/20 = 0.05, 1/25 = 0.04, 1/40 = 0.025, 1/50 = 0.02,
1/100 = 0.01, 1/125 = 0.008, 1/200 = 0.005, 1/250 = 0.004, 1/500 = 0.002, 1/1000 = 0.001.)
- L1 header "Divides 1000 isn't enough". No decimals yet (cards show only n).
- L2 the 2 card shows `1/2 = 0.5`, with a `1 \text{ digit}` tag (grey). Show nothing else filled.
- L3 all 16 cards fill in their decimals (a quick sweep, card by card, left to right).
- L4 the nine short ones (1, 2, 4, 5, 10, 20, 25, 50, 100) fade to grey in the order said; counter `9` "too early".
- L5 the seven keepers (8, 40, 125, 200, 250, 500, 1000) get a green outline in the order said. No count shown yet.
- L6 zoom/pulse the 250 card `1/250 = 0.004`, the two zeros underlined: "zeros count!".
- L7 row `16 - 9 = 7`; big **7** success green + chime at the END of the line, chip E lights green.
  Never show the number 7 as a count (e.g. a running "keepers: 1…7" counter) before L7.

**grid** (Solution 2; Figure B builds)
- L1 title "Twos and fives".
- L2 row `1000 = 10 \times 10 \times 10`, each 10 splits into `2 \times 5` (blue 2, amber 5).
- L3 row `1000 = 2 \times 2 \times 2 \times 5 \times 5 \times 5` (three blue 2s, three amber 5s).
- L4 row "a divisor = (0 to 3 twos) × (0 to 3 fives)".
- L5 the grid builds: 1 in the top-left corner, then down the left column `×2` arrows (2, 4, 8), then across each row
  `×5` arrows. Row/column headers appear.
- L6 counter `4 \times 4 = 16`; the 16 cells pulse once ("the same 16 divisors").

**bigger** (grid stays left, rows on the right panel)
- L1 the 40 cell highlights; row `40 = 2 \times 2 \times 2 \times 5` (three blue, one amber).
- L2 pair each blue 2 with an amber 5 by a link (both ways: "every 5 needs a 2" too): one 2 and the one 5 linked, two 2s left without a partner; two ghost
  amber 5s appear next to them ("two more fives").
- L3 row `\dfrac{1}{40} = \dfrac{1 \times 25}{40 \times 25} = \dfrac{25}{1000} = 0.025` (25 under-labelled `5 × 5`).
- L4 rule card (green outline): "only 2s and 5s → digits after the point = the bigger count".
  Optional tiny check under it: `1/8: 3 twos, 0 fives → 0.125`.

**ring**
- L1 the bottom row and the right column light up green as an L-shape; the 3×3 block stays white.
- L2 bottom row cells pulse in order: 8, 40, 200, 1000 (blue row tag "3 twos").
- L3 right column cells pulse in order: 125, 250, 500, 1000 (amber tag "3 fives").
- L4 the 1000 corner gets a ring "in both"; row `4 + 4 - 1 = 7`.
- L5 the 3×3 block gets a grey outline + tag "2 or fewer of each"; row `16 - 9 = 7`.
- L6 small note card "digit count grows → use a grid".

**traps** (each trap = a red-outlined card on the right with the choice letter + value; the grid stays on the left
with the trap's cells marked red, so the "what you'd get" is visible)
- L1 card "B 3"; row `2 \times 2 \times 2,\ 5 \times 5 \times 5,\ 10 \times 10 \times 10` (each product appears as said).
- L2 the grid marks 8, 125, 1000 red; then the 40 cell flashes green "works too!" (`1/40 = 0.025`).
- L3 card "A 2"; tags "three 2s alone", "three 5s alone".
- L4 grid marks 8 and 125 only; the 200 cell flashes green.
- L5 card "C 4"; bottom row marked red-outlined (8, 40, 200, 1000), tag "3 twos".
- L6 right column lights green "3 fives counts too".
- L7 card "D 6"; row and column marked but the 1000 corner crossed out; row `3 + 3 = 6`.
- L8 habit card: "row + column: count the corner ONCE".

**variant** (clean card) L1: `\dfrac{1}{n}` stops after exactly **4** digits; Figure A with FOUR slots `0.▢▢▢▢`. How many n?

**try2** pause card (`hold: 5`, `<Countdown seconds={5}>`), the variant card visible. Nothing of the answer.

**variant-answer**
- L1 rows `\dfrac{1}{n} = \dfrac{m}{10000}` and `10000 = 2^4 \times 5^4` written out as four blue 2s × four amber 5s
  (use the written-out product `2 \times 2 \times 2 \times 2 \times 5 \times 5 \times 5 \times 5`, no exponents unless also
  labelled "four 2s").
- L2 empty 5×5 grid, headers 0–4 twos (down), 0–4 fives (across); counter `5 \times 5`.
- L3 bottom row + right column light green.
- L4 row `5 + 5 - 1 = 9`, big **9** green + chime at the END of the line.
- L5 the inner 4×4 block grey; row `25 - 16 = 9`. Optional example chip `1/16 = 0.0625` (16 = 2×2×2×2).

**recap**
- L1 card row 1: "3 digits → thousandths → n divides 1000".
- L2 card row 2: "count 2s and 5s: digits = the bigger count" with a tiny L-shaped grid icon.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Try five digits next!" />` (0-based line index 2).

## Numbers that must be on screen, per line (shown == said)
intro L1 3 · question L3 3 · L4 2, 3, 4, 6, 7 · asked L1 1/8, 0.125 · L2 1/3, 0.333… · L3 1/n, 3 ·
thousandths L2 3, 0.125, 125/1000 · L3 1/n, m/1000 · L4 n × m = 1000, 1000 ·
divisors L1 1000 · L2 1, 1000, 2, 500, 4, 250, 5, 200 · L3 8, 125, 10, 100, 20, 50, 25, 40 · L4 26–39, 1000, 40, 8, 16 ·
check L1 1000 · L2 1/2, 0.5, 1, 3 · L3 16, 3 · L4 1, 2, 4, 5, 10, 20, 25, 50, 100, 9 · L5 8, 40, 125, 200, 250, 500, 1000 ·
L6 1/250, 0.004 · L7 16 − 9, 7, E ·
grid L2 1000, 10 × 10 × 10, 10 = 2 × 5 · L3 1000, three 2s, three 5s · L4 0–3 twos, 0–3 fives · L5 1, ×2, ×5 · L6 4 × 4, 16 ·
bigger L1 40, three 2s, one 5 · L2 1000, two more 5s · L3 25, 1/40, 25/1000, 0.025 · L4 (rule card) ·
ring L1 3 · L2 3 twos; 8, 40, 200, 1000 · L3 3 fives; 125, 250, 500, 1000 · L4 1000, 4 + 4 − 1 = 7 · L5 3 by 3, 2, 16 − 9 = 7 ·
traps L1 B 3; 2 × 2 × 2, 5 × 5 × 5, 10 × 10 × 10 · L2 8, 125, 1000, 40 · L3 A 2; three 2s, three 5s · L4 8, 125, 200 ·
L5 C 4; three 2s · L6 three 5s · L7 D 6; 1000; 3 + 3 · variant L1 4 · variant-answer L1 m/10000, 10000, four 2s, four 5s ·
L2 0–4, 5 by 5 · L3 4 · L4 5 + 5 − 1 = 9 · L5 25, 4 by 4, 16, 9 · recap L1 3, 1000 · L3 5 (in "five digits").
Never show 7 as a count before check L7 (the cells and cards may show 1000 etc., but no "7" tally), and never show 9 or
any cell values of the 5×5 grid before variant-answer.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Think it's 3?"** with 3 in red (second line, smaller, optional: "1/n with 3 decimals").
Figure: Figure A big, `\dfrac{1}{n} = 0.\square\square\square` with three empty slots, n in violet, a faint grey `?`
over the n. Never show 7, the seven numbers, the grid ring, a choice row or captions.

## meta.json text (step 7)
- **title** (61 chars): `AMC 8 Practice: Terminating Decimals of 1/n — Is It Really 3?`
- **description**:
  ```
  AMC 8 practice problem on terminating decimals: for which n does 1/n stop after exactly three decimal places? Solved by listing divisors and by counting twos and fives. (Level 5 of 5)
  1/8 = 0.125 stops after three digits. How many other n do the same? 3 is tempting, but some sneaky numbers hide.
  Vantee shows two ways: think in thousandths and check a list, then a twos-and-fives grid. Then try a four-digit variant.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `For how many positive whole numbers n is 1/n a terminating decimal with exactly 3 digits after the decimal point?\n(A) 2  (B) 3  (C) 4  (D) 6  (E) 7\n\nComment your answer before you watch the solution!`
