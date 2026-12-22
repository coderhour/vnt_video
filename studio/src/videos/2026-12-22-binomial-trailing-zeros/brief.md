# Builder brief: 2026-12-22-binomial-trailing-zeros

Question `amc_practice_amc10_number_theory_template:c2-026` (AMC 10, level 4): How many zeros does \(\binom{4048}{2024}\) end with?
Choices A 2, B 3, C 4, D 5, E 7. Answer **3 (B)**. `verify.py` asserts every number below (brute force on the real binomial:
5-exponent 3, 2-exponent 7, 3 zeros; both ladders; base-5 addition 31044 + 31044 = 112143 with 3 carries; Kummer checked for
n < 400; traps; variant C(128, 64) → 1 zero).
App-first (`"mp4": "pending"`): build scenes + Thumb, do NOT render video.mp4.
Hook pattern: trap-first ("The tempting answer is two zeros. It's wrong."). Sign-off: "Keep exploring!"
(`<SignOff start={at('recap', 2, 0.1)} text="Keep exploring!" />`).
Title: "4048 Choose 2024: How Many Zeros? | AMC 10 Number Theory". Thumb hook: **"Think It's 2?"** ("2" in red).
Title pairs considered: (1) "Think It Ends in 2 Zeros? Nope!" / "4048 Choose 2024"; (2) chosen; (3) "The Tiny 1 That Changes
the Answer" / "Zeros at the End?"; (4) "Zeros at the End of a Giant Binomial" / "Think It's 2?"; (5) "Twos or Fives: Who Runs
Out?" / "Count the Zeros". (2) won: the problem's own numbers are the search phrase, and its thumb names the trap without
repeating a title word.
60 narration lines; `caption_digits: true` + a `captions` map for the math lines are in narration.json.
Duplicate check: nearest are `2026-11-30-threes-in-3n-factorial` (power of 3 in (3n)!/(n!)³, counting n) and
`2026-11-07-factorial-zeros-double` (zeros of (2n)! vs n!). Neither asks for the zeros of one binomial coefficient
(the 2-vs-5 "which is scarcer" twist and base-5 carries are new).

## Notation / visual language
- Binomial on screen as KaTeX `\dbinom{4048}{2024}` (big, ≥ 72 px in the question card), with `= \dfrac{4048!}{(2024!)^2}`.
- Colors: **fives = green `#0cc281`**, **twos = purple `#7b61ff`**. Use small round chips "5" / "2" as tokens.
- **The ladder** = a vertical column of rungs, each rung a row "÷ 5 → 809" (divisor on the left in grey, rounded-down quotient
  big on the right, ≥ 48 px). Five ladder for 4048!: divisors 5, 25, 125, 625, 3125 → 809, 161, 32, 6, 1 (sum 1009).
  Five ladder for 2024!: 404, 80, 16, 3, 0 (sum 503). Rung heights ~80 px; ladder top at y ≈ 220 so the 5 rungs + sum line end
  above y ≈ 800 (captions own the bottom). The "1" on the 3125 rung of the top ladder is THE tiny number: amber `#f59e0b` ring
  + gentle pulse whenever it's mentioned (sol1-top5 L4, traps L0–L1, sol2-rows L1 last value).
- Base-5 addition: column addition grid, 5 digit columns + one extra on the left for the final carry, ~110 px per column,
  digits ≥ 64 px. Top row 3 1 0 4 4, second row "+ 3 1 0 4 4", rule, result row filled right to left: 3, 4, 1, 2, 1, then the
  leading 1 → 112143. Carry digits drawn small (≥ 40 px, but still clearly readable) in green above the next column.
  Column header (small grey, above): 3125s, 625s, 125s, 25s, 5s, 1s for the five digit columns (right to left: 1, 5, 25, 125, 625);
  ONLY needed in sol2-base5 L7–L8.

## Scenes (L = line index within the scene)
**intro** (figure from frame 0): big `\dbinom{4048}{2024}`, followed by "= …" and a single dashed box with "?" for its last
digits (one box only: never 2 or 3 zero slots). L0: a red trap card "2 zeros?" drops in beside it, struck through with a red X on
"It's wrong". L1: a faint list (the future 5-ladder, digits blurred / greyed placeholders, NOT readable numbers) slides in at the
right; its bottom rung glows amber (the "tiny number" teaser). Do not show the value 1 or the answer.
**question**: full question card: "How many zeros does \(\dbinom{4048}{2024}\) end with?" and a choice row A 2 · B 3 · C 4 · D 5 · E 7
(neutral). L1: choices highlight one by one with the voice. L2: name line (no new visual).
**asked**: L0: small picture "choose = ways to pick 2024 of 4048" (e.g. a row of dots, a bracket "4048", a picked group "2024";
schematic, not to scale). L1: `\dbinom{4048}{2024} = \dfrac{4048!}{(2024!)^2}`, mark "top" (4048!) and "bottom" ((2024!)², twice).
L2: "…0 = × 10 = × 2 × 5" with one purple 2-chip and one green 5-chip forming a pair.
**try1** pause: question card + choices, `<Countdown seconds={5}>`.

**sol1-idea** (chapter Solution 1): L0: two bins "fives" (green) and "twos" (purple). L1: chips pair up 2+5 → a "10" token; an
unpaired chip left over is greyed ("scarcer prime decides"). L2: a mini note "factorial: 2s > 5s" ✓, then "÷ → check both" with a
question mark on the twos bin.
**sol1-top5**: build the 4048! five ladder rung by rung, exactly one rung per mention: L0 empty ladder with header "fives in 4048!".
L1 rung ÷5 → 809 (show 4048 ÷ 5 = 809.6 → 809 "rounded down" for this first rung only). L2 rung ÷25 → 161 (side tag "second five").
L3 rungs ÷125 → 32 and ÷625 → 6. L4 rung ÷3125 → 1 with the amber ring. L5 sum line "809 + 161 + 32 + 6 + 1 = 1009" (green box 1009).
**sol1-bottom5**: second ladder to the right, header "fives in 2024!". L0 rungs 404, 80, 16, 3. L1 rung ÷3125 → 0 (grey, "3125 > 2024").
L2 sum 503, then "× 2 = 1006" (bottom has 2024! twice). L3 big row "1009 − 1006 = 3" with three green 5-chips. Keep 3 neutral
(not the green answer badge) until sol1-answer L1.
**sol1-twos**: clear the five ladders to a compact summary chip "fives: 3" top-left. L0 header "twos": each rung = half the one above,
rounded down. L1: the 4048! two ladder as a horizontal chain (fits better): 2024, 1012, 506, 253, 126, 63, 31, 15, 7, 3, 1
(11 rungs; ≥ 48 px, check it ends before x ≈ 1880; two rows are fine). L2: bracket everything after 2024 and label it
"= the ladder for 2024!" (the 2024! two ladder is 1012, 506, …, 1: identical, show it sliding in under the bracket to match).
L3: "1012 + 506 + … + 1 = 2017", then "top = 2024 + 2017". L4: "= 4041"; "bottom = 2 × 2017 = 4034". L5: "4041 − 4034 = 7" with
seven purple 2-chips.
**sol1-answer**: L0: 3 green chips pair with 3 of the 7 purple chips → three "10" tokens; 4 purple chips left unpaired (grey).
L1: the "?" box from the intro becomes "…000" and the green Answer badge "3 (B)"; chime at the END of L1.

**sol2-rows** (chapter Solution 2): bring the two five ladders back side by side with a third column "top − 2 × bottom":
rows 809 − 808 = 1, 161 − 160 = 1, 32 − 32 = 0, 6 − 6 = 0, 1 − 0 = 1. L1: fill the first row with the spoken working
"809 − 2 × 404 = 1", then the other four results 1, 0, 0, 1 appear one by one (the last 1 in amber = the tiny number).
L2: the result column gets a bracket "each rung: 0 or 1"; the three 1s get a soft green glow.
**sol2-base5**: L0: "2024 = 3·625 + 1·125 + 0·25 + 4·5 + 4 = 31044₅" (show the place values so the digits aren't magic).
L1: set up the addition 31044 + 31044. L2–L5: fill columns right→left, one column per line as spoken: L2 col 1 (4+4=8 = 5+3 → 3, carry 1),
L3 col 2 (4+4+1=9 → 4, carry 1), L4 cols 3 and 4 (0+0+1 = 1, 1+1 = 2, no carry; show a small grey "no carry"),
L5 col 5 (3+3=6 → 1, carry 1 into the 6th column, result's leading 1). Each carry pops as a green 5-chip; counter "carries: 3"
after L5. L6: draw link lines from the 3 carries (cols 1, 2, 5) to the three 1s of the sol2-rows column (rungs 5, 25, 3125),
same order bottom-to-top / right-to-left; "each carry = one five". L7: box the last two digits "44" of 31044 and tag the rung
÷25. L8: show "44 + 44 spills past 25 → carry out of column 2 ↔ rung ÷25 gives 1" (in base 5, 44₅ = 24 and 2 × 24 = 48 ≥ 25).
**sol2-twos**: L0: "2024 = 11111101000₂", the seven 1s highlighted purple, counter "7 ones". L1: each highlighted 1 shoots a small
carry arrow left; "7 carries = 7 twos ✓" matching the sol1 result chip "twos: 7". L2: a side-by-side "2 ladders" vs "1 addition"
comparison card (when to pick it).

**traps** (chapter Common traps): one red trap card per choice, side by side or in turn, each with its sum:
- L0–L1, choice A "2": "809 + 161 + 32 + 6 = 1008", "1008 − 1006 = 2" with the missing rung ÷3125 → 1 shown dashed in amber
  ("stopped at 625"); L1: also the base-5 sum with its front carry (col 5) crossed out → "only 2 carries".
- L2–L3, choice E "7": 3 green + 7 purple chips; three pairs, four purple left alone with a "no partner" tag.
- L4, choice D "5": the five rungs 5, 25, 125, 625, 3125 counted 1–5 ("one five per rung?" crossed).
- L5, choices C "4" and D "5": "need ≥ 4 fives" vs "we have exactly 3" (3 green chips + one empty dashed chip slot).
**variant** (chapter Your turn): card "How many zeros does \(\dbinom{128}{64}\) end with?". **try2** pause: same card,
`<Countdown seconds={5}>`.
**variant-answer**: L0: twos ladder 64 + 32 + 16 + 8 + 4 + 2 + 1 = 127. L1: "64!: 32 + 16 + 8 + 4 + 2 + 1 = 63", "127 − 2 × 63 = 127 − 126 = 1".
L2: fives "128!: 25 + 5 + 1 = 31", "64!: 12 + 2 = 14", "31 − 2 × 14 = 31 − 28 = 3". L3: 1 purple chip pairs with one of 3 green chips;
2 green left over; badge "1 zero" (green, chime at end of L3). Caption on screen: "the twos run out first".
**recap** (chapter Recap): L0: "zeros = min(# of 2s, # of 5s)". L1: "for each prime: top ladder − 2 × bottom ladder" (or carries
when doubling). L2: SignOff "Keep exploring!".

## Global rules
- Never show 3 as THE answer (green badge, highlighted choice B, "…000") before `sol1-answer` L1. The 3 fives in
  sol1-bottom5 L3 stay neutral green chips, no badge.
- Never draw a fixed number of trailing-zero slots before sol1-answer L1 (the intro/thumb use one "?" box only).
- The tiny "1" (rung ÷3125 of the top ladder) appears as a readable number only from sol1-top5 L4.
- Twos result 7 not before sol1-twos L5. Base-5 digits 31044 not before sol2-base5 L0. Variant answer "1 zero" not before
  variant-answer L3 (the "1" from L1 is the count of twos, keep it purple, not a badge).
- Spoken numbers are all on screen when said (rounded-down 809 with 809.6 shown once).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **2**?" (96 px, the 2 in red `#ef4343`). Figure: huge `\dbinom{4048}{2024}` (fills the
right ~55 %), then "= …" and ONE dashed box with a "?" where the last digits go. Optional faint green "5" and purple "2" chips
near it. No ladder numbers, no answer, no choice row, no "zeros" word (the title owns it).
