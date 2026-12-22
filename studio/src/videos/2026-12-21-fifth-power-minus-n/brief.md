# Brief: 2026-12-21-fifth-power-minus-n

Question `amc_practice_amc10_number_theory_template:c2-065` (AMC 10, level 5): smallest integer n > 1 with n⁵ − n divisible by
51870 = 2·3·5·7·13·19. Choices A 20, B 57, C 77, D 190, E 209. Answer **57 (B)** (bank correct_index 1, brute-force verified).
Variant: 7410 = 2·3·5·13·19 → **18** (trap 38). `verify.py` asserts every number below. 59 lines, `caption_digits: true`.
Hook pattern: **trap-first** (assigned): "77 passes every test. It's still the wrong answer." (77, 190, 209 all really work; 57 is smallest.)
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.
Title: "n⁵−n Divisible by 51870: Smallest n? | AMC 10 Number Theory". **Thumb hook: "Think It's 77?"** (77 in red).

Related sibling (not a duplicate, but don't copy its look): `2026-12-21-square-plus-one-1105` (n²+1 by 1105) uses a "test
machine with prime gates". This video must look different: its figure is the **four-piece strip** + **prime badge row**.

Line refs = scene id + 0-based line index (`at(scene, i, t)`). No bank figure; pure number theory.

## Recurring figure
- **Expression card** (top, y ≈ 140–230): KaTeX `n^5 - n` "divisible by" `51870 = 2\cdot3\cdot5\cdot7\cdot13\cdot19`.
- **Four-piece strip**: four rounded boxes side by side, `(n-1)` `n` `(n+1)` `(n^2+1)`, primary `#0cc281` outline, ~260 px wide each,
  x ≈ 260–1660, y ≈ 300–420. When filled with a number, each box shows the number big (≥ 56 px) and its factorisation small (≥ 48 px) under it.
- **Prime badge row**: six circles 2 3 5 7 13 19 (≥ 56 px digits), y ≈ 520. Grey = not yet; green `#21c45d` ✓ = found a home
  (a small arrow from the badge to the box that holds it); red `#ef4343` ✗ = homeless.
- **Remainder panel** (built in sol1, reused in search/traps/variant): three rows, left-aligned at x ≈ 1150, y ≈ 560–800:
  `7:  0, 1, 6` · `13: 0, 1, 12, 5, 8` (5 and 8 in secondary purple `#7b61ff`, labelled "bonus") · `19: 0, 1, 18`.

## Global rules
- Never highlight 57 as passing before `sol1-search` 4; the answer chip "57 · B" + chime lands at the END of `sol1-answer` 0.
  57 may appear before that only in the choice row and as a plain grey chip in the walk (`sol1-search` 3).
- In `sol1-nineteen` never list the multiples of 19 (19, 38, 57, 76): it would flash 57. Mark each table value with a small grey "÷19 ✗" instead.
- 3250 = 13 × 250 and the 57 piece factorisations appear only in `sol2`.
- Variant: never show 18 (as a number to test) or 38 before `variant-answer` 0 / 3. Not in `variant` or `try2`. (The "18" inside the
  19-row `0, 1, 18` of the remainder panel is fine, but keep the panel hidden during `variant`/`try2`.)
- Math ≥ 48 px, rows end before x ≈ 1880, stage above y ≈ 860. Write `n^5 - n` everywhere (never `n^5-1`).

## Scenes
**intro** (≤ 8 s; figure from frame 0)
- Frame 0: expression card + four-piece strip filled with n = 77: `76 = 4·19`, `77 = 7·11`, `78 = 6·13`, `5930 = 10·593`;
  all six prime badges tick green one by one during L0 (2→78, 3→78, 5→5930, 7→77, 13→78, 19→76).
- End of L0: a red stamp "NOT the answer" across the 77 chip.
- L1: a number line 0–80 under the strip, 77 marked; a "?" chip slides in to the LEFT of 77 (no number on it).

**question**
- L0–L1: full question card (KaTeX): "What is the smallest integer n > 1 such that n⁵ − n is divisible by 51870?" Up by ~8 s.
- L2: `51870 = 2 × 3 × 5 × 7 × 13 × 19`, the six primes pop into the prime badge row (grey).
- L3: choice row (Choices): A 20, B 57, C 77, D 190, E 209.  L4: name line, no new visual.

**asked**
- L0: Mark-sweep "n⁵ − n" and "divisible by 51870"; the six badges pulse. L1: small row `1^5 - 1 = 0` greyed with "skip: n > 1";
  Mark "smallest".

**try1** pause: PauseCard, `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-factor** (chapter "Solution 1: one prime at a time")
- L0: `n^5 - n`. L1: `= n(n^4 - 1)` (the n travels out front).
- L2: two rows, in-between step shown: `n^4 - 1 = (n^2 - 1)(n^2 + 1)` then `n^2 - 1 = (n - 1)(n + 1)`; the four-piece strip assembles:
  `(n-1) · n · (n+1) · (n^2+1)`.
- L3: prime badges appear under the strip; caption-side note "each prime → at least one box".

**sol1-free**
- L0: first three boxes bracketed "3 in a row"; badges 2 and 3 turn green with arrows to the bracket.
- L1: last-digit table, 10 columns: n ends in 0 1 2 3 4 5 6 7 8 9 / n² ends in 0 1 4 9 6 5 6 9 4 1; circle columns 2, 3, 7, 8 (squares 4, 9).
- L2: under the circled columns: `n^2 + 1` ends in 5 or 0 → arrow to the `(n²+1)` box; badge 5 green.
- L3: the other columns: 0, 5 → `n`; 1, 6 → `n − 1`; 4, 9 → `n + 1` (three small tags, colour-matched to the boxes).
  End: badges 2, 3, 5 green with a "free" label; 7, 13, 19 still grey.

**sol1-seven**
- L0: badge 7 lit. `n = 7q + r` (r = remainder, 0 to 6).
- L1: `n^2 = 7(7q^2 + 2qr) + r^2`: the 7(…) part fades grey, `r^2` glows; tag "only r matters".
- L2: the **r table** builds column by column as spoken: r = 0…6 on top, r² + 1 = 1, 2, 5, 10, 17, 26, 37 below
  (table x ≈ 200–1700, 13 column slots ~115 px apart, y ≈ 600–760; leave slots 7–12 empty for now).
- L3: each value gets a small grey "÷7 ✗"; the `(n²+1)` box gets a red ✗ for 7.
- L4: arrows from badge 7 to `(n−1)`, `n`, `(n+1)`; remainder panel row 1 appears: `7: 0, 1, 6` (6 = "−1").

**sol1-thirteen**
- L0: badge 13 lit. Table extends to r = 12: 50, 65, 82, 101, 122, 145 join. 26 (r = 5) turns green with `26 = 2 × 13`.
- L1: 65 (r = 8) turns green with `65 = 5 × 13`; a curved arrow 5 ↔ 8 labelled "13 − 5"; row `(13 - r)^2 = 13(13 - 2r) + r^2`.
- L2: remainder panel row 2: `13: 0, 1, 12` + purple `5, 8` with a "bonus" tag.

**sol1-nineteen**
- L0: badge 19 lit. Row `(19 - r)^2 = 19(19 - 2r) + r^2`; bracket over r = 10…18 "same as 9…1" (show 10↔9 and 18↔1 example arrows), so only
  table columns r = 0…9 (values up to 82) stay lit, 10–12 dim.
- L1: each of the ten values gets "÷19 ✗" (do NOT list 19, 38, 57, 76). L2: remainder panel row 3: `19: 0, 1, 18`.

**sol1-search**
- L0: table fades; the remainder panel moves to the right (x ≈ 1300+). Left: three chip rows ("stops" on the 19 list).
- L1: chips 18 19 20 | 37 38 39 (two groups of three, labels "19 − 1, 19, 19 + 1" and "38 − 1, 38, 38 + 1" small under them).
- L2: under each chip its remainder ÷7: 4 5 6 2 3 4 (`18 = 2·7 + 4`, … tiny); 18, 19, 37, 38, 39 red ✗; 20 green for 7 (6 is on 7's list).
- L3: 20 ÷ 13 → 7, red ✗ (`20 = 13 + 7`). New group chips 56 57 58 (grey).
- L4: 56: ÷7 → 0 ✓, ÷13 → 4 ✗ (`56 = 4·13 + 4`). 57: ÷7 → 1 ✓, ÷13 → 5 ✓ (the purple bonus 5 flashes in the panel), ÷19 → 0 ✓. 57 chip goes green.

**sol1-answer**
- L0: Answer chip "57 · B", chime at END of line; choice B highlighted. Optional: all six badges green once more.

**sol2** (chapter "Solution 2: test the choices")
- L0: choice row, arrow at A ("smallest first").
- L1: four-piece strip filled for n = 20: 19, 20, 21, 401 (factorisations: `19`, `2^2·5`, `3·7`, `401`).
- L2: badges 2, 3, 5, 7, 19 go green with arrows; 13 goes red; side row `401 = 13·30 + 11`. Choice A crossed out.
- L3: strip refilled for n = 57: 56, 57, 58, 3250.
- L4: `56 = 7·8`, `57 = 3·19`, `58 = 2·29`; badges 7, 3, 19, 2 green.
- L5: `3250 = 13 × 250`, `250 = 2·5^3`; badges 13 and 5 green. All six green → "57 ✓".
- L6: two badges "Solution 1: 57" "Solution 2: 57" + a small note "choices given → test them; no choices → Solution 1".

**traps** (chapter "Common traps"): one red trap card per wrong choice, each with the six mini badges:
- L0: **A 20**: badges 2 3 5 7 19 ✓, 13 ✗ (`401 = 13·30 + 11`). Label "forgot 13".
- L1–L2: **C 77**: all six ✓ (`76 = 4·19`, `77 = 7·11`, `78 = 6·13`) with a tag "works, but 77 > 57". L2: panel row 13 with
  5, 8 struck out → "first fit: 77" (77 ÷ 13 → 12, ÷7 → 0, ÷19 → 1).
- L3–L4: **D 190**: all six ✓, "works, but 190 > 57". L4: extra row in red dashed box `5: 0, 1, 4` (not needed); `57 ÷ 5 → 2` ✗ shown struck
  by that rule; label "5 was free".
- L5: **E 209**: all six ✓; `209 = 11·19`; tag "both slips: no 5, 8 and an extra rule on 5".
- L6: number line 0–220 with 57 (green), 77, 190, 209 (orange "works, too big"), 20 (red, fails). SMALLEST in caps above 57.

**variant** (chapter "Your turn: a variant")
- L0: card: "Smallest n > 1 with n⁵ − n divisible by 7410?" L1: `7410 = 2 × 3 × 5 × 13 × 19`; five badges (no 7; a greyed-out 7 struck).
**try2** pause: PauseCard, `<Countdown seconds={5}>`, variant card visible. No 18, no 38.

**variant-answer** (chapter "The variant: the answer")
- L0: badges 2 3 5 "free" green; 19 list chips start: 18 (first, `18 = 19 − 1`).
- L1: `18 = 13 + 5`: remainder 5 → purple bonus flash; 18 green.
- L2: four-piece strip: 17, 18, 19, 325 with `325 = 25 × 13`; badges 2 (18), 3 (18), 5 (325), 13 (325), 19 (19) green.
- L3: answer chip "18" + chime at END of line; small grey side note "without 5, 8: 38" (`38 = 2·19`, 38 ÷ 13 → 12).

**recap** (chapter "Recap")
- L0: summary card: "Factor into primes → find each prime's remainder list". L1: "Watch for bonus remainders (13: 5 and 8)",
  "Walk the most spread-out list". L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook at 96 px: "Think It's **77**?" (77 in red). Not repeating title words (title has n⁵−n, 51870, Smallest n).
- Figure: the four-piece strip `(n−1) · n · (n+1) · (n²+1)` big across the middle, with the six prime badges 2 3 5 7 13 19 under it
  (grey, 13 highlighted purple with a "?"). No 57, no choice row, no captions.
