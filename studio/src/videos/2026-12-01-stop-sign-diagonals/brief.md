# Build brief: 2026-12-01-stop-sign-diagonals

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-554` (difficulty 5). Answer **8** (choice B,
index 1). Variant (regular decagon, diagonals parallel to at least one side) answer **15**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many diagonals of a regular octagon are parallel to at least one side
of the octagon?" Choices (in this order): A 4, B 8, C 12, D 16, E 20. The bank has no figure: draw your own.

Hook pattern: **real-world setup** (a person + a stop sign, then the question). No size claim, no choice ruled out, no
method named. The intro must be ONE line; the stop-sign figure is on screen from frame 0.

## Global rules
- **Full question card AND the choice row (A–E) on screen by ~8 s** (by question L3–L4 at the latest; L4 reads the choices).
- Never show 8 as a result, a ✓ on chip B, "4 × 2", a "two per direction" tally, or a highlighted level diagonal before
  sol1-level L5. Never show "= 8" before sol1-spin L6 ("Eight!"). Pre-pause scenes (intro, question, asked, try1) show
  NO highlighted or colored diagonals at all, no heights/pairs, no "short/middle/long" labels.
- Never show 15, "5 × 3", or any highlighted decagon diagonal before variant-answer. The variant and try2 cards show only
  the decagon + its question (no choices).
- Shown == said: the numbers on screen per line are the numbers spoken on that line (listed per line below).
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Never write chained equations (`8 × 2 = 16 ÷ 2 = 8` is false: two rows).
  Use `1/2` or `\dfrac`, never `\tfrac`.
- Answer reveals (sol1-spin L6, sol2 L8, variant-answer L5): the strong motion beat + chime at the END of the line.
- Trap cards use error red `#ef4343`; correct/good diagonals success green `#21c45d`; "tilted" (not parallel)
  diagonals grey `#9aa0a6`; level/highlight accents primary `#0cc281`; secondary `#7b61ff` for the "heights" guides.
- No corner letters anywhere (the puzzle has none, and A–E are the choice letters).

## Figure: the octagon (exact, regular, flat top)
Regular octagon, centre (960, 470), circumradius R = 300, corner k at math angle 112.5° + 45°·k (y up), i.e. screen:
```
0 (845.2, 192.8)  top-left        7 (1074.8, 192.8) top-right
1 (682.8, 355.2)                  6 (1237.2, 355.2)
2 (682.8, 584.8)                  5 (1237.2, 584.8)
3 (845.2, 747.2)  bottom-left     4 (1074.8, 747.2) bottom-right
```
Draw it with a helper `octagon(cx, cy, R, rot)` (rotation in degrees) so it can be reused small/large and rotated by 45°
in sol1-spin. It must be EXACTLY regular (no lengths are labelled, so there is no off-scale concern; but a non-regular
octagon would make wrong lines look parallel). Corners as small dots (r ≈ 7).
Diagonal kinds (k, j = corner indices): **short** = skip one corner (|k−j| = 2 or 6), 8 of them; **middle** = skip two
corners (|k−j| = 3 or 5), 8 of them — these are THE parallel ones: (0,3) (0,5) (1,4) (1,6) (2,5) (2,7) (3,6) (4,7);
**long** = straight through the centre (|k−j| = 4), 4 of them. Level diagonals with the flat top: (1,6) at y 355.2 and
(2,5) at y 584.8. Short and long diagonals point 22.5° off every side direction (verify.py checks it).
Stop-sign look (intro, thumb): fill `#d93a3a`-ish red with a white inner rim; for the maths scenes use a light fill
(pale grey `#f4f5f7`, dark outline `#333`, 6 px) so diagonals read clearly.

Decagon (variant): centre (960, 470), R = 300, corner k at 108° + 36°·k:
```
0 (867.3, 184.7)   9 (1052.7, 184.7)    top side 0–9
1 (717.3, 293.7)   8 (1202.7, 293.7)
2 (660.0, 470.0)   7 (1260.0, 470.0)    level long diagonal 2–7 through the centre
3 (717.3, 646.3)   6 (1202.7, 646.3)
4 (867.3, 755.3)   5 (1052.7, 755.3)    bottom side 4–5
```

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the red stop-sign octagon, big, centre stage (no "STOP" text needed; if used, keep it small/white). A pencil
cursor draws all 20 diagonals one after another, quickly (thin white lines, ~1.5 s total), then a "?" pill next to the top
side on "parallel to a side". No numbers.

### question, 4 lines
Octagon shrinks to the left half (centre ≈ (560, 470), R ≈ 240), switches to the light maths style with all 20
diagonals thin grey; the question card fills the right half by L1 ("Hi, I'm Vantee.") so the full prompt is visible by ~5 s.
- L2: highlight "regular octagon" in the card; tick marks on all 8 sides (equal sides). Numbers: 8, 8.
- L3: highlight "parallel to at least one side". No numbers.
- L4: the five choice chips A 4, B 8, C 12, D 16, E 20 pop in, one per value as spoken. Numbers: 4, 8, 12, 16, 20.

### asked, 2 lines
- L1: on the octagon, flash one side (corners 0–7) labelled "side", then one diagonal (0–3 is fine to use here only in
  neutral dark grey, NOT green; better use a short one, 0–2) labelled "diagonal". No numbers.
- L2: a mini "train tracks" icon (two parallel rails); a note "one side is enough". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row + plain octagon (diagonals faint grey), calm.

### sol1-level (chapter "Solution 1: sort by direction"), 5 lines
Octagon big, centre (760, 470), R = 300 (same angles; shift x by −200). Right panel for notes.
- L1: everything off but the outline; the top side (0–7) glows `#0cc281` with a "flat on top" tag. No numbers.
- L2: dashed horizontal "height" guides (purple, thin) through the top side; note "level = both ends at the same height".
  No numbers.
- L3: a vertical dashed mirror line through the centre; corners light up in left/right pairs (0↔7, 1↔6, 2↔5, 3↔4), each
  pair joined by its dashed horizontal guide. No numbers.
- L4: labels "4 heights" and "4 pairs" in the panel. Then the top pair's segment (0–7) and the bottom pair's (3–4) turn
  into bold sides with tags "top side" / "bottom side". Numbers: 4, 4.
- L5: the two middle pairs draw their segments: diagonals 1–6 and 2–5 in green, bold (motion beat). Panel: "2 level
  diagonals ∥ top side ∥ bottom side". Numbers: 2, 2.
- L6: the other diagonals flash in grey and visibly tilt (e.g. draw 0–2, 1–3 grey with a small "tilted" tag). No numbers.

### sol1-spin, 6 lines
- L1: the octagon (outline + the two green level diagonals) turns an eighth of a turn COUNTERCLOCKWISE on screen about
  its centre (SVG `rotate(-45 cx cy)`), so the side that was upper-right, 6–7, lands flat on top. Each later turn in L3
  is another `-45`. After the turn, redraw the dashed level guides. No numbers (the phrase "an eighth
  of a turn" is shown as a small "1/8 turn ↻" arrow — that's the only number-ish label; captions read "an eighth").
- L2: two NEW diagonals become level and turn green (in original labels they are 0–5 and 4–7... use the set parallel to
  side 6–7: diagonals (0,5) and (1,4)); the old pair stays green but thinner. Numbers: 2.
- L3: two more quick eighth-turns, each lighting up its pair: side 5–6 → (0,3), (4,7); side 4–5 → (2,7), (3,6). A tag
  "opposite sides point the same way" with the top and bottom sides both glowing; panel row "4 directions". Numbers: 4.
- L4: rotate back to flat top. All 8 green diagonals shown, colored by direction group in 4 shades (or green with
  4 small direction arrows); panel row `4 × 2` (no result yet). Note "each line points one way → no double count".
  Numbers: 4, 2.
- L5: lead-in, nothing new.
- L6: row `4 × 2 = 8`, big "8"; chip B turns green with ✓ (strong beat + chime at line end). Numbers: 8.

### sol2 (chapter "Solution 2: count from one corner"), 9 lines
Fresh octagon at (760, 470), R = 300, light style.
- L1: corner 0 glows; its two neighbour sides (0–1, 0–7) dim; the five diagonals fan out from corner 0 one by one,
  thin grey. Row "skip 2 neighbors → 5 diagonals". Numbers: 2, 5.
- L2: color by kind: 0–2 and 0–6 grey "short" ("skip 1"), 0–3 and 0–5 "middle" ("skip 2", purple for now), 0–4 "long"
  ("through the middle"). Numbers: 2, 1, 2, 2 (tags "×2 skip 1", "×2 skip 2", "×1 straight across").
- L3: isolate diagonal 0–3 with side 1–2: fill the trapezoid 0-1-2-3 pale, draw its dashed mirror line (through the
  centre and the midpoint of side 1–2). Numbers: 2.
- L4: right-angle marks where the mirror line crosses side 1–2 and diagonal 0–3; both turn green; tag "⊥ same fold →
  parallel" (aha beat). No numbers.
- L5: 0–2, 0–6, 0–4 turn grey with "tilted" tags. No numbers.
- L6: panel row "2 per corner"; then all 8 corners pulse and the row `8 × 2 = 16`. Numbers: 2, 8, 2, 16.
- L7: one green diagonal with both ends glowing, "counted from both ends"; row `16 ÷ 2` (no result yet). Numbers: 16, 2
  ("halved" → show "÷ 2").
- L8: row `16 ÷ 2 = 8` (own row, not chained), green "8" (beat + chime at line end). Numbers: 8.
- L9: "When to use it" pill: "all corners alike → count from one, then fix the double count". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter + value; the octagon miniature (R ≈ 170) beside each card.
- L1–L2 (A, 4): the 4 long diagonals drawn red through the centre. L2: each gets a small "tilted" tag next to a side
  direction arrow; card struck. Numbers L1: 4. L2: 4.
- L3 (D, 16): row `8 × 2 = 16` with both ends of one diagonal glowing, then the fix row `16 ÷ 2 = 8` in green
  (separate row). Numbers: 16, 2.
- L4–L5 (E, 20): all 20 diagonals drawn; rows `8 × 5 = 40` and `40 ÷ 2 = 20` (two rows). L5: short + long fade to grey
  ("tilted"), only the 8 middle ones stay green. Numbers L4: 20, 8, 5, 40, 20. L5: none.
- L6–L7 (C, 12): wording is "That's what you'd get if you added…" (not a bank note, so not stated as fact). L6: the 8 short
  + 4 long diagonals drawn red. L7: row `8 + 4 = 12`; tag "none of these is parallel to a side"; card struck.
  Numbers L6: 12. L7: 8, 4, 12.

### variant (chapter "Your turn: a regular decagon"), 2 lines
Regular decagon (coordinates above), light style, NO diagonals drawn. L1: tick marks on the 10 sides. Numbers: 10, 10.
L2: question text "How many diagonals are parallel to at least one side?". No numbers, no choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Decagon: the answer"), 6 lines
- L1: top side 0–9 glows; vertical mirror line; five dashed level guides, pairs 0↔9, 1↔8, 2↔7, 3↔6, 4↔5; labels
  "10 corners", "5 pairs". Numbers: 10, 5.
- L2: top (0–9) and bottom (4–5) tagged "sides"; diagonals 1–8, 2–7, 3–6 turn green; 2–7 gets a "through the centre"
  tag. Numbers: 3.
- L3: row "10 sides → 5 directions" (show the 5 side directions as small arrows). Numbers: 10, 5.
- L4: row `5 × 3` (no result). Numbers: 5, 3.
- L5: row `5 × 3 = 15`; draw all 15 green diagonals; "15" badge (beat + chime at line end). Numbers: 15.
- L6: corner 0 with its 3 green diagonals (0–3, 0–5, 0–7); rows `10 × 3 = 30` and `30 ÷ 2 = 15` (two rows). Numbers:
  3, 10, 3, 30, 15.

### recap (chapter "Recap"), 3 lines
- L1: card "Parallel lines point the same way → sort the lines by direction". No numbers.
- L2: card "Turn a side flat · pair corners at the same height · count each direction once" with the octagon miniature
  showing the two level diagonals. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you down the road!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Match This Side?"**. Figure: the red stop-sign octagon, big, with all 20
diagonals thin white, and the top side glowing green with a small arrow. Never 8, no green diagonals, no choice row.

## Title + thumb pairs (picked #1)
1. `Octagon Diagonals Parallel to a Side? | AMC 8 Counting` (54) / "Match This Side?"
2. `Stop Sign Diagonals: How Many Run Parallel? | AMC 8 Counting` (60) / "Level With the Top?"
3. `Which Octagon Diagonals Copy a Side? | AMC 8 Counting` (53) / "Stop Sign Puzzle"
4. `Regular Octagon: Diagonals Parallel to Sides | AMC 8 Counting` (61, too long) / "Twins of a Side?"
5. `Gus's Stop Sign: Which Diagonals Match a Side? | AMC 8 Counting` (63, too long) / "Parallel Lines?"
#1 beats #2: it carries the exact search words ("octagon diagonals parallel to a side") a parent or kid types, with
room to spare; #2 spends its words on "stop sign", which nobody searches for this problem.
Query test: "AMC 8 octagon diagonals", "diagonals parallel to a side octagon", "regular octagon diagonals counting" —
all key words are in the title / first description lines.

## meta.json
Written at `videos/2026-12-01-stop-sign-diagonals/meta.json` (builder appends the chapter lines to the description).
