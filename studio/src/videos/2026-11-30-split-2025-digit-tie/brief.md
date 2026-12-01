# Build brief: 2026-11-30-split-2025-digit-tie

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c2-137` (difficulty 5). Answer **104**
(Choice D, index 3). Variant (1 ≤ n ≤ 224, digit sum of n = digit sum of 225 − n) answer **18**.
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map (keep it in sync if you reword a line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860. App-first: `meta.json` has `"mp4": "pending"`; no full render unless the orchestrator says so.
`meta.json` description has a `CHAPTERS` placeholder line: replace it with the chapter lines from `tts.py`.
Related sibling (same carry idea, different question): `2026-11-30-double-it-digit-sum`. Reuse its digit-tile / carry-hop
look if it is built, but nothing from it is required.

**No bank figure.** Number-theory / counting video. Core visual objects:
- **Column-addition board** (the figure of the whole video): 4 columns labelled `Th H T O` (small grey labels at y≈170),
  column centres x = 760, 900, 1040, 1180. Digit tiles 120×130, Nunito 900 ~84 px. Row 1 (n) at y≈250, row 2 (partner)
  at y≈400 with a "+" at x≈640, rule line at y≈480, answer row `2 0 2 5` at y≈560 (always shown in grey-green, it is fixed).
  Leading zeros are drawn as faint grey tiles (e.g. n = 9 is `0 0 0 9`) so every column has two digits.
- **Carry hop**: a small purple `#7b61ff` "1" that lifts from a column total and lands above the next column left (y≈190),
  with a red `#ef4343` "−9" chip that pops next to the digit-total chip.
- **Digit-total chip** right of the board (x≈1450): "digits: 1+0+0+0+1+0+2+5 = 9" style, ≥ 48 px. Write "digit sum", never a
  capital S next to a number on screen (the question card may keep the bank's S(m) notation).
- **Column-pair badges**: under each column, a small badge with that column's digit-pair total (e.g. `15`, `1`, `0`, `2`),
  ones on the RIGHT. The narration reads them "from the ones up", so animate the badges right to left on those lines.
- Colours: carries purple `#7b61ff`; traps red `#ef4343`; correct counts green `#21c45d`; primary `#0cc281` for highlights.

Bank prompt (verbatim on the question card): "Let S(m) be the sum of the digits of m. For how many integers n with
1 ≤ n ≤ 2024 is S(n) = S(2025 − n)?" Choices (A–E, this order): 42, 62, 98, 104, 640.

Hook pattern: **which is bigger / guess first**. Payoff in sol1-carry L1–L2 (9 vs 36).

## Global rules
- Full question card AND the choice row on screen by ~8 s (card during question L2, choices by L4).
- Never show 104, a ✓ on D, or the 6/36/62 split before the solution scenes. 104 first appears on sol1-answer L1 (green ✓ on D,
  chime at the END of that line). Never show 18 (variant answer) before variant-answer L4 (chime at END of L4). Note 18 does
  appear earlier legitimately as a DIGIT SUM ("eighteen each", sol1-odd/case3); that's fine, it isn't the variant answer.
- Pre-pause scenes (intro … try1): no carries, no −9, no purple. The hook totals (9 and 36) stay "?" until sol1-carry.
- Shown == said: every spoken number is on screen on its line. Where the voice says "six numbers" / "four numbers", show the
  list too (agreed exception: the list IS the visual), but highlight the numbers the voice names.
- Numbers ≥ 48 px; KaTeX rows ≥ 56 px; rows end before x ≈ 1880. Captions own y > 860.

## Scenes

**intro** (chapter "The question"), on screen from frame 0
- Two mini column boards side by side (scale 0.6): left `1000 + 1025` (centre x≈560), right `999 + 1026` (centre x≈1360),
  both with answer row `2025`. Under each a chip "digits add to ?" (two big "?" chips). Header "Which pair's digits add up to more?"
- L1: both boards draw in; "2025" answer rows pulse together on "make two thousand twenty-five". L2: the two "?" chips wiggle,
  a small "Guess!" pill. Do NOT reveal 9 / 36.

**question**
- L1 "Hi, I'm Vantee." boards shrink to the top-left corner (keep them, small).
- L2–L3: question card (bank prompt, KaTeX). Highlight "1 ≤ n ≤ 2024" on L2, "S(n) = S(2025 − n)" on L3.
- L4: choice row A 42 · B 62 · C 98 · D 104 · E 640, each chip lights as it is read.

**asked**
- L1: full-size column board: row 1 label "n", row 2 label "partner = 2025 − n", answer `2025`. Chip "want: digit sum of n = digit sum of partner".
- L2: fill the board with `0 0 0 9` (leading zeros faint) + `2 0 1 6`. Two digit-sum chips: "9" and "2+0+1+6 = 9", a green "tie!" pill.
  (No carry markings yet, even though 9+6 carries.)

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question card + choices visible.

**sol1-carry** (chapter "Solution 1: count the carries")
- L1: board shows `1000 + 1025 = 2025`; digit-total chip "1+0+0+0 + 1+0+2+5 = 9" (green 9). No carries: every column sum is
  a single digit (0+5, 0+2, 0+0, 1+1).
- L2: swap to `0999 + 1026 = 2025` (leading 0 faint); digit-total chip "9+9+9 + 1+0+2+6 = 36". The hook's right "?" → 36.
- L3: zoom/highlight the ONES column: "9 + 6 = 15" beside it; the 5 drops into the answer row, a purple "1" hops to the tens column.
- L4: on the hop, a red "−9" chip: show "15 → 5 + carried 1: 1 + 5 = 6, and 15 − 6 = 9". Banner: "Every carry costs 9".
- L5: the tens (9+2+1 = 12) and hundreds (9+0+1 = 10) columns carry too: two more purple hops, three purple "1"s total above
  the board. Row: "9 + 9 + 9 + 9 = 36" built as "2025's digits: 9" + "3 carries × 9 = 27".

**sol1-odd**
- L1: rule card (KaTeX, centred): `digit sum(n) + digit sum(partner) = 9 + 9 × carries`.
- L2: board columns: Th column gets a red ✗ "no carry here" with a ghost fifth tile "1 _ _ _ _" crossed out. Label "carries: 0 to 3".
- L3: table of 4 rows: carries 0 → 9, 1 → 18, 2 → 27, 3 → 36; on "even total" the odd totals 9 and 27 grey out.
- L4: two result chips: "1 carry → 9 and 9" and "3 carries → 18 and 18" (green outlines).

**sol1-columns**
- Board with blanks `? ? ? ?` + `? ? ? ?` = `2 0 2 5`. Column-total badges appear right to left:
  L2: ones badge "5 or 15"; tens badge "2 or 12 (with carry in)". L3: hundreds "0 or 10"; thousands "exactly 2".
- L4: try the pattern "only carry out of the tens": a purple 1 hops into the hundreds; hundreds badge shows "≥ 1 → must be 10 →
  carries again"; then a red ✗ stamp "impossible". (One line now.)

**sol1-case1**
- L1: board with a single purple carry from ones to tens. L2: badges right to left 15, 1, 0, 2 (check: 15+1+0+2 = 18 = 9+9).
- L3: list panel at right (x≈1450–1850), six chips: 9, 18, 1008, 1017, 2007, 2016, highlight 9 and 2016 as spoken; a
  "6" count chip in green. Optional small pairing lines 9↔2016, 18↔2007, 1008↔1017 (these are partners).

**sol1-case2**
- L1: single purple carry from hundreds to thousands; badges right to left 5, 2, 10, 1.
- L2: n's tiles get ranges: Th "0–1", T "0–2", O "0–5", H tile shows "?" (purple outline).
- L3: "2 × 3 × 6 = 36" row.
- L4: H tile fills: "9 − (others)". L5: small check "others add to 0…8 → H is 1…9 ✓" (partner digit 10 − H fits 1…9), green "36".

**sol1-case3**
- L1: three purple carries (ones, tens, hundreds). Chip "each digit sum = 18".
- L2: badges right to left 15, 11, 9, 1 (sum 36). n's tiles: O "6–9", T "2–9", H "0–9", Th "0–1".
- L3: Th and O tiles fixed (green), H + T highlighted with a target box "H + T = 18 − Th − O".
- L4–L5: 2×4 table: rows Th = 0 / Th = 1, columns O = 6, 7, 8, 9. Targets row 0: 12, 11, 10, 9; row 1: 11, 10, 9, 8.
  L4 fills cell (0,6): target 12 → "T 3–9 → 7". L5 fills the cells with targets 9, 10, 11 → "8" each (all five such cells).
- L6: row 0 sum "7 + 8 + 8 + 8 = 31". L7: the target-8 cell → "T 2–8 → 7"; row 1 sum "8 + 8 + 8 + 7 = 31"; total "62".

**sol1-answer**
- L1: "6 + 36 + 62 = 104" big; choice row D lights green ✓; answer chime at END of the line. One strong motion beat here.

**sol2** (chapter "Solution 2: the nines check")
- L1: example card "1026 ÷ 9 → remainder 0; 1+0+2+6 = 9 → remainder 0" (or a simpler pair: 2016 and 9). Rule chip "same remainder ÷ 9".
- L2: n and partner chips, both "remainder r". L3: "r + r = 0 or 9" with "2025 = 9 × 225" (r ≤ 8 so r + r ≤ 16).
- L4: "9 is odd → r = 0", chip "digit sums: 9, 18 or 27".
- L5: four small pairs: 999 ↔ 1026, 1899 ↔ 126, 1989 ↔ 36, 1998 ↔ 27 with "27 vs 9" red ✗ each.
- L6: "9 and 18 left" + tip pill "Digit sums must match? Check ÷ 9 first".

**traps** (chapter "Common traps"), red trap cards with the sum shown:
- L1 A: "6 + 36 = 42" (only 1-carry ties). L2 B: "62" (only 3-carry ties, show "31 + 31"). L3 C: "104 − 6 = 98", ghost of the
  case-1 list with 9 + 2016 highlighted. L4 E: "2 × 10 × 8 × 4 = 640" (choices per digit: Th 2, H 10, T 8, O 4).
- L5: board `1999 + 0026 = 2025` with three purple carries, digit-sum chip "28". L6: partner chip "2+6 = 8", red "28 ≠ 8".

**variant** (chapter "Your turn: a variant"): card "How many n with 1 ≤ n ≤ 224 have digit sum of n = digit sum of 225 − n?"
**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible, no choices.

**variant-answer**
- 3-column board `H T O` with answer `2 2 5`. L1: H column ✗ for carry; "0, 1 or 2 carries → odd → 1", "digit sums 9 and 9".
- L2: ones-carry: badges right to left 15, 1, 2; list 9, 18, 108, 117, 207, 216 → "6".
- L3: tens-carry: badges 5, 12, 1; ranges H "0–1", O "0–5", T "= 9 − H − O → 3…9 ✓" → "2 × 6 = 12".
- L4: "6 + 12 = 18" green; chime at END.

**recap** (chapter "Recap"): L1 rule card "every carry costs 9" (purple hop icon). L2 "tie ⇒ odd number of carries".
L3: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb (`Thumb` on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Which Pair Wins?"** (shares no key word with the title "Split 2025, Same Digit Sum?").
- Figure: the two column boards from the intro, big: `1000 + 1025` and `999 + 1026`, both `= 2025`, each with a big "?" digit-sum
  chip. No carries, no 9 / 36, no 104.
