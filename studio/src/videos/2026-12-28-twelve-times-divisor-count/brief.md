# Build brief: 2026-12-28-twelve-times-divisor-count

Question `amc_practice_amc10_mock_test_template:c1-535` (AMC 10, level 4). Answer **D = 240** (index 3). Variant (ten times its factor count) answer **180**.
Parent: `2026-11-18-twelve-times-factors` (`Composition.tsx` + `parts.tsx`: copy both). `narration.json` and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene, same as `at()`). 1920x1080, stage above y ~ 860. Badge "AMC 10-style · Level 4". No figure in the bank.

Prompt (verbatim): "Exactly one positive integer \(n\) equals \(12\) times the number of its positive divisors. What is \(n\)?"
Choices: A \(144\), B \(192\), C \(216\), D \(240\), E \(288\).

## What differs from the parent (replace every one)
- Badge / chip AMC 10, not AMC 8. Card text: "positive integer", "positive divisors". Choice **B is 192** (needs 16, has 14), not 180 (needs 15, has 18).
- `asked` L0 says divisor = factor. After it the voice and labels say "factor".
- `sol1-target` has 4 lines (the parent's long L2 is split in two). `sol2` has 11 lines (parent 10): the parent's L0-L1 are now L0-L2, so every later line is +1.
- New scene **sol3** (ceiling, no choices). New trap B. Traps: 9 lines, other timing, no habit card.
- Variant is TEN times, choices 120, 160, 180, 200, 240 (parent: nine times, 72, 81, 108, 144, 162). Sign-off "Keep exploring!".
- The parent has labels of 34-46 px: raise all to >= 48 px (KaTeX rows >= 56 px).

## Not on screen too early
- No D badge, no "20 factors", no tick on 240 before sol1-pairs L6 (count) / L7 (answer). `sol1-target` shows only "240 needs 20" with a plain outline "test first", not green.
- A wrong choice's real count (15, 14, 16, 18) not before its line in sol2 L6-L9.
- 576 not before sol3 L4, 48 not before sol3 L5.
- Variant: no factor counts before variant-answer L1; 18 as a count and a tick on 180 not before L5.
- Each pair, tile and product appears when it is said. Chimes at the END of sol1-pairs L7 and variant-answer L5.

## Shared figures
- Colours: green = match, violet = target, red = wrong. Prime tiles: 2 blue, 3 amber, 5 pink.
- **Target table** (`TargetTable`): columns choice | needs (n / 12) | has. Big and centred in sol1-target, then small top right (x 1400-1860, y 110-450).
- **Pair ladder** (`Ladder`, x0 150, dx 120, y 340 and 520, r 48): small partners 1 2 3 4 5 6 8 10 12 15 on top, big partners 240 120 80 60 48 40 30 24 20 16 below,
  one link per pair. Columns are evenly spaced: it is a list, not a number line.

## Scenes
- **intro**: L0 big 12 from frame 0, six unlabelled dots around it, "6 factors", `12 = 2 x 6`. No 240, no choices.
- **question**: full card and five choice chips by frame 240. L1 marks "Exactly one" and "12 times the number of its positive divisors". L2-L3 pulse the chips as read.
- **asked** (card and choices on top): L0 "divisor = factor: divides n, no remainder", chips `1` and `n` "always". L1 `n = 12 x (number of factors)` becomes `n / 12 = number of factors`, tag "target" on `n / 12`.
- **try1**: card, choices, `Countdown seconds={5}`.
- **sol1-target**: L0 table with the five choices, header "/ 12". L1 144 -> 12, 192 -> 16, 216 -> 18. L2 240 -> 20, 288 -> 24. L3 outline on 240 "test first"; table shrinks to the corner.
- **sol1-pairs**: L0 1-240, 2-120, 3-80, 4-60. L1 5-48, 6-40, 8-30, 10-24. L2 12-20, 15-16. L3 crossed chips 7, 9, 11, 13, 14 above their gaps on the top row
  (7 between 6 and 8, 9 between 8 and 10, 11 between 10 and 12, 13 and 14 between 12 and 15), "remainder". L4 stop bar after 15, `16 x 16 = 256 > 240`. L5 bottom row glows, "above 15: already paired".
  L6 links flash, `10 pairs x 2 = 20 factors`, table row 240 "has 20" green. L7 `12 x 20 = 240`, "exactly one works", badge **D: 240**.
- **sol2**: L0 title chip "the factor recipe", `240 =` tiles 2 2 2 2 3 5. L1 brackets "4 twos", then the 3 and the 5. L2 stacks of 0, 1, 2, 3, 4 blue tiles, "5 options".
  L3 the 3 out / in "2 options", the 5 out / in "2 options". L4 `5 x 2 x 2 = 20`, "same as our pairs". L5 recipe card "add 1 to how many times each prime appears, then multiply" (stays).
  L6-L9 one row each, the table's "has" column fills: L6 144 = 2 2 2 2 3 3, `5 x 3 = 15`, not 12. L7 192 = 2 2 2 2 2 2 3, `7 x 2 = 14`, not 16.
  L8 216 = 2 2 2 3 3 3, `4 x 4 = 16`, not 18. L9 288 = 2 2 2 2 2 3 3, `6 x 3 = 18`, not 24. L10 240 ticked, chip "big numbers, or many to test".
- **sol3** (new; table and choices gone): L0 the choice chips fade out, a horizontal "size of n" arrow with a red dashed bar at its right end labelled "ceiling: ?".
  L1 link `a — b`, `a x b = n`; "both above √n" -> `a x b > n` struck in red; then `smaller partner <= √n` (write "√n = square root of n" once).
  L2 `pairs <= √n`, then `factors <= 2√n`. L3 `n = 12 x factors <= 12 x 2√n = 24√n`. L4 `n = √n x √n`; divide both sides by √n: `√n <= 24`, then `n <= 576`; the bar's label becomes 576.
  L5 `576 / 12 = 48`; a 12 x 4 grid of 48 small unnumbered cells for 12, 24, 36, ... 576 in reading order; cell 20 (row 2, column 8) turns green with label 240. The other cells turn grey.
- **traps** (one red card each): L0 card A: "used 12 as the count", `12 x 12 = 144`.
  L1 card B: the five stacks 0-4 of twos, stack 0 crossed out "forgot zero twos". L2 "4 options, not 5", `4 x 2 x 2 = 16`. L3 `12 x 16 = 192`; tile row 3 5 = 15 with "no twos, still a factor".
  L4 card C: ladder with 15-16 crossed "missed". L5 `9 pairs -> 18 factors`, `12 x 18 = 216`.
  L6 card E: ladder, stop bar after 15 crossed out, violet stop at 20. L7 red 16 and 20 join the top row, linked back to 15-16 and 12-20, "already counted".
  L8 `10 + 2 = 12 pairs`, `24 factors`, `12 x 24 = 288`. Strike the wrong idea, never the true products.
- **variant**: L0 card "Exactly one positive integer equals **10** times its number of factors. Which one?" L1 chips 120, 160, 180, 200, 240 as read (no letters). **try2**: card, chips, countdown 5.
- **variant-answer** (same table, header "/ 10"): L0 needs 12, 16, 18, 20, 24. L1 120 = 2 2 2 3 5, `4 x 2 x 2 = 16`, not 12. L2 160 = 2 2 2 2 2 5, `6 x 2 = 12`, not 16.
  L3 200 = 2 2 2 5 5, `4 x 3 = 12`, not 20. L4 240 "has 20", not 24; then tiles 180 = 2 2 3 3 5, no count yet. L5 `3 x 3 x 2 = 18`, needs 18, tick, **180**.
- **recap**: L0 `n / 12 = number of factors`, "target". L1 recipe card. L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 144: used 12 as the count · B 192: forgot "zero twos", `4 x 2 x 2 = 16` · C 216: missed the pair 15 x 16 (18 factors) · E 288: listed past 15 up to 20 (24 factors).

## Thumb
Chip "AMC 10 Practice", hook **"Find the Match"** ("Match" red). Figure: a big `n` in a circle, a ladder of five blank "?" pairs, violet tag `n = 12 x how many?`.
No 240, no 20, no choice row. The title ("One Number Is 12 × Its Divisor Count") shares no key word with the hook.

## As built (deviations from the plan above)
- Reveals are keyed to `words.json` (`wf` helper in Composition.tsx). sol2 L0 tiles at "into primes"; stacks of twos in columns 0-4; the table sits top right (x 1380-1870) from sol1-pairs on.
- sol2 narration says "Same as before!" (label "same as before"); `asked` card/choices moved to y 130/320 (48 px). sol3 L1 link a-b sits at y 400-500; grid of 48 cells has a leader line to the green "240" tag.
- Traps: no habit card, no 16x15 / 20x12 products in card E (only the red 16 and 20 circles, arcs and "already counted").
- Badges: sol1-pairs "D: 240" at "choice D", variant-answer "180" at y 620; chimes at line ends.
- Review: recap L0 shortened to "The big idea: turn the rule into a target." (video was over 7:00). sol3 L1 marks `a x b > n` with a red cross "too big" (no strike); L2 adds "one pair per smaller partner",
  L4 shows `24 x 24 = 576`, L5 "1 box = 1 multiple of 12". Trap E ladder shows 12-20 and 15-16 numbered; its crossed stop bar leaves when 16 joins.
