# Builder brief: 2026-12-24-two-trips-back-home

Question `amc_practice_amc10_algebra_template:c6-011` (AMC 10, level 4): f(x) = x² − 2; sum of the squares of all real solutions of f(f(x)) = x.
Choices A 3 / B 5 / C 6 / D 8 / E 10. **Answer 8 (D).** Variant: g(x) = x² − 6, g(g(x)) = x → **24**. `verify.py` asserts everything below.

Hook pattern: **surprise** (as assigned). `caption_digits: true`. SignOff text: "See you at the next one!".
App-first: `"mp4": "pending"`, no mp4. Replace the `CHAPTERS` line in meta.json with the chapter list from tts.py.

Duplicate check: no video has this question. Three are close; keep this one visually different from them (NO parabola pictures, NO sweep boxes):
- `2026-12-21-root-equals-square-minus-two`: √(x + 2) = x² − 2; squaring gives this same quartic. Its lesson is fake roots and mirrored curves.
- `2026-12-24-two-parabolas-four-products`: y = x² − 4, x = y² − 4, sum of xy. Its lesson is subtract the twin equations.
- `2026-12-22-square-minus-two-thrice`: same f, three times, counts solutions with sweeps and angles.
This one teaches "stay-puts are free solutions, divide them out", the swapping pair, and the sum of squares from the coefficients.

Title + thumb-hook pairs considered:
1. **"f(f(x)) = x: Which Numbers Come Back? | AMC 10 Functions" + "Think It's 5?"** (chosen)
2. "Square, Subtract 2, Twice: Back Home? | AMC 10 Functions" + "Think It's 5?"
3. "f(f(x)) = x: Two Solutions Are Free | AMC 10 Functions" + "Not Just 2!"
4. "Two Trips Through x² − 2 | AMC 10 Functions" + "Who Returns?"
5. "Some Numbers Swap Places | AMC 10 Algebra" + "Find All of Them"
Pair 1 beats pair 2 because f(f(x)) = x is what a student types into search, and the puzzle still reads in plain words.

## Global rules (lines are L0-based within each scene)
- No solution value (2, −1, p, q) before sol1-stay L3. Do not say or show "4 solutions" before sol1-swap L0. No example that comes back before sol1-stay.
- (−1 ± √5)/2, and any dot at 0.618 or −1.618, only from sol1-swap L0. The swap arrows only at sol1-swap L3.
- 8 appears only in the choices row until sol1-sum L3. Badge "D · 8" lands there (chime at the END of the line).
- Variant: no 3, −2, 13, 11 or 24 before variant-answer reaches them.
- The word "two" is both a root and the 2 in the formula: roots always sit in coloured pills, formula numbers never do.
- Colours: machine = green `#0cc281` rounded box, white "f"; stay-puts = orange `#f59e0b`; swapping pair p, q = purple `#7b61ff`; traps `#ef4343`; correct `#21c45d`.
- Maths ≥ 48 px, `\dfrac`, stage above y = 860. Put parentheses round every squared negative: (−1)², never −1².

## Shared figures
**Machine row**: two boxes 200×150 centred at x = 720 and 1200, y = 430. Number slots (64 px) at x = 440, 960, 1480; arrows left to right.
**Home line** (number line): y = 480, x_px = 960 + 300·v, drawn from v = −2.4 to 2.4, ticks and labels −2…2 below at y ≈ 535.
Dots: −1.618 → 475, −1 → 660, 0.618 → 1145, 2 → 1560. Stay-put loop = small loop arrow (about 90 px tall) above its own dot, orange.
Swap arrows = two purple half-ellipses between 475 and 1145: the upper one runs p → q, the lower one q → p, each 210 px high, so they clear the loop at −1.
Name tags: p above-right of 1145, q above-left of 475. The lower arc crosses the tick labels, so give the labels a background-coloured plate or shift them off the arc.

## Scenes
**intro** (L0–L1): machine row from frame 0 with "?" in the input slot and `x^2-2` above. L0: a dot goes through box 1, then box 2 on "again".
L1: a curved arrow runs from the output slot back to the input slot, with a house icon at the input. Use only "?" as the number.
**question** (L0–L3): full question card with choices at the scene start (by ~8 s). L0 highlight f(x) = x² − 2; L1 highlight "sum of the squares", then f(f(x)) = x;
L2 choices light left to right; L3 no change.
**asked** (L0–L2): L0: machine row fills 3 → 7 → 47, with `3^2-2=7` and `7^2-2=47` under the boxes. L1: red ✗ "47 ≠ 3"; then slots become x, ?, x. L2: chips "find every x" → "square each" → "add".
**try1**: PauseCard, Countdown seconds={5}, question card visible.

**sol1-stay** (chapter "Solution 1: start with the stay-puts"): L0: one machine, "same number out?". L1: machine row x → x → x, tag "free solution".
L2: `x^2-2=x`, then `x^2-x-2=0`. L3: `(x-2)(x+1)=0`, then orange pills `x=2`, `x=-1`.
L4: `2^2-2=4-2=2` ✓. L5: `(-1)^2-2=1-2=-1` ✓; the home line appears with the two orange dots and their loops.
**sol1-factor**: equations only. L0: `(x^2-2)^2-2=x`, the inner x² − 2 tinted green as "trip 1".
L1: `x^4-4x^2+4-2=x`, then `x^4-4x^2-x+2=0`. L2: `=(x^2-x-2)(\;?\;)` with the known factor orange.
L3: `(x^2-x-2)(x^2+\square x-1)`; link −2 and −1 with an arc labelled `(-2)(-1)=2`.
L4: show the two x³ parts, `x^2\cdot(+x)=x^3` and `(-x)\cdot x^2=-x^3`, strike BOTH together; the box becomes +1.
L5: `(x^2-x-2)(x^2+x-1)=0`, second factor purple.
**sol1-swap**: L0: `x^2+x-1=0`, `x=\dfrac{-1\pm\sqrt5}{2}`; two purple dots land on the home line, with small tags ≈ 0.618 and ≈ −1.618.
L1: tags become p (0.618) and q (−1.618); `p+q=-1`, `pq=-1`. L2: `p^2+p-1=0\Rightarrow p^2=1-p`, then `f(p)=p^2-2=(1-p)-2=-1-p`.
L3: `p+q=-1\Rightarrow q=-1-p`, so `f(p)=q`; upper arrow draws p → q, then the lower arrow q → p. This is the aha: one strong motion beat.
**sol1-sum**: L0: `2^2+(-1)^2=4+1=5` (orange chip 5). L1: `(p+q)^2=p^2+q^2+2pq`. L2: `1=p^2+q^2-2`, then `p^2+q^2=3` (purple chip 3); show `(-1)^2=1` and `2(-1)=-2` beside it.
L3: chips slide together, `5+3=8`, badge **D · 8**, chime at line end, light confetti.

**sol2-roots** (chapter "Solution 2: read the coefficients"): L0: `x^4+0x^3-4x^2-x+2=0`. L1: `(x-a)(x-b)(x-c)(x-d)`.
L2: circle 0x³, `-(a+b+c+d)=0`. L3: `a+b+c+d=0`. L4: circle −4x²; the six pairs pop in one at a time, `ab+ac+ad+bc+bd+cd=-4`.
L5: `(a+b+c+d)^2=(a^2+b^2+c^2+d^2)+2(ab+ac+ad+bc+bd+cd)`: two rows if it would run past x = 1880. A 4×4 multiplication table beside it is ideal: diagonal cells
a², b², c², d² green, the 12 others purple in matching pairs. L6: `0=(a^2+b^2+c^2+d^2)+2(-4)`, then `a^2+b^2+c^2+d^2=8`.
**sol2-real**: L0: "real?" stamp over the four letters. L1: table with columns x = −2, −3/2, 0, 1, 3 and values 4, −7/16, 2, −2, 44 (+ − + − +), a flip mark between neighbours, counter 1…4 step by step.
Row label `x^4-4x^2-x+2`. L2: pill "need only the squares? use this".

**traps** (chapter "Common traps"): home line at the top (y shifted up), one card below at a time. L0 (B, 5): only the orange loops lit, `4+1=5`, purple pair greyed then pulsing "missed".
L1 (A, 3): only the purple pair lit, `p^2+q^2=3`, orange dots pulse "missed". L2 (C, 6): `5+(p+q)^2=5+1=6` in red. L3: `(p+q)^2=1` ≠ `p^2+q^2=3`.
L4 (E, 10): `5+5=10` in red, then the second 5 is struck and replaced: `5+3=8` in green.

**variant** (chapter "Your turn: a variant"): L0 `g(x)=x^2-6`; L1 `g(g(x))=x`, "sum of the squares of all real solutions = ?". No choices. **try2**: Countdown seconds={5}, card visible.
**variant-answer**: L0: `x^2-x-6=(x-3)(x+2)=0`, pills 3, −2. L1: `3^2+(-2)^2=9+4=13`. L2: `(x^2-6)^2-6-x=0`, then `x^4-12x^2-x+30=0`.
L3: `(x^2-x-6)(x^2+x-5)=0`. L4: sum = −1, product = −5; side note `x=\dfrac{-1\pm\sqrt{21}}{2}` "real". L5: `(-1)^2-2(-5)=1+10=11`.
L6: `13+11=24`, badge **24**, chime at line end.

**recap** (chapter "Recap"): L0: machine row x → x → x, orange. L1: three chips "find stay-puts" → "take out their factor" → "solve what's left". L2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Think It's 5?"** with "5" in red. Figure, big: `f(x)=x^2-2` (≥ 56 px) over the machine row "x → f → f → x", with a purple curved arrow from the output back to the input.
Never show 8, any solution, the number line or the choices.
