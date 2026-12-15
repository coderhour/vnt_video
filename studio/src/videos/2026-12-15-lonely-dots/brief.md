# Builder brief: 2026-12-15-lonely-dots

Question `amc_practice_amc10_mock_test_template:c1-318` (AMC 10, level 5). Answer **C, 19/36** (76 good dots of 144).
Variant: grid 1..10, answer **14/25** (56 of 100). `verify.py` asserts every number below.
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4.

Hook pattern: **trap-first** (17/36, the bank's choice note). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
Title: "144 Dots, One Line: Does It Hit Two? | AMC 10 Probability". **Thumb hook: "Think It's 17/36?"** (shares no word with the title).
Title pairs considered: (1) "144 Dots, One Line: Does It Hit Two?" + "Think It's 17/36?" (chosen); (2) "Lonely Dots on a 12×12 Grid" + "Think It's 17/36?";
(3) "Will This Line Hit a Second Dot?" + "Lonely or Not?"; (4) "Think It's 17/36? It's Backwards" + "Lonely Dot?"; (5) "One Line, 144 Dots: Will It Hit Another?" (61 chars, too long).
(1) beat (2): it keeps a number from the problem and the puzzle a searcher understands; "lonely dots" is our own word and means nothing before the video.

## Global rules
- Words: "dot" = one of the 144 points; "good" = its line hits another dot; "lonely" = it doesn't. Write the labels "good" (green #21c45d) and "lonely" (grey/red-ish #ef4343 outline) consistently from `asked` on.
- **Never show 19/36, 76, or "C" as correct before `sol1-answer` line 1.** Don't show the total 40 before `sol1-rings` last line, 68 before `sol2` line 5, 34 before `sol2` line 5.
- Never show 14/25, 56 or 44 before `variant-solve`.
- In `intro` 17/36 appears only as the red trap chip (struck through on line 1), never green.
- Coordinates are maths coordinates (y up). Spoken "four, six" = on screen (4, 6).
- **Equal x and y scale on every grid** (slopes must be honest).
- **Rays never decide by eye.** The ray through (5, 8) passes only 0.106 grid units from (2, 3), (3, 5) and (7, 11) (asserted in verify.py): at 56 px spacing that is ~6 px, so these dots LOOK hit. Mark every real hit with a solid ring (purple = the chosen dot, green = other hits); leave misses plain. Keep ray stroke ≤ 3 px and dot radius ≤ 5 px on the full grid. In `lonely` line 2 show a ×4 zoom inset around (3, 5) (and (2, 3)) where the ray visibly passes beside the dot.
- Ray drawing: segment from (0, 0) to t·(x, y), t = 12.4 / max(x, y) (stops just past the grid edge). Origin (0, 0) is a small open black circle at the corner, not one of the dots, labelled "(0, 0)".

## Figure: the 12 × 12 dot grid (reused in most scenes)
Left stage: spacing 56 px, origin at screen (110, 812), dot (i, j) at (110 + 56i, 812 − 56j), so (12, 12) at (782, 140). Dots r = 5, #bbb.
Axis numbers 1..12 at 30+ px only where needed (x = 4, 5, 6, 7, 12 and y = 6, 8, 12) — or all, small grey, at ≥ 28 px; maths text elsewhere ≥ 48 px.
Right panel x 860–1880 for KaTeX rows / ring tables. Stage stays above y ≈ 860.

## Scenes

### intro (chapter "The question"), 2 lines
Figure from frame 0: the grid, ray through (4, 6) (purple chosen dot, green rings on (2, 3), (6, 9), (8, 12)). Right: big chip "17/36?".
- L1: chip "17/36" in red with a "?" pulses.
- L2 "It's backwards…": red strike / flip-arrow icon on the chip. Nothing else revealed.

### question, 5 lines
Question card (right panel) with the full prompt and the 5 choices (A 17/36, B 1/2, C 19/36, D 7/12, E 23/36; `\dfrac`, ≥ 48 px). Full question up by ~8 s.
- L1: dots fill in row by row (fast), "x, y ∈ {1, …, 12}".
- L2: "144 dots" label.
- L3: ray draws from (0, 0) through a sample dot (use (4, 6)).
- L4: highlight "at least one other dot" on the card.
- L5 "Hi, I'm Vantee." nothing new.

### asked, 2 lines
- L1: two legend chips: "good: line hits another dot" (green) / "lonely: only dot on its line" (red outline).
- L2: row `P = \dfrac{\#\text{good}}{144}`.

### try1 (pause): `PauseCard`/`<Countdown seconds={5}>`, question card + choices visible.

### stops (chapter "Which dots line up?"), 3 lines
- L1: purple (4, 6); row "gcd(4, 6) = 2".
- L2: row "(4, 6) ÷ 2 = (2, 3)"; draw a step arrow from (0,0) to (2,3): "2 across, 3 up".
- L3: ray draws; step arrows hop (0,0)→(2,3)→(4,6)→(6,9)→(8,12), each stop gets a green ring + label as it's said; then "good" tag on (4, 6). Ghost dashed hop to (10, 15) is off grid (don't draw it outside the stage; just stop).

### lonely, 3 lines
- L1: clear; purple (5, 8); row "5 and 8 share no factor → step (5, 8)".
- L2: row `\dfrac{8}{5}` "lowest terms"; **zoom inset** (×4) around (3, 5)/(2, 3) showing the ray passing BESIDE the dots (they are not hits). Text in inset: "misses".
- L3: dashed hop arrow from (5, 8) toward (10, 16) that runs off the top edge with a red "×  (10, 16) off the grid"; tag "lonely" on (5, 8).

### rule, 4 lines
Right panel rule card, one row per line:
- L1 title "Good in exactly 2 ways".
- L2 "① shares a factor → smaller dot" (mini example (4,6)→(2,3)).
- L3 "② both ≤ 6 → double still fits" (mini example (3,5)→(6,10); draw on grid: ray through (3,5) with green ring at (6, 10)). Note (3,5)'s ray misses (1,2) by 0.17 units: ring only the real hits.
- L4 "lonely = no shared factor AND a number ≥ 7" (red), with "7 × 2 = 14 > 12".

### sol1-box (chapter "Solution 1: Count the good dots"), 2 lines
- L1: shade the 6 × 6 corner box (x, y ≤ 6) light green; a few double-arrows e.g. (6, 5)→(12, 10), (1, 6)→(2, 12) to show doubling stays on the grid.
- L2: "36" badge on the box: `6 \times 6 = 36`.

### sol1-rings, 11 lines
Grid keeps the green box. Ring m = dots with max(x, y) = m: vertical arm x = m (y = 1..m−1), horizontal arm y = m (x = 1..m−1), corner (m, m). Draw each ring as a thin L outline when it is named.
Right panel: ring table built row by row (`ring | shared-factor numbers per arm | good`).
- L1: outline the region outside the box; L-ring outlines fade in faintly for 7..12.
- L2: ring 7 L highlighted; label "arm", "arm", "corner (7, 7)".
- L3: numbers 1..6 along each arm shown grey (none share with 7).
- L4: corner (7, 7) turns green; table row "7 | — | 1".
- L5: ring 8: dots with other number 2, 4, 6 on both arms + corner turn green; row "8 | 2, 4, 6 | 2·3+1 = 7".
- L6: ring 9: 3, 6 + corner; row "9 | 3, 6 | 2·2+1 = 5".
- L7: ring 10: 2, 4, 5, 6, 8 + corner; row "10 | 2, 4, 5, 6, 8 | 2·5+1 = 11".
- L8: ring 11: corner only; row "11 | — | 1".
- L9: ring 12: on screen "1, 5, 7, 11 don't" (grey) and 2, 3, 4, 6, 8, 9, 10 turn green on both arms.
- L10: corner green; row "12 | 2, 3, 4, 6, 8, 9, 10 | 2·7+1 = 15".
- L11: sum row `1 + 7 + 5 + 11 + 1 + 15 = 40`.
After this scene the grid shows exactly 76 green dots (36 box + 40 ring dots).

### sol1-answer, 2 lines
- L1: `36 + 40 = 76` good dots.
- L2: `\dfrac{76}{144} = \dfrac{19}{36}`; Answer reveal (C), chime at END of line. The one strong motion beat.

### sol2 (chapter "Solution 2: Count the lonely dots"), 8 lines
Grid: reset to grey, rings 7..12 outlined; lonely dots turn red-outlined per ring as named (both arms).
Table: `ring | lonely numbers per arm | count`.
- L2: corner dots get a small grey "×" (never lonely).
- L3: rows "7 | 1–6 | 6", "8 | 1, 3, 5, 7 | 4".
- L4: "9 | 1, 2, 4, 5, 7, 8 | 6", "10 | 1, 3, 7, 9 | 4".
- L5: "11 | 1–10 | 10", "12 | 1, 5, 7, 11 | 4".
- L6: `6 + 4 + 6 + 4 + 10 + 4 = 34` per arm; `2 \times 34 = 68` lonely.
- L7: `144 - 68 = 76` ✓ (small check badge; the answer was already revealed).
- L8: tip card "Pick it when the bad cases follow one simple rule".
Optional side note (no voice needed, can skip): 40 + 68 = 108 = 144 − 36.

### traps (chapter "Common traps"), 6 lines
One red trap card per line, each showing its sum:
- L1: `\dfrac{17}{36} = \dfrac{68}{144}` "= lonely dots (opposite question)".
- L2: `\dfrac{1}{2} = \dfrac{72}{144}`; grid shows a 5 × 5 box instead of 6 × 6.
- L3: the 4 dots that box drops, (1, 6), (5, 6), (6, 1), (6, 5), with arrows to (2, 12), (10, 12), (12, 2), (12, 10): "still on the grid". 76 − 4 = 72.
- L4: `\dfrac{7}{12} = \dfrac{84}{144}`, `144 - (68 - 8) = 84` with ring 12's 8 lonely dots flashing.
- L5: `\dfrac{23}{36} = \dfrac{92}{144}`, `92 - 76 = 16` "too many".
- L6: ray through (3, 5): nothing before it (gcd = 1), green ring at (6, 10) after it.

### variant (chapter "Your turn"), 1 line
New 10 × 10 grid (same spacing 56; origin (110, 812), (10, 10) at (670, 252)). Card: "x, y ∈ {1, …, 10}, 100 dots. P(line hits another dot)?"

### try2 (pause): `<Countdown seconds={5}>`, variant card visible.

### variant-solve, 4 lines
- L1: 5 × 5 box shaded; rings 6..10 outlined; "5 × 2 = 10 fits, 6 × 2 = 12 doesn't".
- L2: table: ring 6 → 1, 5 (2); 7 → 1–6 (6); 8 → 1, 3, 5, 7 (4); 9 → 1, 2, 4, 5, 7, 8 (6); 10 → 1, 3, 7, 9 (4); `2+6+4+6+4 = 22`.
- L3: `2 \times 22 = 44` lonely, `100 - 44 = 56` good.
- L4: `\dfrac{56}{100} = \dfrac{14}{25}` with chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: key card: the (4, 6) ray with equal step arrows "equal steps of the smallest dot".
- L2: two icons: "shrinks (shared factor)" / "doubles and fits (both ≤ half the grid)".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb`, `ThumbFrame`, 1280×720)
- Chip "AMC 10 Practice".
- Hook "Think It's 17/36?" at 96 px, "17/36" in red #ef4343.
- Figure, big, right half: the 12 × 12 dot grid (spacing ~44 px, dots r 7) with the origin marked and ONE ray through (4, 6) (the honest ray: nearest miss 0.28 units), purple ring on (4, 6) and a "?" bubble at its end. Do NOT use the (5, 8) ray in the thumb: its near misses look like hits at phone size.
- No answer, no choice row, no captions.
