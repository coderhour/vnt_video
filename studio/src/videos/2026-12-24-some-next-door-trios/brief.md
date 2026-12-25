# 2026-12-24-some-next-door-trios (amc_practice_amc8_counting_template:c1-387, level 4)
**Answer:** 64, choice B (index 1). **Variant** (1 to 12): 100.

**Prompt (verbatim):** Three different numbers are chosen from \(1\) to \(10\). How many of these choices include at least two consecutive numbers, like \(4\) and \(5\)?
**Choices:** A 56, B 64, C 72, D 80, E 120

**Nearest:** listed 2026-10-30-multiples-of-4-6-9 (unrelated). Borrow from 2026-12-24-three-from-ten-apart / 2026-11-18-three-numbers-gap-3: number line tiles, squeeze lines, trap cards.
(three-from-ten-apart asks the opposite question on the same numbers: space the two apart.)
Neighbor pairs amber #f59e0b here (they are what we WANT), picked green #0cc281, squeeze violet #7b61ff, traps red #ef4343. Line numbers are 1-based. Numbers >= 48 px. Nothing to scale.

## Not on screen before
- 64, or choice B lit: squeeze L9 (L8 "120 − 56 = ?"). 120 as a result: all L4. 56 as a result: squeeze L7. 72: pairs L3.
- Variant 100: variant-answer L4 (L3 "220 − 120 = ?").

## Scenes
- intro L1: tiles 1 to 10, three rings "?" hop along the line. question L1 name line, prompt card from L2; L3 4 and 5 light up amber with a bar; L4 choices pulse as read.
- asked: L1 2, 4, 5 tick with a bar on 4 and 5, then 2, 5, 8 cross; L2 4, 5, 6 with two bars, tick; L3 three tiles swap places, "same choice". try1: pause card, 5 s.
- all: L1 a long bar "all trios" with a grey part "no neighbors"; L2 slots 10 × 9 × 8 = 720; L3 the six orders, 3 × 2 × 1 = 6; L4 720 / 6 = 120.
- squeeze (two stacked lines): L1 top 1 to 10 with 2, 5, 8; L2 arrows −0, −1, −2, lands on 2, 4, 6; L3 brace "gap 2 → 1"; L4 tile 10 → 8, bottom line 1 to 8;
  L5 arrows back +0, +1, +2; L6 8 × 7 × 6 = 336; L7 336 / 6 = 56; L8 120 − 56 = ?; L9 reveal 64, badge B (strong beat).
- pairs: L1 bars slide along 1–2, 2–3, ..., 9–10; L2 "9 pairs"; L3 one bar plus a third ring on any of the 8 other tiles, 9 × 8 = 72; L4 4, 5, 6 with bar 4–5 (count 1), then bar 5–6
  (count 2); L5 runs 123, 234, ..., 8-9-10 as chips, "8 runs"; L6 72 − 8 = 64, tick; L7 tip card.
- traps (below), one card per line: A, E, C, D.
- variant L1: tiles 1 to 12, three empty rings; L2 "at least two consecutive". No choices. try2: pause card, 5 s.
- variant-answer: L1 12 × 11 × 10 / 6 = 220; L2 12 → 10, 10 × 9 × 8 / 6 = 120; L3 220 − 120 = ?; L4 reveal 100; L5 11 × 10 = 110, 110 − 10 = 100, tick.
- recap: L1 bar "all − no neighbors"; L2 squeeze arrows; L3 `<SignOff start={at(scene, 2, 0.1)} text="Say hi next door!" />`.

## Traps
- A 56: the trios with no neighbors (bank note). E 120: every trio (bank note).
- C 72: 9 × 8, the 8 runs still counted twice. D 80: 72 + 8, runs added instead of taken away, so each run is counted three times.

**Thumb:** chip "AMC 8 Practice", hook "Side by Side?" (red), tiles 1 to 10 with 4 and 5 lit and a third "?" ring. No 64, no counts.
