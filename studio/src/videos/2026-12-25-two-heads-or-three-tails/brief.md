# Builder brief: 2026-12-25-two-heads-or-three-tails

Question id: `amc_practice_amc10_mock_test_template:c1-497` (AMC 10-style, level 4).
Prompt (question card, exact wording): "A fair coin is flipped until either two heads in a row or three tails in a row appear. What is the probability that two heads in a row come first?"
Choices A 3/5 | B 2/3 | C 7/10 | D 3/4 | E 4/5. Answer **C, 7/10**.
Core trick: only the current streak matters (one heads, one tails, two tails); each spot's win chance is the average of the two spots the next flip leads to.
Variant: two heads or FOUR tails → **5/6** (no choices). `verify.py` checks everything from the rules by listing 2^18 flip lists. L0 = first line of a scene.
Hook pattern: "real-world setup" (as assigned): a coin picks breakfast, pancakes (HH) or oatmeal (TTT). It comes back in `recap` L2.
Related, not duplicates: `2026-12-25-hth-races-hht` (three-flip patterns, one do-over equation, pizza), `2026-12-15-heads-tails-heads-wait` (expected flips). Don't reuse the pizza or its Ana/Ben colours.
Title: "Coin Flip Streaks: HH or TTT First? | AMC 10 Probability". **Thumb hook: "Pancakes or Oatmeal?"** It beat the runner-up because the title gives the maths and the search words while the thumb gives an odd everyday choice, with no shared word.
Other pairs considered: "HH or TTT First? Guess the Odds" + "Pancakes or Oatmeal?" (runner-up: no "coin flip" to search for); "Two Heads in a Row Before Three Tails?" + "Which streak wins?"; "One Coin Picks Breakfast: What Are the Odds?" + "HH or TTT?"; "The Head Start Trap: HH vs TTT" + "How big a lead?".
meta.json: replace the line `CHAPTERS` with the chapter lines from tts.py. App-first: no mp4.

## Global rules
- Never show 7/10 (or mark choice C) before `sol1-answer` L2, except as one of the five plain choices. In `sol2-start` the 7 of 10 count appears only on L4.
- 4/5 not before `sol1-heads` L5, 3/5 not before `sol1-heads` L6 (plain choices excepted). 3/4 not before `sol1-tails` L4.
- 5/6, 15/18 and 8/9, 7/9 only on the variant-answer lines that say them.
- `h` and `t` are chances of WINNING (HH first) from a spot, not the chance of a heads or a tails. Keep a small tag on screen in Solution 1: "h = win chance after 1 heads", "t = win chance after 1 tails". Win = pancakes = HH first, always.
- Spot names on screen: "1 heads", "1 tails", "2 tails"; "start" is its own spot, seen only in `sol1-answer`.
- A line of flips only grows to the right; streaks are coins next to each other. All demo flips are hard-coded (no `Math.random()`). A game never continues after HH or TTT.
- Colours: heads / pancakes = gold `#f59e0b`, tails / oatmeal = purple `#7b61ff`, do-over = grey `#94a3b8`. Red `#ef4343` only for traps and the Thumb hook. Green only for the final answer.
- Coin = circle with bold H (gold) or T (light purple), letter ≥ 48 px, one shared component. Fractions with `\dfrac`, digits ≥ 48 px. Stage above y = 860.

## Figures (one component each)
**Breakfast pair**: left (x 480) pancake stack over coins H H; right (x 1440) oatmeal bowl over coins T T T. Coins 130 px, pitch 150, coin centres y 640; food centre y 380, same drawn size on both sides.
**Map** (Solution 1), boxes 240 × 120, centres: `1 heads` (260, 300), `1 tails` (260, 540), `2 tails` (620, 700); ends `WIN` pancake badge (720, 200), `LOSE` bowl badge (980, 700). Arrows, each with a coin and `\dfrac12`: 1 heads →H WIN; 1 heads →T 1 tails (down, left of centre, x 220); 1 tails →H 1 heads (up, x 300); 1 tails →T 2 tails; 2 tails →T LOSE; 2 tails →H 1 heads (curve up through about (600, 440), clear of the `1 tails` box). Arrows appear only when their line speaks them. Equation panel x 1130 → 1860, one row per line. `start` box appears only in `sol1-answer`.
**Eight cards**: 2 rows of 4, each 380 × 270, centres x 290, 737, 1183, 1630 and y 270, 570. Row 1: HHH HHT HTH HTT. Row 2: THH THT TTH TTT. Coins 80 px, pitch 95; label strip at the card's bottom. A small gold H coin, "we're here", sits at the top centre (960, 70); it is the heads we already have, not one of the three flips.
**Ten games**: ten 130 px squares, pitch 150, in two rows of five (x 960 → 1560, y 300 and 520); row tags "first flip H", "first flip T" at x 700.

## Scenes
**intro** (from frame 0): breakfast pair, one coin in the middle at (960, 420) that turns once. L0 the pancake side lights and H H land. L1 T T T land under the bowl, then "?" in the middle. No odds. Scene ≤ 8 s.
**question**: full card with the exact prompt and the five choices at once. L0 Mark "two heads in a row" gold and "three tails in a row" purple. L1 Mark the last sentence.
**asked**: L0 name line, no wordmark. L1 line of flips T, H, T, T, H, H lands one by one at y 480; at the last H the two H's are boxed, chip "HH first: stop". L2 the two targets H H and T T T side by side, chip "more than half?"; no number.
**try1**: pause card, question visible, `<Countdown seconds={5}>`.

**sol1-spots**: L0 a tree of flips starts to branch (3 levels: stop branches at HH and TTT), then fades. L1 coins T, T, H: the two T's dim on "ends the tails streak", the H stays bright and becomes the box `1 heads`. L2 the three map boxes appear as they are named. L3 `h` tag on `1 heads`. L4 `t` tag on `1 tails`.
**sol1-tails**: L0 `2 tails` lights; arrow H to `1 heads`, value `h`. L1 arrow T to LOSE, value `0`. L2 row `\dfrac{h + 0}{2} = \dfrac12 h`; tag `\dfrac12 h` on `2 tails`. L3 `1 tails` lights; arrow H (value `h`), arrow T (value `\dfrac12 h`). L4 two bars, a whole h and half an h; the average level is marked at three quarters; row `t = \dfrac{h + \frac12 h}{2} = \dfrac34 h`. Keep the inner digits ≥ 48 px or show it as `t = \dfrac12\left(h + \dfrac12 h\right) = \dfrac34 h`.
**sol1-heads**: clear the panel except `t = \dfrac34 h`. L0 `1 heads` lights, arrow H to WIN, value `1`. L1 arrow T to `1 tails`, value `t`. L2 row `h = \dfrac12 + \dfrac12 t`. L3 `\dfrac12 t = \dfrac12 \times \dfrac34 h = \dfrac38 h`, then the substituted row `h = \dfrac12 + \dfrac38 h` MUST be on screen before L4. L4 `8h = 4 + 3h` with small "× 8" notes at each term. L5 `5h = 4`, `h = \dfrac45`; tag on `1 heads`. L6 `t = \dfrac34 \times \dfrac45 = \dfrac{12}{20} = \dfrac35`; tag on `1 tails`.
**sol1-answer**: L0 map with a new `start` box at (260, 720), or a fresh small layout: `start` in the middle left, `1 heads` (4/5) above right, `1 tails` (3/5) below right. L1 two arrows, each `\dfrac12`. L2 number line from 0.6 to 0.8 drawn with ends `\dfrac35 = \dfrac{6}{10}` and `\dfrac45 = \dfrac{8}{10}`; the midpoint is a "?" until the word, then `\dfrac{7}{10}`, badge "C", chime at the END of the line; the one strong motion beat.

**sol2-cards**: L0 the gold H "we're here", then three empty slots. L1 `2 \times 2 \times 2 = 8`, the eight cards land. L2 row 1: the "we're here" H joins the first H on each card, boxed as H H; strips "WIN". The later coins on those cards dim (the game is over). L3 THH, THT, TTH: the FIRST H of each card is circled (positions 2, 2, 3), coins after it dim, strips "back to 1 heads". L4 those strips turn grey "do-over"; on "only one card" TTT gets "LOSE". L5 a cover slides over the three grey cards; counter "4 wins, 1 loss". L6 `\dfrac45`. (Reason to show under the cover: the replay has the same 4 : 1 split.)
**sol2-start**: L0 one T, then four small cards HH, HT, TH, TT for the next two flips; TT marked "TTT, lose", `\dfrac14`. L1 HH, HT, TH: first H circled, `\dfrac34`, arrow to `1 heads`. L2 `\dfrac34 \times \dfrac45 = \dfrac35`. L3 ten games: top row, four of five become pancakes. L4 bottom row, three of five; then all seven pulse, `4 + 3 = 7`, `\dfrac{7}{10}`, check, chime at line end. Caption tag "on average". L5 two mini icons: cards / equation.
**traps**: red cards, mini map at the left. L0 E `\dfrac45` pinned to `1 heads`, the `start` box lit instead, "first flip could be T". L1 A `\dfrac35` pinned to `1 tails`, "first flip could be H". L2 B: `HH: \dfrac12 \times \dfrac12 = \dfrac14`, `TTT: \dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac18`, then `\dfrac14 : \dfrac18 = 2 : 1`, `\dfrac23`, "?" . L3 flips H, T, T: the first T is circled twice, "ends the H streak" and "starts a T streak"; strike the 2 : 1. L4 D: a T, then `1 - \dfrac12 \times \dfrac12 = \dfrac34`, "a heads comes in time". L5 coins T, H and an empty dashed slot: "1 heads, not HH yet".
**variant**: card "A fair coin is flipped until either two heads in a row or FOUR tails in a row appear. What is the probability that two heads in a row come first?" Targets H H and T T T T below. No choices.
**try2**: pause card, variant card visible, small `1 heads` box as the hint, `<Countdown seconds={5}>`.
**variant-answer**: L0 the gold H plus sixteen small cards (2 rows of 8, four coins as letters; letters ≥ 32 px is fine here, the counts carry the maths), `2 \times 2 \times 2 \times 2 = 16`. L1 HHHH…HTTT (8) gold "win 8"; TTTT "lose 1"; the 7 others grey "do-over 7". L2 cover the 7; `\dfrac{8}{8 + 1} = \dfrac89`. L3 a T, then `1 - \dfrac12 \times \dfrac12 \times \dfrac12 = \dfrac78`, `\dfrac78 \times \dfrac89 = \dfrac79`. L4 number line with ends `\dfrac79 = \dfrac{14}{18}` and `\dfrac89 = \dfrac{16}{18}`, midpoint "?" then `\dfrac{15}{18} = \dfrac56`, check, chime at line end.
**recap**: L0 the branching tree fades into the three-spot map. L1 `\text{spot} = \text{average of the next two spots}` with tag "fair coin". L2 breakfast pair, pancakes tagged "7 out of 10", oatmeal kept in frame. L3 `<SignOff start={at('recap', 3, 0.1)} text="See you at the next one!" />`.

Voice notes: "heads" and "tails" must keep the s; "tails, tails, tails" must keep all three. "t" may be transcribed "T" or "tea" (same sound).

## Thumb (`Thumb`, ThumbFrame, 1280×720)
Chip "AMC 10 Practice". Hook "Pancakes or Oatmeal?" at 96 px on two lines, "Oatmeal?" in red `#ef4343`. Figure: pancake stack above coins H H, bowl above coins T T T, "or" between them, same size. No fractions, no map, no hint which is ahead.
