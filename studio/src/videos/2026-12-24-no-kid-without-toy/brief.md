# Build brief: 2026-12-24-no-kid-without-toy
Question `amc_practice_amc8_counting_template:c1-398`. Answer **150 (choice C, index 2)**. Variant (4 toys) answer **36**.
Relation: NEAR (nearest by wording `2026-12-15-odd-first-book`: also hands different things to 3 kids, but with an odd-number rule). Scenes are new.

Prompt: "Five different toys are given to 3 kids, and each toy goes to one kid. In how many ways can this be done so that every kid gets at least one toy?"
Choices: A 60, B 147, C 150, D 240, E 243.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based within a scene (`at()` is 0-indexed).
- `caption_digits` on; sequences with a counted "one" have a `captions` override, keep them. Numbers >= 48 px, KaTeX rows >= 56 px.
- Shown == said: a number appears when its line says it. Sums and products on a "..." line appear WITHOUT the result; the result lands on the next line with the chime at line end.
- Full prompt card + A-E choice row on screen from question L1; both stay (small) through `asked` and `try1`.
- try1 / try2: `<Countdown seconds={5}>`, question card still visible. Sign-off card: `<SignOff start={at(scene, last, 0.1)} />`.
- No bank figure; nothing is a ruler, so there is no off-scale concern. Kids are labelled 1, 2, 3 (never letters: A-E are choices).

## Must not be on screen
- Before sol1-all: 3^5, 243 as a count, any split like 3-1-1 or 2-2-1, any "left out" picture. 150 and the check on C: not before sol1-twice L6.
- Variant 36: not before variant-answer L5.

## Key visual
Five clearly different toys (car, ball, bear, kite, robot) on a shelf above three kid baskets labelled 1, 2, 3. Toys travel to baskets.

## Scenes
- intro: the shelf of toys over three empty baskets.
- question: card + choices; L2 highlight "different", "3 kids"; L3 highlight "at least one"; L4 choices light in turn.
- asked: L1 a basket's car and ball swap with other toys, same number, tag "different way"; L2 two kids trade toys, tag "new way".
  Every basket shown here holds at least one toy; show only two baskets, the third greyed with "?" (so no full split leaks).
- sol1-all: L2 each toy gets a "3" tag, row 3 x 3 x 3 x 3 x 3; L3 = 243, then one example with an empty basket.
- sol1-leave: L1 basket 1 crossed out; L2 tags turn to 2, 2 x 2 x 2 x 2 x 2 = 32; L3 the cross steps 1, 2, 3, then 3 x 32 = 96; L4 243 - 96 = 147, "not done" tag.
- sol1-twice: L1 all toys in basket 1, 2 and 3 empty; L2 this picture sits in the overlap of two groups "kid 2 has none" and "kid 3 has none",
  two minus marks; L3 one plus mark; L4 the full basket steps 1, 2, 3, "+3"; L5 147 + 3; L6 = 150, choice C green.
- sol2-three: L2 three toys placed one each, two extras float; L3 chips 3-1-1 and 2-2-1; L4 pick the basket for three, "3"; L5 "5" and "4";
  L6 the last three toys drop in the first basket, 3 x 5 x 4 = 60.
- sol2-two: L1 "3" and "5"; L2 4 x 3 / 2 = 6; L3 3 x 5 x 6 = 90; L4 60 + 90 = 150; L5 mini cards.
- traps: one red card per choice, in the order spoken.
- variant: four toys, three baskets, text card, no choices.
- variant-answer: L1 81; L2 16, 3 x 16 = 48; L3 "+3"; L4 81 - 48 + 3; L5 = 36.
- recap: L1 two chips "take away" then "put back". L2 sign-off "See you at the next one!".

## Traps
A 60 = only the 3-1-1 splits. B 147 = 243 - 96, nothing put back. D 240 = 243 - 3, one-kid-empty ways still in. E 243 = no rule.

## Thumb
Hook: "Everybody Gets One?" Figure: five toys over three empty baskets. No answer, no toys in baskets, no numbers.

## As built (differs from the plan above)
- Toys are drawn SVGs (car, ball, bear, kite, robot) that glide shelf -> basket; baskets are Kid 1-3 (label chip on the top border). Baskets are drawn before toys (toys sit inside them).
- sol1-leave: the 3 x 32 = 96 row stays under the 243 - 96 = 147 row; "not done yet" chip sits right of it.
- sol1-twice: Venn (kid 2 has none / kid 3 has none) with - - + in the overlap, dashed arrow from the all-in-kid-1 basket, L2-L3 only; L4 toys step basket 1 -> 2 -> 3 and a mini-basket picture of each way stays above, then "+ 3".
- sol2-three: toys return to the shelf at L4 (the 3,1,1 case restarts); "gets 3", 5, 4 tags. sol2-two: "2, 2, 1" chip left of its row, "3, 1, 1: 60" kept at the right.
- traps: choice row (C ticked) above the card; mini-basket pictures, each toy colour once per picture.
- variant-answer: the four toys wait at the left, then go into basket 1 at L3.
- Thumb hook: "Everybody Gets Some?".
