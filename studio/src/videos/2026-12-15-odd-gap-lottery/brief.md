# Build brief: 2026-12-15-odd-gap-lottery

Question: `amc_practice_amc10_counting_template:c2-056` (AMC 10 counting, Level 5). Verified by `verify.py` (brute force).

- **Answer: 792 = choice C (correct_index 2).**
- **Variant answer: 126** (4 numbers from 1 to 15, smallest odd, odd neighbor gaps = 9 choose 4).
- Hook pattern: real-world setup (Willa's lottery card), one line, then the question.
- 46 lines. Near-twin by wording: `2026-11-30-odd-even-dominoes` (subsets of 1 to 12, no neighbors, odds = evens). Different
  problem (no twin), but same topic: **keep visuals different** (no domino tiles, no E/O letter strings, no glue tile).
- Every spoken result stays on screen ≥ 2 s. "AMC 10-style" on screen; thumb chip "AMC 10 Practice".

## Verbatim prompt + choices
How many \(5\)-element subsets of \(\{1, 2, 3, \ldots, 20\}\) have this property: when the elements are listed in
increasing order, the smallest is odd and every two neighbors in the list differ by an odd number?

Choices (with letters, the traps name them): A \(462\) · B \(495\) · C \(792\) · D \(1287\) · E \(1584\)

## Global rules
- Never show 792, a ✓ on chip C, "12 choose 5", `\binom{12}{5}`, "0 to 7", "0 to 11" or 95040 before the line where they are said;
  792 first appears on sol1-count L6 ("Seven hundred ninety-two!"), which highlights chip C (one strong motion beat + chime at END of line).
- Pre-pause scenes (intro, question, asked, try1) must not show the parity pattern (odd, even, odd…), "place number", any
  shifted/halved numbers, or any binomial. Only the prompt, the choices, the 1–20 board and the example set.
- Never show the variant's answer 126, "9 choose 4", "0 to 5" or "0 to 8" before variant-answer; variant + try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Math ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. Use `\dbinom{12}{5}` / `\dfrac`, never `\tfrac`. Never write chained
  equations (`a = b = c` mixing different steps); split them into rows.
- Colors: odd numbers violet `#7b61ff`, even numbers green `#0cc281` (consistent everywhere). Traps red `#ef4343`, correct
  `#21c45d`.
- No figure with lengths here (counting problem), so no off-scale concern; the 1–20 board is evenly spaced, no number in it is
  emphasised before the pause except the example set {3, 8, 9, 14, 19}.

## Shared visuals
1. **Lottery board**: a ticket card (rounded, light, subtle ticket notches) holding a 4×5 grid of number cells 1–20
   (row 1: 1–5, row 2: 6–10, …), cells ~110 px. Picked cells get a filled circle "stamp". Used in intro/question/asked.
2. **Number line strip** 1–20 (cells ~80 px, y ≈ 200) with picked numbers raised as tokens and odd-gap arcs drawn above
   between neighbors, each arc labelled with its gap. Used in asked L2 and solution 1/2 (scaled 0.8 at top).
3. **Shift table** (solution 1): 3 rows × 5 columns under the strip:
   row "number" 3, 8, 9, 14, 19 · row "minus place" (place 1–5 shown as small chips) · row "halved".

## Scenes (line numbers 1-based)

### intro (chapter "The question" at 0:00), 1 line
Frame 0: lottery board big, centre; a pen-stamp lands on 5 cells one by one as the line plays (use 3, 8, 9, 14, 19).
Small curved arcs between stamped cells in order, each with a "?" (not the gap values yet). Numbers on screen: the 1–20 board.
Line: "Willa fills a lottery card…" (≤ 14 words, ~5 s).

### question, 4 lines (full prompt card + choice row on screen by ~8 s)
- L1 ("Hi, I'm Vantee."): board shrinks to the left (scale 0.6); full prompt card appears on the right immediately.
- L2: highlight "5-element subsets of {1, …, 20}" in the card; "AMC 10-style" tag on the card.
- L3: highlight "smallest is odd" and "differ by an odd number".
- L4: the five choice chips A–E slide in under the card, each as it is said: 462, 495, 792, 1287, 1584. The full choice row
  must be visible by ~8–10 s at latest (it enters on L4; L1–L3 are short): if L4 starts after 9 s, bring the row in at L3
  greyed and light each chip on L4.

### asked, 2 lines
Number line strip.
- L1: green-check arcs 1→4 labelled "3" and 8→11 labelled "3"; then a red arc 3→5 labelled "2" with a ✗ stamp ("banned").
  Numbers: 1, 4, 8, 11, 3, 5 (gap labels 3, 3, 2 are fine: they are the shown gaps).
  (Caption says "one to four": ok.)
- L2: tokens 3, 8, 9, 14, 19 rise; arcs between them labelled 5, 1, 5, 5 (appear in order). Keep this strip for the pause.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`: prompt card + choice row + small example strip, calm.

### sol1-parity (chapter "Solution 1: shift and halve"), 2 lines
Strip with the example set at top.
- L1: an arc animates from an odd token to an even token with a tag "odd jump: odd ↔ even" (colors flip violet→green).
- L2: under the five tokens, place chips "1 2 3 4 5" appear; labels "odd, even, odd, even, odd" pop one per word; each place
  chip takes the same color as its token (1,3,5 violet; 2,4 green). Tag: "same as its place".

### sol1-shift, 3 lines
Shift table.
- L1: row 2 fills column by column: `3 − 1`, `8 − 2`, `9 − 3`, `14 − 4`, `19 − 5`.
- L2: results `2, 6, 6, 10, 14` (green "all even" badge), then row 3 `1, 3, 3, 5, 7` (each `÷ 2` arrow down).
- L3: under row 3, small step arrows between the new numbers showing the climb per gap: gap 5 → "+2", gap 1 → "+0"
  (the two 3s glow as a repeat), gap 5 → "+2", gap 5 → "+2". Then a small legend "gap 1 → repeat · gap 3 → +1 · gap 5 → +2".
  Numbers said: 1, 3, 5 (gaps), 1, 2 (climbs).
- sol1-count L4: show only `120` in the denominator (only 120 is spoken), not 5 × 4 × 3 × 2 × 1.

### sol1-range, 4 lines
Keep row 3 (1, 3, 3, 5, 7). A horizontal mini line of slots 0…7 appears in stages.
- L1: row `(1 − 1) ÷ 2 = 0`. Slot 0 appears at the left. Numbers: 1, 0.
- L2: row `19 − 5 = 14`, then `14 ÷ 2 = 7` (separate row). Slot 7 at the right; fill slots 0–7. Numbers: 19, 5, 14, 7.
- L3: a banner "5 numbers from 0 to 7 · never go down · repeats OK"; the list 1, 3, 3, 5, 7 drops dots onto slots 1, 3, 3 (stacked), 5, 7.
- L4: reverse arrows from row 3 back to the set: `2 × 1 + 1 = 3`, … (show only the first column as an equation, then the
  others just light up 8, 9, 14, 19). Tag "every list ↔ one set" (two-way arrow).

### sol1-count, 6 lines
- L1: list 1, 3, 3, 5, 7 in a row; under it "+0 +1 +2 +3 +4" chips appear in order.
- L2: results 1, 4, 5, 8, 11 slide down; the stacked repeat splits apart; "always climb" ✓. Numbers: 1, 3, 5, 7, 4, 8, 11.
- L3: row `7 + 4 = 11`; a strip of 12 slots 0–11 appears, the five numbers 1, 4, 5, 8, 11 lit. Text "any 5 of 0 … 11".
- L4: `\dbinom{12}{5}` then the fraction row `\dfrac{12 × 11 × 10 × 9 × 8}{120}` (show the 120 as `5 × 4 × 3 × 2 × 1 = 120` in a
  small side row if room, else just 120; 5×4×3×2×1 must not be said: only 120 is spoken, so show just 120).
- L5: row `\dfrac{95040}{120}` (separate row, no chained "=" with the previous row). Do NOT show the result yet.
- L6: big `792` reveal with chime at END of line; chip C turns success green ✓. Hold ≥ 2 s.

### sol2 (chapter "Solution 2: count the gaps"), 6 lines
Strip at top again, the example set. Each gap arc splits into "1" (grey) + "even extra" (green).
- L1: tokens: the first number drawn as "1 + even jump" from a start at 1; each arc as "1 + even jump". No numbers but 1.
- L2: even extras label: 2 (1→3), 4 (3→8), 0 (8→9), 4 (9→14), 4 (14→19). Then each halves: 1, 2, 0, 2, 2 ("double steps": each
  shown as little 2-wide hops). Numbers: 2, 4, 0, 4, 4, 1, 2, 0, 2, 2.
- L3: row `last = 1 + 4 + 2 × (total)` and a cap line "≤ 19". The "4" is the four 1s of the gaps (highlight the grey 1s as it's said).
- L4: piles: 5 small piles of dots (1, 2, 0, 2, 2) + a 6th dashed pile "leftovers" (0 here). Row "total ≤ 7" then "6 piles = 7".
- L5: stars and bars: 7 stars ★ and 5 bars | in a row of 12 spots, e.g. `★ | ★★ | | ★★ | ★★ |` (matches 1,2,0,2,2,0). Then
  `\dbinom{12}{5}` again with a link back "same as Solution 1". Do not restate 792 in a new big reveal (it may sit small in the corner, already said).
- L6: card "Pick this when the rules are about the gaps".

### traps (chapter "Common traps"), 6 lines
Choice row at top; each trap chip turns red as discussed.
- L1: chip A 462 red; row `\dbinom{11}{5} = 462`; the 0…7 slot line with slot 7 struck out ("stop at 6").
- L2: token 19 at the end, `(19 − 5) ÷ 2 = 7` (slot 7 comes back green).
- L3: chip D 1287 red; row `\dbinom{13}{5} = 1287`; slot 8 added in red.
- L4: row `2 × 8 + 5 = 21`; the strip 1–20 with a ghost token "21" falling off the right end ✗.
- L5: chip B 495 red; row `\dbinom{12}{4} = 495`; stars-and-bars row with only 4 bars highlighted ("4 spots, not 5").
- L6: chip E 1584 red; row `792 × 2 = 1584`; a ghost set starting even (2, 5, 6, …) shown crossed: "smallest must be odd".

### variant (chapter "Your turn: four numbers to fifteen"), 2 lines
Card: "Pick 4 different numbers from 1 to 15. Sorted, the smallest is odd and neighbors differ by an odd number. How many sets?"
A plain 1–15 strip. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card still visible.

### variant-answer (chapter "Four numbers: the answer"), 5 lines
- L1: places 1–4 chips "odd, even, odd, even"; last token cap `≤ 14`.
- L2: rows `14 − 4 = 10`, `10 ÷ 2 = 5` (separate rows); slots 0–5; then "+0 +1 +2 +3"; row `5 + 3 = 8`.
- L3: slots 0–8 (9 slots); `\dbinom{9}{4}`.
- L4: `\dfrac{9 × 8 × 7 × 6}{4 × 3 × 2 × 1}` (no result).
- L5: big `126` reveal, chime at END of line. Hold ≥ 2 s.

### recap (chapter "Recap"), 3 lines
- L1: card "Odd start + odd gaps → each number's odd/even = its place".
- L2: three steps as chips: "subtract the place" → "halve" → "spread out" → "choose".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Peek at the gaps on the next lottery ticket you see, and enjoy the puzzle hunt!" />`

## Titles (5 title + thumb-hook pairs)
1. **5 Numbers from 1 to 20, Every Gap Odd | AMC 10 Counting** (56) · thumb "How Many Tickets?" ← picked
2. Every Gap Odd: How Many 5-Number Sets? | AMC 10 Counting (57) · thumb "Willa's Lucky Card"
3. Odd Gaps Only: Pick 5 from 1 to 20 | AMC 10 Counting (52) · thumb "Count the Tickets"
4. Willa's Lottery Card: Every Gap Odd | AMC 10 Counting (53) · thumb "Five Picks, Odd Jumps"
5. Pick 5 from 1–20 With Odd Gaps? | AMC 10 Counting (49) · thumb "Lucky Ticket Count"

Picked 1 over 2: it carries both search phrases ("1 to 20", "every gap odd") and the numbers lead; the thumb adds the
lottery story without repeating title words.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 10 Practice". Hook 96 px: "How Many Tickets?". Figure: the lottery board (big) with 3, 8, 9, 14, 19 stamped and odd
gap arcs 5, 1, 5, 5 above a strip. No 792, no choices, no captions.

## TTS notes
- Lines start with words, no bare letters ("Choice A, …" is fine). If `--check` mishears "twelve choose five", keep the words and
  re-roll. "one to four" in asked L1 is read as numbers; fine.
