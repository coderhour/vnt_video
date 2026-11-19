# Build brief: 2026-11-19-remainder-theorem-crt

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first (`"mp4": "pending"`). No `question_id`: `meta.json` has `"contest": "AMC 10"`,
`"formula": "amc10-remainder-crt"`. Explainer `badge`: `AMC 10 Core Formula`. Model videos: `2026-11-12-modular-arithmetic`
(grid/clock number theory, rows of KaTeX) and `2026-11-12-number-bases` (brief style).
`narration.json` (72 lines, ~1,190 words, sections 1–9; the challenge scenes are added later by `challenges.py`, which
inserts them before `summary`) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene.

**Captions.** `"caption_digits": true` plus a full `"captions"` map (math notation: `x²¹ + 2x¹⁰ − 5`, `P(a)`, `2¹⁰⁰`).
If you reword a line for TTS, update its key in `captions` too, or the caption silently falls back to the digit converter
(which writes things like "1 5 plus 3").

**Two theorems, one video.** Part 1 = remainder theorem (RT, polynomials). Part 2 = Chinese remainder theorem (CRT, whole
numbers). Keep a small persistent tag top-left in each part: `Shortcut 1: Remainder Theorem` / `Shortcut 2: Chinese Remainder
Theorem` during says/proof scenes.

Formulas (KaTeX, ≥ 72 px on the formula cards):
- RT: `P(x) \div ({\color{#333}x} - {\color{#f59f0a}a}) \;\Rightarrow\; \text{remainder } {\color{#0cc281}P({\color{#f59f0a}a})}`
- CRT (text card, ≥ 56 px): "m, n share no factor but 1" → "a remainder by m + a remainder by n → exactly ONE number from 0 to mn − 1"
  with `m` violet, `n` blue.

## Colours (whole video, figure AND KaTeX)
| what | colour |
|---|---|
| `a` (the number in x − a), the plugged-in value (2, −1, 1, 0) and the divisor box `x − a` outline | amber `C.amber` #f59f0a |
| remainders and their values: `R`, `P(a)`, 15, −4, the green value dots in Ex2, every "remainder" chip | primary `C.primary` #0cc281 |
| `P(x)`, `x`, coefficients `A, B, C` | ink `C.ink` |
| quotient `Q(x)` | muted `C.muted` |
| the modulus you FILTER by: 3 (grid rows), 11 (Ex3), 4 (trap) | violet `C.violet` #7b61ff |
| the modulus you LIST by: 5 (grid columns), 13 and 143 (Ex3), 15 (tip), 6 (trap) | blue `C.blue` #3c83f6 |
| the third modulus 7 (Ex3, tip) | teal `#0ea5b7` (local const in your folder; not in theme.ts) |
| traps / wrong choices | red `C.red`; correct answers success green `C.green` |

Note the letter clash avoided on purpose: lowercase `a` (amber) is only ever the RT's number; Ex2's coefficients are
CAPITAL `A, B, C` (ink). Never write a lowercase a in Ex2.

## Intro (chapter "The formula"): Figure D, the long division that never ends
- **intro L1, frame 0** (already on screen, no fade-in): a long-division layout, centre-left. Divisor `x − 1` (amber box,
  KaTeX 72 px) at x ≈ 330, y ≈ 330; the bracket from x ≈ 470 to 1250; dividend `x^{100} + 1` (80 px) inside at y ≈ 330.
  From frame 0, grey ghost rows (KaTeX ~40 px, 35 % opacity, slight blur so no exponent is readable) pile up under it,
  one every ~8 frames, scrolling down toward y ≈ 820 — the "pages of division". A small grey "…" quotient grows above
  the bracket the same way (unreadable).
- On "The remainder?" the pile freezes and greys further. On "Just two!" a stamp slams in on the right (x ≈ 1450, y ≈ 380):
  `x = {\color{#f59f0a}1}:\; 1^{100} + 1 = {\color{#0cc281}2}` (72 px) and a green chip `2` pops (chime at the END of the line).
- **intro L2** "Hi, I'm Vantee." — figure shrinks to the top-left (scale 0.45).
- **intro2 L1** two cards slide in side by side (each ~640 × 300, y ≈ 480): left card "Polynomials" with `P(x) ÷ (x − a)`,
  right card "Whole numbers" with a mini 3 × 5 grid icon (empty cells, violet/blue headers). L2 a pill "AMC 10" pulses on
  "AMC 10"; on "skip pages of division" the ghost-row pile from L1 flashes behind both cards and fades out.

## says-rt (chapter "What it says")
- L1 title `Shortcut 1: Remainder Theorem` (64 px) top-left; persistent tag from here to the end of proof-rt.
- L2 the RT formula card (≥ 72 px), centred at y ≈ 300, built term by term: `P(x) ÷ (x − a)` at "P of x by x minus a",
  then `→ remainder P(a)` at "P of a" (P(a) green, a amber).
- L3 condition pill under it (y ≈ 450): `divisor = x − (a number)`; then an example chip `x + 3 = x − (−3)` → `a = −3`
  (−3 amber) at "negative three".
- L4 the formula card moves up to y ≈ 200 (scale 0.7); Figure L (long division) at x 140–880, y 330–820. Standard layout,
  KaTeX 56 px:
  ```
            x  +  5          ← quotient (muted), "x + 5" lights at "x plus five"
  x − 2 ) x² + 3x + 5
         −(x² − 2x)
               5x + 5
             −(5x − 10)
                    15       ← green, boxed, at "remainder fifteen"
  ```
  Rows appear one per ~12 frames during the first half of L4 (the reader sees the work, the voice only names quotient and
  remainder). Divisor `x − 2`: the 2 is amber.
- L5 right half (x 1000–1820): row `P({\color{#f59f0a}2}) = 2^2 + 3\cdot 2 + 5` then `= 4 + 6 + 5` (each term at its
  word) then `= {\color{#0cc281}15}` with a green ✓ linking (curved arrow) to the boxed 15 in the division at "Fifteen
  again". Then the whole division gets a light grey strike/fade at "no division!".

## says-crt
- L1 tag switches to `Shortcut 2: Chinese Remainder Theorem`; small parchment-style chip "puzzle, 1,500+ years old" (amber-ish
  paper, no Chinese characters needed) on "over fifteen hundred years old".
- L2 the CRT card (≥ 56 px text), top: `m` (violet) and `n` (blue) "share no factor but 1"; example chips `m = 3`, `n = 5`
  at "like three and five".
- L3 two remainder chips: `÷ 3 → remainder 2` (violet border, green 2) and `÷ 5 → remainder 3` (blue border, green 3).
- L4 card line: `exactly ONE number from 0 to m·n − 1` ("ONE" bold), `m·n − 1` in violet·blue.
- L5 that becomes `0 to 14` (`3·5 − 1 = 14`) and a big `8` (green) drops in at "it's eight", then two check rows (48 px):
  `8 = {\color{#7b61ff}3}+{\color{#7b61ff}3}+{\color{#0cc281}2}` ("two threes plus two") and
  `8 = {\color{#3c83f6}5}+{\color{#0cc281}3}` ("one five plus three"), each at its words.

## proof-rt (chapter "Why it's true") — algebra, every row on screen
Rows on the left (x 140–1100), one per beat, KaTeX ≥ 60 px; a "zero" animation on the right.
- L1 row 1: `P(x) \div (x - a) = Q(x) \;\text{remainder } R` (Q muted, R green) — "quotient" label under Q(x) at "quotient".
- L2 row 2 (the key identity, 72 px, boxed): `P(x) = (x - {\color{#f59f0a}a})\cdot Q(x) + {\color{#0cc281}R}`. Build:
  `P(x) =`, then `(x − a)` at "x minus a", `· Q(x)` at "times Q of x", `+ R` at "plus the remainder R".
- L3 side note under row 2: `\deg R < \deg(x - a) = 1 \;\Rightarrow\; R \text{ is a number}` (48 px), "degree one"
  highlighted at "degree one".
- L4 the payoff: row 3 `P({\color{#f59f0a}a}) = ({\color{#f59f0a}a} - {\color{#f59f0a}a})\cdot Q(a) + R` appears by
  copying row 2 and SWAPPING each x for an amber a (the x's flip to a's one by one, ~6 frames apart) at "set x equal to a";
  at "zero!" the bracket `(a − a)` collapses into a big amber `0` with a pop, then `0 · Q(a)` shrinks and fades
  (strike) → row 4 `P(a) = R` (green box) at "P of a equals R". At "our hook" the Figure D stamp
  `1^{100} + 1 = 2` slides in small at the right (x ≈ 1500, y ≈ 700). Hold 0.5.

## proof-crt — Figure G, THE key visual (build exactly)
Grid of 3 rows × 5 columns. Cell 150 × 130 px, rounded 10, light card fill, 2 px grid lines.
- Cell (r, c) centre: **x = 585 + 150·c, y = 330 + 130·r** (c = 0…4 → x 585…1185; r = 0…2 → y 330, 460, 590).
  Grid spans x 510–1260, y 265–655.
- Column headers (blue, 56 px) at y = 215: `0 1 2 3 4`; caption above them "remainder by 5" (blue, 48 px) at y ≈ 160. Row headers (violet, 56 px) at x = 455: `0 1 2`; caption "remainder by 3" (violet, 48 px), rotated
  −90° at x ≈ 380, y = 460.
- Numbers placed in cells: 64 px, ink. Number N goes to row N mod 3, column N mod 5:
  | N | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | (r, c) | 0,0 | 1,1 | 2,2 | 0,3 | 1,4 | 2,0 | 0,1 | 1,2 | 2,3 | 0,4 | 1,0 | 2,1 | 0,2 | 1,3 | 2,4 |
- A green "walker" token (rounded square outline, 140 × 120, primary) moves cell to cell; each move = straight slide
  one down + one right (~10 frames), and a WRAP is shown as: the token slides half a cell off the edge, fades, and
  re-enters from the opposite edge (never a long diagonal across the grid — that would pass through cells it doesn't visit).
- **L1** grid draws itself (lines ~20 frames), row headers at "remainders by three", column headers at "remainders by five".
- **L2** token appears on (0,0), `0` drops in at "Zero"; `1` at (1,1) on "one", `2` at (2,2) on "two" (token moves with them).
- **L3** "Three": token wraps from row 2 off the bottom and re-enters at the top into (0,3); `3` drops in. A small violet
  tag `3 ÷ 3 → 0` beside the row header 0 and a blue tag `3 ÷ 5 → 3` above column 3, both for ~1 s, at "leaves zero by
  three" / "wraps back to the top row". On "Keep going: one down, one right" the token continues 4, 5, 6, … 14, ~8 frames
  per number (5 wraps left→ into column 0; numbers that wrap both ways just wrap both).
  It must have placed all 15 by the end of L3 or early L4 at the latest — if L3 is short, continue into L4.
- **L4** all 15 cells full → a green outline sweeps over the full grid at "fill all fifteen cells". At "Could one cell ever
  get two numbers?" a red ghost "?" number tries to squeeze into cell (2,3) next to 8 (red dashed, shake).
- **L5** side panel right (x 1350–1860): `A, B` in one cell → `A − B` is a multiple of `3` (violet) at "three", AND of
  `5` (blue) at "five"; at "With no shared factor" a small pill `3, 5 share no factor`; then `→ multiple of 15` at "fifteen".
- **L6** under it: number line 0 … 14 (x 1350–1830, y ≈ 560) with a bracket "at most 14" spanning it; red ✗ on the ghost
  "?" at "can't happen!" and the ghost disappears.
- **L7** `15 numbers → 15 cells → one each` (48 px) under the grid (y ≈ 720); then cell (2,3) glows green, its row header
  2 (violet) and column header 3 (blue) light up, and `8` pulses at "holds eight". Connector chip to the says-crt card: `2 by 3, 3 by 5 → 8`.
- **L8** split screen recap (both shrink side by side): left the RT row `(a − a) = 0` with the amber 0; right the full grid.
  Text under: "one bracket → 0" / "one grid → filled exactly once". Hold 1.5.

## filter (still "Why it's true")
Grid stays (scale 0.75, left). Right panel "list, then filter":
- L1 a blue list strip `3, 8, 13` (each a tile 120 × 100, 64 px, appearing at its word), header "remainder 3 by 5" (blue).
  On the grid, column 3 lights blue (the three cells 3, 8, 13 are exactly that column — point at them as they're spoken).
- L2 under each tile a violet chip "by 3:" `0`, `2`, `1` — only `0` at "zero", `2` at "two" (the 13's chip is NOT shown;
  it isn't spoken); 3's tile greys with ✗, 8's tile turns green with ✓ at "Found it: eight!" (soft chime at line end).

## Example 1 (ex1, ex1-solve; chapter "Example 1: plug in") — no answer choices
- **ex1 L1** question card (top, y 120–330, width 1600): "Example 1" chip; `x^{21} + 2x^{10} - 5 \;\div\; (x + 1)`
  (72 px) appearing term by term as read. **L2** "What is the remainder?" on the card (56 px). No choices.
- **ex1-solve**: card shrinks to the top (y ≈ 150). Rows below:
  - L1 a "Which formula?" chip → `remainder theorem: plug in a` (green tag).
  - L2 row `x + 1 = x - ({\color{#f59f0a}-1})` and `a = {\color{#f59f0a}-1}` at "a is negative one"; a red struck chip
    `a = 1` ✗ at "not one!".
  - L3 two rule pills: `(-1)^{\text{odd}} = -1`, `(-1)^{\text{even}} = +1`; under them the exponents of the question light
    up: 21 → "odd" tag, 10 → "even" tag (the 21 and 10 are on the card already).
  - L4 row `P(-1) = (-1)^{21} + 2(-1)^{10} - 5` then `= -1 + 2\cdot 1 - 5` (each at its words) then `= {\color{#0cc281}-4}`
    — answer chip `−4` green with chime at END of line.

## Example 2 (ex2, try2, ex2-solve; chapter "Example 2: three remainders")
- **ex2 L1–L2** question card, full text on screen as read (56 px, 2–3 lines):
  "P(x) divided by x leaves remainder 2, by x − 1 leaves 5, and by x + 1 leaves 11. Divide P(x) by x³ − x; call the remainder
  R(x). What is R(2)?" — divisors amber-boxed, the remainders 2, 5, 11 green.
- **ex2 L3** choice row appears immediately as read: `(A) 2  (B) 8  (C) 20  (D) 26  (E) 32` (each choice at its word, 56 px).
- **try2** pause card (`<Countdown seconds={5}>`), card + choices still visible. NOTHING from the solution before the pause
  (no value table, no plot).
- **ex2-solve**: card + choices shrink to a top strip (y 90–230). Left: equation rows (x 120–900). Right: Figure P (plot).
  **Figure P axes**: x from −1.5 to 2.5 → px `X = 1180 + 150·x` (x = −1 → 1030, 0 → 1180, 1 → 1330, 2 → 1480);
  y from −2 to 24 → px `Y = 790 − 22·y` (y = 0 → 790, 5 → 680, 11 → 548, 20 → 350; y = −2 → 834, stays above the captions). Ticks on the x-axis at −1, 0, 1, 2 only
  (48 px labels, amber). NO numbered y-axis ticks (they'd show values early); values are written next to the dots.
  - L1 three rows: `P(0) = 2`, `P(1) = 5`, `P(−1) = 11` (plugged-in value amber, result green), each at its words, with
    small amber tags `x = x − 0 → a = 0`, `a = 1`, `x + 1 → a = −1` beside them (the voice skips the a = 0 step); a green dot
    lands on the plot at (0, 2), (1, 5), (−1, 11) with the label beside it, at the same time.
  - L2 row `\deg(x^3 - x) = 3 \Rightarrow R(x) = Ax^2 + Bx + C` (A, B, C ink).
  - L3 row `x^3 - x = x(x-1)(x+1)` then amber tags `0, 1, −1` under the three factors ("zero at zero, one and negative one").
  - L4 row `P(x) = (x^3 - x)\cdot S(x) + R(x)` with `(x³ − x)·S(x)` greyed and a `= 0` tag at x = 0, 1, −1 → caption tag
    "R = P there"; on the plot the three dots get a ring ("R goes through these").
  - L5 rows `R(0) = C = 2` → `C = 2`; `R(1) = A + B + 2 = 5` → `A + B = 3`. L6 `R(-1) = A - B + 2 = 11` → `A - B = 9`.
  - L7 stack the two: `A + B = 3` over `A - B = 9`, add → `2A = 12` → `A = 6`, then `B = 3 - 6 = -3` (put this in-between
    row on screen, the voice says only "B is negative three"). Then row `R(x) = 6x^2 - 3x + 2` and the parabola draws
    on the plot from x = −1.3 to x = 1.3 ONLY (it passes through the three dots).
  - L8 row `R(2) = 6\cdot 4 - 3\cdot 2 + 2 = 24 - 6 + 2 = 20`, each piece at its words; the parabola extends from 1.3 to 2,
    the amber x = 2 tick lights, a big dot lands at (2, 20) → label `20` — answer reveal: choice (C) turns green, chime at END.
  - L9 red dashed straight lines: through (0,2),(1,5) extended to x = 2 → red dot labelled `8` at (2, 8) (Y = 614);
    through (1,5),(−1,11) extended to x = 2 → red dot labelled `2` at (2, 2) (Y = 746); choices (A) and (B) get red ✗.
    On "R can have an x squared" the green parabola pulses.
  - L10 red tag rows: `A + B = 9,\ A - B = 3 \Rightarrow 6x^2 + 3x + 2 \to 32` (choice E ✗, "swap the values") and
    `6x^2 + 2 \to 24 + 2 = 26` (choice D ✗, "drop the Bx term"), each at its words.

## Example 3 (ex3, try3, ex3-solve; chapter "Example 3: two to the hundredth")
- **ex3 L1** card: "Example 3" chip; "What is the remainder when `2^{100}` is divided by `1001`?" (72 px for the math).
  **L2** under it `1001 = 7 \cdot 11 \cdot 13` (7 teal, 11 violet, 13 blue). **L3** choices row as read:
  `(A) 2  (B) 53  (C) 443  (D) 562  (E) 947`.
- **try3** pause card, question + choices only.
- **ex3-solve**: card + choices to a top strip. Three remainder "boxes" in a row at y ≈ 330, x centres 420 (by 7, teal),
  960 (by 11, violet), 1500 (by 13, blue), each 480 × 260 with a header `÷ 7` / `÷ 11` / `÷ 13`.
  - L1 the three boxes appear at "find each remainder"; a tag `different primes → combine` between them.
  - L2 box ÷7: `2^3 = 8 \to 1`, then `2^{100} = (2^3)^{33}\cdot 2 \to 1\cdot 2 = {\color{#0cc281}2}` (green chip 2).
  - L3 box ÷11: `2^{10} = 1024 \to 1`, `2^{100} = (2^{10})^{10} \to {\color{#0cc281}1}`.
  - L4 box ÷13: `2^{12} = 4096 \to 1`, `2^{100} = (2^{12})^{8}\cdot 2^4`, `2^4 = 16 \to {\color{#0cc281}3}`.
    (Use 48 px in the boxes; they must fit — widen to 540 if needed and shift centres to 400, 960, 1520.)
  - Tile values 16 … 120 in L5 are on screen but not spoken (only their remainders are): keep them blue 48 px but
    visually secondary to the spoken violet remainder chips.
  - L5 boxes shrink to a row of three chips at the top right: `2 by 7`, `1 by 11`, `3 by 13`. A strip of 11 tiles appears
    (each 140 × 110, gap 14, x from 110 to 1800, y ≈ 520): values `3, 16, 29, 42, 55, 68, 81, 94, 107, 120, 133` (blue,
    48 px), all ≡ 3 by 13. Between tiles small blue `+13` arcs, and the first arc expands into `+13 = +11 + 2` at "eleven plus two".
  - L6 under each tile a violet chip with its remainder by 11, one per spoken word: `3, 5, 7, 9, 0, 2, 4, 6, 8, 10, 1`;
    the `1` under 133 turns green ✓ on "one!" (the rest grey).
  - L7 the 133 tile lifts out and moves to a second strip (y ≈ 760): tiles `133` then (on L8) `276, 419, 562` with blue
    `+143` arcs; tag `143 = 11 \cdot 13` at "eleven times thirteen"; small tag "keeps 1 by 11 and 3 by 13".
  - L8 tiles appear at their words; teal chips under them `0, 3, 6, 2` (by 7) at "zero, three, six, two"; the `2` under 562
    turns green on "Two!".
  - L9 answer reveal (strong motion beat: 562 tile flies up and lands on choice (D), confetti light, chime at END of
    "five hundred sixty-two" — the first sentence): `2^{100} \equiv 562` big. Then check chips for the wrong ones: (A) `2`:
    by 11 → `2` ≠ 1 ✗; (B) `53`: by 7 → `4` ≠ 2 ✗.
  - L10 (C) `443`: by 11 → `3`, by 13 → `1` (swapped, red double arrow between the chips) ✗; (E) `947`: by 13 → `11` ≠ 3 ✗.
  Never show 562 (or 133, 276, 419) before L6–L8.

## Traps (chapter "Common traps")
- L1 red card: Example 1's `P(+1) = 1 + 2 - 5 = -2` ✗ ("plug in positive one") vs green `P(-1) = -4` ✓.
- L2 rule pill (green outline, 56 px): "plug in the number that makes the divisor 0" — with `x + 1 = 0 \Rightarrow x = -1`.
- L3 red card: `1` by `4` (violet) → "odd"; `2` by `6` (blue) → "even"; big red ✗ "no such number" at "No such number!".
  A tiny `4, 6 share 2` tag in red at "a shared factor".
- L4 mini grid (3 × 5, scale 0.4) with cell (2,3) holding a stack `8, 23, 38` (tiles fan out at each spoken number); tag
  "one remainder by 15" (blue 15).

## Pro tips (chapter "Pro tips")
- L1 `P(x) \div (x-1) \to P(1) = \text{sum of coefficients}` (56 px), the rule only (no extra example numbers).
- L2 "old puzzle" parchment chip returns: `2 by 3, 3 by 5` (from earlier), `+ 2 by 7` (teal) at "two left by seven";
  strip `8 → 23` (`+15` blue arc) at "step from eight by fifteen"; teal chip under 23: `23 = 3 \cdot 7 + 2` and `2` ✓ at "leaves two!".

## Summary (chapter "Summary"; the screenshot frame — keep it clean)
Card, two columns:
- left "Polynomials": `P(x) \div (x - a) \to P(a)` (72 px) + pill "plug in the number that makes the divisor 0".
- right "Whole numbers": the 3 × 5 grid (Figure G, filled, small) + "m, n share no factor but 1 → one remainder by mn".
- L1 left column lights; L2 right column lights.
- L3 three mini reminders under the card (48 px): "Ex 1: plug in −1", "Ex 2: match three values", "Ex 3: 2¹⁰⁰ from three
  remainders" — one per spoken phrase. (No answers −4 / 20 / 562 on the summary card.)
- Last line = `<SignOff start={at(scene, 3, 0.1)} text="Keep those remainders in line!" />` (0-based line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook (96 px) `Skip the` / `Long Division!`, figure: Figure D's division bracket with
`x^{100} + 1 \div (x - 1)` and the amber `x = 1` stamp, plus the 3 × 5 grid partly filled (0–7 placed) at the right.
No example answers (no −4, 20, 562). The hook's `= 2` may be left out to keep it a question.

## TTS watch-list
- ex2-solve L2–L8: capital `A, B, C` may come out as the article "a"; if `--check` flags them, reword (e.g. "the letter A") and keep the captions map in sync.
- "x minus a" lines (says-rt L2, proof-rt): same risk for lowercase a.
- Hook: "x to the hundredth" — the first word of the line is "Divide" on purpose (a bare "x" first word gets swallowed).

## Meta
`videos/2026-11-19-remainder-theorem-crt/meta.json` is written (no chapters, no pinned_comment yet: `challenges.py` adds
the challenge scenes, pinned comment and chapter lines later). App-first: `"mp4": "pending"`.
