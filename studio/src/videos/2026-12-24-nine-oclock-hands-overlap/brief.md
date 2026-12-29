# Build brief: 2026-12-24-nine-oclock-hands-overlap

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_mixed_template:c1-654` (difficulty 4). NEAR: `2026-12-01-hands-opposite-after-four`.
Answer **9:49 (choice C, index 2; exactly 49 1/11 minutes)**. Variant answer **10:55 (exactly 54 6/11 minutes)**. 41 lines; `caption_digits` on. Line numbers are 1-based in each scene.

Prompt (verbatim): "At some time between 9:00 and 10:00, the hour hand and the minute hand point in exactly the same direction. To the nearest minute, what time is it?"
Choices, in this order: A 9:45, B 9:47, C 9:49, D 9:50, E 9:54

## Shared visual: the clock (as in `2026-12-01-hands-opposite-after-four`)
SVG, center (560, 470), radius 300, 60 ticks, 12 numerals at radius 250. A hand at angle a (clockwise from the 12) points to
(cx + r sin a, cy - r cos a). **Minute hand length 255, green #0cc281; hour hand length 170, violet #7b61ff.** Always drive both hands from
one time t (minutes after the start): minute 6t, hour start + t/2. Never tween the hands separately. Solution scenes: scale 0.7 at (380, 470),
equations on the right (x 820-1880), >= 56 px, `\dfrac`, one equation per row. No decimals on screen. Degrees with the ° sign.
Trap cards red #ef4343, correct choice green #21c45d with a check mark. Chime at the END of each reveal line.

## Not on screen too early
- Before sol1-solve L4: no 49 (except in choice C), no check on C, no overlapping hands. 540/11 only from sol1-solve L2.
- Intro, question, asked, try1: clock at 9:00 only (minute 0°, hour 270°); no 270° label before sol1-start L2.
- Variant card: question only. 600/11 from variant-answer L2, 54 6/11 from L3, 10:55 from L4.

## Scenes
- **intro** (1): big clock at 9:00; a "What time?" pill.
- **question** (4): prompt card and five time chips up on L1; highlight "between 9:00 and 10:00" (L2), "exactly the same direction" (L3), "To the nearest minute" and the chips one by one (L4).
- **asked** (2): separate small icon of two stacked hands (vertical); a ruler of whole minutes with no numbers, "round to the nearest".
- **try1**: pause card, `<Countdown seconds={5}>`.
- **sol1-start** (4): clock at 9:00; nine 30° wedges to 270°; rows 6° and 1/2° per min; row 6 - 1/2 = 11/2.
- **sol1-solve** (6): amber 270° arc; row 270 ÷ 11/2 = 540/11; L3 empty box "9:__"; L4 reveal 9:49, chip C green, tween t 0 to 540/11 (both hands at 294.5°); L5 11 × 49 = 539, 1 left; L6 49 1/11, and 1/11 < 1/2 so round down.
- **sol2** (8): L1 hour hand turns to ice at 270°. L2 minute hand sweeps to the 9 ("9:45"), ice cracks, the hour hand jumps to 292.5°. L3-L4 zoomed wedge between the hands "22 1/2°" (draw the zoom, 22.5° is small). L5 the wedge shrinks by 5 1/2° four times (22°). L6 sliver 1/2°, row 5 1/2 = 11/2, so 1/2 ÷ 11/2 = 1/11. L7 45 + 4 + 1/11 = 49 1/11. L8 tag "guess, then fix".
- **traps** (6): five zoomed mini clocks, one per choice (minute, hour): 9:45 (270°, 292.5°), 9:47 (282°, 293.5°), 9:49 (294°, 294.5°), 9:50 (300°, 295°), 9:54 (324°, 297°). Label only the gaps the voice says: 11 1/2°, 27°, 1/2°.
- **variant / try2 / variant-answer** (2, 1, 4): clock at 10:00; L1 ten wedges, 300°; L2 300 ÷ 11/2 = 600/11; L3 54 6/11, 6/11 > 1/2; L4 reveal 10:55.
- **recap** (2): card "how far to gain ÷ gain per minute"; `SignOff` text "See you next time!".

## Traps (one line each)
- A 9:45: hour hand frozen, 270 ÷ 6 (bank note).   - B 9:47: minute hand still 11 1/2° behind (no natural slip; shown to fail).
- D 9:50: rounded to the nearest five minutes (bank note).   - E 9:54: 27° too far (no natural slip; shown to fail).

## Thumb (`ThumbFrame`, 1280x720)
Hook "Two Become One?" (last word red). Figure: clock at 9:00, big, with a "9:??" tag. No overlapping hands, no answer.

## As built (Composition.tsx)
- Hand lengths 205 / 140 (parent's), numerals at radius 232; solution scenes scale 0.66 at (380, 390); equations on the right from x 820.
- asked: also shows the question card + choices; line 1 = stacked-hands icon, line 2 = unnumbered ruler. sol1-start wedges sit under the hands.
- sol1-solve: no 9:00 chip (the amber 270° arc passes there); rows slot y 150/265 (L5 and L6 replace L1-L2 rows); "9:__" box then green "9:49" box at (1330, 440).
- sol2: zoom wedge (minute ray up, hour ray gap° to its right) at x 980, rows in a column from x 1300; the "shrinks each minute" pill appears with the four steps; the clock ends at 49 1/11; at line 6 the wedge is drawn at 7° and labelled "zoomed in a lot".
- traps: five cards A-E left to right, shown in spoken order A, D, B, E, C; mini clocks only (gaps labelled 11½°, 27°, ½° as spoken); struck notes: "frozen hour hand", "rounded to 5 minutes".
- frozen hour hand (sol2, trap A): wide ice hand + snowflake that shows around the minute hand; shards fly off on "didn't". Choice rows at y 716. variant-answer hold 1.8 s.
