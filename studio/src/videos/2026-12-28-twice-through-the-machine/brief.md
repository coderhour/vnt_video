# Build brief: 2026-12-28-twice-through-the-machine

Question `amc_practice_amc10_algebra_template:c1-888` (AMC 10, level 4). Answer **D = 10** (index 3). Variant g(x) = x² − 4x + 6: answer **5**.
Prompt (verbatim): "Let \(f(x) = x^2 - 5x + 7\). What is the sum of all real numbers \(x\) with \(f(f(x)) = x\)?"
Choices: A \(4\), B \(6\), C \(8\), D \(10\), E \(12\). The bank has no figure.
Parent: `2026-12-24-two-trips-back-home` (f = x² − 2, sum of the SQUARES). Copy its Composition.tsx and change it as below.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed within each scene (L0 = first line). `caption_digits: true`. App-first: no mp4.
Badge "AMC 10-style · Level 4". Replace the `CHAPTERS` line in meta.json with the chapter list from tts.py.

## What differs from the parent
- We add the numbers themselves, NOT their squares: remove every "squares" label, chip and p² + q² row, and the 4×4 table.
- The stay-puts are now the ugly pair (3 ± √2) and the swappers the neat pair (1 and 3), so no letters p and q: check f(1) and f(3) directly.
- The quartic has an x³ term, and Solution 2 reads the sum straight from it.
- Choice letters differ: B 6 = stay-puts only, A 4 = swappers only, C 8 = swappers twice, E 12 = six twice.
- The variant's left-over factor has NO real roots, so nothing swaps there.

## Global rules
- No 3 ± √2 before sol1-stay L5. Neither 1 nor 3 as a solution, and no "4 solutions", before sol1-swap L0. No example that comes back before sol1-stay.
- Do not demo the machine with 4 (4 → 3 → 1 shows the swapping pair). The demo is 5 → 7 → 21.
- 10 as a sum only from sol1-sum L2 (before that only in the choices row, and as the coefficient −10). Badge "D · 10" lands there, chime at the END of the line.
- Variant: no 2, 3 or 5 as a result before variant-answer reaches them.
- Colours: machine green `#0cc281`; stay-puts orange `#f59e0b`; swapping pair purple `#7b61ff`; traps `#ef4343`; correct `#21c45d`. Roots sit in coloured pills, formula numbers never do.
- Maths ≥ 48 px, `\dfrac`, stage above y = 860, rows end before x = 1880.

## Shared figures
**Machine row** (as parent): two boxes 200×150 centred at x = 720 and 1200, y = 430; number slots (64 px) at x = 440, 960, 1480; arrows left to right. Rule `x^2-5x+7` above the boxes.
**Home line** (number line): y = 480, x_px = 360 + 240·v, drawn from v = −0.4 to 5.4, ticks and labels 0…5 below at y ≈ 535.
Dots: 1 → 600, 3 − √2 ≈ 1.586 → 741, 3 → 1080, 3 + √2 ≈ 4.414 → 1419. Stay-put loop = small orange loop arrow (about 90 px tall) above its own dot.
Swap arrows = two purple half-ellipses between 600 and 1080, 210 px high: upper one 1 → 3, lower one 3 → 1. At x = 741 the upper arc is about 190 px up, so it clears that loop.
Give the tick labels a background-coloured plate where the lower arc crosses. Root labels `3-\sqrt2`, `3+\sqrt2` go above their loops only while no arc is drawn; in sol1-swap move `3-\sqrt2` to a leader below the tick row.

## Scenes
**intro**: machine row from frame 0, "?" in the input slot. L0 a dot goes through box 1, then box 2 on "twice". L1 a curved arrow runs from the output slot back to the input, house icon at the input. "?" is the only number.
**question**: full card with choices at the scene start. L0 highlight f(x). L1 highlight "sum of all real numbers", then f(f(x)) = x. L2 choices light left to right. L3 no change.
**asked**: L0 slots fill 5 → 7 → 21, with `5^2-5\cdot5+7=7` and `7^2-5\cdot7+7=21` under the boxes. L1 red ✗ "21 ≠ 5"; then slots become x, ?, x. L2 chips "find every x" → "add".
**try1**: PauseCard, Countdown seconds={5}, question card visible.

**sol1-stay**: L0 one machine, "same number out?". L1 machine row x → x → x, tag "free solution". L2 `x^2-5x+7=x`. L3 `x^2-6x+7=0`.
L4 `x^2-6x+9-2=0`, then `(x-3)^2=2`. L5 `x-3=\pm\sqrt2`, orange pills `3+\sqrt2`, `3-\sqrt2`; the home line appears with the two orange dots and loops.
L6 `(3+\sqrt2)+(3-\sqrt2)=6`, strike BOTH √2 terms together; orange chip "stay-puts: 6".
**sol1-factor** (equations only): L0 `(x^2-5x+7)^2-5(x^2-5x+7)+7=x`, both inner copies tinted green as "trip 1".
L1 first show the working `(x^4-10x^3+39x^2-70x+49)-5x^2+25x-35+7-x=0`, then the row `x^4-10x^3+34x^2` writes on with the words. L2 it completes: `x^4-10x^3+34x^2-46x+21=0`.
L3 `(x^2-6x+7)(\;?\;)`, known factor orange. L4 `(x^2-6x+7)(x^2+\square x+3)`, arc linking 7 and 3 labelled `7\cdot3=21`.
L5 the two x³ parts: `(-6x)\cdot x^2=-6x^3` and `x^2\cdot(-4x)=-4x^3`, total `-10x^3`; the box becomes −4. L6 `(x^2-6x+7)(x^2-4x+3)=0`, second factor purple.
**sol1-swap**: L0 `x^2-4x+3=(x-1)(x-3)=0`, purple pills 1 and 3, purple dots land on the home line. L1 `f(1)=1-5+7=3`, upper arrow draws 1 → 3. L2 `f(3)=9-15+7=1`, lower arrow draws 3 → 1.
L3 a dot travels 1 → 3 → 1: this is the aha, the one strong motion beat.
**sol1-sum**: L0 home line with all four dots, two loops, one swap; counter "4 different numbers". L1 orange chip 6, then purple `1+3=4`. L2 chips slide together, `6+4=10`, badge **D · 10**, chime at line end, light confetti.

**sol2-roots**: L0 `x^4-10x^3+34x^2-46x+21=0`. L1 `(x-a)(x-b)(x-c)(x-d)`. L2 circle the x³ term, `-(a+b+c+d)` under it. L3 `-(a+b+c+d)=-10`, then `a+b+c+d=10`.
L4 back to `(x^2-5x+7)^2-5(x^2-5x+7)+7-x`: the big square `(x^2-5x+7)^2` lights up, the rest greys with a tag "no x³ here". L5 `(x^2-5x+7)(x^2-5x+7)`: an arc joins the first x² to the second −5x, then the first −5x to the second x²; `-5x^3-5x^3=-10x^3`.
**sol2-real**: L0 "real?" stamp over the four letters. L1 table x = 0, 3/2, 2, 4, 5 with values 21, −3/16, 1, −3, 16 (+ − + − +), row label `x^4-10x^3+34x^2-46x+21`, a flip mark between neighbours. L2 counter 1…4. L3 pill "need only the sum? use this".

**traps**: home line at the top (y shifted up), one card below at a time. L0 (B, 6) only the orange loops lit, `(3+\sqrt2)+(3-\sqrt2)=6`, purple pair pulses "missed". L1 (A, 4) only the purple pair lit, `1+3=4`, orange dots pulse "missed".
L2 (C, 8) `4+4=8` in red, orange dots pulse "missed". L3 (E, 12) `6+6=12` in red, then the second 6 is struck and replaced: `6+4=10` in green.

**variant**: L0 `g(x)=x^2-4x+6`. L1 `g(g(x))=x`, "sum of all real x = ?". No choices. **try2**: Countdown seconds={5}, card visible, no hint about real roots.
**variant-answer**: L0 `x^2-4x+6=x`, then `x^2-5x+6=(x-2)(x-3)=0`, orange pills 2, 3. L1 `x^4-8x^3+24x^2-33x+18=0`, highlight `x^4`, `-8x^3` and `+18` as spoken. L2 `(x^2-5x+6)(x^2-3x+3)=0`, second factor purple.
L3 `x^2-3x+3=0`: `b^2-4ac=(-3)^2-4\cdot1\cdot3=9-12=-3<0`, stamp "no real roots", the purple factor greys. L4 `2+3=5`, badge **5**, chime at line end. L5 red card: `-8x^3\Rightarrow 8` struck, note "counts two roots that aren't real".

**recap**: L0 machine row x → x → x, orange. L1 chips "find stay-puts" → "take out their factor" → "solve what's left". L2 `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 4: swapping pair only, 1 + 3 · B 6: stay-puts only (the tempting one) · C 8: swapping pair twice, 4 + 4 (our story; the bank has none) · E 12: six counted twice.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Who Gets Home?"** with "Home?" in red. Figure, big: `x^2-5x+7` (≥ 56 px) over the machine row "? → box → box → ?", with a purple curved arrow from the output back to the input and the house icon.
Never show 10, any solution, the number line or the choices.
Title + hook pairs considered: (1) "Solve f(f(x)) = x: What's the Sum?" + "Who Gets Home?" (chosen: it holds the exact search words, and the thumb adds the puzzle); (2) "Can You Add Every x With f(f(x)) = x?" + "Who Gets Home?";
(3) "Two Trips Through One Machine" + "Back Again?"; (4) "4 or 10? Add Up f(f(x)) = x" + "Find Them All"; (5) "Looks Easy: f(f(x)) = x" + "Round Trip?".

## As built (deviations)
- Holds raised (sol1-stay 1.6, sol1-factor 1.6, sol1-sum 2.0, sol2-roots 1.2, traps 2.4, variant-answer 2.2) so every spoken result stays on screen >= 2 s; L0 line of variant-answer reworded ("First, the numbers that stay put.") and sol1-stay home line sits at y = 540, sol1-swap at 480, sol1-sum at 560.
- sol1-swap: f(1)/f(3) rows sit lower right (clear of the upper arc); sol2-real table shows x = 1.5 (not 3/2) so the fraction values don't collide; traps L3 strikes the second 6 with a cancel mark, then `6+4=10` in green.
- sol2-roots uses colour-paired terms (violet / orange) instead of drawn arcs; thumb shows `x^2-5x+7` (not f(x)=...).
