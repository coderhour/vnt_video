# Builder brief: 2026-11-18-one-back-in-seat

Question `amc_practice_amc8_mixed_template:c1-483` (no figure in the bank). Answer **C = 45**. Variant answer **135**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines.

Choices (letters fixed): A 40, B 44, C 45, D 60, E 120.

## Global visual language
- **Seat row**: five seats in a row (rounded chairs/desks), each labelled with its owner's letter A B C D E underneath
  (≥ 56 px). Students are round tokens (circle, letter inside, ≥ 56 px), one colour each is NOT needed: use
  neutral grey tokens with letters; a token sitting on its OWN seat gets a green `#21c45d` ring + small house/check
  ("home"); a token on someone else's seat is plain purple `#7b61ff` outline ("moved").
- **Arrows** "student → seat": curved arrows from a student's home seat to the seat they take (draw from seat label to seat),
  dark `#333333`, 70% opacity. A **swap** = two arrows forming a pair; a **loop** = arrows going round a cycle.
- In solutions, student E (the lucky one) sits apart on the right with the green "home" ring; A B C D are the four movers.
- Never show 45 (or "5 × 9 =" with a result) before `sol1-answer` L1. Never show 135 before `variant-answer` L2.
  Never show 44 before `trap-table` L4, nor 9 before `sol1-answer` L0 (a running "ways: 1, 2, 3" counter in `sol1-list` is fine,
  it stops at 3).
- Traps: red `#ef4343` border + ✗ on trap cards. Choice chips use letters, e.g. "E  120".
- No "!" factorial on screen: write 5 × 4 × 3 × 2 × 1. No "C(5,2)": write (5 × 4) ÷ 2 or \dfrac{5\times4}{2}.

## Scenes

**intro** (chapter "The question", 1 line, ≤ 5 s). Frame 0: the seat row with five empty seats labelled A–E, student tokens
A–E jumbled above, scrambling (seeded motion) toward the seats but NOT landing yet (don't show a finished seating to count).
The question card comes in right after this line; it must be fully up by ~8 s.

**question** (4 lines). Full prompt text on a card (top), seat row below (empty seats with owner labels).
- L2: highlight "Exactly one" with `Mark`.
- L3: choice row A 40 · B 44 · C 45 · D 60 · E 120, each chip lights as it's read.

**asked** (3 lines).
- L0 "Hi, I'm Vantee." — no new visual (keep question card).
- L1: big "exactly 1 home" chip; show "0 ✗" "2 ✗" "1 ✓" small chips as said ("Not zero, not two. Just one.").
- L2: illustrate: one token with green home ring, the other four on wrong seats (purple). Use E home, others e.g. A→B, B→A, C→D, D→C.
  Goal line on screen: "Count the seatings with exactly 1 student home".

**try1** (pause, hold 5): PauseCard `<Countdown seconds={5}>`, question card visible.

**sol1-split** (chapter "Solution 1: Make a list", 3 lines).
- L1: the five tokens; highlight each in turn green → "5 choices" (shown: 5).
- L2: E gets the green home ring and moves to the right; A, B, C, D + seats A, B, C, D remain: label "all 4 must move".

**sol1-list** (7 lines). Build a small TREE on the right (or a list), seats row on the left showing the current branch.
- L0: branch root "A sits in: B's · C's · D's" — three branches, label "3 choices". Only the B's branch is expanded.
- L1: A token moves onto seat B. Under the "B's" branch three sub-branches for B: "A's · C's · D's".
- L2: B → seat A, then C ↔ D swap (arrows). Sub-branch shows ✓ "1 way". Seating shown: A in B, B in A, C in D, D in C.
- L3: B → seat C. Show C trying seat A (ghost) → D left alone on seat D, D gets a red flash/✗ "D home!".
- L4: correct: C → seat D, D → seat A. ✓ "1 way". Seating: A in B, B in C, C in D, D in A.
- L5: B → seat D: show resulting seating A in B, B in D, D in C, C in A. ✓ "1 way".
- L6: the B's branch total "3 ways"; then the C's and D's branches of A collapse/ghost with "3" each.
  Screen shows: 3, 3, 3 under A's three branches.

**sol1-answer** (2 lines, hold 1.2).
- L0: row "3 × 3 = 9" with label "ways for the 4 movers".
- L1: row "5 × 9 = 45" → Answer badge **C = 45** (chime at end of line). Confetti ok.

**sol2** (chapter "Solution 2: Swaps and loops", 7 lines). Four movers A B C D drawn as four tokens at the corners of a square
(so loops read as loops). Left panel "Shape 1: swaps", right panel "Shape 2: loops".
- L0: two panel headers appear.
- L1: three mini-diagrams, each with two double-headed swap arrows: {A↔B, C↔D}, {A↔C, B↔D}, {A↔D, B↔C}. Count "3".
- L2: one loop drawn A→B→C→D→A (arrow = "takes the seat of"; say/show "A takes B's seat" so the arrow goes A to B).
- L3: build the loop count: from A, 3 options highlighted for next, then 2, then 1: row "3 × 2 × 1 = 6"; show the six loops
  as six small mini-diagrams, the loop orders A→B→C→D, A→B→D→C, A→C→B→D, A→C→D→B, A→D→B→C, A→D→C→B (each closing back to A).
- L4: two ghosts, each ✗: a 3-loop A→B→C→A with D left on its own seat ("D home!" in red), and a single swap A↔B with C and D left home (red).
- L5: row "3 + 6 = 9", then "5 × 9 = 45" (both appear on this line).
- L6: no new number. Small tip card: "See the shapes → faster than a list".

**trap120** (chapter "Common traps", 2 lines). Trap card ✗ "E  120": L0 "every seating, no rule"; L1 "5 × 4 × 3 × 2 × 1 = 120".

**trap-table** (5 lines). A table "How many home? → ways" builds row by row (right column numbers ≥ 56 px):
- L0: header + "total 120".
- L1: row "5 home → 1"; row "4 home → 0" with a mini picture: four tokens home, one seat left = its own owner's seat (so 4 home forces 5).
- L2: row "3 home → 10": show "(5 × 4) ÷ 2 = 10 pairs" and a mini swap arrow "×1".
- L3: row "2 home → 20": "10 pairs stay" × "2 loops" (show the two 3-loops, one each way round) = 20.
- L4: row "1 home → 45" (already known), then "0 home → 44" with "120 − 1 − 10 − 20 − 45 = 44". Highlight 0-home row.
  (Show every term said: 120, 1, 10, 20, 45 → 44.)

**trap44-40** (3 lines).
- L0: trap card ✗ "B  44" = "nobody home" (point at 0-home row).
- L1: trap card ✗ "A  40": in the table, the "4 home" cell 0 shows a red ghost "5".
- L2: row "120 − 44 − 1 − 5 − 10 − 20 = 40", the "5" in red; then strike the 5 AND the 40 together (so no false equation
  remains) and show "4 home = 0".

**trap60** (3 lines).
- L0: trap card ✗ "D  60": "pick a pair to swap: (4 × 3) ÷ 2 = 6".
- L1: two swap mini-diagrams side by side, "A↔B, C↔D" and "C↔D, A↔B", with "=" between them (same seating).
- L2: "counted twice"; row "6 + 6 = 12", "5 × 12 = 60". (Correct value 3 swaps may be shown faintly as a reminder.)

**variant** (chapter "Your turn: a variant", 1 line). Card: "6 students, 6 seats. Exactly 2 back in their own seats. How many ways?"
Six-seat row A–F. Show no answer.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.

**variant-answer** (3 lines, hold 1.2).
- L0: "(6 × 5) ÷ 2 = 15 pairs" (two tokens get green rings as an example).
- L1: "the other 4 all move → 9" (callback chip to Solution 1 / 2).
- L2: "15 × 9 = 135" → answer badge 135 (chime at end of line).

**recap** (chapter "Recap", 4 lines, hold 1.5).
- L0: "1. Pick who stays home." L1: "2. Count ways the rest ALL move." L2: chip "4 movers → 9 ways".
- L3: `<SignOff start={at(scene, 3, 0.1)} text="See you at the next puzzle!" />`.

## Thumb (`Thumb` on `ThumbFrame`, 1280×720)
Chip "AMC 8 Practice". Hook (96 px): **"Only ONE back home?"** ("ONE" in primary green). Figure: the five-seat row A–E big,
with one token home (green ring) and four tokens on wrong seats with curved purple arrows. No numbers, no answer, no choices.

## meta.json text
- **title** (≤ 70 chars): `AMC 8 Practice: Counting Seat Swaps — Exactly One Student Back Home`
- **description** line 1: `AMC 8 practice problem on counting seating arrangements where exactly one student is back in place, solved by picking who stays and counting derangements of the rest. (Level 5 of 5)`
  Lines 2–3: `Five students leave their seats and sit down again. Only one lands back in their own seat. How many seatings work?`
  `We make a careful list, then see the faster "swaps and loops" picture, check every wrong answer, and finish with a six-student variant.`
  Then the chapter lines from tts.py.
- **pinned_comment**: `Five students, five seats, and exactly one student ends up back in their own seat. How many seatings are possible? Comment your answer before you watch the solution!`
