# Builder brief: 2026-12-24-three-squaring-machines

Question `amc_practice_amc10_algebra_template:c1-891` (AMC 10, level 4): f(x) = x² + 4x + 2; sum of all real x with
f(f(f(x))) = 254. Choices A −8 / B −4 / C −2 / D 0 / E 2. **Answer −4 (B).** Variant: g(x) = x² − 6x + 12, g(g(g(x))) = 259 → **6** (x = 1, 5).
`verify.py` asserts the real roots of both degree-8 polynomials, the backwards tree, the shift identities and the trap sums.
Duplicate check: no existing video uses this problem. Closest is `2026-12-01-secret-button-three-presses` (x − 6/x, sum of 8 roots, other trick).

Hook pattern: **trap-first** (as assigned). `caption_digits: true`. SignOff text: "Keep exploring!".
App-first: `"mp4": "pending"`, no mp4. Replace the `CHAPTERS` line in meta.json with the chapter list from tts.py.

Title + thumb-hook pairs considered:
1. **"f(f(f(x))) = 254: Don't Expand It! | AMC 10 Functions" + "Think It's 0?"** (chosen)
2. "f(f(f(x))) = 254: One x Is Hiding | AMC 10 Functions" + "Think It's 0?"
3. "Three Machines Make 254: What Went In? | AMC 10 Algebra" + "Only One x?"
4. "x² + 4x + 2, Three Times: Find x | AMC 10 Functions" + "Not Just 0!"
5. "Undo f Three Times From 254 | AMC 10 Functions" + "Expand This?"
Pair 1 beats pair 2 because "Don't Expand It!" names what a kid would try first, and leaves the trap to the thumbnail.

## Global rules
- Before sol1-first L2: never show the solutions 0 and −4 as solutions, nor the tree leaves. "0" may appear as the wrong answer in the intro and in
  the choices row. The answer badge "B · −4" appears only at sol1-check L2 (chime at the END of that line).
- Before sol2-shift L1: never show (x+2)² − 2 for f. Sol 1 shows only (t+2)² = 256 and its numbers. Before sol2-power L1, no (x+2)⁸.
- Variant: no 6, 5, 1 or (x−3) before variant-answer reaches them.
- Never draw a graph of f(f(f(x))); no graph is needed anywhere in this video.
- Colours: machines = green `#0cc281` rounded boxes with white "f"; numbers in the pipe `#333`; the shifted ("two bigger") numbers =
  purple `#7b61ff`; dead ends and traps red `#ef4343`; correct answer `#21c45d`.
- All maths ≥ 48 px; stage above y = 860; use a real minus sign (KaTeX), and put parentheses round a negative being added or squared.

## Shared figure: the machine row
Three boxes 180×140, centred at x = 560, 960, 1360, y = 430. Arrows left to right. Four number slots on the pipe, centred at
x = 300 (input), 760, 1160, 1620 (output). Slot font 64 px. Output slot 254; the others "?" or x until known.

## Scenes
**intro** (L0–L1): machine row from frame 0: x → f → f → f → 254, with `f(x)=x^2+4x+2` (64 px) above at y = 230.
L0: a red chip "0?" pops under the input slot and gets a red ✗ on "wrong". L1: a second, empty dashed purple chip with "?" slides out beside it.
**question** (L0–L3): full question card with choices A −8 · B −4 · C −2 · D 0 · E 2, up at the scene start (by ~8 s).
L0 highlight the formula; L1 highlight "sum of all real numbers x", then f(f(f(x))) = 254; L2 light the choices left to right; L3 name line, no change.
**asked** (L0–L2): L0: one big machine, three labels lighting in turn: `x^2`, `+4x`, `+2`. L1: machine row; a dot travels x → 254.
L2: highlight the input slot, chips "find all x" and "then add". No example inputs (a sample such as 0 → 2 would leak a solution).
**try1**: PauseCard, Countdown seconds={5}, question card visible.

**sol1-last** (chapter "Solution 1: work backwards"): machine row shrinks to the top (scale 0.6, y ≈ 170); its last box lights. Rows below, one per line, x-centred, from y = 330:
L0: arrow running right to left above the row, "backwards". L1: slot before the last box becomes `t`; row `t^2+4t+2=254`. L2: `t^2+4t=252`.
L3: `t^2+4t+4=252+4` (the +4s in purple), then `(t+2)^2=256` as the left side is named. L4: `256=16\times16` as a side note at the row's right.
L5: `t+2=16\ \text{or}\ -16` (pulse the −16). L6: `t=14\ \text{or}\ t=-18`.
**sol1-middle / sol1-first**: a tree growing right to left, with column headers above it. Nodes (108 px tall pills, 60 px text):
`254` (1640, 450); `14` (1200, 310); `−18` (1200, 640); `2` (760, 230); `−6` (760, 430); `0` (320, 150); `−4` (320, 330).
Between columns, a small "f" box header at y = 65 (x = 1420, 980, 540). −18 and −6 have no children: a short red stub to the left ending in ✗.
If the frame's chapter pill (top left) touches the header or the `0` node, shift the whole tree down 40 px and the strip with it (strip stays above 860).
Working for the current branch goes in ONE working strip across y = 740–840 (replace it each line; must clear the −18 pill's bottom edge at y = 694).
- sol1-middle L0: tree with 254, 14, −18 only; both leaves pulse. L1: strip `14+2=16`, then `\text{input}+2=4\ \text{or}\ -4`.
  L2: nodes 2 and −6 land. L3: strip `-18+2=-16<0`, red stub + ✗ "dead end" on −18.
- sol1-first L0: pulse 2 and −6. L1: strip `2+2=4`, then `x+2=2\ \text{or}\ -2`. L2: nodes 0 and −4 land, tagged "x".
  L3: strip `-6+2=-4<0`, stub + ✗ on −6.
**sol1-check**: machine row at y = 430. L0: 0 → 2 → 14 → 254 fills slot by slot, ✓. L1: input −4, row `(-4)^2+4(-4)+2=16-16+2=2` below at y = 620,
then 2 → 14 → 254 fill, ✓. L2: `0+(-4)=-4`, then badge **B · −4** in empty space (chime at line end; the strong beat + confetti here).

**sol2-shift** (chapter "Solution 2: shift by two"): L0: one machine opens, showing `x^2+4x+2`. L1: rows `f(x)=x^2+4x+4-2`, then `f(x)=(x+2)^2-2`.
L2: `f(x)+2=(x+2)^2-2+2`, the −2 and +2 struck together, then `f(x)+2=(x+2)^2`. Always typeset f(x) + 2 so it can't be read as f(x + 2).
L3: a purple track under the machine: `x+2 → [square] → f(x)+2`, chip "2 bigger".
**sol2-power**: two-lane machine row. Top lane (dark) the real numbers x … 254; bottom lane (purple, y = 610) the "2 bigger" numbers:
`x+2`, `(x+2)^2`, `(x+2)^4`, `(x+2)^8` in the four slots, with "square" on each purple arrow.
L0: slots 1, 2. L1: slots 3, 4. L2: `254+2=256` under the output slot. L3: clear the lanes to the top; row `(x+2)^8=256=2^8`.
L4: `(-2)^8=256` too, then `x+2=2\ \text{or}\ -2`. L5: `x=0\ \text{or}\ -4`, `0+(-4)=-4` ✓.
L6: `(x{+}2)^2{-}2` with +2 and −2 circled purple, chip "opposites: use the shift". L7: `(x+2)^2+5` as a plain grey example, chip "not opposites: work backwards".

**traps** (chapter "Common traps"): one card at a time, choice letter in red.
L0 (D, 0): `x+2=2\Rightarrow x=0`, the other branch greyed out. L1: branch `x+2=-2\Rightarrow x=-4` lights green.
L2 (A, −8): `-4+(-4)=-8` red ✗; beside it `0+(-4)=-4` green.
L3 (C, −2): number line −5…1, 130 px per unit, −4 at x = 700, 0 at x = 1220, y = 460; dots on −4 and 0, red marker at −2 (x = 960), `\dfrac{0+(-4)}{2}=-2` "average", not "sum".
L4 (E, 2): `x+2=2` with the right-hand 2 circled red, then `x=2-2=0` in green.

**variant** (chapter "Your turn: a variant"): card, L0 `g(x)=x^2-6x+12`; L1 `g(g(g(x)))=259`, "sum of all real x = ?". **try2**: Countdown seconds={5}, card visible.
**variant-answer**: L0: `g(x)=x^2-6x+9+3=(x-3)^2+3`. L1: circle −3 and +3, "opposites". L2: purple track `x-3 → [square] → g(x)-3`, chip "3 smaller".
L3: `(x-3)^8=259-3=256`. L4: `x-3=2\ \text{or}\ -2`, then `x=5\ \text{or}\ 1`.
L5: `5+1=6`, badge **6** (chime at line end), small check chips `5→7→19→259` and `1→7→19→259`.

**recap** (chapter "Recap"): L0: the messy box `x^2+4x+2` flips to a plain "square" box with purple `x+2` going in. L1: `u^8=256\Rightarrow u=\pm2`, both signs pulsing.
L2: `<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): **"Think It's 0?"** with "0" in red (no word shared with the title). Figure, big: `f(x)=x^2+4x+2` (≥ 56 px) above the machine row
"? → f → f → f → 254" (three green boxes, 254 in dark, a purple "?" at the input). Never show −4, a tree, or the choices.
