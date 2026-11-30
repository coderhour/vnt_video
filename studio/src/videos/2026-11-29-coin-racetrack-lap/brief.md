# Build brief: 2026-11-29-coin-racetrack-lap

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-720` (difficulty 5). Answer **8** (choice C,
index 2). Variant (coin radius 2, straights 6π each, bends radius 4) answer **6**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and π lines have caption overrides (keep them). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A coin with a radius of 1 cm rolls without slipping once around the outside
of a track shape. The shape has two straight sides, each \(4\pi\) cm long, joined by semicircles of radius 3 cm. How many
full turns does the coin make?"
Choices (A–E, in this order): 6, 7, 8, 9, 10.

Hook pattern: **question** ("How many times does a coin spin while it rolls one lap around this racetrack?"). Not
trap-first on purpose: the most tempting trap, 7, sits right next to the answer. The hook names no method (no "center",
no "path", no "extra turn") and rules out no choice.

Near-twins (different questions, same idea): `2026-10-30-rolling-ring` (c1-722, ring inside a hoop) and
`2026-11-18-coin-rolls-around` (c1-725). Don't reuse their layouts verbatim; this one is the stadium track.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: both appear at the start of `question` L1 ("Hi, I'm
  Vantee."), the intro is ~5 s.
- Never show 8 as a result, 16π, "radius 4", the dashed center path, or a ✓ before `sol1-total` L3 (the 8π on the
  center path's bends appears in `sol1-path` L5, the dashed center path from `sol1-path` L1).
- Pre-pause scenes (intro, question, asked, try1): no center path, no "3 + 1", no 14π / 16π, no rotation arrows or counters.
- Never show the variant's 24π, 4π-per-turn, 12π or 6 before `variant-answer`. The variant and try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Write π as the symbol, "×", "÷", "+", "=".
- Answer reveals (`sol1-total` L3, `variant-answer` L5): chime at the END of the line; strong motion beat on L3.
- Trap cards in error red `#ef4343`; correct in success `#21c45d`. The center path is drawn in primary `#0cc281`
  (dashed), the track edge in dark grey `#333333`, the coin in secondary `#7b61ff` with a white dot/arrow marker.
- Never animate the coin through invalid states: it rolls ON the track (center on the offset path, touching the edge),
  and its marker rotates at exactly (center distance)/r. A wrongly spinning coin would teach the trap.

## The figure: stadium track (OFF-SCALE on purpose)
True proportions (straight 4π ≈ 12.57 vs bend radius 3, coin radius 1) would let a kid count coin circumferences along
the path and read off 8. Draw it off-scale (checked in verify.py: the drawn proportions give ≈ 5.4 turns, nearest 6):
- 40 px per unit: **straight 10 units = 400 px, bend radius 3 = 120 px, coin radius 1.4 = 56 px.**
- Full-size figure (intro, solutions): track centered at (960, 470). Straights: top y = 350, bottom y = 590, from x = 760
  to x = 1160. Bend centers (760, 470) and (1160, 470), radius 120. Track filled pale grey `#f1f3f5`, edge 6 px `#333`.
- Coin at start: on top of the top straight, center (960, 294), radius 56, purple fill, white marker dot at its bottom
  (touching the track) — the dot is the "paint a dot" of sol1-flat.
- Center path (from `sol1-path`): stadium with the same straights at y = 294 / 646, bend radius 176 around the same
  centers, dashed 4 px `#0cc281`.
- Labels: "4π" above the top straight (only the edge's straight, not the path's), "3" on a radius from (1160, 470) to the
  right bend, "1" on the coin's radius. No other lengths.
- With the question card (question, asked, try1): scale the figure 0.7 into the right half (center ≈ (1400, 420)); card
  on the left (x 80–860), choice row along y ≈ 760 across the full width.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the full-size figure. On "rolls one lap" the coin rolls about a quarter of the way along the top straight
(marker rotating correctly) and fades back to the start. A "?" spin badge next to the coin. Numbers: none.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): figure shrinks to the right half; prompt card + choice row A 6, B 7, C 8, D 9, E 10 slide in.
- L2: highlight "radius of 1 cm" and "outside"; label "1" on the coin. Numbers: 1.
- L3: highlight "two straight sides, each 4π cm" and "semicircles of radius 3 cm"; labels "4π" and "3" on the figure
  (the two straights flash one after the other). Numbers: 2, 4π, 3.
- L4: highlight "without slipping" and "How many full turns"; choices pulse in reading order. Numbers: 6, 7, 8, 9, 10.

### asked, 2 lines
"What we know" panel under the card.
- L1: row "coin: radius 1" and "bends: radius 3", coin and one bend radius glow. Numbers: 1, 3.
- L2: row "Goal: full turns in one lap". A faint lap arrow circles the track once. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card, figure and choice row still visible, calm.

### sol1-flat (chapter "Solution 1: follow the center"), 4 lines
Figure off; a flat road (line at y = 640, x 300–1620), coin radius 100 px at x = 400, white dot at the bottom.
- L1: the dot appears at the bottom. No numbers.
- L2: the coin rolls right exactly one circumference (2π·100 ≈ 628 px) to x ≈ 1028; the dot returns to the ground.
  Leave a green tick-mark where the dot left and landed. "1 turn" tag. Numbers: 1.
- L3: the unrolled edge drawn as a purple segment on the road between the tick marks, labelled `2π × 1 = 2π`. Numbers:
  2π, 1.
- L4: a green arrow from the old center to the new center, labelled "2π", then the rule row
  `1 turn ⟷ center moves 2π` (kept as a chip at top-left for the rest of the solution). Numbers: 2π, 1.

### sol1-path, 5 lines
Back to the full-size track figure, coin at the top.
- L1: the coin slides once around the track quickly (no labels), and the dashed green center path draws behind its
  center. A "1" bracket between the edge and the path. Numbers: 1.
- L2: highlight the top straight of the path, label "4π". Numbers: 4π.
- L3: the bottom straight too; row `4π + 4π = 8π`. Numbers: 4π, 8π.
- L4: highlight the right bend of the path; radius line from (1160, 470) to the path split in two colors: "3" (to the
  edge) + "1" (edge to path) = "4". Row `3 + 1 = 4`. Numbers: 3, 1, 4.
- L5: the two path half circles slide together into one full circle of radius 4 (aha motion, small); row
  `2π × 4 = 8π`. Numbers: 2π, 4, 8π.

### sol1-total, 3 lines
- L1: row `8π + 8π = 16π` (the straights' 8π and the bends' 8π fly in). Numbers: 8π, 16π.
- L2: row `16π ÷ 2π =` with the rule chip pulsing. Numbers: 2π, 16π.
- L3: `= 8` big in green; choice C (8) turns green with a ✓. Strong motion beat; chime at line end. Numbers: 8.

### sol2 (chapter "Solution 2: the bonus turn"), 7 lines
Full-size figure, center path hidden; the track edge highlighted purple.
- L1: the edge glows. No numbers.
- L2: rows `4π + 4π = 8π` (straights), then the two edge half circles join into one circle of radius 3: `2π × 3 = 6π`.
  Numbers: 4π, 8π, 3, 6π.
- L3: rows `8π + 6π = 14π`, `14π ÷ 2π = 7`. Numbers: 14π, 2π, 7.
- L4: the coin goes around the right bend slowly. A small grey "heading" arrow fixed to the coin's center, pointing
  along the direction of travel, swings from right to left (it starts pointing right on the top straight, ends pointing
  left on the bottom straight). No numbers.
- L5: tag "½ turn" at the right bend, then the same at the left bend; row `½ + ½ = 1 bonus turn`. Numbers: ½, 1.
  (Spoken "half a turn", "one": show ½ and 1.)
- L6: row `7 + 1 = 8` in green. Numbers: 7, 1, 8.
- L7: "When to use it" pill: "Track length is easy → add the bonus turn". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card is full opacity, others dimmed.
A small track figure (scale 0.5) on the right shows the wrong bend circle each card uses.
- L1–L2 (B, 7): row `8π + 6π = 14π → 7` with the bend drawn at radius 3 (the edge). L2: the correct radius-4 path bend
  appears in green next to it, tag "4, not 3"; strike the `→ 7` row. Numbers L1: 7, 3, 14π (8π, 6π on the row). L2: 4, 3.
- L3–L4 (D, 9): row `3 + 2 = 5`, a radius-5 bend drawn too far out (red dashed). L4: `2π × 5 = 10π`,
  `8π + 10π = 18π → 9`, then the green radius-4 path with a "1" bracket; strike the red row. Numbers L3: 9, 2, 5. L4:
  10π, 8π, 18π, 9, 1.
- L5–L6 (A, 6): row `3 − 1 = 2`, a radius-2 bend drawn INSIDE the track (red dashed). L6: `2π × 2 = 4π`,
  `8π + 4π = 12π → 6`; a tiny inset showing a coin rolling inside a hoop, labelled "inside"; ours labelled "outside".
  Strike the red row. Numbers L5: 6, 2. L6: 8π, 4π, 12π, 6.
- L7–L8 (E, 10): row `8 + 1 + 1 = 10` (center-path 8 plus a "+1" at each bend). L8: green note "center path = rolling +
  swing" and "bonus turn → only with the edge (14π)"; strike the red row. Numbers L7: 10, 8. L8: none new (14π optional:
  leave it out to keep shown == said).
(Every story above is computed in verify.py; 6 and 10 are worded "what you'd get if…", 7 and 9 follow the bank's notes.)

### variant (chapter "Your turn: a bigger coin"), 2 lines
A new track, same off-scale style: straights 6π, bends radius 4, coin radius 2. Draw with **straight 360 px, bend
radius 140 px, coin radius 90 px** (off-scale: true straight would be ≈ 660 px against that bend; verify.py checks the drawn proportions give ≈ 3.8 turns, not 6). Track centered at
(960, 450).
- L1: coin labelled "2". Numbers: 2.
- L2: labels "6π" on a straight and "4" on a bend radius; "How many full turns?" pill. Numbers: 6π, 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A bigger coin: the answer"), 6 lines
- L1: dashed green center path, a "2" bracket; row `6π + 6π = 12π`. Numbers: 2, 6π, 12π.
- L2: rows `4 + 2 = 6`, `2π × 6 = 12π`. Numbers: 4, 2, 6, 12π.
- L3: rows `12π + 12π = 24π` (spoken "Total: twenty-four pi": show it as `= 24π`), then a red-outlined "careful" chip
  `1 turn = 2π × 2 = 4π`. Numbers: 24π, 2π, 2, 4π.
- L4: row `24π ÷ 4π =`. Numbers: 24π, 4π.
- L5: `= 6` big in green, "6 full turns" badge (chime at line end). Numbers: 6.
- L6: check row `edge: 12π + 8π = 20π → 5`, `5 + 1 = 6` ✓. Spoken: 20π, 5, 1, 6 — show exactly `20π of edge → 5`,
  `5 + 1 = 6` (leave the 12π + 8π breakdown off, it isn't spoken).

### recap (chapter "Recap"), 3 lines
- L1: card "A rolling coin's center rides a path one coin radius from the track", with the small track + dashed path. No
  numbers.
- L2: card "Turns = center path ÷ coin's circumference". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Follow the center. Happy rolling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Count the Spins?"** (title says "Turns"; the thumb must not repeat it). Figure:
the off-scale stadium track, big, with the purple coin on the top straight, its white marker and a curved "↻ ?" arrow
beside it; labels "4π", "3", "1". No center path, no 8, no choice row.

## Title + thumb pairs
1. `Coin Laps a 4π Racetrack: How Many Turns? | AMC 8 Geometry` (58) + "Count the Spins?" ← picked
2. `One Lap, Radius-1 Coin: How Many Spins? | AMC 8 Geometry` (56) + "Round and Round?"
3. `Coin Rolls Around a Racetrack: How Many Turns? | AMC 8 Geometry` (63, too long) + "Count the Spins?"
4. `Roll a Coin Around This Track: How Many Turns? | AMC 8 Geometry` (63, too long) + "One Lap. Spins?"
5. `Coin vs. Racetrack: Count the Turns | AMC 8 Geometry` (52) + "How Many Spins?"
Why 1 over 2: it has the search words "coin", "racetrack" and "turns" (a parent types "coin rolling around track how many
turns") and a number from the problem (4π), and fits under 60.

## meta.json (videos/2026-11-29-coin-racetrack-lap/meta.json)
Written. The builder appends the chapter lines from tts.py after the kid lines (before "Sound effects" if used).
