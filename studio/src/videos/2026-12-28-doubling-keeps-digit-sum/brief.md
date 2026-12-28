# Build brief: 2026-12-28-doubling-keeps-digit-sum

Question `amc_practice_amc10_number_theory_template:c1-745` (AMC 10, level 4). Answer **D = 80** (index 3).
Variant (three-digit N with digit sum of 2N exactly 9 LESS than that of N) answer **10** (the all-big numbers with digit sum 18).
Parent: `2026-11-30-double-it-digit-sum` (same question, other choices). `narration.json` (58 lines) and `verify.py` are the contract.
Line numbers are 1-based within each scene (`at()` is 0-indexed). 1920x1080, y down, stage above y ~ 860, maths >= 48 px.
Badge "AMC 10-style · Level 4". `meta.json`: replace the `CHAPTERS` line with the chapter lines from `tts.py`.

Prompt (verbatim on the card): "For how many three-digit numbers \(N\) do \(N\) and \(2N\) have the same sum of digits?"
Choices: A 35, B 45, C 70, D 80, E 100.

## What differs from the parent
- Badge level 4 (parent 5); question card text and choice row; the answer is choice **D** (parent C).
- intro has ONE line (no "Guess first" line; hold 1). Its chips keep pulsing through the hold.
- traps: A 35 as the parent; B 45, C 70, E 100 are new. The parent's 79, 81, 91 must not appear anywhere.
- variant is nine LESS (parent nine MORE), one line (parent two); variant-answer is new. Chapter names "Your turn: nine less", "Nine less: the answer".
- Everything from asked to sol2 is the parent's, except sol1-total L2 (choice D). The parent's Composition.tsx is the base.

**No figure** (the bank has no SVG). Number-theory/counting video. Core visual objects:
- **Digit tile**: rounded square ~120×140, Nunito 900 ~88 px. **Small digits (0–4)**: neutral tile (white, grey border).
  **Big digits (5–9)**: secondary `#7b61ff` fill tint + purple border. Keep this colour code in every scene after try1 (it is the method); before that all tiles are neutral.
- **Number strip**: 3 tiles side by side (gap 16). A "×2" arrow from one strip to another.
- **Digit-sum bubble** under a strip: "sum = 12" chip.
- **Carry hop**: a small "1" that lifts out of a place and arcs into the place to its left (one place left), with a "−9" red chip.

## Not on screen too early
- Question card by question L2, choices by L4 (all by ~10 s).
- No 80, no tick on D, no 35/44/1 split before the solution scenes: 80 and the D tick appear on sol1-total L2 (chime at the END of that line).
- Before try1 ends: neutral tiles only, no purple, no "-9", no rule.
- Variant answer 10 not marked as the answer before variant-answer L6 (chime at END). L5 may show the "10 all-big" label, because the voice says it.
- variant and try2 cards show the variant question only (no choices).
- Shown = said on each line. Write the digit sum as a word chip, never a capital S. `b` = number of big digits, labelled once.
- Trap cards red `#ef4343`; correct counts green `#21c45d`.

## Scenes

**intro** (chapter "The question")
- L1: strips `2 3 4` (x ~ 560) and, after a "×2" arrow, `? ? ?` (x ~ 1360), a digit-sum chip "?" under each. Title "N vs 2N" (y ~ 200). The two "?" chips pulse in turn.

**question**
- L1: question card slides in. L2: mark "three-digit". L3: mark "same sum of digits". L4: choice row, each chip lit as it is said: A 35, B 45, C 70, D 80, E 100.

**asked**
- L1: range chip `100 … 999`; `N →×2→ 2N`, each with a "digit sum" chip.
- L2: strips `1 3 5` (sum 9) →×2→ `2 7 0` (sum 9), then a green "tie!". Neutral tiles.

**try1**: `<Countdown seconds={5}>`, question card with choices visible.

**sol1-digit** (chapter "Solution 1: count the carries")
- Left half: a 0–9 digit row (10 tiles, x 120…1000, y≈260). On L1 tiles 0–4 get a "small" bracket below; on L2 tiles 5–9
  turn purple with a "big" bracket.
- L1: tile `4` →×2→ `8` (single tile, right panel x≈1300, y≈300).
- L2: tile `7` →×2→ `14` drawn as two tiles `1 4` (the `1` slightly raised).
- L3: the `1` of 14 hops left one place (carry hop). Under it one row: `10 → 1` and a red `−9` chip.
  (Said numbers: 10, 14, 1, 9: show only those; no extra sums.)
- L4: a place with `8` and an incoming `+1` → `9` (no new carry). Text "at most 8 + 1 = 9".

**sol1-rule**
- L1: strip `3 4 5` (5 purple) at y≈260, chip "sum 12".
- L2: below each tile its double: `6`, `8`, `10` (the 10 as a two-digit tile under the 5). Chip "6 + 8 + 10 = 24 = 2 × 12".
- L3: carry hop from the 10 into the tens place, red "−9"; row `24 − 9 = 15`.
- L4: final strip `6 9 0` (2×345 = 690), chip "6 + 9 + 0 = 15" with a green check.
- L5: rule card (centre, framed, ≥ 56 px KaTeX): `\text{sum}(2N) = 2\cdot\text{sum}(N) - 9b`, caption under it
  "b = number of big digits (5–9)". This card stays pinned top-right (smaller) for the rest of solution 1.
- L6: the intro's "N vs 2N" title returns next to the rule card; the `− 9b` term glows purple with a "−9 per big digit"
  label. No new numbers (L6 says only "nine").

**sol1-equation**
- L1: `2s − 9b = s` (s = digit sum; use lower-case s, labelled "s = digit sum of N").
- L2: morph: subtract s from both sides (the s travels and cancels) → `s = 9b` (boxed, purple b).
- L3: small table: `b = 0 → s = 0 ✗` (red, "not three-digit"), then rows `b = 1 → s = 9`, `b = 2 → s = 18`,
  `b = 3 → s = 27` appear in neutral (they are filled with counts in the next scenes). Keep this 3-row table as a
  scoreboard on the right (x≈1450–1880) for sol1-one-big … sol1-total.

**sol1-one-big** (scoreboard row b = 1 highlighted)
- L1: header "digit sum 9, first digit by first digit".
- L2: list block: `1 _ _ : 08 17 26 35 44 53 62 71 80 → 9 ways`, then `2 _ _ → 8 ways`.
- L3: column of counts 9, 8, 7, …, 1 (first digit 1…9) builds; total `9 + 8 + … + 1 = 45`.
- L4: "two big digits: at least 5 + 5 = 10 > 9 ✗" small red note (say "ten or more": show `≥ 10`).
- L5: the all-small set: `4 4 1` ×3 orders (`144 414 441`), `4 3 2` ×6 orders (`234 243 324 342 423 432`), all tiles neutral.
- L6: `3 3 3` joins → "10 all-small". Row `45 − 10 = 35` (green 35 into the scoreboard row b = 1).

**sol1-two-big** (scoreboard row b = 2 highlighted)
- L1: header "digit sum 18". `1 _ _ : 89, 98 → 2 ways` (said "in two ways"; show 89 and 98 as the two endings).
- L2: column of counts 2, 3, …, 10 for first digits 1…9 (step arrows "+1").
- L3: `2 + 3 + … + 10 = 54`.
- L4: red note `9 + 4 + 4 = 17 < 18` → "one big digit ✗".
- L5: all-big sets, purple tiles: `5 5 8`, `5 6 7`, `6 6 6`.
- L6: order counts `3 + 6 + 1 = 10` (show "3 orders, 6 orders, 1 order" as small labels, mirroring the all-small list:
  same layout, so the kid sees the match). Row `54 − 10 = 44` (green into scoreboard).

**sol1-total** (scoreboard row b = 3 highlighted)
- L1: purple strip `9 9 9` → `1998` with chip "27" under each (`9+9+9 = 27`, `1+9+9+8 = 27`). Scoreboard row b = 3 → 1.
- L2: scoreboard sums `35 + 44 + 1 = 80`; answer reveal (one strong motion beat: shotcraft card), choice D chip green ✓.
  Chime at the END of L2.

**sol2** (chapter "Solution 2: think nine first")
- L1: two chips `N` and `digit sum of N` with "same remainder ÷ 9".
- L2: place-value rows: `10 = 9 + 1`, `100 = 99 + 1`, `1000 = 999 + 1` (said: ten, one hundred, one thousand, nine, one).
  (999 is shown inside "999 + 1"; it is the multiple of nine.)
- L3: `N` and `2N` same remainder → `2N − N = N` is a multiple of 9 (box "9 divides N").
- L4: row `12 × 9, 13 × 9, …, 111 × 9` → `100 numbers` (show the 100 big). Don't show 108 / 999 here (not said).
- L5: three bins: "sum 9", "sum 18", "sum 27".
- L6: in the "sum 9" bin, tile strip `3 3 3` → `6 6 6`: 9 → 18 (red "misfit"), label "10 all-small" (reuse the sol1 list).
- L7: in the "sum 18" bin, purple `6 6 6` with three carry hops, row `36 − 27 = 9` (red misfit), label "10 more".
  (Don't show 1332: not said.)
- L8: `100 − 20 = 80` green.
- L9: tip card "Comparing digit sums? Think 9 first."

**traps** (chapter "Common traps"), one red card per line
- L1: A 35, "stopped after one big digit": only scoreboard row b = 1.
- L2: B 45, "all of digit sum 9": `35 + 10 = 45`, the 10 labelled "all-small, no tie".
- L3: C 70, "guessed 35 again": `35 + 35 = 70`, the second 35 struck through with 44 beside it, and a faded `999` "forgotten".
- L4: E 100, "every multiple of 9": `80 + 20 = 100`, the 20 labelled "misfits".

**variant** (chapter "Your turn: nine less")
- L1: card "For how many three-digit numbers N is the digit sum of 2N exactly 9 LESS than the digit sum of N?" ("9 LESS" highlighted).

**try2**: `<Countdown seconds={5}>`, variant card still visible.

**variant-answer** (chapter "Nine less: the answer")
- L1: `2s − 9b = s − 9` (s = digit sum of N, b = big digits).
- L2: morph → `s = 9b − 9 = 9(b − 1)`.
- L3: rows `b = 0`: "digit sum doubles" ✗; `b = 1 → s = 0` ✗.
- L4: `b = 2 → s = 9` ✗ with `5 + 5 = 10 > 9`.
- L5: `b = 3 → s = 18` ✓: purple `6 6 6`, sum chip `18 → 9`; label "10 all-big" with the sol1-two-big list `5 5 8`, `5 6 7`, `6 6 6`. (Don't show 1332: not said.)
- L6: answer chip `10` green (chime at END).

**recap** (chapter "Recap")
- L1: card "Each carry costs 9" with a carry hop, and `sum(2N) = 2·sum(N) − 9b`.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Traps in one line each
A 35: only one big digit · B 45: every number with digit sum 9 (`35 + 10`) · C 70: `35 + 35`, no 999 · E 100: every multiple of 9 (`80 + 20`).

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice", hook **"135 vs 270: Tie?"** ("Tie?" red). Figure: neutral tiles `1 3 5` → "×2" arrow → `2 7 0`, digit-sum chips "?" and "?". No purple, no carry, no 80, no choices.

## As built (Composition.tsx)
Every reveal is keyed to `words.json` (`wf`, a missing phrase throws). The rule card is pinned top right (840 px wide, KaTeX 56), the scoreboard sits at y 430+, all text >= 48 px.
Scenes differ from the plan above only in small layout details: the variant-answer scene shows the 10 all-big list (558, 567, 666) and a "666: sum 18 -> 9" chip; the rule card carries "b = big digits (5-9)".

Review changes (final state): the "100 … 999" line, the 999 → 1998 check, the "36 - 27 = 9" step and the "666: sum 18 -> 9" chip are gone (length); digits of 2N are never purple; 999 sits in the "sum 27" bin.
