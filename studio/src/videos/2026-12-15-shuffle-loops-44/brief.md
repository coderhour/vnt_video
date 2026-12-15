# Build brief: 2026-12-15-shuffle-loops-44

AMC 10-style app-first explainer, question `amc_practice_amc10_mock_test_template:c2-141` (difficulty 5). Answer **7**
(Choice C, `correct_index` 2). Variant (20 cards, top 10 / bottom 10, same interleave) answer **5 loops**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (note: a lone "one" stays a word in captions, e.g. "old card one", that's fine).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twin hint was `2026-12-01-mirror-hands-after-two` (clock angles): not related. Other card/shuffle videos
(`2026-12-01-commuting-shuffles`, `2026-11-30-three-share-a-cycle`) are about permutations of 3-4 objects, not this
doubling shuffle: keep visuals different anyway (no small permutation arrow diagrams in their style; ours is a ring of 44 spots).

Bank prompt (verbatim on the question card): "A deck of 44 cards is in positions 1 to 44 from the top. A shuffle cuts it
into the top 22 cards and the bottom 22 cards and interleaves them, so the new order from the top is old card 23, old card
1, old card 24, old card 2, and so on, ending with old card 44, old card 22. The same shuffle is done over and over.
Following where the card in each position goes splits the 44 positions into separate closed loops. How many loops are there?"
Choices (in order): A 2, B 6, C 7, D 8, E 12.

Hook pattern: **surprise claim** ("Basil shuffles forty-four cards, and the fifteenth card only ever visits two spots!").
True (15 → 30 → 15, verify.py). It names no method and makes no claim about the count. Basil is just the shuffler; he
appears only in the intro (a small hand/name tag is enough, no character art needed).

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (intro line is ~5 s; bring the card in at the start of
  question L1 "Hi, I'm Vantee." and the choice row right after, before L2 ends). Highlight phrases as they're read.
- Never show 7, a ✓ on choice C, the 7 loops coloured all at once, or the loop sizes 12/4/6/2 before the line that says
  them. The answer 7 first appears on sol1-trace L11 ("Seven!"), alone on its own line. Chime at the END of that line.
- Never show "mod", "≡" or 45 before sol1-rule L3 (pre-pause scenes show only the deck, 22/22 halves, 23, 1, 24, 2, 44, 22, 15, 30).
- Never show the variant's answer 5, its loop list, or 21 before variant-answer L1. The variant and try2 cards show only the
  variant question (no choices). Reveal "Five loops!" = variant-answer L5, chime at end of line.
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken result
  stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac` if ever needed (never `\tfrac`).
  No chained equations: write `2 × 32 = 64` and `64 − 45 = 19` as two rows, never `2×32=64−45=19`.
- Trap cards in error red `#ef4343`; correct count in success `#21c45d`. Top-half cards/spots tint primary `#0cc281`,
  bottom-half tint secondary `#7b61ff`.
- Write "remainder when ÷ 45" in words on screen ("double, then remainder ÷ 45"), not "mod 45".
- Nothing here is a length figure, so there is no to-scale issue. The ring must be evenly spaced (no spacing hints).

## Shared visual: the spot ring
44 small numbered discs (r ≈ 26 px, numbers 28–32 px is TOO small for maths → numbers on the ring are labels only; whenever
a spot is SPOKEN, it also appears big (≥ 48 px) in the trace row beside the ring). Ring centre (560, 470), radius 330,
spot 1 at the top, clockwise. Loops are drawn as curved arrows between discs in one colour per loop (7 colours, only
as each loop is traced). Trace row: right panel x 1000–1880, numbers appended with "→" as spoken, wrapping to a 2nd row.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a deck of 44 card edges as a vertical stack (left), top 22 green, bottom 22 violet, splitting and zipping
together (animated interleave loop). On "fifteenth card", card 15 glows and an arrow ping-pongs it between two spots
(spot 15, ≥ 48 px, and a second spot marked only "?"; 30 is not said yet, so don't show it). Small name tag "Basil" on
the deck. Numbers: 44, 15, 2. No choices yet.

### question, 7 lines
Deck shrinks left; full prompt card + choice row (A 2, B 6, C 7, D 8, E 12, KaTeX/large) up during L1–L2 (by ~8 s).
- L2: highlight "44 cards … positions 1 to 44".
- L3: highlight "top 22 … bottom 22 … interleaves"; deck splits into green 22 / violet 22.
- L4: highlight "old card 23, old card 1, old card 24, old card 2"; four cards slide into a new stack in that order
  (23 violet, 1 green, 24 violet, 2 green).
- L5: highlight "ending with old card 44, old card 22" + "over and over".
- L6: highlight "closed loops" and the question.
- L7: each choice chip pulses as it is read.

### asked, 1 line
Small demo on the spot ring (no real spots numbers beyond what's said: use an unlabelled 6-dot toy ring) showing
"start → jump → jump → back" with a loop arrow. Text: "loop = start at a spot, follow its card, until you're back".
Do NOT use the real 44 ring here (it would start revealing loops).

### try1 (pause, hold 5)
PauseCard / `<Countdown seconds={5}>`, prompt card + choices visible.

### sol1-rule (chapter "Solution 1: find the rule, trace the loops"), 4 lines
Two columns: "old spot → new spot".
- L1: rows `1 → 2`, `2 → 4` (green). Tag "top cards: × 2". Numbers 1, 2, 4.
- L2: rows `23 → 1`, `24 → 3` (violet). Numbers 23, 1, 24, 3.
- L3: beside `23 → 1`: `2 × 23 = 46` then `46 − 45 = 1` (two rows). Then the rule rows: `top: p → 2p`,
  `bottom: p → 2p − 45`. Numbers 46, 45, 2p.
- L4: one boxed rule card: "double the spot, then take the remainder ÷ 45". Keep it pinned top-right for sol1-trace.

### sol1-trace, 11 lines
Spot ring left (all 44 discs grey), trace row right. Each loop gets its own colour as traced; traced discs fill with it.
- L1: trace 1 → 2 → 4 → 8 → 16 → 32 (arrows on ring).
- L2: side calc rows `2 × 32 = 64`, `64 − 45 = 19`; 32 → 19.
- L3: → 38 → 31 → 17 → 34 → 23 → back to 1 (loop closes, small pop). 
- L4: badge "loop 1: 12 spots". Then disc 3 pulses ("smallest unused").
- L5: 3 → 6 → 12 → 24, side rows `2 × 24 = 48`, `48 − 45 = 3`; badge "4 spots".
- L6: 5 → 10 → 20 → 40 → 35 → 25 → 5; badge "6 spots".
- L7: loop of 7 drawn quickly (12 arrows, its spots appear in the trace row: 7, 14, 28, 11, 22, 44, 43, 41, 37, 29, 13, 26 —
  these are not spoken, so show them small on the ring only and put just "7: 12 spots" in the trace panel); then 9 → 18 → 36 → 27.
- L8: 15 ⇄ 30; badge "2 spots".
- L9: 21 → 42 → 39 → 33; badge "4 spots". All 44 discs now coloured.
- L10: sum row `12 + 4 + 6 + 12 + 4 + 2 + 4 = 44`. Do NOT number the loops or show a loop count yet.
- L11 "Seven!": the 7 loop badges count up 1..7 quickly, big green **7 loops**, choice C ✓. Chime at end of line.

### sol2 (chapter "Solution 2: sort the spots into groups"), 8 lines
Five group boxes (a table) built row by row: group | spots | loop length | loops.
- L1: `45 = 3 × 3 × 5`; then "doubling: no new 3 or 5, none lost".
- L2: "same common factor with 45 all around a loop". Example: 3 → 6 → 12 → 24 all multiples of 3, not of 9 or 5.
- L3: text "one group → all loops same length → trace one, divide".
- L4: row `no common factor | 24 spots | loop of 1: 12 | 24 ÷ 12 = 2`.
- L5: row `shares 3 | 8 spots | loop of 3: 4 | 8 ÷ 4 = 2`.
- L6: rows `shares 5 | 6 spots | 1 loop`, `shares 9 | 4 spots | 1 loop`, `15 and 30 | 1 loop`.
- L7: `2 + 2 + 1 + 1 + 1 = 7` (green 7).
- L8: tag "big deck → group, don't trace everything".

### traps (chapter "Common traps"), 5 lines
One red card per choice, the choice chip on the left.
- L1 (A, 2): ring with only the 24 "no common factor" spots coloured (2 loops), the other 20 greyed with "+ 20 spots".
- L2 (B, 6): the 15 ⇄ 30 loop flashes, "7 − 1 = 6" crossed out with "swaps count!".
- L3 (D, 8): a ghost disc "0" with a self-arrow (0 → 0), struck through: "no spot 0".
- L4 (E, 12): "12 = shuffles until the deck is back", not loops.
- L5: loop lengths chips 12, 4, 6, 2 each with "÷ 12 ✓"; then "deck back after 12 shuffles" and "still 7 loops".

### variant (chapter "Your turn"), 2 lines
Card: "20 cards, top 10 / bottom 10. New order: old 11, old 1, old 12, old 2, … How many loops?" Numbers 20, 10, 11, 1, 12, 2.

### try2 (pause, hold 5), variant card visible.

### variant-answer (chapter "Your turn: the answer"), 5 lines
Small 20-spot ring (centre 560, 470, radius 300) + panel.
- L1: "double, then remainder ÷ 21"; `21 = 3 × 7`.
- L2: "12 spots, no common factor"; loop 1 → 2 → 4 → 8 → 16 → 11 drawn (2 × 16 = 32, 32 − 21 = 11 small side row, optional).
- L3: "2 loops"; then "6 spots share 3": loop 3 → 6 → 12; "2 more loops".
- L4: 7 ⇄ 14 "1 loop". No total yet.
- L5 "Five loops!": `2 + 2 + 1 = 5`, big green 5. Chime at end.

### recap (chapter "Recap"), 2 lines
- L1: three step chips: "double" → "remainder" → "count loops by group".
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Chase one card around its loop!" />`
  Sign-off line (spoken): "Grab a real deck tonight and chase one card around its loop. See you next time!"

## Title + thumbnail (5 pairs; picked #1)
1. **"Shuffle 44 Cards Forever: How Many Loops? | AMC 10 Counting"** (59) · thumb **"Count The Circles?"**
2. "Card 15 Only Visits 2 Spots: How Many Loops? | AMC 10 Counting" (62, too long) · "Where Do They Go?"
3. "The Perfect Shuffle Hides Loops: How Many? | AMC 10 Counting" (60) · "Riffle Into Rings?"
4. "44 Cards, One Riffle Rule: Count the Loops | AMC 10 Counting" (60) · "Every Card Returns?"
5. "Where Does Every Card Go? A 44-Card Shuffle | AMC 10 Counting" (61) · "Loop Hunt!"
#1 wins: number from the problem + the question in kid words, under 60; #3 is vaguer and has no number.
Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice"): hook "Count The Circles?" (96 px), figure = the deck splitting
into a green top half and violet bottom half zipping together, with a curved arrow from a card back into the deck.
No ring with coloured loops (would show the count), no answer, no choice row.
