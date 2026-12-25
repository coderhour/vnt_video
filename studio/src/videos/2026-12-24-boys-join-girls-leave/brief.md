# Build brief: 2026-12-24-boys-join-girls-leave
Question `amc_practice_amc8_mixed_template:c1-158`. Answer **25** (choice B, index 1). Variant (choir 3:5 → equal, under 40) answer **22**.
Parent (NEAR): `2026-11-18-marbles-ratio-swap` (same kind of trade; there the ratio is 5:3 → 3:5 and it asks for the smallest START). Reuse PartsBar, PromptCard, Eq, Chip, Label, Arrow; draw kids instead of marbles.
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).
Badge "AMC 8-style · Level 4".

Prompt (verbatim on the card): "A class had boys and girls in the ratio \(3:4\). Then some boys joined the class, and twice as many girls left it. Now the ratio of boys to girls is \(3:2\). The class had fewer than \(50\) students at first. How many students are in the class now?"
Choices A–E: 21, 25, 28, 31, 35.

Boys = green #0cc281, girls = violet #7b61ff everywhere (not the parent's red and blue). Nothing of the parent's k = 11, x = 16 is true here.
Algebra here: `2(3k + x) = 3(4k − 2x)` → `4x = 3k`; k = 4, x = 3. Start 12 + 16 = 28, now 15 + 10 = 25.

## Scenes
- **intro**: a classroom door; a few boys walk in, a few girls walk out, "?" over the room.
- **question**: card + choice row. L2 `3 : 4`. L3 arrows "some boys in", "twice as many girls out". L4 `3 : 2`. L5 "fewer than 50 at first", "now?". L6 pulse choices.
- **asked**: L1 one boy in, two girls out. L2 "NOW" lit, "at first" dimmed.
- **try1**: PauseCard, countdown 5.
- **sol1-setup** (parent Sol1Setup): bars of 3 and 4 blocks, each "k". L2 `3k`, `4k`, `7k`. L3 `+ x`, `− 2x`. L4 `3k + x`, `4k − 2x`.
- **sol1-equation**: L1 `2(3k + x) = 3(4k − 2x)`. L2 `6k + 2x = 12k − 6x`. L3 `8x = 6k`, then `4x = 3k`.
- **sol1-solve**: L1 `k = 4, 8, 12, …`. L2 `7 × 8 = 56 > 50` struck, `k = 4` ringed. L3 `4x = 12`, `x = 3`, "6 girls left". L4 `12 + 3 = 15`, `16 − 6 = 10`, `15 : 10 = 3 : 2 ✓`.
  L5 `15 + 10 = ?`. L6 `25`, choice B green, chime.
- **sol2** (parent Sol2, points): L1 boy "2 pts", girl "1 pt". L2 `+2`, `−2`, "total stays". L3 `6k + 4k = 10k`. L4 `6y + 2y = 8y`. L5 `10k = 8y`, `5k = 4y`, "4 goes into k".
  L6 `k = 4`, `4y = 20`, `y = 5`, `5 × 5 = 25 ✓`. L7 "When to use it" pill.
- **traps**: L1 bar of 3 + 2 equal parts, "multiple of 5". L2 A 21 struck, "21 ÷ 5 ✗". L3 C 28 = `12 + 16`, tag "at first". L4 D 31 = `15 now + 16 before`.
  L5 E 35 = `21 + 14`, points `42 + 14 = 56`, "not 10k".
- **variant**: choir card, `3 : 5`, "some boys in, twice as many girls out", "equal", "fewer than 40". **try2**: PauseCard, countdown 5.
- **variant-answer**: L1 `6k + 5k = 11k`. L2 `2y + y = 3y`, `11k = 3y`. L3 "k = 3, 6, …", `8 × 6 = 48` struck, `k = 3`. L4 `33 = 3y`, `y = 11`, `11 + 11 = ?`. L5 `22`, chime.
  (Check: 9 boys + 2 = 11, 15 girls − 4 = 11.)
- **recap**: L1 a k-block bar with "fewer than 50". L2 "before / after" switch. L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep counting heads!" />`.

## Traps, one line each
A 21 = not a multiple of 5. C 28 = the class at first. D 31 = boys now + girls before. E 35 = 56 points, but the start gives 10k.

## Never on screen before
Real head counts, k, points: before Solution 1. "Multiple of 5": before traps L1. 25: before sol1-solve L6. 22: before variant-answer L5; 11 only on its L4.
Before the pause draw a crowd cut off by the frame edge (never a countable class): kids on screen are pictures, not to scale.

## Thumb
Open door, green boys going in, violet girls going out. Hook: **"Who's Still Here?"**. No 25, no 28.
