# Build brief: 2026-12-24-hands-line-up-past-five

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_arithmetic_template:c1-572` (difficulty 4). NEAR: `2026-12-01-hands-opposite-after-four`.
Answer **5:27 (choice C, index 2; exactly 27 3/11 minutes)**. Variant answer **8:44 (exactly 43 7/11 minutes)**. 40 lines; `caption_digits` on. Line numbers are 1-based in each scene.

Prompt (verbatim): "Between 5:00 and 6:00, the hour hand and the minute hand of a clock point in exactly the same direction once. To the nearest minute, at what time does this happen?"
Choices, in this order: A 5:25, B 5:26, C 5:27, D 5:28, E 5:30

## Shared visual: the clock (as in `2026-12-01-hands-opposite-after-four`)
SVG, center (560, 470), radius 300, 60 ticks, 12 numerals at radius 250. A hand at angle a (clockwise from the 12) points to
(cx + r sin a, cy - r cos a). **Minute hand length 255, green #0cc281; hour hand length 170, violet #7b61ff.** Always drive both hands from
one time t (minutes after the start): minute 6t, hour start + t/2. Never tween the hands separately. Solution scenes: scale 0.7 at (380, 470),
equations on the right (x 820-1880), >= 56 px, `\dfrac`, one equation per row. No decimals on screen. Degrees with the ° sign.
Trap cards red #ef4343, correct choice green #21c45d with a check mark. Chime at the END of each reveal line.

## Not on screen too early
- Before sol1-solve L5: no 27 (except in choice C), no check on C, no overlapping hands. 300/11 only from sol1-solve L3.
- Intro, question, asked, try1: clock at 5:00 only (minute 0°, hour 150°); no "25" or "mark" labels before sol1.
- Variant card: question only. 480/11 from variant-answer L2, 43 7/11 from L3, 8:44 from L4.

## Scenes
- **intro** (1): big clock at 5:00; a "Which minute?" pill.
- **question** (4): prompt card and five time chips up on L1; highlight "Between 5:00 and 6:00" (L2), "exactly the same direction once" (L3), "To the nearest minute" and the chips one by one (L4).
- **asked** (2): separate small icon, two stacked hands pointing at one rim dot (vertical); "exact first, then round".
- **try1**: pause card, `<Countdown seconds={5}>`.
- **sol1-marks** (4): the 60 rim ticks light up; rows "minute hand: 1 mark per min", "hour hand: 5 marks per hour = 1/12 mark per min" (two rows), 1 - 1/12 = 11/12.
- **sol1-solve** (7): hour hand's tick labelled 25, minute hand's 0; amber rim arc of 25 ticks; L3 25 ÷ 11/12 = (25 × 12)/11, row 300/11; L4 empty box "5:__"; L5 reveal 5:27, chip C green, tween t 0 to 300/11 (both hands at 163.6°); L6 11 × 27 = 297, 3 left, 27 3/11; L7 3/11 < 1/2.
- **sol2** (5): clock at 5:00 in degrees: five 30° wedges, 150°; rows 6°, 1/2°; 6 - 1/2 = 11/2; 150 ÷ 11/2 = 300/11 with a "same" check; tag "angles? use degrees".
- **traps** (6): zoomed mini clocks (minute, hour): 5:25 (150°, 162.5°; first a frozen hour hand on the 5, L2 it slides on "about 2 marks"), 5:26 (156°, 163°, gap 7°), 5:30 (180°, 165°, gap 15°). 5:28 is a number line from 27 to 28 with a dot at 3/11.
- **variant / try2 / variant-answer** (2, 1, 4): clock at 8:00; L1 tick 40; L2 40 ÷ 11/12 = 480/11; L3 43 7/11, 7/11 > 1/2; L4 reveal 8:44.
- **recap** (3): card "head start ÷ gain"; card "round last"; `SignOff` text "See you at the next puzzle!".

## As built (where it differs from the plan above)
- Hands 194 / 140 long (not 255 / 170), so they stay clear of the numerals (parent review, item 10). Solution clock: center (380, 410), scale 0.7.
- question / asked / try1: prompt card, five chips and the 5:00 clock are all on screen; the stacked-hands icon sits under the prompt in `asked`.
- sol1-solve and variant-answer: the clock runs during "the time is" and lands with the spoken answer; the amber arc shrinks with the gap.
- traps: one trap at a time, chip row on top (current trap red and struck, C green). Full-size clock (not a zoomed mini clock); gaps are amber rim arcs.
- Review: chips have a fixed width where C can turn green; sol1-marks also shows 5/60 = 1/12; the big 5:27 box stays until sol1-solve L7; the gain row stays through sol2 L4.
- variant-answer: extra row (40 × 12)/11, as in sol1-solve.

## Traps (one line each)
- A 5:25: hour hand treated as standing still, 150 ÷ 6 (bank note).   - B 5:26: still 7° behind (no natural slip; shown to fail).
- D 5:28: 27 3/11 rounded up (bank note).   - E 5:30: minute hand aimed at the 6; it is 15° past the hour hand.

## Thumb (`ThumbFrame`, 1280x720)
Hook "Same Spot When?" (last word red). Figure: clock at 5:00, big, with a "5:??" tag. No overlapping hands, no answer.
