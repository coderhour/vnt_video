# Brief: 2026-12-24-two-crossed-squares (script only; Composition not built yet)
Question `amc_practice_amc8_counting_template:c1-512` (Level 4). Answer **18** (choice E, index 4). Variant (one diagonal of the right square rubbed out) answer **11**.
Prompt (verbatim): "A rectangle is made of two squares side by side, and both diagonals of each square are drawn, as shown. How many triangles are in the figure?"
Choices: A 8, B 12, C 16, D 17, E 18.
Relation: NEAR (no parent scenes to copy; nearest is `2026-11-29-medians-hidden-triangles`, same topic, another figure; its "Tiny or huge..." line is reused). Lines are 1-based per scene. Text >= 48 px, KaTeX >= 56 px, stage y < 860.
Every number spoken is on screen at that moment, and nothing else. Badge "AMC 8-style · Level 4". Traps in red #ef4343, correct in green #0cc281.

## Figure
- **Figure R**: rectangle x 480-1440, y 200-680 (two 480 px squares, middle wall at x 960); diagonals (480,680)-(960,200), (480,200)-(960,680),
  (960,680)-(1440,200), (960,200)-(1440,680). Square centers (720,440) and (1200,440). True to scale (nothing is measured). Beside a panel: x 0.7.
- The diagonals do NOT run on through the wall: they bend there. Keep that visible.
- Counting rule: slide ONE highlighted triangle through its places, leave faint ghosts, show a running counter. Never pop all copies in at once.

## Never before it is spoken
Either giant triangle (bottom edge + top middle; top edge + bottom middle), "2 giants", 18 except as choice E, a tick on E. In the variant: 11, and which giant is gone.

## Scenes
- **intro** L1: Figure R draws itself, "?" counter. **question** L2 the two squares, L3 the four diagonals, L4 choices pulse. **asked** L1: "3 straight sides on the lines"; L2: the four pieces of the left square separate slightly and close.
- **try1**: pause card, countdown 5.
- **sol1-one** L1: right square covered by a grey sheet. L2: the four small triangles, counter 1 to 4. L3: two neighbors join into a half. L4: the four halves, "2 x 2 = 4".
  L5: bow tie, notched shape and square, each with a small red cross. L6: "4 + 4 = 8", the sheet lifts, "+ 8".
- **sol1-both** L1: "16 so far". L2: the four diagonals flash and stop at the wall; the top and bottom edges glow end to end ("we need one of these").
  L3: giant 1 = (480,680) (1440,680) (960,200) fills green. L4: the outer walls glow, parallel arrows. L5: giant 2 = (480,200) (1440,200) (960,680).
- **sol1-total** L1 "16 + 2". L2 18, chime. L3 tick on E.
- **sol2** table, one row per kind of longest side (highlighted on the figure): L1 four arrows: across, up, two slants; L2 right angle marks on the across/up pair and the two slants; L3 "whole diagonal: 4 x 2 = 8"; L4 "outside side: 6 x 1"; L5 "middle wall: 2", "6 + 2 = 8";
  L6 "full edge: 2 x 1 = 2"; L7 half a diagonal in red, with the missing across and down lines dashed; L8 "8 + 8 + 2 = 18"; L9 pill "a fresh count to check".
- **variant** L1: the diagonal (960,680)-(1440,200) is rubbed out. L2: the figure with "?". **try2**: same, countdown 5.
- **variant-answer** L1 "8"; L2 the two halves along (960,200)-(1440,680), "+ 2"; L3 the bottom giant, L4 the top giant with its missing side dashed red, "8 + 2 + 1"; L5 11, chime.
- **recap** L1 "inside each part, then across"; L2 SignOff "Happy hunting!".

## Traps (one card per choice, small Figure R; the bank gives no notes)
- A 8 (L1): one square's 8, or the 8 smallest. B 12 (L2): 8 small + 4 halves of one square. C 16 (L3): both giants missed. D 17 (L4): one giant, its twin dashed.

## Thumb
Hook "Spot Them All" + Figure R with one small triangle tinted and a "?". No giant triangle, no number.
