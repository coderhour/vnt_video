# Builder brief: 2026-12-24-three-heads-which-coin

Question `amc_practice_amc10_mixed_template:c4-084` (AMC 10, level 4, conditional probability). Answer **353/396 = choice C** (index 2).
Variant (two fair coins + one two-headed coin, HH seen): **5/6**.
Choices on screen: A 3/4, B 29/36, C 353/396, D 9/10, E 1.
Contract: `narration.json` (`caption_digits: true` + `captions` map) and `verify.py` (brute force over all rolls; asserts every number below).
Hook pattern: **surprise** (assigned; true here: the chance of heads goes from 3/4 before the flips to about 0.891 after them).
Sign-off: "Happy solving!" (recap L2).
Line numbers below are 0-based (L0 = first line of the scene).
Related, not a duplicate: `2026-11-19-red-marble-which-bag` (two bags, one draw, no replacement). Use a different look (coins and dice faces, no bags).

Title: "3 Heads in a Row: What's Next? | AMC 10 Probability" (51 chars) · **Thumb hook: "Which Coin Is It?"**
Pairs considered: "3 Heads in a Row: What's Next?" / "Which Coin Is It?"; "Mystery Coin: Will It Land Heads Again?" / "HHH… Then?" (66 chars with the topic);
"One Coin Is a Cheat: Find the Chance" / "Heads Again?" (doesn't say what is asked); "Three Coins, Three Heads" / "Fair or Fake?" (flat);
"Think the Next Flip Is 3/4?" / "Use the Clue" (names a choice, weak thumb). Chosen over "Mystery Coin": it fits, reads alone on a phone, and the thumb adds the real puzzle.

## Global look
- Coins: circles with a soft rim, "H" or "T" in the middle (bold, ≥ 48 px). Coin identities by color, the same in every scene:
  **fair = blue `#3b82f6`**, **two-headed = green `#0cc281`**, **loaded = purple `#7b61ff`**. Mystery coin = grey `#9aa3ad` with "?".
  Red `#ef4343` only on trap cards.
- Each coin has a name label ≥ 40 px: "fair", "two-headed", "loaded (3/4)". Before `sol1-dice` L3, label the third one "heads 3/4" (the voice names it "loaded" there).
- **Die = an unfolded strip of 4 equal square tiles** (96 × 96, gap 10), one letter per tile: fair `H H T T`, two-headed `H H H H`, loaded `H H H T`.
  H tiles filled in the coin's color with white text; T tiles white with a grey border. Do NOT draw a 3D tetrahedron (hidden sides can't be counted). Small tag "4-sided die".
- Three-row layout for sol1 / sol2: rows at y ≈ 260 (fair), 430 (two-headed), 600 (loaded); name/strip x 120–620; working x 700–1250; count column x 1300–1560; total row y ≈ 770.
  Keep everything above y ≈ 860. KaTeX ≥ 48 px, `\dfrac`.

## Never show before
- 353/396 as a result: not before `sol1-four` L6 (badge "C · 353/396", chime at the END of the line). The choice row may show it in `question` L5.
- 353 not before `sol1-four` L5; 396 not before `sol1-four` L1; 99 not before `sol1-three` L6; 8 / 64 / 27 only as each row's line speaks it (`sol1-three` L3 / L4 / L5; 64 as the number of results of one die may appear at L0).
- 16 / 256 / 81 only on `sol1-four` L2 / L3 / L4.
- The coin's identity is never revealed: the mystery coin stays grey "?" throughout.
- 5/6 not before `variant-answer` L3; no choice row for the variant.
- The decimal 0.891 only on `traps` L6. Thumb never shows a choice value.

## Scenes
**intro** (figure from frame 0): big grey "?" coin at left (x 480, y 430, r 150), already on screen. L0: three "H" result coins land in a row to its right (x 860, 1110, 1360, y 430, r 95), one per beat of
"three times in a row". L1: a fourth, dashed circle (x 1610) with "?" pulses, small up-arrow and "more likely" above it. No number.
**question**: open box with the three coins (fair shows its two faces H and T, two-headed shows H and H, the third shows a small gauge "heads 3/4") on the left; prompt text card on the right, up from the scene's first frame.
L0: fair coin glows. L1: two-headed glows on the first sentence, third on the second. L2: a hand-free lift: a grey "?" coin rises from the box, then H H H appear. L3: Mark sweep on "next flip of the same coin". L4–L5: choice row A–E, each as spoken.
**asked**: L0 name line. L1: "?" coin with "fair? two-headed? heads 3/4?" around it, and "H H H = clue" chip. L2: goal chip: `H H H →` dashed "H?" "same coin".
**try1**: pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-dice**: three coins in rows. L1: each coin gets an empty 4-tile strip. L2: fair strip fills H H T T (note `\dfrac24 = \dfrac12`), then two-headed H H H H (`\dfrac44 = 1`). L3: loaded strip fills H H H T (`\dfrac34`), label changes to "loaded"; a small check "same chances ✓".
**sol1-three**: rows keep their strips. L0: header `4 \times 4 \times 4 = 64` "results per die". L1: three equal tags "64" beside the rows, "all equally likely". L2: header chip "keep only H H H"; all T tiles fade to 25 %.
L3: `2 \times 2 \times 2 = 8` in the fair row (three small copies of its two H tiles are a good "where from"). L4: `4 \times 4 \times 4 = 64`. L5: `3 \times 3 \times 3 = 27`. L6: total row `8 + 64 + 27 = 99` "fit the clue".
**sol1-four**: counts 8, 64, 27 stay in a "H H H" column. L0: from each count, a 4-way branch: one twig per tile of that row's strip. L1: `99 \times 4 = 396`. L2: fair: its 2 H twigs glow, `8 \times 2 = 16`. L3: two-headed: 4 glow, `64 \times 4 = 256`. L4: loaded: 3 glow, `27 \times 3 = 81`.
L5: `16 + 256 + 81 = 353`. L6: `\dfrac{353}{396}`, answer badge C, chime at the END of the line, confetti.
**sol2-weights**: three coins (not dice) in rows. L1: `\left(\dfrac12\right)^3 = \dfrac18`, then `1^3 = 1`. L2: `\left(\dfrac34\right)^3 = \dfrac{27}{64}`. L3: rewrite as `\dfrac{8}{64}, \dfrac{64}{64}, \dfrac{27}{64}`, tops glow.
L4: weights become bars drawn to scale (8 px per part: 64, 512, 216 px wide), sum "8 + 64 + 27 = 99", tag "start: equal chances". L5: glow on the longest bar, tag "favorite, not certain".
**sol2-average**: bars stay at the left. L1: `8 \times \dfrac12 = 4`, `64 \times 1 = 64`. L2: `27 \times \dfrac34 = 20\tfrac14`. L3: `4 + 64 + 20\tfrac14 = 88\tfrac14`, then `\dfrac{88\frac14}{99}` (keep every digit ≥ 48 px).
L4: `\dfrac{88\frac14 \times 4}{99 \times 4} = \dfrac{353}{396}` with a green check. L5: two tip chips: "like fractions → weigh the coins", "like counting → dice".
**traps**: red-edged cards, one at a time:
A (L0–L1): `\dfrac{\frac12 + 1 + \frac34}{3} = \dfrac34`, "before any flips"; the H H H clue crossed out.
B (L2–L3): weights 2, 4, 3 (= the H tiles on each strip), `1 + 4 + 2\tfrac14 = 7\tfrac14`, `\dfrac{7\frac14}{9} = \dfrac{29}{36}`; "only one H used".
E (L4–L5): "must be two-headed?" then `8 + 27 = 35` "of 99 are other coins" (blue 8 and purple 27).
D (L6–L7): `\dfrac{353}{396} = 0.891\ldots \approx 0.9`, "rounded, not exact".
**variant**: card: box with two fair coins (two shades of blue, tags "fair 1", "fair 2") and one green two-headed coin; L1: "?" coin, H H, then dashed "H?".
**try2**: pause card, `<Countdown seconds={5}>`, variant card still visible.
**variant-answer**: three rows, 2-tile strips H T, H T, H H. L0: `2 \times 2 = 4` results per coin (HH, HT, TH, TT minis for the fair rows; four HH minis for the two-headed row). L1: the HH minis stay, others fade: 1, 1, 4 → `1 + 1 + 4 = 6`.
L2: `6 \times 2 = 12`; `1 \times 1 = 1`, `1 \times 1 = 1`, `4 \times 2 = 8` → `1 + 1 + 8 = 10`. L3: `\dfrac{10}{12} = \dfrac56` badge, chime at the END.
**recap**: L0: "?" coin with H H H; arrow from the heads to the three weight bars (8, 64, 27), not to the coin. L1: rule card "keep what fits the clue → count what comes next".
L2: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Which Coin Is It?"** at 96 px ("Which" in purple accent). Figure: a row of three big "H" coins (grey rim, r ≈ 80) and below it the three candidates:
blue H|T, green H|H, purple "3/4 H" replaced by a purple H coin with a tilted weight dot (do not print 3/4: it is choice A). A big "?" between the rows. No fraction, no choice row.
