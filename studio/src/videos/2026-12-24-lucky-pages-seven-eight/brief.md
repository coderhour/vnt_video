# Build brief: 2026-12-24-lucky-pages-seven-eight

Question `amc_practice_amc8_counting_template:c1-175` (AMC 8, Level 4). **Answer: 108 (index 2, choice C).** Variant answer: 102 (pages 1 to 200, a 5, 6 or 7).
Parent: NEAR 2026-11-19-pages-sevens-vs-zeros (same book setting, different question: only stock lines borrowed; new scenes).

Prompt (verbatim): "A book has pages numbered from \(1\) to \(300\). A page is lucky if its number has a \(7\) or an \(8\) (or both) among its digits. How many pages are lucky?"
Choices A-E, in order: 96, 100, 108, 116, 120.

## Global rules
- Card with the full question and the A-E choice row on screen from `question`; chip "AMC 8-style". Line numbers are 1-based in each scene (`at()` is 0-indexed).
- Numbers at least 48 px, KaTeX rows at least 56 px. Teal #0cc281 main, violet #7b61ff second, red #ef4343 traps, green #21c45d correct.
- New numbers appear with the line that says them. Pause cards: `<Countdown seconds={5}>`. Trap scene: one red card per line. Sign-off: `<SignOff>` on the last recap line.
- No measured figure, so nothing can be used as a ruler.

## Scenes
- intro: a closed book, "300 pages" tag. Nothing highlighted.
- question / asked: question card; then four page tiles: 17 (lucky, the 7 teal), 280 (lucky, the 8 teal), 123 (plain), 78 (one page, both digits teal, "1 page").
- sol1-grid: a 10 by 10 grid of endings 00-99, rows = tens digit, columns = ones digit. L1 grid appears, L2 row and column labels. L3 rows 70-79 and 80-89 fill teal, "20". L4 columns 7 and 8 fill violet, "20". L5 the four crossing cells 77, 78, 87, 88 pulse amber. L6 "20 + 20 - 4 = 36".
- sol1-three: L1 three small copies of the grid labelled 0-99, 100-199, 200-299 (label the first "page 0 to 99"). L2 cell 00 of the first copy greyed. L3 loose tile 300, plain. L4 "3 × 36 =" with an empty box. L5 the box fills 108, choice C gets the check.
- sol2-dodge: three digit slots. L2 digits 0-9 with 7 and 8 crossed out, "8 left". L3 "005" and range 000-299. L4 slot counts 3, 8, 8. L5 "3 × 8 × 8 = 192".
- sol2-ends: L1 tile 0 leaves, tile 300 joins, 192 stays. L2 "300 - 192 = 108". L3 "Use it when" chip.
- traps: E "3 × 40 = 120" (crossings counted twice); D "120 - 4 = 116" (fixed for pages 1 to 100 only); A "120 - 12 - 12 = 96" (all 12 double pages removed twice); B "300 - 200 = 100", but there are 192 unlucky pages (no natural slip, just shown not to fit).
- variant / try2: card with the variant question only. variant-answer: slots 2, 7, 7; "2 × 7 × 7 = 98"; 0 leaves, 200 joins; "200 - 98 =" empty box, 102 only on L5.
- recap: key-idea card "Unwanted ones easier? Count them and subtract."

## Not on screen before
36 before sol1-grid L6; 108 (except the choice row) before sol1-three L5; the grid before sol1-grid; 192 before sol2-dodge L5; 98 before variant-answer L2; 102 before variant-answer L5.

## Thumb
Chip "AMC 8 Practice"; hook "Lucky or Not?" with an open book showing pages 78 and 79 (even page on the left), otherwise blank (no counts, no grid). No answer, no choice row.
Title: 300 Pages: How Many Have a 7 or an 8? | AMC 8 Counting

## As built (Composition.tsx)
- intro: closed green book with "?", "300 pages" chip. question: card + choices + small closed book that shows "7 8" when spoken; "AMC 8-style" chip.
- asked: compact question card, choice row, four page tiles (17, 280, 123, 78) with "lucky / not lucky / 1 page" labels.
- sol1-grid: L1 "00 ... 99" tiles; grid appears L2; the four crossing cells turn amber one by one as 77, 78, 87, 88 are named (rows teal, columns violet, overlap striped before). sol1-three: three small grids (36 lucky cells each), 00 greyed, loose tile 300, "3 × 36 = [box]", box fills 108, choice C wins.
- sol2-dodge: digit row 0-9 (7, 8 struck), "8 left"; 005 and 000 to 299; three digit slots with 3, 8, 8; "3 × 8 × 8 = 192". sol2-ends: 0 struck, 300 joins, "192 unlucky"; "300 − 192 = 108"; Venn for "use it when".
- traps: four red cards (E, D, A, B) each with its equation and reason; wrong chips get ✕ at the end of their line.
- variant-answer: digit row with 5, 6, 7 struck, slots 2, 7, 7, "2 × 7 × 7 = 98", 0 struck / 200 joins, "200 − 98 = [box]", box fills 102.
- recap: key-idea card with "count the unwanted → subtract"; then an open book at pages 6 and 7 and the sign-off on "Happy page hunting!".
