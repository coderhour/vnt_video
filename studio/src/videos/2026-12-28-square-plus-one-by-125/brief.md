# Build brief: 2026-12-28-square-plus-one-by-125

Question `amc_practice_amc10_mixed_template:c1-042` (AMC 10, level 4). Answer **C = 57** (index 2). Variant (289 = 17 × 17) answer **38**.
Parent: `2026-12-21-square-plus-one-1105` (n²+1 divisible by 1105 = 5·13·17, answer 47). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, x 40–1880, KaTeX rows >= 56 px, other text >= 48 px.
Badge "AMC 10-style · Level 4". Pauses use `Countdown seconds={5}`. The bank has no figure.

Prompt (verbatim): "What is the smallest positive integer \(n\) for which \(n^2 + 1\) is divisible by \(125\)?"
Choices: A \(7\), B \(43\), C \(57\), D \(68\), E \(118\).

## What differs from the parent
- 125 is ONE prime cubed, not three different primes. The three gates `5 | 13 | 17` become a **ladder of three rungs `5`, `25`, `125`** climbed in order.
  Passing the top rung means passing the lower ones; the reverse is false (that is trap A).
- Reused as is: `asked`, `sol1-five` L2–L3 (parent `sol2-five`, digit table), the number-chip list (parent `sol2-sieve`), both pauses, the sign-off.
- New: jumps of 25, last-three-digits test, counting jumps with k, all traps, the variant.
- Not used: climbing the multiples (it takes 26 tries here), remainders of 13, and the parent's 1105, 2210, 2209, 47, 34, 185, 43-as-variant-answer.
  (43 is choice B here, 17 and 13 belong only to the variant and to `325 = 13 × 25`.)

## Figure: ladder + jump line
- **Ladder** (test machine): three rounded boxes stacked, 125 on top, 25, then 5 at the bottom; x 1380–1800, y 620 / 440 / 260 for 5 / 25 / 125, h 140.
  Outline primary green; pass `#21c45d`, fail `#ef4343`.
- **Jump line**: number line 0 to 75, `x = 160 + 15 n` (0 → 160, 75 → 1285), axis y = 560. Ticks every 25 at x 160, 535, 910, 1285.
  Points: 7 → 265, 18 → 430, 32 → 640, 43 → 805, 57 → 1015, 68 → 1180. Arcs of length 375 px: 7 → 32 → 57 above the axis (green),
  18 → 43 → 68 below it (violet). Number labels sit at the dots, on the arc's opposite side; never label a dot before its line.
  True to scale, so draw it only from `sol1-twentyfive` L5 on (after the pause).

## Not on screen too early
- 57 and 68 (outside the A–E choice row): 57 not before `sol1-answer` L0, 68 not before `sol2-eighteen` L3. The jump line shows no dots or arcs past 43
  in `sol1-list`. No "57 + 68 = 125" anywhere.
- In `sol1-list` keep an empty "next" slot after 43. The tick on choice C and the chip "57 · C" + chime come at the END of `sol1-answer` L2.
- Variant: 38 and 1445 not before `variant-answer` L3; the answer chip and chime at the end of L4. Nothing in `variant` or `try2`.

## Scenes
- **intro**: L0 card `n^2 + 1` beside a box "÷ 125, nothing left over", a strip "1 … 125" and pill "only 2 pass" (no positions marked). L1 two "?" chips, the left one lit.
- **question**: L0 full question card. L1 choice row A–E, all visible by frame 240 even if the voice is still reading. L2 name line, no new visual.
- **asked**: L0 mark `n^2 + 1` and "divisible by 125". L1 mark "smallest". **try1**: question card, choices, countdown.
- **sol1-five**: L0 `125 = 5 × 5 × 5`. L1 the ladder rises 5, 25, 125, arrow going up. L2 rung 5 lit, "`n^2 + 1` ends in 0 or 5".
  L3 table: digits 0–9 over the squares' last digits 0 1 4 9 6 5 6 9 4 1; circle 2, 3, 7, 8.
- **sol1-twentyfive**: L0 rung 25 lit; ten candidate chips 2 3 7 8 12 13 17 18 22 23. L1 under the first four: 5, 10, 50, 65; 7 green, the others grey.
  L2 under the other six: 145, 170, 290, 325, 485, 530; 18 green, `325 = 13 × 25`. L3 `(n + 25)^2 = n^2 + 50n + 625`, the two added parts underlined.
  L4 `50n = 25 × 2n`, `625 = 25 × 25`, "÷ 25: same result after every jump". L5 jump line with dots 7 and 18 and one faint arrow "+25" from each.
- **sol1-list**: L0 dots and chips 7, 18, 32, 43 as spoken. L1 rung 125 lit, `8 × 125 = 1000`. L2 the eight allowed endings: 000 125 250 375 500 625 750 875.
  L3 `7 → 50` (ending 050) ✗, `18 → 325` ✗. L4 `32 → 1025` (025) ✗. L5 `43 → 1850` (850) ✗.
- **sol1-answer**: L0 arcs 7 → 32 → 57 drawn, `57 → 3250`. L1 ending 250 lights up in the list, `3250 = 26 × 125`. L2 chip "57 · C", chime at the end.
- **sol2-seven**: L0 a long fading row of jumps "how many?". L1 `n = 7 + 25k`, tag "k = number of jumps". L2 `n^2 + 1 = 50 + 350k + 625k^2`.
  L3 `625 = 5 × 125`, the last term fades to grey (faded, NOT struck out). L4 `50 + 350k = 25(2 + 14k)`. L5 `125 = 25 × 5`, "2 + 14k must be a multiple of 5".
  L6 table k = 0, 1, 2 → 2, 16, 30 as spoken; 30 green. L7 `7 + 2 × 25 = 57`.
- **sol2-eighteen**: L0 `n = 18 + 25k`, `325 + 900k + 625k^2` (last term grey). L1 `325 + 900k = 25(13 + 36k)`. L2 table 0, 1, 2 → 13, 49, 85; 85 green.
  L3 `18 + 2 × 25 = 68`, both arc chains on the jump line, 57 ringed "smaller". L4 note card "long list? count the jumps".
- **traps**: one card per choice with ladder pips 5 / 25 / 125.
  L0 A: `7^2 + 1 = 50`, pips ✓ ✓ ✗. L1–L2 B: `18 + 25 = 43`, `1850 = 74 × 25`, pips ✓ ✓ ✗. L3 D: `68^2 + 1 = 4625 = 37 × 125`, pips ✓ ✓ ✓, tag "57 is smaller".
  L4–L5 E: `125 - 7 = 118`, `(125 - 7)^2 = 125(125 - 14) + 7^2`, then `118^2 + 1 = 13,925 = 557 × 25`, pips ✓ ✓ ✗.
- **variant**: L0 card "smallest positive n with n² + 1 divisible by 289". L1 `289 = 17 × 17`, a two-rung ladder 17, 289. **try2**: the card, countdown.
- **variant-answer**: L0 `4^2 + 1 = 17`, `13^2 + 1 = 170 = 10 × 17`. L1 chips 4, 13, 21, 30. L2 rows `17 = 17 × 1`, `170 = 17 × 10`, `442 = 17 × 26`, `901 = 17 × 53`, all ✗ on rung 289.
  L3 `4 + 2 × 17 = 38`, `38^2 + 1 = 1445 = 17 × 85`, `85 = 5 × 17` ✓. L4 chip "n = 38", chime at the end.
- **recap**: L0 ladder icon + "small power first → jump by it → big power". L1 `<SignOff text="Keep that pencil moving!" />`.

## Traps in one line each
A 7: stopped at 25 · B 43: one jump from 18, then stopped · D 68: passes, but only the 18 list was used · E 118: 125 − 7, and 7 fails.

## Thumb
Chip "AMC 10 Practice", hook **"Which Square Works?"** ("Works?" red). Figure: a big card `n^2 + 1` over `= 125 × ?`, "?" in violet. No ladder, no 57, no choice row.

## As built (differences from the plan above)
- Jump line: axis y = 640 (not 560), arcs 110 px high, tick labels 0/25/50/75 under the axis; it appears from `sol1-twentyfive` L5, and again in `sol1-list` L0 (faded out at L1), `sol1-answer` L0–L1 and `sol2-eighteen` L3–L4.
- Ladder (x 1380, 5/25/125) is used in `sol1-five`, `sol1-twentyfive`, `sol1-list`, `sol1-answer`; `sol2-*` and the traps use rung boxes / plain layouts.
- `sol1-list` L3–L5: rows `7^2+1=50` → ending 050 ✗ etc. replace the jump line; `sol1-answer` L2 clears the jump line before the chip "57 · C" and the choice row (chip and chime at the end of L2).
- `sol2-eighteen` L3 clears the algebra and shows both arc chains with 57 ringed "57 is smaller"; L4 note card on top.
- Traps: one block per choice (A, B, D, E) with rung boxes 5 / 25 / 125 as pips. Variant: two rungs 17 / 289; `variant-answer` L2 shows `n^2+1` and `= 17 × q` under each chip.

## Changed in review
- `asked` and `try1` also show the choices and the "÷ 125" figure; the "a | b" notation is written in words everywhere.
- Number line: only 0 and 75 are labelled ticks. `sol1-list`: "8 × 125 = 1000" sits above the ladder.
