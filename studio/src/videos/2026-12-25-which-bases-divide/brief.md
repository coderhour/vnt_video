# Builder brief: 2026-12-25-which-bases-divide

Question id: `amc_practice_amc10_number_theory_template:c3-021` (AMC 10, level 4)

Prompt: What is the sum of all integers \(b \ge 4\) for which the base-\(b\) number \(10103_b\) is divisible by the base-\(b\) number \(23_b\)?
Choices: A 51 · B 117 · C 126 · D 128 · E 132. Answer **E = 132** (bases 4, 6, 15, 26, 81).

Core trick: 2b+3 divides b^4+b^2+3; multiply by 16 (safe, 2b+3 is odd), swap 2b for -3, so 2b+3 divides 165.

`verify.py` asserts every number (brute force, each chop row, the swap, traps, variant = 70). 59 lines. No voice or scene made yet. L1 = the first line of a scene.
Hook pattern: **which is bigger / guess first** ("Just a few, or endlessly many?"), paid off in sol1-list L4. Sign-off: "Now go try the variant again without me!"
Chapters: The question / Solution 1: Chop It Down / Solution 2: The Swap Trick / Common traps / Your turn: a variant / Recap.

Title: "10103 ÷ 23 Works in Which Bases? | AMC 10 Number Bases" · **Thumb hook: "Few or Forever?"**
Pairs considered: "Which Bases Make 10103 ÷ 23 Even Out?"/"Try Base 4"; "Think You Found Every Base?"/"One Is Hiding"; "10103 ÷ 23 Works in Which Bases?"/"Few or Forever?"; "It's Not 51! Divide in Base b"/"Base 81?!" (gives a base away); "One Division, Every Base at Once"/"10103 ÷ 23".
The chosen pair beats "Think You Found Every Base?"/"One Is Hiding" because the numbers come from the problem and the hook is the video's own guess question. The two share no word.

## Global rules
- Digits written in base b always carry the subscript: `10103_b`, `23_b` (and `1000_b`, `25_b` in the variant). Never show `10103_b = 10103`. Only the intro and variant L1 use plain base-ten numbers.
- Before sol1-sum: base 4 may show (from sol1-test L1), and base 5 with a cross. Never show 6, 15, 26 or 81 as a base before sol1-sum L2–L3, 165 before sol1-chop2 L3, nor how many bases there are before sol1-list L4 (no row of 5 empty slots).
- Never mark E or show 132 as a result before sol1-sum L4. The plain choice row may show the choices.
- Variant: no −125 or 125 before variant-answer L3, no base 60 or 70 before L5. Base 10 is given in the question.
- Colours: m = 2b + 3 (and 23_b) purple #7b61ff everywhere; N (and 10103_b) dark ink; a term being removed amber, then fades; constants that survive green; red only for wrong things.
- Chop rows are DIFFERENT numbers, not equal ones. Join rows with an arrow labelled `×2`, `− b³·m` and so on, never with `=`. Write `=` only inside a true identity such as `2N − b³m = −3b³ + 2b² + 6`.
- KaTeX ≥ 48 px, one idea per row, longest row ends before x = 1880. Stage above y = 860. Captions come from the `captions` map in narration.json: reword a line → change its key too.
- Chimes at the END of sol1-sum L4 and variant-answer L5 only.

## Shared figure A: place-value columns (intro to asked; variant)
Five touching boxes 200 × 150 for the digits 1, 0, 1, 0, 3 (100 px digits), x centres 460, 660, 860, 1060, 1260, y centre 330. Header above each, y 215: `b⁴`, `b³`, `b²`, `b`, `1`.
Below, right-aligned to the same columns, y centre 580: boxes 2 and 3 (purple) at x 1060 and 1260. Subscript b to the right of each number, x 1400. Variant: four boxes 1, 0, 0, 0 at x 660–1260 (headers `b³ b² b 1`), divisor 2, 5.

## Shared figure B: the chop ladder (sol1-chop1, sol1-chop2)
Column x 120–1860, three lanes: left lane (x 120–420) = the move, amber pill; right lane (x 480–1860) = the working, terms lined up by power (columns b⁴, b³, b², b, 1).
Only the current chop is full size; finished chops shrink to one grey line at the top (`2N − b³m = −3b³ + 2b² + 6`, …), so at most 4 rows show. Fixed pill top right: `m = 2b + 3`.
1. `×2`: `2N = 2b⁴ + 2b² + 6`; `− b³·m`: `b³·m = 2b⁴ + 3b³`; left: `−3b³ + 2b² + 6`
2. `×2`: `−6b³ + 4b² + 12`; `+ 3b²·m`: `6b³ + 9b²`; left: `13b² + 12`
3. `×2`: `26b² + 24`; `− 13b·m`: `26b² + 39b`; left: `−39b + 24`
4. `×2`: `−78b + 48`; `+ 39·m`: `78b + 117`; left: `165`
In each chop the two leading terms meet and cancel (both struck, then fade).

## Shared figure C: divisor table (sol1-list, sol1-sum, small in traps)
Left, four pair cards: `1 × 165`, `3 × 55`, `5 × 33`, `11 × 15`. Right, table with headings `m = 2b + 3` | `b = (m − 3) ÷ 2`, rows 11, 15, 33, 55, 165; the b column fills in sol1-sum.

## Scenes
**intro** (≤ 8 s): frame 0 shows `10103 ÷ 23` huge, centred. L1: `remainder 6` lands (red). L2: subscript `b` slides onto both numbers and `remainder ?` replaces the 6; two equal guess cards "a few" / "endlessly many". Highlight neither.
**question**: full prompt card with KaTeX from the first frame. L1 highlight `10103_b`, `23_b`, `b ≥ 4`. L2 highlight "sum of all" and "divisible". L3 hold. L4 choices A, B, C; L5 D, E.
**asked** (figure A): L1 headers appear right to left, each with a `× b` hop. L2 bottom row lights: `23_b = 2b + 3`. L3 top row: the 0 columns dim, `10103_b = b⁴ + b² + 3`. L4 goal strip: "find EVERY base → add them".
**try1**: pause card, countdown 5 (= hold), question and choices visible.

**sol1-test** (chapter): L1 card "base 4": `10103₄ = 256 + 16 + 3 = 275`, `23₄ = 2·4 + 3 = 11`, `275 = 11 × 25`, green check. L2 card "base 5": `625 + 25 + 3 = 653`, `23₅ = 13`, `653 = 13 × 50 + 3`, red cross. L3 bases 6, 7, 8, 9 … run off to the right in plain grey (unmarked), then fade; N shrinks a little. L4 `m = 2b + 3` purple, `N = b⁴ + b² + 3`, "When does m divide N?"
**sol1-rules**: two move cards side by side. L1 card 1 "± any multiple of m": a bar cut into blocks of length m plus a short leftover; one block slides off, the leftover stays the same length (tag "same remainder"). L2 card 2 "× 2": `2b` tagged even, `+ 3`, → `m` tagged odd. L3 `2 × N`: the 2 bounces off m; tag "m divides 2N ⇔ m divides N".
**sol1-chop1** (figure B): L1 chop 1, first row. L2 rest of chop 1, leaving `−3b³ + 2b² + 6`. L3 doubled row of chop 2 and `+ 3b²·m`, with the minus sign on `−6b³` pulsing. L4 cancel, leaving `13b² + 12`.
**sol1-chop2**: L1 chop 3, leaving `−39b + 24`. L2 chop 4 rows. L3 cancel; `165` grows, green: the scene's strong beat.
**sol1-list** (figure C): L1 "m divides N ⇔ m divides 165". L2 `165 = 3 × 5 × 11`, then the pair cards one by one. L3 `b ≥ 4 → m ≥ 2·4 + 3 = 11`; 1, 3, 5 are struck grey. L4 the survivors 11, 15, 33, 55, 165 fill the m column; the guess card "a few" gets a check, tag "5 values of m".
**sol1-sum**: L1 heading `b = (m − 3) ÷ 2`; note `m = 2b + 3`. L2 rows 11→4, 15→6, 33→15. L3 rows 55→26, 165→81. L4 `4 + 6 + 15 + 26 + 81 = 132`, choice E turns green.

**sol2-idea** (chapter): L1 `m = 2b + 3 → 2b = m − 3`. L2 `2b ⇝ −3` as a swap badge (never `2b = −3`), small note "ignoring multiples of m". L3 `(m − 3)² = m² − 6m + 9`; brace "multiple of m" under the first two terms, 9 green, note `9 = (−3)²`. L4 `b⁴ = b·b·b·b`, a 2 joins each b; `16N = 16b⁴ + 16b² + 48`. L5 `16 = 2·2·2·2`, tag "4 safe doublings".
**sol2-swap**: L1 `16b⁴ = (2b)⁴`. L2 `16b² = 4·(2b)²`, `16·3 = 48`; full row `16N = (2b)⁴ + 4(2b)² + 48`. L3 swap badge drops −3 into both: `(−3)⁴ + 4·(−3)² + 48`, then `81 + 36 + 48`. L4 `= 165`, green, with small chips 4, 6, 15, 26, 81. L5 two cards: "Chop: like long division" / "Swap: fast for big powers".

**traps** (chapter): one card at a time, wrong choice in red, five base chips with the lost one crossed out. All stories are "what you'd get if".
L1 A 51: `4 + 6 + 15 + 26 = 51`, lost 81, pair `1 × 165` lit. L2 B 117: `4 + 6 + 26 + 81 = 117`, lost 15, pair `5 × 33` with 33 lit. L3 C 126: `4 + 15 + 26 + 81 = 126`, lost 6, pair `11 × 15` with 15 lit. L4 D 128: `6 + 15 + 26 + 81 = 128`, lost 4; base-4 digit chips `0 1 2 3`, the 3 lit green.

**variant** (chapter): L1 `1000 ÷ 25 = 40` (base ten). L2 figure A variant boxes, `1000_b`, `25_b`, `b ≥ 6`, "sum of all bases = ?".
**try2**: pause card, countdown 5 (= hold), variant question visible.
**variant-answer**: L1 `25_b = 2b + 5`, swap badge `2b ⇝ −5`. L2 tag "2b + 5 is odd"; `1000_b = b³`, `8·b³ = (2b)³`. L3 `(−5)³ = −125`; "2b + 5 divides 125". L4 divisors 1, 5, 25, 125; note `2·6 + 5 = 17`; 1 and 5 struck. L5 `(25 − 5) ÷ 2 = 10`, `(125 − 5) ÷ 2 = 60`, `10 + 60 = 70`, chime.
**recap** (chapter): L1 small ladder `b⁴ → b³ → b² → b → 165`, the b terms fading. L2 `m = 11, 15, 33, 55, 165 → b = 4, 6, 15, 26, 81`. L3 `<SignOff text="Now go try the variant again without me!">` full screen.

## Thumb
Chip "AMC 10 Practice". Hook at 96 px, two lines: "Few or" / "Forever?" ("Forever?" in red). Figure on the right: `10103` over `23` as a big division (≈ 200 px digits, the 23 purple), each with a subscript b in an amber circle. No remainder, no choice, no base number.
