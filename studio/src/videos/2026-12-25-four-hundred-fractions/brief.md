# Builder brief: 2026-12-25-four-hundred-fractions

Question `amc_practice_amc10_number_theory_template:c1-933` (AMC 10, level 4): How many ordered pairs (m, n) of integers with 1 ≤ m ≤ 20 and 1 ≤ n ≤ 20 make m/n a terminating decimal? Count whole numbers as terminating decimals.
Choices: A 160, B 184, C 188, **D 196** (correct), E 200. Variant (1 to 12): 87. `verify.py` asserts every number below.
Core trick: strip the 2s and 5s from n; the leftover must divide m.
Line refs = `scene[i]`, 0-based. Hook pattern: **guess first** (stoppers or repeaters?), paid off at `sol2[7]`.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

**Used after review:** "400 Fractions: How Many Stop? | AMC 10 Terminating Decimals" + "Which Ones End?" (neutral: rules out no trap).

Title + thumb pairs considered at script stage:
1. **"3/6 Stops, 3/9 Repeats: Why? | AMC 10 Terminating Decimals" + "Think It's 160?"** (chosen)
2. "400 Fractions: Which Kind Wins? | AMC 10 Number Theory" + "Stop or Loop?"
3. "Which Decimals Ever Stop? | AMC 10 Number Theory" + "Think It's 160?"
4. "Hunt the Leftover Factor | AMC 10 Terminating Decimals" + "3/9 Is a Trap"
5. "20 Tops, 20 Bottoms, One Rule | AMC 10 Number Theory" + "How Many Stop?"
Chosen over #2 because it carries the search words "terminating decimals", is a checkable puzzle in itself, and #2 reads like the sibling "499 Fractions: Which Ever End?".

## Global rules
- Before `sol1-answer[1]`: never show 196, never highlight D. The running total may show 160 (`sol1-ones[1]`) and nothing else: show the later group products only as separate cards (24, 4, 4, 4), because 184 and 188 are choices. Before `sol2[5]`: never show 204.
- Before `sol2[7]`: no hint of which kind wins; no "stop vs repeat" counter anywhere earlier.
- The 160 / 184 / 188 / 200 sums appear as wrong choices only in `traps` (the choices row on the question card is fine).
- "Top" = m = row, "bottom" = n = column, in every scene. Fractions as `\dfrac{m}{n}`.
- Repeating decimals always get a bar or dots: `0.\overline{3}` or 0.333…, never a bare 0.333. Never put "= 1/7" next to a terminating value.
- Colours: stops = `#21c45d`; repeats = light grey cells (`#e6e8ec`), and `#ef4343` only in `sol2`, on traps and on "repeats" tags; 2s and 5s = primary `#0cc281`; leftover = secondary `#7b61ff`.
- Maths KaTeX ≥ 48 px; the only smaller text allowed is the grid's axis numbers. Stage above y ≈ 860. `<Countdown seconds={5}>` on both pause cards.

## Figure: the 20 × 20 grid (ONE helper in every scene)
- Cell pitch 37 px, drawn 34 px, radius 5. Cell (n, m) has its top-left at x = 110 + 37(n − 1), y = 80 + 37(20 − m): n runs left to right, m runs bottom to top. It spans x 110–850, y 80–820. Axis numbers 1–20 in 20 px bold along the bottom (y ≈ 828–850) and left (x ≈ 78–102); axis names "n (bottom)" and "m (top)" just outside, clear of the captions. The numbers are small by necessity: whenever a group is active, repeat its columns as ≥ 48 px chips on the right panel.
- Right panel x 920–1880.
- Green cells = m is a multiple of leftover(n). Compute it in code; per-column counts must be, for n = 1…20:
  20, 20, 6, 20, 20, 6, 2, 20, 2, 20, 1, 6, 1, 2, 6, 20, 1, 2, 1, 20 (sum 196).
- Groups: no leftover {1, 2, 4, 5, 8, 10, 16, 20}; leftover 3 {3, 6, 12, 15}, tops 3, 6, 9, 12, 15, 18; leftover 7 {7, 14}, tops 7, 14; leftover 9 {9, 18}, tops 9, 18; {11}, {13}, {17}, {19}, each with only itself on top.
- The finished grid must not be readable before `sol1-answer`: colour a column only when its group is counted. Uncounted columns stay white with a grey outline, counted-but-failing cells become light grey.

## Scenes
- **intro**: frame 0 has two big cards side by side, `\dfrac{3}{6} = 0.5` with a green "stops" tag and `\dfrac{3}{9} = 0.333…` with a red "repeats" tag (3s keep appearing off the card's edge), over a faint all-white 20 × 20 grid. [0] the cards pulse in turn. [1] cards shrink aside, the white grid comes forward with "400 fractions", chips "stoppers?" / "repeaters?".
- **question**: white grid left, full question card + choices row A–E on the right from the scene's first frame. [0] name line, no wordmark. [1] sweep the two ranges; [2] sweep "ordered pairs (m, n)" and "terminating decimal"; [3] sweep "Count whole numbers", small examples `\dfrac{1}{4} = 0.25`, `\dfrac{6}{3} = 2`.
- **asked**: [0] braces on both axes, "20 × 20 = 400 pairs". [1] cells (n 2, m 1) and (n 4, m 2) outlined in purple with labels `\dfrac12` and `\dfrac24`, "same value, 2 pairs".
- **try1**: pause card, question still visible.
- **sol1-rule** (no grid; one large column of rows): [0] "stops = whole number over 10, 100, 1000, …". [1] "10 = 2 × 5", then "100 = 2 × 2 × 5 × 5", "1000 = 2 × 2 × 2 × 5 × 5 × 5". [2] `\dfrac{3}{8}`, "8 = 2 × 2 × 2". [3] `\dfrac{3 × 125}{8 × 125} = \dfrac{375}{1000} = 0.375`. [4] pill "only 2s and 5s on the bottom → it stops". [5] "10, 100, 1000, … are never multiples of 7"; `\dfrac17 = 0.142857142857…`, tag "repeats".
- **sol1-leftover**: [0] panel title "bottom = (2s and 5s) × leftover". [1] "14 = 2 × 7", the 2 green, the 7 purple with tag "leftover 7"; arrow from the top slot, "must cancel the 7". [2] `\dfrac{7}{14} = \dfrac{1}{2}`, the 7s struck on BOTH top and bottom, "= 0.5 stops". [3] `\dfrac{6}{14} = \dfrac{3}{7}`, 7 glows purple, "repeats". [4] the white grid returns left; empty panel table with headings "leftover | bottoms | tops that work | pairs".
- **sol1-ones**: [0] chips 1, 2, 4, 5, 8, 10, 16, 20 pop with their columns outlined; under each chip its factors (1, 2, 2·2, 5, 2·2·2, 2·5, 2·2·2·2, 2·2·5). [1] the eight columns fill green bottom to top; row "none | 8 | 20 | 160", "8 × 20 = 160".
- **sol1-threes**: [0] chips "3", "6 = 2 × 3", "12 = 4 × 3", "15 = 5 × 3" (3s purple). [1] list 3, 6, 9, 12, 15, 18, matching rows lit; cells pop green in the four columns, the other cells turn light grey. [2] "4 × 6 = 24", table row.
- **sol1-rest**: [0] "7", "14 = 2 × 7", cells at tops 7 and 14, "2 × 2 = 4". [1] "9 = 3 × 3", "18 = 2 × 3 × 3", both 3s purple. [2] `\dfrac{3}{9} = \dfrac{1}{3} = 0.333…`: strike ONE 3 on the bottom, the other stays purple; cell (9, 3) flashes red then goes light grey. [3] tops 9 and 18, "2 × 2 = 4". [4] columns 11, 13, 17, 19 outlined, chips. [5] "2 × 11 = 22 > 20"; the single cells (11, 11), (13, 13), (17, 17), (19, 19) pop, "4 × 1 = 4".
- **sol1-answer**: [0] all 20 columns now coloured; table's bottoms column "8 + 4 + 2 + 2 + 4 = 20 ✓". [1] "160 + 24 + 4 + 4 + 4 = 196" term by term, badge D, chime at the end of the line.
- **sol2** (same coloured grid; the stoppers fade to pale green, the repeaters turn red): [0] recolour only, no count. [1] dim the eight full columns, "20 − 8 = 12 bottoms". [2] columns 3, 6, 12, 15: "20 − 6 = 14", "4 × 14 = 56". [3] columns 7, 14, 9, 18: "20 − 2 = 18", "4 × 18 = 72". [4] columns 11, 13, 17, 19: "20 − 1 = 19", "4 × 19 = 76". [5] "56 + 72 + 76 = 204". [6] "400 − 204 = 196 ✓". [7] two bars to one scale, "repeaters 204" and "stoppers 196", "204 − 196 = 8"; the intro's chips return with "repeaters!" lit. [8] two pills: "count stoppers → smaller numbers" / "count repeaters → check".
- **traps** (coloured grid left, one card at a time on the right, uncounted cells outlined red):
  [0] A: "8 × 20 = 160". [1] `\dfrac{3}{6} = \dfrac{1}{2} = 0.5`, the 3s struck, cell (6, 3) pulses. [2] B: "160 + 24 = 184", "missing 7, 9, 11, 13, 17, 19". [3] C: "160 + 24 + 4 = 188", "missing 9, 11, 13, 17, 19". [4] E: "160 + 24 + 4 + 4 + 8 = 200" with "8 = 4 × 2" under the 8 and chips 11, 13, 17, 19, then "2 × 11 = 22 > 20" struck in red.
- **variant**: card "1 ≤ m ≤ 12, 1 ≤ n ≤ 12: how many ordered pairs (m, n) make m/n a terminating decimal?" plus a fresh white 12 × 12 grid (pitch 60, x 110–830, y 90–810, same orientation).
- **try2**: pause card, card + white grid visible.
- **variant-sol**: [0] columns 1, 2, 4, 5, 8, 10 fill, "6 × 12 = 72". [1] columns 3, 6, 12 with tops 3, 6, 9, 12, "3 × 4 = 12". [2] cells (7, 7), (9, 9), (11, 11), "1 + 1 + 1 = 3". [3] "72 + 12 + 3 = 87", answer badge, chime at the end of the line.
- **recap**: [0] "n = (2s and 5s) × leftover", example "14 = 2 × 7". [1] pill "stops ⟺ top is a multiple of the leftover", with `\dfrac{7}{14}` ✓ and `\dfrac{6}{14}` ✗. If there is no leftover (leftover 1), every top is a multiple of it. [2] SignOff.

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook "Which / Ones / **End?**" (last word in red). Figure: the 20 × 20 grid without axis numbers, all white, plus one red "?" cell at (6, 3) enlarged about 4× with `\dfrac{3}{6}` in it. No 196, no green cells, no choices.
