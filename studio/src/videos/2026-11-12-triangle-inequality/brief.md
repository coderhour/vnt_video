# Build brief: 2026-11-12-triangle-inequality

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; same series shape as `2026-11-12-stars-and-bars`.
No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-triangle-inequality"`. Badge (Explainer `badge` prop):
`AMC 10 Core Formula`. `narration.json` (60 lines, ≈ 1,030 words, ≈ 7.5 min) and `verify.py` are the contract: do not change
maths or meaning (reword only for TTS, and list it). `"caption_digits": true`; add a `"captions"` override only where a caption
reads badly (e.g. "sixty over h" → `60/h`, "eight thirds" → `8/3`).
Line numbers below are 1-based within each scene.
Chapter check: the intro chapter "The formula" is 2 lines (≈ 9 s). If `tts.py` warns it is < 10 s, remove the `chapter` key
from `says` (so "The formula" covers intro + says) rather than padding the hook. `tips` deliberately has no chapter (it sits
inside "Common traps").
Likely TTS reword spots (only if `--check` flags them): "two k minus one" (say it as one phrase, not "two, k minus one"),
"sixty ninths", "eight thirds", "h" (should sound "aitch").

## Colours (one per quantity, whole video, figure AND KaTeX)
- side **a** (the shorter known side; the 3-straw; "four" in Ex 1; "five parts" in Ex 3) = violet `C.violet` #7b61ff.
- side **b** (the other short / bigger known side; "eleven" in Ex 1; "four parts" in Ex 3) = amber `C.amber` #f59f0a.
- side **c** (the third side, the long straw on the table) = primary green `C.primary` #0cc281.
- **unknowns** x, k, h (and the side `60/h`) = blue `C.blue` #3c83f6.
- gaps, flat cases, traps = red `C.error` #ef4343; correct answers = success-green chip.
- Formula card (≥ 96 px): `{\color{#7b61ff}a} + {\color{#f59f0a}b} > {\color{#0cc281}c}`.
  Range card: `{\color{#f59f0a}b} - {\color{#7b61ff}a} < {\color{#0cc281}c} < {\color{#f59f0a}b} + {\color{#7b61ff}a}`.
- **Straw** = rounded rect 22 px thick, pale tint of its colour, 3 px outline in its colour; hinge = 14 px dark dot. A straw that
  moves gets a brighter tint while it moves (~30 frames per motion, one straw at a time unless the line says "both").

## Figure S: straws on a table (intro, says L6, proof, Thumb, short) — THE key visual, build it exactly
Maths coords (units, y up), 120 px/unit, origin A at pixel (480, 760); pixel = (480 + 120x, 760 − 120y). Table: a grey line
y = 0 from x = −1 to 9 (px 360–1560) with a light wood-tone band below it. A = (0, 0), B = (8, 0). Straw c (green) lies on the
table from A to B. Straw a (violet, length 3) hinged at A, angle θ above the table, tip = (3cos θ, 3sin θ). Straw b (amber,
length L_b) hinged at B, angle φ, tip = (8 − L_b cos φ, L_b sin φ). Labels A, B under the hinges (≥ 48 px).
Tip arcs (dashed, 2 px, same colour as the straw): circle radius 3 around A, radius L_b around B, upper half only.

**intro** (frame 0 already drawn: c = 8 on the table, a and b lying flat, θ = φ = 0, L_b = 4; straw labels `3`, `4`, `8`).
- L1 both straws swing up together θ, φ: 0 → 75° → back to 30°, leaving their dashed tip arcs; the arcs visibly never
  cross (radius 3 + 4 < 8). A red "?" floats in the space between the tips. Pop/whoosh on "never meet!".
- L2 title card "The Triangle Inequality" (≥ 96 px) top centre; the straws settle flat again (gap of 1 unit between x = 3 and
  x = 4, small red bracket, NO number on it).

## Figure T: a general triangle (says, summary)
A = (0, 0), B = (8, 0), C = (1.5, 2.598) — the 3-7-8 triangle (verify.py), 70 px/unit, on the right half (x px 1050–1610,
y px 400–580 + labels). AC = a (violet), BC = b (amber), AB = c (green). Letters only, never 3/7/8.

## says
- L1 Figure S shrinks to the top-left corner; Figure T draws on the right; chip "triangle inequality".
- L2 sides a and b glow and slide together into one bar next to c, the a + b bar is longer: words "two sides > third side".
- L3 the formula card builds term by term (left half, ≥ 96 px), then two smaller rows appear as said: `b + c > a`, `a + c > b`.
- L4 pill "shortest two vs. longest"; in Figure T, a and b pulse, c pulses; the two small rows get a ✓ "automatic: longest + anything > shorter".
- L5 mini 3-4-5 triangle (labels 3, 4, 5); row `3 + 4 = 7 > 5` ✓ (7 appears on "seven").
- L6 the corner Figure S pulses; row `3 + 4 = 7 < 8` ✗ in red.

## proof (Figure S full size again, letters a, b, c instead of numbers; a = 3, L_b changes per line)
- L1 straw c on the table, labels `c`, A, B; a pill "c = longest".
- L2 straw a appears hinged at A, straw b (L_b = 4) at B, both standing at 60°; a faint "?" dot where a third corner would be.
- L3 both swing down flat (θ = φ = 0): violet over x ∈ [0, 3], amber over [4, 8]; an under-brace "a + b" spans the two straws.
- L4 red bracket marks the gap [3, 4]; row `a + b < c` (red). Then both lift (a faint shadow on the table shows how much of it each tilted straw covers) to 50°: tips at (1.93, 2.30) and (5.43, 3.06);
  the bracket now measures the horizontal gap from x = 1.93 to 5.43 and widens live as they lift (3.5 units at 50°). Chip
  "lifting reaches less far". Back to flat.
- L5 straw b grows to L_b = 5 (extends leftward from B to x = 3): the tips touch at (3, 0), a small red dot; row `a + b = c`
  (red). Lift both 10° for a moment: the tips separate; back flat. Pill "flat: a line, not a triangle".
- L6 straw b grows to L_b = 7 (lying flat it would overlap a; first lift then grow, so nothing overlaps). Then both lift to the
  meeting pose θ = 60°, φ = 21.8°: both tips at C = (1.5, 2.598). Triangle A B C fills pale green; row `a + b > c` (green);
  pill "extra length → the corner lifts". Strong motion beat on "meet" (pop + chime at END of line).
- L7 the straws become triangle sides; a dashed path traces A → C → B (violet then amber) while a straight arrow traces A → B
  (green); labels "straight = shortest", "detour = longer".
- L8 tie-back card under the figure: "Short sides need extra length to meet." Hold 0.5 s.

## range (Figure R: the swinging side)
Maths coords 90 px/unit, origin P at pixel (420, 700). Straw b (amber) from P = (0, 0) to Q = (7, 0), fixed. Straw a (violet,
length 3) hinged at Q, angle ψ measured from the +x axis, tip R = (7 + 3cos ψ, 3sin ψ). Side c (green, dashed) = segment P R.
- L1 range card builds (≥ 88 px, top right). ψ = 180° first: a folds back over b, R = (4, 0), c is short: label `c = b − a`;
  then ψ sweeps 180° → 0° over ~2 s (c grows, a live triangle P Q R in between, pale green) to R = (10, 0): label `c = b + a`.
  Letters only. The two end states stay as faint ghosts with red "flat" tags.
- L2 rows: `c < a + b` with tag "sum caps c"; `c + a > b \Rightarrow c > b - a` (each appears on its words). Hold 1 s.

## Example 1: the third side (ex1, ex1-solve; own, from bank c1-365; no choices)
- ex1 L1 a triangle sketch (top left, x px 160–760, y px 200–480) with sides labelled `4` (violet), `11` (amber), `x` (blue,
  "whole number"); a "?" chip. Do NOT show 7, 8, 14 or 15 before they are said.
- ex1-solve L1 the range card returns small, top right, with `4` → a, `11` → b substituted: `11 - 4 < x < 11 + 4`.
- L2 row `x < 4 + 11 = 15` (15 on "fifteen"). L3 row `x > 11 - 4 = 7` (7 on "seven").
- Number line (x px 260–1660, y px 760, 70 px/unit, ticks 0–20, labels every unit ≥ 36 px): L4 red hollow circles at 7 and 15,
  then blue dots pop at 8, 9, …, 14 one by one (click each), row `7 < x < 15`.
- L5 row `14 - 8 + 1 = 7`: green `7 values` chip on "seven values", chime at END of line. Hold 1 s.

## Example 2: all three pairs (ex2, try2, ex2-solve; bank c1-371, our own choices)
- ex2 L1 question card (≥ 52 px): three blue-outlined straws labelled `2k - 1`, `k + 4`, `11`. L2 "k = positive whole number",
  choice chips A–E: 12, 13, 14, 15, 16.
- try2: pause card, question + chips visible, `<Countdown seconds={5}>`.
- ex2-solve: rows on the right panel (≥ 52 px), one per line, results revealed on their spoken word:
  L1 pill "check all 3 pairs". L2 `(2k - 1) + (k + 4) = 3k + 3 > 11`. L3 `3k > 8` → `k > \tfrac{8}{3} \approx 2.7` → `k \ge 3`.
  L4 `(k + 4) + 11 = k + 15 > 2k - 1`. L5 `k + 16 > 2k` → `k < 16` → `k \le 15`.
  L6 `(2k - 1) + 11 = 2k + 10 > k + 4` ✓ "always".
  Number line for k (x px 260–1660, y px 860, ticks 0–17): L3 red hollow circle at 8/3 then the line from 3 lights;
  L5 red hollow circle at 16; L7 blue dots 3…15 pop, row `15 - 3 + 1 = 13` — green 13, chip B green, chime at END of line.
  Do NOT show 13 earlier.
- L8 chip 14 grey + tag "k = 16": mini row `31,\ 20,\ 11:\ 20 + 11 = 31` with red "flat".
- L9 chip 15 grey + tag "forgot pair 1: k = 1, 2"; chip 16 grey + tag "forgot pair 1 + flat".
- L10 chip 12 grey + red row `k + 15 > 2k` ✗ "dropped the −1".

## Example 3: altitudes (ex3, try3, ex3-solve; bank c5-062, choice 48 replaced by 52)
Example triangle (drawn with the hidden h = 10 shape, sides 5 : 4 : 6 parts; NEVER label it 10): maths coords 90 px/unit,
origin P at pixel (260, 760). P = (0, 0), Q = (6, 0), R = (3.75, 3.307). Side PR violet, QR amber, PQ blue.
Altitudes (dashed 3 px, with right-angle marks): from Q to PR, foot (3.375, 2.976), label `12` (violet); from P to QR, foot
(4.102, 2.790), label `15` (amber); from R to PQ, foot (3.75, 0), label `h = ?` (blue).
- ex3 L1 triangle draws, then the three altitudes one by one as said; "whole number" tag on h. L2 chips 23, 52, 53, 54, 59.
- try3: pause card.
- ex3-solve L1 the three sides glow, a pill "rule = sides, we know altitudes".
- L2 row `\text{side} \times \text{altitude} = 2 \times \text{area}` (for every side): each side + its altitude flash in turn.
- L3 row `2 \times \text{area} = 60 \text{ parts}` with tag "12 and 15 both go into 60".
- L4 rows `\text{side} = \tfrac{60}{\text{altitude}}`, then `\tfrac{60}{12} = 5`, `\tfrac{60}{15} = 4`, `\tfrac{60}{h}` (each on its
  words); then three straws (Figure S style, right panel, 70 px/part) violet `5 parts`, amber `4 parts`, blue `60/h parts`
  (blue drawn dashed, length unknown).
- L5 row `5 - 4 < \tfrac{60}{h} < 5 + 4` → `1 < \tfrac{60}{h} < 9`; small chip "scaling keeps the rule".
- L6 `\tfrac{60}{h} < 9 \Rightarrow h > \tfrac{60}{9} \approx 6.7 \Rightarrow h \ge 7`.
- L7 `\tfrac{60}{h} > 1 \Rightarrow h < 60 \Rightarrow h \le 59`.
- L8 row `59 - 7 + 1 = 53` — green 53, chip C green, strong motion beat, chime at END of line. Do NOT show 53 earlier.
- L9 chip 52 grey + tag `59 - 7` "forgot an end"; chip 54 grey + mini straws 5, 4, 1 lying flat, red "h = 60: flat".
- L10 chip 59 grey + tag "no lower limit"; chip 23 grey + red row `15 - 12 < h < 15 + 12` ✗ "rule on altitudes". Hold 2 s.

## traps
- L1 red title "Trap 1: just one pair"; three straws `2`, `3`, `10` (Figure S style, 60 px/unit).
- L2 row `10 + 2 > 3` with a grey ✓ "looks fine", then red row `2 + 3 = 5 < 10` ✗; the 2 and 3 straws hinge on the 10 and
  can't reach (flat, big red gap).
- L3 pill "shortest two vs. longest".
- L4 red title "Trap 2: no lower limit"; Example 1's number line returns with only the `x < 15` side: dots 1…14 (red 1…7).
- L5 straws `2`, `4`, `11`: row `2 + 4 = 6 < 11` ✗; the dots 1…7 fade, 8…14 stay. Pill "too short AND too long".

## tips (no chapter)
- L1 card "each side < half the perimeter" with Figure T small.
- L2 rows `c < a + b`, `2c < a + b + c = P`; then `P = 20 \Rightarrow \text{each side} \le 9`. Hold 0.5 s.

## summary (the screenshot frame)
Card: formula card big + range card + "flat isn't a triangle" + Figure T small. L2 three mini reminders, one per said
example: "Ex 1: 7 < x < 15", "Ex 2: all 3 pairs", "Ex 3: altitudes → sides". Last line =
`<SignOff start={at(scene, 2, 0.6)} text="Short sides need extra length!" />` (`at` is 0-based: line 3).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Can These Make` / `a Triangle?` (96 px; check the 560 px column), figure: Figure S
big with straws `3`, `4`, `8` lifted at ~45° with their dashed arcs not meeting and a red "?" between the tips. The formula
card `a + b > c` may appear small. Never 7, 13 or 53.

## Meta
`videos/2026-11-12-triangle-inequality/meta.json` is written; add the chapter list from `tts.py` in place of `<chapters>`.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-triangle-inequality <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC ten formula! Straws of three, four and eight. Can they make a triangle?"
proof:  "Lay the long straw down. Hinge the short ones at its ends."
        "Three plus four is seven, less than eight. Lift them, and they reach even less far!"
        "Make one straw five: three plus five is eight. They meet, but only lying flat."
        "Make it seven: three plus seven beats eight. Now the corner lifts up. A triangle!"
use:    "Sides four and eleven? The third side is between eleven minus four and eleven plus four."
        "More than seven, less than fifteen: eight to fourteen. Seven values!"
reveal: "Save this for the AMC 10! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: Figure S re-laid out for 9:16 (100 px/unit, A at pixel (140, 1060), B at (940, 1060)), straws 3, 4, 8 lifted
  at 45° with "?" between the tips; formula card `a + b > c` (96 px) at y ≈ 420. No fade-in.
- **proof** L1 straws drop flat (whoosh). L2 gap bracket, row `3 + 4 = 7 < 8`, lift to 50° and the gap widens. L3 the amber straw
  grows to 5, tips touch flat, row `3 + 5 = 8`, red "flat". L4 it grows to 7 and both lift to C = (1.5, 2.598), triangle fills
  green, row `3 + 7 > 8` (zoom 1.3, pop). Something moves every 2–3 s.
- **use** Example 1's triangle (4, 11, x) and number line (0–20, 45 px/unit): L1 row `11 - 4 < x < 11 + 4`; L2 dots 8…14 pop,
  answer chip `7 values` on "Seven values" (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (lifted 3-4-8 straws + "?" + card,
  same place) for a clean loop.
Every number in the short comes from the long video (3, 4, 8, 7, 5, 15, 8…14), checked in verify.py. No Example 2/3 answer.
