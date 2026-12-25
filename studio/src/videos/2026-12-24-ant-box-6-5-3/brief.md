# Build brief: 2026-12-24-ant-box-6-5-3
Question `amc_practice_amc8_mixed_template:c1-907`. Answer **10** (choice B, index 1). Variant (2 × 7 × 12) answer **15**.
Parent: `2026-11-29-ant-box-far-corner` (same idea; reuse BoxFig, Ant, Flag, NoDrill, FoldFig, Net, Bracket, Tile, Path, TrapCard layout).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "A box is \(6\) by \(5\) by \(3\), as shown. An ant walks on the outside of the box from corner \(A\) to the opposite corner \(B\). What is the length of the shortest path it can take?"
Choices A–E: 9, 10, 11, 12, 14.

## The box, OFF-scale before the pause (checked in verify.py; scale only uniformly)
Main box: 6 edge = (420, 0) along the front bottom, 3 edge = (0, −160) up, 5 edge = (340, −60) going back.
Variant box: 12 edge = (360, 0), 2 edge = (0, −200), 7 edge = (140, −240).
Because the prompt names them, write **A** at the start corner (front-bottom-left, with the ant) and **B** at the opposite corner (back-top-right,
with the flag), dark and set close to the corner; the choice letters stay in their round chips. Hidden edges dashed. No drawn line A–B of any kind before Solution 1.

## Scenes
- **intro**: parent Intro with the new box and labels 6, 5, 3 (no drill icon: this hook doesn't mention a tunnel). **question**: card + choice row on L1; L2 pulse 6, 5, 3;
  L3 ant at A, flag at B; L4 "shortest path"; L5 pulse choices. **asked**, **try1**: as the parent (L2: outside faces glow, NoDrill tag).
- **sol1-unfold** (parent Unfold, then to scale): front = 6 × 3, top = 6 × 5, hinge = the shared 6 edge. L4 net 6 wide × 8 tall, brackets `3 + 5 = 8` and 6.
  L5 the diagonal draws from A to B: strong beat.
- **sol1-pyth**: L1 `8² + 6² = 64 + 36`. L2 `= 100`, tag "route² = 100". **No root, no 10 yet.** L3 refold; the line crosses the 6 edge at 2.25 from its left end.
- **sol1-others**: three net cards, each with its SQUARE only. Card 1: 8 × 6, "100". L1 card 2: left end face (3 × 5) + top face joined along a 5 edge → 9 × 5.
  L2 `81 + 25 = 106`. L3 card 3: front + right end face joined along a 3 edge → 11 × 3, `11² + 3² = 130`. L4 card 1 wins, "√100 = ?".
  L5 big **10**, choice B green, chime at line start. L6 `10 × 10 = 100`.
- **sol2** (parent Sol2): tiles 3, 5, 6. L2 `3² + 5² + 6² = 70`. L3 `route² = 70 + 2 × □ × □`. L4 an 8 × 8 square cut into 3 × 3, 5 × 5 and two 3 × 5 strips.
  L5 `2 × 15 = 30`, `70 + 30 = 100`. L6 `+ 36` (→ 106), `+ 60` (→ 130) with growing bars. L7 tiles 3 and 5 snap together. L8 "When to use it" pill.
- **traps** (letter + value cards): L1 E 14 = `6 + 5 + 3`, three edges. L2 C 11 = `6 + 5`, "3 left out". L3 A 9 = `6 + 3`, "5 left out"; the 9 × 5 strip's diagonal is
  longer than 9. L4 D 12: red path = left end face corner to corner (A → top back left), then along the top back 6 edge to B; `≈ 6`, `6 + 6 = 12`. L5 `3² + 5² = 34 < 36`, "just under 6",
  "just under 6 + 6 → almost 12". L6 the same two faces flat (9 × 5 strip): the bent red trip and the straight line. L7 dashed tunnel, ✗ "outside only".
- **variant**: the new box, labels 2, 7, 12. No path. **try2**: PauseCard, countdown 5.
- **variant-answer** (parent VarAnswer): L1 `2 + 7 = 9`, 12 alone. L2 net 9 × 12 to scale, `81 + 144`. L3 `= 225`, "√225 = ?". L4 **15**, `15 × 15 = 225`, chime.
  L5 grey 14 × 7 net, `√245`.
- **recap**: as the parent. `<SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />`.

## Never on screen before
10 as a length: before sol1-others L5 (choice row excepted). Any net, path or "8": before sol1-unfold. 70 and "two shortest sides": before sol2.
Variant 9 × 12, 225: only on their variant-answer lines; 15 not before its L4.

## Thumb
The off-scale box, labels, ant at A, flag at B, no path. Hook: **"Which Way, Ant?"**. Never the answer.
