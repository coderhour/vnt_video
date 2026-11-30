# Build brief: 2026-11-29-medians-hidden-triangles

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-909` (difficulty 5). Answer **16** (fourth
choice, index 3). Variant (same triangle, only lines AD and BE drawn) answer **8**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; `captions` overrides join spaced point names ("A B C" → "ABC") and fix
"plus one" → "plus 1". Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), each corner is joined to the midpoint of the opposite
side, as shown. How many triangles are in the figure?"
Choices (in this order): 6, 10, 13, 16, 18.

Hook pattern: **guess first / count-along** ("Count every triangle you can find in this picture. Got a number? Hold on to
it!"). No size claim, no choice ruled out, no method named.

## LETTER COLLISION (most important rule)
The figure's points are A–G, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five values as chips **without letters** (no A–E labels anywhere). The reveal highlights the **16** chip by value.
- Point labels on the figure are the only letters on screen.

## The figure (redraw; the bank SVG is isosceles, so its median AD looks like an altitude — don't use it)
Scalene, checked in verify.py (no right angle at D/E/F, three different side lengths):
- A (700, 140), B (260, 800), C (1340, 800)
- D = mid BC (800, 800), E = mid CA (1020, 470), F = mid AB (480, 470), G = centroid (766.7, 580)
Scale/translate the whole group as a unit for layouts (e.g. ×0.6 on the left half while lists build on the right). Lines
3 px dark `#333333`; small pieces get soft fills only when highlighted. No lengths, no numbers on the figure; nothing is
measured, so there is no off-scale concern beyond the shape itself.
The six small pieces (the brief calls them p1…p6, clockwise from the top-left): p1 = AFG, p2 = BFG, p3 = BDG, p4 = CDG,
p5 = CEG, p6 = AEG. All six have equal area (verified) — fine to draw them as "same-size pieces", but the narration doesn't claim it.

## Global rules
- Before the pause (intro, question, asked, try1): only A, B, C labels; no D/E/F/G, no piece fills, no numbers except the
  choice chips. Don't number or count the pieces.
- Never show 16, a ✓ on the 16 chip, or a running total before sol1-total L4. The row `6 + 3 + 6 + 1` appears on L3
  without its result.
- Never show the variant's answer 8 (or "3 + 4 + 1") before variant-answer L4/L5 (row on L4 without result, `= 8` on L5).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, point labels ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Counting many triangles: highlight ONE at a time (fill + thick outline), leave a faint ghost, and a ×n counter — never
  pop all overlapping triangles at once (overlaps turn into a mesh).
- Answer reveals (sol1-total L4, sol2 L9, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. Group colors: 1-piece teal `#0cc281`, 2-piece
  purple `#7b61ff`, 3-piece amber `#f59e0b`, 6-piece (whole) blue `#3b82f6`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure (A, B, C labelled, three inside lines drawn) big, center. A "Guess first!" pill fades in on "Got a
number?". No numbers.

### question, 4 lines
Figure shrinks to the left (~×0.6); prompt card on the right appears at L1 ("Hi, I'm Vantee."), so the full question and
the choice row are on screen by ~8 s (choice chips may appear with the card and light up one by one on L4).
- L2: highlight "each corner is joined to the midpoint of the opposite side"; on the figure, pulse the three inside lines
  and put a small tick mark pair on each side to show the midpoints (tick marks, no letters yet).
- L3: highlight "How many triangles".
- L4: chips 6, 10, 13, 16, 18 light up as said (no letters).

### asked, 2 lines
- L1: "What counts" row: "all 3 sides drawn, any size". Flash one example small piece and the whole triangle outline as
  examples is NOT allowed (it starts the count) — instead show a tiny separate doodle: a triangle ✓ and a 4-sided shape ✗.
  Numbers: 3.
- L2: pulse the crossing point in the middle (dot, no label); then fade a very light neutral grey tint over all regions
  so "pieces" read, with no count. Numbers: 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + figure + chips still visible.

### sol1-names (chapter "Solution 1: count by pieces"), 2 lines
- L1: labels D, E, F pop in at the midpoints as said, then G at the center.
- L2: on the right, an empty tally table with rows "1 piece", "2 pieces", "3 pieces", "6 pieces" (row "4 or 5" added later).
  Numbers: none (row labels appear empty of counts; say "smallest first" with an arrow at the top row).

### sol1-one, 1 line
Light up p1…p6 one by one in teal as "one … six" is said, counter "×1…×6"; tally "1 piece: 6". Numbers: 1–6.

### sol1-two, 4 lines
- L1: show p3 and p4 sliding together (they share GD), and separately p1 + p6 — just the idea "glue two". Numbers: 2.
- L2: p3 + p4 fill purple → outline BGC thick, label "BGC ✓". Numbers: 2, 3.
- L3: p1 + p6 (share GA) fill red-ish outline → shape AFGE with its 4 corners dotted, "4 sides ✗". Numbers: 2.
- L4: BGC, CGA, AGB highlighted one at a time (ghosts stay faint); tally "2 pieces: 3". Numbers: 3.

### sol1-three, 3 lines
- L1: pulse line AD; the two halves tint left/right. Numbers: 3, 2.
- L2: ABD (p1+p2+p3) then ADC (p4+p5+p6) in amber, one at a time, with "3 pieces" each. Numbers: 3.
- L3: repeat quickly for BE (BCE, BEA) and CF (CAF, CFB): one at a time, counter ×6; row `3 × 2 = 6`; tally
  "3 pieces: 6". Numbers: 3, 2, 6.

### sol1-total, 4 lines
- L1: tally row "4 or 5 pieces: 0" (grey); a quick example of a 4-piece group with its extra corners dotted. Numbers: 4, 5.
  (0 may appear in the tally: it is the meaning of "never".)
- L2: whole ABC outlined blue; tally "6 pieces: 1". Numbers: 6, 1.
- L3: sum row `6 + 3 + 6 + 1 =` (no result). Numbers: 6, 3, 6, 1.
- L4: `= 16`, the 16 chip turns green with ✓ (strong motion beat). Chime at line end. Numbers: 16.

### sol2 (chapter "Solution 2: pick three lines"), 10 lines
Figure left, the six lines listed on the right as chips: sides AB, BC, CA (dark) and inside lines AD, BE, CF (purple).
- L1: extend nothing; pulse each of the 6 lines once. Numbers: 6.
- L2: three line chips get picked; their crossing points dot in. Numbers: 3.
- L3: AB+BC+CA → ABC (✓, row "3 sides: 1"); then AD+BE+CF → all through G, one dot, row "3 inside: 0". Numbers: 3, 1(row), 0(row).
  (The row values 1 and 0 are what the line says: "just ABC" = 1, "no triangle" = 0.)
- L4: sides AB, AC + line AD: AD runs through A → only 2 crossing points, ✗. Numbers: none.
- L5: AB, AC + BE → triangle ABE ✓; AB, AC + CF → triangle AFC ✓ (one at a time). Numbers: none.
- L6: row "2 sides + 1 inside: 2 × 3 = 6". Numbers: 2, 3, 6.
- L7: side BC + pairs (AD, BE) → BGD, (AD, CF) → CGD, (BE, CF) → BGC, one at a time; row
  "1 side + 2 inside: 3 × 3 = 9". Numbers: 3, 9 (and 1, 2 in the row label).
- L8: `1 + 0 + 6 + 9 =` (no result). Numbers: 1, 0, 6, 9.
- L9: `= 16`, green "16 again" badge, chime at line end. Numbers: 16.
- L10: "When to use it" pill: "long straight lines that cross a lot". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (6): the six teal pieces only, row "only the smallest = 6". Numbers: 6.
- L2 (10): row `6 + 3 + 1 = 10`, the six amber halves shown as "missing". Numbers: 10, 6, 3, 1.
- L3 (13): row `6 + 6 + 1 = 13`, BGC highlighted as "missing". Numbers: 13, 6, 1.
- L4: CGA, AGB join BGC, the G corner circled. Numbers: 2.
- L5 (18): ABC outline flashes 3 times, once beside each inside line. Numbers: 18.
- L6: row "2 halves + whole = 3 per line", then `3 × 3 = 9`, then `9 + 6 + 3 = 18`.
  Numbers: 2, 3, 9, 6, 18.
- L7: two of the three ABC copies struck; green "count it once → 16". Numbers: 16.

### variant (chapter "Your turn: two inside lines"), 2 lines
Same triangle shape, only AD and BE drawn (labels A–E shown, no G yet). "How many triangles?" card. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Two inside lines: the answer"), 5 lines
- L1: G appears; ABG, AGE, BGD lit teal one at a time; tally "1 piece: 3". Numbers: 1(row), 3.
- L2: quadrilateral GDCE outlined, 4 corners dotted, ✗. Numbers: 4.
- L3: ABD, ABE, ADC, BEC one at a time (purple); tally "2 pieces: 4". Numbers: 2, 4.
- L4: ABC outlined; tally "3 pieces: 0", "4 pieces: 1"; row `3 + 4 + 1 =` (no result). Numbers: 3, 4, 1.
- L5: `= 8`, green "8 triangles" badge; chime at line end. Numbers: 8.

### recap (chapter "Recap"), 2 lines
- L1: card "Sort the triangles by how many pieces they cover → add the groups". No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy spotting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Spot Them All?"**. Figure: the scalene triangle with its three inside lines, big,
two or three overlapping triangles outlined in different colors (e.g. one small piece teal, BGC purple, ABD amber) to say
"triangles overlap". Never 16, no tally, no choice row.

## Title options (chosen first)
1. **Corners to Midpoints: How Many Triangles? | AMC 8 Counting** — thumb "Spot Them All?" (chosen: names the figure in
   problem words and "how many triangles" is the search phrase; beats #2, which is vaguer)
2. Count Every Triangle in This Picture | AMC 8 Counting — thumb "Hidden Ones Too?"
3. Triangle + 3 Lines: How Many Triangles? | AMC 8 Geometry — thumb "Count Them All?"
4. How Many Triangles Can You Find? | AMC 8 Counting — thumb "Corners to Midpoints"
5. 3 Lines Inside a Triangle: Count Them | AMC 8 Counting — thumb "Big and Small?"

## meta.json
Written (`videos/2026-11-29-medians-hidden-triangles/meta.json`); the builder adds chapter lines + "Sound effects: Freesound (CC0)."
