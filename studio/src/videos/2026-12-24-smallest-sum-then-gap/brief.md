# Build brief: 2026-12-24-smallest-sum-then-gap

Question `amc_practice_amc8_number_theory_template:c1-427` (level 4). Answer **B = 84** (index 1), from 60 and 144. Variant answer **45**, from 75 and 120.
NEAR `2026-11-19-lcm-gcf-squared`. Close sibling `2026-12-24-gcf-six-smallest-sum` (asks for the smallest SUM; pair bars): here the look is a balance of two stacks, and the last step is the difference.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, y down, stage above y = 860, maths >= 48 px.
Badge "AMC 8-style". Pauses hold 5 (`Countdown seconds={5}`). SFX: chime at the END of both reveal lines, soft tick on both pauses.
Colours: 12 (GCF) green `#0cc281`, x and y purple `#7b61ff`, wrong `#ef4343`, right `#21c45d`. Show each number when it is spoken, never before.

Prompt (verbatim): "Two positive integers have greatest common factor \(12\) and least common multiple \(720\), and their sum is as small as possible. What is their difference?"
Choices: A 12, B 84, C 108, D 204, E 708.

## Not on screen too early
- No x, y and no pair before the pause. 60 and 144 as the pair not before sol1-pairs L6; 84 as a result, or a tick on B, not before sol1-pairs L8 (in sol2 L3, 84 is only a number tried: keep it grey, no tick).
- Variant: 75 and 120 not before variant-answer L3; 45 not before L5.

## Scenes
- **intro**: two equal "?" stacks, a "+" between them that turns into a "−" on "difference". No numbers, no scale.
- **question**: L0 full prompt card + choices row. L1 highlight "greatest common factor 12". L2 highlight "least common multiple 720", then "sum is as small as possible". L3 highlight "difference", chips pulse one by one.
- **asked**: L0 chip "GCF = biggest number that goes into both". L1 chip "LCM = smallest positive number both go into". L2 two step pills: "1. smallest sum", "2. subtract".
- **try1**: pause card.
- **sol1-split**: L0 stacks read `12 · x`, `12 · y`, note "x < y". L1 note "x and y share no factor bigger than 1". L2 `LCM = 12 · x · y`. L3 `12 · x · y = 720`, `xy = 60`.
- **sol1-pairs**: L0 chips 1·60, 2·30, 3·20. L1 chips 4·15, 5·12, 6·10. L2 strike 2·30 and 6·10, shared 2 in red. L3 `12x + 12y = 12 · (x + y)`. L4 sums 61, 23 under their chips. L5 sums 19, 17; 17 glows. L6 `12 · 5 = 60`, `12 · 12 = 144`. L7 `144 − 60 = ?`. L8 `84` big, B ticked.
- **sol2**: L0 `12 × 720 = 8640`. L1 two bars slide together, "same product: closer = smaller sum" (no numbers). L2 `93 × 93 = 8649`, "smaller number < 93". L3 row 84: `720 ÷ 84` not whole, cross. L4 row 72, 120: "24 goes into both", cross. L5 row 60, 144: GCF 12, LCM 720, tick. L6 rows stay.
- **traps** (red cards): L0 A `12 · 1 = 12`, "x and y 1 apart?" with the six splits. L1 C `12 · 9 = 108`, "9 apart?". L2 D `60 + 144 = 204`. L3 E `720 − 12 = 708`, pair 12, 720. L4 the four pairs as stacks, 12 and 720 marked "biggest sum".
- **variant**: card "GCF 15, LCM 600, smallest sum. Difference?". **try2**: pause.
- **variant-answer**: L0 `600 ÷ 15 = 40`, `xy = 40`. L1 chips 1·40, 2·20, 4·10, 5·8. L2 strike 2·20 and 4·10. L3 5·8 green, `15 · 5 = 75`, `15 · 8 = 120`. L4 `120 − 75 = ?`. L5 `45` big.
- **recap**: L0 pill "closest partners, no shared factor above 1". L1 "+" and "−" signs, then `<SignOff start={at(scene, 1, 0.5)} text="See you soon!" />`.

## Traps in one line each
A 12 only the GCF | C 108 nine twelves, no split is 9 apart (no natural slip) | D 204 the sum (bank note) | E 708 LCM minus GCF (bank note), also the pair 12, 720.

## Thumb
Chip "AMC 8 Practice", hook **"Shrink the Sum!"**. Figure: two "?" stacks, chips "GCF 12" and "LCM 720". No pairs, no 84.
