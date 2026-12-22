# Builder brief: 2026-12-22-fifth-powers-sum-33

Question `amc_practice_amc10_algebra_template:c1-846` (AMC 10, level 4): real x, y with x + y = 3 and x⁵ + y⁵ = 33; find x² + y².
Answer **C, 5** (x, y = 1 and 2). `verify.py` checks every identity, the spread formula, the traps and the variant (answer 10).
Hook pattern: **trap-first** (−5, the value the algebra's second root gives). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"` on recap L2).
60 lines. No figure in the bank: this is an algebra video. Its recurring visuals are the **equation card** and the **spread graph** below.
App-first (`"mp4": "pending"`): no full render.

## Packaging
Title: `Fifth Powers Add to 33: Find x² + y² | AMC 10 Algebra` (53 chars).
Pairs considered:
1. "Fifth Powers Add to 33: Find x² + y²" + thumb "Think It's −5?"  <- chosen
2. "x + y = 3, x⁵ + y⁵ = 33: Find x² + y²" + "Not −5!"
3. "The Algebra Says −5. It's Wrong!" + "x² + y² = ?"
4. "Sum 3, Fifth Powers 33: What's x² + y²?" + "Squares Sum?"
5. "Why x² + y² Can't Be −5" + "Fifth Powers!"
#1 beats #2: same search words (fifth powers, x² + y²) but reads aloud in the feed; #2 is all symbols. Its thumb names the real trap (choice A) and shares no key word with the title.

**Thumb** (`ThumbFrame`, chip "AMC 10 Practice"): hook **"Think It's −5?"** in red #ef4343 at 96 px.
Figure = the equation card, big (KaTeX ≥ 90 px), centred-right: `x + y = 3`, `x^5 + y^5 = 33` (two rows, dark #333),
then `x^2 + y^2 = \,?` in primary #0cc281 with a large "?". No 1, 2, 5 or the pair anywhere. No number line with dots.

## Recurring visuals
- **Equation card** (top-left sticky after the question scene, ~520 × 200 px): `x + y = 3`, `x^5+y^5=33`, goal `x^2+y^2=?`.
- **Power-sum ladder** (Solution 2, right panel, one row per rung, kept on screen as it grows):
  `x^2+y^2 = 9-2p`, `x^3+y^3 = 27-9p`, `x^5+y^5 = (9-2p)(27-9p)-3p^2`, then `= 243-135p+15p^2`. Each row ≤ x 1880.
- **Spread graph** (sol1-spread): maths-coordinate plane, y up. x-axis "gap d" from 0 to 1.5 (ticks 0, 0.5, 1, 1.5);
  y-axis "x⁵ + y⁵" from 0 to 250 (ticks 0, 50, 100, 150, 200, 250). Curve f(d) = 243/16 + 67.5 d² + 15 d⁴ (same formula as `spread()` in verify.py):
  f(0) = 15.19, f(0.5) = 33, f(1) = 97.69, f(1.5) = 243. Dashed horizontal line y = 33 (purple #7b61ff), crossing at d = 0.5.
  Small note under the axis: "d < 0 just swaps x and y". Above the graph, a number line −1 … 4 with a centre tick at 1.5 and two dots at 1.5 ± d.

## Global rules
- Never show 5 as the answer, the sum 1 + 4, or a "C" highlight before sol1-guess L3 ("…one plus four, which is five").
- Never show the pair 1 and 2 before sol1-guess L2. Never show p = 2 / p = 7 before sol2-solve L2.
- In the spread animation, dots move only after sol1-spread L2; they land on 1 and 2 (d = 0.5) only on L5–L6. No live x² + y² readout anywhere.
- Variant: never show 10, p = 3 or p = 13 before variant-sol L3; the pair 1 and 3 only on L4.
- −5 in the hook is the TRAP: always draw it struck through / red with the label "trap", never green.
- All equations in KaTeX, ≥ 48 px; fractions with `\dfrac`. Captions come from `captions` in narration.json (`caption_digits`).
- Choice lines read "Choice A, −5 …" — chips A −5, B 0, C 5, D 7, E 9.

## Scenes
**intro** (chapter "The question", ≤ 8 s)
- frame 0: equation card centred big (`x+y=3`, `x^5+y^5=33`, `x^2+y^2=?`).
- L0: a red chip "−5" pops next to "?" and gets a red strike + label "trap".
- L1: a faint algebra stub `p^2-9p+14=0` slides in under it with an arrow to the struck −5 ("the algebra makes it"). Keep it small; no p values shown.

**question**
- L0 "Hi, I'm Vantee.": card stays.
- L1: card header "AMC 10-style", "Real numbers x and y satisfy" + `x + y = 3` row highlights.
- L2: `x^5+y^5=33` highlights, then the question `x^2+y^2 = ?`. Full card on screen by ~8 s.
- L3: choices row A −5, B 0, C 5, D 7, E 9, each chip lights as read.

**asked**
- L0: two boxes "x" and "y" joined by a brace "= 3"; under them "fifth powers → 33".
- L1: goal box "x² + y² = ?" in primary; small pill "real numbers" (keep it, it matters at sol2-check).
Then the card shrinks to the top-left sticky.

**try1** pause: Countdown seconds=5; question + choices visible.

**sol1-guess** (chapter "Solution 1: test whole numbers")
- L0: table header "x | y | x⁵ + y⁵".
- L1: row `0 | 3 | 0 + 243 = 243` in red, "too big".
- L2: row `1 | 2 | 1 + 32 = 33` in green with a check.
- L3: `x^2+y^2 = 1 + 4 = 5` (answer chip C 5 appears, soft chime at line END).

**sol1-spread**
- L0: a "lucky guess ≠ proof" pill; number line −1 … 4 appears.
- L1: both dots at 1.5 (centre tick); readout `1.5^5 + 1.5^5 \approx 15.2`.
- L2: labels `1.5 + d` and `1.5 - d`; dots move apart symmetrically (stop at d ≈ 0.3, NOT 0.5 yet).
- L3: expansion rows with a = 1.5 (label "a = 1.5"):
  `(a+d)^5 = a^5 + 5a^4d + 10a^3d^2 + 10a^2d^3 + 5ad^4 + d^5`
  `(a-d)^5 = a^5 - 5a^4d + 10a^3d^2 - 10a^2d^3 + 5ad^4 - d^5`
  strike the ±5a⁴d, ±10a²d³, ±d⁵ pairs together (both members of each pair struck).
- L4: result row `\approx 15.2 + 67.5\,d^2 + 15\,d^4` with "+" signs highlighted green.
- L5: spread graph draws left to right; dashed line y = 33; one crossing dot at d = 0.5, "only once".
- L6: number-line dots slide to 1 and 2; "pair 1 and 2" + chip "C 5" (already found; re-flash).

**sol2-setup** (chapter "Solution 2: sum and product")
- L0: title "sum & product".
- L1: `x + y = 3`, `xy = p` as two labelled boxes.

**sol2-low**
- L0: `(x+y)^2 = x^2 + 2xy + y^2` → `9 = x^2+y^2 + 2p`.
- L1: ladder row 1 `x^2+y^2 = 9-2p` with a "target" star.
- L2: `(x+y)^3 = x^3+y^3+3xy(x+y)` → `27 = x^3+y^3 + 9p` (show 3·p·3 = 9p).
- L3: ladder row 2 `x^3+y^3 = 27-9p`.

**sol2-fifth**
- L0: `(x^2+y^2)(x^3+y^3)` with arrows from ladder rows 1 and 2.
- L1: expands to `x^5 + x^2y^3 + x^3y^2 + y^5`; colour the two middle terms purple ("extras").
- L2: `x^2y^3 + x^3y^2 = x^2y^2(x+y) = p^2 \cdot 3 = 3p^2`.
- L3: ladder row 3 `x^5+y^5 = (9-2p)(27-9p) - 3p^2`.

**sol2-expand**
- L0: `(9-2p)(27-9p) = 243 - 81p - 54p + 18p^2` (four products appear one by one).
- L1: `18p^2 - 3p^2 = 15p^2`.
- L2: ladder row 4 `x^5+y^5 = 243 - 135p + 15p^2`.

**sol2-solve**
- L0: `243 - 135p + 15p^2 = 33` → subtract 33.
- L1: `15p^2 - 135p + 210 = 0` → `÷15`.
- L2: `p^2 - 9p + 14 = (p-2)(p-7) = 0` → chips `p = 2`, `p = 7`.

**sol2-check**
- L0: two branches from `9 - 2p`.
- L1: `p = 7`: `9 - 14 = -5` in red; note "x² ≥ 0, y² ≥ 0 → sum ≥ 0".
- L2: big red X on the p = 7 branch, "no real x, y". (Optional small check: `t^2 - 3t + 7`, "3² − 4·7 < 0".)
- L3: `p = 2`: `9 - 4 = 5` green, and `1 \times 2 = 2` ✓; answer chip "C 5".

**sol2-when**
- L0/L1: two cards side by side: "Test whole numbers: quick when numbers look friendly" / "Sum & product: always works, proves nothing else hides".

**traps** (chapter "Common traps") — one red card per wrong choice, each with its sum:
- L0: A −5: "keeps p = 7 → 9 − 14 = −5".
- L1: B 0: "x² + y² = 0 → x = y = 0, but x + y = 3".
- L2: same card adds "even split 1.5, 1.5: 2.25 + 2.25 = 4.5 = the smallest".
- L3: D 7: "takes p = 1 → 9 − 2 = 7".
- L4: same card: "p = 1 → 243 − 135 + 15 = 123 ≠ 33".
- L5: E 9: "(x + y)² = 9, forgot the 2xy".
- L6: same card: "xy = 0 → 0 and 3 → 243 ≠ 33".

**variant** (chapter "Your turn: a variant")
- L0: card `x + y = 4`, `x^5 + y^5 = 244`.  L1: `x^2+y^2 = ?`.

**try2** pause: Countdown seconds=5, variant card visible.

**variant-sol** (ladder again with s = 4)
- L0: `x^2+y^2 = 16-2p`, `x^3+y^3 = 64-12p`.
- L1: `x^5+y^5 = (16-2p)(64-12p) - 4p^2 = 1024 - 320p + 20p^2`.
- L2: `= 244` → `÷20` → `p^2 - 16p + 39 = 0`.
- L3: `(p-3)(p-13) = 0`; `p = 13 → 16 - 26 = -10` red X.
- L4: `p = 3 → 16 - 6 = 10` green; "1 and 3: 1 + 243 = 244 ✓" (chime at line end).

**recap** (chapter "Recap")
- L0: rule card: "Known sum? Call the product p. Build each power sum from the sum and p."
- L1: second line: "Solve for p → drop any p real numbers can't make (x² + y² < 0)."
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.
