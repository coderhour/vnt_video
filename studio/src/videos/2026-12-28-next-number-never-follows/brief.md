# Build brief: 2026-12-28-next-number-never-follows

Question `amc_practice_amc10_counting_template:c1-410` (AMC 10, level 4). Answer **309 = Choice C** (index 2). Variant (no k followed
right away by k+3) answer **426**. Parent (same problem, other choices): `2026-12-15-no-step-up-pairs`.
`narration.json` (54 lines, `caption_digits` + a `captions` map) and `verify.py` are the contract. If you reword a line that has a
`captions` entry, update that key too. Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px,
rows end before x ~ 1880. Badge "AMC 10-style · Level 4". Both pauses `Countdown seconds={5}`, question visible. Chime at the END of each reveal line.

Prompt (verbatim): "In how many orderings of \(1, 2, 3, 4, 5, 6\) is no number \(k\) followed right away by \(k+1\)? (For example, \(3\) followed right away by \(4\) is not allowed.)"
Choices: A \(120\), B \(300\), C \(309\), D \(310\), E \(360\). The bank has no figure; nothing to scale.

## What differs from the parent (copy its Composition.tsx, then change exactly these)
- Prompt, choice row (values AND order), badge level. The answer is **C**, not A.
- intro: new hook, no "Marguerite" label. question L3: the example is only `3 4`, not the row 1 3 4 2 6 5.
- sol1-more has a NEW L0 (parent's L0-L2 are now L1-L3; shift its line cues by one). sol1-total L2 says Choice C.
- traps: all new (6 lines). variant, variant-answer (6 lines), recap, Thumb: new.
- Leftovers to hunt for: 411, 600 or 720 as a choice, 362, 480, 144, "k+2", "jumps of two", "Deal a few cards", "Until we meet again".
- Unchanged: asked, try1, sol1-glue, sol1-overlap, sol2-erase, sol2-build, try2.

## Shared visual
Flat numbered tiles (rounded squares 120x120, gap 24, numbers 64 px, row centred at y ~ 220 in the solutions, scale 0.8), not playing cards.
A link k -> k+1 = two tiles snapping together inside one purple `#7b61ff` outline. Banned link in a row: red underline. "N tiles" chip on the right.

## Not on screen too early
- 309, a tick on C, or any running total (120 / 360 / 300 / 310 are wrong choices): not before sol1-total L2. sol1-total L0-L1 show the
  long row only, never a partial result. (120 as `5! = 120` on sol1-glue L2 is fine: it is said there, as orders per link.)
- Terms 600 / 240 / 60 / 10 / 1 only on their own lines. 11, 53, 265, 44 only on sol2-build L2-L4; 309 again on L5.
- Partial totals only on their own traps line. 360, 72, 6 of the variant only on variant-answer L1-L3; 426 only on L5.
- One equation per row, no chains.

## Scenes
- **intro** L0: tiles `2 5 1 4 6 3` from frame 0; ghost pair `3 4` with a red cross above on "next one up".
- **question** L0 card fades in. L1 mark "orderings of 1, 2, 3, 4, 5, 6". L2 mark "no number k followed right away by k+1". L3 tiles `3 4`,
  red underline. L4 the choice row, value by value; full card and choices up by ~8-10 s.
- **asked** L0 chips `1→2 2→3 3→4 4→5 5→6` (red outlines). L1 "5 links to avoid"; green chip `4→3 is fine`.
- **try1**: countdown, prompt + choices.
- **sol1-glue** L0 `6! = 720`, red "− bad ones". L1 tiles 3 and 4 fuse. L2 five tiles `1 2 [34] 5 6` step through 2-3 orders; `5! = 120`; "5 tiles".
  L3 five link chips, 120 under each; `5 × 120 = 600`.
- **sol1-overlap** L0 row `6 2 1 3 4 5`, underlines under 3 4 and 4 5, "subtracted 2 times". L1 the 10 link pairs, column by column. L2 `[345] 1 2 6`
  and `[12] [45] 3 6`, "4 tiles". L3 `4! = 24`, then `10 × 24 = 240`, green "+ add back".
- **sol1-more** L0 (new) row `1 2 3 5 6 4`, underlines under 1 2, 2 3, 5 6; three red "−1" tags, then three green "+1" tags, then "still in the count".
  L1-L3 the table (links | choices | tiles | orders each | total | sign): recap rows `1 | 5 | 5 | 120 | 600 | −` and `2 | 10 | 4 | 24 | 240 | +` at
  L1 start, then L1 `3 | 10 | 3 | 6 | 60 | −`, L2 `4 | 5 | 2 | 2 | 10 | +`, L3 `5 | 1 | 1 | 1 | 1 | −` with the tile `[123456]`.
- **sol1-total** L0 `720 − 600 + 240 − 60 + 10 − 1`, terms light as said. L1 `= ?`. L2 `= 309` green, tick on (C).
- **sol2-erase** L0 row `3 6 4 1 5 2`. L1 the 6 lifts out, 3 and 4 meet (red underline). L2 "Case one": `2 5 1 4 3` with 6 slots, the one right after 5
  crossed. L3 "5 spots each". L4 "Case two": back to `3 _ 4`. L5 tiles `[34] 1 5 2`, "4 tiles"; chips `1→2 2→3 3→4 4→5`, "4 pairs".
- **sol2-build** legend "G(n) = good orderings of 1…n". L0 `G(6) = 5 × G(5) + 4 × G(4)`, grey labels "spots" under 5, "pairs" under 4. L1 G(2): `2 1`;
  G(3): `1 3 2`, `2 1 3`, `3 2 1`. L2 `G(4) = 3 × 3 + 2 × 1`, then `= 11`. L3 `G(5) = 4 × 11 + 3 × 3`, then `= 53`. L4 `G(6) = 5 × 53 + 4 × 11`, then
  `265 + 44`. L5 `= 309` green. L6 tip chip "Numbers grow? One quick step per size".
- **traps** a "running total" ladder, one step per line, each with its red choice badge:
  L0 empty ladder, title "Stopped too soon". L1 `720 − 600 = 120` (A). L2 `120 + 240 = 360` (E). L3 `360 − 60 = 300` (B). L4 `300 + 10 = 310` (D).
  L5 tile `[123456]`, then the last step `310 − 1 = 309` in green (C). Tag each step "after 1 link / 2 links / 3 links / 4 links / all 5".
- **variant** L0 card "Orderings of 1, 2, 3, 4, 5, 6 with no k followed right away by k + 3". L1 red chips `1→4 2→5 3→6`, "avoid all 3". No choices.
- **try2**: countdown, variant card.
- **variant-answer** L0 "3 links"; tiles `[14] 2 3 5 6`, "5 tiles". L1 `3 × 120 = 360`, sign −. L2 tiles `[14] [25] 3 6`, "4 tiles"; `3 × 24 = 72`, sign +.
  L3 tiles `[14] [25] [36]`, "3 tiles"; `3! = 6`, sign −. L4 row `720 − 360 + 72 − 6`, then `= ?`. L5 `= 426` green.
- **recap** L0 mini glue animation 3 + 4 with "glue · subtract · add back". L1 `<SignOff start={at(scene, 1, 0.1)} text="You have got this!" />`.

## Traps in one line each
A 120: `720 − 600`, one correction only · E 360: stops after pairs · B 300: stops after three links · D 310: forgets the row 1 2 3 4 5 6.

## Thumb
Chip "AMC 10 Practice", hook **"Dodge Every Link?"** ("Link?" red). Figure: big tiles `2 5 1 4 6 3`, ghost pair `3 4` crossed red above.
No glued tile, no choices, no 309. Shares no key word with the title "Order 1 to 6 So k+1 Never Follows k".

## As built
Composition.tsx follows the plan. Differences: sol1-more L0 shows one short underline per link (mid-tile to mid-tile) with a row of three -1 and three +1 chips; traps ladder has 5 rows (rows 1-4 with red "X" letter badge, row 5 green C); variant-answer keeps the tile row on screen with "N tiles" chips; traps L3 reworded "takes away sixty" (TTS misheard "subtracts").
