# Build brief: 2026-12-28-five-cards-two-records

Question `amc_practice_amc10_counting_template:c1-799` (level 4). Answer **C = 5/12** (index 2; 50 of 120 orders). Variant (exactly three records) answer **7/24** (35 of 120).
Parent: `2026-12-21-three-records-of-seven` (seven people, exactly three records).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Five cards are numbered \(1\) to \(5\). All five are drawn one at a time at random without replacement. A card is a record if its number is larger than every number drawn before it, and the first card is always a record. What is the probability that there are exactly \(2\) records?"
Choices: A \(\frac{1}{5}\), B \(\frac{1}{3}\), C \(\frac{5}{12}\), D \(\frac{11}{24}\), E \(\frac{1}{2}\).

## What differs from the parent
- Number cards 1 to 5, not people of seven heights: no bars, no "taller / shortest". Exactly TWO records, so only one star spot is chosen after spot 1.
- Solution 1 is new (find the top card). Solution 2 is the parent's Solution 1 (rank on arrival) with misses 1 to 4. The parent's "grow a table" solution and its table are gone.
- All traps and the variant are new. The parent's variant was six people with two records.

## Visual language
- A row of 5 playing-card shapes, each 190 x 260, centres x = 480, 720, 960, 1200, 1440, y = 480; number 120 px; spot numbers 1 to 5 (48 px, grey) under them. Left = drawn first.
- Record = green border and a **gold star** (`#f5b301`) above the card, y ~ 300. Miss = grey border, no star. The 5 is purple `#7b61ff` in solution 1. Traps red `#ef4343`, correct `#21c45d`.
- Cards flip over in place, left to right; a star pops when its card lands. Never show a card in two spots or a star before its card is face up.

## Not on screen too early
- 50 not before sol1-sum L0. 5/12 as a result, or a tick on C, not before sol1-sum L2.
- sol1-count: each count appears only on its own line. No running total.
- traps only: 11 as a count of orders. 35 not before variant-answer L2, 7/24 not before L3.
- intro, question and asked never show an order labelled "2 records" and never single out the 5.

## Scenes
- **intro**: five face-down cards from frame 0. L0 three flip: 2, 1, 4, stars on 2 and 4. L1 "exactly 2?" pill; the last two stay face down.
- **question**: prompt card on top, row below. L0 the five cards 1 to 5 in order, no stars, then they turn over and shuffle. L1 order (2, 1, 4, 5, 3) flips; stars on 4 and 5 here. L2 the star on the 2 pops. L3 "exactly 2 records" marked in the prompt. L4-L5 choice chips as read. L6 name line.
- **asked**: L0 same row, legend "star = highest so far". L1 `5 x 4 x 3 x 2 x 1 = 120`, then goal "exactly 2 stars".
- **try1**: pause card, question and choices visible.
- **sol1-five**: L0 five face-down spots, the 5 (purple) above them; it drops into spot 4 with a star. L1 spot 5 greyed, "no star after the 5". L2 star over face-down spot 1: two stars. L3 spots 2 and 3 bracketed "must miss".
- **sol1-before**: L0 order (3, 1, 2, 5, 4), bracket over spots 1 to 3, the 3 marked "biggest before the 5". L1 stars on spots 1 and 4, grey "miss" under 1 and 2. L2 the 3 and the 1 trade places: (1, 3, 2, 5, 4), then stars on spots 1, 2, 4, red "3 stars". L3 rule card "biggest card before the 5 comes first".
- **sol1-count**: five rows, one per spot of the 5, each a mini row of 5 slots with a purple 5 and shaded slots before it, columns "share that works" and "orders".
  L0 empty rows, `4 x 3 x 2 x 1 = 24` for each. L1 spot 1: 0. L2 spot 2: all, 24. L3 spot 3: `1/2 of 24 = 12`. L4 spot 4: `1/3 of 24 = 8`. L5 spot 5: `1/4 of 24 = 6`.
  Small note from L3 on: "the biggest is equally likely to be in each spot before the 5".
- **sol1-sum**: L0 `24 + 12 + 8 + 6 = 50`. L1 `50/120`. L2 `÷ 10` top and bottom, `= 5/12`, chip C green, chime.
- **sol2-ranks**: demo with the first three cards 2, 3, 1. L0 card 2, "rank 1 of 1". L1 card 3, slots "lower / higher", "higher" lit. L2 card 1, slots "lowest / middle / highest", "lowest" lit; then 1 2 3 4 5 options under spots 1 to 5. L3 `1 x 2 x 3 x 4 x 5 = 120`, "each order ↔ one list of ranks".
- **sol2-stars**: two rows of boxes under spots 1 to 5. L0 star row: 1 each. L1 miss row: spot 1 "-", then 1, 2, 3, 4. L2 fixed star on spot 1, bracket over spots 2 to 5 "pick 1 more".
- **sol2-sum**: L0 stars on spots 1 and 3; spots 2, 4, 5 "miss". L1 miss row with the 2 (spot 3) crossed out, `1 x 3 x 4 = 12`. L2 rule card, with the note "spot k misses in k - 1 ways" (the number crossed out is the star spot's miss count, not its spot number).
  L3 four rows: `2·3·4 = 24`, `1·3·4 = 12`, `1·2·4 = 8`, `1·2·3 = 6`. L4 `= 50`, tick "same as Solution 1". L5 two "when to use" cards.
- **traps**: L0 card A: 5 in spot 1, one star, `24/120 = 1/5`. L1 card D: four cards 1 to 4, `11/24`. L2 the 4 in spots 2, 3, 4: `6 + 3 + 2 = 11`, "of 24 orders". L3 card B: three slots, star on the third, `1/3`. L4 card E: two slots, star on the second, `1/2`.
  L5 cards A, B and E dim ("one spot each": 5 in spot 1, spot 3, spot 2), card D fades out; full row of five spots "count every star".
- **variant**: same card layout, "exactly 3 records". **try2**: pause card.
- **variant-answer**: L0 miss row 1 2 3 4, star on spot 1, "2 more". L1 two crossed out at a time, six rows empty. L2 `3·4 = 12`, `2·4 = 8`, `2·3 = 6`, `1·4 = 4`, `1·3 = 3`, `1·2 = 2`, then `= 35`. L3 `35/120 = 7/24`, chime.
- **recap**: L0 top card with a star, everything after it greyed. L1 the cards before it bracketed with "?". L2 `<SignOff text="Now go try the variant again without me!" />`.

## Traps in one line each
A 1/5: the 5 comes first, one record · B 1/3: the third card is a record · D 11/24: four cards, two records · E 1/2: the second card is a record.
The bank only has a note for A; B, D and E are worded as what the number is, not as what students do.

## Thumb
Chip "AMC 10 Practice", hook **"New High Score?"** ("Score?" red). Figure: cards 3, 1, 4 face up and two face down; gold star on the 3, a purple "?" star over the 4. No 5, no counts, no choices.
Title pairs considered: "5 Cards, Exactly 2 Records?" / "New High Score?" (chosen: the whole puzzle in 27 characters, and the thumb shares no word) · "Flip 5 Cards: How Many New Highs?" / "Beat Them All?" (lost: hides "exactly 2", the actual question).

## Build notes (as built)
- Number cards are drawn as SVG (`PCard`); stars belong to a card (question, asked, intro, traps) or to a spot (sol1-before, where the cards swap).
- sol1-count shares are plain text (none, all, 1/2, 1/3, 1/4); traps keep a left figure (spots with one star) beside the red card, and L5 shows A, B, E as dimmed mini cards.
- variant-answer lists the six ways to cross out two numbers as "cross a,b: product" cells; no answer chip (the chime plays at the end of the last line).
- Review changes: the question card and choices show from the start of the question scene; asked and both pauses show the rule, choices (try1) and five cards; sol1-before swaps the 3 and 1 back for the rule;
  sol2-sum keeps the miss table on screen under the shortcut (no "spot k" note); traps D explains 6, 3, 2 as "all, 1/2, then 1/3 of 6 orders"; recap ends on "the biggest comes first" with stars on the 3 and the 5.
