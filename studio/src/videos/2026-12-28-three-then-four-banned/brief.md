# Build brief: 2026-12-28-three-then-four-banned

Question `amc_practice_amc10_mock_test_template:c1-025` (level 4). Answer **C = 309** (index 2). Variant (only 1→2, 3→4, 5→6 banned) answer **426**.
Parent: `2026-12-15-no-step-up-pairs` (same maths and numbers; copy its Composition.tsx and keep its tile row, link chips, table and G(n) ladder).
`narration.json` (56 lines, `caption_digits` on, `captions` overrides keyed by line text: reword a line, update its key) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 4",
both pauses `Countdown seconds={5}` with the question visible, chime at the END of each reveal line. The bank has no figure; nothing is to scale.

Prompt (verbatim): "The numbers \(1, 2, 3, 4, 5, 6\) are arranged in a row. In how many arrangements is no number immediately followed by the number that is \(1\) larger (for example, \(3\) directly followed by \(4\))?"
Choices: A \(120\), B \(265\), C \(309\), D \(310\), E \(360\).

## Built (as scenes ended up): sol1-more L0-L1 = row 6 2 3 4 5 1 with staggered link underlines and -1/+1 chips, table from L2; traps cards A, D top, B, E bottom (B L4 = place tiles, E L6 = second row).

## What differs from the parent (check for leftovers)
- Choices and letters: the answer is **C**, not A. The parent's 411, 600, 720 are NOT choices here. 600 and 720 appear only as working; 411 never appears.
- No "Marguerite", no "k" or "k + 1" on screen, no example row 1 3 4 2 6 5, badge Level 4.
- New: intro, question L1-L4, sol1-more L0-L1, sol1-total L2 letter, all of traps, the variant and its answer, recap L1, Thumb.
- Same as the parent: asked, try1, sol1-glue, sol1-overlap, sol1-more L2-L4 (parent's three lines), sol1-total L0-L1, sol2-erase, sol2-build, try2, recap L0.

## Not on screen too early
- Choice values only on the choice row until solved; no tick on C before sol1-total L2 (L1 shows `= ?`).
- 600, 240, 60, 10, 1 only on the lines that say them. Do not show any running total (720 − 600 = 120, then 360, 300, 310), in sol1 or sol1-total: they are the traps.
- 11, 53, 265 + 44 only on sol2-build L2, L3, L4. "309 again" on L5.
- Variant and try2: only the variant question. 360, 72 not before variant-answer L3; 426 not before L4 (L3 ends with `= ?`).

## Shared visual: the tile row
Six rounded tiles 120x120, gap 24 (row width 840), numbers 64 px, centred x = 960, y ~ 220 in solution scenes (scale 0.8). A link = two tiles snap together (gap 0)
in one purple `#7b61ff` outline = one tile. A banned link in a row = red `#ef4343` underline and a small cross. Tile counter chip on the right.
Move tiles in steps, never through overlapping positions. One equation per row, no chained "=".

## Scenes
- **intro**: from frame 0 the row `4 1 6 3 5 2` (it passes; don't say so). L0 on "right before the next one up", a ghost pair `3 4` with a red cross above the row. L1 a "?" counter "rows that pass: ?".
- **question**: L0 tiles shrink to the top, the card fades in. L1 card text fully up, highlight "1, 2, 3, 4, 5, 6 are arranged in a row". L2 highlight "no number immediately followed by the number that is 1 larger".
  L3 pair `3 4` with the red cross. L4 choice row A-E, each value as spoken.
- **asked**: question card on top, choices at the bottom. L0 five red chips `1→2 2→3 3→4 4→5 5→6`. L1 "5 links to avoid", then a green chip `4→3` with a tick.
- **try1**: pause card, prompt and choices.
- **sol1-glue**: L0 `6! = 720`, red tag "− bad ones". L1 tiles 3 and 4 fuse into `34`. L2 five tiles `1 2 34 5 6` step through 2-3 orders, `5! = 120`. L3 five chips each with 120 under, `5 × 120 = 600`.
- **sol1-overlap**: L0 row `6 2 1 3 4 5`, red underlines under 3 4 and 4 5, stamp "subtracted twice". L1 grid of the 10 link pairs, "10 ways".
  L2 side by side: `345` + 1, 2, 6 and `12`, `45` + 3, 6, each "4 tiles". L3 `4! = 24`, then `10 × 24 = 240`, green "+ add back".
- **sol1-more**: L0 row `6 2 3 4 5 1`, its links 2→3, 3→4, 4→5 underlined; tally: 3 red "−1" (one per link), then 3 green "+1" (one per pair of links). L1 the row's count: `1 − 3 + 3 = 1`, tag "still counted", then a red "− again".
  Then the table: links | choices | tiles | orders each | total | sign. The two known rows (1, 5, 5, 120, 600, −; 2, 10, 4, 24, 240, +) come in at L2 start. L2 row 3, 10, 3, 6, 60, −. L3 row 4, 5, 2, 2, 10, +. L4 row 5, 1, 1, 1, 1, − with the single tile `123456`.
- **sol1-total**: L0 one row `720 − 600 + 240 − 60 + 10 − 1`, terms lighting as said. L1 `= ?`. L2 `= 309` green, tick on (C) 309.
- **sol2-erase**: L0 good row `3 6 4 1 5 2`. L1 the 6 lifts out, 3 and 4 meet, red underline, "at most 1 banned link". L2 card "Case one": good row `2 5 1 4 3` with 6 slot markers, the slot right after 5 crossed.
  L3 "each good row of 1-5 → 5 good rows of 1-6". L4 card "Case two": back to `3 6 4 1 5 2`, 6 splits 3→4. L5 tiles `34 1 5 2` = 4 tiles; chips `1→2 2→3 3→4 4→5` = 4 pairs.
- **sol2-build**: legend "G(n) = good orderings of 1 to n", ladder G(2)…G(6) on the right. L0 `G(6) = 5 × G(5) + 4 × G(4)`. L1 G(2) = 1 (`2 1`), G(3) = 3 (`1 3 2`, `2 1 3`, `3 2 1`).
  L2 `3 × 3 + 2 × 1 = 11`. L3 `4 × 11 + 3 × 3 = 53`. L4 `5 × 53 + 4 × 11`, next row `265 + 44`. L5 `G(6) = 309` green. L6 chip "bigger numbers? one quick step per size".
- **traps** (red cards, letter + value): L0-L1 (A) 120: `720 − 600 = 120`, "overlaps never fixed". L2 (D) 310: `720 − 600 + 240 − 60 + 10 = 310`, "forgot the last − 1", tile `123456`.
  L3 (B) 265: `5 × 53 = 265`, "case one only, + 44 missing". L4 same card: tiles over place numbers 1-6, "no number in its own place", tag "a different rule" (example row `2 3 4 5 6 1`: nothing in its own place, yet it breaks our rule at 2→3).
  L5 (E) 360: `720 ÷ 2 = 360`, a bar cut in two with a "?". L6 same card, second row `720 − 600 + 240 = 360`.
- **variant** (heading "Only odd numbers"): L0 tiles 1-6, odd ones purple. L1 red chips `1→2 3→4 5→6`, "How many orderings avoid all 3?". **try2**: pause card with it.
- **variant-answer**: L0 the three chips fuse into tiles `12`, `34`, `56`. L1 `12 34 5 6` "3 ways · 4 tiles", then `12 34 56` "1 way · 3 tiles". L2 `720 − 3 × 120 + 3 × 24 − 6` (small tag under 6: `3! = 6`).
  L3 `720 − 360 + 72 − 6 = ?`. L4 `= 426` green.
- **recap**: L0 card "Ban forced neighbors: glue each pair into a tile, then subtract and add back", mini 3→4 glue. L1 `<SignOff start={at(scene, 1, 0.1)} text="Keep that pencil moving!" />`.

## Traps in one line each (all checked in verify.py)
A 120: stops after 720 − 600 · B 265: case one alone; also the derangements of 6 numbers · D 310: last − 1 forgotten · E 360: half of 720; also the stop after + 240.

## Thumb
Chip "AMC 10 Practice", hook **"Spot a Safe Order"** ("Order" red). Figure: six big tiles `4 1 6 3 5 2`, a crossed ghost pair `3 4` above. No glued tile, no numbers from the working, no choices.

## Title + thumb pairs considered
1. 3 Then 4 Is Banned: Count the Rows | AMC 10 Counting + "Spot a Safe Order" (picked) · 2. 6 Tiles, 1 Rule: How Many Rows? + "Never 3, 4?" · 3. Can You Dodge Every Next Number? + "Which Tiles Clash?"
4. 1 to 6 in a Row, No Steps Up + "Shuffle and Check" · 5. How Many Shuffles of 1 to 6 Pass? + "Safe or Banned?"
Pick 1 over 2: it shows the rule itself with real numbers, so it reads alone in the feed.
