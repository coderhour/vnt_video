# Build brief: 2026-12-24-lamp-price-98-changes
AMC 8-style, `amc_practice_amc8_mixed_template:c1-055` (level 4). Answer **50** dollars (choice C, index 2). Variant (chair, $40, first change up 1/2, last up 1/40): **41** dollars.
Nearest `2026-12-01-up-down-one-dollar` is only the same topic (NEAR); its price-tag look can be reused, none of its maths.
Prompt (verbatim): "A lamp costs \(99\) dollars. The store changes its price \(98\) times. First it lowers the price by \(\frac{1}{2}\) of the price. Then it raises the new price by \(\frac{1}{3}\) of it, lowers that price by \(\frac{1}{4}\) of it, raises that price by \(\frac{1}{5}\) of it, and so on, until the last change raises the price by \(\frac{1}{99}\) of it. What is the final price, in dollars?"
Choices A-E: 33, 49, 50, 66, 99.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860 on 1920x1080.

## Core figure: a lamp with a price tag, and a zigzag of prices
Down steps violet #7b61ff, up steps green #0cc281, each step labelled with its fraction. Fractions at 48 px or more (no small tfrac).
Before the pause it is a flat strip, `$99 [down 1/2] ? [up 1/3] ? ... [up 1/99] ?` (`Chain`): no price levels, so nothing can be measured, and no price but 99 is shown. The to-scale zigzag starts in `sol1-start`.

## Not on screen before
- 49 1/2: `sol1-start` L2; 66: L3 (apart from the choice row). "Undone" pairs: L5. 48 pairs: `sol1-end` L2. **50 / tick on C: `sol1-end` L5** (L4 shows `49 1/2 + 1/2 = ?`). Factors 1/2, 4/3, 3/4: `sol2` L1-L2.
- Variant: "undone" at `variant-answer` L1, `40 + 1 = ?` at L3-L4, 41 at L5.

## Scenes
- **intro**: the lamp; its "?" tag bobs with a down/up arrow; "98 changes!" on its word (no running counter: it would pass 33, 49, 50, 66).
- **question**: L1 card in. L2 tag $99, chip "98 changes". L3 step "down 1/2", then "up 1/3". L4 "down 1/4", "up 1/5", "...". L5 last step "up 1/99", tag "?". L6 choice row pulses.
- **asked**: L1 the arrows alternate, fractions shrink. L2 an arrow links each fraction to the tag just before it. **try1**: PauseCard, countdown 5.
- **sol1-start**: number tags along a zigzag. L2 `99 / 2 = 49 1/2`. L3 `+ 16 1/2`, 66. L4 the three rows give way to "raise added 16 1/2" and `66 / 4 = 16 1/2`. L5 back to 49 1/2; the up and down steps fade as a pair.
- **sol1-why**: block bar. L1 three blocks, one joins. L2 four blocks, one leaves, three. L3 five -> six -> five. L4 (2 s after the last block result) a row of pairs, each stamped "undone".
- **sol1-end**: L1 strip: [first cut] [97 left], `98 - 1 = 97`. L2 the 97 splits into [48 pairs = 96] [1 extra], the last slot lights: "up 1/99". L3 `49 1/2 = 99/2`. L4 99 half-dollar dots, one is copied; `49 1/2 + 1/2 = ?`. L5 **$50**, tick on C, chime at line end.
- **sol2**: L1 factors 1/2, 4/3 drop into a row. L2 3/4; `4/3 x 3/4 = 1`, both fade. L3 `6/5 x 5/6 = 1`, "...", "every middle pair makes 1"; both rows leave at L4. L4 `99 x 1/2 x 100/99`. L5 the 99s cancel, `100 / 2 = 50`. L6 pill "Long chain? Cancel neighbors".
- **traps** (red cards): L1 E: the lone first cut glows. L2 D: zigzag stops at step 2, "96 more". L3 B: 49 1/2, the last raise dimmed ("skipped"), `49 1/2 -> 49` ("half dollar gone"). L4 A: `49 1/2 - 16 1/2 = 33`, arrow should point up; tag "stopped".
- **variant** / **try2**: a chair, tag $40. L1 step up 1/2. L2 down 1/3, up 1/4, down 1/5, "...". L3 last step up 1/40, tag "?". Countdown 5. Line above: "Each fraction is of the newest price". No middle prices.
- **variant-answer**: L1 two blocks -> three -> two. L2 row of undone pairs, last one "up 1/38, down 1/39". L3 `1/40 of $40: 40 / 40 = 1`. L4 `40 + 1 = ?`. L5 **$41**, chime at line end.
- **recap**: L1 fading pairs. L2 both chain ends glow. L3 lamp + "Try the first few"; the lamp clicks off on "Lights", the SignOff starts 14 frames later.

## Traps, one line each
A 33 = second change taken as a cut, then stopped | B 49 = last raise skipped, half dollar dropped | D 66 = after two changes | E 99 = everything cancels.

## Thumb
Chip "AMC 8 Practice", hook **"Down, Up, Down..."** (last word red). The lamp with a $99 tag struck by zigzag arrows and a "?" tag. No 49 1/2, 50 or 66.
