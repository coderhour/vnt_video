# Build brief: 2026-11-17-kids-row-ann-ben-cal

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-220` (difficulty 5). Answer **960, choice C**
(Ann+Ben glued: 2 × 720 = 1440; Cal touching the pair: 4 × 120 = 480; 1440 − 480 = 960). `narration.json` (57 lines) and
`verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list it). `caption_digits` is on and the
product/equation lines have caption overrides in `narration.json` `captions` (they use `×`, `−`). Keep them.
Line numbers below are 1-based within each scene. Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.
Hook pattern: **trap-first** (1440 = choice E, forgets Cal's rule; resolved in sol1-glue L7 and traps L1). Intro = 1 line, 13 words.

The bank has **no figure**. Choices (letters fixed): A 480, B 720, C 960, D 1200, E 1440.

## Visual vocabulary (one meaning each, whole video)
- **Spot row**: 7 floor spots (rounded squares, light grey `#e9ecef`, 2 px `#cfd4da` outline), 180 × 180, 24 px apart, centred:
  left edge x = 258 + i·204 (i = 0…6), top y ≈ 420.
- **Kid tokens** (round head + shoulders, ≥ 48 px name label on the body):
  - **Ann** and **Ben**: primary green `#0cc281`, labels `Ann`, `Ben`.
  - **Cal**: secondary purple `#7b61ff`, label `Cal`.
  - **Four other kids**: slate/blue-grey tokens with letters **W X Y Z** (never A–E, those are answer letters). They are
    different people, so keep the letters on.
- **Glue link**: a thick green bar/staple joining Ann and Ben = "block". When glued, draw one green rounded rectangle around the
  pair, exactly two spots wide, labelled `block`.
- **Big block** (sol1-bad, traps, variant): a purple-outlined rounded rectangle three spots wide around Cal + the pair.
- **Bad order**: red `#ef4343` ring + ✗ where Cal touches the block. Correct answer: success green `#21c45d`.
- **Gap marker** (sol2, variant): a small downward caret / dashed slot between and around tokens, numbered 1–5 (or 1–4 in variant).
- Equation rows: KaTeX ≥ 56 px on a right-hand or top panel, one idea per row, ending before x ≈ 1880.

## Scenes

**intro** (chapter "The question"; 1 line; figure from frame 0)
- Frame 0: the 7-spot row with all 7 kids standing in it in some order, Ann and Ben side by side with the green glue link
  (e.g. W Ann Ben X Cal Y Z — Cal NOT touching, so no state shown is wrong).
- On "fourteen hundred forty": big red-outlined chip `1440?` above the row. On "one sneaky rule": Cal glows purple and a small
  tag `Cal?` appears over him. Never show 960.

**question** (no chapter)
- Question card goes up at the START (during "Hi, I'm Vantee.") so the full question is on screen by ~8 s:
  "Seven kids stand in a row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many
  orders are possible?" (≥ 48 px, top half). Row shrinks under it (scale ~0.7).
- L2 Mark-sweep `Seven kids`. L3 Mark-sweep `Ann and Ben must stand next to each other`, glue link pulses.
- L4 Mark-sweep `Cal must not stand next to Ann or Ben`.
- L5 choice row `(A) 480  (B) 720  (C) 960  (D) 1200  (E) 1440` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 two tokens side by side: tag `next to` with a green link; then with one token between them: tag `not next to`.
- L2 the row with Ann+Ben glued and one W token between Cal and the pair; small bracket labelled `at least 1 kid` over that W.
- L3 W and X swap along arcs, tag `new order!`. Goal card "Count every order" (green outline). Choice row stays visible.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1-glue** (chapter "Solution 1: glue, then subtract")
- L1 Cal dims (faded, tag `rule off for now`). Ann and Ben slide together and the green `block` rectangle snaps around them.
- L2 Row of **6 things**: [Ann Ben] block + Cal + W X Y Z (6 tokens/pieces in 6 slots). Counter `6 things`.
- L3 the 6 slots fill left to right, each slot's label appearing as said: `6`, `5`, `4`, `3`, `2`, `1` choices
  (step from slot to slot, no tween).
- L4 row `6 × 5 × 4 × 3 × 2 × 1 = 720`.
- L5 inside the block, Ann and Ben swap along arcs: `Ann Ben` / `Ben Ann`, tag `2 ways`.
- L6 row `720 × 2 = 1440` with `orders with Ann and Ben together`.
- L7 `1440` gets a chip `= choice E`; Cal un-dims with a red flash: tag `some break Cal's rule!`.

**sol1-bad** (no chapter)
- L1 header `Bad orders: Cal touches the block` (red).
- L2 Cal slides up to the block's left end (red ring where they touch); then the purple big block (3 spots wide) closes around
  Cal + Ann + Ben. Show the right end as the other option (ghost Cal on the right).
- L3 list the **4 inside orders**, one per row as said, each a 3-token mini row: `Cal Ann Ben`, `Cal Ben Ann`, `Ann Ben Cal`,
  `Ben Ann Cal`. Group them as 2 (Cal left) + 2 (Cal right). Row `2 × 2 = 4`.
- L4 one mini row with Cal on the left and a ghost Cal on the right, a big ✗ on "both ends at once" (one Cal only); tag
  `nothing counted twice`.
- L5 row of **5 things**: [Cal Ann Ben] big block + W X Y Z. Counter `5 things`.
- L6 row `5 × 4 × 3 × 2 × 1 = 120`.
- L7 row `4 × 120 = 480` labelled `bad orders` (red).

**sol1-answer** (no chapter)
- Row `1440 − 480 = 960` (≥ 72 px). Answer badge `960` + choice C chip lights success green; chime at the END of the line.

**sol2** (chapter "Solution 2: use the gaps")
- L1 fresh row: only W X Y Z standing (Ann, Ben, Cal waiting off to the side, y ≈ 700).
- L2 row `4 × 3 × 2 × 1 = 24` orders.
- L3 five gap markers appear: one before W, three between, one after Z, numbered `1`…`5`. Tag `5 gaps`.
- L4 the Ann-Ben block steps into one gap (e.g. gap 2); badge `5 choices`.
- L5 Cal steps into a different gap (e.g. gap 4) — at least one kid between him and the block; badge `4 choices`.
- L6 ghost Cal tries the block's gap: lands right beside the block, red ring + ✗, tag `touching!`, then fades.
- L7 Ann and Ben swap inside the block: `2 ways`.
- L8 row `24 × 5 × 4 × 2 = 960`, green check; small chime at line end.
- L9 tip chip: `Keep apart? Place everyone else first, then use the gaps.`

**traps** (chapter "Common traps") — one red trap card per choice, the correct `960` small in a corner.
- L1 card **E 1440**: row `2 × 720 = 1440`, tag `forgot Cal's rule`.
- L2 card **A 480**: row `4 × 120 = 480`, tag `that's the BAD orders`.
- L3 card **D 1200**: mini block with Cal on the LEFT end only (right end shown as an empty dashed slot).
- L4 row `2 × 120 = 240` (2 = Ann/Ben swap with Cal on the left: `Cal Ann Ben`, `Cal Ben Ann`).
- L5 row `1440 − 240 = 1200`, then ghost Cal pops onto the right end: tag `right end too!`.
- L6 card **B 720**: the three tokens Ann, Ben, Cal in a 3-spot block, shuffling through orders.
- L7 the six 3-token orders listed: `Ann Ben Cal`, `Ben Ann Cal`, `Cal Ann Ben`, `Cal Ben Ann`, `Ann Cal Ben`, `Ben Cal Ann`.
  Row `3 × 2 × 1 = 6` and `6 × 120 = 720`.
- L8 row `1440 − 720 = 720`.
- L9 `Ann Cal Ben` and `Ben Cal Ann` get red rings: Ann and Ben NOT touching, tag `pair split — not in the 1440`.
  Strike through the WHOLE row `1440 − 720 = 720` (including the result), not just one term.
- L10 habit card: `Only take away orders you counted in the first place.`

**variant** (chapter "Your turn: six kids")
- 6-spot row (same spot size, recentred: left edge x = 360 + i·204), tokens Ann, Ben, Cal, W, X, Y. Card: "Six kids stand in a
  row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many orders?"

**try2** pause card `<Countdown seconds={5}>`, variant card visible. Nothing that hints at 144 / 240 / 96 before this ends.

**variant-answer** (chapter "Six kids: the answer")
- L1 block forms; `5 things` (block, Cal, W, X, Y); row `5 × 4 × 3 × 2 × 1 = 120`.
- L2 row `120 × 2 = 240`.
- L3 the purple big block (Cal + pair) with its 4 inside orders as a small chip `4 inside orders`; row of `4 things` (big block,
  W, X, Y).
- L4 rows `4 × 3 × 2 × 1 = 24` and `4 × 24 = 96` (`bad`, red).
- L5 row `240 − 96 = 144`, answer badge `144` green; chime at line end.
- L6 W X Y alone in a row, row `3 × 2 × 1 = 6` ways; 4 gap markers numbered `1`…`4`.
- L7 block steps into a gap: `4`; Cal into another gap: `3`; Ann/Ben swap: `2`.
- L8 row `6 × 4 × 3 × 2 = 144`, check mark `It matches!`.

**recap** (chapter "Recap")
- L1 card: `Glue the kids who must touch` → `take away the orders where the third kid touches them` (as two stacked rows).
- L2 card: `Or: line up everyone else, then use the gaps`.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Spoken numbers per line (shown == said)
- intro: 1440. question L5: 480, 720, 960, 1200, 1440.
- sol1-glue: L2 six/five (6 things, 5 other kids); L3 6,5,4,3,2,1; L4 6×5×4×3×2×1=720; L5 2; L6 720×2=1440; L7 E.
- sol1-bad: L3 2×2=4; L5 five things, four other kids; L6 5×4×3×2×1=120; L7 4×120=480.
- sol1-answer: 1440−480=960, C.
- sol2: L1 four; L2 4×3×2×1=24; L3 five gaps (one each end + three between); L4 5; L5 4; L7 2; L8 24×5×4×2=960.
- traps: L1 1440; L2 480; L3 1200; L4 2×120=240; L5 1440−240=1200; L7 3×2×1=6, 6×120=720; L8 1440−720=720; L9 1440.
- variant: six kids. variant-answer: L1 5 things, 5×4×3×2×1=120; L2 ×2=240; L3 4 inside orders, three other kids;
  L4 4×3×2×1=24, 4×24=96; L5 240−96=144; L6 three kids, 3×2×1=6, four gaps; L7 4, 3, 2; L8 6×4×3×2=144.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
- Chip `AMC 8 Practice`. Hook (96 px): `Think it's 1440?` with `1440` in red.
- Figure: the 7-kid row big — Ann and Ben glued green in the middle, Cal (purple) a spot away with a red `?` over him
  (e.g. W X Ann Ben Y Cal Z). Never show 960, no captions, no choice row.

## meta.json text
- **title** (63 chars): `AMC 8 Practice: Counting Arrangements in a Row — Keep Cal Away!`
- **description** line 1: `AMC 8 practice problem on counting arrangements in a row with "next to" and "not next to" rules, solved by gluing a block and subtracting, and with the gap method. (Level 5 of 5)`
  Then: `Seven kids line up. Ann and Ben must stand together, but Cal can't stand next to either of them. How many orders work?`
  `Vantee shows two ways to count it, every trap in the answer choices, and a six-kid version for you to try.`
  Then a blank line and the chapter lines from `tts.py`.
- **pinned_comment**: `Seven kids stand in a row. Ann and Ben must stand next to each other, and Cal must not stand next to Ann or Ben. How many orders are possible? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_counting_template:c1-220"`, `"created": "2026-11-17"`, `"posts": []`.
