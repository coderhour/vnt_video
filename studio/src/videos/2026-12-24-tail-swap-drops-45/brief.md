# Build brief: 2026-12-24-tail-swap-drops-45
Question `amc_practice_amc8_number_theory_template:c1-718`. Answer **45** (index 2). Variant (63 larger) answer **27**.
NEAR (no parent scenes to reuse). Same family: `2026-12-24-grandpa-digits-flipped`, `2026-12-01-swap-number-halves`: space apart when publishing.

Prompt (verbatim): "Swapping the tens and ones digits of \(385\) gives \(358\), which is \(27\) less. How many three-digit numbers get exactly \(45\) smaller when their tens and ones digits are swapped?"
Choices in order: 36, 40, 45, 50, 54.
Note: the answer 45 equals the drop 45 in the prompt. Always label the count "45 numbers" and the drop "−45".

## Global rules
- `narration.json` and `verify.py` are the contract: don't change the maths. Line numbers are 1-based within a scene. Spaced letters have caption overrides.
- Shown == said: numbers appear only on the line that says them. Numbers >= 48 px, one idea per row, "×" and "=" in KaTeX.
- Before try1 is over, show only the prompt, the choices and what is listed for those scenes. Reveal lines: chime at the END of the line, one strong beat.
- Traps / clashes in `#ef4343`, matches in `#21c45d`, letters and variables in `#7b61ff`. No drawing here is a measured length, so nothing can be read off with a ruler.
- try1 / try2: `<PauseCard>` + `<Countdown seconds={5}>`, question card still visible.

## Scenes
- **intro**: three tiles `[?][?][?]`, the last two trade places; tag "−45".
- **question**: prompt card on L1. L2 tiles 3 8 5 → 3 5 8, tag "−27". Choices in by L2's end, pulsing on L4.
- **asked**: hundreds tile gets a pin; swap arrow under the last two; tag "−45" on L2.
- **sol1-swap**: tiles 3 8 5 → 3 5 8. L2 `80 → 8`, "−72 = 8 nines". L3 `5 → 50`, "+45 = 5 nines". L4 "3 nines lost = 27", hundreds tile pulses 300. L5 `10 × digit → 1 × digit`, "9 of it". L6 rule card "drop = 9 × (tens − ones)".
- **sol1-count**: L1 `45 = 5 × 9`, "tens = ones + 5". L2 five ending cards 50, 61, 72, 83, 94, one by one. L3 greyed `[10][5]`, bracket "5 endings". L4 hundreds strip 1-9, "9 choices". L5 a 9 × 5 grid of dots, `9 × 5`. L6 "45 numbers", choice gets ✓. L7 the tags "−45" and "45 numbers" side by side with "≠ same thing".
- **sol2**: L1 150 → 105, "−45". L2 "+11" arrow, both last digits tick up. L3 161, 172, 183, 194 (their swaps 116, 127, 138, 149 may sit small below). L4 ones digits 0-4 each joined by one arrow (+5) to their tens digit, then a greyed ones digit 5 → 10. L5 nine boxes labelled 100s ... 900s, 5 dots each. L6 9 × 5 = 45.
- **traps**: L1-L2 card 36: gap 6, 4 endings, "−54". L3 card 54: gap 4, 6 endings, "−36". L4 card 40: strip 1-9 counted, "9 − 1 = 8" struck. L5 card 50: a leading 0 tile struck.
- **variant / try2**: tiles with "+63" and a swap arrow. No 107 or 27 here.
- **variant-answer**: L1 `63 = 7 × 9`, "ones = tens + 7". L2 endings 07, 18, 29, greyed `[3][10]`. L3 107 → 170, "+63". L4 `3 × 9`. L5 "27".
- **recap**: rule card; three steps gap → endings → × hundreds. L3 `<SignOff>` "Happy swapping!".

## Traps
36: gap 6. 54: gap 4. 40: 9 − 1 = 8 hundreds digits. 50: hundreds digit 0 allowed.
## Not on screen early
"9 ×", "nines", any working number (150, 161, ...): before sol1. A ✓ on 45: before sol1-count L6. 27 as a count: before variant-answer L5.
## Thumb
Hook "How Many Shrink?". Figure: tiles 3 8 5 with the last two trading places and a tag "−45?". No list of endings.
