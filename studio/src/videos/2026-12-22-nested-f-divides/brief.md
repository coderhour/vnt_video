# Builder brief: 2026-12-22-nested-f-divides

Question `amc_practice_amc10_mock_test_template:c1-670` (AMC 10, level 4, number theory). f(x) = x² − 6x + 8; for how many
integers n, 1 ≤ n ≤ 100, is f(f(n)) divisible by n? Choices A 4, B 6, **C 8** (correct_index 2), D 12, E 24.
Variant: g(x) = x² − 3x + 10, 1 ≤ n ≤ 50 → **9** (g(g(0)) = g(10) = 80 has 10 divisors, 80 > 50 drops out).
`narration.json`: 60 lines, `caption_digits` on plus a `captions` map for the math lines. `verify.py` (sympy, <1 s) brute-forces
n = 1..100 (works = 1, 2, 3, 4, 6, 8, 12, 24) and asserts every number below.
Hook pattern: trap-first (as assigned). Sign-off: "You have got this!". No figure in the bank: this is an algebra / number-theory
video, so the "figure" is a two-box function machine: `n → [ f ] → [ f ] → f(f(n))`, plus the formula card.

## Packaging
- Title (50 chars): "When Does n Divide f(f(n))? | AMC 10 Number Theory".
- **Thumb hook: "Think It's 4?"** (the "4" in error red #ef4343), chip "AMC 10 Practice". Figure: the function machine big
  (two rounded green f boxes, arrows, input "n", output "?" in a dashed box), with "f(x) = x² − 6x + 8" above it at ≥ 72 px.
  No 8, no 24, no divisor list, no choices. Shares no word with the title.
- Pairs considered: (1) "f(f(n)) Divisible by n: How Many n?" / "Think It's 4?"; (2) "Two f's, One Trap: It's Not 4" / "Stop at 8?";
  (3) "Which n Divide f(f(n))?" / "Not 24 Either!"; (4) "The Answer Hides in f(f(0))" / "Plug In Zero?" (gives the method away);
  (5) chosen. It beat (1) because it reads as one clean question in ~28 chars and leaves "Think It's 4?" to carry the trap.

## Global rules
- Never show 8 as an answer or count (no "8 divisors", no green 8 badge, no ✓ on C) before sol1-count line 3. The constant "+ 8" inside f and
  "n² − 6n + 8 − 2" are fine; the value "f(0) = 8" first appears at sol2 line 4.
- Never show 24 as "the number n must divide" before sol1-expand line 2 (it appears as choice E only, and as the last grid cell on line 1).
- Never show the variant's 9 before variant-sol line 6 ("only nine of them count"); "10 divisors" shows at line 5 first.
- The pause cards keep the question visible; the countdown `seconds` = 5 = `hold`.
- Signs: use real minus "−" in all math. f(3) = −1 is negative: keep the minus sign big and clear.

## Scenes
**intro** (chapter "The question", 1 line): from frame 0, the formula card "f(x) = x² − 6x + 8" and the function machine
`n → [f] → [f] → ?`. On "the tempting answer is four", a red trap chip "4?" with a strike-through appears; on "the second f",
the SECOND f box pulses/glows red-outline. Don't show 8.

**question** (5 lines): full question card by ~8 s: "Let f(x) = x² − 6x + 8. For how many integers n with 1 ≤ n ≤ 100 is
f(f(n)) divisible by n?" Choices row A 4 · B 6 · C 8 · D 12 · E 24 (choice chips ≥ 48 px), each lighting as it's read on lines 4–5.

**asked** (2 lines): line 1: the machine animates: n drops into box 1, its output slides into box 2 (generic tokens, no numbers).
Line 2: goal pill "n divides f(f(n))" with a green underline (`Mark`) and the range chip "1 ≤ n ≤ 100".

**try1** (pause 5 s): `PauseCard`, question still visible.

**sol1-try** (chapter "Solution 1: Factor and Expand", 6 lines): two machine rows.
- L1: row "n = 3": box 1 shows "9 − 18 + 8 = −1".  L2: box 2 shows "1 + 6 + 8 = 15".  L3: "15 ÷ 3 = 5" with a green ✓ "3 works".
- L4: row "n = 5": "f(5) = 3", "f(3) = −1".  L5: "−1 ÷ 5 ✗" red ✗ "5 fails".  L6: a "1…100" strip fading with "too slow" → "find the pattern".

**sol1-factor** (5 lines): L1: "□ × □ = 8, □ + □ = −6". L2: fill −2, −4 → "f(x) = (x − 2)(x − 4)". L3: x replaced by f(n) (the f(n)
tokens travel into the two brackets): "f(f(n)) = (f(n) − 2)(f(n) − 4)". L4: first bracket morphs to "(n² − 6n + 6)" (show
"n² − 6n + 8 − 2" in between for a beat). L5: second to "(n² − 6n + 4)" (in-between "n² − 6n + 8 − 4").

**sol1-expand** (5 lines): L1: a 3×3 multiplication grid, rows n², −6n, +6 (from the first bracket), columns n², −6n, +4.
Cells fill one by one: n⁴, −6n³, 4n² / −6n³, 36n², −24n / 6n², −36n, **24**. Every cell with n gets a small purple "n" tag.
L2: the bottom-right cell "6 × 4 = 24" turns green-highlighted; all other cells dim slightly. L3: row
"n⁴ − 12n³ + 46n² − 60n + 24" (check it fits before x ≈ 1880; split into two rows if needed). L4: the first four terms bracket together
→ "n(n³ − 12n² + 46n − 60)". L5: final row "f(f(n)) = n × (something) + 24", with "n × (something)" purple and "24" green.

**sol1-divide** (4 lines): L1: "n × (something)" gets a ✓ "divisible by n". L2: show "n | total ⇔ n | 24" built as: total − n×(something) = 24
(the multiple slides away). L3: big "n must divide 24". L4: "3 | 24 ✓", "5 ∤ 24 ✗" next to mini copies of the two test rows from sol1-try
("3 works", "5 fails"). Don't write 24 ÷ 3 = 8 (the voice doesn't say it, and it would flash an 8).

**sol1-count** (4 lines): L1–2: divisor pairs as rainbow arcs over the number line 1…24: 1–24, 2–12, 3–8, 4–6 (each pair appears on its
own spoken words). L3: the 8 divisors as chips 1, 2, 3, 4, 6, 8, 12, 24, counter "8", plus a "≤ 100 ✓" chip. L4: answer reveal
**8 = choice C** (`Answer`, chime at the END of the line).

**sol2** (chapter "Solution 2: Pretend n Is Zero", 8 lines): left: a "remainder ÷ n" clock/lens; right: rows.
- L1–2: "multiple of n → remainder 0", "n acts like 0".  L3: "f(n) = (n² − 6n) + 8" with "(n² − 6n)" purple and labelled "multiple of n".
- L4: "f(n) acts like f(0) = 8". L5: the machine again: box 1 output "acts like 8" → box 2 "acts like f(8)".
- L6: "f(8) = 64 − 48 + 8 = 24". L7: "n | 24 → 8 again" and the shortcut card "compute f(f(0))" boxed.
- L8: a 3-box and 4-box machine sketch with "expanding = huge" vs "plug in 0 = quick".

**traps** (chapter "Common traps", 6 lines), red trap cards:
- A 4: "divisors of f(0) = 8: 1, 2, 4, 8 → 4" with a stop sign after box 1 (L1); L2: arrow to box 2, "need f(f(0)) = 24".
- E 24: "24 = the number n must divide, not the count" (L3).
- B 6: "1, 2, 3, 4, 6, 8, 12, 24" with 1 and 24 crossed out → 6 (L4); L5: 1 and 24 restored with ✓ ("1 divides everything", "24 ÷ 24 = 1").
- D 12: 12 circled inside the list of eight: "one of the n, not how many" (L6).
- Optional small side note: all five choices (4, 6, 8, 12, 24) sit in that list, so only one counts it.

**variant** (chapter "Your turn: a variant", 2 lines): card "g(x) = x² − 3x + 10. For how many integers n with 1 ≤ n ≤ 50 is
g(g(n)) divisible by n?" Highlight "50" lightly. **try2** pause 5 s (card visible).

**variant-sol** (6 lines): L1 "g(0) = 10". L2 "g(10) = 100 − 30 + 10 = 80". L3 "n | 80". L4: pairs 1·80, 2·40, 4·20, 5·16, 8·10
as arcs. L5: "10 divisors", then a "≤ 50" fence: 80 slides past the fence and greys out. L6: answer badge **9** (chime at line end).

**recap** (chapter "Recap", 4 lines): L1 the key-idea card: "Dividing by n? n acts like 0. Plug in 0: n must divide f(f(0))."
L2 "f(f(0)) = 24 → 8 divisors". L3 "check the range" chip (the ≤ 50 fence icon). L4 `<SignOff text="You have got this!" />`.
