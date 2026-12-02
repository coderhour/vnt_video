# Build brief: 2026-12-01-twelve-wide-squares

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-335` (difficulty 5). Answer **4** (choice D,
index 3): lengths 16, 20, 30, 48. Variant (10 cm wide, more than 10 long, exactly 4 squares) answer **2** (lengths 25, 40).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with overrides in `captions` (shapes read "2 by 1", "Option 1/2"). Line
numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down).
Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A rectangle is \(12\) cm wide and more than \(12\) cm long, with
whole-number sides. Zoe cuts off the largest square she can, then the largest square she can from what is left, and so
on, until the last piece is a square. She gets exactly \(4\) squares. How many lengths are possible?"
Choices (in this order, lettered A–E): 1, 2, 3, 4, 6.

Hook pattern: **real-world setup** ("Zoe snips the biggest square off, again and again. How long was the rectangle?").
Not trap-first: the tempting wrong choices (3 and 6) sit right next to the answer. No size claim, no method named.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s**: both appear on question L1 ("Hi, I'm Vantee."); the
  choices are read aloud on question L4.
- Never show the count 4 as an answer, a ✓ on choice D, or any of 16 / 20 / 30 / 48 before the pause. Before sol1 the
  rectangle is never shown fully cut into squares.
- Lengths appear one by one, exactly when spoken: 48 on sol1-four-three L1, 30 on sol1-two L2, 16 on sol1-one L2, 20 on
  sol1-one L5. The ✓ on choice D and a green "4 lengths" first appear on sol1-answer L2 (chime at the END of that line).
  sol1-answer L1 (lead-in) shows the four lengths but no count.
- Never show the variant's answer 2 (as a count), 25 or 40 before variant-answer L3; the count "2" / ✓ only on
  variant-answer L5 (chime at END). The variant and try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`12 + 4 = 16` is one row; `8 + 4 = 12` another). Fractions, if any, with `\dfrac` (never `\tfrac`). Shapes are written
  `5 × 3` on screen.
- Trap cards use error red `#ef4343`; correct values success `#21c45d`; squares cut in round 1 (side 12) primary
  `#0cc281` fill at ~35 % opacity, smaller squares secondary `#7b61ff` at ~30 %, each with a solid darker outline. Never
  stack semi-transparent squares on top of each other: squares tile, they never overlap.
- Choices are referred to as "Choice E, six" etc.: use the choice chips (letter + value).

## The figure: pre-pause, OFF scale
Intro → try1: one rectangle outline, **630 px wide × 300 px tall** (verify.py: with the 300 px side labelled 12 it reads
as a length of about 25, at least 4.8 away from every valid length; 25 itself gives 14 squares). Right side labelled `12`
(48 px), bottom side labelled `?` (purple `#7b61ff`, italic). Inside: only ONE dashed cut line 300 px from the left edge,
with the left 300×300 square lightly tinted green and a small scissors icon on the dashed line (the first 12-square is
true for every valid length). No other cuts, no grid. Intro: centered (x 645–1275, y 300–600). Question scene: scale
0.6, move to top-right (x ≈ 1300–1680, y ≈ 120–300) so the prompt card (left, x 120–1220) and the choice row (y ≈ 700)
fit.

## Solution figures (after the pause): to scale, 14 px per cm
Shared helper `Strip({L, squares, x, y})`: draws an L × 12 rectangle (14 px/cm, so 12 cm = 168 px tall) and the greedy
squares in cutting order (12-squares left to right; the leftover strip's squares stacked top to bottom inside the strip).
Square sides get a small number label (≥ 48 px only when the square is ≥ 56 px; for the 4-squares, put the "4" label
just outside, to the right). Cut squares appear one by one (sliding scissors line), never all at once.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the off-scale figure above. A scissors icon snips along the dashed line on "snips" and the tinted square nudges
left 12 px and back. A "?" pulses on "How long". Numbers on screen: 12 only.

### question, 4 lines
L1: figure shrinks to top-right; the full prompt card (KaTeX, ≥ 48 px) and the A–E choice row (1, 2, 3, 4, 6) appear
together. L2–L3: highlight "12 cm wide", "more than 12 cm long", "whole-number sides", then "largest square … until the
last piece is a square" on the card as they're read. L4: highlight "exactly 4 squares"; the choice chips pulse in turn as
read.

### asked, 1 line
Three goal chips under the figure: `width = 12`, `length > 12` (the ">" in red, bold), `exactly 4 squares`.

### try1 (pause), 1 line, hold 5
Countdown 5; question card + figure + choices stay visible (dimmed slightly).

### sol1-setup (chapter "Solution 1: count the big squares first"), 2 lines
L1: a long generic strip outline (not to any valid length, e.g. 700 × 168 px, no length label) with two green 12-squares
sliding off the left and a leftover strip labelled "less than 12" in words. Numbers: 12. L2: four case cards in a column
on the right: "4 squares of 12", "3 …", "2 …", "1 …" (numbers 4, 3, 2, 1).
### sol1-four-three, 3 lines
L1: case card "4" active; `Strip(48)` with four green 12-squares, label `48` under it (green). Numbers 4, 12, 48.
L2: case "3": three 12-squares and nothing left → a "3 squares" red tag (only 3, not 4). L3: the same three plus a
leftover strip (drawn ~5 cm wide, no number on it, hatched) with a red tag `+ 2 or more` and "too many" ✗ on case card 3.
### sol1-two, 2 lines
L1: `Strip` 24 cm of green squares + a leftover strip (12 tall, width unknown, label "?"). L2: the strip snaps to 6 wide,
splits into two purple 6×6 squares stacked (top/bottom), labels 6, 6; row `12 + 12 + 6 = 30`; `30` green. Numbers: 2, 6,
12, 30.
### sol1-one, 5 lines
L1: one green 12-square + a leftover strip (narrower than 12, "?" width). Numbers 12, 3.
L2 (Option 1): strip becomes 4 wide with three 4×4 squares stacked; row `12 + 4 = 16`; `16` green. Numbers 3, 4, 12, 16.
L3 (Option 2): second copy of the case to the right: strip w wide, a big square on top, the bottom part split into two
equal small squares side by side; brace along the big square's top edge spanning both small squares' widths: "big =
2 small".
L4: vertical brace on the strip's right edge: big + small = 12 → row `3 small = 12`, then `small = 4`, `big = 8` (each its
own row). Numbers 3, 12, 4, 8.
L5: row `12 + 8 = 20`; `20` green.
### sol1-answer, 2 lines
L1: all four to-scale strips in a column (16, 20, 30, 48, labelled in green, cut into their squares: 12,4,4,4 /
12,8,4,4 / 12,12,6,6 / 12,12,12,12). No count yet. L2: a big green "4 lengths" badge + ✓ on choice D; chime at END.

### sol2 (chapter "Solution 2: build it backwards"), 10 lines
Unit squares 48 px (tiny squares, no cm). A left-to-right tree: column 1 (x ≈ 200) `1 × 1` then `2 × 1`; column 2
(x ≈ 620) `3 × 2` (top) and `3 × 1` (bottom); column 3 (x ≈ 1150–1800) the four shapes `5 × 3`, `5 × 2`, `4 × 3`,
`4 × 1` in a 2 × 2 grid. Arrows between columns. Each newly glued square flashes primary green, then settles to grey
outline; older squares stay faint grey fill. Glue on the LONG side = arrow labelled "long side"; on the SHORT side
"short side".
- L1: a 1×1 square appears (labelled "last piece"); a "rewind" icon. L2: numbers 1. "same size" label.
- L3: a second 1×1 square glues on → `2 × 1`. Text chip: "new square = a whole side". Numbers 2, 1.
- L4: `2 × 1` → `3 × 2` (square of 2 glued on the long side) and `3 × 1` (square of 1 on the short side).
- L5: `3 × 2` → `5 × 3`, `5 × 2`. L6: `3 × 1` → `4 × 3`, `4 × 1`; label "4 squares each" over column 3.
- L7: stretch: `5 × 3` grows smoothly to `20 × 12` (row `5 × 3 → 20 × 12`). Numbers 12, 5, 3, 20. No "× 4" scale tags
  (not spoken).
- L8: `5 × 2 → 30 × 12`, `4 × 3 → 16 × 12`, `4 × 1 → 48 × 12`. Numbers 5, 2, 30, 12, 4, 3, 16, 1, 48.
- L9: short sides 3, 2, 3, 1 each get a green ✓ "goes into 12".
- L10: "Pick it when: only a few squares" card; the tree's columns pulse left to right (shapes double each step). No new numbers.

### traps (chapter "Common traps"), 6 lines
Four red trap cards in turn, each with its choice chip.
- L1: chip E (6) red; text "forgot: length > 12". L2: two small figures: a 12 × 3 rectangle (long side 12, four 3-squares)
  and a 12 × 9 rectangle (one 9-square + three 3-squares); red stamp "length < 12" on both. Numbers 12, 3, 4, 9.
- L3: chip C (3); text "leftover strip always equal squares". L4: the 20 strip with its squares coloured by size (12 green,
  8 purple, 4s orange-ish — use `#f59e0b`), tag "3 sizes". Numbers 20, 3, 12, 8, 2, 4.
- L5: chip B (2); the four lengths with 16, 20 lit and 30, 48 greyed, red "missed".
- L6: chip A (1); the four lengths with only 48 lit.

### variant (chapter "Your turn: ten centimeters wide"), 2 lines
Off-scale rectangle **600 × 190 px**, right side labelled `10`, bottom `?` (verify.py: reads ≈ 31.6, ≥ 6 from 25 and 40).
Variant question card (no choices): "A rectangle is 10 cm wide and more than 10 cm long, with whole-number sides. Cut the
largest squares the same way and get exactly 4 squares. How many lengths are possible?"
### try2 (pause), 1 line, hold 5
### variant-answer (chapter "Ten wide: the answer"), 5 lines
L1: the four unit shapes from sol2 (small). L2: short sides 2 and 1 get ✓ "goes into 10"; both 3s get red ✗. L3: `5 × 2 →
25 × 10`, `4 × 1 → 40 × 10` (green). L4: no new number. L5: big "2" badge, chime at END.

### recap (chapter "Recap"), 3 lines
L1: card "Biggest-square cuts come in rounds of equal squares → count the rounds" with the 20 strip (rounds: 12 | 8 |
4, 4). L2: card "Or glue backwards from the last square, then stretch" with the mini tree. L3: `<SignOff>` with text
**"Snip some squares, and count them up. Until next time!"** (spoken line: "Snip some squares from scrap paper tonight,
and count them up. Until next time!").

## Thumbnail (`Thumb`, lib/Thumb.tsx `ThumbFrame`)
Chip "AMC 8 Practice"; hook **"Snip, Snip, Snip…"** (96 px; shares no word with the title); figure: the off-scale
630 × 300 rectangle (big), "12" on the short side, a purple "?" on the long side, the one dashed first cut with scissors.
No answer, no lengths, no choices.

## Title / thumb pairs (picked: 1)
1. "12 Wide, Exactly 4 Squares: How Long? | AMC 8 Number Theory" (59) / "Snip, Snip, Snip…" ← picked: numbers from the
   problem lead, fits 60; beats 4 (61 chars, cut off).
2. "Biggest Square, 4 Cuts: How Long? | AMC 8 Number Theory" / "12 cm Wide…" (wrong: it's 3 cuts, 4 squares)
3. "Cut 4 Biggest Squares: How Many Lengths? | AMC 8 Number Theory" (62) / "Keep Cutting?"
4. "12-Wide Rectangle, 4 Squares: How Long? | AMC 8 Number Theory" (61) / "Snip Till Square?"
5. "Biggest Squares From a 12-Wide Rectangle | AMC 8 Number Theory" (62) / "How Many Lengths?"
