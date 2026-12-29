# Build brief: 2026-12-24-multiply-divisors-144

Answer **45** (index 3, choice D). Variant (divisors of 100 as 2ˣ × 5ʸ) answer **18**.
TWIN of `2026-12-14-multiply-factors-72` (72, answer 30, letters a and b). The same question is also example 3 of the strategy video `2026-11-24-pairing`: space the three apart.

Question `amc_practice_amc8_number_theory_template:c1-228` (level 4). `narration.json` and `verify.py` are the contract.
Bank prompt (verbatim): "The product of all the positive divisors of \(144\) equals \(2^x \times 3^y\). What is \(x + y\)?"
Choices in order: \(6\), \(15\), \(30\), \(45\), \(90\). No figure in the bank; nothing is to scale.

## Global rules
- 1920×1080, stage above y ≈ 860. px coordinates, y down. Lines (L1, L2…) are 1-based within each scene (`at()` is 0-indexed).
- question: full prompt card and the five choice chips on screen by ~8 s; each chip pulses as it is said.
- Pause scenes (hold 5): `<PauseCard>` / `<Countdown seconds={5}>`, question (or variant card) still visible, calm.
- Show only the numbers a line says. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac`. Traps red `#ef4343`, right `#21c45d`, primary `#0cc281`, secondary `#7b61ff`.
- Answer reveals: chime at the end of the line; the one strong motion beat.
- Letters are x and y here, so the parent's letter collision is gone: choice chips are lettered A–E. Replace every a, b of the parent by x, y.
- 2s teal `#0cc281`, 3s purple `#7b61ff` (the variant's 5s purple too). Never chain false equations.

## Not on screen before
- Table, factor list, "15 factors": sol1-build. 30 as x: sol1-twos L3. 15 as y: sol1-threes L2. 45: sol1-threes L4. 12¹⁵: sol2 L5.
- Before the pause a partial product may show only as "1 × 2 × 3 × … × 144" with the tag "divisors only", never its size.
- Variant: no table before variant-answer L1; 9 on L2, 18 on L6.

## Shared visual: the parent's factor table, one column wider
5 columns × 3 rows, cells 150 × 110 px, gap 14 px, from x ≈ 220 to 1026, y ≈ 260 to 618; right panel x 1100–1860.
```
 1   2   4   8   16
 3   6  12  24   48
 9  18  36  72  144
```

## Scenes (parent scene → changes)
- intro: new. A treasure chest labelled "divisors of 144, multiplied" rattles; "?" on the lock. No tiles spill out yet (the parent spills 2s and 3s from a calculator).
- question: parent's card with 144, x, y; five chips with letters on L4.
- asked: L1 "divisors = factors", "144 ÷ 6 = 24 ✓", "144 ÷ 5 ✗". L2–L3 parent's `asked`, "x = number of 2s", "y = number of 3s", then "x + y".
- sol1-build: L1 "144 = 16 × 9", "= 2⁴ × 3²". L2 "2s: 0, 1, 2, 3, 4 → 5 choices", "3s: 0, 1, 2 → 3 choices". L3 headers. L4 rows 1 and 2 fill. L5 row 3. L6 "5 × 3 = 15 factors".
- sol1-twos: L1 scanner on column 1. L2 column tags 0, 1, 2, 3, 4. L3 "0 + 1 + 2 + 3 + 4 = 10", "10 × 3 = 30", x = 30.
- sol1-threes: L1 row tags 0, 1, 2. L2 "0 + 1 + 2 = 3", "3 × 5 = 15", y = 15. L3 "x + y = 30 + 15". L4 **45**, chip D ✓.
- sol2: the parent's half-turn of the table (partners swap places; here the middle cell 12 stays put). L2 four pairs light up, L3 three more. L4 "7 pairs", 12 glows alone, "12 × 12 = 144", then "7 × 2 + 1 = 15 factors". L5 "144 = 12 × 12", "7 × 2 + 1 = 15", "12¹⁵". L6 "12 = 2² × 3", "12¹⁵ = 2³⁰ × 3¹⁵". L7 tip card "√144 = 12".
- traps: L1 **30** "only 2s", **15** "only 3s", then "30 + 15". L2 **6** "144 = 2⁴ × 3²", "4 + 2 = 6". L3 one cell lit, then all. L4 **90** "144¹⁵ = 2⁶⁰ × 3³⁰", "60 + 30 = 90". L5 a pair of cells joins into one 144, "counted twice".
- variant: card "Divisors of 100, multiplied = 2ˣ × 5ʸ. x + y = ?".
- variant-answer: L1 "100 = 2² × 5²", table 1 2 4 / 5 10 20 / 25 50 100. L2 column tags, "3 × 3 = 9". L3 row tags, "3 × 3 = 9". L4 half-turn, 10 stays, "4 × 2 + 1 = 9", "10⁹". L5 "9 + 9". L6 **18**.
- recap: L1 the half-turn with the middle cell glowing; L2 scanners across the table; L3 `<SignOff start={at('recap', 2, 0.1)} text="See you next time!" />`.

## Traps in one line
30 = only the 2s; 15 = only the 3s; 6 = the exponents of 144 itself; 90 = 144¹⁵, didn't halve.

## Thumb
Hook "What's Inside?" (red "Inside"). Figure: the closed chest tagged "divisors of 144" with "1 × 2 × 3 × … × 144" on it (without the tag it reads as 144 factorial) and "= 2ˣ × 3ʸ". No table, no 12, no 15. (The parent's thumb is the calculator with 2 and 3 tiles.)

## As built (builder notes)
- Table cells are 150 × 128 (not 110; the variant's 150 × 124): the pill "2ᶜ" / "3ʳ" under each number in sol1-twos / sol1-threes needs the extra height. Table x 240–1046, y 260–672; right panel x 1100.
- sol1-twos / sol1-threes mark each cell with a teal "2ᶜ" / violet "3ʳ" pill (not c dots); column tags 0–4 and the row tags sit under / right of the table.
- Intro and question: a treasure chest (lock "?" at "hiding"), shrunk into the top-right corner in `question`.
- traps L1 shows 30 and 15 with a struck "counts only the 2s / 3s" and "30 + 15"; L3 shows the 5 × 3 table, one cell (144) amber, then all 15 green.
- variant-answer: 3 × 3 table (2 / 5 columns, rows × 1, 5, 25), column tags 0–2 then row tags 0–2, boxes x = 9 and y = 9, half-turn with 10 alone, `product = 10⁹`.
- Thumb: closed chest, tag "divisors of 144", "1 × 2 × 3 × ⋯ × 144", "= 2ˣ × 3ʸ", hook "What's Inside?".
- After review: the 1 → 144 line runs around the outside of the table; results stay up into the next line (pairs list, 7 × 2 + 1 = 15, 12¹⁵, 30 + 15); "4 + 2 = 6" and "60 + 30 = 90" sit beside the trap's red chip.
- Captions write powers above 3 in words ("2 to the 4th"): the caption font has no ⁴–⁹.
