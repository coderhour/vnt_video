# Build brief: 2026-11-12-divisibility-rules

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-divisibility"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (74 lines, `caption_digits: true` + a few `captions` overrides) and `verify.py` are the contract: do not
change maths or meaning (reword only for TTS, and list every reworded line). Line numbers below are 1-based within each scene.

TTS risks to watch in `--check`: the bare letter "A" in "three, A, seven, B" / "plus A plus B" may be heard as the article;
the sanctioned reword is "the letter A" (once per line, then "A"). "nine elevens" / "eleven nines" (plural number words):
if misheard, "nine groups of eleven" / "eleven groups of nine". "seven and B" (ex2-solve L3) is "seventy-B" on screen.

## Colours (one meaning each, whole video, figure AND KaTeX)
- **Kept pieces / "made of nines"** (the part the divisor already covers: nines, fours, eights, elevens) = primary green
  `C.primary` #0cc281 fill at ~35 % with a 2 px green outline. In proof3 the elevens are violet `C.violet` #7b61ff instead (so
  nines and elevens never look alike).
- **Extras** (the cubes snapped off; the digit sum; the alternating sum; the small piece a rule looks at: last digits) =
  amber `C.amber` #f59f0a, solid fill. **Holes** (proof3, a place one cube SHORT) = an empty square, 3 px amber DASHED outline
  with a small `−` inside. A cube and a hole that meet cancel (both shrink to nothing, soft pop).
- Blocks at rest before the split: neutral pale fill (#e8edf5 light / matching dark token) with a 1.5 px slate grid.
- Divisors (9, 3, 4, 8, 11, 36, 99) in KaTeX = violet when they are "the number we test for". Answers success green,
  traps red `C.error` #ef4343, wrong-choice chips grey.
- Digit tiles (used for every written number in the video: 742, 47□2, 3A7B, 1111…): 88×110 px rounded tiles, 72 px Nunito
  bold digits, 12 px gap; the "box" is a dashed empty tile; letters A, B are violet-outlined tiles.

## Layout (all stage content above y ≈ 860)
- **Figure band** y 130–420 (blocks), **extras tray** at the right of the band, **rows band** y 470–840 (KaTeX ≥ 56 px, one
  idea per row, ≤ 4 rows visible; scroll older rows up/fade them). Longest row must end before x ≈ 1880.

## Figure B: place-value blocks (proof1, proof2, proof3, trick, Thumb, short) — THE key visual, build it exactly
Front view, flat 2D (no isometric). **Cube = 26 px** square. **Rod** = 1 × 10 cubes standing up (26 × 260 px). **Flat** =
10 × 10 cubes (260 × 260 px), drawn with its cube grid. Cube grid coordinates below: (col, row) with row 0 at the BOTTOM.
342 layout, bottoms on y = 410 px:
- flats F1, F2, F3 at x = 80, 360, 640 (each 260 wide);
- rods R1–R4 at x = 940, 986, 1032, 1078 (26 wide, 20 gap);
- single cubes U1, U2 at x = 1140, 1186 (bottom row).
- extras tray: dashed rounded box x 1300–1840, y 150–410, label "extras" (48 px, amber) above it; extras land in it in a
  row-major grid of 26 px cubes with 10 px gaps (left to right, then a new row), so 3 + 4 + 2 = 9 sits as one row of 9.
Moves are PURE TRANSLATIONS (lift 30 px, slide, drop), ~25 frames each, one piece at a time but quick (staggered 8 frames
for the copies of the same move).

**proof1** (blocks start neutral):
- L1 the digit tiles `3 4 2`, small (56 px tiles), above the flats on the left (x 80–340, y 60–120; the top right is the
  badge's), then the blocks drop in place, hundreds → tens → ones.
- L2 labels under the groups (48 px): `3 hundreds`, `4 tens`, `2 ones`; each tile of `342` glows when its group is named.
- Tray slots: slots 1–3 = flats' extras, 4–7 = rods' extras, 8–9 = ones. At the start of L3 slots 1–3 show as faint dashed
  reserved squares, so the tray always reads flats | rods | ones.
- L3 each rod's TOP cube (row 9) lifts off and flies into tray slots 4–7, rods R1→R4 in turn (4 amber cubes). Each rod that is
  left (9 cubes) turns green, small label `9` above it. Row: `10 = 9 + 1`.
- L4 each flat's TOP-RIGHT corner cube (col 9, row 9) lifts off into the reserved slots 1–3, F1→F3 (3 more amber cubes). Row: `100 = 99 + 1`.
- L5 **99 = 11 nines, visibly** on F1 only (then copy the tint to F2, F3): the 9 × 9 core (cols 0–8, rows 0–8) splits into 9
  green columns of 9 (thin white gaps between them), plus the right strip (col 9, rows 0–8) = 1 green nine, plus the top strip
  (row 9, cols 0–8) = 1 green nine. A small counter counts the eleven green strips `1 … 11` on F1. Row: `99 = 11 \times 9`.
  Now every kept piece is green.
- L6 the two single cubes slide into slots 8–9 (amber). The tray shows three groups with labels under them: `3` (from flats),
  `4` (from rods), `2` (ones). Extras counter at the tray's top right ticks 3 → 7 → 9 as each group is named.
- L7 the tray's labels merge into the row `3 + 4 + 2` with an amber bracket to the tiles `3 4 2`: chip `digit sum`.
- L8 rows (each on its own line):
  `342 = 3 \times 100 + 4 \times 10 + 2`
  `= 3 \times (99 + 1) + 4 \times (9 + 1) + 2`
  `= ({\color{green}3 \times 99 + 4 \times 9}) + ({\color{amber}3 + 4 + 2})`
  with labels under the two brackets: `nines` (green) and `extras` (amber).
- L9 the 9 tray cubes snap together into ONE green rod of 9 (soft chime at line end). Rows: `3 + 4 + 2 = 9`,
  `342 = 9 \times 38` ✓ (green). Do NOT show 38 before this line.
- L10 one green nine (any rod) splits into three groups of 3 (white gaps), label `9 = 3 × 3`; pill "same rule for 3". Hold 1 s.

**proof2** (4 and 8; blocks neutral again, F1 only, centred-left; the 342 rows clear):
- L1 F1 splits into four 5 × 5 quarters (cols 0–4 / 5–9 × rows 0–4 / 5–9), quarters slide apart 12 px, tinted green, label
  `25` on each. Row: `100 = 4 \times 25`.
- L2 a row of 10 flats, small (≈ 70 px each), labelled `a thousand = 10 flats`, each showing the same quarter lines (green). No
  example number here (none is spoken). Then a place-value header `thousands | hundreds | tens | ones` (48 px): `thousands`
  and `hundreds` greyed with a green check "made of flats", the last two columns `tens | ones` boxed amber, label `last 2 digits`.
- L3 a 10 × 10 × 10 thousand cube drawn as a simple isometric box (≈ 260 px, this is the only 3D drawing), its edges split at
  halfway on all three axes into eight 5 × 5 × 5 cubes (green), label `125` on a front one. Row:
  `1000 = 8 \times 125`; small note `bigger places = thousands`. Header now: `thousands` greyed, `hundreds | tens | ones` boxed amber, label `last 3 digits`.
  IMPORTANT: a flat does NOT split into eights (100 = 8 × 12.5): never draw a flat cut into 8 pieces.

**proof3** (11; violet elevens, amber cubes/holes):
- L1 a single rod of 10 stands next to a dashed 11-slot outline (1 × 11, 26 × 286 px, violet dashed). The rod fills the bottom
  10 slots; the top slot shows an amber HOLE with `−`. Row: `10 = 11 - 1`. The 11-slot outline turns solid violet = "one
  eleven, minus one".
- L2 a flat of 100: snap its corner cube (col 9, row 9) off as an amber `+` extra. The remaining 99 shows **9 L-shapes of 11**:
  L-shape i (i = 0…8) = row i (cols 0–9, 10 cubes) + the cube at (col i, row 9). Colour the nine L-shapes alternating
  violet / lighter violet so each L is readable; light them one after another (fast, 6 frames apart). Rows:
  `100 = 99 + 1`, `99 = 9 \times 11`.
- L3 a thousand (the isometric box from proof2, untinted) with a violet dashed outline of ONE more cube beside it labelled
  `1001 = 11 × 91`, and an amber hole `−1`. Row: `1000 = 1001 - 1`. (No 7 or 13 anywhere.)
- L4 place-value header `thousands | hundreds | tens | ones` with signs under it, appearing right to left as said:
  `+` (ones), `−` (tens), `+` (hundreds), `…` (and so on). Signs in amber. The ones-column `+` must appear first: the sign
  convention matches `says` L6 ("plus the ones, minus the tens…").
- L5 935 as compact blocks (not to scale with Figure B, which is fine): 9 flats as 100 px squares in one row (x 60–1024,
  8 px gaps), 3 rods 22 × 100 px (x 1044, 1078, 1112), 5 cubes 22 px (x 1140–1274, 6 px gaps), bottoms on y = 410; tray at x 1300+ as before. Each flat drops 1 amber `+` cube in the tray, each rod adds 1 amber hole,
  the 5 ones go in as cubes: tray shows `+9` cubes, `−3` holes, `+5` cubes. Then 3 holes and 3 cubes cancel in pairs (pop),
  leaving 11 cubes, which snap into one violet eleven. Row: `5 - 3 + 9 = 11` ✓. Rows of the expansion (one per
  line, small 48 px under the figure if space, else only the last two):
  `935 = 9 \times (99 + 1) + 3 \times (11 - 1) + 5`, `= (9 \times 99 + 3 \times 11) + (5 - 3 + 9)`.
  At the end of L5 (on "eleven times eighty-five"): row `935 = 11 \times 85` ✓ (green). Do NOT show 85 before that.

**trick** (the hook's payoff):
- L1 digit tiles `7 4 2` and `4 2 7` side by side (left / right halves); tiles of the second fly from their places in the first
  (show the scramble), chip `digit sum stays the same`.
- L2 under each: `7 + 4 + 2 = 13`, `4 + 2 + 7 = 13` (amber 13s).
- L3 each number as a compact block picture: a green block labelled `nines` (no number on it) + an amber tray of 13 cubes
  (row of 10 + 3). Then a big `−` between them: the right tray's 13 cubes and the left tray's 13 cubes cancel pairwise
  (13 pops, staggered). Rows: `742 = 7 \times 99 + 4 \times 9 + 13`, `427 = 4 \times 99 + 2 \times 9 + 13`.
- L4 row `742 - 427 = 3 \times 99 + 2 \times 9 = 315` (all green), and only green blocks remain; tie-back card
  "Not magic: place value!" (≥ 72 px). Hold 1.5 s.

## Intro and the rules card (intro, says, summary)
- **intro** L1 (frame 0: tiles `7 4 2` already on screen, top centre, no fade-in): tiles shuffle (pure slides, each tile its own
  path, 30 frames) into a second row `4 2 7` while the first row stays; on "Subtract" a `−` and a bar appear, then
  `3 1 5` lands under the bar. L2 a violet chip `÷ 9 ✓` pops beside 315 on "multiple of nine"; then a "?" on a ghost row of
  4 blank tiles shuffling (= "ANY number"). Title card "Divisibility Rules" (≥ 96 px) on "I'm Vantee". No `35`.
- **says** builds THE RULES CARD (centre, ≥ 64 px rows, a two-column table; divisor violet, test amber), one row per line:
  L2 small definition pill `divisible by 9 = no remainder` (no table yet). L3 row `2 · 5 · 10 | last digit` (with three
  mini-examples in amber after it as said: `even`, `0 or 5`, `0`). L4 rows `4 | last 2 digits`, `8 | last 3 digits`.
  L5 row `3 · 9 | digit sum`. L6 row `11 | alternating sum` with `+ones − tens + hundreds …` under it (48 px).
  L7 the "test" column glows, caption-style note on the card: `divisible ⇔ its small piece is` and `whole numbers`.
  L8 tiles `3 1 5` → row `3 + 1 + 5 = 9` ✓. L9 row `315 = 9 \times 35` ✓. Card stays to the end of the scene (hold 0.5).
- **summary** (screenshot frame): the rules card again (same layout), the 342 picture small at its side (green nines +
  amber tray of 9), headline `Peel off what the divisor covers` (L1). L2 card rows glow in the order said. L3 three mini
  reminders: `47□2 → digit sum`, `36 = 4 × 9`, `111…1 and 99`. Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Read the digits!" />` (`at` is 0-based: line 4).

## Example 1 (ex1, ex1-solve) — bank c1-011, no choices on screen
- ex1 L1 tiles `4 7 □ 2` (box = dashed tile), violet chip `÷ 9`. L2 the box pulses with "?".
- ex1-solve L1 pill "Which rule? → digit sum" (links to the card row `3 · 9 | digit sum`, small); the 4, 7, 2 tiles glow amber,
  row `4 + 7 + 2 = 13`. L2 a number band 13 … 22 (ticks for 13–22, 48 px numbers only at 13 and 22), the range shaded;
  row `13 + \square`. Do NOT mark 18 yet. L3 the one multiple of 9 inside the band appears: 18 marked green (no other multiples drawn), row `18 - 13 = 5`; the box tile fills with `5` — answer reveal,
  chime at END of line. Do NOT show 5 before L3. L4 row `4752 = 9 \times 528` ✓.

## Example 2 (ex2, try2, ex2-solve) — bank c1-004; choices (A)1 (B)2 (C)3 (D)4 (E)6, answer (B) 2
- ex2 L1 tiles `3 A 7 B` (A, B violet-outlined letter tiles), chip `÷ 36`. L2 "how many (A, B)?" L3 choice chips 1, 2, 3, 4, 6.
- try2: `PauseCard`, `<Countdown seconds={5}>`, tiles + chips stay visible small.
- ex2-solve L1 `36 = 4 \times 9`, pill "share no factor except 1". L2 two test boxes side by side: `÷ 4` (left), `÷ 9` (right).
- L3 in the ÷ 4 box: the last two tiles `7 B` boxed amber; a strip 70 71 … 79 with 72 and 76 lit green, the others grey
  (all 10 shown, 48 px); `B = 2` or `B = 6`.
- L4 in the ÷ 9 box: row `3 + A + 7 + B = 10 + A + B`.
- L5 branch row `B = 2`: `12 + A`, a band 12…21 with 18 lit, `A = 6`. L6 branch `B = 6`: `16 + A`, band 16…25, 18 lit, `A = 2`.
- L7 the two numbers as tiles `3 6 7 2` and `3 2 7 6`, a counter chip `2` and choice chip (B) 2 turns green — answer reveal, strong
  beat, chime at END of line. Do NOT show the count `2` (as a count, chip or "2 numbers") before L7; the digit values B = 2 / A = 2
  in L3–L6 are fine.
- L8 chip 1 grey + tag `stopped early`; chip 4 grey + tag `÷4 on B alone`. L9 chip 6 grey + tag `only "B even"`; chip 3 grey + tag `each B → one A`.

## Example 3 (ex3, try3, ex3-solve) — bank c2-136; choices (A)9 (B)11 (C)18 (D)22 (E)99, answer (C) 18
- ex3 L1 tiles `1 1 1 1`, then a long ghost row of 1-tiles running off to the right with `…`. Chip `÷ 99`. L2 counter `ones: ?`.
  L3 choice chips.
- try3: PauseCard as above.
- ex3-solve L1 `99 = 9 \times 11`, pill "share no factor except 1", test boxes `÷ 9` | `÷ 11`.
- L2 ÷ 9 box: `digit sum = number of ones` → `must be a multiple of 9`. Do NOT list 9, 18, 27 … here.
- L3 ÷ 11 box: a row of 1-tiles with signs under them right to left `+ − + − …` (amber), row `1 - 1 + 1 - 1 \dots`.
- L4 6 tiles: they pair up (bracket each `+1 −1` pair) and each pair pops to `0`; row `= 0`, chip `0 is a multiple of 11` ✓.
- L5 7 tiles: three pairs pop, one tile left glowing, row `= 1` ✗ red. Box conclusion: `even number of ones`.
- L6 row `multiple of 9` + `even` → `18` (number line of multiples 9, 18 with 9 greyed "odd", 18 lit) — answer reveal, chip (C)
  green, strong beat, chime at END of line. Do NOT show 18 before L6.
- L7 chip 9 grey + tag `÷9 ✓ ÷11 ✗ (odd)`. L8 chip 11 grey + `÷9 ✗ ÷11 ✗`; chip 22 grey + `÷11 ✓ ÷9 ✗`. L9 chip 99 grey +
  `odd → ÷11 ✗`, red tag `not a multiple of 99!`.

## Traps (red cards, one per trap)
- L1 card "Trap 1: last digit only for 4". L2 tiles `1 4`: the `4` boxed red, red `14 ÷ 4 ✗`; then a
  rod of 10 that does NOT split evenly into fours (two groups of 4 outlined, the last 2 cubes red, no numbers on the groups),
  label `10 isn't a multiple of 4`.
- L3 card "Trap 2": `12` passes `÷4 ✓ ÷6 ✓` but red `÷24 ✗`. L4 `4 = 2 × 2`, `6 = 2 × 3`: the shared `2` circled red; green
  pill `4 and 9: share only 1 ✓`.
- L5 card "Trap 3": tiles `5 7`, row `5 + 7 = 12`, `÷3 ✓` (green), `÷9 ✗` (red).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why Add` / `the Digits?` (96 px; check the 560 px column), figure: the 342 blocks
(3 flats, 4 rods, 2 cubes) big with the snapped-off amber extras flying toward an amber `3 + 4 + 2` (no `= 9`), kept pieces green.
The rules card may NOT appear (too much text). Never an example's answer (no 5, 2, 18, 38, 85).

## Meta
Already written: `videos/2026-11-12-divisibility-rules/meta.json`. Add the chapter list from `tts.py` into the description
after the third line (blank line before and after it), as in the model videos. Poster: from `Thumb`. Render:
`.claude/skills/math-explainer/scripts/render.sh 2026-11-12-divisibility-rules <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Write `short/narration.json` with these lines (≈ 33 s; `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true per math-short):
- **hook**: "AMC eight trick! Why does adding the digits tell you if nine divides a number?" Frame 0 = digit tiles `3 4 2`
  (big, ≈ 120 px tiles) with `÷ 9 ?` above, the 342 blocks below them (cube ≈ 30 px, flats stacked 3 in a column if needed to fit
  1080 width: flats in a row at 30 px = 3 × 300 + gaps is too wide → put the 3 flats in a row at cube 24 px = 240 px each,
  rods + cubes on a second row). No fade-in.
- **proof** (≈ 16 s): "Three hundred forty-two is three hundreds, four tens and two ones." / "Snap one cube off every ten and
  every hundred. What's left is all nines." / "The extras: three plus four plus two, the digit sum!" / "Nine extras make
  one more nine. So nine divides three hundred forty-two." — reuse proof1's moves (rods' top cubes, flats' corner cubes fly to
  the tray with whoosh, kept pieces go green, the 99 = 11 nines strip tint, tray counter 3 → 7 → 9, the tray snaps into a green
  rod of 9 with `342 = 9 × 38`). Something changes every 2–3 s.
- **use** (≈ 7 s): "So for four, seven, box, two, the box is five!" — tiles `4 7 □ 2`, row `4 + 7 + 2 = 13`, `18 − 13 = 5`;
  answer chip `5` pops on "five" (riser 31 frames before, chime at line end), box tile fills.
- **reveal** (≈ 5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; last frame returns to frame 0's figure (tiles `3 4 2` + blocks, same place) for a clean loop.
Every number in the short comes from the long video (342, 3, 4, 2, 9, 38, 4752's digits, 13, 18, 5), checked in verify.py.
Run the short's voice through the same `tts.py --check` + `name_check.py` loop.
