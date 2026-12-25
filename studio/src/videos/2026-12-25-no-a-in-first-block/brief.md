# Builder brief: 2026-12-25-no-a-in-first-block

Question `amc_practice_amc10_counting_template:c5-130` (AMC 10-style, level 4). **Answer E = 56** (index 4). Choices A 2, B 20, C 27, D 54, E 56. Variant (four of each letter, 12 places): **346**.
Prompt: The letters A,A,A,B,B,B,C,C,C are placed in a row of 9 places so that none of the first three places holds an A, none of the middle three places holds a B, and none of the last three places holds a C. How many such rows are there?
Core trick: let x = number of B's in the first block; it forces every other block, giving C(3,x)^3 rows; 1+27+27+1 = 56.
Hook pattern: trap-first (20). Sign-off: "Keep exploring!". Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py. Re-run `verify.py` after any reword (maths, ≤ 60 lines, ≤ 100 characters per line).

## Figure (one component for the whole video)
`Blocks`: nine square slots (about 120 px, letters ≥ 72 px) in one line, in three blocks of 3, a 12 px gap inside a block and a 60 px gap between blocks. Total about 1300 px: centre it at x = 960, y ≈ 330, with panels below; keep everything above y = 860.
Under each block: "first 3", "middle 3", "last 3", and a ban sign: a red no-entry circle with A, B, C in that order. The ban signs stay whenever the row is shown.
Tile colours: A violet #7b61ff, B green #0cc281, C orange #f59e0b (white letters). Red only for bans and traps, so tile colours never mean right or wrong.
A `contents` tray under the row holds unplaced tiles; tiles travel tray → slot, never through an illegal slot (no A parked in the first block, etc.).
Every full row shown must be one of these legal ones (all in verify.py):
- x = 0: `CCC AAA BBB`; x = 1: `BCC CAA ABB`; x = 2: `BBC ACC ABA`; x = 3: `BBB CCC AAA`.
Showing "contents, order not chosen yet": tiles hover just above the slots with a small shuffle icon; then they drop in.

## Never show early
- 56, 27, 54 and "1 + 27 + 27 + 1" as results: not before their own line in `sol1-*`. The unmarked choice row may show them from `question` on. No green choice mark before `sol1-ends` L4.
- 20 may be shown from the intro on; its working (6·5·4 ÷ 6) not before `sol2-place` L3.
- Names "block" not before `asked` L2. No full legal row before `sol1-one` L4.
- Variant: 64, 216, 346 only in `variant-sol`, each on its own line. Pause cards show empty slots only.

## Scenes (L1 = first line)
**intro**: from frame 0 nine empty slots with ban signs, tray full. L1 big "20?", struck red on "wrong". L2 three A tiles drop into places 4, 7, 9, and the other six slots pulse with "?".

**question**: full prompt card and choice row A–E up from L1 (by about 8 s), figure above it. L1 tray counts "A ×3, B ×3, C ×3". L2 first block's ban sign A pulses, then the middle block's B. L3 last block's C pulses; "How many" marked.

**asked**: L1 small name moment, no wordmark. L2 frame the three blocks. L3 two A tiles in places 4 and 5 swap; "same row" with an equals sign.

**try1**: `<Countdown seconds={5}>`, question and choices visible, empty slots.

**sol1-setup**: L1 A greys out over the first block; B and C stay as its options. L2 big "How many B in the first block?". L3 a case table with four empty rows, 0, 1, 2, 3 (columns: B in first | first | middle | last | rows). The table stays, smaller, through all sol1 scenes.

**sol1-one**: row 1 of the table lights. L1 B, C, C into the first block. L2 leftover C glows in the tray, last block's C ban pulses, C goes to place 4. L3 middle B ban pulses, A, A go to 5 and 6. L4 the tray (A, B, B) empties into places 7–9: `BCC CAA ABB`. L5 table row 1 fills: 1B 2C | 1C 2A | 1A 2B.

**sol1-orders**: L1 shuffle icon over each block. L2 in each block in turn the single tile (B, then C, then A) slides through its three places; the other two close up. Write "3 orders" under each block. L3 "3 × 3 × 3 = 27"; table row 1 "27".

**sol1-two**: same moves, faster. L1 B, B, C. L2 C, C, A into the middle. L3 A, A, B into the last: `BBC ACC ABA`; ring the single tile of each block (C, A, B). L4 "3 × 3 × 3 = 27"; table row 2 "27".

**sol1-ends**: L1 `CCC AAA BBB`, table row 0. L2 `BBB CCC AAA`, table row 3. L3 "1" in both rows. L4 total under the table "1 + 27 + 27 + 1 = 56", `Answer` badge "E · 56", chime at line end (the strong beat).

**sol2-place**: L1 empty row, three A tiles lifted from the tray. L2 first block dims; six slots light, "3 of 6 places". L3 "(6 × 5 × 4) ÷ 6 = 20", with the side note "÷ 6: the 3 A tiles are alike, 3 × 2 × 1 orders". Small "20?" from the hook next to it.

**sol2-fill**: A tiles at places 4, 7, 9 (`A__ A_A`). L1 places 5, 6 get C, C. L2 place 8 gets B: `ACC ABA`. L3 tray holds B, B, C; they hover over the first block with the shuffle icon.

**sol2-same**: L1 two mini rows, `___ AAA ___` and `___ ___ AAA`, "2 ways". L2 they fill to `CCC AAA BBB` and `BBB CCC AAA`; "2 × 1 = 2".

**sol2-split**: L1 "20 − 2 = 18"; back to `ACC ABA`. L2 show why: "3 gaps: 2 C + 1 B" so "left over: 1 C + 2 B" (and small, the other kind: "3 gaps: 1 C + 2 B" → "left over: 2 C + 1 B"). L3 the single C slides through places 1–3: `CBB`, `BCB`, `BBC`; "18 × 3 = 54". L4 "54 + 2 = 56", chime at line end, tick by the parked Solution 1 total. L5 two small cards: "cases: see every block" / "one letter first: when it settles almost everything".

**traps**: red cards, mini row beside each.
L1 B "20 = A tiles only" with `___ ACC ABA`. L2 same card: `CBB`, `BCB`, `BBC` listed for the first block. L3 A "1 + 1 = 2" with `CCC AAA BBB`, `BBB CCC AAA`. L4 C "only 1 B in first: 27". L5 D "27 + 27 = 54", with the two rows of card A under "missing".
The bank explains A, C and D; B's story is ours, so word it "what you'd get if…".

**variant**: NEW figure, twelve slots in three blocks of 4 (about 95 px each), bans A, B, C. Card with the full variant: "The letters A,A,A,A,B,B,B,B,C,C,C,C are placed in a row of 12 places. No A in the first four places, no B in the middle four, no C in the last four. How many such rows are there?" L1 tray "A ×4, B ×4, C ×4". L2 bans pulse in turn.
**try2**: `<Countdown seconds={5}>`, variant card and empty slots visible.
**variant-sol**: table with rows 0–4. L1 the five row labels light. L2 `BCCC CAAA ABBB`, single tiles ringed, "4 orders" under each block. L3 "4 × 4 × 4 = 64" in row 1, then `BBBC CCCA AAAB` and 64 in row 3. L4 `BBCC CCAA AABB`; list the six orders of the first block: BBCC, BCBC, BCCB, CBBC, CBCB, CCBB. L5 "6 × 6 × 6 = 216" in row 2. L6 1 in rows 0 and 4; "1 + 64 + 216 + 64 + 1 = 346", chime at line end.

**recap**: L1 main figure `BCC CAA ABB`, arrows first → middle → last. L2 table with rows 0 and 3 highlighted, "1 + 27 + 27 + 1 = 56". L3 `<SignOff text="Keep exploring!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook at 96 px: "No A" / "Here?" with "Here?" in red. Figure big: three blocks of 3 slots stacked one block per line (so the slots stay large), ban signs A, B, C beside them, all slots empty, a loose tray pile of tiles. No full row, no numbers, no choices.

## Title + thumb pairs considered
1. "9 Letters, 3 Rules: How Many Rows? | AMC 10 Counting" + "No A Here?" (chosen: a complete puzzle in 34 characters, and the thumb shows one of the rules without repeating a title word)
2. "Each Block Bans One Letter | AMC 10 Arrangements" + "Where Can C Go?" (runner-up: "block" means nothing before the video, and the thumb points at the key step)
3. "AAABBBCCC: How Many Ways to Line Up? | AMC 10 Counting" + "3 Bans" (a letter string is hard to read in a feed)
4. "20 or 56? Count These Letter Rows | AMC 10 Counting" + "Which One?" (narrows the choices to two)
5. "It Looks Forced: Count the Letter Rows | AMC 10" + "Is It Stuck?" (vague object)
