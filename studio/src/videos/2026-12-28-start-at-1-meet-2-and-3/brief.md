# Build brief: 2026-12-28-start-at-1-meet-2-and-3

Question `amc_practice_amc10_counting_template:c5-148` (AMC 10, level 4). Answer **B = 1/3** (index 1). Variant (orders of 1..10, 2 in the list but not 3) answer **1/6**.
Parent: `2026-11-30-three-share-a-cycle` (1, 2, 3 in one cycle, permutations of 1..9, answer C there). App-only repeat, 58 lines.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "An order \(f\) of \(1,2,\ldots,8\) is chosen at random, all \(8!\) orders equally likely, and \(f(x)\) is the number in place \(x\). Starting from \(1\), write \(1, f(1), f(f(1)), \ldots\) until \(1\) appears again. What is the probability that both \(2\) and \(3\) appear in this list?"
Choices: A \(\frac14\), B \(\frac13\), C \(\frac12\), D \(\frac23\), E \(\frac34\).

## What differs from the parent (do not copy these from its scenes)
- 8 numbers, not 9: lengths 1..8, chances 1/8, tops over 42 (7 x 6), 8 tops, sum 112, 336 = 3 x 112. Erased numbers 8, 7, 6, 5, 4.
- Words: "order" and `f`, never "permutation" or sigma on screen. "Cycle of 1" = the list written as a loop.
- Other choices and letters: answer is B. Traps: A 1/4, C 1/2, D 2/3, E 3/4. There is no 1/6 or 3/8 choice.
- New example order, new variant (2 but NOT 3), new intro line, new sign-off.

## Example order (question, asked, sol2)
Two-row table: place `1 2 3 4 5 6 7 8`, number `4 1 7 2 6 5 8 3`. The list from 1 is 1, 4, 2 (then 1 again): 2 is in it, 3 is not, so it is a "no" case.
Necklaces (bead r = 42, number >= 48 px, arrows clockwise, centers at y = 560):
- A: 1 -> 4 -> 2 -> 1, center (400, 560), ring r = 130
- B: 3 -> 7 -> 8 -> 3, center (960, 560), ring r = 130
- C: 5 -> 6 -> 5, center (1480, 560), ring r = 100, two curved arrows
Beads 1, 2, 3 primary green, the others white with a grey outline. Extents: A x 228-572, B x 788-1132, C x 1338-1622, y 388-732: no overlaps.

## Not on screen too early
- Necklaces: not before asked L1 (question shows only the table and the list).
- 1/8 not before sol1-length L2. 42 not before sol1-members L4. 112 only at the end of sol1-average L1. `112/336` on L2 without `= 1/3`; 1/3 and the tick on B not before L3.
- The two one-loop panels are not coloured before sol2-three L2; `2/6` not before L3.
- 1/6 not before variant-answer L3 (L2 shows `1 of 6 orders` only).

## Scenes
- **intro**: the 8 table boxes from frame 0, tags "2 in the list: 1/2?" and "3 in the list: 1/2?", then `1/2 x 1/2 = 1/4` in red with a "trap" tag. No necklaces.
- **question** (full question card up by ~8 s): L1 the table fills (places, then numbers). L2 chip `8!`, and "f(x) = number in place x" (example `f(1) = 4`).
  L3 the list strip starts `1`, place 1 lights, writes `4`, a marker jumps to place 4. L4 place 4 -> writes `2`, place 2 -> gives `1`, stop sign; list = `1, 4, 2`. Step, no smooth tween.
  L5 "both 2 and 3 in the list?". L6 choices as read.
- **asked**: L0 an arrow from each place to its number; pulse one in-arrow and one out-arrow. L1 the arrows become necklaces A, B, C; A glows with the label "our list = cycle of 1".
  L2 goal pill "1, 2, 3 on the same necklace". L3 ring bead 3 on necklace B, small red tag "not this one".
- **sol1-length**: L0 bead 1. L1 row of 8 target boxes 1..8, box 1 green. L2 `P(length 1) = 1/8`. L3 arrow 1 -> bead "a", a's box greyed, 7 open boxes, box 1 still green.
  L4 `P(length 2) = 7/8 x 1/7 = 1/8` (strike both 7s). L5 `P(length 3) = 7/8 x 6/7 x 1/6 = 1/8` (strike both 7s and both 6s). L6 bar chart, lengths 1..8, all bars equal, 1/8.
- **sol1-members**: ring for k = 5 (bead 1 + 4 empty slots), pool 2..8 below (7 numbers). L0 nothing special about 2 or 3. L1 "k - 1 slots, random group of 7".
  L2 `P(2 in) = (k-1)/7`. L3 2 sits in a slot, `P(3 in | 2 in) = (k-2)/6`. L4 boxed `(k-1)(k-2)/42`.
- **sol1-average**: L0 table k = 1..8, "each 1/8". L1 tops 0, 0, 2, 6, 12, 20, 30, 42 one per word, then `= 112`. L2 `112 / (8 x 42) = 112/336`, `336 = 3 x 112`. L3 answer badge 1/3, choice B.
- **sol2**: necklaces again. L0 bead 8 gets an eraser. L1 7 -> 8 -> 3 becomes 7 -> 3; side note: a lone bead just goes away. L2 result 1->4->2->1, 3->7->3, 5->6->5.
  L3 "8 orders of 1..8 -> 1 order of 1..7", `8! = 8 x 7!`. L4 ONE ghost bead 8 steps through its 8 spots: after each of 1..7, then alone; counter x1 ... x8.
- **sol2-three**: L0 strip 7, 6, 5, 4 crossed in turn (8 already gone). L1 six small panels: 1|2|3 alone; 1-2, 3 alone; 1-3, 2 alone; 2-3, 1 alone; 1->2->3->1; 1->3->2->1.
  L2 the last two turn green as read. L3 `2/6 = 1/3`, "same answer". L4 tag "only a few numbers matter -> erase the rest", "8 or 80".
- **traps** (red cards): L0-L1 card C `1/2`, two panels for {1, 2}: apart, joined. L2-L3 card A `1/2 x 1/2 = 1/4`, struck. L4 three spots for 3: after 1, after 2, alone. L5 `2/3`. L6 `1/2 x 2/3 = 1/3` green.
  L7 card D: the six panels, the four where 2 or 3 shares a loop with 1 light up (1-2; 1-3; both big loops), `4/6 = 2/3`, tag "the question says BOTH". L8 card E `1 - 1/2 x 1/2 = 3/4`, tag "not independent".
- **variant**: card "Random order of 1..10, list from 1. P(2 in the list, 3 not in it)?". **try2**: card stays.
- **variant-answer**: L0 strip 10, 9, 8, 7, 6, 5, 4 crossed. L1 the six panels, neutral. L2 only "1-2, 3 alone" turns green, `1 of 6 orders`. L3 badge `1/6`; small check row after it: `1/2 - 1/3 = 1/6`.
- **recap**: L0 card "Follow one cycle: every length equally likely, members a random group". L1 card "Erase the extras: the chance stays the same". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 1/4: multiplies 1/2 by 1/2 as if independent · C 1/2: only 2 (or only 3) has to appear · D 2/3: at least one of them · E 3/4: at least one, treated as independent.

## Thumb
Chip "AMC 10 Practice", hook **"Where Does It Lead?"** ("Lead?" red). Figure: the 8 table boxes, box 1 green with a jump arrow to place 4 and a "?" after it. No necklaces, no fractions.
Title "Start at 1: Will You Meet 2 and 3? | AMC 10 Probability" (55) beat "2 and 3 on One List: What Are the Odds?": it starts with what the viewer does.

## As built (differs from the plan above)
- Question card (3 lines) and the choice row are up from frame ~30 of the question scene (rule: visible by frame 240); the list strip `1, 4, 2, 1 stop!` sits under the table.
- Asked L0 draws the arrows between two table rows (place row to number row); L1 cross-fades them into necklaces A, B, C. Choices stay on screen; the sol1-average badge says "choice B" (no choice row there).
- Traps card D uses the six panels at 3x2 (green = 1-2, 1-3 and both big loops); thumb = 8 boxes, box 1 green with a jump arrow to place 4 and a "?".
- Line reworded in sol2 L1: "...and then on to the next number, send it straight there..." (the voice misheard "b").
