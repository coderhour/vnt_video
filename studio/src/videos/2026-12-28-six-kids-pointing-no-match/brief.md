# Build brief: 2026-12-28-six-kids-pointing-no-match

Question `amc_practice_amc10_mock_test_template:c4-062` (AMC 10, level 5). Answer **B = 1472/3125** (index 1; 7360 of 15625 outcomes). Variant answer **1/32** (2 of 64).
Parent: `2026-11-30-gift-trade-pairs` (five friends, P(at least one trade) = 145/256). Reuse its ring, arrows, tiles and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (`\dfrac`),
badge "AMC 10-style · Level 5", both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Six children stand in a circle. Each child points at one of the other five children, chosen at random, with all choices independent. What is the probability that no two children point at each other?"
Choices: A \(\frac{2}{5}\), B \(\frac{1472}{3125}\), C \(\frac{59}{125}\), D \(\frac{1}{2}\), E \(\frac{3}{5}\).

## What differs from the parent (check for leftovers)
- Six children, not five friends; pointing, not gifts; "match", never "trade" or "gift". Chance per arrow 1/5, not 1/4.
- The question asks for NO match, so there is a flip at the end. 145/256, 111/256, 1024, 580, 1/16 and "choice D" as the answer must not appear.
- Three matches ARE possible with six children, so there is a third step (add back 15). The parent's "three trades are impossible" is false here.
- In a double match TWO children are left over, not one. The variant is new: neighbors only (the parent's was four friends).

## Core figure: the ring
Regular hexagon, centre (560, 430), radius 260, clockwise from the top: Ava (560, 170), Ben (785, 300), Cal (785, 560), Dot (560, 690), Eli (335, 560), Fay (335, 300).
Discs r = 54, names inside or just outside. Colours per child; a match = both arcs in green `#21c45d`. Each arrow is a slightly curved arc ending on the disc edge, so A->B and B->A are two visible arcs.
Every outcome drawn has exactly six arrows, one out of each child, never to itself. Only exception: the crossed-out picture in sol1-double L2.
Sample outcomes (checked by hand against that rule):
- NONE: Ava->Cal, Ben->Ava, Cal->Eli, Dot->Ben, Eli->Fay, Fay->Dot (no match).
- ONE: Ava<->Ben, Cal->Eli, Dot->Cal, Eli->Fay, Fay->Dot.
- TWO: Ava<->Ben, Cal<->Dot, Eli->Ava, Fay->Cal.
- THREE: Ava<->Ben, Cal<->Dot, Eli<->Fay.
Right panel x 1080-1880 holds the maths.

## Not on screen too early
- "opposite / at least one match" and any 1 - ... : not before sol1-pair L0. 45 not before sol1-double L5. 15/15625 not before sol1-triple L4.
- 1653 not before sol1-answer L1. 1472 (other than as an unmarked choice) and the tick on B not before the END of sol1-answer L3; L2 shows `1 - 1653/3125 = ?`.
- 3/5 not in sol1 (keep 15/25 unsimplified; 3/5 only on the trap card). Never say or show "more / less likely than not" before the traps.
- Variant: 62/64 not before variant-answer L3, 1/32 not before the END of L4, the "same way around" picture not before L5.

## Scenes
- **intro**: frame 0 = ring with outcome NONE, all arrows neutral; big text "Guess now!".
- **question**: ring left, card right with the full prompt by ~8 s. L1 ring of six. L2 Ava's five dashed options, tag "at random". L3 underline "no two children point at each other". L4 choice row, each chip lit as read.
- **asked**: L0 outcome NONE drawn arrow by arrow, "1 arrow each". L1 cut to ONE: Ava<->Ben green, label "a match"; goal pill `P(\text{no match}) = ?`.
- **try1**: pause card, question + ring.
- **sol1-pair**: L0 plan chips "at least one match" -> "flip". L1 only Ava and Ben bright, both arcs. L2 Ava's five options, one solid `1/5`; same for Ben; `\dfrac15 \times \dfrac15 = \dfrac1{25}`.
  L3 five chords fan out of each child, `6 \times 5 = 30`, chords merge, `30 \div 2 = 15`; 15 tiles AB AC AD AE AF BC BD BE BF CD CE CF DE DF EF. L4 `15 \times \dfrac1{25} = \dfrac{15}{25}`.
- **sol1-double**: L0-L1 outcome TWO, ticked under both tiles AB and CD, red "x2". L2 Ava with two arrows (Ben, Cal), red and crossed, "only 1 arrow". L3 tile AB picked, "15 ways".
  L4 Cal, Dot, Eli, Fay bright with their six chords, `15 \times 6 = 90`. L5 "AB then CD" = "CD then AB", `90 \div 2 = 45`. L6 `\dfrac1{25}\times\dfrac1{25} = \dfrac1{625}`, then `-\,45 \times \dfrac1{625} = -\dfrac{45}{625}`.
- **sol1-triple**: L0 outcome THREE. L1 tally `+3` (AB, CD, EF). L2 tally `-3` (AB+CD, AB+EF, CD+EF), `3 - 3 = 0` in red. L3 `+1`, count 1 in green; then Ava's five partner chords, then three for the next free child, the last two pair up: `5 \times 3 = 15`.
  L4 `15 \times \dfrac1{15625}`, `+\dfrac{15}{15625}` (small `\dfrac1{25}\times\dfrac1{25}\times\dfrac1{25}`). Quiet side chip: "4 matches would need 8 children".
- **sol1-answer**: L0 `\dfrac{15}{25}=\dfrac{1875}{3125}`, `\dfrac{45}{625}=\dfrac{225}{3125}`, `\dfrac{15}{15625}=\dfrac3{3125}`. L1 `\dfrac{1875-225+3}{3125}=\dfrac{1653}{3125}`, label "at least one match". L2 `1-\dfrac{1653}{3125}=\,?`, small `3125-1653`. L3 end `=\dfrac{1472}{3125}`, B green.
- **sol2**: a three-row table (3, 2, 1 matches) filling with outcomes. L0 `5^6 = 15625`. L1 THREE ring, row `15`. L2 TWO ring, Eli and Fay each with five dashed options, `45`, `5 \times 5 = 25`. L3 Eli<->Fay red and struck, `25-1=24`, row `45 \times 24 = 1080`.
  L4 Ava<->Ben fixed, the others with five options each, `5^4 = 625`. L5 the six chords among Cal, Dot, Eli, Fay in red; Cal<->Dot as the example, Eli and Fay free, `6 \times 25 = 150`. L6 the three double matches (CD+EF, CE+DF, CF+DE), `625-150+3=478`.
  L7 row `15 \times 478 = 7170`. L8 `15+1080+7170=8265`, `15625-8265=7360`. L9 `\dfrac{7360}{15625}=\dfrac{1472}{3125}`, div 5 on both, green. L10 "add, fix, flip" beside "cases".
- **traps**: red cards. L0-L1 E `\dfrac{15}{25}=\dfrac35`. L2 A `1-\dfrac35=\dfrac25`. L3 C `1-\dfrac{15}{25}+\dfrac{45}{625}=\dfrac{1475}{3125}=\dfrac{59}{125}`, "missing: the 3/3125 for triples". L4 D `\dfrac12`; under it a bar of 15625 split 7360 / 8265 (to scale: 47.1% / 52.9%).
- **variant**: L0 same ring, only the six side chords; each child has two dashed options (left and right neighbor). L1 the ask. **try2**: pause card with it. No choices.
- **variant-answer**: L0 the six sides AB BC CD DE EF FA, `\dfrac12\times\dfrac12=\dfrac14`, `6\times\dfrac14=\dfrac64`. L1 "> 1, so some outcomes count twice"; `6 \times 5 \div 2 = 15` pairs of sides.
  L2 AB+BC sharing Ben, crossed, x6 (one per child); `15-6=9`, `-\dfrac9{16}`. L3 two mini rings {AB, CD, EF} and {BC, DE, FA}, `+\dfrac2{64}`; `\dfrac{96-36+2}{64}=\dfrac{62}{64}`. L4 end `1-\dfrac{62}{64}=\dfrac2{64}=\dfrac1{32}`.
  L5 two rings: all clockwise, all counterclockwise; note "Ava points to Ben, so Ben must point on to Cal, ..."; `2` of `2^6 = 64`.
- **recap**: L0 "+ singles, - doubles, + triples". L1 the crossed Ava picture. L2 `<SignOff start={at(scene, 2, 0.6)} text="Happy solving!" />` ("none = 1 - at least one" shown first).

## Traps in one line each
A 2/5: flips 15/25 with no fixing · C 59/125: leaves out the triples · D 1/2: a fifty-fifty guess (our wording, not from the bank) · E 3/5: the first sum 15/25, no fixing and no flip.

## Thumb
Chip "AMC 10 Practice", hook **"Any Face-Offs?"** ("Face-Offs?" red; shares no word with the title). Figure: the ring with outcome NONE, all arrows grey. No green pair, no fractions.

## Packaging
Title "6 Kids Point: Will 2 Pick Each Other? | AMC 10 Probability". The description has a `CHAPTERS` line to replace with tts.py's chapter lines. App only: never on YouTube.

## As built
Trap cards are laid out 2x2 with E, A on top (short) and C, D below (tall); choices sit in one row of five chips (letters A-E) under the question card; pause and asked cards use a short question line + the same chip row; sol1-answer shows the green B as the Answer badge (no chip); Thumb = ring with outcome NONE, hook "Any Face-Offs?".
After review: ring centre is (560, 450), 20 px lower than planned (clear of the chapter pill); trap cards start at y 125; variant-answer L5 shows the clockwise ring from "everyone" and the counterclockwise ring from "two outcomes".
