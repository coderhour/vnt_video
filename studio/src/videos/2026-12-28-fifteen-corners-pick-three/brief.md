# Build brief: 2026-12-28-fifteen-corners-pick-three

Question `amc_practice_amc10_geometry_template:c5-121` (AMC 10, level 4). Answer **B = 95** (index 1). Variant (regular 18-gon) answer **132**.
Parent: `2026-11-29-nine-corner-isosceles` (9-gon, answer 30). `narration.json` and `verify.py` are the contract: don't change maths or meaning.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "Three of the \(15\) corners of a regular \(15\)-sided polygon are chosen. For how many of the choices is the triangle with these corners isosceles? (Equilateral triangles count as isosceles.)"
Choices: A \(90\), B \(95\), C \(100\), D \(105\), E \(210\).

## What differs from the parent (check for leftovers)
- 15 corners, not 9: 14 others, **7** mirror pairs, `15 x 7 = 105`; equilateral = jumps of **5**, **5** of them, 10 extra counts.
- sol1-apex has 8 lines (the pair count has its own line), sol1-repeats 8 (L3 says why there are 5), sol2 10 (7 shapes, 6 uneven + 1), traps 7.
- Choice letters: A = equilaterals left out, C = taken away once, D = no fixing (same letters as the parent's), **E = 210 = each mirror pair twice** (the parent's E, "added on top", is gone).
- Variant: 18-gon (parent 12-gon), with chapter names "eighteen corners". Badge and card say AMC 10.

## Figure
The bank has none. Draw a true regular 15-gon (don't distort it: regularity is the premise; nothing carries a length, so no off-scale rule).
- Main: centre (520, 450), radius 290. Corner k = 0..14 at angle -90 + 24k degrees, clockwise: x = 520 + 290 cos, y = 450 + 290 sin. Corner 0 on top; the mirror axis is vertical
  and leaves through the MIDDLE of the bottom side 7-8 (no corner there). Neighbouring corners are about 121 px apart. Faint circle behind, light grey sides, 18 px dots, no corner names.
- Solution scenes: radius ~230-260 on the left, rows on a right panel (x 900 to 1880).
- Variant: regular 18-gon, same centre, corner k at -90 + 20k; corner 0 on top, corner 9 straight below.
- Mirror pairs of corner 0: (1,14) (2,13) (3,12) (4,11) (5,10) (6,9) (7,8). Seven clear colours; pair (5,10) is the equilateral triangle, so don't mark it as special in sol1-apex.
- Equilateral triangles: 0-5-10, 1-6-11, 2-7-12, 3-8-13, 4-9-14, magenta `#e14ba0` shades (not error red).
- Many copies: rotate ONE triangle or fan with faint ghosts and a xn counter; keep at most the current triangle at full strength.

## Not on screen too early
- Before sol1-apex: no triangle inside the 15-gon, no axis, no pairs, none of 7, 5 or 10. Intro and question only pulse the corners.
- 105 as a result not before sol1-apex L7 (before that only as a choice chip). 5 equilaterals not before sol1-repeats L3.
- `105 - 10 =` on sol1-repeats L6; `= 95`, the tick and the green chip B only on L7.
- Variant: no "8 pairs", axis, 144, 6 equilaterals or 132 before variant-answer; `144 - 12 =` on L4, `= 132` on L5.

## Scenes
- **intro** L0: 15-gon big, centred at (960, 430), radius 300, dots pulsing one after another; chip "2 sides match?" with tick marks. Up from frame 0.
- **question** L0: figure slides left; full prompt card and all five choices appear. L1 marks "regular 15-sided polygon". L2 marks "Three of the 15 corners" and "isosceles". L3 marks the bracket about equilateral triangles. L4 each chip pops as read.
- **asked** L0: tick marks on all sides, circle brightens; row "Regular: all sides equal, corners on one circle". L1: rows "Isosceles: at least 2 equal sides", "Equilateral (all 3 equal) counts too". No triangle on the 15-gon.
- **try1**: PauseCard, prompt and chips visible.
- **sol1-apex** L0: small icon triangle in the panel, "top" where the two ticked sides meet. L1: corner 0 green "top", other 14 dots brighten. L2: dashed vertical axis, mirror arrows 1-14 and 2-13. L3: triangle 0-1-14, ticks on 0-1 and 0-14.
  L4: row "same distance = mirror pair", pairs pulse together. L5: triangles for steps 1, 2, 3 as spoken, then 4 to 7 fast on "all the way", landing on 7-8 at "seven steps" (earlier ones become ghosts); step label follows the current pair.
  L6: rows `14 / 2 = 7 pairs`, "7 triangles for this top". L7: the "top" tag and ghost fan walk round, counter to x15, then row `15 x 7 = 105` (neutral colour, not green).
- **sol1-repeats** L0: triangle 0-2-13 with one top tag, "counted once". L1: 0-5-10 with ticks on all three sides. L2: hop arcs "+5" 0 to 5 to 10 to 0. L3: the other four equilaterals appear, `15 / 3 = 5`.
  L4: back to 0-5-10, a top tag visits each corner, tally 1, 2, 3; "should be 1, so 2 extra". L5: `5 x 2 = 10 extra`. L6: `105 - 10 =`. L7: `= 95`, chip B green (strong beat).
- **sol2** L0: triangle 0-1-14 on the figure, three coloured arcs between its corners as the walk goes round (gaps 1, 13, 1; no gap labels yet). L1: row "gaps add to 15"; then "2 equal sides = 2 equal gaps". L2: row "equal + equal + third = 15".
  L3: slider for the equal gap, 1 to 7; at 8, `8 + 8 = 16 > 15` crossed. L4: seven shape cards (1,1,13) (2,2,11) (3,3,9) (4,4,7) (5,5,5) (6,6,3) (7,7,1), each a mini 15-gon; (5,5,5) magenta as spoken.
  L5: dim (5,5,5); on the big figure the different gap (13) of 1,1,13 is highlighted and its start walks round. L6: "x15" under the six uneven cards, `6 x 15 = 90`. L7: 5,5,5 turns five steps and lands on itself, "x5". L8: `90 + 5 = 95`, 95 green, chime. L9: pill "a list you can check shape by shape".
- **traps** (strike the wrong idea or chip, never a true equation) L0 card D: `15 x 7 = 105`, "no fixing", magenta triangle "x3". L1 card C: `105 - 5 = 100`. L2: "2 extra copies each, not 1". L3 card A: the magenta triangles fade out, `95 - 5 = 90`. L4: "Equilateral counts!".
  L5 card E: `15 x 14 = 210`. L6: triangle 0-3-12 drawn as "3 then 12" and "12 then 3", tag "same triangle".
- **variant**: 18-gon centre stage, card "Regular 18-sided polygon: how many isosceles triangles? (Equilateral triangles count.)". No choices, no axis. **try2**: PauseCard over it.
- **variant-answer** L0: corner 0 "top", "17 left", corner 9 outlined. L1: corner 9 "no partner"; pairs (1,17) to (8,10) light up, `16 / 2 = 8 pairs`. L2: `18 x 8 = 144`. L3: "+6" hops 0-6-12, then the other five; "6 equilateral, each counted 3 times". L4: `6 x 2 = 12 extra`, then `144 - 12 =`. L5: `= 132`, chime.
- **recap** L0: card "Count each isosceles triangle from its top corner". L1: card "More than one top? Fix the count. An equilateral triangle has 3!". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each
A 90: equilaterals left out (`95 - 5`) · C 100: `105 - 5`, one extra copy removed instead of two · D 105: nothing fixed · E 210: `15 x 14`, each mirror pair in both orders.

## Thumb
Chip "AMC 10 Practice", hook **"Do Two Sides Match?"** ("Match?" red; no word shared with the title). Figure: the regular 15-gon, dots glowing, ONE triangle 0-6-9 (purple, ticks on its two long equal sides 0-6 and 0-9). No equilateral triangle, no count, no choices.

## As built
- asked and both pauses show the question and the figure (asked and try1 also the choices); sol2 example is 4, 4, 7 (1, 1, 13 was a sliver).
- sol2: the figure is a small 15-gon top-left (r 160) so the rows `6 x 15 = 90` / `90 + 5 = 95` sit under it; seven shape cards (4 + 3) fill the right side, (5,5,5) grey until spoken, then magenta; L3 is a row of 1-8 circles (8 struck) with `8 + 8 = 16 > 15`.
- sol1-apex: panel chips 1-3 steps, one chip counts 4 to 7 on "all the way"; rows 505/600/705; "… 7 steps" stays. Variant badge shows 132 (92 px digits).
