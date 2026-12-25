# Builder brief: 2026-12-25-210-friends-meet

Question `amc_practice_amc10_mixed_template:c4-071` (AMC 10-style, level 4):
What is the smallest value of \(|x - 1| + 2|x - 2| + 3|x - 3| + \cdots + 20|x - 20|\) over all real numbers \(x\)?
Choices A 840 | B 868 | C 1000 | D 1050 | E 1100. Answer **A, 840**.
Core trick: a weighted sum of distances is smallest at the weighted median (105 of the 210 friends on each side).
Variant: the same sum up to 10|x − 10| → **112**, at x = 7 only (odd total, no flat part).
`verify.py` asserts every number below. L0 = first line of a scene. Related but different: `2026-11-18-absolute-value-sum` (AMC 8, five points, no weights).
Hook pattern: which is bigger / guess first (mid-street or nearer the crowd; paid off in `sol2-gaps` L5).
Title: "210 Friends, One Meeting Spot | AMC 10 Absolute Value". **Thumb hook: "Go Halfway?"** It beat the runner-up because it names the trap (the middle of the street) while the title gives the story.
Other pairs considered: "20 Houses, One Spot: Least Walking? | AMC 10 Algebra" + "Meet at 10.5?" (runner-up; a decimal reads badly small); "Add 20 Absolute Values. How Low? | AMC 10 Algebra" + "Which x?"; "Where Should 210 Friends Meet? | AMC 10 Algebra" + "Middle?"; "The Middle House Trap | AMC 10 Absolute Value" + "Count Friends" (gives the method away).
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

## Global rules
- Never single out 14, 15 or the stretch between them, and never show 105, before `sol1-balance` (105 at L1; house 14 at L4). Never show 840 as a total, or highlight A, before `sol1-total` L4. The plain choices row on the question card is fine.
- No live "total walk" readout while a flag moves; show only the changes named below (−208, flat, +30).
- "Mid-street" is 10.5, between houses 10 and 11. In the intro, don't mark which option is right.
- Variant: no 55, 56, 112 and no mark on house 7 before `variant-answer`.
- Colours: friends behind / left team = purple `#7b61ff`; friends ahead / right team = green `#0cc281`; traps red `#ef4343`; meeting flag = ink. Neutral friends (before a side is chosen) = grey-blue.
- All maths and house numbers ≥ 48 px. Stage above y = 860. Captions run up to ~102 characters: check for 3-line captions and split if needed.

## The street figure (reused everywhere)
Number line = street. House k at X(k) = 160 + 84(k − 1), so house 1 at 160, house 20 at 1756, 10.5 at 958, 14 at 1252, 15 at 1336. Ground line y = 740; house numbers centred at y = 790 (48 px, two digits fit in 84 px).
Friends = dots, radius 10, stacked over their house, pitch 24: dot j (1..k) at y = 728 − 24(j − 1). House 20's top dot is at y = 272. Draw exactly k dots over house k: the shape is a staircase, and the counts must be true.
The flag stands on the ground line at X(x); spaces above short stacks (upper left) are free for equations: x 120–1000, y 60–440 (above house 10 the top dot is at y = 512, above house 13 at y = 440).

## Scenes
**intro**: full street with all dots from frame 0. L0 on "mid-street" a "?" flag at X = 958; on "nearer the crowd" a wide "?" bracket over houses 11–20 (whole range, not one house). L1 both pulse, "Guess now!" pill.
**question**: full card up by ~8 s: "What is the smallest value of `|x-1| + 2|x-2| + 3|x-3| + \cdots + 20|x-20|` over all real numbers x?" plus the choices row; street hidden or dimmed small below. L0 Mark "smallest value", then "all real numbers x". L1 the first two terms pulse as read. L2 the last term pulses. L3 name line, no wordmark.
**asked**: the sum small on top. L0 mini number line, an arrow from x to 2 labelled `|x − 2| = distance`, then `2|x − 2|` with two dots walking. L1 the street fills house by house. L2 the flag slides from between houses 4 and 5 to between 6 and 7 and back (example only), tag "x: anywhere"; goal chip "smallest total walk".
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-step** (chapter "Solution 1: Step and balance"):
 L0 `1 + 2 + 3 + \cdots + 20`. L1 arcs joining 1–20, 2–19, 3–18, …; `10 × 21 = 210 friends`. L2 flag at house 1, then steps to house 2. L3 house 1's dot turns purple "+1 each", all others green "−1 each", counts 1 and 209. L4 `1 − 209 = −208`, down arrow. L5 split view with the flag between houses 4 and 5: behind purple "walk more", ahead green "walk less" (no totals here).
**sol1-balance**:
 L0 rule card "behind < ahead → step right". L1 balance scale, `210 ÷ 2 = 105`. L2–L3 running count row, each number landing over its house as the flag leaves it: 1, 3, 6, 10, 15, 21, 28 | 36, 45, 55, 66, 78, 91; dots turn purple as they are counted. L4 house 14 lands: 105, scale level, "105 behind, 105 ahead". L5 the stretch 14–15 glows "flat: +105 − 105 = 0"; then a step 15 → 16 shows "120 behind, 90 ahead: +30". A valley sketch may sit in the upper left (falling, flat on 14–15, rising), with no totals on its axis. L6 flag plants on house 14.
**sol1-total**: flag on 14, distance numbers under each house.
 L0 formula chip "friends × distance". L1 purple products over houses 1–13: `1·13, 2·12, …, 13·1` = 13, 24, 33, 40, 45, 48, 49, 48, 45, 40, 33, 24, 13. L2 `= 455`. L3 green products over 15–20: `15·1, 16·2, 17·3, 18·4, 19·5, 20·6` = 15, 32, 51, 72, 95, 120, `= 385`. House 14 shows 0. Put the products in two rows or a side table if 84 px columns get too tight at 48 px. L4 `455 + 385 = 840`, badge "A  840", chime at the END of the line.

**sol2-pairs** (chapter "Solution 2: Pair the friends"): no flag at first.
 L0–L1 a cut at X = 1294 (14.5): left team purple "houses 1–14: 105", right team green "houses 15–20: 105". L2 one dot at house 3 and one at 17 lift out and join with an arc. L3 a flag slides between 3 and 17: walks a and b fill the same gap bar, `gap = 17 − 3 = 14`; then the flag goes to 18: the walks are 15 and 1, bar 16 > 14. L4 several arcs (1–20, 3–17, 8–15, 14–16) all cover the flag at 14; the 14–16 arc STARTS at the flag: 0 + 2 = 2, still the gap.
**sol2-gaps**: equation rows at the upper left, or a full panel with the street small.
 L0 `total = (right house numbers) − (left house numbers)`, tag "105 pairs: every friend used once". L1 house 15's column: 15 dots, each tagged 15, `15 × 15 = 15²`. L2 `15² + 16² + 17² + 18² + 19² + 20²`, in-between row `225 + 256 + 289 + 324 + 361 + 400`, `= 1855`. L3 `1² + 2² + ⋯ + 14² = \dfrac{14 · 15 · 29}{6}`, tag `1² + ⋯ + n² = \dfrac{n(n+1)(2n+1)}{6}`, and 29 = 2·14 + 1. L4 `= 1015`, then `1855 − 1015 = 840`. L5 the street returns: "?" flag at 10.5 fades, the real one stands at 14. L6 card "two equal teams → pair them, add the gaps".
**traps** (chapter "Common traps"), street on screen, a red flag at each wrong spot with its total:
 L0 D: flag at 10.5, `1050`. L1 the middle HOUSES (10, 11) marked against the middle FRIENDS (the 105th at house 14, the 106th at house 15). L2 C: flag 11, `1000`; E: flag 10, `1100`. L3 "leaving 11: 66 behind, 144 ahead" with a right arrow. L4 B: flag 13, `868`. L5 "91 behind, 119 ahead", `119 − 91 = 28`, `868 − 28 = 840`.
**variant** (chapter "Your turn"): card `|x-1| + 2|x-2| + 3|x-3| + \cdots + 10|x-10|`, "smallest value?", and a 10-house street: X(k) = 285 + 150(k − 1), 285 … 1635, same dots. L1 a "half?" tag with a dashed cut that has no fixed position (not near house 7). No choices.
**try2**: pause card with that card visible, `<Countdown seconds={5}>`.
**variant-answer**: L0 `1 + 2 + ⋯ + 10 = 55`, "odd". L1 "leaving 6: 21 behind, 34 ahead" → arrow right, −13. L2 "leaving 7: 28 behind, 27 ahead" → +1, the flag stays on 7. L3 purple `1·6, 2·5, 3·4, 4·3, 5·2, 6·1` = 6, 10, 12, 12, 10, 6, `= 56`. L4 green `8·1, 9·2, 10·3` = 8, 18, 30, `= 56`. L5 `56 + 56 = 112`, chime at line end.
**recap** (chapter "Recap"): L0 the staircase, "count friends, not houses". L1 count bar filling to half, "stop at half", flag plants on 14. L2 `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook lines "Go" / "Halfway?" at 96 px ("Halfway?" in red `#ef4343`; ~420 px wide). Figure (right side, ~640 × 560): the staircase of friend dots over the street, redrawn with 8 columns of 1–8 big dots so it reads small (no house numbers, so it makes no false claim), and one big "?" flag at the middle of the street. No answer, no 14, no choices.
