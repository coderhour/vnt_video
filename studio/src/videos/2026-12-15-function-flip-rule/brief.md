# Builder brief: 2026-12-15-function-flip-rule

Question `amc_practice_amc10_algebra_template:c2-051` (AMC 10, level 5). f on 1..10, positive whole values, and for m ≠ n,
m + n ≤ 10: f(m+n)·(f(m)+f(n)) = f(m)·f(n). Smallest f(1)? Choices A 10, B 1260, **C 2520** (correct_index 2), D 5040, E 3628800.
Variant: same rule on 1..12 → **27720**. `verify.py` asserts everything below (complete search over every f(2) for each f(1);
~30 s). Contract: `narration.json` (60 lines, `caption_digits: true`) + `verify.py`: don't change maths or meaning; reword only
for TTS and list every reworded line.
APP-FIRST: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
`meta.json` description has a literal `CHAPTERS` line: replace it with tts.py's chapter list.
Hook pattern: **which is bigger / guess first** ("f of one or f of ten?"; answered on the last sol1-lcm line: f(1) = 10·f(10)).

## Global rules
- Never show 2520 (or 1260 as f(2), 252, 840, the staircase "r(n) = n·r(1)" result) before sol1-lcm line 4/5. The choice row may show
  all five values from question line 6 on (they're choices), but no highlight/check on C before sol1-lcm line 5 ("That's choice C!").
- Never show 27720 before variant-answer line 2 (its product appears on line 2's product row only when line 2 is spoken).
- All math in KaTeX ≥ 48 px, `\dfrac` for fractions. Use `f(m{+}n)` style; keep each equation row < x ≈ 1880.
- Colour code used everywhere: **r(1) = green block `#0cc281`**, **r(2) = purple block `#7b61ff`**. r(n) = 1/f(n).
- Spoken "r of n" = on screen `r(n)`; "the flip of f" = `r(n) = \dfrac{1}{f(n)}`.

## Scenes
Line numbers are 0-based, the same index as `at(scene, i)`.

**intro** (2 lines, frame 0): two big cards side by side, `f(1)` and `f(10)`, with a "?" between them and a `>`/`<` chip
flipping back and forth (no answer). Small line under them: the rule `f(m+n)\,(f(m)+f(n)) = f(m)\,f(n)`. Line 1: "smallest f(1)?" tag.

**question** (7 lines): full question card by ~8 s: "f on 1, 2, …, 10, positive whole values", the rule, the condition
"m ≠ n, m + n ≤ 10", "Smallest possible f(1)?", then choice row A 10 · B 1260 · C 2520 · D 5040 · E 3 628 800 (lines 5–6, A–C then D–E).
Line 0 is the shared "Hi, I'm Vantee." line.

**asked** (2 lines): a strip of 10 empty boxes labelled f(1)…f(10) (line 0: "ten unknown whole numbers"). Line 1: highlight
"m ≠ n" with a Mark sweep; show `1 + 1` crossed out in red (`#ef4343`).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, the question card still visible.

**sol1-flip** (Chapter "Solution 1: Flip it", 6 lines). Equation rows on screen, one per line (0-based):
- line 0: the rule (as is).
- line 1: divide both sides by `f(m)\,f(n)\,f(m+n)`: show the big fraction form `\dfrac{f(m+n)(f(m)+f(n))}{f(m)f(n)f(m+n)} = \dfrac{f(m)f(n)}{f(m)f(n)f(m+n)}`.
- line 2: `\cancel` f(m+n) top and bottom on the LEFT (both copies), then the split row `\dfrac{f(m)+f(n)}{f(m)f(n)} = \dfrac{1}{f(n)} + \dfrac{1}{f(m)}`.
- line 3: RIGHT side: cancel f(m)f(n) top and bottom → `\dfrac{1}{f(m+n)}`. Result row: `\dfrac{1}{f(m+n)} = \dfrac{1}{f(m)} + \dfrac{1}{f(n)}`.
- line 4: definition chip `r(n) = \dfrac{1}{f(n)}` ("the flip").
- line 5: boxed: `r(m+n) = r(m) + r(n)` (m ≠ n).

**sol1-build** (8 lines). Tile rows (same-size square tiles labelled inside, NOT lengths: widths must never suggest a
relation before line 6): green tile "r(1)", purple tile "r(2)"; left labels r(1)…r(5). Add an expression to the right of each
row (`r(1) + r(2)` etc.).
- line 0: row r(1) = one green tile, row r(2) = one purple tile.
- line 1: r(3) row = green + purple; tag "3 = 1 + 2".
- line 2: r(4) row = 2 green + 1 purple (`2r(1) + r(2)`); tag "4 = 1 + 3".
- line 3: r(5) row A = 3 green + 1 purple (`3r(1) + r(2)`); tag "5 = 1 + 4".
- line 4: r(5) row B = 1 green + 2 purple (`r(1) + 2r(2)`); tag "5 = 2 + 3".
- line 5: `3r(1) + r(2) = r(1) + 2r(2)` between rows A and B (both are r(5)).
- line 6: strike 1 green + 1 purple from each row (fade), leaving `2r(1) = r(2)`: two green tiles = one purple tile; then
  (and only then) show the purple tile as wide as two green tiles.
- line 7: callout "1 + 1 not allowed → 5 told us!" next to the crossed `1 + 1` chip from the asked scene.

**sol1-pattern** (4 lines): staircase of bars, rows r(1)…r(10), each row n green blocks (purple drawn as 2 green). Line 0:
"k + 1 = 1 + k (k ≥ 2, allowed)" tag; grow rows one step at a time (no tween through partial blocks). Line 1: rows r(2), r(3)
labelled, then the general `r(n) = n\cdot r(1)`. Line 2: flip: `f(n) = \dfrac{f(1)}{n}`. Line 3: check row
`\dfrac{m}{f(1)} + \dfrac{n}{f(1)} = \dfrac{m+n}{f(1)}` with a green Check.

**sol1-lcm** (7 lines, hold 1.5): line 0: row of fractions `\dfrac{f(1)}{2}, \dfrac{f(1)}{3}, …, \dfrac{f(1)}{10}` with "whole" tags.
Line 1: "f(1) is a multiple of 1, 2, …, 10". Line 2: "LCM(1…10)"; prime power table: 2 → 2, 4, **8**; 3 → 3, **9**; 5 → **5**;
7 → **7** (highlight the biggest in each). Line 3: chips 8, 9, 5, 7. Line 4: `8 \times 9 \times 5 \times 7 = 2520` (show running
72, 360 small if room). Line 5: Answer badge **C: 2520** with confetti + chime at END of the line. Line 6: back to the hook
cards: f(1) = 2520, f(10) = 252, chip "f(1) = 10 × f(10)", `>` locks in.

**sol2** (Chapter "Solution 2: Teamwork", 7 lines): line 0: two painter icons with clocks "6 h" and "3 h", one wall.
Line 1: `\dfrac{6 \times 3}{6 + 3} = 2` h, both painters on the wall. Line 2: rule rearranged `f(m+n) = \dfrac{f(m)\,f(n)}{f(m)+f(n)}`
next to the painter formula (same shape, colour the parts alike). Line 3: "f(n) = hours for team n", "speed = 1/time = r(n)";
also `\dfrac16 + \dfrac13 = \dfrac12` (speeds add). Line 4: team 5 = team 1 + team 4 = team 2 + team 3 (people icons in groups).
Line 5: speed of team n = n × speed of team 1 → time `\dfrac{f(1)}{n}`. Line 6: tip card "product over sum → think teamwork".

**traps** (Chapter "Common traps", 6 lines), one red trap card per choice, each with its sum:
- line 0: A 10: `f(10) = 10/10 = 1` ✓ but `f(3) = \dfrac{10}{3}` ✗.
- line 1: B 1260 = `4 \times 9 \times 5 \times 7` ("4 instead of 8" in red). Line 2: `f(8) = \dfrac{1260}{8} = 157.5` ✗.
- line 3: D 5040 = `2 \times 2520` ✓ works, "not smallest".
- line 4: E 3628800 = `1 \times 2 \times 3 \times \cdots \times 10` (10!) ✓ works, "far from smallest".
- line 5: crossed `1 + 1` chip: "not allowed, even though r(2) = 2 r(1) turns out true".

**variant** (Chapter "Your turn", 2 lines): card "Same rule, f on 1, 2, …, 12. Smallest f(1)?". **try2** pause, hold 5,
`<Countdown seconds={5}>`, variant card visible.

**variant-answer** (3 lines, hold 1.5): line 0: `f(n) = \dfrac{f(1)}{n}`, n = 1…12. Line 1: prime power chips 8, 9, 5, 7 + new
**11**; "12 = 4 × 3" greyed (already covered). Line 2: `8 \times 9 \times 5 \times 7 \times 11 = 27720` (= 2520 × 11), green Answer + chime at line end.

**recap** (Chapter "Recap", 4 lines, hold 2): three rows: "Products and sums tangled? Flip: 1/f", "Flips add → f(n) = f(1)/n",
"All whole → LCM". Last line: `<SignOff start={at('recap', 3, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"1 + 1 Is Banned!"** ("1 + 1" in red). Figure: the rule big in KaTeX
`f(m+n)\,\bigl(f(m)+f(n)\bigr) = f(m)\,f(n)` with a small red "m ≠ n" stamp, plus the green/purple block rows r(5) = 1+4 vs 2+3
(no sizes revealed, no numbers). Never 2520 or any choice. Title is "Is f(1) Bigger Than f(10)? | AMC 10 Functional Equation":
the thumb hook shares no word with it.
