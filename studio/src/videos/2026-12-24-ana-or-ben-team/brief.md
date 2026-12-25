# Build brief: 2026-12-24-ana-or-ben-team

Question `amc_practice_amc8_counting_template:c1-297` (level 4). Answer **190** (choice **B**, index 1). Variant answer **46**.
Nearest video: `2026-11-17-team-girls-zoe-max` (NEAR: same topic, other problem; borrow card and people-tile styles only).
Line numbers are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.

Prompt (verbatim): "A group of \(8\) friends includes Ana and Ben. A team of at least \(2\) friends is formed, and it must include Ana, Ben, or both. How many teams are possible?"
Choices: A 128, B 190, C 191, D 192, E 247. No bank figure.

## Not on screen too early
- 190 and the check mark on B: only from sol1-small L5 (L4 shows `192 − 2`, no result). Before the pause: no 256, 64 or counts of any kind.
- 46: only from variant-answer L5 (L4 shows `48 − 2`).

## Scenes
Friends = 8 round tiles in a row: Ana (green #0cc281), Ben (violet #7b61ff), six grey ones without names. IN = lifted and filled, OUT = dim outline.
- **intro** (1): Ana and Ben tiles lift in turn, then both; a "?" team badge.
- **question** (4): question card, choices A–E. L2 the 8 tiles; L3 bracket "at least 2", tags "Ana / Ben / both"; L4 choices pulse as read.
- **asked** (3), **try1**: L1 a team of 2, then all 8 lifted. L2 three mini teams (Ana + a grey, Ben + a grey, Ana + Ben) get ticks, two greys get a cross. L3 the same two tiles swap places: "same team".
- **sol1-all** (4): L2 in/out switch under each tile. L3 the count doubles as each switch lights: 2, 4, … 256. L4 empty group = eight dim tiles.
- **sol1-neither** (3): L1 Ana and Ben locked OUT. L2 `2 × 2 × 2 × 2 × 2 × 2 = 64`. L3 `256 − 64 = 192`.
- **sol1-small** (5): L2 two lonely-tile cards (Ana alone, Ben alone) with crosses. L3 a sample "Ben + a grey" tick. L4 `192 − 2`. L5 190, big beat.
- **sol2** (7): three columns: both / Ana, no Ben / Ben, no Ana (not "only Ana": that reads as Ana alone). L2 64. L3 64, L4 the "Ana alone" card drops out, 63. L5 63. L6 `64 + 63 + 63 = 190`.
- **traps** (7): D (L1), C (L2), A (L3–L5), E (L6–L7), see below.
- **variant** (2), **try2**: 6 tiles, Gia and Raj coloured. **variant-answer** (5): L1 64, L2 16, L3 `64 − 16 = 48`, L4 two lonely cards drop, L5 46.
- **recap** (3): L1 `all − neither`; L2 "then check the size"; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps
- D 192: size rule forgotten. C 191: only one lonely group removed.
- A 128 = 2^7: every group with Ana (seven others free). Misses Ben-without-Ana, keeps Ana alone.
- E 247 = 256 − 1 − 8: every team of two or more, no Ana/Ben rule.

## Thumb
Hook **"Who Makes the Cut?"**. Eight tiles, Ana and Ben coloured, six grey, a "?" badge. No numbers from the solution.
