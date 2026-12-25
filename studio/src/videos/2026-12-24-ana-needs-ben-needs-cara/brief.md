# Build brief: 2026-12-24-ana-needs-ben-needs-cara

Question `amc_practice_amc8_counting_template:c1-308` (level 4). Answer **30** (choice **C**, index 2). Variant answer **42**.
Nearest video: `2026-12-01-committee-teacher-chair` (NEAR: same topic, other problem; borrow card and people-tile styles only).
Line numbers are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.

Prompt (verbatim): "A club of \(8\) members picks a committee of \(4\). If Ana is on it, Ben must be too. If Ben is on it, Cara must be too. How many committees are possible?"
Choices: A 15, B 25, C 30, D 35, E 70. No bank figure.

## Not on screen too early
- 30 and the check mark on C: only from sol1-total L2 (L1 shows `5 + 10 + 15`, no result). Never show `6 × 5 = 30` in sol1-neither: write `(6 × 5) ÷ 2 = 15`.
- Before the pause: the two rule arrows only, no cases. 42: only from variant-answer L5.

## Scenes
Member tiles: Ana (green), Ben (violet), Cara (orange), five grey. Rule arrows Ana → Ben → Cara, one-way. Committee = 4 empty chairs.
- **intro** (1): Ana, Ben, Cara tiles; an arrow lands on each "without".
- **question** (4): card and choices. L2 8 tiles, 4 chairs. L3 the two arrows. L4 choices pulse.
- **asked** (3), **try1**: L1 Ben sits without Ana: tick. L2 Cara sits without Ben: tick. L3 the five greys glow, "no rules".
- **sol1-cases** (2): tree: Ana in / Ana out → Ben in / Ben out; three leaves, empty counts.
- **sol1-ana** (2): Ana, Ben, Cara pulled into chairs by the arrows; last chair cycles through 5 greys; leaf 1 = 5.
- **sol1-ben** (3): Ana crossed out; Ben, Cara seated. L2 `5 × 4 = 20`. L3 `20 ÷ 2 = 10`; leaf 2 = 10.
- **sol1-neither** (3): Ana, Ben crossed out; six tiles (Cara + 5 greys). L2 four sit, two step off. L3 `(6 × 5) ÷ 2 = 15`; leaf 3 = 15.
- **sol1-total** (2): L1 `5 + 10 + 15`; L2 30, big beat.
- **sol2** (9): L2 `8 × 7 × 6 × 5`, four chairs filled in order. L3 `4 × 3 × 2 × 1 = 24` orders, then `÷ 24 = 70`. L4–L5 Ana in, Ben crossed: `(6 × 5 × 4) ÷ 6 = 20`, note `6 = 3 × 2 × 1 orders`; the six include Cara. L6 Ben in, Cara crossed: 20 (the six include Ana). L7 the two cards side by side, "Ben out" vs "Ben in". L8 `70 − 20 − 20 = 30`.
- **traps** (5): A L1, B L2, D L3–L4, E L5.
- **variant** (2), **try2**: 9 tiles, 3 chairs, same arrows. **variant-answer** (5): the tree again: L1 1, L2 6, L3 `(7 × 6 × 5) ÷ 6 = 35`, L4 `1 + 6 + 35`, L5 42.
- **recap** (3): L1 "in or out?" fork, L2 tree with ticks, L3 `<SignOff start={at(scene, 2, 0.1)} text="See you then!" />`.

## Traps
- A 15: only the case with neither. B 25 = 10 + 15: Ana's committees left out. D 35 = 30 + 5: Ana's committees counted twice.
- E 70: both rules ignored, any 4 of 8.

## Thumb
Hook **"No Ben? No Ana!"**. Three tiles joined by one-way arrows, four empty chairs with "?". No counts.
