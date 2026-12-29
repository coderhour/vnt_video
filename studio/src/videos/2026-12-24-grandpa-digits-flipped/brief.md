# Build brief: 2026-12-24-grandpa-digits-flipped
Question `amc_practice_amc8_mock_test_template:c2-840`. Answer **71** (index 1). Variant answer **73** (niece 37).
NEAR (no parent scenes to reuse). The strategy video `2026-11-24-answer-choices` uses this same question as its example 3 (tests the choices): space them apart when publishing.

Prompt (verbatim): "Grandpa's age is a two-digit number. Swapping its digits gives his grandson's age, and Grandpa is \(54\) years older. Next year, Grandpa will be exactly \(4\) times as old as his grandson. How old is Grandpa now?"
Choices in order: 60, 71, 72, 82, 93.

## Global rules
- `narration.json` and `verify.py` are the contract: don't change the maths. Line numbers are 1-based within a scene. Spaced letters have caption overrides.
- Shown == said: numbers appear only on the line that says them. Numbers >= 48 px, one idea per row, "×" and "=" in KaTeX.
- Before try1 is over, show only the prompt, the choices and what is listed for those scenes. Reveal lines: chime at the END of the line, one strong beat.
- Traps / clashes in `#ef4343`, matches in `#21c45d`, letters and variables in `#7b61ff`. No drawing here is a measured length, so nothing can be read off with a ruler.
- try1 / try2: `<PauseCard>` + `<Countdown seconds={5}>`, question card still visible.

## Scenes
- **intro**: Grandpa and grandson (flat busts), age plates `[?][?]` and `[?][?]` side by side; violet and amber arcs carry each digit to its new place (`Pair`, also in question / asked / try1). No numbers.
- **question**: prompt card on L1; choices in by L2, pulsing as read on L4. L3 highlights 54 and 4.
- **asked**: three clue chips "swap", "54 years apart", "next year: 4 ×". L2 puts "now" under the first two, "next year" under the third.
- **sol1-swap**: opens on the `Pair` with ? plates, then tiles `5 2` → `2 5`. L2: `50 → 5`, "−45 = 5 nines". L3: `2 → 20`, "+18 = 2 nines". L4: "3 nines lost", bracket "gap 3" over the tiles. L5 `10 × digit → 1 × digit`, "9 of it". L6: rule card "change = 9 × gap between digits".
- **sol1-list**: rule "change = 9 × gap" stays on top. L1 `54 = 6 × 9`, "digits 6 apart". L2 plates 60, 71, 82, 93 by second digit 0, 1, 2, 3 (second digit first, then the first digit when the age is said). L3 greyed `[10][4]` crossed out.
- **sol1-check**: table now → next year → 4 × grandson. L2 60 → 06 = 6, then 61, 7 → 28 ✗. L3 82, 28 → 83, 29 → 116 ✗. L4 93, 39 → 94, 40 → 160 ✗. L5 the 71/17 row → 72, 18 → 72 ✓. L7 "71" big, its choice gets ✓. No ✓ on the choice before L7.
- **sol2**: bar model, next year: grandson 1 bar, Grandpa 4 equal bars. L3 bracket over the 3 extra bars "54", one bar = 18. L4 next year → now: 18 → 17, 17 + 54 = 71. L5 plates 71 → 17 under the working, three ticked clue chips. All bars the same width.
- **traps**: L1 card 72 "next year". L2-L3 cards 60, 82, 93 with clue chips ✓ ✓ ✗. L4 71 with the three clue chips all ticked.
- **variant / try2**: Aunt Rosa and her niece, full question card (sentences fade in as spoken) + the `Pair` with ? plates. Never show 73 or 37 here.
- **variant-answer**: bars last year: niece 1, Rosa 2; gap bracket = 1 bar = 36. L2 36 → 37. L4 "73" big. L5 swap 73 ↔ 37.
- **recap**: rule card, then "short list → last clue". L3 `<SignOff>` "See you at the next one!".

## Traps
60, 82, 93: fit the swap and the gap, fail next year. 72: Grandpa's age next year.
## Not on screen early
"9 × gap", the list 60/71/82/93 as candidates, 18 or 17: before sol1. The answer mark: before sol1-check L7. 37 / 73: before variant-answer.
## Thumb
Hook "What's His Age?". Figure: Grandpa and grandson with two `? ?` plates and the swap arrow. No numbers.
