# Build brief: 2026-12-01-ferries-pass-twice

AMC 8-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc8_arithmetic_template:c2-146` (difficulty 5).
Answer **900** = **Choice C** (index 2). Variant (two kayaks, 500 m from the east shore, then 200 m from the west shore) answer **1300**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Two ferries cross a river between a north dock and a south dock, each at its own
steady speed. They start at the same moment from opposite docks, and each turns around the instant it reaches a dock. They
first pass each other \(400\) meters from the north dock. They pass for the second time \(300\) meters from the south dock.
How many meters wide is the river?"
Choices (in this order, letters A–E): A 600, B 700, C 900, D 1200, E 1500.

Hook pattern: assigned **trap-first**, NOT used: both bank traps (700 = B, 1200 = D) sit right next to the answer (C), so
"It's not 1200" would narrow it to its neighbour. Used **surprise** instead ("Rumi watches two ferries pass twice. Those two
spots alone reveal the river's width!"): a true claim, no size claim, no choice ruled out, no method named.
Rumi appears only in the intro line (a bystander); no character art needed beyond an optional small "Rumi" label/silhouette on the north bank.

Near-twin note: `2026-10-30-meet-twice` (c2-092, walkers meeting twice, same "three lengths" idea) exists. This video uses
river widths + a "test a choice by speed ratio" second solution and different wording; keep visuals distinct (vertical river, boats).

## Global rules
- Never show 900, a ✓ on choice C, "3 widths", "× 3", "1200" or "500" before their lines: 1200 first in sol1-triple L2,
  "3 river widths" in sol1-second L4, 900 in sol1-triple L5 (chime at END of that line), 500 first in sol2 L2.
- Before the pause (intro, question, asked, try1) the figure shows only 400, 300 and a "?" width. Nothing else numeric.
- Variant answer 1300, "1500" and "3 × 500" never appear before variant-answer. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers on screen for that line; nothing else new appears.
- Never write chained equations (`3 × 400 = 1200 − 300 = 900` is FORBIDDEN): one equation per row.
- Numbers ≥ 48 px, KaTeX ≥ 56 px, use `\dfrac` if any fraction (none planned), never `\tfrac`.
- Trap cards in error red `#ef4343`; correct values in success `#21c45d`. North ferry = primary green `#0cc281`,
  south ferry = secondary purple `#7b61ff` everywhere (boats, path pieces, shares).

## Shared figure: the river (OFF-SCALE, keep these proportions in every pre-pause scene)
Vertical crossing, north at top. Left half of the stage (question card goes on the right, x 820–1880).
- Water panel: rect x 160–720, y 140–760, pale blue `#e6f4fb`, banks as 12 px sand strips at top (north) and bottom (south).
- North dock: small pier at (440, 140), label "North dock" above (y ≈ 110). South dock at (440, 760), label "South dock" below.
- Lane: dashed vertical line x = 440 from y 140 to 760 (drawn width = 620 px).
- First pass marker: green-purple star at (440, 357) (35 % of the width from the north). Bracket on the LEFT x = 360 from y 140 to 357, label "400 m".
- Second pass marker: star at (440, 605) (25 % of the width from the south). Bracket on the RIGHT x = 520 from y 605 to 760, label "300 m".
- Width bracket far right x = 680 from 140 to 760, label "? m".
- Boats: green ferry starts at north dock, purple ferry at south dock (simple rounded hull icons, ~70 px).
Why these proportions: drawn to scale, 400 would sit at 44 % and 300 at 33 % and you could measure 900. Here every ruler
points away from 900: 400 → 1143, 300 → 1200, 400 + 300 → 1167 (checked in verify.py). Do NOT "fix" the proportions.
Avoid: the two pass stars must not line up with any bracket end except their own; no grid.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the river figure full size (left half, can be centered then slide left on question L2). The two ferries glide
from opposite docks toward each other, meet at the first star (flash), carry on, turn at the docks, meet at the second star
(flash). Loop is ~5 s; both stars stay lit. Brackets 400 m / 300 m fade in as each star flashes. "? m" on "width".
Numbers: none spoken as digits beyond the hook; 400/300 labels may appear with the stars (they are in the question card by ~8 s anyway).

### question, 5 lines
- L1 "Hi, I'm Vantee.": figure slides to the left half; the full prompt card appears on the right (KaTeX numbers) and
  the answer-choice row (A 600 · B 700 · C 900 · D 1200 · E 1500) under it. **Full card + choice row on screen by ~8 s.**
- L2–L4: highlight the card phrase being read (opposite docks / turns around / 400 m from north / 300 m from south);
  L4 pulses the two stars and brackets. Numbers: L4 400, 300.
- L5: choice chips pulse in order. Numbers: 600, 700, 900, 1200, 1500 (chips only, no ✓).

### asked, 2 lines
- L1: the two ferries run back and forth once more (loop), speed tags "steady" on each boat.
- L2: "GOAL: width = ?" pill next to the "? m" bracket. No new numbers.

### try1 (pause, hold 5)
Question card + figure stay; `<Countdown seconds={5}>`.

### sol1-first (chapter "Solution 1: count river widths"), 3 lines
Clear the card. Figure stays left (scale 0.9). On the right build a "width bar" area: one bar = one river width,
560 px long, x 1000–1560, y 260.
- L1: title "Count river widths together". No numbers.
- L2: animate both boats to the first star; then lift their two trips into a bar: green piece 196 px (35 %) + purple piece
  364 px (65 %) end to end = exactly one bar. No numbers.
- L3: bracket over the whole bar "1 width together" (word, not digit, since narration says "once"); label the green piece
  "400". Numbers: 400. Purple piece stays unlabelled (500 not said yet).

### sol1-second, 4 lines
- L1: green boat goes all the way down to the south dock (path traced), turns, comes back up to the second star.
  Below the first bar build row 2 (y 380): green full bar "north → south" then green short piece 140 px (25 %) labelled "300 back".
  Numbers: 300.
- L2: purple boat goes all the way up to the north dock, turns, comes down to the second star. Row 3 (y 500): purple full
  bar, then purple return piece 420 px (75 %). No numbers.
- L3: slide the two full bars into a column; slide the two return pieces (green 140 + purple 420) end to end into one more
  full-length bar. No numbers.
- L4: big brace over the three bars: "3 widths together" (primary green). Numbers: 3.

### sol1-triple, 5 lines
- L1: the three width bars stacked, each with its green share "400" marked (same 35 % length). Numbers: 400.
- L2: row `3 × 400 = 1200` (green). Numbers: 3, 400, 1200.
- L3: green trip strip: full width + "300" back piece, brace under it "1200"; row `width + 300 = 1200`. Numbers: 300, 1200.
- L4: row `width = 1200 − 300` (separate row, NOT chained). Numbers: 1200, 300. The result slot shows "?".
- L5: "?" flips to **900** (success green, strong motion beat, chime at END of line), choice chip C gets ✓. Numbers: 900.

### sol2 (chapter "Solution 2: test a choice"), 7 lines
Two-column table, header "Test 900" (left) / later "Test 1200" (right); rows "1st pass" and "2nd pass", green and purple cells.
- L1: title "Same time → same ratio". No numbers.
- L2: left column: 1st pass row green 400, purple 500. Numbers: 900, 400, 500.
- L3: 2nd pass row: green `900 + 300`, purple `900 + 600`. Numbers: 900, 300, 600.
- L4: they resolve to 1200 and 1500; tags "4 : 5" on both rows, green ✓ "works". Numbers: 1200, 1500, 4, 5, 400, 500.
- L5: right column "Test 1200": 1st pass green 400, purple 800, tag "half". Numbers: 1200, 400, 800.
- L6: 2nd pass: green 1500, purple 2100, tag "not half" in red ✗ (no ratio arithmetic shown). Numbers: 1500, 2100, 1200.
- L7: tip card "Few choices, quick to test → test them". No numbers.

### traps (chapter "Common traps"), 7 lines
Choice chips row at top; each trap's chip turns red as it's discussed.
- L1: chip B 700: `400 + 300 = 700`, the two brackets on the figure flash (one from north, one from south): "different docks".
  Numbers: 700, 400, 300.
- L2: mini check: "width 700" → `3 × 400 = 1200` is NOT drawn as a chain: show row `1200 = 700 + 500`. Numbers: 700, 1200, 500.
- L3: a small river with the second star at "500 from south" and a red ✗ next to the "300" it should be. Numbers: 500, 300.
- L4: chip D 1200: label "north ferry's distance, not the width", row `1200 − 300` (no result shown, answer is already known; you may show `= 900` greyed as recall). Numbers: 1200, 300.
- L5: chip A 600: `2 × 300 = 600` ("what you'd get if…" card, not a fact). Numbers: 600, 300.
- L6: row `1200 = 2 × 600`; small river with the second star at the NORTH dock, red ✗. Numbers: 1200, 600.
- L7: chip E 1500: `1200 + 300 = 1500` with the "+" in red. Numbers: 1500, 1200, 300.

### variant (chapter "Your turn: two kayaks"), 3 lines
Horizontal lake this time (west left, east right) so it looks new: water rect x 260–1660, y 380–620; kayaks green (from
the east shore) and purple (from the west). OFF-SCALE: first pass star at 30 % of the width from the east, second pass star at
22 % from the west (to scale they'd be 38 % / 15 %).
- L1: card "Two kayaks, opposite shores, steady speeds, turn at once". No numbers.
- L2: first star + bracket "500 m" from the east shore. Numbers: 500.
- L3: second star + bracket "200 m" from the west shore; width bracket "? m". Numbers: 200.

### try2 (pause, hold 5)
Variant card stays; `<Countdown seconds={5}>`. No choices.

### variant-answer (chapter "Two kayaks: the answer"), 4 lines
- L1: three stacked width bars, "3 widths together". Numbers: 3.
- L2: row `3 × 500 = 1500`. Numbers: 3, 500, 1500.
- L3: row `width + 200 = 1500`, then a separate row `width = 1500 − 200` with "?". Numbers: 200, 1500.
- L4: "?" → **1300** (success, chime at END). Numbers: 1300.

### recap (chapter "Recap"), 3 lines
- L1: two mini rivers: "1st pass → 1 width together", "2nd pass → 3 widths together" (the narration says "three": show 3). Numbers: 1, 3.
- L2: card "Triple the first share, then take away the part that came back". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy sailing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Dock to Dock?"** (does not repeat title words). Figure: the off-scale river with both
ferries, the two stars and "400 m" / "300 m" brackets, a big "?" on the width bracket. Never 900, no choices, no "× 3".

## Title options (title | thumb hook)
1. `Ferries Pass at 400 m, Then 300 m: How Wide? | AMC 8 Rates` (58) | "Dock to Dock?"  ← PICKED
2. `Passed at 400 m, Then 300 m: How Wide? | AMC 8 Rate Problem` (59) | "Measure the River?"
3. `How Wide Is the River? Ferries Pass Twice | AMC 8 Rates` (55) | "400 m, Then 300 m"
4. `Two Passing Spots, One River Width | AMC 8 Rate Problem` (55) | "How Far Across?"
5. `Ferries Meet Twice: Find the River's Width | AMC 8 Rates` (56) | "Only 2 Clues?"
Picked 1 over 2: it names the ferries (the search word parents type) and still leads with the problem's numbers.

## meta.json: see videos/2026-12-01-ferries-pass-twice/meta.json (chapters to be appended by the builder from tts.py).
