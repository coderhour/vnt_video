# Builder brief: 2026-12-01-secret-button-three-presses
Question amc_practice_amc10_algebra_template:c2-060. f(x) = x - 6/x, sum of all real x with f(f(f(x))) = 5. Answer 5 (B). Variant answer 1.
Hook pattern: real-world setup (a calculator "secret button" = f). Sign-off: "See you at the next one!"
Recurring visual: a calculator-style key labelled f (rounded rect, secondary #7b61ff) and a press chain
`x -> [f] -> [f] -> [f] -> 5`. The whole video works on a BACKWARDS TREE, drawn left-to-right as
layer 3 (start, 8 x's) | layer 2 (4 middle y's) | layer 1 (2 w's) | 5, or top-down with 5 at the top. Recommend top-down:
row 0 = "5" (top, y≈170), row 1 = w's (y≈330), row 2 = y's (y≈500), row 3 = x's (y≈680, 8 small dots, no exact values needed).
Keep the stage above y≈860. Equations go on a right panel (x≥1100) when the tree is on the left (x 120–1050).

## intro (2 lines, figure from frame 0)
- L0: calculator with one big key "f" and screen; under it Tex `f(x) = x - \dfrac{6}{x}`.
- L1: the key presses three times (3 bounce beats, counter "×1 ×2 ×3"), screen ends on 5. Chain `? → f → f → f → 5` appears.

## question (5 lines)
- Question card: `f(x)=x-\dfrac{6}{x}`, "Sum of all real x with f(f(f(x))) = 5?" (Tex `f(f(f(x)))=5`). Full card by ~8 s.
- L2/L3: Choices row A 0, B 5, C 15, D 20, E 40 (Choices helper). L4 name line.

## asked (3 lines)
- L0: highlight the chain, "3 presses → 5". L1: Mark-sweep "sum of ALL real x". L2: small note `x ≠ 0` (6/0 crossed out in red).

## sol1-last (6 lines) — tree row 0 → row 1
- L1: "5" at the top of the tree; Tex `f(w)=5`.
- L2: `w-\dfrac{6}{w}=5`, then "×w" arrow. L3: `w^2-5w-6=0`. L4: `(w-6)(w+1)=0` → two branches from 5 down to nodes **6** and **−1** (draw the branches on this line).
- L5: check chips `6-1=5 ✓`, `-1+6=5 ✓` under each node (success green).

## sol1-middle (7 lines) — row 1 → row 2
- L0: highlight node −1; Tex `f(y)=-1`. L1: `y^2+y-6=0`, `(y-2)(y+3)=0`. L2: branches from −1 to **2** and **−3**; a brace under the pair with "2 + (−3) = −1".
- L3: highlight node 6; `y^2-6y-6=0`. L4: `y=\dfrac{6\pm\sqrt{60}}{2}` (quadratic formula row — keep this in-between row). L5: `y=3\pm\sqrt{15}`; branches from 6 to **3+√15** and **3−√15**; brace "sum = 6" with the two √15 terms struck/cancelled.
- L6: all four row-2 nodes glow; sum row `(-1)+6=5` → "four middle numbers add to 5".
- Coordinates: put the 3±√15 pair under 6 and the 2, −3 pair under −1; space nodes evenly (x not proportional to values, so no number line implied).

## sol1-pattern (7 lines)
- L0: on the tree, colour each parent and its pair of children the same (−1 group one colour, 6 group another) with "pair sum = parent".
- L1–L3 right panel, one idea per row: `(u-r)(u-s)` → `u^2-(r+s)u+rs` → match with `u^2-vu-6` and highlight `-(r+s)u` against `-vu` (same colour) → `r+s=v`. Also `rs=-6` can appear faintly (used later).
- L4: row 3 appears: 8 small dots, two under each y, brace under each pair labelled "adds to y" (no x values; do NOT show decimals).
- L5: big sum row: (pair sums) = `(3+\sqrt{15})+(3-\sqrt{15})+2+(-3)=5`.
- L6: Answer badge "5 (B)" with chime at END of line.

## sol2 (10 lines)
- L0–L1: general step: `f(u)=v` → `u^2-vu-6=0`. L2: "roots add to v" with the same r+s=v colour.
- L3: `\Delta = v^2+24`. L4: `v^2\ge 0 \Rightarrow v^2+24>0` (Check icon). L5: `r\cdot s=-6` → "neither is 0".
- L6: tiny arrow diagram: one x with a single arrow out (an x can't point to two numbers) — so branches never merge.
- L7–L8: "sum passes through" animation: the tree collapsed to three layer bars labelled "sum = 5" stacked; a "5" token slides down from the top bar to the middle bar to the start bar (one token, three stops). Counter "8 starting numbers".
- L9: Pill "Pick this when: roots messy, sums simple".

## traps (5 lines) — trap cards in red #ef4343, one per wrong choice
- A 0: card "if roots came as ± pairs → 0"; L1 shows `6+(-1)=5\ne0` crossing it out.
- C 15: `5+5+5=15` (one 5 per layer) — strike, note "only the start layer counts".
- D 20: `5\times4=20` (4 pairs × 5) — strike, note "each pair adds to its own y".
- E 40: `5\times8=40` (one 5 per answer) — strike.

## variant-q (2 lines) + try2 pause
- Card: `g(x)=2x-\dfrac{3}{x}`, "Sum of all real x with g(g(x)) = 4?" Two presses this time (chain `? → g → g → 4`). Countdown 5 s.

## variant-a (6 lines)
- L0–L1: `g(u)=v` → `2u^2-vu-3=0`. L2: `\Delta=v^2+24>0`. L3: `÷2`: `u^2-\dfrac{v}{2}u-\dfrac{3}{2}=0` → "pair sum = v/2" (twist highlighted in secondary).
- L4: two-row tree: 4 at top → two nodes, brace "sum = 4/2 = 2". L5: four start dots, brace "sum = 2/2 = 1"; Answer badge "1".

## recap (3 lines)
- L0–L1: key-idea card: "Each pair of roots adds to the number it lands on → the sum passes straight through." Small tree icon with "5" on every layer.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px): "Skip the Roots?" (no word shared with the title "f(f(f(x))) = 5: Add All 8 Answers").
- Figure: the f-key press chain, big: `x → [f] → [f] → [f] → 5` with the three keys in secondary purple, and `f(x) = x − 6/x` above it. Optional faint 8-leaf tree fanning out behind. No answer, no choices.
