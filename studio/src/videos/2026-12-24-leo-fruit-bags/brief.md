# Build brief: 2026-12-24-leo-fruit-bags
AMC 8-style, `amc_practice_amc8_number_theory_template:c1-310` (level 4). Answer **2** (choice B, index 1): n = 54 and 90. Variant (75 apples, most bags 15, 100 < n < 200): **6**: 105, 120, 135, 165, 180, 195.
Parent: `2026-11-19-pencils-pens-packs` (TWIN). Change every label: pencils → apples (red), pens → oranges (orange), packs → bags, 60 → 72, 6 packs → 18 bags, badge stays "AMC 8-style".
Prompt (verbatim): "Leo has \(72\) apples and \(n\) oranges, where \(50 < n < 100\). The greatest number of identical fruit bags he can make, using all the fruit, is \(18\). How many values of \(n\) are possible?"
Choices A–E: 1, 2, 3, 4, 5.
`narration.json` + `verify.py` are the contract. L = line, 1-based in its scene (`at()` is 0-based). Stage above y ≈ 860 on 1920×1080. The bank has no figure, and nothing before the pauses is drawn to scale.
## Not on screen before
- Multiples of 18: `sol1-list` L2. Survivors 54 and 90 as a pair in green, the count 2, ✓ on B: `sol1-cross` L7 (L5 gives each a small ✓, no counter). Oranges per bag before `sol2`: always "?".
- Variant: the count 6 only on `variant-answer` L6. In L2, `15 × 6 = 90` contains a 6: keep it plain, struck red with its row.

## Scenes
- **intro** (parent intro): a heap of apples, a heap of oranges (both uncountable), a row of empty paper bags running off the frame. No numbers.
- **question** (parent question): L1 card in. L2 "72 apples, n oranges". L3 "50 < n < 100". L4 "18 bags = the most". L5 "how many n?", choice row, chips pulse as read.
- **asked** (parent asked): L1 one bag open, "same apples, same oranges", counts "?". L2 "nothing left over". L3 "18 = the MOST bags". L4 "18 = greatest common factor of 72 and n".  **try1**: PauseCard, countdown 5.
- **sol1-list** (replaces the 4×4 grid): L1 "bags split 72 AND n". L2 `18, 36, …`, 36 struck by the wall at 50. L3 54, 72, 90 as three big cells, 108 struck by the wall at 100, tag "3 to test".
- **sol1-cross**: L1 "more than 18 bags?". L2 chips `72 ÷ 1 = 72`, `72 ÷ 2 = 36`, `72 ÷ 3 = 24`; `72 ÷ 4 = 18` in grey. L3 "splits n too? beats 18". L4 cell 72: "72 bags!", one apple + one orange, red X.
  L5 cells 54 and 90 against chips 24, 36, 72: all red ✗ on the chips, a small ✓ on the cell. L6 "how many?". L7 big **2**, ✓ on B, chime at line end.
- **sol2** (parent sol2): L1 `72 ÷ 18 = 4` apples per bag. L2 `n = 18 × k`, tiles k = 3, 4, 5. L3 a bag with 4 apples + 4 oranges splits into four small bags. L4 bags 4 + 3 and 4 + 5 stay whole, tag "no shared factor".
  L5 tiles 3 and 5 green, "2 values". L6 pill "Big limit? Look in the bag".
- **traps** (red cards): L1 C 54, 72, 90; 72 → "72 bags". L2 E 18, 36, 54, 72, 90, counter 5. L3 18 and 36 behind the wall at 50; 72 struck. L4 D 18, 36, 54, 90, counter 4. L5 A only 54, then 90 slides in.
  L6 "a great habit". L7 parent's last trap card: oranges per bag vs apples per bag ✓, vs number of bags ✗.
- **variant** / **try2**: card "75 apples, n oranges, 100 < n < 200, most bags: 15". Countdown 5.
- **variant-answer** (parent k-strip): L1 `75 ÷ 15 = 5`, `n = 15 × k`. L2 `15 × 6 = 90` ✗, `15 × 14 = 210` ✗. L3 tiles 7 … 13, tag "7 numbers". L4 red X on 10. L5 "how many?". L6 big **6**, chime at line end.
- **recap**: L1 `n = bags × k`, k = oranges in each bag. L2 "18 is the most when k shares no factor bigger than 1 with the 4 apples". L3 `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Traps, one line each
A 1 = stopped at 54 · C 3 = kept 72, which allows 72 bags (bank note) · D 4 = multiples of 18 below 100 without 72, but 18 and 36 are too small · E 5 = every multiple of 18 below 100.

## Thumb
Chip "AMC 8 Practice", hook **"Pack the Oranges"** (last word red). A heap of apples "72", a heap of oranges "?", a row of bags tagged "18" running off the frame. Drop the parent's pencils and hook. No 54, 90, no k tiles.

## As built
- Own files only (`Composition.tsx`, `figs.tsx`, `parts.tsx`); all reveals keyed to `words.json` via `wf`/`sq` (a missing phrase throws). Line 3 of `sol1-cross` says "divides the number n" (plain "splits n" was heard as "then").
- `sol1-list`: one row of cells 18 36 | 54 72 90 | 108 with walls "n > 50" / "n < 100". `sol1-cross`: pills + `72 ÷ d`, cells 54 72 90 below, choice row at the bottom (B ✓ on "choice b"), big "2" on "two values".
- `sol2`: 6 bags (4 apples + an orange marked k), then big bag 4+4 splitting into four 1+1 bags, then bags 4+3 and 4+5 (green, ✓), k tiles 3 4 5 (4 crossed). `traps`: one cell row reused for C/E/D/A; last card = two compare rows. `variant-answer`: k tiles 7–13, 10 crossed.
- Thumb: hook "Pack the Oranges", apples "72", oranges "?", bags row with "18".
