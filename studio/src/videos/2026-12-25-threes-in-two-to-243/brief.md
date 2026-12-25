# Builder brief: 2026-12-25-threes-in-two-to-243

Question `amc_practice_amc10_mixed_template:c4-085` (AMC 10, level 4): What is the largest integer k for which 3^k divides 2^243 + 1?
Choices A 1, B 2, C 5, D 6, E 10. **Answer 6 (D).** Variant: largest k for which 3^k divides 17^27 + 1 → **5**.
Core trick: x^3 + 1 = (x + 1)(x^2 − x + 1); when 3 divides x + 1, each cubing adds exactly one factor of 3.
`verify.py` asserts every number below. Contract: `narration.json` (59 lines, 16 scenes, 6 chapters); line refs are 0-based. APP-FIRST: meta has `"mp4": "pending"`; do NOT render an mp4.
In `videos/<slug>/meta.json` replace the line `CHAPTERS` with the chapter lines from tts.py.
Hook pattern: **guess first** (as assigned). Sign-off: `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.
Nearest existing video: `2026-12-15-exactly-four-threes` (counts the n for which 81 exactly divides 5^n + 4^n; it uses a table of n). Different question; keep the look different with the ladder below, no table of n.

Title + thumb pairs: (1) CHOSEN "How Many 3s Hide in 2²⁴³ + 1? | AMC 10 Number Theory" / **"Think It's 5?"**;
(2) "74 Digits, No Calculator | AMC 10 Number Theory" / "Keep Dividing!"; (3) "Divide 2²⁴³ + 1 by 3, Again and Again | AMC 10" / "When Does It Stop?";
(4) "The Ladder From 2 to 2²⁴³ | AMC 10 Number Theory" / "Count the Bottom!"; (5) "Largest Power of 3 in 2²⁴³ + 1 | AMC 10 Factors" / "Just One?".
(1) beats (2): it holds the exact expression and the question, and the thumb names the real trap (5 steps, forgotten start) without a shared word.

## Global rules
- The result 6 as a count of 3s appears only in the neutral choice row until sol1-climb L3. No green on choice D before that. The digit 6 in `80·79/6`, `3^6` etc. belongs to later scenes only.
- In sol1-climb L1 show the "+1" marks on the steps but NO running total on the rungs above exponent 9; the total comes on L3.
- Never write the variant's answer before variant-a L3. Its ladder shows "+1" marks on L2, no totals.
- "Holds N threes" on screen = N small round "3" tokens (purple #7b61ff, white digit), the same token everywhere. Other factors are grey.
- Colors: x + 1 part = purple #7b61ff; second part x² − x + 1 = orange #f59e0b with dark text; answer green #21c45d; traps red #ef4343.
- The pieces in Solution 2 have alternating signs: always write them with their sign (−1, +729, −3240 × 81, +85320 × 729). Never write that the total equals 729.
- KaTeX ≥ 48 px unless a size is given; stage above y ≈ 860, captions own the bottom; longest row ends before x ≈ 1880.

## Core figure: the ladder
Two vertical rails at x = 170 and x = 610. Six rungs at y = 800, 680, 560, 440, 320, 200 (bottom to top), equal gaps of 120 (a schematic: the gaps show steps, not sizes).
Rung labels (48 px, centered at x = 390, on a white pill): `2^1+1`, `2^3+1`, `2^9+1`, `2^{27}+1`, `2^{81}+1`, `2^{243}+1`.
Right of the rail, x = 640–860: the "3" tokens of that rung. Step arrows at the left, x = 100, one per gap, label "×3" (exponent tripled).
Make six rungs / FIVE gaps easy to see: that is trap C. Working panel: x 920–1860.

## Scenes
**intro** (≤ 8 s, on screen from frame 0). The full number in digits, grouped by commas, wrapped on 3 centered lines, 56 px:
14,134,776,518,227,074,636,666,380,005,943,348,126,619,871,175,004,951,664,972,849,610,340,958,209 (= 2^243 + 1, asserted 74 digits; build the string with BigInt, don't retype it). Compact header `2^{243} + 1` above it.
L0 a "74 digits" pill. L1 "÷ 3 ÷ 3 ÷ 3 …" chips slide in, ending in a big "?" counter. No quotients.

**question** Card: "What is the largest integer k for which 3^k divides 2^243 + 1?" The whole card is up at L0 (by ~8–9 s). L1 highlight `3^k`, then `2^{243}+1`. L2 choices A–E enter, neutral. L3 no change (name line).

**asked** L0 `3^k = 3 × 3 × … × 3` with a brace "k threes". L1 `18 = 2 × 3 × 3`, the two 3s become tokens, "k = 2". 2^243 + 1 stays at the top with an empty token tray "k = ?".

**try1** PauseCard, `<Countdown seconds={5}>`, question and choices visible.

**sol1-small** (chapter "Solution 1: climb by cubing") Ladder with only the lowest rung; the others are faint, with no labels.
L1 `2^1 + 1 = 3`, one token. L2 arrow ×3, rung 2: `2^3 + 1 = 9 = 3 × 3`, two tokens. L3 rung 3: `2^9 + 1 = 513`. L4 `513 = 27 × 19 = 3 × 3 × 3 × 19`, three tokens, 19 grey.
L5 token counts 1, 2, 3 pulse on "one, two, three", then a big "Always +1? Why?" in the panel.

**sol1-factor** Ladder shrinks/dims at the left; panel does the algebra.
L0 `2^9 = (2^3)^3`, small `2^9 = 2^3 × 2^3 × 2^3`. L1 `x = 2^{\text{exponent}}`; `x + 1 → x^3 + 1` along one step arrow. L2 `x^3 + 1 = (x + 1)(x^2 − x + 1)`, purple and orange.
L3 `x^3 − x^2 + x + x^2 − x + 1`: \cancel both x² terms and both x terms, left `x^3 + 1`. L4 purple part: "old 3s", tokens; orange part: "new 3s: ?".

**sol1-one** Panel, one row per line.
L0 `x^2 − x + 1 = (x + 1)^2 − 3x`. L1 `(x + 1)^2 − 3x = x^2 + 2x + 1 − 3x = x^2 − x + 1` (color +2x and −3x → −x). L2 under `(x + 1)^2`: two tokens and "at least"; small note "bottom rung: x + 1 = 3, and every step keeps it". L3 under `3x`: ONE token, note "x = 2 × 2 × … no 3 inside".
L4 two pills: "÷3: ✓ ✓" and "÷9: ✓ ✗", then the result "exactly one 3" with one token in a box (the strong beat, no chime). L5 `x = 8`: `9^2 − 3·8 = 81 − 24 = 57 = 3 × 19`, small `513 = 9 × 57`.

**sol1-climb** Full ladder, large.
L0 bottom rung lights, one token. L1 the climb: rungs light on the words 3, 9, 27, 81, 243, "+1" and a step number 1–5 on each gap; "5 steps". L2 panel `1` (start) and `5` (steps) as cards. L3 `1 + 5 = 6`, six tokens at the top rung, choice row with D green, Answer badge, chime at line END.

**sol2-setup** (chapter "Solution 2: nine minus one") No ladder.
L0 `243 = 3 × 81`. L1 `2^{243} = (2^3)^{81} = 8^{81}`, `8 = 9 − 1`. L2 a row of brackets `(9 − 1)(9 − 1)(9 − 1) ⋯ (9 − 1)`, brace "81 brackets", then `+ 1` at the end (our plus one, green outline). L3 one item per bracket lights up, e.g. −1, 9, −1, …, −1; a second pattern follows; "add every way".

**sol2-pieces** The bracket row at the top (y ≈ 200); below a 4-row list, one row per case: "9s picked | piece | 3s it holds". Rows at y = 360, 470, 580, 690, and a "4 or more" row at y = 800 (48 px, keep it above the captions).
L0 row 0: `(−1)^{81} = −1`, meets `+ 1`, both cancel. L1 row 1: one bracket's 9 lights, slides through a few brackets, "81 ways", `(−1)^{80} = 1`. L2 `+81 × 9 = 729 = 3^6`, six tokens.
L3 row 2: `\dfrac{81 × 80}{2} = 81 × 40` ways (note: "81 for the first, 80 for the second, each pair counted twice"). L4 piece `−81 × 40 × 9^2`, `4 + 4 = 8` threes. L5 row 3: `\dfrac{81 × 80 × 79}{6} = 27 × 3160` ways. L6 piece `+27 × 3160 × 9^3`, `3 + 6 = 9` threes; last row `9^4 = 3^8`, "8 or more".

**sol2-finish** L0 `2^{243} + 1 = 729 + (\text{pieces that } 3^8 \text{ divides})`; `3^7` tests both: ✓ on the pieces, ✗ on 729 (= 3^6). L1 "3^6 ✓, 3^7 ✗", D green, chime at line END. L2 tip card with two rows: "exponent 3, 9, 27, 81, …: climb" and "odd multiple of 3, like 45: `2^{45} + 1 = (9 − 1)^{15} + 1`, first piece `15 × 9 = 135 = 27 × 5`, three 3s".

**traps** (chapter "Common traps") Choice row A–E at the top, D green from the start; each choice turns red on its line.
L0 `2^{243}+1` ÷ 3 ✓ then a red "stop" sign: count 1. L1 `÷ 9 ✓`, "stop": count 2, then "keep dividing" arrow. L2 mini ladder: 5 gaps numbered, bottom rung `2^1 + 1 = 3` glows red with its forgotten token; `5` vs `1 + 5`. L3 `5 × 2 = 10` red ✗, then "each step: exactly one".

**variant-q** (chapter "Your turn: a variant") Card "What is the largest integer k for which 3^k divides 17^27 + 1?", whole card at L0; L1 highlight `17^{27} + 1`.
**try2** PauseCard, seconds = 5, variant card visible.

**variant-a** New ladder, 4 rungs / 3 gaps, y = 770, 600, 430, 260, same rails: `17^1+1`, `17^3+1`, `17^9+1`, `17^{27}+1`.
L0 `17 + 1 = 18 = 2 × 3 × 3`, TWO tokens. L1 "3 divides 18 ✓", "3 divides 17 ✗", so `3x` has one 3. L2 three gaps numbered, "+1" each. L3 `2 + 3 = 5` green, chime at line END. L4 `1 + 3 = 4` red ✗, bottom rung glows.

**recap** L0 one step: `x + 1 → x^3 + 1`, "+1 three", condition pill "3 divides x + 1". L1 "bottom + steps" on the small ladder: `1 + 5` and `2 + 3`. L2 SignOff.

## Thumb (`ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 5?" at 96 px, "5?" in red. Figure: the ladder with six rungs, big, only the bottom label `2^1+1` and top label `2^{243}+1`, five "×3" arrows, and a "3" token with "× ?" beside the top rung.
Never 6 as a digit, no choices, no per-rung token counts. Check at scale 0.25.
