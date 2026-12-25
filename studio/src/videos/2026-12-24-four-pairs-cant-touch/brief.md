# Builder brief: 2026-12-24-four-pairs-cant-touch

Question `amc_practice_amc10_number_theory_template:c4-129` (AMC 10, level 4): In how many orders can 1–7 be written in a row so that every two
neighbors have no common factor greater than 1? Choices **A 864** (correct_index 0), B 1008, C 1152, D 1440, E 5040.
Answer **864 (A)** = 4! · 3 · 4 · 3. Variant (numbers 1–6): **72** = 6 · 2 · 3 · 2. `verify.py` asserts every number (brute force over 7! and 6!, both
solutions, traps). `captions` map gives the digit captions. App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Put the chapter lines from tts.py in place of `CHAPTERS` in meta.json.
Hook pattern: **surprise**, as assigned (4 small clashes kill thousands of orders; true: 5040 − 864 = 4176. Never show 4176: it gives the answer away).
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
Duplicate check: no video has this problem. Nearest: `2026-10-30-girls-apart` (gaps only, no picky item; AMC 8) and `2026-12-24-three-keep-apart-rules`
(people, inclusion–exclusion). `2026-12-24-coprime-grid-thirty` is about grid points.

Title: "7 Numbers, 4 Pairs Can't Touch | AMC 10 Counting". Thumb hook: **"Think It's 1440?"** ("1440?" in red `#ef4343`).
Pairs considered: (1) chosen; (2) "Why Is 6 the Pickiest Number? | AMC 10 Counting" / "Who Goes First?" (spends the method);
(3) "No Shared Factors in This Row | AMC 10 Number Theory" / "Think It's 1440?" (dry, unclear); (4) "Line Up 1 to 7, Carefully | AMC 10 Counting" / "3 Hates 6"
(gives away the hidden clash); (5) "5040 Rows: How Many Survive? | AMC 10 Counting" / "4 Bad Pairs" (5040 is a wrong choice, not the puzzle).
(1) beat (5): it states the rule in 30 characters, and the thumb names the main trap without repeating a title word.

## Global rules
- Never show 864 before `sol1-total` L2 (only exception: the choices row in `question` / `try1`). Never show 72 as a variant answer before `variant-answer` L5
  (72 as 24 × 3 in `sol1-total` is fine).
- Never name or link WHICH pairs clash before `asked` L2 (4 and 6 only). Never show the 3–6 clash before `sol1-pairs` L3.
- Two even tiles never sit in the same gap, and 6 never rests beside 3 in a row marked good. No tween through a bad row: tiles drop straight down into a gap.
- Colours: odd tiles = green `#0cc281`; 2 and 4 = purple `#7b61ff`; 6 = purple with a thick `#333333` ring once it is called pickiest; clash / blocked = red `#ef4343`.
- Count rows label what each factor is ("odd orders", "gaps for 6", "gaps for 2", "gaps for 4"). Number tiles and counts look alike, so counts are never drawn as tiles.
- Maths ≥ 48 px, main rows ≥ 60 px, stage above y = 860.

## Reused figure: the gap row
Nine slots at centre x = 320 + 160·i (i = 0..8), centre y = 400. Odd tiles 120×120 rounded, digit 72 px, at i = 1, 3, 5, 7 (x = 480, 800, 1120, 1440).
Gaps = dashed rounded slots 100×120 at i = 0, 2, 4, 6, 8 (x = 320, 640, 960, 1280, 1600), including both ends; all five the same size.
Base order 1, 3, 5, 7: the gaps beside 3 are x = 640 and x = 960. Evens wait at y = 640 (x = 800, 960, 1120 for 2, 4, 6) and drop into a slot.
Finished example: 2 at x = 320, 4 at x = 960, 6 at x = 1280; the empty slots close up to read 2 1 3 4 5 6 7 (a good row).

## Scenes (lines 1-based; `at()` is 0-indexed)
**intro** (from frame 0): seven tiles 1–7 at centre x = 480 + 160·i, y = 430, all neutral grey. L1: pill "4 pairs can't be neighbors" with four "? ✕ ?" chips (no digits).
L2: a stream of blank mini rows (7 empty squares each) flies past, most turning red and dropping. No counter and no numbers on them.

**question**: L1–L2 full question text at the top (y 60..240, 48 px) with the seven tiles below; Mark sweep on "common factor greater than 1" on L2.
L3–L5: choices row at y ≈ 760, each choice appears as spoken.

**asked**: L1 name line, no change. L2: tiles 4 and 6 side by side, `4 = 2 × 2`, `6 = 2 × 3`, the shared 2 circled in both, red cross between the tiles.
L3: tiles 4 and 5 side by side, `4 = 2 × 2`, `5 = 5 × 1`, tag "only 1 in common", green check.

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-pairs** (chapter): 1–7 as tiles in one line at y = 300, evens turning purple on L2. L2: list on the lower stage, chips "2, 4", "2, 6", "4, 6" with tag "share a 2", count 3.
L3: chip "3, 6" with tag "share a 3" lands with the strong pop, count 4. L4: tiles 1, 5, 7 glow green with small checks.

**sol1-odds**: L1: 1, 3, 5, 7 slide into the odd slots of the gap row (gaps not drawn yet), evens move to the waiting line. L2: under the four tiles the choices 4, 3, 2, 1, then
row `4 × 3 × 2 × 1 = 24 odd orders`.

**sol1-gaps**: L1: the five dashed slots appear left to right, small counters 1–5 above. L2: 2 drops at x = 320 and 4 at x = 640 as a demo, the tile 1 between them flashes, then both return to waiting.
L3: 6 gets its ring and hops. L4: the slots at 640 and 960 turn red with a cross and a "beside 3" bracket; the other three glow; `5 − 2 = 3 gaps for 6`.
L5: small second row at y = 640 with order 3, 1, 5, 7 (scale 0.6; waiting evens hide): gaps on both sides of 3 red, three open. Then it leaves.
L6: 6 drops at x = 1280; red marks clear (they only bind 6), the four other slots glow; `4 gaps for 2`; 2 drops at x = 320.
L7: three slots glow (640, 960, 1600); `3 gaps for 4`; 4 drops at x = 960. After the line: empty slots close up to 2 1 3 4 5 6 7, green check.

**sol1-total**: labelled row `24 × 3 × 4 × 3` (odd orders, gaps for 6, for 2, for 4). L1: brackets `24 × 3 = 72` and `4 × 3 = 12`. L2: `72 × 12 = 864`, Answer badge "864 (A)", chime at the END of the line.

**sol2-freeze** (chapter): L1: gap row 1, 3, 5, 7 with a lock icon and five slots. L2: evens hover above different slots; tag "3 next to 6 allowed for now" in grey.
L3: `5 × 4 × 3 = 60 rows`.

**sol2-piles**: five columns at centre x = 320, 640, 960, 1280, 1600. Header per column (y ≈ 230) = mini strip of 1 3 5 7 (tiles 48 px) with the 6 in that column's gap:
"6 1 3 5 7", "1 6 3 5 7", "1 3 6 5 7", "1 3 5 6 7", "1 3 5 7 6". Each pile = 12 identical row bars, 200×26, y 300..690. L1: headers and piles appear, no counts.
L2: `4 × 3 = 12` under each pile. L3: columns 2 and 3 (6 beside 3) turn red, get a cross and slide down out. L4: `3 × 12 = 36 rows` at y ≈ 790.

**sol2-total**: L1: a 6 × 4 grid of 24 small cards, each reading "36"; first card labelled 1 3 5 7. L2: `24 × 36 = 864`, green check, "It matches!". L3: two tags, "Gaps: choose 6 carefully first" vs "Piles: fix the last clash at the end".

**traps** (chapter): four cards, each with its sum. L1 E: `7 × 6 × 5 × 4 × 3 × 2 × 1 = 5040`, tag "no rule". L2 D: `24 × 5 × 4 × 3 = 1440`, tag "3 next to 6 slipped in".
L3 C: `24 × 4 × 4 × 3 = 1152`, mini gap row with only the left gap of 3 crossed, then the right gap flashes red. L4 B: `1008 = 24 × 42`.
L5: 42 row bars as three full piles of 12 plus half a pile of 6, `42 = 12 + 12 + 12 + 6`, red cross on the half pile.

**variant** (chapter): tiles 1–6; L1 the 7 tile leaves. L2 question text "How many orders?" and the rule "no common factor greater than 1". **try2**: same card + `<Countdown seconds={5}>`.

**variant-answer**: gap row with 1, 3, 5 at x = 640, 960, 1280 and four slots at x = 480, 800, 1120, 1440. L1 `3 × 2 × 1 = 6 odd orders`.
L2: slots 800 and 1120 red, `4 − 2 = 2 gaps for 6`; 6 drops at x = 480, red clears. L3: `3 gaps for 2` (2 drops at 800), `2 gaps for 4` (4 drops at 1120): the row reads 6 1 2 3 4 5.
L4: `6 × 2 = 12`, `3 × 2 = 6`. L5: `12 × 6 = 72`, answer pill, chime at the END of the line.

**recap** (chapter): L1 the gap row 1, 3, 5, 7 with open slots. L2 6 (ringed) drops first at x = 1280, then 2 at x = 320 and 4 at x = 960. L3 SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "Think It's 1440?" at 96 px, "1440?" in red. Figure: seven big tiles in two staggered rows, 1 2 3 4 above and 5 6 7 below, neutral order;
tiles 2 and 4 pushed apart by a red zigzag. Do not mark 3 and 6, no gaps drawn, no 864, no choices row.
