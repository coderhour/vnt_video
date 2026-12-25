# Builder brief: 2026-12-25-three-averages-eight-six

Question id: `amc_practice_amc10_mock_test_template:c4-125` (AMC 10, level 4)
Prompt: For two positive numbers, the arithmetic mean is \(8\) more than the geometric mean, and the geometric mean is \(6\) more than the harmonic mean. (The harmonic mean of \(x\) and \(y\) is \(\frac{2xy}{x+y}\).) What is the larger number minus the smaller?
Choices: A 8√7, B 12√7, C 16√7, D 8√46, E 8√55. Answer **16√7 (C)**; averages H = 18, G = 24, A = 32; numbers 32 ± 8√7 (≈ 53.17 and 10.83).
Core trick: AM × HM = GM² gives the sum and the product; then (x − y)² = (x + y)² − 4xy.
`verify.py` asserts every number below. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. 59 lines, `caption_digits: true` + `captions` map.
Hook pattern: **which is bigger / guess first** (gap between the numbers vs 14). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
`CHAPTERS` in meta.json = placeholder for the chapter lines from tts.py.
Duplicate check: none. Nearest: `2026-11-19-am-gm` (formula video, AM ≥ GM) and `2026-12-24-three-speeds-average-twelve` (counting speeds); neither links the three means.

Title (54 chars): "3 Averages Give Away 2 Secret Numbers | AMC 10 Algebra". Thumb hook: **"How Far Apart?"**
Pairs considered: (1) the chosen one; (2) "Gaps of 8 and 6: Find the Gap" + "Closer or Farther?" (gap of what?); (3) "AM, GM, HM: Three Means, One Rule" + "8 and 6 Apart" (only works if you know the letters);
(4) "Think It's 8√7? You're Halfway!" + "Don't Stop Yet" (hints at the answer); (5) "A Pinwheel Solves This Averages Problem" + "Two Gaps, One Hole" (needs the solution).
(1) beats (2) because it reads as a puzzle without having seen the question.

## Global rules
- Never show 16√7 as a result, a highlighted choice C, or 42.3 before `sol1-square` line 6 (chime at the END of that line). The five choices in `question` all look the same.
- Never show x or y at a position on a number line, or the values 53.17 / 10.83, before `sol1-square` line 7. In the intro and the Thumb the two numbers are "?" chips floating above the line, never outside the outer averages (that gives the guess away).
- The values 18, 24, 32 not before `sol1-solve` line 3 (24) and line 4 (all three). Until then the averages carry names or letters only.
- "A × H = G²" as a general rule not before `sol1-link` line 6 (line 4 shows only 25 × 9 = 225 = 15²).
- In solution 2 don't show 24 or 32 before `sol2-ratio` line 4, nor 16√7 before `sol2-center` line 4.
- Variant: 40 and 10 only at `variant-sol` line 3, chime at its end. 5/4, 20 and 25 not before their lines.
- KaTeX with `\dfrac`, digits ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Decimals only on screen with "≈" (≈ 42.3), never spoken.

## Colors (same everywhere)
Arithmetic mean A = teal `#0ea5a4` (not the success green, which is for answers); geometric mean G = violet `#7b61ff`; harmonic mean H = amber; number x = blue; number y = pink; traps red.

## Shared figure: number line (true scale)
Linear, 25 px per unit, screen x = 160 + 25·value (0 → 160, 64 → 1760), y ≈ 430. H 18 → 610, G 24 → 760, A 32 → 960, y 10.83 → 431, x 53.17 → 1489. Gap braces: 6 = 150 px (H–G), 8 = 200 px (G–A).
Intro / question / asked use the same line with NO scale numbers and no zero mark, just the three pins and the braces, zoomed: H at x = 435, G at 885, A at 1485 (75 px per unit: 450 px for 6, 600 px for 8).

## Shared figure: pinwheel square (true scale)
600 px square, top-left (160, 200). x side = 498.5 px, y side = 101.5 px, hole = 397 px. Offsets from the top-left corner (left, top, width, height):
top rectangle (0, 0, 498.5, 101.5); right (498.5, 0, 101.5, 498.5); bottom (101.5, 498.5, 498.5, 101.5); left (0, 101.5, 101.5, 498.5); hole (101.5, 101.5, 397, 397).
They tile the square exactly, no gaps or overlaps. Labels x (blue) and y (pink) go outside the square on each side; "x − y" inside the hole. Equation rows on the right panel, x from 860.

## Scenes (line numbers from 0)
**intro** (≤ 8 s; everything on screen from frame 0): zoomed line with pins "harmonic mean", "geometric mean", "arithmetic mean", braces 6 and 8; two "?" chips (blue, pink) floating above the middle. Line 0: a long brace under everything draws, "6 + 8 = 14". Line 1: two equal cards "closer than 14?" and "farther than 14?" pulse on "closer" / "farther".

**question**: full question card visible at once (≈ 8 s), small line figure under it. Marks as spoken: 0 "arithmetic mean", "8 more"; 1 "6 more"; 2 the harmonic formula \dfrac{2xy}{x+y}; 3 "larger number minus the smaller"; 4 choices A, B, C; 5 choices D, E; 6 name line, nothing new.

**asked**: three definition cards in one row. 0: A card \dfrac{x+y}{2}. 1: G card \sqrt{xy}. (H card \dfrac{2xy}{x+y} fades in with line 1's end as already given.) 2: "x > y", "A − G = 8", "G − H = 6", and the goal "x − y = ?" boxed. The letters A, G, H appear on the cards here, because the voice uses them later.

**try1**: `<Countdown seconds={5}>`, question and choices visible.

**sol1-link**: numbers 5 and 45 big at the top; three rows fill in.
1: "5 + 45 = 50", "50 / 2 = 25". 2: "5 × 45 = 225", "√225 = 15". 3: "2 × 225 / 50 = 450/50 = 9". 4: "25 × 9 = 225 = 15²", 25 / 9 / 15 travel from their rows into this one.
5: \dfrac{x+y}{2} \times \dfrac{2xy}{x+y}: strike BOTH (x + y) on "the sum cancels", then BOTH 2s; "= xy" stays on "only the product is left". 6: "A × H = xy = G²" in a frame; it stays as a small reminder chip in sol1-solve and sol2-ratio.

**sol1-solve**: algebra rows, one per step. 0: three chips "H = G − 6", "G", "A = G + 8" on the unscaled line. 1: "(G + 8)(G − 6) = G²". 2: "G² + 8G − 6G − 48 = G²", then "G² + 2G − 48 = G²". 3: both G² fade: "2G − 48 = 0", "2G = 48", "G = 24". 4: H = 18, G = 24, A = 32 as pin values, braces 6 and 8 still there (24 − 6, 24 + 8).

**sol1-square**: pinwheel left, rows right.
0: "x + y = 2 × 32 = 64", "xy = 24² = 576". 1: empty square outline draws, side labelled "x + y = 64". 2: the four rectangles slide in one after the other (top, right, bottom, left), each labelled x and y; counter ×1…×4. 3: hole lights up; show its top side as "x minus y": on the row of the hole's top edge the top rectangle's length x overhangs the left rectangle's width y, so mark x, take away y, left x − y. 4: "(x − y)² = 64² − 4 × 24²". 5: "= 4096 − 2304 = 1792". 6: "1792 = 256 × 7 = 16² × 7", then "x − y = 16√7", green Answer badge, choice C, chime at the end.
7: number line at true scale: y (≈ 10.8), 18, 24, 32, x (≈ 53.2), long brace "16√7 ≈ 42.3" over the brace "14"; the intro card "farther than 14?" gets a check. Hold 1.5 s.

**sol2-ratio**: reminder chip "A × H = G²".
0: "A × H = G × G" → "\dfrac{A}{G} = \dfrac{G}{H}" (divide both sides by G and by H: show "÷ (G × H)" on both sides). 1: chain H → G → A with two equal arrows "× m". 2: bar "G − H = 6" with arrow "× m" to bar "A − G = 8" (bars 6 : 8 to scale) and the row "mG − mH = m(G − H)". 3: "m = 8/6 = 4/3". 4: bar for G in three equal parts, a fourth equal part added = A; the fourth part labelled 8, then all parts 8: "G = 3 × 8 = 24", "A = 4 × 8 = 32".

**sol2-center**: true-scale number line, but x and y sit at 32 ± d with only the letters. 0: A = 32 in the middle, equal arrows d left and right, "32 − d", "32 + d", small note "sum = 64, and the d's cancel". 1: "(32 + d)(32 − d) = 32² − d²", then "32² − d² = 24²". 2: "d² = 32² − 24² = 1024 − 576 = 448". 3: "448 = 64 × 7", "d = 8√7". 4: both d arrows light up one after the other: "2 × 8√7 = 16√7", green check, choice C, chime at the end. 5: tip card with two lines: "gaps known → ratio", "average + product known → middle ± d".

**traps** (one red card per line, each with its sum):
0: A "d = 8√7" on the half line, "x − y = 2d". 1: B "2√(24² − 18²) = 2√252 = 12√7", right pair "32 and 24" beside it. 2: D "64² − 2 × 576 = 2944, √2944 = 8√46", pinwheel with only two rectangles colored. 3: E "64² − 576 = 3520, √3520 = 8√55", pinwheel with one colored; on "FOUR" all four light up.

**variant**: the unscaled line again with braces 4 (H–G) and 5 (G–A), lengths 4 : 5 (e.g. 400 and 500 px); changed numbers highlighted. Line 1: "x = ?, y = ?".
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: 0: "4 → 5, m = 5/4". 1: bar of four equal parts of 5 = 20, fifth part added = 25. 2: "d² = 25² − 20² = 625 − 400 = 225", "d = 15". 3: line with 10, 25, 40 and two arrows of 15; "40 and 10" green badge, chime at the end. 4: "xy = 40 × 10 = 400, x + y = 50, H = 2 × 400 / 50 = 16 = 20 − 4", check.

**recap**: 0: "A × H = G²" with the three words spelled out. 1: small pinwheel + "(x − y)² = (x + y)² − 4xy". 2: SignOff.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; lines "How Far", "Apart?" ("Apart?" in red). Right side (~680 px wide): a thick line with three pins (amber, violet, teal; no words, no letters), braces "6" and "8" (≥ 90 px digits, lengths 3 : 4, e.g. 240 and 320 px), and two big "?" balls (blue, pink) floating above the middle of the line. No 14, no √7, no choices. Must read at scale 0.25.
