# Build brief: 2026-12-24-hands-meet-after-four

AMC 8-style explainer, badge "AMC 8-style · Level 4". Question `amc_practice_amc8_geometry_template:c1-150` (difficulty 4). NEAR: `2026-12-01-hands-opposite-after-four`.
Answer **21 9/11 minutes (choice C, index 2)**. Variant answer **10 10/11 minutes (first overlap after 2:00)**. 46 lines; `caption_digits` on. Line numbers are 1-based in each scene.

Prompt (verbatim): "How many minutes after 4:00 do the hour hand and minute hand first point in exactly the same direction?"
Choices, in this order: A 16 4/11, B 18 6/13, C 21 9/11, D 27 3/11, E 43 7/11 (mixed numbers with `\dfrac`)

## Shared visual: the clock (as in `2026-12-01-hands-opposite-after-four`)
SVG, radius 300, 60 ticks, 12 numerals at radius 232. A hand at angle a (clockwise from the 12) points to
(cx + r sin a, cy - r cos a). **Minute hand length 205 (stops short of the numerals), green #0cc281; hour hand length 140, violet #7b61ff.** Always drive both hands from
one time t (minutes after the start): minute 6t, hour start + t/2. Never tween the hands separately. Wedges are drawn UNDER the hands; the hour hand is 26 wide so both show when they overlap. Solution scenes: scale 0.66 at (380, 365), choices at y 668,
equations on the right (x 820-1880), >= 56 px, `\dfrac`, one equation per row. No decimals on screen. Degrees with the ° sign.
Trap cards red #ef4343, correct choice green #21c45d with a check mark. Chime at the END of each reveal line.

## Not on screen too early
- Before sol1-solve L4: no 240/11. Before L5: no 21 9/11, no check on C, no overlapping hands, no "4:21".
- Intro, question, asked, try1: the clock stands at 4:00 only (minute 0°, hour 120°); no 120° label or arc before sol1-start L2.
- Before variant-answer L3: no 60°/120/11 on the variant card; 10 10/11 only from L4. No choices on the variant card.

## Scenes
- **intro** (1): big clock at 4:00, center (960, 470); a soft "?" pulses between the hands.
- **question** (5): clock left; full prompt card and all five chips up on L1 (Vantee); highlight "4:00" (L2), "first" and "same direction" (L3), pulse chips as read (L4 A B C, L5 D E).
- **asked** (2): a separate small icon of two stacked hands (vertical, not at the answer angle); then "the FIRST time after 4:00".
- **try1**: pause card, `<Countdown seconds={5}>`.
- **sol1-start** (4): arrow clockwise from the 12; labels 0° and 120°; four 30° wedges count up to 120° (L3); rows "minute: 6° per min", "hour: 1/2° per min". Under them, muted: one turn in 60 minutes: 360° ÷ 60; one hour mark in 60 minutes: 30° ÷ 60.
- **sol1-solve** (7): row 6 - 1/2 = 11/2; amber wedge 12 to 4 "head start 120°"; row 120 ÷ 11/2 = (120 × 2)/11; row 240/11; L5 reveal 21 9/11, chip C green; L6 11 × 21 = 231, 231 + 9 = 240; L7 tween t 0 to 240/11: both hands end at 130.9° (a little past the 4).
- **sol2** (8): fresh clock at 12:00. L2 counters 12 turns / 1 turn. L3 row 12 - 1 = 11; steady fast-forward 12 h from L2 to L3 with a "meetings" counter, a dot on the rim at each of the 11 catches (every 360/11°, last one at 12). L4 eleven equal arcs, "12/11 hours each". L5 dots 1-4 light up one by one (in the 1, 2, 3, 4 o'clock hours), the fourth is ours. L6 4 × 12/11 = 48/11 = 4 + 4/11 (two rows). L7 4/11 × 60 = 240/11. L8 card "Hands keep meeting? Meetings are evenly spaced" (line re-voiced: "wait" was heard as "weight").
- **traps** (8): one red card on the right; its content, the wedge on the 4:00 clock and the red choice chip cut together from E to B to A to D. L2: wedge from the 4 clockwise to the 12 (red) against 12 to 4 (green). A and D add a small 3:00 / 5:00 clock.
- **variant / try2 / variant-answer** (2, 1, 5): clock at 2:00, card; L1 60° wedge; L2 11/2; L3 60 ÷ 11/2 = 120/11; L4 reveal, tween hands to t = 120/11 (65.5°); L5 11 × 10 + 10 = 120.
- **recap** (2): card "head start ÷ gain per minute"; `SignOff` text "See you soon!".

## Traps (one line each)
- E 43 7/11: head start 240° (the way from the 4 on to the 12) instead of 120° (bank note).
- B 18 6/13: speeds added, 120 ÷ 13/2.   - A 16 4/11: head start 90°, right for 3:00.   - D 27 3/11: head start 150°, right for 5:00.

## Thumb (`ThumbFrame`, 1280x720)
Hook "Can It Catch Up?" (last word red). Figure: the clock at 4:00, big, with a small dashed motion trail behind the minute hand only. No overlap, no angle, no answer.

## Changed in review
Choice row: gap 34, the ✓ is a badge on the chip's edge, so nothing shifts at the reveal. Question card: `Hl` (one font weight), not lib `Mark`.
sol2: L1 has two notes on the right; the sums stay up until the second "When" of L8, then the card.
