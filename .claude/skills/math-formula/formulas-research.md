# Core Formulas for AMC 8 and AMC 10: research report

Researched 2026-11-11 for the "Core Formula" video series (one formula per video: define, prove, examples from basic to advanced, summary).

## 0. Scope, evidence and how to read the tables

**What each contest covers (official and near-official statements)**
- **AMC 8.** Every official MAA solutions pamphlet opens by saying the problems "can be solved using material normally associated with the mathematics curriculum for students in eighth grade or below" (MAA AMC 8 Solutions Pamphlet 2014, primary source, in the compilation linked in Sources). School and prep pages that restate the MAA's topic list (e.g. OSSM) give: counting and probability, estimation, proportional reasoning, elementary geometry *including the Pythagorean Theorem*, spatial visualization, everyday applications, and reading graphs.
- **AMC 10.** Covers high-school math through grade 10. Prep guides quoting the MAA wording say: "elementary algebra, basic geometry, including the Pythagorean Theorem and area and volume formulas, elementary number theory, and elementary probability. **Trigonometry, advanced algebra, and advanced geometry are excluded**" (Aralia). The AMC 12 adds trigonometry, logs and complex numbers, and neither contest has calculus (Holden Mui's MIT handout marks logs, complex numbers and trig "AMC 12 only").

**Three kinds of evidence (labeled in every row)**
- **[L] = Po-Shen Loh's LIVE past-contest concept tags** (live.poshenloh.com/past-contests/concepts). These are hand-tagged lists of every AMC 8 / 10 / 12 / AIME problem that uses each concept. The counts below are "number of tagged problems in their archive" (AMC 8 from the 1980s, AMC 10 from 2000, to 2026 for AMC 8 and to 2025 for AMC 10). This is the best frequency source I found. **Caveat:** AMC 10 and AMC 12 share many problems, and shared problems seem to be listed mostly under AMC 12 (e.g. *quadratic*: AMC 10 has 33 and AMC 12 has 164). So the AMC 10 counts are probably **undercounts**. Use them to compare concepts, not as absolute numbers.
- **[C] = my keyword tally of the official MAA solution pamphlets.** I took the text of the official solutions and checked each cited problem's solution by hand to confirm the formula is actually used.
  - AMC 8 corpus: 324 problems from 1999–2008, 2014, 2016 and 2017. 2015 was image-only, and 2009–2013 and 2018+ could not be parsed.
  - AMC 10 corpus: 649 problems from 2000, 2001, 2002A/B–2009A/B, 2012B, 2013B, 2014A/B, 2017A/B and 2018A/B.
  - A count means "problems whose official solution text matches the keyword". It is noisy and undercounts, because solutions rarely name a theorem.
- **[T] = Think Academy per-problem labels** (2024 AMC 8 answer table) and per-exam topic shares. These are a prep company's own classification and are given as stated.
- **[A] = AlphaStar Academy curriculum (MC20F)**, which pairs each topic with a real past AMC problem.

**Topic-share context (as stated by Think Academy, not verified):**
- 2024 AMC 8: Geometry 7, Prob/Stats 6, Number & Operation 4, Word problems 3, Combinatorics 3, Algebra 1, Number theory 1. "5 of 7 geometry problems were area."
- 2025 AMC 8: Geometry 36%, Word problems 24%, Number theory 20%, Counting/Prob/Stats 12%, Combinatorics 8%.
- 2022 AMC 10A: Algebra 36%, Geometry 32%, Combinatorics 20%, Number theory 12%.
- 2022 AMC 10B: Algebra 44%, Combinatorics 24%, Geometry 16%, Number theory 16%.
- 2024 AMC 10: Algebra 42%, NT 22%, C&P 20%, Geometry 16%. Algebra + Geometry ≈ 60% across 2020–24, and NT is rising since 2022.

Problem references are written `AMC 8 2005 #7` or `AMC 10 2014A #13`. AMC 10 problems from 2000 and 2001 have no A/B. "2021 Spring/Fall" means the two 2021 sittings.

---

## 1A. AMC 8 Core Formulas (ranked by exam value)

The table is grouped by category: arithmetic/word problems, then geometry, algebra, counting and number theory. Within each block the rows run roughly by frequency, and the [L]/[C] numbers in each row are the raw frequency. The everyday formulas (percent, ratio, mean, rate) beat the named theorems by a wide margin on the AMC 8.

**Top 10 by [L] AMC 8 count:**

| Formula | [L] AMC 8 count |
|---|---|
| Percent | 76 |
| Mean | 55 |
| Ratio | 54 |
| Basic probability | 35 |
| Modular / remainders | 33 |
| Rate × time | 31 |
| Divisibility | 29 |
| Pythagorean theorem | 26 |
| Triangle area | 26 |
| Arithmetic sequences | 26 |

Circle area (24) and area ratios (22) come next.

| # | Formula | Statement | Cat. | Why it matters (evidence) | Kid-friendly proof idea | Past problems that use it |
|---|---|---|---|---|---|---|
| 1 | Percent and percent change | $\text{part}=\tfrac{p}{100}\cdot\text{whole}$; new $=\text{old}\,(1\pm\tfrac{p}{100})$; successive changes multiply | Alg | **[L] 76 AMC 8 problems, the most-tagged formula concept on the AMC 8**. [C] 23 hits. | "Percent" = "per 100": shade p squares of a 10×10 grid. A 20% rise then 20% drop is ×1.2×0.8 = 0.96, shown as rectangle areas. | [L] AMC 8 2022 #21, 2020 #15, 2020 #5, 2026 #4 |
| 2 | Ratio and proportion | $a:b=ka:kb$; if $a:b=m:n$ then $a=\tfrac{m}{m+n}\cdot\text{total}$ | Alg | [L] 54 AMC 8. [T] 2024 #9 ("continued ratio") and #21 ("proportion"). | Tape/bar model: split the total into m+n equal blocks. | [C] AMC 8 2016 #12 (girls:boys on a trip); [L] 2024 #9, 2024 #21, 2023 #13 |
| 3 | Mean ⇄ sum | $\text{sum}=\text{mean}\times\text{count}$; a new value changes the mean by (value − old mean)/new count | Stats | [L] mean 55 AMC 8, median 53 overall. [C] 21 hits. | "Level the towers": move blocks so every stack is the same height. | [C] AMC 8 2016 #19 (25 consecutive even integers with sum 10000, so mean 400), 2004 #11; [L] 2025 #14, 2020 #20 |
| 4 | Distance = rate × time | $d=rt$; average speed $=\tfrac{\text{total }d}{\text{total }t}$ (not the average of the speeds) | Alg | [L] 31 AMC 8, 28 AMC 10. [C] 11 hits; the 2001 #5 solution literally says "use the formula d = rt". | A d-t table / number line: 3 mph for 2 h is three 1-mile steps, twice. | [C] AMC 8 2001 #5, 2014 #17 (walk 1 mi at 3 mph); [L] 2026 #19, 2025 #19, 2023 #15 |
| 5 | Pythagorean theorem (+ triples 3-4-5, 5-12-13, 8-15-17, 7-24-25) | $a^2+b^2=c^2$ | Geo | Named in MAA's own AMC 8 *and* AMC 10 scope statements. [L] 26 AMC 8, 57 AMC 10, 197 overall. [C] 10 AMC 8 hits (30 AMC 10). AlphaStar, Think Academy and Mui all list it. | Rearrangement proof: four copies of the right triangle in a (a+b) square leave a c² hole, or an a² + b² hole. | [C] AMC 8 2005 #7 (Bill walks ½ S, ¾ E, ½ S), 1999 #14, 2014 #14 (DE = 13), 2016 #25 (8-15-17); [L] 2025 #12, 2020 #18 |
| 6 | Triangle area and "subtract from the box" | $A=\tfrac12 bh$; any polygon = surrounding rectangle − corner triangles | Geo | [L] triangle-area 26 AMC 8; area-decomposition 143 overall. [T] 2024: 5 of 7 geometry problems were area (#3, #11 "area in coordinate plane"). | Cut a rectangle along its diagonal; two equal halves. | [C] AMC 8 2004 #14 (subtract regions from a 10×10 square), 2004 #24, 2014 #14; [L] 2024 #11, 2019 #21 |
| 7 | Circle: area and circumference | $A=\pi r^2$, $C=2\pi r=\pi d$; annulus $\pi(R^2-r^2)$ | Geo | [L] circle-area 24 AMC 8, circumference 8. [C] 13 hits. [T] 2024 #18 and #22 are both annulus problems. | Pizza proof: cut into thin slices and line them up into a near-rectangle $\pi r\times r$. | [C] AMC 8 2006 #7, 2007 #16, 2005 #23; [T] 2024 #18, 2024 #22; [L] 2025 #12, 2023 #12 |
| 8 | Arcs and sectors | arc $=\tfrac{\theta}{360}\cdot2\pi r$, sector $=\tfrac{\theta}{360}\cdot\pi r^2$ | Geo | [L] 4 AMC 8 but 27 AMC 10 (a bridge formula). | A sector is just a fraction of the pizza. | [C] AMC 8 2008 #18 (quarter-circle path), 2014 #20 (quarter-circles); [L] 2024 #18, 2017 #25 |
| 9 | Angle sums | triangle 180°; n-gon interior sum $(n-2)\cdot180°$; exterior sum 360°; regular interior $\tfrac{(n-2)180°}{n}$ | Geo | [L] angle-sum 6 AMC 8, regular-polygon 4 AMC 8 / 25 AMC 10. On the Think Academy and AlphaStar lists. | Tear the 3 corners off a paper triangle to form a straight line; split an n-gon into n−2 triangles from one vertex. | [C] AMC 8 2017 #6 (angles 3:3:4), 2000 #24; [L] 2015 #2, 2012 #23 |
| 10 | Trapezoid (and parallelogram) area | $A=\tfrac12(b_1+b_2)h$; parallelogram $bh$ | Geo | [L] trapezoid 9 AMC 8, 13 AMC 10. [C] 9 AMC 8 hits. | Two copies of the trapezoid, one flipped, make a parallelogram with base $b_1+b_2$. | [C] AMC 8 2003 #21 (drop altitudes, then Pythagorean); [L] 2026 #23, 2025 #24, 2008 #4 |
| 11 | Similar triangles and scale factor | sides ×k ⇒ areas ×k², volumes ×k³ | Geo | [L] similarity 10 AMC 8 (46 AMC 10), area-ratio 22 AMC 8. | Shrink a photo: every length halves, so area quarters. Count the 4 small triangles inside a big one. | [C] AMC 8 2016 #22 ("batwing": CBH ~ EFH); [L] 2025 #18, 2023 #24, 2018 #22 |
| 12 | Volume of prisms and cylinders | $V=Bh$: box $lwh$, cylinder $\pi r^2h$; cube $s^3$ | Geo | [L] 13 AMC 8, 30 AMC 10. [C] 5 hits. | Stack identical base-shaped layers h high. | [C] AMC 8 2006 #21 (aquarium, lwh), 2008 #21 (bologna cylinder); [A] 2019 #9 (cat-food cans) |
| 13 | Arithmetic sequences and Gauss sum | $a_n=a_1+(n-1)d$; $S=\tfrac{n(a_1+a_n)}{2}$; $1+\dots+n=\tfrac{n(n+1)}{2}$ | Alg | [L] 26 AMC 8, 37 AMC 10. [T] 2024 #4 "sequence". | Write the sum forwards and backwards; each column adds to $a_1+a_n$. Or stack two staircases into a rectangle. | [C] AMC 8 2005 #12 (Big Al's bananas, +6 a day); [L] 2026 #18, 2025 #9, 2024 #10, 2023 #25 |
| 14 | Multiplication (counting) principle | independent stages: $m\cdot n\cdot\ldots$ ways | C&P | [L] 17 AMC 8, 22 AMC 10. [T] 2024 #25 "addition & multiplication principle". | Tree diagram: every branch splits into the same number of branches. | [C] AMC 8 2001 #14 (meat × veg × dessert), 2008 #19 (8 × 7 ordered pairs); [L] 2023 #23, 2018 #19 |
| 15 | Combinations | $\binom{n}{k}=\tfrac{n!}{k!(n-k)!}$; pairs $\binom n2=\tfrac{n(n-1)}2$ (handshakes) | C&P | [L] 12 AMC 8, 34 AMC 10. | Order first ($n\cdot(n-1)$), then divide by the orders that look the same (2!). | [C] AMC 8 2005 #21 (triangles from 2 rows of dots); [L] 2025 #25, 2020 #7, 2017 #10 |
| 16 | Probability and the complement | $P=\tfrac{\text{favorable}}{\text{total}}$; $P(\text{not }A)=1-P(A)$; independent: multiply | C&P | [L] basic-probability 35 AMC 8 (51 AMC 10); complementary-counting 11 AMC 8. [T] 2024 #25 solved by complement. | Spinner or grid of equally likely outcomes; shade the "yes" cells. | [C] AMC 8 2014 #12 (matching 3 celebrities, 1/6), 2016 #21 (chips, 10 outcomes); [T]/[L] 2024 #25 |
| 17 | Inclusion–exclusion | $\lvert A\cup B\rvert=\lvert A\rvert+\lvert B\rvert-\lvert A\cap B\rvert$ (3 sets: + triple) | C&P | [L] 17 AMC 8 (more than AMC 10's 12). [T] 2024 #19 and #24 both labeled inclusion-exclusion. | Venn diagram: the overlap gets counted twice, so subtract it once. | [C] AMC 8 1999 #9 (flower beds); [L] 2025 #10, 2024 #19, 2024 #24, 2017 #24 |
| 18 | Divisibility rules | 3/9: digit sum; 4: last 2 digits; 8: last 3; 11: alternating sum; 2, 5, 10: last digit | NT | [L] divisibility 29 AMC 8. [T] 2024 #5 "divisibility". Think Academy says recent NT is "mostly divisibility, remainders, place value". | $10\equiv1 \pmod 9$: 10 = 9 + 1, so each digit "leaves itself" as remainder. | [C] AMC 8 2016 #24 (PQRST, using 4, 5, 3); [A] 2018 #7 (2018U divisible by 9); [L] 2025 #6, 2024 #16 |
| 19 | Prime factorization, GCD and LCM | $\gcd(a,b)\cdot\operatorname{lcm}(a,b)=ab$; take min / max exponents | NT | [L] prime-factorization 16, LCM 16, GCD 5 AMC 8. | Factor trees; Venn diagram of prime factors (overlap = GCD, union = LCM). | [C] AMC 8 2003 #19 (LCM of 15, 20, 25), 2006 #16 (reading rates via LCM), 2016 #9; [A] 2013 #10 (lcm/gcf of 180 and 594), 2011 #17 |
| 20 | Units digits and remainders (cycles) | last digit of $a^n$ repeats with period ≤ 4; remainders add and multiply | NT | [L] units-digit 10, modular-arithmetic 33 AMC 8. [T] 2024 #1 "find one's digit". | Make the table of $7^1, 7^2, \ldots$ last digits: 7, 9, 3, 1, 7, … | [C] AMC 8 2000 #14 (units digit of $19^{19}+99^{99}$), 1999 #24 ($1999^{2000}$ mod 5); [L] 2024 #1, 2022 #17 |
| 21 | Difference of squares | $a^2-b^2=(a-b)(a+b)$ | Alg/NT | [L] 5 AMC 8, 21 AMC 10 (a bridge formula). | Cut a b×b corner out of an a×a square and slide the strip into an (a−b)×(a+b) rectangle. | [C] AMC 8 2016 #15 ($13^4-11^4$); [L] 2025 #23, 2019 #20, 2019 #22 |
| 22 | Number of divisors | $n=p^a q^b\cdots\Rightarrow d(n)=(a+1)(b+1)\cdots$ | NT | [L] factor-counting 5 AMC 8, 16 AMC 10. On the AlphaStar AMC 8 curriculum. | Build each divisor by choosing an exponent of each prime: a multiplication-principle tree. | [L] AMC 8 2025 #22, 2020 #17, 2018 #18 |

**Rarely needed on the AMC 8 (don't spend early videos on these):**
- Special right triangles: [L] only 1 AMC 8 problem (2024 #24), but 29 on AMC 10.
- Distance formula: 1.
- Pick's theorem: 1 problem in the whole archive, though the [C] 2002 #15 solution mentions it as an optional shortcut.
- Quadratics: 3.
- Stars and bars: 3 (2019 #25, 2018 #23).
- Expected value: 0.

---

## 1B. AMC 10 Core Formulas (ranked by exam value)

**Carry-overs from the AMC 8 that stay heavy on the AMC 10.** Re-use those videos and add harder examples. [L] AMC 10 counts:

| AMC 8 formula | [L] AMC 10 count |
|---|---|
| Divisibility | 58 |
| Pythagorean theorem | 57 |
| Modular arithmetic / remainders | 55 |
| Basic probability | 51 |
| Mean | 50 |
| Similar triangles | 46 |
| Percent | 45 |
| Prime factorization | 44 |
| Triangle area | 43 |
| Arithmetic sequences | 37 |
| Area ratios | 35 |
| Combinations | 34 |
| Circle area | 32 |
| Volume | 30 |

The **step-up formulas** below are new or much more frequent on the AMC 10. They are grouped geometry → algebra → counting → number theory → misc and run roughly by frequency within each block, with raw counts in each row.

**Top 10 step-ups by [L] AMC 10 count:**

| Formula | [L] AMC 10 count |
|---|---|
| Modular arithmetic (deepened carry-over) | 55 |
| Area ratio | 35 |
| Equilateral triangle | 34 |
| Combinations | 34 |
| Quadratic | 33 |
| Special right triangles | 29 |
| Sectors | 27 |
| Summation | 24 |
| Difference of squares | 21 |
| Recursion | 21 |

Geometric series and geometric probability come next (18 and 17), then Vieta, number of divisors, and GCD/LCM (17, 16, 13–15).

| # | Formula | Statement | Cat. | Why it matters (evidence) | Kid-friendly proof idea | Past problems that use it |
|---|---|---|---|---|---|---|
| 1 | Special right triangles | 45-45-90: $1:1:\sqrt2$; 30-60-90: $1:\sqrt3:2$ | Geo | **[L] 29 AMC 10 vs 1 AMC 8**, the biggest jump of any geometry formula. [C] 19 AMC 10 hits. Listed by Mui and AlphaStar. | Half a square (cut on the diagonal); half an equilateral triangle (cut by an altitude), then Pythagorean. | [C] AMC 10 2014A #13 (120° → two 30-60-90s), 2014B #13; [L] 2024A #22, 2024A #14, 2022A #5 |
| 2 | Equilateral triangle | $h=\tfrac{\sqrt3}{2}s$, $A=\tfrac{\sqrt3}{4}s^2$ | Geo | [L] equilateral-triangle 34 AMC 10. [C] 18 hits. | Follows from #1: base s, height $\tfrac{\sqrt3}{2}s$, ½bh. | [C] AMC 10 2012B #16 (three circles' centers form a side-4 equilateral triangle); [L] 2025A #6, 2019B #8, 2019A #16 |
| 3 | Sectors, arcs and "triangle ± sector" regions | as AMC 8 #8, used with #1/#2 | Geo | [L] sector 27 AMC 10 (vs 4 AMC 8). [C] 19 hits. | Fraction of the circle; lens/segment = sector − triangle. | [C] AMC 10 2008A #17 (rectangles + three 120° sectors), 2006B #19 (30° sector − triangles), 2012B #16; [L] 2024A #14, 2019B #20 |
| 4 | Similarity ratios for area and volume | lengths k ⇒ areas k², volumes k³ | Geo | [L] area-ratio 35 AMC 10, power-scaling 6, similarity 46. | Tile a triangle scaled by 2 with 4 copies, and a cube scaled by 2 with 8 copies. | [C] AMC 10 2017B #22 (areas "related as AB² is to AE²"), 2002A #7 (arcs → circumference ratio → area ratio); [L] 2025B #12, 2024A #16 |
| 5 | Quadratic formula / discriminant | $x=\tfrac{-b\pm\sqrt{b^2-4ac}}{2a}$; one root ⇔ $b^2-4ac=0$ | Alg | [L] quadratic 33 AMC 10 (AMC 12 164: shared problems). [C] 4 named uses, many more by factoring. | Completing the square with algebra tiles: $x^2+bx$ plus the missing $(b/2)^2$ corner makes a square. | [C] AMC 10 2005A #10 (one solution ⇒ discriminant 0), 2013B #19 (discriminant + arithmetic sequence), 2008B #9 |
| 6 | Vieta's formulas | $ax^2+bx+c$: $r+s=-\tfrac ba$, $rs=\tfrac ca$ | Alg | [L] 17 AMC 10, 0 AMC 8. On Mui, Brilliant and Compete Math (§1.2). | Expand $a(x-r)(x-s)$ and match the coefficients. | [C] AMC 10 2003A #18 (sum of reciprocals of roots = (r+s)/rs), 2008B #9 (alt. solution: sum of solutions); [L] 2000 #24, 2022B #7, 2023A #11 |
| 7 | Factoring identities | $a^2-b^2$, $(a\pm b)^2$, $a^3\pm b^3=(a\pm b)(a^2\mp ab+b^2)$ | Alg | [L] difference-of-squares 21 AMC 10, factoring 163 overall, sum/difference of cubes 21 overall. | Area pictures for squares; volume blocks for cubes. | [C] AMC 10 2005A #24 ($48=p^2-q^2=(p+q)(p-q)$), 2006B #2; [L] 2024A #15, 2023A #23 |
| 8 | Simon's Favorite Factoring Trick | $xy+ax+by+ab=(x+b)(y+a)$ | Alg/NT | [L] 8 AMC 10, 0 AMC 8. AlphaStar and Scribd handouts list it as a core technique. | Rectangle with sides x+b and y+a, split into 4 regions. | [C] AMC 10 2000 #20 ($AMC+AM+MC+CA=(A+1)(M+1)(C+1)-\ldots$); [L] 2018B #23, 2015A #23, 2021 Spring B #11 |
| 9 | Sum formulas | $\sum k=\tfrac{n(n+1)}2$, $\sum k^2=\tfrac{n(n+1)(2n+1)}6$, $\sum k^3=\left(\tfrac{n(n+1)}2\right)^2$; sum of first n odds $=n^2$ | Alg | [L] summation 24 AMC 10, triangular-number 14 AMC 10, squares 12 overall. On Mui and AlphaStar. | Staircase doubling; odd numbers as L-shapes building a square; cubes as a square of the triangle number. | [C] AMC 10 2005A #21, 2018B #8 (staircase toothpicks), 2013B #13; [L] 2019A #23, 2016A #9 |
| 10 | Geometric sequences and series | $a_n=ar^{n-1}$; $S_n=a\tfrac{r^n-1}{r-1}$; $S_\infty=\tfrac a{1-r}$ ($\lvert r\rvert<1$) | Alg | [L] 18 AMC 10. On Mui and Brilliant. | Multiply S by r, shift, subtract: everything cancels except the ends. A ½ + ¼ + … square picture. | [C] AMC 10 2004A #18 (arithmetic → geometric progression); [L] 2025A #11, 2024A #19, 2022A #20 |
| 11 | Telescoping | $\tfrac1{k(k+1)}=\tfrac1k-\tfrac1{k+1}$; products $\tfrac{2}{1}\cdot\tfrac32\cdots$ cancel | Alg | [L] 7 AMC 10, 7 AMC 8. | Dominoes: each tile's right half cancels the next tile's left half. | [C] AMC 10 2008A #5 (product cancels to 2008/4); [L] 2022B #9, 2021 Spring A #10 |
| 12 | Combinations / Pascal / committees | $\binom nk=\binom n{n-k}$, $\binom nk=\binom{n-1}{k-1}+\binom{n-1}k$; lattice paths $\binom{a+b}{a}$ | C&P | [L] combinations 34 AMC 10. [C] "choose" 20 hits. | Paths on a grid: each path is a word of R's and U's. | [C] AMC 10 2017A #23 ($\binom{25}3$ minus collinear triples); [L] 2024B #12, 2024A #9 |
| 13 | Arrangements with repeats | $\tfrac{n!}{a!\,b!\,\cdots}$ (letters of BANANA) | C&P | [L] permutations 13 AMC 10, multiset-permutations 23 overall. Listed on the AMC 8 Master Prep sheet. | Label the repeats to make them distinct, then divide out the swaps you can't see. | [C] AMC 10 2018A #11 (orderings of 7 dice outcomes), 2014A #17 (permutations of dice triples); [L] 2024A #6, 2018B #18 |
| 14 | Complementary counting | $\#\text{good}=\#\text{all}-\#\text{bad}$ | C&P | [L] 14 AMC 10. The xhx AMC 10 notes: "Count complement, then subtract." | Count the shaded cells by counting the unshaded ones. | [C] AMC 10 2017B #16 ("easier to count the complementary set"), 2017A #23; [L] 2022B #18, 2022A #22 |
| 15 | Inclusion–exclusion (3 sets) | $\lvert A\cup B\cup C\rvert=\sum\lvert A\rvert-\sum\lvert A\cap B\rvert+\lvert A\cap B\cap C\rvert$ | C&P | [L] 12 AMC 10. | 3-circle Venn; track how many times each region is counted. | [C] AMC 10 2017A #19 (seating with "next to" sets X, Y, Z), 2017B #13; [L] 2019A #11 |
| 16 | Stars and bars | nonnegative solutions of $x_1+\dots+x_k=n$: $\binom{n+k-1}{k-1}$ | C&P | [L] 5 AMC 10 + 3 AMC 8 (low but "signature"). On Brilliant, the xhx notes and Achievable. | Line up n stars and k−1 bars; each arrangement is one distribution. | [L] AMC 10 2018A #11, 2016A #20, 2003A #21, 2025B #22 (AoPS wiki has a stars-and-bars solution to 2003A #21) |
| 17 | Expected value | $E=\sum x\,P(x)$; linearity $E[X+Y]=E[X]+E[Y]$ | C&P | [L] 6 AMC 10, 0 AMC 8. On Mui and Brilliant. | "Long-run average": play the game 100 times and average the winnings. | [C] AMC 10 2007B #22; [L] 2025A #16, 2021 Fall A #10, 2015B #18 |
| 18 | Geometric probability | $P=\tfrac{\text{favorable length/area}}{\text{total length/area}}$ | C&P | [L] 17 AMC 10 vs 3 AMC 8. | Throw darts at a square; the probability is the shaded fraction. | [L] AMC 10 2024B #14, 2023B #19, 2022B #23, 2020A #16 |
| 19 | Number of divisors (+ Legendre) | $d(n)=\prod(a_i+1)$; exponent of p in $n!$ is $\sum\lfloor n/p^k\rfloor$ (trailing zeros = exponent of 5) | NT | [L] factor-counting 16 AMC 10; trailing-zeros 11 overall; Legendre 2 AMC 10 / 2 AMC 8. | Divisor = choose each prime's exponent. Legendre: count the multiples of 5, then of 25, … | [C] AMC 10 2017B #20 (18 factors of 2 in 21!, then divisor count), 2013B #24 (exactly four divisors ⇔ $p^3$ or $pq$); [L] 2024B #8, 2023A #14 |
| 20 | GCD/LCM toolkit | $\gcd\cdot\operatorname{lcm}=ab$; Euclid $\gcd(a,b)=\gcd(a-b,b)$ | NT | [L] GCD 13 and LCM 15 AMC 10. | Prime-factor Venn (as AMC 8 #19); Euclid = cutting the largest square off a rectangle. | [C] AMC 10 2018A #22 (gcd chain), 2004B #21 (common terms of two sequences, period lcm(3, 7)), 2001 #8; [L] 2022A #19 |
| 21 | Modular arithmetic (carry-over, deepened) | $a\equiv b \pmod m$ respects +, −, ×; powers cycle | NT | [L] 55 AMC 10, units-digit 9. Think Academy: NT is a rising share since 2022. | Clock arithmetic: numbers wrap around a clock with m hours. | [C] AMC 10 2009B #21 (powers of 3 in blocks of 4 mod 8), 2018A #19 (units digit); [L] 2025B #23, 2024B #24 |
| 22 | Divisibility tests for 3, 9, 11 (and 7·11·13 = 1001) | 11: alternating digit sum | NT | [C] 19 AMC 10 hits for digit-sum/"divisible by 3, 9, 11". Think Academy lists "abcabc divisible by 1001". | $10\equiv-1 \pmod{11}$. | [C] AMC 10 2017A #25 (test for 11), 2003B #25 (sum of digits for 3); 2007A #22 ($S=111k$) |
| 23 | Number bases | $(d_k\ldots d_0)_b=\sum d_i b^i$ | NT | [L] 14 AMC 10, 0 AMC 8. Mui and AlphaStar list it. | Odometer that rolls over at b instead of 10. | [C] AMC 10 2003A #20 (base 9 vs base 11 three-digit numbers), 2018A #18 (ternary); [L] 2025B #4, 2024A #18 |
| 24 | Triangle inequality | $a+b>c$ for all three pairs | Geo | [L] 11 AMC 10. On AlphaStar. | Straws: two short straws can't reach across a long one. | [C] AMC 10 2000 #10, 2006B #10 (sides x, 3x, 15), 2009A #12; [L] 2025A #3, 2023A #4 |
| 25 | Inscribed angle theorem (incl. Thales) | inscribed angle = ½ central angle; angle in a semicircle = 90° | Geo | [L] 11 AMC 10, 1 AMC 8. On Mui and AlphaStar. | Draw the radius to the vertex: two isosceles triangles, angle chase. | [C] AMC 10 2017B #22 (angle inscribed in a semicircle is right), 2004B #24; [L] 2023A #13, 2020A #20 |
| 26 | Angle bisector theorem | $\tfrac{BD}{DC}=\tfrac{AB}{AC}$ | Geo | [L] 6 AMC 10, 0 AMC 8. On AlphaStar, Brilliant and Mui. | Both small triangles share the height from A, so their area ratio = BD:DC; also = AB:AC (same height from D). | [C] AMC 10 2018A #24 (explicitly cites the Angle Bisector Theorem); [L] 2025A #23, 2022A #13, 2004B #24 |
| 27 | Lines: slope, perpendicular slopes, distance and midpoint | $m=\tfrac{\Delta y}{\Delta x}$, $m_1m_2=-1$; $d=\sqrt{\Delta x^2+\Delta y^2}$ | Geo/Alg | [L] slope 9 and distance 6 AMC 10; coordinate-geometry 312 overall. | Slope as the "rise over run" staircase; distance = Pythagorean on the grid. | [C] AMC 10 2006B #20 (perpendicular slope −10), 2017B #10; [L] 2024B #19, 2023A #8 |
| 28 | Recursion (sequences and counting) | e.g. tilings $a_n=a_{n-1}+a_{n-2}$ | Alg/C&P | [L] recursion 21 AMC 10 vs 4 AMC 8. On Mui and Brilliant. | Look at the last step: the last tile is a 1 or a 2. | [L] AMC 10 2025B #3, 2025A #19, 2024A #10, 2019B #24 |
| 29 | Floor function facts | $x=\lfloor x\rfloor+\{x\}$, $0\le\{x\}<1$ | Alg | [L] 14 AMC 10. On Brilliant. | Number line: floor = the integer just to your left. | [C] AMC 10 2018B #25 (fractional part); [L] 2025B #18, 2023B #22 |

**Named theorems that are commonly cited but rarely needed on the AMC 10.** These sit on the cheat sheets (Mui, AlphaStar, Brilliant, xhx) but have few AMC 10 problems in the [L] tags:

| Theorem | [L] AMC 10 problems | Notes |
|---|---|---|
| Heron's formula | 0 | AMC 12: 11. The AoPS wiki gives an optional Heron solution to AMC 10 2019A #7. |
| Shoelace formula | 2 | 2024B #10, 2007A #18 |
| Power of a Point | 1 | 2013A #23 |
| AM-GM | 1 | 2016B #17 |
| Inradius $A=rs$ | 4 | 2019A #21, 2017B #21 |
| Binomial theorem | 2 | |
| Completing the square (as a topic) | 4 | |
| Pick's theorem | 0 | |
| Stewart, Ptolemy, Ceva/Menelaus | ~0 | |

These suit an "Advanced / bonus" tier, or AMC 12 later.

---

## 2. Suggested teaching order

**AMC 8 series.** Prerequisites first, with the highest-value formulas early.
1. **Percent** and percent change (#1)
2. **Ratios and proportions** (#2)
3. **Mean ⇄ sum** (#3)
4. **d = rt** and average speed (#4)
5. **Triangle area** and "subtract from the box" (#6), which sets up most geometry
6. **Angle sums** (#9)
7. **Pythagorean theorem** and triples (#5)
8. **Circle** area and circumference (#7)
9. **Sectors, arcs, annulus** (#8)
10. **Trapezoid/parallelogram** (#10)
11. **Similar triangles** and scale factor (#11)
12. **Volume** (#12)
13. **Multiplication principle** (#14)
14. **Probability and complement** (#16)
15. **Combinations** (#15)
16. **Inclusion–exclusion** (#17)
17. **Arithmetic sequences and Gauss sum** (#13)
18. **Prime factorization and GCD/LCM** (#19)
19. **Divisibility rules** (#18)
20. **Units digits and remainders** (#20)
21. **Difference of squares** (#21)
22. **Number of divisors** (#22), the bridge to AMC 10

Rationale: the arithmetic and word-problem formulas (1–4) appear on almost every AMC 8 and need nothing else. Area (5) comes before Pythagorean (7) because the visual proof uses areas. Similarity (11) feeds volume scaling. Multiplication (13) comes before combinations (15) because combinations are "multiply, then divide". Prime factorization (18) comes before divisor counting (22) and GCD/LCM.

**AMC 10 series.** Assumes the AMC 8 videos; revisit the heavy carry-overs (Pythagorean, similar triangles, probability, modular arithmetic) with AMC 10-level examples.
1. **Special right triangles** (#1)
2. **Equilateral triangle** (#2)
3. **Sectors and regions** (#3)
4. **Area/volume scaling** (#4)
5. **Factoring identities** (#7)
6. **Quadratic formula/discriminant** (#5)
7. **Vieta** (#6)
8. **SFFT** (#8)
9. **Sum formulas** (#9)
10. **Geometric series** (#10)
11. **Telescoping** (#11)
12. **Combinations/Pascal/lattice paths** (#12)
13. **Arrangements with repeats** (#13)
14. **Complementary counting** (#14)
15. **3-set inclusion–exclusion** (#15)
16. **Stars and bars** (#16)
17. **Expected value** (#17)
18. **Geometric probability** (#18)
19. **Number of divisors and Legendre** (#19)
20. **GCD/LCM toolkit** (#20)
21. **Modular arithmetic** (#21)
22. **Divisibility by 3/9/11** (#22)
23. **Bases** (#23)
24. **Triangle inequality** (#24)
25. **Inscribed angle** (#25)
26. **Angle bisector theorem** (#26)
27. **Lines/slope/distance** (#27)
28. **Recursion** (#28)
29. **Floor function** (#29)
30. Optional bonus: **Heron, Shoelace, Power of a Point, AM-GM**

Rationale:
- The geometry block comes first because #1–#4 are the most frequent step-ups, and #1 → #2 → #3 is a strict prerequisite chain.
- In algebra, factoring comes before the quadratic formula and then Vieta, so the proofs build on each other.
- The counting block runs multiplication → combinations → repeats → complement → inclusion–exclusion → stars and bars. Stars and bars is proved as a combinations/repeats count.
- Number theory is late because Think Academy reports its share rising since 2022, and divisor counting needs prime factorization.

---

## 3. Sources

**Primary / official**
- MAA AMC 8 official Solutions Pamphlets (compilation PDFs; MAA pamphlet text used for 1999–2008, 2014, 2016, 2017; the 2018–2019 part of the second PDF is AoPS-format and was not used): https://isinj.com/mt-amc8/AMC-8-Solutions-1999-2013.pdf , https://mathwo.github.io/assets/files/AMC-8-Solutions-2014-2019.pdf
- MAA AMC 10 official Solutions Pamphlets: https://www.isinj.com/mt-amc10/AMC-10-Solutions-2000-2011.pdf and per-contest files `https://www.isinj.com/mt-amc10/<YYYY>-AMC-10-<A|B>-Solutions.pdf` (used 2012B, 2013B, 2014A/B, 2017A/B, 2018A/B)
- MAA AMC 10/12 overview (403 to fetch; text quoted via search): https://maa.org/node/77

**Frequency / problem tagging**
- Po-Shen Loh, LIVE past-contest concept index (per-concept problem lists by contest): https://live.poshenloh.com/past-contests/concepts . Example pages: …/concepts/pythagorean-theorem, …/vietas-formulas, …/special-right-triangle, …/power-of-a-point, …/herons-formula, …/stars-and-bars
- Think Academy, 2024 AMC 8 problem breakdown: https://www.thethinkacademy.com/blog/2024/03/2024-amc-8-problem-breakdown-and-detailed-solutions/
- Think Academy, 2025 AMC 8 analysis: https://www.thethinkacademy.com/blog/?p=4574
- Think Academy, 2024 AMC 10 module breakdown: https://www.thethinkacademy.com/blog/?p=4775
- Think Academy, AMC 10 2022 insights (10A/10B topic shares): https://www.thethinkacademy.com/blog/mastering-the-amc-10-insights-from-2022-and-strategies-for-2023/

**Formula lists / curricula**
- AlphaStar Academy MC20F (AMC 8/MathCounts) Geometry and Number Theory curriculum with past-problem examples: https://alphastar.academy/wp-content/uploads/2025/05/Math-Curriculum-MC20F-2.pdf
- Holden Mui (MIT), "AMC Preparation Tips" topic list: https://holdenmui.com/files/handouts/mathcircle/amc.pdf
- Brilliant, AMC 10/12 Math Contest Preparation: https://brilliant.org/wiki/amc-1012-math-contest-preparation
- Think Academy, AMC 8 geometry formula guide: https://blog-admin.thethinkacademy.com/amc8-geometry-formula-guide/
- xhx AMC 10 notes (formula banks): https://xhx.github.io/notes/math/amc/amc10/geometry/formulas
- Compete Math AMC 10 curriculum (Scribd; lists Vieta §1.2, sequences §1.3): https://www.scribd.com/document/377648035/Compete-Math-AMC10
- Scribd math handout listing SFFT / extremal principle: https://www.scribd.com/document/1015403440/Math
- Achievable, Stars and bars lesson: https://app.achievable.me/study/amc/learn/counting-and-probability-stars-and-bars
- AMC 8 Master Prep sheet (complement rule, n!/(r₁!r₂!…)): https://studytopeduprepuk.pages.dev/math/amc8_master_prep.html
- Aralia, Complete Guide to AMC 10 (content scope): https://aralia.com/helpful-information/complete-guide-to-amc-10
- OSSM AMC 8 page (topic list): https://ossm.edu/?p=21453
- AoPS wiki, How should I prepare? (book recommendations; AoPS pages are Cloudflare-blocked for fetching): https://wiki.artofproblemsolving.com/wiki/index.php/How_should_I_prepare%3F
- AoPS wiki, 2019 AMC 8 #25 (stars-and-bars solution) and 2019 AMC 10A #7 (Heron/Shoelace solutions), cited via search snippets only.

**Gaps / caveats**
- The AoPS wiki (the usual per-problem reference) blocked automated fetching, so the [C] references were checked against official MAA solution text instead.
- The [L] references were not individually re-read; they are Po-Shen Loh's tags.
- I did not find problem-frequency counts from AoPS or the MAA themselves. All "how often" claims above are attributed to [L], [C] or [T].
