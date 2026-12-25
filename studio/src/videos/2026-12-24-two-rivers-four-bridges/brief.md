# Builder brief: 2026-12-24-two-rivers-four-bridges

AMC 10-style, level 4, `amc_practice_amc10_mixed_template:c2-035`. **Answer C = 86.** Choices A 32, B 54, C 86, D 120, E 924.
Hook pattern: real-world setup. Sign-off: "Happy solving!". Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.
Re-run `verify.py` after any reword (it checks the maths, ≤ 60 lines and ≤ 100 characters per line).

## Figure (one component for the whole video)
Dots (x, y), 0 ≤ x, y ≤ 6, y UP, equal unit on both axes (about 100 px), axis numbers 0–6 on both axes (≥ 36 px; key coordinates ≥ 48 px).
Start (0,0) green, finish (6,6) violet.
- **River 1** (blue, horizontal): the strip strictly between y = 2 and y = 3 (draw it y 2.15 to 2.85) across the whole width.
- **River 2** (blue, vertical): the strip strictly between x = 3 and x = 4 (draw it x 3.15 to 3.85) over the whole height. They cross in the cell (3–4, 2–3); same colour, one merged shape.
- **Dots are never in the water**: y = 2, y = 3, x = 3, x = 4 are the banks.
- Grey unit streets join neighbouring dots inside a block. Across water draw NO street, only the four bridges (brown/orange, thick):
  up at x = 1: (1,2)–(1,3); up at x = 5: (5,2)–(5,3); right at y = 1: (3,1)–(4,1); right at y = 4: (3,4)–(4,4).
- Blocks: bottom-left x 0–3, y 0–2; top-left x 0–3, y 3–6; bottom-right x 4–6, y 0–2; top-right x 4–6, y 3–6.
- Route colours everywhere: route 1 (up first) = green, route 2 (right first) = violet.
- Any moving walker goes dot to dot along streets and bridges only, right or up, never through water.
- Name bridges on screen by "x = 1", "x = 5", "y = 1", "y = 4" (not letters: A–E are the choices).

## Never show early
- Two-route colouring, block shading: not before `sol1-blocks`. No path counts on the figure before `sol1-first`.
- 54 not before `sol1-first` line 7; 32 not before `sol1-second` line 4; 86 not before `sol1-second` line 6 (only as an unmarked choice in the choice row). In `sol2-fill`, (6,6) shows "?" until line 5.
- Variant: 24, 12, 36 only in `variant-sol`, each on its own line. No green choice mark before the reveal.
- Pause cards show no routes, shading or numbers.

## Scenes (L1 = first line)
**intro**: the full figure from frame 0 (rivers and bridges in place). L1 bridges pulse one after another. L2 walker takes 2–3 steps from (0,0) and stops at (1,1); "?" near the finish. No totals.

**question**: figure left, question card right with the full prompt from L1; choice row A–E below the card from L1.
L1 (0,0) and (6,6) pulse with labels. L2 "→ 1 unit" and "↑ 1 unit" arrows. L3 river 1 highlights with "y = 2" and "y = 3". L4 bridges x = 1, x = 5 light up. L5 river 2 with "x = 3" and "x = 4". L6 bridges y = 1, y = 4 light up. L7 "How many paths?" marked in the card.

**asked**: L1 small name moment, no wordmark. L2 four bridges glow; two sample blocked steps, (2,2)→(2,3) and (3,2)→(4,2), each a dashed red stub with ✕. L3 ghost arrows left and down crossed out; "each river: crossed exactly once".

**try1**: `<Countdown seconds={5}>`, plain figure, question and choices visible.

**sol1-blocks**: L1 tint the four blocks. L2 bottom-left "START", top-right "FINISH". L3 top-left and bottom-right pulse in turn. L4 two broad arrows: green START → top-left → FINISH, violet START → bottom-right → FINISH; "2 routes".

**sol1-forced**: L1 only x = 1 lights green; x = 5 greyed with note "x = 5 is past river 2". L2 walker crosses to (1,3); y = 1 bridge fades with ✕, a dashed level line at y = 3. L3 y = 4 lights green. L4 reset; y = 1 lights violet, y = 4 greyed with note "y = 4 is past river 1". L5 walker at (4,1); x = 1 gets ✕, then x = 5 lights violet.
Right panel ends with two rows: "Route 1: x = 1, then y = 4", "Route 2: y = 1, then x = 5".

**sol1-first**: green only. Shade each piece's rectangle: (0,0)–(1,2), (1,3)–(3,4), (4,4)–(6,6).
L1 the three rectangles outline, two bridges between them. L2 first rectangle, "1 right, 2 ups". L3 the words "→↑↑, ↑→↑, ↑↑→" pop one by one, then "3". L4 "2 rights, 1 up", words "↑→→, →↑→, →→↑", "3". L5 "2 rights, 2 ups", six words "→→↑↑, →↑→↑, →↑↑→, ↑→→↑, ↑→↑→, ↑↑→→", "6". L6 product row "3 × 3 × 6" with pieces labelled first / middle / last. L7 "= 54" (chime not needed).

**sol1-second**: violet. Rectangles (0,0)–(3,1), (4,1)–(5,2), (5,3)–(6,6). Keep "Route 1: 54" parked in the panel.
L1 "3 rights, 1 up", "4". Show the four words ("↑→→→, →↑→→, →→↑→, →→→↑"). L2 "→↑, ↑→", "2". L3 "1 right, 3 ups", "→↑↑↑, ↑→↑↑, ↑↑→↑, ↑↑↑→", "4". L4 "4 × 2 × 4 = 32". L5 both routes drawn together, "+" between 54 and 32. L6 "54 + 32 = 86", `Answer` badge "C · 86", chime at line end (the strong beat).

**sol2-rule**: fresh figure. L1 "1" on the start dot. L2 mini example at (1,1): arrows from (0,1) = 1 and (1,0) = 1, "1 + 1 = 2". L3 blocked step (2,2)→(2,3) shows "+0", bridge (1,2)→(1,3) shows an open arrow.

**sol2-fill**: numbers on dots, all from verify.py. Rows by y, x = 0…6:
| y | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 6 | 0 | 3 | 12 | 30 | 9 | 35 | **86** |
| 5 | 0 | 3 | 9 | 18 | 9 | 26 | 51 |
| 4 | 0 | 3 | 6 | 9 | 9 | 17 | 25 |
| 3 | 0 | 3 | 3 | 3 | 0 | 8 | 8 |
| 2 | 1 | 3 | 6 | 10 | 4 | 8 | 12 |
| 1 | 1 | 2 | 3 | 4 | 4 | 4 | 4 |
| 0 | 1 | 1 | 1 | 1 | 0 | 0 | 0 |
Fill in the order of anti-diagonals within the block being discussed. L1 bottom-left block; ring (1,2) = 3 and (3,1) = 4. L2 the 3 crosses at x = 1; fill top-left; ring (3,4) = 9. Dots past it, (0–3, 5–6), are dead ends: show their numbers faint. L3 the 4 crosses at y = 1; fill bottom-right; ring (5,2) = 8. L4 9 crosses to (4,4), 8 crosses to (5,3); fill top-right except (6,6) = "?". L5 arrows from (5,6) = 35 and (6,5) = 51, "35 + 51 = 86", chime at line end. (On screen 51 is BELOW the finish and 35 is on its LEFT.) L6 two small cards: "blocks: few bridges" / "dot by dot: many bridges".

**traps**: four red cards, one per line, mini figure beside each.
L1 B: "3 × 3 × 6 = 54", green route only, violet greyed "missing". L2 A: "4 × 2 × 4 = 32", violet only. L3 E: grid with no rivers, "\binom{12}{6} = 924". L4 D: "120" with ✕ next to "54 + 32 = 86, no third route". The bank gives no source for 120: do not invent one on screen.

**variant**: NEW figure, dots 0–5. River 1 between y = 1 and y = 2, bridges (1,1)–(1,2) and (4,1)–(4,2). River 2 between x = 2 and x = 3, bridges (2,1)–(3,1) and (2,3)–(3,3). L1 start (0,0) and finish (5,5). L2 river 1 and its bridges light. L3 river 2 and its bridges light. Card text: the full variant question.
**try2**: `<Countdown seconds={5}>`, variant figure and card visible.
**variant-sol**: L1 green rectangles (0,0)–(1,1), (1,2)–(2,3), (3,3)–(5,5), "2 × 2 × 6 = 24". L2 violet (0,0)–(2,1), (3,1)–(4,1) (a single street, "1 way"), (4,2)–(5,5), "3 × 1 × 4 = 12". L3 "24 + 12 = 36", chime at line end.

**recap**: L1 main figure cut at the bridges, "split at the forced crossings". L2 "along a route: ×" and "separate routes: +", with "3 × 3 × 6 + 4 × 2 × 4 = 86". L3 `<SignOff text="Happy solving!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook, two lines at 96 px: "Not" / "924!" with 924 in red. Figure big on the right: blue river cross, four orange bridges, start and finish dots, street grid. No axis numbers, no routes, no other numbers.

## Title + thumb pairs considered
1. "2 Rivers, 4 Bridges: Count the Paths | AMC 10 Counting" + "Not 924!" (chosen: concrete numbers and a picture you can see; the thumb adds the trap, no shared words)
2. "Cross 2 Rivers by 4 Bridges | AMC 10 Grid Paths" + "Which Way First?" (runner-up: no counting promise, softer thumb)
3. "924 Paths Until the Rivers Come | AMC 10 Counting" + "Only 4 Bridges" (close to a sibling's 924 title)
4. "Only 4 Bridges: How Many Walks? | AMC 10 Counting" + "Mind the Water!" (thumb carries no maths)
5. "Grid Paths With Two Rivers | AMC 10 Counting" + "54? Nope!" (flat title)
