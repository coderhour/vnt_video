# Build brief: 2026-11-30-double-it-digit-sum

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-016` (difficulty 5). Answer **80**
(Choice C, index 2). Variant (three-digit N with digit sum of 2N exactly 9 MORE than that of N) answer **10**.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides. Line numbers below are 1-based within each scene
(`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
App-first: `meta.json` has `"mp4": "pending"`; no full render needed unless the orchestrator says so.
`meta.json` description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`.

**No figure** (the bank has no SVG). Number-theory/counting video. Core visual objects:
- **Digit tile**: rounded square ~120×140, Nunito 900 ~88 px. **Small digits (0–4)**: neutral tile (white, grey border).
  **Big digits (5–9)**: secondary `#7b61ff` fill tint + purple border. Keep this colour code in EVERY scene (it is the method).
- **Number strip**: 3 tiles side by side (gap 16). A "×2" arrow from one strip to another.
- **Digit-sum bubble** under a strip: "sum = 12" chip.
- **Carry hop**: a small "1" that lifts out of a place and arcs into the place to its left (one place left), with a "−9" red chip.

Bank prompt (verbatim on the question card): "For how many three-digit positive integers N is the sum of the digits of 2N
equal to the sum of the digits of N?" Choices (A–E, in this order): 35, 79, 80, 81, 91.

Hook pattern: **which is bigger / guess first** ("Take a number and its double. Which one has the bigger digit sum? Guess
first"). Its payoff comes back in sol1-rule L6 ("It depends on the big digits").

## Global rules
- Full question card AND choice row on screen by ~8 s (card can appear during question L1; choices by L4 at the latest).
- Never show 80, a ✓ on choice C, or the 35/44/1 split before the solution scenes. 80 first appears on sol1-total L2
  (green ✓ on C then, chime at END of that line).
- Pre-pause scenes (intro … try1) show no purple/big-digit colouring, no "−9", no 9c rule. Tiles in intro/asked are neutral.
- Never show the variant's answer 10 before variant-answer L6 (chime at END of L6). The variant + try2 cards show the
  variant question only (no choices).
- Shown == said: every number spoken is on screen on that line, and nothing extra (e.g. don't show 1998's digits as a sum
  "1+9+9+8" unless it is said; L1 of sol1-total says 1998 and 27, so show `1998 → 27`).
- Numbers ≥ 48 px; KaTeX rows ≥ 56 px; rows end before x ≈ 1880. On screen write the digit sum as a word chip or `s(N)`,
  never a capital S next to a number. Use `b` for "number of big digits" in formulas (label it once: "b = big digits").
- Trap cards red `#ef4343`; correct counts green `#21c45d`.

## Scenes

**intro** (chapter "The question")
- L1: two strips centred: `2 3 4` (left, x≈560) and, after a "×2" arrow, `? ? ?` (right, x≈1360). Under each a
  digit-sum chip showing "?". Big title "N  vs  2N" above (y≈200). (Don't show 345 here; it is used in sol1-rule.)
- L2: a "Guess!" pill pops; the two "?" chips pulse alternately. Hold short.

**question**
- L1 "Hi, I'm Vantee." — question card slides in (top half), keep the N vs 2N mini-strip faded right.
- L2–L3: highlight "three-digit" (L2) and "sum of the digits of 2N" / "sum of the digits of N" (L3) with `Mark`.
- L4: choice row A 35, B 79, C 80, D 81, E 91 (each chip lit as it is said).

**asked**
- L1: range chip `100 … 999`; then a mini diagram `N →×2→ 2N`, each with a "digit sum" chip.
- L2: worked example strips: `1 3 5` sum 9 →×2→ `2 7 0` sum 9, then a green "tie!" between the two 9s.
  (Neutral tiles only, no colouring.)

**try1** pause card: `<Countdown seconds={5}>`, the question card still visible.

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
- L2: scoreboard sums `35 + 44 + 1 = 80`; answer reveal (one strong motion beat: shotcraft card), choice C chip green ✓.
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

**traps** (chapter "Common traps") — red trap cards, one per line:
- L1: A 35 — "stopped after b = 1": `35` (only the first row of the scoreboard).
- L2: B 79 — "forgot 999": `35 + 44 = 79`.
- L3: D 81 — "counted 0 too": `80 + 1 = 81`, with a "0 is not three-digit" note.
- L4: E 91 — "first digit could be 0": `80 + 11 = 91`, small row `9, 18, 27, …, 99` (11 numbers; said "nine, eighteen,
  up to ninety-nine": show `9, 18, …, 99`).

**variant** (chapter "Your turn: nine more")
- L1–L2: variant card: "For how many three-digit numbers N is the digit sum of 2N exactly 9 MORE than the digit sum of N?"
  ("9 MORE" highlighted). No choices.

**try2** pause card: `<Countdown seconds={5}>`, variant card still visible.

**variant-answer** (chapter "Nine more: the answer")
- L1: `2s − 9b = s + 9`.
- L2: morph → `s = 9b + 9 = 9(b + 1)`.
- L3: table row `b = 0 → s = 9`: tiles `1 4 4` →×2→ `2 8 8` (sums 9 → 18, green). Label "the 10 all-small numbers".
- L4: `b = 1 → s = 18` ✗: `9 + 4 + 4 = 17`.
- L5: `b = 2 → s = 27` ✗: `9 + 9 + 4 = 22`; `b = 3 → s = 36` ✗ ("too much").
- L6: answer chip `10` green (chime at END of L6).

**recap** (chapter "Recap")
- L1: card: "Each carry costs 9" with a mini carry hop, and `sum(2N) = 2·sum(N) − 9b`.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice".
- Hook (96 px): **"N vs 2N: Tie?"** (shares no word with the title "Double It, Same Digit Sum? | AMC 10 Digit Sum Problem").
- Figure: big tile strip `3 4 5` (the 5 purple) → "×2" arrow → `6 9 0`, with digit-sum chips "12" and "?" under them.
  No 80, no choice row, no captions.

## Title pairs considered (title / thumb hook)
1. **Double It, Same Digit Sum? | AMC 10 Digit Sum Problem / "N vs 2N: Tie?"** — chosen.
2. When Does 2N Keep N's Digit Sum? | AMC 10 Number Theory / "Which Wins?"
3. Double a Number, Keep Its Digit Sum? | AMC 10 Digit Sums / "Tie or Not?"
4. 345 Doubled Is 690. Same Digit Sum? | AMC 10 Digit Sum / "Count the Ties"
5. Carries Cost 9: Doubling Digit Sums | AMC 10 Number Theory / "N or 2N?"
Pair 1 beat pair 2: the hook reads alone in ~26 chars, and "digit sum problem" matches the searches "AMC 10 digit sum
problem" / "digit sum of 2N"; pair 5 gives the method away.
