# Brief: 2026-12-24-exactly-two-of-3-5-7

Question `amc_practice_amc8_mock_test_template:c2-403`. Answer **114, choice B (index 1)**. Variant answer **90**.
Parent `2026-11-15-exactly-two-of-2-3-5` (TWIN). Lines are 0-based within each scene.

Prompt (verbatim): "How many positive whole numbers less than \(1000\) are divisible by exactly two of the numbers \(3\), \(5\) and \(7\)?"
Choices A-E: 105, 114, 123, 132, 141.

No bank figure, nothing to scale. Same visuals as the parent: Venn, pair rows, block, trap ladder.
Colours: circle 3 blue, circle 5 violet, circle 7 amber; counted lenses green; centre (105) grey hatch + red cross.
Parent -> here: circles 2/3/5 -> 3/5/7; lenses 6/10/15 -> 15/21/35; centre 30 -> 105; counts 166/100/66 -> 66/47/28; 33 -> 9.

## Not on screen too early
- 114 not before sol1-rest 6 (except as a neutral choice chip). 90 not before variant-answer 4.
- No live counter running through 105...141.

## Scenes
- intro 0: NEW (parent's two-list hook is gone). Full card + choices from frame 0; chips 3, 5, 7, two light up on "exactly two", "?" at the end; the small Venn stays unshaded.
- question 0-3: card. 1: mark "positive whole numbers less than 1000". 2: mark "exactly two". 3: pulse all five chips in order (parent used two lines).
- asked 0: chip 15 drops into the 3&5 lens, tags 3 yes, 5 yes, 7 no, "counts". 1: chip 210 drops in the centre, tags 3 yes, 5 yes, 7 yes, "3, not 2: no". Parent's third example is dropped.
  Don't show 105 in the Venn before sol1-fifteen 5: it is also choice A, so a red "no" on it would read as crossing out A.
  Small label once: "divisible by 3 = multiple of 3".
- try1 0: same pause card, this prompt and these choices.
- sol1-fifteen 0-7 = parent's sol1-six. 3: strip of multiples of 5 (5 10 **15** 20 25 **30** 35 40 **45**), every third lit.
  4: 15 x 66 = 990, chip 66 on the whole 3&5 pair (centre included). 5: centre flashes "105".
  6: 9 x 105 = 945, cross on the centre, "-9". 7: 66 - 9 = 57, label 57 in the lens.
- sol1-rest: 0: 3&7 lens, 21 x 47 = 987 -> 47. 1: 47 - 9 = 38. 2: 5&7 lens, 35 x 28 = 980 -> 28. 3: 28 - 9 = 19.
  4: same "no overlap" beat. 5: 57 + 38 + 19 with no total. 6: REVEAL "= 114", badge B, chime at the end.
  The parent's 166-against-233 comparison beat is gone.
- sol2: NEW drawing, the parent's 1-30 tile grid does not fit 105. Draw ONE long bar 1-105 with only the counted numbers as tiles.
  0: 105 = 3 x 5 x 7. 1: arrow "+105" from tile 15 to a ghost 120, same tags.
  2: tiles 15 30 45 60 75 90 (blue/violet), "6". 3: tiles 21 42 63 84 (blue/amber), "4", then 35 70 (violet/amber), "2". 105 grey, then a cross and "all three".
  4: 6 + 4 + 2 = 12 per block. 5: 9 x 105 = 945, 9 x 12 = 108. 6: bar 946-999 lined up over 1-54 (999 - 945 = 54 numbers).
  7: tiles 15 21 30 35 42 45 over 960 966 975 980 987 990, "+6". 8: 108 + 6 = 114, check. 9: "when?" card.
- traps 0-6: same ladder, steps of 9; box "105, 210, ..., 945" = the nine. The parent's separate "at least two" and habit lines are merged or dropped.
- variant 0-1, try2 0, variant-answer 0-2: SAME as the parent, except variant-answer 1 now says "the first number that fits all of them" (circles 3/4/5, lenses 12/15/20, centre 60, counts 50/40/30/10).
  variant-answer 3: 40 + 30 + 20, no total. 4: REVEAL 90 on its own.
- recap 0: same summary card. 1: same SignOff "Happy counting!" (now line 1; the parent's middle line is dropped).

## Traps (141 minus k nines)
- E 141 (lines 1-2): 66 + 47 + 28, nothing taken out; each multiple of 105 counted 3 times.
- D 132 (3): one 9 out; each still counts twice.
- C 123 (4): two 9s out; each counts once = at least two.
- A 105 (5): four 9s out, one too many (counts -1 times).
- Right (6): 141 - 27 = 114, B rung green only now.

## Thumb
Hook "Which Numbers Fit?", plain Venn 3/5/7 with a "?", nothing shaded (shading gives the idea away). No counts, no 114.
