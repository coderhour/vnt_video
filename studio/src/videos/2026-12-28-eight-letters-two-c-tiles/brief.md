# Build brief: 2026-12-28-eight-letters-two-c-tiles

Question `amc_practice_amc10_counting_template:c5-051` (level 4, no bank figure). Answer **D = 74** (index 3). Variant (A A A B B C C) answer **38**.
Parent: `2026-11-17-letters-no-repeat` (A A A B B B C, one C). Reuse its `parts.tsx` ideas: letter tiles, red pair bars, gap slots, the 20-row board, the bins, the wall strip.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim): "How many ways can the eight letters \(A, A, A, B, B, B, C, C\) be arranged in a row so that no two equal letters are next to each other?"
Choices: A \(42\), B \(66\), C \(70\), D \(74\), E \(148\).

## What differs from the parent (check for leftovers)
- TWO C tiles, eight tiles in the full row. C next to C is also forbidden. Parent numbers 12, 14 (as an answer), 16, 18, 20 (as a choice) and 10 are gone.
- The bins are now FOUR: "0 pairs" (2 rows), "1 pair" (4), "2 pairs" (8), "3 or more" (6). The parent's "2 or more" bin was hopeless; here the 2-pair rows are saved.
- Perfect rows: 21 ways to pick two spots (parent: 7 spots). One-pair rows: 6 ways each (parent: 1).
- Solution 2 has two walls and is sorted by how many ends have a wall (parent: position of one wall). All trap stories and the variant are new.

## Coordinates (checked)
- Tiles: A green `#0cc281` tint, B purple `#7b61ff` tint, C amber. Red `#ef4343` bar under two touching equal tiles.
- Eight-tile row: tile 120, gap 20, width 1100, x from 410. Seven-tile row (variant): width 960, x from 480.
- Six-tile row with slots: tile 120 and a 60-wide dashed slot before, between and after: 6 x 120 + 7 x 60 = 1140, x from 390. Slots 1 to 7, left to right.
  Five-tile variant row: 5 x 120 + 6 x 60 = 960, x from 480, slots 1 to 6.
- 20-row board: 4 columns x 5 rows, cell 440 x 100, from (80, 250) to (1840, 750); mini tile 52, pitch 60 (row 352 wide). Order = `rows("AAABBB")` in verify.py.
- Row lists: use `one`, `two` and `more` from verify.py. 1 pair: ABABBA, ABBABA, BAABAB, BABAAB. 2 pairs: AABABB, AABBAB, ABAABB, ABBAAB, and BAABBA, BABBAA, BBAABA, BBABAA.
  3 or more: AAABBB, ABBBAA, AABBBA, BBBAAA, BAAABB, BBAAAB.

## Not on screen too early
- 74 (outside the choice row) not before twopair L4, after the pause. No counter may sweep through 42, 66, 70 or 74.
- Nothing about rescuing broken rows before aside. Bin sizes only when spoken; the "3 or more" bin never gets a number.
- 38 not before variant-answer L4, after the pause. 15, 20 and 3 only on their own lines. Don't show how many rows A A A B B has.

## Scenes
- **intro** L0: the eight loose tiles from frame 0, jostling; "100+?" and "fewer?" chips on "Guess now". No answer choices.
- **question**: L0 prompt card, tiles settle as A A A B B B C C, each group glows as named. L1 marks "no two equal letters are next to each other". L2 choices as read.
- **asked**: L0 name line (shared clip), card stays. L1 `A A`, `B B`, `C C`, each with a red bar and a cross. L2 row **A C B A B C A B**, green check.
- **try1**: pause card, prompt and choices visible.
- **aside**: L0 both C tiles lift off and park top right. L1 the 20-row board builds row by row, "20 rows". L2 two sample drops on one row: a C splits a red pair (bar goes);
  then both C tiles in one slot, red bar under C C, cross. L3 red pair bars light on the board; four empty bins with labels.
- **zero**: L0 A B A B A B and B A B A B A go to the green "0 pairs" bin. L1 the first row large, two C tiles hover over two dashed slots. L2 number the 5 inner slots, then the 2 ends,
  `5 + 2 = 7` (then relabel 1 to 7 left to right). L3 left C on slot 1, slots 2 to 7 light (6); left C on slot 2, slots 3 to 7 light (5). Step from slot to slot. L4 `6 + 5 + 4 + 3 + 2 + 1 = 21`. L5 `2 x 21 = 42`, then "not yet".
- **onepair**: L0 four rows go to the amber "1 pair" bin. L1 A B B A B A large, red bar under B B, a C drops between them: A B C B A B A. L2 the other C hops over the six other slots, each allowed
  (the used slot is greyed). L3 `4 x 6 = 24`, `42 + 24 = 66`.
- **twopair**: L0 eight rows go to the "2 pairs" bin, two columns of four: A starters and B starters. L1 A A B B A B large, two red bars, one C into each. L2 result **A C A B C B A B**, green check;
  `8 x 1 = 8`. L3 the rest go to the grey "3 or more" bin; one of them (A A A B B B) shows bars left over after two C tiles. L4 `66 + 8 = 74` on "seventy-four", badge **D · 74**. Strong motion beat.
- **wall**: L0 two C tiles grow into tall walls inside A B C B A B C A; pieces boxed. L1 inside one piece the first letter fills the rest. L2 even piece A B A B: "2 A + 2 B", and its partner B A B A, `2 ways`.
  L3 odd pieces A B A ("one extra A") and B A B ("one extra B") side by side, "3 A + 3 B together". L4 the pair A B A | B A B and B A B | A B A, `2 ways`.
- **cases**: a table with three blocks: walls at both ends, one end, no end. Pieces drawn as bars with their lengths; even bars tagged x2, an odd pair tagged x2 once.
  L0 C [6] C: **2**. L1 C [ ] C [ ], `? + ? = 6`. L2 1+5, 3+3, 5+1: 2 each, **6**. L3 2+4, 4+2: `2 x 2 = 4` each, **8**. L4 `6 + 8 = 14`, mirrored block, `14 x 2 = 28`.
  L5 [2] C [2] C [2]: `2 x 2 x 2 = 8`. L6 4,1,1 / 1,4,1 / 1,1,4: `2 x 2 = 4`, `3 x 4 = 12`. L7 the six orders of 3,2,1: `6 x 4 = 24`.
  L8 `2 + 28 + 8 + 12 + 24 = 74`, green check. L9 tag "a few special letters split the row".
- **traps**: one red card per choice. L0 A: `2 x 21 = 42`, the 1-pair and 2-pair bins flash "missed". L1 B: `42 + 24 = 66`, the 2-pair bin flashes. L2 C: `66 + 4 = 70`, the four A starters kept, the four B starters faded.
  L3-L4 E: two C tiles tinted differently swap places, the tints fade and the rows are identical; `2 x 74 = 148`.
- **variant**: L0 tiles A A A B B C C with the missing third B as a faint outline. L1 prompt card "How many ways can the letters A, A, A, B, B, C, C be arranged in a row so that no two equal letters are next to each other?" **try2**: pause card.
- **variant-answer**: L0 C tiles park, bins return. L1 A B A B A with 6 slots, `5 + 4 + 3 + 2 + 1 = 15`. L2 A A B A B, A B A A B, B A A B A, B A B A A: one C splits the pair, `4 x 5 = 20`.
  L3 B A A A B becomes B A C A C A B (green check), then A A B B A and A B B A A: **3**; A A A B B and B B A A A go grey (three pairs each). L4 `15 + 20 + 3 = 38`, badge **38**. Second strong beat.
- **recap**: L0 C tiles parked, the bins as icons. L1 C tiles split two red bars, which turn green; on another row a spare C roams the slots. L2 `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Traps in one line each
A 42: perfect rows only · B 66: stops after the one-pair rows · C 70: half of the eight two-pair rows · E 148: treats the two C tiles as different.

## Thumb
Chip "AMC 10 Practice", hook **"Keep Them Apart!"** ("Apart!" red). Figure: the eight loose tiles A A A B B B C C, big, with a red bar under two touching B tiles and a "?" badge.
No C tile between equal letters (that is the key idea), no numbers.

## As built (differs from the plan above)
- Bins are shrunk to a strip at the bottom (`Shelf sh`) while a large row is on screen; the active bin is named by a top-left Tag. Row positions come from `words.json` (`wf`).
- cases: pieces are drawn as bars, the five totals collect in a ledger at the right; traps: one big card per choice with four bin chips.
- Thumb: two rows of loose tiles (A B A C / B B C A), red bar under the touching B B, "?".
- Review changes: choices on the `asked` card; live "N spots" count in zero L3; cases L7 opens with 3 C 2 C 1; variant-answer keeps a row of totals (15, 20, 3) at the bottom.
