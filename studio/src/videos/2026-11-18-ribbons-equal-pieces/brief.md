# Build brief: 2026-11-18-ribbons-equal-pieces

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-324` (difficulty 5). Answer **30, Choice A**.
Variant answer **48** (never shown or said before `variant-answer` L4; the 48 must not appear anywhere earlier).
`narration.json` (50 lines) and `verify.py` are the contract. Don't change the maths or the meaning. Reword a line only for TTS,
and list every reworded line. `caption_digits` is on (captions show 180, 15, 165...). If a caption still has a lone number word, add a
`captions` override in `narration.json` like `2026-11-18-two-clocks-drift` does.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860.
Hook pattern: **real-world setup** (a craft teacher snips two ribbons into 12 equal pieces).

The bank has **no figure**. Choices (letters fixed): **A 30, B 60, C 90, D 120, E 150**.
Question card text: "Two ribbons have a total length of 180 cm. Both are cut into pieces of the same whole-number length, as long as
possible, with nothing left over, giving 12 pieces in all. The two ribbons differ in length by less than 100 cm. How much longer is the
longer ribbon, in cm?"

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **Ribbon 1** (the shorter / first count) = violet `#7b61ff`. **Ribbon 2** (the longer / second count) = orange `#f59e0b`.
- Cut marks = white dashed vertical lines across a ribbon. 15-cm piece = a light segment between cut marks.
- A **longer piece that also fits** (the "share a factor" problem) = error red `#ef4343` bracket + label, e.g. `30 cm fits both!`.
- Kept pair = primary green `#0cc281` outline/✓. Crossed-out pair = grey with a red strike line.
- Answer = success `#21c45d`. Traps = error `#ef4343` card border + ✗. Text `#333333`.

## Shared pieces
- `Ribbon`: a rounded bar, height 56 px, drawn to scale **8 px per cm**, left end at **x = 240**. A ribbon of L cm spans x = 240 → 240 + 8L.
  Main layout: ribbon 1 at y = 330, ribbon 2 at y = 450 (centres). Length label at the right end (≥ 48 px, e.g. `75 cm`).
  Lengths used: 15 cm → x 240–360; 30 → 240–480; 45 → 240–600; 60 → 240–720; 75 → 240–840; 105 → 240–1080; 120 → 240–1200;
  135 → 240–1320; 150 → 240–1440; 165 → 240–1560. Variant (same 8 px/cm): 60 → 240–720; 108 → 240–1104.
- `Cuts(step)`: dashed cut marks every `step` cm (15 cm = every 120 px; 30 cm = 240 px; 45 cm = 360 px; 60 cm = 480 px; variant 12 cm = 96 px).
  Cut marks animate in left to right (a small scissors icon may travel along). Never show 15-cm cuts before `sol1` L2.
- `Gap brace`: a brace between the right ends of the two ribbons, labelled `? cm` or the number, under ribbon 2.
- Pairs table (sol1 / sol2): a right-hand panel x 1180–1840, y 150–820, one row per split, `1 + 11`, `2 + 10`… at ≥ 52 px.
  When a ribbon pair is drawn over this panel area, shrink the panel to x 1500–1860 or hide it; ribbons and text must not overlap.
- Never tween one ribbon pair into another (a sliding length would pass through other gaps, including the answer 30); swap pairs with a fade.
- Every spoken number is listed below as on-screen for its line. Shown == said.

## Scenes

**intro** (chapter "The question"; 1 line, 14 words, ≤ 6 s; figure from frame 0)
- Frame 0: two ribbons (violet, orange) of clearly unequal length (about 1 : 2 visually, not 5 : 7), no length labels, no cut marks, a scissors icon. On "snips … twelve equal pieces": the scissors glide once along both ribbons and
  little coloured confetti-like pieces fall into a neat row of **12 equal tiles** below (y ≈ 650), counted 1–12 as small chips. "no scraps left": a
  small ✓ "no scraps". Shown: 12. Don't label piece length.

**question** (no chapter; full question card on screen by ~7 s)
- L1 the ribbons shrink to a top strip (y ≈ 120–200); question card below (x 120–1800, y 260–760, ≥ 46 px). Mark-sweep `180 cm`. Shown: 180.
- L2 Mark-sweep `same whole-number length, as long as possible, with nothing left over` (sweep `as long as possible` in red/strong).
- L3 Mark-sweep `12 pieces in all` and `less than 100 cm`. Shown: 12, 100.
- L4 Mark-sweep `How much longer is the longer ribbon`.
- L5 choice row `(A) 30  (B) 60  (C) 90  (D) 120  (E) 150` (≥ 56 px) under the card, each chip lighting as it's read. Shown: 30, 60, 90, 120, 150.
- L6 name line; nothing new.

**asked** (no chapter, 2 lines)
- L1 three fact chips in a row: `180 cm total`, `12 equal pieces`, `gap < 100 cm`, popping in as said. Shown: 180, 12, 100.
- L2 goal chip (green outline) `gap = ? cm` with the Gap brace on the two ribbons; then a red-outlined chip `as long as possible` with a small eye icon. Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row visible.

**sol1** (chapter "Solution 1: list the splits")
- L1 the 12 tiles row from the intro (y ≈ 700), a brace over all 12: `180 cm`. Row (KaTeX, y ≈ 200): `180 \div 12 = 15`. Shown: 12, 180, 12, 15.
- L2 each tile gets a `15` label (or one tile labelled `15 cm`). The tile row splits into two groups by colour (violet | orange) with a
  `?` + `?` = `12` row above. No specific split drawn yet (use a blurred divider, or just the `? + ? = 12` row). Shown: 15, 12.
- L3 pairs table builds row by row: `1 + 11`, `2 + 10`, `3 + 9`. Shown: 1, 11, 2, 10, 3, 9.
- L4 rows `4 + 8`, `5 + 7`, `6 + 6`. Shown: 4, 8, 5, 7, 6, 6.

**sol1-check** (no chapter; ribbons at main layout, pairs table on the right, narrowed)
- L1 highlight row `2 + 10`. Ribbons: violet 30 cm (x 240–480) and orange 150 cm (x 240–1440) with 15-cm cuts (2 and 10 pieces).
  Rows `2 \times 15 = 30`, `10 \times 15 = 150`. Shown: 2, 10, 15, 30, 150.
- L2 the 15-cm cuts fade; 30-cm cuts (every 240 px) draw in on both ribbons; red bracket over one 30-cm piece `30 cm fits both!`. Shown: 30.
- L3 row `2 + 10`: a red tag `share 2` and the 15-cm label struck: `15 cm: not longest ✗`. Shown: 2, 10, 15, 2.
- L4 rule card (y ≈ 760, full width ≤ 1640): "counts share a factor bigger than 1 → longer pieces fit". Shown: 1.
- L5 rows `3 + 9` (tag `share 3`), `4 + 8` (`share 4`), `6 + 6` (`share 6`) each get a red strike in turn; `2 + 10` struck too. Shown: 3, 9, 3, 4, 8, 4, 6, 6, 6.
- L6 rows `1 + 11` and `5 + 7` glow green, tags `share only 1`; small note `→ 15 cm is the longest piece`. Shown: 1, 11, 5, 7, 1, 15.

**sol1-limit** (no chapter)
- L1 ribbons for 1 + 11: violet 15 cm (x 240–360, one piece), orange 165 cm (x 240–1560), 15-cm cuts. Rows `1 piece = 15 cm`, `11 \times 15 = 165`,
  brace `165 - 15 = 150`. Shown: 15, 11, 165, 150.
- L2 `150 < 100`? → red ✗ (show as `150 \not< 100` or "150 is not less than 100"), row `1 + 11` struck. Shown: 150, 100.
- L3 ribbons for 5 + 7: violet 75 cm (x 240–840, 5 pieces), orange 105 cm (x 240–1080, 7 pieces). Rows `5 \times 15 = 75`, `7 \times 15 = 105`,
  `75 + 105 = 180 ✓`. Shown: 5, 15, 75, 7, 105, 180.
- L4 Gap brace from x 840 to 1080 on the orange ribbon (exactly 2 pieces); row `105 - 75 = 30`; Answer badge `30 cm: Choice A` (chime at END of the line). Shown: 105, 75, 30, A.

**sol2** (chapter "Solution 2: odd pairs only"; no ribbons needed, a parity panel left + pairs list right)
- L1 chip "faster: odd pairs".
- L2 row `? + ? = 12` with `12` tagged `even`; two option chips: `even + even`, `odd + odd`. Shown: 12.
- L3 `even + even` chip gets a red strike + tag `share 2`; `odd + odd` glows green. Shown: 2.
- L4 list `1 + 11`, `3 + 9`, `5 + 7`; then `3 + 9` struck with tag `share 3`. Shown: 1, 11, 3, 9, 5, 7, 3.
- L5 next to `1 + 11`: `11 - 1 = 10` pieces apart, `10 \times 15 = 150`, red `≥ 100 ✗`. Shown: 1, 11, 10, 10, 15, 150 (the 100 limit tag).
- L6 next to `5 + 7`: `7 - 5 = 2` pieces apart, `2 \times 15 = 30 ✓`, small `30 again`. Shown: 5, 7, 2, 2, 15, 30.
- L7 tip card: "counts add to an even number → test only the odd pairs". (No numbers.)

**traps** (chapter "Common traps"; one red-bordered card per wrong choice, the choice chip on the card, mini ribbons at 6 px/cm inside the card if room, else full layout)
- L1 card **E 150**: ribbons 15 and 165 cm (pair chip `1 + 11` small), `165 - 15 = 150`, red tag `150 is not < 100`. Shown: 150, 15, 165, 100.
- L2 card **D 120**: pair `2 + 10`, ribbons 30 and 150 cm, `150 - 30 = 120`. Shown: 120, 2, 10, 30, 150.
- L3 30-cm cut marks on both ribbons, piece count chips `1` and `5`, row `1 + 5 = 6 pieces ✗` (not 12); then tag `120 is not < 100 ✗`. Shown: 30, 1, 5, 6, 120, 100.
- L4 card **C 90**: pair `3 + 9`, ribbons 45 and 135 cm, `135 - 45 = 90`. Shown: 90, 3, 9, 45, 135.
- L5 green tag `90 < 100 ✓`, then 45-cm cuts on both, `1 + 3 = 4 pieces ✗`. Shown: 100, 45, 1, 3, 4.
- L6 card **B 60**: pair `4 + 8`, ribbons 60 and 120 cm, `120 - 60 = 60`. Shown: 60, 4, 8, 60, 120.
- L7 60-cm cuts on both, `1 + 2 = 3 pieces ✗` vs `12`. Shown: 60, 1, 2, 3, 12.
- L8 habit card: "Found the piece size? Check that no longer piece fits both." (No numbers.)
  Every row on these cards is a true equation; the ✗ marks the failed condition, not the arithmetic.

**variant** (chapter "Your turn: a variant")
- L1 new card: two ribbon icons, `168 cm total`, `14 equal pieces` (same rules: same whole-number length, as long as possible, nothing left over). Shown: 168, 14.
- L2 `gap < 60 cm`, `how much longer?`. Shown: 60.

**try2** pause card `<Countdown seconds={5}>`, variant card visible. No numbers beyond 168, 14, 60.

**variant-answer** (no chapter)
- L1 row `168 \div 14 = 12`, chip `12 cm pieces`. Shown: 168, 14, 12.
- L2 tag `14 even → odd pairs`; list `1 + 13`, `3 + 11`, `5 + 9`, `7 + 7`. Shown: 14, 1, 13, 3, 11, 5, 9, 7, 7.
- L3 `7 + 7` struck, tag `share 7`; the other three get green `share only 1`. Shown: 7, 7, 7, 1.
- L4 beside each kept pair: `13 - 1 = 12`, `11 - 3 = 8`, `9 - 5 = 4`; then `12 \times 12 = 144`, `8 \times 12 = 96`, `4 \times 12 = 48`. Shown: 12, 8, 4, 12, 144, 96, 48.
- L5 `144` and `96` get red `not < 60`; `48 < 60 ✓`. Ribbons 60 cm (x 240–720) and 108 cm (x 240–1104) with 12-cm cuts (5 and 9 pieces),
  rows `5 \times 12 = 60`, `9 \times 12 = 108`; Answer badge `48 cm` (chime at END of the line). Shown: 48, 60, 5, 12, 60, 9, 108, 48.

**recap** (chapter "Recap")
- L1 card: `ribbon = piece size × count` with the 75 / 105 ribbons and their 15-cm cuts (5 and 7) as the picture. (The answer is already out, fine.)
- L2 two checklist items: "counts share no factor bigger than 1 (or longer pieces fit)" ✓, "check the limit" ✓. Shown: 1.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Happy snipping!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook at 96 px: **"How Much Longer?"**
- Figure: two thick ribbons (violet, orange) of clearly unequal length, NOT at a 5 : 7 ratio and with **no cut marks** (e.g. about 1 : 2),
  a big scissors icon, a chip `180 cm total` and a chip `12 equal pieces`, a `? cm` brace between the ribbon ends.
  No 15, no 30, no choice row, no captions.

## meta.json text (step 7)
- **title** (68 chars): `Two Ribbons, 12 Equal Pieces: How Much Longer? | AMC 8 Number Theory`
- **description**:
```
Two ribbons, 180 cm in all, are cut into 12 equal pieces, as long as possible. How much longer is the longer ribbon?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on factors and multiples: cutting two ribbons into equal pieces, solved by listing the splits and checking the longest piece, then a faster odd-pairs shortcut (Level 5 of 5).
Find the piece size, list every way to share the pieces, and see why "as long as possible" rules most of them out.
Each wrong choice gets its own check, so you can see exactly where it breaks.
Try the variant at the end: 168 cm of ribbon, 14 pieces.

<chapter lines from tts.py>
```
- **pinned_comment**: `Two ribbons total 180 cm. Both are cut into pieces of the same whole-number length, as long as possible, with nothing left over: 12 pieces in all. The ribbons differ by less than 100 cm. How much longer is the longer ribbon? Comment your answer before you watch the solution!`
- `"created": "2026-11-18"`, `"question_id": "amc_practice_amc8_number_theory_template:c1-324"`, `"posts": []`.
