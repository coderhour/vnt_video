# Builder brief: 2026-12-31-count-with-restrictions (AMC 10 Core Strategies #4: Count with restrictions)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow
math-explainer steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a
line only when TTS mishears it, and list every reworded line. The `last-answer` / `challenge` scenes are added by
`challenges.py` (never by hand). Structure, captions, SignOff, Thumb and PauseCard: copy from a built AMC 8 strategy video
(e.g. `2026-11-24-parity`). Voice: default. `caption_digits` is on. 75 lines, ≈ 7.5 min.

## Visual language

- **Grid colours** (intro, ex3, thumbnail, short's last question only): blue `#3b82f6`, orange `#f59e0b`, purple `#7b61ff`; an empty
  square is white with a grey outline. Put a small letter B / O / P in each coloured square (colour-blind safe).
- **Tool colours**: glue = accent `#0cc281` (thick outline round a block), gap = dashed grey slot that turns accent when taken,
  fussy = a gold star badge on the person, seat or column. Error `#ef4343`, success `#21c45d`.
- **People, animals, floats** are drawn shapes (no emoji font) with a name label under each. Cats = grey, labelled A, B, C;
  dogs = brown, labelled 1, 2. All different: the labels must always be readable.
- **Slot row** (reusable): a row of boxes at the bottom, one per step, a count dropping into each, "×" between them, "=" and the total.
- **Signature motion**: things slide into place one at a time (a dog drops into a gap, a block snaps shut with a glue click, a column
  fills), and at that moment its count drops into the slot row. Use it in demo, ex1, ex2-solve, ex3-solve.

## Scenes (what is on screen, on which line; lines count from 0)

- **intro**: frame 0 = the 2 × 5 grid (squares 150 px, gap 12, centre (960, 500); columns 1–5 left to right), empty, three colour chips above it.
  Line 0: labels "3 colors", "10 squares"; squares fill at random, two equal neighbours flash red, "How many ways?". No blue rule yet, no answer.
  Line 1: a scrolling list of tiny grids is struck out, then the grid empties and one column drops in. Line 2: Vantee.
  Line 3: title card "Count with Restrictions", subtitle "first · glue · gaps".
- **signals**: three snippet cards, phrase swept: 1 "…**next to each other**…" and "…**no two next to each other**…"; 2 "**only** Mom or Dad can drive",
  "**must** sit in the back", "**can't be first**"; 3 "**every row** has…", "**no two neighbors** match".
- **steps**: numbered rows ① Fussiest rule first (gold star) ② Together → glue; Apart → gaps (two mini pictures: line 1 shows two tokens snapping into one
  block; line 2 shows tokens with dashed gaps) ③ Slot by slot, multiply ④ Same count every time? One row per line; lines 1 and 2 are both row ②.
- **demo**: line 0: cats A, B, C and dogs 1, 2 at the top, rule chip "dogs not next to each other". Line 1: cats slide to x = 560, 960, 1360 (y = 520);
  slot row "3 × 2 × 1 = 6". Line 2: four dashed gaps at x = 360, 760, 1160, 1560, numbered 1–4; the two end ones pulse on "one at each end".
  Line 3: dog 1 tries the four gaps, drops into gap 2 ("4 choices"); dog 2 sees three lit gaps, drops into gap 4 ("3 choices"). Line 4: cats B and C, between
  the dogs, pulse. Line 5: slot row "6 × 4 × 3 = 72".
- **safe**: line 0: dog 1 hops through gaps 1–4; each time exactly three gaps stay lit, tag "3 left". Line 1: the finished line splits into "cat order" + "dog 1: gap 2" +
  "dog 2: gap 4", and back; stamp "built exactly once".
- **ex1**: car from above, facing LEFT: front seats at x = 700 (driver at y = 640, passenger at y = 400), back seats at x = 1120 (y = 400, 520, 640); steering wheel by the
  driver. Five people chips on the right: Mom, Dad, Mia, Leo, Zoe. Line 0: labels "2 in front", "3 in back". Line 1: rule chips "Mom or Dad drives", "Leo: back".
  Line 2: gold stars on the driver's seat and Leo. Line 3: Mom and Dad alternate in the driver's seat, slot "2". Line 4: Leo tries the three back seats, slot "3".
  Line 5: the other three fill in, slot "3 × 2 × 1 = 6". Line 6: "2 × 3 × 6 = 36" green. Line 7: car reset with a parent driving; Mia sits in the back → "Leo: 2 seats"; Mia moves to the front
  → "Leo: 3 seats". Line 8: "2 or 3?" red, then Leo first → "always 3" green.
- **ex2 / try2**: a street, the parade drives LEFT, so first = leftmost; "first" and "last" labels at the ends; seven places at x = 300 … 1620 (step 220), y = 520. Floats: band, dragon, ship, clown,
  rocket, castle, robot. Rule chips on lines 1 and 2. Choices A 72, B 144, C 240, D 288, E 432. PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: line 0: sweep "right next to". Line 1: dragon–band–ship, then the flip ship–band–dragon, slot "2". Line 2: the block gets its glue outline; five things, count badges 1–5.
  Line 3: five spots, first and last crossed for the clown, three lit; slot "3". Line 4: other four fill, slot "4 × 3 × 2 × 1 = 24". Line 5: "2 × 3 × 24 = 144", choice B green.
- **ex2-check**: A "forgets the flip: 3 × 24 = 72". C "forgets the clown: 2 × 120 = 240". D "2 × 2 × 3 × 24 = 288", with dragon and ship both in front of the band, crossed out (two floats
  can't share that spot). E "6 × 3 × 24 = 432", with dragon–ship–band crossed out.
- **ex3 / try3**: the intro grid; line 1: a gold star over column 3 and a "no blue" chip pointing at it. Choices A 32, B 81, C 162, D 324, E 486. PauseCard.
- **ex3-solve**: line 0: star on column 3, small repeat arrows between columns. Line 1: column 3 = orange over purple, flips to purple over orange, slot "2".
  Line 2: column 3 = orange over purple; in column 4 the top square splits into two branches, blue and purple. Line 3: blue branch: bottom orange, "1 choice". Line 4: purple branch: bottom blue or
  orange, "2 choices". Line 5: "1 or 2?" red, a red X on "square by square". Line 6: the three finished columns side by side (blue/orange, purple/blue, purple/orange), glue outline, "1 + 2 = 3".
  Line 7: recolour the start column to another pair (e.g. blue over purple): the three options recolour with it, still "3 ways". Line 8: columns 4, 5 then 2, 1 fill outward, a "3" on each,
  "3⁴ = 81". Example fill, left to right, top/bottom: P/B, B/O, O/P, P/O, O/B. Line 9: "2 × 81 = 162", choice C green (strong beat + chime).
- **ex3-check**: A "2 × 2⁴ = 32", the swap column (purple over orange, next to orange over purple) lit as the missing one. B "1 × 81 = 81". D "2 × 2 × 81 = 324", middle column orange over
  orange crossed out. E "6 × 81 = 486", label "the opening question: no blue rule yet".
- **traps** (red cards): line 0: demo's cats with only the two inside gaps lit: "6 × 2 × 1 = 12" red, "72" green. Line 1: digit cards 1–5, three empty boxes, last box tagged "even".
  Line 2: front first: 1 3 _ → "2 choices", 1 2 _ → "1", 2 4 _ → "0". Line 3: last box first: "2 × 4 × 3 = 24". Line 4: dog dog cat dog cat cat; "not all together" ✓, "all apart" ✗, the first two dogs circled.
  Line 5: "at least one…" → label "Core Formula: Complementary Counting". Line 6: two identical unlabelled dogs, four gaps, "choose 2 of 4" → label "Core Formula: Combinations".
- **tips**: line 0: bars "glued 4! × 2 = 48" and "apart 72". Line 1: they join: "48 + 72 = 120 = 5!". Line 2: free block of three "3! = 6", band block "2". Line 3: "count keeps changing?" → "another order" / "a bigger slot" → "cases".
- **summary** (screenshot frame): title "Count with Restrictions"; SIGNALS (next to each other · a fussy person or seat · a rule that repeats); STEPS (fussiest first · together: glue, apart: gaps ·
  slot by slot · same count every time?); hook "Don't list them. Build them!". Last line: `SignOff` text "Keep counting!".

Every number the voice says is on screen at that moment; add no others. No contest name in the video: `badge="Core Strategy"`.

## Thumbnail (`Thumb`, ThumbFrame)

Chip "AMC 10 Strategy", hook "Neighbors Can't Match!", the 2 × 5 grid big, columns 1, 2, 4 filled (as in the ex3-solve fill) and columns 3, 5 empty with "?". No count.

## Short (`short/`)

Chip "Core Strategy", 30–40 s: `hook` "Math strategy! Three cats, two dogs, one line. The dogs can't be next to each other. How many ways?" → `steps`: the demo (cats, four gaps, dogs drop in, 72)
→ `use`: ex1's car (2 × 3 × 6 = 36) → `reveal` (written by `challenges.py`: the ex3 question). Last frame = the hook's cats and gaps.

## As built (Dec 31; where the scenes differ from the plan above)

- Drawn data lives in `figures.json` (grids, orders, seats, bars); `verify.py` checks it, so change it there only.
- ex1: car on the left (front seats x 420, back seats x 790), people, rules and slots on the right. ex3-solve: grid on the left, the column tree on the right.
- Parade before the pause: rocket, band, castle, dragon, clown, ship, robot (breaks the band rule on purpose). Dogs are "dog 1 / dog 2", gaps "gap 1–4", so the numbers can't be mixed up.
- demo also lists the six cat orders; `safe` keeps one small record per gap of dog 1. The line "Also, learn when NOT to use this" first crosses out three slots.
- `short/` is not built (app preview first).
