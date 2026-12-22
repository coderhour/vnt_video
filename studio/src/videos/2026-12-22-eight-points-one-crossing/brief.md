# Builder brief: 2026-12-22-eight-points-one-crossing

Question `amc_practice_amc10_counting_template:c3-015` (AMC 10, level 4). Answer **28 (choice C)**. Variant (6 points) answer **6**.
Choices on screen: A 20, B 24, C 28, D 32, E 36. Contract: `narration.json` (60 lines, `caption_digits: true`) + `verify.py` (runs, asserts every number below).
Hook pattern: **trap-first** (assigned; fits: 24 = forgetting the opposite-arcs case). Sign-off: "Now go try the variant again without me!".
Related, not duplicate: `2026-12-01-ten-points-chord-crossings` (expected number of crossings, linearity). Use a different look.

Title: "8 Points on a Circle, Exactly 1 Crossing | AMC 10 Counting" · **Thumb hook: "Think It's 24?"**
(pairs considered: "Pair 8 Points: Only One Chord Crossing" / "Just One X?"; "Think It's 24? Chords With One Crossing" / "Four Rooms?";
"4 Chords, 8 Points, Just One X" / "How Many Ways?"; "Exactly One Crossing Among 4 Chords" / "Only One X?". Chosen: it carries
"circle", "points", "crossing" for search, reads alone in 40 chars, and the trap-first thumb shares no word with it.)

## Global figure (one shared `Circle8` component)
- Circle centre (560, 430), radius 300, stroke #333 at 4 px. Keep everything above y ≈ 860.
- Point k (k = 1..8) at screen angle **-112.5° + 45°·(k-1)** (clockwise on screen; points 1 and 2 sit symmetric about the top,
  so chords 1–2, 8–3, 7–4, 6–5 are horizontal: needed for the ladder). Dots r = 14, small grey number labels outside at radius 350, ≥ 40 px.
- Chords: straight lines. X chords purple `#7b61ff` (6 px), other chords green `#0cc281` (6 px), forbidden/jumping chords red `#ef4343` dashed.
- Letters A, B, C, D (purple, ≥ 48 px) go next to X ends, outside the number labels (radius 400), only in sol1-x, sol1-rooms, sol2-uncross.
- Right panel (x 1000–1880) for rows / case cards; KaTeX ≥ 48 px.
- In none of our drawings do three chords meet at one point (checked); only the X crosses.

## Never show before
- 28 before `sol1-total` L0 (chime at the END of that line). 56 not before `sol2-count` L3. 14 not before `sol2-shapes` L0.
- Variant: 6 (answer) not before `variant-answer` L2. The thumb never shows 28.
- Case partials 16 / 8 / 4 only in their own case scenes (then on the total row).

## Scenes
**intro** (figure from frame 0): Circle8 with a sample one-crossing drawing (X = 1–7, 4–8 purple; green 2–3, 5–6). L0: big red "24?" chip
crossed out (✗) top-right. L1: X pulses (one crossing highlighted with a small glow at the crossing point).
**question**: question card (right panel) with prompt text; Circle8 left (dots only, numbers 1..8, chords fade out). L1: draw a sample 4-chord
pairing that has 2 crossings? NO: keep it neutral: draw 4 grey chords 1–2, 3–4, 5–6, 7–8 then fade. L3–L4: choice row A–E.
**asked**: L1: bullets "4 chords", "exactly 1 pair crosses" (the X in purple), "every other pair stays apart". L2: chip "points stay put: a turned
drawing is a new pairing" with a ghost copy rotated by 45° and "≠".
**try1**: pause card, `<Countdown seconds={5}>`, the question still visible.
**sol1-x**: L0: Circle8, X ends at points 1, 2, 5, 6 (A=1, B=2, C=5, D=6). L1: letters A B C D appear in order clockwise. L2: chords A–C (1–5) and
B–D (2–6) draw in purple; show briefly the two other pairings of A,B,C,D (A–B+C–D, A–D+B–C) as small faint thumbnails with "no cross" to back
"only one way".
**sol1-rooms**: same X. L0: shade the 4 rooms in 4 pale tints; highlight each room's arc (thick coloured arc). Arcs: A–B empty, B–C holds 3, 4,
C–D empty, D–A holds 7, 8. L1: red dashed chord 4–7 (room B–C to room D–A) with a red burst where it crosses the walls. L2: green chords 3–4 and 7–8
(each inside its room). L3: per arc a count badge "0", "2", "0", "2" and a row "each arc: 0, 2 or 4 points".
**sol1-cases**: three mini circles side by side (right panel or across stage), free points coloured orange-ish neutral (#333 filled), X ends purple:
(1) X at 5,6,7,8 / free 1–4 in one arc; (2) X at 1,4,7,8 / free 2,3 and 5,6 (arcs side by side); (3) X at 1,4,5,8 / free 2,3 and 6,7 (opposite).
L0 shows the labels "4 in one arc", "2 + 2 side by side", "2 + 2 opposite" appearing on L1.
**sol1-case1**: big Circle8: free points 1,2,3,4 (row), X = 5–7, 6–8. L0: slide a bracket over the row step by step dot to dot through all 8 starts
(ghosts + "×8" counter; never tween between dots). L1: draw X (5–7, 6–8). L2: pairing 1–2, 3–4 (green). L3: pairing 1–4, 2–3 (green) as a second
mini; L3 label "2 ways". L4: row "8 × 2 = 16".
**sol1-case2**: X at 1,4,7,8: chords 1–7 and 4–8; green 2–3, 5–6. L1: "1 way" badge on each pair. L2: step the pattern through 8 starts (counter ×8),
row "8 × 1 = 8".
**sol1-case3**: X at 1,4,5,8: chords 1–5 and 4–8 (both through the centre: fine, they are the only crossing); green 2–3, 6–7. L0: counter of 8 starts.
L1: rotate the whole drawing 180° smoothly (a rotation of the full picture is fine) and show it lands on itself (ghost outline matches).
L2: "start 1 = start 5" pairs listed (1,5) (2,6) (3,7) (4,8); row "8 ÷ 2 = 4".
**sol1-total**: row "16 + 8 + 4 = 28", Answer badge C on 28, chime at end of line.
**sol2-uncross**: case-2 drawing again: X 1–7 (A=1, C=7) and 4–8 (B=4, D=8), green 2–3, 5–6. L1: two results side by side:
left A–B + C–D = 1–4, 7–8; right A–D + B–C = 1–8, 4–7 (purple chords now uncrossed), green chords unchanged. L2: green check on both
("0 crossings"). L3: row "1 one-crossing drawing ← 2 no-crossing drawings" (arrows).
**sol2-shapes**: grid of all 14 no-crossing drawings (small circles, r ≈ 70), three labelled groups:
pinwheel 2 (1–2,3–4,5–6,7–8 and 2–3,4–5,6–7,8–1), ladder 4 (1–2,8–3,7–4,6–5 and its 3 spins by 45°), fork 8 (1–2,3–4,5–8,6–7 and its 7 spins).
L0: "14" appears with the grid. L1: each group gets its count chip 2 / 4 / 8 (show a spin arrow). L2: in a big fork (1–2, 3–4, 5–8, 6–7),
highlight a facing pair 1–2 & 3–4 (both border the middle room, tint it). L3: cross them: 1–2 & 3–4 become 1–3 & 2–4 (purple X), other chords
stay green; label "exactly 1 crossing".
**sol2-count**: L0: big pinwheel, 6 pair-arcs (link lines between chord midpoints) counting 1..6 across the middle. L1: big ladder (horizontal rungs
1–2, 8–3, 7–4, 6–5), 3 links between neighbouring rungs. L2: big fork: 3 links around the middle room (1–2, 3–4, 5–8) + 1 at the tip (5–8 & 6–7).
L3: row "2×6 + 4×3 + 8×4 = 56". L4: row "56 ÷ 2 = 28 ✓". L5: tip chip "pick this when the no-crossing drawings are easy to list".
**traps**: red-edged cards, one per choice:
A: "8×1 + 8 + 4 = 20" (L0), then L1 the 2 pairings of a row of 4 → "8×2 = 16". B: "16 + 8 = 24 (no opposite case)". D: "16 + 8 + 8 = 32"
with the half-turn mini. E: "16 + 16 + 4 = 36 (side-by-side counted twice)".
**variant**: Circle6 (6 points, k at angle -120° + 60°(k-1), same radius), question card.
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-answer**: L0: X at 3,4,5,6 (chords 3–5, 4–6), free 1, 2 side by side. L1: step the free pair through 6 starts (×6), chord 1–2 green "1 way".
L2: answer badge "6". L3: row "5 no-crossing drawings, 12 facing pairs, 12 ÷ 2 = 6" (facing counts 3, 3, 2, 2, 2).
**recap**: Circle8 with the X and its 4 tinted rooms; key sentence card. Last line: `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook **"Think It's 24?"** at 96 px with "24" in red. Figure: big Circle8 (8 dots), one purple X (1–7, 4–8) with a glow at the
crossing, and two grey dashed chords with a "?" (2–3, 5–6). No 28, no choice row, no captions.
