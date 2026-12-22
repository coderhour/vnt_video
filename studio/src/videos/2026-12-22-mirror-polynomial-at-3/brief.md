# Builder brief: 2026-12-22-mirror-polynomial-at-3

Question `amc_practice_amc10_algebra_template:c3-001` (AMC 10, level 4). P(x) has degree ≤ 4 and P(k) = 1/(k² + 1) for
k ∈ {−2, −1, 0, 1, 2}. Find P(3). Choices A 37/10 (correct, index 0), B 19/5, C 39/10, D 37/9, E 23/5.
P(x) = x⁴/10 − 6x²/10 + 1 (exactly; verify.py). Variant: P(k) = 1/(k² + 2), same k → **P(3) = 1**.
`verify.py` (instant, exact fractions) asserts every number spoken. 60 narration lines, `caption_digits` + `captions` map.
App-first: meta.json `"mp4": "pending"` → build Composition + Thumb, check stills, do NOT render video.mp4.

Related earlier video: `2026-12-15-pattern-breaks-at-8` (P(k) = 1/k, xP(x) − 1 trick + difference table). This one is NOT a
duplicate: here the new ideas are the mirror (odd powers vanish) and u = x² with u = −1 (the bottom has no real zero in x).
Don't reuse that video's difference-table visuals.

Hook: trap-first (as assigned): "Just plug in 3 → 1/10. That's the trap. 1/10 isn't even a choice."
Sign-off: "Keep exploring, and I'll see you next time!" → `<SignOff text="Keep exploring!" />` on recap line 3.
Title: "Plug In 3? Not So Fast! | AMC 10 Polynomial Problem". **Thumb hook: "Think It's 1/10?"** (no shared word with the title).
Other pairs considered: "Think P(3) Is 1/10? Nope!"/"Mirror Trick" (too close to pattern-breaks-at-8's title);
"1/10 Isn't Even a Choice"/"What's P(3)?"; "The Mirror Trick for P(3)"/"Just Plug In 3?"; "Five Points, One Fraction"/"Not 1/10!".
Winner beat the runner-up ("1/10 Isn't Even a Choice") because the hook names the action every kid tries first and reads alone in 40 chars.

## Global rules
- Never show 37/10, 3.7, or P's curve/value at x = 3 before sol1-three line 3 ("Eighty-one tenths, minus ... is thirty-seven tenths").
  Before that, x = 3 only ever shows "P(3) = ?".
- Never show the coefficient values (1/10, −6/10) before sol1-solve lines 5.
- Variant answer "1" only on variant-sol line 5 ("P of three is exactly one!"); before that "P(3) = ?".
- Sol1 coefficients are p, q, r, s (P = px⁴ + qx³ + rx² + sx + 1); Sol2 uses G(u) (= P with u = x²), F(u) = (u+1)G(u) − 1,
  and the constant m. Keep these letters exactly (no "a", no "c"): they avoid clashes with choice letters and TTS "a".
- 1/10 (the plug-in trap) is shown in red / struck through whenever it appears; it is not one of the choices.

## Graph (used in intro, question, asked, sol1-mirror, sol1-three)
Maths plane, y up. Window x ∈ [−2.6, 3.4], y ∈ [−0.15, 1.25] for the first scenes (1 unit in y ≈ 520 px so the dots are well apart).
- Dashed grey curve y = 1/(x² + 1) (label "1/(x² + 1)").
- Five green dots: (−2, 1/5), (−1, 1/2), (0, 1), (1, 1/2), (2, 1/5), labelled 1/5, 1/2, 1, 1/2, 1/5 (≥ 48 px).
- At x = 3: a small grey dot of the dashed curve at (3, 1/10) labelled "1/10" in red (intro: the trap), plus a vertical
  dotted guide at x = 3 with "P(3) = ?".
- The true P (solid purple, P = 0.1x⁴ − 0.6x² + 1) is drawn ONLY between x = −2 and 2 before the reveal. Note it dips to
  0.1 at x = ±√3 ≈ ±1.73 (BELOW the dashed curve's 0.25) and both pass through the five dots: that's honest and fine — it
  shows "they split apart" between dots too. Do not draw it beyond |x| = 2 until the reveal.
- Reveal (sol1-three line 3–4): zoom the y-axis out to [−0.2, 4.2] (animate the scale), extend the purple curve from x = 2 to
  x = 3 and land a green dot at (3, 3.7) labelled "37/10"; the red 1/10 dot stays near the axis to show how far off it is.

## Scenes
- **intro** (2 lines, figure from frame 0): graph with the five dots and the dashed curve. L1: a "3" drops into "1/(3² + 1)" →
  "= 1/10" and the red 1/10 dot appears at x = 3. L2: choice row flashes small along the top (A–E, no highlight) with
  "1/10" struck in red beside it, then "P(3) = ?" at the x = 3 guide.
- **question**: full question card by ~8 s (L1–L3): "P(x) has degree ≤ 4", "P(k) = 1/(k² + 1) for k = −2, −1, 0, 1, 2", "P(3) = ?".
  L4–L5 choices A–E (KaTeX \dfrac, ≥ 48 px). L6 "Hi, I'm Vantee." (no on-screen name needed beyond the watermark).
- **asked**: L1 highlight the five dots (pulse each). L2 a value table row: k = −2 −1 0 1 2 / P(k) = 1/5 1/2 1 1/2 1/5.
- **try1**: pause card, Countdown seconds={5}, question still visible.
- **sol1-mirror** (chapter "Solution 1: use the mirror"): L1 draw a vertical mirror line at x = 0 on the graph; the table row
  gets matching-colour arcs pairing 1/5↔1/5, 1/2↔1/2. L2 right panel: P(x) = px⁴ + qx³ + rx² + sx + □. L3 put x = 0: every
  x-term fades, □ → 1. L4 two rows: P(1) = p + q + r + s + 1 and P(−1) = p − q + r − s + 1, "=" between them.
  L5 colour even-power terms green (match) and odd-power terms red (signs flip); show "2q + 2s = 0 → q + s = 0".
  L6 P(2) = 16p + 8q + 4r + 2s + 1 vs P(−2) = 16p − 8q + 4r − 2s + 1 → "16q + 4s = 0 → 8q + 2s = 0".
  L7 substitute s = −q: 8q − 2q = 6q = 0 → q = 0, s = 0 (strike qx³ and sx). L8 boxed P(x) = px⁴ + rx² + 1.
- **sol1-solve**: two-equation panel. L1 x = 1: p + r + 1 = 1/2 → **p + r = −1/2** (row ①). L2 x = 2: 16p + 4r + 1 = 1/5.
  L3 → 16p + 4r = −4/5 → ÷4 → **4p + r = −1/5** (row ②). L4 ② − ① : 3p = −1/5 + 1/2 = 3/10 (show −2/10 + 5/10 = 3/10).
  L5 p = 1/10, r = −1/2 − 1/10 = −6/10. L6 check row in tenths: 16 − 24 + 10 = 2 tenths = 1/5 ✓ (green check).
- **sol1-three**: L1 "3⁴ = 81 → px⁴ = 81/10". L2 "3² = 9 → rx² = −54/10". L3 81/10 − 54/10 + 10/10 = 37/10 and the graph
  reveal (see Graph). L4 Answer badge "P(3) = 37/10 → A" with chime at the END of the line. hold 1.5.
- **sol2-u** (chapter "Solution 2: clear the fraction"): L1 "u = x²" big. L2 P(x) = px⁴ + rx² + 1 → G(u) = pu² + ru + 1 (degree ≤ 2).
  L3 a mapping: x = 0 → u = 0; x = ±1 → u = 1; x = ±2 → u = 4 (pairs merge, five arrows into three u-dots).
  L4 G(u) = 1/(u + 1) at those u → (u + 1)·G(u) = 1. L5 F(u) = (u + 1)·G(u) − 1, with three red zeros at u = 0, 1, 4 on a
  small u-number line. L6 F(u) = m·u(u − 1)(u − 4) (each factor under its root).
- **sol2-m**: L1 mark u = −1 on the u-line, "u + 1 = 0". L2 left side: (0)·G(−1) − 1 = −1 (the (u + 1) factor turns 0 and
  fades). L3 right side: m·(−1)(−2)(−5); show (−1)(−2) = 2, 2·(−5) = −10. L4 −10m = −1 → m = 1/10.
- **sol2-nine**: L1 x = 3 → u = 9; 9 × 8 × 5 = 360 (the factors 9, 9 − 1, 9 − 4 under u, u − 1, u − 4). L2 360/10 = 36 →
  10·G(9) − 1 = 36 (10 = 9 + 1 highlighted). L3 G(9) = 37/10 = P(3), green check "same answer". L4 tip card:
  "P(k) = 1/(something) → clear the fraction, zero out the bottom". hold 1.
- **traps** (chapter "Common traps"): one red card per line, each with its sum:
  L1 "1/(3² + 1) = 1/10 ✗ — P matches the fraction only at the 5 dots" (show the graph thumbnail: dashed vs purple split past 2).
  L2 B 19/5 = 38/10 ← 36 + 1 + 1 = 38 (the extra "+1" in red). L3 C 39/10 ← 360/10 slipped to 38, 38 + 1 = 39 (correct 36 shown
  beside in green). L4 D 37/9 ← divided by 3² = 9; correct bottom u + 1 = 9 + 1 = 10. L5–L6 E 23/5 ← (−1)(−2)(−4) = −8 instead
  of (−1)(−2)(−5) = −10 (the −4 red), m = 1/8, 360/8 = 45, 45 + 1 = 46, 46/10 = 23/5.
- **variant** (chapter "Your turn"): card "P has degree ≤ 4; P(k) = 1/(k² + 2) for k = −2, −1, 0, 1, 2. P(3) = ?".
- **try2**: pause card, Countdown seconds={5}, variant card visible; subtitle "Which u makes the bottom zero?".
- **variant-sol**: L1 u = x²; (u + 2)·G(u) − 1 with zeros at u = 0, 1, 4. L2 = m·u(u − 1)(u − 4). L3 u = −2: left = −1;
  right (−2)(−3)(−6) = −36 → −36m = −1 → m = 1/36. L4 u = 9: 360/36 = 10 → 11·G(9) − 1 = 10 → 11·G(9) = 11 (11 = 9 + 2).
  L5 badge "P(3) = 1" (chime at end), with "not 1/11" struck in red. hold 1.5.
- **recap** (chapter "Recap"): L1 rule card "P(k) = 1/(something): clear the fraction, zero out the bottom". L2 second card:
  mirror icon + "values read the same both ways → drop the odd powers". L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's" (dark) + "1/10?" (red). Figure: the graph, big — dashed 1/(x² + 1) curve,
the five green dots, the purple P between −2 and 2 only, and at x = 3 the red dot "1/10" crossed out plus a large "P(3) = ?".
No 37/10, no y-scale numbers, no choices, no captions.
