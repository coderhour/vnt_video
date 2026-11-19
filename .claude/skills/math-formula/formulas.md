# Core Formula series list

Research 2026-11-11 (full report with sources: `formulas-research.md` beside this file). Evidence columns:
- **past** = past AMC problems tagged with the concept on Po-Shen Loh's LIVE concept index (live.poshenloh.com/past-contests/concepts).
  AMC 10 counts are low-biased (shared AMC 10/12 problems are filed under the AMC 12).
- **bank** = rough regex count of Vantee quiz-bank explanations that mention it (example supply; `pick_question.py --grep`). "–" = not counted.

`gap N` = quiz-bank questions with no formula video that need this idea (Haiku gap scan 2026-11-19; rows marked `gap` were appended from it).
Rows run in the suggested teaching order (prerequisites first, highest exam value early). `status` = `todo` or the video slug.
Proof ideas are starting points; verify before scripting.

## AMC 8 Core Formulas

| id | formula | statement | past AMC 8 | bank | proof idea | status |
|---|---|---|---|---|---|---|
| amc8-percent | Percent and percent change | part = p/100 · whole; new = old·(1 ± p/100); changes multiply | 76 | 28 | 10×10 grid shading; +20% then −20% = ×0.96 | 2026-11-11-percent-change |
| amc8-ratio | Ratio and proportion | a:b = m:n ⇒ a = m/(m+n) · total | 54 | – | bar model: m + n equal blocks | 2026-11-11-ratio-parts |
| amc8-mean | Mean ⇄ sum | sum = mean × count | 55 | 272 | level the towers | 2026-11-11-mean-sum |
| amc8-rate | Distance = rate × time | d = rt; average speed = total d / total t | 31 | 10 | d-t table; why not the average of speeds | 2026-11-11-distance-rate-time |
| amc8-triangle-area | Triangle area + "box minus corners" | A = ½bh | 26 | – | half a rectangle; slide the apex (same base, same height) | 2026-11-11-triangle-area |
| amc8-angle-sums | Angle sums | triangle 180°; n-gon (n−2)·180°; exterior 360° | 6 | 54 | tear off corners; fan triangles from one vertex | 2026-11-12-angle-sums |
| amc8-pythagorean | Pythagorean theorem + triples | a² + b² = c² | 26 (57 AMC 10) | 166 | four triangles in an (a+b) square, rearranged | 2026-11-11-pythagorean-theorem |
| amc8-circle | Circle area and circumference (+ ring) | A = πr², C = 2πr; ring π(R² − r²) | 24 | 37 | pizza slices → parallelogram | 2026-11-12-circle-area-circumference |
| amc8-sectors | Arcs and sectors | arc = θ/360 · 2πr; sector = θ/360 · πr² | 4 (27 AMC 10) | – | a fraction of the pizza | 2026-11-12-arcs-and-sectors |
| amc8-trapezoid | Trapezoid and parallelogram area | ½(b₁ + b₂)h; bh | 9 | 24 | two trapezoids → parallelogram | 2026-11-12-trapezoid-area |
| amc8-similar | Similar triangles and scale factor | lengths ×k ⇒ area ×k², volume ×k³ | 10 + 22 area-ratio | 90 | 4 small triangles tile one twice as big | 2026-11-12-similar-triangles |
| amc8-volume | Volume of prisms and cylinders | V = Bh | 13 | 61 | stack base-shaped layers | 2026-11-12-prism-cylinder-volume |
| amc8-multiplication | Multiplication principle | m · n · … ways | 17 | – | tree diagram | 2026-11-12-multiplication-principle |
| amc8-probability | Probability and the complement | P = fav/total; P(not A) = 1 − P(A) | 35 | 14 | spinner / grid of outcomes | 2026-11-12-probability-complement |
| amc8-combinations | Combinations | C(n, k) = n!/(k!(n−k)!); handshakes n(n−1)/2 | 12 | 314 | order first, divide by the repeats | 2026-11-12-combinations |
| amc8-inclusion-exclusion | Inclusion–exclusion | \|A∪B\| = \|A\| + \|B\| − \|A∩B\| | 17 | 13 | Venn: the overlap is counted twice | 2026-11-12-inclusion-exclusion |
| amc8-arithmetic-series | Arithmetic sequences + Gauss sum | aₙ = a₁ + (n−1)d; S = n(a₁ + aₙ)/2 | 26 | 8 | forwards + backwards; staircase doubled | 2026-11-12-arithmetic-series |
| amc8-gcd-lcm | Prime factorization, GCD and LCM | gcd · lcm = ab; min / max exponents | 16 + 16 + 5 | 4 | prime-factor Venn | 2026-11-12-gcd-lcm |
| amc8-divisibility | Divisibility rules | 3/9 digit sum; 4 last 2; 8 last 3; 11 alternating | 29 | 130 | 10 = 9 + 1, place-value blocks | 2026-11-12-divisibility-rules |
| amc8-units-digits | Units digits and remainders (cycles) | last digit of aⁿ repeats, period ≤ 4 | 10 + 33 | 5 | table of last digits | 2026-11-12-units-digits |
| amc8-diff-squares | Difference of squares | a² − b² = (a − b)(a + b) | 5 (21 AMC 10) | 10 | cut the corner, slide the strip | 2026-11-12-difference-of-squares |
| amc8-divisor-count | Number of divisors | n = pᵃqᵇ ⇒ (a+1)(b+1) | 5 (16 AMC 10) | 34 | exponent choices = a multiplication tree | 2026-11-12-divisor-count |

Rare on the AMC 8 (skip for now): special right triangles (1), distance formula (1), Pick's theorem (≈0), quadratics (3), stars and bars (3), expected value (0).
| amc8-repeating-decimals | Repeating decimals ↔ fractions | 0.(ab) = ab/99; terminating ⇔ denominator 2ᵃ5ᵇ | – | gap 119 | multiply by 100 and subtract: the tail cancels | 2026-11-19-repeating-decimals |
| amc8-parallel-angles | Parallel lines and angles (+ clock angles) | corresponding / alternate angles equal; co-interior = 180° | – | gap 98 | slide one line along the transversal | 2026-11-19-parallel-lines-angles |
| amc8-place-value | Place value and digit equations | abc = 100a + 10b + c; ab − ba = 9(a − b) | – | gap 98 + 62 | base-ten blocks; reversal difference is a multiple of 9 | 2026-11-19-place-value-digits |
| amc8-pigeonhole | Pigeonhole principle | n + 1 pigeons in n holes ⇒ two share; ⌈N/k⌉ | – | gap 96 | sock drawer: the worst case first | 2026-11-19-pigeonhole-principle |
| amc8-grid-rectangles | Counting squares and rectangles in a grid | rectangles C(m+1, 2)·C(n+1, 2); squares Σ (m−k+1)(n−k+1) | – | gap 71 | pick 2 vertical and 2 horizontal lines | 2026-11-19-grid-rectangles |
| amc8-exponents | Laws of exponents | aᵐaⁿ = aᵐ⁺ⁿ, (aᵐ)ⁿ = aᵐⁿ, a⁰ = 1, a⁻ⁿ = 1/aⁿ | – | gap 61 | count the factors | 2026-11-19-laws-of-exponents |
| amc8-painted-cubes | Painted cubes | n×n×n: 8 corners, 12(n−2) edges, 6(n−2)² faces, (n−2)³ inside | – | gap 57 | peel the outer layer | 2026-11-19-painted-cubes |

## AMC 10 Core Formulas

Heavy AMC 8 carry-overs on the AMC 10 (past AMC 10 count): divisibility 58, Pythagorean 57, mod arithmetic 55, probability 51,
mean 50, similar triangles 46. Reuse the AMC 8 video's proof and give these AMC 10-level examples, or link the AMC 8 video.

| id | formula | statement | past AMC 10 | bank | proof idea | status |
|---|---|---|---|---|---|---|
| amc10-special-right | Special right triangles | 45-45-90 = 1 : 1 : √2; 30-60-90 = 1 : √3 : 2 | 29 (1 AMC 8) | 23 | half a square; half an equilateral triangle | 2026-11-11-special-right-triangles |
| amc10-equilateral | Equilateral triangle | h = (√3/2)s; A = (√3/4)s² | 34 | 15 | from the 30-60-90 | 2026-11-11-equilateral-triangle |
| amc10-sectors | Sectors and "triangle ± sector" regions | segment = sector − triangle | 27 | – | fraction of the circle | 2026-11-11-sectors-segments |
| amc10-scaling | Area / volume scaling | ×k ⇒ ×k², ×k³ | 35 area-ratio | 200 similar | 4 copies tile ×2; 8 cubes | 2026-11-11-area-volume-scaling |
| amc10-factoring | Factoring identities | (a ± b)², a² − b², a³ ± b³ | 21 | 66 | area pictures, cube blocks | 2026-11-11-factoring-identities |
| amc10-quadratic | Quadratic formula, discriminant | x = (−b ± √(b² − 4ac))/2a | 33 | 1 | complete the square with tiles | 2026-11-12-quadratic-formula |
| amc10-vieta | Vieta's formulas | r + s = −b/a, rs = c/a | 17 | 104 | expand a(x − r)(x − s) | 2026-11-12-vietas-formulas |
| amc10-sfft | Simon's Favorite Factoring Trick | xy + ax + by + ab = (x + b)(y + a) | 8 | – | rectangle in 4 regions | 2026-11-12-simons-factoring-trick |
| amc10-sums | Sum formulas | Σk, Σk², Σk³, first n odds = n² | 24 | 39 | staircases, L-shaped layers | 2026-11-12-sum-formulas |
| amc10-geometric-series | Geometric sequences and series | Sₙ = a(rⁿ − 1)/(r − 1); S∞ = a/(1 − r) | 18 | 38 | multiply by r, shift, subtract; ½ + ¼ + … square | 2026-11-12-geometric-series |
| amc10-telescoping | Telescoping | 1/(k(k+1)) = 1/k − 1/(k+1) | 7 | – | dominoes cancel | 2026-11-12-telescoping |
| amc10-combinations | Combinations, Pascal, lattice paths | C(n, k) = C(n−1, k−1) + C(n−1, k); paths C(a+b, a) | 34 | 523 | paths = words of R and U | 2026-11-12-pascal-lattice-paths |
| amc10-repeats | Arrangements with repeats | n!/(a! b! …) | 13 (+23 AMC 12) | 270 perm | label the repeats, divide out swaps | 2026-11-12-arrangements-with-repeats |
| amc10-complement | Complementary counting | good = all − bad | 14 | 66 | count the unshaded cells | 2026-11-12-complementary-counting |
| amc10-pie3 | 3-set inclusion–exclusion | Σ\|A\| − Σ\|A∩B\| + \|A∩B∩C\| | 12 | 99 | 3-circle Venn, count each region | 2026-11-12-three-set-inclusion-exclusion |
| amc10-stars-bars | Stars and bars | C(n + k − 1, k − 1) | 5 | 44 | stars and bars line-up | 2026-11-12-stars-and-bars |
| amc10-expected-value | Expected value + linearity | E = Σ x·P(x) | 6 | 25 | play 100 times, average | 2026-11-12-expected-value |
| amc10-geometric-prob | Geometric probability | P = favorable area / total area | 17 | – | darts at a square | 2026-11-12-geometric-probability |
| amc10-divisors-legendre | Number of divisors + trailing zeros | d(n) = Π(aᵢ + 1); zeros of n! = Σ⌊n/5ᵏ⌋ | 16 + 11 | 81 + 18 | exponent tree; count the 5s | 2026-11-12-divisors-trailing-zeros |
| amc10-gcd-lcm | GCD/LCM toolkit | gcd · lcm = ab; gcd(a, b) = gcd(a − b, b) | 13 + 15 | – | Euclid = cut squares off a rectangle | 2026-11-12-gcd-lcm-toolkit |
| amc10-mod | Modular arithmetic | ≡ respects +, −, ×; powers cycle | 55 | 360 | clock arithmetic | 2026-11-12-modular-arithmetic |
| amc10-divisibility-11 | Divisibility by 3, 9, 11 (+ 1001 = 7·11·13) | 11: alternating digit sum | 19 sol. hits | 162 | 10 ≡ −1 (mod 11) | 2026-11-12-divisibility-3-9-11 |
| amc10-bases | Number bases | (dₖ…d₀)_b = Σ dᵢbⁱ | 14 | – | odometer that rolls over at b | 2026-11-12-number-bases |
| amc10-triangle-inequality | Triangle inequality | a + b > c | 11 | 12 | straws | 2026-11-12-triangle-inequality |
| amc10-inscribed-angle | Inscribed angle (+ Thales) | inscribed = ½ central; semicircle = 90° | 11 | 27 | radius to the vertex: two isosceles triangles | 2026-11-12-inscribed-angle |
| amc10-angle-bisector | Angle bisector theorem | BD/DC = AB/AC | 6 | 17 | two area ratios, same height | 2026-11-12-angle-bisector-theorem |
| amc10-lines | Slope, distance, midpoint | m = Δy/Δx; m₁m₂ = −1; d = √(Δx² + Δy²) | 9 + 6 | 93 + 24 | rise over run staircase; distance = Pythagoras | 2026-11-12-slope-distance-midpoint |
| amc10-recursion | Recursion | e.g. tilings aₙ = aₙ₋₁ + aₙ₋₂ | 21 | – | look at the last tile | 2026-11-12-recursion |
| amc10-floor | Floor function facts | x = ⌊x⌋ + {x}, 0 ≤ {x} < 1 | 14 | – | the integer just to your left | 2026-11-12-floor-function |
| amc10-frobenius | Coin problems (Chicken McNugget) | largest amount not made from coprime a, b: ab − a − b | – | gap 87 | a rows of b-steps: every residue reached | 2026-11-19-coin-problems |
| amc10-conditional-prob | Conditional probability (Bayes) | P(A\|B) = P(A and B)/P(B); total probability | – | gap 72 | tree diagram: keep only the branches where B happened | 2026-11-19-conditional-probability |
| amc10-remainder-crt | Remainder theorem + Chinese remainder theorem | p(x) mod (x − a) = p(a); one residue mod mn | – | gap 70 | divide, then plug in a; list one modulus, filter the other | 2026-11-19-remainder-theorem-crt |
| amc10-power-of-point | Power of a point (+ equal tangents) | PA·PB = PC·PD = PT² | 1 (rare on the exam) | gap 66 | similar triangles from two chords | 2026-11-19-power-of-a-point |
| amc10-divisor-sum | Sum of divisors | σ(pᵃqᵇ) = (1 + … + pᵃ)(1 + … + qᵇ) | – | gap 61 | expand the product: every divisor once | 2026-11-19-sum-of-divisors |
| amc10-am-gm | AM-GM inequality | (a + b)/2 ≥ √(ab), equal iff a = b | 1 (rare on the exam) | gap 49 | (√a − √b)² ≥ 0; square fence | 2026-11-19-am-gm |
| amc10-completing-square | Completing the square and the vertex | ax² + bx + c = a(x + b/2a)² + …; vertex at −b/2a | – | gap 48 | the missing corner of the square | 2026-11-19-completing-the-square |
| amc10-pick-shoelace | Pick's theorem + shoelace formula | A = I + B/2 − 1; A = ½\|Σ(xᵢyᵢ₊₁ − xᵢ₊₁yᵢ)\| | 2 (rare on the exam) | gap 109 | box minus triangles, then the pattern | 2026-11-19-pick-shoelace |

Bonus tier (on every cheat sheet, rare on the AMC 10): Heron (0), Shoelace (2), Power of a Point (1), AM-GM (1), inradius A = rs (4).
