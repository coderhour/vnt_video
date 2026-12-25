# Build brief: 2026-12-24-fan-crossed-by-de
AMC 8-style (Level 4), app-first. Question `amc_practice_amc8_counting_template:c1-553`. Answer **20** (fourth choice, index 3). Variant answer **30**.
NEAR `2026-11-29-cevians-two-corners`: borrow its layout (figure left, rows right, chips without letters), not its figure or maths.
`narration.json` + `verify.py` are the contract. Lines are 1-based within a scene.

Prompt (verbatim): "In triangle \(ABC\), points \(P\), \(Q\) and \(R\) lie on side \(BC\). Segments \(AP\), \(AQ\) and \(AR\) are drawn, and segment \(DE\) joins side \(AB\) to side \(AC\), parallel to \(BC\), as shown. How many triangles of any size are in the figure?"
Choices in order: 10, 15, 16, 20, 25. Show them as chips WITHOUT letters: A to E are points here. The voice names choices by value.

## Figure (1920x1080 px, y down; scale as one group)
A (800,150), B (260,790), P (560,790), Q (780,790), R (1080,790), C (1460,790). DE at y = 450: D (546.9,450), E (1109.4,450). Labels A, B, C, D, E, P, Q, R (D left of its point, E right). No lengths: nothing is measured.
Variant: four unlabelled dots on BC at x = 480, 700, 930, 1180, joined to A; same DE.
Colours after the pause: lines from A purple `#7b61ff`, base lines BC and DE green `#0cc281`.

## Must not appear early
- Before the pause: plain dark lines and labels only, no colour coding, no counter, no line count.
- 20 or a tick on its chip before sol1-count L7; L6 shows "10 + 10" with no result. 30 only at variant-answer L5; L4 shows "2 × 15".

## Scenes
- intro: figure big; the lines from A draw downward; pill "How many triangles?".
- question: figure left, prompt card right on L1; L2 P, Q, R dots pulse; L3 AP, AQ, AR pulse; L4 DE pulses; L5 question line; L6 chips 10, 15, 16, 20, 25 in turn.
- asked: L1 card "any size, sides on drawn lines". L2 outline ABC in neutral grey, then two overlapping triangles (ABQ, then APC), no counter.
- try1: PauseCard, countdown 5.
- sol1-base: L1 five lines go purple in the order B, P, Q, R, C, "5 lines from A". L2 three flash to A, red "only meet at A". L3 BC and DE go green, extended, never meeting. L4 "corner A + base on BC or DE".
- sol1-count: L1 the four pieces of BC light and are named. L2 ONE triangle steps through its spots: "4", then "3". L3 "2", then "1". L4 "4 + 3 + 2 + 1 = 10". L5 the same four pieces on DE, "10". L6 "10 + 10". L7 "= 20", chip green; chime at line end.
- sol2: L1 one pair (AP, AR) lit, closed by BC. L2 "5 × 4 = 20", one pair shown twice. L3 "20 ÷ 2 = 10 pairs". L4 the pair AP, AR closed by BC, then by DE, "2 each". L5 "10 × 2 = 20". L6 "When to use it" pill.
- traps, one red card each: L1 (10) DE greyed. L2 (16) the three-piece triangles ghosted (APC, ABR and their two tops), "20 − 4 = 16". L3 cards 15 and 25 side by side. L4 one triangle on BC and its partner on DE, linked. L5 "even" tag; 15 and 25 tagged "odd".
- variant / try2: variant figure, card "4 points on BC, DE still there".
- variant-answer: L1 five pieces, "5". L2 "5 + 4 + 3 + 2 + 1 = 15". L3 DE, "15". L4 "2 × 15". L5 "= 30"; chime at line end.
- recap: L1 card "Count one base line. How many base lines?". L2 SignOff "See you soon!".

## Thumb
Chip "AMC 8 Practice", hook "What's Your Count?" (last word red). Figure: main figure with plain dark lines, no filled triangle, no number.
