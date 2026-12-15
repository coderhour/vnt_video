# Builder brief: 2026-12-15-cents-add-to-one

Question `amc_practice_amc10_mixed_template:c4-102` (AMC 10, level 5): how many real x with 1/10 < x < 10 satisfy
{x} + {1/x} = 1 ({t} = fractional part)? Choices A 7, B 8, C 14, **D 16** (correct_index 3), E 17.
Variant: same equation, 1/2 < x < 5 → **3**. `verify.py` asserts every number below (exhaustive floor-pair solve + float scan).
App-first (`"mp4": "pending"`): build scenes and stills, do NOT render video.mp4.
58 lines (≈ 6:30). No `caption_digits` (captions = the spoken words; overrides only for the two price lines).

Hook pattern: **real-world setup** (as assigned): two price tags whose cents make one dollar.
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.

## Packaging
- Title (54 chars): **{x} + {1/x} = 1: How Many x? | AMC 10 Fractional Parts**
- Thumb hook: **"Think It's 14?"** ("14" in red `#ef4343`; 14 is the stop-at-k=9 trap). Shares no word with the title.
- Pairs considered:
  1. "{x} + {1/x} = 1: How Many x? | AMC 10 Fractional Parts" / "Think It's 14?" ← chosen
  2. "How Many x Make {x} + {1/x} = 1? | AMC 10 Algebra" / "Think It's 14?"
  3. "{x} + {1/x} = 1: How Many Solutions? | AMC 10 Algebra" / "Only 8?"
  4. "Two Leftovers That Make Exactly 1 | AMC 10 Algebra" / "Cents Make a Dollar?" (vague, no problem object)
  5. "Between 1/10 and 10: How Many x Work? | AMC 10 Fractional Parts" / "x and 1/x?" (63 chars, over 60)
  Why #1 beat #2: same hook (the problem's own equation first), but it ends in the exact search words "Fractional Parts",
  which a parent/kid types for this topic; "Algebra" is generic.
- Query test: "AMC 10 fractional part problem", "fractional part of x plus fractional part of 1/x", "x + 1/x integer" →
  title + description lines 1 and 4.
- Description: `CHAPTERS` is a placeholder line; replace with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Think It's 14?" at 96 px, left column.
- Figure (right ~60%): the video's U curve y = x + 1/x on a linear grid, x from 0 to 10.5, y from 0 to 11.
  Plot it on x ∈ [0.1, 10] only (y = 10.1 at both ends; minimum (1, 2)). Two vertical dashed grey walls at x = 1/10 and
  x = 10 labelled "1/10" and "10". ONE red dashed horizontal line at y = 10 labelled "10?" (the edge trap). Under the curve,
  KaTeX \(\{x\}+\left\{\dfrac1x\right\}=1\) small-ish (≥ 56 px). NO other horizontal levels, no dots on the curve, no count
  (drawing 3..10 levels with crossings would let a viewer count 16).

## Global rules
- Never show "16" (or a total) before sol1-graph line 10 ("So the answer is D, sixteen!"). The count "8" of solutions above
  one appears on sol1-graph line 5 — fine; the doubling to 16 appears only on line 9/10 (show "8 + 8" on line 8, "= 16" with
  the green Answer on line 10). Chime at END of line 10.
- Never show the variant answer "3" before variant-answer line 1 (the k = 3, 4, 5 list) / line 4 ("answer is three, not six").
- Never speak a decimal; decimals (9.899, 10.908, 2.618…) may appear on screen as "≈" side labels only where the brief says.
- All x-graphs: linear x-axis, y up (maths plane). Curve drawn from the same formula as verify.py: y = x + 1/x.
- Fractional part notation on screen: \(\{x\}\) and \(\left\{\dfrac1x\right\}\). "Leftover" in voice = fractional part;
  label the first use on screen "leftover = fractional part".

## Scenes

### intro (chapter "The question") — 2 lines, ≤ 8 s
Figure from frame 0: two price tags (rounded tag shapes with a hole + string), "Pen $4.30" and "Pad $2.70", side by side.
- L0: tags visible from frame 0; the cents ".30" and ".70" get a green `Mark` sweep as they are said.
- L1: ".30 + .70 = 1.00" row under the tags, then "$4.30 + $2.70 = $7.00" (whole, green check). On the right edge, fade in the
  teaser equation \(\{x\}+\{\tfrac1x\}=1\) (no window yet), so the link "cents ↔ fractional parts" is planted.

### question — 7 lines (full question card on screen at the start, by ~8 s)
Card: prompt text (definition of {t} = t − ⌊t⌋, window 1/10 < x < 10, the equation) + choice row A 7, B 8, C 14, D 16, E 17.
- L0 "Hi, I'm Vantee." (shared name clip).
- L1–L2: highlight the definition; a mini example chip "{4.30} = 0.30" (positive numbers: the part after the decimal point).
- L3: highlight "1/10 < x < 10". L4: highlight the equation. L5–L6: choice chips light up A–C, then D–E as read.

### asked — 2 lines
- L0: number line from 1/10 to 10 with OPEN circles at both ends ("can't touch either end").
- L1: the equation with the two price tags shrunk beside it: tag "{x}" and tag "{1/x}", "+ = 1".

### try1 (pause, hold 5) — `<Countdown seconds={5}>`, question card still visible.

### sol1-cents (chapter "Solution 1: the cents trick and a graph") — 7 lines
Right panel: rows of KaTeX, one idea per row.
- L1: \(x = a + p\), \(\dfrac1x = b + q\) with "a, b whole; p, q leftovers (0 ≤ p, q < 1)". Colour p and q green (the cents).
- L2: \(p + q = 1 \Rightarrow x + \dfrac1x = a + b + 1\) → badge "whole!". Small callback to the price tags ($4.30 + $2.70 = $7).
- L3: "backwards" arrow; row \(0 \le p + q < 2\).
- L4: row "\(x+\frac1x\) whole ⇒ p + q whole ⇒ p + q = 0 or 1" (two chips "0" and "1").
- L5: chip "0" → "p = 0 → x is whole".
- L6: "whole x: {x} = 0, and {1/x} < 1 → sum < 1" → red ✗ on the "0" chip. So p + q = 1.
- L7: boxed new question: "\(x+\dfrac1x = k\) (a whole number), x not whole". Keep this box pinned top-right for sol1-graph.

### sol1-graph — 11 lines (hold 1.0)
Left 60%: maths plane, x from 0 to 10.5 (ticks 1…10), y from 0 to 11 (ticks 1…11), y up. Curve y = x + 1/x.
- L0: draw the curve for x ∈ [1, 10] only, left to right (a dot rides the curve).
- L1: dots + labels at (1, 2), (2, 5/2), (3, 10/3). L2: (5, 26/5), (10, 101/10). Labels as fractions/mixed numbers
  "2½", "3⅓", "5⅕", "10 1/10" (KaTeX \(10\tfrac1{10}\) ok, ≥ 48 px digits). A mini table on the right is fine too.
- L3: small arrows "x ↑ a lot, 1/x ↓ a little" (e.g. from x = 2 to 3: x +1, 1/x −1/6).
- L4: highlight the y-range on the y-axis from 2 to 10.1 (a green bracket), the curve has no gaps.
- L5: horizontal dashed levels y = 3, 4, …, 10 appear one at a time (tick SFX optional), each with a dot where it meets the curve;
  x-values of the dots (from verify.py): 2.618, 3.732, 4.791, 5.828, 6.854, 7.873, 8.887, 9.899. Counter "×8". The y = 10 level
  meets the curve at x ≈ 9.899, just left of x = 10 — draw the x = 10 wall dashed so the dot is visibly inside.
  Do NOT draw a y = 2 level dot as a solution (that is x = 1). Show the label "8 solutions above 1".
- L6: "mirror": the left branch x ∈ [0.1, 1] fades in (steep, from (0.1, 10.1) down to (1, 2)), plus a swap card
  "x ↔ 1/x: \(x+\frac1x = \frac1x + x\)".
- L7: each right dot sends a twin to the left branch, ONE at a time with a faint arc (same level y = k): twins at
  x = 0.382, 0.268, 0.209, 0.172, 0.146, 0.127, 0.113, 0.101. On a linear axis these crowd into [0.1, 0.4]; add a zoom
  inset strip "1/10 … 1" (number line magnified, 0.1 to 1) carrying the eight twin dots so they are countable.
- L8: "8 + 8" row. L9: dot at (1, 2) gets a red ✗ with "{1} + {1} = 0 + 0 = 0".
- L10: green `Answer` "D  16" + chime at end of line.

### sol2 (chapter "Solution 2: solve the quadratic") — 10 lines
Equation rows on the right panel; left: a small k-table that fills in.
- L0: \(x + \dfrac1x = k\). L1: \(x^2 - kx + 1 = 0\) (show the in-between row "× x:  \(x^2 + 1 = kx\)" first).
- L2: "roots multiply to 1" → \(r \cdot \dfrac1r = 1\), pair chip "r and 1/r".
- L3: k = 2: \(x^2 - 2x + 1 = (x-1)^2\) → root 1, red ✗.
- L4: k ≥ 3: "r > 1, 1/r < 1" (two arrows on a mini number line).
- L5: \(r = \dfrac{k + \sqrt{k^2-4}}{2}\).
- L6: k = 10: \(r = \dfrac{10+\sqrt{96}}{2} = 5 + \sqrt{24}\), side note "√24 < 5 → r < 10" (✓ green). Optional "≈ 9.90".
- L7: k = 11: \(r = \dfrac{11 + \sqrt{117}}{2}\), side note "√117 > 9 → r > (11+9)/2 = 10" (✗ red). Optional "≈ 10.91".
- L8: k-table: k = 3, 4, …, 10 → "8 values × 2 roots = 16".
- L9: two chips "Graph: shows why" / "Formula: checks the edge exactly".

### traps (chapter "Common traps") — 6 lines; red trap cards, one per choice
- L0–L2: card "C 14": "stop at k = 9 → 7 × 2 = 14". L1 shows the wrong thought "x < 10 ⇒ sum < 10" crossed out; L2 shows
  "x → 10: sum → 10 1/10" and the k = 10 dot at x ≈ 9.899 inside the wall (reuse the graph thumbnail).
- L3: card "B 8": "only x > 1: 8 + 0 = 8 (twins forgotten)".
- L4: card "A 7": "only x > 1 and stop at 9: k = 3…9 → 7".
- L5: card "E 17": "16 + 1 (x = 1) = 17", with "{1} + {1} = 0 ≠ 1".

### variant (chapter "Your turn: a variant") — 2 lines
Card: \(\{x\}+\left\{\dfrac1x\right\}=1\), \(\dfrac12 < x < 5\). Number line from 1/2 to 5 with open ends (note it is NOT
symmetric around 1 — but don't say it; just draw it to scale).

### try2 (pause, hold 5) — `<Countdown seconds={5}>`, variant card visible.

### variant-answer — 5 lines
Reuse the plane with x from 0 to 5.5, y from 0 to 6, curve on x ∈ [0.5, 5] (y = 2.5 at x = 0.5, y = 5.2 at x = 5).
- L0: right branch on [1, 5], endpoint label "5⅕". L1: levels y = 3, 4, 5 with dots at x ≈ 2.618, 3.732, 4.791; "3 solutions".
- L2: left branch on [0.5, 1] only (from (0.5, 2.5) to (1, 2)); shade the y-band 2 to 2.5, no whole number inside.
- L3: twin dots at 0.382, 0.268, 0.209 drawn faint OUTSIDE the window, left of a dashed wall at x = 1/2, labelled "below 1/2".
- L4: green Answer "3" with a small red strike "not 6"; chime at end.

### recap (chapter "Recap") — 3 lines
- L0: key-idea card: "{x} + {y} = 1 ⟹ x + y is whole" (with the price-tag icon). L1: "leftover puzzle → whole-number puzzle,
  then count the twins x ↔ 1/x".
- L2: `<SignOff text="Keep that pencil moving!" />`.
