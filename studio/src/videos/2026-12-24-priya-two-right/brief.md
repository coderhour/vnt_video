# Build brief: 2026-12-24-priya-two-right
Question `amc_practice_amc8_counting_template:c1-388`. Answer **376 (choice B, index 1)**. Variant answer **33**.
Relation: NEAR (nearest video by wording `2026-11-30-three-way-quiz-scores`, a different problem). Scenes are new.

Prompt: "A quiz has 5 questions, each with 4 choices and exactly one right choice. Priya picks one choice for every question. In how many ways can she answer so that at least 2 answers are right?"
Choices: A 243, B 376, C 405, D 700, E 781.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based within a scene (`at()` is 0-indexed).
- `caption_digits` on; sequences with a counted "one" have a `captions` override, keep them. Numbers >= 48 px, KaTeX rows >= 56 px.
- Shown == said: a number appears when its line says it. Sums and products on a "..." line appear WITHOUT the result; the result lands on the next line with the chime at line end.
- Full prompt card + A-E choice row on screen from question L1; both stay (small) through `asked` and `try1`.
- try1 / try2: `<Countdown seconds={5}>`, question card still visible. Sign-off card: `<SignOff start={at(scene, last, 0.1)} />`.
- No bank figure; nothing is a ruler, so there is no off-scale concern.

## Must not be on screen
- Before sol1-all: 1024, 648, any product, the words "none / exactly one". 376 and the check on choice B: not before sol1-answer L3.
- Variant 33: not before variant-answer L5.

## Key visual: the answer sheet
Five rows (questions 1-5), four round bubbles each (no letters on the bubbles). A right pick fills green, a wrong pick red. Before the pause the filled
bubbles are neutral grey (nobody knows which are right).

## Scenes
- intro: the empty sheet; bubbles fill at random and change.
- question: L1 card + choices appear; L2 highlight 5, 4 and "exactly one"; L3 Priya's picks fill in grey; L4 highlight "at least 2"; L5 choices light in turn.
- asked: L1 one pick changes, tag "new way"; L2 four chips "2 right, 3 right, 4 right, 5 right".
- sol1-all: L2 "4 choices" beside each row; L3 row 4 x 4 x 4 x 4 x 4 = 1024; L4 six chips 0-5 right, 2-5 green, 0 and 1 red; L5 the two red chips lift out.
- sol1-none: L1 every row red, "3" beside each; L2 3 x 3 x 3 x 3 x 3 = 243.
- sol1-one: L1 one green row steps through the five rows (counter to 5); L2 that row "1", the others "3"; L3 5 x 3 x 3 x 3 x 3 = 405.
- sol1-answer: L1 243 + 405 = 648; L2 1024 - 648 (no result); L3 = 376, choice B green.
- sol2: a four-row table (right | ways). L2 pairs of rows, 5 x 4 / 2 = 10; L3 27, 10 x 27 = 270; L4 10 x 3 x 3 = 90; L5 5 x 3 = 15; L6 1;
  L7 270 + 90 + 15 + 1 = 376; L8 two chips: "2 cases to remove" vs "4 cases to add".
- traps (one red card per choice): L1 A; L2 C; L3 E with 1024 - 243 = 781; L4-L5 D with 1024 - 324 = 700, then 324 < 405.
- variant: a 4-row, 3-bubble sheet + text card. No answer choices.
- variant-answer: L1 81; L2 16; L3 4 x 2 x 2 x 2 = 32; L4 81 - 16 - 32; L5 = 33.
- recap: L1 the six chips, 0 and 1 struck out. L2 sign-off "Bye for now!".

## Traps
A 243 = none right only. C 405 = exactly one right only. E 781 = 1024 - 243, exactly one right not removed.
D 700 = no natural slip: it would leave only 324 sheets out, but exactly one right alone has 405.

## Thumb
Hook (as built): "Count Every Sheet?" (was "Just Guess?", which repeats the title's "Guesses") Figure: the answer sheet with grey bubbles. No answer, no 1024, no green / red picks.


## As built
- sol1-one: the green row steps through rows 1-5 with a "Question n" counter; row 3 is the example in L2. sol2 L5 adds five numbered circles (the wrong one in red); L2/L4 show the ten pairs as chips (violet for right, red for wrong). sol2 L8 chips: "4 cases to add" / "2 cases to remove" (the second turns green on "fewer").
- traps: each card has the choice value struck through; D's second card shows `405 > 324`. Variant text card starts on "now".
- After review: filled bubbles carry ✓ / ✗; the variant sheet has its own picks (`VPICKS`); a right pick sits on another bubble than the wrong one (`RIGHT`, `VRIGHT`); both pause cards show the sheet. sol2: the four row chips are up from L1, the pairs are headed "which 2 are right / wrong" (green / red).
