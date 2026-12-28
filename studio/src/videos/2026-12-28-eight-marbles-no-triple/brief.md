# Build brief: 2026-12-28-eight-marbles-no-triple

Question `amc_practice_amc10_counting_template:c1-797` (AMC 10, level 4). Answer **C = 17/35** (index 2). Variant (3 red, 3 blue) answer **7/10**.
Parent: `2026-11-18-beads-no-three` (reuse `beads.tsx`, `parts.tsx`: row, pills, split chips, ways table, strips; copy them, never edit the parent).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
fractions `\dfrac`, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "A bag has \(4\) red and \(4\) blue marbles. All eight are drawn one at a time at random without replacement. What is the probability that three marbles of the same color are never drawn in a row?"
Choices: A \(\frac{11}{35}\), B \(\frac{3}{7}\), C \(\frac{17}{35}\), D \(\frac{1}{2}\), E \(\frac{18}{35}\).

## What differs from the parent
- Marbles drawn from a bag, not Zoe's beads. No "Zoe", no "bead" anywhere on screen. The "row" is the order of the draws.
- The answer is a probability: 34 is only the numerator. New scene `sol1-total` (70 equally likely rows, then 34/70 = 17/35).
- Solution 2 looks at red-first rows only: 17 of 35, no doubling. It does not flip the list and add 17 more.
- Choices, letters and all wrong-choice stories are new. Variant is 3 red + 3 blue (parent: 4 red + 3 blue, a count).
- No `hook-check` scene: the hook (more or less than half?) is settled at traps L3.

## Figure coordinates
- Marble: circle 64 px, red `#e8505b`, blue `#3b82f6`, soft highlight, darker rim. Error red `#ef4343` only for crosses and trap marks.
- A row of 8: pitch 90 px, centers x = 645, 735, ... 1275 (centered on 960). Variant row of 6: x = 735 ... 1185.
- Bag: about 360 px wide, center (420, 520). Under the question card use a small bag or none, never over the choices.
- Block pill: rounded outline around neighbors of one color, its size (1 or 2) below. Ways table top-right as in the parent, clear of the equation rows.
- Red-first strips: marbles about 26 px, 3 columns of up to 6 rows. It is a list, not a scale figure; nothing here can be measured.

## Not on screen too early
- Before the try1 pause: no pills, no block sizes, no 70, no 34, no "half" mark with a result. The intro may show the word "half?" only.
- 34 not before sol1-extra L4. 70 not before sol1-total L1. 34/70 not before L3. 17/35 as a result, or a tick on C, not before L4 (L3 shows `\dfrac{34 \div 2}{70 \div 2} = ?`).
- sol2: 35 not before L3, 12 not before L4, 5 and 17 not before L5.
- Variant: 14 not before variant-answer L4, 20 not before L5, 7/10 not before L6. No choices for the variant.

## Scenes
- **intro**: L0 bag with 4 red + 4 blue marbles from frame 0; marbles roll out into eight empty spots and stop after a few; tag "half?".
- **question**: full card + choice row from the first frame. L0 marks "4 red and 4 blue" and "one at a time at random". L1 marks "without replacement". L2 marks the question sentence, choices pulse. L3 card stays.
- **asked**: L0 mini rows R R R and B B B, each crossed. L1 marbles leave the bag and fill the row left to right (any row, e.g. RBBRRBRB, no pills), tag "follows the rule?".
- **try1**: pause card, question and choices visible.
- **sol1-blocks**: L0 word fraction "rows that follow the rule / all rows". L1 row RBBRRBRB. L2 pills one by one, R BB RR B R B, sizes 1 2 2 1 1 1. L3 tag "every block: 1 or 2", ghost 3-marble pill crossed. L4 arrows hop red, blue, red, blue.
- **sol1-split** (as parent): L0 "Step 1", four reds. L1 `2 + 2`, red/2 blocks = 1. L2 `1 + 1 + 2`, `1 + 2 + 1`, `2 + 1 + 1`, red/3 = 3. L3 `1 + 1 + 1 + 1`, red/4 = 1; blue row fills 1, 3, 1.
- **sol1-zip**: L0 "Step 2", red pills 1 2 1 and blue pills 2 1 1 zip together. L1 rule tag "block counts: equal, or 1 apart". L2 red first R BB RR B R B, blue first BB R B RR B R. L3 `1 x 1 = 1`, `3 x 3 = 9`, `1 x 1 = 1`. L4 `1 + 9 + 1 = 11`, `11 x 2 = 22`.
- **sol1-extra**: L0 row R BB RR BB R, both ends glow. L1 `3 red, 2 blue: 3 x 1 = 3`, `4 red, 3 blue: 1 x 3 = 3`. L2 RR BBBB RR with the four blues crossed. L3 `3 + 3 = 6`, blue extra 6, `6 + 6 = 12`. L4 `22 + 12 = 34`, chip "good rows: 34". No tick on any choice yet.
- **sol1-total**: L0 "Step 3", eight spots, four fill red with 8, 7, 6, 5 above. L1 `\dfrac{8 \times 7 \times 6 \times 5}{4 \times 3 \times 2 \times 1} = 70` in one step (never 1680 or 24). L2 tag "random draw: all 70 rows equally likely". L3 `\dfrac{34}{70}`, then divide by 2. L4 `= \dfrac{17}{35}`, C turns green, chime.
- **sol2**: L0 a good row (RBBRRBRB) flips colors to BRRBBRBR, both ticked. L1 two groups "red first" and "blue first", the blue one dims. L2 first spot locked red, seven spots open. L3 `\dfrac{7 \times 6 \times 5}{3 \times 2 \times 1} = 35`.
  L4 twelve strips: RBBRBBRR RBBRBRBR RBBRBRRB RBBRRBBR RBBRRBRB RBRBBRBR RBRBBRRB RBRBRBBR RBRBRBRB RBRBRRBB RBRRBBRB RBRRBRBB; counter 12.
  L5 five strips: RRBBRBBR RRBBRBRB RRBBRRBB RRBRBBRB RRBRBRBB; `12 + 5 = 17`. L6 `\dfrac{17}{35}`, tick "same answer". L7 chip "equal colors + short list".
- **traps**: one red card per choice, correct choice C never gets a card. L0 card A: `\dfrac{22}{70} = \dfrac{11}{35}`, "matching counts only". L1 same card: row R BB RR BB R, "extra block", `6 + 6 = 12` missed.
  L2 card B: `\dfrac{30}{70} = \dfrac{3}{7}` with the four missed rows RRBBRRBB, BBRRBBRR, RBRBRBRB, BRBRBRBR (visible and countable). L3 card D: bar of 70, half mark at 35, green to 34: just under half. L4 card E: `\dfrac{36}{70} = \dfrac{18}{35}`, "three in a row DOES happen".
- **variant**: L0 bag with 3 red + 3 blue, six empty spots. L1 the question text, R R R and B B B crossed. **try2**: pause, variant card visible, no working.
- **variant-answer**: L0 `1 + 2`, `2 + 1`, red/2 blocks = 2. L1 `1 + 1 + 1`, red/3 = 1; blue row fills 2, 1. L2 `2 x 2 + 1 x 1 = 5`, `5 x 2 = 10`. L3 `3 red, 2 blue: 1 x 2 = 2`, blue extra 2. L4 `10 + 2 + 2 = 14`. L5 `\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} = 20`. L6 `\dfrac{14}{20} = \dfrac{7}{10}`, green, chime.
- **recap**: L0 "No 3 in a row -> blocks of 1 or 2" with a pill row. L1 "split, zip, count, then divide by all rows". L2 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 11/35: only the 22 matching-count rows · B 3/7: 30 rows, missing the 2-and-2 and 4-and-4 block rows (4 rows) · D 1/2: needs 35 good rows, there are 34 · E 18/35: the 36 rows that break the rule.
All four are "what you'd get if", the bank has no choice notes: never claim that students do this.

## Thumb
Chip "AMC 10 Practice", hook **"Over or Under Half?"** ("Half?" red). Figure: the bag with 4 red + 4 blue marbles, a few rolling into a row of empty spots. No pills, no counts, no choices.

## As built
- Files: `Composition.tsx`, `marbles.tsx` (marbles, pills, chips, strips, ways table, bag), `parts.tsx`; word cues from `words.json` (`wt`/`wn`, throw if a phrase is missing).
- Question card 48 px with the choice row (KaTeX fractions) below it on question / asked / try1; the sol1-total scene shows the choice row only when 17/35 is spoken, C turns green at "choice C" with the chime at the line end.
- sol1-total: spots, 8/7/6/5, 4x3x2x1 orders, 70 (stays through L2); tag "random: 70 equally likely rows"; 34/70, then 34/2 over 70/2 = ?, then 17/35.
- sol2: swap demo (two ticked rows), red-first vs blue-first cards (blue dims), locked first spot + 3 picks + 7x6x5/3x2x1 = 35, strips 12 then 5, 17/35 with "Same answer!".
- Traps: A (22/70 + extra-block row, 6 + 6 = 12), B (30/70 + the four missed rows), D (bar of 70, half = 35, green to 34), E (36/70 + a row with RRR ringed).
- Thumb: "Over or Under Half?", 3 marbles in the row, 5 still in the bag.
