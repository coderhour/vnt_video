# Build brief: 2026-12-28-four-kids-four-adults-gaps

Question `amc_practice_amc10_counting_template:c1-105` (AMC 10, level 5). Answer **C = 14,976** (index 2; 26 patterns x 4! x 4! = 26 x 576).
Variant (4 adults, 3 kids) answer **3,168** (22 x 24 x 6).
Parent: `2026-11-15-kids-next-to-adults` (3 adults, 3 kids, 6 seats, answer 360). `narration.json` (58 lines) and `verify.py` are the contract.
Lines are 0-indexed (L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, badge "AMC 10-style · Level 5", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure. Keep the `captions` overrides.

Prompt (verbatim): "Four different adults and four different kids stand in a row. Every kid must stand next to at least one adult. How many rows are possible?"
Choices: A \(2880\), B \(11520\), C \(14976\), D \(17280\), E \(25920\).

## What differs from the parent (don't copy leftovers)
- 4 adults, 4 kids, **8 spots, 5 gaps** (three middle gaps, not two). People STAND in a row: no seats, no cinema row, no seat numbers.
- Say "kids", never "children". The big number is 576 per pattern, not 36.
- Solution 2 is new: sort by pairs (5 + 18 + 3). The parent's "broken patterns" count is not used.
- All four trap stories are new, and so is the variant (three kids).

## Not on screen too early
- Intro: `40,320` or `more than 40,000` is fine; no pattern count and no choice value.
- Gap slots and caps: not before sol1-gaps L2 / L3 / L5. 26 not before sol1-count L8 (running badges 3, 6, 7, 7, 6 as spoken).
- 576 not before sol1-fill L3. 14,976 as the answer, or green on C, not before the END of sol1-fill L4 (show `26 x 576 = ?` first).
- sol2: 26 not before L6. Variant: 22 not before variant-answer L2, 3,168 not before the end of L4.

## Visual vocabulary
- **Adult** = tall silhouette, primary green `#0cc281`, letter A. **Kid** = shorter, violet `#7b61ff`, letter K (never C: C is an answer letter).
- **Row of 8 spots**: soft floor marks 150 wide, 24 apart, left edges x = 276 + 174i (i = 0..7), ends at x = 1644, y ~ 420.
- **Touch link** = short green arc kid to adult. **Stuck kid** = red `#ef4343` ring + small red cross.
- **Gaps diagram** (y 330-480), symmetric about x = 960:

  | piece | left end | A1 | middle 1 | A2 | middle 2 | A3 | middle 3 | A4 | right end |
  |---|---|---|---|---|---|---|---|---|---|
  | centre x | 179 | 333 | 542 | 751 | 960 | 1169 | 1378 | 1587 | 1741 |
  | width | 150 | 110 | 260 | 110 | 260 | 110 | 260 | 110 | 150 |

  Slots are dashed boxes; cap tags under them: `<= 1`, `<= 2`, `<= 2`, `<= 2`, `<= 1`. Middle slots fit two kid tokens side by side.
- **Pattern chip**: 8 squares of 44, 6 apart = 394 wide, white letters 34 px (labels, not maths). For 7 people: 344 wide.

## Scenes
- **intro** (<= 8 s): frame 0 already shows the 8 people in a row, `A K K K A A K A` (the middle K of the three is stuck). L0 people shuffle through orders
  (hop, land, hop), tag `more than 40,000 ways`. L1 stop on that order, the stuck kid gets the red ring; chip `How many keep the rule?`.
- **question**: the card goes up at the START of L0 (full prompt, x 120-1800, top half), row small under it. L1 marks `Four different adults`, `four different kids`.
  L2 marks `next to at least one adult`, `How many rows`. L3 choice row, each chip lights as read.
- **asked**: L0 three mini rows `A K`, `K A`, `A K A` with links, "left, right or both". L1 a kid at the left end of a row: nothing on the outside, the one neighbor turns green.
  L2 two kids in a full row swap (arc past each other; give tokens different hair or initials), tag `new row!`.
- **try1**: card + choices + countdown.
- **sol1-gaps**: L0 "Step 1: the pattern", 8 blank spots turn into A / K. L1 tag "Step 2: the real people" greyed. L2 four adults land, then 5 dashed slots draw in: ends, then middles.
  L3 two kids drop in the LEFT end slot, outer kid red ring, they leave, both end caps `<= 1`. L4 two kids in middle 1, a green link each, tick.
  L5 a third kid squeezes in, the center one goes red, leaves; all three middle caps `<= 2`.
- **sol1-count**: diagram shrinks to the top (scale 0.6, y 120-280). Four columns, left x = 82, 536, 990, 1444 (394 wide), headers y ~ 300, chips from y 340 with pitch 60 (7 rows end at y 744), badge under each column (y ~ 770).
  Build a chip only when it is spoken; play the matching kids in the diagram.
  - L0 four kids wait; headers `no ends`, `left end`, `right end`, `both ends`.
  - L1 no ends, two pairs: `AKKAKKAA`, `AKKAAKKA`, `AAKKAKKA`; badge 3. L2 one pair, two singles: `AKKAKAKA`, `AKAKKAKA`, `AKAKAKKA`; badge 6.
  - L3 left end, one in each middle: `KAKAKAKA`; badge 1. L4 pair and single: `KAKKAKAA`, `KAKKAAKA`, `KAKAKKAA`, `KAAKKAKA`, `KAKAAKKA`, `KAAKAKKA`; tag `3 x 2 = 6`, badge 7.
  - L5 right end = the left column mirrored (flip each chip): `AKAKAKAK`, `AAKAKKAK`, `AKAAKKAK`, `AAKKAKAK`, `AKAKKAAK`, `AKKAAKAK`, `AKKAKAAK`; badge 7.
  - L6 both ends, together: `KAKKAAAK`, `KAAKKAAK`, `KAAAKKAK`; badge 3. L7 apart: `KAKAKAAK`, `KAKAAKAK`, `KAAKAKAK`; badge 6.
  - L8 bottom row `6 + 7 + 7 + 6 = 26` (y ~ 830; shrink the list a little if it is tight).
- **sol1-fill**: L0 chip `KAKAKAKA` grows into the 8-spot row. L1 real adults fill the A spots, factors light one by one: `4 x 3 x 2 x 1 = 24` (4 choices for the first spot, then 3, 2, 1).
  L2 kids the same, `4 x 3 x 2 x 1 = 24`. L3 `24 x 24 = 576` "for each pattern". L4 `26 x 576 = ?`, then `= 14,976`, C green.
- **sol2**: gaps diagram at the top, three rows below: `no pairs`, `one pair`, `two pairs`. L0 a pair of kids in one slot, label "pair = two kids in one gap".
  L1 one kid in each of four slots; the empty slot slides through all five places; `5`. L2 a pair steps through middle 1, 2, 3; end slots greyed for the pair; `3 choices`.
  L3 pair fixed in middle 1, two singles step through the 6 choices of two of the other four slots; `(4 x 3) / 2 = 6`, note "same two gaps in either order = one choice, so divide by 2".
  L4 `3 x 6 = 18`. L5 two pairs in 1+2, 1+3, 2+3; `3`. L6 `5 + 18 + 3 = 26`, then `26 x 576 = 14,976` (already revealed, no new number). L7 card "many gaps -> sort by pairs".
- **traps**: choice row on top, the trap's chip lights red. L0-L1 A: the five no-pair chips `AKAKAKAK`, `KAAKAKAK`, `KAKAAKAK`, `KAKAKAAK`, `KAKAKAKA`; `5 x 576 = 2,880`; then `A K K A` with two green links and a tick.
  L2-L3 B: the four column badges with `both ends` crossed out; `6 + 7 + 7 = 20`, `20 x 576 = 11,520`. L4-L5 D: a pair in any of 5 slots, the end pair ringed red; `5 x 6 = 30`, `30 x 576 = 17,280`; small note "rows with no pair or two pairs are missing too".
  L6-L7 E: all five caps read `<= 2`; no pair, one pair, two pairs: `5 + 30 + 10 = 45`, `45 x 576 = 25,920`; end pair `K K A`, outer kid red. L8 habit card: 1 pattern, 2 check the rule, 3 people.
- **variant** (chapter "Your turn: three kids"): card "Four different adults and three different kids stand in a row. Every kid must stand next to at least one adult. How many rows are possible?" No choices. L0 marks `three`. **try2**: that card + countdown.
- **variant-answer**: L0 five slots with caps, kids step through three of five slots; `(5 x 4 x 3) / (3 x 2 x 1) = 60 / 6 = 10`. L1 pair in a middle slot (3), last kid in any of the other four; `3 x 4 = 12`. L2 `10 + 12 = 22`.
  L3 `24` for the adults, `3 x 2 x 1 = 6` for the kids. L4 `22 x 24 x 6 = 22 x 144 = ?`, then `3,168`. (Seven spots in a full row here, not eight.)
- **recap**: L0 gaps diagram with caps. L1 `patterns x adults x kids`. L2 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Traps in one line each (what you'd get if...)
A 2,880: no two kids together, 5 patterns · B 11,520: forgot a kid on both ends, 20 patterns · D 17,280: only one-pair rows, pair allowed at an end, 30 · E 25,920: every gap holds up to two, 45.

## Thumb
Chip "AMC 10 Practice", hook **"Who Gets Stuck?"** ("Stuck?" red). Figure: the row `A K K K A A K A`, big, no red ring, no links, no gap slots, no numbers.
Title: "4 Kids, 4 Adults: How Many Safe Rows? | AMC 10 Counting" (no shared key word).

## As built (Composition.tsx)
Scenes follow the plan above with these differences: the question card and choices enter in the intro's silent tail; question, both pauses and the variant show the adults and kids in two labelled
groups (A / K legend) instead of blank spots; sol1-count shows the newest pattern in the diagram; badges 3 then 6 (no ends, both ends) replace each other; a stuck kid gets a red frame with a cross;
trap D steps the pair through the middle gaps, then the ends (outer kid framed); the variant answer has row labels and a "divide by 6" note; the recap reads "patterns x adult orders x kid orders".
