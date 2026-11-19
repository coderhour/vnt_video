# Builder brief: 2026-11-18-pool-swimmers-meet

Question `amc_practice_amc8_arithmetic_template:c2-157` (no bank figure). Answer **C = 8** (6 head-on + 2 catch-ups).
Variant answer **5**. `narration.json` (50 lines) + `verify.py` are the contract: don't change maths or meaning; list any
reworded line. Line numbers below are 1-indexed within each scene (L1 = first line). "Shown:" = every number the screen must
show on that line (shown == said).

Choices (letters fixed): A 6, B 7, C 8, D 9, E 10.

## Global rules
- Never show 8 (as a count, or a crossing counter reaching 8) before `sol1-count` L6. Never show the variant answer 5 (or a
  running total reaching it) before `variant-answer` L4.
- Colors: **Ana = primary `#0cc281`**, **Ben = secondary `#7b61ff`** everywhere (dots, graph lines, tags). Head-on marks =
  dark `#333333` ring with a small "⇄" tag; catch-up marks = amber/orange `#f59e0b` ring with a "→→" tag (NOT red: red `#ef4343`
  is only for trap cards). Keep the same two mark styles in Solution 1 and 2.
- West is LEFT, east is RIGHT in every pool picture. In the graph (Solution 1), position goes UP: bottom = west wall (0 m),
  top = east wall (75 m) — the narration says exactly this in `sol1-graph` L2, so show the axis labels then.
- No decimals spoken; on screen 37.5 s / 112.5 s appear only as small labels if at all (not needed).
- Pool pictures before the pause (`intro`, `question`, `asked`, `try1`) are schematic: no time axis, no zigzag graph,
  no meeting marks. Draw the swimmers at their START spots only (Ana at the west wall, Ben at the east wall). Nothing on
  screen before the pause may let a viewer count meetings.
- Stage above y ≈ 860; numbers/maths ≥ 48 px; `\dfrac` for fractions; captions ≤ 2 lines.

## The pool figure (intro → try1, reused small in variant)
A top-down lane, ~1400 × 220 px, light-blue fill `#e6f6ff`, wall bars at both ends labelled "West" (left) and "East" (right),
length tag `75 m` above. Ana = green dot with "Ana 3 m/s →" at the left wall; Ben = purple dot with "← Ben 5 m/s" at the right wall.
Small curved "turn" arrows at each wall (to show they bounce).

## intro (chapter "The question", 1 line)
- L1: the pool figure from frame 0 (centered, upper half), plus a red-outlined chip `6 head-on passes?` that gets a red ✗ on
  "trap". Shown: 6.

## question (5 lines) — poster fallback: ~1 s into L5 (full prompt + choices visible)
- L1: question card text (plain wording of the bank prompt) appears; pool figure moves up/shrinks; `75 m` pulses. Shown: 75.
- L2: speed tags pulse `3 m/s` (Ana), `5 m/s` (Ben); turn arrows at the walls wiggle. Shown: 3, 5.
- L3: Mark-sweep "first 2 minutes" and "same spot at the same moment". Shown: 2.
- L4: Mark-sweep "(Count passing in either direction.)"; Choices row A–E: 6, 7, 8, 9, 10. Shown: 6, 7, 8, 9, 10.
- L5 ("Hi, I'm Vantee."): nothing new.

## asked (1 line)
- L1: chip `2 min = 120 s`; two icons: "face to face" (two arrows pointing at each other ⇄) and "from behind" (two arrows same
  way →→, purple behind green). Shown: 2, 120.

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, question card + pool figure + choices visible.

## sol1-graph (chapter "Solution 1: draw the swim", 4 lines). Central object: the position–time GRAPH, drawn TO SCALE.
Plot area ~1500 × 560 px (e.g. x 230→1730, y 760 (0 m) → 200 (75 m)). x = time 0…120 s (ticks every 15 s, labels 0, 30, 60,
90, 120), y = position 0…75 m. Left of the y-axis: tiny vertical pool strip with "West" at the bottom, "East" at the top.
- L1: axes draw in; x label "time (s)", ticks. Shown: 0, 120.
- L2: y labels "West wall 0 m" (bottom) / "East wall 75 m" (top); arrow "↑ = swimming east". Shown: 0, 75 (axis labels only).
- L3: `75 \div 3 = 25` s (green). Ana's polyline draws itself: (0,0) → (25,75) → (50,0) → (75,75) → (100,0) → (120,60);
  wall-touch dots + labels at t = 25, 50, 75, 100 on the words. Shown: 75, 3, 25, 50, 75, 100.
  (She ends at 60 m at 120 s; draw the last segment to (120,60), no label needed.)
- L4: `75 \div 5 = 15` s (purple). Ben's polyline draws: (0,75) → (15,0) → (30,75) → (45,0) → (60,75) → (75,0) → (90,75) →
  (105,0) → (120,75). Small "every 15 s" tag. Shown: 75, 5, 15.
  Don't add a counter or crossing marks yet.

## sol1-count (6 lines). Crossings (time s, position m, kind) from verify.py, in order:
| # | t | pos | kind |
|---|---|---|---|
| 1 | 9.375 | 28.125 | head-on |
| 2 | 28.125 | 65.625 | head-on |
| 3 | 37.5 | 37.5 | catch-up (both going down = west) |
| 4 | 46.875 | 9.375 | head-on |
| 5 | 65.625 | 46.875 | head-on |
| 6 | 84.375 | 46.875 | head-on |
| 7 | 103.125 | 9.375 | head-on |
| 8 | 112.5 | 37.5 | catch-up (both going up = east) |
Each crossing gets a numbered ring (1, 2, 3 … only up to the crossing being talked about) in its kind's style.
- L1: a soft glow travels along both lines; tag "same spot = lines cross". No marks yet. No numbers.
- L2: ring **1** (head-on style) at (9.375, 28.125); small arrows on the two line pieces: green ↑, purple ↓. Shown: 1.
- L3: ring **2** head-on at (28.125, 65.625); then ring **3** catch-up style at (37.5, 37.5), with both pieces highlighted and
  two ↓ arrows. Shown: 2, 3.
- L4: mini pool strip beside ring 3: purple dot catching the green dot from behind, both heading west (←←). Tag "catch-up".
- L5: rings **4, 5, 6, 7** pop on the words (head-on) at the table positions; then ring **8** catch-up at (112.5, 37.5) with two ↑
  arrows on "both lines go up" — this last ring stays UNNUMBERED until L6. Shown: 4, 5, 6, 7.
- L6: the last ring gets its number 8; tally row `6 \text{ head-on} + 2 \text{ catch-ups} = 8` → answer chip **C 8** (success green, chime at line END).
  Shown: 6, 2, 8.

## sol2-loop (chapter "Solution 2: the loop trick", 4 lines). Central object: a LOOP TRACK (stadium shape).
Top straight = the trip east (pool positions 0 → 75 left to right), bottom straight = the trip west (75 → 0 right to left),
both straights the same x-range as a mini pool drawn above it, so a spot on the top and the spot right below it on the bottom
are the SAME pool spot (draw a faint vertical dashed tie between them when needed). End arcs are just the turn: give them
~zero track length (a dot passes an arc in 2–3 frames) so positions on the straights stay true. Direction arrows: clockwise
(top → right, bottom ← left). Loop coordinate u (0…150): u ≤ 75 → top at pool spot u; u > 75 → bottom at pool spot 150 − u.
- L1: the mini pool (top-down) "unfolds": the bottom copy flips down to make the loop's lower straight. Tag "loop track". No numbers.
- L2: labels "trip east →" on the top straight, "← trip west" on the bottom.
- L3: lap label `75 + 75 = 150` m around the loop; "no turning!" tag. Shown: 75, 75, 150.
- L4: Ana's green dot at the left end (u = 0), Ben's purple dot at the right end (u = 75); a purple-dashed arc along the BOTTOM
  straight from Ben to Ana labelled `½ lap = 75 m behind`. Shown: 75.

## sol2-catch (4 lines)
- L1: `5 - 3 = 2` m gained per second. Shown: 5, 3, 2.
- L2: `2 \times 120 = 240` m gained in all (keep this chip on screen to the end of the scene). Shown: 2, 120, 240.
- L3: animate both dots going clockwise (Ben faster) until Ben reaches Ana: amber catch-up ring at that spot (it
  is on the BOTTOM straight (both swimming west) at pool spot 37.5, halfway along); tag "gained 75". Then a
  "+150 = one more lap" tag. Shown: 75, 150.
- L4: number line "meters gained" 0 → 240 with ticks at **75** and **225** (`75 + 150 = 225`), both inside the 240 end-bar,
  green ✓ each; a faded tick at 375 OUTSIDE the bar is optional (no label until traps). Result chip `2 catch-ups`.
  Shown: 75, 150, 225, 240, 2.

## sol2-headon (8 lines)
- L1: on the loop, a green dot on the top straight and a purple dot on the bottom straight at the SAME pool spot, joined by the
  dashed vertical tie; tag "head-on = same pool spot, opposite sides". No numbers.
- L2: Ben's "mirror twin" appears: a hollow purple dot (dashed outline) reflected across the loop's middle line; it moves
  COUNTER-clockwise. At the start both Ben and his twin sit at the right end (the reflection of the end point is itself).
- L3: `3 + 5 = 8` m per second closing (Ana → , twin ← along the top straight toward each other). Shown: 3, 5, 8.
- L4: `8 \times 120 = 960` m closed in all (keep on screen). Shown: 8, 120, 960.
- L5: animate Ana meeting the twin once (ring, head-on style): "first: 75 m", then "+150 each lap". Shown: 75, 150.
- L6: number line "meters closed" 0 → 960 with ticks popping on the words: 75, 225, 375, 525, 675, 825, each green ✓.
  Shown: 75, 225, 375, 525, 675, 825.
- L7: a red-dashed tick at **975** just past the 960 end-bar, ✗; then tally `6 + 2 = 8` with a green check ("Eight again!").
  Shown: 975, 960, 6, 2, 8.
- L8: side note "pick this when the swim is long: no zigzags to draw". No numbers.

## traps (chapter "Common traps", 5 lines). One red-bordered card per choice, ✗ icon, the choice letter on the card.
- L1 card **A 6**: `6 \text{ head-on} + \cancel{2 \text{ catch-ups}}` — show the two missing catch-ups as greyed rings with
  "forgot!". (Do NOT write "= 6" next to a struck term; write the card's value as the card title "A 6".) Shown: 6, 2.
- L2 card **B 7**: "every catch-up needs a full lap?" with the gained-line 0 → 240 and one tick at 150 ("150 fits once").
  No strike-throughs and no extra tally (the red card border + ✗ says it's wrong). Shown: 7, 240, 150.
- L3 card **D 9**: "a catch-up every 75 m?" gained-line 0 → 240 with three evenly spaced UNLABELLED ticks (75 apart) and `3 \times 75 \le 240`.
  No strike-throughs, no extra tally. Shown: 9, 75, 3, 240.
- L4 card **E 10**: `975 \div 8 \approx 122` s, red ✗ (the card's small timeline ends at the 2-minute bar; no fresh `> 120`). Shown: 10, 975, 8, 122.
- L5 same card: `225 + 150 = 375` m gained, `375 \div 2 > 3` min, red ✗. Shown: 225, 150, 375, 2, 3 (as "3 min").

## variant (chapter "Your turn: a variant", 2 lines)
- L1: card "Your turn!" + a NEW mini pool tagged `60 m`, Ana `1 m/s →` at the west wall, Ben `← 5 m/s` at the east wall.
  Draw this pool schematic (not to scale against the main pool; start spots only). Shown: 60, 1, 5.
- L2: "opposite ends", "first minute", question text. No new numbers.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, variant card visible. No loop, no number lines, no answer.

## variant-answer (4 lines)
- L1: small loop with `60 + 60 = 120` m; `1 + 5 = 6` m/s closing. Shown: 60, 60, 120, 1, 5, 6.
- L2: `6 \times 60 = 360`; closed-line 0 → 360, ticks 60, 180, 300 (each "+120"), ✓; `3 head-on`. Shown: 6, 60, 360, 180, 300, 3.
- L3: `5 - 1 = 4` m/s gained; `4 \times 60 = 240`. Shown: 5, 1, 4, 60, 240.
- L4: gained-line 0 → 240, ticks 60, 180 ✓, red-dashed 300 ✗ outside; then `3 + 2 = 5` answer chip, success green (chime at line
  END). Shown: 60, 180, 300, 3, 2, 5.

## recap (chapter "Recap", 4 lines)
- L1: card: the pool unfolding into the loop (small), "loop = 2 lengths". No numbers needed beyond "2".
- L2: two rule rows: "head-on → speeds ADD" (⇄ icon), "catch-up → speeds SUBTRACT" (→→ icon).
- L3: row "start at opposite ends: 1st = 1 length, then + 1 lap each" (both kinds).
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Happy swimming!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice". Hook at 96 px: **"Only 6 meetings?"** with "6" in red `#ef4343`. Figure: the pool lane big, Ana's green dot at
the west wall (→ 3 m/s) and Ben's purple dot at the east wall (← 5 m/s), "75 m" tag, little turn arrows at both walls.
No graph, no crossing count, never 8, no captions, no choice row.

## meta.json (step 7)
- **title** (58 chars): `Six Meetings in the Pool? Look Again! | AMC 8 Rate Problem`
- **description**:
  ```
  Ana and Ben swim back and forth in a 75-meter pool at 3 and 5 meters per second. How many times do they meet in 2 minutes?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on rates and back-and-forth motion, solved with a position-time graph and the loop (unfolding) trick. (Level 5 of 5)
  Vantee draws the whole swim as a graph, then solves it again by turning the pool into a loop track.
  See every trap answer explained, then try a variant on your own.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `A pool is 75 m long. Ana starts at the west end (3 m/s), Ben at the east end (5 m/s), and each turns around at once at a wall. In the first 2 minutes, how many times are they at the same spot at the same moment, passing in either direction? (A) 6 (B) 7 (C) 8 (D) 9 (E) 10. Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_arithmetic_template:c2-157"`, `"created": "2026-11-18"`, `"posts": []`, no `status`.
