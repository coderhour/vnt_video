# Build brief: 2026-12-01-round-table-hats

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-696` (difficulty 5). Answer **66** (choice C,
index 2). Variant (4 seats, 4 hat colors, round table, no neighbors match) answer **84**.
`narration.json` (48 lines, `caption_digits` on, plus a `captions` map that writes "seat 1" etc. as digits) and `verify.py`
are the contract: don't change maths or meaning (reword only for TTS, and list every reworded line). Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Six seats around a round table are numbered \(1\) to \(6\). Each person wears
a red, blue or green hat, and no two people in neighboring seats wear the same color. How many ways can the hats be chosen?"
Choices (in this order, lettered A–E): A 48, B 64, C 66, D 96, E 729.

Hook pattern: **real-world setup + guess** ("At Mateo's round table, neighbors never share a hat color. Guess the count!").
Trap-first was assigned but rejected: the bank's tempting trap 96 (and 64) sits right next to 66 in the choice row.
The hook makes no size claim and names no method.

## Timing rule
The full question card AND the choice row must be on screen by ~8 s: the prompt card appears during question L1
("Hi, I'm Vantee."), the choice row slides in on question L4 at the latest (ideally already visible, highlighted value by
value as spoken).

## Global rules
- Never show 66, a ✓ on choice C, "24 + 36 + 6", or any case total before sol1-total L2. 96 / 30 / the "glue" picture do not
  appear before sol2.
- Never show the variant's answer 84, or 36 / 48 as variant numbers, before variant-answer L5–L6. variant and try2 cards
  show only the variant question (4-seat table + "4 colors"), no choices.
- Pre-pause scenes (intro, question, asked, try1): no case split, no "row", no 3 × 2⁵, no counts other than the choices.
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (each `a − b = c` on its own row). Use `2^5` as KaTeX `2^{5}`. No `\tfrac`.
- Answer reveals (sol1-total L2, sol2-chain L5, variant-answer L6): chime at the END of the line; strong motion beat only on
  sol1-total L2.
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`.

## Shared visual: the round table
No bank SVG. Draw a round table (pale wood/grey disc) with six seat circles evenly around it, seat 1 at the top, numbered
clockwise. Each seat = a circle r ≈ 58 px with its seat number (≥ 48 px) inside or just outside; a hat color fills the
circle (or a hat glyph on it) when chosen. No lengths, so nothing to scale-check; keep the six seats exactly evenly spaced.
- Big table (intro/question/asked): center (560, 470), table radius 170, seats at radius 280, seat k at angle
  −90° + 60°·(k−1): seat 1 (560,190), 2 (802,330), 3 (802,610), 4 (560,750), 5 (318,610), 6 (318,330).
- Small table (solution scenes, left side): center (420, 470), table radius 120, seats radius 210, seat circles r 48:
  1 (420,260), 2 (602,365), 3 (602,575), 4 (420,680), 5 (238,575), 6 (238,365). Right half (x 820–1880) for equation rows.
- Hat colors: red `#f2555a`, blue `#4a7cf6`, green `#2fb36b` (keep these hat hues distinct from the trap red / success
  green UI accents: use them only as fills of hats/seats). Empty seat = white with grey outline. "?" seat = dashed outline.
- Neighbor link: a short thick arc/segment between adjacent seats; the 6–1 link is the one to emphasize (pulse) whenever
  "seat six next to seat one" is said.
- Row strip (sol2): six seat circles in a line, r 52, x = 560 + 150·(k−1) for k = 1..6 (560…1310), y = 300, seat numbers
  under them.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big table, six seats wearing a sample valid coloring (seat 1..6: red, blue, green, red, blue, green), each
neighbor link glowing softly; a "Guess the count!" pill fades in on "Guess". Small "Mateo's table" label above the table.
No numbers spoken (the coloring example has no numbers).

### question, 4 lines
Table moves left/shrinks to the big-table coordinates; prompt card on the right (x 960–1860) from L1.
- L2: highlight "Six seats … numbered 1 to 6"; seat numbers 1–6 pop on the seats. Numbers: 6, 1.
- L3: highlight "red, blue or green" (three color dots) and "no two … neighboring seats … same color". Numbers: 2.
- L4: choice row under the card, lettered: A 48, B 64, C 66, D 96, E 729 (each pulses as spoken). Numbers: 48, 64, 66, 96, 729.

### asked, 2 lines
"What we know" panel.
- L1: row "each seat: 1 of 3 colors" and "touching seats must differ" (red ≠ between two neighbor seats). Numbers: 3.
- L2: the 6–1 link pulses; tag "seat 6 touches seat 1 too!". Numbers: 6, 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-split (chapter "Solution 1: odd seats first"), 2 lines
Small table left.
- L1: seats 1, 3, 5 get a purple `#7b61ff` ring; dashed lines between them show they don't touch. Numbers: 1, 3, 5.
- L2: seats 2, 4, 6 get a teal ring; each one gets a small bracket to its two odd neighbors as said: 2 ↔ (1,3), 4 ↔ (3,5),
  6 ↔ (5,1). Numbers: 2, 1, 3, 4, 5, 6.

### sol1-same, 3 lines
- L1: odd seats all red; row "Case 1: all the same → 3 ways" (show red/blue/green mini triples). Numbers: 1, 3.
- L2: each even seat shows two small color dots (the two other colors) as its options. Numbers: 2.
- L3: row `3 × 2 × 2 × 2 = 24`. Numbers: 3, 2, 24.

### sol1-two, 4 lines
- L1: odd seats red, red, blue (seat 1 red, 3 red, 5 blue); row "Case 2: exactly 2 colors". Numbers: 2.
- L2: three rows built as said: "repeated color: 3", "other color: 2", "which odd seat: 3", then `3 × 2 × 3 = 18`.
  Numbers: 3, 2, 18.
- L3: seat 2 (between red 1 and red 3) shows two options; seats 4 and 6 (between red and blue) show one option (green).
  Numbers: 2.
- L4: row `18 × 2 = 36`. Numbers: 18, 2, 36.

### sol1-three, 2 lines
- L1: odd seats red, blue, green; row `3 × 2 × 1 = 6`. Numbers: 3, 2, 1, 6.
- L2: each even seat gets its single forced color; tag "1 choice each → still 6". Numbers: 6.

### sol1-total, 2 lines
- L1: case summary column `24`, `36`, `6` with plus signs; the sum line stays empty ("= ?"). Numbers: 24, 36, 6.
- L2: row `24 + 36 + 6 = 66`; choice C chip (66) turns green with ✓ (strong beat, chime at line end). Numbers: 66.

### sol2-row (chapter "Solution 2: straighten the table"), 2 lines
- L1: the six seats slide off the circle into the row strip (seat 1 left … seat 6 right); the 6–1 link breaks (fades) with a
  small "not touching" tag. Numbers: 6, 1.
- L2: under the strip, choice counts appear seat by seat: 3, 2, 2, 2, 2, 2; row `3 × 2^{5} = 96`, tag "rows".
  Numbers: 3, 2, 5 (the exponent), 96.

### sol2-glue, 3 lines
- L1: example row with seat 1 and seat 6 both red, marked with a red "not allowed at the table" tag. Numbers: 6, 1.
- L2: seats 6 and 1 slide together and merge into one circle labelled "1 = 6"; the strip curls back into a 5-seat round
  table (pentagon positions around center (420,470), radius 200). Numbers: 6, 1, 5.
- L3: rule card: `table(6) = row(6) − table(5)`. Numbers: 6, 5.

### sol2-chain, 5 lines
A ladder on the right, one row per line:
- L1: tiny triangle table (3 seats, red/blue/green), label "table(3)"; row `3 × 2 × 1 = 6`. Numbers: 3, 2, 1, 6.
- L2: label "table(4)"; rows `row(4) = 24` and `24 − 6 = 18`. Numbers: 4, 24, 6, 18.
- L3: label "table(5)"; rows `row(5) = 48` and `48 − 18 = 30`. Numbers: 5, 48, 18, 30.
- L4: label "table(6)"; row `96 − 30 = ?` (no result yet). Numbers: 6, 96, 30.
- L5: the "?" becomes `66`, green; small chime. Numbers: 66.

### sol2-when, 1 line
"When to use it" pill: "big tables, odd number of seats". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (D, 96): the row strip with the 6–1 link missing; row `3 × 2^{5} = 96`; tag "seat 6 could match seat 1". Numbers: 96, 6, 1.
- L2 (E, 729): row `3^{6} = 729`, tag "no neighbor rule". Numbers: 729, 3, 6 (the exponent; "sixth" spoken).
- L3 (B, 64): row `2^{6} = 64`, six seats each tagged "2"; seat 1 tag in red ("really 3"). Numbers: 64, 2, 1.
- L4 (A, 48): row `3 × 2 × 2 × 2 × 2 × 1 = 48`, the last "× 1" in red with tag "seat 6: always 1?". Numbers: 48.
- L5: small table with seats 1 and 5 both red: seat 6 shows two options (blue, green) → strike the "× 1" factor (strike
  only that false assumption, not a true equation). Numbers: 6, 2, 1, 5.

### variant (chapter "Your turn: a variant"), 2 lines
Square-ish 4-seat round table (seats at top/right/bottom/left, numbered 1–4 clockwise), four color dots (red, blue,
green, yellow `#f5b82e`). L1: "4 seats, 4 colors". L2: "no neighbors match · how many ways?". Numbers: 4.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer, 6 lines
- L1: seats 1 and 3 both red; row "1 and 3 match: 4 ways"; seats 2 and 4 each show 3 option dots. Numbers: 1, 3, 4, 2.
- L2: row `4 × 3 × 3 = 36`. Numbers: 4, 3, 36.
- L3: seats 1 red, 3 blue; row `4 × 3 = 12`. Numbers: 1, 3, 4, 12.
- L4: seats 2 and 4 each show 2 option dots; row `12 × 2 × 2 = 48`. Numbers: 2, 4, 12, 48.
- L5: `36 + 48 = ?`. Numbers: 36, 48.
- L6: `36 + 48 = 84`, green badge "84 ways", chime at line end. Numbers: 84.

### recap (chapter "Recap"), 2 lines
- L1: card "Round table: first and last seats are neighbors too" + two method pills "odd seats first" / "row − matching ends".
  No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Hats off to you!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Red, Blue or Green?"**. Figure: the big round table, six seats with hats, some
colored and some "?" (e.g. seats 1 red, 2 blue, 3 "?", 4 green, 5 "?", 6 "?"), the 6–1 link glowing. Never 66, no choice
row, no case numbers.

## Title + thumb-hook candidates
1. "Round Table Hats: No Two Neighbors Match | AMC 8 Counting" + "Red, Blue or Green?" ← picked
2. "6 Seats, 3 Hat Colors, No Neighbors Match | AMC 8 Counting" + "Around the Table?"
3. "Mateo's Round Table: How Many Hat Choices? | AMC 8 Counting" + "No Matching Neighbors"
4. "Color 6 Seats Around a Table: How Many Ways? | AMC 8 Counting" + "Hats On!"
5. "Hats Around a Round Table: How Many Ways? | AMC 8 Counting" + "Neighbors Can't Match"
Pick 1: it carries the searched words ("round table", "neighbors", "hats") and the rule itself; 2 opens with the
overused "<number> <things>, <number> <things>" shape.

## meta.json
Written at `videos/2026-12-01-round-table-hats/meta.json` (builder appends chapter lines from tts.py to the description).
