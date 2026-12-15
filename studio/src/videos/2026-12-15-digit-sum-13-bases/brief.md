# Builder brief: 2026-12-15-digit-sum-13-bases

Question `amc_practice_amc10_mock_test_template:c4-143` (AMC 10, level 5): for how many bases b ≥ 2 is the
digit sum of 2026 in base b equal to 13? Choices 3, 4, 5, 6, 8. **Answer 5 (choice C)**: bases 4, 12, 184, 672, 2014.
`verify.py` checks every number below. 60 lines. Hook pattern: **surprise** (base 4 fact). App-first:
`meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: no mp4 yet, vnt export only).

Title: "Digit Sum 13 for 2026: Which Bases? | AMC 10 Number Bases" (57 chars). Thumb hook: **"Just This One?"**
Pairs considered: (1) "2026's Digits Add to 13 in How Many Bases?" / "Only Base 4?" (64 chars, too long, "Base" repeated);
(2) "Digit Sum 13 for 2026: Which Bases?" / "Just This One?" (chosen); (3) "Base 2014 Hides a Digit Called 12" /
"Sum = 13?" (gives away trap B); (4) "Casting Out Nines, in Any Base" / "2026 → 13?" (search words weak, kids may not know the term);
(5) "Digits of 2026 Sum to 13: How Many Bases?" / "Find Them All" (63 chars). (2) beat (1): fits 60 chars, and the thumb hook shares no word with it.

## Global rules
- **Digits are tiles.** Every base-b digit is its own rounded box, so a big digit like 12 is ONE tile `[12]`,
  never "1 2". Use this everywhere (intro, tables, traps, variant). Captions write them as (1)(12).
- Never show 5, "choice C" highlighted, or the full set {4, 12, 184, 672, 2014} before sol1-small line 11
  ("…The answer is five!"). The sol1 "bases so far" counter may show 3 after sol1-divisors line 6, then 4, then 5 only on the reveal line.
- Never show the variant answer (3) or its ✓/✗ before `variant-answer`.
- Before sol1, no other base's digits besides base 4 (intro) and the base-20 example (asked).
- Numbers on screen = numbers spoken. Bases with ✗ show their sums only where the voice says them.
- Answer reveal: chime at the END of the reveal line (sol1-small line 11, variant-answer line 4).
- Keep the stage above y ≈ 860; digit tiles and KaTeX ≥ 48 px.

## Scenes
**intro** (figure on screen from frame 0)
- L0: big `2026` left; arrow labelled "base 4" → six tiles `1 3 3 2 2 2`; small grey place values under them:
  1024, 256, 64, 16, 4, 1 (verified: 1024 + 3·256 + 3·64 + 2·16 + 2·4 + 2 = 2026).
- L1: the tiles drop into a row `1 + 3 + 3 + 2 + 2 + 2 = 13`, 13 in green (Mark sweep); then a big "?" with "other bases?".

**question**: question card (prompt in KaTeX + choices A 3, B 4, C 5, D 6, E 8) fully up during L1–L3 (by ~8 s).

**asked**
- L0: place-value strip `… | b² | b | 1` with "×b" arrows from each place to the one on its left; note "every digit < b".
- L1: base-20 example: a single tile `[15]` (one box, green ✓) next to two tiles `[1][5]` struck through (red).
- L2: goal card: "digit sum = 13 → count the bases b".

**try1**: pause card, question still visible, `<Countdown seconds={5}>`.

**sol1-two** (chapter "Solution 1: sort by digit count")
- L0–L2: a horizontal base ruler (not to scale, three labelled zones): `2 … 45` "3+ digits", `46 … 2026` "2 digits",
  `2027 …` "1 digit". L1 highlights the right zone ("digit sum 2026", red ✗). L2 shows `45² = 2025` above the 45/46 boundary.
- L3: two tiles `[a][c]` "base b" and row `2026 = a × b + c`.
- L4: row `a + c = 13` under it, then row `2026 − 13 = a × b + c − a − c`.
- L5: both c terms struck (one strike each, +c and −c), → `2013 = a × b − a = a × (b − 1)` (each step its own row).

**sol1-divisors**
- L0: factor tree 2013 → 3 × 671, 671 → 11 × 61; row `2013 = 3 × 11 × 61`.
- L1: eight divisor chips appear left to right as read: 1, 3, 11, 33, 61, 183, 671, 2013.
- L2: `a ≤ 13` (from `a + c = 13`); chips 33, 61, 183, 671, 2013 fade grey; 1, 3, 11 glow.
- L3–L5: table, one row per line, columns `a | b − 1 | base b | digits | sum`:
  1 | 2013 | 2014 | [1][12] | 13 ;  3 | 671 | 672 | [3][10] | 13 ;  11 | 183 | 184 | [11][2] | 13.
- L6: green ✓ on each row ("digit < base"), counter pill "3 bases so far".

**sol1-small**
- L0: ruler from sol1-two returns, left zone `2 … 45` highlighted.
- L1: a bundle of b dots (draw b = 12 as the example, labelled "b") with ONE dot sliding out: `b = (b − 1) + 1`.
- L2: a b × b square of dots (b = 12, matching L1) with ONE corner dot set apart; row `b² − 1 = (b − 1) × (b + 1)`.
  No unspoken numbers here (no 143).
- L3: place strip again, each place tagged "multiple of (b − 1) + 1".
- L4: `2026 = (multiple of b − 1) + digit sum`.
- L5: `b − 1 divides 2026 − 13 = 2013`.
- L6: the 8 divisor chips return; only 1, 3, 11, 33 light (≤ 44) → bases 2, 4, 12, 34.
- L7–L10: check rows: base 2 `[1][1][1][1][1][1][0][1][0][1][0]` → 8 ✗ red; base 4 `[1][3][3][2][2][2]` → 13 ✓;
  base 12 `[1][2][0][10]` → 13 ✓; base 34 `[1][25][20]` → 46 ✗ red. (Base-2 row: 11 small tiles, keep ≥ 48 px digits, fits ~1100 px.)
- L11: counter 3 → 5 ("2 small + 3 big"), Answer badge **5**, choice C highlighted on a choice row; chime at end of line.

**sol2** (chapter "Solution 2: the remainder rule")
- L0: title "casting out nines (base 10)".
- L1: `2 + 0 + 2 + 6 = 10`; `2026 ÷ 9 → remainder 1`, `10 ÷ 9 → remainder 1`.
- L2: `10 = 9 + 1`, `100 = 99 + 1`, `1000 = 999 + 1` (99, 999 marked "multiple of 9").
- L3: arrow "base b: 9 → b − 1"; row `b − 1 divides 2013`.
- L4: eight candidate chips: 2, 4, 12, 34, 62, 184, 672, 2014.
- L5: chip 62 opens: `[32][42]` → 74, red ✗ ("needed, not enough").
- L6: ✓/✗ marks on all eight chips (✓: 4, 12, 184, 672, 2014; ✗: 2, 34, 62), counter 5. No sums on this line.
- L7: tip card "base unknown + digit sum given → use b − 1".

**traps** (chapter "Common traps"): four red trap cards, one per pair of lines
- L0–L1: B **4** = 5 − 1; shows base 2014 `[1][12]`, `1 + 12 = 13` ✓ ("12 is ONE digit").
- L2: A **3**: only 184, 672, 2014 (the two-digit bases), small bases 4 and 12 missing.
- L3–L4: E **8**: all eight candidates; L4 shows base 2 → 8, base 34 → 46, base 62 → 74, each red ✗.
- L5: D **6** = 5 + one of those three.

**variant** (chapter "Your turn: 100"): card "Digit sum of 100 in base b = 9. How many bases?"; L1 hint `100 − 9 = 91 = 7 × 13`.
**try2**: pause card with the variant card visible, `<Countdown seconds={5}>`.

**variant-answer** (chapter "100: the answer")
- L0: divisors 1, 7, 13, 91 → bases 2, 8, 14, 92.
- L1: base 2 `[1][1][0][0][1][0][0]` → 3 ✗.  L2: base 8 `[1][4][4]` → 9 ✓.  L3: base 14 `[7][2]` → 9 ✓ and base 92 `[1][8]` → 9 ✓.
- L4: Answer badge **3**, chime at end.

**recap** (chapter "Recap"): L0 rule card "N and its base-b digit sum: same remainder ÷ (b − 1)"; L1 "short list → check each";
L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook **"Just This One?"** at 96 px; figure: big `2026` → "base 4" → tiles `1 3 3 2 2 2` → `= 13` in green.
No answer (5), no choice row, no captions.
