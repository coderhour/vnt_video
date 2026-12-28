# Build brief: 2026-12-28-hundred-floors-over-101

Question `amc_practice_amc10_algebra_template:c2-052` (level 4). Answer **C = 3300** (index 2). Variant (round down k²/37 for k = 1..18, add) answer **48**.
Parent (TWIN, same sum): `2026-12-15-squares-over-101`. Copy its Composition.tsx and change only what is listed under "Differs".
`narration.json` (53 lines) and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860,
maths >= 48 px, `\dfrac` only, rows end before x ~ 1880. Badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card
visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "What is \[\left\lfloor\frac{1^2}{101}\right\rfloor+\left\lfloor\frac{2^2}{101}\right\rfloor+\left\lfloor\frac{3^2}{101}\right\rfloor+\cdots+\left\lfloor\frac{100^2}{101}\right\rfloor?\] (Here \(\lfloor y\rfloor\) is the greatest integer less than or equal to \(y\).)"
Choices: A \(3250\), B \(3299\), C \(3300\), D \(3325\), E \(3350\).

## Differs from the parent
- Prompt: shows the 3² term, uses y (parent: x), "less than or equal to" wording. Level 4, not 5.
- Choices: the answer is **C** (parent D). 3250 is now **A** (parent B). 3200 and 3283 are gone; 3299 and 3325 are new. E is still 3350.
- intro (no Uma, no stopwatch), question L3-L5, sol1-answer L2, traps, variant, variant-answer, recap, Thumb.
- Unchanged: asked, try1, sol1-split, sol1-squares, sol1-mirror, sol1-partners, sol1-answer L0-L1, sol2-parts, try2.

## Not on screen too early
- 3300 or a tick on C: not before sol1-answer L2 (3300 does appear as a plain choice). 5050 not before sol1-partners L8, 2525 and 25 pairs not before L7.
- Before try1: no remainders, no 10² = 101 - 1 trick, no 101 x 3350, and no "50 lost" (the intro asks "how much gets lost?", sol2-parts L2 answers it).
- Variant: 9 pairs not before variant-answer L1, 2109 and 57 not before L2, 48 not before L4 (L3 shows `57 - 9 = ?`).
- 51 pairs only on trap card B.

## Scenes
- **intro**: L0 the sum `1²/101 + 2²/101 + ... + 100²/101`, each fraction in floor brackets, tag "100 fractions"; small amber crumbs drop off the fractions into a tray marked `?`. No count, no total.
- **question**: L0 full prompt card and the A-E row slide in together. L1 highlight `⌊1²/101⌋`. L2 highlight `2²`, `3²`, `100²`, then the plus signs. L3 chips A 3250, B 3299. L4 chips C 3300, D 3325. L5 chip E 3350 (same neutral colour for all).
- **asked**: L0 "⌊ ⌋ = round down". L1 `50²/101`, number line 24 to 25 with a dot at 24.75 (2500/101 = 24.752; no decimal label). L2 `⌊50²/101⌋ = 24`, choice row pulses.
- **sol1-split**: L0 pill "rounding down = throwing away a remainder". L1 `30² = 900`, `900 = 8 x 101 + 92`, strip. L2 `(900 - 92) / 101 = 8`. L3 plan row `sum = (all the squares - all the remainders) / 101`.
- **sol1-squares**: L0 `1² + 2² + ... + 100² = (100 x 101 x 201) / 6`. L1 `= 338350`, `338350 = 101 x 3350`.
- **sol1-mirror**: L0 tiles 1 to 100, arcs 1-100 and 2-99. L1 `(101 - k)² - k² = 101 x (101 - 2k)`. L2 tiles 51 to 100 fade, "x 2".
- **sol1-partners**: L0 `10² = 100 = 101 - 1`. L1 table rows 1 -> 1 and 10 -> 100, `1 + 100 = 101`. L2 rows 2 -> 4 and 20 -> 400 -> 97, `4 + 97 = 101`. L3 `(10k)² = 100 x k²`. L4 `= 101 x k² - k²`, "the two remainders add to 101".
  L5 7 -> 70 -> 31 with label `101 - 70`. L6 12 -> 120 -> 19 with label `120 - 101`. L7 25 arcs on tiles 1 to 50, `25 x 101 = 2525`. L8 `2525 x 2 = 5050`.
- **sol1-answer**: L0 `(338350 - 5050) / 101`. L1 `= 333300 / 101`. L2 `= 3300`, **C** green with a tick.
- **sol2-parts**: L0 `1²/101 + ... + 100²/101 = 3350` (no floor brackets). L1 strip `k²/101 = whole part + r/101`, r/101 amber, "dropped". L2 `r/101 + (101 - r)/101 = 1`, "100 parts -> 50 pairs -> lose 50" (the last two start on "lose"). L3 `3350 - 50 = 3300`. L4 "average leftover = 1/2".
- **traps** (red cards): L0 E `338350 / 101 = 3350`, "no rounding down". L1 D chip 3325, "forgot x 2". L2 `(338350 - 2525) / 101 = 3325`. L3 A `(338350 - 2 x 5050) / 101 = 3250`. L4 A also `3350 - 100 = 3250`, note "each term loses less than 1".
  L5 B chip 3299. L6 `(338350 - 51 x 101) / 101 = 3299` and "100 remainders = 50 pairs".
- **variant**: L0 card `⌊1²/37⌋ + ⌊2²/37⌋ + ... + ⌊18²/37⌋ = ?`, no choices. **try2**: same card.
- **variant-answer**: L0 `6² = 36 = 37 - 1`, "x 6 = partner". L1 tiles 1 to 18 with 9 arcs, `9 x 37`; tiles 19 to 36 as a faint outline marked "not in this sum". L2 `1² + ... + 18² = 2109 = 57 x 37`. L3 `57 - 9 = ?`. L4 `= 48` green.
- **recap**: L0 strip with the amber part, two amber parts join to one full bar labelled "divisor" (words only, no numbers). L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep exploring!" />`.

## Figure coordinates (checked)
- Remainder strip for 900: x 160 to 1760 (1600 px) = 900, so the 8 x 101 part is 160 to 1596 and the 92 part 1596 to 1760 (true to scale).
- Number line in asked: 24 at x 560, 25 at x 1360, dot at x 1162.
- Tiles 1 to 50: x = 160 + 32.65 (k - 1), dots with labels only on tiles in use. Partner of k: 10k, minus 101s, then the mirror if past 50.
- Variant tiles 1 to 18: x = 180 + 90 (k - 1). Arcs: 1-6, 2-12, 3-18, 4-13, 5-7, 8-11, 9-17, 10-14, 15-16.

## Traps in one line each
A 3250: remainders taken away twice, or 1 off every term · B 3299: 51 pairs instead of 50 · D 3325: only the remainders from 1 to 50 (2525), not doubled · E 3350: never rounds down.

## Thumb
Chip "AMC 10 Practice", hook **"What Gets Lost?"** ("Lost?" red). Figure: `⌊1²/101⌋ + ⌊2²/101⌋ + ... + ⌊100²/101⌋` big, amber crumbs falling from the fractions.
No 3300, 3350, 50 or choice row, no 10² trick. Title: "100 Floor Fractions: Can You Find the Sum? | AMC 10 Algebra" (59 characters; shares no key word with the hook).

## As built (2026-12-28)
Composition copied from the parent and edited per "Differs". Variant answer: tiles 1 to 18 at y 480 with 9 arcs, one dashed bar "tiles 19 to 36: not in this sum" (not 18 more tiles: no room), rows `9 x 37`, `1^2+...+18^2 = 2109`, `2109 = 57 x 37`, `57 - 9 = ?` then `= 48` (no badge). Recap: two amber blocks (remainder, partner) join into one bar labelled "divisor". Intro: 26 amber crumbs fall into a tray marked "?". Thumb: "What Gets Lost?", sum + crumbs.
