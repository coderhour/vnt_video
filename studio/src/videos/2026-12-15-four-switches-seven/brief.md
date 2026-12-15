# Build brief: 2026-12-15-four-switches-seven

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c4-108` (difficulty 5). Answer **595**
(choice C, index 2). Variant (four different powers from 2⁰ to 2¹¹, multiple of 7) answer **48**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for exponents (2²⁰, 2⁰, 2¹⁹, 2¹¹) and mixed "one".
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

**Near-twin: `2026-12-14-two-power-tests`** (same topic: the 2ⁿ remainder loop mod 7). Not the same problem, but keep visuals
different: that video used a remainder TABLE; this one uses a row of switches sorted into three colored bins.

Bank prompt (verbatim on the question card): "How many positive integers less than \(2^{20}\) are a sum of four different
powers of \(2\) (from \(2^0\) to \(2^{19}\)) and are multiples of \(7\)?"
Choices (in this order, lettered A–E): 210, 455, 595, 735, 4845.

Hook pattern: **real-world setup** (assigned): one story line about Winifred's doubling switches, then the bank question.
No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (from question L1, not chip by chip at L5; L5 only
  highlights each chip as it is read).
- Never show 595, a ✓ on C, or the sum row `210 + 245 + 140` before sol1-count L6. "245" first appears in sol1-count L4,
  "140" in L5. Never show the pattern list (1,1,1,4 / 2,2,2,1 / 4,4,4,2) or "7 or 14" before sol1-patterns.
- Pre-pause scenes (intro, question, asked, try1) show no remainders, no groups, no 1/2/4 colors on the switches.
- Never show the variant's answer 48, "16 per pattern" or "4 in each group" before variant-answer.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
  Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions, never `\tfrac`.
- No "mod", no "≡". Write "leaves 1" etc. Never chain equations (`35 × 6 = 210` and `210 + 245` are separate rows).
- Reveals (sol1-count L7, variant-answer L4): chime at the END of the line; the answer number sits on its own line.
- Trap cards use error red `#ef4343`; the correct count success `#21c45d`.
- Remainder colors (used everywhere from sol1-remainders on): leaves 1 = teal `#0cc281`, leaves 2 = purple `#7b61ff`,
  leaves 4 = amber `#f59e0b`.

## Shared visual: the switch row
20 toggle switches in 2 rows of 10 (exponents 0–9 top, 10–19 bottom), each ~120 px wide, 70 px gap, a small label above
each: `2⁰, 2¹, …, 2¹⁹` (KaTeX, ≥ 40 px on the labels is OK because they're labels; the values said aloud get their own
≥ 48 px rows). OFF = grey, ON = lever up + glow. All the same size (no to-scale values; nothing here is a length).
Reused scaled ~0.55 at the top of solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the switch row, big, center. Over the first four switches small value tags appear as said: 1, 2, 4, 8 (then
"…" fading over the rest). On "She flips four": four switches flip ON one after another: 2⁰, 2², 2³, 2⁶ (an arbitrary
pick; no total shown). Numbers: 1, 2, 4, 8, 4.

### question, 5 lines
Switch row slides up (scale 0.5, y ≈ 150); prompt card + choice row A 210 · B 455 · C 595 · D 735 · E 4845 appear on L1.
- L3: highlight "less than 2²⁰" and "four different powers of 2". L4: highlight "2⁰ to 2¹⁹" and "multiples of 7".
- L5: each chip pulses as its value is read.

### asked, 2 lines
- L1: the switch row (4 ON) with a "+" between the ON values and a target pill "multiple of 7 ?". Numbers: 4, 20, 7.
- L2: two rows: `biggest: 2¹⁹ + 2¹⁸ + 2¹⁷ + 2¹⁶ < 2²⁰` and "different picks → different totals" (like binary: each
  switch is one digit). Numbers: 2²⁰ (the biggest row's exponents are labels shown with it).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-remainders (chapter "Solution 1: sort by remainder"), 7 lines
Left: a column of rows "value → leaves"; right: three bins (teal 1, purple 2, amber 4) that will hold exponents.
- L1: a "÷ 7 → keep the remainder" pill. Numbers: 7.
- L2: rows `1 → leaves 1`, `2 → leaves 2`, `4 → leaves 4`, `8 = 7 + 1 → leaves 1`. Numbers: 1, 2, 4, 8, 7.
- L3: rows `16 → leaves 2`, `32 → leaves 4`, with a small "×2" arrow from each remainder to the next. Numbers: 16, 2, 32, 4.
- L4: a loop ring 1 → 2 → 4 → 1 (aha motion beat: the ring spins once). Numbers: 1, 2, 4.
- L5: switches with exponents 0, 3, 6, …, 18 turn teal and drop into the "leaves 1" bin, one by one; bin count "7".
  Numbers: 20, 3, 0, 3, 6, 18, 7.
- L6: 1, 4, 7, …, 19 → purple bin, count "7". Numbers: 1, 4, 7, 19.
- L7: 2, 5, 8, …, 17 → amber bin, count "6" (amber bin visibly shorter); row `7 + 7 + 6 = 20`. Numbers: 2, 5, 8, 17, 6, 20.

### sol1-patterns, 5 lines
Bins shrink to the top (labels "leaves 1: 7", "leaves 2: 7", "leaves 4: 6" stay visible all through sol1).
- L1: four empty remainder slots `□ + □ + □ + □ = multiple of 7`. Numbers: 4, 7.
- L2: rows `smallest: 1 + 1 + 1 + 1 = 4`, `biggest: 4 + 4 + 4 + 4 = 16`. Numbers: 1, 2, 4, 16.
- L3: number line 4…16 with 7 and 14 marked green. Numbers: 7, 14.
- L4: pattern cards `1 + 1 + 1 + 4 = 7` and `2 + 2 + 2 + 1 = 7` (chips in their group colors). Numbers: 1, 4, 2, 7.
- L5: pattern card `4 + 4 + 4 + 2 = 14`. Numbers: 4, 2, 14.

### sol1-count, 7 lines
Three pattern cards in a column (left), counts fill in on the right.
- L1: pattern 1 card glows; 3 teal + 1 amber slots. Numbers: 3, 1.
- L2: row `\dfrac{7 × 6 × 5}{3 × 2 × 1} = 35`. Numbers: 3, 7, 6, 5, 2, 1, 35.
- L3: row `35 × 6 = 210` beside pattern 1. Numbers: 6, 35, 210.
- L4: pattern 2 row `35 × 7 = 245`. Numbers: 2, 3, 1, 35, 7, 245.
- L5: pattern 3 row `\dfrac{6 × 5 × 4}{3 × 2 × 1} = 20` then `20 × 7 = 140`. Numbers: 3, 6, 20, 7, 140.
- L6: sum row `210 + 245 + 140` (no "=" result yet). Numbers: 3, 210, 245, 140.
- L7: `= 595` appears; C chip turns green with ✓ (strong motion beat), chime at line end. Numbers: 595.

### sol2 (chapter "Solution 2: the doubling trick"), 5 lines
The loop ring 1 → 2 → 4 → 1 in the center; one pattern card at a time.
- L1: card `1, 1, 1, 4`. Numbers: 1, 4.
- L2: a "×2" button; row "total × 2 → still a multiple of 7". Numbers: 2, 7.
- L3: each chip doubles: 1→2, 1→2, 1→2, 4→8, then 8 morphs into 1 ("8 leaves 1"); the card reads `2, 2, 2, 1`, tagged
  "pattern 2". Numbers: 1, 4, 2, 8.
- L4: ×2 again → `4, 4, 4, 2` (tagged "pattern 3"); ×2 once more → `8, 8, 8, 4` → `1, 1, 1, 4` back to the start; the
  three cards sit on the loop ring. Numbers: 4, 2, 3.
- L5: a "When to use it" card: "one pattern → the rest for free". No numbers.

### traps (chapter "Common traps"), 5 lines
Choice chips row at top; each trap card red with the chip highlighted.
- L1: A 210: only the `1 + 1 + 1 + 4` card lit, the other two greyed with "missing". Numbers: 210, 1, 4, 2.
- L2: B 455: `210 + 245 = 455`, the `4 + 4 + 4 + 2 = 14` card greyed "forgotten". Numbers: 455, 7, 4, 2, 14.
- L3: E 4845: show `pick any 4 of 20 → 4845` and "no ÷ 7 check" (no factorial formula: it isn't said).
  Numbers: 4845, 4.
- L4: D 735: three bins all drawn with "7" (the amber one with a red "7?"). Numbers: 735, 7.
- L5: row `35 × 7 = 245`, then `245 × 3 = 735` (two separate rows), then the amber bin snaps back to "6" in red. Numbers: 35, 7, 3, 735, 6.

### variant (chapter "Your turn: twelve switches"), 2 lines
Variant card: a row of 12 switches `2⁰ … 2¹¹`; text "four different powers from 2⁰ to 2¹¹ · multiple of 7?". No choices.
- L1: numbers 2⁰, 2¹¹. L2: numbers 4, 7.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card still visible.

### variant-answer, 4 lines
- L1: the 12 switches sort into three bins of 4 each. Numbers: 0, 11, 12, 4.
- L2: row `3 of 4 → 4 ways`, `1 of 4 → 4 ways`. Numbers: 3, 4, 1.
- L3: rows `4 × 4 = 16 per pattern`, `16 × 3` (no result). Numbers: 16, 3.
- L4: `= 48`, green, chime at line end. Numbers: 48.

### recap (chapter "Recap"), 2 lines
- L1: three-step card: "1. swap for remainders (1, 2, 4)  2. list patterns hitting 7 or 14  3. count each". Numbers: 7.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy switching!" />`.
  Sign-off line text: "Next time you see powers of two, think one, two, four. Happy switching!"

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"Flip Which Four?"**. Figure: the 20-switch row big, four switches ON (glow),
a "÷ 7" badge to the right. No answer, no choices, no remainder colors.

## Title / thumb candidates
1. Pick 4 Powers of 2: Multiple of 7? | AMC 10 Number Theory — thumb "Flip Which Four?"  ← **picked**
2. 4 Powers of 2 Add to a Multiple of 7 | AMC 10 Number Theory — thumb "Twenty Switches"
3. Sum of 4 Powers of 2, Divisible by 7 | AMC 10 Number Theory — thumb "Only Four On"
4. 20 Switches, Flip 4: Multiple of 7? | AMC 10 Number Theory — thumb "Powers of Two"
5. Four Powers of 2, One 7 Test | AMC 10 Number Theory — thumb "Flip Four?"
Pick 1 beat 2: it reads as a question to the viewer and keeps the search words "powers of 2" and "multiple of 7"; the
thumb carries the switch story without repeating title words.
