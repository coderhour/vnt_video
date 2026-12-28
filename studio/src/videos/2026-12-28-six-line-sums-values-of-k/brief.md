# Build brief: 2026-12-28-six-line-sums-values-of-k

Question `amc_practice_amc10_mock_test_template:c1-983` (level 4). Answer **C = 3** (index 2; k is 2, 4 or 6). Variant (1 to 6 in 2 rows × 3 columns) answer **2** (k is 2 or 4).
Parent: `2026-11-18-grid-1-to-9-lines` (AMC 8, "largest number of odd sums", answer 6). Take its `board.tsx` (Board, Tiles, sum labels, colors) and `sol1-rule` scene.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "The numbers \(1\) to \(9\) are placed in a \(3\times 3\) grid, one in each square. Let \(k\) be the number of rows and columns, out of all \(6\), whose sum is odd. How many different values can \(k\) take?"
Choices: A \(1\), B \(2\), C \(3\), D \(4\), E \(7\).

## What differs from the parent
- The question is how many values k can take, not the largest k. **6 is not the answer and not a choice here.** The choice letters, the traps and the variant are all new.
- Do not copy the parent's `sol1-build`, `sol2` (odd maps), `traps` or `variant` scenes. `sol1-rule` is word for word the same.
- The solution has two jobs: rule values out (`sol1-limit`), then build a grid for each value left (`sol1-build`).

## Figure
- Board as in the parent: cell (row, col) at x = 180 + 162·col, y = 190 + 162·row, size 150. Row sums right of the board from x = 688, column sums below from y = 682.
- Number tiles 88 px at x = 900 + 104·(n − 1), y = 724 (tile 9 ends at x = 1820). Text and equations go in the right panel, x 900–1840, y 190–680.
- Odd sum = orange, even sum = blue, odd-number cell = orange tint, in every scene. Sums appear only when read, except the four silent ones noted below.
- Grids, by rows (`verify.py` checks all sums):
  - k = 2: `1 2 3 / 4 5 6 / 7 8 9`, rows 6, 15, 24, columns 12, 15, 18.
  - k = 4: `1 3 5 / 7 2 4 / 6 9 8`, rows 9, 13, 23, columns 14, 14, 17.
  - k = 6: `1 3 5 / 7 2 4 / 9 6 8`, rows 9, 13, 23, columns 17, 11, 17.
- Variant board: the same cells, rows 0 and 1 only; row sums from x = 688, column sums from y = 520. Tiles 1 to 6 only.
  - k = 4: `1 2 3 / 4 5 6`, rows 6, 15, columns 5, 7, 9.
  - k = 2: `1 5 2 / 3 4 6`, rows 8, 13, columns 4, 9, 8.

## Not on screen too early
- Grids stay empty until `sol1-build`. No list of possible k before sol1-limit L4.
- The count "3 values", or a tick on C, not before sol1-build L7 (at "three"). No "1 of 3" counter or numbered slots before that: chips read `k = 2`, `k = 4`, `k = 6`.
- Intro: "5 odd sums?" stays a plain question, with no cross and no tick. It is settled at sol1-limit L5.
- Variant: 2 and 4 as k values not before variant-answer L2, the answer 2 not before L7.

## Scenes
- **intro**: empty grid with six "?" sum slots from frame 0, tiles 1–9, card "Exactly 5 odd sums?".
- **question**: L0 first sentence of the prompt. L1 k sentence, the 3 rows then the 3 columns sweep. L2 last sentence and the choice row. L3 nothing new.
- **asked**: L0 arrows to the six slots, "6 sums". L1 "k = number of odd sums"; the slots stay "?". L2 "the biggest k" crossed, "how many values of k?" highlighted.
- **sol1-rule** (as parent): L0 "a + b + c odd?". L1 "+ even: no change". L2 "1 odd -> odd", "3 odds -> odd". L3 `1 + 2 + 4 = 7`, 1 tinted. L4 tiles 1, 3, 5, 7, 9 tinted, "5 odds".
- **sol1-limit** (right panel; the board stays empty, with a small "odds in this row" counter beside each row):
  - L0 "even line: 0 or 2 odds"; the totals `0, 2, 4, 6` with 5 missing (from three 0s and 2s).
  - L1 "odd count + odd count + even count = even", "not 5".
  - L2 "odd rows: 1 or 3". L3 "odd columns: 1 or 3".
  - L4 a small table of sums: `1 + 1 = 2`, `1 + 3 = 4`, `3 + 1 = 4`, `3 + 3 = 6`.
  - L5 number line 0–6 with 0, 1, 3, 5 greyed; the intro card "Exactly 5 odd sums?" returns and gets its cross.
  - L6 two job cards: "1. Rule out" ticked, "2. Build a grid" open. Mark 2, 4, 6 with "?".
- **sol1-build**: L0 tiles fly in, row by row. L1 middle row 15 and middle column 15 turn orange; the silent sums 6, 24, 12, 18 are small and blue; chip `k = 2` ticked.
  L2 board clears, then 1, 3, 5 on top, 7 at (1,0), 9 at (2,1), as each is said. L3 2 at (1,1), 4 at (1,2), 6 at (2,0), 8 at (2,2). L4 sums as read, chip `k = 4` ticked.
  L5 6 and 9 trade places at (2,0) and (2,1) along two arcs; the column sums clear first. L6 sums as read, chip `k = 6` ticked. L7 all three chips, "3 different values", C green.
- **sol2**: L0 the k = 6 grid, all cells outlined. L1 `9 + 13 + 23 = 45`. L2 "45 is odd -> 1 or 3 odd rows". L3 `17 + 11 + 17 = 45`. L4 "(1 or 3) + (1 or 3) = 2, 4 or 6".
  L5 the three finished grids as small boards with their k chips, "3 values". L6 tip card "Know the grand total? Use it."
- **traps**: choice row visible, each choice struck as it is explained.
  - L0 E: strip 0 1 2 3 4 5 6, all lit, "7 numbers". L1 1, 3, 5 go grey, then 0.
  - L2 D: strip 0 2 4 6 lit, "4 numbers". L3 0 goes grey, "5 odds -> at least one odd row".
  - L4 A: the k = 2 grid alone, "stopped at one value". L5 B: chips `k = 2`, `k = 4`, and an empty `k = 6` chip. L6 the two job cards, both ticked.
- **variant**: L0 empty 2 × 3 grid, tiles 1–6. L1 five "?" slots (2 right, 3 below) and "k = odd sums out of 5. How many different values?"
- **variant-answer**: L0 `1 + 2 + … + 6 = 21`, "1 odd row". L1 "columns total 21 -> 1 or 3 odd columns". L2 `1 + 1 = 2`, `1 + 3 = 4`, then "k = 2 or 4 ?".
  L3 first grid fills. L4 its sums as read, `k = 4` ticked. L5 second grid fills. L6 its sums as read, `k = 2` ticked. L7 "2 different values", green.
- **recap**: L0 key idea card. L1 "Rule out -> build the rest". L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each
A 1: stops after k = 2 · B 2: finds 2 and 4, never tries for 6 · D 4: counts k = 0 too · E 7: counts every number from 0 to 6.

## Thumb
Chip "AMC 10 Practice", hook **"Every Possible Count?"** ("Count?" red). Figure: the empty 3 × 3 grid with six "?" sum slots and a few loose number tiles. No filled grid, no list of k values, no 3.
Title: "Which Values Can k Take in This Grid? | AMC 10 Number Theory" (60 characters).

## As built
- Text >= 48 px: the question card is 48 px, choices at y 515; pause cards use a 0.56-scale countdown ring (heading is a separate 64 px label); no per-row "odds" counters in sol1-limit (all in the right panel).
- sol1-limit L5 intro card is struck at "exactly five"; traps L4 shows the k = 2 grid on the board; the k = 6 chip in traps L5 is a dashed `k = 6`. Cues come from words.json (`t()` / `sq()` throw when a phrase is missing).
- Review: sol1-limit keeps the four sums on screen through L5 with the number line below (y 470), jobs on top in L6; sol2 grids stay until the tip card; variant-answer L5 moves 2, 3 and 4 together.
