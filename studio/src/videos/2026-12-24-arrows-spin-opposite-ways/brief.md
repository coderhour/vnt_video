# Build brief: 2026-12-24-arrows-spin-opposite-ways
AMC 8-style, `amc_practice_amc8_geometry_template:c1-170` (Level 4). Answer **9 = choice E** (index 4). Variant answer **10**.
NEAR: a new script; `2026-11-29-clock-right-angles` is only the same topic (its dial code may help). `narration.json` + `verify.py` are the contract.
Line numbers are 1-based within a scene.

Prompt (verbatim): "Two arrows start pointing straight up. Arrow A turns clockwise once every 45 seconds, and arrow B turns counterclockwise once every 36 seconds. After the start, up to and including exactly 3 minutes later, how many times do the arrows point in the same direction?"
Choices: A 1, B 4, C 5, D 8, E 9. No bank figure.

## Shared visual
One plain dial (circle, a small tick at the top, NO numerals: it is not a clock), r = 250, centre (560, 460). Arrow A violet #7b61ff (slightly longer,
thin), arrow B orange #f59e0b (shorter, wide), so both stay visible when they overlap. A curved arrow outside the rim shows each direction. Match = green #0cc281 ray.
Angles, clockwise from the top: A = 8t, B = -10t (t in seconds). Match k is at t = 20k and direction 160k mod 360.

## Not on screen before its line
- Before the pause: only the START pose (both arrows straight up) + the two curved direction arrows. No running simulation, no clock counter, no second pose of A and B (the two small generic "same way" dials in asked L1 are the one exception: grey arrows, no A / B labels, no times).
- 8°/s, 10°/s: sol1-speed L2, L3. 18°, 20 s: sol1-meet L3, L4. Nine ticks: sol1-count L2. "9": sol1-count L4 (its ? stays through L3).
- 6, 9, 15 °/s, 24 s, 10: variant-answer only.
Nothing before the pause is measurable (no arcs, no timeline), so there is no length to use as a ruler.

## Scenes
- **intro**: the dial, both arrows up, curved direction arrows pulse. "How often together?" pill.
- **question**: dial left; prompt card right with the choice row, both up by L1. L3 highlight A's row "45 s ↻", L4 B's "36 s ↺", L5 "up to and including exactly 3 minutes later", L6 choices pulse.
- **asked**: L1 two small dials: both arrows at 90° ✓, both at 230° ✓ (generic poses, labelled "same way"). L2 a bar 0 → 3 min: open circle at 0 ("not counted"), filled circle at 3 min ("counts"); no ticks between.
- **try1**: pause card, Countdown 5, question + choices visible.
- **sol1-speed**: L1 `1 full circle = 360°`. L2 `360 ÷ 45 = 8° per second` (violet). L3 `360 ÷ 36 = 10° per second` (orange).
- **sol1-meet**: L1 a round pond, two dots start at the top and walk opposite ways. L2 they meet; the two coloured arcs together close the circle. L3 `8 + 10 = 18° per second`. L4 `360 ÷ 18 = 20 s`. L5 on the dial A sweeps 0 → 160° clockwise, `8 × 20 = 160°`. L6 B sweeps 200° the other way to the same ray, `160 + 200 = 360`; ray turns green.
- **sol1-count** (key visual): L1 `3 × 60 = 180 s`, a timeline 0–180. L2 ticks 20 … 180 land as spoken, the dial jumps to each match (never tween past one). L3 the tick at 180 glows, "3:00, included". L4 **9**, chip E green, chime at line end.
- **sol2**: L1 title. L2 `180 ÷ 45 = 4 turns`, four violet rings. L3 `180 ÷ 36 = 5 turns`, five orange rings. L4 the rings join: `4 + 5 = 9 circles = 9 matches`. L5 "when to use" pill.
- **traps**: one red card per line. L1 A 1: only the first tick lit. L2 D 8: the tick at 180 struck out. L3 B 4: violet rings only. L4 C 5: orange rings only. L5 dial at the first match (160° from the top, lower right), top tick far away.
- **variant** / **try2**: new dial (arrows C violet ↻ 60 s, D orange ↺ 40 s, both up), card "through exactly 4 minutes: how many matches?". No choices.
- **variant-answer**: L1 `6 + 9 = 15° per second`. L2 `360 ÷ 15 = 24 s`. L3 `4 min = 240 s`, `240 ÷ 24 = ?`. L4 **10**. L5 `4 + 6 = 10` turns.
- **recap**: L1 two arcs closing one circle. L2 "add the speeds · count · check the end". L3 `<SignOff text="Happy spinning!" />`.

## Traps in one line each
1 = only the first match · 4 = A's full turns · 5 = B's full turns · 8 = forgot the match at exactly 3 min.

## Thumb
Chip "AMC 8 Practice". Hook **"Same Way Again?"**. Figure: the dial with both arrows straight up and the two curved arrows. No 9, no 160° ray, no 20 s.
