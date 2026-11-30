# Build brief: 2026-11-29-reverse-sum-8778

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-735` (difficulty 5). Answer **56**
(choice C, index 2). Variant (same rules, sum 6325) answer **28**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map of overrides (keep them in sync if a line is reworded).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**No figure.** The bank has no SVG. Number theory / counting: the visuals are a column-addition board, pair lists and
equation rows. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "How many four-digit numbers with ones digit not \(0\) give \(8778\) when added to
the number formed by reversing their digits?"
Choices (in this order, lettered A–E as usual): A 48, B 49, C 56, D 63, E 64. No letter collision: the narration never
uses letters for digits (it says "outer pair" / "inner pair").

Hook pattern: **real-world setup** (one line with a person, then the question): "Arjun's number plus its reverse:
8778. How many?" No size claim, no method, no choice ruled out.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s** (question L1, "Hi, I'm Vantee.", is when the card +
  all five choice chips appear; L4 then highlights each chip as it is said).
- Never show 56, a ✓ on the C chip, "7 × 8", "7 pairs" or "8 pairs" before the line that says it (sol1-count L2/L3/L4);
  56 and the ✓ appear only on sol1-count L5.
- Pre-pause scenes (intro, question, asked, try1) must not show "8 or 18", "7 or 17", 1001, 110, pair totals or any pair list.
- Never show the variant's answer 28, its totals 5 / 12, its pair counts 4 / 7 or 1001 × 5 before variant-answer. The
  variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. No "mod", no "≡", no Σ, no letters a/b/c/d.
- Answer reveals (sol1-count L5, variant-answer L6): chime at the END of the line; each answer line is its own caption.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Colors: **outer pair** (first + last digit) = primary `#0cc281` tiles; **inner pair** (middle two) = secondary
  `#7b61ff` tiles. Keep these two colors fixed all video long.

## Shared visual: the addition board
Column addition, right-aligned, centered around x ≈ 960, tiles ~120 px, 4 columns labelled above (small grey):
"thousands · hundreds · tens · ones".
```
      [■1][■2][■3][■4]      number:   first (green), second (purple), third (purple), last (green)
  +   [■4][■3][■2][■1]      reverse:  same tiles, mirrored order (same colours follow their digit)
  ─────────────────────
       8   7   7   8        sum
```
Tiles are blank coloured squares (no letters); the small index dots 1–4 just show which digit moved where (draw them as
1–4 small pips, not numerals, so no unsaid numbers appear). The reverse row is made by the top row's tiles flying down
and swapping order (a nice motion for "reverse"). Reuse the board at ~0.6 scale (top left, y ≈ 160) in sol1 scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the addition board, big, with blank tiles and the sum row 8 7 7 8 already showing; a gentle shimmer on the
tiles and a "?" on each. "How many?" pill fades in on "How many?". Numbers: 8778.

### question, 4 lines
Board slides right/up (scale 0.6); full prompt card at left + choice row (A–E chips) appear on L1 (by ~8 s).
- L2: highlight "four-digit numbers with ones digit not 0". Numbers: 0.
- L3: highlight "reversing their digits" and "8778". Numbers: 8778.
- L4: each chip pulses as said: 48, 49, 56, 63, 64.

### asked, 2 lines
- L1: example strip `1234 → 4321` with the tiles 1 2 3 4 flipping order. Numbers: 1234, 4321 (caption shows them so).
- L2: on the board, the last (green, ones) tile gets a "≠ 0" tag, and an arrow shows it becomes the leading digit of the
  reverse row ("real four-digit number"). Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-outer (chapter "Solution 1: add column by column"), 5 lines
Board big, center-left; equation rows on the right (x ≈ 1150–1850).
- L1: board builds (top row, then the reverse row flies down mirrored, then the line and sum 8 7 7 8). No new numbers.
- L2: bracket "outer pair" around the two green tiles in the top row; bracket "inner pair" around the two purple tiles.
  Numbers: none (the word "two" here is not a math number; nothing to show).
- L3: highlight the ones column: the green last tile (top) and green first tile (bottom). Label "outer pair". No numbers.
- L4: highlight the 8 in the sum's ones place; row `outer pair = 8 or 18`. Numbers: 8, 18.
- L5: row `9 + 9 = 18` → thousands column shows "18" → `18000 > 8778` (red tag "too big"); strike the "or 18" part of the
  row; the row becomes `outer pair = 8` (green box). Numbers: 9, 18, 18000, 8 (8778 already on screen).

### sol1-inner, 4 lines
- L1: a small "no carry" note under the ones column; highlight the tens column (two purple tiles) and the sum's 7 in the
  tens place; row `inner pair = 7 or 17`. Numbers: 7, 17.
- L2: test 17: a small "1" carry appears above the hundreds column; row `17 + 1 = 18`. Numbers: 17, 1, 18.
- L3: an "8" ghost in the hundreds slot of the sum vs the real 7: red ✗; strike "or 17". Numbers: 8, 7, 17.
  (Strike only "or 17" in the row: `17 + 1 = 18` is a true sum, leave it unstruck.)
- L4: row `inner pair = 7` (green box); thousands column: `8`, "no carry", ✓ on the sum's thousands 8. Then a green check
  on the whole sum 8 7 7 8. Numbers: 7, 8.

### sol1-count, 5 lines
Two columns: left "outer pair: 8" (green), right "inner pair: 7" (purple).
- L1: left header + note "no zeros". Numbers: 8, 0.
- L2: left list steps in: 1+7, 2+6, 3+5, 4+4, 5+3, 6+2, 7+1 (show as pair chips "1 · 7"… one per beat during "all the way
  to seven and one"), then the count badge "7 pairs". Numbers: 1, 7, 2, 6, then the rest run in quickly as the spoken
  range (all made of digits from that range), 7.
- L3: right header + note "0 is fine"; list 0+7, 1+6, … 7+0 stepping in, then badge "8 pairs". Numbers: 7, 0, 8.
- L4: row `7 × 8 =` (empty result slot). Numbers: 7, 8. **Not 56 yet.**
- L5: `= 56` lands; C chip (56) turns green with ✓ (strong motion beat, chime at line end). Numbers: 56.

### sol2 (chapter "Solution 2: place value"), 6 lines
- L1: the green first tile in the number with label "× 1000", and the same tile in the reverse (ones place) with "× 1".
  Numbers: 1000, 1.
- L2: rows `outer digit: 1000 + 1 = 1001 times` (1000 and 1 are already on screen from L1) and `inner digit: 110 times`
  (show only 110: "one hundred" and "ten" are not spoken, so no × 100 / × 10 labels). Numbers: 1001, 110.
- L3: big row `sum = 1001 × (outer total) + 110 × (inner total)` with "outer total" green and "inner total" purple.
  Numbers: 1001, 110.
- L4: underline `110 × …` with tag "ends in 0"; the ones digit 8 of 8778 flies to the outer total → `outer total = 8`.
  Numbers: 110, 0, 8.
- L5: rows `8778 − 1001 × 8 = 8778 − 8008 = 770` then `770 = 110 × 7` → `inner total = 7` (green box). Numbers: 1001, 8,
  8008, 770, 110, 7.
- L6: "When to use it" pill: "A number meets its own reverse → write each digit's place value". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice letter and value; the voiced card full opacity, others dimmed.
- L1–L2 (E, 64): L1: outer list gains a red extra chip "8 · 0". Numbers: 64, 8, 0. L2: row `8 × 8 = 64`, then the board's
  last tile with a red "≠ 0" (question bans it) and the `8 × 8 = 64` row struck. Numbers: 8, 64, 0.
- L3–L4 (B, 49): L3: inner list with the "0 · 7" chip faded out, row `7 × 7 = 49`. Numbers: 49, 0, 7.
  L4: green check row `1077 + 7701 = 8778`, then strike `7 × 7 = 49`. Numbers: 1077, 7701, 8778.
- L5–L6 (A, 48): L5: outer list with "4 · 4" faded out, row `6 × 8 = 48`. Numbers: 48, 6, 8.
  L6: green row `4074 + 4704 = 8778` ✓, then strike `6 × 8 = 48`. Numbers: 4, 4074, 4704.
- L7–L8 (D, 63): L7: inner list re-drawn as if adding to 8: 0+8 … 8+0, "9 options" (red). Numbers: 63, 9, 8.
  L8: row `7 × 9 = 63` struck; correct inner list (adds to 7) with "8 options" in green. Numbers: 7, 9, 63, 8.
(Every trap story is checked in verify.py: 64 with a 0 ones digit allowed, 49 without the inner pair 0 · 7, 48 without
outer 4 · 4, 7 × 9 = 63; 1077 and 4074 are real solutions.)

### variant (chapter "Your turn: a new sum"), 2 lines
New board with blank tiles and the sum `6 3 2 5`. L1: "ones digit ≠ 0" tag; L2: sum row appears + "How many?".
Numbers: 0, 6325. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant board. Countdown 5.

### variant-answer (chapter "New sum: the answer"), 6 lines
- L1: highlight the sum's 5 → `outer pair = 5`; small red row `15 → too big`. Numbers: 5, 15.
- L2: rows `6325 − 1001 × 5 = 6325 − 5005 = 1320`, `1320 = 110 × 12`. Numbers: 1001, 5, 5005, 1320, 110, 12.
- L3: purple list "inner pair: 12": 3+9, 4+8, 5+7, 6+6, 7+5, 8+4, 9+3, badge "7 pairs". Numbers: 12, 3, 9, 7.
- L4: green list "outer pair: 5, no zeros": 1+4, 2+3, 3+2, 4+1, badge "4 pairs". Numbers: 5, 1, 4.
- L5: row `4 × 7 =` (empty slot). Numbers: 4, 7.
- L6: `= 28` + green badge "28 numbers" (chime at line end). Numbers: 28.

### recap (chapter "Recap"), 3 lines
- L1: card "Number + its reverse: the digits team up in pairs" with the board mini (green outer, purple inner). No numbers.
- L2: card "Each pair has a fixed total → count the pairs → multiply". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun flipping!" />`.

## TTS notes
- Long numbers ("eight thousand seven hundred seventy-eight", "one thousand and one") must be read in full; if `--check`
  hears "eighty-seven seventy-eight", reword minimally and list it.
- traps L4 is the longest line (two four-digit numbers + the sum); if it runs long or garbles, split the sum off into
  its own line rather than dropping a number.

## Title + thumb options
1. **Number + Its Reverse = 8778: How Many? | AMC 8 Number Theory** (60) — thumb "Forwards + Backwards?" ← picked
2. Flip It, Add It, Get 8778: How Many? | AMC 8 Number Theory (58) — thumb "Reverse & Add?"
3. 8778 From a Number and Its Reverse? | AMC 8 Number Theory (57) — thumb "Count Them All?"
4. Add a Number to Its Reverse, Get 8778 | AMC 8 Number Theory (59) — thumb "How Many Fit?"
5. Which Numbers Plus Their Reverse Make 8778? | AMC 8 Number Theory (65, too long)
Picked 1 over 2: it carries the search words "number" and "reverse" a parent would type, and "Flip It" already starts the
existing reverse-difference title.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Forwards + Backwards?"**. Figure: the addition board, big: green/purple "?" tiles
in the top row, the mirrored row below with a curved swap arrow, line, sum `8778`. Never 56, no choice row, no pair totals.

## meta.json
Written at `videos/2026-11-29-reverse-sum-8778/meta.json` (no chapters: add them from `tts.py` output, then
"Sound effects: Freesound (CC0)." if SFX are used).
