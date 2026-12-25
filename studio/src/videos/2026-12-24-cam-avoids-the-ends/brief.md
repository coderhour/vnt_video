# 2026-12-24-cam-avoids-the-ends (amc_practice_amc8_mock_test_template:c2-320)
**Answer:** 1800, choice B (index 1). **Variant** (six books, dictionary not at an end, blue left of red): 240.

**Prompt (verbatim):** Seven people line up in a row. Ali must stand somewhere to the left of Bea, and Cam must not stand at either end. How many lineups are possible?
**Choices:** A 900, B 1800, C 2400, D 3600, E 5040

**Parent:** 2026-11-17-kids-row-ann-ben-cal (NEAR: same seven-spot row, but nobody is glued: Ali and Bea need NOT touch).

## Stage (no lengths anywhere, so no off-scale figure is needed)
- Row of grey rounded spots 180 x 180, 24 px apart, centred, top y 420; left edge x = 258 + 204i (7 spots), 360 + 204i (6), 462 + 204i (5), 564 + 204i (4).
  "First" / left is the LEFT end; no "front" flag here, the prompt speaks of left and ends.
- Named kids are coloured name tokens: Ali green #0cc281, Bea blue, Cam violet #7b61ff; the other four are slate with no names. The rest are slate. Never a bare letter A to E as a token (those are answer letters).
- Equation rows KaTeX, 56 px or more, one idea per row. Bad = red #ef4343 ring and cross. Correct = green #21c45d. Variant accents purple.

## Not on screen before
- 1800 or a lit B: sol1-total:1 (the unlit choice row is fine). The swap arrows: sol1-swap:0. 240: variant-answer:4.

## Scenes (scene:line, lines from 0)
- intro:0 seven spots, tokens in a loose group, two rule cards: "Ali left of Bea", "Cam not at an end". Nobody is placed in the row.
- question:0 prompt card; :1 mark both rules in turn; :2 mark the question, choices light in order; :3 name line, nothing new.
- asked:0 Ali beside Bea, tick, then Ali far left of Bea, tick; :1 both end spots get a cross for Cam, five middle spots glow. try1:0 pause card.
- sol1-cam:0 Cam steps through spots 2 to 6, 7 - 2 = 5; :1 Cam parked on spot 3, six open spots; :2 product = 720.
- sol1-swap:0 a full lineup, Ali and Bea trade spots along two arrows, all others stay; :1 the two lineups stacked, "Ali left" tick, "Bea left" cross; :2 more pairs, one tick each; :3 720 / 2 = 360.
- sol1-total:0 row 5 x 360; :1 reveal "1800 lineups", badge B.
- sol2:0 all seven tokens; :1 product = 5040; :2 swap arrows, 5040 / 2 = 2520; :3 Cam on spot 1, red ring; :4 720 / 2 = 360; :5 Cam on spot 7, 360, then 360 + 360 = 720; :6 2520 - 720 = 1800, tick; :7 tip card.
- traps:0 D card 5 x 720 = 3600, Bea left of Ali, cross; :1 E card, all rules crossed; :2 A card, 3600 / 2 / 2 = 900; :3 one swap arrow pair, "one rule, one half"; :4 C card, bar of 3600 with 2/3 shaded = 2400; :5 bar re-cut in half.
- variant:0 six book spines, grey dictionary with crosses on both ends; :1 blue and red books, "blue left of red". try2:0 pause card.
- variant-answer:0 dictionary visits 4 middle spots, 6 - 2 = 4; :1 = 120; :2 blue and red swap, 120 / 2 = 60; :3 row 4 x 60; :4 reveal "240 orders".
- recap:0 Cam placed in the middle; :1 Ali and Bea swap; :2 SignOff "Bye for now!".

## Traps
- A 900: halved twice, 3600 / 4.
- C 2400: no natural slip; two thirds of 3600, but the swap gives exactly half.
- D 3600: Ali and Bea's rule ignored (bank note).
- E 5040: both rules ignored (bank note).

**Thumb:** chip "AMC 8 Practice", hook "Anywhere but here!" ("here" red), seven spots with red crosses on both ends and Cam looking at them. No Ali-Bea swap, no numbers.
