# Build brief: 2026-12-14-digits-add-ten

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-539` (difficulty 5). Answer **63** (choice C,
index 2). Variant (digits add up to 11, from 1 to 999) answer **69**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (same topic, different problem): `2026-11-29-even-digit-sum-nine`** (four-digit even numbers, digit sum 9:
table + "dots and dividers"), also `2026-11-12-stars-and-bars` ex3 and `2026-12-01-base-six-digit-sum-ten`. Keep visuals
different: here Solution 1 is a **staircase bar chart** (one bar per hundreds digit), Solution 2 is **three glass jars + marbles**
(not dots in a row with bars as the main image; the 12-slot row only appears as the jars' "unrolled" form).
Nearest by wording `2026-11-18-digit-product-24` is a different problem (product, not sum).

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern. Bar heights in sol1 are
proportional to the counts (10…2), which is fine: they appear only after the pause.

Bank prompt (verbatim on the question card): "How many whole numbers from \(1\) to \(999\) have digits that add up to \(10\)?"
Choices (in this order, lettered A–E): 54, 55, 63, 66, 72.

Hook pattern: **surprise claim** (Ansel: 19, 208 and 901 "share a secret number" = digit sum 10). It makes no size claim,
names no method and rules out no choice.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (question L2–L4; the card appears on question L1 "Hi, I'm Vantee.",
  the choice row may appear as soon as the card is up and highlight values as L4 reads them).
- Never show 63, a ✓ on the 63 chip, "54 + 9", or "66 − 3" before sol1-total L5. The lead-in line sol1-total L4 must not
  show 63 either (show `54 + 9 = ?`).
- Never show 54 or 66 as counts before the pause beyond the choice chips. No "padding"/"zeros in front", no jars, no
  "12 spots" before sol2.
- Never show the variant's answer 69, "78", "13 spots" or "9 bad" before variant-answer. The variant and try2 cards show only
  the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Use `\dfrac` for
  "12 × 11 over 2" (`\dfrac{12 \times 11}{2} = 66`), never `\tfrac`. No chained false equations.
- Answer reveals (sol1-total L5, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. Marbles primary `#0cc281`, dividers secondary `#7b61ff`.

## Shared visual: number cards
Rounded white cards with big digits, each digit in its own cell (so "2 0 8" reads as three digits). A small "+" chain
under a card shows its digit sum.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three number cards, big, center: `19`, `208`, `901`, and a small name tag "Ansel" with a speech bubble
"same secret number?" (a "?" badge pulses). Numbers: 19, 208, 901. No 10 yet.

### question, 4 lines
Cards shrink to a strip at the top (y ≈ 140, scale 0.55). Full prompt card appears on L1 ("Hi, I'm Vantee.") under them.
- L2: highlight "from 1 to 999". Numbers: 1, 999.
- L3: highlight "digits that add up to 10". Numbers: 10.
- L4: the choice row A–E: 54, 55, 63, 66, 72 (already visible from L1/L2 is fine; each chip pulses as it's read).

### asked, 2 lines
- L1: under each top card a sum chain appears one after another: `1 + 9 = 10`, `2 + 0 + 8 = 10`, `9 + 0 + 1 = 10`, the three
  10s glow together ("the secret"). Numbers: 10, 1, 9, 2, 0, 8.
- L2: a plain range strip "1 … 999" with the three Ansel cards dropped onto it, plus a small text row "1, 2 or 3 digits".
  NO case bins yet (they appear at sol1-small). Numbers: 999, 1, 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-small (chapter "Solution 1: one row per hundreds digit"), 2 lines
- L1: three bins "1 digit", "2 digits", "3 digits" appear. "1 digit" bin: digit 9 card with tag "biggest digit", `9 < 10`, bin shows "0" (grey). Numbers: 10, 9.
- L2: "2 digits" bin fills with chips 19, 28, 37 … 91 stepping in one by one (the voice says 19, 28, 37, 91, so show `19, 28, 37, …, 91` with a "…" chip, NOT the unsaid middle numbers), tens digits 1→9 highlighted; bin total "9".
  Numbers: 19, 28, 37, 91, 1, 9.

### sol1-rows, 5 lines
Left: a hundreds-digit tile (purple) + two empty tiles `□ □` with a "share what's left" bracket. Right: a staircase bar chart,
x-axis = hundreds digit 1…9, bars grow as rows are found.
- L1: tiles `? □ □`, caption tag "hundreds first". No numbers.
- L2: hundreds tile = 1; bracket "add to 9"; pairs list `0 9`, `1 8`, …, `9 0` stepping in. Numbers: 1, 9, 0, 8.
- L3: the pairs turn into numbers 109 … 190; bar for 1 grows to height 10, label "10". Numbers: 10, 109, 190.
- L4: hundreds tile = 2, "add to 8"; bar 2 grows to 9 ("9"); a small "−1" step arrow between bars 1 and 2. Then bars 3…8 grow
  quickly WITHOUT labels (heights 8…3), each with "−1". Numbers: 2, 8, 9.
- L5: hundreds tile = 9, "add to 1": pairs `0 1`, `1 0`; bar 9 = 2, label "2". Numbers: 9, 1, 0, 2.

### sol1-total, 5 lines
- L1: all bar labels appear 10, 9, 8, …, 2. Numbers: 10, 9, 8, 2 (the labels between may show).
- L2: a dashed line at height 6 across the chart ("middle row: 6"); arcs pair bar 1 (10) with bar 9 (2), bar 2 (9) with bar 8 (3),
  with tags "avg 6". Numbers: 9, 6, 10, 2, 3.
- L3: row `9 × 6 = 54` + tag "three-digit numbers". Numbers: 9, 6, 54.
- L4: "2 digits" bin (9) slides next to it: row `54 + 9 = ?`. Numbers: 9, 1, 999.
- L5: `= 63`, the 63 chip in the choice row turns green with ✓ (strong motion beat). Chime at line end. Numbers: 63.

### sol2 (chapter "Solution 2: ten marbles, three jars"), 10 lines
- L1: the card `19` gets a ghost `0` slotted in front → `019` (tag "zeros in front"). No numbers spoken; show only this card.
- L2: `0 + 1 + 9 = 10`. Numbers: 19, 0, 1, 9, 10.
- L3: three glass jars labelled "hundreds", "tens", "ones"; ten green marbles drop in (one at a time, landing e.g. 0 / 1 / 9
  for 019). Numbers: 10.
- L4: the marbles pour out of the jars into ONE row (in jar order), two purple dividers slide in where the jar walls were:
  `| ○ | ○○○○○○○○○` for 019 (empty hundreds jar = a divider at the very front). Labels under the three groups: hundreds, tens, ones. No numbers.
- L5: number the 12 spots 1…12 lightly; row `10 + 2 = 12`. Numbers: 10, 2, 12.
- L6: divider 1 hops to a spot ("12 choices"), divider 2 ("11 choices"), then a swap animation (dividers trade places,
  same row) with tag "same row → ÷ 2". Numbers: 2, 12, 11.
- L7: `\dfrac{12 \times 11}{2} = 66`. Numbers: 12, 11, 2, 66.
- L8: three red overflow jars: all 10 marbles in hundreds / in tens / in ones (`10 0 0`, `0 10 0`, `0 0 10`), each with
  "10 isn't a digit" tag; counter "3". Numbers: 9, 10, 3.
- L9: `66 − 3 = 63` in green, small ✓ "same answer". Numbers: 66, 3, 63.
- L10: "When to use it" pill: "big totals or more digits: no long row list". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed "Choice X: value". The voiced card full opacity, others dimmed.
- L1 (D, 66): `\dfrac{12 \times 11}{2} = 66` with the three overflow jars ghosted, red "not removed". Numbers: 66, 3, 10.
- L2–L3 (A, 54): staircase chart only (bars 1–9), row `54`; L3: the "2 digits" bin (19 … 91) flashes in green as "missing".
  Numbers L2: 54. L3: 9, 19, 91.
- L4–L5 (B, 55): an extra 10th bar labelled "hundreds digit 10" of height 1, row `54 + 1 = 55` (a true sum, no strike).
  L5: that bar shows `1000` with tags "past 999" and the "2 digits" bin still missing. Numbers L4: 55, 10.
  L5: 1000, 999.
- L6–L7 (E, 72): row `63 + 9 = 72` (true sum, no strike), then L7: `019` and `19` side by side, both pointing at the same
  number, tag "counted twice". Numbers L6: 72, 63, 9. L7: 0, 1, 9, 19.

### variant (chapter "Your turn: digits that add to eleven"), 1 line
Variant card: "How many whole numbers from 1 to 999 have digits that add up to 11?" Numbers: 1, 999, 11. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digits that add to eleven: the answer"), 6 lines
- L1: jars again, then the unrolled row: 11 marbles + 2 dividers, `11 + 2 = 13`. Numbers: 11, 2, 13.
- L2: `\dfrac{13 \times 12}{2} = 78`. Numbers: 13, 12, 2, 78.
- L3: three red jars with all 11 marbles (`11 0 0`, `0 11 0`, `0 0 11`), counter "3". Numbers: 11, 3.
- L4: a grid of the six (10, 1) placements: `10 1 0`, `10 0 1`, `1 10 0`, `0 10 1`, `1 0 10`, `0 1 10`, row `3 × 2 = 6`.
  Numbers: 10, 1, 3, 2, 6.
- L5: row `78 − 3 − 6 = ?`. Numbers: 78, 3, 6.
- L6: `= 69`, green badge "69 numbers" (chime at line end). Numbers: 69.

### recap (chapter "Recap"), 3 lines
- L1: card "Write every number with 3 digits (zeros in front), then share out the digit total." Numbers: none spoken beyond
  "three" (write "three digits" in words on the card, or "3" — "three" is spoken).
- L2: card "Remove the shares where a digit goes past 9." Numbers: 9.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Enjoy the hunt!" />` (line: "Flip through any book tonight and hunt for page numbers whose digits add to ten. Enjoy the hunt!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Ansel's Secret Number?"**. Figure: the three number cards `19`, `208`, `901` big, a
glowing "?" between them. Never 63, no choice row, no 10-sum chains (the secret stays secret), no jars.

Title / thumb pairs considered:
1. "1 to 999: Whose Digits Add to 10? | AMC 8 Counting" / "Ansel's Secret Number?"  ← picked
2. "19, 208, 901: What's Their Secret? | AMC 8 Counting" / "Up to 999?"
3. "Which Numbers Under 1000 Have Digit Sum 10? | AMC 8 Counting" / "Find the Secret"
4. "Count Every Digit Sum of 10 up to 999 | AMC 8 Counting" / "Same Secret?"
5. "Digit Sum 10 Below 1000: How Many? | AMC 8 Counting" / "19 · 208 · 901"
Picked 1: it carries the exact search words ("digits add to 10", "1 to 999", "AMC 8 counting") in a question that reads
alone in ~33 chars; #2 hides the search words behind the hook, and #5 sounds like a list query.

## meta.json
Already written at `videos/2026-12-14-digits-add-ten/meta.json`; append chapter lines from `tts.py` to the description.
