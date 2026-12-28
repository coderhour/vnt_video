# Build brief: 2026-12-28-tom-beside-sue-ten-chairs

Question `amc_practice_amc10_mock_test_template:c1-623` (AMC 10, level 4, no bank figure). Answer **B = 1152** (index 1). Variant (Tom and Sue apart) answer **1728**.
Parent: `2026-11-18-boys-girls-round-table` (4 + 4, Leo and Zoe, answer 72). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Five boys, including Tom, and five girls, including Sue, sit at a round table with ten chairs. No two girls sit next to each other, and Tom and Sue sit next to each other. Seatings that differ only by a rotation are the same. How many seatings are possible?"
Choices: A `576`, B `1152`, C `2304`, D `2880`, E `14400`. On screen, numbers of 1,000 or more may carry a comma, as in the captions; use one style throughout.

## What differs from the parent
- 10 chairs (36° steps, not 45°), 5 + 5 children. Names Tom and Sue, no "sister", no Leo or Zoe anywhere (rename every constant and label).
- The question never says "alternate": new scene `sol1-pattern` proves it. Until its L3, don't state "girl, boy, girl, boy" in words or outline chairs by colour.
- 576 is an in-between product here AND choice A. Solution 2 has five shares (the parent had a half). Traps C, D, E have different stories.
- New variant: Tom and Sue apart (the parent's was two sisters).

## Figure
- Table circle, centre (960, 450), radius 160. Chair k (0..9, clockwise from the top) at `(960 + 285 sin(36°k), 450 - 285 cos(36°k))`.
  Neighbouring chair centres are 176 px apart; chairs ~92 px, children discs ~84 px with names >= 32 px. With equation rows: centre x = 560, rows in x 1050-1880.
- With Tom at chair 0: girls' chairs 1, 3, 5, 7, 9; boys' chairs 2, 4, 6, 8 (and 0). Chairs beside Tom = 1 and 9. Chair 5 (bottom) is a girls' chair.
- Boys purple `#7b61ff`: **Tom**, Max, Sam, Ben, Dan. Girls orange `#f5a524`: **Sue**, Ivy, Kim, Joy, Mia. Tom and Sue get a bold ring and a link icon when side by side.
- A spin turns the ring of children rigidly by whole chairs; every resting state is a full, legal seating. No "!" factorial: write `4 \times 3 \times 2 \times 1`.

## Not on screen too early
- Before `sol1-count`: no count, product or "x n" tally (choices row excepted). 1152 as a result, or a tick on B: not before sol1-count L5. L4 shows `2 \times 576 = ?`.
- 2880 not before sol2 L3 (choices row excepted). 1728 not before variant-answer L3; the variant card has no choices.
- Name the equation 576 "24 x 24", never "choice A", before `traps`.

## Scenes
- **intro**: one legal seating (Tom 0, Sue 1, alternating); the ring spins one chair, then another; tag "same seating!" stays.
- **question**: full prompt card from the START of L0, small table at the right. L0 marks "Five boys", "five girls", "ten chairs". L1 marks both conditions, rings Tom + Sue. L2 marks the rotation sentence (one spin step) and "How many seatings". L3 choices row, each chip lit as read. L4 name line, nothing new.
- **asked**: L0 chips "1 no girl beside a girl", "2 Tom beside Sue". L1 chip "3 a spin = the same seating", one spin step.
- **try1**: PauseCard, prompt + choices.
- **sol1-pattern**: L0 rule 1 chip large, a plain seating without names (orange and purple discs; dim the boys). L1 a clockwise arrow from each girl to the next chair, "not a girl, so a boy". L2 the five arrow-end chairs light up purple, tally `5 girls -> 5 boys`. L3 chair outlines go around, orange, purple, orange, purple.
- **sol1-fix**: L0 empty table, Tom disc beside it. L1 a full seating with Tom at chair 6 spins step by step until he is at chair 0. L2 padlock on Tom's chair, others fade, chip "rotations: done".
- **sol1-chairs**: L0 chairs 1 and 9 outlined orange. L1 all outlines; tallies "5 girls' chairs", "5 boys' chairs (with Tom's)", "10 chairs".
- **sol1-count**: L0 Sue ghost hops chair 1 <-> chair 9; row `\text{Sue: } 2`. L1 Sue settles in 1 (faint ghost on 9); Ivy, Kim, Joy, Mia fill 3, 5, 7, 9 with badges 4, 3, 2, 1 (the ghost leaves as Mia sits). L2 row `4 \times 3 \times 2 \times 1 = 24`. L3 Max, Sam, Ben, Dan fill 2, 4, 6, 8; second row, same product, 24. L4 `24 \times 24 = 576`, then `2 \times 576 = ?`. L5 `= 1152`, badge "1152: choice B".
- **sol2**: L0 Tom locked, link icon struck out, tag "no Sue rule". L1 `\text{boys: } 24`. L2 five girls fill 1, 3, 5, 7, 9 with badges 5, 4, 3, 2, 1; `5 \times 4 \times 3 \times 2 \times 1 = 120`. L3 `24 \times 120 = 2880`. L4 five equal bars, one per girls' chair, no numbers. L5 Sue swaps with Ivy, then with Kim (step, two arrows). L6 `2880 \div 5 = 576`, 576 on each bar. L7 bars for chairs 1 and 9 green, 3, 5, 7 grey. L8 `2 \times 576 = 1152`, "Same answer!". L9 rule card, no numbers.
- **traps** (red cards): L0 A `24 \times 24 = 576`, Sue at chair 1 only, chair 9 crossed. L1 same card: a seating and its mirror image, `1152 \div 2 = 576`, tag "mirror ≠ spin". L2 C `2 \times 1152 = 2304`, two chair patterns (odd or even chairs orange). L3 Tom sits at the top; the pattern with a girls' chair under Tom is crossed out. L4 D `24 \times 120 = 2880`, tag "no Tom-Sue rule". L5 E 14400, chairs 0, 2, 4, 6, 8 purple and 1, 3, 5, 7, 9 orange, five each. L6 `120 \times 120 = 14400`. L7 one seating at spins 0, 2, 4, 6, 8, boys land on purple each time. L8 tally "same seating x 5", then the padlock on Tom's chair.
- **variant**: L0 card "Your turn!", fresh empty table. L1 Tom and Sue discs beside the table, link icon crossed. L2 spin arrow, "How many seatings?". **try2**: PauseCard, variant card.
- **variant-answer**: L0 Tom at chair 0, chairs 1 and 9 crossed for Sue. L1 chairs 3, 5, 7 glow, `\text{Sue: } 3`. L2 rows `\text{girls: } 24`, `\text{boys: } 24`, `24 \times 24 = 576`. L3 `3 \times 576 = 1728`, badge. L4 `1152 + 1728 = 2880`, tags "together", "apart", "no Sue rule".
- **recap**: L0 card "Round table: fix one person's seat". L1 "Then fill seat by seat and multiply the choices". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 576: Sue on one side only, or mirror images merged · C 2304: doubled again for the chair pattern · D 2880: no Tom-Sue rule · E 14400: set chairs for boys and girls, no Tom-Sue rule, spins not removed (each seating counted 5 times).

## Thumb
Chip "AMC 10 Practice", hook **"Who Sits Where?"** ("Where?" red; shares no key word with the title). Figure: the table with ten seated children, Tom and Sue linked, a curved spin arrow. No numbers, no choices.

## As built
Panel x = 1040+, table centre (560, 490); chair badges sit at each chair's top-right corner (not radial). Question and asked tables at scale 1 (names 34 px); trap tables at 0.7 with discs x1.2.
Padlock sits above-right of Tom's chair. Trap L1 mirror tables with a dashed mirror line; L7 shows spins 0-8 then a spin back to Tom on top, then the padlock. Answer badge is local (`AnswerBadge`, 280 px, "1,152") because lib `Answer` is too small for four digits.
Reworded for the voice check: sol2 L7 now "Two of those five chairs are beside Tom. So we keep two of the equal parts."
