# Build brief: 2026-11-29-trapezoid-line-gap

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-621` (difficulty 5). Answer **4** (first
choice, index 0). Variant (AB = 24, DC = 16, DE = 1/4 DA, EF ∥ AB) answer **6**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px in the figure's local box (900 × 560, y down); place the box on the 1920×1080 stage (stage above y ≈ 860).

Bank prompt (verbatim on the question card): "In trapezoid \(ABCD\), \(AB = 20\) is parallel to \(DC = 12\). Point \(E\)
is on \(DA\) with \(DE = \tfrac14 DA\), and segment \(EF\) is parallel to \(AB\) with \(F\) on \(BC\). Diagonals \(AC\)
and \(BD\) cross \(EF\) at \(G\) and \(H\). What is \(GH\)?"
Choices (in this order): 4, 5, 9, 14, 16.

Hook pattern: **question-first** over the figure ("Both diagonals of this trapezoid slice one straight line. How long is
the piece between them?"). No size claim, no method named, no choice ruled out.

## LETTER COLLISION (most important rule)
The figure's points are A–H, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five choices as chips **without letters** (no A–E labels anywhere).
- The reveal (sol1-gap L4) and the trap cards refer to chips by value.

## Timing
- Figure on screen from frame 0 (intro). The full question card AND the choice-chip row must be on screen by ~8 s
  (bring both in on question L1 "Hi, I'm Vantee."; question L5 then only highlights each chip as it's read).

## Global rules
- Never show 4 as GH, a ✓ on the 4 chip, "9 − 5", or the lengths EH = 5 / EG = 9 before sol1-gap. EH = 5 first appears on
  sol1-h L5, EG = 9 on sol1-g L4, the ✓ on sol1-gap L4.
- Never show EF = 14, HF = 9 or GF = 5 before sol2.
- Never show the variant's 6 / 12 / gap before variant-answer; its answer 6 only on variant-answer L4.
- Pre-pause scenes (intro, question, asked, try1): only the labels 20 and 12, the "1/4" note on DA, and the choice chips.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Fractions with `\dfrac14`, `\dfrac34`.
- Answer reveals (sol1-gap L4, variant-answer L4): chime at the END of the line.
- Traps in error red `#ef4343`; the correct gap in success `#21c45d`. Piece colors, used everywhere: **EH = primary
  `#0cc281`**, **EG = secondary `#7b61ff`**, **HF / GF = amber**; GH (the gap) = thick highlight, green only after the reveal.

## Figure (OFF-SCALE on purpose; the bank SVG is to scale, so redraw)
Local coords: A(40, 500), B(840, 500), D(150, 140), C(750, 140). E = (122.5, 230), F = (772.5, 230),
H = (322.5, 230) on BD, G = (572.5, 230) on AC. Order along EF: E, H, G, F.
AB drawn 800 px for "20", DC 600 px for "12" (true ratio 20:12 would be 800:480). verify.py checks: measured GH with AB,
DC or AB+DC as a ruler reads 6.25 / 5.00 / 5.71 → nearest choice 5, never 4. Corner angles 73°/76°/104°/107°
(no near-right angles). Don't adjust these proportions.
Labels: A bottom-left, B bottom-right, C top-right, D top-left, E left of E, F right of F, G and H just BELOW EF (G under
572, H under 322), "20" under AB, "12" above DC. A small tick-note "1/4" on segment DE (D to E).
Diagonals AC and BD thin dark; EF the "line" in dark with a 4 px stroke.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure big, center. EF pulses gently; on "piece between them" a bracket appears over HG with a "?" (no number).
Numbers on screen: 20, 12.

### question, 5 lines
Figure slides left (scale ~0.8); prompt card on the right and the 5 chips (4, 5, 9, 14, 16) under it, on L1.
- L2: highlight "AB = 20" / "DC = 12" in the prompt; AB and DC glow on the figure. Numbers: 20, 12.
- L3: highlight "DE = 1/4 DA"; E dot pulses, "1/4" note on DE. Numbers: 1/4 (spoken "one quarter").
- L4: highlight EF ∥ AB, then the diagonals AC, BD and the points G, H. No numbers.
- L5: GH bracket with "?"; each chip pulses as it is read. Numbers: 4, 5, 9, 14, 16.

### asked, 3 lines
Right panel "What we know".
- L1: row "EF ∥ AB ∥ DC, 1/4 of the way down". Numbers: 1/4 (caption says "a quarter").
- L2: G and H pulse on the line, each with its diagonal.
- L3: row "Find GH (the gap)" with the bracket.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card, figure and chips still visible.

### sol1-h (chapter "Solution 1: two shrunk triangles"), 5 lines
- L1: dim everything except the figure outline.
- L2: diagonal BD highlighted; triangle DAB filled pale green; tip D marked, base AB labelled "20". Numbers: 20 (already there).
- L3: EH segment drawn in green; little ∥ marks on EH and AB; "1/4 down" note at DE. Numbers: 1/4.
- L4: the small triangle DEH scales out of DAB (ghost copy shrinks from DAB onto DEH: the "aha" motion). Row
  "DEH = DAB shrunk to 1/4". Numbers: 1/4.
- L5: row `EH = \dfrac14 × 20 = 5`; label "5" on EH. Numbers: 1/4, 20, 5.

### sol1-g, 4 lines
- L1: diagonal AC highlighted; triangle ADC (tip A, base DC "12") filled pale purple. Keep EH = 5 label visible.
- L2: note on AE "3/4" (from A up to E). Numbers: 3/4.
- L3: triangle AEG scales out of ADC (same shrink animation). Row "AEG = ADC shrunk to 3/4". Numbers: 3/4.
- L4: row `EG = \dfrac34 × 12 = 9`; purple bracket over EG labelled "9" (drawn above EF, EH's "5" below). Numbers: 3/4, 12, 9.

### sol1-gap, 4 lines
- L1: both brackets from E: green "5" to H, purple "9" to G. Numbers: 5, 9.
- L2: a dot walks from E along EF: stops at H, then G. No numbers.
- L3: row `GH = 9 − 5`; the GH stretch flashes. Numbers: 9, 5.
- L4: `= 4`, GH turns success green, the 4 chip gets a ✓ (strong motion beat, chime at line end). Numbers: 4.

### sol2 (chapter "Solution 2: trim both ends"), 7 lines
Fresh figure (same coordinates).
- L1: EF glows whole; small scissors icons at both ends. No numbers.
- L2: CF marked "1/4" on BC (mirror of DE's "1/4"); ∥ ticks on DC, EF, AB. Numbers: 1/4 (caption "a quarter").
- L3: triangle BDC (tip B, base DC "12") pale amber; HF in amber; row `HF = \dfrac34 × 12 = 9`. Numbers: 3/4, 12, 9.
- L4: EH "5" (green) and HF "9" (amber) side by side under EF; row `EF = 5 + 9 = 14`. Numbers: 5, 9, 14.
- L5: triangle CBA (tip C, base AB "20") pale amber; GF in amber; row `GF = \dfrac14 × 20 = 5`; then the two 5s (EH, GF)
  flash together with "=". Numbers: 1/4, 20, 5.
- L6: the two end pieces slide off; row `14 − 5 − 5 = 4`; GH stays, green. Numbers: 5, 14, 4.
- L7: "When to use it" pill: "Need the whole line anyway, or want a quick check". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its value (no letters); voiced card full opacity, others dimmed. Small
figure on the left showing the piece that trap measures.
- L1 (5): EH bracket in red, tag "starts at E, not at H". Numbers: 5.
- L2 (9): EG bracket in red, tag "starts at E too". Numbers: 9.
- L3 (14): row `9 + 5 = 14` (struck red: wrong operation). Numbers: 9, 5, 14.
- L4: the whole EF bracketed "14 = EF" (not struck: it is true), then the GH gap pulses green. Numbers: 14.
- L5 (16): a dashed line halfway down labelled "middle line?" with E moved there (ghost). Numbers: 16.
- L6: row `(20 + 12) ÷ 2 = 16` beside the dashed line; then the ghost slides back up to the real E (1/4 down) with a red
  "but E is only 1/4 down" tag, and the 16 chip is crossed. Numbers: 20, 12, 2, 16, 1/4 (caption "a quarter").

### variant (chapter "Your turn: a new trapezoid"), 2 lines
Same figure coordinates (off-scale again), relabelled "24" under AB and "16" above DC.
- L1: labels 24 and 16 pop. Numbers: 24, 16.
- L2: "1/4" note on DE, EF and the GH "?" bracket. Numbers: 1/4 (caption "a quarter"). No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant figure. Countdown 5.

### variant-answer (chapter "New trapezoid: the answer"), 4 lines
- L1: triangle DAB pale green; row `EH = \dfrac14 × 24 = 6`. Numbers: 1/4, 24, 6.
- L2: triangle ADC pale purple; row `EG = \dfrac34 × 16 = 12`. Numbers: 3/4, 16, 12.
- L3: row `GH = 12 − 6`. Numbers: 12, 6.
- L4: `= 6`, GH green, "6" badge (chime at line end). Numbers: 6.

### recap (chapter "Recap"), 3 lines
- L1: card "A line parallel to a triangle's base cuts off a shrunk copy → each piece = a fraction of a base", with a tiny
  shrink-copy icon. No numbers.
- L2: card "Piece from each diagonal → subtract → the gap". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep sketching!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Mind the Gap?"**. Figure: the off-scale trapezoid big, labels 20 and 12, EF
thick, both diagonals, the GH stretch in a bright highlight with a "?" bracket. Never 4, no choice row, no 5/9.

## Title options (title + thumb hook)
1. **Trapezoid 20 and 12: How Long Is GH? | AMC 8 Geometry** + "Mind the Gap?" ← picked
2. Two Diagonals Cross One Line: Find GH | AMC 8 Geometry + "How Wide?"
3. The Gap Between the Diagonals | AMC 8 Geometry + "Only 1/4 Down…"
4. A Line 1/4 Down a Trapezoid: Find GH | AMC 8 Geometry + "Mind the Gap?"
5. Where Diagonals Cut a Parallel Line | AMC 8 Geometry + "How Long Is GH?"
Pick 1: the problem's numbers and "Trapezoid" in the hook (what a parent types), and the thumb's "gap" adds a new word
instead of repeating it. Runner-up 4 puts "1/4" first, which hints the method. Queries: "AMC 8 trapezoid diagonals
problem", "trapezoid parallel segment diagonals length" — "trapezoid", "diagonals", "parallel" are in the title or the
first description lines.

## meta.json
Written at `videos/2026-11-29-trapezoid-line-gap/meta.json` (chapters: add from tts.py).
Note: the related SAT video `2026-11-15-sat-trapezoid-brace` (brace through the diagonals' crossing point) and
`2026-11-19-trapezoid-equal-halves` (parallel cut) are different problems; no twin.
