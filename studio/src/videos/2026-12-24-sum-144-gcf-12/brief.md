# Build brief: 2026-12-24-sum-144-gcf-12

Question `amc_practice_amc8_mixed_template:c1-390` (level 4). Answer **A = 2** (index 0: 12 and 132, 60 and 84). Variant answer **4** (10+140, 20+130, 40+110, 70+80).
Nearest by wording: `2026-11-18-product-3600-gcf-30` (a product instead of a sum). Close cousin: `2026-12-24-sum-84-gcf-12` (asks for the largest LCM): publish far apart. New scenes.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y ~ 860, maths >= 48 px,
badge "AMC 8-style", both pauses `Countdown seconds={5}`, chime at the END of each reveal line. No bank figure.

Prompt (verbatim): "Two positive whole numbers \(a < b\) have greatest common factor \(12\) and sum \(144\). How many such pairs are there?"
Choices: A 2, B 4, C 5, D 6, E 11.

The voice says "the smaller number", never "a", so choice letters A-E are safe. The bars before the pause carry no split point and no length labels except 144.

## Not on screen too early
- Multiples of 12, any pair: nothing before sol1-list. x and y not before sol2-parts.
- No tally of good pairs before the reveal: ticks and crosses only. 2 (or a tick on A) not before sol1-check L6.
- Variant: 4 as the count not before variant-answer L3 (the part 4 appears in L2).

## Scenes
- **intro**: one long bar labelled 144; a cut line slides back and forth without stopping.
- **question**: L0 prompt card and choices come up. L1 marks "a < b", "sum 144". L2 marks "greatest common factor 12", "How many". L3 choices pulse as read.
- **asked**: L0 "greatest common factor = biggest number that divides both". L1 "exactly 12". L2 `a < b`, a flip arrow crossed out.
- **try1**: prompt card, choices, countdown.
- **sol1-list**: L0 bar of 12 equal blocks of 12. L1 `144 / 2 = 72`, half mark. L2 five rows: 12, 24, 36, 48, 60, partner column empty.
- **sol1-check**: partners and verdicts row by row. L0 132, tick. L1 120, "24 divides both", cross. L2 108, "36", cross. L3 96, "48", cross. L4 84; `84 - 60 = 24`.
  L5 `60 / 24` not whole, next factor of 24 is 12: `60 = 12 x 5`, `84 = 12 x 7`, tick. L6 `2`, choice A green, confetti.
- **sol2-parts**: L0 `12 x x` and `12 x y` as blocks (write 12x, 12y). L1 `12(x + y) = 144`, `x + y = 12`. L2 "x, y: no shared factor bigger than 1".
- **sol2-pick**: L0 `y = 12 - x`, "divides x and 12 -> divides y", cross. L1 `6 + 6` crossed. L2 chips 1-5; 2, 3, 4 go grey. L3 `1 + 11`, `5 + 7`. L4 `12, 132` and `60, 84`. L5 "for long lists".
- **traps**: L0 C: the five rows. L1 E: chips 1 to 11. L2 B: 1+11, 11+1, 5+7, 7+5. L3 D: the five rows and `72 + 72`. L4 `72 = 72`, "GCF 72", cross.
- **variant**: bar 150, "GCF 10, how many pairs?" **try2**: same card.
- **variant-answer**: L0 `150 / 10 = 15`, chips 1-7. L1 3, 5, 6 grey. L2 `1 + 14`, `2 + 13`, `4 + 11`, `7 + 8`. L3 `4`.
- **recap**: L0 `number = GCF x part`. L1 "right sum, no shared factor". L2 `<SignOff start={at(scene, 2, 0.6)} text="Happy pair hunting!" />`.

## Traps in one line each
B 4: good pairs in both orders. C 5: no common factor check (bank note). D 6: the five pairs and 72 + 72. E 11: every part 1 to 11, no order or check (bank note).

## Thumb
Chip "AMC 8 Practice", hook **"Where Can You Cut?"** ("Cut?" red); figure: a plain bar labelled 144 with
a pair of scissors above it and a "GCF 12" tag. No blocks, no numbers on the parts.
