# Build brief: 2026-12-28-half-third-sixth-rounded-down

Question `amc_practice_amc10_number_theory_template:c4-121` (level 5). Answer **C = 667** (index 2). Variant (two floors, k from 1 to 100) answer **80**.
Parent: `2026-11-07-floor-sum-values`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses `<Countdown seconds={5}>` with the question visible,
chime at the END of the reveal line and of variant-answer L4. The bank has no figure.

Prompt (verbatim): "For how many integers \(k\) with \(1\le k\le1000\) is there a positive integer \(n\) with \(\left\lfloor\frac n2\right\rfloor+\left\lfloor\frac n3\right\rfloor+\left\lfloor\frac n6\right\rfloor=k\)? (Here \(\lfloor x\rfloor\) is the greatest integer not more than \(x\).)"
Choices: A \(500\), B \(664\), C \(667\), D \(833\), E \(1000\).

## What differs from the parent (do not copy these over)
- Input is a positive INTEGER n and the floors are n/2, n/3, n/6. The parent has a real x and x, 2x, 3x. No x axis, no ticks at 1/3, 1/2, 2/3, no hollow or filled dots.
- The parent's `n` is the total; here **k is the total and n is the input**. Label every total "k".
- Letters: 667 is C here (A in the parent). The parent's 668, 670, 750 and 834 are not choices here and never appear.
- Solution 1 is a table plus rows of six; solution 2 is the jumps plus counting skips (the parent has them the other way round). Every trap except the last-row idea is new. The variant is new (parent: 4x, answer 57).
- `rows` and `skips` reuse parent lines word for word, so its grid and block strip can be adapted.

Colours: floor(n/2) purple `#7b61ff`, floor(n/3) green `#0cc281`, floor(n/6) grey `#8a8a8a`, total k dark `#333333`; skipped red `#ef4343`; can-make `#21c45d`. Use `\dfrac`.

## Not on screen too early
- 667 (outside the choice row) not before `reveal`, landing after the pause. 664 as a result not before rows L2. No running "made so far" counter.
- In `intro` and `asked`: no hint that totals get skipped. No table, no remainders.
- 333 not before skips L4. The can / can't colours of the remainders not before table L3 (4, 5) and repeat L4 (the full strip).
- Variant: 80 not before variant-answer L4, after the pause; "rows of 5" not before L3.

## Scenes
- **intro**: a bar of width 1200 (x 360 to 1560) cut into `\dfrac12` (600), `\dfrac13` (400), `\dfrac16` (200), exactly to scale. L0 the pieces slide together to fill the bar, "= 1". L1 a "round down" arrow over each piece; no result.
- **question**: full prompt card from frame 0. L0 the three floors light up as read. L1 `= k` and `1 ≤ k ≤ 1000` light up. L2 choice row A to E.
- **asked**: L0 Vantee name line, prompt formula stays. L1 definition card "floor ⌊ ⌋ = round DOWN". L2 `\left\lfloor\dfrac72\right\rfloor=3` and `\lfloor5\rfloor=5`. L3 `n = 7`: `3 + 2 + 1 = 6` under the three floors (3.5, 2.33…, 1.16… not shown). L4 tag "k = 6 can be made"; "count k, not n".
- **try1**: pause card with prompt and choices.
- **table**: columns n = 1 to 6, rows floor(n/2): 0 1 1 2 2 3 · floor(n/3): 0 0 1 1 1 2 · floor(n/6): 0 0 0 0 0 1 · total k: 0 1 2 3 3 6. L0 empty grid with the n row. L1 columns 1 to 3. L2 column 4 (`2 + 1 + 0 = 3`), then 5. L3 column 6 (`3 + 2 + 1 = 6`), then a k strip 0 to 6 with 4 and 5 red "skipped".
- **repeat**: L0 `n → n + 6`. L1 `+3`, `+2`, `+1` under the floors (`\dfrac62=3`, `\dfrac63=2`, `\dfrac66=1`). L2 `3 + 2 + 1 = 6`, "total + 6". L3 the k strip runs on: 6, 7, 8, 9 green, 10 and 11 red, 12 green. L4 remainder strip "÷ 6": 0 1 2 3 green, 4 5 red.
- **rows**: 6-column grid of k. L0 rows 1-6, 7-12, 13-18; columns 1, 2, 3 and 6 green, 4 and 5 red, tag "4 yes, 2 no". L1 dots, row 991-996, `6 × 166 = 996`. L2 `166 × 4 = 664`. L3 short row 997, 998, 999, 1000, neutral. L4 the first three green (remainders 1, 2, 3), 1000 red (remainder 4).
- **reveal**: `664 + 3 = ` then `667`, badge "C · 667".
- **jumps**: three lanes (÷2, ÷3, ÷6) over n = 1 to 6, a walker on n, k readout on the right. L0 lanes and walker. L1 "+1" marks in lane ÷2 at 2, 4, 6. L2 lane ÷3 at 3, 6; lane ÷6 at 6. L3 walker goes 1 to 5: k reads 0, 1, 2, 3, 3. L4 at 6 all three marks flash. L5 k strip: arrow 3 to 6 "+3", 4 and 5 red.
- **skips**: L0 `1000 = 6 × 166 + 4`. L1 block strip 1-6, 7-12, …, 991-996, "166 blocks", remainder-4 cells red (4, 10, …, 994). L2 1000 joins in red, `166 + 1 = 167`. L3 remainder-5 cells red (5, 11, …, 995), `166`. L4 `167 + 166 = 333`. L5 `1000 − 333 = 667`. L6 chip "fewer skipped than made? count the skips", `333 < 667`.
- **traps**: one red card per line. L1 A `167 + 167 + 166 = 500` (remainders 1, 2 and 0 only). L2 B `166 × 4 = 664`, 997 to 999 left out. L3 D `1000 − 167 = 833`, remainder 5 wrongly kept. L4 E `\dfrac n2+\dfrac n3+\dfrac n6=n`, so every k. L5 habit card.
- **variant** / **try2**: `\lfloor n/2\rfloor+\lfloor n/3\rfloor=k`, `1 ≤ k ≤ 100`. No choices.
- **variant-answer**: L0 table n = 1 to 5, k: 0 1 2 3 3. L1 column 6, `3 + 2 = 5`, k = 4 red. L2 `+3 + 2 = +5`. L3 rows of five 1-5, 6-10, 11-15: column 4 red (4, 9, 14), the rest green. L4 `100 = 5 × 20`, `20 × 4 = ` then `80`.
- **recap**: L0 the k strip with the +3 arrow from 3 to 6. L1 the ÷ 6 strip. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 500: missed that remainder 3 works · B 664: dropped 997 to 1000 · D 833: skipped remainder 4 only · E 1000: no rounding, so the total is n.

## Thumb
Chip "AMC 10 Practice", hook **"Half, Third, Sixth"** ("Sixth" red). Figure: the intro bar cut 600 / 400 / 200 with a round-down arrow on each piece and "k = ?". No table, no remainders, no 667.
Picked over title "Which Numbers Get Skipped?" because that one rules out choice E (1000).

## As built
Layout notes: table row labels are inline `\lfloor n/2\rfloor` (dfrac rows collided); asked/pause cards omit the "(Here ⌊x⌋ …)" note (question card keeps it); the skips diagram fades at L5 so `1000 − 333 = 667` stands alone, L6 adds the chip and `333 < 667`; narration L reworded: jumps L0 "Let the input walk", variant-answer L2 "Add six to the input".

Review: intro lines shortened (7.8 s); choices are on screen from the start of `question`; skips counts are labelled "remainder 4:" / "remainder 5:".
