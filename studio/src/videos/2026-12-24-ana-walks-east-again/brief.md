# Build brief: 2026-12-24-ana-walks-east-again

AMC 8-style, `amc_practice_amc8_geometry_template:c1-033` (Level 4). Relation: NEAR. Answer **30** (index 0). Variant answer **80**.
Title: Three Turns Between Parallel Lines | AMC 8 Angles. `narration.json` (43 lines) and `verify.py` are the contract.

Prompt (verbatim): Lines \(m\) and \(n\) are parallel. Ana walks east along \(m\). At \(A\) she turns \(70^\circ\) to her right and walks to \(B\). At \(B\) she turns \(40^\circ\) to her left and walks to \(C\) on \(n\). At \(C\) she turns \(x^\circ\) to her left, so she walks east along \(n\). What is the value of \(x\)?
Choices, in order: \(30\), \(40\), \(70\), \(110\), \(150\).

## Global rules
- Line numbers are 1-based inside each scene. Coordinates: 1920x1080 stage px, y down, drawn OFF scale (computed in `verify.py`); scale the figure as a group. Do not use the bank SVG: it is to scale.
- The figure's points are letters, so the choice chips show VALUES ONLY (no A-E labels); the reveal turns the right chip green by value.
- Caption overrides ("A P B" -> "APB", degrees sign) are in `captions`. Shown numbers = the spoken ones, on their line. KaTeX rows >= 56 px, other numbers >= 48 px.
- Pause cards: figure + question still visible, 5 s countdown, no helpers. Traps: one red card per wrong value, figure small at the left.
- Common pieces to reuse: figure/arc/Z-outline helpers of `2026-11-29-zigzag-bend-bisectors` (parent by topic only; new script).

## Not on screen before its line
- 30 (or 70 − 40 = 30): sol1 L8. "40 + x = 70": sol1 L6. Point E and the stretched line past the short dash at B: sol2 L1.
- "150" as an angle in the figure: traps L6. Variant 80, or 50 + 30 as a sum: variant-answer (L2 sum without its result, L4 result).

## Figures
- Lines m (y 220) and n (y 700), x 160 to 1240, arrowheads right, italic labels. Path thick.
- Main (drawn turns 75 / 25 / 50, labelled 70 / 40 / x): A (300,220), B (362,452), C (570,700); after C she walks along n to (900,700).
- Dashed "straight on" stubs, 80 px: past B along AB, past C along BC. Arcs: at A from m (east) to AB; at B from the stub to BC; at C from the stub to n (east).
- Sol2: E (429,700), AB stretched to E and 60 px beyond, below n.
- Variant (drawn 35 right / 30 right / 65 left, labelled 50 / 30 / x): A (300,220), B (611,438), C (733,700), same stubs.

## Scenes
- intro: whole figure; a dot (Ana) walks m to A, B, C, n; each arc flashes as she turns.
- question: figure left, prompt card right on L1, chips by L2. L2-L5 she replays that part of the walk; L6 chips pulse in order.
- asked: L1 the dashed stubs pulse; L2 each arc draws from its dash, at A from m; L3 the two east arrows (on m before A, on n after C) glow.
- sol1: a compass dial at the right, needle = the way she points. L2 east; L3 needle 70° right (green); L4 it comes back by 40 (purple), no result shown; L5 needle back to east with "x"; L6 row `40 + x = 70`; L7 row `x = 70 − 40`; L8 `x = 30°`, chip 30 green, strong beat.
- sol2: L1 stretch AB to E; L2 the 70° angle at A, copied to E (between east and the line's part BELOW n); L3 triangle BEC shaded, 40° at B; L4 x at C inside the triangle, X-shaped flash with the turn x; L5 row `70 = 40 + x`; L6 `x = 30`, "when to use" pill.
- variant / variant-answer: variant figure; the dial again: L1-L2 needle 50 then 30 more, row `50 + 30`; L3 needle swings back; L4 `80°`.
- recap: L2 card "right turns = left turns"; SignOff at L3, text "See you on the path!".

## Traps
- 40: copies the turn at B (two lefts of 40 = 80, more than 70). 70: gives the turn at A. 110: 70 + 40, but the turns go opposite ways.
- 150: 180 − 30, the corner at C between CB and n ahead; show it as a red arc next to the green turn from the dash.

## Thumb
Chip "AMC 8 Practice", hook **"How Big Is x?"**. Figure: the main figure with 70°, 40° and a big red x° at C, Ana as a dot on m. No 30, no point E, no "+" or "−".
