# 2026-12-24-six-to-six-divisors (amc_practice_amc8_number_theory_template:c1-193)
**Answer:** 28, choice C (index 2). **Variant** (divisors of one billion that are neither): 63.
**Parent:** 2026-11-19-million-square-cube-factors (TWIN: same exponents, but it asks "squares, cubes or both" of 10^6; this asks NEITHER of 6^6).

**Prompt (verbatim):** How many positive divisors of \(6^6\) are neither perfect squares nor perfect cubes?
**Choices:** A 21, B 24, C 28, D 32, E 36

Colours as in the parent: twos blue (x-axis), squares green #0cc281, cubes violet #7b61ff, overlap amber. The second prime is now 3:
keep the parent's pink for it, every "5" tile / axis word / label becomes "3" / "threes". New: the "neither" dots are plain slate dots.
No bank figure and nothing measurable on screen (dot grids and tiles only), so there is nothing to draw off-scale.

## Not on screen early
- No 7x7 grid with labels, no 49, no colours on dots before sol1-grid. 28 as a result, or the C badge: sol1-both:5.
- "49 - 21" may show at sol1-both:4 with "= ?". Variant: 100 at variant-answer:0, 37 at :4, 63 only at :5.

## Scenes (scene:line, lines from 0)
- intro:0 a loose cloud of about a dozen blank dots, some green squares, some violet cubes, some plain grey with "?"; no numbers, no count.
- question = parent Question with the new prompt: :0 name; :1 marks on 6^6, "neither", "perfect squares", "perfect cubes"; :2 chips pulse.
- asked: :0 3 x 3 = 9 "square"; :1 2 x 2 x 2 = 8 "cube" (parent chips); :2 chip "divisor = factor", then the words "square" and "cube" crossed, "we want the others".
- try1:0 pause card, prompt + choices, countdown 5.
- sol1-grid (parent grid, new numbers): :0 six 6-tiles, each splits into a 2 and a 3; :1 rows of six 2s and six 3s, 2^6 x 3^6;
  :2 axes 0-6, "7 options" twice; :3 dots fill, 7 x 7 = 49; :4 plan row "49 - (squares or cubes)", no result.
- sol1-squares = parent: :0 pairs of tiles; :1 columns 0, 2, 4, 6; :2 rows too, 4 x 4 = 16 green dots.
- sol1-cubes = parent: :0 groups of three; :1 lines 0, 3, 6, 3 x 3 = 9 violet rings.
- sol1-both: :0-2 = parent (four corners amber, 2 x 2 = 4); the parent's line with the four values is gone, so no values on the corners.
  :3 row 16 + 9 - 4; :4 "= 21", then 49 - 21 = ?, green and violet dots fade back and the plain dots light up;
  :5 REVEAL 28, badge C, chime at the end of the line.
- sol2 (parent three columns, squares | cubes | both; 1000 becomes 216, 100 becomes 36, 10 becomes 6): :0 factor = root x root;
  :1 "doubled: at most 6, so at most 3 of each"; :2 2x2x2 x 3x3x3 = 216; :3 4 x 4 = 16; :4 "tripled: at most 2 of each";
  :5 2x2 x 3x3 = 36 and its list 1, 2, 3, 4, 6, 9, 12, 18, 36, tag 9; :6 "root used 6 times"; :7 roots 1, 2, 3, 6, tag 4;
  :8 16 + 9 - 4 = 21, then 49 - 21 = 28 with a tick.
- traps (red cards, small grid thumbnail at the right): :0 A, green and violet dots lit, the plain ones circled "we want these";
  :1 B, 49 - 16 - 9 = 24, corners flash twice; :2 24 + 4 = 28 tick, then D: 24 + 4 + 4 = 32, "4 dots put back twice";
  :3 E, 6 x 6 = 36; :4 the 0 row and 0 column slide in, 7 x 7, "and still take away".
- variant (parent card, prompt changed): :0 10^9 = 1,000,000,000, nine 10-tiles; :1 "neither squares nor cubes?" No choices. try2:0 pause card.
- variant-answer (parent 10 x 10 grid, twos and fives): :0 2^9 x 5^9, 10 x 10 = 100; :1 5 x 5 = 25; :2 4 x 4 = 16; :3 2 x 2 = 4;
  :4 25 + 16 - 4 = 37, 100 - 37 = ?; :5 REVEAL 63.
- recap: :0 parent three chips (even / multiples of 3 / subtract the overlap); :1 "neither = all - (squares or cubes)"; :2 SignOff "Bye for now!".

## Traps
- A 21: the squares and cubes themselves, the opposite of what is asked.
- B 24: 49 - 16 - 9, so the four in both lists are taken away twice.
- D 32: the four put back twice instead of once.
- E 36: a 6 by 6 grid (zero forgotten) with nothing taken away.

**Thumb:** chip "AMC 8 Practice", hook "Neither one?" (last word red), figure: big 6^6 over a few green, violet-ringed and plain dots; no axes, no counts.
