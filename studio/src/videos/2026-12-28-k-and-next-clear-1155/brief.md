# Build brief: 2026-12-28-k-and-next-clear-1155

Question `amc_practice_amc10_number_theory_template:c4-136` (AMC 10, level 4). Answer **B = 135** (index 1). Variant (1 to 273) answer **55**.
Parent: `2026-12-22-neighbors-gcd-105`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4", `caption_digits: true` plus `captions` overrides.
Both pauses `Countdown seconds={5}` with the question card visible. Chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "For how many integers \(k\) with \(1\le k\le1155\) do both \(k\) and \(k+1\) have no common factor greater than \(1\) with \(1155\)?"
Choices: A \(105\), B \(135\), C \(240\), D \(480\), E \(945\).

## What differs from the parent
- The question states "no common factor" directly: no equal-GCD argument, no `g`, no "gap is one" step. The letter is **k**, not n. No lockers: use door-free number tiles.
- Modulus 1155 (four primes, extra filter 11) and the list is ONE block, 1 to 1155. Never "two blocks", never 105 as the block, never 210.
- Parent numbers that must not survive: 70, 42, 30, 15 per block, 48, 60, 96, 165-as-variant, 27. (165 is right here only as the count after filter 7.)
- New traps, new variant (273 = 3 x 7 x 13).

## Not on screen too early
- 385 not before sol1-three L2, 77 and 231 not before sol1-five L3, 165 not before sol1-seven L3, 135 not before sol1-eleven L3 (Answer badge at L4).
- The survivor counter JUMPS 1155 -> 385 -> 231 -> 165 -> 135; never tween it (it would pass 945, 480, 240).
- `1 x 3 x 5 x 9` not before sol2 L6. Choice values only on the question card before that. 105 as "repeat length" in sol1-eleven is fine (it is `3 x 5 x 7`); don't style it like a choice.
- 55 not before variant-answer L2.

## Widgets
- **Pair tiles**: two 220x220 rounded tiles, centres (760, 400) and (1160, 400), labelled k and k + 1, "+1" arrow between them. Under each a verdict: green tick or red cross.
- **Remainder strip** for prime p: a row of p equal boxes labelled 0 to p-1. Box 110 px with 14 px gap for p = 3, 5, 7; 96 px with 12 px gap for p = 11 (total 1176 px) and 13 (1392 px), centred on x = 960.
  Box 0 red cross, tag "k is a multiple"; box p-1 red cross, tag "k + 1 is a multiple"; the rest green. Put the two tags on opposite sides (0 above, p-1 below) for p = 3 so they don't collide.
- Prime colours: 3 `#0cc281`, 5 `#7b61ff`, 7 `#f59e0b`, 11 `#2f80ed`. Forbidden `#ef4343`, allowed `#21c45d`.

## Scenes
- **intro** (pair tiles from frame 0, big `1155` above): L0 tiles 4 and 5, tick under 4. L1 tile 5 turns red, `1155 = 5 x 231` is NOT shown (231 comes later); write "5 divides 1155" instead.
- **question**: L0 name line. L1-L2 full question card. L3 choices A-C, L4 choices D-E, each lit as read.
- **asked**: L0 tiles k and k + 1, one shared "test" tag: "no common factor > 1 with 1155". L1 tiles 1 and 2, two ticks. L2 tiles 4 and 5, tick and cross.
- **try1**: pause card.
- **key**: L0-L1 `1155 = 3 x 5 x 7 x 11` in prime colours. L2 "common factor > 1  <=>  multiple of 3, 5, 7 or 11". L3 rows "k: not a multiple" and "k + 1: not a multiple".
  L4 a generic strip `0, 1, 2, ..., p-1` (three dots, prime called p): box 0 crossed. L5 box p-1 crossed. L6 the four primes, each with "2 out".
- **sol1-three**: L0 counter 1155, four funnels in prime colours. L1 strip for 3 (keep 1). L2 `1, 4, 7, 10, ...`, `1155 x 1/3 = 385`.
- **sol1-five**: L0 strip for 5 (keep 1, 2, 3). L1 tiles drop into boxes: 1 to 1, 4 to 4, 7 to 2, 10 to 0, 13 to 3 (4 and 10 land in red). L2 next five (16, 19, 22, 25, 28) land in the same boxes; `3/5`.
  L3 `385 / 5 = 77`, `3 x 77 = 231`.
- **sol1-seven**: L0 strip for 7 (keep 1 to 5). L1 `1, 7, 13 | 16, 22, 28 | ...` with "+15" arrows. L2 follow 1, 16, 31, 46, 61, 76, 91: remainders by 7 are 1, 2, 3, 4, 5, 6, 0. L3 `231 x 5/7 = 165`.
- **sol1-eleven**: L0 strip for 11 (keep 1 to 9). L1 `3 x 5 x 7 = 105`; row 1, 106, 211, 316, ... with "+105". L2 `105 = 9 x 11 + 6`; a marker visits remainder boxes in the order
  1, 7, 2, 8, 3, 9, 4, 10, 5, 0, 6 (the eleven numbers end at 1051); show the wrap once: `7 + 6 = 13 -> 13 - 11 = 2`. L3 `165 / 11 = 15`, `9 x 15 = 135`. L4 Answer badge "135 (B)".
- **sol2**: L0 table with columns "÷3 ÷5 ÷7 ÷11", example row 16 -> (1, 1, 2, 5). L1 `3 x 5 x 7 x 11 = 1155` codes. L2 two numbers with the same code: "gap = multiple of 1155", but biggest gap `1155 - 1 = 1154`, red cross.
  L3 1155 numbers <-> 1155 codes, one-to-one arrows. L4 allowed lists ÷3: 1; ÷5: 1, 2, 3. L5 ÷7: 1 to 5; ÷11: 1 to 9. L6 `1 x 3 x 5 x 9 = 135`. L7 tip card "one full block -> multiply".
- **traps** (red card per choice): L0 card D `2 x 4 x 6 x 10 = 480`, "k only". L1 tiles 4 and 5, 5 crossed. L2 card C `1 x 4 x 6 x 10 = 240`, "k + 1 checked only for 3" (4 sneaks in here as well).
  L3 card A `1 x 3 x 5 x 7 = 105`. L4 primes 3, 5, 7, 11 over `p - 2`: 1, 3, 5, **9**. L5 card E `1155 x 9/11 = 945`, "only 11 checked". L6 tiles 2 and 3, 3 crossed.
- **variant**: L0-L1 card with 273 in place of 1155 (no choices). **try2**: pause card.
- **variant-answer**: L0 `273 = 3 x 7 x 13`. L1 strips for 3 (keep 1), 7 (keep 1 to 5), 13 (keep 1 to 11). L2 `1 x 5 x 11 = 55`, badge 55.
- **recap**: L0 generic strip with 0 and p-1 crossed. L1 `(3 - 2)(5 - 2)(7 - 2)(11 - 2) = 135`. L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 105: guesses 7 after 1, 3, 5 · C 240: k + 1 checked only for 3 · D 480: k + 1 never checked · E 945: only the prime 11 checked.

## Thumb
Title: "k and k+1 vs 1155: How Many Survive? | AMC 10 Number Theory". Chip "AMC 10 Practice", hook **"Do Both Pass?"** ("Pass?" red).
Figure: pair tiles k and k + 1 with the "+1" arrow, facing a big gate marked 1155. No factorisation, no remainder strip, no 135.

## As built (deviations)
- Strips: 110/14 for p = 3, 5, 7 (cx 1190 under the funnels), 96/12 for p = 11 (x0 372, y 600) and for all three variant rows (left-aligned at x 280). Remainder tags both sit below the strip, on two lines.
- sol1-five L2: the second batch of five tiles stacks above the first; "3/5" sits left of the strip. sol1-eleven L2: a marker chip (the number) jumps along the strip, visited boxes tint blue.
- sol2 L2 shows `1155 - 1 = 1154` with a red cross; the tip card is text only. Pause cards use size 48 (question card 3 lines).
- After review: intro is one line (L0 covers both tiles); question card and all choices are up from the first frame of `question`, choices light as read; `asked` keeps the choices on screen.
- sol2 L2 ends with "so no two numbers share a code" (no red cross next to a true equation). variant-answer strips start at x 235, badge 55 sits top right.
