# Builder brief: 2026-12-25-multiply-two-add-one

Question: `amc_practice_amc10_mixed_template:c1-254` (AMC 10-style, level 4)
Prompt: Let \(a_1 = 1\), \(a_2 = 2\), and \(a_n = a_{n-1} a_{n-2} + 1\) for \(n \ge 3\). How many of \(a_1, a_2, \ldots, a_{2026}\) are divisible by \(7\)?
Core trick: product-plus-one recurrence; keep only remainders mod 7, find the 5-long loop 1,2,3,0,1, count one hit per block.

Choices A 289 | B 338 | C 404 | D 405 | E 406. Answer **D, 405**. Variant (divisible by 5, first 100): **14**. `verify.py` asserts every number. 58 lines. L0 = first line of a scene.
Hook pattern: **surprise** (number 30 has 226,582 digits; the voice and screen say "over 200,000 digits"). Sign-off: "Keep that pencil moving!"
Not a duplicate, but related: `2026-12-15-divides-never-fraction`, `-five-or-thirteen`, `-when-89-divides` (other recurrences, other tricks).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py.

Title: "1, 2, 3, 7, 22, 155: Divisible by 7? | AMC 10 Sequences". **Thumb hook: "Too Big to Write?"**
It beat the runner-up (2) because it opens a question by itself, while 289 means nothing until you know the problem.
Pairs considered: (1) the chosen one; (2) same title + "Think It's 289?"; (3) "Multiply Two, Add One, 2,026 Times | AMC 10 Sequences" + "How Many 7s?" (reads as the digit 7);
(4) "The List That Explodes by Spot 30 | AMC 10 Sequences" + "Divisible by 7?"; (5) "Zero Wipes Out the Past | AMC 10 Remainders" + "What Repeats?" (gives the method away).

## Global rules
- Before `sol1-count` L3 never show 405 as an answer, a hit total, or a highlighted choice D. 405 as a number of BLOCKS (5 × 405 = 2025) appears from `sol1-count` L1. The plain choices row on the question card is fine.
- Before `sol1-idea` never show a remainder. Don't show the loop bracket, or the word "loop", before `sol1-loop` L6.
- Variant: never show 14, a remainder by 5, or the spot of the first hit before `variant-answer`. No live hit counter in any scene.
- One recurring visual, the SPOT STRIP: rounded tiles in a row, small grey spot number above (1, 2, 3…), value inside. Actual numbers = white tiles, remainders = light violet tiles, **hit (remainder 0) = green `#0cc281` tile with a check**. Same colours everywhere. "Hit" always means divisible by the divisor.
- Working row under the strip: `last × last + 1 = value`, with arcs from the two tiles used. When the value is 7 or more, show the reduction as its own step: `7 = 7 + 0 → remainder 0`. Never write `7 = 0`; write "remainder 0".
- Order of factors follows the voice. A sequence tile after spot 9 is never written out; use "…".
- Stage above y = 860; maths ≥ 48 px; `\dfrac` not needed. Check captions near 100 characters for a third line.

## Scenes
**intro** (from frame 0): strip of actual numbers 1, 2, 3, 7, 22, 155, 3411, 528706, … with tile widths growing left to right, running off the right edge (y ~420). L0: tile "spot 30" drops in below with a long band of blurred digit texture (NOT invented readable digits) and the label "over 200,000 digits". L1: label "2,026 numbers" on the strip.
**question** (full card up as the scene starts, by ~8 s): the prompt in the bank's notation, plus the choices row. L0 mark `a_1 = 1`, `a_2 = 2`, then `a_n = a_{n-1}a_{n-2} + 1`; small helper under the rule: "next = last two multiplied, plus 1". L1 mark `a_1, …, a_{2026}` and "divisible by 7". L2 name line, no wordmark.
**asked**: strip, 7 empty spots. L0 fill 1, 2, then `1 × 2 + 1 = 3`, `2 × 3 + 1 = 7`. L1 spot 4 turns green with a check, tag "7 = 7 × 1". L2 fill 22, 155, 3411 with rows `3 × 7 + 1 = 22`, `7 × 22 + 1 = 155`, `22 × 155 + 1 = 3411`, one at a time, neutral colour. L3 a "÷ 7 ?" yes/no chip over the strip.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-idea** (chapter "Solution 1: Keep only remainders"): L0 card "divisible by 7 = remainder 0 when divided by 7". L1 "small remainders instead of huge numbers?".
 L2 area picture TO SCALE, 54 px per unit: rectangle x 200–740 (10 wide), y 200–686 (9 tall). Vertical cut at x = 578 (7 | 3), horizontal cut at y = 578 (7 | 2). Labels: top "10 = 7 + 3" (7 over 200–578, 3 over 578–740), left "9 = 7 + 2" (7 beside 200–578, 2 beside 578–686). Light unit grid.
 L3 shade three pieces violet as they're named, labels inside: top-left `7 × 7 = 49`, top-right `3 × 7 = 21`, bottom-left `7 × 2 = 14`; chip "each divisible by 7". L4 corner (x 578–740, y 578–686) amber: `3 × 2 = 6`; right panel `10 × 9 = 90 = 84 + 6`, "remainder 6".
 L5 right panel rule card "1. multiply the two remainders, add 1". L6 second line "2. seven or more? take the remainder again".
**sol1-loop**: strip of remainders, 10 empty spots across the full width; a small grey row above the first six tiles keeps the actual numbers 1, 2, 3, 7, 22, 155.
 L0 tiles 1, 2, then 3. L1 `2 × 3 + 1 = 7 → remainder 0`, spot 4 green. L2 `3 × 0 + 1 = 1` (spot 5), then `0 × 1 + 1 = 1` (spot 6). L3 grey 22 above spot 5 pulses: `22 = 21 + 1`. L4 `1 × 1 + 1 = 2` (spot 7).
 L5 boxes around spots 1–2 and spots 6–7 (both 1, 2) in the same colour, joined by an arc. L6 spots 8, 9, 10 copy down from spots 3, 4, 5: 3, 0, 1 (spot 9 green). L7 bracket over spots 1–5 "loop of 5: 1, 2, 3, 0, 1", "one zero"; a matching bracket over 6–10.
**sol1-count**: blocks as chips `1 2 3 0 1` (green 0): spots 1–5, 6–10, …, 2021–2025, then one lone tile for spot 2026. L0 blocks slide in, the last chips still unlabelled. L1 `5 × 405 = 2025`, `2026 − 2025 = 1 left over`; label the last block and the lone tile. L2 the lone tile shows 1, tag "not a hit". L3 `405 blocks × 1 hit = 405`, badge "D", chime at the END of the line.

**sol2-reset** (chapter "Solution 2: Jump from zero to zero"): L0 a green 0 tile alone in the middle-left, tile before it is "?" (any remainder), five empty spots after it. L1 `? × 0 + 1 = 1`, first tile 1. L2 `0 × 1 + 1 = 1`, second tile 1. L3 `1 × 1 + 1 = 2`, `1 × 2 + 1 = 3`, `2 × 3 + 1 = 7 → remainder 0`; tiles 2, 3, 0 (green). L4 one arc from zero to zero labelled "+5 spots"; the "?" tile fades out.
**sol2-count**: number line of spots 1 … 2026 with a break mark. L0 green dots at 4, 9, 14, "…", arcs +5. L1 `2026 − 4 = 2022`. L2 `5 × 404 = 2020`, `2022 − 2020 = 2`; last landing dot at spot 2024, then two grey steps to 2026. L3 "first hit" flag on 4: `404 + 1 = 405`, chime at line end. L4 card "Know the first hit and the jump size? Use this one."
**traps** (chapter "Common traps"), red cards; sums on them:
 L0 A 289: `2026 ÷ 7 = 289.4…`, "1 in every 7?". L1 mini strip 1 2 3 4 5 6 7 (7 green) labelled "counting numbers: every 7", above our strip 4, 9, 14 green labelled "this list: every 5".
 L2 B 338: "loop of 6?", spots 4, 10, 16, …, 2026 in red outline (that is exactly 338 spots). L3 remainders `1 2 3 0 1 | 1 2 3 0 1`, the two neighbouring 1s highlighted with the block bar BETWEEN them.
 L4 C 404: jumps lit, spot 4 dimmed with "forgot me!"; `404 + 1`. L5 E 406: `405 + 1`, lone tile spot 2026 showing remainder 1 with a red cross.
**variant** (chapter "Your turn"): card "Same list: a_1 = 1, a_2 = 2, a_n = a_{n-1}a_{n-2} + 1. How many of a_1, …, a_100 are divisible by 5?" No choices. **try2**: pause card with this card visible, `<Countdown seconds={5}>`.
**variant-answer**: remainder strip, 9 spots. L0 1, 2, 3. L1 `2 × 3 + 1 = 7 = 5 + 2` → 2 (spot 4). L2 `3 × 2 + 1 = 7 = 5 + 2` → 2 (spot 5). L3 `2 × 2 + 1 = 5` → 0, spot 6 green. L4 spots 7, 8, 9 = 1, 1, 2; box spots 8–9 to match spots 1–2 (spot 7 is NOT part of the new start). L5 bracket spots 1–7 "loop of 7: 1, 2, 3, 2, 2, 0, 1", `7 × 14 = 98`. L6 `100 − 98 = 2 left over`: tiles 1, 2, "no hit"; then `14 × 1 = 14`, chime at line end.
**recap** (chapter "Recap"): L0 `22 × 155 + 1` above `1 × 1 + 1`, arrow "same remainder by 7: 2" (3411 = 3409 + 2). L1 three steps: "find the loop → hits per loop → check the leftovers". L2 `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook in two lines, "Too Big" / "to Write?", with "Too Big" in red `#ef4343`. Figure: left-aligned stack of tiles growing downward, 7, 22, 155, 3411, 528706, then a last tile running off the right edge with "…" in it; the 7 is green with a check. No answer, no choices, no remainders.
