# Build brief: 2026-12-24-one-left-two-right-cevians
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_counting_template:c1-511`. Answer **15** (fourth choice, index 3).
Variant (one segment from B, three from C) answer **24**. TWIN of `2026-11-29-cevians-two-corners` (two from B, two from C, answer 27): reuse its scenes, colours and stage.
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene. Change every "Level 5" label to Level 4.

Prompt (verbatim): "In the triangle shown, one segment goes from the bottom left corner to the opposite side, and two segments go from the bottom right corner to the opposite side. How many triangles of any size are in the figure?"
Choices in order: 8, 11, 12, 15, 18. Show them as chips WITHOUT letters: A, B, C are points here.

## Figure (1920x1080 px, y down)
A (620,150), B (220,800), C (1180,800). B's segment b1 to (844,410). C's segments c1 to (486.7,366.7), c2 to (353.3,583.3). The parent's b2 is GONE everywhere.
Variant: b1 unchanged; C's segments to (520,312.5), (420,475), (320,637.5).
Not to scale in any sense (nothing is measured). Colours after the pause as in the parent: B lines purple, C lines teal, shared BC amber.

## Must not appear early
- Before the pause: plain dark lines, no colours, no highlighted triangle that carries a counter, no line count.
- 15 or a tick before sol1-cases L8; L7 shows "6 + 3 + 6" with no result. 24 only at variant-answer L6; L5 shows "8 + 4 + 12" with no result.

## Scenes (what changes from the parent)
- intro: b1, c1, c2 pulse on "three lines".
- question: labels A, B, C fade in on L2 (the prompt has none). L3 b1 pulses. L4 c1 and c2 pulse. L5 chips 8, 11, 12, 15, 18 light in turn.
- asked, try1: as parent (example overlap triangles: BC with b1 and c1, then BC with b1 and c2).
- sol1-lines: L2 row "B: 3 lines" (BA, BC, b1). L3 "C: 4 lines". L4 "3 + 4 − 1 = 6 lines". L5 to L7 as parent (the three lines at B are BA, b1, BC).
- sol1-cases, three columns: L1-2 Case 1 "2 × 3 = 6". L3-4 Case 2: chips BA and b1 both taken, "1 × 3 = 3". L5 Case 3 header, BC dimmed, "2 from C + 1 from B". L6 three teal chips CA, c1, c2, grey one at a time: "3 pairs", then "3 × 2 = 6". L7 "6 + 3 + 6". L8 "= 15", chip 15 green; chime at line end.
- sol2: L1 "any 3 of the 6 lines". L2 "6 × 5 × 4 = 120". L3 "120 ÷ 6 = 20". L4 as parent. L5 "B: 1", then "C: 4" (leave one out). L6 "1 + 4 = 5", "20 − 5 = 15". L7 "When to use it" pill.
- traps, one red card each: L1 (12) "6 + 6", Case 2 column greyed. L2 (11) in case 3 only the pair c1 c2 kept: "1 × 2 = 2", then "6 + 3 + 2 = 11". L3 (8) "6 + 2", Case 2 also greyed.
  L4 (18) "2 of C's 4 lines × 1 of B's 3 lines". L5 six pair chips, "6 × 3 = 18"; in the 6 by 3 grid the BC column turns red. L6 tag "6 fakes", then ghost "Case 2: BA + b1 + one from C", tag "missing". Don't show 18 − 6 + 3.
- variant / try2: variant figure, card "B: 1 segment, C: 3 segments".
- variant-answer: L1 "3 + 5 − 1 = 7 lines". L2 "Case 1: 2 × 4 = 8". L3 "Case 2: 1 × 4 = 4". L4 six pair chips, "Case 3: 6 × 2 = 12". L5 "8 + 4 + 12". L6 "= 24".
- recap: L1 as parent; the parent's second recap line is dropped; SignOff "Have fun with it!".

## Thumb
Chip "AMC 8 Practice", hook "How Many Do You See?" (last word red). Figure: the main figure, plain dark lines, no highlighted triangle, no number. Not the parent's thumb (four inner lines).

## As built
- asked / try1: the full question card (w 1800) + choices on top, a small figure (s 0.45) bottom left, "Any size counts" notes on the right (asked).
- Variant segment names: p from B; s, t, u from C. Pair chips in case 3 use them. Traps: 18 card grid columns BA / BC / p, rows are C's four lines in pairs.
- Thumb: "How Many Do You See?", plain dark figure, no letters. sol2 "B: 1" row shows "3 lines -> 1"; "1 + 4 = 5" and "20 - 5 = 15" both land on "five".
- After review: sol1-cases lights all 15 triangles one at a time (`CASE_TRIS`, checked in verify.py); the 18 card keeps "6 x 3 = 18" and "6 fakes" beside the grid until "missing"; try1 countdown at 0.85.
