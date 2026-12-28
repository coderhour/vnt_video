# Build brief: 2026-12-28-six-people-pointing-pair

Question `amc_practice_amc10_counting_template:c5-054` (AMC 10, level 5). Answer **D = 1653/3125** (index 3, about 53%). Variant (four people) answer **17/27**.
Parent: `2026-12-21-six-friends-point-back` (same six people, arrows and layout; it asks for the OPPOSITE event).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px
(`\dfrac`), badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.
`caption_digits` is on; fraction lines have `captions` overrides. The bank has no figure.

Prompt (verbatim): "Six people stand in a room. Each person points at one of the other five people, chosen at random, and all choices are independent. What is the probability that at least two people point at each other?"
Choices: A \(\frac{54}{125}\), B \(\frac{1472}{3125}\), C \(\frac{66}{125}\), D \(\frac{1653}{3125}\), E \(\frac{3}{5}\).

## What differs from the parent (check for leftovers)
- Goal is AT LEAST ONE mutual pair, not zero. No `1 - ...` flip anywhere in solution 1; the parent's `sol1-flip` scene is gone.
- Signs are `+ singles - doubles + triples` (parent: `- + -`). Row: `15/25 - 45/625 + 15/15625`.
- 1653/3125 is the answer (green); 1472/3125 is wrong choice B here (it was the parent's answer). 3/5 is E (parent D).
- Traps A (54/125) and C (66/125) are new. Variant is four people, at least one pair (parent: five people, none).
- Say and write "people", never "friends"; they stand in a room, not in a circle (the ring is only our layout, don't label it).
- Solution 2 adds the three non-zero bins; bin 0 is never used, so don't show 7360.

## Not on screen too early
- 1653 not before sol1-end L1; `1653/3125` and the tick on D not before sol1-end L2; 53% / 0.529 not before sol1-end L3.
- `15/25` is not simplified to 3/5 and never tied to chip E before traps L0. 66/125 and 54/125 only on their trap lines.
- 7170, 1080, 8265, 478: each only on the sol2 line that says it.
- Variant card and try2: question only. 51/81 not before variant-answer L3, 17/27 not before L4.
- Intro: no percentage, no bar, no choice values; the coin stays spinning or on its edge.

## Figure (checked)
Six circles r = 46, name inside (30 px in the parent; use r = 62 and 48 px text if the text rule applies), on a ring with center (560, 440), R = 250:
Ann (560, 190), Bo (777, 315), Cal (777, 565), Dee (560, 690), Eve (343, 565), Fay (343, 315). Neighbours are 250 px apart, so r = 62 leaves a 126 px gap.
Colors: Ann #7b61ff, Bo #3b82f6, Cal #f59e0b, Dee #0ea5e9, Eve #ec4899, Fay #8b5cf6.
Arrow = rim to rim, head at the target. Mutual pair = ONE thick two-way arrow. It is the thing we WANT here, so draw it green `#21c45d`, not the parent's red
(double counting and impossible combos stay red `#ef4343`). Right panel for maths: x 1000-1880.
Every person always has exactly one outgoing arrow, except in the "impossible" picture of sol1-share. Demo outcomes (asserted in `verify.py`):
- demo0, no pair: Ann->Dee, Bo->Ann, Cal->Fay, Dee->Bo, Eve->Cal, Fay->Ann.
- demo1 = demo0 with Cal->Eve: exactly one pair, Cal<->Eve.
- demo2, exactly two pairs: Ann<->Bo, Cal<->Dee, Eve->Ann, Fay->Cal.

## Scenes
- **intro**: six people from frame 0. L0 the demo0 arrows pop in. L1 Cal's arrow is redrawn to Eve (fade and redraw, no sweep) and merges into a two-way arrow with "?"; a small coin beside it.
- **question**: L0 question card (verbatim) and chips A-E right, both up by ~8 s. L1 marks "one of the other five", "at random". L2 marks "independent" and "at least two people point at each other".
- **asked**: L0 Cal<->Eve pulses, label "mutual pair". L1 five dashed arrows from Ann, `1/5` each; then goal pill "Goal: at least 1 mutual pair" with 1, 2, 3 as small arrow icons.
- **try1**: pause card.
- **sol1-one**: L0 plan strip "1. add single pairs  2. fix double counting". L1 Ann and Bo bright, others dim. L2 the arrow each way, `1/5` on each. L3 merge; `1/5 x 1/5 = 1/25`.
  L4 five lines from Ann, then all 15 chords thin; `6 x 5 / 2 = 15`, note "each pair counted twice" at the `/ 2`. L5 `15 x 1/25 = 15/25` with "first sum, not done yet".
- **sol1-overcount**: demo2, tally "+1 for Ann & Bo", "+1 for Cal & Dee" -> "counted twice" in red; then "which pairs fit together?".
- **sol1-share**: L0 Ann with TWO arrows (Bo and Cal), both pointing back. L1 one of Ann's arrows struck red, "one finger only"; "share a person -> chance 0".
- **sol1-two**: L0 Ann<->Bo, Cal<->Dee, a counter 1-4 on the heads. L1 `1/25 x 1/25 = 1/625`. L2 Eve and Fay move to a "left out" box, `15 ways`.
  L3 three small pairings of Ann, Bo, Cal, Dee: AB|CD, AC|BD, AD|BC; `15 x 3 = 45`.
- **sol1-three**: L0 Ann<->Bo, Cal<->Dee, Eve<->Fay; `(1/25)^3 = 1/15,625`. L1 tree 5, 3, 1; `5 x 3 x 1 = 15`.
- **sol1-ie**: L0 table, one row per phrase: `+ 15 x 1/25 = 15/25`, `- 45 x 1/625 = 45/625`, `+ 15 x 1/15,625 = 15/15,625`.
  L1 the three-pair picture: `+3` (its 3 pairs), `-3` (3 ways to pick 2 of its 3 pairs), total `0`, then `+1`.
- **sol1-end**: L0 `15/25 = 1875/3125`, `45/625 = 225/3125`, `15/15,625 = 3/3125` (working: top and bottom `x 125`, `x 5`, `÷ 5`). L1 `1875 - 225 + 3 = 1653`.
  L2 answer badge `1653/3125`, D ticked green, chime at the end. L3 `0.529, about 53%` on a bar with a 50% tick; the coin returns.
- **sol2**: bins "exactly 1 / 2 / 3 mutual pairs", empty. L0 bins. L1 `5^6 = 15,625`. L2 bin 3 = `15`. L3 `45 ways`, leftover two `5 x 5 = 25`. L4 `25 - 1 = 24`, `45 x 24 = 1080` into bin 2.
  L5 `15 ways`, other four `5^4 = 625` (they may point at the chosen pair too). L6 `6 x 24 = 144`, `3`. L7 `625 - 144 - 3 = 478`. L8 `15 x 478 = 7170` into bin 1.
  L9 `7170 + 1080 + 15 = 8265`. L10 `8265/15,625 = 1653/3125`, "÷ 5" top and bottom. L11 pill "good for double-checking".
- **traps**: chips in a row, D stays green. L0 E: `15/25 = 3/5`. L1 C: `3/5 - 9/125 = 66/125` (note `45/625 = 9/125`). L2 `1653/3125 - 1650/3125 = 3/3125`.
  L3 A: `15 x 14 / 2 = 105`, `15/25 - 105/625 = 54/125` (note `105/625 = 21/125`). L4 Ann with two arrows again, `105 - 45 = 60 share a person`, 60 in red (not struck: the equation is true).
  L5 B: demo0 picture "no mutual pair", `1472/3125 + 1653/3125 = 1`. Strike the wrong idea or chip, never a true equation.
- **variant**: four people Ann (560, 230), Bo (770, 440), Cal (560, 650), Dee (350, 440), four one-way arrows Ann->Bo->Cal->Dee->Ann. Card: "Four people stand in a room. Each person points at one of the other
  three people, chosen at random, and all choices are independent. What is the probability that at least two people point at each other?"
- **try2**: pause card, variant card visible.
- **variant-answer**: L0 `1/3 x 1/3 = 1/9`, `4 x 3 / 2 = 6 pairs`. L1 the three pairings, `1/9 x 1/9 = 1/81`, `3 x 1/81 = 3/81`. L2 an empty third slot crossed out. L3 `6/9 = 54/81`, `54/81 - 3/81 = 51/81`.
  L4 `51/81 = 17/27`, "÷ 3" top and bottom, green, chime at the end.
- **recap**: L0 pair card. L1 `+ singles  - doubles  + triples`, a grey chip "share a person = 0". L2 `<SignOff text="See you at the next one!" />`.

## Traps in one line each
A 54/125: subtracts all 105 couples of pairs, 60 of them impossible · B 1472/3125: the opposite event · C 66/125: stops before the triples · E 3/5: stops at the first sum.

## Thumb
Chip "AMC 10 Practice", hook **"Beat a Coin Flip?"** ("Flip?" red; shares no key word with the title). Figure: the six people big on the right (R ~ 210, r ~ 52) with demo1 (four one-way arrows plus one two-way arrow)
and a "?" by Cal<->Eve. No fraction, no percentage, no choices.

## As built
Words are keyed to `words.json` (`wf` helper). Names are 48 px in r = 62 circles. Choices wrap into one row (question, pause cards: card and row at left/right of the figure). Sol1 end: conversion rows on the left, answer badge and bar on the right. Sol2 has the three bins only. Trap B card shows demo0 at a small scale, no names. Thumb hook "Beat a Coin Flip?".
After review: the card and choices already come in at the end of the intro (by frame 240); both pause cards also show the figure (no names); solution 1's plan strip leaves before the sums; the inclusion-exclusion sum and the variant's 3/81 stay up at least 2 s.
