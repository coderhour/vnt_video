# Build brief: 2026-12-21-dice-product-by-four

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-400` (difficulty 5). Answer **5/8**
(Choice B, index 1). Variant (two dice, product a multiple of 4) answer **5/12**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-14-odd-sum-even-product`** (same three dice, different question: even product AND odd sum). Keep
visuals different: that video is built on an 8-pattern odd/even grid (O/E strings) and an 81/216 → 3/8 row. Here the lead
visual is the **three face bins by factors of two**, and sol2's 8 patterns are drawn as a **tally bar** (see below), never as
the O/E string grid. Different palette accents for the bins too.

**No figure.** The bank has no SVG. Visuals are dice faces, face bins, ×2 chips, count rows and fraction rows. Nothing is a
length or area, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "Three standard dice are rolled and their numbers are multiplied. What is
the probability that the product is a multiple of \(4\)?"
Choices (in this order, lettered A–E): \(\dfrac{1}{2}\), \(\dfrac{5}{8}\), \(\dfrac{2}{3}\), \(\dfrac{3}{4}\), \(\dfrac{7}{8}\).

Hook pattern: **trap-first**. The bank's tempting trap is E (7/8), which is NOT next to the answer B, so naming it doesn't
narrow the choice. No character in the hook (Nolan appears only in the variant).

## Global rules
- The full question card AND the A–E choice row are on screen by ~8 s (from question L1 at the latest), even though the
  choices are only spoken in question L4.
- Pre-pause scenes (intro, question, asked, try1): no face sorting, no bins, no ×2 chips, no "factor of 2", no colouring of
  faces by class, no 27 / 54 / 81 / 216 / 3/8.
- Never show 5/8 as a result, or a ✓ on Choice B, before sol1-answer L4. 27 first appears in sol1-bad L3, 54 in L5, 81 in
  L6, 216 in sol1-answer L1, 3/8 in sol1-answer L2.
- Never show 21, 15, 5/12 or a "5/12" chip before their variant-answer lines (21 in L4, 15 in L4, 5/12 in L6). The variant
  and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken
  result stays on screen ≥ 2 s.
- Factors of two are always drawn as a small violet `×2` chip (`#7b61ff`), never a bare "2", so a face 2 and a factor of 2
  never look alike. Faces are drawn as die faces (pips) or a die tile with the digit.
- One equation per row, no chained equations: `27 + 54 = 81`, then `81/216 = 3/8` (as `\dfrac{81}{216} = \dfrac{3}{8}`),
  then `1 − 3/8 = 5/8`. Use `\dfrac` for every fraction (never `\tfrac`), KaTeX ≥ 56 px, numbers ≥ 48 px.
- Trap cards in error red `#ef4343`; the correct answer in success `#21c45d`. Answer reveals (sol1-answer L4,
  variant-answer L6): chime at the END of the line, strong motion beat.
- On trap cards, the trap sums are TRUE equations (`1 − 1/8 = 7/8`, `1/2 + 1/6 = 2/3`): tag the reasoning red ("wrong
  case"), don't strike the equation itself.

## TTS notes
- "Choice B" style only (never a bare letter at the start of a line). Fractions are spoken "one over two".
- Sign-off line has no hyphen.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: three big dice (faces e.g. 3, 2, 5, NOT a multiple of 4 roll and nothing sorted) with "×" between them and a
"multiple of 4?" tag, plus a red-outlined chip `\dfrac{7}{8}` with a wobble/"?" (on "feels right"), which turns red with a
✗ on "It's a trap". Numbers on screen: 7/8, 4.

### question, 4 lines
Dice shrink to the top (y ≈ 150); the full prompt card + the A–E choice row appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "Three standard dice" and "multiplied". Numbers: 3 (in "Three").
- L3: highlight "multiple of 4". Numbers: 4.
- L4: each choice chip pulses as it's said: 1/2, 5/8, 2/3, 3/4, 7/8 (no colour change, no ✓).

### asked, 2 lines
- L1: a row of the six faces 1–6 in neutral grey, all the same style (NO grouping), with the text "1 to 6, each equally
  likely" (no `1/6`, no `6 × 6 × 6`: not said). Numbers: 1, 6.
- L2: a pill row "product = 4, 8, 12, …" in the goal colour. Numbers: 4, 8, 12.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choices still visible, calm.

### sol1-twos (chapter "Solution 1: count the twos"), 4 lines
Lead visual: three bins (rounded panels) across the stage, filled one per line.
- L1: row `4 = 2 × 2` → under it "need at least two ×2 chips". Numbers: 4, 2.
- L2: bin 1 "no ×2" (grey): faces 1, 3, 5 drop in. Numbers: 1, 3, 5.
- L3: bin 2 "one ×2" (teal `#0cc281`): faces 2 and 6 drop in, each gets one ×2 chip; small row `6 = 2 × 3`.
  Numbers: 2, 6, 3.
- L4: bin 3 "two ×2" (violet): face 4 drops in with two ×2 chips; row `4 = 2 × 2`. Numbers: 4, 2.
Keep the bins (scaled ~0.55, top strip y ≈ 140) through sol1-bad and sol1-answer.

### sol1-bad, 6 lines
- L1: a green "good" box with many faint cases vs a red "bad" box; arrow to "count the bad ones". No numbers.
- L2: the bad box splits into two rows: "no ×2" and "one ×2". Numbers: 2 (as "two ×2"), shown as text "fewer than two ×2".
- L3: three die slots each fed from the grey bin; row `3 × 3 × 3 = 27`. Numbers: 3, 27.
- L4: three die slots: one teal slot (2 or 6), two grey slots (odd). Numbers: 2, 6.
- L5: the teal slot steps through the three positions (step, don't tween; leave faint ghosts, "×3" counter); then the row
  `3 × 2 × 9 = 54` built term by term with labels "which die / 2 or 6 / odd pair". Numbers: 3, 2, 9, 54.
- L6: row `27 + 54 = 81` with "bad rolls". Numbers: 27, 54, 81.

### sol1-answer, 4 lines
- L1: row `6 × 6 × 6 = 216` "all rolls". Numbers: 6, 216.
- L2: row `\dfrac{81}{216} = \dfrac{3}{8}` with "÷ 27" arrows on top and bottom. Numbers: 81, 216, 27, 3/8.
- L3: row `1 − \dfrac{3}{8} = ?` (the "?" stays). Numbers: 1, 3/8.
- L4: the "?" becomes `\dfrac{5}{8}` in green; Choice B chip lights up green with ✓ (strong beat, chime at line end).
  Numbers: 5/8.

### sol2 (chapter "Solution 2: count the even dice"), 8 lines
Visual: three dice drawn as plain "E"/"O" coloured discs is the twin's look, so instead use a **tally bar**: a horizontal
bar split into 8 equal cells labelled by the number of even dice (0, 1, 1, 1, 2, 2, 2, 3), coloured by group.
- L1: an even die (face 6) with a ×2 chip under it. No numbers beyond the chip.
- L2: the four cells "2 even" ×3 and "3 even" ×1 glow green with "always wins". Numbers: 2.
- L3: the bar splits into two halves: "2+ even" (right) and "2+ odd" (left); a mirror icon between them. Numbers: 2.
- L4: under the right half `\dfrac{1}{2}`. Numbers: 1/2.
- L5: the three "1 even" cells highlight: `\dfrac{3}{8}`. Numbers: 3, 8, 3/8.
- L6: zoom into one "1 even" cell: the even die's three faces 2, 4, 6, with only 4 green (two ×2 chips); `\dfrac{1}{3}`.
  Numbers: 4, 3 (shown as "1 of 3"; the fraction 1/3 appears in L7).
- L7: rows `\dfrac{3}{8} × \dfrac{1}{3} = \dfrac{1}{8}`, then `\dfrac{4}{8} + \dfrac{1}{8} = \dfrac{5}{8}` (two rows). Numbers: 3/8, 1/3, 1/8, 4/8, 5/8.
- L8: "When to use it" pill: "one big group wins for sure + one small case". No numbers.

### traps (chapter "Common traps"), 6 lines
One red card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (E, 7/8): row `1 − \dfrac{1}{8} = \dfrac{7}{8}` with tag "only all-odd removed". L2: tag "= chance of an EVEN
  product"; show a lone teal 2-or-6 die with one ×2 chip and "even, not a multiple of 4". Numbers L1: 7/8, 3. L2: 2, 6, 4.
- L3 (A, 1/2): tag "needs two even dice?" then a 4 face with two ×2 chips and two odd faces, green "one 4 is enough". Numbers: 1/2, 2, 4.
- L4 (D, 3/4): face 6 drawn in the violet "two ×2" bin with a red ✗, moved back to the teal bin: `6 = 2 × 3`.
  Numbers: 3/4, 6, 4.
- L5 (C, 2/3): row `\dfrac{1}{2} + \dfrac{1}{6} = \dfrac{2}{3}` with the 1/6 tagged red "a four shows up". Numbers: 2/3, 1/6, 4, 1/2.
- L6: next to it the correct piece: one 4 + two odd dice → `\dfrac{1}{8}` (green). Numbers: 4, 2, 1/8.

### variant (chapter "Your turn: a variant"), 2 lines
Card: two dice with "×" and "multiple of 4?". Text "Nolan rolls 2 dice". No choices, no hints, no bins.
Numbers: 2, 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer, 6 lines
- L1: row `6 × 6 = 36`. Numbers: 2, 6, 36.
- L2: two grey slots: `3 × 3 = 9`. Numbers: 3, 9.
- L3: one teal + one grey slot; row `2 × 2 × 3 = 12` labelled "which die / 2 or 6 / odd partner". Numbers: 2, 6, 3, 12.
- L4: rows `9 + 12 = 21` and `36 − 21 = 15`. Numbers: 9, 12, 21, 36, 15.
- L5: row `\dfrac{15}{36} = ?`. Numbers: 15, 36.
- L6: "?" → `\dfrac{5}{12}` green badge, chime at line end. Numbers: 5/12.

### recap (chapter "Recap"), 3 lines
- L1: card "Multiple of 4 → need two ×2 chips. Sort every face by its ×2s." with the three bins small. Numbers: 4.
- L2: card "Many good cases? Count the bad ones, then 1 − bad." Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Until next time!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"A Multiple of 4?"**. Figure: three big dice (faces 3, 2, 5) with "×" between them
and a small "= ?" box. Never 5/8, no choice row, no bins, no ×2 chips.

## Title + thumb pairs (picked #1)
1. `7/8 Is a Trap: Three Dice Multiplied | AMC 8 Probability` + "A Multiple of 4?"  ← picked
2. `Roll 3 Dice: Product Divisible by 4? | AMC 8 Probability` + "Not 7/8!"
3. `3 Dice, One Product: Is It a Multiple of 4? | AMC 8 Probability` (64 chars, too long) + "Times Four?"
4. `Three Dice Times Each Other: ×4 Chance? | AMC 8 Probability` + "7/8? No."
5. `Think It's 7/8? 3 Dice Multiplied | AMC 8 Probability` + "Multiple of 4?" ("Think It's N?" shape already used this batch)
#1 beat #2: it leads with the trap number (matching the trap-first hook) and keeps "multiple of 4" for the thumb, so title
and thumb don't repeat each other; #2 spends the title on the question and leaves the thumb only the trap.

## meta.json
Written: `videos/2026-12-21-dice-product-by-four/meta.json` (title #1, description without chapters, pinned comment with
choices, `"mp4": "pending"`). The builder adds the chapter lines from tts.py and the "Sound effects: Freesound (CC0)." line.
