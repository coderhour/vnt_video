# Build brief: 2026-12-24-code-uses-abc

Question `amc_practice_amc8_mixed_template:c1-488` (level 4). Answer **36** (choice **C**, index 2). Variant answer **240**.
Nearest video: `2026-12-14-treehouse-lock-code` (NEAR: same topic, other problem; borrow card and people-tile styles only).
Line numbers are 1-based (`at()` is 0-based). `narration.json` and `verify.py` are the contract. Numbers >= 48 px. No figure to scale.

Prompt (verbatim): "A code is \(4\) letters long and uses only the letters A, B and C. Letters may repeat, but each of A, B and C must appear at least once. How many codes are possible?"
Choices: A 24, B 33, C 36, D 45, E 81. No bank figure.

Sibling, same idea with digits and five places: `2026-12-24-one-two-three-all-used` (its variant is this very question): keep the two apart when publishing.

## Not on screen too early
- 36 and the check mark on C: only from sol1-total L2 (L1 shows `3 × 12`, no result). Before the pause: no "double" hint, no counts. 240: only from variant-answer L5.

## Scenes
A lock with 4 letter wheels. A green #0cc281, B violet #7b61ff, C orange.
- **intro** (1): four blank spots; A, B, C tiles bounce beside them.
- **question** (4): card, choices. L2 lock with 4 spots. L3 A, B, C each get an "at least once" tag. L4 choices pulse.
- **asked** (2), **try1**: L1 `ABCC` and `CCBA`, "different". L2 `AABB` with a cross, faded C.
- **sol1-double** (3): L1 A, B, C drop in, fourth spot "?" cycles A / B / C. L2 tag "2 + 1 + 1". L3 three cards AA·B·C, BB·A·C, CC·A·B, "3 ways".
- **sol1-spots** (5): L2 first A fixed at spot 1, the other slides through 2, 3, 4; then spot 2 with 3, 4; then spot 3 with 4 (six small rows stay). L3 `3 + 2 + 1 = 6`. L4 blanks fill as B C, then C B. L5 `6 × 2 = 12`.
- **sol1-total** (2): L1 12 under all three cards, `3 × 12`; L2 36, big beat.
- **sol2** (8): L2 `3 × 3 × 3 × 3 = 81`. L3 C wheel letter crossed, `2 × 2 × 2 × 2 = 16`. L4 `3 × 16 = 48`. L5 `AAAA` gets two marks, "no B" and "no C". L6 `48 − 3 = 45`. L7 `81 − 45 = 36`.
- **traps** (6): A L1–L2, B L3–L4, D L5, E L6.
- **variant** (2), **try2**: lock with 5 spots, tiles A B C D. **variant-answer** (5): L1 4 ways, L2 `4 + 3 + 2 + 1 = 10`, L3 `3 × 2 × 1 = 6`, L4 `4 × 10 × 6`, L5 240.
- **recap** (3): L1 spare spot gets a doubled letter; L2 letter → spots → rest; L3 `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Traps
- A 24 = 4 × 3 × 2 × 1: four different letters, but there are only three. B 33 = 81 − 48: AAAA, BBBB, CCCC taken away twice.
- D 45: the codes that miss a letter. E 81: every code.

## Thumb
Hook **"Use All Three!"** (in words: "3!" reads as a factorial). Lock with four "?" spots, tiles A B C beside it. No full code, no counts.
