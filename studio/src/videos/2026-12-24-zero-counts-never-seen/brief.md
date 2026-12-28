# Build brief: 2026-12-24-zero-counts-never-seen
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-662`. Answer **6** (choice C, index 2: 5, 11, 17, 23, 29, 30).
Variant (k from 1 to 60) answer **11**. Parent `2026-11-29-skipped-zero-counts` (0 to 50). Line numbers are 1-based within a scene; `at()` is 0-indexed.
Prompt (verbatim): "Here \(n!\) means \(1 \times 2 \times \cdots \times n\). For how many whole numbers \(k\) from \(1\) to \(30\) is there no positive
integer \(n\) such that \(n!\) ends in exactly \(k\) zeros?"
Choices: A 4, B 5, C 6, D 7, E 8. No bank figure.

## Changes that apply everywhere
- The count board has **30 cells, 1 to 30** (3 rows of 10), not 51. There is no cell 0. The number line runs 0 to 32 so the landing on 31 is visible.
- Remove everything about 0 being missing, 150, 175, 200, 205, 36, 42, 48 (these return only in the variant answer).

## Must not be on screen early
- Before the pause: no coloured or crossed cell, no 5 / 25 / 125 as a factor, no "multiples", no jump arrows, no specific factorial. The board stays grey.
- No total of skipped cells before `sol1-count` L3. No ✓ on C before it. No 11, 49 or list of skips to 60 before `variant-answer`.

## Scenes
**question / asked / try1** all show the card, the choices and the grey board.
**intro** 1 line. Parent's odometer (`n!` → …000, "zeros: ?") over the grey 30-cell board. No "Sam" label.
**question** Card and choices at scene start. L2 marks n!, L3 marks "k from 1 to 30", L4 marks "no positive integer n" and "exactly k zeros", L5 chips 4, 5, 6, 7, 8.
**asked** As parent: L1 basket "collected counts"; L2 board shimmers.
**try1** PauseCard, `<Countdown seconds={5}>`.
**sol1-fives, sol1-jump** As parent on the new board (cells 1, 2, 4 green, 3 on "each multiple"; then every reached count goes green, 5, 11, 17, 23 red as said).
**sol1-125** Parent L1–L2 only: hop 28 → 31 over 29 and 30 (31 is on the number line, past the board).
**sol1-stop** New. L1 STOP flag at 30 on the number line, marker resting on 31. L2 small one-step hops at 105!, 110!, 115!, 120! (24 → 25 → 26 → 27 → 28),
tag "one 5: up by 1, no skip".
**sol1-count** L1 chips 5, 11, 17, 23, 29, 30 lift out in order. L2 "?" counter. L3 "6", choice C green (strong beat, chime at the end).
**sol2** Fresh grey board. L1 tag "count what DOES show up". L2 staircase of the count. L3 rows "multiples of 5 to 120: 24", "extra 5s: 25, 50, 75, 100 → 4",
then L4 "24 + 4 = 28 zeros", "125! → 31: too big" (true, so not struck), STOP at 120. L5 `120 ÷ 5 = 24`, 24 cells turn green in one sweep. L6 `30 − 24 = 6`. L7 "when" pill.
**traps** One red card per wrong choice:
- L1 A "4": "no jump at 125!" struck; skips found 5, 11, 17, 23; left out 29, 30 dashed (bank note).
- L2–L3 B "5": one skip each at 25, 50, 75, 100, 125; then 29 AND 30 red (bank note).
- L4–L5 D "7": "jump of 3 → 3 skipped?" (4 + 3 = 7, "4 skips before 125!"); then 28 → 29 → 30 → 31 with 31 tagged "landing" (bank note).
- L6–L7 E "8": 28 and 31 also crossed (6 + 2 = 8); then `124! → 28 zeros` ✓ and `125! → 31 zeros` ✓ "outside 1–30".
**variant / try2** Same card; L2 "1 to 60" and a grey 60-cell board. No choices.
**variant-answer**
- L1 `245!: 49 + 9 + 1` with the key "multiples of 5, 25, 125". L2 `49 + 9 + 1 = 59 zeros`; `250 = 2 × 5 × 5 × 5`, hop 59 → 62.
- L3 `245 ÷ 5 = 49` counts that show up. L4 `60 − 49 = ?`. L5 `11` badge (chime at the end).
- L6 board cells go red as said: 5, 11, 17, 23, 29, 30, 36, 42, 48, 54, 60.
**recap** As parent L1–L2; L3 `<SignOff text="Find the next skip!" />`.

## Thumb
Chip "AMC 8 Practice". Hook **"Never Ends Like This?"** ("Never" red). Figure: the parent's odometer `n! = …000` with glowing zeros and a
30-cell grey board under it with one big "?". No red cell, no 6, no fives, no choice row.
