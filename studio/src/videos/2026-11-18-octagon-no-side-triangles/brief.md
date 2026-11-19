# Builder brief: 2026-11-18-octagon-no-side-triangles

Question `amc_practice_amc8_counting_template:c1-555`. Answer **B = 16**. Variant answer **50**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). `captions` in narration.json overrides the caption text
for number-heavy lines (digits on screen); use them.

Choices (letters fixed): A 8, B 16, C 24, D 32, E 48.
Hook pattern: real-world setup (eight kids at an octagon's corners holding a rope triangle; "no two neighbors" =
"shares no side"). The bank has no figure; draw the octagon yourself (below).

Different from `2026-11-18-hexagon-midpoint-triangles` (same batch, also triangles on polygon points): that one is about
straight-line "flat" groups on a hexagon with 12 dots. Here the frame is the KIDS + ROPE story, there are no midpoints,
nothing is collinear, and the color story is "neighbor pairs" (red side-by-side links), not flat lines. Keep that
look distinct: kid tokens, a rope (warm tan/brown `#b07a3c`, slightly thick, rounded joins), no plain grey dots.

## Global rules
- Never show 16 before `sol1` L9. Never show 50 before `variant-answer` L3. No running counter that sweeps through choice
  values (8, 16, 24, 32, 48). `sol1` L8 shows 48 as an intermediate (8 × 6 = 48) — that's said, so it's fine, but
  don't style it like an answer badge.
- Off-scale: not needed. Nothing can be measured for the answer (pure adjacency count). Drawing it REGULAR is fine.
- Kid tokens: a filled circle r ≈ 34 with the kid's number (1–8) inside in white, 48 px Nunito bold. Default fill
  `#7b61ff` (purple). Optional tiny "head" bump is fine, keep it simple. The numbers ARE on screen from `sol1` L0 on
  (before that, plain tokens without numbers, or numbers already shown: either is fine, they are said in `sol1` L0).
- Rope triangle = 3 segments between kid centers in rope color, width 8, light fill `#0cc281` at 15 %.
  A "bad" rope segment that runs along an octagon side = red `#ef4343`, with a small ✗.
- Neighbor link (two kids side by side) = short red arc/bar along that octagon side.
- Green check `#21c45d` for valid triangles; red `#ef4343` for traps.
- Stage above y ≈ 860; math ≥ 48 px; `\dfrac` for any fraction; rows must end before x ≈ 1880.

## Figure (left half; right half = math panel)
Regular octagon, center (600, 450), R = 300, kid 1 at the top, numbering clockwise on screen (y down):
1 (600, 150), 2 (812.1, 237.9), 3 (900, 450), 4 (812.1, 662.1), 5 (600, 750), 6 (387.9, 662.1), 7 (300, 450), 8 (387.9, 237.9).
Octagon outline stroke 4 px `#333`. Scale the same coordinates for mini versions (trap cards, Thumb).
Variant: regular 10-gon, center (600, 450), R = 300, kid 1 at top, clockwise:
1 (600, 150), 2 (776.3, 207.3), 3 (885.3, 357.3), 4 (885.3, 542.7), 5 (776.3, 692.7), 6 (600, 750), 7 (423.7, 692.7),
8 (314.7, 542.7), 9 (314.7, 357.3), 10 (423.7, 207.3).

## intro (1 line, chapter "The question" at 0:00) — figure on screen from frame 0
- L0: octagon with 8 kid tokens, big. On "Three hold a rope triangle" a rope triangle draws between kids 1, 4, 6.
  On "no two are neighbors" the 8 neighbor links (octagon sides) flash red once, none touched by the rope; check. Numbers: 8 (optional chip "8 kids"), 3 (optional). Nothing else.

## question (3 lines) — full question card up by ~8 s
- Right panel card "Question": "How many triangles with vertices among the 8 vertices of a convex octagon share no side
  with the octagon?"
- L0: the 8 corners pulse; small tag "convex: no corner dents inward" (optionally a tiny dented octagon icon with ✗).
  Numbers: 8.
- L1: Mark-sweep "share no side". Numbers: 8.
- L2: choices row A–E: 8, 16, 24, 32, 48 (all visible by poster time). Numbers: 8, 16, 24, 32, 48.

## asked (3 lines)
- L0: `"Hi, I'm Vantee."` (shared name clip). Keep question card.
- L1: rope triangle 1–2–5: the 1–2 segment lies ON the octagon side, turns red; tag "neighbors → shares a side".
  No numbers.
- L2: rope triangle 1–4–6 with a check; goal tag "3 corners, no two side by side". Number: 3 (2 in "no two" optional).

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, question card + choices + octagon visible.

## sol1 — chapter "Solution 1: start with one kid" (10 lines)
- L0: number badges 1–8 appear on the kids (if not already); kid 1 gets a gold ring. Numbers: 1, 8.
- L1: kids 2 and 8 grey out with ✗ ("neighbors"); kids 3, 4, 5, 6, 7 glow. Numbers: 1, 2, 8, 3, 7.
- L2: the five kids 3–7 slide out (copies) into a straight ROW on the right panel: 3 4 5 6 7, with a tag "need 2, not
  neighbors". Numbers: 5 (chip "5 kids"), 2.
- L3: list column on the right, items appear as said: "3 & 5", "3 & 6", "3 & 7"; each one flashes its rope triangle
  (1 with that pair) on the octagon. Numbers: 3, 5, 3, 6, 3, 7.
- L4: "4 & 6", "4 & 7", "5 & 7" join the list; chip "6 pairs". Numbers: 4, 6, 4, 7, 5, 7, 6.
- L5: row `\dfrac{5 \times 4}{2} = 10` "pairs". Numbers: 5, 4, 2, 10.
- L6: in the row of five, the 4 gaps light red (3–4, 4–5, 5–6, 6–7) "neighbor pairs"; row `10 - 4 = 6`.
  Numbers: 5, 4, 10, 4, 6.
- L7: chip "kid 1: 6 triangles"; then every kid gets a small "6" tag one by one (fast). Numbers: 1, 6, 2 (optional), 6.
- L8: row `8 \times 6 = 48` (plain, not a badge); then one triangle (1–4–6) with its three kids each flashing, tag
  "counted 3 times". Numbers: 8, 6, 48, 3, 3.
- L9: row `\dfrac{48}{3} = 16`; answer badge **16**, choice B green; chime at the END of the line. Numbers: 48, 3, 16.

## sol2 — chapter "Solution 2: count all, sort the bad ones" (10 lines)
Right panel: rows, then a 3-row sort table "sides used | how many".
- L0: plan card "all triangles − bad ones (use a side)". No numbers.
- L1: row `8 \times 7 \times 6 = 336`. Numbers: 3, 8, 7, 6, 336.
- L2: row `3 \times 2 \times 1 = 6`, then `\dfrac{336}{6} = 56` "triangles". Numbers: 6, 3, 2, 1, 6, 56.
- L3: empty table with rows "2 sides", "1 side", "3 sides". No numbers besides those labels.
- L4: three kids in a row (e.g. 8–1–2) rope triangle; two red sides along the octagon; middle kid 1 ringed; then the
  ring hops kid to kid (1 → 2 → … → 8, stepping, not tweening) with ×8; cell "8". Numbers: 2, 8, 8.
- L5: side 1–2 highlighted red; chip "8 sides"; kids 1, 2 (ends) and 8, 3 (outside neighbors) get ✗. Numbers: 8.
- L6: remaining kids 4, 5, 6, 7 glow; row `8 - 4 = 4`, then `8 \times 4 = 32`; cell "32". Numbers: 4, 8, 4, 4, 8, 4, 32.
- L7: cell "3 sides: 0" with tag "3 neighbors in a ring of 8? impossible". Numbers: 3 (and 0 in the cell; it is implied
  by "can't happen" — OK to show "0" or "—"; prefer "—" so shown == said).
- L8: row `56 - 8 - 32 = 16` with a green check. Numbers: 56, 8, 32, 16.
- L9: tag "bad cases sort into neat groups". No numbers.

## traps — chapter "Common traps" (7 lines)
Trap cards with red border + ✗, choice letter + value big; mini octagon on the A card.
- L0: card D **32**: "exactly 1 side" with a mini one-side triangle. Numbers: 32.
- L1: card C **24**: row `56 - 32 = 24` "forgot the 2-side ones". Numbers: 24, 32, 56, 32.
- L2: card E **48**: row `56 - 8 = 48`; second small row `8 \times 6 = 48` "no ÷ 3". Numbers: 48, 56, 8, 3.
- L3: card A **8**: mini octagon, side 1–2 red with the 6 other kids ringed; small row `8 - 2 = 6`. Numbers: 8, 6.
- L4: rows `8 \times 6 = 48`, `56 - 48 = 8`; then triangle 8–1–2 flashes on BOTH its red sides, tag "taken away twice".
  Numbers: 8, 6, 48, 56, 48, 8.
- L5: rows `48 - 8 = 40` "bad", `56 - 40 = 16` (green). Numbers: 8, 40, 56, 40, 16.
- L6: habit card "Taking away cases? Sort them so none goes twice." No numbers.

## variant — chapter "Your turn: ten kids" (2 lines)
- L0: switch to the 10-gon with 10 kid tokens numbered 1–10. Chip "10 kids". Numbers: 10.
- L1: prompt card "10 kids at the corners of a convex 10-sided shape. How many rope triangles have no two kids as
  neighbors?" Numbers: 10 (2 in "no two"). No answer, no hints drawn.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card + 10-gon visible. No choices.

## variant-answer (7 lines)
- L0: kid 1 gold ring; kids 2 and 10 ✗; kids 3–9 glow. Numbers: 1, 2, 10, 3, 9.
- L1: copies slide into a row of 7 (3 … 9); row `\dfrac{7 \times 6}{2} = 21` "pairs". Numbers: 7, 6, 2, 21.
- L2: the 6 gaps in the row light red; row `21 - 6 = 15`. Numbers: 7, 6, 21, 6, 15.
- L3: row `\dfrac{10 \times 15}{3} = 50`; answer badge **50**; chime at the END of the line. Numbers: 10, 15, 3, 50.
- L4: check rows: `\dfrac{10 \times 9 \times 8}{6} = 120`. Numbers: 10, 9, 8, 6, 120.
- L5: `10` "two-side"; `10 \times (10 - 4) = 60` "one-side". Numbers: 10, 10, 10, 4, 6, 60.
- L6: `120 - 10 - 60 = 50` with a green check. Numbers: 120, 10, 60, 50.

## recap — chapter "Recap" (3 lines)
- L0: rule card "no side shared = no two corners are neighbors" with the 1–4–6 rope on a mini octagon. No numbers.
- L1: two method rows: "triangles at one corner × corners ÷ 3" (small: `6 × 8 ÷ 3 = 16`) and "all − bad ones, sorted by
  sides used" (small: `56 − 8 − 32 = 16`). Numbers: 3 (the small reminders are fine as on-screen extras; or omit).
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Test it with friends!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
Chip "AMC 8 Practice". Hook at 96 px, two lines: **"No two"** / **"neighbors?"** (the "?" in red `#ef4343`).
Figure on the right ~55 %: the octagon with 8 big purple kid tokens (numbers optional), one valid rope triangle (1–4–6,
green check) and one bad rope triangle ghosted (with its side-along-the-octagon segment red + ✗). No count, no answer,
no choices.

## meta.json text
- title (55 chars): `Rope Triangles With No Two Neighbors? | AMC 8 Counting`
- description (then a blank line and the chapter lines from tts.py):
  ```
  Eight kids stand at the corners of an octagon. How many rope triangles can three of them hold so that no rope runs along a side?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting triangles from the corners of an octagon that share no side with it, solved two ways: counting from one corner and dividing by three, and counting all triangles and subtracting the ones that use one or two sides. (Level 5 of 5)
  We list the pairs from one corner, then check by sorting the bad triangles so none is taken away twice.
  Then try the variant with ten kids!
  ```
- pinned_comment:
  `How many triangles with vertices among the 8 vertices of a convex octagon share no side with the octagon? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-555`, posts `[]`.
