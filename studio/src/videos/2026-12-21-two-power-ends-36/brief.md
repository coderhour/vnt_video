# Builder brief: 2026-12-21-two-power-ends-36

Question `amc_practice_amc10_number_theory_template:c2-074` (AMC 10, level 5): for how many n, 1 ≤ n ≤ 1000, is 2ⁿ − n divisible by 100?
Choices A 1, B 5, **C 10** (correct), D 20, E 50. Solutions: n = 36, 136, …, 936. `verify.py` asserts every number below.
58 lines (~6:40). Hook pattern: **surprise** (2³⁶ ends in 36). Sign-off: "Keep that pencil moving!" (`SignOff text="Keep that pencil moving!"`).
No bank figure: this is a number-theory video; visuals are number readouts, a doubling table, ending chips and a hundreds strip.

## Global rules
- Never show 10 as the answer, the C highlight, a "×10" count, or the list 136, 236, … before `sol1-match` line 4 ("Thirty-six, one hundred thirty-six…"); the answer reveal (Answer chip "C · 10", chime at END of the line) is on `sol1-match` line 5.
- In `sol1-table` the entry 36 under n = 16 appears like any other cell; do NOT highlight it before `sol1-match` line 2.
- Every spoken number on screen at that moment (KaTeX ≥ 48 px, `\dfrac` not needed). Write 2ⁿ, never "2^n" text. Exponents as superscripts.
- Colours: matches/correct `#21c45d`, failed candidates/traps `#ef4343`, endings highlight primary `#0cc281`, cycle arrow secondary `#7b61ff`.
- Keep the stage above y ≈ 860 (captions). `caption_digits` is on.

## Scenes
**intro** (chapter "The question", ≤ 8 s). Frame 0: big readout `2³⁶ = 68,719,476,736` centred (≈ 110 px). L0: the last two digits "36" get a green box (Mark sweep) on "ends in thirty-six"; L1: a curved arrow from the box up to the exponent ³⁶ (circled), text "its own power" small under it. Keep it on screen into the question card.
**question** L0: question card: "For how many integers n with 1 ≤ n ≤ 1000 is 2ⁿ − n divisible by 100?" (full question visible by ~8 s); L1: Choices row A 1, B 5, C 10, D 20, E 50 (each chip lights as read); L2: name line, no extra visual.
**asked** L0: `2ⁿ − n = …00` with the "00" marked; L1: two stacked numbers `2ⁿ = …ab` and `n = …ab` with the matching "ab" boxed in the same colour; L2: chip "2¹⁰⁰⁰: 302 digits" (say "over three hundred"; show "over 300 digits") then a pair of tweezers / zoom on just the last two digits.
**try1** pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-four** (chapter "Solution 1: last digits first"). L0: `n = 1: 2 − 1 = 1` with red ✗. L1: `2², 2³, 2⁴, … = 4, 8, 16, …` each with a "÷4 ✓" tick. L2: `2ⁿ − n` box labelled "multiple of 100 → multiple of 4". L3: row `n = 2ⁿ − (2ⁿ − n)` with both terms tagged "×4" → result chip "n is a multiple of 4" (keep this chip pinned top-left for the rest of Solution 1).
**sol1-six** L0: `2⁴ = 16`, `2⁸ = 256` (last digit 6 coloured). L1: `2ⁿ = 16 × 16 × 16 × ⋯`. L2: `6 × 6 = 36` → the 6 in 36 marked; L3: chip "n ends in 6" pinned next to the "multiple of 4" chip. L4: a row of endings 06, 26, 46, 66, 86 shown and struck red (not ÷4), on "twenty-six or forty-six"; L5: the survivors 16, 36, 56, 76, 96 as five green chips (keep them for sol1-match).
**sol1-table** the doubling table, two rows: top `n` = 1…22, bottom = last two digits of 2ⁿ:
`02 04 08 16 32 64 28 56 12 24 48 96 92 84 68 36 72 44 88 76 52 04` (2 rows of 11 cells if one row is too wide; cells ≥ 48 px). Fill it left to right as doubled:
L0: header + first cells 02, 04, 08, 16, 32, 64. L1: show `64 × 2 = 128` with the "1" faded away → cell 28. L2: cells 56, 12, 24 fill on the words, then the rest fill at a steady pace up to n = 22. L3: cell n = 22 (04) and cell n = 2 (04) both ringed in purple, linked by an arc. L4: purple bracket over n = 2…21 labelled "cycle of 20" and a ghost "→ repeats" arrow.
**sol1-match** L0: the five chips 16, 36, 56, 76, 96 each with "= 16 + 0, 16 + 20, 16 + 40, 16 + 60, 16 + 80". L1: arrows from all five chips to table cell n = 16 (now highlighted, value 36). L2: `2¹⁶ = 65,536` with "36" in green. L3: the five chips: 36 turns green ✓, 16, 56, 76, 96 turn red ✗ (each would need 2ⁿ ending in itself, but 2ⁿ ends in 36). L4: a strip of the hundreds 1–1000 with markers 36, 136, 236, …, 936 dropping in one by one (count ticker 1…10 runs here). L5: "10 numbers" + Answer chip **C · 10**, chime at the end of the line, one confetti beat.

**sol2-split** (chapter "Solution 2: split into four and twenty-five"). L0: `100 = 4 × 25`. L1: two gate boxes "÷ 4" and "÷ 25" both required → "÷ 100". L2: "÷ 4" gate turns green with the chip "n is a multiple of 4".
**sol2-five** L0: `÷25 ⇒ ÷5` arrow. L1: `16 = 15 + 1` → remainder 1; `16 × 16 × ⋯` → remainder 1. L2: `2ⁿ` rem 1 by 5, so `n` rem 1 by 5. L3: number line 0–100 with multiples of 4 as dots; those leaving 1 by 5 (16, 36, 56, 76, 96) ringed; label "every 20". (Same five numbers as sol1: note it visually by reusing the chip style.)
**sol2-25** L0: the doubling table returns small, its "cycle of 20" bracket repeated. L1: `2ⁿ ≡ 2¹⁶` (say "same remainder"; show `2ⁿ` and `2¹⁶` with "same remainder ÷25"). L2: `65,536 = 25 × 2621 + 11` → remainder **11**. L3: chips 11, 36, 61, 86 (n leaves 11 by 25, each hundred). L4: test each against "16 + multiple of 20": 11 ✗, 36 ✓ (36 = 16 + 20), 61 ✗, 86 ✗ → "same answer: 10". L5: a card "Use it when the divisor isn't 100".

**traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
- A 1: "36 only" → strip of hundreds showing just 36, then ghost 136, 236 … appearing → "1 per hundred, not 1".
- B 5: the five chips 16, 36, 56, 76, 96 → "5", then four struck red, only 36 green.
- D 20 (two lines): "÷ 50 only" → per hundred endings **34** and 36 → 2 × 10 = 20; then `2³⁴ ends in 84`, `84 − 34 = 50` (÷50 ✓, ÷100 ✗).
- E 50: "stop at the last digit" → 5 endings × 10 hundreds = 50.
**variant** (chapter "Your turn: a variant"): card "For how many n with 1 ≤ n ≤ 500 is 2ⁿ **+** n divisible by 100?" (PLUS in purple). No choices. **try2** pause card `<Countdown seconds={5}>`, variant visible.
**variant-sol** L0: chips "n multiple of 4", "2ⁿ ends in 6". L1: `…6 + …4 = …0` → "n ends in 4". L2: chips 04, 24, 44, 64, 84 with "= 4 + 0, 4 + 20, …". L3: `2⁴ = 16`, so 2ⁿ ends in 16 → `16 + 84 = 100` → "n ends in 84". L4: strip 1–500 with 84, 184, 284, 384, 484 → green "5".
**recap** (chapter "Recap"): L0: card "Track only the last digits" (giant 2ⁿ faded behind). L1: the cycle-of-20 ring icon + "check one cycle, then count". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook at 96 px: **"Copycat Powers?"** (shares no word with the title "2³⁶ Ends in 36. Who Else Does That? | AMC 10 Number Theory").
Figure: big `2³⁶ = 68,719,476,736` with the exponent 36 and the final 36 both circled in green and joined by a bold curved arrow. No answer (no 10), no choices, no captions.

## Title / meta
Chosen title: "2³⁶ Ends in 36. Who Else Does That? | AMC 10 Number Theory" (58 chars) + thumb hook "Copycat Powers?".
Considered: "Think It's Only 36? Count Again" (+ "2ⁿ − n ÷ 100?"), "When Does 2ⁿ − n End in 00?" (+ "Copycat Powers?"), "2ⁿ and n, Same Last Two Digits?" (+ "Ends Like Itself?"), "Powers of 2 That End in Their Own Power" (62 chars, too long). The chosen one wins: a checkable surprising fact with a number from the problem, and it matches the video's hook; "Think It's Only 36?" was runner-up but presumes the viewer already found 36.
meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter list.
