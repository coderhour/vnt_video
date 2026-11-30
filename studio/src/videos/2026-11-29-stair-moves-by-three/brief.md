# Build brief: 2026-11-29-stair-moves-by-three

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-824` (difficulty 5). Answer **24** (choice B,
index 1). Variant (9 steps, 1 or 2 steps per move, number of moves a multiple of 3) answer **21**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin: `2026-11-19-steps-one-three-move` (c1-823, same bank template, stairs). Reuse its staircase look if handy,
but keep this video's colors/labels its own (here the two kinds of move are the whole story).

Bank prompt (verbatim on the question card): "Ella climbs \(10\) steps. Each move, she goes up \(1\) step or \(2\) steps.
In how many of her ways is her number of moves a multiple of \(3\)?"
Choices (in this order): A 15, B 24, C 25, D 30, E 34.

Hook pattern: **question** ("One step or two, all the way up. How many climbs take a multiple of three moves?").
Not trap-first: the tempting trap 15 sits next to the answer 24. The hook makes no size claim and names no method.

## Timing rule
Intro is 1 line (~6 s). The **full question card AND the choice row (5 chips, lettered A–E) appear at the start of
question L1** ("Hi, I'm Vantee."), i.e. on screen by ~7–8 s. L4 only highlights each chip as it is read.

## Global rules
- Never show 24, a ✓ on the B chip, "9 + 15", "6 and 9 moves", "moves = 10 − twos", or the 5–10 move table before
  sol1-total L2 (for 24) / sol1-cases (for the rest). Pre-pause scenes (intro, question, asked, try1) show only the prompt,
  the staircase, the one example climb 2,2,2,2,2 and the multiples list "3, 6, 9, 12, …". No other example climb.
- 15 first appears in sol1-six L4 (the 15 chip is also in the choice row, that's fine). 9 ways first in sol1-nine L3.
- Never show the variant's answer 21, its "20 ways" or "nine and six" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- **No Fibonacci ladder anywhere** (1, 2, 3, 5, 8, 13, 21, 34, …): it contains 21 (variant answer) and 34 (a choice).
  The 89 in traps comes from the by-moves table (1 + 9 + 28 + 35 + 15 + 1).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for any fraction.
- Answer reveals (sol1-total L2, variant-answer L7): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Two move kinds, one color each everywhere: **one-step = teal `#0cc281`** small tile labelled "1";
  **two-step = purple `#7b61ff`** tile twice as wide labelled "2". A climb = a row of these tiles (a "move strip").

## Shared visuals
- **Staircase**: 10 equal steps rising left→right, bottom-left (x 120–760, y 820 → 300), step numbers 1–10 small on the
  risers, a round Ella token (purple-outlined circle with a small "E") on the floor. No lengths, nothing to scale with
  any number, so no off-scale concern. Variant: same drawing with 9 steps.
- **Move strip**: tiles in a row, width proportional to step size (1 → 56 px, 2 → 112 px), so every strip for 10 steps has
  the same total width (560 px) — that visual "same height" is the point of sol1-cases L2. Above each tile, a tiny move
  number (1, 2, 3, …) only where the narration counts positions (sol1-nine, sol1-six, sol2).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: staircase, Ella on the floor. On "One step or two", Ella hops up 1 step, then 2 steps (teal then purple arc).
On "multiple of three moves", a "moves: ?" counter chip pops beside her, and a "÷ 3 ?" badge. Numbers: 3.

### question, 4 lines
- L1: staircase shrinks to the left (scale 0.7); prompt card on the right + choice row A–E under it (see Timing rule).
- L2: highlight "climbs 10 steps" and "1 step or 2 steps". Numbers: 10, 1, 2.
- L3: highlight "number of moves a multiple of 3". Numbers: 3.
- L4: chips highlight one by one: 15, 24, 25, 30, 34.

### asked, 3 lines
Right panel "What we know".
- L1: move strip of five purple 2-tiles, under it `2 + 2 + 2 + 2 + 2 = 10` and a chip "5 moves". Ella hops the staircase
  2 at a time. Numbers: 10, 2, 5.
- L2: two small strips `1 2` and `2 1` side by side with "≠" between them, tag "order matters". Numbers: 1, 2.
- L3: row "moves = 3, 6, 9, 12, …" (keep all four plus the dots). Numbers: 3, 6, 9, 12.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-cases (chapter "Solution 1: sort by two-steps"), 6 lines
- L1: move strip of ten teal 1-tiles (560 px), chip "10 moves". Numbers: 10.
- L2: two neighbouring 1-tiles merge (squash together) into one purple 2-tile; strip width unchanged, with a
  "same height" bracket over it. The "10 moves" chip gets a "−1 move" pop (do NOT relabel it 9: 9 isn't said yet).
  Numbers: 1.
- L3: big row `moves = 10 − (number of two-steps)`. Numbers: 10.
- L4: a two-column table builds: left column "two-steps" with 0, 1, 2, 3, 4, 5 (one per spoken number); on
  "Five two-steps already reach the top" the strip of five purple tiles flashes. Numbers: 0, 1, 2, 3, 4, 5.
- L5: right column "moves" fills 10, 9, 8, 7, 6, 5 beside them. Numbers: 10, 9, 8, 7, 6, 5.
- L6: the rows 9 and 6 glow green, the others dim (the "aha", small motion beat on "Only nine and six!"). Numbers: 9, 6.
  Keep the table small at the top-left for the next scenes.

### sol1-nine, 3 lines
- L1: strip of 8 teal + 1 purple; label "1 two-step + 8 one-steps". Numbers: 9, 1, 8.
- L2: move numbers 1–9 above the strip; the purple tile slides from move 1 to move 2 … to move 9, stepping (never a smooth
  tween through invalid spots), leaving faint ghosts; a "×n" counter ticks 1→9. Numbers: 1, 2, 9 (the counter is the
  spoken count).
- L3: badge "9 ways" (teal-green). Numbers: 9.

### sol1-six, 4 lines
- L1: six move slots numbered 1–6, four purple tiles and two teal tiles; label "4 two-steps + 2 one-steps".
  Numbers: 6, 4, 2.
- L2: first teal tile fixed at slot 1; the second steps through slots 2, 3, 4, 5, 6 (others purple), ghost list of the 5
  strips builds in a column; chip "5". Numbers: 1, 2, 3, 4, 5, 6, 5.
- L3: next column groups appear as counts only (no need to draw every strip): "first at 2: 4", "3", "2", "1" chips.
  Numbers: 2, 4, 3, 2, 1.
- L4: row `5 + 4 + 3 + 2 + 1 = 15`, badge "15 ways". Numbers: 5, 4, 3, 2, 1, 15.

### sol1-total, 2 lines
- L1: the two badges "9 ways" and "15 ways" fly together; row `9 + 15 =` (no result yet). Numbers: 9, 15.
- L2: `= 24` lands; chip B (24) in the choice row turns green with ✓; confetti/strong beat; chime at line end. Numbers: 24.

### sol2 (chapter "Solution 2: choose the spots"), 5 lines
- L1: two empty slot rows: 9 slots and 6 slots. Pill "choose the spots". No numbers.
- L2: in the 9-slot row a purple tile drops into one slot, then the slot highlight hops across all 9 quickly; row
  "1 spot out of 9 → 9 choices". Numbers: 1, 9.
- L3: in the 6-slot row: "2 spots out of 6 for the one-steps"; first pick: 6 slots glow ("6 choices"), second pick:
  remaining 5 glow ("5 more"). Numbers: 2, 6, 5.
- L4: row `6 × 5 = 30`; then two strips showing the same pair picked in both orders (slot 1 then 2 / slot 2 then 1)
  with "same climb!"; then `30 ÷ 2 = 15`. Numbers: 6, 5, 30, 15 (the 2 is said as "twice" / "halve", write `÷ 2`).
- L5: "When to use it" pill: "long lists, like a 20-step staircase". Numbers: 20.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1–L2 (A 15): card "only 6 moves: 15". L2: the "9 moves" row from the table slides in with a green "forgotten! +9" tag.
  Numbers L1: 15, 6. L2: 9, 3 (in "multiple of 3"), 9.
- L3–L4 (C 25): row `10 + 15 = 25` with "10 spots?" under the 9-move strip drawn with 10 slot marks; L4: the 10th slot mark
  is struck red, the move numbers 1–9 show; strike the `10 + 15 = 25` row. Numbers L3: 25, 10. L4: 9, 10, 15.
- L5–L6 (D 30): L5: the full by-moves table (moves 10, 9, 8, 7, 6, 5 → climbs 1, 9, 28, 35, 15, 1) appears with total 89,
  then row `89 ÷ 3 ≈ 30` (red). L6: highlight the 28 next to 8 moves and the 1 next to 10 moves; strike the `≈ 30` row.
  Numbers L5: 30, 89 (the table's other entries are on screen for the total; keep them small/dim except 89).
  L6: 8, 28, 10, 1.
- L7 (E 34): card "34: too many" with a check list "6 moves ✓ counted, 9 moves ✓ counted, no other multiple of 3".
  Numbers: 34, 9, 6.
(Everything these stories claim is checked in verify.py.)

### variant (chapter "Your turn: nine steps"), 2 lines
9-step staircase + Ella; card with the variant text. L1: "9 steps, 1 or 2 per move"; L2: "moves a multiple of 3?" +
"How many ways?". Numbers: 9, 1, 2, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Nine steps: the answer"), 7 lines
- L1: strip of nine teal tiles, chip "9 moves"; a merge icon (1+1 → 2, "−1 move") and a pill "up to 4 two-steps".
  Numbers: 9, 1, 4.
- L2: moves column 9, 8, 7, 6, 5; rows 9 and 6 glow green. Numbers: 9, 8, 7, 6, 5.
- L3: the all-teal strip with "0 two-steps" and badge "1 way" (a little star "don't forget!"). Numbers: 9, 0, 1.
- L4: 6 slots, 3 purple + 3 teal; "3 spots out of 6". Numbers: 6, 3.
- L5: row `\dfrac{6 × 5 × 4}{3 × 2 × 1} = 20`, badge "20 ways". Numbers: 6, 5, 4, 3, 2, 1, 20.
- L6: row `1 + 20 =` (no result). Numbers: 1, 20.
- L7: `= 21` lands, green badge "21 ways", chime at line end. Numbers: 21.

### recap (chapter "Recap"), 3 lines
- L1: card "Each two-step saves one move → the two-steps fix the move count". Show a 1+1 → 2 tile merge icon. No numbers.
- L2: card "Group by two-steps → keep the groups that fit → add". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the top!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"One or Two Steps?"**. Figure: the 10-step staircase big, Ella token mid-climb
with one teal hop arc and one purple hop arc, a "moves ÷ 3" badge. Never 24, no choice row, no table, no "6 or 9".

## Titles (5 title + thumb pairs)
1. "Ella's 10 Stairs: Moves a Multiple of 3? | AMC 8 Counting" + "One or Two Steps?"  ← picked
2. "How Many Climbs Take a Multiple of 3 Moves? | AMC 8 Counting" + "Count Every Hop"
3. "Climb 10 Stairs in a Multiple of 3 Moves? | AMC 8 Counting" + "Ella's Hops?"
4. "Up 10 Stairs by 1s and 2s: Moves ÷ 3? | AMC 8 Counting" + "How Many Hops?"
5. "Stair Climbing, Move Count a Multiple of 3 | AMC 8 Counting" + "Hop Count?"
Pick: 1 has a name and a number from the problem in the first 15 chars, "Stairs" for search, and reads alone in ~40 chars;
2 is wordier and loses "stairs". Thumb "One or Two Steps?" shares no word with the title.

## meta.json
Written at `videos/2026-11-29-stair-moves-by-three/meta.json` (builder adds chapter lines + "Sound effects: Freesound (CC0).").
