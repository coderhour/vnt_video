# Builder brief: 2026-12-22-odds-evens-never-clash

Question `amc_practice_amc10_mock_test_template:c4-108` (AMC 10, level 5, counting). Answer **D, 784** (= 28 x 28).
Contract: `narration.json` (60 lines) + `verify.py` (runs and asserts). Hook pattern: **surprise** (assigned; fits).
Title: "No Gap of 2 or 4: How Many Subsets? | AMC 10 Counting". **Thumb hook: "Think It's 3025?"** (3025 in red).

## Global rules
- Never show 784 (or highlight choice D) before sol1-build line 6. Never show 28 as a row total before sol1-build line 4
  (the f-table reaching 28 on line 3 is fine). Never show 13 in the variant before variant-sol line 4, nor 2197 before line 6.
- Never show the odd/even split before sol1-split line 4 (the hook, question and thumb use the plain 1..16 order).
- Tiles: rounded squares, number >= 48 px. Picked = green fill `#21c45d`; banned pair = red arc `#ef4343` with its gap label ("2" / "4") and an X.
- One shared helper: `SeatRow({n, picks, labels})`; f-table panel on the right (x 1300-1860) listing f(0)..f(8) as rows that appear on the line they are said.
- Stage above y ~ 860.

## Figure coordinates
- Full row 1..16: 16 tiles 92 px + 14 px gap, x from 112 to 1798, y = 330 (one row).
- Split: odd row 1,3,...,15 at y = 300, even row 2,4,...,16 at y = 520; 8 tiles of 120 px + 24 px gap, x from 384 to 1536 (centered).
  Tiles slide from the single row into the two rows (each tile keeps its number; odds go up, evens go down).
- Seat labels "seat 1..8" (36 px grey OK as a label, but the numbers inside tiles stay >= 48 px) under the odd row in sol1-seats.

## Scenes
- **intro** (0:00, figure from frame 0): row 1..16. L1: big "2^16 = 65,536 subsets" counter; a quick flurry of sample subsets
  getting red X's (e.g. {3,5}: arc "2"; {6,10}: arc "4"). Do NOT show any survivor count. L2: the row just glows; no split yet.
- **question**: question card with the 5 choices as chips (A 28, B 56, C 729, D 784, E 3025), row 1..16 above it. L1-L2 read it;
  L2 highlights "differ by 2" and "differ by 4". L3 chips pop in order. L4 name line.
- **asked**: L1 any subset of the row, e.g. picks {1, 4, 10, 15} green (legal: diffs 3, 9, 14, 6, 11, 5). L2 red arcs 5-7 (gap 2) and 9-13 (gap 4) with X;
  green arcs 1-4 "3 OK" and 4-10 "6 OK". L3 goal pill "count allowed picks (empty set too)".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-split**: L1 "2 and 4: both even" (Tex). L2 small examples: 3 & 7 (odd, odd), 6 & 8 (even, even): even gap keeps the type.
  L3 "odd - even = odd gap: never 2 or 4". L4 tiles slide into the odd row / even row (the one strong motion beat of the split).
  L5 a divider line between rows with labels "job 1" / "job 2".
- **sol1-seats**: odd row only (even row fades to 30%). L1 red arc 5-7 over neighboring tiles, label "gap 2 = next door".
  L2 red arc 5-9, label "gap 4 = one seat between". L3 example legal pick seats 1, 4, 8 (numbers 1, 7, 15) with two empty seats shaded
  between 1 and 4. L4 Tex "f(n) = ways for a row of n seats" in the right panel.
- **sol1-small**: right panel rows appear: f(0) = 1 (empty row drawn as a dashed box), f(1) = 2 (seat empty / picked),
  f(2) = 3 (three mini rows: none, first, second), f(3) = 4 (none + each single seat). Show the mini rows on the left, each a tiny SeatRow.
- **sol1-rule**: a generic row of n seats (draw 7 seats with "..." in the middle). L1 last seat empty -> bracket "n - 1 seats".
  L2 last seat green, the 2 seats before it grey-locked. L3 bracket "n - 3 seats" over the rest. L4 Tex `f(n)=f(n-1)+f(n-3)` boxed.
- **sol1-build**: right panel keeps filling: L1 f(4) = 4 + 2 = 6 (arrows from f(3) and f(1)); L2 f(5) = 6 + 3 = 9, f(6) = 9 + 4 = 13;
  L3 f(7) = 13 + 6 = 19, f(8) = 19 + 9 = 28. Each new row shows its two summands (f(n-1) and f(n-3), the lookup skips 2 rows).
  L4 "odd row: 28", "even row: 28" tags on each row. L5 lines from odd to even (or a 28 x 28 grid hint). L6 Tex `28 \times 28 = 784`, answer chip D with chime at END of line.
- **sol2**: odd row of 8 seats. L2 "0 picks: 1", "1 pick: 8". L3 example picks seats 2 and 6; seats 3 and 4 (the two spacers right after the first pick) lift out.
  L4 6 seats remain, picks at 2 and 4; reverse animation re-inserts the spacers. L5 `\binom{6}{2}=15`.
  L6 three picks seats 1, 4, 7 -> remove 4 spacers (2 after each of the first two picks) -> 4 seats, picks 1, 2, 3; `\binom{4}{3}=4`.
  L7 four picks: 6 spacers out of 8 seats leaves 2 seats < 4 picks, red X. L8 `1 + 8 + 15 + 4 = 28` with check mark.
  L9 small card: "short row -> count by size; long row -> f(n) rule".
- **traps** (red cards, each with its sum): A `28` "one row only" (even row greyed). B `28 + 28 = 56` "added, but both rows are chosen together: multiply".
  C `27 \times 27 = 729` with "28 - 1 = 27: empty pick dropped" (L3 shows 27 x 27, L4 shows 28 - 1). E `55 \times 55 = 3025`;
  L6 shows the neighbor-only row counts 1, 2, 3, 5, 8, 13, 21, 34, 55 (rule f(n-1) + f(n-2)) and the gap-4 arc in grey with "forgot".
- **variant**: card "1 to 18, no two differ by 3 or by 6. How many subsets (empty set too)?" with row 1..18.
- **try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
- **variant-sol**: L1 "3 and 6: multiples of 3". L2 tiles slide into 3 rows by remainder: [1,4,7,10,13,16], [2,5,8,11,14,17], [3,6,9,12,15,18].
  L3 red arcs in row 1: 4-7 "gap 3 = next door", 4-10 "gap 6 = one seat between". L4 "f(6) = 13" from the table (each row tagged 13).
  L5 `13 \times 13 \times 13`. L6 `= 2197` with check.
- **recap**: key-idea card: "Banned gaps all multiples of one number -> split by remainders -> count one row, multiply."
  L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook "Think It's 3025?" at 96 px, "3025" in red.
- Figure: 16 tiles in two rows of 8 in plain order (1-8 on top, 9-16 below; NOT odd/even rows), large.
  Green picks {1, 4, 10, 15}; red arc 4 -> 6 labeled "2" with X, red arc 10 -> 14 labeled "4" with X (6 and 14 outlined red, not filled).
- No answer, no 784, no choices row.
