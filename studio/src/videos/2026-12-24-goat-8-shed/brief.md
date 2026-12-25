# 2026-12-24-goat-8-shed (amc_practice_amc8_geometry_template:c1-773)
**Answer:** 53π, choice D (index 3). **Variant** (shed 8 by 6, rope 12, same corner): 121π.

**Prompt (verbatim):** A goat is tied with a rope of length \(8\) to a corner of a \(6\) by \(4\) shed. The goat must stay outside the shed, and the rope cannot pass through it. What is the area of the region the goat can reach?
**Choices:** A 48π, B 49π, C 52π, D 53π, E 64π

**Parent:** 2026-11-17-goat-rope-shed (TWIN): the same shed, rope, answer and choices, so its figure G, figure V, colours and every coordinate in its
brief stay valid. What changes: **this question has no units**, so write 8, 6, 4, never "m" or "meters", and never "square meters".
Lines are numbered scene:line from 0.

## Figure
Shed 6 wide, 4 tall, tie point at its bottom-left corner. Sweep = 3/4 circle of radius 8 (green, 48π) + quarter circle of radius 4 above
the shed (violet, 4π) + quarter circle of radius 2 right of the shed (amber, π).
**Before the pause (and Thumb):** shed labelled 6 and 4 + a SLACK, wavy rope labelled 8, goat at (−3.8, −3.2) in shed units, about 5 from the tie
point (`IDLE` in verify.py). Unlike the parent, no straight rope and no dashed circle or reach outline: nothing to measure or trace.

## Scenes
- intro:0 shed, goat, slack rope; "Where can the goat go?" No region.
- question:0 card with the full prompt + all choices up at once, tie dot and 8 pulse; :1 6 and 4 pulse, shed outline; :2 "area = ?", chips pulse; :3 name line.
- asked:0 "?" over the ground; :1 shed pulses. try1:0 pause card, figure + choices.
- big:0 goat walks; :1 rope pulls straight and sweeps three quarters of a circle, radius 8; :2 right-angle mark at the tie corner, lost quarter
  flashes (parent big lines 3 and 4 in one); :3 π × 8 × 8 = 64π; :4 3/4 × 64π = 48π.
- top (as the parent) :0 goat walks along a wall; :1 left wall 4, 8 − 4 = 4; :2 rope swings over the top corner; :3 radius 4 piece; :4 1/4 × π × 4 × 4 = 16π/4 = 4π.
- right (as the parent) :0 bottom wall 6, 8 − 6 = 2; :1 rope swings up the right wall; :2 radius 2 piece; :3 1/4 × π × 2 × 2 = 4π/4 = π.
- check:0 4 < 6 on the top wall; :1 2 < 4 on the right wall, far corner "not reached"; :2 pieces pulse apart; :3 48π + 4π + π; :4 reveal 53π, D.
- fix (solution 2) :0 no shed, full circle 64π; :1 shed back, lost quarter red; :2 64π/4 = 16π, 64π − 16π = 48π (parent lines 3 and 4 in one);
  :3 violet 4π and amber π fill in, inside the red quarter; :4 64π − 16π + 4π + π = 53π; :5 check 5π < 16π.
- traps (as the parent) :0 A; :1 B; :2 C; :3 E; :4 habit card.
- variant:0 parent figure V, shed 8 by 6, rope 12, slack rope again; :1 same corner. try2:0 pause.
- variant-answer:0 144π; :1 3/4 × 144π = 108π; :2 12 − 6 = 6, 36π/4 = 9π; :3 12 − 8 = 4, 16π/4 = 4π; :4 6 < 8 and 4 < 6;
  :5 108π + 9π + 4π; :6 reveal 121π.
- recap:0 the three coloured pieces; :1 `<SignOff text="Say hi to the goat!" />`.

## Traps
- A 48π: only the three-quarter circle, no corner pieces.
- B 49π: 48π + π, misses the radius 4 piece above the shed.
- C 52π: 48π + 4π, misses the radius 2 piece to the right.
- E 64π: the full circle, shed ignored.

## Not on screen before
Any reach region: big:1. 48π worked out: big:4. 53π as the answer: check:4. Variant regions or sums: variant-answer:0. 121π: variant-answer:6.

## Thumb
Chip "AMC 8 Practice", hook **"Rope of 8. What area?"**, shed 6 by 4, goat on a slack rope, big "?". No regions, no choices.
