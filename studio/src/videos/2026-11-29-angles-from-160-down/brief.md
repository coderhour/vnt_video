# Build brief: 2026-11-29-angles-from-160-down

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-757` (difficulty 5). Answer **9** (second
choice, index 1, "Choice B"). Variant (largest angle 170°, step 20°) answer **6** (deliberately not a main-problem choice).
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (4 caption overrides for the `n` algebra lines). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Same polygon as `2026-11-18-polygon-angles-step-5`** (another bank's copy: 120°…160°, step 5, nine sides). Do NOT reuse
its Composition, figure or layout; this one walks from the TOP angle (160°, turn 20°) and its Solution 2 is the
stack-the-list (reverse-and-add) shortcut, not an angle-sum test.

Bank prompt (verbatim on the question card): "The inside angles of a convex polygon, in degrees, form an arithmetic
sequence with common difference \(5\). The largest angle is \(160^\circ\). How many sides does the polygon have?"
Choices (in this order, lettered A–E): 8, 9, 10, 12, 16.

Hook pattern: **claim + question** ("This shape's angles drop five degrees at a time, from one hundred sixty. How many
sides?"). No size claim, no choice ruled out, no method named. Not trap-first (the tempting 8 and 10 sit next to 9).

## Global rules
- **The answer is a COUNT, so no countable closed polygon before sol1-total L5.** intro, question, asked, try1 and the
  thumb show only the OPEN corner chain (below), never all 9 corners, never a closed shape, never 9 turn arrows.
- Never show 9, "nine turns", 360 reached, 120 (the smallest angle), 60 (the last turn) or a ✓ on choice B before
  sol1-total L5 (60 and the running total 360 first appear in sol1-total L3; 120 first in sol1-total L6).
- Never show the variant's answer 6, its turn list beyond what's spoken, 110 or 70 before variant-answer L3/L5.
  The variant and try2 cards show only the variant question (no choices, no figure count).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Full question card AND the choice row on screen by ~8 s (from question L1 on). Intro ≤ 8 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Degrees with `^\circ`.
- `n` is always italic in the brand secondary color `#7b61ff`.
- Answer reveals (sol1-total L5 "Nine sides!", variant-answer L5 "Six sides!") are their own lines: chime at line end,
  strong motion beat. Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Shared figure A: the open corner chain (pre-pause, thumb)
An open polyline of 4 sides with 3 interior corners, drawn as part of a big convex shape bending left (counterclockwise):
start (360, 620) → (700, 620) → turn 20° → next side 300 px → turn 25° → next side 280 px → turn 30° → a last side of
~200 px that fades out into a dashed "…" (no endpoint, no closure). Inside-angle arcs + labels at the three corners:
160°, 155°, 150° (in that order along the chain). Small "−5°" chips between consecutive labels. The chain may be drawn
with the true turns: an open 4-side chain does not reveal the count. Do not draw a faint full polygon behind it.

## Shared figure B: the real 9-gon (only from sol1-total L5 on)
From verify.py (it closes exactly): screen vertices relative to v0, y down, scale ×1.6 and center as needed:
v0 (0,0) 120°, v1 (90,0) 160°, v2 (184,−34) 155°, v3 (255,−105) 150°, v4 (278,−192) 145°, v5 (247,−276) 140°,
v6 (143,−336) 135°, v7 (−11,−295) 130°, v8 (−82,−143) 125°. Sides 90, 100, 100, 90, 90, 120, 160, 168, 165.
Walking v0→v1→v2…, the turn at v1 is 20°, at v2 25°, … at v8 55°, at v0 60°.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: figure A, big, center, with only the 160° label; the next two corners show "−5°" chips instead of values
(155°/150° are first spoken/shown in question/asked). The dashed "…" pulses on "How many sides?" with a "?" chip.
Numbers: 5, 160.

### question, 4 lines
L1 ("Hi, I'm Vantee."): figure A shrinks to the right half (x 1000–1840); the full prompt card (left half) and the choice
row (A 8, B 9, C 10, D 12, E 16) appear together, so both are on screen by ~8 s.
- L2: highlight "convex polygon", "arithmetic sequence", "common difference 5". Numbers: 5.
- L3: highlight "largest angle is 160°" and "How many sides". Numbers: 160.
- L4: each choice chip pulses as it's said. Numbers: 8, 9, 10, 12, 16.

### asked, 2 lines
Right panel "What we know".
- L1: row `160°, 155°, …` with "−5" arrows between; figure A's second corner gets its 155° label (third stays "?").
  Numbers: 5, 160, 155.
- L2: row "convex: every inside angle < 180°" (a tiny dented-shape icon struck through); then row "Goal: count the
  angles = count the sides". Numbers: 180.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row + figure A still visible, calm.

### sol1-turn (chapter "Solution 1: walk the outside"), 4 lines
Figure A, big, left-center. A small walker (dot with a heading arrow) moves along the first side.
- L1: walker reaches the 160° corner and rotates; draw the extension of the side past the corner (dashed). No numbers.
- L2: at that corner show the straight line: inside arc 160° + outside turn arc (green) = `180°`. Numbers: 180.
- L3: row `180° − 160° = 20°`, the turn arc labelled 20°. Numbers: 180, 160, 20.
- L4: next corners get turn labels 25°, 30° (green) beside inside labels 155°, 150°; row
  `inside −5  →  turn +5`. Numbers: 5, 20, 25, 30.

### sol1-walk, 2 lines
- L1: walker continues along the dashed "…" offscreen; a heading compass top-right spins through one full revolution;
  label `one full turn = 360°`. Numbers: 360.
- L2: a running-total meter (horizontal bar 0 → 360, the 360 end marked with a flag) appears at the top. Numbers: 360.

### sol1-total, 6 lines
Turn chips stack in a row (green), each adds to the meter as said. Keep the chain figure open/hidden here: the meter
and chips do the counting; figure B appears only on L5.
- L1: chips 20, 25, 30, 35; meter values 20, 45, 75, 110. Numbers: 20, 25, 45, 30, 75, 35, 110.
- L2: chips 40, 45, 50; meter 150, 195, 245. Numbers: 40, 150, 45, 195, 50, 245.
- L3: chips 55, 60; meter 300, then 360 hits the flag exactly (meter turns green). Numbers: 55, 300, 60, 360.
- L4: small indices 1–8 appear under the first eight chips during the line (the 9th index waits for L5). Lead-in
  only, no new numbers.
- L5: "9 sides" big green badge, 9th index, B chip ✓, and figure B (the closed 9-gon) draws itself corner by corner
  with the turn labels. Chime at line end. Numbers: 9.
- L6: figure B: the v0 corner highlights with turn 60° and inside `180° − 60° = 120°`; tag "all angles < 180° ✓ convex".
  Numbers: 60, 120, 180.

### sol2 (chapter "Solution 2: stack the list"), 10 lines
Left: two rows of chips; right: the algebra column.
- L1: the long chip row from sol1 compresses; caption-card "Faster way?". No numbers.
- L2: row `20, 25, …, last` with "n turns" brace under it. Numbers: 20, 25.
- L3: row `last = 20 + 5 × (n − 1) = 5n + 15` (build in two steps). Numbers: 20, 5, 15.
- L4: the same row reversed slides in underneath (`last, …, 25, 20`); vertical column brackets each show
  `20 + last`. Numbers: 20.
- L5: rows `2 rows = 2 × 360° = 720°` then `n × (20 + last) = 720`. Numbers: 720 (and 360 on screen is fine: already
  known; it is the "full trip").
- L6: `20 + 5n + 15 = 5n + 35`, then `n × (5n + 35) = 720`, then a "÷ 5" arrow. Numbers: 20, 5, 15, 35.
- L7: `n × (n + 7) = 144`. Numbers: 7, 144.
- L8: show only `9 × 16 = 144` with a "7 apart" tag between 9 and 16 (no factor table: shown == said).
  Numbers: 7, 144, 9, 16.
- L9: `n = 9` green, `n + 7 = 16` grey. Numbers: 9.
- L10: "When to use it" pill: "long list with a fixed step". No numbers.

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by its value (8, 16, 10, 12); voiced card full opacity, others dimmed.
- L1–L3 (8): L1 card "8: steps, not angles". L2: a row of 9 angle dots 160 … 120 with 8 arrows "−5" between them,
  `160 − 120 = 40`, `40 ÷ 5 = 8 steps`, then "8 steps join 9 angles" (fence-post picture). Numbers L2: 160, 120, 40, 5, 8, 9.
  L3: meter with 8 turns stopping at 300, short of the 360 flag. Numbers: 8, 300, 360.
- L4–L5 (16): L4 `9 × 16 = 144` with 16 circled red. Numbers: 16, 9. L5 `16 = n + 7`, then a meter: 16 turns
  20 … 95 overflowing to 920. Numbers: 16, 7, 20, 95, 920.
- L6–L7 (10, 12): L6 meter for 10 turns 20 … 65 overflowing to 425. Numbers: 10, 12, 20, 65, 425. L7 meter 12 turns → 570,
  then the 9-turn meter landing exactly on 360 (green). Numbers: 12, 570, 9, 360.
(Every trap number is asserted in verify.py. The "8" and "16" stories are worded "what you'd get if…" — bank has no
choice_notes.)

### variant (chapter "Your turn: down by twenties"), 2 lines
Variant card: "Convex polygon. Inside angles go down by 20° each step. Largest angle 170°. How many sides?" with an open
chain (figure A style: only the 170° label, then "−20°" chips and "…"). L1 Numbers: 20. L2 Numbers: 170. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Down by twenties: the answer"), 6 lines
- L1: `180° − 170° = 10°`, chips step "+20". Numbers: 180, 170, 10, 20.
- L2: chips 10, 30, 50, 70 with meter 10, 40, 90, 160. Numbers: 10, 30, 40, 50, 90, 70, 160.
- L3: chips 90, 110; meter 250, then 360 (green flag). Numbers: 90, 250, 110, 360.
- L4: indices 1–5 under the chips; lead-in only.
- L5: 6th index, "6 sides" green badge; chime at line end. Numbers: 6. Optionally the closed hexagon draws itself
  (inside angles 170°, 150°, 130°, 110°, 90°, 70°; turns 10…110; any closing side lengths).
- L6: `180° − 110° = 70°` + "convex ✓". Numbers: 180, 110, 70.

### recap (chapter "Recap"), 3 lines
- L1: card "Convex polygon: outside turns add to 360°" with figure B small and its turn arcs. Numbers: 360.
- L2: card "Fixed step inside → fixed step outside. Add them up, or stack the list." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy turning!" />`.

## Title / thumb pairs (picked #1)
1. `160°, 155°, 150°… How Many Sides? | AMC 8 Polygon Problem` / thumb "Where Does It Close?"
2. `Angles Drop by 5° From 160°: How Many Sides? | AMC 8 Geometry` / "Count the Corners?"
3. `Polygon Angles Down by 5s From 160° | AMC 8 Geometry` / "How Many Sides?"
4. `Largest Angle 160°, Step 5°: Count the Sides | AMC 8 Geometry` / "Where Does It Close?"
5. `A Polygon Whose Angles Fall by 5° | AMC 8 Geometry` / "160°, Then…?"
#1 beat #2: the number list IS the puzzle and reads in 33 chars; "Polygon" lands in the search words. It avoids the
twin's "The Angles Add Up for 16 Sides" / "AMC 8 Polygon Angles" wording.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Where Does It Close?"**. Figure: figure A (open chain, 160°/155°/150° arcs, the
dashed "…" end with a big "?"). Never 9, no closed polygon, no turn total, no choice row.

## meta.json
Written (`videos/2026-11-29-angles-from-160-down/meta.json`); add the chapter lines from tts.py to the description.
