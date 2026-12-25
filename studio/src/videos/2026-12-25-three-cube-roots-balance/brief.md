# Builder brief: 2026-12-25-three-cube-roots-balance
Question `amc_practice_amc10_algebra_template:c6-095` (AMC 10, level 4).
Prompt: What is the sum of the squares of all real numbers \(x\) with \(\sqrt[3]{x+2}+\sqrt[3]{x-2}=\sqrt[3]{5x}\)?
Choices A 4, B 5, C 8, D 10, E 20. **Answer 10 (D)**: x = 0, √5, −√5.
Core trick: name the cube roots u + v = w, cube both sides, put w back for u + v, so x = uvw.
Variant: ∛(x+5) + ∛(x−5) = ∛(2x) → **50** (x = −5, 0, 5; the 2x cancels, so uvw = 0).

APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4. `verify.py` asserts the numbers below. Line refs are `scene[line]`, 0-based.
Hook pattern: **guess first** (as assigned): which side is bigger? The answer comes in `sol2-squeeze`, and `recap[1]` closes it. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.
Captions: `caption_digits` is on with overrides in `narration.json` (`captions`); if you reword a line, reword its caption key too.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter lines from tts.py.

## Global rules
- Colours: `\sqrt[3]{x+2}` = u = green `#0cc281`; `\sqrt[3]{x-2}` = v = purple `#7b61ff`; `\sqrt[3]{5x}` = w = orange. Red `#ef4343` only for traps. The letters are always written too, so colour is never the only cue.
- Equation `\sqrt[3]{x+2}+\sqrt[3]{x-2}=\sqrt[3]{5x}`: ≥ 64 px on cards; pinned at the top (≥ 48 px) in every sol1 and sol2 scene. In the variant scenes the variant equation is pinned instead.
- Never show √5 or 0 as a value of x before `sol1-x[6]`; no tick on them before `sol1-check` tests each one; no u, v, w before `sol1-name[0]`; no highlight on choice D before `sol1-check[7]`. Variant: no ±5 or 0 as x before `variant-sol[2]`, no 50 before `variant-sol[5]`.
- One row per step. Fractions with `\dfrac`. All maths ≥ 48 px, nothing below y = 860.
- **Seesaw(tilt)** = one reusable component: fulcrum triangle with its tip at (960, 640), beam half-length 480 px, tilt only −8°, 0° or +8° (ends move 67 px). The bigger side goes DOWN. Left pan carries the two left roots as blocks, right pan the one right root. The tilt shows only WHICH side is bigger, never by how much. Never use the seesaw for x ≤ 0 (values are zero or negative); use rows there.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: seesaw level, all three roots on it as blocks with the letter x, a big "?" over the fulcrum. [0] left blocks pulse, then the right block. [1] beam tips left, then right, then returns level with the "?". No value of x is shown. The rocking means "it can be either", so keep the "?" up all the time.

**question** (hold 0.5). Full question card (sentence + equation) from the first frame. [0] the three roots take their colours as they are read. [1] "sum of the squares" and "all real numbers" highlighted. [2] choice row A 4, B 5, C 8, D 10, E 20 pops on the words, all neutral. [3] name line, no change.

**asked**. [0] three small steps: "find every x that ties" → "square each" → "add". [1] number line with both directions lit, side card `(-2)^3=(-2)(-2)(-2)=-8`, then `\sqrt[3]{-8}=-2`.

**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-name** (chapter "Solution 1: Cube, then swap", hold 0.5). [0] labels u, v, w drop onto the roots, then `u+v=w`. [1] three cards, one per phrase: `u^3=x+2`, `v^3=x-2`, `w^3=5x`. These cards stay in a right-hand column through sol1-x.

**sol1-cube** (hold 0.5). [0] `(u+v)^3=w^3`, left side highlighted. [1] `(u+v)^2=u^2+2uv+v^2`, then "× (u + v)", then `u^3+3u^2v+3uv^2+v^3`, terms landing on the words. [2] the two middle terms get a bracket: `3u^2v+3uv^2=3uv(u+v)`; row `u^3+v^3+3uv(u+v)`. [3] THE motion beat: (u+v) glows orange, and w flies in from the pinned `u+v=w` to replace it: `u^3+v^3+3uvw=w^3` (boxed, stays).

**sol1-x** (hold 0.5).
[0] the three cards flip into the boxed row: `(x+2)+(x-2)+3uvw=5x`. [1] strike +2 and −2: `2x+3uvw=5x`, then `3uvw=3x` with the tag "− 2x on both sides". [2] `x=uvw` (boxed).
[3] `x^3=u^3v^3w^3`, then `x^3=(x+2)(x-2)(5x)` in the three colours. [4] `(x+2)(x-2)=x^2-2x+2x-4=x^2-4`; then `x^3=5x(x^2-4)`; then `x^3=5x^3-20x`.
[5] `0=4x^3-20x`, then `4x(x^2-5)=0`. [6] `x=0` | `x^2=5`; three equal grey cards 0, √5, −√5, each with a "?".
Clear the older rows between [2] and [3]; keep only `x=uvw` and the three cards.

**sol1-check** (hold 1). Pinned equation; the three grey cards at the right.
[0] tag "test in the ORIGINAL equation". [1] `\sqrt[3]{2}+\sqrt[3]{-2}=0` and `\sqrt[3]{5\cdot0}=0`; card 0 turns green ✓.
[2] right side: `\sqrt5\cdot\sqrt5\cdot\sqrt5=5\sqrt5`, so `\sqrt[3]{5\sqrt5}=\sqrt5`.
[3] left side, u: `\left(\dfrac{\sqrt5+1}{2}\right)^2=\dfrac{6+2\sqrt5}{4}=\dfrac{3+\sqrt5}{2}`, then `\dfrac{3+\sqrt5}{2}\cdot\dfrac{\sqrt5+1}{2}=\dfrac{8+4\sqrt5}{4}=\sqrt5+2`; result `\sqrt[3]{\sqrt5+2}=\dfrac{\sqrt5+1}{2}`.
[4] v, result first, small working row beside it: `\left(\dfrac{\sqrt5-1}{2}\right)^3=\dfrac{3-\sqrt5}{2}\cdot\dfrac{\sqrt5-1}{2}=\dfrac{4\sqrt5-8}{4}=\sqrt5-2`; result `\sqrt[3]{\sqrt5-2}=\dfrac{\sqrt5-1}{2}`.
[5] `\dfrac{\sqrt5+1}{2}+\dfrac{\sqrt5-1}{2}=\dfrac{2\sqrt5}{2}=\sqrt5`, strike +1 and −1; card √5 green ✓.
[6] `\sqrt[3]{-\sqrt5+2}+\sqrt[3]{-\sqrt5-2}=-\dfrac{\sqrt5-1}{2}-\dfrac{\sqrt5+1}{2}=-\sqrt5`, and `\sqrt[3]{-5\sqrt5}=-\sqrt5`; card −√5 green ✓. [7] `0^2+(\sqrt5)^2+(-\sqrt5)^2=0+5+5=10`, badge "D · 10", chime at the END of the line.

**sol2-flip** (chapter "Solution 2: Flip and squeeze", hold 0.5). Number line: 0 at x = 960 px, 200 px per unit, y = 700, integer ticks −4 to 4.
[0] dot at 0 with ✓. [1] `\sqrt[3]{-x+2}=-\sqrt[3]{x-2}` and `\sqrt[3]{-x-2}=-\sqrt[3]{x+2}`, arrows crossing to show the trade; `\sqrt[3]{5(-x)}=-\sqrt[3]{5x}`. [2] a mirror line at 0 and two open arrows, "x" to the right and "−x" to the left, with no tick value (don't put them at ±√5).

**sol2-squeeze** (hold 1). Seesaw small on the left half, bars (300 px per unit, from a common left end) on the right half, number line below.
[0] x = 2: `\sqrt[3]{4}+\sqrt[3]{0}` against `\sqrt[3]{10}`; bars 476 and 646 px; seesaw tips right; tag "right wins" at 2 on the line (1360 px).
[1] x = 3: `\sqrt[3]{5}+\sqrt[3]{1}` against `\sqrt[3]{15}`; hold the seesaw level with a "?" and do NOT draw the bars yet. Fade between x = 2 and x = 3, don't slide x: a slide passes the tie.
[2] `1.5^3=3.375<5`, so `\sqrt[3]{5}>1.5`, so `\sqrt[3]{5}+1>2.5`. [3] `2.5^3=15.625>15`, so `\sqrt[3]{15}<2.5`; bars now 513 + 300 = 813 and 740 px with a dashed line at 2.5 (750 px); seesaw tips left; tag "left wins" at 3 (1560 px).
[4] shade the whole band between 2 and 3 (1360–1560 px), label "tie in here", no dot; `2^2=4`, `3^2=9`, `4<x^2<9`. [5] mirror band −3 to −2 (360–560 px); `8<0+x^2+x^2<18`; choices 4, 5, 8, 20 fade (8 is not more than 8), D 10 stays green, chime at the end. [6] pill "Choices far apart? Squeeze!" with the small note "one mirror pair: from Solution 1".

**traps** (chapter "Common traps", hold 0.5). One card per line, red border, letter + value.
[0] **B 5**: `(\sqrt5)^2=5`, then the forgotten `(-\sqrt5)^2=5` slides in. [1] **A 4**: `x=2`: `\sqrt[3]{x-2}=0`, `2^2=4`. [2] **C 8**: `2^2+(-2)^2=8`; seesaw at x = 2 tipped right, `\sqrt[3]{4}<\sqrt[3]{10}`. [3] **E 20**: `4x^2=20`, the 4 circled, then `x^2=5`. [4] `4x^3=20x` → "÷ x" → `4x^2=20`, with the card `x=0` falling off the edge; tag "0² = 0, but still a solution".

**variant** (chapter "Your turn: a variant"). Card `\sqrt[3]{x+5}+\sqrt[3]{x-5}=\sqrt[3]{2x}` + "Sum of the squares of all real x?" from the first frame. [0] roots light up in turn. [1] the goal pulses. No seesaw tilt here.
**try2** pause: variant card + `<Countdown seconds={5}>`.

**variant-sol** (hold 1). [0] `u^3+v^3+3uvw=w^3`, then `(x+5)+(x-5)+3uvw=2x`, then `2x+3uvw=2x`. [1] strike 2x on both sides: `3uvw=0`, `uvw=0`. [2] `x+5=0`, `x-5=0`, `2x=0` → grey cards −5, 5, 0 as they are said.
[3] `\sqrt[3]{10}+\sqrt[3]{0}=\sqrt[3]{10}` ✓ on 5, then `\sqrt[3]{0}+\sqrt[3]{-10}=\sqrt[3]{-10}` ✓ on −5. [4] `\sqrt[3]{5}+\sqrt[3]{-5}=0=\sqrt[3]{0}` ✓ on 0. [5] `25+25+0=50`, green badge "50", chime at the end.

**recap** (chapter "Recap", hold 1.5). [0] chain "cube both sides" → "swap u + v for w" → "test every answer". [1] the seesaw returns: x = 2 tips right, x = 3 tips left, x = √5 level with a ✓. [2] SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Will It Balance?"** ("Balance?" in red). Figure: the big seesaw, tipped 8° to the right, `\sqrt[3]{x+2}` and `\sqrt[3]{x-2}` blocks on the left pan, `\sqrt[3]{5x}` on the right pan. No value of x, no √5, no u/v/w, no choices.
Title: "3 Cube Roots, 1 Equation: Find Every x | AMC 10 Algebra" (55 chars).
Pairs considered: (1) the chosen one; (2) "Can You Solve This Cube Root Equation? | AMC 10 Algebra" + "Will It Balance?" (runner-up); (3) "It Looks Easy: Three Cube Roots, One x? | AMC 10 Algebra" + "Which Side Wins?"; (4) "The Swap That Kills 3 Cube Roots | AMC 10 Algebra" + "Too Messy?"; (5) "Cube Roots on a Seesaw: Which x Tie? | AMC 10 Algebra" + "Left or Right?".
(1) beat (2) because "3 cube roots, 1 equation" names this exact puzzle and "every x" hints that there may be more than one.
