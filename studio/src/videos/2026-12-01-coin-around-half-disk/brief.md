# Build brief: 2026-12-01-coin-around-half-disk

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-717` (difficulty 5). Answer **12 + 10π** (choice C,
index 2). Variant (coin radius 3 around a half-disk of radius 5) answer **10 + 11π**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus explicit `captions` for every π line. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A coin with a radius of 2 rolls around the outside of a half-disk (a semicircle
together with its diameter) of radius 6. It always touches the half-disk and goes once all the way around. How long is the
path of the center of the coin?"
Choices (A–E, in this order): 12 + 6π, 12 + 8π, 12 + 10π, 20 + 10π, 12 + 14π.

Hook pattern: **person + question** ("Tess rolls a coin once around this half-disk. How far does its center travel?").
No size claim, names no method, rules out no choice. Intro = 1 line, ~5 s.
**Full question card AND the A–E choice row must be on screen by ~8 s** (bring both in on question L1 "Hi, I'm Vantee.",
then highlight per line).

## Global rules
- Never show 12 + 10π, a ✓ on chip C, "2π" for the corners, or any corner arc before the reveal flow allows:
  corner arcs are first drawn in sol1-corners L2; "+ 2π" first appears in sol1-corners L5; **12 + 10π first appears on
  sol1-total L3** (chip C turns green there, chime at line END). sol1-total L2 ("The path of the center is…") shows nothing new.
- Before the pause (intro, question, asked, try1): draw the half-disk and the coin only. **No center path, no offset arc,
  no corner arcs, no "8"**. A dot at the coin's center and a short dashed trail stub (≤ 1/6 of the flat side) are fine.
- Variant answer 10 + 11π, "3π", "8π" for the variant: never before variant-answer L3–L5 (as listed). The variant and try2
  cards show the question only (no choices).
- Shown == said: numbers per line below are the full set of NEW numbers for that line.
- Never write chained false equations. Write `6 + 2 = 8` and `2π × 8 = 16π` as separate rows, never `6+2=8×2π=…`.
- Math ≥ 48 px, KaTeX rows ≥ 56 px; fractions with `\dfrac` (never `\tfrac`); longest row ends before x ≈ 1880.
- Trap cards red `#ef4343`; correct answer green `#21c45d`. Path colours: straight run teal `#0cc281`, big offset arc purple
  `#7b61ff`, corner arcs amber `#f59e0b` (keep these three colours through sol1, sol2 and traps).

## The figure (OFF-SCALE on purpose; verify.py checks it)
Scale u = 45 px per unit. Half-disk centre O = (560, 600), flat side (diameter) at the BOTTOM, arc on top.
- Half-disk: radius 6u = 270 px. Diameter from (290, 600) to (830, 600). Arc top at (560, 330). Light grey fill, dark outline.
  Label "6" on a radius drawn from O up-left at 135° (keep it clear of the coin).
- **Coin drawn with radius 1.4u = 63 px, NOT 2u** (to scale, the drawn path would measure exactly 12 + 10π in "6" units;
  at 1.4 it measures ≈ 39.6, nearest choice B, so the picture can't be used as a ruler). Coin = gold disc with a darker rim,
  label "2" on its radius, and a small dot at its centre.
- Centre path (used only after the pause), with the drawn coin radius 63 px:
  - straight run: y = 663 from x = 290 to x = 830 (teal);
  - big arc: centre O, radius 333 px (labelled "8" in sol1-arc L2), from (893, 600) over the top (560, 267) to (227, 600) (purple);
  - corner arcs: centre (830, 600), radius 63, from (830, 663) to (893, 600); centre (290, 600), radius 63, from (227, 600)
    to (290, 663) (amber). These meet the other pieces exactly (tangent, no kink).
- Coin outermost extent: top y = 204, bottom y = 726, left x = 164, right x = 956: the figure owns the left half; equations go
  in x 1000–1880.
- Coin positions to use: start under the flat side at (560, 663) (centre); at the right corner it pivots about (830, 600)
  from centre (830, 663) to (893, 600); on the arc its centre is at O + 333·(cos θ, −sin θ).
- Animate the coin only along this valid path (centre stays on the path, coin always touching the half-disk; at a corner,
  pivot about the corner point, never slide through it).

Variant figure (variant, try2, variant-answer): same layout, half-disk radius 5u = 225 px (diameter (335,600)–(785,600)),
**coin drawn radius 2.2u = 99 px, not 3u** (off-scale; verify.py). Labels "5" and "3". In variant-answer the offset arc
has radius 324 px (labelled "8"), corner arcs radius 99.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, coin at the bottom-centre start. On "rolls a coin once around" the coin rolls a little to the right
(≤ 80 px) with its centre dot leaving a short dashed stub; a "?" next to the stub on "How far". Numbers on screen: none
(no labels yet is fine, or "6" and "2"). No path drawn.

### question, 6 lines
Figure shrinks to the left (scale 0.85); question card (verbatim prompt) appears on the right on L1, and the choice row
A–E under it (all by ~8 s).
- L2: highlight "radius of 2" and "radius 6" in the card; labels 2 and 6 pulse on the figure. Numbers: 2, 6.
- L3: highlight "(a semicircle together with its diameter)"; the flat side flashes, then the arc. "once all the way around"
  highlighted.
- L4: highlight the last sentence; the coin's centre dot pulses.
- L5: chips A, B, C pulse one by one as read. L6: chips D, E. Numbers: the five choices.

### asked, 1 line
Small "What we know" panel: "coin radius 2", "half-disk radius 6", "coin outside", "find: length of the centre's path".
Numbers: 2, 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row still visible, calm.

### sol1-flat (chapter "Solution 1: piece by piece"), 2 lines
Figure back to full size (left half).
- L1: the diameter glows; row `6 + 6 = 12`. Numbers: 6, 12.
- L2: the coin rolls under the flat side from the left corner to the right corner position (centre (290,663) →
  (830,663)), its centre drawing the teal straight run; a "2" gap marker between edge and run; teal label `12`. Numbers: 2, 12.

### sol1-arc, 3 lines
- L1: the coin rolls up and over the arc (centre on radius-333 arc); a dashed purple arc is drawn behind it. Numbers: 2.
- L2: radius line from O to the purple arc labelled "8"; row `6 + 2 = 8`. Numbers: 6, 2, 8.
- L3: rows `2π × 8 = 16π` and `16π ÷ 2 = 8π` (or "half: 8π"); purple label `8π` on the arc. Numbers: 8, 16π, 8π.
(Animation note: in L1 skip the corner swing by fading the coin from corner to arc start; the corner pivot is shown in
sol1-corners.)

### sol1-corners, 5 lines
- L1: row `12 + 8π` with a "Done?" tag, then a red-ish "Not yet!" stamp. Zoom the figure ×1.8 on the right corner (830, 600).
  Numbers: 12, 8π.
- L2: the coin sits under the corner (centre (830,663)), pivots about the corner point to (893,600); its centre draws the
  amber arc. A radius line corner→centre labelled "2". Numbers: 2.
- L3: two arrows from the corner point: one straight down (start), one straight right (end), with a right-angle mark
  between them: "quarter turn". Numbers: none.
- L4: rows `2π × 2 = 4π` and `4π ÷ 4 = π`; amber label `π` on the corner arc. Numbers: 2, 4π, π.
- L5: zoom out; the left corner arc draws too (amber, label `π`); row `π + π = 2π`. Numbers: 2π.

### sol1-total, 3 lines
- L1: the full centre path glows piece by piece in its colours as the row builds: `12 + 8π + 2π`. Numbers: 12, 8π, 2π.
- L2: nothing new; the coin rolls one full lap along the path (fast, ~2 s) to land back at the start.
- L3: row `= 12 + 10π` appears below (separate row, not chained to a false equation), chip C turns green ✓ (strong motion
  beat), chime at line end. Numbers: 12 + 10π.

### sol2 (chapter "Solution 2: outline plus one circle"), 6 lines
- L1: the half-disk's own outline glows (grey); row `outline = 12 + 6π` (12 on the flat side, 6π on the arc). Numbers: 12, 6π.
- L2: compare: purple arc vs grey arc: row `8π − 6π = 2π`; amber corners: `π + π = 2π`. Numbers: 8π, 6π, 2π.
- L3: row `2π + 2π = 4π`; then the coin (radius 2 label) with its rim glowing, row `2π × 2 = 4π`, tag "the coin's
  circumference". Numbers: 4π, 2π, 2.
- L4: the "aha": an arrow from the half-disk to the coin's centre; as the coin goes once around (fast), the arrow sweeps;
  a small compass dial beside it fills a full 360° (it stays still along the flat side, turns on the arc and at the
  corners). The purple arc + two amber arcs then slide together into one full circle of radius 2 (amber + purple pieces of
  the extra). Numbers: none (no "360" is said; keep the dial unlabelled).
- L5: row `12 + 6π + 4π = 12 + 10π`. Numbers: 4π, 12 + 10π.
- L6: "When to use it" pill: "Shape with no dents: outline + one coin circle". Numbers: none.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter and value; the voiced card full opacity, others dimmed. Mini figure
beside each card.
- L1–L2 (A, 12 + 6π): mini figure with the coin INSIDE the arc (dashed radius 4 arc, red). L1 rows `6 − 2 = 4`.
  L2 rows `π × 4 = 4π`, `12 + 4π + 2π = 12 + 6π` (a trap total, true arithmetic), tag "rolling inside". Numbers L1: 12 + 6π,
  6, 2, 4. L2: 4π, 2π, 4.
- L3–L4 (B, 12 + 8π): the path with the amber corner arcs blinking/missing; L4 they draw back in with `+ 2π`.
  Numbers L3: 12 + 8π. L4: 2π.
- L5–L6 (E, 12 + 14π): corner arcs drawn red with radius 6 (big quarter circles around the corners, centred at the corner
  points); L6 rows `2 × (2π × 6 ÷ 4) = 6π`, then shrink them to radius 2 (amber). Numbers L5: 12 + 14π, 6. L6: 6, 6π, 2.
- L7–L8 (D, 20 + 10π): L7 the teal run stretched by red bars of 4 beyond each corner: row `12 + 4 + 4 = 20`.
  L8 the red bars fade, the amber corner arcs take their place; teal `12`. Numbers L7: 20 + 10π, 4, 12, 20. L8: 12.
  (D is not in the bank's notes, so the line says "what you'd get if…".)

### variant (chapter "Your turn: a bigger coin"), 2 lines
Variant figure (see above), labels "5" and "3". L1 card "coin radius 3, half-disk radius 5"; L2 "Length of the centre's
path?" Numbers: 3, 5. No choices, no path.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger coin: the answer"), 6 lines
- L1: teal straight run; rows `5 + 5 = 10`, label `10`. Numbers: 5, 10.
- L2: purple arc, radius label "8"; rows `5 + 3 = 8`, `2π × 8 ÷ 2 = 8π`. Numbers: 5, 3, 8, 2π, 8π.
- L3: amber corner arcs (radius 3 label); row `2 × quarter circle = half circle`, `π × 3 = 3π`. Numbers: 3, 3π.
- L4: row `10 + 8π + 3π`. Numbers: 10, 8π, 3π.
- L5: big green `10 + 11π` badge, chime at line end. Numbers: 10 + 11π.
- L6: rows `outline: 10 + 5π`, `coin circle: 2π × 3 = 6π`, `10 + 5π + 6π = 10 + 11π` ✓. Numbers: 10 + 5π, 6π.

### recap (chapter "Recap"), 3 lines
- L1: card "The centre stays one coin radius out: it traces the outline pushed outward." with the main figure path glowing.
  Numbers: none.
- L2: card "Add every straight run + every arc. Don't skip the corner swings!" (amber corners pulse). Numbers: none.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep rolling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Follow the Center!"**. Figure: the half-disk big with the gold coin at the right
corner, its centre dot and a short dashed stub (no full path, no corner arcs, no "8"), labels "6" and "2". Never 12 + 10π,
no choice row.

## Title + thumb pairs
1. Coin Rolls Around a Semicircle: How Far? | AMC 8 Geometry — "Follow the Center!"  ← picked
2. Roll a Coin Around a Half-Disk: How Far? | AMC 8 Geometry — "Trace the Center?"
3. Coin Rolls Around a Half-Disk: Center Path? | AMC 8 Geometry (60) — "How Far, Really?"
4. Radius 2 Coin, Radius 6 Half-Disk: Path? | AMC 8 Geometry — "Watch Its Center!"
5. Where Does the Coin's Center Go? | AMC 8 Geometry — "Once Around?"
Picked 1 over 2: "semicircle" is the word a parent or kid types ("coin rolling around semicircle"); "half-disk" isn't.

## meta.json
Written at `videos/2026-12-01-coin-around-half-disk/meta.json` (chapters left for the builder to append from tts.py).
