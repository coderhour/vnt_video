# Build brief: 2026-11-30-five-couples-split

AMC 10-style explainer, question `amc_practice_amc10_counting_template:c2-021` (difficulty 5, counting). Answer **544**
(choice C, index 2). Variant (six couples) answer **6040**. App-first: `meta.json` has `"mp4": "pending"` (no full render).
`narration.json` (59 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920x1080 frame (y down). Stage above y ~ 860.

Bank prompt (verbatim on the question card): "Five married couples are at a party. The ten people are split into 5 pairs,
with each person in exactly one pair. In how many ways can this be done so that no pair is a married couple?"
Choices (in order): A 420, B 540, C 544, D 545, E 570.

Hook pattern: **surprise** (assigned): "Pair up five couples at random. More often than not, EVERY couple gets split up!"
True: 544/945 ~ 0.576 > 1/2 (asserted in verify.py). Do NOT show 544, 945 or any fraction in the intro.

Title: "5 Couples, 5 Pairs, No Spouses Together | AMC 10 Counting" (57 chars).
Thumb hook: **"Think It's 420?"** ("420" in red `#ef4343`). Shares no word with the title.
Title/thumb pairs considered:
1. "5 Couples, 5 Pairs, No Spouses Together | AMC 10 Counting" / "Think It's 420?"  <- chosen
2. "Split Up Every Couple: How Many Ways? | AMC 10 Counting" / "No Spouse Pairs?"
3. "Think It's 420? Pairing 5 Couples | AMC 10 Counting" / "Split Them All"
4. "The Fake Couple Trick | AMC 10 Inclusion-Exclusion" / "5 Couples, 0 Spouses"
5. "Ten People, Five Pairs, No Couples | AMC 10 Counting Problem" / "Spouses Apart?"
Why #1: numbers from the problem lead, "couples / pairs / spouses" match parent searches ("married couples pairs counting",
"AMC 10 inclusion exclusion"), and the trap thumb (420 = stopping after one step) adds a second promise without repeating
words. #3 put the trap in the title and left the thumb weaker. Inclusion-exclusion is in description line 3.

## Global rules
- Full question card AND choice row on screen by ~8 s: bring both in on question L1 ("Hi, I'm Vantee."). L4 only pulses
  each chip as it is read.
- Before the try1 pause card, show no number other than the prompt's (5, 10) and the five choice chips. No 945.
- Never show 544, a check on chip C, or the final ledger row before sol1-end L4. In sol2, the table's "5 couples" cell
  stays "?" until sol2-build L4. The variant/try2 cards show only the variant question (no choices, no 6040);
  6040 first appears on variant-answer L2.
- The running total legitimately passes through 420, 570, 540, 545 during sol1 (that IS the method). Show each one only on
  the line that says it.
- Shown == said: the numbers listed per line are the only NEW numbers on that line.
- Answer reveals (sol1-end L4, sol2-build L4, variant-answer L2 and L5): chime at the END of the line.
- Colors: green `#21c45d` = allowed / correct, red `#ef4343` = a married pair / traps. Couple colors (never red/green):
  couple 1 (Mia, Max) teal `#0cc281`, couple 2 (Zoe, Sam) purple `#7b61ff`, couple 3 amber `#f59e0b`, couple 4 blue
  `#3b82f6`, couple 5 pink `#ec4899`.

## Shared visual: the party
Ten person chips, circles r = 44, one column per couple: wife on top (filled in the couple color, white initial or name),
husband below (white fill, 6 px ring in the couple color). A short solid bar in the couple color joins each married pair
(the "couple bond"). Only Mia, Max, Zoe, Sam get names (from sol2-small on); others show no text.
- Full-stage layout (intro, question left half scaled 0.7, try1): columns x = 560, 760, 960, 1160, 1360; wives y = 330,
  husbands y = 470.
- Solution layout (left panel): columns x = 140, 280, 420, 560, 700; wives y = 300, husbands y = 440. Right panel x 860–1880.
A "pairing" = a thick (8 px) grey `#9ca3af` curved link (quadratic bezier, bowing ~40 px) between two chips. A link
between a married couple turns red with a small red "x". When a step "forces" a couple together, draw that couple's
link in the couple color with a lock icon.
Pairing links must never go through a third chip: for links between two wives (or two husbands) in non-adjacent columns,
bow them above the top row (or below the bottom row).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the party (full-stage). Grey pairing links pop in one at a time (seeded), forming a random pairing with no married
pair, e.g. links {W1-H2, W2-W4 (bowed above), H1-W3, H3-W5, H4-H5 (bowed below)}; each couple bond glows then shows a
"split" crack. Top-right badge: "every couple split?" No numbers except 5 (on "five couples").

### question, 4 lines
Party shrinks to the left (scale 0.7, centered x ~ 430, y ~ 400); prompt card on the right (x 860–1880) + choice row
under it (A 420, B 540, C 544, D 545, E 570), both in on L1.
- L2: highlight "Five married couples" and "split into 5 pairs". Numbers: 5, 10, 5.
- L3: highlight "exactly one pair" and "no pair is a married couple".
- L4: pulse each choice chip as read.

### asked, 2 lines
Right panel rows: L1 "10 people -> 5 pairs", sub-label "order of the pairs doesn't matter" (show two pair-lists that are the
same pairs in a different order with an "=" between). Numbers: 10, 5.
L2: one married link drawn red with a big "x" and the rule card "no one with their own spouse".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-total (chapter "Solution 1: take away, add back"), 5 lines
Left: the 10 chips laid out as ONE row (x = 120 + 75k, k = 0..9, y = 360, r = 30, couple colors kept) — "line everyone up".
- L1: header "All pairings (no rule)".
- L2: first chip gets a pointer; the 9 others glow one after another; counter "9". Numbers: 9.
- L3: a link snaps first chip to one partner (both drop below the row as a pair); the next unpaired chip gets the pointer;
  the 7 remaining glow; counter "7". Numbers: 7.
- L4: continue, each step stepping chip to chip (no tweening through unpaired states): 5, 3, 1. Right panel row
  `9 \times 7 \times 5 \times 3 \times 1 = 945`. Numbers: 5, 3, 1, 9, 7, 5, 3, 1, 945.
- L5: small reference table on the right (stays for all of sol1, top-right corner, 48 px):
  "8 people: 7x5x3x1 = 105", "6 people: 5x3x1 = 15", "4 people: 3x1 = 3", "2 people: 1". Rows appear as said.

### sol1-one, 5 lines
Back to the solution layout (columns). Right panel: the **ledger** (stays to the end of sol1 and comes back in traps):
rows at x 900, y = 160, 260, 360, 460, 560, 660; each row "sign  count x rest = term" then a running total box at x ~ 1640.
- L1: ledger row 0 "All: 945". Running total 945.
- L2: couple 1's link drawn in its color with a lock; the other 8 chips get a grey box "105 ways". Numbers: 8, 105.
- L3: the lock steps couple 1 -> 2 -> 3 -> 4 -> 5 (one at a time, "x5" counter). Ledger row 1 "- 5 x 105 = 525". Numbers: 5, 105, 525.
- L4: running total box -> 420. Numbers: 945, 525, 420.
- L5: show a pairing with couples 1 AND 2 both locked; two red "-1" tags pop, one from couple 1's count, one from couple 2's.
  Label "taken away twice". Numbers: 2 ("TWO").

### sol1-two, 6 lines
- L1: the same pairing; a green "+1" tag. Label "add back once".
- L2: two couples locked; mini-grid of the 10 ways to choose 2 of 5 couples, as a `\dfrac{5 \times 4}{2} = 10` row. The other 6
  chips boxed "15 ways". Numbers: 5, 4, 2, 10, 6, 15.
- L3: ledger row 2 "+ 10 x 15 = 150"; running total -> 570. Numbers: 10, 15, 150, 570.
- L4: a pairing with couples 1, 2, 3 locked; three red "-1" tags (one per couple), then three green "+1" tags (one per
  pair of those couples: 1&2, 1&3, 2&3). Tally "-3 + 3 = 0 taken away". Numbers: 3, 3.
- L5: tally text "still counted, so remove it"; then show "choose 3 = leave out 2": 3 couples locked, 2 unlocked couples
  glow, "10 ways". Numbers: 3, 2, 10.
- L6: ledger row 3 "- 10 x 3 = 30"; running total -> 540. Numbers: 4, 3, 10, 3, 30, 540.

### sol1-end, 4 lines
- L1: ledger sign column glows "-, +, -, +" alternating. Ledger row 4 "+ 5 x 1 = 5". Numbers: 4, 5, 2, 1.
- L2: running total -> 545. Numbers: 5, 545.
- L3: all five couples locked on the party (each link in its couple color); ledger row 5 "- 1 x 1 = 1". Numbers: 5, 1.
- L4: running total -> **544**, big green answer badge, chip C checked. Chime at END of line.

### sol2-small (chapter "Solution 2: the fake couple trick"), 4 lines
Right panel: a table, columns "couples | Mia's choices | ways", rows 1..5 (row 5 ways = "?"), filled as said.
- L1: the party shrinks into "smaller parties" thumbnails (1, 2, 3 couples).
- L2: one couple (Mia, Max); their link is red (married). Table row 1: ways 0. Numbers: 0.
- L3: two couples (Mia, Max; Zoe, Sam). Mia's two options (Zoe, Sam) glow. Table row 2: choices 2. Numbers: 2.
- L4: show both pairings side by side: {Mia-Zoe, Max-Sam}, {Mia-Sam, Max-Zoe}, both all grey links. Table row 2: ways 2. Numbers: 2.

### sol2-step, 6 lines
Left panel: the full 5-couple party with names on couple 1 (Mia, Max) and couple 2 (Zoe, Sam).
- L1: Max gets a red "x" (can't pair); the other 8 chips glow; counter "8". Numbers: 5, 8.
- L2: grey link Mia-Sam. Max and Zoe glow (left alone). 
- L3: case 1 panel: link Max-Zoe; a box around couples 3, 4, 5 labelled "3-couple count". Numbers: 3.
- L4: case 2 panel: Max and Zoe get a DASHED bond (half teal, half purple) and a "fake couple" tag.
- L5: box around couples 3, 4, 5 + the fake couple, labelled "4-couple count"; badges "3 real + 1 fake". Numbers: 4, 3, 1.
- L6: formula row: "ways(5) = 8 x [ways(3) + ways(4)]". Numbers: 8, 3, 4. (No 8, 60, 544 values yet.)

### sol2-build, 5 lines
Formula row stays, plus the general form under it in words: "ways = Mia's choices x (one size smaller + two smaller)".
- L1: table row 3: choices 4, ways `4 x (2 + 0) = 8`. Numbers: 3, 4, 4, 2, 0, 8.
- L2: table row 4: choices 6, ways `6 x (8 + 2) = 60`. Numbers: 4, 6, 6, 8, 2, 60.
- L3: table row 5: choices 8, `8 x (60 + 8) =` ?. Numbers: 5, 8, 60, 8.
- L4: row 5 -> **544** green. Chime at end.
- L5: tag "big numbers, or the next size too" next to the table.

### traps (chapter "Common traps"), 5 lines
Ledger from sol1 back on the right half (rows 0–5 with running totals 945, 420, 570, 540, 545, 544). Choice chips pin
to their running totals.
- L1: each running total box glows in turn.
- L2: chip A (420) pinned to row 1's total, red; the rows below it fade. Numbers: 420.
- L3: chip E (570) pinned to row 2's total, red. Numbers: 570.
- L4: chip B (540) pinned to row 3's total, red; rows 4–5 marked "skipped". Numbers: 540, 2.
- L5: chip D (545) pinned to row 4's total, red; row 5 ("- 1", all five couples locked thumbnail) flashes. Numbers: 545, 5.
  Chip C (544) stays green on row 5.

### variant (chapter "Your turn: six couples"), 2 lines
Party of six couples (columns x = 460, 660, 860, 1060, 1260, 1460; y 330 / 470; sixth couple slate `#64748b`).
Card: "6 married couples, 12 people, 6 pairs. How many ways with no married pair?" Numbers: 6, 12, 6.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card still visible.

### variant-answer (chapter "Six couples: the answer"), 5 lines
- L1: the sol2 table returns with a new row 6: choices 10. Numbers: 6, 10.
- L2: row 6: `10 x (544 + 60) = 6040` green. Numbers: 10, 544, 60, 6040. Chime at end.
- L3: ledger-style check on the right: `11 x 9 x 7 x 5 x 3 x 1 = 10395`. Numbers: 11, 9, 7, 5, 3, 1, 10395.
- L4: rows "- 6 x 945", "+ 15 x 105", "- 20 x 15" (label: choose 1, 2, 3 of the 6 couples). Numbers: 6, 945, 15, 105, 20, 15.
- L5: rows "+ 15 x 3", "- 6", "+ 1", total **6040** green, "= same!" tag. Numbers: 15, 3, 6, 1, 6040. Chime at end.

### recap (chapter "Recap"), 3 lines
- L1: card "Count all -> take away -> add back -> take away ... (signs flip)".
- L2: card "Fake couple: one big party = two smaller ones", with the dashed fake bond icon.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 10 Practice". Hook "Think It's 420?" at 96 px, "420" red. Figure: the 10-chip party (5 couple columns, couple
bonds), big, with 5 grey pairing links all between different couples, plus one married couple's bond crossed by a red "x".
No 544, no choices, no captions.
