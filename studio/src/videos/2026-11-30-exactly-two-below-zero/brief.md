# Builder brief: 2026-11-30-exactly-two-below-zero

Question amc_practice_amc10_algebra_template:c1-657. Answer 4 (choice C). Variant answer 8.
Hook pattern: real-world setup (valley trail below sea level). Sign-off: "Happy solving!" (`SignOff text="Happy solving!"`).
59 lines. Do not change maths or meaning; list any TTS rewording.

## Visual language
Main figure: maths plane (y up), x from -6 to 8, y from -6 to 6, x-axis = "sea level" (pale blue band below the axis,
#0cc281-free; use a soft blue fill under y=0). Integer "mile markers" = small dots on the x-axis at every integer.
A marker turns blue-filled + a green ring when f(x) < 0 (strictly), grey when f(x) = 0 (boundary: NOT counted, small "= 0" tag).
f_k(x) = x^2 - kx + k + 3. Curves (all checked in verify.py):
- k=7: roots 2, 5; vertex (3.5, -2.25); below zero at x = 3, 4.
- k=-3: roots -3, 0; vertex (-1.5, -2.25); below zero at x = -2, -1.
- k=8: roots 4 ± √5 ≈ 1.76, 6.24; vertex (4, -5); below at 2,3,4,5,6 (f(2)=f(6)=-1).
- k=-4: roots -2 ± √5 ≈ -4.24, 0.24; vertex (-2, -5); below at -4..0.
Caution: every curve in the family passes through (1, 4). When two curves are on screen together they cross there; leave it unlabelled (no unspoken numbers).
Draw one curve at a time (fade the previous one to a faint ghost). Never tween k continuously through non-integer values on screen; step k.

## Scenes
- **intro** (0:00, ≤ 8 s): figure from frame 0: the k=7 valley under a sea-level band, the mile-marker dots, with 3 and 4 glowing blue. Small text "exactly 2 markers below sea level". Line 2: label the curve "y = x² − kx + k + 3" with "k" pulsing (tunable).
- **question**: full question card: "For an integer k, exactly 2 integers x satisfy x² − kx + k + 3 < 0. What is the sum of all possible values of k?" Choices A −3, B 0, C 4, D 7, E 11 (Choices row, ≥ 48 px). Full card up by ~8 s.
- **asked** L0: show y = x² − kx + k + 3 as the valley. L1: highlight "< 0" ↔ region below the axis (blue band). L2: Mark "exactly 2" and "sum of all possible k".
- **try1**: PauseCard, Countdown seconds=5, question visible.
- **sol1-dip** L1: "discriminant > 0" + Tex `k^2-4k-12 > 0`. L2: `k^2-4k-12=(k-6)(k+2)`. L3: number line for k with open circles at −2 and 6, shading k < −2 and k > 6 green; middle stretch grey. L4: middle stretch labelled "0 integers" (optionally show a k=2 curve staying above the axis, vertex (2, 1): f = (x−2)²+1 — only if you label nothing new; otherwise skip).
- **sol1-right** L0: draw k=7. L1: Tex `x^2-7x+10=(x-2)(x-5)`. L2: markers 2 and 5 grey ("= 0"), 3 and 4 blue; badge "2 ✓". L3: draw k=8 (k=7 ghost), Tex `4-\sqrt5,\ 4+\sqrt5`. L4: show "≈ 1.76" and "≈ 6.24" at the roots (on screen only; voice says "just under two / just over six"). L5: markers 2,3,4,5,6 turn blue one by one (count 1..5), red badge "5 ✗". L6: small arrow "k = 9, 10, … wider" (optionally ghost k=9 roots (9 ± √33)/2 ≈ 1.63, 7.37 — no number labels).
- **sol1-left** L0: draw k=−3. L1: Tex `x^2+3x=x(x+3)`. L2: markers −3, 0 grey, −2, −1 blue, badge "2 ✓". L3: draw k=−4, Tex `-2\pm\sqrt5`. L4: markers −4..0 blue (count to 5), red "5 ✗". L5: Tex `7+(-3)=4`, Answer reveal "4" (choice C highlighted), chime at line END.
- **sol2** (number-line + right equation panel, one idea per row):
  L1 `\text{gap}=\sqrt{k^2-4k-12}` with a bracket between the two roots on a k=7 sketch. L2 `k^2-4k-12=(k-2)^2-16`.
  L3–L4: number line with integer ticks; a window of width 1 slides (step) showing ≤ 1 dot inside; then a window of width 3.2 showing ≥ 3 dots inside. L5: `1<\text{gap}\le 3`.
  L6: `1<(k-2)^2-16\le 9`. L7: `17<(k-2)^2\le 25`. L8: list squares 16, 25, 36 with only 25 inside the bracket (17, 25]. L9: `k-2=\pm5 \Rightarrow k=7,\ -3`.
  L10: two green checks referencing Solution 1. L11: k number line with 2 marked, arrows "5" each way to −3 and 7; `(-3)+7=4`. L12: text "Pick it when you can't guess where to start".
- **traps** (trap cards, red for wrong):
  A/D card: "−3 alone" and "7 alone" → "only one side checked"; correct pair −3 + 7 = 4.
  B card: `7+(-7)=0`; then k=−7: x² + 7x − 4 < 0, roots ≈ −7.53 and 0.53 → integers −7…0 = 8 (show as 8 blue dots on a number line, not the main plane), red "8 ✗"; mirror point 2 (not 0).
  E card: "11 needs another k": k number line: −2…6 → "0", k ≤ −4 or k ≥ 8 → "5 or more", only −3 and 7 → "2".
- **variant** L0–L1: card "x² − kx + 2k < 0 has exactly 2 integer solutions. Sum of all possible k?" (no choices).
- **try2**: PauseCard, Countdown seconds=5, variant visible.
- **variant-answer** L0 `k^2-8k=(k-4)^2-16`. L1 `17<(k-4)^2\le25`. L2 `k-4=\pm5\Rightarrow k=9,\ -1`. L3 curve y = x² − 9x + 18 = (x−3)(x−6), vertex (4.5, −2.25), markers 4, 5 blue. L4 curve y = x² + x − 2 = (x+2)(x−1), vertex (−0.5, −2.25), markers −1, 0 blue. L5 `9+(-1)=8`, answer badge 8, chime at line end. (Both variant curves pass through (2, 4); leave it unlabelled.)
- **recap** L0: gap bracket between two roots with dots inside. L1: rule card `1<\text{gap}\le3` → "then check". L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): "Think It's 7?" with "7" in red (#ef4343) — the one-side trap. Must not show 4.
Figure: big valley parabola (k=7 shape) dipping under a blue sea-level band, integer marker dots on the axis with two glowing blue under the water, and a tag "k = ?" on the curve. No equation text beyond "k = ?".
Title: "Only Two Integers Below Zero | AMC 10 Quadratic Inequality" (hook shares no words with the title).
