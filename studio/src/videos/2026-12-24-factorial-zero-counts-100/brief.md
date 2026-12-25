# Build brief: 2026-12-24-factorial-zero-counts-100

Question `amc_practice_amc8_number_theory_template:c1-626` (level 5). Answer **21** (choice B, index 1). Variant (n from 1 to 150) answer **31**.
Parent: `2026-11-29-skipped-zero-counts` (TWIN: it asked how many of 0–50 never appear; here we count the counts that DO appear for n = 1 to 100).
`narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene (`at()` is 0-based). Copy the parent's helpers, change the data.
Numbers ≥ 48 px, stage above y ≈ 860. No figure, nothing to scale.

Prompt (verbatim): "Here \(n!\) means \(1 \cdot 2 \cdot 3 \cdots n\). As \(n\) goes from \(1\) to \(100\), how many different numbers of zeros can appear at the end of \(n!\)?"
Choices: A 20, B 21, C 24, D 25, E 100.

## Big changes from the parent
- `Board`: 25 cells labelled 0–24 (one row of 13 + one of 12, cells ~120 px) instead of 0–50. Reached cells green, skipped cells (5, 11, 17, 23) red outline.
  **The board first appears after the pause, in sol1-fives L3**: its last label 24 gives away the range. Never show it earlier.
- `NumLine` runs 0 to 24 (0 to 37 in variant-answer), hops 4→6 "25!", 10→12 "50!", 16→18 "75!", 22→24 "100!". No 125 before the variant answer.
- Remove every "never appears / NOT / missing" label of the parent's question and its "51 − 42" rows. On screen write `n!`, `24!`.

## Not on screen too early
- Before the pause: no fives, no 25 as a factor, no specific factorial with its zeros.
- 21 or ✓ on B: not before sol1-count L4 (L3 shows `25 − 4 =`). Variant's 31 not before variant-answer L3 (L2 shows `30 + 1 =`).

## Scenes
- **intro** (1): row of cards `1!`, `2!`, `3!`, … `100!` sliding by, each with a blurred tail and a pill "zeros: ?". No values.
- **question** (5): parent Question; card + five choices from L1. L2 mark the n! definition. L3 mark "1 to 100". L4 mark "different numbers of zeros". L5 chips pulse.
- **asked** (2): parent Asked basket "n → zeros of n! → collect". L2 pill "each number: once" on the basket (nothing bounces off: don't hint before the pause that counts repeat).
- **try1**: parent Pause.
- **sol1-fives** (4): parent Fives. L1 `10 = 2 × 5`. L2 pile of 2s, few 5s. L3 `5! → 1`, `10! → 2`, `20! → 4`; board cells 1, 2, 4 green. L4 flat stretch on the number line, "no new 5".
- **sol1-jump** (4): parent Jump with the short number line. L1 `25 = 5 × 5`. L2 hop 4→6, cell 5 red. L3 hop 10→12, cell 11 red. L4 cells 17 and 23 red ("75!", "100!").
- **sol1-range** (3): parent Stop layout. L1 `1! = 1`, cell 0 green. L2 "multiples of 5: 20", "multiples of 25: 4". L3 `20 + 4 = 24 zeros`, cell 24 green.
- **sol1-count** (4): L1 "0 to 24: 25 numbers", whole board lit. L2 the red cells 5, 11, 17, 23 lift out; small "+1" on all the other hops (each one, not alternate ones). L3 `25 − 4 =`. L4 `= 21`, B chip ✓, chime at line END, 21 cells green.
- **sol2** (6): parent Sol2 with its step graph (`Stairs`). L1 title only. L2 steps up at 5, 10, 15, … L3 `100 ÷ 5 = 20 new counts`. L4 `20 + 1 = 21`, the "+1" tied to cell 0.
  L5 the 4→6 step on the graph: "one jump, one new count" (no new numbers). L6 when-to-use pill.
- **traps** (7), one card per wrong choice:
  - L1–L2 A 20: cell 0 crossed out; L2 `1!, 2!, 3!, 4! → no zeros`, cell 0 green again.
  - L3 D 25: board 0–24 all lit, then the 4 red skips.
  - L4–L5 C 24: `100! → 24 zeros`, tag "the biggest count, not how many".
  - L6–L7 E 100: "100 factorials = 100 counts?"; L7 `5!, 6!, 7!, 8!, 9! → 1 zero` each, one basket token.
- **variant** (2): card with "1 to 150". No choices, no board. **try2**: parent Pause2.
- **variant-answer** (6): L1 `150 ÷ 5 = 30`. L2 `30 + 1 =`. L3 `= 31` badge, chime at line END. L4 `30 + 6 + 1 = 37 zeros` (multiples of 5, 25, 125).
  L5 `125 = 5 × 5 × 5`, "skips 2"; "25, 50, 75, 100, 150: skip 1 each". L6 `38 − 7 = 31` ✓.
- **recap** (3): L1 card "The count changes only at multiples of 5". L2 card "multiples of 5, + 1 for the count 0". L3 `<SignOff start={at(scene, 2, 0.1)} text="Catch you later!" />`.

## Thumb
Chip "AMC 8 Practice", hook **"Count the Endings?"** (last word red). Parent's `n! = …000` with glowing zeros, and three small cards `1!`, `n!`, `100!` with "?" tails.
Drop the parent's 0–50 cell board (a 0–24 board would draw the trap 25). No 21, no fives.
