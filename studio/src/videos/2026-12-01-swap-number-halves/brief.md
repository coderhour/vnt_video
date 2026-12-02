# Build brief: 2026-12-01-swap-number-halves

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-734` (difficulty 5). Answer **65** (second
choice, B, index 1). Variant (gap 3168 instead of 2475) answer **58**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Visuals: a four-tile digit strip split into two halves (front / back) with a swap animation,
place-value equation rows, an interval "back half: 10 … 74", and (Solution 2) a number line 10–99 with a sliding
25-wide ruler. The only scale drawing is that number line, which appears after the pause, so no off-scale concern.
Pre-pause, the only numbers shown are 3812, 1238, 2475 and the choices (3812 − 1238 = 2574 is NOT shown before the pause).

Bank prompt (verbatim on the question card): "Ella swaps the first two digits of a four-digit number with its last two
digits, so \(3812\) becomes \(1238\). Her number is \(2475\) more than the new number, and the new number also has four
digits. How many numbers could she start with?"
Choices (in this order, lettered A–E): 64, 65, 74, 75, 90.

Hook pattern: **guess-first / which is bigger** ("…Guess: more than seventy starting numbers, or fewer?"). It's a
question, makes no size claim, names no method; 70 splits the choices 2 / 3, so it rules nothing out. Paid off in sol2 L4
("Fewer than 70!"). The bank names Ella, so the hook keeps Ella (not the assigned name).

## Global rules
- Never show 65, a ✓ on the 65 chip, "back half 10 … 74", "+ 25" / "× 25" / "99 × 25" before sol1-count. 65 first
  appears in sol1-count L7 ("Sixty-five!", its own line); the 64 row (`74 − 10 = 64`) first appears in sol1-count L5.
- The general rule "gap = 99 × (front − back)" first appears in sol1-halves L7; 99 first appears in sol1-halves L6.
- Never show the variant's answer 58, `99 × 32`, 32 or 67 before variant-answer. The variant card has no choices.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row; never chain
  (`74 − 10 = 64`, then a separate row `64 + 1 = 65`). Use `\dfrac` if any fraction (none needed).
- Colors: front half = secondary `#7b61ff` (purple), back half = primary `#0cc281` (teal), everywhere (tiles, words
  "front half" / "back half" in rows, ruler ends). Traps `#ef4343`, correct `#21c45d`.
- Answer reveals (sol1-count L7, variant-answer L5): one strong motion beat + chime at the END of the line.

## Shared visual: the half-strip
Four digit tiles (~130 px wide), grouped in two pairs with a 40 px gap between the pairs: `[3 8] [1 2]`, the front pair
on a pale purple fill, the back pair on a pale teal fill, each pair under a small label ("front half" / "back half").
Swap = the two pairs arc past each other (front over the top, back under) and land swapped: `[1 2] [3 8]`, keeping
their colors. Reuse it small (scale ~0.55) at the top of solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the half-strip `[3 8] [1 2]` big, center stage; on "swaps her number's two halves" the pairs arc and swap to
`[1 2] [3 8]`, and loop once more (swap back). On "Guess" a pill "More than 70, or fewer?" with two big buttons
"More" / "Fewer" (no highlight on either). Numbers: 3812/1238 as tiles, 70.

### question, 6 lines
Strip slides up (scale 0.7); the full prompt card appears on L1 ("Hi, I'm Vantee."), choice row underneath at the same
time (so card + choices are on screen by ~5 s; choices fully lit by L6 ≈ 25 s but VISIBLE from L1).
- L2: highlight "swaps the first two digits … with its last two digits".
- L3: highlight "3812 becomes 1238"; the strip does its swap once. Numbers: 3812, 1238.
- L4: highlight "2475 more than the new number". Number: 2475.
- L5: highlight "the new number also has four digits" and "How many numbers". Number: 4.
- L6: the choice chips pulse one per spoken value: A 64, B 65, C 74, D 75, E 90.

### asked, 2 lines
Right panel "What we know".
- L1: row `Ella's number − new number = 2475`. Number: 2475.
- L2: row "new number can't start with 0" beside a small grey tile "0" in the first slot with a red ✗ (a tile, not an
  equation). Then the goal row "Find every starting number". Number: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` over the prompt card + choices, calm.

### sol1-halves (chapter "Solution 1: split into halves"), 8 lines
Strip at top. Equation rows center.
- L1: the strip `[3 8] [1 2]`; labels "front half" (purple) and "back half" (teal) appear. No new numbers.
- L2: row `3812 = 38 hundreds + 12` (38 purple, 12 teal; write the word "hundreds", matching the voice). Numbers: 3812, 38, 12.
- L3: strip swaps; row `1238 = 12 hundreds + 38`. Numbers: 1238, 12, 38.
- L4: row `Ella's number = 100 × front + back` (words colored). Number: 100.
- L5: row `new number = 100 × back + front`. Number: 100.
- L6: subtract row by row: the `front` terms collide (100 front − front → 99 front), same for back.
  Row `difference = 99 × front − 99 × back`. Number: 99.
- L7: row `gap = 99 × (front − back)` in a highlighted box (the "aha" beat of this scene, smaller than the reveal). Number: 99.
- L8: rows `38 − 12 = 26` and `99 × 26 = 2574`; then the small strip shows `3812 − 1238 = 2574` with a green ✓.
  Numbers: 38, 12, 26, 99, 2574 (3812 and 1238 already on screen).

### sol1-count, 8 lines
- L1: row `99 × 25 = 2475`. Numbers: 2475, 99, 25.
- L2: row `front = back + 25`. Number: 25.
- L3: the strip with the new number `[back][front]` (teal pair first): the first teal tile gets a "≠ 0" tag; row
  `back ≥ 10`. Number: 10.
- L4: rows `front ≤ 99` and `back ≤ 99 − 25`, then `back ≤ 74` (two rows, not chained). Numbers: 99, 25, 74.
- L5: interval bar "back half: 10 … 74"; row `74 − 10 = 64`. Numbers: 10, 74, 64.
- L6: the left end "10" of the bar gets a "+1" bubble ("10 counts too"). Numbers: 10 (and "one").
- L7: row `64 + 1 = 65`; the B 65 chip turns green with ✓. Strong beat, chime at line end. Numbers: 65.
- L8: two half-strips `[35][10]` and `[99][74]` (smallest and largest), each swaps once and gets a green ✓. Don't show
  their swapped values or differences as numbers (not spoken). Numbers: 3510, 9974.

### sol2 (chapter "Solution 2: slide the gap"), 5 lines
A horizontal number line from 10 to 99 across the stage (x 140 → 1780, to scale: 1 unit ≈ 18.4 px), ticks every 1,
labels only at the numbers spoken.
- L1: line draws in; labels 10 and 99; badge "90 numbers". Numbers: 10, 99, 90.
- L2: a bracket/ruler 25 units long: teal dot (back) at the left end, purple dot (front) at the right end; label "25".
  Number: 25.
- L3: ruler at its first spot: teal on 10, purple on 35 (labels 10, 35). Then it SLIDES step by step (dot to dot, never
  between ticks; fast, ~1 step / 2 frames) to the last spot: teal 74, purple 99. Numbers: 10, 35, 74, 99.
- L4: shade 75–99 grey with the label "can't be a back half" (25 numbers); row `90 − 25 = 65`; then the guess pill from
  the intro returns with "Fewer" lit green. Numbers: 25, 90, 65, 70.
- L5: "When to use it" pill: "Two numbers a fixed gap apart, inside a range". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter + value. The voiced card is full opacity, others dimmed.
- L1 (D 75): row `0 … 74 → 75 numbers` (interval bar from 0 to 74, the 0–9 part red). Numbers: 75, 0, 74.
- L2: strip `[30][05]` swaps to `[05][30]`; the leading 0 tile fades out, leaving `530` with a red tag "3 digits".
  Numbers: 3005, 530, 3.
- L3 (A 64): row `74 − 10 = 64` with a red tag "forgot + 1" (don't strike the row; it's true arithmetic). Numbers: 64, 74, 10.
- L4 (C 74): interval bar "1 … 74" (the 1–9 part red), then a small strip with a teal `[0 3]` back pair moving to the
  front, the 0 tile red. Numbers: 74, 1, 0.
- L5 (E 90): interval bar "10 … 99" (the 75–99 part red). Numbers: 90, 10, 99.
- L6: row `80 + 25 = 105` (80 teal, 105 red) with the tag "3 digits, not a half". Numbers: 80, 105, 2.
(verify.py checks: 75 = #{back 0..74} incl. 3005 → 530; 74 = #{1..74}; 90 = #{10..99}; 80 + 25 = 105.)

### variant (chapter "Your turn: a new gap"), 2 lines
Variant card: "Same swap. Ella's number is 3168 more than the new number, and the new number has four digits. How many
numbers could she start with?" No choices, no hints. L1 numbers: 3168; L2: 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New gap: the answer"), 5 lines
- L1: row `99 × 32 = 3168`. Numbers: 99, 32, 3168.
- L2: row `front = back + 32`. Number: 32.
- L3: rows `back ≥ 10` and `back ≤ 99 − 32`, then `back ≤ 67`. Numbers: 10, 99, 32, 67.
- L4: row `67 − 10 = 57` and a "+1" bubble on the 10. Numbers: 67, 10, 57, 1.
- L5: row `57 + 1 = 58` and a green "58 numbers" badge (strong beat, chime at line end). Number: 58.

### recap (chapter "Recap"), 3 lines
- L1: card "Swap two halves → the number changes by 99 × (front − back)". Number: 99.
- L2: card "Count the back halves that fit, and include both ends". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until the next swap!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"More Than 70?"**. Figure: the half-strip `[3 8] [1 2]` big with curved swap
arrows between the purple and teal pairs, and a "− 2475" badge. Never 65, no choice row, no "+25".

## Title + thumb-hook candidates
1. **Swap the Halves, Lose 2475: How Many? | AMC 8 Number Theory** (59) + "More Than 70?" ← picked
2. 3812 → 1238: Which Numbers Drop 2475? | AMC 8 Number Theory (59) + "Flip the Halves?"
3. Swap a Number's Halves, Lose 2475 | AMC 8 Place Value (53) + "How Many Work?"
4. Ella's Half Swap Is 2475 Smaller | AMC 8 Number Theory (54) + "Front ↔ Back?"
5. Swap Front and Back, Down 2475? | AMC 8 Place Value (51) + "Guess: 70?"
Picked 1 over 2: the hook says the action and the puzzle in plain words (an arrow between numbers reads poorly at feed
size), and the thumb echoes the intro's guess without repeating any title word.

## meta.json
Written at `videos/2026-12-01-swap-number-halves/meta.json`; the builder appends a blank line + the chapter lines from
tts.py (+ "Sound effects: Freesound (CC0).") to the description.
