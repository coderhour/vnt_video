# 2026-12-24-nine-clips-three-lines (NEAR; group / flat-group art as in 2026-12-24-hexagon-center-dot; assigned parent 2026-12-15-sixteen-dot-isosceles is unrelated)
Question `amc_practice_amc8_counting_template:c1-560`. Answer **79** (C, index 2). Variant answer **114**.
Prompt: "Three parallel lines have 2, 3 and 4 marked points on them. No three of the points lie on one line unless they are on the same one of these three lines. How many triangles have all three vertices among the 9 points?"
Choices: 24, 74, 79, 80, 84.

## Rules for every scene
Lines are 1-based within each scene (`at()` is 0-indexed). Numbers >= 48 px, KaTeX >= 56 px, fractions with `\dfrac`. Shown == said. Stage above y = 860.
Right #21c45d / dots #0cc281, traps #ef4343, main shape #7b61ff, blocked or edge marks amber #f59e0b. Reveal lines: chime at line end.
question: full prompt card + choice chips A to E on screen by ~8 s, each chip lights as spoken. try1 / try2: PauseCard, countdown 5, question and figure still visible.

## Figure
Three horizontal lines, x 100 to 900 px, at y = 220, 440, 660. Dots r 18 (use EXACTLY these x: verify.py checks that no other three line up, not even nearly):
top 360, 720; middle 160, 340, 820; bottom 180, 460, 600, 800. Right panel x >= 960. No lengths anywhere.
Variant dots: top 420, 560, 720; middle 140, 280, 860; bottom 280, 440, 580, 720.
**Before the pause: no flat group shown as crossed out.** Must not show before sol1-total L2: 79, a tick on C. Not before sol1-flat L6: 5 flat.

## Scenes
- intro: the lines as clotheslines, dots as clips; a string triangle through one clip of the top line and two of the bottom line.
- question L2: lines light up one by one with tags 2, 3, 4. L3: card phrase highlighted. L4: "9 points".
- asked L1: three dots join into a triangle. L2: its mirror image (one other dot, same shape and size), "different"; the shared side is dashed in both colours.
- sol1-pick L1: plan card. L2: slots 9 x 8 x 7 = 504. L3: one triangle's 6 orders, 3 x 2 x 1 = 6. L4: 504 / 6 = 84.
- sol1-flat L1: a flat trio squashes to a line. L2: the three lines pulse. L3: top tag "0 flat" (with "2 dots"). L4: middle "1 flat". L5: four copies of the bottom row, one dot greyed in each, "4 flat". L6: 1 + 4 = 5.
- sol1-total L1: 84 - 5 (no result). L2: = 79, C ticks.
- sol2: tally table. L2: one dot per line, 2 x 3 x 4 = 24. L3: a triangle with two corners on one line. L4: 1 x 7 = 7. L5: 3 x 6 = 18. L6: 4 x 3 / 2 = 6, 6 x 5 = 30. L7: 24 + 7 + 18 + 30 = 79. L8: pill.
- traps: L1 E 84 = nothing removed. L2 D 80 = 84 - 4. L3 A 24 = one corner per line only. L4 a triangle with two corners on the bottom line, ticked. L5 B 74 = 84 - 5 - 5.
- variant: the variant dots, tags 3, 3, 4, "10 points", no choices, no 114.
- variant-answer L1: 10 x 9 x 8 / 6 = 120. L2: 1 + 1 = 2. L3: + 4 = 6. L4: 120 - 6 (no result). L5: = 114.
- recap L1: all groups minus flat ones. L2: scan down the lines. L3 SignOff "Bye for now!" with the clothesline.

## Thumb
Hook "String Them Up". The three lines with their 9 dots and one ordinary triangle using two lines; no 79, no 84, no crossed-out row.

## As built (Composition.tsx)
Same scene plan. Differences: row tags read "N points" (question, variant) and "N dots" + red "N flat" (sol1-flat); right panel x >= 960; question card y 110, chips y 550, pause ring scaled 0.5 below the chips;
string triangle in intro / recap / thumb = top 360 + bottom 460 and 600 (its base touches no other clip); sol2 is a 4-row table (1 per line, 2 on top / middle / bottom) + total; traps D card shows "80 = 84 - 4", B card "74 = 84 - 5 - 5" (all at once, never a false "74 = 84 - 5"); recap sign-off is the shared SignOff card (no clothesline behind it).
