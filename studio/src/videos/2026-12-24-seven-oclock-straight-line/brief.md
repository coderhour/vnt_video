# Build brief: 2026-12-24-seven-oclock-straight-line

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_geometry_template:c1-151` (difficulty 4). TWIN: `2026-12-01-hands-opposite-after-four`.
Answer **5 5/11 minutes (choice B, index 1)**. Variant answer **16 4/11 minutes (first opposite after 9:00)**. 46 lines; `caption_digits` on. Line numbers are 1-based in each scene.

Prompt (verbatim): "How many minutes after 7:00 do the hour hand and minute hand first point in exactly opposite directions?"
Choices, in this order: A 4 8/13, B 5 5/11, C 32 8/11, D 38 2/11, E 54 6/11 (mixed numbers with `\dfrac`)

## Shared visual: the clock (as in `2026-12-01-hands-opposite-after-four`)
SVG, center (560, 470), radius 300, 60 ticks, 12 numerals at radius 250. A hand at angle a (clockwise from the 12) points to
(cx + r sin a, cy - r cos a). **Minute hand length 255, green #0cc281; hour hand length 170, violet #7b61ff.** Always drive both hands from
one time t (minutes after the start): minute 6t, hour start + t/2. Never tween the hands separately. Solution scenes: scale 0.7 at (380, 470),
equations on the right (x 820-1880), >= 56 px, `\dfrac`, one equation per row. No decimals on screen. Degrees with the ° sign.
Trap cards red #ef4343, correct choice green #21c45d with a check mark. Chime at the END of each reveal line.

## Not on screen too early
- Before sol1-solve L3: no drop from 210 to 180 and no moving hands. Before L6: no 60/11. Before L7: no 5 5/11, no check on B, no "7:05", no straight-line hands on the main clock.
- Intro, question, asked, try1: clock at 7:00 only (minute 0°, hour 210°), no angle labels: 7:00 is close to a straight line (150°), so never draw the missing 30° there.
- Variant card: question only, no 90°. 180/11 from variant-answer L3, 16 4/11 from L4.

## Scenes
- **intro** (1): the parent's intro clock, now at 7:00, no half-turn arc and no name tag; a dashed line with "?" beside the clock.
- **question** (5): as in the parent; chip "7:00"; chips A B C pulse on L4, D E on L5.
- **asked** (2): parent's separate small opposite-hands icon (vertical line); "the FIRST time after 7:00".
- **try1**: pause card, `<Countdown seconds={5}>`.
- **sol1-hands** (5): labels 0° (L2), seven 30° wedges to 210° (L3); rows 6° / 1/2° per min (L4); rows "minute: 6t", "hour: 210 + t/2" (L5).
- **sol1-solve** (8): L1 "opposite: 180° ahead"; L2 arc 12 clockwise to the hour hand "lead 210°"; L3 target "180°"; L4 210 + t/2 - 6t = 180; L5 210 - 180 = 30, drop 6 - 1/2 per min, row 11t/2 = 30; L6 tag × 2/11, row 60/11; L7 reveal 5 5/11, chip B green, tween t 0 to 60/11 (minute 32.7°, hour 212.7°, dashed line through both turns green); L8 11 × 5 = 55, 55 + 5 = 60.
- **sol2** (6): clock back at 7:00. L2 violet arc from the hour hand clockwise to the minute hand, five wedges, 150°. L3 bar 150 to 180, missing 30° in amber. L4 6 - 1/2 = 11/2. L5 30 ÷ 11/2 = 60/11, then 5 5/11. L6 tag "missing angle ÷ gain".
- **traps** (8): mini clocks: C at 7:32.7 (not opposite), D at 7:38.2 (overlap at 229°), E at 7:54.5 (minute 327.3°, hour 237.3°, right-angle mark). Write no clock times on them.
- **variant / try2 / variant-answer** (2, 1, 5): clock at 9:00; L1 three wedges, 90°; L2 90 + 90 = 180; L3 90 ÷ 11/2 = 180/11; L4 reveal, tween to minute 98.2°, hour 278.2°; L5 11 × 16 + 4 = 180.
- **recap** (2): card "angle still to gain ÷ gain per minute"; `SignOff` text "Happy hunting!".

## Traps (one line each)
- A 4 8/13: speeds added, 30 ÷ 13/2.   - C 32 8/11: gains a full 180°, as if the hands started together.
- D 38 2/11: gains the whole 210° lead, so the hands overlap.   - E 54 6/11: gains 300° (210 + 90): a right angle, not a line.

## Thumb (`ThumbFrame`, 1280x720)
Hook "Opposite Hands?" (last word red). Figure: clock at 7:00, big, with a small "7:00" tag. No straight line through it, no 30° gap marked, no answer.
