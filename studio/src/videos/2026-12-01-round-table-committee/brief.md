# Build brief: 2026-12-01-round-table-committee

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-304` (difficulty 5). Answer **25** (second
choice, B, index 1). Variant (9 seats round a table, committee of 3, no two neighbors) answer **30**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides that turn "seat one" into "seat 1". Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Ten people sit evenly spaced around a round table. A committee of \(4\) is
chosen so that no two committee members sit next to each other. How many committees are possible?"
Choices (in this order): A 15, B 25, C 35, D 50, E 210. (Narration never says a choice letter; chips may carry A–E.)

Hook pattern: **real-world setup** (a person: "Imani picks four people at this table, and no two may sit side by side.").
No size claim, no method, no choice ruled out. Intro is ONE line, figure on screen from frame 0.

## Global rules
- Full question card AND the five-chip choice row on screen by ~8 s (they enter with question L1 "Hi, I'm Vantee.").
- Never show 25, a ✓ on the 25 chip, "10 + 15" as a sum result, or "100 ÷ 4" before sol1-total L2. sol1-total L1 shows
  `10 + 15 =` with the result box EMPTY; 25 appears only on L2.
- Never show the variant's answer 30, "10 + 20", or its case counts before variant-answer. The variant and try2 cards show
  only the variant table (9 seats) and question text, no choices.
- Pre-pause scenes (intro, question, asked, try1) show no gaps, no case split, no "row", no counts.
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, one idea per row, longest row ends before x ≈ 1880. Fractions with `\dfrac` (never `\tfrac`).
  Write "five choose three" only as words on a row label if needed; prefer the spoken form `\dfrac{5 \times 4}{2} = 10`.
- Never chain equations (`5×4/2=10+15=25` is banned); one equation per row.
- Answer reveals (sol1-total L2, sol2 L7, variant-answer L6): chime at the END of the line; strong motion beat only on sol1-total L2.
- Trap cards use error red `#ef4343`; picked seats in primary `#0cc281`; blocked seats (neighbors of a picked seat) grey
  with a small ✕; empty seats white with grey outline; gaps in secondary `#7b61ff`.

## Shared visual: the round table
A circle table (radius 230, fill pale wood/neutral `#f3efe8`, outline `#c9bfae`) with **10 seat discs** (radius 44) evenly
spaced on a ring of radius 330 around it, numbered 1–10 clockwise, seat 1 at the top (angle −90°). Seat k center:
`(cx + 330·cos(−90° + 36°·(k−1)), cy + 330·sin(−90° + 36°·(k−1)))`. Full size: center (960, 470). Mini (scale 0.55) in
solution scenes: top-left at center (330, 330). No lengths, so no to-scale issue; evenly spaced is exactly what the
question says. Seat numbers inside the discs at ≥ 40 px (they are labels, not math; still keep ≥ 40).
Variant table: same build with **9 seats** (40° apart), seat 1 at top.

Shared visual 2: **the straight row** — seats as squares (96 px, 16 px gap) in a horizontal line, each labelled with its
seat number from the circle. Empty seats = white squares; gaps = purple vertical slots (`#7b61ff`, 24 px wide, rounded)
between and at both ends of the empty seats.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the round table, full size, centered; 10 seat discs (numbers visible), a name tag "Imani" at the side and a
"pick 4" chip. On "no two may sit side by side": seats 4 and 5 flash green together, then a red ✕ appears between them
(rule demo only; no valid committee is shown). Numbers on screen: 4 (a small "pick 4" chip). No choices yet.

### question, 4 lines
Table shrinks to the left (center (480, 450), scale 0.75); prompt card on the right (x 900–1860).
- L1 ("Hi, I'm Vantee."): prompt card + choice row (15, 25, 35, 50, 210) appear together, by ~8 s.
- L2: highlight "Ten people … evenly spaced around a round table" and "committee of 4". Numbers: 10, 4.
- L3: highlight "no two committee members sit next to each other" and "How many committees". No numbers.
- L4: the five chips pulse one by one as read: 15, 25, 35, 50, 210.

### asked, 2 lines
Table big again (center (760, 470)), right panel "What we know".
- L1: row "Pick 4 of the 10 seats"; row "Picked seats can't touch". Numbers: 4, 10.
- L2: the arc between seat 10 and seat 1 lights up (purple) with the tag "neighbors too!" and the row "A circle: seat 10
  and seat 1 touch". Numbers: 10, 1.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-split (chapter "Solution 1: break the circle open"), 2 lines
- L1: table center stage; seat 1 gets a big spotlight ring. Numbers: 1.
- L2: two case cards appear below/right: "Case 1: seat 1 picked" (green) and "Case 2: seat 1 empty" (grey). A small note
  "no overlap". Numbers: 1, 2 (the case labels).

### sol1-case-in, 2 lines
Mini table top-left. Case 1 card highlighted.
- L1: seat 1 turns green; seats 2 and 10 go grey with ✕ ("off limits"). Numbers: 1, 2, 10.
- L2: the remaining seats 3–9 peel off the circle and slide into a straight row of 7 squares (labelled 3 … 9) across the
  stage (x ≈ 420–1500, y ≈ 560). Row label "row of 7, pick 3". Numbers: 3, 9, 7.

### sol1-gaps, 4 lines
Work on that row of 7 (re-laid as the gap picture).
- L1: title "pick 3 from a row of 7, none touching". Numbers: 3, 7.
- L2: the row collapses to just **4 white empty-seat squares**, then 5 purple gap slots appear one at a time (two ends
  first, then three between). Labels "4 empty", "5 gaps". Numbers: 4, 5, 3 (the "three in between" count can be a small tag).
- L3: three green member discs drop into three different gaps (pick gaps 1, 3, 5 for the demo); then they slide apart
  showing no two are adjacent. No new numbers.
- L4: row `choose 3 of 5 = leave 2 out`; then row `\dfrac{5 \times 4}{2} = 10`; Case 1 card gets the badge "10".
  Numbers: 3, 5, 2, 4, 10.

### sol1-case-out, 4 lines
Mini table: seat 1 white with "empty" tag. Case 2 card highlighted.
- L1: seats 2–10 slide out into a straight row of 9 (labelled 2 … 10). Numbers: 1, 2, 10, 9.
- L2: on the mini table, seat 1 sits between 2 and 10 (bracket "1 between"); in the row, seats 2 and 10 are at opposite
  ends. Numbers: 2, 10, 1.
- L3: row `9 seats − 4 members = 5 empty`; the row collapses to 5 empty squares, 6 gap slots appear. Numbers: 9, 4, 5, 6.
- L4: row `choose 4 of 6 = leave 2 out`; row `\dfrac{6 \times 5}{2} = 15`; Case 2 badge "15". Numbers: 4, 6, 2, 5, 15.

### sol1-total, 2 lines
- L1: both case cards side by side with badges 10 and 15; row `10 + 15 =` with an empty result box. Numbers: 10, 15.
- L2: the box fills with **25**; the 25 chip in the choice row turns green with ✓ (strong motion beat), chime at line end.
  Numbers: 25.

### sol2 (chapter "Solution 2: pick a leader"), 8 lines
Full table again (center (620, 470)), right panel for rows.
- L1: one member gets a gold crown "leader"; a faint ring sweeps all 10 seats. Row "leader: 10 seats". Numbers: 10.
- L2: a clockwise arrow from the leader; around the table (drawn as a circular strip) the other 3 members and 4 purple gap
  arcs appear; row "6 empty seats → 4 gaps, each ≥ 1". Numbers: 6, 4, 1.
- L3: one empty seat drops into each gap (4 seats). Two extra empty seats float above. Show "both in one gap": 4 small
  pictures (gap 1, 2, 3 or 4 gets both) and the tally "4 ways". Numbers: 2, 4.
- L4: "different gaps": 6 small pictures (gap pairs 12, 13, 14, 23, 24, 34) and "6 ways"; row `4 + 6 = 10`. Numbers: 6, 10.
- L5: row `10 × 10 = 100` ("committees with a leader"). Numbers: 10, 100.
- L6: one committee shown 4 times, the crown on a different member each time; row `100 ÷ 4 =` with empty box.
  Numbers: 4, 100.
- L7: box fills **25**, green ("again!"). Chime at line end. Numbers: 25.
- L8: pill "When to use it: every seat looks the same (round table)". No numbers.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed.
- L1 (15): Case 1 card struck red ("dropped!") beside the Case 2 badge `15`; then the Case 1 badge `10` returns green
  ("counts too"). Numbers: 15, 1, 10.
- L2 (35): row `10 + 10 + 15 = 35` with the two 10s in red ("seat 1 case twice"); strike the row (trap sum, strike is right).
  Numbers: 35, 1, 10, 15.
- L3 (35, second story): a straight row of 10 seats (1 … 10) with its two ends marked "don't touch" in red, vs. the table
  where they do; tag "this row gives 35" (verify.py: a row of 10, pick 4, no two touching = 35). Numbers: 10.
- L4 (50): row `100 ÷ 2 = 50`, struck; then a committee with 4 crowns "4 leaders". Numbers: 50, 100, 2, 4.
- L5 (210): table with any 4 seats lit including neighbors (seats 1, 2, 5, 6) red ✕; tag "any 4 of 10 = 210".
  Numbers: 210, 4, 10.

### variant (chapter "Your turn: nine seats"), 2 lines
Variant table (9 seats) big, center. L1: seats appear, "9 people". L2: chip "pick 3, no two next to each other" and
"How many ways?". Numbers: 9, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Nine seats: the answer"), 6 lines
Mini 9-seat table top-left; rows to the right.
- L1: seat 1 green, seats 2 and 9 grey ✕; seats 3–8 slide into a row of 6. Numbers: 1, 2, 9, 6.
- L2: row collapses to 4 empty squares, 5 gap slots; row `\dfrac{5 \times 4}{2} = 10`; Case 1 badge "10".
  Numbers: 2, 4, 5, 10.
- L3: seat 1 empty; seats 2–9 slide into a row of 8. Numbers: 1, 2, 9, 8.
- L4: row `8 − 3 = 5 empty`, 6 gap slots; row `\dfrac{6 \times 5 \times 4}{6} = 20`; Case 2 badge "20".
  Numbers: 3, 5, 6, 4, 20.
- L5: row `10 + 20 =` with empty box. Numbers: 10, 20.
- L6: box fills **30**, green "30 committees". Chime at line end. Numbers: 30.

### recap (chapter "Recap"), 3 lines
- L1: card "Break the circle open at one seat: picked, or not?" with a mini table, one seat spotlighted. No numbers.
- L2: card "Count each row: line up the empty seats, drop members into the gaps" with a tiny gap picture. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you around the table!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Nobody Side by Side!"** (no title words repeated). Figure: the 10-seat round
table, big, with seat numbers, two adjacent seats glowing green and a red ✕ between them, and a "pick 4" badge.
Never 25, no choice row, no gap picture.

## Title options (title + thumb hook)
1. `Pick 4 of 10 at a Round Table, No Neighbors | AMC 8 Counting` (60) + "Nobody Side by Side!"  ← picked
2. `Round Table Committee: No Two Side by Side | AMC 8 Counting` (59) + "Who Can't Sit Close?"
3. `10 Seats, 4 Picks, No Neighbors: How Many? | AMC 8 Counting` (59) + "Keep Them Apart!"
4. `No Two Neighbors on This Committee? | AMC 8 Counting` (52) + "10 Seats, 4 Picks"
5. `Round Table, 4 Members, No Two Touching | AMC 8 Counting` (56) + "How Many Teams?"
Why 1: the numbers 4 and 10 plus "round table" and "no neighbors" are exactly what a parent or kid searches
("round table no two adjacent", "AMC 8 round table counting"); #2 lacks the numbers.

## meta.json
Written at `videos/2026-12-01-round-table-committee/meta.json` (builder adds chapters to the description).
