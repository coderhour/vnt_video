# Build brief: 2026-12-14-ten-n-square-or-cube

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-271` (difficulty 5). Answer **12** (third
choice, C, index 2). Variant (n ≤ 300, 2n a perfect square or a perfect cube) answer **15**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: `2026-12-01-square-cube-double-duty` (12n square AND 18n cube) and `2026-10-30-square-and-cube` (20n square
AND 50n cube).** Same topic, different structure (this one is OR: two separate lists, then an overlap check). Keep visuals
different: no prime-exponent tables as the main visual in Solution 1; Solution 1 here is a "root ladder" (see below).

**No figure.** The bank has no SVG. Visuals are number ladders, list chips and equation rows. Nothing is a length or an
area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "For how many positive integers \(n \le 1000\) is \(10n\) a perfect square or
a perfect cube?"
Choices (in this order, lettered A–E): 10, 11, 12, 13, 20.

Hook pattern: **guess-first / which is bigger**: "Otto multiplies a number by ten. Guess first: more squares, or more
cubes?" It asks which list is longer, makes no size claim, rules out no choice and names no method. The guess is settled in
sol1-cubes L4 ("Squares win the guess, ten to two!"). Otto appears only in the intro (a small name tag on the 10 × n
machine is enough; no avatar needed).

## TTS notes
- "ten n" / "two n" must be heard as "ten en" / "two en". If `--check` hears "tenon"/"tune"/"two in", reword minimally to
  "ten times n" / "two times n" and list the change.
- "x twos and y fives" (sol2 L2): if x / y get dropped, use "x copies of two and y copies of five".
- Lines starting "Choice A, …": keep "Choice" first (never a bare letter at line start).

## Global rules
- Never show 12, a ✓ on the 12 chip, or a "10 + 2" total before sol1-overlap L2 ("Ten squares plus two cubes" is that
  line). 12 appears only on sol1-overlap L3 (reveal, strong motion beat, chime at line end).
- Never show the counts 10 (as a count of squares) or 2 (as a count of cubes) before they are said: squares count first
  appears in sol1-squares L5, cubes count in sol1-cubes L4.
- Pre-pause scenes (intro, question, asked, try1): no 100, 400, 1000-as-cube, 8000, no "×10" roots, no "10k²", no "100m³".
- Never show the variant answer 15, the overlap 32, or "12 + 4 − 1" before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac` if any fraction (none expected). Never `\tfrac`.
- Never chain equations (`10² = 100 ÷ 10 = 10` is forbidden). One equation per row.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Squares list color = primary `#0cc281`
  (teal), cubes list color = secondary `#7b61ff` (violet), the whole video.

## Shared visual: the 10 × n machine
A rounded box "× 10" with an input slot `n` (left) and output `10n` (right). Two bins under the output: a teal bin
labelled "perfect square" (with a small ■² icon) and a violet bin labelled "perfect cube" (■³ icon). Intro and question
use it big; in solutions it shrinks to a corner badge (top-left, scale 0.45).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the machine, center, big, with a name tag "Otto" on it. Numbers flow in as dots (no values shown) and the two
bins show "?" counters. On "Guess first" a "Guess first!" pill pops in; on "more squares, or more cubes?" a balance scale
between the two bins tips gently left-right (undecided). Numbers on screen: 10 only.

### question, 4 lines
Machine slides up (scale 0.6, y ≈ 180); full prompt card under it on L1 ("Hi, I'm Vantee."), so the full question is on
screen by ~5 s.
- L2: highlight "positive integers \(n \le 1000\)". Numbers: 1000.
- L3: highlight "\(10n\)" and "a perfect square or a perfect cube". Numbers: 10.
- L4: choice row A–E slides in, one chip per value as it's said: 10, 11, 12, 13, 20. Full card + choices are on screen by ~8 s.

### asked, 2 lines
Right panel "What we know".
- L1: row "or → either one counts" (the word OR big in a pill), then row "n = 1000 is allowed". Numbers: 1000.
- L2: a horizontal strip `10, 20, 30, …, 10 000` (ticks, only those four labels) under the label "10n". Numbers: 10, 20, 30, 10 000.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-squares (chapter "Solution 1: list the targets"), 5 lines
Root ladder: a vertical ladder on the left (x ≈ 260–420), rungs labelled by roots; a column of square chips on the right
of it; and an "n = 10n ÷ 10" column further right (x ≈ 1200+).
- L1: row "10n = a multiple of 10". Numbers: 10.
- L2: header "squares, multiples of 10, up to 10 000" in teal. Numbers: 10, 10 000.
- L3: row "2 and 5 divide the square → they divide its root", then a pill "root = a multiple of 10". Numbers: 2, 5, 10.
- L4: rungs climb one at a time: `10² = 100`, `20² = 400`, then quick ghost rungs, then `100² = 10 000` at the top
  touching a dashed "limit 10 000" line. Show ONLY 10, 20, 100 rungs with full labels (others as unlabelled rungs: 10
  rungs in total, drawn but unlabelled except those three). Numbers: 10, 100, 20, 400, 10 000.
- L5: a bracket on the 10 rungs with "10 roots → 10 squares" (teal). Then the n column fills: chips 10, 40, 90, a "⋯"
  chip, and 1000 (only those labelled). Numbers: 10, 10, 40, 90, 1000.

### sol1-cubes, 4 lines
Second ladder (violet) to the right of the first, same style, first ladder dimmed but visible.
- L1: pill "cube, multiple of 10 → root = multiple of 10". Numbers: 10.
- L2: rungs `10³ = 1000`, `20³ = 8000`. Numbers: 10, 1000, 20, 8000.
- L3: a third rung `30³ = 27 000` drawn ABOVE the dashed 10 000 limit line, red, with "too big" tag. Numbers: 30, 27 000, 10 000.
- L4: n chips 100 and 800 (violet); count tag "2 cubes". Then the intro's balance scale returns: teal side "10" goes
  down, violet "2" goes up ("Squares win!" pill). Numbers: 100, 800, 2, 10.

### sol1-overlap, 3 lines (hold 1.0)
- L1: the teal n column (10, 40, 90, ⋯, 1000, as shown before) and the violet chips 100 and 800 side by side; arrows
  from 100 and 800 to `10n = 1000` and `10n = 8000`, each with a red ✗ "not a square" tag (no strike on true numbers).
  Numbers: 1000, 8000.
- L2: row "10 squares + 2 cubes, no overlap" (no total yet). Numbers: 10, 2.
- L3: big `12`; the 12 chip in the choice row turns green with ✓. Strong motion beat, chime at line end. Numbers: 12.

### sol2 (chapter "Solution 2: count prime factors"), 11 lines
Two-column factor tally: a row `10 = 2 × 5`, then a table with rows "twos" / "fives" and columns "n" / "10n".
- L1: `10 = 2 × 5`. Numbers: 10, 2, 5.
- L2: table: n → x twos, y fives; 10n → x + 1, y + 1. Numbers: 1 (in "+ 1").
- L3: teal header "square: every count even"; row `x + 1 even → x odd`, then "same for y". No new numbers.
- L4: row "other primes: even counts"; then a teal result card `n = 10 × (a square)`. Numbers: 10.
- L5: violet header "cube: every count a multiple of 3"; row `x = 2, 5, 8, …`, "same for y". Numbers: 3, 2, 5, 8.
- L6: row "other primes: multiples of 3"; violet result card `n = 100 × (a cube)`. Numbers: 3, 100.
- L7: rows `10k² ≤ 1000` then `k² ≤ 100` then `k ≤ 10` (three separate rows). Numbers: 10, 1000, 100.
- L8: rows `100m³ ≤ 1000` then `m³ ≤ 10` then `m = 1 or 2`. Numbers: 100, 1000, 10, 1, 2.
- L9: two sequences: "odd: 1, 3, 5, 7…" and "2, 5, 8…", the 5 in both circled green; tag "first x = 5". Speak-show: the
  odd sequence is NOT spoken, so show it only as the word "odd" with the 5 highlighted in the 2, 5, 8 row. Numbers: 2, 5, 8, 5.
- L10: row `2⁵ × 5⁵ = 100 000`, then a red "too big (n ≤ 1000)" tag and "no overlap" pill. Numbers: 5, 100 000.
- L11: "When to use it" pill: "a less friendly multiplier, like 12 or 18". Numbers: 12, 18.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card is full opacity, others dimmed.
- L1 (A, 10): the teal list only, violet bin empty with a red "forgot the cubes" tag. Numbers: 10.
- L2 (B, 11): violet bin with only `10³` chip; then `20³` chip drops in green with "still fits!". Numbers: 11, 20.
- L3 (D, 13): a third violet rung `30³` added; row `27 000 ÷ 10 = 2700` and tag "2700 > 1000" in red. Numbers: 13, 30, 2700.
  (27 000 and 1000 were shown before; they may appear small here.)
- L4 (E, 20): the teal list shown twice (copy slides under itself), row `10 + 10 = 20` with a red tag "counted twice",
  then the violet "+ 2 cubes" chip. Numbers: 20, 10, 2.

### variant (chapter "Your turn: two n up to three hundred"), 2 lines
Variant card: "For how many positive integers \(n \le 300\) is \(2n\) a perfect square or a perfect cube?" Machine badge
shows "× 2". L1 numbers: 300. L2: 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two n: the answer"), 6 lines (hold 1.0)
- L1: teal card `n = 2 × (a square)`; chips 2, 8, ⋯, 288. Numbers: 2, 8, 288.
- L2: row `k = 1 to 12` and tag "12 values". Numbers: 12, 1, 12.
- L3: violet card `n = 4 × (a cube)`; chips 4, 32, 108, 256. Numbers: 4, 32, 108, 256.
- L4: 32 chip glows in both lists; rows `2 × 32 = 64`, `64 = 8²`, `64 = 4³` (three separate rows). Numbers: 32, 2, 64, 8, 4.
- L5: row `12 + 4 − 1` (no "=" yet). Numbers: 12, 4, 1.
- L6: `= 15` appears; big green badge "15". Chime at line end. Numbers: 15.

### recap (chapter "Recap"), 2 lines (hold 1.5)
- L1: card "Count each list from its own formula, then check for overlap." Two small pills: teal `n = 10 × square`,
  violet `n = 100 × cube` (text only; no counts).
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Keep counting, and see you soon!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which Wins?"**. Figure: the × 10 machine big, its two bins (teal ■², violet ■³)
on a tipping balance scale with "?" on each pan. Never 12, never the counts 10 / 2, no choice row.

## Title + thumb pairs (pick: 1)
1. `10n Is a Square or a Cube: How Many n? | AMC 8 Number Theory` (60) + "Which Wins?"
2. `Times 10 Makes a Square or Cube? | AMC 8 Number Theory` (53) + "Count Them All?"
3. `n Up to 1000, 10n a Square or Cube? | AMC 8 Number Theory` (58) + "Squares vs. Cubes"
4. `Otto's ×10 Machine: Square or Cube? | AMC 8 Number Theory` (58) + "How Many Fit?"
5. `Perfect Square or Perfect Cube? | AMC 8 Number Theory` (53) + "Just Multiply by 10?"
Pick 1: it carries "10n", "square", "cube" (what a parent types: "AMC 8 10n perfect square or cube") and the thumb's
"Which Wins?" echoes the hook without repeating title words. Runner-up 3 loses the question form at feed width.
