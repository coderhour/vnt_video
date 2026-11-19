# Build brief: 2026-11-19-am-gm

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). App-first video (`"mp4": "pending"` in meta.json). Model videos for the code shape: `2026-11-12-floor-function`,
`2026-11-12-vietas-formulas`. No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-am-gm"`. Badge (Explainer
`badge` prop): `AMC 10 Core Formula`.
`narration.json` (75 lines, ≈ 1,230 words, ≈ 7:30) and `verify.py` are the contract: do not change maths or meaning (reword
only for TTS, and list every reworded line). `"caption_digits": true` plus a `"captions"` map (48 entries) for every line with
letters said one by one (A M, G M, O T, A B, x y z), roots, squares, fractions or ± — already written; keep it in sync if you reword.
Line numbers below are 1-based within each scene. The challenge scenes (last video's challenge / your challenge) are NOT in
`narration.json`: `challenges.py` adds them later, just before `summary`. Don't build them by hand.

Chapters: "The formula" = intro + hello (≈ 13 s). `check`, `fence`, `proof2`, `method`, `*-solve`, `*-wrong`, `tips` deliberately
have no chapter (`tips` is one line, too short for its own chapter; it rides in "Common traps").
Likely TTS reword spots (only if `--check` flags them): "A M G M" (must be four letters, not "a.m." / "Ag M"; if it blurs, try
"A.M.-G.M." in the line and keep the caption), "a b" ("ab" said as "abb"), "O T" ("oh tee"), "x y z", "two root a b".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **a** (the long side of the rectangle; its edge labels and braces) = blue `C.blue` #3c83f6.
- **b** (the short side) = amber `C.amber` #f59f0a.
- **AM**, (a + b)/2 = primary green `C.primary` #0cc281 (brace/box under the left side of the formula).
- **GM**, √(ab) = violet `C.violet` #7b61ff (brace/box under the right side).
- the **hole** (a − b)² = pale slate fill `#e3e6ee` with a dashed `C.muted` #8a91a0 outline, its side label `a - b` in muted ink.
- The four pinwheel rectangles each get their own pale tint + outline while they move (not a/b colours): R1 `#dbeafe`/#3c83f6,
  R2 `#fef3c7`/#f59f0a, R3 `#dcfce7`/#21c45d, R4 `#ede9fe`/#7b61ff. Once all four have landed, they all turn one neutral
  `#f1f5f9` fill with ink outlines and an `ab` label each, so "four equal rectangles" reads.
- In Example 2: AT = blue, TB = amber (they play a and b), radius OT = ink. Example 3 has no a/b: plain ink rows.
- Traps / wrong rows = red `C.red`; correct answers = success-green chip (`C.green`).
- Formula card (≥ 96 px): `\dfrac{{\color{#3c83f6}a}+{\color{#f59f0a}b}}{2} \;\ge\; \sqrt{{\color{#3c83f6}a}{\color{#f59f0a}b}}`
  with a green brace "AM" under the fraction and a violet brace "GM" under the root. Condition rows (≥ 64 px):
  `a,\ b \ge 0` and `= \text{ only when } a = b`.

## Figure H: the two pens (intro, hello, fence, Thumb fallback)
Scale 70 px per metre. Pen A (6 × 4): rect x 260…680, y 300…580. Pen B (5 × 5): rect x 1130…1480, y 230…580 (bottoms aligned
at y = 580). Fence = 8 px ink line with small square posts at every metre (dots at 70 px steps), drawn on from frame 0.
Side labels 52 px: `6 m` above A's top, `4 m` left of A, `5 m` above B, `5 m` left of B. Pill above each pen at y ≈ 170:
"20 m of fence". A big grey `?` inside each pen. Nothing else: no areas, no grid, before fence L3.
- intro L1 (frame 0): both pens fully drawn (fence draw-on may run 0…20 frames, but the pens' outlines are visible from frame 0).
  A pulses on "six by four", B pulses on "five by five". L2: the two `?` wobble, a "Which holds more?" title (≥ 80 px) top centre.
- hello L1 small; the pens stay, dimmed to 60 %. L2: two chips fly in at the bottom: "largest possible", "smallest possible".

## says / check (formula card centre-top, rows below)
- says L1: chips `a` (blue) and `b` (amber) + tag `a, b \ge 0` ("not negative").
- L2: `\dfrac{a+b}{2}` builds (a, +, b, then the bar and 2); green brace "AM: arithmetic mean" under it.
- L3: `\sqrt{ab}` builds to its right; violet brace "GM: geometric mean".
- L4: the `\ge` drops between them → full formula card; title pill "AM-GM inequality".
- L5: condition row `= \text{ only when } a = b` (≥ 64 px).
- check L1: row `a = 4,\ b = 9`, then `\dfrac{4+9}{2} = \dfrac{13}{2} = 6.5` (6.5 on "six and a half"). L2: `\sqrt{4 \cdot 9} = \sqrt{36} = 6`,
  then `6.5 \ge 6` ✓ (green). L3: row `a = b = 5`: `\dfrac{5+5}{2} = 5`, `\sqrt{25} = 5`, `5 = 5` with a green "equal" tag.

## fence (Figure H again, full size; rows on the far right or a strip above the pens — check they don't hit the pens)
- L1: fence pulses; row `2(a + b) = 20 \Rightarrow a + b = 10` (10 on "ten"), then `\dfrac{a+b}{2} = 5` (on "five").
- L2: rows `\sqrt{ab} \le 5` then `ab \le 25` (25 on "twenty-five").
- L3: unit grid fills, one 70 px cell per m²: B fills first (count-up to `25\text{ m}^2`, green chip "max!"), then A (`24\text{ m}^2`).
  Fill row by row (5 or 6 cells per step), not all at once. Chime at END of L3.

## Figure P: the pinwheel (proof) — THE key visual, build it exactly
Drawn with a = 3, b = 1.8 (so the hole, 1.2, is clearly smaller than both and is NOT equal to b). Scale 100 px per unit.
Big square side a + b = 4.8 → 480 px, top-left at pixel (360, 170): unit (u, v) → pixel (360 + 100u, 170 + 100v), v grows DOWN.
Final pieces (unit coords, [u0, u1] × [v0, v1]):
- R1 top-left, lying flat (a wide, b tall): [0, 3] × [0, 1.8]
- R2 top-right, standing (b wide, a tall): [3, 4.8] × [0, 3]
- R3 bottom-right, lying flat: [1.8, 4.8] × [3, 4.8]
- R4 bottom-left, standing: [0, 1.8] × [1.8, 4.8]
- Hole: [1.8, 3] × [1.8, 3] (side a − b = 1.2)
(verify.py checks these four rectangles + hole tile the square exactly, no overlaps.) Equation rows go on the right, x ≥ 960,
≥ 56 px, one row per idea, longest row must end before x ≈ 1880.

Step by step:
- proof L1: R1 draws at its final spot (outline draws on, then its blue-ish tint fills). Labels: `a` (blue) centred above its top
  edge (y ≈ 140), `b` (amber) left of its left edge (x ≈ 320). Small tag next to it: "a = long side".
- L2: three copies, ONE AT A TIME, ~35 frames each, each starting as a copy lifted off R1 (same position, slight shadow):
  1. R2: slides right and rotates 90° clockwise about its own centre, landing on [3, 4.8] × [0, 3] (its a-edge now vertical).
  2. R3: slides down and right (no rotation needed; rotate 180° for the pinwheel feel if you like), landing on [1.8, 4.8] × [3, 4.8].
  3. R4: slides down and rotates 90° counter-clockwise, landing on [0, 1.8] × [1.8, 4.8].
  Each mover keeps its own tint + outline while moving (colours above). When R4 lands: the big square's ink outline (5 px) draws on,
  and all four turn the neutral fill with an `ab` label (48 px) in each centre. Soft "tick" per landing.
- L3: along the TOP edge of the big square: blue brace over u 0…3 labelled `a`, amber brace over u 3…4.8 labelled `b`
  (that is R1's long side then R2's short side). Row: `\text{side} = a + b`, then `\text{area} = (a+b)^2`.
- L4: the hole pulses (pale slate, dashed outline). Show why its side is a − b along the line v = 1.8 (R1's bottom edge):
  R1's bottom edge u 0…3 glows blue (`a`), R4's top edge u 0…1.8 glows amber (`b`), and what is left, u 1.8…3, becomes the hole's
  top edge, labelled `a - b` (muted ink). Row: `\text{hole side} = a - b`.
- L5: the four rectangles flash in turn (1, 2, 3, 4 counter) → row `(a+b)^2 = 4ab + (a-b)^2`, with `4ab` under-brace linked
  to the rectangles and `(a-b)^2` linked to the hole (same pale fill behind the term).
- L6: tag on the hole "area ≥ 0"; row `(a+b)^2 \ge 4ab` (the `(a-b)^2` term fades out with a "≥ 0" note).
- L7: tag "both sides ≥ 0, so square roots keep the order"; row `a + b \ge 2\sqrt{ab}`.
- L8: row `\dfrac{a+b}{2} \ge \sqrt{ab}` in a green box, AM/GM braces under it (green / violet). Strong-ish beat (scale pop + whoosh).
- L9: EQUALITY. Keep a + b = 4.8 fixed (the big square does not change size) and move a from 3 down to 2.4 while b goes
  from 1.8 up to 2.4, over ~60 frames. Every intermediate state is a valid pinwheel, so a smooth tween is fine:
  R1 = [0, a] × [0, b], R2 = [a, 4.8] × [0, a], R3 = [b, 4.8] × [a, 4.8], R4 = [0, b] × [b, 4.8], hole = [b, a] × [b, a].
  The hole shrinks to a point on "it's gone"; the four pieces are now 2.4 × 2.4 squares. The a/b labels stay letters only
  (no numbers on screen). Tag: `a = b \Rightarrow \text{hole} = 0 \Rightarrow \text{AM} = \text{GM}`.
- L10: tie-back card: "Four rectangles and a hole." (≥ 72 px). Hold 1 s. Then reset the figure to a = 3, b = 1.8 off-screen
  (the summary and thumbnail use the a = 3 state).

## proof2 (rows only, centred, ≥ 64 px)
- L1: row `(\sqrt{a} - \sqrt{b})^2 \ge 0`, tag "a square is never negative".
- L2: rows appear on their phrases: "Expand it" → `a - 2\sqrt{ab} + b \ge 0`; "move the middle term across" →
  `a + b \ge 2\sqrt{ab}` (the `2\sqrt{ab}` visibly travels across the `\ge`); "halve it" → `\dfrac{a+b}{2} \ge \sqrt{ab}` ✓ green.

## method (hold 0.5)
- L1: card "fixed product → smallest sum when a = b" (with a tiny `ab = \text{const}` row). L2: card "fixed sum → largest product
  when a = b" (`a + b = \text{const}`), then a red-outlined pill "check the equal case can happen!".

## Example 1: the shortest fence (ex1, ex1-solve; bank c1-820 d1, shown WITHOUT choices)
- ex1 L1: question card "A rectangle has area 64. Smallest possible perimeter?". Figure: a generic WIDE rectangle, NOT a square
  and not to scale (e.g. 520 × 200 px), sides labelled `a` (blue) and `b` (amber), `\text{area} = 64` inside.
  No 8, 16, 32 anywhere before their lines.
- ex1-solve L1: row `ab = 64` with tag "fixed product", tag "want: small a + b".
- L2: row `a + b \ge 2\sqrt{64} = 2 \cdot 8 = 16` (each number on its word).
- L3: row `P = 2(a + b) \ge 32`.
- L4: the rectangle morphs into a square (labels `8`, `8`), answer chip `32` green on "thirty-two!", chime at END of line.

## Figure T: tangent line (ex2, ex2-solve, ex2-wrong) — build it exactly
Left panel. Origin O at pixel (320, 800), 180 px per unit, maths y up: pixel = (320 + 180x, 800 − 180y). Axes: slate 3 px, x to
pixel 820, y up to pixel 300, labels `x`, `y`. Unit circle (quarter is enough, draw the full circle clipped to the panel) radius
180 px, ink 3 px, `1` label on a radius only after the pause.
**Pre-pause (ex2, try2) the tangent point is at 30°, deliberately NOT the answer case:** T = (0.866, 0.5) → pixel (476, 710);
A = (1.155, 0) → pixel (528, 800); B = (0, 2) → pixel (320, 440). Tangent line drawn through B and A, extended a little past both
(primary green 4 px). Labels `A`, `B` (48 px), `O` at the origin. AB here is 4/√3 ≈ 2.31 (verify.py) — never print it.
Right panel (x ≥ 760): the question card and the choices.
- ex2 L1 "Example 2 · AMC 10-style" header. L2: question text card with `x^2 + y^2 = 1`; the circle pulses, then the tangent line
  draws and T dot appears (no label yet). L3: `A` and `B` labels pop on their words; question "Smallest possible AB?".
  L4: choice chips (A) 1 (B) √2 (C) 2 (D) 2√2 (E) 4, each on its word.
- try2: pause card; the figure + question + choices only, no T label, no radius, no rows. `<Countdown seconds={5}>`.
- ex2-solve L1: label `T`; radius OT draws (ink), label `1`; right-angle mark at T.
- L2: triangle AOB fills faint; right-angle mark at O (the axes); OT glows as "height to AB".
- L3: AT turns blue, TB amber; their labels `AT`, `TB` on the segments.
- L4: triangle ATO tints blue, OTB tints amber; matching angle arcs: the angle at A (in ATO) and the angle TOB (in OTB) get the same
  single arc; the angle at B and angle AOT get the same double arc. Tag "similar".
- L5: rows `\dfrac{AT}{1} = \dfrac{1}{TB}` then `AT \cdot TB = 1`, tag "fixed product!".
- L6: rows `AT + TB \ge 2\sqrt{1} = 2`, then `AB \ge 2`.
- L7: T slides along the circle from 30° to 45° (the tangent line, A and B follow it continuously; all states valid).
  At 45°: T = (0.707, 0.707) → pixel (447, 673), A = (1.414, 0) → pixel (575, 800), B = (0, 1.414) → pixel (320, 545).
  Labels AT = 1, TB = 1 appear, a `45^\circ` arc at O. No live length readout during the slide. Answer reveal on "exactly two!":
  chip (C) 2 green, chime at END of the line.
- ex2-wrong L1: (A) 1 grey + the radius OT flashes; (B) √2 grey + OA flashes with label `\sqrt{2}`; (D) 2√2 grey + OA and OB flash,
  row `\sqrt2 + \sqrt2 = 2\sqrt2`. L2: (E) 4 grey + red row `AT \cdot TB = 2^2 = 4 \Rightarrow AB \ge 4` with tag "the diameter is not the height".

## Example 3: forced to be equal (ex3, try3, ex3-solve, ex3-wrong; bank c6-112 d4, choices 1, 4, 6, 8, 12)
No figure: rows on a big centred card. Keep each row ≥ 56 px and one idea per row.
- ex3 L1 header "Example 3 · challenge", question "How many ordered triples (x, y, z) of real numbers?". L2: the equation
  `(x^2 + 1)(y^2 + 9)(z^2 + 4) = 48xyz` (≥ 64 px), each factor on its words. L3: chips (A) 1 (B) 4 (C) 6 (D) 8 (E) 12.
- try3: question + choices only. No AM-GM rows.
- ex3-solve L1: rows `\dfrac{x^2 + 1}{2} \ge \sqrt{x^2 \cdot 1} = |x|` then `x^2 + 1 \ge 2|x|` (this row stays, top of a 3-row stack).
- L2: `y^2 + 9 \ge 2\sqrt{9y^2} = 6|y|`. L3: `z^2 + 4 \ge 4|z|` (same pattern, `2\sqrt{4z^2}` shown small).
- L4: tag "all ≥ 0, multiply"; product row `(x^2+1)(y^2+9)(z^2+4) \ge 48|xyz|`, with `2 \cdot 6 \cdot 4 = 48` beside it.
- L5: chain row `\text{left} \ge 48|xyz| \ge 48xyz = \text{right}` (the second `\ge` on "at least x y z itself").
- L6: on "EQUAL": every `\ge` in the chain and in the three rows above turns into a green `=`, one after another (pop each).
- L7: rows `x^2 = 1,\ y^2 = 9,\ z^2 = 4` (each on its words). L8: `x = \pm 1,\ y = \pm 3,\ z = \pm 2`.
- L9: a 2 × 4 grid of the 8 sign patterns appears, e.g. `(+,+,+)`, `(+,+,-)`, …, each tagged with its count of minus signs.
  Tag "xyz > 0 → even number of − signs". Do NOT strike any pattern yet.
- L10: on "No minus signs: one triple" the `(+,+,+)` card turns green (counter 1); on "Two minus signs … three ways" the three
  two-minus cards turn green (counter 2, 3, 4); then the four odd ones strike red and fade. Answer reveal on "four triples!":
  chip (B) 4 green, strong motion beat (the four cards pulse in sequence), chime at END of the line. Show the four triples
  `(1, 3, 2), (1, -3, -2), (-1, 3, -2), (-1, -3, 2)` under the cards.
- ex3-wrong L1: (A) 1 grey + `(+,+,+)` blinks, tag "positives only"; (D) 8 grey + all 8 cards blink, tag "xyz < 0 too".
  L2: (C) 6 and (E) 12 grey, tag "only signs vary: 8 patterns, half work".

## Traps (hold 0.5; two-column card, red for the wrong move, green for the fix)
- L2: rows `x + \dfrac{1}{x} \ge 2` with green "x > 0", then red `x = -1:\ -1 + \dfrac{1}{-1} = -2` ✗.
- L3: `x + \dfrac{9}{x - 1},\ x > 1`. L4: red row `x \cdot \dfrac{9}{x-1}` with tag "changes with x → no fixed bound" ✗.
- L5: green rows `(x - 1) + \dfrac{9}{x-1} + 1`, `\ge 2\sqrt{9} + 1 = 7` (tag "at x = 4"; 4 is in verify.py, it may appear small).
- L6: row `t + \dfrac{4}{t} \ge 4`, `= \text{ only at } t = 2`; then red tag `t \ge 3`: "never reaches 4" ✗, pill "check the equal case".
- tips L1: pill "Pro tip", row `\dfrac{a + b + c}{3} \ge \sqrt[3]{abc}` with tag `a, b, c \ge 0`.

## Summary (the screenshot frame; hold 2)
- L1: formula card big + AM/GM braces + `a, b \ge 0`. L2: Figure P mini (a = 3, b = 1.8, hole visible) + "= only when a = b".
- L3: three mini reminders on their words: "Area 64 → perimeter 32", "Tangent: AB ≥ 2", "Forced equal: 4 triples".
- L4: `<SignOff start={at(scene, 3, 0.6)} text="Make them equal!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `Why AM ≥ GM?` (96 px; check the 560 px column), figure: Figure P big at the
a = 3, b = 1.8 state (four tinted rectangles, the hole visible, braces `a` / `b` on the top edge). The formula
`\frac{a+b}{2} \ge \sqrt{ab}` may sit small under it. Never an example's answer (no 32, 2, 4 triples, 25).

## Meta
`videos/2026-11-19-am-gm/meta.json` is written (title, description without chapters, tags, `mp4: pending`). Insert the chapter list
from `tts.py` into the description after the third paragraph (before the "Vantee is not affiliated" footer). No `pinned_comment`
and no `short` block yet (`challenges.py` writes the pinned comment and short data later).
Copy the two sfx files and `FREESOUND-CREDITS.md` into `public/2026-11-19-am-gm/sfx/` as usual.
