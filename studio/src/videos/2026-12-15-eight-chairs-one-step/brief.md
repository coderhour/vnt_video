# Builder brief: 2026-12-15-eight-chairs-one-step

Question `amc_practice_amc10_mock_test_template:c4-135` (AMC 10, level 5). Answer **49 (choice E)**.
Contract: `narration.json` (60 lines) + `verify.py` (asserts everything below). `meta.json` has `"mp4": "pending"`:
app-first, do NOT render video.mp4. Description has a `CHAPTERS` placeholder line to replace with tts.py's chapter list.
Hook pattern: trap-first ("The tempting answer is forty-seven"). Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).
Title: "8 Kids, Round Table, One Seat Over | AMC 10 Counting". **Thumb hook: "Think It's 47?"** (47 in red).
Pairs considered: (1) "8 Kids, Round Table, One Seat Over" / "Think It's 47?" (chosen: problem numbers + "round table"
search words, the trap lives on the thumb); (2) "Everyone Moves One Chair: Is It 47?" / "Forgot Something?" (runner-up:
puts the trap number in the title, no "round table" for search); (3) "Round Table Reshuffle: 47 Is a Trap" / "Own Seat or Next?";
(4) "Sit Back Down, One Seat Max" / "How Many Seatings?"; (5) "8 Kids Swap Seats at a Round Table" / "Think It's 47?".

## The figure (shared by every scene)
- Round table: circle centre (520, 430), radius 170, light fill. 8 chairs on a circle of radius 290 around the same centre,
  chair k at screen angle -90° + 45°·(k-1) (chair 1 at top, numbering goes CLOCKWISE on screen: chair 2 upper-right, 3 right,
  5 bottom, 7 left). A regular octagon of chairs: nothing to mislead.
- Each chair: a rounded square ~90 px with its number (≥ 48 px). Each child: a coloured token (8 distinct soft colours)
  with the child's number, sitting on its own chair at start (child k in chair k).
- "Clockwise" in narration = increasing chair number on screen. Draw curved arrows along the ring, never across it.
- A **swap** = a green arc/bracket joining two neighbouring chairs + the two tokens trading places along the arc.
- A **shift** = all 8 tokens step one chair along the ring together (step chair to chair, no half-way positions held),
  with 8 small curved arrows.
- Right panel x ≈ 1020–1880 for counts/equations; keep everything above y ≈ 860 (captions).
- Variant uses the same layout with 7 chairs (angles -90° + (360/7)°·(k-1)).

## Global rules
- Never show **49** (or "forty-nine" as an answer) before `sol1-total` line 3. The choice row may list 49 as a choice in `question`.
- **47** appears in `intro` only as the trap: red, then struck through. Don't show it as a total before `sol1-total` line 2.
- Never show 34 / 13 / the Fibonacci list before `sol2-row`.
- Never show the variant answer **31** (or 29, 21, 8 for the variant) before `variant-answer`; `try2` pause shows only the 7-chair ring + question.
- Every count the voice says is on screen at that moment (caption_digits is on, but the panel must show it too).

## Scenes
- **intro** (1 line, "The question" chapter): the 8-chair ring with children from frame 0; big red "47?" on the right; on
  "It's wrong" strike it through. Hook card text: "Tempting: 47 ✗".
- **question** (6 lines): full question card on the right by ~8 s (prompt text, small), ring on the left. L2 ("Eight children…")
  pulse the tokens; L3 tokens lift a little (stand up) and settle; L4 for child 1 only show the three allowed chairs
  (chair 8, 1, 2) with green ticks and a "one step" arrow each way; L6 the choice row A 4 · B 34 · C 47 · D 48 · E 49 (KaTeX, ≥ 48 px).
- **asked** (2 lines): L1 a "move ≤ 1 chair: left · right · stay" key-fact chip; L2 highlight the gap between chair 8 and chair 1
  in orange with label "neighbors too!".
- **try1**: PauseCard countdown 5 (`seconds={5}` = hold), ring + choices still visible.
- **key-follow** (chapter "The key: shift or swap", 6 lines): L1 child 1 token moves to chair 2 (curved arrow); chair 1 left
  empty (dashed). L2 "?" on chair 1, arrows from child 2 and child 8 pointing at it. L3 child 2 slides into chair 1:
  green swap bracket over chairs 1–2, label "swap"; then UNDO (fade back) for the other branch. L4 child 8 steps into chair 1,
  chair 8 empty, arrow from child 7. L5 child 7 → chair 8, child 6 → chair 7, … one step at a time around the ring
  (chain of arrows). L6 all arrows clockwise, label "full shift ↻".
- **key-two-kinds** (4 lines): right panel two cards. L1 mirror small arrow "↺ too". L2 card 1 "Shift: ↻ or ↺ = 2" with two mini
  rings. L3 card 2 "Swaps that don't touch" with a mini ring showing swaps (1–2) and (4–5); also a red mini example of two
  touching swaps (1–2, 2–3) crossed out ("child 2 can't be in two swaps"). L4 card 2 gets a "?" counter.
- **sol1-small** (chapter "Solution 1: count the swaps", 3 lines): right panel a table "swaps | seatings". L2 row "0 | 1"
  (ring with no brackets). L3 row "1 | 8": a single green bracket slides around the 8 neighbour pairs one at a time
  (ghosts + ×8 counter), including the 8–1 pair.
- **sol1-two** (4 lines): L1 bracket on (1,2), label "8 choices". L2 pairs (8,1) and (2,3) turn red ✗ (they share child 1 or 2),
  plus (1,2) itself. L3 remaining five pairs (3,4),(4,5),(5,6),(6,7),(7,8) glow light green; show "8 − 3 = 5" and
  "counted twice: {A,B} = {B,A}". L4 row "2 | 8 × 5 ÷ 2 = 20".
- **sol1-three** (6 lines): L1 3 brackets + 2 tokens with a "stay" star. L2 the two stretches of chairs between the stay-put
  chairs outlined; label "even". L3 "6 = 0 + 6 or 2 + 4". L4 example: chairs 1 and 2 stay, swaps (3,4)(5,6)(7,8); "×8".
  L5 example: chairs 1 and 4 stay, swaps (2,3)(5,6)(7,8); "×8". L6 row "3 | 8 + 8 = 16".
- **sol1-total** (3 lines): L1 two rings: brackets (1,2)(3,4)(5,6)(7,8) and (2,3)(4,5)(6,7)(8,1); row "4 | 2". L2 sum
  "1 + 8 + 20 + 16 + 2 = 47" under the table. L3 "47 + 2 shifts = 49", big Answer reveal (chime at END of line), choice E ticked.
- **sol2-row** (chapter "Solution 2: the Fibonacci row", 5 lines): L1 the chairs unroll into a straight row 1…8 (y ≈ 300),
  the 8–1 link removed. L2 highlight the last child (chair 8): two options "stay" / "swap with 7". L3 "stay → row of 7",
  "swap → row of 6" brackets under the row. L4 table "chairs n: 1 2 3 4 5 6 7 8" with "ways: 1 2" filled; show
  "each = sum of the two before". L5 fill 3, 5, 8, 13, 21, 34 one by one (each with a small + arrow from the two before),
  label "Fibonacci!".
- **sol2-ring** (5 lines): back to the ring. L1 the 8–1 link glows orange "swap or not?". L2 case card: link with red ✗ → ring
  drawn as row 1…8, "34". L3 case card: green bracket on (8,1), chairs 2…7 as a row of 6, "13". L4 "34 + 13 = 47", "+ 2 = 49" ✓.
  L5 small chip "big ring → use the row trick".
- **traps** (chapter "Common traps", 5 lines): one red card per wrong choice, sum shown on the card.
  A (L1–L2): "4 = 2 shifts + 2 all-swaps" with the 4 mini rings (nobody in their own chair).
  B (L3): "34 = straight row" with a row figure and a crossed 8–1 link and crossed shift arrows.
  C (L4): "47 = 1 + 8 + 20 + 16 + 2, but + 0 shifts".  D (L5): "48 = 47 + 1 shift", ↻ shown, ↺ missing and circled.
  Then a green card "49 = 47 + 2" stays briefly.
- **variant** (chapter "Your turn: seven chairs", 1 line): 7-chair ring, question text "7 children, same rule. How many seatings?"
- **try2**: PauseCard countdown 5. No numbers besides 7.
- **variant-answer** (chapter "Seven chairs: the answer", 3 lines): L1 row 1…7 + Fibonacci table up to 7 → "21". L2 bracket on
  (7,1), chairs 2…6 as a row of 5 → "8". L3 "21 + 8 = 29", "+ 2 shifts = 31" Answer reveal (chime at end of line).
- **recap** (chapter "Recap", 4 lines): key card "Each moves ≤ 1 seat around a circle ⇒ full shift OR non-touching neighbor swaps".
  L3 "Count swaps: Fibonacci · then + 2 shifts". L4 `<SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 47?" at 96 px with "47" in red; figure: the 8-chair round table big (left/centre),
children tokens in their chairs, and on child 1 two curved arrows to chairs 8 and 2 ("one step" idea). No answer, no 49,
no choice row, no captions.
