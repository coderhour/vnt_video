# Build brief: 2026-11-29-corner-to-midpoint-cut

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-349` (difficulty 5). Answer **30** (third
choice, index 2). Variant (area 90, M two thirds of the way from B to C) answer **33**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map (segment names joined: "A B" → "AB", fractions as
1/3, 2/3, 1/4, 2/5). Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Parallelogram \(ABCD\) has area \(72\). Point \(M\) is the midpoint of
\(BC\), and \(AM\) crosses diagonal \(BD\) at \(P\). What is the area of the shaded shape \(PMCD\)?"
Choices (in this order): 24, 27, 30, 36, 48.

Hook pattern: **real-world setup / guess prompt** ("Sofia draws two lines across this parallelogram. Guess: how big is the
shaded piece?"). No size claim, no method, no choice ruled out. Not trap-first (27 sits next to the answer).

Near-twins (same day): `2026-11-29-midpoint-lines-diagonal` (c1-315: rectangle area 72, midpoint lines cut BD in thirds)
and `2026-11-29-shaded-corner-parallelogram` (c1-360: bowtie in a parallelogram). Keep this one visually distinct:
call the similar pair "the X at P" (not "bowtie"), use the colors below, and don't reuse their grid-of-dots visual.

## LETTER COLLISION (most important rule)
The figure uses A, B, C, D, M, P. The choice row shows the five values as chips **without letters** (no A–E labels
anywhere). The narration never says "choice C". The reveal (sol1-corner L6) highlights the **30** chip by value.

## Timing rule
The full question card (prompt + figure) AND the (static, unlettered) choice row must be on screen by ~8 s: the intro is
one ~5 s line, so bring the prompt card and choice row in at the start of `question` L1 ("Hi, I'm Vantee."). Later
question lines only highlight parts of what is already there.

## Figure (shared)
Reference placement (scale/translate freely, keep the proportions; checked in verify.py: no angle within 15° of 0° or
90°: ∠DAB 64°, AM/BD 116°, BD/BC 68°, AM/AB 17°):
A (200, 800), B (900, 800), C (1140, 300), D (440, 300), M (1020, 550), P (746.7, 633.3).
P is exactly 1/3 of the way from B to D; M is the exact midpoint of BC. If you scale the figure down for the question
card, keep A/B labels above y ≈ 850 (captions own the bottom).
Strokes: parallelogram + BD + AM in text grey `#333333`, 4 px. Shaded PMCD: pale primary `#0cc281` at ~25%.
Midpoint ticks: one tick on BM and one on MC (BM = MC), as on a standard figure. Label "Area = 72" inside the
parallelogram away from PMCD (e.g. near (420, 700), inside triangle ABD's lower-left part).
Color code for the solutions: the X at P: triangle PBM in amber `#f59e0b`, triangle PDA in secondary `#7b61ff` (light
fills). Triangle BCD outline/fill in primary; triangle DBM dashed amber outline; triangle ABM and APD (sol2) in light
grey with a red-ish "cut" scissors/strike look only when they're subtracted.

**Off-scale note:** off-scale is impossible here. PMCD is exactly 5/12 of ANY parallelogram with M the midpoint of BC
(affine invariance, checked in verify.py on 200 random parallelograms), so any correct figure shows the true proportion.
The choice fractions 24/72 … 48/72 are 0.33, 0.375, 0.417, 0.5, 0.67: 27 vs 30 can't be told apart by eye. Instead,
before the pause (intro, question, asked, try1) draw ONLY the bank-SVG content: no ticks or "1/3" on BD, no centre point
of BD, no diagonal AC, no 36/18/6, no lengths.

## Global rules
- Never show 30, a ✓ on the 30 chip, "1/3 of BD", the thirds ticks on BD, 36, 18 or 6 before sol1 (after try1).
  36 first appears in sol1-half L2, 18 in sol1-corner L2, 6 in sol1-corner L4, 30 in sol1-corner L6.
- Never show the variant's answer 33, "2/5", 45, 30 or 12 before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions.
- Answer reveals (sol1-corner L6 "Thirty!", variant-answer L5 "Thirty-three!"): each is its own line; chime at the END
  of it. The lead-in lines (sol1-corner L5, variant-answer L4) show the subtraction row WITHOUT a result.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Directions match the screen: A is bottom-left, B bottom-right, C top-right, D top-left. "Along the bottom" = ABM,
  "on the left" = APD.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, center stage, PMCD shaded with a soft pulse and a "?" badge inside it. On "two lines", AM and
BD glow (they can start drawn). On "Guess", a "Guess first!" pill fades in. Numbers: 2 (two lines). No choices yet.

### question, 4 lines
Figure shrinks left (scale ~0.75); prompt card on the right; choice row (24, 27, 30, 36, 48 chips, no letters) under it.
Both appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "area 72" and "midpoint of BC" in the prompt; the two midpoint ticks pop on BM and MC. Numbers: 72.
- L3: highlight "AM crosses diagonal BD at P" and "PMCD"; P label pulses, PMCD outline flashes.
- L4: each chip pulses as its value is said: 24, 27, 30, 36, 48.

### asked, 2 lines
Right panel "What we know":
- L1: row "Whole parallelogram = 72"; row "BM = MC: 2 equal halves" (ticks pulse). Numbers: 72, 2. No fractions yet.
- L2: the corner labels P, M, C, D light up one by one around the shaded piece; a row "4 corners, not a triangle".
  Numbers: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-half (chapter "Solution 1: half, minus a corner"), 3 lines
- L1: BD thickens; triangles ABD and BCD fill in two tones, then a "=" badge between them. Numbers: 2.
- L2: row `72 ÷ 2 = 36` (or `½ × 72 = 36`); a "36" label inside triangle BCD. Numbers: 72, 36.
- L3: the small corner triangle PBM pulses amber; row "PMCD = BCD − PBM". No new numbers.

### sol1-cross, 5 lines
- L1: triangles PBM (amber) and PDA (purple) fill; a small "X" mark at P. Labels PBM, PDA.
- L2: BC and AD flash with matching parallel arrows (one arrow each); matching angle arcs appear in both triangles
  (same color pairs). Then a ghost of PBM scales up toward PDA (the "mini copy" beat).
- L3: rows `BM = ½ BC` and `BC = AD` → `BM = ½ AD`. Numbers: ½ (spoken "half").
- L4: the sides BP and PD highlight; row `BP = ½ PD`.
- L5: three equal ticks on BD (B to D), BP spans one, PD two; labels "1/3" on BP and "2/3" on PD; row `1 : 2`.
  Numbers: 1, 2, 1/3, 2/3. (This is the aha: small motion beat.)

### sol1-corner, 6 lines
- L1: triangle DBM drawn with a dashed amber outline inside BCD; BM highlighted as its base, D marked as the shared
  corner. Number: ½ only as words ("half").
- L2: row `½ × 36 = 18`; "18" label in DBM. Numbers: 36, 18.
- L3: PBM fills inside DBM; BP and BD highlighted on the same line; corner M marked shared.
- L4: row `⅓ × 18 = 6`; "6" in PBM. Numbers: 1/3, 18, 6.
- L5: row `36 − 6 =` (no result). Numbers: 36, 6.
- L6: result `30` appears in the row and inside PMCD; the 30 chip turns green with a ✓ (strong motion beat). Chime at
  line end. Numbers: 30.

### sol2 (chapter "Solution 2: cut away the rest"), 7 lines
Fresh figure (no thirds labels except the ones the lines bring back).
- L1: whole parallelogram glows; "72" in the center. Numbers: 72.
- L2: triangle ABM (bottom) and triangle APD (left) fill light grey, labelled. Numbers: 2.
- L3: ABM's base BM highlights on BC; a height arrow from A to line BC (extended, dashed). No numbers.
- L4: row `½ × ½ = ¼`, then `¼ × 72 = 18`; "18" in ABM. Numbers: 1/4, 72, 18.
- L5: PD highlights with its "2/3" label; triangle ABD outline + "36"; row `⅔ × 36 = 24`; "24" in APD.
  Numbers: 2/3, 36, 24.
- L6: row `72 − 18 − 24 = 30`; ABM and APD slide away, leaving PMCD. Numbers: 72, 18, 24, 30.
- L7: pill "When to use it: the leftover pieces are plain triangles". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1–L2 (36): triangle BCD fills red-tinted with "36"; on L2 the PBM corner flashes amber with "6", row
  `36 − 6 = 30` in green. Numbers L1: 36. L2: 6.
- L3–L4 (27): a dot at BD's midpoint with diagonal AC drawn dashed through it (crossing there); a fake P there labelled
  "if P were here". L4: rows `½ × 18 = 9`, `36 − 9 = 27` (red); then the real P with "1/3" in green.
  Numbers L3: 27. L4: 18, 9, 36, 27.
- L5–L6 (24): BD's labels swapped (BP "2/3", red); L6 rows `⅔ × 18 = 12`, `36 − 12 = 24` (red).
  Numbers L5: 24, 2/3. L6: 2/3, 18, 12, 36, 24.
- L7 (48): row `72 − 24 = 48` (red); APD greyed out, ABM flashes with a "forgot!" tag. Numbers: 72, 24, 48.
(Everything these stories claim is checked in verify.py, incl. that BD's midpoint is where the diagonals cross and the
corner there would be 9.)

### variant (chapter "Your turn: move point M"), 3 lines
New parallelogram (same proportions), "Area = 90". L2: M now 2/3 of the way from B to C: two ticks on BM split into
thirds (three equal ticks along BC, M at the second). L3: AM, BD, P, PMCD shaded, "?" badge. Numbers: 90, 2/3.
No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New point M: the answer"), 5 lines
- L1: row `½ × 90 = 45`; "45" in BCD. Numbers: 90, 45.
- L2: rows `BM = ⅔ AD`, `BP : PD = 2 : 3`, `BP = ⅖ BD`; BD gets five equal ticks, BP spans two.
  Numbers: 2/3, 2, 3, 2/5.
- L3: rows `⅔ × 45 = 30` (DBM), `⅖ × 30 = 12` (PBM). Numbers: 2/3, 45, 30, 2/5, 12.
- L4: row `45 − 12 =` (no result). Numbers: 45, 12.
- L5: `33` appears in the row and in PMCD, green badge, chime at line end. Numbers: 33.

### recap (chapter "Recap"), 3 lines
- L1: card "The X at P tells you how the diagonal splits." (small figure with the X highlighted). No numbers.
- L2: card "Split into triangles along the diagonal → compare bases with the same height." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Guess the Shaded Part!"**. Figure: the parallelogram with AM, BD, P and PMCD shaded
big, "Area 72" label, midpoint ticks. Never 30, no choice row, no thirds on BD.

## Title options (title + thumb hook)
1. `Area 72 Parallelogram: How Big Is PMCD? | AMC 8 Geometry` + "Guess the Shaded Part!"
2. `Midpoint Meets Diagonal: Shaded Area? | AMC 8 Geometry` + "Four Corners, One Area"
3. `Sofia's Two Lines: The Shaded Piece | AMC 8 Geometry` + "How Big Is It?"
4. `A Parallelogram, Two Cuts: Find PMCD | AMC 8 Geometry` + "Guess the Shaded Part!"
5. `Parallelogram Puzzle: How Big Is PMCD? | AMC 8 Geometry` + "Guess the Shaded Part!"
Picked **5** (55 chars): "parallelogram" is the word a parent searches, PMCD is the problem's own name, and it avoids
the "Area 72, …" opening of the same-day c1-315 title; #1 had both but echoes that title.
