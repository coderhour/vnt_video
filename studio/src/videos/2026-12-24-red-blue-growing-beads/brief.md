# Build brief: 2026-12-24-red-blue-growing-beads
Question `amc_practice_amc8_mixed_template:c2-002`. Answer **1035 (choice C, index 2)**. Variant (first 100 beads) answer **55**.
Relation: NEAR (nearest by wording `2026-10-30-triangular-multiples-of-3`: its staircase-to-rectangle figure is a good model). Scenes are new.

Prompt: "Beads go on a string in this order: 1 red, 1 blue, 2 red, 2 blue, 3 red, 3 blue, and so on, with each color group one bead longer than the last group of that color. How many of the first 2026 beads are red?"
Choices: A 990, B 1013, C 1035, D 1036, E 1081.

## Global rules
- `narration.json` + `verify.py` are the contract. Line numbers below are 1-based within a scene (`at()` is 0-indexed).
- `caption_digits` on; sequences with a counted "one" have a `captions` override, keep them. Numbers >= 48 px, KaTeX rows >= 56 px.
- Shown == said: a number appears when its line says it. Sums and products on a "..." line appear WITHOUT the result; the result lands on the next line with the chime at line end.
- Full prompt card + A-E choice row on screen from question L1; both stay (small) through `asked` and `try1`.
- try1 / try2: `<Countdown seconds={5}>`, question card still visible. Sign-off card: `<SignOff start={at(scene, last, 0.1)} />`.
- No bank figure; nothing is a ruler, so there is no off-scale concern.

## Must not be on screen
- Before sol1-rounds: round brackets, totals 2 / 6 / 12, the staircase, 44, 45, 46. Before the pause the string shows only the first three
  rounds (12 beads) and then fades out with dots.
- 1035 and the check on C: not before sol1-left L5. Variant 55: not before variant-answer L5.

## Key visual
A horizontal string of beads: red #ef4343, blue #3b82f6 (also letter-free but with a light ring on the blue ones, for color-blind viewers).
Round k = k red then k blue. Far rounds are drawn as solid red / blue bars with their count, never as individual beads.

## Scenes
- intro: beads slide on: 1 red, 1 blue, 2 red, 2 blue, then keep going.
- question: card + choices; L3 groups light as named; L4 a "+1" from each red group to the next red group; L5 highlight 2026 and "red"; L6 choices light.
- asked: L1 a scissors mark on a blurred far part of the string, label "bead 2026"; L2 a "?" at the mark.
- sol1-rounds: L1 bracket "round" over each pair; L2 2, 4, 6; L3 2 = 1 x 2, 6 = 2 x 3, 12 = 3 x 4; L4 red stairs 1, 2, 3 and matching blue stairs;
  L5 the blue stairs turn upside down and complete a 3 by 4 rectangle; L6 a fourth round added, one bigger each way, label "rounds x next number".
- sol1-find: L2 45 x 45 = 2025, tag "close to 2026"; L3 45 x 46 = 2070, red cross; L4 44 x 45 = 1980, green check.
- sol1-left: L1 a half red / half blue bar, 1980 / 2 = 990; L2 2026 - 1980 = 46, label "round 45"; L3 bar of 45 red + 1 blue bead, stop mark after it;
  L4 990 + 45; L5 = 1035, choice C green.
- sol2: two bars race, red over blue. L2 equal after 44 rounds; L3 red +45, then blue +1, lead 44; L4 the 44 extra set aside; L5 2026 - 44 = 1982, half 991; L6 991 + 44 = 1035.
- traps: A 990 (red bar of 45 missing); B 2026 / 2 = 1013; D 990 + 46 = 1036 (last bead turns blue); E 1035 + 46 = 1081 (a group past the stop mark).
- variant: the string + "first 100 beads", text card, no choices.
- variant-answer: L1 10 x 11 = 110, cross; L2 9 x 10 = 90, half 45; L3 10 left, bar of 10 red; L4 45 + 10; L5 = 55.
- recap: L1 full-rounds bar + leftover bar with a magnifier. L2 sign-off "Keep spotting patterns!".

## Traps
A 990 = full rounds only. B 1013 = half of all beads. D 1036 = all 46 leftovers red (one too many). E 1081 = 1035 plus red group 46, which starts at bead 2071.

## Thumb
Hook: "Where Does It Stop?" Figure: the first 12 beads trailing off with dots. No answer, no staircase, no round brackets.
