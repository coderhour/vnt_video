# Build brief: 2026-11-29-cevians-two-corners

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-915` (difficulty 5). Answer **27** (fourth
choice, index 3). Variant (three segments from B, two from C) answer **42**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; `captions` overrides join spaced point names ("B C" → "BC") and write
"Case 1" / "minus 1". Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the
1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), two segments are drawn from \(B\) to side \(AC\), and
two segments from \(C\) to side \(AB\), as shown. How many triangles are in the figure?"
Choices (in this order): 9, 18, 24, 27, 36.

Hook pattern: **real-world setup / question** ("Theo draws four lines inside a triangle. How many triangles is he looking at
now?"). No size claim, no choice ruled out, no method named. Near-twin warning: `2026-11-29-medians-hidden-triangles` (same
batch) is also "count the triangles" — keep this one visually distinct (line colours by corner, not piece-by-piece counting).

## LETTER COLLISION (most important rule)
The figure's points are A, B, C, and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- Show the five values as chips **without letters** (no A–E labels anywhere). The reveal highlights the **27** chip by value.
- Point labels on the figure are the only letters on screen.

## The figure (redraw; the bank SVG is isosceles/symmetric — don't use it)
Scalene, no right angle, no accidental concurrency (all checked in verify.py, which brute-forces 27 on THESE coordinates):
- A (620, 150), B (220, 800), C (1180, 800)
- B's segments (to side AC): **b1** B→(844, 410), **b2** B→(1040, 637.5)
- C's segments (to side AB): **c1** C→(486.7, 366.7), **c2** C→(353.3, 583.3)
- Variant figure: B's segments go to (760, 312.5), (900, 475), (1040, 637.5); C's segments unchanged.
Scale/translate the whole group as a unit (e.g. ×0.65 on the left half while rows build on the right). Lines 4 px dark
`#333333` before the pause. No lengths, no numbers on the figure: nothing is measured, so there's no off-scale concern.
From sol1-lines on, colour lines by corner: B-only lines (BA, b1, b2) purple `#7b61ff`, C-only lines (CA, c1, c2) teal
`#0cc281`, shared side BC amber `#f5a524` (striped purple/teal also fine). Keep this colour code for the rest of the video.

## Global rules
- Before the pause (intro, question, asked, try1): only A, B, C labels, plain dark lines, no colour coding, no
  highlighted sub-triangles, no numbers except the choice chips (and none in intro).
- Never show 27, a ✓ on the 27 chip, "9 + 9 + 9 = 27" result or a running total ≥ 19 before sol1-cases L8. The row
  `9 + 9 + 9` appears on L7 without its result; `= 27` lands on L8.
- Never show the variant's answer 42 (or "12 + 18 + 12 =") before variant-answer L5/L6 (row on L5 without result,
  `= 42` on L6). The variant and try2 cards show only the variant figure + question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, point labels ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Highlighting triangles: ONE at a time (soft fill + thick outline), leaving a faint ghost, with a ×n counter. Never pop
  many in at once; never draw inset copies.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Strike only trap results/products, never a
  true equation.
- Answer reveals (sol1-cases L8, variant-answer L6): chime at the END of the line.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, centred (plain dark lines, labels A, B, C). On "four lines", the four inner segments pulse once
(b1, b2, c1, c2). A small "How many triangles?" pill fades in at the end. No numbers on screen (the "four" is the pulse).

### question, 4 lines
Figure slides left (×0.65); the full prompt card appears right on L1 ("Hi, I'm Vantee.") so the full question is on
screen by ~5 s; the choice row must be up by ~8 s at the latest (bring the chips in with L4 at the latest — if L4 starts
after 8 s, fade the chip row in early on L3 and just highlight each chip as it's said on L4).
- L2: highlight "two segments … from B to side AC" in the prompt; b1, b2 pulse. Numbers: 2.
- L3: highlight "two segments from C to side AB"; c1, c2 pulse; then highlight the question sentence. Numbers: 2.
- L4: chips highlight one by one as said: 9, 18, 24, 27, 36 (no letters).

### asked, 2 lines
- L1: row "A triangle counts if all 3 sides are drawn" + a tag "big or small". Numbers: 3.
- L2: outline the big triangle ABC in a soft neutral colour (it counts), then two overlapping triangles in turn (e.g.
  B, C and the crossing of b1 and c1; then B, C and the crossing of b2 and c2), neutral grey, no counter, no
  green, fade them. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + figure + chips still visible, calm.

### sol1-lines (chapter "Solution 1: sort by lines"), 7 lines
Figure left (×0.65), rows on the right.
- L1: one sample triangle (e.g. B, A, crossing point on AB… use B–(foot of c1)–(b1∩c1)) highlighted; each of its 3 sides
  extends along its full drawn line in a flash. Row "each side → a whole drawn line". No numbers.
- L2: BA, BC, b1, b2 turn purple one by one (BC goes amber); row `B: 4 lines`. Numbers: 4.
- L3: CA, CB, c1, c2 turn teal (CB already amber, pulse it); row `C: 4 lines`. Numbers: 4.
- L4: BC pulses as "shared"; row `4 + 4 − 1 = 7 lines`. Numbers: 4, 1, 7.
- L5: three lines through B (BA, b1, BC) flash and meet at B; red row `3 lines through B → no triangle`. Numbers: 3.
- L6: one purple line (b1) and one teal line (c2) highlighted, their crossing point dotted; then quickly a second pair
  (BA and CA meeting at A). Row "a line from B × a different line from C → they cross". No numbers.
- L7: row "3 lines, NOT all through one corner → a triangle" (green). Numbers: 3.

### sol1-cases, 8 lines
Three case columns build on the right: "Case 1: uses BC", "Case 2: 2 from B + 1 from C", "Case 3: 2 from C + 1 from B".
- L1: Case 1 header; BC glows amber. Numbers: 1.
- L2: row `3 × 3 = 9`. Then step ONE triangle through a few spots (BC + b1 + c1, BC + b1 + c2, …) leaving ghosts with a
  ×n counter — show 3 or 4 steps then jump the counter to ×9 as the row lands (don't let ghosts become a mesh).
  Numbers: 3, 9.
- L3: Case 2 header; BC dims. Numbers: 2, 1 (from the header "2 from B + 1 from C").
- L4: the other three lines at B (BA, b1, b2) as three purple chips; the pairs appear by greying one chip at a time
  ("leave one out"): {b1, b2}, {BA, b2}, {BA, b1}. Row `3 pairs`. Numbers: 3.
- L5: row `3 × 3 = 9` (pairs × C's other three lines CA, c1, c2); highlight one example triangle, e.g. b1 + b2 + c1.
  Numbers: 3, 9.
- L6: Case 3 header + row `3 × 3 = 9`, example triangle c1 + c2 + b1. Numbers: 3, 9.
- L7: row `9 + 9 + 9` (no result). Numbers: 9.
- L8: `= 27`; the 27 chip turns green with a ✓ (the strong motion beat). Chime at line end. Numbers: 27.

### sol2 (chapter "Solution 2: count the misses"), 7 lines
Figure left with the colour code; rows right.
- L1: row "pick ANY 3 of the 7 lines". Numbers: 3, 7.
- L2: row `7 × 6 × 5 = 210`. Numbers: 7, 6, 5, 210.
- L3: row `210 ÷ 6 = 35 picks` (with a small "6 orders" note). Numbers: 210, 6, 35.
- L4: row "fails = all 3 through one corner". Numbers: 3.
- L5: the four lines at B flash; leave-one-out: each of the 4 greyed in turn; row `B: 4`. Numbers: 3, 4 ("three of its
  four lines": show "3 of 4").
- L6: the four lines at C likewise, row `C: 4`; then `35 − 4 − 4 = 27` with a green "same answer!" tag. Numbers: 4, 35, 8,
  27 — show `4 + 4 = 8` then `35 − 8 = 27` (the voice says "minus eight").
- L7: "When to use it" pill: "almost every pick works → count the misses". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, the others dimmed.
- L1 (9): Case 1 column alone, row `3 × 3 = 9`, tag "only case 1". Numbers: 9, 1.
- L2 (18): Cases 2–3, row `9 + 9 = 18`, tag "case 1 missing". Numbers: 18, 1 (show 9 + 9 too).
- L3 (36): row `27 + 9 = 36`, the case 1 column shown twice (second copy red, "counted again"). Strike `= 36`.
  Numbers: 36, 27, 9.
- L4 (24): row "2 of B's 4 lines × 1 of C's 4 lines". Numbers: 24, 2, 4, 1 (header uses 2/4/1; fine).
- L5: the 6 pairs of {BA, BC, b1, b2} listed as small purple pair chips, then `6 × 4 = 24`. Numbers: 4, 6, 24.
- L6: in the 24-pick grid (6 pair rows × 4 C columns), the CB column (6 picks) turns red with tag "C's line = BC → all
  through B, or a repeat". Numbers: 6.
- L7: a ghost "Case 3: 2 from C" card (from sol1) slides in labelled "missing!". Strike the `6 × 4 = 24` row (a trap
  product). Optional small row `24 − 6 + 9 = 27` is NOT spoken — don't show it.
(verify.py checks: the 6 red picks are never triangles, the other 18 are real, and the 9 two-from-C triangles are missing.)

### variant (chapter "Your turn: three from B"), 2 lines
Variant figure (three purple segments from B, two from C), big, centred. L1: the three B segments pulse, then the two C
segments; card text "B: 3 segments to AC, C: 2 segments to AB". L2: "How many triangles?" Numbers: 3, 2.
No choices, no colour code for BC, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three from B: the answer"), 6 lines
Variant figure left with the colour code; rows right.
- L1: rows `B: 5 lines`, `C: 4 lines`, `5 + 4 − 1 = 8 lines`. Numbers: 5, 4, 8 (show the 1 in the row).
- L2: row `Case 1: 4 × 3 = 12`. Numbers: 1, 4, 3, 12.
- L3: the 6 pairs of the four other B lines as chips; row `Case 2: 6 × 3 = 18`. Numbers: 2, 4, 6, 3, 18.
- L4: row `Case 3: 3 × 4 = 12`. Numbers: 2, 3, 4, 12.
- L5: row `12 + 18 + 12` (no result). Numbers: 12, 18.
- L6: `= 42` + green badge "42 triangles" (chime at line end). Numbers: 42.

### recap (chapter "Recap"), 3 lines
- L1: card "Every triangle = 3 lines. Sort them by the corner each line comes from." (figure small with colour code).
  Numbers: 3.
- L2: card "3 lines through one corner → no triangle. Count the misses, or skip them case by case." Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have a great one!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Got Them All?"**. Figure: the main figure big, lines coloured by corner (purple
from B, teal from C), labels A, B, C. Never 27, no choice row, no highlighted count.

## Title + thumb pairs (picked #1)
1. `2 From B, 2 From C: How Many Triangles? | AMC 8 Counting` (56) — thumb "Got Them All?"
2. `How Many Triangles Hide in This Picture? | AMC 8 Counting` (57) — thumb "4 Lines. Count?"
3. `Theo's 4 Lines: How Many Triangles Now? | AMC 8 Counting` (56) — thumb "Spot Every One?"
4. `Count the Triangles: Lines From 2 Corners | AMC 8 Geometry` (58) — thumb "Any Missing?"
5. `4 Lines Inside a Triangle: How Many Triangles? | AMC 8 Counting` (63, too long) — thumb "Find Them All?"
#1 beats #2: it carries the problem's own numbers and points (a number/name beats "hide in this picture") and stays
clear of the batch twin's "Corners to Midpoints" / "Spot Them All?" packaging.
Query test: "AMC 8 count triangles in figure", "how many triangles in a triangle with lines" → "Triangles", "AMC 8",
"Counting" are in the title; "triangles in the figure" and "segments" are in description lines 1 and 3.

## meta.json (videos/2026-11-29-cevians-two-corners/meta.json) — written; the builder adds chapter lines
(+ "Sound effects: Freesound (CC0)." if SFX are used) after the kid lines.
