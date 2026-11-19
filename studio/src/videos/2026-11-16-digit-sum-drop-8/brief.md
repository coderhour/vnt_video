# Builder brief: 2026-11-16-digit-sum-drop-8

Question `amc_practice_amc8_mock_test_template:c2-131` (no figure in the bank). Answer **90** (choice C, index 2).
Choices: A 81, B 89, C 90, D 99, E 100.
`narration.json` and `verify.py` are the contract: don't change maths or meaning. Line numbers below are 0-based within each scene.
Hook pattern: surprise. Number theory video with no figure, so the recurring visual is a **digit-box odometer**:
a row of rounded digit boxes for n, a "+1" arrow, and a second row for n + 1, each row with its digit sum in a pill
to the right (`S = 11`). Nines that roll over flash red `#ef4343` and turn into 0; the carried 1 travels left as a small green
`#0cc281` "+1" chip into the next box. The drop shows as a big signed chip between the two sums (`−8` red, `+1` green).
Math ≥ 48 px. Keep the stage above y ≈ 860. Use digits on screen (captions keep the words).

## Scenes

**intro** (chapter "The question"; frame 0 must already show the idea; 1 line, 14 words)
- Frame 0: odometer `2 9` → `3 0`, sums `11` and `3` already visible.
- L0 on "go DOWN by eight": the red chip `−8` pops between the sums. Nothing about 90 or counting.

**question**
- L0 "Hi, I'm Vantee." (shared name clip). Question card starts fading in under it.
- L1: KaTeX `S(n) = \text{sum of the digits of } n` (plain, no example).
- L2–L3: full prompt on screen: "For how many whole numbers \(n\) from 1 to 1000 is \(S(n) - S(n+1) = 8\)?"
  Full prompt must be on screen by ~8 s (L2 start at latest). Highlight "1 to 1000" on L2, "= 8" on L3.
- L4: `<Choices>` A 81, B 89, C 90, D 99, E 100 (no highlight).

**asked**
- L0: empty odometer `n` → `n + 1` with `S(n)` and `S(n+1)` pills.
- L1: goal pill: `S(n+1) = S(n) − 8` / "goes DOWN by 8" (Mark sweep on DOWN).

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`; question + choices still visible.

**sol1-explore** (chapter "Solution 1: Watch the carry")
- L0: odometer clears.
- L1: `2 3` → `2 4`; sums `5` → `6`; green chip `+1`. Shown: 23, 24, 5, 6, +1.
- L2: "usual" tag fades on the 23 row (shrinks to a small history row at the top-left). New odometer `2 9` + 1 → `3 0`.
  Shown: 29, 30.
- L3: sums `11` → `3`, red chip `−8`.
- L4: the 9 box flashes red and becomes 0; label `−9` under it. Shown: −9.
- L5: green `+1` carry chip slides from the ones box into the tens box (2 → 3); label `+1`; row `−9 + 1 = −8`.

**sol1-more**
- Keep a small history list at the left: `23 → 24: +1`, `29 → 30: −8`; add each new case to it as it finishes.
- L0: odometer `9 9` → `1 0 0`. Shown: 99, 100.
- L1: sums `18` → `1`, red chip `−17`.
- L2: both 9 boxes flash red, `−9` under each; carry chip `+1` travels to the new hundreds box. Row `−9 − 9 + 1 = −17`
  (and `18 − 1 = 17` beside it). Shown: 9, 9, 1, 18, 17.
- L3: odometer `9 9 9` → `1 0 0 0`; sums `27` → `1`; chip `−26`. Shown: 999, 1000, 27, 1, 26.
- L4: rule card (the aha beat, one strong motion): "Drop of 8 ⟺ n ends in one 9 (not 99)". Show as
  `…☐ 9` with a green check and `…9 9` with a red cross. Wording on screen: "ends in 9, but not in 99".

**sol1-count**
- Build a 10-column grid of blocks of a hundred, one row per block: `0–99`, `100–199`, …, `900–999` (labels at left).
- L0: first block row label `1–99` appears (block shown as a row of 10 slots for its numbers ending in 9: tens digit 0…9).
- L1: chips fill in one by one: 9, 19, 29, …, 89 (green). Count-up readout `×1 … ×9` is fine, but never pass 90.
- L2: under the row: "tens digit 0 → 8 = 9 numbers". Shown: 0, 8, 9.
- L3: 10th slot `99` appears red and crossed out, label "two 9s". Shown: 99.
- L4: second row `100–199`: 109 … 189 green, 199 red-crossed; "9" at the row end. Shown: 109, 189, 9.
- L5: rows 200s … 900s fill quickly (each 9 green + 1 red crossed: 299, 399, …, 999). Row label up to `900–999`.
- L6: brace down the right side: `10 blocks × 9 = 90`. Shown: 10, 9, 90.
- L7: small odometer `1 0 0 0` → `1 0 0 1`, sums `1` → `2`, green `+1`; `1000` greyed out ("out"). Shown: 1000, 1001, +1.
- L8: Answer reveal: `<Answer>` 90 / Choice C highlighted in the choices row; chime at line END.

**sol2** (chapter "Solution 2: Count, then remove")
- Two-row equation panel on the right; a number strip 1…1000 (ticks) on the left is optional.
- L0: title "count too many, then remove".
- L1: row 1: `ends in 9: 9, 19, …, 999`. Shown: 9, 19, 999.
- L2: `1000 ÷ 10 = 100` → row 1 becomes `ends in 9: 100`. Shown: 1000, 10, 100.
- L3: red note "ends in 99 → drop ≥ 17". Shown: 17.
- L4: row 2: `ends in 99: 99, 199, …, 999`. Shown: 99, 199, 999.
- L5: `1 per block × 10 blocks = 10` → row 2 becomes `ends in 99: 10`. Shown: 1, 10.
- L6: `100 − 10 = 90` with green check "same answer". Shown: 100, 10, 90.
- L7: small tag "best for huge ranges, like 1 to 1,000,000". Shown: 1,000,000. (Do NOT show 90,000; it isn't said.)

**traps** (chapter "Common traps") — one red trap card per choice, each with its sum.
- L0 card E `100`: `ends in 9 = 100` with "forgot to remove 99, 199, …" in red. Shown: 100, 99.
- L1 card D `99`: `100 − 1 = 99` ("removed only 999"). Shown: 100, 1, 99, 999.
- L2: mini odometers `99 → 100: −17` and `199 → 200: −17` in red. Shown: 99, 199, 17.
- L3 card B `89`: `100 − 10 − 1 = 89`, with the `−1` labelled "999 again". Shown: 89, 999.
- L4: highlight `−10` = "includes 999", then the extra `−1` = "on its own". Shown: 10.
- L5: strike-through on the second 999 removal; text "999 is already one of the 10". Shown: 10.
- L6 card A `81`: "only three-digit numbers". Shown: 81.
- L7: `9 × 9 = 81` with labels "hundreds 1–9" and "tens 0–8". Shown: 9, 1, 9, 0, 8, 81.
- L8: missing chips `9, 19, …, 89` fade in green beside it; `81 + 9 = 90` is fine to show as a check
  (it isn't said, so keep it small or omit; prefer omit). Shown: 9, 19, 89.
- L9: habit pill "Try small numbers first: find the carry".

**variant** (chapter "Your turn: a variant")
- L0: variant card: "From 1 to 1000, for how many \(n\) is \(S(n) - S(n+1) = 17\)?" Shown: 1, 1000, 17.

**try2** pause, `hold: 5`, `<Countdown seconds={5}>`; variant card visible.

**variant-sol**
- L0: odometer `…9 9` → `…0 0` with `−9 −9 +1 = −17`. Shown: 9, 9, 1, 17.
- L1: rule chip "ends in 99, but not in 999". Shown: 99, 999.
- L2: list `99, 199, 299, …, 999` (ten chips). Shown: 99 (and the chips), 10.
- L3: 999 chip turns red, crossed out, tag `−26`; then `10 − 1 = 9`; answer `<Answer>` 9, chime at line END. Shown: 999, 26, 10, 1, 9.
- L4: remaining chips highlighted green: 99, 199, …, 899. Shown: 99, 199, 899.

**recap** (chapter "Recap")
- L0: odometer `…9 9 9` → `…0 0 0` rolling over (trailing nines only; e.g. `3 9 9` → `4 0 0`).
- L1: key card: "each end-9 loses 9, the carry adds 1 back → count the nines at the end". Shown: 9, 1.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Watch out for the nines!" />`.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook at 96 px: **"+1 makes it DROP?"** (DROP in red).
- Figure: big odometer `2 9` → `3 0` with sums `11` → `3` and a red down arrow. Never show 90 or the choices.

## meta.json text
- title (64 chars): `AMC 8 Practice: Digit Sum of n and n + 1 — Add One, Lose Eight?`
- description:
  ```
  AMC 8 practice problem on digit sums and carrying, solved by watching what adding one does to the digits. (Level 5 of 5)
  Add one to a number, and its digit sum usually goes up by one. But sometimes it falls!
  We find out exactly when it drops by eight, then count those numbers from 1 to 1000 two ways.
  Then try a variant on your own.

  <chapter lines from tts.py>
  ```
- pinned_comment: `For how many whole numbers n from 1 to 1000 does the digit sum drop by exactly 8 when you add 1? Comment your answer before you watch the solution!`
