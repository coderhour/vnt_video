# Builder brief: 2026-12-22-eighty-four-numerators

Question `amc_practice_amc10_number_theory_template:c2-055` (AMC 10, level 4). Answer **1655 = choice B** (index 1).
Write 1/84, 2/84, …, 83/84 in lowest terms; sum of the 83 numerators.
Variant: 1/36 … 35/36 in lowest terms → numerator sum **335** (denominators total 670).
`verify.py` asserts everything below. 57 narration lines. Hook pattern: trap-first (3486, the "forgot to reduce" sum).
Title: "1/84 to 83/84 in Lowest Terms | AMC 10 Number Theory". Thumb hook: **"Think It's 3486?"**.
App-first: `meta.json` has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line: replace it with the tts.py chapter list.
`caption_digits: true` + a `captions` map (fractions shown as 1/84 etc.); don't change it.

Words: the script says "top" = numerator, "bottom" = denominator. On screen use fraction notation (KaTeX `\dfrac`), and label
"numerator" / "denominator" once in sol1-buckets line 0.

## Global rules
- Never show 1655 (or "B" as the answer) before sol1-big line 8 ("That's one thousand six hundred fifty-five. Choice B!"). Answer chime at the END of that line.
- Never show 3310 before sol2 line 8, 1008 before sol1-big line 5, 335 before variant-answer line 3.
- No running total / counter may pass through a choice value (1654, 1743, 3310, 3486) before it is spoken.
  In particular, do not animate a cumulative sum in sol1-big; show the five bucket sums, then the total only on line 7–8.
- Every bucket is a card labelled with its denominator m (big number in a header), holding its numerators as chips.
  Use one consistent colour per bucket across sol1 and sol2 (11 buckets: 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84).
- Math ≥ 48 px; keep the stage above y ≈ 860.

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: a horizontal strip of fraction chips
`1/84  2/84  3/84  …  83/84` (show ~8 chips + an ellipsis + the last one). Line 0: a big red "3486?" card with
"1 + 2 + … + 83" under it, then a red strike/stamp "✗" at "It's wrong". Line 1: three chips reduce in place
(6/84 → 1/14, 42/84 → 1/2, 12/84 → 1/7), tops glow.

**question**: full question card (prompt text + the 5 choices A 1654, B 1655, C 1743, D 3310, E 3486) up by ~8 s.
Line 0 = shared name line. Lines 3–4 highlight each choice as read.

**asked**: line 0: 6/84 → 1/14 morph (divide top and bottom by 6, the "÷6" shown), the numerator 6 → 1 highlighted.
Line 1: "Add the NEW numerators" goal pill.

**try1**: pause card, `hold: 5`, `<Countdown seconds={5}>`, question still visible.

**sol1-buckets** (chapter "Solution 1: sort into buckets").
- L1: "84 ÷ (common factor) = new denominator"; e.g. 6/84 = 1/14 (84 ÷ 6 = 14).
- L2: the 11 empty bucket cards appear in a row/grid in order 2, 3, 4, 6, 7, 12, 14, 21, 28, 42, 84 (2 rows of 6/5 fit 1920 wide). "Not 1" note: every fraction < 1.
- L3: the 7 bucket highlighted; rule card: "tops in bucket m = numbers below m sharing no factor with m".
- L4: "3/7 = 36/84" shown (×12 top and bottom).

**sol1-small**: chips drop into buckets as named:
- L0: 2 → {1}; 3 → {1, 2}. L1: 4 → {1, 3}; 6 → {1, 5}; 7 → {1, 2, 3, 4, 5, 6}.
- L2: 12 → {1, 5, 7, 11}; 14 → {1, 3, 5, 9, 11, 13}.
- L3: in the 12 bucket, arcs join 1–11 and 5–7, each labelled "= 12". (Optional: same arcs faint in 14: 1–13, 3–11, 5–9.)
- L4: "a shares no factor with m ⇔ m − a shares none" (e.g. 5 and 12 − 5 = 7).
- L5: formula row "bucket sum = m × count ÷ 2" and "12 × 4 ÷ 2 = 24" under the 12 bucket.
- L6: sums under the small buckets: 1, 3, 4, 6, 21, 24, 42, and a bracket "= 101".

**sol1-big**:
- L0–L2: a 1–84 number strip (or 12 × 7 grid of 1..84). L1: even numbers fade → 42 left; then odd multiples of 3
  (3, 9, 15, …, 81) fade → 28 left. L2: 7, 35, 49, 77 fade → 24 left; a counter shows 42 → 28 → 24 exactly when spoken.
- L3: small cards: 21 → 12, 28 → 12, 42 → 12 (optionally a mini 1..21 strip with multiples of 3 and 7 crossed).
- L4: 21 × 12 ÷ 2 = 126; then 168 (28 × 12 ÷ 2), 252 (42 × 12 ÷ 2) under their buckets.
- L5: 84 × 24 ÷ 2 = 1008 under the 84 bucket.
- L6: count check row "1 + 2 + 2 + 2 + 6 + 4 + 6 + 12 + 12 + 12 + 24 = 83" with a green check.
- L7: total row "101 + 126 + 168 + 252 + 1008". L8: "= 1655", Answer badge "B", chime at line end.

**sol2** (chapter "Solution 2: pair up to one").
- L0: the 1/84 … 83/84 strip folds in half: chip k sits above chip 84 − k, each pair "= 1".
- L1: highlight 1/84 + 83/84 and 6/84 + 78/84.
- L2: 6/84 → 1/14 and 78/84 → 13/14; tops 1 + 13 = 14 = the bottom (green).
- L3: "k and 84 − k share the same factors with 84" (e.g. 6 and 78 both share 2 and 3 with 84, so both ÷ 6).
- L4: rule card "tops = ½ × bottoms" (HALF emphasised).
- L5: the unfolded middle chip 42/84 → 1/2, a loop arrow onto itself ("its own partner"); "1 = ½ × 2".
- L6–L7: table "bucket m | count | m × count": 2·1 = 2, 3·2 = 6, 4·2 = 8, 6·2 = 12, 7·6 = 42, 12·4 = 48, 14·6 = 84,
  21·12 = 252, 28·12 = 336, 42·12 = 504, 84·24 = 2016 (rows appear as read: L6 the first seven, L7 the last four).
- L8: "sum of bottoms = 3310", "÷ 2 = 1655" (green).
- L9: "When fractions pair up to 1: count, don't list" tip pill.

**traps** (chapter "Common traps"), one red card per choice, sum on the card:
- L0: E 3486 = 1 + 2 + … + 83 (unreduced tops). Red "forgot to reduce".
- L1–L2: C 1743 = 3486 ÷ 2. Then "5/84 stays 5/84" — 5 is not halved, so "halve every top" fails.
- L3: D 3310 = sum of bottoms, "forgot ÷ 2".
- L4: A 1654 = 41 pairs only (show the fold with the middle 1/2 greyed out). L5: "+ 1 (the top of 1/2) → 1655" green.

**variant** (chapter "Your turn: a variant"): strip 1/36 … 35/36; goal "sum of the 35 numerators". **try2**: pause card, `hold: 5`, `<Countdown seconds={5}>`.

**variant-answer**: table like sol2 with buckets 2, 3, 4, 6, 9, 12, 18, 36; L1 counts 1, 2, 2, 2, 6, 4, 6, 12 (sum 35 ✓);
L2 m × count 2, 6, 8, 12, 54, 48, 108, 432; L3 "= 670", "÷ 2 = 335" green, chime at line end.

**recap** (chapter "Recap"): L0 card "a/m + b/m = 1 in lowest terms → same m, a + b = m"; L1 "tops = ½ bottoms, keep the middle 1/2";
L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **3486**?" (3486 in red), 96 px. Figure: the fraction strip, big — three rows of
large chips `1/84  2/84  3/84 …` / `… 42/84 …` / `… 83/84`, with one chip (6/84) shown reducing to 1/14 via an arrow.
No answer, no 1655, no choices row.
