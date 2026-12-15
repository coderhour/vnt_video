# Build brief: 2026-12-14-card-pairs-odd-sums

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-861` (difficulty 5). Answer **6** (choice B,
index 1). Variant (cards 1 to 14, seven pairs) answer **4** (counts 7, 5, 3, 1).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map (keeps "1 to 20", "0 odd sums" as digits):
if you reword a line, update its override key too. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin (by meaning): `2026-11-24-parity`** (Core Strategy: neighbours on a circle, odd sums, "flips come in pairs").
Keep visuals different: no circle of numbers, no light-switch metaphor. Here it's playing cards and pair "trays".
(`2026-11-19-five-scores-mean-7`, the nearest by wording, is unrelated.)

**No bank figure.** Nothing is drawn to scale, so there's no off-scale concern. But a card row must be on screen from frame 0.

Bank prompt (verbatim on the question card): "The cards \(1\) to \(20\) are split into \(10\) pairs, and each pair is
added. How many different values are possible for the number of odd sums among the \(10\) sums?"
Choices (A–E, in this order): 5, 6, 10, 11, 20.

Hook pattern: **guess-first** ("Guess first! … Which counts can happen?"). No size claim, rules out no choice, names no method.
The character is **Bram** (intro + asked L1 only; the bank prompt names nobody).

## Global rules
- Before try1 ends: cards are ALL ONE neutral color (white cards, dark numbers). Never show the odd/even color split,
  "mixed pair", the list 0/2/4/6/8/10, "always even", 210 or 21 anywhere.
- Never show a ✓ on the 6 chip, or "6 values", before sol1-check L5. The number 6 appears earlier only as a COUNT in the
  table (sol1-table L3), never as "the answer".
- Never show the variant's 4 (as an answer), its value list "7, 5, 3, 1" as a finished list, or a ✓ before variant-answer L5.
  The variant and try2 cards show only the variant question (no choices). 105 first appears in variant-answer L4.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain equations
  (`1+2+…+20 = 210` is one row; `10 × 21 = 210` another).
- Colors once revealed (from sol1-rule L2 on): **odd cards purple `#7b61ff`**, **even cards teal/green `#0cc281`** (card
  fill pale, number + border colored). A pair = two cards side by side in a rounded tray; its sum in a chip under it:
  odd sum = amber chip `#f5a524` with "odd", even sum = grey chip. (Amber, not success green, so "odd" doesn't read as "correct".)
- Traps in error red `#ef4343`; the answer chip success `#21c45d`.
- Answer reveals (sol1-check L5, variant-answer L5): chime at the END of the line; the one strong motion beat.

## Shared visual: the card table
20 playing cards (90×126 px, radius 10, number centered 52 px) in a 10×2 grid of pair trays. Reuse (scaled 0.6) at the
top of the solution scenes. Variant: 14 cards / 7 trays.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: 20 face-up cards 1–20 in a loose fan/row (neutral color), then they slide into 10 trays as Bram "pairs" them;
a "+" and a "?" sum chip under each tray; a "Guess first!" pill on "Guess first". Numbers: 20 (no other).
(Pairing shown = any random-looking pairing, sum chips stay "?", no parity colors.)

### question, 4 lines — full prompt card AND choice row on screen by ~8 s
Cards shrink to a strip at top (y ≈ 150). Prompt card appears on L1 ("Hi, I'm Vantee."), choice row (A 5, B 6, C 10, D 11,
E 20) appears with it, so both are up by ~6–8 s.
- L2: highlight "1 to 20" and "10 pairs". Numbers: 1, 20, 10.
- L3: highlight "how many different values" and "number of odd sums". Numbers: 10.
- L4: chips pulse one per value as said: 5, 6, 10, 11, 20.

### asked, 2 lines
- L1: the 10 trays again with sum chips; mark a few of them as "odd?" with a tally counter "odd sums: ?". Numbers: 10.
- L2: two small card tables side by side ("pairing 1", "pairing 2"), each with its own tally "?" , then a header
  "How many different counts?" No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-rule (chapter "Solution 1: odd meets even"), 4 lines
- L1: title "What makes a sum odd?". No numbers.
- L2: three rule rows built one at a time with colored word chips: `odd + odd = even`, `even + even = even`,
  `odd + even = odd` (the last one amber-highlighted). No numbers (words only).
- L3: tag "mixed pair" on a purple+teal tray, "→ odd sum". Numbers: none.
- L4: the 20 cards recolor: odd purple, even teal; rows `10 odd` and `10 even`. Numbers: 1, 20, 10.

### sol1-example, 4 lines
Purple cards row (10) and teal cards row (10).
- L1: 8 purple cards slide into 4 purple trays. Counter "odd pairs: 4", "odd cards used: 8". Numbers: 4, 8.
- L2: the 2 remaining purple cards each grab a teal card → 2 mixed trays with amber "odd" chips. Numbers: 2.
- L3: the 8 remaining teal cards pair into 4 teal trays. Numbers: 2, 8, 4.
- L4: a balance badge "odd pairs = even pairs" with `4 = 4`. Numbers: 4.

### sol1-table, 4 lines
A table with columns "odd pairs" | "even pairs" | "mixed pairs = odd sums". Rows appear as said.
- L1: row 0 | 0 | 10. Numbers: 0, 10.
- L2: a "−2" arrow between rows (each new row loses 2 mixed). Numbers: 2.
- L3: rows 1|1|8, 2|2|6, 3|3|4, 4|4|2. Numbers: 1, 8, 2, 6, 3, 4.
- L4: row 5|5|0; then a ghost row "6 odd pairs → 12 odd cards" struck in red with tag "only 10". Numbers: 5, 10, 0, 6
  ("a sixth"), 12.

### sol1-check, 5 lines
- L1: card table for 0: trays (1,3), (5,7), … (17,19) purple, (2,4), … (18,20) teal, all grey "even" chips; tally 0.
  Numbers: 0, 1, 3, 5, 7.
- L2: card table for 10: trays (1,2), (3,4), … (19,20), all amber; tally 10. Numbers: 10, 1, 2, 3, 4, 19, 20.
- L3: the "odd sums" column of the table pops out as a row of chips: 10, 8, 6, 4, 2, 0. Numbers: those.
- L4: a bracket under the chips with "how many values?". No new numbers.
- L5: big "6 values"; the B 6 choice chip turns green with ✓ (strong beat, chime at the end). Numbers: 6.

### sol2 (chapter "Solution 2: the grand total"), 6 lines
- L1: all 10 tray sums stacked into one "grand total" bar. Numbers: 10.
- L2: rows `1 + 20 = 21`, `2 + 19 = 21` (arcs joining 1↔20, 2↔19 on a 1–20 card strip), then `10 × 21 = 210`.
  Numbers: 1, 20, 2, 19, 10, 21, 210.
- L3: badge "210 is even". A parity toggle (EVEN/ODD switch, not a light bulb, to differ from the parity video):
  an even chip passes with no change; an amber odd chip flips the switch. Numbers: 210.
- L4: two odd chips flip it twice → back to EVEN; caption row "odd sums come in twos → count is even". No numbers.
- L5: chips 0, 2, 4, 6, 8, 10 in green, each with a small ✓ "built in the table". Numbers: 0, 2, 4, 6, 8, 10.
- L6: "When to use it" pill: "Asked how many results are odd? Check the grand total." No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (E 20): 20 cards each with a value tag, then struck; note "only 10 sums". Numbers: 20, 10.
- L2 (C 10): the all-mixed table from sol1-check L2 with "10 odd sums"; tag "one count, not the number of counts". Numbers: 10.
- L3 (D 11): a number line 0–10 with 11 dots, the odd ones (1,3,5,7,9) turning red. Numbers: 11, 0, 10.
- L4: on the 7 dot: "7 odd sums → grand total odd ≠ 210". Numbers: 7, 210.
- L5 (A 5): chips 2, 4, 6, 8, 10 only, "0 missing?". Numbers: 5, 0.
- L6: the zero table (odd with odd, even with even) comes back small, tally 0 green. Numbers: 0.
(All trap math is in verify.py.)

### variant (chapter "Your turn: fourteen cards"), 2 lines
14 neutral cards in 7 trays (no parity colors). L1: numbers 1, 14, 7. L2: "How many values?" No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Fourteen cards: the answer"), 5 lines
- L1: cards recolor: `7 odd`, `7 even`. Numbers: 7, 2.
- L2: mini table rows 0|7, 1|5, 2|3, 3|1 (odd pairs | odd sums). Numbers: 0, 7, 1, 5, 2, 3.
- L3: a ghost row "0 odd sums?" struck red; 7 purple cards try to pair up and one is left alone, glowing. Numbers: 0, 7.
- L4: row `1 + 2 + … + 14 = 105` and badge "105 is odd". Numbers: 1, 14, 105.
- L5: big "4 values" green badge, chime at the end. Numbers: 4.

### recap (chapter "Recap"), 3 lines
- L1: card "Only odd + even makes an odd sum. Count the mixed pairs." No numbers.
- L2: card "Then check which counts can happen: leftover cards, grand total." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy card sorting!" />`. (The line also says "0 odd sums": show
  that 0 in the caption only.)

## Titles (5 title + thumb pairs)
1. Pair Cards 1 to 20: Which Odd-Sum Counts? | AMC 8 Parity — thumb "Guess First!"  **← picked**
2. Pair Cards 1 to 20: How Many Odd Sums? | AMC 8 Number Theory — thumb "Guess the Count!"
3. 10 Card Pairs, Some Odd Sums: Which Counts? | AMC 8 Parity — thumb "Pair Them Up!"
4. Pair Up Cards 1 to 20: Count the Odd Sums | AMC 8 Number Theory — thumb "Which Totals?"
5. Odd Sums From 10 Card Pairs: How Many Counts? | AMC 8 Parity — thumb "Shuffle & Pair"
Pick 1 over 2: 2 is the stronger read but misstates the question (it asks how many values the count can take, not how
many odd sums); 1 keeps the numbers and the real ask in 56 chars.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Guess First!"**. Figure: 4–5 big neutral card trays (e.g. 3+8, 12+5, 7+9, 20+1)
with "+" and amber "?" sum chips, and a tally "odd sums: ?". No parity colors (purple/teal split), no 0/2/4/… list,
no 6, no choice row.

## meta.json
Written: `videos/2026-12-14-card-pairs-odd-sums/meta.json` (title as picked; add chapters after TTS).
