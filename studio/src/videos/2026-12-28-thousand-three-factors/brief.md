# Build brief: 2026-12-28-thousand-three-factors

Question `amc_practice_amc10_mixed_template:c4-116` (level 4). Answer **C = 19** (index 2). Variant (225) answer **8**. The bank has no figure.
Parent: `2026-11-30-million-three-factors` (1,000,000, answer 139). Reuse its factor slots, prime tokens, staircase, type cards and trap cards.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "In how many ways can \(1000\) be written as a product \(a\cdot b\cdot c\) of three positive integers, if the order of the factors does not matter? (For example, \(1\cdot 1\cdot1000\) and \(1000\cdot1\cdot1\) count as the same way.)"
Choices: A \(15\), B \(18\), C \(19\), D \(22\), E \(100\).

## What differs from the parent
- 1000 = 2^3 x 5^3: 6 tokens (three 2s, three 5s), staircase rows 4, 3, 2, 1 (10 dots), 10 x 10 = 100 ordered, a in {1, 2, 5, 10} (2 x 2 grid, not 4 x 4),
  3 two-equal products, 90 / 6 = 15. No parent number (784, 28, 139, 123, 154, 834, 16, 45) may survive in the copied code.
- Solution 2 is NEW: a full list by smallest factor (the parent tops every product up to six copies: drop those bars).
- Intro and variant (225, the parent has 10,000) are new. The variant subtracts and divides; it doesn't top up.

## Figure coordinates
- **Factor slots** `[ ] x [ ] x [ ] = 1000`: boxes 260 wide, 180 high, x-centres 460, 820, 1180, y-centre 300; `= 1000` left edge at x 1350.
- **Tokens**: circles 64 px, digit >= 40 px, 2s green #0cc281, 5s purple #7b61ff. Rows at y 520 (2s) and 610 (5s) before they drop.
- **Staircase** (sol1-twos): row labels right-aligned at x 700, dots from x 760 step 70, rows y 480, 560, 640, 720; the sum row at y 810.
- **Type cards**: three columns, x-centres 400, 960, 1520, width 500, y 180 to 640.
- **List** (sol2): five columns for smallest factor 1, 2, 4, 5, 10, x-centres 230, 595, 960, 1325, 1690 (width 345), header y 170,
  products as rows from y 250 step 62 (8 rows end at y 684), count under each column at y 750, the total row at y 825. 48 px text: `1·1·1000` fits 345.

## Not on screen too early
- 100 as a count: not before sol1-ordered L1 (in the choice row it is only choice E). `10·10·10`: not before sol1-equal L0.
- 15 and 3 as counts: 3 not before sol1-equal L4, 15 not before sol1-distinct L2. L3 there shows `15 + 3 + 1 = ?`. 19 or a tick on C not before L4.
- sol2 total: no running total over the columns; `19` only on L6. Variant: 8 not before variant-answer L6.

## Scenes
- **intro** (slots from frame 0): L0 slots hold 2, 5, 100, `= 1000`. L1 the three values lift out, slots show `?`. No numbers of ways.
- **question**: L0 name line, card slides in. L1 badge. L2 full prompt, up by ~8 s. L3 sweep "order of the factors does not matter" and the example in brackets. L4 choices light up as read.
- **asked**: L0 `2·5·100`, `5·100·2`, `100·2·5` collapse into one card tagged "1 way". L1 `1·1·1000` with a green "allowed" tick (NOT 10·10·10: that is trap B).
- **try1**: pause card.
- **sol1-primes**: L1 `1000 = 10^3 = 2^3 x 5^3`, then the 6 tokens. L2 tokens hover over the slots; "a factor may also take none".
- **sol1-twos**: 2-tokens only. L0 slots labelled 1st, 2nd, 3rd. L1 first slot empty; step through 3|0, 2|1, 1|2, 0|3 (no smooth tween), row `0 twos: 4`.
  L2 rows `1 two: 3`, `2 twos: 2`, `3 twos: 1`. L3 `4 + 3 + 2 + 1 = 10`.
- **sol1-ordered**: L0 the 5-tokens get their own `10`. L1 `10 x 10 = 100 ordered`.
- **sol1-why6**: L0 the 6 orders of 2, 5, 100 in a 2 x 3 grid. L1 `100 ÷ 6 \approx 16.67`, red "not whole". L2 the three type cards, headers only: all different, two equal, all equal.
- **sol1-equal**: L0 all-equal card: `10·10·10`, "1 product, 1 order". L1 two-equal card: `a·a·c`, `a^2` divides 1000. L2 a = two 2-tokens, so `a^2` = four 2-tokens beside the three we own; the 4th is red.
  L3 2 x 2 grid of a: 1, 5 / 2, 10. L4 the 10 is crossed out; `4 - 1 = 3`; the three products `1·1·1000`, `2·2·250`, `5·5·40`. L5 `a a c`, `a c a`, `c a a`, "3 orders each".
- **sol1-distinct**: L0 `3 x 3 = 9`. L1 `100 - 9 - 1 = 90`. L2 `90 ÷ 6 = 15` "all different". L3 `15 + 3 + 1 = ?`. L4 **19**, choice C green.
- **sol2**: the list, each row in the order below, smallest factor coloured.
  - L0 the column headers 1, 2, 4, 5, 10.
  - L1 column 1: 1·1·1000, 1·2·500, 1·4·250, 1·5·200, 1·8·125, 1·10·100, 1·20·50, 1·25·40, count 8.
  - L2 column 2: 2·2·250, 2·4·125, 2·5·100, 2·10·50, 2·20·25, count 5 (note "others make 500"; 1·500 crossed, it's already in column 1).
  - L3 column 4: 4·5·50, 4·10·25, count 2. Column 5: 5·5·40, 5·8·25, 5·10·20, count 3. Column 10: 10·10·10, count 1. Each on its own words. Small note "nothing smaller than the header".
  - L4 below the short columns (x 960 to 1860, y 500 to 690): `8·1·125`, `8·5·25`, both crossed, with 1 and 5 red. L5 replace it with `11·11·11 = 1331 > 1000`.
  - L6 `8 + 5 + 2 + 3 + 1 = 19`. L7 pill "small number: list it · big number: count in order, then fix".
- **traps** (green tick stays on C): L0 E 100 "every order counted". L1 A 15 "all-different only". L2 B 18 = `15 + 3`, "forgot 10·10·10". L3 D 22 "two-equal counted twice". L4 on card D: `15 + 2 x 3 + 1 = 15 + 6 + 1 = 22`.
- **variant**: L0 card "In how many ways can 225 be written as a product of three positive integers?". L1 chips "order doesn't matter", "equal factors and 1s allowed". **try2**: pause card.
- **variant-answer**: L0 `225 = 3^2 x 5^2`. L1 `3 + 2 + 1 = 6` for the 3s, `6` for the 5s. L2 `6 x 6 = 36 ordered`. L3 1·1·225, 3·3·25, 5·5·9, 15·15·1; `4 x 3 = 12`.
  L4 `6^3 = 216`, `7^3 = 343`, "all equal: none". L5 `36 - 12 = 24`, `24 ÷ 6 = 4`: 1·3·75, 1·5·45, 1·9·25, 3·5·15. L6 `4 + 4 = 8` ways.
- **recap**: L0 the three type cards with "6 orders", "3 orders", "1 order". L1 `<SignOff text="See you at the next one!" />`.

## Thumb
Chip "AMC 10 Practice", hook **"Find Every Trio"** ("Trio" red). Figure: slots `? x ? x ? = 1000` with a few 2 and 5 tokens dropping in. No count, no choice row, no 10·10·10.
Title/thumb runner-up: "2 × 5 × 100 = 1000. Any Others? | AMC 10 Counting" / "Count the Trios"; the winner asks the real question and shares no word with its hook.
