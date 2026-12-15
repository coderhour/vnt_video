# Build brief: 2026-12-15-no-step-up-pairs

AMC 10-style explainer (app-first), question `amc_practice_amc10_mixed_template:c4-136` (difficulty 5).
Answer **309** = **Choice A** (index 0). Variant (orderings of 1–6 with no k immediately followed by k+2) answer **362**.
`narration.json` (48 lines, `caption_digits` on, plus a `captions` override map for lines where a lone "one" must show as 1
or "k plus one" as k + 1) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line; if you reword a line that has a `captions` entry, update that key too). Line numbers below are 1-based within
each scene. Coordinates in px on 1920×1080 (y down). Stage above y ≈ 860.
Near-twin check: nearest by wording `2026-12-01-halfway-digit-numbers` is a different problem (digit means). Same batch,
same objects (cards 1–6, glue trick): `2026-12-15-clean-card-pairs` and the AMC 8 glue videos (`2026-11-18-address-letters`)
— keep visuals different: no playing-card shuffle animation; use flat numbered TILES (rounded squares), not cards.

**No figure / no geometry.** Counting video: a row of six number tiles, glued tiles, and equation rows. Nothing to scale.

Bank prompt (verbatim on the question card):
"How many orderings of the numbers \(1, 2, 3, 4, 5, 6\) have no place where a number \(k\) is immediately followed by
\(k+1\)? (For example, \(1, 3, 4, 2, 6, 5\) is not allowed, because \(3\) is immediately followed by \(4\).)"
Choices in order: (A) 309, (B) 360, (C) 411, (D) 600, (E) 720.

Hook pattern: **direct challenge to the viewer** (plain question, assigned name Marguerite): "Could you count Marguerite's
card lineups that never step up by one?" No size claim, no method, no choice ruled out.

## Global rules
- Full question card AND the A–E choice row on screen by ~8 s (question L2–L5; the choice row lands on question L5 at the
  latest, and the card text should be up by L2/L3).
- Never show 309, a ✓ on A, the running total, "−1", or any I-E sum before sol1-total L3. The terms 600 / 240 / 60 / 10 / 1
  appear only on the lines that say them.
- sol2: never show 53, 11, 265, 44 before their lines (sol2-build L3–L5); "309 again" only on sol2-build L6.
- Never show 362, "480", "144", or any variant term before variant-answer L2; 362 only on variant-answer L3. The variant
  and try2 cards show only the variant question (no choices).
- Every spoken result stays on screen ≥ 2 s. Shown == said: numbers listed per line below are the full set of NEW numbers.
- Never write chained equations (`5×120=600−…`): one equation per row. Use `!` for factorial on screen (6! = 720) since the
  voice says "six factorial". Fractions: none.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Trap cards red `#ef4343`; the correct count and the ✓ green `#21c45d`. Glued tiles: a purple `#7b61ff` outline joining
  the two (or more) tiles into one rounded block. A banned link inside a row: a red underline + small "✗".
- Answer reveals (sol1-total L3, sol2-build L6, variant-answer L3): chime at the END of the line.

## Shared visual: the tile row
Six rounded tiles 120×120, gap 24, numbers 64 px, centered at y ≈ 220 in solution scenes (scale 0.8). A "link" k→k+1 is
shown as the two tiles snapping together (gap → 0) with a purple outline around the pair = one tile. Tile counter chip on
the right ("5 tiles", "4 tiles"…) when the narration says a tile count.

## Scenes
### intro (chapter "The question" at 0:00), 1 line
Frame 0: the six tiles 1–6 in a shuffled row (use 2, 5, 1, 4, 6, 3 — it has no k→k+1, so it is a legal lineup; don't
say so). A small "Marguerite's lineup" label above. On "step up by one", flash a ghost pair "3 4" with a red ✗ above the row.
Numbers: 1–6 (tiles), 1.

### question, 5 lines
Tiles shrink to the top; prompt card below (KaTeX, verbatim), up from L2.
- L1 "Hi, I'm Vantee.": card fades in.
- L2: highlight "orderings of 1, 2, 3, 4, 5, 6". Numbers 1–6.
- L3: highlight "k is immediately followed by k+1".
- L4: the example row 1 3 4 2 6 5 as tiles; red underline under 3 4. Numbers 1, 3, 4, 2, 6, 5.
- L5: the choice row (A) 309 (B) 360 (C) 411 (D) 600 (E) 720 slides in, value by value as spoken.

### asked, 2 lines
- L1: five small link chips appear one by one: "1→2", "2→3", "3→4", "4→5", "5→6" (red outlines, "banned").
- L2: chip "5 links to avoid"; then a green chip "4→3 is fine ✓" (going down). Numbers 5, 4, 3.

### try1 (pause, hold 5)
PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

### sol1-glue (chapter "Solution 1: glue and correct"), 4 lines
- L1: row `6! = 720` (all orderings). Then a red "− bad ones" tag. Numbers 6, 720.
- L2: tiles 1–6 at top; 3 and 4 slide together and fuse into one purple tile "34".
- L3: now 5 tiles (1, 2, 34, 5, 6) shuffle slowly once (step through 2–3 orders, never through overlapping states);
  row `5! = 120`; tile counter "5 tiles". Numbers 5, 120.
- L4: the five link chips again, each with "120" under it; row `5 × 120 = 600`. Numbers 5, 120, 600.

### sol1-overlap, 4 lines
- L1: the row **6 2 1 3 4 5** (its only links are 3→4 and 4→5; checked in verify.py). Two red underlines under
  3 4 and 4 5; a "×2" stamp ("subtracted twice"). Numbers 3, 4, 5, 2.
- L2: grid of the C(5,2) = 10 link pairs as small chip pairs, filled one by one quickly; label "10 ways". Numbers 10, 2, 5.
- L3: two examples side by side: links 3→4 + 4→5 glue into ONE tile "345" + tiles 1, 2, 6 → 4 tiles; links 1→2 + 4→5 →
  tiles "12", "45", 3, 6 → 4 tiles. Tile counter "4 tiles". Numbers 2, 4.
- L4: rows `4! = 24` then `10 × 24 = 240` with a green "+ add back". Numbers 4, 24, 10, 240.

### sol1-more, 3 lines
Table on the right with columns: links forced | choices | tiles | orders each | total | sign. Fill rows as spoken:
- (already shown dimly from before) 1 | 5 | 5 | 120 | 600 | − ; 2 | 10 | 4 | 24 | 240 | +.
- L1: row 3 | 10 | 3 | 6 | 60 | − . Numbers 3, 10, 6, 60.
- L2: row 4 | 5 | 2 | 2 | 10 | + . Numbers 4, 5, 2, 10.
- L3: row 5 | 1 | 1 | 1 | 1 | − ; show the single tile "123456". Numbers 5, 1.
(The first two rows appear at L1 start as a quick recap; they were already said.)

### sol1-total, 3 lines
- L1: one long row `720 − 600 + 240 − 60 + 10 − 1`, each term lighting as it is said (one row, no "=" yet).
- L2: "= ?" appears; nothing else.
- L3: `= 309` in green, the (A) 309 choice chip gets ✓, chime at line end. Hold 1.2 s.

### sol2-erase (chapter "Solution 2: erase the six"), 6 lines
- L1: a good row of 1–6: **3 6 4 1 5 2**? check: 3→6, 6→4, 4→1, 1→5, 5→2: no links ✓. Show it. Numbers 1, 6.
- L2: the 6 tile lifts out; 3 and 4 slide together → they now form a banned link 3→4 (red underline). Text "at most 1 new
  link". Numbers 6, 1. (This row is a case-two example; use it for L5 too.)
- L3: Case one card: a good row of 1–5, **2 5 1 4 3** (no links ✓), with 6 slot markers (before, between, after); the
  slot right after 5 crossed red. Numbers 6, 5.
- L4: "5 spots each" → row `each good row of 1–5 → 5 rows of 6`. Numbers 1, 5, 5, 6.
- L5: back to the L2 example: 6 sits inside 3 _ 4 and splits the link 3→4. Case two label.
- L6: glue 3,4 into one tile → tiles 1, 2, 34, 5 = 4 tiles; label "good row of 4 tiles"; chips "1→2, 2→3, 3→4, 4→5"
  = 4 pairs. Numbers 4, 4.

### sol2-build, 7 lines
Write G(n) on screen (caption says "good of n"): small legend "G(n) = good orderings of 1…n".
- L1: `G(6) = 5 × G(5) + 4 × G(4)`. Numbers 6, 5, 4.
- L2: general rule as text (no algebra needed): "same rule at every size"; list G(2): `2 1` → 1; G(3): `1 3 2`, `2 1 3`,
  `3 2 1` → 3. Numbers 2, 1, 3. A ladder/table G(2)…G(6) on the right fills from here.
- L3: `G(4) = 3 × 3 + 2 × 1` then next row `G(4) = 11`. Numbers 4, 3, 3, 2, 1, 11.
- L4: `G(5) = 4 × 11 + 3 × 3`, then `G(5) = 53`. Numbers 5, 4, 11, 3, 3, 53.
- L5: `G(6) = 5 × 53 + 4 × 11`, then `G(6) = 265 + 44`. Numbers 6, 5, 53, 4, 11, 265, 44.
- L6: `G(6) = 309` green, chime at end.
- L7: tip chip "Numbers grow? One quick step per size".

### traps (chapter "Common traps"), 4 lines — one red card per line, each with the choice letter + value
- L1: (E) 720 — "every ordering: 6! = 720".
- L2: (D) 600 — "5 × 120 only; overlaps never fixed".
- L3: (B) 360 — two rows: `720 − 600 + 240` then `= 360` ("stopped after the pairs").
- L4: (C) 411 — "rows WITH a banned link" and row `720 − 309 = 411` (shown, not said; it's the reason). Numbers 411.
  (All four stories are from the bank's choice_notes.)

### variant (chapter "Your turn: jumps of two"), 2 lines
- L1: card "Orderings of 1, 2, 3, 4, 5, 6 with no k immediately followed by k + 2". Numbers 2.
- L2: four red link chips "1→3", "2→4", "3→5", "4→6"; "How many orderings avoid all 4?". Numbers 1, 3, 2, 4, 5, 6, 4.

### try2 (pause, hold 5): Countdown 5, variant card visible.

### variant-answer (chapter "Jumps of two: the answer"), 3 lines
- L1: tiles 1, 3, 5 snap into one purple tile "135" (links 1→3 and 3→5); chip "4 links". Numbers 4, 1, 3, 5.
- L2: one row `720 − 4 × 120 + 6 × 24 − 4 × 6 + 2`, terms lighting as said (the last "+ 2" = all 4 links → 2 tiles).
  Numbers 720, 4, 120, 6, 24, 4, 6, 2.
- L3: `= 362` green, chime at end. Hold 1.2 s.

### recap (chapter "Recap"), 2 lines
- L1: key-idea card: "Ban forced neighbors: glue each pair into a tile, then subtract and add back." with a mini 3→4 glue
  animation.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Deal a few cards tonight and hunt for a step up by one. Until we meet again!" />`

## Thumb (SKILL §7)
Chip "AMC 10 Practice". Hook text: **"No Step Ups Allowed"** (≠ title words). Figure: six big tiles in a row 2 5 1 4 6 3
with one ghost pair "3 4" crossed red above. No answer, no choices.

## Title + thumb pairs considered
1. Never k Then k+1: Orderings of 1 to 6 | AMC 10 Counting — "No Step Ups Allowed"  ← picked
2. Permutations of 1–6, Never k Then k+1 | AMC 10 Counting — "Dodge Every Link?"
3. 1 to 6 in a Row, No k Right Before k+1 | AMC 10 Counting — "3 Then 4? Banned"
4. No Number Right Before the Next One | AMC 10 Counting — "Glue the Pairs?"
5. Line Up 1–6, Never Step Up by One | AMC 10 Counting — "Count the Good Rows"
Pick 1 over 2: the hook ("Never k Then k+1") comes first and reads alone; "Orderings" matches the bank wording, and
"permutations" is in the description line for search.
