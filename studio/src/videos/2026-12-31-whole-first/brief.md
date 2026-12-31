# Builder brief: 2026-12-31-whole-first (AMC 8 Core Strategies #12: Whole first)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow math-explainer
steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a line only when TTS
mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by `challenges.py`, never by hand.
Structure, captions, SignOff, Thumb and PauseCard: copy from `2026-11-24-parity` (built).

78 lines, ≈ 7.5–8 min with pauses. All examples are our own (no bank question).

## Colours (fixed for the whole video)

- **Orange `#f59e0b`** = only in the first total. **Blue `#3b82f6`** = only in the second total. **Purple `#7b61ff`** = the shared piece.
- Accent `#0cc281` for the "whole" bar and steps, success `#21c45d`, error `#ef4343`. Never use red or green for a region of a figure.
- Demo corners and boxes are neutral (white card, slate outline); a, b, c keep slate letters, so they aren't read as orange/blue/purple.

## Signature motion: the total bar

Each total is a horizontal bar made of its pieces. Bars slide under each other (**add**) and the repeated pieces regroup into equal
rows; or they line up (**compare**) and the matching pieces fade together. Use it in `steps`, `demo` 3–5, `ex1` 4–6, `ex2-solve` 1–3,
`ex3-solve` 1–2, `tips` 2–3. Lengths are not to scale when the pieces are unknown: draw those with a "?" and equal widths.

## Figure F (intro, ex3, thumb): quarter circle and triangle, to scale

(Built: `Fig` in parts.tsx computes every point from A, the scale u and h, so the figure is moved up or resized per scene to stay clear of two-line captions; the coordinates below are for reference.)
32 px per unit. A = (620, 840), B = (1004, 840), D = (620, 456) (top of the quarter circle), C = (620, 237) (top of the triangle,
height 6π ≈ 18.85 units), P = (783, 492) (where the slanted side crosses the arc). Quarter circle: center A, radius 384, arc from B to D.
- Purple (shared): A → B → straight to P → arc P to D (short way) → A.
- Orange (quarter circle only): the thin piece between the straight side B–P and the arc B–P. It lies to the RIGHT of the slanted side.
- Blue (triangle only): D → C → straight to P → arc P back to D. It lies on TOP, above the arc.
- Right-angle mark at A. Labels: "A" below left, "12" under AB, "?" (later "h") left of AC. Text and choices on the right, x 1130–1800.
- Before the answer, "h = 6π" appears nowhere.

## Scenes (line numbers from 0)

- **intro**: frame 0 = Figure F with orange and blue filled, purple pale, "?" on the height, chip "orange = blue". Line 0: orange and blue
  pulse on their words, then the "?" on the height. Line 1: "area?" tags on orange and blue get struck out. Line 2 "Hi, I'm Vantee."
  Line 3: title card "Whole first", subtitle "totals before pieces".
- **signals**: three cards. ① "totals, but no pieces": three price tags with totals, each item "?". ② "the totals overlap": two bars
  sharing one purple piece. ③ "things only move around": dots passing between three piles, a closed frame around them, "nothing in, nothing out".
- **steps**: four rows: ① Write each total as pieces ② Add or compare the totals ③ What repeats? What cancels? ④ Whole, or one piece?
  Each row lights on its line, with a small wordless bar animation.
- **demo** (built: triangle on the left, sums on the right; corners show "?" until the voice says a, b, c): triangle with corners a (960, 260) top, b (700, 700) left, c (1220, 700) right, each a round card with its letter.
  Side numbers at the midpoints: 7 on the left side (a–b), 9 on the bottom (b–c), 12 on the right side (a–c).
  Line 1: 7, 9, 12 pop, then "a + b + c = ?". Line 2: `a + b = 7`, `b + c = 9`, `a + c = 12`. Line 3: `7 + 9 + 12 = 28`.
  Line 4: from each corner two sparks run to its two sides; the six letters regroup into two rows `a + b + c`, `a + b + c`.
  Line 5: `2 × (a + b + c) = 28`, then `a + b + c = 14`. Line 6: 14 green; corner cards still show only letters.
- **safe**: a balance scale. Line 0: level, "7" on one pan and "a + b" on the other. Line 1: equal blocks land on both pans, then leave: still level.
  Line 2: each pan's load splits into 2 equal parts; one part stays on each side, still level.
- **ex1**: four friends as name cards Ana, Ben, Cy, Dee in a row (x 390, 770, 1150, 1530), a pile with "?" under each, one frame around all.
  Line 0: marbles hop between cards. Line 1: chips "+7", "−4", "+2", "?". Line 2: signal ③ chip; frame glows. Line 3: start piles "?"; caption
  chip "whole pile: same". Line 4: "all ups = all downs". Line 5: ups bar `7 + 2 = 9`, downs bar `4` with a gap. Line 6: the gap fills with
  5: `9 − 4 = 5`, Dee's chip becomes "−5". Line 7: `9 − 4 − 5 = 0` with a check.
- **ex2 / try2**: four different box shapes W, X, Y, Z in a row, "?" on each. Line 0: a scale takes three at a time. Line 1: the four readings
  22, 24, 26, 27 lb as a table (weighing → total only; do NOT show which boxes were on it). Line 2: "heaviest box = ?",
  choices A 5, B 6, C 11, D 27, E 33. PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: line 0 signal ② chip. Line 1: `22 + 24 + 26 + 27 = 99`. Line 2: a 4 × 4 grid (weighings × boxes): each column has 3 dots
  and 1 empty cell; "on 3 times, out 1 time". Line 3: `99 = 3 × whole`, `99 ÷ 3 = 33`, bar "all four boxes: 33". Line 4: "whole? or one piece?" with
  "one piece" lit. Line 5: the biggest box steps off; the reading is the smallest, 22. Line 6: `33 − 22 = 11`, choice C green (chime).
- **ex2-check**: E 33 "the whole"; B `33 − 27 = 6` "the lightest box"; A `27 − 22 = 5` "heaviest − lightest"; D 27 "the heaviest group of three".
- **ex3 / try3**: Figure F. Line 0: quarter circle draws from A, "12" on a radius. Line 1: triangle draws over it, right-angle mark, "12"
  under AB. Line 2: orange, then blue fill; chip "orange = blue". Line 3: "?" on the height; choices A π, B 3π, C 12, D 6π, E 24π. PauseCard.
- **ex3-solve**: line 0: purple pulses, signal ② chip. Line 1: two copies of the figure slide apart: quarter circle (orange + purple) and
  triangle (blue + purple), with bars `quarter circle = orange + purple`, `triangle = blue + purple`. Line 2: orange matches blue, purple matches
  purple; bars snap to one length: `quarter circle = triangle` (areas). Line 3: ghost the full circle: `π × 12² = 144π`, `144π ÷ 4 = 36π`.
  Line 4: `½ × 12 × h = 6h`. Line 5: `6h = 36π`, `÷ 6` on both sides. Line 6: `h = 6π`, choice D green (strong beat + chime).
  Line 7: `6π ≈ 19 > 12` beside the height; the blue top glows.
- **ex3-check**: B `12h = 36π → 3π` "forgets ½"; E `6h = 144π → 24π` "whole circle"; A arc B–D lit, `arc = ¼ × 24π = 6π`, `6h = 6π → π`
  "length, not area"; C: redraw the triangle with height 12 (straight from B to D): it sits inside the quarter circle, "no blue".
- **traps**: 0–1: card 1 "the whole is not the answer": 33 struck, 11 checked. 2–3: card 2 "count the repeats": "corner: in 2 totals → ÷ 2",
  "box: in 3 totals → ÷ 3". 4: card 3 "a piece the facts can't give". 5: `a + b = 12`, `b + c = 9`, subtract: `a − c = 3`. 6: two rows,
  `b = 1: a = 11, c = 8` and `b = 5: a = 7, c = 4`, both checked. 7–8: two overlapping groups "soccer", "piano", the overlap tagged "counted twice",
  the rest "counted once"; label "Core Formula: Inclusion–Exclusion".
- **tips**: 0: `piece = whole − the rest`. 1: demo triangle, `14 − 9 = 5` flies to the top corner a. 2: two receipts (3 apples + 2 pears = $12;
  3 apples + 5 pears = $21), aligned as bars. 3: apples fade in both, `3 pears = $21 − $12 = $9`, `1 pear = $3`. 4: `11 + 9 + 7 + 6 = 33` on the four boxes.
- **summary** (screenshot frame): "Whole first"; SIGNALS (totals, no pieces · totals overlap · things only move around); STEPS (write each total as
  pieces · add or compare · what repeats or cancels? · whole or one piece?); hook "Can't find the pieces? Start with the whole!". Last line:
  `SignOff` with text "Keep it balanced!".

## Thumbnail (`Thumb`)

Chip "AMC 8 Strategy", hook "Orange = Blue. How Tall?", Figure F big with "?" on the height. Never 6π.

## Short (if built)

Chip "Core Strategy". Hook: the demo triangle, "Math strategy! Each side shows the sum of its corners. What do all three add up to?" → demo through the
steps → Example 1 in one beat → reveal from `challenges.py` (Example 3; draw Figure F).

## Neutral content

The video and short never name a contest: `badge="Core Strategy"`. AMC 8 only in title, description, tags, playlist and the thumbnail chip.
