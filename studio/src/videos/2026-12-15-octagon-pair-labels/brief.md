# Build brief: 2026-12-15-octagon-pair-labels

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c3-006` (difficulty 5). Answer **392** (Choice B,
index 1). Variant (hexagon, same rules, all four numbers used) answer **72**.
`narration.json` (47 lines; it has a `captions` map so the number "one" shows as 1 — keep it in sync if a line is reworded) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin by wording: `2026-11-29-step-lists-to-100` (a different problem: arithmetic lists). Topic neighbours
(ring colorings): `2026-11-15-spinner-four-colors`, `2026-12-01-cube-neighbor-colors`. Keep visuals different from them
(no spinner wedges, no cube net): here the figure is an octagon of numbered corner discs and a two-team "friend map".

Bank prompt (verbatim on the question card): "Each of the \(8\) vertices of a regular octagon \(A_1 A_2 \dots A_8\) (with
fixed labeled vertices) is assigned a number from \(\{1, 2, 3, 4\}\) so that whenever two vertices share an edge of the
octagon, their assigned numbers are different and do not add up to \(5\). In how many such assignments does each of the
four numbers \(1, 2, 3, 4\) appear at least once?"
Choices (in this order, lettered A–E): 196, 392, 448, 450, 512.

Hook pattern: **trap-first** with the bank's trap 512 (Choice E, index 4: not adjacent to the answer, so naming it only
rules out the far end). Character: **Kofi** (the assigned name Flora sounds like "Florian", already in hooks.txt). The hook's second sentence is a
question ("Which rule did he forget?"), not the used-up "<Name> got N. Wrong." shape.

## Global rules
- The full question card AND the five-choice row must be on screen by ~8 s (by question L2 at the latest). Choices are
  highlighted one by one as question L6 speaks them.
- Never show 392, a ✓ on the 392 chip, "14 × 14" or "2 × 14 × 14" before sol1-count L6. Before the pause (intro, question,
  asked, try1) never show the two teams, the alternation, team colors on corners, 16, 14, or any filled-in octagon that
  uses all four numbers in alternation. Corners stay as blank discs with "?" before the pause.
- Never show the variant's answer 72, "2³", 8, 6, or "6 × 6" before variant-answer. The variant/try2 cards show only the
  hexagon question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none expected),
  never `\tfrac`. Never chain false equations: `2^4 = 16`, then a separate row `16 − 2 = 14`.
- Answer reveals (sol1-count L6, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`.
- Team colors (from sol1-map L5 on): team {1, 4} = primary green `#0cc281`; team {2, 3} = secondary violet `#7b61ff`.
- Not to scale concerns: a counting problem, no lengths; the octagon is regular. No off-scale issue.

## TTS notes
- "no number one" in sol2 L3 must keep "number" (else "no one" = nobody). "two to the fourth" / "two to the third" must be
  heard exactly; if not, reword minimally ("two times itself four times") and list it.
- "Choice B!" etc.: keep "Choice" before the letter.

## Shared figure: the octagon
Regular octagon, flat top (like a stop sign). Big version (intro/question): center (960, 460), radius 300:
A1 (845,183), A2 (1075,183), A3 (1237,345), A4 (1237,575), A5 (1075,737), A6 (845,737), A7 (683,575), A8 (683,345).
Small version (top of stage in solution scenes, or left half): center (960,330) r 200: A1 (883,145), A2 (1037,145),
A3 (1145,253), A4 (1145,407), A5 (1037,515), A6 (883,515), A7 (775,407), A8 (775,253). (Shift x as needed to put it on
the left half, e.g. center (520, 400).) Each corner = a disc r ≈ 44 holding a number (≥ 56 px) or "?", vertex label
A1…A8 (\(A_1\)…) in small grey outside the disc (≥ 40 px). Edges dark grey, 6 px.
Odd corners = A1, A3, A5, A7; even = A2, A4, A6, A8.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the big octagon with 8 blank "?" discs, the "1 2 3 4" number tiles in a small strip at its right. A speech-tag
"Kofi: 512" (red outline) pops in on "five hundred twelve"; on "Which rule did he forget?" a small red "?" stamp on the tag.
Numbers: 512.

### question, 6 lines
Octagon slides left (center ~ (480, 430), r 260); full prompt card on the right appears on L1 and the choice row
(196, 392, 448, 450, 512 with letters A–E) under it, both up by ~8 s.
- L2: highlight "assigned a number from {1, 2, 3, 4}". Numbers: 1, 4.
- L3: highlight "different" and "do not add up to 5"; on the octagon, one edge (A1–A2) flashes. Numbers: 5.
- L4: highlight "fixed labeled vertices"; the A1…A8 labels pulse once. Numbers: 8.
- L5: highlight "each of the four numbers … at least once". Numbers: 4 (four).
- L6: choice chips light up one by one as spoken.

### asked, 2 lines
"What we know" panel.
- L1: three small edge examples, each two discs joined by a line: `3 – 3` (red ✗, "match"), `1 – 4` (red ✗),
  `2 – 3` (red ✗). No sums on screen (the line doesn't say five). Numbers: 1, 4, 2, 3.
- L2: four chips 1, 2, 3, 4 each with an empty checkbox, label "all four must appear". Numbers: 1, 2, 3, 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-map (chapter "Solution 1: two teams take turns"), 5 lines
The "friend map": four number discs 1, 2, 3, 4 placed at corners of a square (1 top-left, 4 bottom-left, 2 top-right,
3 bottom-right), center ~ (960, 440), side ~ 360.
- L1: discs appear, neutral grey.
- L2: from 1: red ✗ self-loop, red ✗ dashed line to 4, green lines 1–2 and 1–3. Numbers: 1, 4, 2, 3.
- L3: from 4: red ✗ self-loop, green lines 4–2, 4–3. Numbers: 4, 2, 3.
- L4: from 2 and 3: red ✗ self-loops, red ✗ dashed 2–3; their green lines to 1 and 4 already exist.
  Numbers: 2, 3, 1, 4.
- L5 (aha beat): the left column (1, 4) turns green `#0cc281` with a rounded "Team 1 & 4" hull, the right column (2, 3)
  violet with "Team 2 & 3"; the 4 green lines form a complete crossing (every left disc to every right disc).
  Numbers: 1, 4, 2, 3.

### sol1-alt, 3 lines
Octagon (small, left half) next to the friend map (shrunk, right).
- L1: a marker walks around the octagon A1→A2→…→A8→A1; corner discs fill with team colour (green, violet, green, …) as it
  passes. No numbers inside yet. No new numbers.
- L2: label "odd corners: A1, A3, A5, A7" in green and "even corners: A2, A4, A6, A8" in violet. Numbers: 4 (four), and
  the corner labels.
- L3: every cross line on the friend map glows green; then the octagon splits into two rings of 4 discs (odd ring and even
  ring) with a small "independent" gap. No new numbers.

### sol1-count, 6 lines
Two panels: odd corners (4 discs) and even corners (4 discs), a running product row at the bottom.
- L1: a toggle "odd = 1 & 4 team / odd = 2 & 3 team" flips once; row `2` (ways). Numbers: 2.
- L2: the 4 green discs; each shows "1 or 4" choices; row `2^4 = 16`. Numbers: 4, 1, 2, 16.
- L3: two fillings `1 1 1 1` and `4 4 4 4` shown and struck red (fillings, not equations); then row `16 − 2 = 14`.
  Numbers: 2, 16, 14.
- L4: the violet panel: row `16 − 2 = 14`. Numbers: 2, 3, 16, 14.
- L5: row `2 × 14 × 14` (no result yet). Numbers: 2, 14.
- L6: `= 392` completes the row; the 392 chip (B) turns green with ✓ (strong motion beat). Chime at line end. Numbers: 392.
Optional: show one finished example octagon with all four numbers, e.g. A1..A8 = 1, 2, 4, 2, 1, 3, 1, 2 (valid, asserted in verify.py).

### sol2 (chapter "Solution 2: subtract the misses"), 10 lines
A running equation at top that builds: `512 − 128 + 8 = 392`, plus working rows below.
- L1: card "count all, then remove the misses". No numbers.
- L2: row `2 × 16 × 16 = 512`. Numbers: 2, 16, 512.
- L3: octagon with green discs all "4", violet discs "2/3"; row `2 × 1 × 16 = 32`. Numbers: 1, 4, 2, 16, 32.
- L4: four chips "no 1", "no 2", "no 3", "no 4", each "32"; row `4 × 32 = 128`; top equation `512 − 128`. Numbers: 4, 32, 128.
- L5: example "no 1 and no 2": a Venn-like overlap of the "no 1" and "no 2" chips, marked "taken away twice". Numbers: 1, 2.
- L6: "no 1, no 4" chip struck red with note "team empty". Numbers: 1, 4.
- L7: the four cross pairs (no 1 & 2, no 1 & 3, no 4 & 2, no 4 & 3) listed; row `2 × 2 = 4`; mini octagons
  `4 3 4 3 4 3 4 3` and `3 4 3 4 3 4 3 4` as the two patterns of the "no 1, no 2" case; row `4 × 2 = 8`; top equation
  becomes `512 − 128 + 8`. Numbers: 2, 4, 8 (and 3, 4 inside the mini octagons).
- L8: note "missing 3 numbers: 0" with a single disc and a red ✗ self-loop. Numbers: 3 (three).
- L9: top equation completes `= 392` (green). Numbers: 512, 128, 8, 392.
- L10: "When to use it" pill: "Every number must appear → count the misses and subtract." No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, voiced card full opacity, others dimmed. Each card headed "Choice X: value".
- L1: E 512: card shows only "512", tag "all four must appear!". Numbers: 512.
- L2: A 196: row `14 × 14 = 196`, tag "teams can swap!". Numbers: 196, 14.
- L3: D 450: row `2 × 15 × 15 = 450`, tag "only 1 bad filling taken away". Numbers: 450, 2, 15, 1.
- L4: C 448: card heading only. Numbers: 448.
- L5: row `2 × 14 × 16 = 448`, tag "the other team needs both too". Numbers: 2, 14, 16.
(Each trap row is a true product of a wrong count; strike the card, not the arithmetic. All checked in verify.py.)

### variant (chapter "Your turn: a hexagon"), 1 line
Regular hexagon, flat top, center (960, 440), r 220: A1 (850,249), A2 (1070,249), A3 (1180,440), A4 (1070,631),
A5 (850,631), A6 (740,440); "?" discs, number strip 1 2 3 4 and the two rules as a small card. Numbers: 6, 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A hexagon: the answer"), 4 lines
- L1: hexagon discs colour green/violet alternately; row `2` ways. Numbers: 2.
- L2: rows `2^3 = 8` then `8 − 2 = 6`. Numbers: 3, 2, 8, 6.
- L3: row `2 × 6 × 6` (no result). Numbers: 2, 6.
- L4: `= 72` + green "72 patterns" badge, chime at line end. Numbers: 72.

### recap (chapter "Recap"), 2 lines
- L1: card: friend map in miniature + text "Neighbors from opposite teams, any cross pair allowed → count each team on its
  own." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Have fun numbering!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Every Number Used?"**. Figure: the octagon big with "?" discs, one edge showing
`1 – 4` struck red with a small "= 5 ✗". No 392, no choice row, no team colours.

## Title options (title + thumb hook)
1. Octagon Corners 1–4, No Neighbors Sum to 5 | AMC 10 Counting (60) + "Every Number Used?" ← picked
2. Number an Octagon 1 to 4: How Many Ways? | AMC 10 Counting + "No Sum of 5?"
3. Kofi Got 512. What Rule Did He Skip? | AMC 10 Counting + "Spot the Missed Rule"
4. 8 Corners, 4 Numbers, Every One Used | AMC 10 Counting + "Neighbors Can't Make 5"
5. Label an Octagon: Neighbors Can't Make 5 | AMC 10 Counting + "All Four Appear?"
Picked 1: it carries the search words "octagon", "neighbors", "AMC 10 Counting" and states the puzzle; #3 is punchier but
has no searchable math words and its "512" names a choice.

## meta.json
Written at `videos/2026-12-15-octagon-pair-labels/meta.json`; the builder adds the chapter lines from tts.py after the
method lines (before "Sound effects" if used).
