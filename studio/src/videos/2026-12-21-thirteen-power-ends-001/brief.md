# Brief: 2026-12-21-thirteen-power-ends-001

Question `amc_practice_amc10_number_theory_template:c4-016` (AMC 10, level 5): smallest positive n with 13^n leaving
remainder 1 when divided by 1000. Choices A 20, B 25, C 50, D 100, E 200. Answer **D = 100** (bank correct_index 3, verified).
`verify.py` asserts every number below. 60 narration lines. Hook pattern: **surprise** (13^20 ends in 801, "so close").
Sign-off: `<SignOff text="See you at the next one!" />` on the last recap line.
No figure in the bank: this is a number-theory video. Visual language = **digit odometer**: big monospace digit tiles
(3 tiles = last three digits, unused leading tiles greyed), plus "jump" arrows labelled "×61", "+60" etc.

## Packaging
- Title: **When Does 13ⁿ End in 001? | AMC 10 Number Theory** (48 chars).
- Thumb hook: **"Stuck at 801?"** (shares no word with the title).
- Pairs considered: (1) chosen; (2) "Think It's 20? Powers of 13 | AMC 10 Number Theory" / "…801 ≠ …001"; (3) "13ⁿ Mod 1000:
  The First 001 | AMC 10 Number Theory" / "So Close!"; (4) "Last Three Digits of 13ⁿ | AMC 10 Remainders" / "When 001?";
  (5) "Powers of 13 Ending in 001 | AMC 10 Number Theory" / "Which Power?". (1) beat (2): it carries the search words
  "13ⁿ" + "001" and the puzzle itself, while (2) spends the title on one trap and its thumb would echo the title.
- Thumb (ThumbFrame, chip "AMC 10 Practice"): hook "Stuck at 801?" at 96 px with "801" in red; figure = big
  `13²⁰ = …801` with three large digit tiles 8 | 0 | 1, the 8 tile red-outlined, and above it a small ghosted green target
  row `0 0 1` with a "?" over the first tile. Never 100 or "D" on the thumb.

## Global rules
- Never show 100 / "D" as the answer before sol1-answer line 0. Don't show 13^100 or "loop of one hundred" before
  sol1-three line 8. The sol1-three "+800" chain must reveal one value per spoken number (no tween through values).
- Never show 200, 50, 25 as "works/fails" before the traps scene (except 20 failing, which the hook states).
- Every spoken number is on screen at that moment; spelled-out captions are fine, figures show digits.
- Remainder rows written like `28561 → 61` (last two digits) or `801 ÷ 125 → remainder 51`; avoid "mod" notation on screen
  except one small grey tag "13ⁿ mod 1000" in the question card is OK.

## Scenes
**intro** (2 lines, chapter "The question"): from frame 0 big `13²⁰ = …801` with three digit tiles 8 0 1. L0: tiles pop on
"eight hundred one", 0 and 1 tiles turn green, 8 tile wobbles red ("So close!"). L1: ghost target row `0 0 1` slides in
above with a "?" in place of the exponent: `13^? = …001`.
**question** (4 lines): L0 name line. L1–L2 full question card by ~8 s: "Find the smallest positive integer n such that 13ⁿ
leaves remainder 1 when divided by 1000." L3: choice row (A) 20 (B) 25 (C) 50 (D) 100 (E) 200, each chip highlighting as read.
**asked** (2): L0 morph "remainder 1 ÷ 1000" → "last three digits 001" (`13ⁿ = …001`); L1 underline FIRST / "smallest n".
**try1** pause: Countdown seconds={5}, question card + choices visible.

**sol1-digit** (chapter "Solution 1: one digit at a time"): L1 a loop wheel of last digits 3 → 9 → 7 → 1 → back to 3, with
the products small under each step (13, 169, 2197, 28561 — last digit highlighted). L2 highlight the "1" slot, label
"n = 4, 8, 12, …" ("multiple of 4").
**sol1-two**: L0 `13⁴ = 28561`, last two digits "61" boxed. L1 `× 61 = × 60 + × 1` (one more copy). L2 small demo row
`…1 × 60 = …60` (e.g. 21 × 60 = 1260). L3 big "+60" arrow on the last-two-digit tiles. L4 chain revealed one value per
spoken number, each a jump arrow labelled "+60" with the dropped hundred greyed:
`61 → 121 → 81 → 141 → 101`, shown as last two digits `61, 21, 81, 41, 01` under n = 4, 8, 12, 16, 20; 01 turns green on
"zero one". L5 "5 jumps × 4 = 20" and "01 ⇔ n multiple of 20".
**sol1-three**: L0 three tiles now. L1–L2 chain ×561 (each jump = ×13⁴), last three digits only, under n = 4, 8, 12, 16, 20:
561 → 721 → 481 → 841 → 801 (side products in small grey: 561×561=314721, 721×561=404481, 481×561=269841, 841×561=471801).
L3 `13²⁰ = …801`, 8 tile red. L4 `801 = 800 + 1`. L5 `…1 × 800 = …800` (e.g. 21 × 800 = 16800). L6 big "+800" on three tiles.
L7 chain one per spoken number, jumps of 20 powers, n = 20, 40, 60, 80, 100: `801 → 601 → 401 → 201 → 001` (1601, 1401, 1201,
1001 with the thousands digit greyed/dropping off); 001 turns green with chime at END of line. L8 "5 jumps × 20 = 100".
**sol1-answer**: Answer badge "n = 100 (D)" + choice D highlighted, chime at end of line, hold 1.5.

**sol2-split** (chapter "Solution 2: split 1000 into 8 × 125"): L0 `1000 = 8 × 125` as two boxes (left "8", right "125").
L1 `13ⁿ − 1` with arrows to both boxes; small note "no common factor". L2 in the 8 box: `13 → 5`, `5 × 5 = 25 → 1`
(remainders ÷ 8). L3 8 box gets green check "n even" + "loop 2".
**sol2-125**: right box. L0 `125 = 5 × 5 × 5`, a 3-step ladder 5 / 25 / 125. L1 rung 5: remainders 3, 4, 2, 1 → "loop 4".
L2 rung 25: `13⁴ = 28561 → remainder 11` and `11 = 10 + 1`. L3 "+10 per jump" tag (reason: our numbers leave 1 ÷ 5).
L4 chain 11 → 21 → 31−25 = 6 → 16 → 1, show "31 → 6" explicitly; "loop 4 × 5 = 20". L5 rung 125: `801 ÷ 125 → remainder 51`
(801 = 6·125 + 51) and "+50 per jump". L6 chain 51 → 101 → 151−125 = 26 → 76 → 1; "loop 20 × 5 = 100".
**sol2-lcm**: L0 both boxes side by side: "even (loop 2)" and "multiple of 100 (loop 100)" → `lcm(2, 100) = 100`.
L1 tip card "one part easy → split, then LCM".

**traps** (chapter "Common traps"): trap cards, red X on each:
- L0 card 20: `13²⁰ = …801` (only two digits right).
- L1–L3 cards 25 and 50: "not a multiple of 4 → last digit not 1": `13²⁵ = …693` (L2), `13⁵⁰ = …249` (L3); last digit 3 / 9 red.
- L4 card 200: green-ish check "works" `13²⁰⁰ = …001`, note "2 × 100 = 200". L5 strike it as "not smallest": `lcm(2, 100) = 100 < 200`.
**variant** (chapter "Your turn: powers of eleven"): card "Smallest positive n with 11ⁿ ending in 001?" (no choices).
**try2** pause: Countdown seconds={5}.
**variant-answer**: L0 11, 121, 1331 → last digit always 1. L1 last two digits +10 per power: 11, 21, 31, … L2 "10 jumps → 01:
11¹⁰ = …01". L3 `11⁵ = 161051`. L4 `051 × 051 = 2601` → `11¹⁰ = …601`. L5 "+600 per jump of 10". L6 chain one per number:
601 → 201 → 801 → 401 → 001 under n = 10, 20, 30, 40, 50. L7 answer badge "n = 50" + small "50 even ✓ (8 box)".
**recap** (chapter "Recap"): L0 two boxes "loop for 8: 2", "loop for 125: 100"; L1 `loop for 1000 = lcm(2, 100) = 100`;
L2 SignOff "See you at the next one!".
