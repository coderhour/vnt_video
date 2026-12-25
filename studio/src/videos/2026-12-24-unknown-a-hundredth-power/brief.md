# Build brief: 2026-12-24-unknown-a-hundredth-power
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-475` (level 4). Answer **4** (choice D, index 3). Variant (b leaves 4 divided by 9, b^50): **7**.
Nearest `2026-12-21-seventy-digit-sum` (3^100 + 5^100 by 7) shares the threes strip but not the unknown base or the sum (NEAR). Reuse its remainder-strip component (threes strip only) and lap tokens.
Prompt (verbatim): "Whole number \(a\) leaves a remainder of \(3\) when divided by \(7\). What is the remainder when \(a^{100}\) is divided by \(7\)?"
Choices A-E: 1, 2, 3, 4, 6.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y = 860 on 1920x1080. Write "leaves 2" in words, no "mod" and no congruence sign.

## Core figure: a mystery box "a" and a strip of six beads
Box "a" = violet with "?" on it. Strip = horizontal track of 6 beads (about 110 px) labelled "spot 1" ... "spot 6", remainder inside, return arrow from bead 6 to bead 1. Beads fill only when their remainder is said: 3, 2, 6, 4, 5, 1.

## Not on screen before
- 3, 10, 17: `sol1-swap` L1. Strip: `sol1-strip`. 16 laps, 96: `sol1-laps` L1. Bead 4 glows but the big result stays "?" until **`sol1-laps` L4: 4, tick on D**. Fifty pairs: `sol2` L1.
- Variant: 16 and 7 at `variant-answer` L1, 1 at L2, spot 2 lights at L3 with result "?", badge 7 at L4. Its strip is never shown on the variant / try2 cards.

## Scenes
- **intro**: a locked violet box "a ?" with a big exponent 100 beside it; a "leftover = ?" tag.
- **question**: L1 card in. L2 the box "a". L3 `a / 7` -> "leaves 3". L4 `a^{100} / 7` -> "leaves ?". L5 choice row pulses.
- **asked**: L1 row `a x a x a x ... x a`, brace "100 copies". L2 boxes 0-6 labelled "possible leftovers". **try1**: PauseCard, countdown 5.
- **sol1-swap**: L1 3, 10, 17 drawn as rows of 7 dots plus 3 dots. L2 area model (sevens + 3) x (sevens + 3): three pieces tagged "has a 7", corner `3 x 3` glows. L3 `10 x 10 = 100`, `100 = 98 + 2`. L4 `3 x 3 = 9`, "leaves 2"; box a turns into 3.
- **sol1-strip**: L1 empty strip, bead 1 = 3. L2 rule tag "x 3, take out 7s". L3 `3 x 3 = 9` -> 2, `2 x 3 = 6` -> 6. L4 `6 x 3 = 18` -> 4, `4 x 3 = 12` -> 5. L5 `5 x 3 = 15` -> 1, gold ring. L6 return arrow, "repeats every 6".
- **sol1-laps**: L1 16 lap tokens, `16 x 6 = 96`, `100 = 96 + 4`. L2 each token "x 1"; pointer at the start of the strip. L3 pointer visits 3, 2, 6 and moves on. L4 **remainder 4**, tick on D, chime at line end. L5 two tags "4 steps" and "leaves 4", "just luck" between them.
- **sol2**: L1 the a's slide into pairs, "50 pairs". L2 each pair becomes a 2, "50 twos". L3 `2 x 2 x 2 = 8`, "leaves 1", the group fades. L4 `50 = 16 x 3 + 2`. L5 `2 x 2 = 4`. L6 pill "Square it: is it friendlier?".
- **traps** (red cards, small strip at the side): L1 A: bead 6 with "4 steps left". L2 C: bead 1, exponent greyed out. L3-L4 B: `100 = 98 + 2`, bead 2; "7 = divide by", "6 = repeat". L5 E: bead 3, arrow one step on.
- **variant** / **try2**: box "b", "b / 9 leaves 4", `b^{50} / 9` leaves ?. Countdown 5.
- **variant-answer**: three-bead strip 4, 7, 1. L1 `4 x 4 = 16` -> 7. L2 `7 x 4 = 28` -> 1. L3 `50 = 16 x 3 + 2`. L4 **7**, chime at line end.
- **recap**: L1 box a swaps for 3. L2 gold bead and return arrow. L3 magnifying glass over the box, `<SignOff start={at(scene, 2, 0.1)} text="Keep on sleuthing!" />`.

## Traps, one line each
A 1 = 100 taken as full laps | B 2 = laps of 7, so spot 2 | C 3 = exponent ignored | E 6 = spot 3.

## Thumb
Chip "AMC 8 Practice", hook **"Mystery Base!"** (last word red). The violet locked box with exponent 100 and a "divided by 7" badge. No strip, no remainder except "?".
