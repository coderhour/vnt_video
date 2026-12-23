# Build brief: 2026-12-21-block-of-three

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-152` (difficulty 5). Answer **27** (choice E,
index 4). Variant (smallest n whose 1/n has a repeating block of exactly 4 digits) answer **101**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` map for every decimal / fraction line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-15-one-over-n-repeats` (AMC 10, 1/n = 0.abcabc…, sum of n; its hook and
Solution 1 are the long division of 1/27), `2026-12-01-six-digit-repeat-block` (AMC 10, a "remainder clock" circle for 7, 13,
21) and `2026-11-17-repeating-37` (the 1000x − x subtraction, 999 = 27 × 37). Here: NO clock/circle diagram, NO stacked
1000x / x subtraction layout like those. Use the **remainder ladder** and the **block tape** described below.

**No figure.** The bank has no SVG. Number-theory video: remainder ladders, a digit tape, equation rows, divisor chips.
Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "What is the smallest positive whole number \(n\) such that \(\dfrac{1}{n}\) has
a repeating block of exactly \(3\) digits?"
Choices (in this order, lettered A–E): 3, 7, 11, 13, 27.

Hook pattern: **surprise claim** — "Adele divides one by ninety-seven: ninety-six digits go by before the pattern repeats!"
(true: the period of 1/97 is 96, checked in verify.py). 97 and 96 are not choices and the line names no method, so it can't
narrow the answer.

## Letters
- Lowercase italic *n* = the question's number. The block's value is called **K** (uppercase, purple `#7b61ff`), never N
  (TTS can't tell n from N). Choice letters A–E only on the choice row and in trap-card headers.

## Global rules
- Never show 27 highlighted, a ✓, "3 steps" next to 27, or 0.037037… before sol1-27 L1. The 27 chip turns green only at
  sol1-27 L6 ("Twenty-seven! Choice E."), chime at the END of that line. sol1-27 L5 (lead-in) shows no new number.
- Pre-pause scenes (intro, question, asked, try1) must not show 999, 27 × 37, any remainder ladder, or any choice's decimal.
- Never show 101 as an answer, 1/101's decimal, or 9999 = 99 × 101 before variant-answer. The variant and try2 cards show
  only the variant question (no choices). 101 first appears as a factor at variant-answer L2 (spoken there); it is not
  highlighted green until L5 ("One hundred one!", chime at line end). L4 (lead-in) shows no new number.
- Full question card AND the answer-choice row on screen by ~8 s: both enter at question L1 ("Hi, I'm Vantee."), so they
  are up by ~5 s.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken result
  stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`). No "mod",
  no "≡". One equation per row (no chained `a = b = c` with different meanings). Repeating decimals on screen as
  `0.\overline{037}` style (bar over ONE block) or the spelled-out form `0.037037…` exactly as the caption shows.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`; brand `#0cc281` / `#7b61ff`.

## Shared visual 1: the remainder ladder
A vertical column (~110 px per rung) for one division "1 ÷ n". Each rung: the dividend chip (10, 30, 100…) → an arrow → the
remainder chip; the quotient digit drops into a **digit tape** (a horizontal row of digit cells after "0.") at the top.
When a remainder equals 1 again, a curved green arrow loops from that rung back to the top "1" and the tape gets a bracket
over the block with a label "k digits". Up to 6 rungs; for 6 rungs use two columns of 3 or shrink to 0.8.

## Shared visual 2: the choice scoreboard
A slim row of the 5 choice chips (3, 7, 11, 13, 27) at the top of sol1 scenes; each chip gets its block length under it as it
is found ("1", "6", "2", "6") in red (fail), and 27 gets "3" in green only at sol1-27 L3.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big `\dfrac{1}{97}` on the left, then a digit tape `0.0103092783505154639…` scrolling right-to-left fast, with a
counter ticking up "digits: 1, 2, … 96" and a small "repeats!" flag when it reaches 96. Small "Adele" name tag (a simple
pencil icon OK). Numbers on screen: 1, 97, 96 (tape digits are decoration; keep them small, ≤ 40 px, and blurred-fast).

### question, 4 lines
Intro shrinks to a corner and fades. Question card (verbatim prompt) + the choice row (A 3, B 7, C 11, D 13, E 27) enter on L1.
- L2–L3: highlight "smallest positive whole number n", then "repeating block of exactly 3 digits".
- L4: each choice chip pulses as it is read.

### asked, 2 lines
Right panel "What 'exactly 3' means".
- L1: row `\dfrac{1}{9} = 0.111…`; the tape shows 1 1 1 1 1 1 with a bracket over ONE digit labelled "shortest block". Numbers: 3, 1, 9, 0.111…
- L2: a dashed bracket over "1 1 1" labelled "repeats too", then a grey tag "9: block of 1 digit ✗ (not 3)". Numbers: 111, 1, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible, calm.

### sol1-rule (chapter "Solution 1: long division, choice by choice"), 3 lines
- L1: scoreboard row slides to the top. Numbers: 1.
- L2: a mini demo of ONE rung (no numbers from a real division: show "remainder → write a 0 → divide") and a green loop arrow
  with the text "back to 1 → digits start over". Numbers: 0, 1.
- L3: ladder for 3: rung `10 ÷ 3 = 3 R 1` (dividend 10, digit 3, remainder 1); loop arrow after 1 rung; tape `0.333…` with a
  bracket "1 digit"; scoreboard: "1" under 3 (red). Numbers: 3, 10, 1.

### sol1-more, 4 lines
- L1: ladder for 7: rungs 10 → 3, 30 → 2, 20 → 6 (remainders only on rungs; tape digits 1, 4, 2 drop in quietly).
  Numbers: 7, 10, 3, 30, 2, 20, 6.
- L2: rungs 60 → 4, 40 → 5, 50 → 1, loop arrow, bracket over 142857 "6 digits", scoreboard "6" under 7 (red).
  Numbers: 60, 4, 40, 5, 50, 1, 6.
- L3: ladder for 11: rungs 10 → 10, 100 → 1, loop, tape `0.0909…`, bracket over 09 "2 digits", scoreboard "2" under 11.
  Numbers: 11, 10, 100, 1, 2, 09.
- L4: ladder for 13: remainders 10, 9, 12, 3, 4, 1 appear one per word, loop, scoreboard "6" under 13.
  Numbers: 13, 10, 9, 12, 3, 4, 1, 6.

### sol1-27, 6 lines
Bigger ladder (the aha), center stage.
- L1: rung `10 ÷ 27`: 27 doesn't fit → digit 0, remainder 10. Numbers: 27, 10, 0.
- L2: rung `100 ÷ 27 = 3 R 19`. Numbers: 100, 27, 3, 19.
- L3: rung `190 ÷ 27 = 7 R 1`; green loop arrow back to 1; "3 steps" tag; scoreboard "3" under 27 (green). Numbers: 190, 27, 7, 1, 3.
- L4: tape `\dfrac{1}{27} = 0.\overline{037}` with the block 0 3 7 bracketed "3 digits". Numbers: 0, 3, 7, 1/27, 0.037037…
- L5: the four red chips 3, 7, 11, 13 shake once; no new number.
- L6: 27 choice chip turns green with ✓ (strong motion beat), "Choice E". Chime at line end. Numbers: 27.

### sol2-nines (chapter "Solution 2: why nothing smaller works"), 4 lines
New layout (not the 37-video's stacked subtraction): a **block tape** `0.[K][K][K]…` where each K is a purple box holding
three digit slots, starting right after the point.
- L1: tag "smaller n, not a choice?"; the tape appears with purple K boxes. Numbers: none.
- L2: the tape shifts left by one K box (×1000): row `1000 \times \dfrac{1}{n} = K.[K][K]…`. Numbers: 1, 1000.
- L3: the two tapes line up; the identical tails fade out together; row `\dfrac{999}{n} = K`. Numbers: 1, 999.
- L4: row `n \times K = 999`, then a pill "n divides 999". Numbers: 999.

### sol2-divisors, 4 lines
- L1: factor tree `999 = 27 \times 37` (no further split needed on screen). Numbers: 999, 27, 37.
- L2: 8 divisor chips in increasing order appear one per spoken number: 1, 3, 9, 27, 37, 111, 333, 999.
- L3: chips 3 and 9 get a grey "block: 1 digit" tag (`3` and `9` divide `9`), chip 1 gets "1/1 = 1". Numbers: 3, 9, 1, 1/1.
- L4: chip 27 glows green ("smallest left"); chip 37 gets a tag `\dfrac{1}{37} = 0.\overline{027}` and "bigger". Numbers: 27, 37, 0.027027…

### sol2-twos, 3 lines
- L1: tape `\dfrac{1}{6} = 0.1\overline{6}` with a grey "late start" cell for the 1 and a bracket "1 digit" on the 6.
  Numbers: 2, 5, 1/6, 0.1666…
- L2: row "×2, ×5: same block length, bigger n" and the conclusion pill "nothing below 27". Numbers: 27.
- L3: "When to use it" pill: "to prove nothing outside the choices beats them". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice (header = choice letter + value), the voiced card full opacity, others dimmed.
- L1–L2 (A, 3): row `999 \div 3 = 333` ✓ "divides", then tape `\dfrac{1}{3} = 0.333…` with bracket "1 digit, not 3". The bank's
  own trap note (fact wording is fine). Numbers L1: 3, 999. L2: 1/3, 0.333…, 1, 3.
- L3 (B, 7): tape bracket over 142857 "6 digits". Numbers: 7, 142857, 6.
- L4 (C, 11): tape bracket over 09 "2 digits". Numbers: 11, 09, 2.
- L5 (D, 13): tape bracket over 076923 "6 digits". Numbers: 13, 076923, 6.
- L6: rows `999999 \div 7 = 142857` and `999999 \div 13 = 76923` under a tag "six nines"; a struck-through grey `999` with
  "not three nines". (Both divisions are true; verify.py checks 7 and 13 divide 999,999 and not 999.) Numbers: 7, 13, 999,999.

### variant (chapter "Your turn: a four-digit block"), 1 line
Card: "Smallest n so that 1/n has a repeating block of exactly 4 digits?" with a 4-cell bracket on an empty tape. No choices.
Numbers: 1, 4.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Four-digit block: the answer"), 6 lines
- L1: row `4 digits → 9999`; pill "n (without 2s and 5s) divides 9999". Numbers: 4, 9999.
- L2: row `9999 = 99 \times 101`. Numbers: 9999, 99, 101.
- L3: blocks of 1 and 2 digits drawn as brackets fitting inside a 4-cell bracket; row "1- or 2-digit blocks → n divides 99".
  Numbers: 1, 2, 4, 99.
- L4: chips for the divisors of 99: 1, 3, 9, 11, 33, 99, struck grey ("divisors of 99" is what's said), then one empty
  "smallest left = ?" chip. Do NOT list 303, 909, … (unsaid). Lead-in: no green, no new number.
- L5: chip 101 turns green ✓, big "101" (strong beat, chime at line end).
- L6: tape `\dfrac{1}{101} = 0.\overline{0099}` with a 4-digit bracket. Numbers: 1/101, 0.00990099…

### recap (chapter "Recap"), 2 lines
- L1: card "3-digit block: n without its 2s and 5s divides 999, but not 9". Numbers: 3, 2, 5, 999, 9.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy dividing!" />`. (Spoken: "Grab a pencil tonight, divide one by
  forty-one, and count its block. Happy dividing!" — 1/41 has a 5-digit block, checked in verify.py; don't show its answer.)

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Which One Loops?"** (no title words). Figure: big `\dfrac{1}{n}` = a digit tape
`0. [ ? ? ? ][ ? ? ? ][ ? ? ? ]…` with purple brackets over each 3-cell block and a green loop arrow. Never 27 or 037, no
choice row.

## Title / thumb pairs (picked #1)
1. "Smallest n With a 3-Digit Repeat? | AMC 8 Repeating Decimals" (60) / "Which One Loops?"
2. "1/n Repeats Every 3 Digits: Smallest n? | AMC 8 Decimals" (56) / "Find the Loop"
3. "1/97 Takes 96 Digits. Which 1/n Takes 3? | AMC 8 Decimals" (57) / "Only 3 Digits?"
4. "Exactly 3 Repeating Digits: Smallest n? | AMC 8 Decimals" (56) / "Which One Loops?"
5. "Which 1/n Repeats in Blocks of 3? | AMC 8 Repeating Decimals" (60) / "Smallest Loop?"
#1 beat #3: it carries the search words "repeating decimals" and "smallest n" a parent types; #3's hook is fun but its
numbers (97, 96) are not the problem's.

## meta.json
Written (`videos/2026-12-21-block-of-three/meta.json`); the builder adds the chapter lines and "Sound effects: Freesound (CC0)."
