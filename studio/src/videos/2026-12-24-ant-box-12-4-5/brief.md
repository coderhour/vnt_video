# Build brief: 2026-12-24-ant-box-12-4-5
Question `amc_practice_amc8_geometry_template:c1-008`. Answer **15** (choice B, index 1). Variant (3 × 5 × 6, the parent's) answer **10**.
Parent: `2026-11-29-ant-box-far-corner` (same idea; reuse BoxFig, Ant, Flag, NoDrill, FoldFig, Net, Bracket, Tile, Path, TrapCard layout).
`narration.json` and `verify.py` are the contract (reword only for TTS). `caption_digits` on. Lines are 1-based within a scene (`at()` is 0-based).

Prompt (verbatim on the card): "An ant walks on the outside of a closed box that is \(12\) long, \(4\) wide and \(5\) tall. It goes from corner \(A\) to the opposite corner \(B\) and must stay on the surface of the box. What is the length of the shortest path?"
Choices A–E: 13, 15, 16, 17, 21.

## The box, OFF-scale before the pause (checked in verify.py; scale only uniformly)
**Here 5 is the HEIGHT and 4 the depth (the parent had them the other way round): swap both labels, faces and nets.**
Main box: 12 edge = (700, 0) along the front bottom, 5 edge = (0, −240) up, 4 edge = (220, −60) going back.
Variant box (unchanged parent OBV): 6 edge = (360, 0), 3 edge = (0, −200), 5 edge = (260, −210).
Because the prompt names them, write **A** at the start corner (front-bottom-left, with the ant) and **B** at the opposite corner (back-top-right,
with the flag), dark and set close to the corner; the choice letters stay in their round chips. Hidden edges dashed. No drawn line A–B of any kind before Solution 1.

## Scenes
- **intro**: parent Intro with the new box and labels 12, 4, 5 (no drill icon). **question**: card + choice row on L1; L2 pulse 12, 4, 5; L3 ant at A, flag at B;
  L4 "shortest path"; L5 pulse choices. **asked**, **try1**: as the parent (L2: outside faces glow, NoDrill tag).
- **sol1-unfold** (parent Unfold, to scale after folding): front = 12 × 5, top = 12 × 4, hinge = the shared 12 edge. L4 net 12 wide × 9 tall: lower strip 5 (front),
  upper strip 4 (top), brackets `4 + 5 = 9` and 12. L5 the diagonal draws from A to B: strong beat.
- **sol1-pyth**: L1 `9² + 12² = 81 + 144`. L2 `= 225`, tag "route² = 225". **No root, no 15 yet** (the parent showed 15 here: remove it).
  L3 refold; the line crosses the 12 edge at 20/3 from its left end (a bit past the middle).
- **sol1-others**: three net cards, each with its SQUARE only (drop the parent's 16–17 and 17–18 rows). Card 1: 9 × 12, "225". L1 card 2: front (12 × 5) + right end
  face (4 × 5) joined along a 5 edge → 16 × 5. L2 `256 + 25 = 281`. L3 card 3: left end face + top face joined along a 4 edge → 17 × 4, `17² + 4² = 305`.
  L4 card 1 wins, "√225 = ?". L5 big **15**, choice B green, chime at line start. L6 `15 × 15 = 225`.
- **sol2**: parent Sol2 unchanged (tiles 4, 5, 12; `185 + 40 = 225`; `+ 96`; `+ 120`; 9 × 9 square cut).
- **traps** (parent cards): L1 E 21, L2 D 17, L3 C 16 (its strip is now front + right end) as the parent. L4 A 13: the red diagonal is on the **front face** (12 × 5), from A to its
  top right corner; `25 + 144 = 169 = 13²`. L5 red arrow "4" from there straight back along the top right edge to B; `13 + 4 = 17`. L6 tunnel ✗ "outside only".
- **variant**, **try2**, **variant-answer**: parent scenes unchanged (3 + 5 = 8, net 8 × 6, `64 + 36 = 100`, **10** with the chime on L4, grey 11 × 3 net `√130`).
- **recap**: as the parent. `<SignOff start={at(scene, 2, 0.1)} text="Happy crawling!" />`.

## Never on screen before
15 as a length: before sol1-others L5 (choice row excepted). Any net, path or "9": before sol1-unfold. 185 and "two shortest sides": before sol2.
Variant 8 × 6, 100: only on their variant-answer lines; 10 not before its L4.

## Thumb
The off-scale box, labels, ant at A, flag at B, no path. Hook: **"Far Corner. How Far?"**. Never the answer.
