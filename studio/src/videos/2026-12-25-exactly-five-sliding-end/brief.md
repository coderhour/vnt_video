# Builder brief: 2026-12-25-exactly-five-sliding-end

Question: `amc_practice_amc10_algebra_template:c1-652` (AMC 10, level 4). **Answer D = 24.** Choices A 8, B 16, C 20, D 24, E 31.
Prompt: For an integer \(k\), exactly \(5\) integers \(x\) satisfy \(\frac{(x - k)(x - 12)}{(x - 6)^2} \le 0\). What is the sum of all possible values of \(k\)?
Core trick: the square below never changes the sign, so x runs from k to 12 with a hole at 6; slide k on both sides of 12 and past the hole.
Solutions: k = 8 (x = 8–12) and k = 16 (x = 12–16).
Variant: `\dfrac{(x-k)(x-10)}{(x-7)^2} \le 0` with exactly 4 integers → k = 6 (6, 8, 9, 10) and k = 13 (10–13), sum **19**. Twist: the hole now matters.
Hook pattern: guess first (as assigned). Sign-off: "Keep exploring!". Chip "AMC 10-style". App-first: `"mp4": "pending"`, do NOT render video.mp4.
`caption_digits: true` with `captions` overrides keyed by the exact line text: if a line is reworded, move its override too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. `verify.py` asserts every number here.

Lines are L0, L1… per scene.

## Main figure
**Number line** (all solution scenes): px = 140 + 96·x at y = 640, x = 0 to 17 (0 → 140, 6 → 716, 7 → 812, 8 → 908, 12 → 1292, 16 → 1676, 17 → 1772), arrows at both ends because it goes on. A dot per integer, every integer labelled below it at 48 px.
Fixed end: a dark flag at 12. Moving end: a violet flag "k". Hole: open circle with ✕ at 6. Integers that count: filled green dots under a green band, with a counter "count: n" at the top right.
k moves dot to dot (it is an integer); never leave it resting between dots. The hole never turns green, and the band is visibly broken there.
Colours: k violet, 12 dark ink, counted green, hole grey with ✕. Error red only on trap cards and "too many" marks.

## Never show early
- 24, or a highlight on choice D, before `sol1-total` L0. The plain choice row is fine.
- intro / question / asked / try1: no number line with flags, no hole, no k value, no band.
- The hole (✕ at 6) not before `sol1-bottom` L2. k = 8 not before `sol1-left` L1; k = 16 not before `sol1-right` L1.
- Variant: no hole, band or flags before `variant-sol` L0; 6 not before L3; 19 not before L4.

## Scenes
**intro** (figure from frame 0): the inequality big and centred, `k` in violet, and five empty slots labelled `x` below it. L0 the five slots pulse, then k pulses. L1 three neutral chips "1", "2", "3" with "How many k?"; none is highlighted.

**question**: full prompt card and choices from the first frame. L0 the top glows, then the bottom. L1 `\le 0` and "exactly 5 integers x" marked. L2 "sum of all possible values of k" marked.

**asked**: L0 small name moment, no wordmark. L1 flow of three boxes: "choose k" → "count the integers x with fraction ≤ 0". L2 third box "count = 5 ✓ → add those k".

**try1**: `<Countdown seconds={5}>`, prompt and choices visible.

**sol1-bottom**: inequality at the top. L0 bottom outlined, then top. L1 `(x-6)^2 > 0` when `x \ne 6`; two examples: `x = 5: (-1)^2 = 1`, `x = 8: 2^2 = 4`. L2 `x = 6: \dfrac{\cdots}{0}` struck out; number line fades in with ✕ at 6 (no flags yet). L3 bottom gets a "+" badge, greys out; `(x-k)(x-12) \le 0` drops out, with "x ≠ 6" beside it.

**sol1-top**: use a general picture here: k flag at an unlabelled spot, on a bare line with only "k" and "12" marked (k at px 600, 12 at px 1292, no integer dots or labels, so no k value is suggested). Two sign rows above it for `x-k` and `x-12`. L0 both ends get a "0" and a filled dot; note "x ≠ 6". L1 middle zone: + and − → "−", green. L2 left zone: − and − → "+"; right zone: + and + → "+"; both grey. L3 green band from k to 12, "both ends count, skip 6". L4 the k flag jumps to the right side of 12 (px 1650) and back, "left or right?" (the zones between the ends stay the green ones).

**sol1-left**: numbered line. L0 flag 12 only, arrow going left, count 0. L1 12, 11, 10, 9, 8 turn green on their words, counter 1 to 5; k flag lands on 8 with "k = 8 ✓". L2 the hole at 6 pulses, then k steps to 7: counter 6, "too many". L3 k steps to 6: the ✕ stays, counter stays 6. L4 k steps to 5 (counter 7), 4 (counter 8); arrow "7, 8, 9, …". "k = 8" stays as a chip at the side.

**sol1-right**: L0 band clears, flag 12, arrow going right. L1 12 to 16 turn green on their words, counter 1 to 5; "k = 16 ✓". L2 k at 15 → counter 4; k at 17 → counter 6; back to 16.

**sol1-total**: line with both bands as two separate rows (8–12 above, 12–16 below, so 12 is not double-coloured); `8 + 16 = 24`, badge "D · 24", chime at line end.

**sol2-distance**: L0 bracket from k to 12 labelled `d`. Use 8 to 12 as the drawn example. L1 four step arcs numbered 1–4 above, five dots numbered 1–5 below. L2 `\text{count} = d + 1`, small note "before taking out 6".

**sol2-cases**: two columns. L0 left column "6 not in the list": `d + 1 = 5 → d = 4`. L1 arcs of 4 steps from 12 both ways to 8 and 16, ✓ ✓. L2 right column "6 in the list": `d + 1 - 1 = 5 → d = 5`. L3 arcs of 5 steps to 7 and 17; the lists 7–12 and 12–17 lit, the hole at 6 outside both, ✕ ✕. L4 right column greys out, `8 + 16 = 24`. L5 two small cards: "Slide: small numbers" / "Distance: long lists".

**traps**, one red card each:
- L0 A 8: band 8–12 only, the right side greyed with "?" (bank story).
- L1 B 16: band 12–16 only, the left side greyed with "?" (bank story).
- L2 C 20: list 8 to 12, its two ends circled, `8 + 12 = 20`; then "k = 12 → only x = 12, count 1". Our story, so keep "you'd get that if…".
- L3 E 31: `8 + 16 + 7 = 31`; k = 7 with "6 − 1 = 5?" in red. Our story, keep "you'd get that if…".
- L4 same card: line 7–12 lit, six dots, ✕ at 6 outside the band; "6 − 1" struck out.

**variant**: card `\dfrac{(x-k)(x-10)}{(x-7)^2} \le 0`, "exactly 4 integers x". L0 the 10 and the 7 pulse. L1 "exactly 4" and "sum of all possible values of k" marked.
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: same number line (px = 140 + 96·x: 6 → 716, 7 → 812, 10 → 1100, 13 → 1388). L0 flag 10, ✕ at 7. L1 10–13 green, counter 1–4, chip "k = 13 ✓". L2 band clears; 10, 9, 8 green, counter 3; ✕ at 7 pulses. L3 k hops over 7 to 6, counter 4, chip "k = 6 ✓" (list 6, 8, 9, 10). L4 `6 + 13 = 19`, badge "19", chime at line end. L5 small red note `7 + 13 = 20`, "k = 7: only 8, 9, 10".

**recap**: L0 `(x-6)^2` → "+ or a hole". L1 number line: two flags, the ✕, arrows on both sides of the fixed end. L2 `<SignOff text="Keep exploring!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". **Hook "One k? / More?"** at 96 px, "More?" in red. Figure, big: the inequality with a violet k, and five green dots in a row below it, unlabelled. No number line, no hole, no k value, no choices.

## Title + thumb pairs considered
1. "Can You Trap Exactly 5 Integers? | AMC 10 Inequalities" + "One k? More?" (chosen: a clear challenge with the puzzle's own number, and the thumb asks the guess that splits choices A and B from D)
2. "Exactly 5 Solutions: Which k Work? | AMC 10 Inequalities" + "Find Them All" (runner-up: clear, but a sibling title already uses "Which k Work?")
3. "8 or 24? Exactly 5 Integers Fit | AMC 10 Inequalities" + "Check Both Sides" (thumb gives away the method)
4. "It Looks Easy: One Fraction Below 0 | AMC 10 Algebra" + "Find Every k"
5. "The Hole in the Number Line Trap | AMC 10 Algebra" + "Mind The Gap" (gives away the hole)
Query test: "AMC 10 inequalities problem", "rational inequality integer solutions", "find sum of all possible values of k": covered by the title and the first description lines.
