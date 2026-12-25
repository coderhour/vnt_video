# 2026-12-24-six-red-four-blue (amc_practice_amc8_counting_template:c1-690)
**Answer:** 35, choice B (index 1). **Variant** (five red, three blue): 20.

**Prompt (verbatim):** Six red flags and four blue flags are placed in a row. Flags of the same color look alike. No two blue flags may be next to each other. How many rows are possible?
**Choices:** A 21, B 35, C 56, D 126, E 210

**Parent:** 2026-12-21-elbow-room-chairs (NEAR): reuse only its gap slots (sol2-gaps). Its friends are all different, ours look alike, so here we divide by 24. New drawings: flags on a string.
Colours: right / picked green #0cc281, second colour violet #7b61ff, traps and rule breakers red #ef4343. Math at least 48 px, one equation per row, never a chain.
No lengths in this question. Line numbers start at 0 in each scene.

## Shared visual
A string across the stage at y = 330 with triangle flags hanging from it, 90 px wide, 20 px apart. Red flags #ef4343 with a dot pattern, blue flags #3b82f6 with stripes
(so colour is not the only cue). Gap slots: dashed violet outlines. Use a grey cross, not red, for "not allowed", since red is a flag colour.

## Not on screen before
- 35, or B lit: sol1-count:4. On sol1-count:3 show "840 ÷ 24 = ?".
- "7 gaps": sol1-gaps:3. 21, 56, 126, 210 only in the choices row until their trap line. Variant 20: variant-answer:3.
- Before the pause: no gap slots, no complete legal row of ten.

## Scenes
- intro:0 an empty string with a pile of six red and four blue flags; two blue flags bump and bounce apart. No counts besides "10 flags".
- question:0 full prompt card and choices row at once, name line; :1 six red and four blue flags, counted; :2 two blue flags swap, same picture; :3 two touching blue flags with a cross; :4 pulse choices.
- asked:0 red-red with a tick, blue-blue with a cross; :1 a short stretch "blue red blue": the two blues trade places, "same row".
- try1:0 pause card, 5 s, prompt and choices visible.
- sol1-gaps:0 six red flags hang in a line; :1 two reds swap, nothing changes, "1 way"; :2 five slots open between the reds, then one at each end; :3 5 + 2 = 7, slots numbered 1 to 7.
- sol1-rule:0 two blue flags in one slot, touching, with a cross; :1 blue flags in slots 1, 3, 4, 7, a red always between; "pick 4 of 7".
- sol1-count:0 four boxes 7, 6, 5, 4, 7 × 6 × 5 × 4 = 840; :1 slots 1, 3, 4, 7 filled in a different order, same picture; :2 4 × 3 × 2 × 1 = 24; :3 "840 ÷ 24 = ?"; :4 reveal 35, B lit (strong beat).
- sol2:0 the row B R R B R B R R B R (blue first, fourth, sixth, ninth): the red right after each of the first three blues glows; :1 those pairs glue into "blue + red" tiles, the last blue is a tile alone;
  :2 6 − 3 = 3 loose reds, seven tiles counted; :3 the bare blue tile sits after the three glued ones (put before a glued one, it would touch: grey cross), tag "always last"; :4 seven places, "pick 4 of 7": light four, the first three become glued tiles, the last the bare one; :5 point back to sol1's row, "= ?"; :6 35 with a tick; :7 tip card.
- traps:0 card E, ten spots, any four, two blues touching, "any 4 of 10 = 210"; :1 card D, nine spots with the tenth missing, "any 4 of 9 = 126"; :2 card A, seven slots, two marked empty; :3 (7 × 6) / 2 = 21, then a third slot goes empty, 7 − 4 = 3;
  :4 card C, eight slots drawn, three empty, (8 × 7 × 6) / 6 = 56; :5 six reds, five slots between + two ends = 7, the eighth slot fades.
- variant:0 five red and three blue flags in a pile; :1 blue-blue with a cross. No choices. try2:0 pause card, 5 s.
- variant-answer:0 five reds, four slots between plus two ends, "6 gaps"; :1 6 × 5 × 4 = 120; :2 3 × 2 × 1 = 6, "120 ÷ 6 = ?"; :3 reveal 20.
- recap:0 the reds go up first; :1 slots, ends included, at most one blue each; :2 SignOff "Happy decorating!".

## Traps
- A 21: leaves two of the seven gaps empty instead of three (that would be five blue flags).
- C 56: counts eight gaps instead of seven, then leaves three empty.
- D 126: any four of nine spots, one spot short and no rule; no natural slip behind it.
- E 210: ignores the rule, any four of ten spots (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Can't Hang Together!" (last word red). A string with two blue flags side by side and a grey cross between them, the other flags in a pile below. No gap slots, no numbers.
