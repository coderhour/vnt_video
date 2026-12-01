# Builder brief: 2026-12-01-stop-while-ahead

Question: amc_practice_amc10_counting_template:c2-040. Answer C = 133/192 (correct_index 2). Variant answer 13/24.
verify.py asserts every number below. Hook pattern: surprise (the tie at 1 of 2 flips is worth flipping: 25/48 > 24/48).
Title: "Stop or Flip Again? 4-Flip Coin Game | AMC 10 Probability". Thumb hook: "Quit at 1/2?" (shares no word with the title).
60 lines. No bank figure: everything is built from coins + a state lattice.

## Core visual: the state lattice (used in intro, back4-back1, rule, variant-sol)
Boxes = states (flips n, heads h). Left stage, maths-style "heads go UP":
- box centre x = 170 + 230*n (n = 0..4 -> 170, 400, 630, 860, 1090); y = 780 - 140*h (h = 0..4 -> 780, 640, 500, 360, 220).
- n = 0 is a single "Start" box at (170, 780). Only h <= n exists: Start + 2 + 3 + 4 + 5 = 15 boxes.
- Box 190x96, rounded, value inside at >= 48 px (\dfrac). A 36-px grey tag "h of n" (e.g. "2 of 3") sits just above each box.
  Column headers at y = 95 (above the h = 4 tag at ~150): "1 flip", "2 flips", "3 flips", "4 flips".
- Edges: from (n,h) a flat grey arrow to (n+1,h) labelled T, a rising arrow to (n+1,h+1) labelled H. Both drawn thin (3 px), 50% grey.
- Right panel x 1180-1860, y 150-820: the "stop vs flip" comparison card for the current box:
  row 1 "stop:" value, row 2 "flip:" (a+b)/2 = value, then a winner badge STOP (red-ish #ef4343 octagon chip) or FLIP (purple #7b61ff coin chip).
- Box colours once decided: STOP boxes get a green #21c45d border + small "stop" tag; FLIP boxes purple #7b61ff border. Value shown inside.
Check: the lattice is not to scale of anything; equal spacing does not suggest any false equality.

## Scenes
- **intro** (frame 0): two coins at centre-right: H, T. Score chip "1/2". Fork: arrow "stop" -> a red-crossed chip "1/2" and arrow "flip" -> a "?". L1 on "MISTAKE": red Mark under "stop". L2: "flip" arrow glows green. Do NOT show 25/48 yet.
- **question**: question card (full prompt in KaTeX/text) up by ~8 s with 4 empty coin slots drawn as a row. L5: choice row A 1/2, B 2/3, C 133/192, D 17/24, E 3/4 (\dfrac, >= 48 px). L4: highlight "expected score".
- **asked**: L1: "average over many games" with a small stack of game cards. L2: a single state box with two buttons KEEP / FLIP.
- **try1**: pause card, hold 5, <Countdown seconds={5}>, question + choices visible.
- **back4**: lattice draws in (L2: boxes pop column by column, edges after). L3: column n=4 fills: h=0..4 -> 0, 1/4, 1/2, 3/4, 1 (all grey "forced stop" border).
- **back3**: focus box (3,2). L1 right panel "stop: 2/3". L2: the two edges from (3,2) light up to (4,2)=2/4 and (4,3)=3/4. L3: "flip: (2/4 + 3/4)/2 = 5/8"; badge STOP; box (3,2) = 2/3 green.
  L4-L5: box (3,1): stop 1/3; flip (1/4 + 2/4)/2 = 3/8; 3/8 > 1/3 -> FLIP, box = 3/8 purple. L6: (3,0) = 1/8 FLIP ("1/8 > 0"), (3,3) = 1 STOP.
- **back2**: L1 box (2,1) pulses (same H,T coins mini icon as intro). L2: stop 1/2; flip (3/8 + 2/3)/2. L3: = 25/48 vs 1/2 = 24/48 -> FLIP (the one strong beat, small chime at END of line). Box (2,1) = 25/48 purple.
  L4: (2,0): (1/8 + 3/8)/2 = 1/4 FLIP. L5: (2,2) = 1 STOP.
- **back1**: L1 (1,1) = 1 STOP. L2-L3: (1,0): (1/4 + 25/48)/2 = 37/96, FLIP; on "LESS" show "37/96 < 1/2" (48/96) in red-ish. L4: Start box: edges to (1,1) and (1,0). L5 rows: 1 = 96/96; (96/96 + 37/96) = 133/96; /2. L6: Answer reveal C = 133/192 (Answer chime at line end), choice C highlighted.
- **rule** (chapter): keep the filled lattice. L1: green STOP boxes (1,1), (2,2), (3,2) [and (3,3)] flash; L1 tags "H > T". L2: purple boxes (2,1), (1,0), (2,0), (3,1), (3,0) dim with "tie / behind". Then a banner: "Stop the moment heads > tails".
- **paths**: 16 sequence chips, grid 4 columns x 4 rows, chip 230x72 at x = 140 + 260*c, y = 190 + 110*r (stage left, x <= 1150). Right panel x 1250-1860 for scores and sums.
  Order: rows 0-1 = the 8 H*** (HHHH, HHHT, HHTH, HHTT, HTHH, HTHT, HTTH, HTTT), row 2 = THHH, THHT, THTH, THTT, row 3 = TTHH, TTHT, TTTH, TTTT.
  L2: the letters after the stop are drawn faded ("imagined"), each chip gets "1/16".
  L3: the 8 H-start chips turn green, score "1" each; right panel "8 x 1 = 8".
  L4: THHH, THHT turn purple, score "2/3"; panel "2 x 2/3 = 4/3".
  L5: THTH 1/2, THTT 1/4, TTHH 1/2, TTHT 1/4, TTTH 1/4, TTTT 0 (orange), panel "sum = 7/4".
  L6: row "8 + 4/3 + 7/4". L7: "(96 + 16 + 21)/192". L8: "= 133/192" green. L9: small side-by-side "table proves / rule is fast".
- **traps** (chapter): trap cards in red, one per line, each with its sum:
  A 1/2: "stop after 1 flip: (1 + 0)/2 = 1/2" and "flip all 4: average heads 2 of 4 = 1/2".
  B 2/3: "best with only 3 flips" (mini lattice of 3 columns optional; value 2/3).
  D 17/24: "best with 5 flips". Do not show any 5-flip working, just the label.
  E 3/4: "(1 + 1/2)/2 = 3/4" with the 1/2 crossed and "37/96" written in.
  Last line: "stop on a tie = 11/16 = 132/192 < 133/192", difference 1/192.
- **variant** (chapter): variant card: "Flip at least 2 times, at most 3. Best expected score?" No choices. **try2** pause 5 s, <Countdown seconds={5}>.
- **variant-sol**: a 3-column lattice (n = 2, 3; n = 1 greyed "must flip"). L1: column 3: 0, 1/3, 2/3, 1. L2: (2,0): (0 + 1/3)/2 = 1/6 FLIP. L3-L4: (2,1): stop 1/2 vs flip (1/3 + 2/3)/2 = 1/2, "tie: either". (2,2) = 1 STOP.
  L5: chances under column 2: 1/4 (TT), 1/2 (HT or TH), 1/4 (HH). L6: 1/4 x 1/6 + 1/2 x 1/2 + 1/4 x 1 = 1/24 + 6/24 + 6/24. L7: = 13/24 green Answer + chime.
- **recap** (chapter): L1 "Start at the end" with the lattice arrows reversed (right to left). L2 "compare stop now vs average of going on, keep the bigger". L3: <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />.

## Thumb (ThumbFrame, chip "AMC 10 Practice")
Hook (96 px): "Quit at 1/2?" (1/2 in red #ef4343). Figure: two big coins H and T side by side, a "1/2" score bubble above them, and a fork: a STOP sign on one branch, a spinning coin with "?" on the other.
No answer (no 133/192, no 25/48), no choice row.
