# AMC 8 Core Strategies: research notes (2026-11-19)

Evidence for which problem-solving methods matter most on the AMC 8 and how they are taught, for the planned
strategy series (`strategies.md`). Formulas such as Pythagorean, combinations, pigeonhole, inclusion-exclusion and
complementary counting are covered by the Core Formula series and are mentioned here only where they overlap.

Verification marks: **[V]** = read in a primary source (MAA document, official booklet, publisher TOC, or LIVE's raw
data). **[S]** = secondary source (community wiki, prep-company blog). **[U]** = unverified (search-result summary
or a video description only).

---

## 1. Frequency on past AMC 8s

### Method

- `live.poshenloh.com/past-contests/concepts` shows **all-contest totals only** (AMC 8+10+12+AIME combined). It has no
  contest filter on the page. Each concept page (`/past-contests/concepts/<slug>`) embeds a Next.js `__NEXT_DATA__`
  JSON whose `problems` array lists every tagged problem as `{contest, year, number, band}`. I fetched all 255
  concept pages and kept `contest == "amc8"`. **[V]**
- Coverage is complete: 1,025 distinct AMC 8 problems tagged, 1985 to 2026 = 41 contests × 25 (there was no 2021
  AMC 8). Cross-check: the casework page's difficulty `buckets` sum to the same 61 AMC 8 problems. **[V]**
- I also pulled all 525 AMC 8 problem pages from 2005 to 2026 (`/past-contests/amc8/<year>/problem/<n>`). Each has
  the statement, choices, answer, LIVE's solution, a `concepts` string and a `seedElo` difficulty rating. These are
  used in sections 3 and 4. **[V]**
- **Bias: the counts are lower bounds for strategies.** LIVE gives about 1.9 tags per problem and prefers topic
  tags. A problem solved by casework but tagged "digits; multiplication principle" does not count as casework here. So
  "61 casework" does **not** mean "6% of problems use casework". The repo's own Haiku gap scan (`strategies.md`)
  found 119 AMC 8 bank questions that need casework.
- The AoPS-wiki route (solution titles like "Solution 2 (Casework)") **failed**: artofproblemsolving.com returns a
  Cloudflare challenge or 403 to both curl and WebFetch. Solution titles were not surveyed.

### AMC 8 counts for strategy-type concepts (LIVE tags)

All = 1985 to 2026 (1,025 problems). 2010+ = 400 problems. 2015+ = 275 problems (2015 to 2026, 11 contests).

| LIVE concept (category) | All | 2010+ | 2015+ | all-contest total |
|---|---:|---:|---:|---:|
| Casework (technique) | **61** | 22 | **18** | 501 |
| Optimization (technique; min/max genre) | **55** | 21 | **15** | 259 |
| Estimation (arithmetic) | 34 | 10 | 6 | 93 |
| Logical deduction (logic) | 28 | 12 | **9** | 104 |
| Parity (number theory) | 27 | 8 | 5 | 155 |
| Systematic listing (technique) | 20 | 8 | 5 | 88 |
| Symmetry (technique) | 18 | 9 | 7 | 164 |
| Inclusion-exclusion (combinatorics, formula series) | 17 | 9 | 7 | 78 |
| Pattern recognition (technique) | 14 | 3 | 3 | 114 |
| Pairing and grouping (technique) | 13 | 6 | 5 | 60 |
| Work backwards (technique) | 13 | 3 | **1** | 57 |
| Extremal argument (technique) | 11 | 6 | 5 | 81 |
| Complementary counting (combinatorics, formula series) | 11 | 5 | 4 | 72 |
| Coordinate geometry | 10 | 6 | 6 | 336 |
| Cryptarithm (logic) | 7 | 1 | 1 | 12 |
| Complementary probability | 6 | 1 | 1 | 28 |
| Double counting | 6 | 1 | 1 | 33 |
| Fencepost counting | 5 | 2 | – | 10 |
| Invariant (technique) | 5 | 1 | 1 | 40 |
| Venn diagram | 5 | 1 | 1 | 16 |
| Pigeonhole principle (formula series) | 5 | 1 | 1 | 19 |
| Bounding to limit cases (technique) | 4 | 2 | 2 | 128 |
| Graph theory | 4 | 3 | 3 | 52 |
| Process simulation (technique) | 3 | 2 | 2 | 34 |
| Counterexample (logic) | 3 | 0 | 0 | 38 |
| Bijection | 2 | 2 | 2 | 31 |
| Magic square (logic) | 2 | 1 | 1 | 8 |
| Small cases (technique) | 1 | 0 | 0 | 8 |
| Induction / Truth-tellers and liars | 0 | 0 | 0 | 13 / 7 |

For scale, the top topic tags on the AMC 8 are fraction 78, percentage 76, mean 56, ratio 54, data/graph
interpretation 47 and area 43. Casework is the 3rd most common tag of any kind on the AMC 8.

204 of 1,025 AMC 8 problems (20%) carry at least one "problem-solving techniques" tag. 304 (30%) do once you add
parity, logic, complementary counting and estimation.

### What the numbers say

- **Casework is the clear #1** in every window.
- **Optimization + extremal + bounding form one cluster** (55 + 11 + 4). "Optimization" is a genre (find the least or
  greatest) rather than a method. The method inside it is usually "make everything else as small as possible", "try the
  extreme case", or "bound and then construct". This is a strong, under-covered video topic: 15 recent problems.
- **Logical deduction is a big AMC 8-flavoured category** (28 all-time, 9 recent): seating and ordering puzzles,
  "exactly three statements are true", cube views, tournament records. It is much rarer on the AMC 10/12 (104
  all-contest total, of which 28 are AMC 8).
- **Estimation is mostly early-problem** (#1 to #11 typically): "closest to" questions. It is a test skill more than a
  deep method.
- **Working backwards is weak on recent evidence.** It has 13 tags all-time but only **one** since 2015 (2020 #22).
  The method is still taught everywhere (section 2), but a video on it needs a lighter, broader framing: undo the
  steps, or backsolve from the answer choices.
- **Parity** has 27 all-time and 5 recent tags. It is often the 10-second key to a mid-test problem (2014 #4, 2024 #7).
- **Invariants and coloring** are almost absent on the AMC 8: 5 invariant tags, no coloring tag. "Small cases" has
  1 tag and "induction" 0. These are AMC 10+/olympiad strategies. Treat them as stretch or AMC 10 content.

### Strategies LIVE does not tag (so no counts exist)

Testing answer choices (backsolving / plugging in), guess and check, draw a picture, make a table, coloring,
organized list (closest is "systematic listing"), and "use a simpler case" ("small cases" exists but has 1 AMC 8
hit). Proxies for answer-choice testing, from the 2015 to 2026 problem data **[V, my own counts]**:

- **188 of 275** recent problems (68%) have five purely numeric choices. These can in principle be plugged in or
  checked.
- **10 of 275** say "closest to / approximately / nearest / estimate": 2017 #4, 2018 #1, 2018 #8, 2020 #14,
  2022 #7, 2023 #3, 2023 #11, 2024 #10, 2024 #22, 2026 #7.
- Only **29 of 525** LIVE solutions (2005 to 2026) mention the choices ("answer choice", "eliminate", "plug"). This is
  an undercount, because LIVE writes clean forward solutions.

---

## 2. How strong prep programs frame AMC 8 strategies

| Program / source | How strategies appear | Verified |
|---|---|---|
| **AoPS *Prealgebra*** (2015 ed.) | Ch. 15 "Problem-Solving Strategies": 15.1 **Find a Pattern**, 15.2 **Make a List**, 15.3 **Draw a Picture**, 15.4 **Work Backwards**. Also 14.3 Casework. | [V] publisher TOC sample |
| **AoPS *Intro to Counting & Probability*** | Ch. 2 "Basic Counting Techniques": 2.2 **Casework**, 2.3 **Complementary Counting**, 2.4 Constructive Counting, 2.5 Counting with Restrictions. 3.4 **Counting with Symmetries**. 8.3 Complementary Probabilities. Ch. 9 "Think About It!" | [V] publisher TOC sample |
| **AoPS *Intermediate C&P*** (AMC 10+ level) | Ch. 2 Sets and Logic, 3 PIE, 4 Constructive Counting and **1-1 Correspondences**, 5 **Pigeonhole**, 8 Induction, 10 Recursion | [V] TOC sample |
| **AoPS "AMC 8/MATHCOUNTS Basics" course** | 12 lessons: L1 **Problem Solving Tactics**, then topic lessons, L11 **Logic and Imagination**, L12 Countdown | [V] course page |
| **AoPS YouTube (curriculum videos, R. Rusczyk)** | "Make a List" is labelled Prealgebra. The casework and complementary videos are from the Intro C&P series. Videos titled "Make a List" (17.5K views), "Speed Problem Solving", "Casework Counting", "Complementary Counting" | [V] YouTube search data |
| **MATHCOUNTS School Handbook** (1998-99, on ERIC) | 4-step process (Find Out / Choose a Strategy / Solve It / Look Back). Strategies coded **C** Compute or Simplify, **F** Use a Formula, **M** Make a Model or Diagram, **T** Make a Table, Chart or List, **G** Guess, Check and Revise, **S** Consider a Simpler Case, **E** Eliminate, **P** Look for Patterns. A "Work Backwards" worked example sits under "Consider a Simpler Case". Every handbook answer is coded with its strategy letter. | [V] (old edition; a homeschool-magazine article describes the same list for later handbooks [S]) |
| **MATHCOUNTS club activity "Fun Problem-Solving Techniques"** | Create a Model, Act Out the Situation, Draw a Picture, Make a List | [V] |
| **AlphaStar Academy** (AMC 8/MathCounts Basic + Advanced) | Organized by topic (Algebra, Counting, Geometry, Number Theory). The only method chapters are Counting Ch. 5 **Casework** ("breaking it into simpler, disjoint cases"), Ch. 6 **Complementary Counting**, Ch. 7 **Overcounting**. | [V] curriculum PDFs |
| **LIVE by Po-Shen Loh** | The concept index has a 13-tag "problem-solving techniques" category: bounding to limit cases, casework, extremal argument, induction, invariant, optimization, pairing and grouping, pattern recognition, process simulation, small cases, symmetry, systematic listing, work backwards. Logic is a separate category: counterexample, cryptarithm, logical deduction, magic square, truth-tellers and liars. This taxonomy is Loh's framing. His AMC 8 video output is live solves and reviews, not method lessons. | [V] |
| **Russian School of Mathematics** | The "Unpack the AMC 8" webinar series (2020) is framed around **theorems** (Ceva, Stewart, Ptolemy, divisor formulas, factoring formulas), not methods. | [V] |
| **OmegaLearn / Sohil Rathi, *Mastering AMC 8*** | Topic chapters. Method chapters: "Casework: Divide & Conquer", "Inverse Counting Strategy" (complementary), "Now You Count Me, Now You Don't" (overcounting). Separate "Meta-solving techniques" video (answer-choice tricks, AMC 10/12 examples). | [V] playlist titles; video contents [U] |
| **Think Academy** | Blog: "How to Read AMC 8 Questions: 8 Rules Top Scorers Use" and score guides. Videos are mostly problem walkthroughs. No method-by-method syllabus found. | [U] |

**Shared by nearly all:** casework; complementary counting; working backwards; find a pattern; make an organized
list / table; draw a picture or diagram; guess-check-revise (MATHCOUNTS) or its contest form, testing the choices.
Symmetry and pairing appear in AoPS and LIVE but not in the elementary lists.

**AMC 8 specific?** No source I found labels any strategy as AMC 8-only. The AMC 8 flavour comes from the data
instead: logical-deduction puzzles, "closest to" estimation, and min/max optimization with small numbers are much
more common on the AMC 8 than on the AMC 10. Answer-choice tactics only matter because the test is multiple choice;
MATHCOUNTS is fill-in, so its "Eliminate" means pruning possibilities, not choices.

---

## 3. AMC 8 test-taking facts

### Verified from MAA documents

| Fact | Source |
|---|---|
| **25 questions, 40 minutes, multiple choice**, "in middle school mathematics" | 2026 AMC 8 Teacher's Manual **[V]**; maa.org/student-programs/amc (Wayback 2026-11-08) **[V]** |
| Topics: "counting and probability, estimation, proportional reasoning, elementary geometry (including the Pythagorean Theorem), spatial visualization, and interpreting graphs and tables"; later questions "may touch on beginning algebra topics, such as linear or quadratic functions and coordinate geometry" | maa.org (Wayback 2026-11-08) **[V]** |
| Eligibility: grade 8 or below **and under 15.5 years** on the competition day; one sitting per year | 2026 Teacher's Manual **[V]**. Note: the 2024 MAA FAQ said **14.5** (Wayback 2024-06-16) **[V]**, so prep sites that still say 14.5 are out of date. |
| **Permitted:** writing utensils, blank scratch paper, rulers, erasers. **Prohibited:** calculators, smartwatches, phones, computing devices, **compasses, protractors, graph paper** | 2026 Teacher's Manual **[V]**. **Changed:** the 2012 official booklet allowed "scratch paper, graph paper, rulers, protractors, and erasers" **[V]**. |
| **No penalty for guessing; score = number correct** (max 25) | 2012 official booklet, instruction 4: "There is no penalty for guessing. Your score is the number of correct answers." **[V]**. An MAA page snippet says the same (search-result summary only, page itself 403) **[U]**. The 2026 manual excerpt does not restate scoring, so the current wording is unconfirmed, but no source suggests a change. |
| "Calculators are NOT allowed. No problems on the test require the use of a calculator." "Figures are not necessarily drawn to scale." | 2012 booklet **[V]**. The calculator ban is reconfirmed in the 2026 manual; "not to scale" is not reconfirmed. |
| **Date:** January, over a one-week window (2026-27: **Jan 21 to 27, 2027**). It was in November until 2020 (the 2012 booklet says Nov 13, 2012). | maa.org (Wayback 2026-11-08) **[V]** |
| Digital or print-and-scan administration; in person only, no remote proctoring | 2026 Teacher's Manual **[V]** |

### Score cutoffs (AoPS wiki "AMC historical results" via Wayback 2026-09-22) [S]

MAA's public pages do not post these. The statistics portal `amc-reg.maa.org` returned 521 errors. HR = top 5% Honor
Roll, DHR = top 1% Distinguished Honor Roll / Honor Roll of Distinction. Achievement Roll = grade 6 or below with a
score of **15 or more** [S].

| Year | Avg | HR (5%) | DHR (1%) |
|---|---:|---:|---:|
| 2026 | 12.42 | 21 | 24 |
| 2025 | 11.75 | 19 | 23 |
| 2024 | 10.75 | 18 | 22 |
| 2023 | 10.26 | 17 | 21 |
| 2022 | 9.74 | 19 | 22 |
| 2020 | 10.00 | 18 | 21 |
| 2019 | 9.43 | 19 | 23 |
| 2018 | 8.51 | 15 | 19 |
| 2017 | 8.96 | 17 | 20 |
| 2016 | 9.36 | 18 | 22 |
| 2015 | 8.55 | 16 | 21 |
| 2014 | 11.43 | 19 | 23 |
| 2013 | 10.69 | 18 | 22 |
| 2012 | 10.67 | 18 | 22 |

The 2026 row also has top 2.5% = 23, and about 81K students (Cuemath's copy of the wiki table) [S]. The average
has risen every year since 2022 (9.74 to 12.42), so Honor Roll now takes about 21 of 25.

### Difficulty ramp (LIVE `seedElo`, mean by problem number, 2015 to 2026) [V data; LIVE's rating]

| # | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8–10 | 11–13 | 14–15 | 16–20 | 21–23 | 24 | 25 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Elo | 445 | 588 | 710 | 808 | 825 | 927 | 982 | ≈1000 | ≈1125 | ≈1225 | ≈1365 | ≈1585 | 1728 | 1679 |

The ramp is steady on average but noisy within a test. Since 2015 the easiest #14 rates 870 and the easiest #17
rates 1020, while the hardest #8 rates 1240. Per-position ranges overlap widely (#25 runs from 1280 to 2000). That
backs the common advice to skim ahead rather than assume the later problems are hopeless. #25 is on average slightly
easier than #24.

### Answer-letter distribution [V, my count from LIVE answer keys]

| Window | A | B | C | D | E |
|---|---:|---:|---:|---:|---:|
| 2005–2026 (525) | 78 (15%) | 121 (23%) | 128 (24%) | 130 (25%) | 68 (13%) |
| 2015–2026 (275) | 42 (15%) | 67 (24%) | 63 (23%) | 66 (24%) | 37 (13%) |

A and E come up only about half as often as B, C or D. With no penalty, a blind guess is free either way. If you
truly cannot eliminate anything, B/C/D is very slightly better (about 24% vs 20%). This is a weak tiebreak, never a
reason to override any real elimination. Caveat: this is a historical pattern, not a policy. It holds in both windows.

### Evidence-based advice (what follows from the facts)

- **Never leave a blank.** With no penalty and five choices, a blind guess is worth +0.2 points on average. Eliminating
  2 choices makes it +0.33, eliminating 3 makes it +0.5. (This follows from the verified scoring rule.)
- **Time:** 40 min / 25 = 1.6 min average, but the ramp says spend about 1 min each on #1 to #10 (Elo under 1000),
  bank 20+ minutes for #11 to #25, and do a pass-and-return on anything that stalls past about 2 to 3 minutes. Several
  prep sources give a "2 minutes, mark it, move on" rule [S]. I found no MAA advice on pacing.
- **Test the answer choices** when the choices are numbers and checking one is faster than solving (about 68% of
  recent problems have pure numeric choices). Especially "which could be / cannot be / must be" questions (2024 #5,
  2007 #19), ones with a single unknown, and machine/process problems. Start with B or D, or the middle value, so one
  test tells you to go up or down. This is the contest form of MATHCOUNTS "Guess, Check and Revise".
- **Estimate and eliminate** on "closest to" problems (10 of 275 recent): the choices usually differ by a factor of
  about 2 to 10 (2023 #11: 6,000 / 12,000 / 60,000 / 120,000 / 600,000), so one-significant-figure rounding is enough.
- **Calculator-free arithmetic** is required, and **compasses, protractors and graph paper are now banned** (2026
  manual), so "measure the figure" is no longer an option. Figures are "not necessarily drawn to scale" (2012
  wording).
- The upward cutoff trend (HR 17 to 21 in 2023 to 2026) means Honor Roll now needs nearly all of #1 to #20. For the
  target audience, strategy fluency on the mid-test problems (#11 to #20, Elo about 1100 to 1450) is where the points
  are.

---

## 4. Real past AMC 8 problems per strategy

Elo = LIVE `seedElo` (about 1000 is mid-test, over 1500 is the last five). Statements are paraphrased in one line.
Prefer the non-stretch ones for the main examples.

### Casework (61 / 18 recent)
- **2022 #3** (Elo 1190): three positive integers a < b < c with product 100; how many ways? Split on a (a = 1, 2, …).
  Each case is a small factor-pair list. Answer 4.
- **2024 #17** (1410): white and black kings on a 3×3 board, non-attacking; count placements. Split on where the white
  king stands (center / corner / edge): 0 + 4·5 + 4·3 = 32. This is the cleanest "split by one deciding feature".
- **2020 #20** (1370): five tree heights, each twice or half its neighbour, some data lost; reconstruct the average.
  Cases on the unknown neighbours, and only one case makes the total consistent with the given decimal.
- **2013 #14** (1140): Abe and Bea each show a random jelly bean; P(colors match)? Cases by colour: green, then red.
- Stretch: 2023 #21 (1690, split 1 to 9 into three equal-sum triples, case on where 9 goes); 2016 #24 (1580, PQRST
  divisibility: S = 5 forces the cases).

### Optimization / extremal / bounding ("push to the extreme") (55 + 11 + 4 / 15 + 5 + 2 recent)
- **2019 #7** (960): Shauna needs an 81 average over 5 tests and has 3 scores; what is the lowest possible score on
  one test? To minimize one, maximize the other (100). The extremal move in one line.
- **2014 #24** (1560): 252 cans sold to 100 customers, each at least 1; maximum possible median? Make the first 49 as
  small as possible (all 1s), then bound.
- **2025 #15** (1480): 6×6 grid, 13 silver squares, fold in half; least plus greatest number of gold-gold pairs?
  Spread the gold out for the least, pack it together for the most.
- **2012 #7** (1070): Isabella needs a 95 average over 4 tests; lowest possible third score? Assume the 4th test is 100.
- Stretch: 2024 #16 (1660, 9×9 grid, fewest rows/columns whose product is divisible by 3); 2026 #22 (1710, least
  median of medians).

### Logical deduction (28 / 9 recent)
- **2017 #13** (1020): Peter, Emma and Kyler play chess; given the wins and losses, how many did Kyler win? Every win
  is someone's loss: total wins = total losses. (This is double counting, framed as logic.)
- **2026 #10** (1040): five marathon runners with "x minutes ahead/behind" clues; who finished fourth? Put everyone on
  one number line measured from Pedro.
- **2020 #6** (960): five people in five train cars with seating clues; who is in the middle? Place the fixed person
  first, then the "directly behind" block, then the rest.
- **2017 #8** (1240): a two-digit house number for which exactly three of four statements are true. Find the
  contradictory pair first, so the false statement is forced.
- Also 2019 #12 (cube from three views, 1140) and 2023 #8 (ping-pong win-loss grid, each column has two 1s; 1020,
  tagged parity too).

### Parity (27 / 5 recent)
- **2014 #4** (770): two primes sum to 85; their product? An odd sum forces one even prime, 2. The fastest possible
  "parity ends the search".
- **2019 #18** (1100): dice with faces 1, 2, 3, 5, 7, 8; P(sum even)? Only parity matters: (1/3)² + (2/3)² = 5/9.
- **2014 #13** (1100): if n² + m² is even, which is impossible? n and m have the same parity, so n + m can't be odd.
- **2024 #7** (1310): tile a 3×7 rectangle with 2×2, 1×4 and 1×1 tiles; fewest 1×1 tiles? Area mod 4 leaves 1 or 5,
  then show 1 is impossible. A good bridge to invariants.
- Also 2011 #24 (1200: 10001 as a sum of two primes, which is 0 ways by parity).

### Symmetry (18 / 7 recent)
- **2011 #18** (1310): roll a die twice; P(first ≥ second)? P(>) = P(<) by symmetry, so (1 + 1/6)/2 = 7/12.
- **2019 #6** (1070): 81 grid points, P is the center; P(line PQ is a symmetry line)? Only 4 symmetry lines, 8 points
  each: 32/80.
- **2023 #2** (660) and **2025 #1** (720): paper folding and cutting, and a quilt star's area. Early-problem symmetry
  that is good for a "basic" example.
- Stretch: 2016 #21 (1490: draws until 3 reds or 2 greens, equivalent to looking at the last chip); 2025 #25 (1930,
  lattice-path areas paired by reflection).

### Systematic listing / organized list / tree (20 / 5 recent)
- **2013 #8** (960): P(at least two consecutive heads in 3 tosses)? List all 8 outcomes, 3 good.
- **2024 #8** (1030): start with $2; each day +3 or ×2; how many different amounts after 3 days? A tree diagram with
  duplicates removed: 6.
- **2015 #13** (1030): remove two elements from {1, …, 11} so the remaining mean is 6. Their sum must be 12, then list
  the pairs: 5.
- Also 2011 #8 (900, sums from two bags) and 2024 #13 (1310, up/down hops back to the ground, a Catalan number found by
  listing).

### Pairing and grouping (13 / 5 recent)
- **2018 #5** (870): 1 + 3 + … + 2019 − 2 − 4 − … − 2018. Pair (3 − 2), (5 − 4), …: 1010.
- **2016 #8** (900): 100 − 98 + 96 − … + 4 − 2. 25 pairs of 2: 50.
- **2026 #1** (370): group 1 + 2 − 3 + 4 + 5 − 6 + …. Good for a 10-second opener.
- Stretch: 2025 #16 (1650, choosing numbers with no two differing by 10; pairing gives a forced sum).

### Working backward (13 / 1 recent)
- **2013 #6** (820): a product pyramid with a missing top number. Undo from the bottom: 600 ÷ 30 = 20, then 20 ÷ 5 = 4.
- **2010 #21** (1520): Hui reads 1/5 of the pages + 12, then 1/4 of the rest + 15, then 1/3 + 18, and 62 are left; how
  many pages? Undo each day in reverse. The textbook example.
- **2020 #22** (1670): a Collatz-style machine, 6 steps ending at 1; sum of all possible inputs? Run the machine
  backward and branch.
- Older and easy: 2009 #1 (370, Bridget's apples), 2005 #1 (370, multiplied instead of divided).
- Note the thin recent evidence. Pair it with **backsolving from the choices** so the video covers both "undo the
  steps" and "start from the answers".

### Estimation and "closest to" (34 / 6 recent)
- **2017 #4** (720): 0.000315 × 7,928,564 is closest to? (3·10⁻⁴)(8·10⁶) = 2,400.
- **2023 #11** (1100): the Perseverance rover went 292,526,838 miles in about 6.5 months; mph closest to? Round to
  3×10⁸ miles and 200 days. The choices are a factor of 2 to 5 apart.
- **2024 #22** (1580): tape-roll length to the nearest 100 inches. Equate the areas (annulus = thickness × length);
  π ≈ 3.14 is enough because the choices are 300 apart.

### Pattern recognition (14 / 3 recent)
- **2009 #18** (1310): a 7×7 floor has 16 unshaded tiles; how many on a 15×15 floor? See the (n+1)/2 squared rule:
  64.
- **2023 #16** (1540): P, Q, R pattern in a 20×20 table; count each letter. Find the cycle of 3, and 20 = 3·6 + 2.
- **2023 #4** (960): number spiral 1 to 49, shaded squares on a diagonal. Find the pattern of the diagonal.

### Invariants, process simulation (5 + 3; AMC 8 rarely needs them)
- **2022 #11** (1020): a donkey takes 3-inch bites from the middle of a pasta piece and ends with 10 pieces totalling
  17 inches. Each bite adds exactly one piece (the invariant / fencepost): 9 bites, 27 + 17 = 44.
- **2018 #3** (1070): a counting-out circle that skips multiples of 7 and numbers containing a 7; who is last?
  Simulate only the removal turns.

### Testing answer choices / backsolving (not tagged by LIVE)
Natural candidates from the data where testing choices is at least as fast as solving:
- **2024 #5** (960): two dice whose product is a multiple of 6; which sum is impossible? Test each choice's dice pairs.
- **2016 #7** (870): which of 1²⁰¹⁶, 2²⁰¹⁷, 3²⁰¹⁸, 4²⁰¹⁹, 5²⁰²⁰ is not a perfect square? Eliminate the even exponents
  and 4ⁿ.
- **2007 #19** (1430): which could be the difference of squares of consecutive integers that sum to less than 100?
  Test the choices against "must be odd and below 100".
- **2014 #4** again: test each product choice for "2 × prime" (166 = 2 × 83).

---

## 5. Existing YouTube coverage of AMC 8 strategies

From YouTube search results (12 queries, scraped 2026-11-19) [V titles, view counts and descriptions; video contents
mostly not watched, so U].

| Channel / series | What it covers | Notes |
|---|---|---|
| **Sohil Rathi / OmegaLearn: "Mastering AMC 8" (~40 videos), "AMC 8 Fundamentals" (10 classes), "AMC 8 Advanced"** | Topic-organized (permutations, probability, sequences, geometry). Strategy chapters: "Casework: Divide & Conquer" (15K views), "Inverse Counting Strategy" (10K), "AMC 8 Math Class 2: Casework, Complementary Counting, Overcounting (PIE)" (69K). Also "9 Must Know Tips for the AMC 8" (22K), "META-SOLVING TECHNIQUES" (36K, answer-choice tricks with AMC 10/12 examples), "AMC 8 Last Day Review: Formulas & Strategies" (34K). | The market leader. Long lectures (25 to 95 min). The tips video's actual tip list is [U]. |
| **Six Minutes: "Six Minutes: AMC 8" (26 parts, 115 subscribers, about 1 month old)** | Mostly topics, but Part 19 "…Restrictions and Case Splits", Part 20 "Complementary Counting…", Part 23 "Diagrams and Estimation and Eliminating Wrong Answers", **Part 24 "Plug In Numbers and Work Backward from Choices"**, Part 25 "Time Management and Checking Your Answer". | The only series found with explicit answer-choice and test-craft episodes. Tiny audience. |
| **MathSigmas: "Siggy's AMC 8 prep series"** (Episode 1, 51 views, 4 weeks old) | 3 zones, 40-minute plan, "never leave a blank", "read the last sentence first". | New, a direct competitor on test strategy. |
| **AoPS YouTube (Richard Rusczyk, about 14 years old)** | Prealgebra / C&P curriculum videos: "Make a List" (17.5K), "Casework Counting Part 1" (42K), "Complementary Counting Part 1" (26K), "Speed Problem Solving" (35K). | Good pedagogy, dated, not AMC 8-branded. |
| **LIVE by Po-Shen Loh** | AMC 8 live problem reviews and mock-test solve parties (about 4K to 9K views each). | Problem walkthroughs, not method lessons. |
| **ThePuzzlr "AMC 8 Bootcamp"**, MATH-X, Pi Academy, WhyMath, Lanlan's Channel, AMC 8 Training (AlphaStar), Manya's Math Academy, HSN Academy | Year-by-year full solutions or topic classes (MATH-X 2024 full solution: 48K). | The bulk of AMC 8 YouTube is "solve test X". |
| Power Solve "AMC8 Last Minute TIPS: Guessing Strategy…" (1.9K), Think Academy "All You Need To Know For AMC 8" (20K, 6 years old), Bridge Math (new: "Equations and Parity", "Complementary Counting") | One-off tips videos. | |
| **Vantee (this channel)** | "AMC 8 Explained: Format, Scoring and Test-Day Strategy" (13 days old, 52 views), "Don't Just Grind AMC 8 Problems. Prepare Like This." (3 hours old). | **Already covers format and test-day strategy.** The strategy series should link to it, not repeat it. |

**What is missing:** no series teaches the *methods* one per video with "when to reach for it" signals. Nobody has a
dedicated AMC 8 video on **parity**, **symmetry**, **extremal / push-to-the-extreme** (min/max), **logic puzzles**,
**pairing**, or **organized listing**. Casework and complementary counting are covered (Sohil Rathi, AoPS) but as
hour-long lectures. Answer-choice tactics exist only in Six Minutes Part 24 (tiny) and Sohil Rathi's meta-solving video
(AMC 10/12 examples).

---

## Ranked strategies for the AMC 8 series

Ranking basis: LIVE tags since 2015 first, all-time tags second, how many curricula teach it third. Strategies LIVE
doesn't tag are placed by how many problems they apply to.

1. Casework (18 recent / 61 all-time; every curriculum)
2. Push to the extreme: optimization + extremal + bounding (22 / 70)
3. Logical deduction / logic puzzles (9 / 28)
4. Symmetry (7 / 18)
5. Parity (5 / 27)
6. Organized lists and trees: systematic listing (5 / 20; AoPS "Make a List", MATHCOUNTS "T")
7. Pairing and grouping (5 / 13)
8. Estimation and "closest to" (6 / 34; mostly early problems)
9. Testing answer choices / backsolving, merged with working backward (not tagged; about 68% of problems have numeric
   choices; work backwards has 1 / 13 tags; every curriculum)
10. Pattern recognition (3 / 14; AoPS 15.1, MATHCOUNTS "P")

Dropped for the AMC 8: invariants and coloring (5 / 0), small cases (1), induction (0). Complementary counting,
pigeonhole and inclusion-exclusion are excluded only because they are formula-series rows.

## Comparison with the current plan (`strategies.md`)

- Confirmed by both LIVE and the bank gap scan: **casework (#1), parity, symmetry, patterns, logic puzzles**.
- Evidence suggests **adding**: **"Push to the extreme" (optimization / extremal / bounding)**, which is 2nd most common
  on LIVE (15 recent) and currently "not planned" (the gap scan saw only 10 extremal questions, probably because the
  tagger counted them as other strategies). Also **testing answer choices / backsolving**, which every program teaches
  in some form, applies to about 68% of problems, and has almost no YouTube coverage. Possibly also **organized lists
  and trees** (systematic listing, 20 / 5) and **pairing and grouping** (13 / 5, good for short videos).
- Evidence suggests **down-weighting for the AMC 8**: **invariants and coloring** (5 tags, no coloring tag) and
  **working backward as a standalone topic** (1 problem since 2015; merge it with backsolving). Small cases has 1 tag.

## Second look: reading pass (2026-12-31)

All 275 problems of 2015–2026 (11 contests) with LIVE's solution, read by four Claude readers (one per problem, no second read, figures not in the input). Each named 0–2 decisive methods.
69 are plain topic knowledge, 206 turn on a method. Of the 206: 102 are covered by the ten strategies, 19 more by formula videos (remainders, complement, overcounting), 85 by neither.

| method | problems | 2022+ | #16–25 | taught by |
|---|---:|---:|---:|---|
| Cut and rearrange (cut, move, complete, outside − inside) | 26 | 9 | 15 | **nothing general** (triangle-area has "box minus corners") |
| Push to the extreme | 26 | 15 | 13 | strategy |
| Casework | 21 | 12 | 17 | strategy |
| Remainders, last digits | 21 | 8 | 8 | formula videos |
| Whole first (compare or combine totals) | 20 | 9 | 10 | **partly**: mean-sum, for averages only |
| Equal blocks / one unit | 19 | 10 | 10 | ratio formula video (bar model) |
| Organized lists | 16 | 7 | 6 | strategy |
| Pairing | 12 | 6 | 3 | strategy |
| Pick an easy number | 12 | 3 | 6 | **nothing** (percent touches it) |
| Most restricted first | 12 | 5 | 6 | AMC 10 "Count with restrictions" (being scripted) |
| Patterns 8, complement 8, rate comparison 8, draw a picture or table 7, parity 6, answer choices 6, symmetry 5, logic 5, simulate 5, working backward 4, estimate 3 | | | | |

Proposed: add three strategies (approved by the user 2026-12-31): **Cut and rearrange**, **Whole first**, **Pick an easy number**. Together they lift coverage from 121 to 164 of the 206.
Not proposed: equal blocks (the ratio video teaches it), restricted first (reuse the AMC 10 video), rate comparison (rate formula video), picture/table and simulate (few problems).
Model problems (shape only): cut 2017#25, 2018#20, 2023#19 · whole first 2017#13, 2022#16, 2024#24 · pick a number 2016#12, 2019#22, 2020#15.
Estimate (3), logic (5) and symmetry (5) rest on thin evidence since 2015; they are built, so keep them, but they are not the ones to promote first.

---

## Sources

LIVE by Po-Shen Loh (data pulled 2026-11-19):
- https://live.poshenloh.com/past-contests/concepts (index, all-contest totals)
- https://live.poshenloh.com/past-contests/concepts/casework (and the other 254 `/concepts/<slug>` pages; AMC 8 counts from each page's `__NEXT_DATA__`)
- https://live.poshenloh.com/past-contests/concepts/work-backwards, …/parity, …/symmetry, …/logical-deduction, …/optimization, …/extremal-argument
- https://live.poshenloh.com/past-contests/amc8/2024/problem/17 (pattern for the 525 problem pages, 2005 to 2026)
- https://live.poshenloh.com/images/past-contests/pdf/amc8-2026-exam.pdf

MAA (live maa.org pages return 403 to fetchers, so I used Wayback copies):
- 2026 AMC 8 Teacher's Manual: https://web.archive.org/web/20260309172249/https://maa.org/wp-content/uploads/2025/08/2026-AMC-8-Teachers-Manual.pdf
- 2026 AMC 8 Letter to Parents: https://web.archive.org/web/20250928221357/https://maa.org/wp-content/uploads/2025/08/2026-AMC-8-Letter-to-Parents-or-Guardians.pdf
- MAA AMC page (2026-27 dates, AMC 8 description): https://web.archive.org/web/20261108085056/https://maa.org/student-programs/amc/
- MAA AMC 8 FAQ (2024, eligibility under 14.5): https://web.archive.org/web/20240616155912/https://maa.org/math-competitions/amc-8
- MAA policies page (links the 2026-27 AMC 8/10/12 Policies PDF, which was not retrievable): https://web.archive.org/web/20261110071114/https://maa.org/student-programs/amc/maa-american-mathematics-competitions-policies/
- 2012 official AMC 8 booklet (instructions page; hosted by Think Academy): https://www.thethinkacademy.com/blog/wp-content/uploads/2026/09/2012AMC8.pdf

Cutoffs [S]:
- AoPS wiki, AMC historical results (Wayback): https://web.archive.org/web/20260922125724/https://artofproblemsolving.com/wiki/index.php/AMC_historical_results
- Cuemath summary of the same: https://www.cuemath.com/blog/amc-8-score-honor-roll-cutoffs/

Curricula:
- AoPS Prealgebra TOC sample: https://www.exodusbooks.com/samples/aops/66780TOC.pdf
- AoPS Intro to Counting & Probability TOC sample: https://www.exodusbooks.com/samples/aops/51888toc.pdf
- AoPS Intermediate Counting & Probability TOC sample: https://www.exodusbooks.com/samples/aops/66784TOC.pdf
- AoPS AMC 8/MATHCOUNTS Basics course: https://artofproblemsolving.com/school/course/catalog/mathcounts-basics
- MATHCOUNTS School Handbook 1998-99 (ERIC ED430781): https://files.eric.ed.gov/fulltext/ED430781.pdf
- MATHCOUNTS "Fun Problem-Solving Techniques": https://www.mathcounts.org/sites/default/files/u10081/7_Fun%20Problem%20Solving%20Techniques.pdf
- MATHCOUNTS strategy list in later handbooks [S]: https://www.home-school.com/Articles/math-counts.php
- AlphaStar curriculum: https://alphastar.academy/wp-content/uploads/2020/04/AlphaStar-Academy-Math-Curriculum.pdf and https://alphastar.academy/wp-content/uploads/2025/05/Math-Curriculum-MC25F-1.pdf
- RSM "Unpack the AMC 8": https://www.mathschool.com/blog/all/unpack-the-amc-8-series

YouTube (titles, views and descriptions from search pages, 2026-11-19):
- Mastering AMC 8 playlist: https://www.youtube.com/playlist?list=PLT9bNzqjDoMnF2rmrySRQF_c_gUjKkVMe
- AMC 8 Fundamentals: https://www.youtube.com/playlist?list=PLT9bNzqjDoMmMNsMAJ3g7C4ptRnPMMrpT
- 9 Must Know Tips: https://www.youtube.com/watch?v=mbWkK0PlmgE ; Meta-solving: https://www.youtube.com/watch?v=GmUWIXXf_uk
- Six Minutes AMC 8 Part 24: https://www.youtube.com/watch?v=nfgAUJ7rT1g ; Part 20: https://www.youtube.com/watch?v=E6EQbUUcrlg
- MathSigmas Ep. 1: https://www.youtube.com/watch?v=glQ1zTl4oaA
- AoPS "Make a List": https://www.youtube.com/watch?v=JRkCl8VMWn4 ; "Casework Counting Part 1": https://www.youtube.com/watch?v=HRjn9BcWHbA
- LIVE AMC 8 playlist: https://www.youtube.com/playlist?list=PLgTkKBA6LRqadVX-GuWFgus9048-avNLH
- Vantee "AMC 8 Explained": https://www.youtube.com/watch?v=r5xsZklOJpw

Not reachable: AoPS wiki problem pages (Cloudflare 403), maa.org live pages (403), amc-reg.maa.org statistics (521).
