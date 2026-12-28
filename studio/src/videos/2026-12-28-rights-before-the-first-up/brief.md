# Build brief: 2026-12-28-rights-before-the-first-up

Question `amc_practice_amc10_counting_template:c1-311` (AMC 10, level 4, no bank figure). Answer **C = 3/2** (index 2). Variant answer **7/5**.
Parent: `2026-12-25-first-ace-52-cards` (same idea: k special items cut the rest into k + 1 gaps with equal averages).
`narration.json` and `verify.py` are the contract. 57 lines, 0-indexed within a scene (L0 = first). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `<Countdown seconds={5}>` with the question card visible, chime at the END of each reveal line.
`captions` is keyed by the exact line text: if a line is reworded, change its key too. Hook pattern: guess first. App only (`"mp4": "pending"`): do NOT render video.mp4.

Prompt (verbatim): "A path from \((0,0)\) to \((6,3)\) is chosen at random. Each step moves \(1\) unit right or \(1\) unit up. All such paths are equally likely. What is the expected number of right steps before the first up step?"
Choices: A \(1\), B \(\frac{6}{5}\), C \(\frac{3}{2}\), D \(2\), E \(3\).

## What differs from the parent
- Steps, not cards: 6 right steps cut by 3 up steps into **4** gaps (parent: 48 cards, 4 aces, 5 gaps). No card, ace, deck, joker or suit anywhere.
- The answer is the gap ALONE: 6/4 = 3/2. The parent adds 1 for the ace; here there is **no +1** (the up step isn't counted).
- Gaps can be empty (the sample path has a 0 gap), said and shown. sol1-tiny is the parent's table with U for A and R for o.
- Solution 2 = the parent's "follow one card", with one step. Solution 3 is new (count all 84 paths); the joker circle is gone.
- All trap stories are new. The variant asks for the LAST gap with the roles of right and up swapped.

## Look
- Right step = blue (#3b82f6) arrow or tile "R"; up step = gold (#f59e0b) arrow or tile "U". Same colours in the variant (there the BLUE steps are the cutters). Counted steps get a green outline #0cc281. Painted step (sol2) = purple #7b61ff.
- **Grid** (6 x 3, y up): unit 120 px, (0,0) at pixel (220, 560), so (x, y) -> (220 + 120x, 560 - 120y); right end 940, top 200. Label (0, 0) and (6, 3). Panel for text and equations: x 1040 to 1860, y 180 to 580.
- **Tile row**: nine tiles 108 x 90, centre x = 480 + 120(k - 1) for step k (480 to 1440), y = 690. Brackets at y = 750, sizes at y = 800.
- **Sample path** `R U RRR U U RR`: corners (0,0) (1,0) (1,1) (4,1) (4,2) (4,3) (6,3). Ups are steps 2, 6, 7. Gaps 1, 3, 0, 2 (sum 6): on the grid they are the horizontal runs at heights 0, 1, 2, 3.
  Bracket centres: gap 1 x = 480 (step 1), gap 2 x = 840 (steps 3-5), gap 3 x = 1140 (empty: a thin caret between tiles 6 and 7), gap 4 x = 1380 (steps 8-9).
- **Swapped path** `RRR U R U U RR`: corners (0,0) (3,0) (3,1) (4,1) (4,3) (6,3). Ups are steps 4, 6, 7. Gaps 3, 1, 0, 2. Bracket centres 600, 960, 1140 (caret), 1380.
- Paths always follow grid lines, one step at a time; never tween a path diagonally.
- Fractions with `\dfrac`, digits >= 48 px.

## Not on screen too early
- The word "gap", brackets and the four heights: not before sol1-gaps L1.
- `6/4` not before sol1-add L0. `3/2`, 1.5 or a tick on C not before sol1-add L1 (the neutral choice row is fine).
- `126/84` not before sol3 L5. 7/5, 7/4 and "5 gaps" not before variant-sol. In variant / try2 don't colour one kind of step as "the cutters".
- The sample path is ONE path; its gaps are not equal. Label it "this path" and use "average" only for 6/4. Never draw four equal gaps in it.

## Scenes
- **intro** (at most 8 s): grid from frame 0. L0: six R and three U tiles shuffle into place (end order = sample path). L1: a dot at (0,0) with a "?" and two faint arrows, right and up. Don't walk the path: no count yet.
- **question** (hold 0.5): the full card and the empty grid from frame 0. L0 marks (0, 0) and (6, 3). L1 one right arrow, one up arrow, "equally likely". L2 underlines "expected number" and "right steps before the first up step". L3 / L4 choices pulse as read, all neutral. L5 no change.
- **asked**: L0 "expected = average over all paths". L1 two small grids side by side (unit 90): left `RRRRR U U R U`, corners (0,0) (5,0) (5,2) (6,2) (6,3), tag "5"; right `U RR U RRR U R`, corners (0,0) (0,1) (2,1) (2,2) (5,2) (5,3) (6,3), tag "0". Don't average the two. L2 chips "6 right steps" and "3 up steps"; they stay.
- **try1** pause: card, choices, countdown.
- **sol1-gaps** (chapter "Solution 1: Four gaps"): L0 the sample path is walked on the grid; each step drops its tile into the row. L1 U tiles turn gold and grow. L2 brackets one by one: before, two between, after; counter to "4 gaps". L3 sizes 1, 3, 0, 2 on their words, each lighting its run on the grid (height 2: just the point (4, 2)); "empty is OK" at the caret. L4 `1 + 3 + 0 + 2 = 6`. L5 gap 1 (step 1) gets the green outline, the rest dims.
- **sol1-tiny** (hold 1): L0 a 2 x 2 mini grid and four tiles. L1 table, rows about 90 px apart from y = 190: UURR 0,0,2 / URUR 0,1,1 / URRU 0,2,0 / RUUR 1,0,1 / RURU 1,1,0 / RRUU 2,0,0; heads gap 1, gap 2, gap 3. L2 column sums 4, 4, 4 on the three words, then "same average".
- **sol1-swap** (hold 0.5): L0 grid, sample path and row; blocks gap 1 (1 tile) and gap 2 (3 tiles) lift. L1 they trade sides of the first U, sizes 3, 1, 0, 2; the grid shows the swapped path with the old one as a ghost; "just as likely". L2 `1 then 3` ⇄ `3 then 1`. L3 swap arrows under pairs 1-2, 2-3, 3-4, then `avg gap 1 = avg gap 2 = avg gap 3 = avg gap 4`.
- **sol1-add** (hold 1): L0 `6 \div 4 = \dfrac{6}{4}`, tag "average for gap 1". L1 both halved: `\dfrac{6 \div 2}{4 \div 2} = \dfrac{3}{2}`, result on its words, Answer badge "C", chime. L2 `= 1\tfrac12`, "average, not one path".
- **sol2** (chapter "Solution 2: Follow one step", hold 1): L0 sample row; tile 4 (an R) turns purple. L1 rule "counts only if it's before all 3 ups"; here U at step 2 comes first: grey "not this time". L2 other R tiles fade; four slots for purple R, U, U, U; the purple tile visits each slot, "first in 1 of 4" -> `\dfrac14`. L3 "counts 1 with chance 1/4, else 0" -> "adds `\dfrac14` on average". L4 `6 \times \dfrac14 = \dfrac64 = \dfrac32`, green check, chime. L5 pill "Use it when one step's chance is quick to find".
- **sol3** (chapter "Solution 3: Count the paths", hold 1): L0 nine empty slots, three U drop in; `\dbinom93 = \dfrac{9 \cdot 8 \cdot 7}{3 \cdot 2 \cdot 1} = 84`. L1 slots `R R U _ _ _ _ _ _`, "6 left, 2 are U". L2 `\dbinom62 = \dfrac{6 \cdot 5}{2} = 15`. L3 table: starting rights 0 1 2 3 4 5 6; paths 28 21 15 10 6 3 1, filled on their words (28 = `\binom82`, 21 = `\binom72`, small labels), "total 84". L4 third row "rights x paths" 0 21 30 30 24 15 6, sum 126. L5 `\dfrac{126}{84} = \dfrac32` (divide both by 42), check, chime. L6 pill "slower, but a great test".
- **traps** (chapter "Common traps", hold 0.5), one red card per choice, earlier ones small on the left: L0 **D 2**: `6 \div 3 = 2`. L1 sample row, gap 4 (steps 8-9) flashes red "forgotten gap". L2 **B 6/5**: `6 \div 5`, the 5 ringed, "only 4 gaps". L3 **A 1**: 1.5 on a number line, arrow down to 1, "don't round an average". L4 **E 3**: the three U tiles counted, "ups, not rights".
- **variant** (chapter "Your turn: a variant"): grid 4 x 7, unit 90, (0,0) at pixel (220, 810), so (x, y) -> (220 + 90x, 810 - 90y); top 180. L0 end points and `(4, 7)`. L1 "equally likely"; highlight the top right corner. L2 "up steps after the LAST right step". No sample path yet.
- **try2** pause: variant card and countdown.
- **variant-sol** (hold 1): sample `U R UU R UUU R R U`, corners (0,0) (0,1) (1,1) (1,3) (2,3) (2,6) (4,6) (4,7); vertical runs at x = 0, 1, 2, 3, 4 are the gaps 1, 2, 3, 0, 1 (sum 7), labelled "one path". L0 four R marked as cuts, "5 gaps". L1 `7 up steps, 5 equal averages`. L2 the run at x = 4 outlined green; `\dfrac75`, chime. L3 red card `\dfrac74`, the gap before the first R flashes.
- **recap** (chapter "Recap", hold 1.5): L0 the sample row with its four brackets, "equal averages". L1 `3 \text{ cuts} \to 4 \text{ gaps}`, `\dfrac64 = \dfrac32`. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
D 2: 6 / 3, right only if every path ended with an up · B 6/5: one gap too many · A 1: 3/2 rounded down · E 3: the number of up steps · (variant) 7/4: one gap missed.

## Thumb
Chip "AMC 10 Practice", hook **"Which Way Next?"** ("Next?" red). Figure: the 6 x 3 grid with end dots, a runner dot at (0, 0), one arrow right and one arrow up, each with a "?". No brackets, no path cut into runs, no numbers from the choices.
Title: "How Far Before the First Up Step? | AMC 10 Probability" (54 characters); shares no word with the hook.

## As built
Asked, pauses: compact question card + choices + figure. Scenes follow the plan above; sol2 uses four slots for the purple R, sol3 shows two rows (start, paths) then a product row. Variant grid 4 x 7 with the 11-tile row on the right.
