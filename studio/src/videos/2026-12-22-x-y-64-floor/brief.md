# Builder brief: 2026-12-22-x-y-64-floor

Question `amc_practice_amc10_algebra_template:c2-042` (AMC 10, level 4). Smallest value of x + y + 64/(xy²), x, y > 0.
Choices A 6, B 7, C 8, D 9, E 12. Answer **C, 8** at x = 2, y = 4. `verify.py` asserts everything below. 59 lines.
Hook pattern: guess first (as assigned). Sign-off: "Keep exploring!".
Algebra video: no figure. The "figure" is the expression card `x + y + \dfrac{64}{xy^2}` (≥ 72 px), top-centre, present from frame 0.
Use three colours consistently for the three terms: x = green #0cc281, y = purple #7b61ff, 64/(xy²) = orange/amber (e.g. #f59e0b).
Every fraction uses `\dfrac`; check all digits ≥ 48 px.

## Global rules
- Never show "8" as a result, the point (2, 4), or C highlighted before sol1-balance line 4 ("…The answer is C, eight!").
  (The product-16 warm-up "4 + 4 = 8" in sol1-tool line 1 is fine: it is a different sum; keep it in its own small table, not near the choice row.)
- Never show 16/y's minimum, y = 4 or x = 2 before sol1-balance line 2/3.
- No live slider/readout that sweeps through values (it would pass 8).
- In captions/screen say "x y squared" as `xy^2`, never `(xy)^2`.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Expression card at top from frame 0. L0: plug-in row under it, terms in their colours:
`4 + 4 + \dfrac{64}{4\cdot 16} = 4 + 4 + 1 = 9` (the 9 in a neutral grey chip). L1: a big "?" and a down arrow "lower?" next to the 9; text "Guess first!".

**question** (hold 0.5). Full question card: "x and y are positive real numbers. What is the smallest possible value of x + y + 64/(xy²)?"
L2: choice row A 6, B 7, C 8, D 9, E 12 (all neutral). L3 name line, no visual change.

**asked**. L0: chips "x > 0", "y > 0", "not just whole numbers" (e.g. show 2.5, 0.3 as faint examples). L1: Mark/highlight sweep under the expression, label "make it as SMALL as possible".

**try1** pause: question card + choices visible, `<Countdown seconds={5}>`.

**sol1-tool** (chapter "Solution 1: Freeze y, then balance"). Left panel "Tool: fixed product".
L0: header "product = 16". L1: table rows build one per phrase: `1 × 16 → 1 + 16 = 17`, `2 × 8 → 2 + 8 = 10`, `4 × 4 → 4 + 4 = 8` (last row green).
Optional: tiny rectangles of area 16 (1×16, 2×8, 4×4) with half-perimeter = sum — the square is the "rounder" one.
L2: rule pill "fixed product → smallest sum when EQUAL". L3: `t \cdot \dfrac{k}{t} = k`. L4: `\left(\sqrt t-\sqrt{\dfrac kt}\right)^2`.
L5: `= t - 2\sqrt k + \dfrac kt` (show the middle term: `2\sqrt t\sqrt{k/t} = 2\sqrt k`, small grey note). L6: `\ge 0` appended, then boxed `t + \dfrac kt \ge 2\sqrt k`.
L7: `= \text{ only when } t = \dfrac kt` (green). Keep this boxed rule in a corner for sol1-freeze/balance.

**sol1-freeze**. Expression card at top; L0: the y term greys out with a snowflake/lock icon "frozen", x (green) and 64/(xy²) (amber) stay bright.
L1: `x \cdot \dfrac{64}{xy^2}` → strike both x with a `\cancel` (top and bottom) → `= \dfrac{64}{y^2}`. L2: label "fixed (y frozen)" + point at the boxed tool.
L3: `x + \dfrac{64}{xy^2} \ge 2\sqrt{\dfrac{64}{y^2}}`. L4: `= 2\cdot\dfrac{8}{y} = \dfrac{16}{y}`. L5: `x = \dfrac{64}{xy^2} \Rightarrow x^2=\dfrac{64}{y^2} \Rightarrow x = \dfrac 8y`
(show the in-between row; the voice says "the two terms are equal"). L6: whole-sum row `x + y + \dfrac{64}{xy^2} \ge y + \dfrac{16}{y}` (y un-greyed).

**sol1-balance** (hold 1). L0: y unlocks; `y \cdot \dfrac{16}{y} = 16` "fixed again!". L1: `y + \dfrac{16}{y} \ge 2\sqrt{16} = 8`.
L2: `y = \dfrac{16}{y} \Rightarrow y = 4`, then `x = \dfrac 84 = 2`. L3: check row in colours `2 + 4 + \dfrac{64}{32} = 2 + 4 + 2`.
L4: `= 8` + Answer badge "C · 8" (choice row C turns green), chime at END of line 4.
Optional mini table (not required) in a corner: (x, y) = (4, 4) → 9, (2, 2) → 12, (2, 4) → 8, all shown only on/after L4.

**sol2-split** (chapter "Solution 2: Split y in half"). L0: title "AM-GM, 4 numbers". L1: `\dfrac{a+b+c+d}{4} \ge \sqrt[4]{abcd}` (all positive).
L2: try 3 parts: `x \cdot y \cdot \dfrac{64}{xy^2} = \dfrac{64}{y}` with a red "not fixed" stamp. L3: highlight the `y^2` in the denominator (pulse), two purple y slots above it, one filled.
L4: the purple y term splits into two pills `\dfrac y2 + \dfrac y2` (animate one pill becoming two halves; sum row `x + \dfrac y2 + \dfrac y2 + \dfrac{64}{xy^2}`).
L5: product row `x \cdot \dfrac y2 \cdot \dfrac y2 \cdot \dfrac{64}{xy^2}` → `\dfrac{64\,x\,y^2}{4\,x\,y^2}` with x and y² cancelled (strike each cancelled term, top AND bottom), 4 left in the bottom.
L6: `= \dfrac{64}{4} = 16` with a green "constant" stamp.

**sol2-finish** (hold 1). L0: `x + \dfrac y2 + \dfrac y2 + \dfrac{64}{xy^2} \ge 4\sqrt[4]{16} = 4 \cdot 2 = 8`.
L1: four boxes each "= 2"; fill `x = 2`, `\dfrac y2 = 2`. L2: `y = 4`, `\dfrac{64}{2\cdot 16} = \dfrac{64}{32} = 2` ✓ (green check). L3: pill "pick it when you can split terms to make the product constant".

**traps** (chapter "Common traps"). One trap card per choice, red border, choice letter + value:
- L0–2 **E 12**: `3\sqrt[3]{64} = 3\cdot 4 = 12` ✗; L1: `x\cdot y\cdot\dfrac{64}{xy^2} = \dfrac{64}{y}` "changes with y"; L2: `2 + 2 + \dfrac{64}{8} = 2+2+8 = 12`, "8 < 12".
- L3–4 **D 9**: `4 + 4 + 1 = 9`; L4: "x = y ✗ — best point: x = 2, y = 4 (y = 2x)".
- L5–6 **A 6**: `2 + 2 + 2 = 6?` then L6: `x = 2,\ y = 2 \Rightarrow \dfrac{64}{2\cdot 4} = 8` ✗ (the third term is 8, not 2).
- L7 **A 6 & B 7**: number line 5–13 with a green wall at 8, 6 and 7 shown left of it in red, "nothing below 8".

**variant** (chapter "Your turn: a variant"). Card `a + b + \dfrac{4}{a^2 b}` (a > 0, b > 0). L1: highlight the `a^2` with a "?" ("which letter is squared?"). Don't show the answer.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). L0: `\dfrac a2 + \dfrac a2 + b + \dfrac{4}{a^2b}`. L1: `\dfrac a2\cdot\dfrac a2\cdot b\cdot\dfrac{4}{a^2 b} = \dfrac{4a^2b}{4a^2b} = 1` (cancel strikes).
L2: `\ge 4\sqrt[4]{1} = 4`. L3: boxes `\dfrac a2 = 1,\ b = 1,\ \dfrac{4}{a^2b} = 1` → a = 2, b = 1. L4: `2 + 1 + \dfrac44 = 4` + green badge "4" (chime at end).

**recap** (chapter "Recap", hold 1.5). L0: key-idea card "Smallest sum? Make the PRODUCT of the parts a constant." L1: second line "Split a term into equal pieces; check every piece can be equal." with the mini picture y → y/2 + y/2.
L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Beat 9?"** ("9" in red). Figure: the big expression `x + y + \dfrac{64}{xy^2}` in the three term colours, and under it
the plug-in `4 + 4 + 1 = 9` with the 9 circled red and a down arrow. Never 8, never (2, 4), no choice row.
Title "x+y+64/(xy²): How Low Can It Go? | AMC 10 AM-GM" shares no word with the hook.
Title pairs considered: (1) "x+y+64/(xy²): How Low Can It Go?" + "Beat 9?" (chosen: the expression is the search key and the hook adds the concrete 9 to beat);
(2) "Can x+y+64/(xy²) Go Below 9?" + "Guess the Floor" (runner-up: puts 9 in the title, leaving the thumb vague);
(3) "Smallest Value of x + y + 64/xy²" + "Under 9?"; (4) "Split y in Half to Find the Minimum" + "x = y = 4?" (gives the method away);
(5) "The 64/(xy²) Minimum Puzzle" + "Lower Than 9?".
