# Build brief: 2026-12-28-coins-sum-24-sixty-gaps

Question `amc_practice_amc10_number_theory_template:c1-596` (AMC 10, level 4, no bank figure). Answer **C = 119** (index 2; the sizes are 11 and 13). Variant answer **9 and 13**.
Parent: `2026-11-19-coin-problems`, a Core Formula video whose "Example 3" is this same question.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Two coin sizes \(a < b\) have \(a + b = 24\) and no common factor greater than \(1\). Exactly \(60\) positive amounts cannot be made with them. What is the largest amount that cannot be made?"
Choices: A \(59\), B \(107\), C \(119\), D \(120\), E \(143\).

## What differs from the parent
- One question only: no formula intro, eggs, "one of each" example, 4-and-6 trap, McNugget pro tip or summary list. No 69, 60¢, 8, 12¢ coin or 43 anywhere.
- Kept: the 5-and-7 table and pair proof (28 of the lines are word for word the parent's) and the two equations. 5 and 7 are only the small test case here.
- New: the general count (`sol1-count` L6-L8), Solution 2 (pairs only, no coins), the story for choice A, the variant.
- Reuse the parent's code by copying what you need (never edit the parent): `kit.tsx` (`GX`, `GY`, `gc`, `GAPS`, `OPENERS`, `Cell`, `Arc`, `Coin`, `FigG`), `s2.tsx` (`Proof`, `Count`), `s3.tsx` (`Q3`, `Ex3Solve`, `Ex3Wrong`).
  Line indexes and scene splits differ, so re-map every cue.

## Colours
a = blue `C.blue`, b = violet `C.violet`, can be made = green `C.primary`, gap = amber `C.amber` with a small ✗ (colour is never the only cue), wrong choice = red, right answer = `C.green`.

## Not on screen too early
- Sizes 11 and 13 (as coins): not before `sol1-solve` L4. The coins show only "a" and "b" until then. 10 and 12 not before L3's last words.
- 119, or any mark on C: not before the end of `sol1-solve` L5 (outside the neutral choice row). L6 turns choice C green.
- 23 as "last gap": not before `sol1-last` L2. The cell 23 is an ordinary white cell until L1.
- Formula `ab - a - b`: not before `sol1-last` L4. 12 as the gap count: not before `sol1-count` L6.
- Variant: 117 not before `variant-answer` L1, 9 and 13 not before the end of L2.

## Figures
**Figure G (table for 5 and 7)**: amounts 0-34, cell n at column n mod 5, row floor(n / 5). Cell 128 x 86, top-left (110 + 138c, 170 + 96r): x 110-790, y 170-832. Headers at y 106. Right panel x 860-1860.
Openers (violet ring): 0 (col 0, row 0), 7 (col 2, row 1), 14 (col 4, row 2), 21 (col 1, row 4), 28 (col 3, row 5). Gaps: 2 | 4, 9 | 1, 6, 11, 16 | 3, 8, 13, 18, 23. 23 sits directly above 28.
Arc 14 -> 21 wraps down and left. "Below" = further down the screen = bigger.
**Pair strip P**: 0-11 on top, 23-12 underneath, so each column adds to 23. Cells 112 x 96, column j at x = 290 + 124j, rows y 300 and 440. Each column has exactly one green and one amber.
**Bar B (Solution 2)**: a bar from "0" to "last gap", x 260-1660, y 380-480. Mark it "not a map of where the gaps are": two equal halves labelled "gaps" (amber) and "can be made" (green).

## Scenes
- **intro**: from frame 0 two coins "?" and "?" (blue, violet, same size) and a counter chip "60 amounts they can't make"; on "biggest" a "largest = ?" chip.
- **question**: L0 the full question card is already up. L1 coins become "a" and "b", `a + b = 24`, `a < b`. L2 marks "no common factor greater than 1" and "Exactly 60 positive amounts". L3 marks "largest amount". L4 choices light up as read, all neutral.
- **asked**: L0 chips "any number of each" and "0 is OK". L1 label "gap = can't be made"; chips "60 gaps", "last one = ?".
- **try1**: card, choices, countdown only.
- **sol1-columns**: L0 tag "test pair: 5 and 7" and coins 5, 7; Figure G fills row by row, all white. L1 headers, then a +5 arrow 1 -> 6 -> 11. L2 mini column in the right panel, "works -> all below work" (Figure G stays white).
  L3 column 0 green, tag "no coins". L4 +5 stays in its column; a 7 coin appears. L5 arc 0 -> 7, column 2 green from 7 down. L6 arcs to 14 (column 4), then 21 (column 1). L7 arc to 28 (column 3).
- **sol1-last**: L0 the rings 7, 14, 21, 28 pulse in turn; chip "no common factor -> 4 different columns". L1 every cell above a ring turns amber. L2 arrow -5 from 28 up to 23, `28 - 5 = 23`, thick ring on 23.
  L3 rows `4 \cdot 7 \to (a-1)b` and `(a-1)b - a`. L4 `(a-1)b - a = ab - b - a`.
- **sol1-count**: L0 strip P builds; 0-23 and 1-22 light up on the words. L1 a sample pair joins, "23?" struck out. L2 tag "at most one green". L3 `11 = 3 \cdot 7 - 2 \cdot 5` beside a small Figure G (11 is two rows above 21). L4 `23 - 11 = 12 = 7 + 5`.
  L5 general row `gap = 7k - 5j`, `23 - gap = 7(4-k) + 5(j-1)` with "neither goes below 0"; all 12 columns flash. L6 `24 \div 2 = 12`. L7 `0 \ldots (ab-a-b)`: `ab - a - b + 1` amounts, tag "+1 because we count 0".
  L8 `ab - a - b + 1 = (a-1)(b-1)` with a small check `4 \cdot 6 = 24`, then `\dfrac{(a-1)(b-1)}{2}` = number of gaps.
- **sol1-solve**: Figure P leaves; chip `a + b = 24` stays. L0 `\dfrac{(a-1)(b-1)}{2} = 60`. L1 `(a-1)(b-1) = 120`. L2 `(a-1) + (b-1) = 24 - 2 = 22`. L3 boxes "sum 22", "product 120", then `10 + 12`, `10 \times 12`.
  L4 `a = 11`, `b = 13`, coins fill in, "no common factor ✓". L5 `143 - 11 - 13 = 119` (strong beat, chime at the end). L6 choice C green.
- **sol2**: L0 the coins go back to "a" and "b" and slide aside. L1 a small strip P, chip "no common factor bigger than 1". L2 Bar B with its halves. L3 `60` in each half, `60 + 60 = 120`, tag "0 is one of the 120". L4 tick marks 0, 1, 2, ..., 119 and `120 - 1 = 119`, C green.
  L5 `12 + 12 = 24`, `24 - 1 = 23 ✓`. L6 chip "know how many gaps, not the coins -> use this".
- **traps**: one card per choice. L0 A `60 - 1 = 59`, "forgot to double". L1 A `2 \cdot 13 + 3 \cdot 11 = 26 + 33 = 59` and B `4 \cdot 13 + 5 \cdot 11 = 52 + 55 = 107`, both "can be made". L2 D `120`, "forgot - 1"; E `11 \times 13 = 143`, "just a × b".
- **variant**: L0 new coins "a", "b", `a + b = 22`, "no common factor bigger than 1". L1 "largest amount that can't be made = 95", "a = ?, b = ?". **try2**: that card and the countdown.
- **variant-answer**: L0 `ab - (a + b) = ab - 22`. L1 `ab - 22 = 95`, `ab = 95 + 22 = 117`. L2 boxes "sum 22", "product 117", then `9 + 13 = 22`, `9 \times 13 = 117`; coins fill in, "no common factor ✓", chime at the end.
- **recap**: L0 `(a-1) + (b-1)` and `(a-1)(b-1)` with "sum" and "gaps × 2". L1 "last gap = 2 × gaps - 1" and the chip "no common factor bigger than 1". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 59: `60 - 1`, forgot to double · B 107: can be made (four 13s and five 11s) · D 120: forgot to take away 1 · E 143: only `a × b`.

## Thumb
Chip "AMC 10 Practice", hook **"Find the Last Gap"** ("Gap" red). Figure: two big coins "a" and "b" with a "sum 24" tag and an amber "60 gaps" chip. No 11, 13, 119 or table.

## Voice watch-list
Lone letters "a" and "b" ("a times b" must not become "eighty"). If `--check` flags one, reword only that line, keep its caption in `captions`, and list it.

## As built (notes)
- Files: `kit.tsx` (parent's kit, words-based `cue`), `tab.tsx` (sol1-columns, sol1-last), `cnt.tsx` (sol1-count), `Composition.tsx` (the rest + Thumb).
- Column headers are the digits 0-4 with a "← remainder" label (the "rem N" text did not fit a 138 px column at 48 px).
- sol1-solve and sol2 carry the choice row (y 738) so choice C turns green there; the 119 chip and the `= 119` row appear on the spoken "one hundred nineteen" in L5.
- sol2's strip P is a schematic: columns 0..3 against L, L-1, L-2, L-3, one green and one gap each: 0 is made, 1-3 are gaps, so L is a gap and L-1..L-3 are made (true for 11 and 13); tag "L = last gap".
