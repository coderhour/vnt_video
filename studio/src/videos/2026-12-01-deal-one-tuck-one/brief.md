# Build brief: 2026-12-01-deal-one-tuck-one

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-973` (difficulty 5). Answer **6** (third
choice, index 2). Variant (8 cards, which card was fourth from the top?) answer **7**.
`narration.json` (46 lines, 13 scenes) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS,
and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860. App-first: `"mp4": "pending"`.

**No bank figure.** Visuals are a card pile (a vertical column of spots), a table row of landing slots, and a "deal / tuck"
animation. Every card is the same size, so there is no scale to leak. Nothing in this video is a length.

Bank prompt (verbatim on the question card): "Dan has 10 cards numbered 1 to 10 in a pile. He puts the top card on the
table, then moves the next top card to the bottom of the pile. He repeats these two moves until every card is on the table.
The cards reach the table in the order \(1, 2, 3, \ldots, 10\). Which card was second from the top of the pile at the start?"
Choices (in this order, chips A–E are fine here): 2, 3, 6, 8, 10.

Hook pattern: **real-world setup + question** (a person, no number pile-up): "Dan's cards land on the table in perfect
order. So how was his pile stacked?" No size claim, no method named, no choice ruled out.

## Global rules
- **Full question card AND the choice row on screen by ~8 s** (i.e. from the start of the `question` scene; the intro is one
  ~5 s line). Don't wait for question L6 to show the chips; L6 only highlights them as they're read.
- Never show 6 as the answer, a ✓ on the 6 chip, a green "6" on spot 2, or any card number on a pile spot before
  sol1-turns L5 ("Card six!"). In sol1-turns L2 only spots 1, 3, 5, 7, 9 get card numbers 1–5; spot 2 stays blank
  (a "?" is fine) through L4.
- Never show the starting pile (1, 6, 2, 10, …) before sol1-finish L3, except spot 2's card from sol1-turns L5 on.
- Never show the variant answer 7, or "turn 7", before variant-answer L6. The variant and try2 cards show only the variant
  question (no choices).
- Pre-pause scenes (intro, question, asked, try1): pile cards are face-down (no values). No deal/tuck simulation there.
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px. No chained equations. Use words "deal" / "tuck" / "turn" as labels, not symbols.
- Answer reveals (sol1-turns L5, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared visuals
**Pile (spots):** a vertical column of 10 cards, top card at the top. Card 220×56, pitch 64: x 180–400, spot k at
y = 150 + (k−1)·64 (spot 10 at y 726–782). Left of each card, a grey label "spot k" (k at 48 px, x ≈ 40–170).
Card back = pale purple `#7b61ff` 15 % fill with a darker border. In the solution scenes each card carries its spot number
as a purple tag on the card face ("2"), which MOVES WITH THE CARD when it is tucked; the grey "spot k" labels on the left
stay with the original positions only in sol1-spots L1–L2, then fade (once cards move, the tag on the card is the spot).
**Table:** a row of 10 landing slots on the right: slot t at x = 560 + (t−1)·130, width 110, y 300–450 (portrait
110×150), a small grey "turn t" label above each (t at 48 px). A card that lands flies into the next free slot and shows
its purple spot tag; under the slot a green card number appears = turn number (from sol1-turns on).
**Deal / tuck motion:** deal = top card flies right to the next table slot (~12 frames). Tuck = top card slides left,
down the side of the column and in at the bottom while the rest shift up one pitch (~12 frames). Step from state to state:
never show a card half in two places at a pause. A small "deal" / "tuck" word pill above the pile flashes on each move.
Variant: same layout with 8 spots (pitch 70, spot k at y = 170 + (k−1)·70) and 8 table slots.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: face-down pile of 10 on the left; the table row on the right with face-up cards 1, 2, 3, … 10 popping into
slots 1→10 in quick succession (they "land in perfect order") during the line. On "how was his pile stacked?" a "?" pill
appears beside the pile. Numbers: 1–10 on table cards (they are the given landing order, not the answer).

### question, 6 lines
At the start of L1 ("Hi, I'm Vantee.") the pile shrinks (scale 0.75) to the far left (x ≈ 40–260), and the full prompt
card (KaTeX for the numbers, 44–48 px text) appears at x 340–1860, y 60–560, with the five choice chips
`2  3  6  8  10` at y ≈ 640–740 — all up by ~7 s.
- L2: highlight "10 cards numbered 1 to 10".  L3: highlight "puts the top card on the table" and "moves the next top card
  to the bottom". L4: highlight "repeats these two moves". L5: highlight "1, 2, 3, …, 10". L6: highlight "second from the
  top", then pulse each chip as it is read: 2, 3, 6, 8, 10.

### asked, 2 lines
Right panel "What we know":
- L1: two rows: "Landing order: 1, 2, 3, …, 10 ✓ known" and "Starting order: ? ← wanted". Numbers: 1, 2, 3, 10.
- L2: row "deal one, tuck one, repeat"; in the pile (still face-down), spot 2 (the card right under the top) glows with a
  "second from the top" tag. No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-spots (chapter "Solution 1: follow the spots"), 4 lines
Full-size pile + empty table row.
- L1: card numbers are "forgotten": a faint "card #?" crossed out in grey, then the purple spot tags 1–10 write onto the
  cards top to bottom. No new numbers beyond the tags.
- L2: spot 1, spot 2 and spot 10 tags pulse as said. Numbers: 1, 2, 10.
- L3: animate deal (spot 1 → table slot 1), tuck (spot 2 → bottom), deal (spot 3 → slot 2), tuck (spot 4 → bottom),
  one move per phrase. Numbers: 1, 2, 3, 4.
- L4: continue the first trip at the same pace: deal 5, tuck 6, deal 7, tuck 8, deal 9, tuck 10. Pile now reads (top→
  bottom) 2, 4, 6, 8, 10; table slots 1–5 hold spots 1, 3, 5, 7, 9. Numbers: 5, 7, 9, 6, 8, 10.
  (No turn labels or card numbers yet beyond slot positions.)

### sol1-turns, 5 lines
- L1: the "turn t" labels light up over table slots 1–5 ONLY (slots 6–10 keep blank labels until their turn is said); on slot 3 an equation-free row "turn 3 → card 3", then a pill
  "turn number = card number". Numbers: 3.
- L2: green card numbers 1, 2, 3, 4, 5 appear under slots 1–5, and the same green numbers fly back onto spots 1, 3, 5, 7, 9
  in a small "starting pile" ghost column (right of the table row or under it, y ≈ 520–860: 10 small boxes labelled by
  spot, empty except these five). Numbers: 1, 3, 5, 7, 9 (spots), 1–5 (cards).
- L3: bracket/highlight the remaining pile 2, 4, 6, 8, 10; flash the last tuck (spot 10 at the bottom) and put a "top" arrow
  on spot 2. Numbers: 10, 2, 4, 6, 8.
- L4: "deal" pill flashes; spot 2 flies to table slot 6, whose label stays blank (no "6" anywhere yet);
  in the ghost column, spot 2's box shows a big "?". No new numbers (2 only).
- L5 (reveal, strong motion beat): slot 6 label "turn 6" and a green "6" appear under slot 6 and in spot 2's ghost box; the 6 chip in the choice row
  (small, top-right) turns green with a ✓. Chime at the END of the line. Numbers: 6.

### sol1-finish, 3 lines
Continue the animation from pile 4, 6, 8, 10 (after spot 2 dealt, spot 4 tucked).
- L1: tuck 4, deal 6 (slot 7, green 7), tuck 8, deal 10 (slot 8, green 8). Numbers: 4, 6, 7, 8, 10.
- L2: tuck 4, deal 8 (slot 9, green 9), deal 4 (slot 10, green 10). Numbers: 4, 8, 9, 10.
- L3: the ghost column fills in and grows to full size as the answer pile, read top to bottom as spoken:
  1, 6, 2, 10, 3, 7, 4, 9, 5, 8 (spot 2's 6 stays green). Numbers: those ten.

### sol2 (chapter "Solution 2: count the cards ahead"), 4 lines
A fresh face-down 10-pile with spot tags; only spot 2 is highlighted (purple glow).
- L1: a counter pill "cards before spot 2: 0". No new numbers beyond 2.
- L2: the odd spots 1, 3, 5, 7, 9 fade out of the pile one by one, counter ticks 1 → 5. Numbers: 5, 2.
- L3: row "10 is even → trip ends with a tuck"; spot 10 drops to the bottom, spot 2 rises to the top with a "next" arrow;
  green "card 6". Numbers: 10, 2, 6.
- L4: pill "When to use it: you need just one spot. Check how each trip ends!" No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its choice value; voiced card at full opacity, others dimmed.
- L1–L2 (2): mini pile in plain order 1–10 (face up), row "plain pile → card 2 second?". L2: deal it 3 moves — 1 lands,
  2 tucks, 3 lands second; mini table reads "1, 3" with a red ✗ next to the target "1, 2, 3". Numbers L1: 2, 1, 10.
  L2: 1, 2, 3.
- L3–L4 (3): same plain pile; the second landed card "3" circled red; L4: arrow from it back to spot 3 vs the asked
  spot 2 (green outline), labels "second landing ≠ second spot". Numbers L3: 3. L4: 3, (spot 2 shown, said "second").
- L5–L6 (10): spot 2 tag with "first tucked → last to land?" and a red "turn 10". L6: the real landing strip of spots
  1, 3, 5, 7, 9, 2, 6, 10, 8, 4 small, with spot 2 marked "6th" (green) and spot 4 marked "last" (red). Numbers L5: 10, 2.
  L6: 2, 6, 4 (the strip's other values are allowed as a small reference row already shown in sol1).
- L7–L8 (8): after the first trip, a red pile drawn in reverse 10, 8, 6, 4, 2 (top→bottom); L8: its deal gives spot 2 on
  "turn 8" (red), then the correct pile 2, 4, 6, 8, 10 (green) with spot 2 on top, and a little animation of a tuck going
  UNDER the previous tuck. Numbers L7: 8, 10, 6, 4, 2. L8: 2, 8.
(verify.py checks every trap story as spoken: plain pile lands 1, 3, …; reverse stacking puts spot 2 eighth.)

### variant (chapter "Your turn: eight cards"), 2 lines
8-card face-down pile (variant layout) + empty 8-slot table. L1: "8 cards" label, tags 1–8 off (face-down). L2: table
cards 1–8 pop in order; spot 4 glows "fourth from the top?". Numbers: 8, 1, 4. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Eight cards: the answer"), 6 lines
Variant pile with purple spot tags 1–8.
- L1: deal 1, tuck 2, deal 3, tuck 4, deal 5, tuck 6, deal 7 → slots 1–4 with green turns 1–4. Numbers: 1, 8, 3, 5, 7, 4.
- L2: tuck 8 (last move of the trip, flash it); pile reads 2, 4, 6, 8. Numbers: 8, 2, 4, 6.
- L3: deal 2 (slot 5, green 5), tuck 4, deal 6 (slot 6, green 6), tuck 8. Numbers: 2, 5, 4, 6, 8.
- L4: pile reads 4, 8; "top" arrow on spot 4; "next turn" pill (no number). Numbers: 4, 8.
- L5: spot 4 flies to slot 7, whose label stays blank; "?" on it. No new numbers. (Slot labels 5–6 appear on L3 as said; 7 only on L6.)
- L6: green "7" on slot 7 and a big "card 7" badge; chime at line end. Numbers: 7.

### recap (chapter "Recap"), 3 lines
- L1: card "Cards move around? Follow the SPOTS, not the numbers." No numbers.
- L2: card "The turn a spot lands = the number of its card." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy dealing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Stacked How?"**. Figure: the face-down pile (big, slightly fanned) with a bright
"?" on the second card, a curved arrow from the top card off to a table and another curling under the pile, and a small row
of face-up cards 1 2 3 landing. Never 6, no choice row, no starting pile.

### Title + thumb pairs (picked: 1)
1. `Deal One, Tuck One: Which Card Was 2nd? | AMC 8 Logic Puzzle` (60) / "Stacked How?"
2. `Dan's Cards Land 1 to 10: What Was 2nd? | AMC 8 Logic Puzzle` (60) / "Deal, Tuck, Repeat"
3. `Cards Land in Order: Find the Starting Pile | AMC 8 Puzzle` (58) / "Second Card = ?"
4. `Top Card Down, Next One Under: Who Was 2nd? | AMC 8 Logic` (57) / "Rebuild the Pile?"
5. `10 Cards Deal Out 1, 2, 3…: Which Was 2nd? | AMC 8 Logic Puzzle` (63, too long) / "Under the Top?"
Pick 1 over 2: "Deal one, tuck one" names the card trick people search for ("deal one card put one under puzzle")
and reads as a hook on its own in ~40 chars; 2 leans on a name the viewer doesn't know yet.
Query test: "AMC 8 card puzzle", "deal one card put one at the bottom puzzle", "AMC 8 logic puzzle cards": "card", "deal",
"logic puzzle" are in the title; "bottom", "pile" in description line 1.

## meta.json
Written at `videos/2026-12-01-deal-one-tuck-one/meta.json` (builder adds the chapter lines to the description after
`tts.py`).
