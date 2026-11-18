# Build brief: 2026-11-12-floor-function

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; same series shape as `2026-11-12-triangle-inequality`.
No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-floor"`. Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` (59 lines, ≈ 1,120 words, ≈ 7.5 min) and `verify.py` are the contract: do not change
maths or meaning (reword only for TTS, and list it). `"caption_digits": true` plus a `"captions"` map for every line with a
decimal, a negative, `2n`, `√10` or a fraction (already written; keep it in sync if you reword a line).
Line numbers below are 1-based within each scene.
Chapter check: "The formula" is 2 lines (≈ 10 s). If `tts.py` warns it is < 10 s, remove the `chapter` key from `says` (so
"The formula" covers intro + says) rather than padding the hook. `check` and `method` deliberately have no chapter.
Likely TTS reword spots (only if `--check` flags them): "six point two five" (must not become "six point twenty-five"),
"root ten", "f's" ("effs"), "x minus five, squared, plus five" (keep the comma pauses: it is (x − 5)² + 5, not x − 5² + 5).

## Colours (one per quantity, whole video, figure AND KaTeX)
- the number **x** itself (its dot on the number line, `x` in equations, the solution dots in Ex 2 and Ex 3) = blue `C.blue` #3c83f6.
- the **floor** ⌊x⌋ and **n** (the step's left end, its integer tick label, `n` / `2n` in rows) = violet `C.violet` #7b61ff.
- the **fractional part** {x} and **f** (the "walk" arrow from the left end to x, the sawtooth `10{x}`) = amber `C.amber` #f59f0a.
- the **parabola** y = x² (Ex 3 only) = primary green `C.primary` #0cc281.
- traps / wrong rows = red `C.error` #ef4343; correct answers = success-green chip.
- Formula card (≥ 96 px): `{\color{#3c83f6}x} = {\color{#7b61ff}\lfloor x \rfloor} + {\color{#f59f0a}\{x\}}`, with the condition
  row under it (≥ 72 px): `0 \le {\color{#f59f0a}\{x\}} < 1`. Step card: `{\color{#7b61ff}\lfloor x \rfloor} = {\color{#7b61ff}n}
  \iff {\color{#7b61ff}n} \le {\color{#3c83f6}x} < {\color{#7b61ff}n} + 1`. Split card: `{\color{#3c83f6}x} = {\color{#7b61ff}n} + {\color{#f59f0a}f}`.

## Figure N: the stepped number line (intro, says, check, proof, Thumb, short) — THE key visual, build it exactly
Maths x from −4.5 to 4.5, 160 px per unit, origin at pixel (960, 640): pixel x = 960 + 160·x (so −4 → 320, 4 → 1600).
Axis 4 px slate line with arrowheads; integer ticks −4 … 4, labels under them (48 px), violet only when a tick is "the floor".
**Steps**: above the line, each [n, n + 1) is a 70 px tall rounded band (pale tint, alternating two neutral tints so neighbours
are distinguishable), with a FILLED dot at its left end and an OPEN circle at its right end, both at the band's base. A band
that is "the step you're on" turns pale violet with a violet outline.
**x marker**: blue dot (18 px) on the axis + blue label above the bands. **Walk**: amber arrow along the axis from the step's left
end to x, label `{x}` or its value above it (amber).
- Leak rule: plain tick labels (−4 … 4) are fine from frame 0, but before intro L1's last words "Negative three" there is NO violet
  highlight on the −3 tick, no `\lfloor -2.7 \rfloor = -3` chip and no dot moving toward −3.
- The x marker shows a number ONLY when that number is spoken (2.7, −2.7, 3.7, 5, 6.6…); while it glides (proof L3–L5) its label is just `x`.

**intro** (frame 0: Figure N drawn, steps visible, blue dot at 2.7 with label `2.7`, title-free).
- L1 "Two point seven, rounded down, is two": the dot slides left along the axis to the tick 2 (violet), chip `\lfloor 2.7 \rfloor = 2`.
  "negative two point seven? Negative two?": a second blue dot appears at −2.7 (label `-2.7`); a dashed ghost arrow goes RIGHT to −2 with a
  `-2 ?` chip (grey, wobbling). On "NO!" the ghost goes red and shakes; on "Negative three" the dot slides LEFT to −3 (violet),
  chip `\lfloor -2.7 \rfloor = -3` pops (whoosh + pop).
- L2 title card "The Floor Function" (≥ 96 px) top centre; the line stays.

## says (Figure N small, top half; rows/cards bottom half)
- L1 chip "floor function"; the symbol `\lfloor x \rfloor` big (≥ 120 px) with its two brackets pulsing (no top bars).
- L2 rows `\lfloor x \rfloor = \text{greatest whole number} \le x`; on the number line the dot moves to 3.7, the step [3, 4) lights
  violet, row `\lfloor 3.7 \rfloor = 3` (3 on "three").
- L3 symbol `\{x\}` appears (curly brackets pulse); amber walk arrow from 3 to 3.7; row `\{3.7\} = 3.7 - 3 = 0.7` (0.7 on "zero point seven").
- L4 formula card builds term by term (x, =, ⌊x⌋, +, {x}); pill "⌊x⌋ is a whole number" (violet).
- L5 condition row `0 \le \{x\} < 1` (≥ 72 px), the `<` and the `1` pulse; tag "never = 1".
## check (hold 0.5)
- L1 row `3 + 0.7 = 3.7` ✓ (dot at 3.7 with the violet tick 3 and the amber walk).
- L2 dot jumps to 5 — extend the line to 5.5 for this line only, or show it on a small inset line 4 … 6: dot exactly ON the filled
  left-end dot of step [5, 6), rows `\lfloor 5 \rfloor = 5`, `\{5\} = 0` ✓, tag "0 is allowed".

## proof (Figure N full width; one idea per line)
- L1 the bands draw in left to right (~6 frames each), label "steps, 1 unit long" with a 1-unit bracket over [0, 1).
- L2 zoom on the step [1, 2): filled dot at 1 pulses (tag "in"), open circle at 2 pulses (tag "out → next step"); the filled dot
  of step [2, 3) at 2 glows at the same moment.
- L3 the blue dot (label `x`, no number) glides from x = 0.4 to 1.6, then 2.5 (≈ 1 s); the band under it lights violet as it moves and the violet left-end
  tick follows it (floor = left end). Then the dot lands exactly on 2: its own step [2, 3) lights and the tick is 2 ("at x").
- L4 dot to 2.5 again; amber walk arrow from 2 to 2.5, label `\{x\}` (no number).
- L5 the walk arrow's tail glows at the filled dot (`\ge 0`), then its head reaches toward the open circle at 3 but stops short
  (`< 1`); both tags appear, matching the two clauses.
- L6 step card (≥ 80 px) builds: `\lfloor x \rfloor = n \iff n \le x < n + 1`; the step [n, n + 1) drawn generically under it
  (ticks `n`, `n+1`, filled/open dots). Do not remove it: it stays small top-right for the rest of the proof.
- L7 dot moves to −2.7 (label `-2.7`); the step [−3, −2) lights violet; "left end" arrow points to −3 (violet tick) on "negative three!".
- L8 amber walk from −3 to −2.7, label `0.3` (on "zero point three"); row `-3 + 0.3 = -2.7` ✓.
- L9 tie-back card: "Floor = the step you're on. {x} = how far along." Hold 1 s.

## method (hold 0.5)
- L1 split card big centre: `x = n + f` (colours above).
- L2 two tags under it: `n` "whole number" (violet), `0 \le f < 1` (amber); pill "solve → keep the f's that fit".

## Example 1: split it (ex1, ex1-solve; own, no choices; also the short's `use`)
- ex1 L1 question card `x + \lfloor x \rfloor = 12.6`, "x = ?". Do NOT show 6, 12 (as a split), 0.6 or 6.6 before their lines.
- ex1-solve L1 split card small, top right. L2 rows `(n + f) + n` then `= 2n + f`; so `2n + f = 12.6`.
- L3 the `12.6` splits into two coloured chips: violet `12` slides under `2n` (on "twelve"), amber `0.6` under `f` (on
  "zero point six"), with tags "2n whole" / "f < 1".
- L4 rows `2n = 12 \Rightarrow n = 6` (6 on "six"), then `x = 6 + 0.6 = 6.6` — answer reveal on "six point six!": chip 6.6
  green, chime at END of line; a mini number line 5 … 8 shows the blue dot at 6.6 on step [6, 7).
- L5 row `6.6 + 6 = 12.6` ✓.

## Example 2: count the solutions (ex2, try2, ex2-solve; bank c1-991, choices our own)
- ex2 L1 question card `4x - 3\lfloor x \rfloor = 7`, "How many real x?". L2 choice chips (A) 1 (B) 3 (C) 4 (D) 5 (E) infinitely many.
- try2: pause card with the question + choices ONLY (no split card, no rows). `<Countdown seconds={5}>`.
- ex2-solve L1 rows `x = n + f`, `4x = 4n + 4f`. L2 rows `4n + 4f - 3n`, `= n + 4f`, `n + 4f = 7`.
- L3 tags under n "whole" and f "0 ≤ f < 1", pill "the key!".
- L4 rows `f = \dfrac{7 - n}{4}`, `0 \le \dfrac{7-n}{4} < 1`. L5 rows `0 \le 7 - n < 4`, then `7 - n = 0, 1, 2, 3` (whole, since n is whole), then the n-list `n = 7, 6, 5, 4`
  appearing number by number on the words. Do NOT show "4 solutions" before L7.
- L6 a table builds one column per n: n = 7, 6, 5, 4 → f = 0, 1/4, 1/2, 3/4 (each f on its word).
- L7 the table's third row x = 7, 6.25, 5.5, 4.75; four blue dots drop onto a mini number line 4 … 8 (each on its own step,
  amber walks of 0, ¼, ½, ¾) — answer reveal on "Four solutions!": chip (C) 4 green, chime at END of line.
- L8 a fifth ghost column n = 3, f = 1 (red), x = 4; red row `4 \cdot 4 - 3 \cdot 4 = 4 \ne 7` ✗; chip (D) 5 grey + tag "f = 1".
- L9 chip (B) 3 grey + tag "dropped f = 0" (the x = 7 dot blinks); chip (A) 1 grey + tag "whole x only"; chip (E) grey + tag
  "n must be whole".

## Figure S: the sawtooth (ex3-solve) — build it exactly
Graph panel on the left 1150 px. Maths x from −4.5 to 5.2, y from 0 to 17. Scale 110 px per x-unit, 30 px per y-unit, origin
at pixel (560, 930): pixel = (560 + 110x, 930 − 30y). Axes slate 3 px, x ticks −4 … 5 (labels 40 px), y labels 0, 5, 10, 15.
Grey dashed horizontal line y = 10 (label `10`). Parabola y = x² in green, drawn for x ∈ [−4.12, 4.12] (y ≤ 17).
**Sawtooth** y = 10(x − ⌊x⌋) in amber, 4 px: on each step [n, n + 1) a straight segment from (n, 0) (filled dot) up toward
(n + 1, 10) (OPEN circle), then a dotted vertical drop to (n + 1, 0). Draw teeth n = −5 … 4.
**Crossings** (from verify.py; blue dots, 16 px; never labelled with their x values): (−3.062, 9.377), (−2.416, 5.838),
(−1.708, 2.918), (−0.916, 0.839), (0, 0), (1.127, 1.270), (2.764, 7.639). The tooth on [3, 4) stays strictly under the
parabola (gap ≥ 6 at every point): draw it honestly, it must not look like it touches.
- ex3 L1 question card `x^2 = 10\{x\}`, "How many real x?". L2 chips (A) 3 (B) 6 (C) 7 (D) 8 (E) 9.
- try3: question + choices only. No graph, no teeth, no "√10".
- ex3-solve L1 the parabola draws (green, label `x^2`), then the sawtooth draws tooth by tooth (amber, label `10\{x\}`).
- L2 highlight the tooth on [1, 2): a small amber f-arrow along the x-axis grows from 1 toward 2 while the tooth's tip climbs
  from 0 toward 10; the open circle at (2, 10) pulses, then the dotted drop.
- L3 the y = 10 line glows ("teeth < 10"); rows `x^2 < 10`, `-\sqrt{10} < x < \sqrt{10} \approx 3.16`; two violet dashed
  verticals at x = ±3.16.
- L4 the steps outside [−4, 4) dim to 25 %; bracket over x ∈ [−4, 4) "8 teeth".
- L5 zoom on the tooth [1, 2): its start (1, 0) under the parabola (1, 1), its end near (2, 10) above (2, 4): blue crossing dot
  pops; tag "line meets parabola ≤ 2 times; starts under + ends over → exactly 1".
- L6 at each tooth end x = −3 … 4 a short violet tick on the parabola labelled with its square, appearing left to right:
  9, 4, 1, 0, 1, 4, 9, 16.
- L7 teeth ending at −3 … 3 light up in turn with their crossing dot (counter 1 → 7; click on each); row "9 or less < 10".
  The −4 tooth's crossing (−3.062, 9.377) is close to the y = 10 line: zoom 1.6× on it briefly so it reads.
- L8 the tooth [3, 4) turns red; its end label `16`; rows `x^2 = 10(x - 3) = 10x - 30`, `x^2 - 10x + 30 = 0`,
  `(x - 5)^2 + 5 = 0` ✗ "impossible" (a square + 5 > 0).
- L9 answer reveal on "seven solutions!": the seven blue dots pulse together, chip (C) 7 green, strong motion beat (dots pop
  in sequence, chime at END of the first sentence). Then the dot at (0, 0) gets a ring + tag "x = 0", and the tooth [0, 1) glows: it starts ON the
  parabola and stays above it.
- L10 chip (B) 6 grey + tag "skipped 0"; (A) 3 grey + the left half dims, tag "x ≥ 0 only"; (D) 8 grey + red [3, 4) tooth;
  (E) 9 grey: the nine integer ticks −4 … 4 flash, tag "9 whole numbers ≠ 8 teeth".

## Traps (hold 0.5)
- L1 red rows `\lfloor 0.6 + 0.6 \rfloor = \lfloor 1.2 \rfloor = 1`; mini number line 0 … 2: two amber 0.6 walks laid end to end
  cross the tick 1. L2 row `\lfloor 0.6 \rfloor + \lfloor 0.6 \rfloor = 0 + 0 = 0`, red `\ne`; tag "leftovers can add to a whole".
- L3 rows `\lfloor 2 \times 1.5 \rfloor = 3`, `2 \times \lfloor 1.5 \rfloor = 2`, red `\ne`. L4 green row
  `\lfloor x + 5 \rfloor = \lfloor x \rfloor + 5`, tag "whole numbers only".
- L5 rows `\lfloor 3.9 \rfloor = 3` ✓ and a struck red `4` with tag "rounding"; dot at 3.9 on a mini line, arrow LEFT to 3.

## Summary (the screenshot frame; hold 2)
- L1 card: formula card big + `0 \le \{x\} < 1` + the step card small + Figure N mini (step [−3, −2) violet, dot at −2.7, walk 0.3).
- L2 three mini reminders appear on their words: "Split: x = 6.6", "Count: 4 solutions", "Sawtooth: 7 crossings".
- L3 `<SignOff start={at(scene, 2, 0.6)} text="Floors always step left!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `⌊−2.7⌋ = ?` / `Not −2!` (96 px; check the 560 px column), figure: Figure N
cropped to −4 … 1 with the stepped bands, the blue dot at −2.7, the step [−3, −2) pale violet, the amber walk arrow (no number).
The formula `x = ⌊x⌋ + {x}` may appear small under the figure. Never an example's answer (no 6.6, 4, 7); plain tick labels are fine, but no `= −3` and no violet −3 tick.

## Meta
`videos/2026-11-12-floor-function/meta.json` is written (title, description without chapters, pinned comment = Example 2,
short block). Add the chapter list from `tts.py` into the description where `<chapters>` sits. Poster: from `Thumb`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Write it with these lines (spoken form; the short's own captions map for decimals):
- **hook** (~3 s): "AMC ten formula! Round down negative two point seven. Is it negative two?" Frame 0 = Figure N re-laid big
  (−4 … 1, 190 px/unit, centred at y ≈ 900), blue dot at −2.7, a grey ghost arrow pointing right to −2 with "?", the formula
  card `x = ⌊x⌋ + {x}` above at y ≈ 385 (96 px). No fade-in.
- **proof** (15–18 s; something moves every 2–3 s): "No! Whole numbers cut the line into steps." (bands pop in) / "Each step
  keeps its left end, not its right end." (filled/open dots pulse) / "Negative two point seven sits on the step from negative
  three to negative two." (step lights violet) / "The floor is the left end: negative three!" (dot slides left, chip
  `⌊−2.7⌋ = −3`, whoosh) / "The leftover walk is zero point three, at least zero and less than one." (amber walk, row
  `-3 + 0.3 = -2.7`, condition row `0 ≤ {x} < 1`).
- **use** (~8 s, Example 1): "x plus floor x is twelve point six? Split: two n plus f. So n is six, and x is six point six!"
  rows `2n + f = 12.6`, `12 | 0.6` chips, answer chip `6.6` pops on "six point six" (riser 31 frames before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 10! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (dot at −2.7, ghost arrow, formula card) for a clean loop.
Every number in the short comes from the long video (2.7, −2.7, −2, −3, 0.3, 12.6, 12, 0.6, 6, 6.6), checked in verify.py.
