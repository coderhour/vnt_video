# Build brief: 2026-12-14-next-door-sums-five

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-695` (difficulty 5). Answer **49999**
(choice C, index 2). Variant (both digit sums multiples of 7) answer **69999**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-01-digit-sums-eight-twice` (AMC 10, same carry law, counts n < 10000;
it used digit chips and a "carry" scene) and `2026-11-16-digit-sum-drop-8` (drop by 8, counting). This video's own look is
an **odometer** (car mileage counter) and a **"drop ladder"**; don't reuse those videos' layouts. Publish-space them.

**No figure in the bank; nothing is drawn to scale**, so there is no off-scale concern. The only risk is a counter
showing a choice value before the reveal (rules below).

Bank prompt (verbatim on the question card): "What is the smallest positive whole number \(n\) such that the digit sums of
both \(n\) and \(n + 1\) are multiples of \(5\)?"
Choices (in this order, lettered A–E): 499, 4999, 49999, 59999, 499999.

Hook pattern: **guess-first / which is bigger** ("Small or huge? Guess!"): no size claim, no method, no choice ruled out.
Character: Quentin (intro only).

## Global rules
- Never show 49999, 50000, 049999 on any odometer, or a ✓ on chip C before sol1-front L5. While the front digit is being
  found (sol1-front L2–L4) the front wheel stays "?"; the trials are rows (`36 + 1 = 37` …), not wheel positions.
  "4 nines" first appears in sol1-drops L3.
- Before the pause (intro, question, asked, try1) the odometer never stops on, or rolls past, any choice value or any
  number with 3+ trailing nines. Use a fast deterministic blur (no Math.random) of digits, or show "?" wheels.
- Never show 69999, 70000 or 069999 before variant-answer L4; the front wheel stays "?" until L4. "6" appears as a row on L2,
  42 on L3.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: each line's new numbers are listed below; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never a chained false
  equation (write `14 − 6 = 8`, not `14 → 6 = −8`). Use `\dfrac` if any fraction (none planned). No "mod", no "≡".
- Answer reveals (sol1-front L5, variant-answer L4): chime at the END of the line.
- Trap cards red `#ef4343`; correct answer green `#21c45d`. Nines that roll over: highlight in secondary `#7b61ff`.

## Shared visual: the odometer
A car-style mileage counter: 6 digit wheels in a dark rounded housing (~110 px wide each, digits 96 px white on
#333), centered. Leading zeros are dim grey (opacity 0.35) so "000014" reads as 14. Rolling a wheel = the digit slides up
and the next one comes in from below (~8 frames). A carry rolls each 9 → 0 wheel from right to left, one after another
(3 frames apart), and they flash purple as they roll. Under the odometer: a pill "digit sum = N" (green if N is a multiple
of 5, else grey). Two odometers stacked (`n` on top, `n + 1` below, labels left) when comparing.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two stacked odometers labelled `n` and `n + 1`, wheels blurred / "?", each with a "digit sum ÷ 5 ?" pill.
On "Small or huge?" a two-ended slider "small ←→ huge" with a bouncing marker; on "Guess!" a "Guess first!" pill.
Numbers: 5. No choices yet.

### question, 5 lines
L1: odometers slide up to y ≈ 160 (scale 0.6); the full prompt card + the 5 choice chips (A 499 … E 499999) appear
together on L1, so the question and choices are on screen by ~5 s. Highlight per line:
- L1: "smallest positive whole number n". L2: "digit sums of both n and n + 1", "multiples of 5".
- L3–L4: each choice chip pulses as it's said. L5 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
- L1: one odometer shows 000014; the pill computes `1 + 4 = 5` (green). Numbers: 14, 1, 4, 5.
- L2: two goal rows: "digit sum of n: multiple of 5", "digit sum of n + 1: multiple of 5", then "smallest n" in a
  highlighted pill. Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-roll (chapter "Solution 1: watch the nines roll"), 4 lines
Two stacked odometers left of center; a "drop ladder" panel on the right (filled in the next scene). Narration speaks
in odometer words: "ticks" (a wheel goes up one) and "resets" (a 9 wheel rolls to 0).
- L1: n = 14, n + 1 = 15 (the ones wheel ticks 4→5); pills 5 and 6. Numbers: 14, 15, 5, 6.
- L2: a mini number line 0…10 with 5 and 6 side by side; multiples of 5 (0, 5, 10) ringed: 5 and 6 can't both be ringed.
  Numbers: 5, 6.
- L3: n = 59, n + 1 = 60: the 9 wheel resets to 0 (purple flash), the next wheel ticks 5→6. Pills 14 and 6.
  Numbers: 9, 59, 60, 14, 6.
- L4: under the odometers: `−9` on the ones wheel (purple), `+1` on the tens wheel (green), then row `14 − 6 = 8`, tag
  "down by 8". Numbers: 9, 1, 8.

### sol1-drops, 6 lines
Drop ladder on the right: rows "wheels reset → drop".
- L1: odometers n = 199, n + 1 = 200 (two 9 wheels reset, purple). Numbers: 2, 199, 200.
- L2: pills 19 and 2; row `19 − 2 = 17`; ladder rows `1 reset → 8`, `2 resets → 17`, with `9 + 9 − 1 = 17`.
  Numbers: 19, 2, 17, 9, 1.
- L3: ladder rows `3 resets → 26`, `4 resets → 35`. Numbers: 3, 26, 4, 35.
- L4: a box: "both sums are multiples of 5 → the drop between them is a multiple of 5". Numbers: 5.
- L5: ladder: 8, 17, 26 red ✗, 35 green ✓; pill "4 nines: the fewest that works". Numbers: 8, 17, 26, 35, 4.
- L6: a faint ladder row far below: `9 resets → 80` ✓ with tag "n would be at least 999999999: far bigger"; then the
  pill "n ends in 4 nines". Numbers: 9, 4 (show 80 and 999999999 as small card detail).

### sol1-front, 6 lines
Single odometer, centered.
- L1: odometer shows 009999 (4 purple 9 wheels); pill `9 + 9 + 9 + 9 = 36` grey, tag "not a multiple of 5". Numbers: 9999, 36, 5.
- L2: the 5th wheel (front) glows with a "?" and a row `36 + ? = multiple of 5`. Numbers: 36, 5.
- L3: the front wheel STAYS "?". Rows appear one per spoken number: `36 + 1 = 37` ✗, `36 + 2 = 38` ✗, `36 + 3 = 39` ✗,
  `36 + 4 = 40` ✓ (green). Numbers: 1, 2, 3, 37, 38, 39, 4, 40.
- L4: lead-in, no new numbers; the "?" wheel pulses.
- L5: the 4 drops into the front wheel (odometer now 049999), chip C turns green with ✓, big badge "49999" (strong
  motion beat). Chime at END of line.
- L6: second odometer below rolls 049999 → 050000 (four wheels reset, the front ticks 4 → 5); pills 40 and 5, both green.
  Numbers: 50000, 5.

### sol2 (chapter "Solution 2: remainders and working backward"), 7 lines
A "remainder clock": a circle with 5 positions 0–4 (0 at top, labelled "multiple of 5"), a marker dot.
- L1: the clock appears; label "remainder after ÷ 5". Numbers: 5.
- L2: row `−9 = −10 + 1`; a "−10" arc does a full lap (marker ends where it began), then "+1" moves the marker one step.
  Numbers: 9, 10, 1.
- L3: marker steps: each reset wheel (purple) = one step (+1), and one green step labelled "tick +1". Numbers: 1.
- L4: from 0, the marker steps 1 (tick) + 4 (nines) = 5 steps: one full lap back to 0 (green flash). Row `1 + 4 = 5`.
  Numbers: 1, 4, 5.
- L5: odometer `n + 1` with four 0 wheels and the front wheel "?"; then 5 drops into the front wheel. Numbers: 4, 5.
- L6: row `50000 − 1 = 49999` (49999 is allowed: already revealed). Numbers: 50000, 1.
- L7: pill "When to use it: big drops → small remainders". No numbers.

### traps (chapter "Common traps"), 6 lines
A row of three red trap cards (A, B, E), then D's card; each shows `n`, its digit sum, `n + 1`, its digit sum.
- L1 (A): `499`: 2 purple nines, digit sum 22 ✗. Numbers: 499, 2, 22.
- L2 (B): `4999`: 3 nines, digit sum 31 ✗. Numbers: 4999, 3, 31.
- L3 (E): `499999`: 5 nines, digit sum 49 ✗. Numbers: 5, 499999, 49.
- L4: on all three cards the `n + 1` row appears: 500, 5000, 500000, each with digit sum 5 ✓ (green); the `n` row stays
  red. Numbers: 3, 5 (the n + 1 values on the cards are shown, not spoken: keep them small, 48 px, as card detail).
- L5 (D): `59999` card; a "4 → 5" swap tag on the front digit. Numbers: 59999, 5, 4.
- L6: `59999` digit sum 41 ✗; `60000` digit sum 6 ✗. Numbers: 41, 60000, 6.
(All trap sums are checked in verify.py.)

### variant (chapter "Your turn: multiples of seven"), 1 line
Variant card: "Smallest n so that the digit sums of n and n + 1 are both multiples of 7?", two "?" odometers.
Numbers: 7. No hints, no ladder.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Multiples of seven: the answer"), 5 lines
- L1: the drop ladder returns (8, 17, 26, 35): 8, 17, 26 red ✗ for 7, 35 green with row `35 = 5 × 7`. Numbers: 7, 8, 17, 26, 35, 5.
- L2: odometer 009999 (purple), pill 36, front wheel "?" and a pill "front digit: 6". Numbers: 4, 36, 6.
- L3: row `36 + 6 = 42`. Numbers: 36, 6, 42.
- L4: the 6 drops into the front wheel (069999); big green badge "69999". Chime at END of line.
- L5: odometer rolls 069999 → 070000, pill digit sum 7 ✓. Numbers: 70000, 7.

### recap (chapter "Recap"), 3 lines
- L1: card: a 9 wheel resetting to 0 with "digit sum −9". Numbers: 9.
- L2: card "count the resets that make the drop fit → smallest front digit". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep rolling!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Small or Huge?"**. Figure: the two stacked odometers `n` / `n + 1` with "?"
wheels and a green "÷ 5" badge on each. Never 49999, no choice row, no nines on the wheels.

## Title + thumb pairs (picked #1)
1. `n and n+1: Both Digit Sums by 5? | AMC 8 Number Theory` (54) + "Small or Huge?"  ← picked
2. `Next-Door Numbers, Digit Sums by 5 | AMC 8 Number Theory` (56) + "Guess the Size!"
3. `Smallest n With Both Digit Sums ÷ 5 | AMC 8 Number Theory` (57) + "Add One. Still 5s?"
4. `Add 1, Keep a Digit Sum of 5s? | AMC 8 Number Theory` (52) + "n and n+1?"
5. `Digit Sums of n and n+1, Both Multiples of 5 | AMC 8 Digit Sums` (63, too long) + "How Big?"
#1 beat #2: it carries the searched words "n+1" and "digit sums" in the first 40 chars; #2's "next-door" isn't searched.
Query test: "AMC 8 digit sum problem", "digit sum of n and n+1 multiple of 5" → title + description line 1.
