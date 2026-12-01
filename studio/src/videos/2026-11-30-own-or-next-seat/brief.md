# Builder brief: 2026-11-30-own-or-next-seat

Question `amc_practice_amc10_counting_template:c2-014`. Answer **C, 80** (verify.py asserts it; variant: five guests -> 13).
57 narration lines. Hook pattern: surprise (as assigned): "Twelve banned guest-and-seat pairs at this table form one single loop" (true, asserted in verify.py).
Sign-off: "See you at the next one!" -> `<SignOff text="See you at the next one!" />` on recap L3.
Colors: primary #0cc281, secondary #7b61ff, error #ef4343 (banned / traps), success #21c45d. Stage above y ~ 860.

Only ONE kid-friendly route exists (inclusion-exclusion; casework by guest 1's seat is a 5x5 tree per case, too long).
So there is no "Solution 2" chapter: the solution is split into 3 chapters (Count all, remove the bad / The loop of banned
pairs / Counting the picks), and the picks are counted two ways (pick-then-divide for 1, 2, 6 links; domino trick for 3-5).

Chapters (each >= 10 s): The question (intro..try1) / Count all, remove the bad (sol-all, sol-force) / The loop of banned
pairs (loop) / Counting the picks (picks-small, picks-domino, sol-sum) / Common traps / Your turn: a variant (variant, try2,
variant-sol) / Recap.

## Shared figure A: the round table (intro, question, asked, thumb)
- Table: circle centre (560, 450), r = 170, fill #f4f4f4, stroke #333.
- Seats k = 1..6 at angle theta_k = -90 deg + 60 deg*(k-1) (clockwise on screen, seat 1 at top), radius 265:
  seat centres (560 + 265 cos theta, 450 + 265 sin theta): 1 (560,185), 2 (790,318), 3 (790,583), 4 (560,715), 5 (330,583), 6 (330,318).
  Seat = rounded square 90 px, number "1".."6" at 52 px.
- Place card for guest k on the table rim at radius 150 toward seat k, small white tag "G k" (52 px is too big here:
  use the seat number only in a purple tag, >= 48 px).
- A small curved clockwise arrow outside the ring between seat 1 and seat 2 labelled "clockwise".
- Banned marks: for guest k, red X on seat k and seat k+1 (6 -> 1), with a red arrow from place card k to seat k+1.

## Shared figure B: the loop (loop, picks, sol-sum, traps, variant, recap)
- 12 nodes on a circle, centre (520, 440), radius 300. Node i (i = 0..11) at angle -90 deg + 30 deg*i (clockwise).
  Node 2(k-1) = seat k (square, grey, label "S1".."S6"), node 2k-1 = guest k (circle, purple #7b61ff, label "G1".."G6").
  So going clockwise: S1, G1, S2, G2, S3, G3, S4, G4, S5, G5, S6, G6, back to S1. Labels 48 px, outside the ring.
- Link j joins node j and node j+1 (mod 12). Link 2(k-1) = (guest k, seat k) "own"; link 2k-1 = (guest k, seat k+1) "next".
  Link 11 = G6-S1 is the wrap-around link. Links drawn as thick red (#ef4343, 10 px) chords between neighbours (regular 12-gon,
  nothing misleading: no extra lines across the ring).
- A picked link = thick green #0cc281 (16 px). Right panel x from 1000 to 1860 for the maths.
- Variant uses the same figure with 10 nodes (S1 G1 ... S5 G5), angle step 36 deg.

## Scenes (line numbers 1-based inside the scene)
- **intro**: Figure A from frame 0 with all 6 guests' banned X marks faint. L1: the 12 banned pairs morph/draw into the
  loop (Figure B, small, at right, centre (1400, 440), r 260) one link at a time in ring order, closing with a pop at link 11.
  L2: the loop pulses; caption-only. Do not show any count.
- **question**: full question card (prompt in KaTeX, right side, figure A small at left) + choice row
  A 76, B 78, C 80, D 96, E 265 (highlight each on L5). L1 = shared name clip.
- **asked**: L1 on figure A: guest 1 card -> red X on seats 1 and 2; then guest 2 -> X on seats 2 and 3.
  L2 guest 6 -> X on seat 6 and seat 1, with the wrap arrow 6 -> 1 glowing. L3: chip "2 banned seats x 6 guests = 12 banned pairs".
  Highlight on the card: "own seat", "next seat clockwise", "seat 6 next to seat 1".
- **try1** pause: Countdown seconds={5}, question card + choices still visible.
- **sol-all**: L1 plan pill "Count all - remove the bad". L2 Tex "6 \\times 5 \\times 4 \\times 3 \\times 2 \\times 1 = 720", box
  "all seatings: 720" stays top-right. L3 one example seating on figure A that uses 2 banned pairs (e.g. guest 1 in seat 1 AND
  guest 3 in seat 4, the rest anywhere legal-looking), both red, label "bad: uses 2 banned pairs".
- **sol-force**: L1 "force some banned pairs, others sit anywhere". L2 guest 1 locked in seat 1 (padlock), Tex "5! = 120"
  shown as "5 \\times 4 \\times 3 \\times 2 \\times 1 = 120". L3 Tex row "720 - 12 \\times 120". L4 "+ (sets of 2) \\times 24" in green,
  with the example seating from sol-all showing a "-1 -1" then "+1" tally. L5 build the sign pattern "- + - + - +" under
  "1 pair, 2, 3, 4, 5, 6". L6 title chip "inclusion-exclusion" + "each bad seating removed exactly once".
- **loop** (chapter): L1 two clash examples: "G1-S1 and G1-S2" (same guest) and "G1-S2 and G2-S2" (same seat), red "clash".
  L2 build Figure B node by node clockwise from S1. L3 draw the 12 links in red, last link G6-S1 gets a label "wrap". L4 show
  that links 0 and 1 touch at node G1 (clash, red flash), links 0 and 3 do not (green check).
- **picks-small** (chapter "Counting the picks"): right-panel tally table rows "1 link: 12", "2 links: 54", "6 links: 2"
  filled as spoken (k = 3, 4, 5 rows left as "?").
  L1 links light one by one, counter to 12 (fast). L2 pick link 0 (green); links 11 and 1 grey out with X; the other 9 links
  glow, counter "9". L3 Tex "\\dfrac{12 \\times 9}{2} = 54". L4 all 6 even links green (= every guest in own seat), then the 6 odd
  links green (= every guest one seat clockwise); "2".
- **picks-domino**: L2 example picks = links 0, 3, 7 (green); each glues to its clockwise neighbour (links 1, 4, 8) as a
  capsule (green + light green); singles = links 2, 5, 6, 9, 10, 11 grey. L3 labels "3 dominoes + 6 singles = 12 links"
  (3x2 + 6 = 12). L4 lock domino (0,1) with "12 places"; unroll links 2..11 into a row right panel:
  S D S S D S S S (D = links 3-4 and 7-8). L5 Tex "\\binom{8}{2} = 28" (say "eight choose two"; also show "8 pieces, choose 2
  dominoes"). L6 Tex "\\dfrac{12 \\times 28}{3} = 112". L7 "4 dominoes + 4 singles: 7 pieces left", Tex "\\binom{7}{3} = 35",
  "\\dfrac{12 \\times 35}{4} = 105". L8 "5 dominoes + 2 singles: 6 pieces left", "\\binom{6}{4} = 15", "\\dfrac{12 \\times 15}{5} = 36".
  Fill the tally rows 3, 4, 5 = 112, 105, 36 on L6-L8. Never step a domino through touching positions.
- **sol-sum**: table with columns "links k | picks | seats left (6-k)! | sign": rows
  0: 1, 720, + / 1: 12, 120, - / 2: 54, 24, + / 3: 112, 6, - / 4: 105, 2, + / 5: 36, 1, - / 6: 2, 1, +.
  L2-L3 Tex "720 - 12 \\times 120 + 54 \\times 24 - 112 \\times 6 + 105 \\times 2 - 36 + 2" (two rows; reveal term by term with
  the voice). Do NOT show the products 1440/1296/672/210 (not spoken). L4 "= 80" with Answer badge "C) 80", chime at line end.
- **traps** (chapter): 4 red trap cards, each with its sum:
  B 78: "720 - 1440 + 1296 - 672 + 210 - 36 = 78" -> show as "... - 36 \;(\\text{no} + 2) = 78"; L2 under it the two
  6-link picks on mini loops: "everyone in own seat" and "everyone one seat clockwise".
  A 76: "78 - 2 = 76" ("subtracted the 2").
  D 96: loop with link 11 (G6-S1) erased -> a line of 11 links; "seat 6 not next to seat 1 -> 96".
  E 265: "only own seat banned -> 265" (6 links, the 'own' ones only, shown on figure A).
- **variant** (chapter): card "5 guests, round table, not own seat, not next seat clockwise. How many ways?" + figure A with 5 seats
  (angles -90 + 72(k-1), radius 265, centre (560,450)). No choices.
- **try2** pause: Countdown seconds={5}.
- **variant-sol**: Figure B with 10 nodes. L1 "5! = 120", "10 links". L2 rows "1 link: 10", "\\dfrac{10 \\times 7}{2} = 35".
  L3 "\\dfrac{10 \\times 15}{3} = 50" (2 dominoes + 4 singles: 6 pieces, \\binom{6}{2} = 15). L4 "\\dfrac{10 \\times 10}{4} = 25"
  (3 dominoes + 2 singles: 5 pieces, \\binom{5}{3} = 10), "5 links: 2". L5-L6 Tex
  "120 - 10 \\times 24 + 35 \\times 6 - 50 \\times 2 + 25 - 2 = 13", green badge "13" (chime at line end).
- **recap** (chapter): L1 card "count all, force banned pairs, switch signs". L2 Figure B with links 0, 3, 7 green, label
  "no two touching". L3 SignOff "See you at the next one!".

## Thumb (`Thumb` export, lib/Thumb.tsx ThumbFrame)
- Chip "AMC 10 Practice". Hook "Think It's 265?" at 96 px, "265" in #ef4343.
- Figure: Figure A big (table + 6 numbered seats), guest 1's card with red X on seat 1 and seat 2 and a red arrow to seat 2,
  plus the 12-link loop faint behind (or the loop alone, red links). No answer, no 80, no choices row.

## Packaging
- Title: "Round Table: No Own Seat, No Next Seat | AMC 10 Counting" (56 chars). Thumb hook: "Think It's 265?" (shares no word with the title).
- Description chapter block = placeholder line "CHAPTERS" in meta.json: replace with tts.py's chapter lines.
