# Build brief: 2026-11-29-last-number-standing

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-871` (difficulty 5). Answer **5** (choice B,
index 1): the possible last numbers are 0, 2, 4, 6, 8. Variant (board 1 to 6) answer **3** (last numbers 1, 3, 5).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus a `captions` override map (lone "one"/"zero" as digits): if you reword
a line that has an override, update its key too. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. The visual is a **board**: a dark-green chalkboard panel (rounded, ~1100×420, centered,
y ≈ 140–560) holding number tiles. Nothing is measured, so there is no to-scale concern; just never order or size tiles so
that the count 5 is visible before sol1-max L3 (e.g. don't group the even tiles separately before then).

Bank prompt (verbatim on the question card): "The numbers \(1\) to \(8\) are written on a board. In each step, Omar erases
two numbers and writes their positive difference (or \(0\) if they are equal). He stops when one number is left. How many
different final numbers are possible?"
Choices (in this order, lettered A–E): 4, 5, 8, 9, 18.

Hook pattern: **open question / challenge** ("Trade two numbers for their difference, over and over. Which can end up
last?"). No size claim, no method named (no "odd/even", no "total"), no choice ruled out.

## Timing (hard)
The full question card AND the A–E choice row must be on screen by ~8 s (the intro line runs ~5 s): bring the prompt card
and the choice row in at the start of the `question` scene (on "Hi, I'm Vantee."), not when L4 is spoken. L4 only
highlights each chip as its value is said.

## Global rules
- Never show 5 as a count, a ✓ on the B chip, "5 candidates", or a "count = 5" anywhere before sol1-build L9 ("Five!").
  The five candidate tiles 0, 2, 4, 6, 8 appear on sol1-max L3, but no counter next to them.
- Pre-pause scenes (intro, question, asked, try1) must not show "even", "odd", "36", "total", "≤ 8", any candidate list,
  or any game played out.
- Never show the variant's answer 3, its candidate list 1, 3, 5, the total 21 or the word "odd" before variant-answer. The
  variant and try2 cards show only the variant board + question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Write "−" (minus) and "=" in rows; no "mod",
  no "≡", no "|a − b|" notation (say and show "positive difference" in words, or "8 − 7 = 1" rows).
- Answer reveals (sol1-build L9 "Five!", variant-answer L7 "Three!"): chime at the END of the line; each is its own line,
  the lead-in line before it shows nothing new but "…".
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- The sign-off is `<SignOff start={at(recap, 2, 0.1)} text="May your last number be even!" />`.

## Shared visual: the board + erase move
Tiles: rounded squares ~110 px, Nunito 64 px white digits on the chalkboard, laid out in one row (8 tiles fit). An **erase
move** animation (reused everywhere a step is spoken): the two tiles glow yellow, get wiped out with a chalk-eraser swipe
(fade + slight blur), and a new tile with their difference chalks in at the end of the row. Keep a small grey row under the
board listing the move as `8 − 7 = 1`. When a scene plays many moves, each spoken move = one erase move, timed to its words.
Every board must stay valid (no tile appears that wasn't written by a spoken move).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the board with tiles 1–8. On "Trade two numbers for their difference", two tiles glow yellow and an eraser hovers
over them (no new tile is written: it would add an unsaid number). On "Which can end up last?" all tiles dim and a big "?"
tile pulses in the middle of the board.

### question, 4 lines
Board shrinks to the top (scale 0.6, y ≈ 90–310). Full prompt card under it + choice row A 4 · B 5 · C 8 · D 9 · E 18
both appear on L1 ("Hi, I'm Vantee.").
- L2: highlight "1 to 8" and "erases two numbers and writes their positive difference". Numbers: 1, 8.
- L3: highlight "(or 0 if they are equal)" and "one number is left". Numbers: 0.
- L4: highlight "How many different final numbers"; each choice chip pulses as its value is said: 4, 5, 8, 9, 18.

### asked, 2 lines
Right panel "What we want" with two rows.
- L1: row "Not one answer: EVERY number that can be the last one". Show 3 empty "?" slots growing into a set bracket
  `{ ?, ?, … }` (no numbers).
- L2: a mini demo on a small board: two equal tiles shown as "?" "?" (same purple), wiped → a 0 tile chalks in, then a tag
  "0 stays in the game". Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-total (chapter "Solution 1: odd or even, then build"), 6 lines
Board (scale 0.8) at top with 1–8, a "TOTAL" counter box to its right.
- L1: a "What never changes?" pill. No numbers.
- L2: the tiles sum up into the counter: row `1 + 2 + … + 8 = 36`, counter shows 36. Numbers: 1, 2, 8, 36.
- L3: erase move on 7 and 3 → a 4 chalks in. Rows: `−7 − 3 = −10` then `+4`. Numbers: 7, 3, 10, 4.
- L4: counter 36 → 30; row `36 − 30 = 6 = 2 × 3`. Numbers: 30, 6, 3 (the 2 in "twice"; write "2 × 3" since "twice" is
  said).
- L5: general row `drop = 2 × (smaller number)` → tag "even" in green. Numbers: 2.
- L6: a parity badge on the counter "EVEN" that stays lit; then a fast-forward (board collapses to one "?" tile, counter
  = that tile) and the row "last number = total → even". No new numbers.

### sol1-max, 3 lines
- L1: a words-only row "a difference is never bigger than the larger number" (no sample pair: it would add unsaid
  numbers). No numbers.
- L2: a ceiling line at "8" over the board: "nothing passes 8". Numbers: 8.
- L3: a number line 0–8; the odd numbers 1, 3, 5, 7 fade out grey/struck (they're ruled out by the even rule, so the strike
  is right), leaving green-outlined candidates 0, 2, 4, 6, 8, each with a "?" (can he make it?). No count. Numbers: 0, 2, 4,
  6, 8.

### sol1-build, 9 lines
Candidate strip 0 2 4 6 8 small at the top (each gets a green ✓ when built). Board below with 1–8.
- L1: four erase moves, one per spoken pair: 2−1, 4−3, 6−5, 8−7 → board 1 1 1 1. Numbers: 2, 1, 4, 3, 6, 5, 8, 7.
- L2: 1−1=0 twice, then 0−0=0. ✓ on candidate 0. Numbers: 1, 0.
- L3: reset board to 1–8; lift the 6 tile out to a "target" spot to the left (purple outline). Numbers: 6, 0.
- L4: the rest (1, 2, 3, 4, 5, 7, 8) on the board; erase moves 3−2, 5−4, 8−7 → three new 1s. Numbers: 1, 2, 3, 4, 5, 7, 8.
- L5: a ring around the original 1 tile ("already there") + the three new 1s → four 1s collapse to 0 (fast replay of
  L2's moves). Numbers: 3, 1, 4, 0.
- L6: target 6 slides back: row `6 − 0 = 6`, ✓ on candidate 6. Numbers: 6, 0.
- L7: three mini boards side by side, one each for targets 2, 4, 8, showing just the neighbor pairs left after taking the
  target out: target 2 → (3,4) (5,6) (7,8); target 4 → (2,3) (5,6) (7,8); target 8 → (2,3) (4,5) (6,7), plus the lone 1.
  ✓ on candidates 2, 4, 8. Numbers: 2, 4, 8 (the pair digits come from the board 1–8 already shown).
- L8: all five candidates glow green. Nothing new.
- L9: big "5" + the B chip in the choice row turns green with a ✓ (strong motion beat, chime at line end). Numbers: 5.

### sol2 (chapter "Solution 2: plus and minus signs"), 5 lines
- L1: a pill "Every step is a subtraction". No numbers.
- L2: the row `±1 ±2 ±3 ±4 ±5 ±6 ±7 ±8` with each ± chip flickering. Numbers: 1, 2, 3, 8 (4–7 in the row are the spoken
  "up to").
- L3: all ± turn +: `= 36`; then the +5 flips to −5 (card flip) and the total shows `36 − 10` with a tag "10 = 2 × 5".
  Numbers: 36, 5, 10, 2. Don't print 26 (not said).
- L4: several random flips in a row, each with an "even jump" tag; a big "EVEN" badge. No new numbers.
- L5: "When to use it" pill: "only + and −  → check odd or even". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card is full opacity, the others dimmed.
- L1 (A, 4): card `2, 4, 6, 8 → 4` with 0 missing; then a green 0 tile drops in tagged "made from 4 ones". Strike the
  "4" result. Numbers: 4, 2, 6, 8, 0.
- L2 (C, 8 and D, 9): card C `1 … 8 → 8`, card D `0 … 8 → 9`. Numbers: 8, 1, 9, 0.
- L3: on both cards, the odd tiles (1, 3, 5, 7) go red and are struck; tag "never left: odd". Then strike both counts.
  Numbers: 7 (others are already on the cards).
- L4 (E, 18): card `36 ÷ 2 = 18` (the halving the line describes), then the 0–8 number line under it with a bracket "every
  result lives here"; strike 18. Numbers: 18, 36, 0, 8.

### variant (chapter "Your turn: one to six"), 2 lines
A fresh board with tiles 1–6, label "Same game". L2: "How many different final numbers?" card. Numbers: 1, 6. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "One to six: the answer"), 7 lines
- L1: total counter `1 + 2 + … + 6 = 21`, badge "ODD". Numbers: 1, 2, 6, 21.
- L2: number line 0–6 with ceiling at 6; even numbers 0, 2, 4, 6 fade/struck; candidates 1, 3, 5 with "?". Numbers: 6, 1,
  3, 5.
- L3: board 1–6: erase moves 6−1=5, 3−2=1, 5−4=1, then 1−1=0 and a final `5 − 0 = 5`; ✓ on candidate 5. Numbers: 5, 6, 1,
  3, 2, 4. (Careful: after 6−1 the board has two 5s; the move "5 − 4" uses the ORIGINAL 5, leaving the new 5.)
- L4: board 1–6: 6−3=3, 5−4=1, 2−1=1, 1−1=0, `3 − 0 = 3`; ✓ on candidate 3. Numbers: 3, 6, 5, 4, 2, 1.
- L5: board 1–6: 2−1, 4−3, 6−5 → three 1s; 1−1=0; 1−0=1; ✓ on candidate 1. Numbers: 1, 3, 0.
- L6: the three candidates glow green. Nothing new.
- L7: big "3" with a green badge "3 final numbers" (chime at line end). Numbers: 3.

### recap (chapter "Recap"), 3 lines
- L1: card "Find what never changes: here, the total never switches between odd and even." No numbers.
- L2: card "Add a size limit → build every candidate." No numbers.
- L3: `<SignOff start={at(recap, 2, 0.1)} text="May your last number be even!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Last One Standing?"**. Figure: the chalkboard with tiles 1–8, two tiles glowing
with an eraser over them, and one big "?" tile. Never 5, never 0 2 4 6 8 together, no choice row, no "even".

## Titles (title + thumb hook)
1. `Erase 2, Write the Difference: What's Left? | AMC 8 Parity` (58) + "Last One Standing?" ← picked
2. `Erase Two, Write the Difference: What's Left? | AMC 8 Parity` (60) + "Last One Standing?"
3. `Numbers 1 to 8, Erase 2 at a Time: Last Number? | AMC 8 Parity` (62, too long) + "Which Survives?"
4. `Omar's Difference Game: Which Number Survives? | AMC 8 Parity` (61, too long) + "Last Tile?"
5. `1 to 8, Keep Subtracting: What Can Be Left? | AMC 8 Parity` (58) + "Only One Left?"
Picked 1 over 5: "erase … write the difference" is the exact wording kids search for this classic puzzle type, and it
states the rule in the title itself; 5 is vaguer ("keep subtracting").
Query test: "AMC 8 parity problem", "erase two numbers write their difference", "numbers on a board last number" →
"parity", "erase", "difference", "board", "last number" all in the title or first description lines.
