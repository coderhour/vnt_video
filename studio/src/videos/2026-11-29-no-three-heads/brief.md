# Build brief: 2026-11-29-no-three-heads

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-706` (difficulty 5). Answer **149** (choice D,
index 3). Variant (6 flips, never FOUR heads in a row) answer **56**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with 6 caption overrides (HHH strings, 2 to the 8th). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. This is a counting video: the visuals are a row of 8 coin tiles, a streak table built
row by row, a tails-and-slots strip, and trap cards. Nothing is a length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "A coin is flipped \(8\) times and the results are written in order. How many
of the possible lists never have three heads in a row?"
Choices (in this order): A 81, B 128, C 144, D 149, E 256.

Hook pattern: **person + question** ("Eli flips eight coins. How many lists never show three heads in a row?").
No size claim, no method named, no choice ruled out.

Near-twin: `2026-11-18-coin-no-two-heads` (c1-701, no TWO heads in 7 flips; its variant was "no three heads in 5 flips").
This video deliberately uses a **streak table** (three columns) instead of "sum of the two before", and **walls and slots**
wording in Solution 2. Don't borrow that video's layouts or wording.

## Coin tiles (shared visual)
Rounded square tiles ~96 px, 12 px gap. **H** = primary `#0cc281` fill, white "H"; **T** = secondary `#7b61ff` fill, white
"T". Empty tile = light grey outline with "?". A banned run (HHH) gets an error-red `#ef4343` outline around the 3 tiles.

## Global rules
- Never show 149, a ✓ on the 149 chip, the row-8 total, the slot totals 50 / 45 / 16, or the sum 1+8+28+… before
  sol1-table L6. Never show 107 before traps L4.
- Never show the variant answer 56, nor its row-6 total, before variant-answer L5. The variant and try2 cards show only the
  variant question (no choices). Before variant-answer, no 4-column table.
- **Full question card AND the five-choice row must be on screen by ~8 s**: they appear together at question L1 ("Hi, I'm
  Vantee."), not on L4. On question L4 each chip highlights in turn as its value is read. Choice chips carry letters A–E
  (no letter collision here).
- Shown == said: the numbers listed per line below are the full set of NEW numbers on that line; nothing else new appears.
- Numbers ≥ 48 px; table cells ≥ 52 px. No "mod", no Σ, no "!". Write "+", "−", "×", "=".
- Answer reveals (sol1-table L6, variant-answer L5): the one strong motion beat + chime at the END of the line.
- Trap cards use error red; correct counts use success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a row of 8 coin tiles, big (centered, y ≈ 420), flipping one by one (each tile spins H/T a few times, ~0.25 s
apart, landing on H T T H H T H T). A small chip "8 coins" above. On "three heads in a row" a red-outlined "H H H" mini
row appears to the right with a "✕". Numbers: 8, 3.

### question, 4 lines
- L1: the tile row shrinks and slides up (y ≈ 150, scale 0.6). The full prompt card AND the 5 choice chips (A 81, B 128,
  C 144, D 149, E 256) appear now (so both are up by ~6 s).
- L2: highlight "flipped 8 times" and "written in order" in the prompt.
- L3: highlight "never have three heads in a row".
- L4: chips pulse one by one as each value is read: 81, 128, 144, 149, 256.

### asked, 2 lines
Right panel "What we know".
- L1: row "Each flip: H or T → a list of 8 letters", and the tile row (H T T H H T H T) moves under it with an "8" brace.
  Numbers: 8.
- L2: under the example, an "H H" pair (green ✓ "fine") and an "H H H" run (red outline, ✕ "out"). Numbers: 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + chips still visible, calm.

### sol1-columns (chapter "Solution 1: a streak table"), 5 lines
Build the table header. Three columns titled by how the list ends, each with a tile icon:
`ends …T` | `ends …TH` (streak 1) | `ends …HH` (streak 2), plus a 4th "Total" column. (Use tile icons, not words, for the
column heads: "…T", "…H", "…HH". The "…H" column means "exactly one head at the end".)
- L1: "Start short, grow the lists" pill; the tile row collapses to a single tile. Numbers: 8.
- L2: the three column heads appear one by one with "streak 0 / 1 / 2" under them. Numbers: 0 (streak 0), 1, 2.
- L3: arrows: from EVERY column of a row, a green arrow labelled "+T" goes to the "…T" column of the next row
  ("gets them all"). Numbers: none.
- L4: arrow "+H" from "…T" to "…H" of the next row; then "+H" from "…H" to "…HH". Numbers: none new.
- L5: an arrow "+H" from "…HH" ends in a red ✕ "HHH: thrown out". Numbers: 3.
Keep these arrows as a small legend at the right (x ≈ 1450–1880) for sol1-table.

### sol1-table, 7 lines
Rows grow downward (flips 1–8), each row: `flips | …T | …H | …HH | total`. Each new row's three cells come from the row
above along the legend's arrows: …T = previous total, …H = previous …T, …HH = previous …H (animate the numbers sliding
diagonally/down from the row above). Keep rows ~58 px tall so 8 rows + header fit above y ≈ 840.
- L1: row 1: 1 | 1 | 0 | **2**; row 2: 2 | 1 | 1 | **4**. Numbers: 1, 0, 2, 4 (and "1 flip", "2 flips").
- L2: row 3: 4 | 2 | 1 | **7**; a small "only HHH is gone" tag with red-outlined H H H. Numbers: 3, 4, 2, 1, 7.
- L3: row 4: 7 | 4 | 2 | **13**; row 5: 13 | 7 | 4 | **24**. Numbers: 4, 7, 2, 13, 5, 24.
- L4: row 6: 24 | 13 | 7 | **44**; row 7: 44 | 24 | 13 | **81**. Numbers: 6, 24, 13, 7, 44, 81.
- L5: row 8 cells 81 | 44 | 24 slide in; the total cell shows "?" with `81 + 44 + 24`. Numbers: 8, 81, 44, 24.
- L6: total cell flips to **149** in success green; chip D (149) turns green with a ✓. Strong beat + chime at line end.
  Numbers: 149.
- L7: highlight row 4: brace from totals 7, 4, 2 (rows 3, 2, 1) into 13 with `7 + 4 + 2 = 13`. Tag "from 4 flips on".
  Numbers: 4, 3, 7, 2 (13 already on screen).

### sol2 (chapter "Solution 2: tails and slots"), 11 lines
A horizontal strip: T tiles as tall purple "walls", with dashed slot boxes before, between and after them. Each slot can
hold up to 2 small H tiles. On the right, a running tally column `tails → lists`.
- L1: show 5 T walls and 6 slots; drop heads into slots (0, 2, 1 …), then try a 3rd head into one slot → red ✕.
  Numbers: 2 (from "at most two").
- L2: 8 walls, 9 slots all empty → tally `8 T: 1`. Then 7 walls, 8 slots, one H stepping slot to slot (×8 counter,
  ghosts) → tally `7 T: 8`. Numbers: 8, 1, 7, 8.
- L3: 6 walls, 7 slots. Text rows: "2 different slots: 21" and "both in 1 slot: 7", then `21 + 7 = 28`
  → tally `6 T: 28`. Numbers: 6, 7, 2, 21, 1 (one slot), 28. (Show 7 as "7 ways".)
- L4: 6 slots, 3 heads: "3 different slots: 20", "a pair + a single: 30", `20 + 30 = 50` → tally `5 T: 50`.
  Numbers: 5, 6, 3, 20, 30, 50.
- L5: 5 slots, 4 heads: "4 singles: 5", "pair + 2 singles: 30". Numbers: 4, 5, 2, 30.
- L6: "2 pairs: 10", `5 + 30 + 10 = 45` → tally `4 T: 45`. Numbers: 2, 10, 45.
- L7: 4 slots, 5 heads: "2 pairs + a single: 12", "pair + 3 singles: 4", `12 + 4 = 16` → tally `3 T: 16`.
  Numbers: 3, 4, 5, 2, 12, 16.
- L8: 3 slots each holding H H → tally `2 T: 1`; then 1 wall, 2 slots, 7 heads overflowing in red → `1 T: 0`.
  Numbers: 2, 3, 6, 1, 7.
- L9: tally column brackets `1 + 8 + 28 + 50 + 45 + 16 + 1`. Numbers: those.
- L10: `= 149` in success green (small beat, no chime needed). Numbers: 149.
- L11: "When to use it" pill: "a quick check on short lists"; "long lists → the table". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1 (E 256): `2 × 2 × … × 2 = 2^8 = 256` (eight 2s), tag "ignores the rule". Numbers: 256, 2, 8.
- L2 (A 81): point at row 7 of a mini table: "7 flips: 81", tag "one row early". Numbers: 81, 7, 8.
- L3 (B 128): `256 ÷ 2 = 128`, tag "guess: half are out?". Numbers: 128, 256 (2 as "half").
- L4: `256 − 107 = 149` with "lists with HHH: 107" (green 149). Numbers: 107, 3, 256, 149.
- L5 (C 144): card "count the bad lists by where HHH starts". Numbers: 144, 3.
- L6: an 8-tile row: HHH at flips 1–3 + 5 grey "?" tiles: `2^5 = 32`. Then HHH sliding to start at flips 2, 3, 4, 5, 6
  (step tile to tile, ghosts), each with a T just before it and 4 grey "?" tiles: `16` each, `5 × 16`. Then
  `32 + 80 = 112` → on the card, `256 − 112 = 144` (both 256 and 144 were already spoken in this scene; this closes the
  story). Numbers: 1, 32, 16, 5, 112 (80 appears as `5 × 16` only, write `32 + 5 × 16 = 112` rather than 80).
- L7: tile row H H H T H H H T, with the first HHH outlined (start at flip 1) and the second THHH outlined (start at flip 5),
  "counted twice". Numbers: none.
- L8: `112 − 5 = 107` "bad lists"; strike the `256 − 112 = 144` row. Numbers: 5, 107, 112.
(All of this is checked in verify.py: exactly 5 bad lists are counted twice: HHHHTHHH, HHHTHHHH, HHHTHHHT, HHHTTHHH,
THHHTHHH.)

### variant (chapter "Your turn: four heads banned"), 1 line
6 empty coin tiles, big. Red-outlined "H H H H" ✕ mini row; "How many lists?". Numbers: 6, 4. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Four heads banned: the answer"), 5 lines
A 4-column table: `…T | …H | …HH | …HHH | total`.
- L1: the four column heads. Numbers: 4.
- L2: totals only for rows 1–4: 2, 4, 8, 15 (cells may fill: row 4 = 8 | 4 | 2 | 1); tag "at 4 flips: only HHHH is out".
  Numbers: 1, 4, 2, 8, 15. (Showing the row-4 cells 8 | 4 | 2 | 1 is fine: all already-said numbers.)
- L3: row 5: 15 | 8 | 4 | 2 → **29**. Numbers: 5, 15, 8, 4, 2, 29.
- L4: row 6: 29 | 15 | 8 | 4, total "?". Numbers: 6, 29, 15, 8, 4.
- L5: total → **56** green badge "56 lists" + chime at line end. Numbers: 56.

### recap (chapter "Recap"), 3 lines
- L1: card "Sort the good lists by how they end → grow them one flip at a time". No numbers.
- L2: card "3 heads banned: from 4 flips on, each total = sum of the 3 before". No example sum (its numbers are unsaid
  here). Numbers: 3, 4.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy flipping!" />`.

## TTS notes
- "heads, heads, heads, tails, …" lists must keep every word; if `--check` drops one, give it a frame ("the list heads,
  heads, …") and list the change.
- "One hundred forty-nine. Choice D!": if "D" gets swallowed, use "That's choice D!".
- "two to the eighth" may be heard as "two to the eight"; that's fine to reword as "two to the eighth power".

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"HHH Banned?"** (HHH in red). Figure: 8 big coin tiles (H T T H H T H T style,
no HHH among them) with a red-outlined "H H H" ✕ beside them. Never 149, no table, no choice row.

## Title + thumb pairs (picked #1)
1. `8 Flips, No 3 Heads in a Row: How Many? | AMC 8 Counting` (56) + "HHH Banned?"  ← picked
2. `8 Coin Flips, No Triple Heads: How Many? | AMC 8 Counting` (57) + "Count the Lists?"
3. `Flip 8 Times, Never HHH: How Many Lists? | AMC 8 Counting` (57) + "Three Heads? Out!"
4. `No Three Heads in a Row: Count the Lists | AMC 8 Counting` (56) + "8 Flips. How Many?"
5. `Eight Flips, Zero HHH: How Many Lists? | AMC 8 Counting` (55) + "Three Heads? Out!"
#1 beats #2: it carries the exact search phrase "3 heads in a row" a parent or kid types, and its thumb words don't
repeat any title word. Queries: "AMC 8 counting coin flips", "no three heads in a row", "coin flipped 8 times how many".
