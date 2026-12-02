# Builder brief: 2026-12-01-reseat-not-next-door

Question `amc_practice_amc10_mixed_template:c4-092` (AMC 10, level 5). Answer **C, 29**. Variant answer **4**.
`narration.json` (60 lines) and `verify.py` are the contract. App-first: meta has `"mp4": "pending"`, no full render.
Hook pattern: **surprise** (the middle chairs can only go to end kids). Sign-off: "See you at the next one!" (`SignOff text`).
Note: this slug already held a verify.py from an earlier attempt at the same question that stalled (no writes for 10+ min);
it was checked, extended and kept.

## Base figure (used in almost every scene)
- A straight row of 6 chairs (rounded squares 150×150), centres x = 460, 660, 860, 1060, 1260, 1460, y = 560, labelled
  "1"…"6" (≥ 48 px) under each chair. Keep it a straight, evenly spaced row: chair 6 must NOT look next to chair 1.
- Child tokens: circles r = 55 with the number inside (≥ 48 px), resting above their own chair at y = 360 at the start.
  Give each child a consistent colour; children 3 and 4 (the "picky kids") get the secondary `#7b61ff`.
- Zones (from sol1-cases line 2 onward): a soft band under chairs 1–2 labelled "left end", 3–4 "middle", 5–6 "right end".
- A seating is shown by moving tokens onto chairs, stepping chair to chair (never a tween that passes over a forbidden chair
  as if sitting there). Forbidden chair for a child = red X `#ef4343` on that chair while that child is the focus.
- Right/left panel space is limited: the row spans x 385–1535; put lists/tables above (y 120–300) or swap the row upward
  (y ≈ 420) when a table is needed below. Stage stays above y ≈ 860.

## Scenes
- **intro** (≤ 8 s, figure from frame 0): row + tokens. L1: chairs 3 and 4 glow; arrows from tokens 1, 2, 5, 6 toward them.
  L2: tokens 3 and 4 shake "no" over chairs 3 and 4 (red X on chairs 3, 4 for each). Do NOT show any count.
- **question**: full question card (prompt text) + the row; choices row A 20, B 24, C 29, D 31, E 36 appears on the choice
  lines (A–C on line 8, D–E on line 9). Full question up by ~8–10 s. L2 ("Child one is in chair one…"): tokens drop onto own chairs.
  L4: tokens rise; L5 ("own chair, or right next to it"): for child 3, chair 3 red, chairs 2 and 4 red.
- **asked**: allowed-chair table, one row per line:
  L2: "1 → 3, 4, 5, 6" and "2 → 4, 5, 6"; L3: "3 → 1, 5, 6", "4 → 1, 2, 6"; L4: "5 → 1, 2, 3", "6 → 1, 2, 3, 4"
  plus highlight rows 3 and 4 (only 3 chairs each). L1: show "≥ 2 steps away" as a bracket of two steps on the row.
- **try1**: pause card, `<Countdown seconds={5}>`, table + row still visible.
- **sol1-cases**: L2: 3×3 grid of (chair of 3, chair of 4) pairs: rows 1, 5, 6; cols 1, 2, 6. Cross out (1,1) and (6,6)
  in red → 7 cases remain. L3: zone bands appear. L4: all 6 allowed chairs of children 3 and 4 are end chairs: tint 1, 2, 5, 6.
- **sol1-same**: L1: token 3 → chair 1, token 4 → chair 2. L2: chairs 5, 6 red-X for children 5, 6; tokens 1, 2 move to 5, 6
  (show both orders as two mini rows, "×2"). L3: chair 4 red-X for child 5; 5 → chair 3, 6 → chair 4. L4: mirror copy:
  3 → 5, 4 → 6, label "2 + 2". Running tally chip "same end: 2 + 2".
- **sol1-split**: list the 5 split cases as small labels: (3→1, 4→6), (3→5, 4→1), (3→5, 4→2), (3→6, 4→1), (3→6, 4→2).
  Use one example on the big row (3 → 5, 4 → 1): open left chair = 2, open right chair = 6.
  L2: chair 2 red-X for children 1 and 2 → arrow "5 or 6". L3: chair 6 → "1 or 2"; the other two end kids go to chairs 3, 4.
  L4–L7: a 2×2 table of (left kid, right kid) in the middle with counts: (1,6) = 2, (1,5) = 1, (2,6) = 1, (2,5) = 1, each cell
  filling on its line (L5: red X child 5 on chair 4; L6: red X child 2 on chair 3; L7: 2 → 4, 5 → 3).
  L8: "2 + 1 + 1 + 1 = 5" per split case.
- **sol1-total**: L1 row "2 + 2 + 5 × 5 = 29" — the 29 appears only after the `<short pause>`. L2: Answer badge "C) 29",
  chime at the END of the line.
- **sol2-zones**: zone bands bold. L1: chairs 3 and 4 with their takers: chair 3 ← 1, 5, 6; chair 4 ← 1, 2, 6 (all end kids).
  L2: every token gets an arrow out of its own zone. L3: red X child 2 on chair 3, child 5 on chair 4.
  L4: three case labels: "both left", "both right", "one of each".
- **sol2-both**: L1: 2 → 4, 1 → 3. L2: 5, 6 → chairs 1, 2 (×2), 3 → 5, 4 → 6. L3: "2 + 2 (mirror)".
- **sol2-mixed**: L1: the same 2×2 middle table, "5". L2: other left kid → a right chair, other right kid → a left chair:
  "2 × 2". L3: 4 → last left chair, 3 → last right chair: "4 ways". L4: the extra one: 3 → 1, 4 → 6 (right kid in chair 2,
  left kid in chair 5): "+1 = 5". L5: "5 × 5 = 25, + 2 + 2 = 29" (29 in success green). L6: no new maths.
- **traps** (red cards, sums on the card):
  A 20: the row bent into a circle, chair 6 touching chair 1 (still 20 by brute force).
  B 24: "2 + 2 + 4 × 5 = 24" (one split case missing).
  D 31: "2 + 2 + 2 + 5 × 5 = 31" (a same-end case counted twice).
  E 36: child 2 allowed into chair 3 (show the forbidden arrow 2 → 3 turned green by mistake); "36".
- **variant**: row of 5 chairs (x = 560, 760, 960, 1160, 1360), tokens 1–5. Question text on screen.
- **try2**: pause card `<Countdown seconds={5}>`.
- **variant-sol**: L1: child 3 → only chairs 1 or 5. L2: 3 → 1, then 4 → 2 (4 allows only 1, 2). L3: 5 → 3.
  L4: 1, 2 → chairs 4, 5 (×2), mirror ×2. L5: answer "4", chime at line end.
- **recap**: key idea card: "Start with whoever has the fewest choices — child or chair — then split into cases."
  L2: `<SignOff start={at(scene, 1, 0.1)} text="See you at the next one!" />`.

## Thumb (`Thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"Who Sits Where?"**.
- Figure: the row of 6 numbered chairs with child tokens 1–6 floating above, child 3's token hovering with red X on
  chairs 2, 3, 4 and a "?" on chairs 3 and 4. No count, no answer, no choices.

## Title
Chosen: "Six Kids, Six Chairs, No Neighbors | AMC 10 Counting" (52 chars) + thumb "Who Sits Where?".
Considered: "Middle Kids Can't Sit in the Middle | AMC 10 Counting" / "How Many Ways?"; "Not Your Chair, Not Next Door | AMC 10 Counting" / "Count the Swaps";
"Nobody Sits Next Door: Count the Seatings | AMC 10 Counting" / "Six Chairs?"; "6 Kids Swap Chairs, No Neighbors | AMC 10 Counting" / "Middle Chairs?".
Winner beats "Middle Kids…" because it names the setup a searcher types (kids, chairs, neighbors) and the numbers from the problem.
Description chapter lines: replace the "CHAPTERS" line with tts.py's chapter list.
