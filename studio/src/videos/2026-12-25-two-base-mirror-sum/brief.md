# Builder brief: 2026-12-25-two-base-mirror-sum

Question id: `amc_practice_amc10_number_theory_template:c4-026` (AMC 10, level 4, no bank figure)
Prompt: What is the sum of all positive integers less than 200 that read the same forwards and backwards in base 3 and also in base 4?
Core trick: list the palindromes of ONE base (few, structured), then test each in the other base.
Choices A 133 / B 142 / **C 143** (correct_index 2) / D 153 / E 273. Winners: 1, 2, 10, 130.
Contract: `narration.json` + `verify.py` (runs from anywhere, asserts every number below). Variant: bases 3 and 5, less than 50 → 1 + 2 + 4 + 26 = **33**.
Hook pattern: **real-world setup** (two robots counting marbles). Sign-off: `SignOff text="See you at the next one!"`.

## Packaging
Title (56 chars): **Palindromes in Base 3 AND Base 4? | AMC 10 Number Theory**. Thumb hook: **"Same Both Ways?"**
Pairs considered: (1, chosen) the above; (2) "Two Robots, One Number" / "Mirror match?"; (3) "Add Every Double Palindrome Under 200" / "How many hide?";
(4) "11111 or 1321? Same Number" / "Spot the mirror"; (5) "Can You Find Every Two-Base Mirror?" / "Under 200".
(1) beats (3): it carries all the search words (palindromes, base 3, base 4) and says the puzzle in under 35 characters.
Thumb (`ThumbFrame`): chip "AMC 10 Practice"; hook "Same / Both / Ways?" ("Ways?" in red #ef4343). Figure = big "121" on top, two cards below it:
"base 3" with tiles 1 1 1 1 1 and "base 4" with tiles 1 3 2 1. (121 is a near miss, not a winner.) No ticks or crosses, no 10 or 130, no sum, no choices.

## Shared pieces
- **Digit tiles**: white rounded squares, digit ≥ 48 px bold. Base 3 = purple #7b61ff frame, base 4 = green #0cc281 frame, base 5 (variant) = orange #f59e0b frame.
  Every tile row has a small-caps label "base 3" / "base 4" / "base 5" and its decimal value ("= 10"). Any base string set as text carries its subscript: 101₃, 22₄.
  Labels on figures ≥ 36 px, maths ≥ 48 px. Place values sit above the tiles.
- **THE LIST** (one component, reused from sol1-plan to sol2-use): five rows by base-3 length, decimal numbers in chips, label on the left "1 digit" … "5 digits".
  Row 1: 1 2 | Row 2: 4 8 | Row 3: 10 13 16 · 20 23 26 | Row 4: 28 40 52 · 56 68 80 | Row 5: 82 91 100 · 112 121 130 · 142 151 160 · 164 173 182 194.
  Suggested place: labels x 80–250, chips from x 270, pitch 118 px (13 chips end at x ≈ 1800), rows at y = 130, 230, 330, 430, 530 (chip height 78). Small gap at each "·".
  A worked example (tiles + sums) has the slot y 620–840 below the list. Nothing below y 860 (captions).
  States: neutral, crossed (grey + red strike), winner (green fill). Once crossed, a chip stays crossed until the scene set ends.

## Scenes (line indices 0-based)
- **intro** (0–1): from frame 0, two simple robots (rounded boxes), a pile of marbles between them, "base 3" and "base 4" on their chests.
  Line 0: each robot lights up on "base three" / "base four". Line 1: each holds up a blank tile card (? ? ?) with a left-right mirror arrow. Real digits never appear here.
- **question** (0–2): full prompt card from the first frame of the scene. Line 0 highlights "positive integers less than 200"; line 1 highlights "same forwards and backwards", "base 3", "base 4"; line 2 highlights "sum", then the choices row A–E.
- **asked** (0–4): line 0 shared name line. Line 1: "palindrome = same both ways", big 5. Line 2: base-4 tiles 1 1 under places 4, 1; "5 = 4 + 1"; green tick.
  Line 3: base-3 tiles 1 2 under places 3, 1; "5 = 3 + 2"; red cross; the 5 is struck. Line 4: "base 3 ✓ and base 4 ✓ → add".
- **try1**: pause card, `<Countdown seconds={5}>`, prompt and choices visible.
- **sol1-plan** (0–2): line 0: two-step plan "1 List in base 3 → 2 Test in base 4". Line 1: digit tiles 0, 1, 2 labelled "base 3 digits". Line 2: row 1 (1, 2), then row 2 with 11₃ = 3 + 1 = 4 and 22₃ = 6 + 2 = 8 in the example slot.
- **sol1-three** (0–2): line 0: three tiles a m a under places 9, 3, 1; arrow copies first → last; "0" bounces off the first tile. Line 1: 1 m 1, "9 + 1 = 10", middle steps 0, 1, 2 → 10, 13, 16 ("+3").
  Line 2: 2 m 2, "18 + 2 = 20", → 20, 23, 26.
- **sol1-four** (0–1): line 0: tiles a b b a under 27, 9, 3, 1; arcs: outside "27 + 1 = 28", inside "9 + 3 = 12". Line 1: 28, 40, 52 ("+12"), then "2 × 28 = 56": 56, 68, 80.
- **sol1-five** (0–4): line 0: tiles a b m b a under 81, 27, 9, 3, 1; "81 + 1 = 82", "27 + 3 = 30", middle "9". Line 1: 82, 91, 100 ("+9"). Line 2: ("+30") 112, 121, 130, then ("+30") 142, 151, 160.
  Line 3: "2 × 82 = 164": 164, 173, 182, 194, then 203 flashes struck, "203 > 200" (never inside the list). Line 4: row counts 2 + 2 + 6 + 6 + 13 = 29 on the right or in the example slot; "29, not 199".
- **sol1-fours** (0–2): line 0: example 20 = 110₄, places 16, 4, 1, "20 = 16 + 4", last tile 0 glows. Line 1: the tiles mirror to 0 1 1, red cross on the leading 0; then strike 4, 8, 16, 20, 28, 40, 52, 56, 68, 80, 100, 112, 160, 164.
  Line 2: row 4 flashes as fully struck; "29 − 14 = 15 left".
- **sol1-ends** (0–4): line 0: 1 and 2 turn green. Line 1: "last digit in base 4 = remainder ÷ 4", generic tiles first … last with both ends outlined. Line 2: 10 = 22₄ (2 × 4 + 2), green; 13 = 31₄ (3 × 4 + 1), struck.
  Line 3: 23 = 113₄ (places 16, 4, 1), 26 = 122₄, ends red, both struck. Line 4: five mini rows, ends red, struck one by one: 82 = 1102₄, 91 = 1123₄, 151 = 2113₄, 173 = 2231₄, 194 = 3002₄; place label 64 over the first tile.
- **sol1-last** (0–2): line 0: the four rows, ends matching (outlined), middles still covered: 121 = 1··1, 130 = 2··2, 142 = 2··2, 182 = 2··2. Line 1: uncover 121 = 1321₄, 142 = 2032₄, 182 = 2312₄, struck; then 130 = 2002₄, "2 × 64 + 2 = 130", green, with 11211₃ beside it.
  Line 2: four green chips 1, 2, 10, 130 drop into "1 + 2 + 10 + 130 = 143", each on its word; 143, Answer badge, choice C, chime at the END of the line.
- **sol2-five** (0–2): line 0: tiles a b b a under 64, 16, 4, 1 (base-4 green). Line 1: outside arc "64 + 1 = 65". then inside arc "16 + 4 = 20". Line 2: "65 × a + 20 × b", "65 = 5 × 13", "20 = 5 × 4", stamp "multiple of 5".
- **sol2-use** (0–4): THE LIST again, uncrossed. Line 0: row 5 boxed, "64 to 255: four digits in base 4". Line 1: 100, 130, 160 glow, the other ten struck. Line 2: "100 = 4 × 25", "160 = 4 × 40", struck; 130 stays.
  Line 3: 130 = 2002₄ tick; row 4 struck ("all multiples of 4"); 4, 8, 16, 20 struck ("÷ 4"); 13 = 31₄, 23 = 113₄, 26 = 122₄ struck; 1, 2, 10 green; "1 + 2 + 10 + 130 = 143", chime at end. Line 4: tip card "Long list? One rule clears most of it."
- **traps** (0–4): red trap cards, one per line. A 133: "1 + 2 + 130", dashed gap for 10; 10 = 101₃ = 22₄. B 142: "2 + 10 + 130", dashed gap for 1. D 153: "143 + 10" (10 shown twice). E 273: "143 + 130" (130 shown twice).
  Line 4: one chip "10" with two tags "base 3 list" and "base 4 list", "add it once".
- **variant** (0–1): card "What is the sum of all positive integers less than 50 that read the same forwards and backwards in base 3 and also in base 5?"
- **try2**: pause card, `<Countdown seconds={5}>`, variant card plus THE LIST rows 1–4 (neutral, uncrossed) as a helper.
- **variant-sol** (0–5): line 0: the twelve chips 1 2 4 8 10 13 16 20 23 26 28 40. Line 1: strike 10, 20, 40. Line 2: 1, 2, 4 green (note: 4 = 11₃ = 4₅).
  Line 3: 8 = 13₅, 13 = 23₅, 16 = 31₅, 23 = 43₅, each struck. Line 4: places 25, 5, 1: 28 = 103₅ struck; 26 = 101₅ green (and 222₃). Line 5: "1 + 2 + 4 + 26 = 33", Answer badge, chime at end.
- **recap** (0–2): line 0: "List with one rule → test with the other". Line 1: example 20 = 110₄ struck. Line 2: `<SignOff start={at('recap', 2, 0.1)} text="See you at the next one!" />`.

## Global rules
- Never show 143 as an answer before sol1-last line 2 (only as a neutral choice), nor mark C early. Never show 33 before variant-sol line 5.
- Never mark 10 as a winner before sol1-ends line 2, nor 130 before sol1-last line 1. Before that they are ordinary neutral chips.
- Never show 2002₄ before sol1-last line 1, or the "multiple of 5" idea before sol2-five line 2.
- Never show 101₃ / 22₄ in the intro or question; the only early example is 5.
- D and E are "what you'd get if…", never a claim about what students do.
- Digit strings are shown while the voice says the decimal value and its place-value sum; never write a base string without its base label.
- In sol1-five line 1 the voice says "start at eighty-two": the 82 chip is lit first, then 91, then 100.
- Chapters: The question / Solution 1: list, then test / Solution 2: the rule of five / Common traps / Your turn: a variant / Recap (≥ 10 s: raise the recap `hold` if `tts.py` warns).
- Replace the "CHAPTERS" line in `videos/2026-12-25-two-base-mirror-sum/meta.json` with the list from `tts.py`. No mp4 is rendered (`"mp4": "pending"`).
