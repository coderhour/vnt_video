# Builder brief: 2026-12-24-four-bases-one-ratio

Question `amc_practice_amc10_algebra_template:c2-046` (AMC 10, level 4): sum of the squares of all real x with 36·8^x + 36·27^x = 61(12^x + 18^x).
Answer **D = 8** (x = 2 and x = −2). Variant 10·8^x + 10·125^x = 19(20^x + 50^x) → **x = 1, −1**. `verify.py` asserts every number below.
58 lines. Hook pattern: **trap-first** (choice C = 4 is only x = 2). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.
Line numbers L0, L1… start at 0 in each scene. App-first: no mp4 render.

## Packaging
Title "Think It's 4? A Solution Is Hiding | AMC 10 Algebra" · **Thumb hook: "Not Just One!"**
Pairs considered: (1) the chosen one; (2) "8, 12, 18, 27: What Links Them?" / "One Secret Ratio" (gives the method away); (3) "Four Powers, One Equation: Find Every x" / "Think It's 4?";
(4) "36·8ˣ + 36·27ˣ = 61(12ˣ + 18ˣ)?" / "Looks Scary?" (too long with search words); (5) "The Mirror Trick for Scary Exponents" / "Flip It!".
Pair 1 beats pair 3 because the trap number comes first and the thumb adds the reason (more than one x) in new words.

## Global rules
- 2 as a solution never before sol1-answer L1; −2 never before sol1-answer L2; answer 8 / choice D highlighted never before sol1-answer L3. The choice row is plain until then
  (the base 8 in the equation is fine). The intro shows no x value and no hint where the hidden solution is (no number line, no minus sign).
- 97 not before sol1-ratio L0; 9/4 and 4/9 not before sol1-ratio L5; 28,548 not before sol2-hunt L2.
- Variant: 29, 5/2, 1, −1 not before their variant-answer lines.
- Colours: p / 2^x / factor 2 = green #0cc281; q / 3^x / factor 3 = purple #7b61ff; t = orange. Variant: 5^x takes the purple of q. Red only for traps and "no match".
- p, q, t, x always italic KaTeX, ≥ 48 px; use \dfrac for 9/4, 4/9, q/p. One idea per row; longest row ends before x ≈ 1880; stage above y ≈ 860.
- `p + q` gets the same rounded grey chip on both sides of the equation, so the shared factor can be recognised.
- Keep the work on screen: each new row lands under the last one, older rows fade to 40 % when space runs out (keep the last 3).
- 36 is the outside number AND the last number of the quadratic: do not colour-link it to the bases.

## Scenes
**intro** L0 (≤ 8 s): the full equation big at y ≈ 330 from frame 0. "4" appears below with "?", struck red on "wrong"; next to it a dashed empty card "x = ?" on "hiding".

**question** L0: complete question card up at once: "What is the sum of the squares of all real numbers x with" and, on its own row, `36\cdot8^x+36\cdot27^x=61(12^x+18^x)`. The four x exponents pulse.
L1 highlight the left side; L2 highlight the right side; L3 highlight "all real numbers" then "sum of the squares"; L4 hold; L5 choices A 1 · B 2 · C 4 · D 8 · E 12 pop in as read.
**asked** L0: three chips "positive", "zero", "negative" (words, no numbers), "all real x" underlined. L1: `x \to x^2`, then "add them all".
**try1**: pause, `<Countdown seconds={5}>` (= hold), question + choices visible.

**sol1-names** (chapter) L0: four rows with factor blocks: 8 = 2·2·2, 27 = 3·3·3, 12 = 2·2·3, 18 = 2·3·3 (green 2s, purple 3s). L1: legend `p = 2^x`, `q = 3^x` pinned top right for all of Solution 1.
L2: rows gain `8^x = (2^3)^x = (2^x)^3 = p^3` and `27^x = q^3`. L3: `12^x = 2^x\cdot2^x\cdot3^x = p^2q`. L4: `18^x = 2^x\cdot3^x\cdot3^x = pq^2`.
L5: `36(p^3+q^3) = 61(p^2q + pq^2)`, terms fly from the original equation above it.
**sol1-cancel** L0: `61(p^2q+pq^2) = 61\,pq\,(p+q)`. L1: left side `p^3+q^3 = (p+q)(\;?\;)`. L2: fill in `p^2 - pq + q^2`.
L3: expansion in two rows, `p^3 - p^2q + pq^2` over `+\,p^2q - pq^2 + q^3`; strike −p²q with +p²q and +pq² with −pq² (all four terms struck); `p^3 + q^3` stays.
L4: row `36(p+q)(p^2-pq+q^2) = 61\,pq\,(p+q)`; tags `2^x > 0`, `3^x > 0`, `p+q > 0`; then strike BOTH p + q chips → `36(p^2-pq+q^2) = 61pq`.
**sol1-ratio** L0: rows `36p^2 - 36pq + 36q^2 = 61pq`, then `36p^2 - 97pq + 36q^2 = 0`, side note `36 + 61 = 97`.
L1: `36 - 97\dfrac{q}{p} + 36\left(\dfrac{q}{p}\right)^2 = 0`, chip `t = q/p`, then `36t^2 - 97t + 36 = 0`. L2: bracket over the two 36s, `36\times36 = 1296`.
L3: `81 \times 16 = 1296`, `81 + 16 = 97`, then the split row `36t^2 - 81t - 16t + 36 = 0`. L4: grouping row `9t(4t-9) - 4(4t-9) = 0`, then `(4t-9)(9t-4) = 0`. L5: `t = 9/4` and `t = 4/9` in two orange cards.
**sol1-answer** L0: `t = \dfrac{q}{p} = \dfrac{3^x}{2^x} = \left(\dfrac32\right)^x`. L1: `\dfrac94 = \left(\dfrac32\right)^2 \Rightarrow x = 2`.
L2: `\dfrac49 = \left(\dfrac23\right)^2 = \left(\dfrac32\right)^{-2} \Rightarrow x = -2`; the hiding card from the intro opens (the aha beat).
L3: `2^2 + (-2)^2 = 4 + 4 = 8`, choice D green, chime at line END, confetti.

**sol2-mirror** (chapter) L0: `8 \times 27 = 216`, `12 \times 18 = 216`. L1: original equation, then the −x version `36\cdot8^{-x}+36\cdot27^{-x}=61(12^{-x}+18^{-x})` with "× 216^x" on both sides.
L2: two swap rows with crossing arrows: `8^{-x}\cdot216^x = \left(\dfrac{216}{8}\right)^x = 27^x`, `27^{-x}\cdot216^x = 8^x`; then `12^{-x}\cdot216^x = 18^x`, `18^{-x}\cdot216^x = 12^x`.
L3: `36\cdot27^x+36\cdot8^x=61(18^x+12^x)` with "same equation ✓"; chip "x works ⇔ −x works".
**sol2-hunt**: table left (x from 90 to 960), columns x | left side | right side. L0: 0 | 36 + 36 = 72 | 61 × 2 = 122, red "no match". L1: 1 | 36 × 35 = 1,260 | 61 × 30 = 1,830, "no match".
L2: 2 | 36 × 793 = 28,548 | 61 × 468 = 28,548, green ✓ (8² + 27² = 793, 12² + 18² = 468 in small working rows).
L3 right panel: `36t^2 - 97t + 36 = 0`, "÷ 36t", `t + \dfrac1t = \dfrac{97}{36}`. L4: two bars, t and its flip 1/t, stacked, for x = 0, 1, 2, stepped in this order:
1 + 1; 3/2 + 2/3; 9/4 + 4/9. Bars to one scale: heights 2, 13/6, 97/36. Under them the reason: "t gains d, the flip loses `\dfrac{d}{t(t+d)} < d`" (t > 1).
L5: target line at 97/36 touched only by the x = 2 stack; below, a number line −3…3 with a mirror at 0: dot at 2, its reflection lands on −2; `4 + 4 = 8`. L6: two chips "Mirror: small whole numbers work" / "Letters: testing finds no match".

**traps** (chapter) red cards, one per choice: L0 C `2^2 = 4`, a ghost "−2 ?" card. L1 B `x = 2`, "not squared, −2 missing". L2 A `\dfrac94\times\dfrac49 = 1`, tag "t, not x".
L3 E `4 + 4 + 4 = 12`, "3 solutions?". L4 on card E: `p + q = 0 \Rightarrow t = -1`, `\left(\dfrac32\right)^x > 0`, strike the third 4 (this is our reading of E, so keep "what you'd get if").

**variant** (chapter) L0: `10\cdot8^x + 10\cdot125^x = 19(20^x + 50^x)`, the four bases pulse in turn. L1: "Find every real x". No factor blocks yet.
**try2**: pause, countdown 5 (= hold), variant visible.
**variant-answer** L0: blocks 8 = 2·2·2, 125 = 5·5·5, 20 = 2·2·5, 50 = 2·5·5; `10(p^3+q^3) = 19(p^2q+pq^2)`. L1: `10(p^2-pq+q^2) = 19pq`, then `10t^2 - 29t + 10 = 0`, note `10 + 19 = 29`.
L2: `25\times4 = 100`, `25 + 4 = 29`, then `(2t-5)(5t-2) = 0`. L3: `t = 5/2` or `2/5`, `t = (5/2)^x`. L4: `x = 1` or `x = -1`, check `10 × 133 = 1330 = 19 × 70`; chime at line end.
**recap** (chapter) L0: 8, 27, 12, 18 blocks flow into one chip `(3/2)^x`. L1: three step chips "solve for t", "back to x", "check below zero", with the mirror number line 2 / −2. L2: SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Not Just" / "One!" at 96 px, "One!" in red. Figure: four big power tiles in a 2×2 block, `8^x`, `27^x` over `12^x`, `18^x` (2-heavy greener, 3-heavy purpler),
with two cards under them: a solid "x = ?" and a dashed "x = ?" peeking out from behind the tiles. No 2, −2, 4, 8-as-answer, no choice row, no full equation.

## TTS notes
If `--check` mixes up "p" / "q" / "t", reword to "p times q" style with the noun ("the ratio t"); do not change the letters on screen. "Two to the x" may come back as 2^x: that is a match.
