# Builder brief: 2026-12-15-six-card-stop-game

Question `amc_practice_amc10_counting_template:c3-009` (AMC 10, level 5): six cards 1–6 shuffled face down; turn the top card,
keep it (score) or toss it and turn the next; same on card 2; card 3 must be kept. Best expected score?
Choices A 19/4, B 97/20, C 49/10, **D 197/40** (correct_index 3), E 201/40. Variant: five cards 1–5, same game → **17/4**
(and there you KEEP a first-card 4). `verify.py` asserts every number below. 59 lines.
App-first (`"mp4": "pending"`): build the scenes and stills, but do NOT render video.mp4.

Hook pattern: which is bigger / guess first ("Your first card is a four. Keep it, or toss it? Guess now!"), as assigned.
Sign-off: "Now go try the variant again without me!" → `<SignOff start={at('recap', 2, 0.1)} text="Now go try the variant again without me!" />`.

Duplicate check: `2026-12-01-stop-while-ahead` (coin flips, c2-040) is the same *family* (optimal stopping, work backwards) but a
different problem: here the cards are drawn without replacement, so the leftover deck changes every decision (the point of this video).
No sibling 2026-12-15 brief uses it.

Note: the bank's `explanation` writes "3 · 93/20" for first cards 1, 2, 3; the true values are 95/20, 94/20, 93/20 (sum 282/20).
The bank's final answer 197/40 is right; never copy that "3 · 93/20" row.

## Packaging
- Title (53 chars): **Your First Card Is a 4. Keep It? | AMC 10 Probability**
- Thumb hook: **"Stop Here?"** (no word shared with the title).
- Pairs considered:
  1. "Your First Card Is a 4. Keep It? | AMC 10 Probability" / "Stop Here?"  ← chosen
  2. "Draw a 4: Stop or Keep Going? | AMC 10 Probability" / "Toss It?"
  3. "Six Cards, Three Turns: When to Stop? | AMC 10 Probability" / "Keep the 4?"
  4. "6-Card Stop Game: Best Average? | AMC 10 Probability" / "4 or Gamble?"
  5. "Keep or Toss? The 6-Card Expected Value Game | AMC 10" / "Stop Here?" (search words get cut)
  Why #1 beat #2: it puts the exact decision the video turns on (a first-card 4) in kid words, matching the intro hook; #2's
  "Stop or Keep Going" is vaguer and "Toss It?" would say half the answer.
- Query test: "AMC 10 expected value cards", "optimal stopping card game", "expected score keep or discard" → title ("AMC 10
  Probability") + description lines 1 and 4 ("expected score", "expected value and optimal stopping", "cards").
- Description: the `CHAPTERS` line is a placeholder; replace it with the chapter list from `tts.py`.

### Thumb (`Thumb`, ThumbFrame, chip "AMC 10 Practice")
- Hook "Stop Here?" at 96 px (dark text, "?" in primary green). No answer, no "toss", no fractions, no choice row.
- Figure (right ~60%): one big face-up card "4" (white card, rounded corners, numeral ~260 px, slight −6° tilt), two face-down cards
  (purple `#7b61ff` backs with a light pattern) peeking behind it to the right (no labels on them).
  Optional small row of five more face-down cards at the bottom = the rest of the deck. Must read at 0.25 scale.

## Global rules (lines 1-based)
- The choice row (A–E) is on screen from `question` L6 onward where useful; never highlight D / show a green badge before `first-rest` L6.
- Never show 591 before `first-rest` L4, 89/20 before `first` L6, 82/20 before `first-rest` L1, 95/94/93 over 20 before `first-rest` L2.
- `intro` never shows KEEP or TOSS as the winner (both buttons neutral).
- Variant: 17/4 not before `variant-sol` L6, 255 not before L5, "KEEP the four" not before L4.
- Thumb never shows 197/40 or the keep/toss verdict.
- Cards: white cards with a big Nunito numeral (no suits, no pips), face-down = purple back. Tossed cards slide to a "tossed" pile
  and turn grey. Keep = green `#21c45d`, toss = red `#ef4343` outline, "left in the deck" = purple.
- All fractions in `\dfrac`, ≥ 48 px. Keep the stage above y ≈ 860.

## Scenes

### intro (chapter "The question")
- Frame 0: face-up card **4** big at center-left (center ≈ (620, 430), 260×360), two face-down cards to its right ((960, 430), (1180, 430)),
  three more face-down in a small stack behind. Two neutral buttons under the 4: "KEEP" and "TOSS". L1 "Guess now!" → buttons pulse.
- L2: cards slide aside to make room for the question card.

### question
- Left: question text card (wraps before x ≈ 1150). Right: six face-down cards in a row.
- L3: top card flips (show a **2**, not a 4), KEEP/TOSS chips appear; L4: second card turns, third card gets a small lock "must keep".
- L5: "best expected score = ?" highlighted. L6: choice row A–E (KaTeX `\dfrac`) at y ≈ 760, swept left to right.

### asked
- L1: chip "Expected score = average score over many, many games".
- L2: six cards face-up 1–6; one card (the 2) slides to a grey "tossed" pile: "gone for good". Deck now 5 cards.

### try1 — PauseCard `seconds={5}`, question + choices still visible.

### second (chapter "Work backwards")
Layout: left stage = three slots: "tossed: x" (red), "seen: y" (face-up), and four face-down "left" cards with a bracket
"3rd card is one of these". Right panel = KaTeX rows, one per line.
- L1: arrow "start at the end" from card 3 back to card 2.
- L2: slots appear with x and y letters.
- L3: rows `1+2+3+4+5+6 = 21` and `\text{left} = 21 - x - y`.
- L4: row `\text{keep } y \text{ if } y \ge \dfrac{21-x-y}{4}`. Then y-slot shows **4**.
- L5: x-slot shows 1 (label "best case"), the four left cards flip up 2, 3, 5, 6; row `2+3+5+6 = 16,\ \dfrac{16}{4} = 4`.
- L6: green ✓ "keep a 4 (4 ≥ 4)"; small "5, 6 ✓".
- L7: y-slot shows **3**, x-slot 6 ("worst case"), left cards 1, 2, 4, 5; row `1+2+4+5 = 12,\ \dfrac{12}{4} = 3`.
- L8: red ✓ "toss a 3 (3 ≤ 3)"; then the **rule card**: "2nd card: keep 4, 5, 6 · toss 1, 2, 3" (green/red chips).
  The rule card shrinks to the top-right corner and stays through `first` and `first-rest`.

### first
Tree, root = face-up first card **4** (the hook card) at left.
- L1: two branches: "keep → 4" and "toss → ?".
- L2: toss branch → five children 1, 2, 3, 5, 6, each labelled "1/5".
- L3: children 5 and 6 turn green (values 5, 6). Child 1 red; its leftovers 2, 3, 5, 6 appear beside it → `\dfrac{16}{4}`.
- L4: child 2 → leftovers 1, 3, 5, 6 → `\dfrac{15}{4}`; child 3 → leftovers 1, 2, 5, 6 → `\dfrac{14}{4}`.
- L5: row `\dfrac{1}{5}\left(6 + 5 + \dfrac{16}{4} + \dfrac{15}{4} + \dfrac{14}{4}\right)`.
- L6: `= \dfrac{89}{20}` vs keep `4 = \dfrac{80}{20}`; toss branch green, keep branch crossed out; hook callback: the 4 card stamped "TOSS".

### first-rest
Table, rows = first card 1..6; columns "keep now" | "go on (toss)" | "best"; best cell highlighted.
| first | keep | go on | best |
|---|---|---|---|
| 1 | 1 | 95/20 | 95/20 |
| 2 | 2 | 94/20 | 94/20 |
| 3 | 3 | 93/20 | 93/20 |
| 4 | 4 = 80/20 | 89/20 | 89/20 (already from `first`) |
| 5 | 5 = 100/20 | 82/20 | 100/20 |
| 6 | 6 = 120/20 | — | 120/20 |
- L1: row 5 go-on 82/20, keep wins (green on keep). L2: row 6 keep; rows 1–3 go-on values, toss wins.
- L3: label "each first card: 1/6"; row 6 best = 120/20. L4: row 5 best = 100/20; sum of best tops
  `120 + 100 + 89 + 95 + 94 + 93 = 591`. L5: `\dfrac{591}{20 \cdot 6} = \dfrac{591}{120}`.
- L6: `\dfrac{591 \div 3}{120 \div 3} = \dfrac{197}{40}`, answer badge **D**, chime at the END of the line.

### deals (chapter "Count all 120 games")
- L1–L2: counter `6 \times 5 \times 4 = 120` (a small branching sketch is enough), "all equally likely".
- Main visual: a 6×6 grid, rows = first card x (1..6), columns = second card y (1..6), diagonal cells blank. Each cell = total points
  of its 4 games. Cells where y is kept (y ≥ 4) are green and show `4y`; cells where y is tossed are purple and show the sum of the
  4 leftover cards `21 − x − y`. Kept first cards (rows 5, 6) are one merged bar.
- L3: row 6 bar "20 games × 6 = 120", row 5 bar "20 × 5 = 100". L4: row 4 side label "keep: 20 × 4 = 80".
- L5: row 4 cells y=5 → 20, y=6 → 24. L6: row 4 cells y=1 → 16 (2+3+5+6), y=2 → 15 (1+3+5+6), y=3 → 14 (1+2+5+6).
- L7: row 4 total **89** vs 80 (toss wins); a link arrow "89 = top of 89/20" to a ghost of the earlier fraction.
- L8: rows 1–3 fill: row 1 (y=2..6): 18, 17, 16, 20, 24 = 95; row 2 (y=1,3,4,5,6): 18, 16, 16, 20, 24 = 94;
  row 3 (y=1,2,4,5,6): 17, 16, 16, 20, 24 = 93. Grand total `120+100+89+95+94+93 = 591`.
- L9: `\dfrac{591}{120} = \dfrac{197}{40}` ✓ (green check, no new chime needed).

### traps (chapter "Common traps") — one red trap card per choice, sums on the card
- L1–L2 **B 97/20**: "keep a first-card 4": `591 - 89 + 80 = 582`, `\dfrac{582}{120} = \dfrac{97}{20}`.
- L3–L4 **C 49/10**: "toss a 2nd-card 4 too": row 1: 16 → 16 (0), row 2: 16 → 15 (−1), row 3: 16 → 14 (−2): −3 points;
  `\dfrac{588}{120} = \dfrac{49}{10}`.
- L5–L6 **A 19/4**: "forgot tossed cards are gone": every later card treated as `\dfrac{7}{2}` ("fresh deck") → predicts `\dfrac{19}{4}`.
  (verify.py `fresh_model`: second card kept if > 7/2, first card kept if 5 or 6.)
- L7 **E 201/40**: `\dfrac{201}{40} > \dfrac{197}{40}` = best plan → "impossible" stamp.

### variant (chapter "Your turn: a variant")
- Five cards 1–5 face down; question text; L2 first card flips to **4** with "keep?".

### try2 — PauseCard `seconds={5}`, variant still visible.

### variant-sol — same grid idea, 5×5 (12 games per first card, 3 per cell; cell = max(3y, 15 − x − y))
- L1: `5 \times 4 \times 3 = 60`, 12 per first card. L2: `1+\dots+5 = 15`, rule "keep y if it beats the average of the 3 left".
- L3: rows (toss vs keep): row 1: 12, 11, 12, 15 = **50** vs 12; row 2: 12, 10, 12, 15 = **49** vs 24; row 3: 11, 10, 12, 15 = **48** vs 36.
  (row 1 cells y=2,3,4,5; row 2 y=1,3,4,5; row 3 y=1,2,4,5.)
- L4: row 4: keep 12 × 4 = **48** vs toss: y=1 → 10, y=2 → 9, y=3 → 9 (keep the 3: 3·3 = 9 > 1+2+5 = 8), y=5 → 15 = **43**. KEEP (green).
- L5: row 5 keep 60. Total `50 + 49 + 48 + 48 + 60 = 255`. L6: `\dfrac{255}{60} = \dfrac{17}{4}` badge + chime.

### recap (chapter "Recap")
- L1: card "In a keep-or-toss game: work backwards from the last choice." L2: "Compare keep now vs average of going on · track the cards left."
- L3: SignOff (see top).
