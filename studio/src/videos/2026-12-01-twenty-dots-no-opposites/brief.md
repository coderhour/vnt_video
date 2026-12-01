# Builder brief: 2026-12-01-twenty-dots-no-opposites

Question `amc_practice_amc10_mock_test_template:c2-080`, answer **B = 1520** (verify.py asserts everything below).
59 narration lines. Hook: trap-first (assigned). Sign-off: `<SignOff text="Keep exploring!" />` on recap line 3.
App-first: no full render (`meta.json` "mp4": "pending"). Chapter lines in meta.json description = placeholder `CHAPTERS`.

## Figure (shared by all scenes)
- Regular 20-gon, vertices as dots on a circle, centre (cx, cy), R about 300 px on the left half of the stage
  (keep everything above y = 860). Vertex k (k = 0..19) at x = cx + R sin(18k deg), y = cy - R cos(18k deg):
  vertex 0 at the TOP, numbering goes CLOCKWISE, vertex 10 at the bottom. Faint polygon outline joining the dots.
- Do NOT label all 20 numbers (clutter). Dots ~14 px; chosen dot = green #0cc281 filled, larger (~22 px);
  blocked dot = grey with a small X; rule-breaking pair = red #ef4343.
- Opposite = k and k+10 (a diameter through the centre). Neighbors = k and k+1 (mod 20).
- Avoid perpendicular diameters (0-10 with 5-15) in any example: it looks special. Examples below avoid it.
- Right panel (x 1000-1880): equation rows (KaTeX, >= 48 px, `\dbinom`), one idea per row.

## Scenes
**intro** (chapter "The question", <= 8 s): 20-gon from frame 0 with a valid example group {0, 5, 12, 16} in green.
Big red "1485?" card; on line 2 stamp a red "wrong" X over it. Don't show 1520 anywhere.

**question**: full question card (prompt text) top right, figure stays left. On line 2 flash a neighbor pair {3,4} red
(then fade); on line 3 a red dashed diameter 7-17 through the centre. Lines 4-6: choice row A-E as chips
(1485, 1520, 1555, 2275, 2300), each lighting as read.

**asked**: two rule pills: "Rule 1: no neighbors" (line 1, with {3,4} red X), "Rule 2: no opposites" (line 2, 7-17 diameter red X).
Group of four, order doesn't matter: show the example {0,5,12,16} green.

**try1**: pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-gaps** (chapter "Solution 1: one rule at a time"):
- L1: dim the opposite pill; only Rule 1 active.
- L2: start dot = vertex 0 glows; counter "20 choices".
- L3: walk clockwise from 0 around the example {0,5,12,16}; the 16 empty dots light up in four coloured gap arcs:
  1-4 (4 dots), 6-11 (6), 13-15 (3), 17-19 (3). Label sizes 4, 6, 3, 3 (sum 16).
- L4: "each gap >= 1" note.
- L5: below/right: a row of 16 empty dots with 15 small slots between them; 3 dividers drop into slots after dot 4, 10, 13
  (giving 4 | 6 | 3 | 3, matching the circle's colours).
- L6: row `\dbinom{15}{3} = 455`.
- L7: the same group shown with each of its 4 dots as start (4 small copies or the start-glow hopping 0 -> 5 -> 12 -> 16), "x4".
- L8: row `\dfrac{20 \times 455}{4} = 2275` (2275 boxed, kept for later).

**sol1-diameter**:
- L1: Rule 2 pill returns; diameter 0-10 drawn (vertical line through centre), both ends green.
- L2: vertices 1, 19, 9, 11 turn grey with X.
- L3: two arcs highlighted: right arc 2-8 (7 dots), left arc 12-18 (7 dots), each labelled "7".
- L4: example same-arc pair {3, 6} on the right arc; row `\dbinom{7}{2} - 6 = 15`, then `15 \times 2 = 30`.
  (6 = the neighbor pairs inside a 7-dot arc.)
- L5: example across pair {4, 15}; row `7 \times 7 = 49`.
- L6: row `30 + 49 = 79`, then `79 \times 10 = 790` (flash all 10 diameters faintly).

**sol1-double**:
- L1: example two-diameter group {0, 10, 3, 13}: both diameters drawn; label "counted twice" (it was in the 790 once for 0-10 and once for 3-13).
- L2: row `\dbinom{10}{2} = 45`.
- L3: side-by-side diameters 0-10 and 1-11: ends 0 and 1 red (neighbors); row `45 - 10 = 35`.
- L4: row `790 - 35 = 755` ("broken groups").
- L5: row `2275 - 755 = 1520`, the one strong reveal beat; choice B chip glows green; chime at END of the line.

**sol2-spokes** (chapter "Solution 2: ten spokes"):
- L1: the 10 diameters drawn one by one as spokes (colour each spoke lightly), "10 spokes".
- L2: four spokes highlighted (example spokes 0, 1, 2 and 6), then one end dot of each.
- L3: zoom/close-up of spokes 0 and 1: vertex 0 touches vertex 1, vertex 10 touches vertex 11 (short arrows).
- L4: pick vertex 0 on spoke 0 -> forced vertex 11 on spoke 1 -> forced vertex 2 on spoke 2: the zigzag 0, 11, 2 drawn
  (it alternates top/bottom side). Single spoke 6 picks either end.
- L5: run 0-1-2 bracketed "2 choices" (flip the whole zigzag: 10, 1, 12).

**sol2-runs**: a table on the right, one row per line:
| spoke pattern | picks | x end choices | total |
|---|---|---|---|
| 4 separate | 25 = 10 x C(5,3) / 4 | x 16 | 400 |
| 1 pair + 2 singles | 100 = 10 x 10 | x 8 | 800 |
| 2 runs (3+1 or 2+2) | 75 = 50 + 25 | x 4 | 300 |
| all 4 in a row | 10 | x 2 | 20 |
Each row gets a tiny spoke-strip icon (10 boxes in a ring/row, chosen ones filled). L5: picks column sums
25 + 100 + 75 + 10 = 210 = C(10,4) (check mark). L6: totals column 400 + 800 + 300 + 20 = 1520 (green). L7: "pairs first, then ends" note.
(Where-from for screen only: 25 = gap trick on 10 spokes, 6 empty into 4 gaps; 100 = pair placed 10 ways, then 2 non-touching
singles among the 6 free spokes in a row = 10; 3+1: 10 x 5 = 50; 2+2: 10 x 5 / 2 = 25.)

**traps** (chapter "Common traps"): trap cards in red, one per pair of lines:
- A: `2275 - 790 = 1485` (L1 shows the subtraction, L2 the result 1485 + "doubles removed twice").
- C: `2275 - 720 = 1555` (L3); L4 row `720 = 790 - 2 \times 35 = 790 - 70`, "doubles stay in".
- D: `2275` with "Rule 2 forgotten" (L5).
- E: `2300 > 2275` with "a rule can't add groups" (L6).
B stays the green chip.

**variant** (chapter "Your turn: a variant"): regular 12-gon, vertex k at angle 30k deg from the top, clockwise.
Text "Choose 4: no neighbors, no opposites". **try2**: pause card, `<Countdown seconds={5}>`.

**variant-sol**:
- L1: row `\dfrac{12 \times \dbinom{7}{3}}{4} = \dfrac{12 \times 35}{4} = 105`.
- L2: diameter 0-6, blocked 1, 11, 5, 7; arcs {2,3,4} and {8,9,10}; same-arc pairs {2,4} and {8,10} (2), across 3 x 3 = 9.
- L3: `11 \times 6 = 66`.
- L4: `\dbinom{6}{2} - 6 = 9` (example double {0, 6, 2, 8}).
- L5: `105 - 66 + 9 = 48` (green, chime at line end).
- L6: small red card `105 - 66 = 39` "doubles removed twice".

**recap** (chapter "Recap"): two rule cards: "Count with one rule first, then remove the groups that break the second."
and "Breaks it twice? Remove it once." L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): "Think It's **1485**?" with 1485 in red. Figure: big 20-gon of dots on the right,
four green chosen dots {0, 5, 12, 16}, plus one red dashed diameter 7-17 with a red X (the opposite rule). No 1520, no captions.
Title "20-Gon: No Neighbors, No Opposites | AMC 10 Counting" shares no word with the thumb hook.
