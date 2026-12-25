# Builder brief: 2026-12-25-squares-over-2024

Question `amc_practice_amc10_number_theory_template:c2-042` (AMC 10, level 4, no bank figure).
Prompt: How many different remainders can a perfect square leave when divided by \(2024\)?
Choices A 144 | B 192 | **C 216** | D 288 | E 432 (correct_index 2). Variant (divide by 1001 = 7 × 11 × 13): **168**.
Core trick: split 2024 = 8 × 11 × 23, count the square remainders for each part (3, 6, 12), multiply.
`verify.py` asserts every number (brute force, both solutions, traps, variant). 59 lines, `caption_digits` + `captions` map.
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4. Replace `CHAPTERS` in meta.json with the tts.py chapter lines.
Hook pattern: **surprise**, as assigned (remainder 2 never happens; it is explained in `sol1-eight`). Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Duplicate check: `2026-12-22-square-endings-count` counts squares mod 100 with a repeat-every-50 list and last digits; it never splits
the modulus or multiplies counts, so the trick here is different.

Title: "Squares ÷ 2024: How Many Remainders? | AMC 10 Number Theory" (59). Thumb hook: **"What's Left Over?"** ("Over?" in red).
Pairs considered: (1) chosen; (2) "Can a Square Leave 2 When You Divide by 2024? | AMC 10" / "Never a 2?" (asks a different question);
(3) "The Mirror Trick for Squares ÷ 2024 | AMC 10 Number Theory" / "Half Disappear?" (spends the method);
(4) "2024 Remainders. Which Can Squares Hit? | AMC 10 Primes" / "Most Are Banned" (topic words weaker);
(5) "It Looks Easy: Divide Squares by 2024 | AMC 10 Remainders" / "Count Them All?" (doesn't state the task).
(1) beat (2): it is the actual question in 36 characters, and the thumb promises the same thing in different words.

## Global rules
- Never show 216 as a result before `sol1-mix` L4, nor 168 before `var-sol` L3 (choice rows excepted).
- Never show the factors 8, 11, 23 before `sol1-split` L2, nor the counts 3, 6, 12 before `sol1-eight` L3, `sol1-eleven` L4, `sol1-twentythree` L4.
- Never show the finished survivor counts 414 / 138 before the line that says them.
- Colours: 8 = green `#0cc281`, 11 = purple `#7b61ff`, 23 = orange (theme accent, not trap red), everywhere incl. code cells. Red only for traps / thrown out.
- "Code" is always three cells in the order (8, 11, 23), each with its small header `÷ 8`, `÷ 11`, `÷ 23`. Never write "mod" or "≡": say "leaves".
- Codes are remainders, not digits: draw three separate boxes, never run together as "440".
- Maths ≥ 48 px, main rows ≥ 60 px, stage above y = 860. No dot or bar picture may suggest the 2024 numbers are drawn to scale without the tag "sketch".

## Reused figures
**Machine** (intro, question, try1, Thumb): a rounded box at (960, 420), 520 × 260, label `÷ 2024`. A card `n²` enters from the left (380, 420),
a "remainder" slot leaves on the right (1540, 420) with a card `?`.
**Code card**: number on top (72 px), three 150 × 130 cells below with headers, 24 px gaps.
**Count strip** (from `sol1-eight` on): top right, x 1300..1860, y 60..170, three slots `÷ 8: ?`, `÷ 11: ?`, `÷ 23: ?`; each fills when its count is found. Keep rows out of it.
**Mirror row for 11**: cells 0..10, each 120 wide with 20 gaps, x = 200 + 140r (centres 200..1600), y 430; square remainders in cells at y 580: 0 1 4 9 5 3 3 5 9 4 1.
Mirror arcs join r and 11 − r ABOVE the row (y 250..370): 5–6 innermost, 1–10 outermost; cell 0 has no arc. (Row starts under the strip; arcs must stay below y 190.)

## Scenes (lines 1-based; `at()` is 0-indexed)
**intro** (from frame 0): machine with `n²` card waiting. L1: slot card reads `2`, with a red "NEVER" stamp across it. L2: `2` flips to `?`.

**question**: full question text (48 px) at the top from L1, y 60..190; machine below, scaled to y 240..680. L1: Mark sweep on "different remainders". L2–L3: choices row at y ≈ 780, each as spoken. L4: no change.

**asked**: L1: `46² = 2116`, then `2116 − 2024 = 92`; 92 drops into the slot. L2: 92 gets a tick on a list "remainders found", a second `n²` card also giving 92
(use `1978²`, the mirror 2024 − 46) lands on the SAME 92, no second tick. Label it "same remainder: count once".

**try1**: question + choices + `<Countdown seconds={5}>`.

**sol1-split** (chapter): L1: long scrolling list 0², 1², 2², … 2023², struck with a grey line. L2: `2024 = 8 × 11 × 23`, factors pop out of 2024 one at a time in their colours.
L3: the ÷ 2024 machine splits into three small machines ÷ 8, ÷ 11, ÷ 23. L4: 92 goes through all three: `92 = 8 × 11 + 4`, `92 = 11 × 8 + 4`, `92 = 23 × 4 + 0`; code card 92 → 4 | 4 | 0, tag "code".

**sol1-code**: L1: two code cards, numbers A and B (letters), identical empty cells joined by "="; a brace between A and B "gap", three arrows "8 divides gap", "11 divides gap", "23 divides gap".
L2: the arrows merge into `2024 divides the gap`, note "8, 11, 23 share no factors". L3: number line 0 … 2023, `gap ≤ 2023`, red cross on "two numbers, one code".
L4: `8 × 11 × 23 = 2024 codes` on the left, `2024 remainders (0 to 2023)` on the right, one-to-one arrows "each code used exactly once". (Aha beat.)

**sol1-eight**: L1: green row of cells 0..7, small note "code of n² = square each part". L2: remainder row fills on the words 0 1 4 1 0 1 4 1 (working under it: 9 = 8 + 1, 16 = 2 × 8, 25 = 3 × 8 + 1, 36 = 4 × 8 + 4, 49 = 6 × 8 + 1).
L3: a ghost of cells 8..15 repeats the same row; group chips `0`, `1`, `4`; strip `÷ 8: 3`. L4: the intro's banned card `2` returns: `2024k + 2` → `÷ 8` leaves 2, not in {0, 1, 4}, red cross.

**sol1-eleven**: mirror row. L1: only cells 0..5 filled, on the words (16 = 11 + 5, 25 = 2 × 11 + 3 as working). L2: cell 6 lights, `6 = 11 − 5`, `(−5)² = 5² = 25`, arc 5–6 draws, cell 6 fills with 3.
L3: arcs 4–7, 3–8, 2–9, 1–10 draw, cells 7..10 fill 5, 9, 4, 1. L4: `1 + 5 = 6`, set {0, 1, 3, 4, 5, 9}; strip `÷ 11: 6`.

**sol1-twentythree**: L1: cells 0..22 small (60 px wide, digits may be 32 px) with 11 arcs, `22 ÷ 2 = 11 pairs`. L2: `a² − b² = (a − b)(a + b)`, note "same remainder → 23 divides the difference; a, b from 0 to 22".
L3: two branches: `23 divides a − b → a = b`, `23 divides a + b → a + b = 23 (mirror partners)` (or both are 0). L4: `1 + 11 = 12`, plus the real list 0 1 4 9 16 2 13 3 18 12 8 6 in small chips; strip `÷ 23: 12`.

**sol1-mix**: L1: order slip with three slots filling 1 | 9 | 0. L2: above it the root's code 5 | 3 | 0 with `5² = 25 → 1`, `3² = 9 → 9`, `0² → 0`; then the number card `69`
(`69 = 8 × 8 + 5 = 11 × 6 + 3 = 23 × 3`), and `69² = 4761 = 2 × 2024 + 713`: 713 has code 1 | 9 | 0, green check. L3: slots become counts 3, 6, 12 with `×` between them.
L4: `3 × 6 = 18`, `18 × 12 = 216` (shown at the END of the line). L5: Answer badge "216 (C)", chime at the end of the line, hold 1.5.

**sol2-first** (chapter): L1: a strip of numbers 0, 1, 2, …, 2023 with three funnels ÷ 8, ÷ 11, ÷ 23 waiting. L2: numbers 0..16 drawn; keep 0, 1, 4, 8, 9, 12, 16; the rest fall away.
L3: three rows: `0, 8, 16, …, 2016`, `1, 9, 17, …, 2017`, `4, 12, 20, …, 2020`; tag `2024 ÷ 8 = 253 each`.

**sol2-second**: L1: first 11 of the row 0, 8, …, 80 with their ÷ 11 remainders 0 8 5 2 10 7 4 1 9 6 3 below, "all different, each once".
L2: keep 0, 5, 4, 1, 9, 3 (six; numbers 0, 16, 48, 56, 64, 80), others fall. L3: `253 = 23 × 11` → "23 blocks", `23 × 6 = 138`, `3 × 138 = 414`.

**sol2-third**: L1: `8 × 11 = 88`; 18 rows as thin bars, sample row `0, 88, 176, …, 1936`. The 18 starts are 0 1 4 9 12 16 20 25 33 36 44 48 49 56 60 64 80 81 (small chips allowed).
L2: sample row marked `23 numbers`, 12 of the 23 ticks stay (`414 = 18 × 23`). L3: `18 × 12 = 216` + small check "every code happens (Solution 1)". L4: two tags: "Filters → which ones?" / "Codes → how many?".

**traps** (chapter): cards with sums, one per choice. L1 D: `4 × 6 × 12 = 288`, the 4 in red, `8 ÷ 2 = 4`. L2: under it `1², 3², 5², 7² → 1, 1, 1, 1`, red 4 becomes green 3.
L3 A: `2 × 6 × 12 = 144`, the 2 in red, missing chip `2² = 4`. L4 E: `2 × 216 = 432`, the 2 in red, a mirror pair arc "same square". L5 B: `6 × 12 = 72`; L6: `72 × 2 = 144`, `72 × 3 = 216`, 192 falls between them, red cross.

**variant** (chapter): machine relabelled `÷ 1001`. L2: `1001 = 7 × 11 × 13`. **try2**: same card + Countdown 5.

**var-sol**: L1: three small mirror rows (0..6, 0..10, 0..12), 0 alone in each. L2: `1 + 3 = 4`, `1 + 5 = 6`, `1 + 6 = 7` on the words. L3: `4 × 6 = 24`, `24 × 7 = 168`, chime at the end, hold 1.5.

**recap** (chapter): L1: `Split → Count → Multiply` with 8 × 11 × 23 over 3 × 6 × 12. L2: mirror arcs icon "odd prime" | list icon `0 1 4 1 …` "8". L3: SignOff.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "What's Left / Over?" at 96 px, "Over?" in red. Figure: the machine, big, `n²` going in, `÷ 2024` on the box (≥ 90 px), a `?` card coming out.
No factors, no small machines, no choices, no 216.
