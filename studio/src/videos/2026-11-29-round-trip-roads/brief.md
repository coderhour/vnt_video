# Build brief: 2026-11-29-round-trip-roads

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-474` (difficulty 5). Answer **24** (second
choice, index 1). Variant (2 roads A–B, 3 roads B–C, 2 straight roads A–C) answer **38**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Zoe travels from \(A\) to \(C\) and then back to \(A\) along the roads shown.
On each trip she visits no town twice, and she never uses the same road twice in the whole journey. How many different
journeys are possible?"
Choices (in this order): 18, 24, 36, 42, 49.

Hook pattern: **real-world setup** (a person + the question): "Zoe's round trip can't reuse a single road. How many
journeys can she plan?" No size claim, no method, rules out no choice.

## LETTER COLLISION (most important rule)
The towns are A, B, C and choices are normally lettered A–E. The narration NEVER says "choice A/B/…". Show the five
choice values as chips **without letters** (no A–E labels anywhere). The reveal (sol1-total L2) highlights the **24**
chip by value. Town letters are always drawn inside the town circles (bold, dark text).

## TTS notes
- "town A", "from A to B": if `--check` hears the article "a" for the town A (e.g. "a road from A to B" in sol2 L2), reword
  minimally ("town A") and list the change. No line starts with a bare letter.
- "The number of journeys is…" (sol1-total L1) and "That's…" (variant-answer L5) are lead-ins; the answers are their own
  lines ("Twenty-four!", "Thirty-eight journeys!").

## Global rules
- Full question card AND the choice row on screen by ~8 s (question scene L2–L4; chips slide in during L4 at the latest,
  but the card + map must be up by the end of L2 ≈ 8 s; if L2 ends later than 8 s, bring the chips in with the card on L2
  and just highlight each as it's read in L4).
- Never show 24, a ✓ on the 24 chip, the case totals "6, 6, 12", "12" or "0 + 6 + 6 + 12" before sol1-total L2. The
  per-case results appear only on their own lines (case 2 → 6 on sol1-cases L3, case 3 → 6 on L4, case 4 → 12 on
  sol1-both-b L4).
- Never show the variant's answer 38 (or its case results 2 / 12 / 12 / 12) before variant-answer. The variant and try2
  cards show only the variant map + question (no choices).
- Pre-pause scenes (intro, question, asked, try1) show no derived counts: no 6, no 7, no "×" (the given road counts 3, 2, 1 are fine).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "×", "+", "=".
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`. A used ("closed") road is drawn grey
  `#bbbbbb`, dashed, with a small red ✕ at its middle.

## Shared visual: the map (redraw; don't use the bank SVG as-is)
No lengths in this problem, so nothing can act as a ruler; "off-scale" doesn't apply. Redraw the bank's map bigger and
clean (stroke 6 px, `#333333`), town circles r = 44, white fill, letter 48 px bold:
- A (200, 720), B (600, 340), C (1000, 720).
- 3 roads A–B, quadratic curves from A to B: **top** (control (338, 465), bows up-left), **middle** (straight line),
  **bottom** (control (462, 595), bows down-right). Trim the ends at the circle edges.
- 2 roads B–C: **top** (control (848, 479), bows up-right), **bottom** (control (752, 581), bows down-left).
- 1 straight road A–C along y = 720 ("the straight road").
- Make it a component `RoadMap({hl, closed, scale, x, y})` so scenes can recolor single roads: going trip = primary
  `#0cc281`, trip home = secondary `#7b61ff`, closed = grey dashed. Variant map `RoadMap2`: 2 roads A–B (controls
  (366, 495) and (434, 565): two gentle bows), 3 roads B–C (top bow (848, 479), straight, bottom bow (752, 581)) and 2
  straight-ish roads A–C (one straight on y = 720, one bowing down, control (600, 800)).
- The map goes on the left half in the solution scenes (scale ~0.8, keep it ≥ 700 px wide); counting rows on the right.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the map, big, center. A small car/dot icon at A. On "can't reuse a single road", a dot runs A→B→C (top road,
top road) in green leaving a trail, and the two used roads flash grey-dashed briefly, then reset. Then a "How many?" pill.
No numbers on screen.

### question, 4 lines
Map moves left (scale 0.75); the prompt card appears on the right on L1 ("Hi, I'm Vantee."), so the full question is up
by ~5 s.
- L2: highlight "from A to C and then back to A".
- L3: highlight "visits no town twice" and "never uses the same road twice in the whole journey".
- L4: choice chips 18, 24, 36, 42, 49 (no letters), highlighted one by one as read.

### asked, 3 lines
Prompt card shrinks; map center-left. "What we know" panel right.
- L1: count badges on the map: "3" pulses beside the three A–B roads (all three flash), "2" beside the B–C roads, "1"
  beside the straight road. Numbers: 3, 2, 1.
- L2: two route outlines on the map: straight A→C (green), and A→B→C (green, any one pair of roads). Row:
  "Each trip: straight, or through B once". Don't draw any invalid route.
- L3: row "No road twice in the WHOLE journey". Demo: the green trip A→B→C (top, top), then those two roads turn grey
  dashed with ✕ and a "closed for the ride home" tag.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt + map + choice chips still visible, calm.

### sol1-trips (chapter "Solution 1: split into cases"), 3 lines
- L1: map left, "One trip: A → C" header right.
- L2: straight road lights green, row `straight: 1`. Then each of the 3 A–B roads flashes in turn, then the 2 B–C roads;
  row `through B: 3 × 2 = 6`. Numbers: 1, 3, 2, 6.
- L3: row `1 + 6 = 7 ways`; a second row "home: the same 7" (arrows reversed). Numbers: 1, 6, 7.

### sol1-cases, 4 lines
Right side: a 2×2 case grid, rows = "there", columns = "home", headers "straight" / "through B". Cells fill on their lines.
- L1: the grid appears empty with cells numbered "case 1"… "case 4". Numbers: 4 (and case labels 1–4 as tags).
- L2 (case 1 = straight/straight): mini map in the cell: straight road green, then purple on the same road → red ✕
  "repeat". Cell shows `0`. Numbers: 1, 0.
- L3 (case 2 = straight there, through B home): cell `6`. Map: straight green; then the B routes in purple
  (flash the 6 options quickly). Numbers: 6 (no "1 ×": not said).
- L4 (case 3 = through B there, straight home): cell `6`, tag "straight road still free". Numbers: 6.

### sol1-both-b, 4 lines
Case 4 cell enlarged; map large on the left.
- L1: green trip A→B (top A–B road) → C (top B–C road). Numbers: 4.
- L2: the top B–C road turns grey dashed ✕; the bottom B–C road glows purple, tag "1 left". Numbers: 1.
- L3: the top A–B road turns grey ✕; the middle and bottom A–B roads glow purple, tag "2 left". Numbers: 2.
- L4: rows `1 × 2 = 2 ways home`, then `6 × 2 = 12` in case cell 4. Numbers: 1, 2, 6, 12.

### sol1-total, 2 lines (hold 1.2)
- L1: the four cells' values slide into one row `0 + 6 + 6 + 12 =`. Numbers: 0, 6, 12.
- L2: `= 24` lands; the 24 chip in the choice row turns green with ✓ (the strong motion beat). Chime at line end.

### sol2 (chapter "Solution 2: count the loops"), 7 lines
Map left; right side two loop columns.
- L1: animate one whole journey as a closed loop from A back to A (green then purple, joined). No numbers.
- L2: a triangle loop: one A–B road + one B–C road + the straight road, outlined as a filled pale-green triangle-ish
  region. Header "Triangles". No numbers.
- L3: row `3 × 2 = 6 triangles`; then a circular arrow ↻ / ↺ pair and `6 × 2 = 12` ("2 directions"). Numbers: 3, 2, 6, 12.
- L4: header "Through B both ways": outline a loop A→B→C→B→A using top/top out and middle/bottom back (lens shapes).
- L5: rows `A–B roads, in order: 3 × 2 = 6` and `B–C roads, in order: 2 × 1 = 2`. Numbers: 3, 2, 6, 1.
- L6: rows `6 × 2 = 12` and `12 + 12 = 24` (green). Numbers: 6, 2, 12, 24.
- L7: "When to use it" pill: "There and back, no road twice → think of one loop". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1–L2 (49): `7 × 7 = 49`; L2: mini map, straight road green then purple on the same road, red ✕ "reused". Numbers L1:
  49, 7. L2: 49.
- L3–L4 (42): `7 × 6 = 42` tagged "only the exact same way back ruled out"; L4: mini map: out on top/top, home on
  bottom B–C + top A–B: the top A–B road red ✕ "shared". Numbers L3: 42, 7, 6. L4: 1.
- L5–L6 (36): `6 × 6 = 36` tagged "through B only, repeats allowed"; L6: the straight road flashes red "forgotten", and
  a reused road ✕. Numbers L5: 36, 6.
- L7–L8 (18): `12 + 6 = 18` with only case cells 4 and 2 lit; L8: case cells 2 and 3 side by side, both turn green
  "both count". Numbers L7: 18, 4, 1, 12, 6.
(All of these stories are checked in verify.py: 49 = 7×7 with repeats, exact-same-way returns = 7 so 49 − 7 = 42 = 7×6,
6×6 = 36, 12 + 6 = 18.)

### variant (chapter "Your turn: more roads"), 2 lines
`RoadMap2` big, center. L1: count badges 2 (A–B), 3 (B–C), 2 (A–C) as said. L2: rules rows + "How many journeys?".
Numbers: 2, 3, 2. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "More roads: the answer"), 6 lines
Map2 left, 2×2 case grid right (same layout as sol1).
- L1: rows `straight: 2`, `through B: 2 × 3 = 6`. Numbers: 2, 3, 6.
- L2: case 1 cell: one straight road green, the other purple; `2 × 1 = 2`. Numbers: 2, 1.
- L3: cells 2 and 3: `2 × 6 = 12`, `6 × 2 = 12`. Numbers: 2, 6, 12.
- L4: case 4: green A–B–C, then the used B–C road and used A–B road go grey; "2 left" on B–C, "1 left" on A–B;
  cell `6 × 2 = 12`. Numbers: 6, 2, 1, 12.
- L5: row `2 + 12 + 12 + 12 =`. Numbers: 2, 12.
- L6: `= 38` + green "38 journeys" badge (chime at line end). Numbers: 38.

### recap (chapter "Recap"), 3 lines
- L1: card "Split the round trip into cases by which roads each trip uses." No numbers.
- L2: card "Count each case, cross off used roads, then add." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Safe travels!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"There and Back?"**. Figure: the map, big, with one green trip A→B→C and a
purple return arrow on other roads, one road grey-dashed with a red ✕. Never 24, no choice row, no counts.

## Title + thumb pairs (picked #1)
1. "Round Trip, No Road Twice: How Many Ways? | AMC 8 Counting" (58) + "There and Back?"
2. "Zoe's Round Trip, No Road Twice: How Many? | AMC 8 Counting" (60) + "Pick a New Road!"
3. "There and Back Without Reusing a Road | AMC 8 Counting Paths" (60) + "How Many Journeys?"
4. "6 Roads, 3 Towns, 1 Round Trip: How Many? | AMC 8 Counting" (58) + "No Repeats!"
5. "Can Zoe Find a New Road Home? | AMC 8 Counting Paths" (53) + "Round Trip Puzzle"
#1 beats #2: same promise, but #1's hook reads alone in ~40 chars and leaves room; #2 hits the 60 limit.
Queries: "AMC 8 counting paths problem", "round trip roads no road twice" → "Round Trip", "Road", "AMC 8 Counting" in the
title; "counting paths" in description line 4.

## meta.json
Written at `videos/2026-11-29-round-trip-roads/meta.json`; the builder appends the chapter lines from tts.py to the
description (after the kid lines, before "Sound effects" if used).

## Orchestrator override
Title changed to pair #3 ("There and Back Without Reusing a Road | AMC 8 Counting Paths"); the Thumb hook is "How Many Journeys?"
(not "There and Back?", which would repeat the title). Name "Zoe" was misheard as "Hanna" in another video: if --check flags it, rename to "Zoe" everywhere (narration, captions, screen).
