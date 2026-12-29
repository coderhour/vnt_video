# Build brief: 2026-12-24-freeze-ann-bo-cy

App-only AMC 8-style explainer, `amc_practice_amc8_mock_test_template:c2-037` (Level 4). NEAR: new scenes. Same kind of problem as `2026-12-24-ana-ben-cy-races`
and `2026-12-24-ava-bo-cy-races` (their lane drawing can be shared, none of their numbers), but here it is ONE race with two moments.
Answer **40 (choice C, index 2)**. Variant answer **20**. Lines are 0-based.

Prompt (verbatim): "In a 100-meter race, when Ann finishes, Bo is 20 meters behind her. When Bo finishes, Cy is 25 meters behind him. Each runner runs at a steady speed. How many meters behind Ann is Cy when Ann finishes?"
Choices: A 5, B 35, C 40, D 45, E 60.

## Figure
Three straight lanes, chequered finish line on the right. Discs: Ann green #0cc281, Bo violet #7b61ff, Cy orange #f5a524.
BEFORE the pause: two separate snapshot cards, "Ann finishes" (only Ann and Bo, bracket 20 m) and "Bo finishes" (only Bo and Cy, bracket 25 m).
Off-scale, zigzag break in every lane: bracket widths 0.17 and 0.37 of the lane, so 25 m is drawn longer than 20 m (rulers give 63.5, 36.5, 54; asserted in verify.py). Never draw an Ann-Cy gap.
AFTER the pause: true scale, 0 to 100 m = 1400 px (80 m = 1120, 75 m = 1050, 60 m = 840).

## Scenes
- intro: three discs run, Ann breaks the tape, Cy's lane hidden behind a "?" card.
- question: L1 names on lanes; L2 card 1; L3 card 2; L4 "steady speed" badge and the asked line; L5 choices one by one.
- asked: L0 the two cards labelled "moment 1", "moment 2"; L1 card 1 gets a third lane with "?".
- try1 / try2: PauseCard, 5 s, question card still visible.
- sol1-freeze: L0 to-scale lanes, freeze at Ann = 100; L1 labels 100 and 80, Cy's lane shows only "?".
- sol1-ratio: L0 inset "Bo finishes": 100 and 75; L1 100 ÷ 25 and 75 ÷ 25; L2 tile "Bo 4 → Cy 3".
- sol1-answer: L0 Bo's 80 cut into 20 blocks of 4; L1 Cy's lane fills with 20 blocks of 3, disc lands at 60; L2 "100 − 60 = ?"; L3 bracket 40; L4 badge C.
- sol2: L0 lanes with only the Bo-Cy bracket; L1 both at the start, gap 0, then growing; L2 Bo 100, gap 25; L3 tile "Bo +4 → gap +1"; L4 rewind to Bo 80, "80 ÷ 4 = 20";
  L5 two 20 brackets join, 20 + 20 = 40; L6 "When to use it" pill.
- traps: L0 D "20 + 25" struck; L1 gap bracket still growing at moment 1 (20, not 25); L2 A "25 − 20" struck, Cy behind Bo; L3 E bracket start → Cy = 60, "run", beside the gap; L4 B ghost disc at 65, crossed.
- variant: two off-scale cards as before (12 m, 10 m; widths 0.42 and 0.17, 12 m drawn longer than 10 m; rulers give 16.9, 34.7, 35.4), Gus / Hana / Ivy. variant-answer: to scale (60 m = 1200 px): L0 48; L1 60 and 50, tile 6 → 5; L2 8 blocks of 6 / 8 blocks of 5 = 40; L3 "60 − 40 = ?"; L4 20.
- recap: L0 frozen lanes; L1 the later gap shrinks back; L2 SignOff "See you at the next race!".

## Not on screen before
Cy's position 60 before sol1-answer L1; 40 (outside the choice row) or badge C before sol1-answer L3 / L4. Variant: Ivy's 40 before variant-answer L2; 20 before L4.

## Traps
A 5: subtracts the gaps (bank). B 35: no natural slip, shown to fail (Cy would be at 65). D 45: adds the gaps (bank). E 60: distance Cy ran (bank).

## Thumb
Hook "How Far Back?" is taken by a sibling: use "How Far, Third Place?". Figure: finish line, three discs, a "20 m" bracket on the Ann-Bo card and a "25 m" bracket on the Bo-Cy card, "?" on Cy. No 40, 60, 45.

## As built
- question: card, choices and the three lanes are up from the first frame; cards replace the lanes at L2 / L3 (the variant opens the same way); L5 pulses the choices.
- try1 / try2: the two cards at 620 px wide beside the countdown. A "?" cover hides Cy's (Ivy's) whole lane until the position is found.
- traps: the choice row stays up (C green, ruled-out choices red); D and A strike the expression, E and B show it on the lane.
- narration.json: `variant-answer` hold 0.8 -> 1.6, so the 20 stays up over 2 s. No line reworded.
