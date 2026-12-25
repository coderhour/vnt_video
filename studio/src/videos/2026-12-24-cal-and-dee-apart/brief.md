# Build brief: 2026-12-24-cal-and-dee-apart

Question `amc_practice_amc8_counting_template:c1-303` (level 4). Answer **21** (choice **C**, index 2). Variant answer **18**.
Nearest video: `2026-11-17-team-girls-zoe-max` (NEAR: same topic, other problem; borrow card and people-tile styles only).
Line numbers are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.

Prompt (verbatim): "A committee of \(3\) is chosen from \(7\) people, including Ana, Ben, Cal and Dee. If Ana is on the committee, Ben must be too. Cal and Dee will not serve together. How many committees are possible?"
Choices: A 16, B 20, C 21, D 25, E 30. No bank figure.

## Not on screen too early
- 21 and the check mark on C: only from sol1-total L2 (L1 shows `5 + 16`, no result). Before the pause: rules only, no cases. 18: only from variant-answer L7 (L6 shows `9 + 9`).

## Scenes
Seven tiles: Ana (green), Ben (violet), Cal (orange), Dee (blue), three grey. One-way arrow Ana → Ben; a red "not both" bar between Cal and Dee.
- **intro** (1): Ana with a "but…" bubble; Cal and Dee turn away from each other.
- **question** (4): card, choices. L2 7 tiles, 3 chairs. L3 arrow, then bar. L4 choices pulse.
- **asked** (3), **try1**: L1 Ben sits alone among greys: tick. L2 three ticks (Cal only, Dee only, neither), cross for both. L3 the three greys glow.
- **sol1-with** (3): fork Ana in / out. L2 Ana, Ben seated, one chair free. L3 Ben's five possible partners (Cal, Dee, 3 greys) cycle through the chair; branch count 5.
- **sol1-without** (5): Ana crossed out, six tiles. L2 `6 × 5 × 4 = 120`. L3 `120 ÷ 6 = 20`, one trio in its six orders. L4 Cal + Dee seated, third chair: Ben or a grey, 4 crosses. L5 `20 − 4 = 16`.
- **sol1-total** (2): L1 `5 + 16`; L2 21, big beat.
- **sol2** (8): L2 `(7 × 6 × 5) ÷ 6 = 35`. L3–L4 Ana in, Ben crossed: `(5 × 4) ÷ 2 = 10`. L5 Cal + Dee + one: 5. L6 the committee Ana, Cal, Dee sits in the overlap of two circles. L7 `10 + 5 − 1 = 14`, `35 − 14 = 21`.
- **traps** (6): A L1, D L2, B L3–L4, E L5–L6.
- **variant** (2), **try2**: same tiles, 4 chairs. **variant-answer** (7): L1 Ana, Ben seated, `(5 × 4) ÷ 2 = 10` pairs. L2 pair Cal + Dee crossed, `10 − 1 = 9`. L3 `(6 × 5) ÷ 2 = 15`. L4 `(4 × 3) ÷ 2 = 6`. L5 `15 − 6 = 9`. L6 `9 + 9`. L7 18.
- **recap** (3): L1 fork; L2 a crossed group leaves each branch; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you soon!" />`.

## Traps
- A 16: Ana's five left out. D 25 = 20 + 5: the 4 Cal-and-Dee groups not removed. B 20 = 35 − 10 − 5: Ana, Cal, Dee removed twice.
- E 30 = 35 − 5: Ana's rule ignored.

## Thumb
Hook **"Not Together!"**. Cal and Dee tiles on two sides of a red bar, three empty chairs with "?". No counts.
