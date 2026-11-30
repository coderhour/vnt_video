# Build brief: 2026-11-29-midpoint-lines-diagonal

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-315` (difficulty 5). Answer **12** (third
choice, index 2). Variant (area 96, E midpoint of BC, F one third of the way from D to C) answer **20**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map (segment names joined: "A B" → "AB", fractions as
1/3, 1/4, 5/12, "1½"). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Rectangle \(ABCD\) has area \(72\). \(E\) is the midpoint of \(BC\) and
\(F\) is the midpoint of \(CD\). Segments \(AE\) and \(AF\) cross diagonal \(BD\) at \(P\) and \(Q\). What is the area of
triangle \(APQ\)?"
Choices (in this order): 8, 9, 12, 16, 18.

Hook pattern: **question / setup** ("From one corner, two lines cut across the diagonal. How much area do they fence
in?"). No size claim, no method, no choice ruled out.

## LETTER COLLISION (most important rule)
The figure uses A, B, C, D, E (and F, P, Q). The choice row shows the five values as chips **without letters** (no A–E
labels anywhere). The narration never says "choice C". The reveal (sol1-area L5) highlights the **12** chip by value.

## Timing rule
The full question card (prompt + figure) AND the choice row must be on screen by ~8 s: the intro is one ~5 s line,
so bring the prompt card and the (static, unlettered) choice row in at the start of `question` L1 ("Hi, I'm Vantee.").
Later lines only highlight parts of what is already there.

## Figure (shared)
Rectangle 760 × 380 (2 : 1, as verified in verify.py: no accidental right angles, AE/BD 41°, AF/BD 72°, AE/AF 31°).
**Never draw it square or near 1 : 0.71** (AF would look perpendicular to BD).
Reference placement (scale/translate freely, keep the proportions):
A (200, 700), B (960, 700), C (960, 320), D (200, 320), E (960, 510), F (580, 320),
P (706.7, 573.3), Q (453.3, 446.7). P and Q lie exactly on BD at 1/3 and 2/3 from B.
Strokes: rectangle + BD + AE + AF in text grey `#333333`, 4 px; triangle APQ shaded pale primary `#0cc281` at ~25%.
Midpoint ticks as in the bank SVG: two ticks on each half of BC (BE = EC) and on each half of CD (CF = FD). Label
"Area = 72" inside the rectangle, away from APQ (e.g. near C's lower-left, around (840, 400)).
Similar-triangle colors: triangle PBE / PDA in secondary `#7b61ff` (light fills), QDF / QBA in amber `#f59e0b`.

**Off-scale note:** off-scale is impossible here. APQ is exactly 1/6 of ANY rectangle with these midpoints (affine
invariance, checked in verify.py), so the figure shows the true proportion whatever its shape. Instead, before the pause
(intro, question, asked, try1) draw ONLY the bank-SVG content: no centre point, no ticks or labels on BD, no grid lines,
no "1/3", no lengths. The 3 × 3 grid first appears in sol2 L1.

## Global rules
- Never show 12, a ✓ on the 12 chip, "1/3 of BD", "middle third", "36" or the thirds ticks on BD before sol1 (which
  starts after try1). 36 first appears in sol1-area L2, 12 in sol1-area L5.
- Never show the variant's answer 20, "5/12" or "1/4 of BD" before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions.
- Answer reveals (sol1-area L5 "Twelve!", variant-answer L5 "Twenty!"): each is its own line; chime at the END of it.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Directions match the screen: A is bottom-left, "up" = screen up, "across" = to the right, "left" from B = toward A.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, center stage (scale ~1.2), APQ shaded with a soft pulse, a "?" badge inside APQ. On "two
lines", AE and AF draw from A (they can start drawn and glow). On "fence in", the APQ outline flashes. Numbers: 2 (two
lines). No "72" label yet is fine, or show it; no choices until question L1.

### question, 5 lines
Figure slides left (center x ≈ 560, scale ~0.9); the prompt card appears on the right on L1, the unlettered choice row
under it (8, 9, 12, 16, 18) also on L1.
- L2: highlight "Rectangle ABCD has area 72"; the "Area = 72" label pops in on the figure. Numbers: 8 (AMC 8), 72.
- L3: highlight the E and F sentences; E and F dots + midpoint ticks pulse.
- L4: highlight "Segments AE and AF cross diagonal BD at P and Q"; P and Q dots pop on the figure.
- L5: highlight the question; each chip pulses as its value is said. Numbers: 8, 9, 12, 16, 18.

### asked, 2 lines
"What we know" panel: L1 rows "Rectangle = 72", "E, F: midpoints", "Find: area of APQ" (APQ glows). Numbers: 72, 2.
L2: A glows; P and Q get "?" markers and slide-hints along BD (a small double arrow on BD near each, no ticks).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, figure + prompt + choice row still visible, calm.

### sol1-p (chapter "Solution 1: similar triangles"), 6 lines
Full-size figure left (center x ≈ 600), equation rows right.
- L1: fill triangle PBE and triangle PDA (purple, light). Numbers: 2.
- L2: BE and AD thicken; parallel arrow marks on BC and AD; the equal angles at P (vertical angles) and the alternate
  angles at B/D and E/A get matching arcs. Numbers: 2.
- L3: the small triangle PBE ghost-copies, rotates 180° about P and scales up onto PDA ("shrunken copy"), then back.
  A "bowtie" label. No numbers.
- L4: rows `BE = ½ BC`, `BC = AD`, `BE = ½ AD`. Numbers: ½ (said "half").
- L5: row `BP = ½ PD`; BP and PD glow on BD. Numbers: ½.
- L6: BD gets three equal-part ticks; BP = 1 part (purple), PD = 2 parts. Numbers: 3, 1, 2.

### sol1-q, 3 lines
- L1: fill QDF and QBA (amber). Bowtie label.
- L2: rows `DF = ½ DC`, `DC = AB`, `DQ = ½ QB`. Numbers: ½.
- L3: row `DQ = ⅓ BD` (`\dfrac13`). Numbers: 1/3.

### sol1-area, 5 lines
- L1: BD's three pieces BP, PQ, QD colored, PQ highlighted green with label "middle third". Numbers: 3.
- L2: triangle ABD shades; row `72 ÷ 2 = 36` (write as `\dfrac{72}{2} = 36`). Numbers: 72, 2, 36.
- L3: dashed height from A perpendicular to line BD (foot at (352, 396), on BD between Q and D, outside PQ: that's
  fine, show it with a right-angle mark), shared by ABD and APQ; APQ's base PQ thickens. No numbers.
- L4: row `\text{area } APQ = \dfrac13 \times 36`. Numbers: 1/3, 36.
- L5: `= 12` lands, the 12 chip turns green with a ✓ (strong motion beat, chime at end). Numbers: 12.

### sol2 (chapter "Solution 2: a grid of dots"), 8 lines
Clean figure (shading only on APQ), large (scale ~1.1).
- L1: a 3 × 3 grid of thin lines fades in over the rectangle (dots at every crossing). Numbers: 3, 3, 9.
- L2: one box fills; row `72 ÷ 9 = 8` with "8" inside the box. Numbers: 72, 9, 8.
- L3: E marked as "(3, 1½)" in boxes; a staircase from A along AE: 2 across, 1 up (small arrows). Numbers: 3, 1½, 1, 2.
- L4: from A, arrow 2 right + 1 up lands on dot (2,1); from B, arrow 1 left + 1 up lands on the same dot; it pulses and
  is labelled P. Numbers: 2, 1, 1, 1.
- L5: same for Q: from A 1 right + 2 up; from B 2 left + 2 up; dot (1,2) pulses, labelled Q. Numbers: 1, 2, 2, 2.
- L6: a 2 × 2 box outline (from A to grid point (2,2)) around APQ; "4 boxes → 32". Numbers: 2, 2, 4, 32.
- L7: the three corner triangles outside APQ inside the block fill red-ish and fly out one by one with labels
  8 (A, P, (2,0)), 4 (P, Q, (2,2)), 8 (Q, A, (0,2)); row `32 − 20 = 12` (green). Numbers: 3, 8, 4, 8, 32, 20, 12.
- L8: "When to use it" pill: "Points at nice fractions of the sides (like midpoints) → grid". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (18): triangle ABD shaded, row `36 ÷ 2 = 18`; L2: BD shows PQ wrongly stretched to half (red, dashed), then the
  true middle third (green). Numbers L1: 18. L2: none new (half, third said as words; show "½" red and "⅓" green).
- L3–L4 (16): the 2 × 2 block, row `32 ÷ 2 = 16` with a red right-angle triangle (A, (2,0), (2,2)) that is NOT APQ;
  L4: APQ over it, its three sides crossing the block; the three corner pieces flash. Numbers L3: 16, 2, 2. L4: 3, 1.
- L5 (9): row `36 ÷ 4 = 9` with BD wrongly cut in quarters (red). Numbers: 9, 36, 4.
- L6 (8): one grid box glowing red with "8"; then APQ's area shown as 1½ boxes (one box + two halves rearranged, or
  "1½ × 8"). Numbers: 8, 1, 1½.
(verify.py checks each story as spoken: 36/2, 32/2, 36/4, one box = 8, APQ = 1½ boxes, no side of APQ along the block.)

### variant (chapter "Your turn: a one-third point"), 3 lines
New figure, same 760 × 380 rectangle: A (200, 700), B (960, 700), C (960, 320), D (200, 320), E (960, 510),
**F (453.3, 320)** (one third of the way from D to C: show DC with two small thirds ticks, F on the first one from D).
Q (390, 415), P (706.7, 573.3) — draw them as dots but no ticks on BD. "Area = 96" label.
- L1: rectangle + "Area = 96", E with midpoint ticks. Numbers: 96.
- L2: F with the thirds ticks on DC. Numbers: 1/3.
- L3: AE, AF, BD, P, Q, shaded APQ, "Area = ?". No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One-third point: the answer"), 5 lines
- L1: row `BP = ⅓ BD` (purple bowtie flashes). Numbers: 1/3.
- L2: amber bowtie QDF / QBA; rows `DF : AB = 1 : 3`, `DQ = ¼ BD`; BD split into 4 parts from D side, DQ one part.
  Numbers: 1, 3, 4, 1/4.
- L3: row `PQ = 1 − ⅓ − ¼ = \dfrac{5}{12}` (BD with thirds from B and quarter from D). Numbers: 1/3, 1/4, 5/12.
- L4: row `\dfrac{96}{2} = 48`, then `\dfrac{5}{12} \times 48`. Numbers: 96, 48, 5/12.
- L5: `= 20` in green, a "20" badge (chime at end). Numbers: 20.

### recap (chapter "Recap"), 3 lines
- L1: card "A bowtie on the diagonal tells you how it splits." with the mini figure, BD in thirds. No numbers.
- L2: card "A triangle from A on one piece = the same fraction of ABD". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun drawing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Much Is Shaded?"**. Figure: the rectangle (2 : 1) with AE, AF, BD and APQ
shaded bright green, "Area = 72" label, E/F midpoint ticks. Never 12, no thirds ticks, no choice row.

## Title + thumb pairs
1. Midpoints and a Diagonal: Find Triangle APQ | AMC 8 Geometry (60) / "How Much Is Shaded?" **← picked**
2. Two Midpoint Lines Cross a Diagonal: Area? | AMC 8 Geometry (59) / "Shaded = ?"
3. What Area Do the Midpoint Lines Fence In? | AMC 8 Geometry (58) / "Find the Sliver"
4. Rectangle 72, Two Midpoints: Find APQ | AMC 8 Geometry (54) / "Shaded Part?"
5. Rectangle of Area 72: How Big Is Triangle APQ? (63, too long) / "Cut by a Diagonal?"
Pick 1 beat 2: it has the search words "midpoints", "diagonal" and "triangle" (rectangle + area are in description
line 1), and the thumb hook shares no word with it. Pair 3's "sliver" makes a size claim.

## meta.json
Written to `videos/2026-11-29-midpoint-lines-diagonal/meta.json` (chapters left out: the builder adds them from tts.py).
