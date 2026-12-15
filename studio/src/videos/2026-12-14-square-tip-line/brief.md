# Build brief: 2026-12-14-square-tip-line

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-540` (difficulty 5). Answer **4√3 − 4**
(choice D, index 3). Variant (side 6, find CF) answer **12 − 6√3**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-square-two-equilateral`** (same square + equilateral ABE setup, different question: EF). Keep
visuals different: that video used a coordinate grid and a "little square diagonal"; this one has NO grid. Here the
visuals are a slant/drop staircase (Solution 1) and a three-triangle area split of a trapezoid (Solution 2).

Bank prompt (verbatim on the question card): "Square \(ABCD\) has side length \(4\). Point \(E\) is inside the square so
that triangle \(ABE\) is equilateral. Line \(DE\) meets side \(BC\) at \(F\). What is \(BF\)?"
Choices (in this order): A \(4-2\sqrt{3}\), B \(8-4\sqrt{3}\), C \(2\sqrt{3}-2\), D \(4\sqrt{3}-4\), E \(2\sqrt{3}\).

Hook pattern: **trap-first** (Calla circles choice B, 8 − 4√3 = CF, the bank's "drop read as BF" trap). B is not next to
D in letters or in value (sorted values: 0.54, 1.07, 1.46, 2.93, 3.46), so it doesn't narrow the answer. Hook names no
method and makes no size claim.

## LETTER COLLISION
Points A–F and choices A–E share letters. Choice chips always read "(A)"… with the parenthesis, in the chip style;
point labels on the figure are italic, dark `#333333`, never inside a chip. Narration always says "Choice X" for choices.

## Global rules
- **Full question card AND the 5-choice row on screen by ~8 s** (card + chips come in at question L1; L4–L5 only
  highlight chips as they are read).
- Never show 4√3 − 4, a ✓ on chip D, "BF = …", "8 − 4√3" as a drop/CF label, "2√3", "√12" or any height before
  `sol1-answer` L3 except as the spoken steps introduce them (2√3 first appears in sol1-height L4; 8 − 4√3 as the drop in
  sol1-drop L4; the answer only in sol1-answer L3). Pre-pause scenes (intro, question, asked, try1) show ONLY the side
  label 4, the point labels and the choices; the intro may show "8 − 4√3" in Calla's red trap bubble (it is said).
- Never show the variant's answer 12 − 6√3, "3√3" or "6 − 3√3" before `variant-answer`. variant / try2 show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dfrac`, never `\tfrac`. Never chain false
  equations: write `16 − 4 = 12` and `√12 = 2√3` as separate rows, never `4² − 2² = 16 − 4 = 12 = ...` spilling into √.
- Answer reveals (sol1-answer L3, variant-answer L4): chime at the END of the line; the answer line is its own caption.
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`.
- Thin line `DE→F` in primary `#0cc281`; the "drop" brackets in secondary `#7b61ff`.

## Figure (OFF-SCALE on purpose: verify.py checks it)
The bank SVG is to scale (F at 2.93 → reads as choice D). Redraw it with E drawn TOO HIGH:
unit = 150 px, square side 600 px.
- A (160, 800), B (760, 800), C (760, 200), D (160, 200). Side label "4" under AB at (460, 845).
- E (460, 252.5) — drawn at height 3.65 (true 3.46); triangle ABE base angles ≈ 61°, still looks equilateral.
- F (760, 305) — drawn BF = 3.3 (true 2.93). Drawn BF reads nearest choice E, drawn CF (0.7) nearest A, E's drawn height
  nearest E: nothing measures as the answer. Keep these proportions for the whole video (labels carry the numbers).
- Segment D→F through E: one straight line (D, E, F are collinear in the drawn coords: slope −52.5/300 per px).
- No grid, no tick marks, no right-angle marks except those named in narration (the half-triangle in sol1-height L2).
Variant: the same drawing re-labelled side "6" (no other numbers).
Right panel (x ≈ 900–1880) holds equation rows.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, centered-left. Line DF drawn. A red speech-bubble/card "Calla: 8 − 4√3" next to BC with a pen
circle around it on "circles"; on "catch her slip?" a red "?" pulses. Numbers: 8, 4, 3 (as 8 − 4√3).

### question, 6 lines
Figure slides left (scale ~0.8); the full prompt card + the 5 choice chips appear at L1 (by ~5 s).
- L1: highlight "side length 4" and the label 4.
- L2: highlight "triangle ABE is equilateral"; triangle ABE fills pale purple.
- L3: highlight "Line DE meets side BC at F" and "What is BF?"; segment BF glows (thick, amber) — no length label.
- L4: chips A, B highlight as read. L5: chips C, D, E highlight as read. (No letter-styling clash: see above.)
- L6 ("Hi, I'm Vantee."): no change.

### asked, 2 lines
- L1: AE and BE flash with "4" labels (equal tick marks on AB, AE, BE). Numbers: 4.
- L2: a "?" bracket along BF; an arrow travels from D through E to F. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible.

### sol1-height (chapter "Solution 1: double the drop"), 4 lines
- L1: a dashed vertical from E down to M, the midpoint of AB (M at (460, 800)); label "middle". No numbers.
- L2: half-triangle AME highlighted, right-angle mark at M, labels "4" on AE, "2" on AM. Numbers: 4, 2.
- L3: rows `4² − 2² = 16 − 4` and `16 − 4 = 12` (two rows). Numbers: 4, 2, 16, 12.
- L4: rows `height = √12` and `√12 = √4 × √3 = 2√3`; label "2√3" on EM. Numbers: 12, 4, 3, 2.

### sol1-drop, 4 lines (the "aha" scene)
- L1: dashed horizontal from D across to above E is the top side; purple bracket from the top side down to E labelled
  `4 − 2√3`. Row `4 − 2√3 below D`. Numbers: 4, 2, 3.
- L2: a horizontal bracket D→(E's x) labelled "2 across". A staircase step (2 across, 4 − 2√3 down) drawn under DE.
- L3: copy that step, slide it to continue from E to F (strong motion beat): two identical steps; a bracket D→C labelled
  "4 across". Numbers: 4.
- L4: purple bracket C→F labelled `8 − 4√3`; rows `2 × (4 − 2√3)` and `= 8 − 4√3`. Numbers: 2, 4, 3, 8.

### sol1-answer, 4 lines
- L1: CF gets the label "CF" (purple), BF glows amber with "?". No new numbers.
- L2: row `BF = 4 − (8 − 4√3)`. Numbers: 4, 8, 3.
- L3: row `BF = 4√3 − 4` in green; chip D turns green ✓ (strong beat, chime at end). Numbers: 4, 3.
- L4: rows `4√3 = √48`, `√48 < √49 = 7`, `4√3 − 4 < 3`. Numbers: 48, 7, 4, 3.

### sol2 (chapter "Solution 2: split the area"), 10 lines
Fresh figure copy (no staircase). Remove the dashed EM.
- L1: shade trapezoid ABFD pale green. L2: label BF "x"; labels "4" on AD and "4" on AB (distance apart). Numbers: 4.
- L3: rows `area = (4 + x)/2 × 4` (use `\dfrac{4+x}{2}`) and `= 8 + 2x`. Numbers: 4, 2, 8.
- L4: draw AE (already there) and BE; the three triangles ADE, ABE, BFE get three tints (teal, purple, amber).
- L5: ADE: horizontal dashed from E to AD labelled "2"; row `ADE: 1/2 × 4 × 2 = 4`. Numbers: 4, 2.
- L6: ABE: row `ABE: 1/2 × 4 × 2√3 = 4√3`. Numbers: 4, 2, 3.
- L7: BFE: horizontal dashed from E to BC labelled "2"; row `BFE: 1/2 × x × 2 = x`. Numbers: 2.
- L8: row `8 + 2x = 4 + 4√3 + x`. Numbers: 8, 2, 4, 3.
- L9: rows `x + 8 = 4 + 4√3` → `x = 4√3 − 4` (green). Numbers: 8, 4, 3.
- L10: pill "When to use it: a point on a line with easy distances to the sides". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice next to the figure; the voiced card full opacity, others dimmed.
- L1–L2 (B, Calla): CF bracket red with `8 − 4√3`; L2: BF green bracket, CF red; tag "wrong piece". Numbers L1: 8, 4, 3.
- L3 (A): the purple step under D→E only, labelled `4 − 2√3`, red tag "drop to E, not F". Numbers: 4, 2, 3.
- L4 (E): dashed horizontal from E to BC (flat line), landing label `2√3` red; the real line DF stays green. Numbers: 2, 3.
- L5–L6 (C): row `2√3 − 2` red; L6: rows `2√3 − 2 ← took away the 2 across` and `drop = 4 − 2√3`, then a red `≠ 2`
  next to the drop (write `4 − 2√3 ≠ 2`, which is true). Numbers L5: 2, 3. L6: 2.

### variant (chapter "Your turn: a bigger square"), 2 lines
Same figure, side label "6" (off-scale proportions kept). L1: label 6, ABE tinted. L2: CF bracket with "?". No choices.
Numbers: 6.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Bigger square: the answer"), 4 lines
- L1: rows `6² − 3² = 27`, `height = √27 = 3√3`. Numbers: 6, 3, 27.
- L2: purple step labelled `6 − 3√3` down, "3 across". Numbers: 6, 3.
- L3: second step slides from E to F; "6 across". Row `CF = 2 × (6 − 3√3)`. Numbers: 6, 2, 3.
- L4: row `CF = 12 − 6√3` green, chime at end. Numbers: 12, 6, 3.

### recap (chapter "Recap"), 3 lines
- L1: mini figure: height arrow at E, then the staircase sliding across. L2: pill "Which piece? BF or CF".
- L3: `<SignOff start={at('recap', 2, 0.1)} text="Have fun exploring!" />`.

## Thumb (lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice"; hook "Think It's 8 − 4√3?" (8 − 4√3 in red); the off-scale figure big with line DF and a "?"
on BF. No answer, no choices.

## Title + thumb pairs (picked #1)
1. "Equilateral Triangle in a Square: Find BF | AMC 8 Geometry" + "Think It's 8 − 4√3?"  ← picked
2. "Line DE Hits Side BC: How Long Is BF? | AMC 8 Geometry" + "Where Does It Land?"
3. "Think It's 8 − 4√3? Triangle in a Square | AMC 8 Geometry" + "Calla's Slip?"
4. "Square Side 4, Triangle Inside: Find BF | AMC 8 Geometry" + "Catch the Slip!"
5. "One Line Through a Triangle's Tip | AMC 8 Geometry" + "How Far Up?"
#1 beats #2: "equilateral triangle in a square" is what a parent types; the trap goes on the thumb instead of the title.
