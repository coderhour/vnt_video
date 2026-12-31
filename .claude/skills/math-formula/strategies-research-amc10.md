# AMC 10 Core Strategies: research notes (2026-12-31)

Which methods matter most on the AMC 10, for the planned series in `strategies.md`. Same approach as `strategies-research-amc8.md`, plus a reading pass.

## Method

1. **Tags.** LIVE by Po-Shen Loh concept index (252 concept pages; the per-problem lists filtered to `amc10`): all 1,350 AMC 10 problems, 2000 to 2026B.
   Windows: all / since 2015 (650) / since 2020 (400). About two tags a problem and mostly topics, so strategy counts are lower bounds.
2. **Reading pass.** 240 problems (#11–25 of the 16 contests 2020A–2026B; 2021C/D = the fall 2021 papers) with LIVE's solution: four Claude readers (60 problems each) named the
   0–2 *decisive* methods. One reader per problem, no second read, figures not in the input. Against the tags on the same problems (readers / tags / both):
   casework 41 / 45 / 33, bounding 27 / 20 / 14, symmetry 18 / 13 / 8, parity + remainders 21 / 23 / 15. Good for ranking, not for exact shares.
3. **Bank gap** = AMC 10 bank questions with no formula video that need the method (scan of 2026-11-19; not repeated).
4. **Books.** AoPS Intro and Intermediate Counting & Probability contents, AlphaStar AMC 10/12 curriculum (read from the PDFs).

## Results

| method | read: 240 hard problems | of those #18–25 | tags all / 2015+ / 2020+ | bank gap |
|---|---:|---:|---:|---:|
| Casework | 41 | 27 | 135 / 84 / 56 | 141 |
| Squeeze (bound, extreme, then check) | 27 | 15 | 94 / 50 / 33 | 29 |
| Parity and remainders | 21 | 13 | parity 44 / 24 / 18 | 55 |
| Turn it into a picture (14 reinterpret + 7 coordinates) | 21 | 13 | coordinates 59 / 40 / 22 | – |
| Symmetry | 18 | 12 | 42 / 25 / 14 | 44 |
| Draw the missing line (cut, extend, complete) | 17 | 11 | area decomposition 57 / 28 / 16 | – |
| Clever substitution | 12 | 6 | 23 / 12 / 7 | 50 |
| Count something easier (6 bijection + 5 overcounting) | 11 | 9 | bijection 10 / 6 / 2 | overcounting 29 |
| Count with restrictions | 10 | 7 | 28 / 18 / 13 | 35 |
| Patterns, small cases | 9 | 7 | 38 / 18 / 13 | 24 |
| States (first step) | 7 | 5 | recursion 26 / 14 / 9 | – |
| Pairing | 7 | 3 | 17 / 10 / 9 | – |
| Complement (formula video exists) | 7 | 4 | 19 / 10 / 4 | – |
| Factor and list factor pairs (SFFT formula video exists) | 9 | 5 | difference of squares 23 / 13 / 11 | – |
| Work backward | 4 | 2 | 20 / 8 / 5 | 17 |
| Answer choices | 4 | 2 | not tagged | – |
| Logic | 4 | 0 | 24 / 14 / 8 | 11 |
| Invariants, coloring | 3 | 2 | invariant + process 22 / 10 / 7 | 21 |
| Organized list | 1 | 0 | 24 / 11 / 7 | – |
| none: plain topic knowledge | 50 | 18 | | |

- 190 of the 240 have a decisive method. The ten chosen strategies cover 153 of them (81%).
- Methods the AMC 8 series already teaches appear in 118 of the 240; another 54 need only one of the six new ones.
- **Different from the AMC 8:** logic puzzles, estimation, organized lists and testing the choices fade. Auxiliary lines, pictures of equations and probability,
  substitution and one-to-one counting appear.
- **Casework is #1 on both contests**, and it sits late: 27 of 41 are #18–25. There it is nested or combined with symmetry or restrictions, which the AMC 8 video doesn't teach.
- Mean difficulty rating: #11 1386, #15 1627, #20 1947, #25 2347. Testing choices is rarely decisive, although 429 of the 650 problems since 2015 have five plain numbers as choices.
- **Books agree on the counting methods:** AoPS Intro has chapters or sections on casework, complementary, constructive counting, restrictions, symmetries and overcounting; Intermediate has 1-1 correspondences (4.4–4.6),
  recursion (10) and state diagrams / random walks (13.2). AlphaStar has Casework, Complementary Counting & Overcounting, Path Counting & Bijections, Counting with Recursion.
  They are counting courses: they don't support (or contradict) the geometry and algebra methods, which rest on the reading pass alone.
- Two prep reviews of the 2026 papers point the same way: casework made 10B #9, #16, #20 slow (Ace Academy); "coordinates, symmetry and invariants often provided the route" (CompeteMap).

## Model problems (shape only; never copy MAA text)

- Casework: 2025A#12, 2026B#16, 2024B#15, 2020B#17 · Squeeze: 2023A#16, 2024A#20, 2026A#25, 2020B#24 · Parity and remainders: 2024A#18, 2022A#19, 2020B#19
- Symmetry: 2020A#13, 2020B#16, 2021D#20, 2026B#25 · Missing line: 2021A#21, 2022B#20, 2023A#22, 2024A#14, 2025B#19
- Picture: 2023B#24, 2024B#14, 2025A#25, 2026B#15, 2025A#22 · Substitution: 2021B#15, 2022B#13, 2023B#22, 2026B#14
- Easier count: 2022A#24, 2026B#22, 2023B#16, 2026A#20 · Restrictions: 2022A#14, 2024B#20, 2025B#14, 2023A#20
- States: 2021A#23, 2025B#24, 2026B#19, 2021B#18 · Invariants: 2024B#16, 2020B#23

## Sources

- https://live.poshenloh.com/past-contests/concepts (+ `/<slug>`), https://live.poshenloh.com/past-contests/amc10/2026A/problem/20 (pattern for the 650 problem pages)
- https://www.exodusbooks.com/samples/aops/51888toc.pdf , https://www.exodusbooks.com/samples/aops/66784TOC.pdf
- https://alphastar.academy/wp-content/uploads/2025/05/Math-Curriculum-MC35F-1.pdf
- https://www.aceacademy.com/blog/2026-amc-10b-problems-answers , https://competemap.com/blog/maths-competitions/year-in-review-2026-amc-10-12-a-b-exam-analysis
