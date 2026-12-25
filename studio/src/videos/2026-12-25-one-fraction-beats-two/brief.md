# Builder brief: 2026-12-25-one-fraction-beats-two

Question: `amc_practice_amc10_algebra_template:c1-656` (AMC 10-style, level 4). **Answer D = 18.** Choices A 9, B 14, C 17, D 18, E 19.
Prompt: How many integers \(x\) with \(1 \le x \le 100\) satisfy \(\frac{1}{x - 10} + \frac{1}{x - 20} + \frac{1}{x - 30} < 0\)?
Core trick: sign zones of a sum of unit fractions; the sign changes only at zero denominators and at the numerator's roots.
The solutions: x = 1–9 (9), 15–19 (5), 26–29 (4).
Variant: 1/(x − 10) + 2/(x − 40) > 0 for x from 1 to 60 → **29** (11–19 and 41–60; twist: ">" and an exact tie at x = 20).
Hook pattern: trap-first (as assigned). Sign-off: "You have got this!". Chip "AMC 10-style". App-first: `"mp4": "pending"`, do NOT render video.mp4.
`caption_digits: true` with `captions` overrides keyed by the exact line text: if a line is reworded, move its override too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. 59 lines, estimated 5:55. `verify.py` asserts every number here.

Lines are L0, L1… per scene.

## Main figures
**Number line** (whole video): px = 160 + 40·x at y = 640, for x = 0 to 40, then an arrow "… 100" at the right end. Posts (tall dark posts with a flag) at 10 → 560, 20 → 960, 30 → 1360. A small dot per integer, 40 px apart. Label only the posts and the numbers being discussed (48 px or more; adjacent integers can't both be labelled, so label a zone's first and last number, or pop one label above the dot).
There is NEVER an integer dot on a post: draw an open circle with ✕ there from `asked` L2 on.
**Tug-of-war bars** (sol1-mid1, sol1-mid2, variant-sol): a rope row at y ≈ 420 with a centre knot at px 960. Plus fractions are green bars to the right, minus fractions coral bars to the left, stacked end to end, lengths TO SCALE: 1200 px per 1. So 1/4 = 300, 1/5 = 240, 1/6 = 200, 1/12 = 100, 1/15 = 80, 1/16 = 75. Labels above the bars (\dfrac, digits at least 48 px), with a leader line for the short ones. Never draw bars for a position 1 or 2 steps from a post at this scale (1/1 = 1200 px); for moving x use arrows "weaker / stronger" instead.
Colours: plus green, minus coral/orange, x violet, posts dark ink. Error red only on trap cards and ✕ marks. A counted zone is a violet band under its dots with its count.

## Never show early
- 18, or a highlight on choice D, before `sol1-total` L0. The plain choice row is fine.
- In intro / question / asked / try1: no coloured zones, no signs, no counts. The intro's "9" is a trap card, with no hint of where it comes from.
- 15–19 band and "5" not before `sol1-mid1` L4. 26–29 band and "4" not before `sol1-mid2` L6.
- No equation "sum = 0" position and no decimals (14.2, 25.8, 5.77) anywhere: say and show "between 5 and 6".
- Variant: no zone colours before `variant-sol`; 29 only on L4; the tie at 20 not before L1.

## Scenes
**intro** (figure from frame 0): the number line with three posts, and the sum `\dfrac{1}{x-10}+\dfrac{1}{x-20}+\dfrac{1}{x-30} < 0` above. L0 a red card "9?" gets a ✕. L1 the three fractions become blank rope teams: one against two, no numbers and no plus/minus colours.

**question**: full prompt card and choices A 9, B 14, C 17, D 18, E 19 from the first frame, number line below. L0 the three fractions glow one by one. L1 "1 ≤ x ≤ 100" and "< 0" marked, then the choices glow once.

**asked**: L0 small name moment, no wordmark. L1 chip "sum < 0 → negative", then "only the sign matters". L2 posts 10, 20, 30 get open circles with ✕; side note `x = 10: \dfrac{1}{0}` struck out, same for 20 and 30.

**try1**: `<Countdown seconds={5}>`, prompt and choices visible.

**sol1-posts**: L0 posts pop up at 10, 20, 30. L1 only `\dfrac{1}{x-10}` stays; left of post 10 tinted coral with "−", right of it green with "+". L2 x at 14: "4 steps", size `\dfrac14`; x at 15: "5 steps", size `\dfrac15` (bars to scale). L3 "close → strong, far → weak"; the other two posts briefly show their own − / + sides, one after the other, never overlaid.

**sol1-ends**: L0 the four zones outlined and named: "below 10", "10 to 20", "20 to 30", "above 30"; the two ends pulse. L1 x at 5, three "−" chips, "sum < 0 ✓". L2 violet band under 1–9, count 9. L3 x beyond 30 (at 35), three "+" chips, "sum > 0 ✕", zone greys out through 100.

**sol1-mid1**: x between posts 10 and 20; "9" stays small at the side. L0 one green team (post 10) against two coral teams (posts 20, 30). L1 x = 15; row `\dfrac15 - \dfrac15 - \dfrac1{15}`; right 240, left 240 + 80. L2 the two 1/5 bars cancel; `-\dfrac1{15}` stays, "negative ✓". L3 x takes one step right, dot to dot; arrows: away from post 10 = weaker, towards posts 20 and 30 = stronger. L4 band under 15–19, count 5. L5 x = 14; right `\dfrac14` (300), left `\dfrac16` (200) and `\dfrac1{16}` (75), a 25 px gap. L6 working row `\dfrac16 + \dfrac1{12} = \dfrac2{12} + \dfrac1{12} = \dfrac3{12} = \dfrac14`: a ghost 1/12 bar (100) fills the left side to exactly 300, then the real 1/16 (75) falls short; "plus wins ✕". L7 dots 11–14 grey out. **Keep this 1/4 picture as a small card for mid2.**

**sol1-mid2**: L0 two green teams (posts 10, 20) against one coral team (post 30), "1 vs 2?". L1 x = 25; `\dfrac1{15} + \dfrac15 - \dfrac15`. L2 the 1/5 bars cancel; `+\dfrac1{15}`, "positive ✕". L3 leftward arrow, nearer to posts 10 and 20 = plus stronger, further from 30 = minus weaker; dots 21–25 grey out. L4 x = 26; `\dfrac1{16} + \dfrac16` against `\dfrac14`; the saved x = 14 card slides in beside it, mirrored: same three bars. L5 (the aha, strong beat) the single coral 1/4 bar pulls the knot left: "one beats two", "sum < 0 ✓". L6 band under 26–29, count 4.

**sol1-total**: whole line with three violet bands; `9 + 5 + 4 = 18`, badge "D · 18", chime at line end.

**sol2-join**: L0 the line's labels shift: 20 becomes 0. L1 `t = x - 20`; posts now −10, 0, 10; row `\dfrac1{t+10} + \dfrac1t + \dfrac1{t-10}`. L2 the outer two join: `\dfrac{(t-10)+(t+10)}{(t+10)(t-10)} = \dfrac{2t}{t^2-100}`, with −10 and +10 struck. L3 `\dfrac{2t}{t^2-100} + \dfrac1t = \dfrac{2t\cdot t + (t^2-100)}{t(t^2-100)}`, then top `2t^2 + t^2 - 100`. L4 `\dfrac{3t^2-100}{t(t^2-100)}`, boxed; it stays through sol2-signs.

**sol2-signs**: t-line, px = 960 + 50·t for t from −16 to 16 (off to the sides: arrows), y = 640. L0 three piece chips: `3t^2-100`, `t`, `t^2-100`. L1 `t = 0` marks 0 for the piece t; `t^2 = 100` marks −10 and 10. L2 `3t^2 - 100 = 0 → t^2 = \dfrac{100}{3}`; `25 < \dfrac{100}3 < 36` with `5^2` and `6^2` under them. L3 two ticks, one between 5 and 6 and one between −6 and −5 (draw at t = ±5.77, no value printed). L4 far left: three original fractions all "−"; then at each of the five spots exactly one chip blinks and the sign strip fills left to right: − + − + − +. L5 add 20: minus zones become 1–9, 15–19, 26–29 (written on the bands), counts 9, 5, 4, and "18". L6 two small cards: "Tug-of-war: test a few numbers" / "One fraction: every sign change at once".

**traps**, one red card each:
- L0 A 9: "only 1–9", the other two bands missing (bank story).
- L1 B 14: `9 + 5 = 14`, 26–29 missing (bank story); "at 26: 1/16 + 1/6 < 1/4".
- L2 C 17: `9 + 4 + 4 = 17`; 15 dropped, "1/5 − 1/5 = 0?" with the forgotten `-\dfrac1{15}` in red. Keep "you'd get that if…".
- L3 E 19: `18 + 1 = 19`; x = 10 with `\dfrac10` struck out (bank story).

**variant**: card `\dfrac1{x-10} + \dfrac2{x-40} > 0`, 1 ≤ x ≤ 60. L0 the 2 pulses. L1 "> 0" and "1 to 60" marked. Number line px = 160 + 26·x: post 10 → 420, post 40 → 1200, 60 → 1720.
**try2**: `<Countdown seconds={5}>`, variant card visible.
**variant-sol**: L0 below 10 "− −" grey; above 40 "+ +", band 41–60, `60 - 40 = 20`. L1 x = 20 (px 680): `\dfrac1{10}` against `\dfrac2{20} = \dfrac1{10}`, equal bars (120 px each), "tie". L2 "sum = 0, not > 0 ✕", open circle at 20. L3 21–39 grey (nearer to post 40, minus stronger); band 11–19, count 9. L4 `20 + 9 = 29`, badge "29", chime at line end.

**recap**: L0 the sum's line: posts marked "bottom = 0", two ticks marked "sum = 0". L1 the zones between them light up in turn. L2 `<SignOff text="You have got this!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". **Hook "Minus / Wins?"** at 96 px, "Minus" in red. Figure, big: a tug-of-war rope over a number line with three posts 10, 20, 30; two green "+" blocks pull right, one coral "−" block pulls left, knot exactly in the middle. No count, no zones coloured.

## Title + thumb pairs considered
1. "Think It's 9? One Fraction Beats Two | AMC 10 Inequalities" + "Minus Wins?" (chosen: names the real trap and the surprise, and the thumb asks who wins)
2. "Three Fractions Fight Over Zero | AMC 10 Inequalities" + "1 vs 2?" (runner-up: fun, but no number to disagree with)
3. "When Do 3 Fractions Go Negative? | AMC 10 Algebra" + "Not Just 9!"
4. "1 to 100: How Many Go Below Zero? | AMC 10 Algebra" + "Who Pulls Harder?"
5. "Three Forbidden Numbers: 10, 20, 30 | AMC 10 Algebra" + "Mind the Posts!"
Query test: "AMC 10 inequality problem", "rational inequality integers", "sum of fractions less than zero": covered by the title and the first description lines.
