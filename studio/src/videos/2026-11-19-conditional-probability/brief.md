# Build brief: 2026-11-19-conditional-probability

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-12-expected-value` (same contest, probability, fractions everywhere),
`2026-11-12-recursion`. No `question_id`: `meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-conditional-prob"`,
`"mp4": "pending"` (app-first). Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (63 lines, `caption_digits: true` plus a `captions` map that writes fractions as 1/11, 22/37, P(A | B) …;
update the map if a line is reworded) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS,
and list it). The challenge scenes (`last-answer`, `challenge`) are NOT in narration.json yet: `challenges.py` adds them
later, just before `summary`. Build the summary so that insertion needs no change to it.
Line numbers below are 1-based within each scene. "On X" = the frame where the word X is spoken (use a `cue(scene, line, t)`
helper), not the line start. Nothing below may show a result before the word that says it.

## Colours (one per meaning, whole video, figure AND KaTeX)
- **B, the thing we know** (the "given" event, its cells, its count, `P(B)`) = amber `C.amber` #f59f0a; B cells tinted
  `rgba(245,159,10,0.28)` with a 3 px amber outline.
- **A and B** (the cells/branches we ask about, inside B) and every final answer = primary green `C.primary` #0cc281,
  cells tinted `rgba(12,194,129,0.45)`.
- **chances / branch labels** (1/2, 3/4, 1/16 …, 4/30 …) = violet `C.violet` #7b61ff.
- **outside B** (crossed out, didn't happen) = grey: fill `#e3e6ee` at 35 % opacity, numbers `C.muted`.
- Traps / wrong moves red `C.red` #ef4343; wrong choice chips grey with a red ✗; correct chip success green `C.green`.
- Marbles are physical colours, not meanings: red marble #e2504c, blue marble #2f6fe0, both with a white gloss dot, radius 30
  (26 in tables). Never tint a region blue (blue marbles own blue).
- The letters in KaTeX: `A` green, `B` amber, everywhere (formula card, traps, summary).
- Formula card **F** (≥ 96 px when first built, ≥ 56 px when small):
  `P({\color{#0cc281}A} \mid {\color{#f59f0a}B}) = \dfrac{P({\color{#0cc281}A} \text{ and } {\color{#f59f0a}B})}{P({\color{#f59f0a}B})}`
  with subtitle "the chance of A, once we know B" (44 px, muted). Condition chip under it: `P(B) \neq 0`.
- Tree rule chip **T** (from the `tree` scene on): `P(\text{red}) = \text{sum of its branches}` ("total probability").

## Figure G: the 6 × 6 dice grid (intro, says, proof, ex1, traps, Thumb)
Cells 92 × 92 px, pitch 98 (6 px gap), radius 10. Top-left cell at (230, 190); the grid spans x 230–812, y 190–778.
**Columns = the first die** (1 … 6 left to right), **rows = the second die** (1 … 6 top to bottom). Header row: die faces
(pip squares 64 px, slate pips) above each column centre at y 140; header column: die faces left of each row at x 160.
Small header labels `die 1` (above the top header, 44 px) and `die 2` (rotated, left). In ex1/traps the labels read `Ann`
(across) and `Ben` (down). Cells are blank (no "a,b" text: too small); default fill white, 2 px `C.line` outline.
Cell (c, r) centre = (276 + 98(c−1), 236 + 98(r−1)). The corner (6, 6) is bottom-right at (766, 726).
Right panel x 900–1860 for rows and the strip. Keep everything above y 860.

## The formula (intro)
- L1 frame 0: Figure G already on screen (no fade-in), all 36 cells white; two big dice icons at top right (1320, 260) and
  (1480, 260) showing "?". On "at least one six": column 6 and row 6 tint amber together (11 cells, the corner once), both
  dice icons show a 6 on one and "?" on the other. On "Both sixes": the corner cell turns green, pulses once.
  On "Not one in six": red chip `1/6` at (1400, 480) gets a red strike. On "ELEVEN": green chip `1 \text{ in } 11` pops
  beside it (1400, 620). Strong beat, chime at the END of the line.
- L2 "Hi, I'm Vantee.": the shared name clip; small card "Conditional probability" (72 px) slides in top right. Keep G.
- `why` (chapterless scene, still in "The formula" chapter, so the chapter is ≥ 10 s) L1: chip "AMC 10: chances that change
  when you learn something" under the card.

## What it says (says)
- L1 the grid resets to white, then the 36 cells pop in a quick wave (row by row, 2 frames each); counter `36 \text{ rolls, equally likely}` (amber-free,
  ink) on "thirty-six".
- L2 column 6 tints amber on "six plus six"'s first "six", row 6 on the second "six", the corner flashes on "minus the shared
  corner"; row `6 + 6 - 1 = 11` (amber 11) on "Eleven rolls".
- L3 corner green on "the corner"; row `\dfrac{1}{11}` on "one in eleven" (green 1 over amber 11).
- L4 the words "B = at least one six" (amber) and "A = both sixes" (green) appear as two labels top right (y 200, 270);
  then `P(A \mid B)` (72 px) on "P of A given B", the `\mid` glows with the tag "given" under it.
- L5 card F built term by term at (1380, 520): `P(A|B) =` on "P of A given B", the numerator on "P of A and B", the bar and
  denominator on "over P of B". ≥ 96 px. This is the "what it says" money shot; hold.
- L6 chip `P(B) \neq 0` under F, with a tiny note "B must be possible".

## Why it's true (proof) — the animation the builder must not improvise
Start: G with B amber (11 cells), corner green; F small at the top right (1380, 170, ~56 px).
- L1 on "Gray out": the 25 cells without a six fade to the outside-B grey (35 % opacity), in a diagonal sweep from the
  top-left cell (1, 1) to (5, 5), 2 frames apart (~50 frames total). On "didn't happen" a light grey ✗ stamp over the grey part.
- L2 on "Slide them together": the 11 amber cells fly ONE AT A TIME (8 frames apart, each flight 20 frames, ease-in-out)
  into a strip on the right: 11 cells of 74 px, pitch 80, at y = 420, x centres 960 + 80k (k = 0 … 10; 960 … 1760).
  Order: column 6 top to bottom first (cells (6,1)…(6,5) → k = 0…4), then row 6 left to right ((1,6)…(5,6) → k = 5…9), the
  green corner (6,6) last → k = 10. Ghost outlines stay where each cell left. Under the strip: amber brace and `11` on
  "new world", label "the new world: B" (amber, 48 px) at y 520.
- L3 the strip's green cell pulses; row `\dfrac{1}{11}` under the strip at (1360, 640) on "one over eleven" (green 1, amber
  11). On "count inside B": small chip `\dfrac{\#(A \text{ and } B)}{\#B}`.
- L4 two rows at (1360, 640) replacing the chip: `\dfrac{1/36}{11/36}` built on "one over thirty-six" (numerator) and
  "eleven over thirty-six" (denominator), violet; on "cancels" both `/36` get a red `\cancel` strike (each one struck), then
  `= \dfrac{1}{11}`. Under it, in small grey: `P(A \text{ and } B) \;/\; P(B)` aligned with the numerator/denominator.
- L5 the strip fades to 30 %; the grid comes back to full: all 36 cells white again, then column 6 (the first die is a six)
  tints amber on "FIRST die", corner green; row `\dfrac{1}{6}` (green 1 over amber 6) on "one in six"; on "one column, not
  the cross" a dashed amber outline of the whole cross flashes, then fades, leaving the column.
- L6 F scales up to the centre right (1380, 450, 96 px); the strip rejoins under it small. Hold 1 s.

## Trees: total probability (tree)
Figure T (tree, left to right). Root dot at (160, 480) labelled "coin". Bag nodes: **bag 1** at (520, 300), **bag 2** at
(520, 660), drawn as small sacks (110 × 120) with their marbles inside: bag 1 three red + one blue, bag 2 one red + one blue.
Branch root→bag violet labels `\tfrac12` (use `\dfrac`, 48 px) at the branch midpoints, above/below the lines.
Leaves (a marble icon, radius 30): bag 1 → red (880, 220), bag 1 → blue (880, 380); bag 2 → red (880, 580), bag 2 → blue
(880, 740). Branch labels violet: `3/4` and `1/4` (bag 1), `1/2` and `1/2` (bag 2). Product slots right of the red leaves at
x 1010 (no products on the blue leaves: they are never said). Row panel x 1180–1860.
- L1 the grid fades out; the root and the two root branches draw (25 frames each) with their `1/2` labels on "picks one of
  two bags". Chip "unequal chances → grow a tree" top right.
- L2 the bags draw with their marbles (bag 1 on "Bag one", bag 2 on "Bag two"); the four leaves draw after the bags, as
  marble icons only. The blue-leaf branch labels (`1/4`, `1/2`) may appear here as figure labels; the red-leaf labels wait:
  `3/4` appears on "three over four" (L3), bag 2's red `1/2` on its "one over two" (L4). On "We draw a red": a red marble
  icon with a "?" at the top right (1500, 200), chip `P(\text{bag 1} \mid \text{red}) = \,?`.
- L3 the path root → bag 1 → red glows; row `\dfrac12 \times \dfrac34` at the product slot builds on the words, then
  `= \dfrac38` (violet) on "Three eighths".
- L4 path root → bag 2 → red glows; `\dfrac12 \times \dfrac12 = \dfrac28` at its product slot (`2/8` on "Two eighths"; do not
  simplify to 1/4 on screen).
- L5 on "Cut the blue branches": both blue leaves and their branch segments go grey, dashed, with a small scissor ✂ mark at
  each cut. The two red ends turn amber (B = red). Row at (1500, 420): `P(\text{red}) = \dfrac38 + \dfrac28 = \dfrac58`
  (amber 5/8 on "five eighths"). On "total probability": chip T appears under it.
- L6 row at (1500, 600): `P(\text{bag 1} \mid \text{red}) = \dfrac{3/8}{5/8} = \dfrac35` — numerator `3/8` green, denominator
  `5/8` amber, `3/5` green on "three fifths", chime at line end. The question chip from L2 gets a green ✓.

## Example 1: Ann's dice (ex1, ex1-solve) — no answer choices
- ex1 L1 Figure G returns (white), labels `Ann` across the top and `Ben` down the left; two dice icons labelled Ann and Ben.
  L2 question card top right (x 900–1860, y 150–330, 48 px): "Given Ann's number > Ben's, P(Ann rolled a 6)?". No cells
  tinted yet.
- ex1-solve L1 labels under the card: "B: Ann > Ben" (amber) on "B", "A: Ann rolled a 6" (green) on "A"; chip
  "equal chances → count" on "we count".
- L2 the B cells tint amber column by column, ON the words: column 2 row 1 on "a two beats one roll" (1 cell), column 3 rows
  1–2 on "a three beats two" (2 cells), then columns 4, 5, 6 quickly (3, 4, 5 cells) on "up to a six beating five".
  B = the cells to the right of the diagonal (Ann's column > Ben's row), a staircase in the top right. Diagonal cells get a
  thin slate outline (ties: not in B).
- L3 count tags under columns 2–6 (`1`, `2`, `3`, `4`, `5`, amber, 48 px, at y 820 — above the captions) as said; row
  `1 + 2 + 3 + 4 + 5 = 15` (amber 15) on "fifteen rolls". Then column 6's five amber cells turn green on "five of them".
- L4 row `\dfrac{5}{15} = \dfrac13` (green 5 over amber 15; green 1/3 on "one third"), answer chip, chime at END of line.
  Small grey row `\text{no condition: } \dfrac16` on "one sixth".

## Example 2: even product (ex2, try2, ex2-solve)
Figure C: nine cards 120 × 160 px, radius 14, centres x = 285 + 150(i − 1) for i = 1 … 9 (285 … 1485), y = 270; number
1 … 9 on each (64 px). Neutral white cards, slate outline; no odd/even colouring before the pause.
- ex2 L1 the cards deal in left to right; three of them lift (cards 2, 5, 9, a sample pick, faces still showing their numbers,
  with a "?" — this sample is never used as a step). L2 question card (y 400–520, 48 px): "Given the product is even,
  P(the sum is even)?". L3 choice chips A `1/2`, B `11/21`, C `20/37`, D `22/37`, E `2/3` (`\dfrac`, 56 px) at y 640, as
  each is said. try2: pause card over this, countdown 5.
- ex2-solve (rows in a panel y 420–840, two columns: left x 120–960, right x 1000–1860; chips shrink to a strip at y 380):
  - L1 row `\binom93 = \dfrac{9 \cdot 8 \cdot 7}{6} = 84` (built on the words; 84 on "Eighty-four sets").
  - L2 the five odd cards (1, 3, 5, 7, 9) get a slate "odd" tag, the four even ones an "even" tag; row
    `\text{product odd} \iff \text{all 3 odd}: \binom53 = 10` (10 grey, these sets are outside B).
  - L3 row `B: 84 - 10 = 74` (amber 74 on "seventy-four").
  - L4 row `\text{sum even} \iff 0 \text{ or } 2 \text{ odd cards}`; then on "Both kinds hold an even card" a small note
    "→ always an even card → inside B" (amber).
  - L5 right column: `\text{3 evens}: \binom43 = 4` on "four sets"; `\text{2 odds, 1 even}: \binom52 \times 4 = 10 \times 4 = 40`
    ("ten" then "times four" then 40 on "Forty"). Both counts green.
  - L6 row `\dfrac{4 + 40}{74} = \dfrac{44}{74} = \dfrac{22}{37}` (green over amber; 22/37 on its words), chip D green, chime
    at END of line.
  - L7 chip B grey + tag `44/84` "÷ all 84" ✗; chip C grey + tag `40/74` "no all-even sets" ✗.
  - L8 chip A grey + tag "odd = even?" ✗.
  - L9 chip E grey + mini table: kinds `1 even | 2 evens | 3 evens` with ✓ ✗ ✓ (→ "2 of 3") on "two of three kinds work".
  - L10 their real counts appear under them on the words: `40 | 30 | 4` (verify.py: 40, 30, 4); chip E gets its red ✗ on
    "aren't equally likely".

## Example 3: four bags (ex3, try3, ex3-solve) — the payoff
Figure M: four sacks (150 × 170) in a row at y = 260, centres x = 360, 760, 1160, 1560, labels `bag 1` … `bag 4` under each
(48 px, y 380). Each holds four marbles in a 2 × 2 block: bag k has k red and 4 − k blue (bag 4 all red).
- ex3 L1 the bags draw in left to right with their marbles on "one, two, three and four reds". L2 a hand-free animation, NOT
  tied to any bag: a "?" bag (a fifth, plain sack at (960, 520), small) gives one red marble, a curved "put back" arrow
  returns it, a second red comes out; chip "both red (put back)". L3 two marbles leave the "?" bag side by side with a
  "no put back" tag, both showing "?"; question card (y 600–700, 48 px) "P(both red)?". L4 choice chips A `5/12`, B `7/12`,
  C `127/180`, D `59/80`, E `5/6` at y 780 as said. try3: pause card, countdown 5. No weights, no 1/16, 1/30 before ex3-solve.
- ex3-solve: the bags shrink (scale 0.55) and slide into a left column = the tree's bag nodes: bag k node at
  (300, 360 + 120(k − 1)) → y 360, 480, 600, 720. Root dot at (120, 540), branches root → each node (violet `1/4` labels on
  "one quarter", L1). From each node a horizontal branch runs right through a table (it is the tree, laid flat):
  column headers at y 270 (44 px, muted): x 560 "two reds, put back" | x 860 "new chance" | x 1160 "two more, no put back" |
  x 1460 "product". Values centred in each row (y as the node), 48 px `\dfrac`.
  - L1 root + four `1/4` labels. L2 column 1: `(3/4)^2 = 9/16` in bag 3's row on its words, then `1/16`, `4/16`, `16/16` in
    rows 1, 2, 4 on "one, four and sixteen sixteenths" (violet).
  - L3 from L1 on, each bag node also has a faint grey stub branch "not both red" (short, angled down-right, 44 px label on
    bag 1's stub only). On "Keep those branches" the four stubs are cut (dashed, ✂) and fade. On "The quarters match": the four `1/4` labels flash together and get small strikes
    (each one struck). Then column 2 fills: `1/30`, `4/30`, `9/30`, `16/30` (amber-free; violet) on "one, four, nine, sixteen",
    and a brace `1 + 4 + 9 + 16 = 30` on "thirty". Bag 4's row glows (favourite) — no word for it, keep it subtle.
  - L4 column 3: `0` in row 1 on "zero"; `\tfrac24 \times \tfrac13 = \tfrac16` in row 2 on its words.
  - L5 `\tfrac34 \times \tfrac23 = \tfrac12` in row 3, `1` in row 4 on "so one".
  - L6 chip "total probability: multiply along, then add" over the product column header.
  - L7 column 4 fills on the words: row 2 `\tfrac{4}{30} \times \tfrac16`, row 3 `\tfrac{9}{30} \times \tfrac12`, row 4
    `\tfrac{16}{30} \times 1`; row 1 shows a muted `0` (bag 1 adds nothing; not said, so no arithmetic in it).
  - L8 the product cells convert to `4/180`, `27/180`, `96/180` on "four", "twenty-seven", "ninety-six" (green), then a sum card
    slides in at the top (where the bags were, y 150): `\dfrac{4 + 27 + 96}{180} = \dfrac{127}{180}` — green 127/180 on its
    words, strong motion beat (the three products fly into the sum, chip C pops green), chime at END of line.
  - L9–L10 the table dims to 30 %; choice chips return large at y 420 with tags under them (44 px) at y 520–640: A `5/12`
    "all bags ¼" ✗ on "skips step one"; B `7/12` "weights 1:2:3:4" ✗ on "one red, not two"; D `59/80` "put back again" ✗ on
    "puts the marbles back"; E `5/6` "one red" ✗ on "ONE more red". Every wrong chip grey with a red ✗.

## Common traps (traps)
Two small grids side by side (cell 60, pitch 64): left grid top-left (120, 200), right grid top-left (1020, 200), each with
`Ann` across and `Ben` down and their own headers (pip faces 44 px).
- L1 left grid: Ann's column 6, rows 1–5 green (5 cells). Red row under it `\dfrac{5}{36}` ✗ with all 36 cells outlined red
  on "all thirty-six"; on "we KNOW Ann is higher" the 5/36 gets a red strike and the staircase B tints amber (the world we
  should divide by).
- L2 right grid: B = Ann's column 6 (6 cells, amber); higher = rows 1–5 green; row `P(\text{higher} \mid \text{six}) = \dfrac56`
  on "five times out of six".
- L3 left grid shows the staircase B (amber) with the 5 green cells again; row `P(\text{six} \mid \text{higher}) = \dfrac13`.
  On "P of A given B is not P of B given A": big row `P(A \mid B) \neq P(B \mid A)` (A green, B amber) centred at y 760.

## Summary (the screenshot frame)
Card centred: F big (96 px) + "Knowing B shrinks the world to B" (L1). L2 two mini panels under it: left "equal chances →
count inside B" with a tiny G showing the amber cross + green corner; right "stages → tree: keep B branches, ÷ their total"
with a tiny T (red ends amber, blue ends dashed). L3 three one-line reminders (48 px, no answers): "Ann's dice: count inside
Ann > Ben", "Cards: B = not all odd", "Four bags: update, then predict". Last line =
`<SignOff start={at(scene, 3, 0.1)} text="Stay curious!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `1 in 6?` (96 px, red) / `Both Sixes` (72 px). Figure: G big with the amber cross
and the green corner, a die icon showing a 6. F may appear small. Never 1/11 or any example's answer (1/3, 22/37, 127/180).

## Meta
`videos/2026-11-19-conditional-probability/meta.json` is written (`mp4: pending`, no `pinned_comment`: `challenges.py` writes
it). The builder only adds the chapter lines from `tts.py` after the description's third paragraph line (before the MAA footer).
