# Build brief: 2026-12-28-three-dice-twelve-divides

Question `amc_practice_amc10_mock_test_template:c3-026` (level 4). Answer **A = 91/216** (index 0). Variant (product is a multiple of 15) answer **1/4** (54/216).
Parent (TWIN, same maths, other choices): `2026-12-25-three-dice-times-to-twelve`. Start from its Composition.tsx; its `brief.md` has the drawing details.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px in `\dfrac`,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question visible, chime at the END of `sol1-reveal` L2 and `variant-answer` L5.
The bank has no figure. App-only: do NOT render video.mp4.

Prompt (verbatim): "Three fair \(6\)-sided dice, each numbered \(1\) through \(6\), are rolled. What is the probability that the product of the three numbers rolled is divisible by \(12\)?"
Choices: A \(\dfrac{91}{216}\), B \(\dfrac{95}{216}\), C \(\dfrac{133}{216}\), D \(\dfrac58\), E \(\dfrac{19}{27}\).

## What differs from the parent (check for leftovers)
- **Choice letters**: answer is A here (parent: B), 95/216 is B (parent: C). 133/216 is NEW as C. The parent's 3/8 is not a choice: no card, no `81/216 = 3/8`. D and E are the same.
- `question` L2: "divisible by 12" wording, and the card uses this prompt.
- `sol1-overlap`: 6 lines, not 7. Faces 3, 6 AND 4 are crossed out together on L2, so later cues move up by one.
- `sol1-reveal`: 3 lines, not 4. Parent's L1 and L2 are one line; the answer is L2.
- `traps`: 7 lines, not 6 (C has two lines). `variant` and `variant-answer`: new numbers and new faces.

## Not on screen too early
- 64 not before `sol1-no3` L1. 27, 54, 81 not before `sol1-no4` L2, L4, L5. 8, 12, 20 not before `sol1-overlap` L3, L4, L5. Never show 145.
- 125 not before `sol1-reveal` L0, 91 not before L1, 91/216 and the check on chip A not before L2 (L1 ends on `P = ` and an empty box). Before that chip A looks like the other four.
- "tie" or any hint of a winner: not before `sol2-join` L4. The two intro cards have equal size and weight.
- Variant: 5 / "3 or 6" jobs not before `variant-answer` L0, 54 not before L4 (`54/216 = ` and an empty box), 1/4 not before L5.

## Shared drawings (as parent)
- `Die(n)`: side 200, centers x = 660, 960, 1260 (gaps 100 px for the × signs). Standard pips. Dice are ordered. Write rolls with commas ("1, 2, 5"), because 125 is also a count here.
- Factor badges: purple "3" on faces 3 and 6; amber "2" on faces 2 and 6; two amber "2" on face 4; none on 1 and 5.
- `Venn`: circles radius 230, centers (520, 480) and (800, 480), in a rectangle x 200-1120, y 190-790 labelled "216 rolls". The lens is x 570-750 (520 + 230 = 750, 800 - 230 = 570).
  Left "no factor of 3" (purple), right "no factor of 4" (amber). Equal circles, not to scale. 64 and 81 sit beside the circle names (whole circles); only 20 sits in the lens.
  Work area: right panel x 1180-1860.
- Red = misses and wrong choices only. Green = rolls that work only.

## Scenes
- **intro**: frame 0 three "?" dice (y = 330) and the left card "at least one 6"; L1 right card "product is a multiple of 12" (cards 640 x 170, centers (600, 650) and (1320, 650)), "?" between.
- **question**: full card and choices from the first frame. L1 marks "Three fair 6-sided dice". L2 marks "product" and "divisible by 12".
- **asked**: L0 dice 3, 4, 5, `3 × 4 × 5 = 60 = 5 × 12`, check. L1 dice 6, 1, 1, `6 × 1 × 1 = 6`, red "miss". No badges yet.
- **try1**: pause card.
- **sol1-needs**: L0 `6 × 6 × 6 = 216`. L1 `12 = 3 × 4`, job cards "factor of 3" AND "factor of 4". L2 working rolls (3, 4, 5), (6, 6, 1), (2, 2, 3), note "count the misses". L3 the empty Venn draws in.
- **sol1-no3**: L0 faces 1-6, purple badges, 3 and 6 crossed. L1 1, 2, 4, 5 stay, `4 × 4 × 4 = 64`, 64 goes to the left circle's name.
- **sol1-no4**: L0 `4 = 2 × 2`, two empty amber slots. L1 amber badges on 2, 6, 4. L2 three slots of 1, 3, 5, `3 × 3 × 3 = 27`. L3 dice 2, 3, 5 (product 30), second slot empty.
  L4 the special die steps through 3 spots, its face flips 2 / 6, 3 × 3 table of odd pairs, `3 × 2 × 9 = 54`. L5 `27 + 54 = 81`, 81 goes to the right circle's name.
- **sol1-overlap**: L0 `64 + 81 = ?`, "Careful!", lens pulses. L1 dice 1, 2, 5, `1 × 2 × 5 = 10`; one copy from each circle merges in the lens, "counted twice".
  L2 faces 1-6: 3 and 6 crossed on their words (purple badges), then 4 on "fours" (its two amber badges pulse); 1, 2, 5 stay. L3 slots of 1, 5, `2 × 2 × 2 = 8`.
  L4 a die 2 steps through 3 spots, 2 × 2 table of pairs from 1, 5, `3 × 4 = 12`. L5 `8 + 12 = 20` lands in the lens, then "- 20".
- **sol1-reveal**: L0 `64 + 81 - 20 = 125` misses, union tints red. L1 `216 - 125 = 91`, outside the circles tints green, then `P = ` empty box at the end of the line. L2 `\dfrac{91}{216}` big, confetti, check on A.
- **sol2-sixes**: L0 intro cards return, left lit. L1 slots of 1-5, `5 × 5 × 5 = 125` with no 6. L2 `216 - 125 = 91` on the left card, 91 on the right card, "same rolls?" then "not quite".
  L3 die 6 splits into "3" and "2"; "factor of 3" done, "factor of 4" half full. L4 dice 6, 3, 5 (product 90, a miss), 3 spots, odd table, `3 × 9 = 27` leaves the left card.
- **sol2-join**: L0 header "no 6, but it works". L1 rows (3, 4, 1), (3, 4, 2), (3, 4, 5), "6 orders" each, `3 × 6 = 18`; list the six orders of the first row. L2 rows (3, 3, 4), (3, 4, 4), (3, 2, 2), "3 orders" each, `3 × 3 = 9`.
  L3 `18 + 9 = 27` joins the right card. L4 `91 - 27 + 27 = 91`, "It's a tie!". L5 note "Use it when one lucky face does most of the work".
- **traps** (choice row on top, the one discussed outlined red): L0 card B. L1 `\dfrac{19}{27}\times\dfrac58=\dfrac{95}{216}`, labels "factor of 3" and "factor of 4". L2 die 6 with both badges, one arrow to each job card, "linked!".
  L3 card C, `\dfrac{133}{216}`, "multiple of 6". L4 job slots: one purple "3" filled, one amber "2" filled, a second amber slot empty; dice 6, 1, 1, `6 × 1 × 1 = 6`, tick beside "multiple of 6", red cross beside "multiple of 12".
  L5 card D, `1-\dfrac{81}{216}=\dfrac58`, "factor of 4" ticked, "factor of 3" empty. L6 card E, `1-\dfrac{64}{216}=\dfrac{19}{27}`, the opposite ticks.
- **variant**: three "?" dice with × between, "Three dice are rolled. What is the probability that the product is a multiple of 15?" **try2**: pause card with that text.
- **variant-answer** (same Venn, new names: left "no 5", right "no 3 or 6"): L0 `15 = 3 × 5`, job cards "a 5" AND "a 3 or a 6". L1 left faces 1, 2, 3, 4, 6, `5 × 5 × 5 = 125`; right faces 1, 2, 4, 5, `4 × 4 × 4 = 64`.
  L2 lens faces 1, 2, 4, `3 × 3 × 3 = 27`. L3 `125 + 64 - 27 = 162`. L4 `216 - 162 = 54`, `\dfrac{54}{216} = ` empty box. L5 `\dfrac14` big, "÷ 54" top and bottom.
- **recap**: L0 two job cards, a red "misses" count under each. L1 "all - (misses 1 + misses 2 - overlap)" over a small Venn, each part lit as spoken. L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
B 95/216: `19/27 × 5/8`, treats linked needs as independent · C 133/216: multiple of 6, one factor of 2 is missing (misses 64 + 27 - 8 = 83, 216 - 83 = 133) · D 5/8 = 135/216: factor of 4 only · E 19/27 = 152/216: factor of 3 only.

## Thumb
Title "3 Dice, One Product: Does 12 Divide It? | AMC 10 Probability". Chip "AMC 10 Practice", hook **"Lucky Roll?"** ("Roll?" red): no word shared with the title, and not the parent's hook.
Figure: three big dice 3, 4, 5 with × between, and a "÷ 12 ?" tag. No factor badges, no 60, no 91, no Venn, no choices.

## As built
All reveals are keyed to `words.json` (`pw` / `wf`, they throw on a missing phrase). Traps: C (L3) shows `133/216` + "a multiple of 6", L4 the job slots 3 / 2 / empty with dice 6, 1, 1.
Variant scene shows `= 15 × …`. Thumb: dice 3 × 4 × 5 and a "÷ 12 ?" tag, hook "Lucky Roll?". Slide of "− 27" in `sol2-sixes` L4 is 12 frames.
