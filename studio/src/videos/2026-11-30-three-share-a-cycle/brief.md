# Builder brief: 2026-11-30-three-share-a-cycle

Question `amc_practice_amc10_mock_test_template:c2-076` (AMC 10, level 5). Answer **1/3 = choice C** (index 2).
Variant: permutation of 1..12, chance 1, 2, 3, 4 share a cycle = **1/4**. `verify.py` brute-forces all 9! permutations, the
length distribution, the erase map (n -> n-1 is exactly n-to-1 and keeps 1,2,3 membership), all trap numbers and the variant.
Hook pattern: **surprise** ("nine numbers or ninety, same answer": true, verify.py checks n = 3..8 brute force and n = 9, 90 by formula).
Sign-off: "See you at the next one!" (`<SignOff text="See you at the next one!">`). 58 lines.
Thumb hook: **"Think It's 1/4?"** (1/4 in red). Title: "Do 1, 2, 3 Share a Cycle? | AMC 10 Permutation Probability" (58 chars).
Runner-up title "Nine Numbers or Ninety, Same Answer? | AMC 10 Permutations" lost: no "cycle"/"probability" for the query test
("AMC 10 permutation probability", "random permutation same cycle probability").

## Shared visual: the example permutation (used in question / asked / sol2)
sigma as a 2-row table: top `i = 1 2 3 4 5 6 7 8 9`, bottom `σ(i) = 4 1 7 2 5 8 9 6 3`.
Necklaces (bead = circle r≈42 with the number at ≥ 48 px, arrows clockwise along the ring):
- Cycle A: 1 → 4 → 2 → 1, center (400, 560), ring r = 130
- Cycle B: 3 → 7 → 9 → 3, center (860, 560), r = 130
- Fixed point 5: bead at (1230, 560) with a small self-loop arrow above it
- Cycle C: 6 → 8 → 6, center (1560, 560), r = 100 (two curved arrows)
Beads 1, 2, 3 are filled primary `#0cc281`; the rest white with grey outline. This example has 1 and 2 together but 3 apart
(so it is a "no" case; it never shows the answer). Keep everything above y ≈ 860.

## Scenes
**intro** (1 line, chapter "The question"): necklace figure on screen from frame 0 (all four cycles drawn, static), big text
"9 numbers or 90: same answer!" top. Nothing about 1/3.

**question** (7 lines): question card left (prompt in KaTeX), table + necklaces right/below.
- L1 "Hi, I'm Vantee." name line.
- L2–L3: show table row 1..9 then its σ row; "9!" chip on L3.
- L4: draw arrows i → σ(i) between the two table rows (vertical arrows), emphasise "no two go to the same place" (bottom row all different, tick).
- L5: animate following from 3: 3 → 7 → 9 → 3 (bead highlights travel along cycle B, step dot to dot), label "cycle of 3 = {3, 7, 9}".
- L6: ring 1, 2, 3 in the table; question text "P(1, 2, 3 in the same cycle)?".
- L7: choices row A 1/6, B 1/4, C 1/3, D 3/8, E 1/2 (`Choices`, `\dfrac`, ≥ 48 px). Full question visible by ~8 s.

**asked** (2 lines): L1 one arrow out / one in: pulse a bead's in-arrow and out-arrow; the four necklaces glow in turn.
L2: Mark "1, 2, 3 on the same necklace" goal pill; here 1 and 2 share cycle A but 3 is on cycle B -> small red "not this one" tag.

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-length** (7 lines, chapter "Solution 1: follow the cycle of 1"): build one ring step by step. Bead "1" at left;
- L2: 9 target slots drawn as a row of 9 small boxes (1..9), one is "1" (green), label "1/9 closes now".
- L3: row `P(length 1) = 1/9`.
- L4: arrow from 1 to a new bead "a"; the target row now shows 8 open slots (slot of "a" greyed as taken), "1" still open -> "1 of 8 goes back to 1".
- L5: row `P(length 2) = 8/9 × 1/8 = 1/9` (cancel 8 with a `\cancel` strike on both 8s).
- L6: row `P(length 3) = 8/9 × 7/8 × 1/7 = 1/9` (strike both 8s and both 7s).
- L7: a 9-bar chart "length 1..9", all bars equal height labelled 1/9 (bars rise together, domino tip animation on the fractions).

**sol1-members** (5 lines): ring of length k (draw k = 5 as the example: bead 1 + 4 empty slots), pool of the other eight numbers 2..9 below.
- L1: 2 and 3 in the pool look like everyone else (no highlight difference except their primary colour).
- L2: "k − 1 slots, filled by a random group of the other 8".
- L3: `P(2 in) = (k − 1)/8`. L4: `P(3 in | 2 in) = (k − 2)/7` (2 drops into a slot first, 3 eyes the k − 2 left).
- L5: boxed row `P = \dfrac{(k-1)(k-2)}{56}`.

**sol1-average** (5 lines): table k = 1..9 with tops (k−1)(k−2): 0, 0, 2, 6, 12, 20, 30, 42, 56 (appear one per word on L2).
L3: sum = 168. L4: `\dfrac{168}{9 × 56} = \dfrac{168}{504}` then `504 = 3 × 168`. L5: Answer badge **1/3, choice C** (chime at END of line).

**sol2** (6 lines, chapter "Solution 2: erase the big numbers"): use the example necklaces.
- L1: bead 9 on cycle B shakes, red eraser icon.
- L2: arrows 7 → 9 → 3 become one arrow 7 → 3 (9 fades out); side note "if 9 is alone: just remove it" with a tiny self-loop bead.
- L3: result: 1→4→2→1, 3→7→3, 5, 6→8→6. 1 and 2 still share a ring, 3 still apart (tick marks on beads 1, 2, 3).
- L4–L5: on the 8-number permutation, slide ONE ghost "9" bead through its 9 spots: right after 1, 2, 3, 4, 5, 6, 7, 8 (on the arrow out of that number), then alone; ×1 … ×9 counter. Step spot to spot, no smooth tween.
- L6: text "each permutation of 1..8: same chance" (9! / 9 = 8! shown as `9 × 8! = 9!`).

**sol2-three** (5 lines): L1 erase-counter strip 9, 8, 7, 6, 5, 4 crossed out in turn, leaving 1, 2, 3.
L2: 6 small panels of the permutations of {1,2,3} as necklaces: identity (three self-loops), (1 2)(3), (1 3)(2), (2 3)(1),
1→2→3→1, 1→3→2→1. L3: highlight the two 3-cycles green as each is read. L4: `2/6 = 1/3`, green "same answer" tick.
L5: tag "few numbers matter → erase"; echo the hook text "9 or 90: same answer".

**traps** (9 lines, chapter "Common traps"): red-bordered trap cards, each with its sum.
- E card (L1–L2): `P(1, 2 together) = 1/2`; mini panels for {1, 2}: identity vs 1→2→1 -> 1 of 2.
- B card (L3–L6): `1/2 × 1/2 = 1/4` (red, struck) ; L5 `P(3 joins | 1, 2 together) = 2/3`; L6 `1/2 × 2/3 = 1/3` (green).
- A card (L7–L8): only loop 1→2→3→1 counted -> `1/6`; then add 1→3→2→1 -> `2/6`.
- D card (L9): `(1/4 + 1/2) ÷ 2 = 3/8`, label "split the difference: no method".

**variant** (2 lines, chapter "Your turn: 4 numbers out of 12"): card "Random permutation of 1..12. P(1, 2, 3, 4 in one cycle)?". No choices.
**try2**: pause card, `<Countdown seconds={5}>`, variant card visible.
**variant-answer** (4 lines, chapter "4 out of 12: the answer"): L1 strip 12..5 crossed out. L2 "4! = 24". L3 bead 1 fixed at top of a 4-bead ring,
the other three slots filled: `3 × 2 × 1 = 6`. L4 answer badge `6/24 = 1/4` (chime at line end).

**recap** (3 lines, chapter "Recap"): L1 card "Follow one cycle: every length equally likely, members a random group". L2 card "Erase the extras: chance unchanged".
L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 1/4?"** at 96 px, "1/4" in error red `#ef4343`. Figure: the example necklaces
(cycle A, cycle B, 5, cycle C) drawn big with beads 1, 2, 3 primary green, and a large "?" between cycle A and cycle B.
Never show 1/3. No captions, no choice row.

## Notes
- Fractions spoken "one over nine"; on screen `\dfrac` ≥ 48 px. Captions use digits (`caption_digits`) plus the `captions` map.
- "σ" in captions/screen for "sigma".
- Description has a "CHAPTERS" placeholder line: replace with the tts.py chapter list.
