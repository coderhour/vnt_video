# Build brief: 2026-12-28-2310-abc-one-allowed

Question `amc_practice_amc10_number_theory_template:c1-039` (level 4). Answer **A = 40** (index 0). Variant (210, same rules) answer **13**.
Parent: `2026-11-17-product-of-three-2310` (same number, factors > 1, answer 25). Copy its `parts.tsx` / `Composition.tsx` pieces (prime dots, capsules, boxes).
`narration.json` and `verify.py` are the contract. App only: no render. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card
visible, chime at the END of each reveal line (sol1-count L6, sol2 L6, variant-answer L2). The bank has no figure.

Prompt (verbatim): "In how many ways can \(2310\) be written as a product \(a \cdot b \cdot c\) of positive integers with \(a < b < c\)?"
Choices: A \(40\), B \(41\), C \(81\), D \(120\), E \(243\).

## What differs from the parent (remove every leftover)
- **1 is allowed here** (once). Parent's "each greater than 1", its "no 1s" strike of a factor 1, "none can be empty" and "empty -> factor is 1" with a red X are all WRONG here.
- Parent's 25 is only the "without a 1" subtotal: no Answer badge, no "Choice C" on it. New scene `sol1-with-one` (15 ways) comes before the shapes.
- Parent's order-counting 150, 90, 30, 32 and choices 10 / 15 / 25 / 60 / 150 don't exist here. Boxes: only 3 of the 243 are thrown out.
- No separate `hook` scene: the opening guess pays off in sol1-count L5. Traps, variant (210, not 30030) and sign-off are new.
- Two different 15s: "with a 1" (15) and shape 2+2+1 (15). Always label them; they are not the same ways.

## Colors and figures (from the parent)
- Prime dots, 64 px circles: 2 blue #3c83f6, 3 violet #7b61ff, 5 amber #f59f0a, 7 teal #14b8a6, 11 pink #ec4899. No 13.
- Figure P: dots `2 3 5 7 11`, centers x = 560, 700, 840, 980, 1120, y = 300, `2310 =` ends at x ~ 470.
- Figure G (sol1-with-one): small capsule a at x 120-280 holding a plain grey `1`; capsules at x 400-840 and 1080-1520, all y 480-640 (each fits five dots at
  a 80 px step). Label the two big ones "2's group" and "other group", NOT b and c (which one is smaller depends on the split). Rows at y 700-840.
- Figure B: three open boxes 300x220, left edges x = 180, 560, 940, top y = 260, labels "1st", "2nd", "3rd"; rows on the right, x 1300-1860. An empty box shows a grey `1`.

## Not on screen too early
- Prime dots and `2 x 3 x 5 x 7 x 11`: not before sol1-primes. The words "1 is allowed" not before asked L0.
- 15 (with a 1) not before sol1-with-one L3; 10 / 15 (shapes) on their own lines; 25 not before sol1-count L5; 40 not before sol1-count L6 (outside the choices), and no tick on A before that.
- `1 x 1 x 2310` not before sol2 L2 (don't show it in `asked`: it is trap B). 240 not before sol2 L3.
- 78 not before variant-answer L1, 13 not before L2; 7 and 6 on L3 and L4. No list of the 13 triples in `variant` / `try2`.
- No counters sweeping through 40, 41, 81, 120 or 243. No exponent, `!` or `C(n,k)` notation.

## Scenes
- **intro** (L0, <= 8 s): frame 0 has the question card on top; below it two cards, "with a 1" `1 x ? x ?` and "without a 1" `? x ? x ?`, each with a "?" ways badge. Each pulses as said.
- **question**: L0 nothing new. L1 marks `2310`, `a · b · c`, "positive integers". L2 marks `a < b < c`. L3 choice chips pulse as read. The two cards shrink to a corner pair that stays until sol1-count L5.
- **asked**: L0 a number strip `1, 2, 3, ...`, the 1 ringed, tag "1 is allowed". L1 three slots of growing size joined by `<`. L2 tiles `2`, `3`, `385` shuffle inside one bracket "1 set = 1 way" and settle as `2 < 3 < 385`.
- **try1**: pause, question + choices visible.
- **sol1-primes**: exactly the parent's factor tree. L0 `2310`. L1 `10 x 231`, `10 = 2 x 5`. L2 `231 = 3 x 77`, `77 = 7 x 11`. L3 leaves fly into Figure P, `2310 = 2 x 3 x 5 x 7 x 11`, chip "5 different primes".
- **sol1-groups**: L0 three capsules under Figure P, an arrow from each dot to one capsule. L1 `2 | 3 | 5·7·11`, row `5 x 7 x 11 = 385`, tag "team up". L2 a separate empty capsule turns into `= 1` in green with tag "OK, once".
  L3 two case cards: "exactly one 1" and "no 1", no counts ("?" badges).
- **sol1-with-one** (Figure G): L0 `a = 1`, two big empty capsules, row `b x c = 2310`, tag "smaller = b, bigger = c". L1 dot 2 drops into the left capsule; the other four dots hover, each with two little arrows.
  L2 four "2 choices" tags, row `2 x 2 x 2 x 2 = 16`. L3 all five dots go left, the empty one shows a red `1` ("second 1"), then row `16 - 1 = 15`; "with a 1" card gets badge 15.
- **sol1-shapes**: L0 chip "without a 1: 5 primes, 3 groups, >= 1 each". L1 cards **3 + 1 + 1** and **2 + 2 + 1**. L2 cards **4 + 1 + ?** and **5 + ? + ?**, struck in red "too few left".
- **sol1-count** (left panel 3+1+1, right panel 2+2+1, as the parent): L0 two loner capsules glow. L1 5x5 loner grid, `5 x 4 = 20`, mirror cells fade, `20 / 2 = 10` (show with a division sign). L2 each dot lights as the loner: 5.
  L3 with loner 2, dot 3 tries each partner: `3·5 | 7·11`, `3·7 | 5·11`, `3·11 | 5·7`. L4 `5 x 3 = 15`. L5 `10 + 15 = 25`; the corner cards grow back: "with a 1" 15, "without" 25, "wins" tag on "without".
  L6 `25 + 15 = 40`, the one strong beat, Answer badge A.
- **sol2** (Figure B): L0 boxes. L1 "3 choices" on each dot, `3 x 3 x 3 x 3 x 3 = 243`. L2 left mini picture `2·3 | 5·7·11 | empty` = `6, 385, 1` ticked; right one with two empty boxes = `2310, 1, 1` crossed "two equal 1s".
  L3 three mini pictures, all five dots in box 1 / 2 / 3; row `243 - 3 = 240`. L4 `2 | 3 | 385` with "no shared prime -> never equal". L5 six orders of `2, 3, 385`, row `3 x 2 x 1 = 6`; only `2 < 3 < 385` is green, the other five fade.
  L6 `240 / 6 = 40` (division sign), tag "same as Solution 1". L7 card "many shapes -> boxes count them all at once".
- **traps** (one red card per wrong choice): L0 `40 + 1 = 41` with tile `1 x 1 x 2310`. L1 `1 < 1` crossed. L2 `243 / 3 = 81`. L3 `240 / 2 = 120`, green note "6 orders, not 2". L4 `243` with the three repeats and the six orders tagged "still in".
  L5 habit card "1. throw out the repeats  2. divide by the orders". L6 the three orders `1, 1, 2310` · `1, 2310, 1` · `2310, 1, 1`, "3 orders, not 6".
- **variant**: L0 `210 = 2 x 3 x 5 x 7` with four dots. L1 card "In how many ways can 210 be written as a product a · b · c of positive integers with a < b < c?" (no choices). **try2**: pause, that card visible.
- **variant-answer**: L0 four dots over Figure B, `3 x 3 x 3 x 3 = 81`. L1 three "all in one box" mini pictures, `81 - 3 = 78`. L2 `78 / 6 = 13` reveal. L3 "with a 1": dot 2 fixed, dots 3, 5, 7 each with 2 choices, `2 x 2 x 2 - 1 = 7`.
  L4 shape card 2 + 1 + 1, `4 x 3 / 2 = 6`. L5 `7 + 6 = 13`, green tick.
- **recap**: L0 Figure P, each dot flies into one of three capsules. L1 flow "all primes different -> pick boxes -> throw out repeats -> divide by the orders". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

Write division with the ÷ sign and products with × on screen (this file uses `/` and `x`).

## Traps in one line each
B 41: also counts 1 · 1 · 2310 (a = b) · C 81: 243 ÷ 3, for the boxes · D 120: 240 ÷ 2, two orders instead of six · E 243: ordered triples, repeats still in.

## Thumb
Chip "AMC 10 Practice", hook **"Which Side Wins?"** ("Wins?" red). Figure: big `2310` over two cards, `1 × ? × ?` and `? × ? × ?`, with "vs" between. No primes, no counts, no choices.

## As built (differences from the plan above)
- The with / without cards stay full size in intro and question, are not shown again until sol1-groups L3, a "15" card in sol1-with-one L3, and sol1-count L5-L6 (no corner pair).
- Cards are 800 x 190 with text >= 48 px; prime dots 76 px; Tex rows >= 56 px; the 243 row in sol2 is split over two lines.
- sol1-with-one L2 shows a grey "2" pill under each hovering dot plus the tag "2 choices each"; sol2 L1 rings each dot in turn with the tag "3 choices each".
- Holds raised: sol1-with-one 1.6 s, sol1-count 1.4 s (a spoken result stays on screen about 2 s). variant-answer part 2 starts at "two times".
