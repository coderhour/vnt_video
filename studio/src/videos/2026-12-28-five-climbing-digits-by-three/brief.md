# Build brief: 2026-12-28-five-climbing-digits-by-three

Question `amc_practice_amc10_mock_test_template:c1-622` (AMC 10, level 4). Answer **C = 42** (index 2). Variant (six-digit) answer **30**.
Parent: `2026-12-21-climbing-locker-code` (four-digit, also 42). `narration.json` (54 lines) and `verify.py` are the contract. Lines are
0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px (KaTeX rows >= 56 px, `\dfrac` only), rows end
before x ~ 1880. Badge **"AMC 10-style · Level 4"**. Both pauses `Countdown seconds={5}` with the question card visible. Chime at the END of each reveal line.

Prompt (verbatim): "How many five-digit numbers have digits that are strictly increasing from left to right and are divisible by \(3\)?"
Choices: A \(36\), B \(39\), C \(42\), D \(45\), E \(126\). The bank has no figure; nothing is measured, so nothing is to scale.

## What differs from the parent (don't copy these from its Composition)
- FIVE slots / tiles everywhere (parent: four). The example set is 1 2 4 7 9 (parent 2 4 7 9). `\binom{9}{5} = 126` (parent `\binom{9}{4}`).
- The mix table is new: works = `3·1·1`, `2·3·0`, `2·0·3`, `1·2·2` (parent `2·1·1`, `1·3·0`, `1·0·3`, `0·2·2`). Counts 9, 3, 3, 27.
- Bump: +5 is the same as +2, so the cycle is 0→2→1→0 (parent +1, 0→1→2→0). Example 1 2 4 5 7 (19) → 2 3 5 6 8 (24).
- Trap D is a new story (3 × 3 instead of 3 + 3); trap B drops either of the two 3-set mixes. No "1, 4, 7 takes any fourth digit".
- Variant is six digits, not three: whole groups come in pairs, then two from each group.
- Prompt says "divisible by 3", contest is AMC 10.

## Not on screen too early
- Tiles stay neutral grey until sol1-groups L1 (the colours are the method).
- No "126 sets" before sol1-sets L2 (choice E on the row is fine).
- No 42, no tick on C, no "126 ÷ 3" before sol1-count L7. L6 shows `9 + 3 + 3 + 27 =` with an EMPTY box; L7 fills it.
- No 30 before variant-answer L4; L3 shows `27 + 3 =` with an empty box. The variant card has no choices.
- "42 codes" on Grant's lock only in recap L0.
- Don't show "mod" or "≡", and never chain equations.

## Shared visuals (parent's helpers fit)
- Digit tiles ~110 px, coloured by remainder: 0 (3 6 9) teal `#0cc281`, 1 (1 4 7) violet `#7b61ff`, 2 (2 5 8) amber `#f5a524`.
- Three buckets in a row, each ~480x220, at x = 200, 720, 1240, y = 180, labels "remainder 0 / 1 / 2".
- Five tiles in a row: 110 px wide, pitch 150, first left edge x = 605 (row 605-1315, centred on 960), "<" in the gaps.
- Mix chip: three coloured counts `3 · 1 · 1` = how many from the teal, violet and amber buckets.
- Ring: centre (620, 480), radius 270, 1 at the top, 40° per step clockwise; text to the right from x = 1020.

## Scenes
- **intro** L0: padlock with a five-slot window `? < ? < ? < ? < ?` from frame 0, sticky note "climbs" and "3 divides it", name tag "Grant".
- **question** L0: lock shrinks aside, question card in. L1 highlight "strictly increasing". L2 highlight "divisible by 3". L3 choice row A-E as read.
- **asked** L0: tiles 1 < 3 < 5 < 7 < 8, and 1 1 2 3 4 crossed out (keep 1 2 4 7 9 for sol1-sets). L1: 0 1 2 3 4 crossed out,
  "zero can't lead". L2: rule card "multiple of 3 exactly when the digit sum is".
- **try1**: countdown, question card stays.
- **sol1-sets** L0: loose tiles 7 2 9 4 1. L1: they slide into 1 2 4 7 9 with "<"; chip "1 set → 1 number". L2: `\binom{9}{5} = 126` "sets"; keep it small
  top right for Solution 2.
- **sol1-groups** L0: nine grey tiles in a row, "what's left after taking out 3s?". L1: 3 6 9 fly to bucket 0, 1 4 7 to bucket 1 (coloured on arrival).
  L2: 2 5 8 to bucket 2, "3 in each". L3: strip of five slots `□ + □ + □ + □ + □ = multiple of 3?`.
- **sol1-mixes**: table, one block per count from the teal group: "from group 0 | the others | remainders add to | works?"
  L0: header and first cell "3", the others empty. L1: `1 + 2 = 3` ✓; `1 + 1 = 2` ✗; `2 + 2 = 4` ✗. L2: cell "2": `1 + 1 + 1 = 3` ✓; `2 + 2 + 2 = 6` ✓.
  L3: `1 + 1 + 2 = 4` ✗; `1 + 2 + 2 = 5` ✗. L4: cell "1": `1 + 1 + 2 + 2 = 6` ✓. L5: `1 + 1 + 1 + 2 = 5` ✗; `1 + 2 + 2 + 2 = 7` ✗.
  L6: cell "0": `1 + 1 + 1 + 2 + 2 = 7` ✗; `1 + 1 + 2 + 2 + 2 = 8` ✗. Twelve rows: use two columns (cells 3 and 2 left, 1 and 0 right) so rows stay >= 48 px.
  At the end the ✗ rows fade and four green rows stay.
- **sol1-count**: each green row gets its count. L0: `3·1·1`, all of 3 6 9 lit, "1 way". L1: `3 × 3 = 9`. L2: rows `2·3·0`, `2·0·3`: one teal tile steps out
  in turn (3, then 6, then 9), "3 ways". L3: "3 sets" on `2·3·0`, then "3 sets" on `2·0·3`. L4: `1·2·2`: one teal tile in; one violet out; one amber out; "3 ways"
  under each bucket. L5: `3 × 3 × 3 = 27`. L6: `9 + 3 + 3 + 27 =` with an empty box. L7: box fills 42, C is ticked.
- **sol2** L0: the nine coloured tiles on the ring, each with an arrow one step clockwise. L1: 8 → 9 and 9 → 1 lit; small remainders under the tiles
  go 0→1, 1→2, 2→0. L2: two separate rows, "5 digits: remainder + 5" and "+ 5 is the same as + 2" (5 = 3 + 2, taking out a 3).
  L3: set 1 2 4 5 7, "sum 19, remainder 1", then the bump to 2 3 5 6 8. L4: "sum 24, a multiple of 3" ✓.
  L5: three bins (remainder 0, 1, 2) with arrows 0 → 2, 2 → 1, 1 → 0. L6: `126 ÷ 3 = 42` (126 flies in from the corner).
  L7: chip "Use it when the number of digits is not a multiple of 3".
- **traps** (red cards, correct part green) L0: A `42 - 3 - 3 = 36`, mixes `2·3·0` and `2·0·3` crossed out. L1: B `42 - 3 = 39`, either one crossed out.
  L2: D `3 × 3` in place of `3 + 3`, then `9 + 9 + 27 = 45`. L3: "three 1s OR three 2s", `3 + 3 = 6`, not 9. L4: E "126 = every climbing number, no test for 3".
- **variant**: card "How many six-digit numbers with strictly increasing digits are divisible by 3?" **try2**: countdown with that card.
- **variant-answer** L0: buckets again; whole pairs light in turn: 0 and 1 (remainders add to 3), 0 and 2 (add to 6), 1 and 2 (add to 9). L1: "3 sets"
  (1 3 4 6 7 9; 2 3 5 6 8 9; 1 2 4 5 7 8). L2: two tiles from each bucket, `3 × 3 × 3 = 27`. L3: `27 + 3 =` with an empty box.
  L4: 30. L5: ring turns, "6 digits: + 6 → no change" (don't show 84 or 28).
- **recap** L0: Grant's lock with "42 possible codes"; card "Sort digits by remainder, then count the mixes that work."
  L1: `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 36: drops both `2·3·0` and `2·0·3` · B 39: drops one of them · D 45: 3 × 3 = 9 instead of 3 + 3 = 6 (our story, the bank has none) · E 126: no test for 3.

## Thumb
Chip "AMC 10 Practice", hook **"Crack the Code"** ("Code" red). Figure: padlock with the slots `? < ? < ? < ? < ?` and a "÷ 3" sticky note, big.
No buckets, no coloured digits, no 126. Shares no key word with the title "5 Rising Digits, 3 Divides It: How Many? | AMC 10 Counting".

## As built (differences from the plan above)
- Lock slots are 120 px (five fit the 800 px window). Variant / try2 show a six-slot `? < ? < ? < ? < ? < ?` strip of tiles, not a lock (six slots would be too small).
- sol1-mixes: two columns (cells 3 and 2 left, 1 and 0 right); the failing rows fade after L6, the four green rows stay.
- sol1-count: counts column 9 / 3 / 3 / 27; rows 2 and 3 show 3 6 9 with one tile stepping out in turn; row `1·2·2` is three text lines with "3 ways".
- sol2: bins drawn in the order 0, 2, 1 so the arrows 0 → 2 → 1 → 0 read left to right.
- traps: A/B/D/E-L3 cards show the mix rows (`2·3·0`, `2·0·3`) and the sums; variant-answer: pair labels, three 6-digit sets as coloured digit rows, `3 × 3 × 3 = 27`, `27 + 3 =`, ring turned six steps.
