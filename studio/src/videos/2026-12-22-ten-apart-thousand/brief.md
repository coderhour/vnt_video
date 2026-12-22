# Builder brief: 2026-12-22-ten-apart-thousand

Question `amc_practice_amc10_mock_test_template:c3-034` (AMC 10, level 5): for how many integers n, 1 ≤ n ≤ 500, is
(n² − 1)(n² − 11) divisible by 1000? Choices A 20 / **B 40** (correct_index 1) / C 60 / D 80 / E 100.
Variant: (n² − 4)(n² − 14), 1 ≤ n ≤ 300 → **24**. `verify.py` (< 1 s) brute-forces both and asserts every number below.
60 narration lines, `caption_digits: true`. No figure in the bank: this is a number-theory video, so the visuals are
"part cards", factor chips (2 = purple `#7b61ff` chips, 5 = green `#0cc281` chips) and a residue strip 1–50.

Hook: real-world setup (two friends). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
Thumb hook (chosen with the title): **"Think It's 80?"** ("80" in red `#ef4343`).
Title: "(n²−1)(n²−11) Divisible by 1000? | AMC 10 Number Theory" (thumb shares no word with it).

## Global rules
- Never show 40 (or "4 per 50" / the list 1, 19, 31, 49 as winners) before `sol1-count` line 2. The answer chip B·40 lights only on `sol1-count` line 5 (chime at END of that line).
- Never show the variant answer 24 before `variant-sol` line 3.
- Call the two factors "parts" on screen too: a left card **n² − 1** and a right card **n² − 11**, the same two cards all video (same colours, same positions) so "the two parts" always points at something.
- Factor chips: show a number's 2s and 5s as small round chips under it ("2" purple, "5" green). Never count a chip that isn't there: 360 = 2³·3²·5 → three 2-chips + one 5-chip; 350 = 2·5²·7 → one 2-chip + two 5-chips (the 2-chip may be shown faint; narration counts only what each brings that matters, but do not hide it if you show factorizations: write 360 = 2³·3²·5 and 350 = 2·5²·7 in full).
- Negative values exist (n = 3 → n² − 11 = −2); never claim the parts are positive.
- Keep the stage above y ≈ 860. Math ≥ 48 px, `\dfrac` not needed (no fractions).

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: two kid avatars/cards side by side ("Friend 1", "Friend 2" — no names), a shared bubble "n" → "n²". L0: left card shows n² − 1, right card n² − 11 (they write their result). L1: a big "×" between them, and on the right "… 000 ?" with the three zeros pulsing. No numbers chosen yet.

**question**. Full question card by ~8 s: KaTeX \((n^2-1)(n^2-11)\) divisible by 1000, 1 ≤ n ≤ 500, choice row A 20 · B 40 · C 60 · D 80 · E 100. L0–L1 highlight "1 to 500" then the product. L2 choice row pops one by one. L3 name line (no extra visual).

**asked**. L0: "divisible by 1000" ⇔ "ends in 000" (Mark sweep). L1: 1000 = 8 × 125 = 2³ × 5³; under it three purple 2-chips and three green 5-chips as a "need" tray (stays top-right in solution 1 as a checklist: chips fill green/ticked when earned).

**try1** pause, `<Countdown seconds={5}>`, question + choices visible.

**sol1-twos** (chapter "Solution 1: count the twos and fives"). The two part cards on stage.
- L0: example n = 4: 16 − 1 = 15, 16 − 11 = 5 (both odd, red "no 2s"). Text "n even ⇒ n² even ⇒ both parts odd".
- L1: n odd; left card expands: n² − 1 = (n − 1)(n + 1).
- L2: example 4 · 6 (n = 5) under it: 4 = 2·2 marked "multiple of 4", 6 = 2·3.
- L3: three purple chips fly into the "need" tray: 2s ✓. Caption-level text "odd n ⇒ 2³ ✓".

**sol1-fives**. Number line with the two parts as dots, a bracket "10 apart" between n² − 11 (left dot) and n² − 1 (right dot).
- L0: bracket "10" appears.
- L1: example n = 9: 70 and 80, each gets one 5-chip ("both or neither").
- L2: "10 is not a multiple of 25" ⇒ red ✗ on "both multiples of 25"; small example 25 and 35 (35 = 5·7 only one 5).
- L3: the rule box (keep it visible through the cases): "one part: exactly one 5 · other part: multiple of 25 (two 5s)". 5-chip tray: 1 + 2 = 3.

**sol1-case1**. Left card highlighted. L0: n² − 1 = (n − 1)(n + 1). L1: (n − 1) and (n + 1) on a mini number line, bracket "2 apart"; 25 must divide one of them. L2: n ≡ 1 or 24 (mod 25) shown as "remainder 1 or 24 when ÷ 25"; examples n = 1, 24, 26, 49 in small grey.

**sol1-case2**. Right card highlighted. L0: n² − 11. L1 (aha beat, the one strong motion): "11 + 25 = 36 = 6²" builds term by term. L2: number line: n² − 36 and n² − 11, bracket "25 apart" ⇒ "pass or fail together". L3: n² − 36 = (n − 6)(n + 6), bracket "12 apart" ⇒ only one holds a 5. L4: remainder 6 or 19 (19 = 25 − 6).

**sol1-count**. Residue strip 1–50 (two rows of 25: 1–25 and 26–50, cells ~60 px; odd cells unshaded, even cells light grey).
- L0: mark remainders 1, 6, 19, 24 in row 1 and 26, 31, 44, 49 in row 2 (outlined, neutral colour).
- L1: even cells among those (6, 24, 26, 44) get a red slash; label "once odd, once even".
- L2: the survivors 1, 19, 31, 49 turn green: "4 in every 50" (first time 4/50 appears).
- L3: n = 19: 19² = 361; parts 360 and 350.
- L4: 360 = 2³·3²·5 (three purple chips + one green), 350 = 2·5²·7 (two green chips). Tray: 2³ ✓ and 5³ ✓. "It works!"
- (n = 1 gives product 0 — optional small grey note "n = 1 → 0 · (−10) = 0 ✓" on the strip; NOT narrated, keep it small, or omit.)
- L5: 500 = 10 × 50, 10 × 4 = 40, Answer chip **B 40** (chime at end of line).

**sol2-ten-k** (chapter "Solution 2: last two digits").
- L0: "need a 5, n odd". L1: n² − 1 ends in 0 ⇒ n² ends in 1 ⇒ n ends in 1 or 9 (show 1² = 1, 9² = 81, 3² = 9, 7² = 49, 5² = 25 as a quick last-digit check with 1 and 9 green).
- L2: rows: n² − 1 = 10k ; n² − 11 = 10(k − 1) (one row each, the "−10" moving across).
- L3: (n² − 1)(n² − 11) = 100 · k(k − 1).
- L4: k, k − 1 "neighbours ⇒ one is even" ⇒ 100 · 2 = 200 so far; need one more 5.

**sol2-digit**. L0: "k or k − 1 multiple of 5 ⇔ k ends in 0, 1, 5, 6". L1: example n = 19: n² = 361, k = 36: the "6" of 36 and the tens digit "6" of 361 linked by an arrow. L2: (n + 50)² = n² + 100n + 2500, with "100n + 2500 ends in 00" highlighted. L3: "repeats every 50".

**sol2-table**. Table, 10 columns: n = 1, 9, 11, 19, 21, 29, 31, 39, 41, 49; second row = last two digits of n²: 01, 81, 21, 61, 41, 41, 61, 21, 81, 01 (always 2 digits, so "01" shows tens digit 0). L0 builds it left to right. L1: tens digits 0,8,2,6,4,4,6,2,8,0 tested against {0,1,5,6}: 1, 19, 31, 49 go green, others grey. L2: "4 per 50 → 40" ✓. L3: plain text "divisor = power of 10 → last digits".

**traps** (chapter "Common traps"). One red-header trap card per choice, each with its own sum:
- L0 A 20: residue strip with only 1 and 49 green (case one only), "2 per 50 × 10 = 20"; 19 and 31 shown as missing (dashed outline).
- L1–L2 C 60: case one with both parities (1, 24, 26, 49 → 4 per 50 = 40) + case two odd only (19, 31 → 2 per 50 = 20): "40 + 20 = 60". L2: n = 24: 575 × 565, both odd → "no 2s" red ✗.
- L3 D 80: all four remainders, no odd rule: "4 per 25 × 20 = 80".
- L4–L5 E 100: odd n ending in 1 or 9: "2 per 10 × 50 = 100"; L5 n = 9: 80 × 70 = 5600, chips 5 · 5 only (two green chips) → divisible by 200, not 1000 (show "5600 ÷ 1000 = 5.6" ✗ or just "only 5²").

**variant** (chapter "Your turn: a variant"). Card: (n² − 4)(n² − 14), 1 ≤ n ≤ 300, divisible by 1000? No choices.
**try2** pause, `<Countdown seconds={5}>`, the variant card visible.

**variant-sol**. L0: odd n ⇒ both odd ✗; even n: n² − 4 = (n − 2)(n + 2) multiple of 4, n² − 14 even ⇒ 2³ ✓. L1: bracket "10 apart"; 14 + 50 = 64 = 8² (50 is a multiple of 25). L2: remainders 2, 8, 17, 23 (case n² − 4: 2, 23; case n² − 64: 8, 17). L3: strip 1–50 even survivors 2, 8, 42, 48; 300 = 6 × 50, 6 × 4 = **24** (chime at end).

**recap** (chapter "Recap"). L0–L1: the two part cards with "10 apart" bracket, one with "5", the other with "25", key sentence on screen. L2 `SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!"`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **80**?" (80 red). Figure: the expression (n² − 1)(n² − 11) big (two coloured part cards side by side with a "×"), a curly bracket "10 apart" between them, and "÷ 1000" in a green pill. No answer 40, no choice row, no captions.
