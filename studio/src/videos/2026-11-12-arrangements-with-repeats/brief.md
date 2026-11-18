# Build brief: 2026-11-12-arrangements-with-repeats

AMC 10 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`; sibling `2026-11-12-combinations` (same
"count in order, then divide out the repeats" proof idea; reuse its look for list chips if handy). No `question_id`:
`meta.json` has `"contest": "AMC 10"`, `"formula": "amc10-repeats"`. Badge (Explainer `badge` prop): `AMC 10 Core Formula`.
`narration.json` (78 lines, ≈ 8–8.5 min) and `verify.py` are the contract: do not change maths or meaning (reword only for
TTS, and list it). It uses `"caption_digits": true` plus a `"captions"` override map (lines where "one" is a number and the
tag names O₁/O₂). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene.
Likely TTS reword spots (reword only if `--check` flags them): spelled letters "P, A, A" / "P, A, P, A, A, Y" (ex3-solve
L5, L7, L9), "O one … T two" (proof1 L1, L4), the word "TOOT", and the digit lists in ex2-solve ("one, one, three, eight").
Never show or say grid paths, lattice paths or Pascal's triangle (a parallel AMC 10 video does those). Notation: `n!`
always spoken "n factorial".

## Colours (one per quantity, whole video, figure AND KaTeX)
- **n** (all the letters / every list, n!: 24, 120, 720, 5!, 6!) = blue `C.blue` #3c83f6.
- **a**, the FIRST repeated letter and a! = amber `C.amber` #f59f0a: T in TOOT, A in BANANA, L in LEVEL, A in PAPAYA,
  the repeated digit in a digit set (1 in 1 1 3 8 and 1 1 4 6; 2 in 1 2 2 6 and 2 2 2 3; 2 in 2026), A in AAAABBB.
- **b**, the SECOND repeated letter and b! = violet `C.violet` #7b61ff: O in TOOT, N in BANANA, E in LEVEL, P in PAPAYA, B in AAAABBB.
- Letters that appear once (H O R S E, B in BANANA, V, Y, single digits) = neutral tile.
- **words / the answer** (distinct arrangements: 6, 60, 30, 64, 38) = primary green `C.primary` #0cc281.
- Traps red `C.error` #ef4343, correct answers success green.
- **Tile** = rounded square (radius 0.18 × size), pale tint of its letter colour (neutral: #e8edf5 with a dark-mode token),
  2 px outline in the letter colour (neutral: slate), letter Nunito 800 ink at 0.6 × size. A **name tag** = a small
  subscript digit (`₁ ₂ ₃`) in a dark round badge at the tile's bottom-right (≥ 0.38 × size). Tag 1 / 2 / 3 tiles also get
  light / mid / deep shades of the letter colour so tagged twins are easy to tell apart. Untagged tiles have no badge.
  A tile that moves gets a 3 px outline and a brighter tint while it moves (~35 frames per move, one at a time).
- KaTeX formula card (≥ 96 px): `\dfrac{{\color{#3c83f6}n}!}{{\color{#f59f0a}a}!\;{\color{#7b61ff}b}!\;\cdots}`.

## Figure H: HORSE vs BANANA (intro, says L1–L2, proof2 L5)
Two tile rows, 120 px tiles, gap 14 px, centred on x = 960: HORSE (5 neutral tiles) at y 250–370, BANANA (B neutral,
A amber, N violet) at y 520–640, a "vs" chip between them, a "?" chip right of each word.
- **intro** L1 (frame 0: both words on screen): one gentle shuffle of each row (two tiles swap, then back). L2 title card
  "Arrangements with Repeats" (≥ 88 px) above the words. NO numbers (no 120, no 60) in intro.
- **says** L1 BANANA fades out; HORSE moves up; five slot boxes under it labelled 5, 4, 3, 2, 1 as the tiles drop in one at
  a time; row `5 \times 4 \times 3 \times 2 \times 1` (blue). L2 `= 5! = 120` (blue 120) + chip "5 factorial". L3 HORSE
  fades; TOOT tiles (T amber, O violet, 120 px) centred; the two O tiles swap places (arc over each other, ~35 frames) and the
  word reads the same: chip "same word!". L4 row `4! = 24` (blue) with a "?" after it. L5 the six words appear one at a
  time in a 2 × 3 table (tiles 72 px): TOOT, TTOO, OOTT / OTTO, TOTO, OTOT; green counter `6`; the `24` row gets a grey `≠`.

## formula
- L1 the formula card, big, built term by term (n! first, then the fraction bar, a!, b!, ⋯).
- L2 labels with arrows: blue `n` "all the letters", amber `a`, violet `b` "each letter that repeats".
- L3 TOOT tiles small above; chips `n = 4` (blue), `a = 2` (amber, under the T's), `b = 2` (violet, under the O's); row
  `\dfrac{4!}{2!\;2!}`. L4 rows `\dfrac{24}{2 \times 2} = \dfrac{24}{4} = 6` ✓ (green 6) "matches the list".
- L5 a single neutral tile with `1! = 1`; in the card a faint `\times 1!` appears in the bottom and fades to nothing.
- L6 pill "use ALL the letters, each tile once". Hold 0.5 s.

## Figure P1: TOOT with name tags (proof1) — THE key visual, build it exactly
Tagged tiles T₁ T₂ (amber light / deep), O₁ O₂ (violet light / deep).
**List chip** = 4 tiles of 56 px, gap 6 px (242 px wide), no frame. Grid of 24 chips: 4 columns at x = 90, 372, 654, 936
(left edges; 40 px column gap), 6 rows at y = 210, 288, 366, 444, 522, 600 (top edges; 22 px row gap). Right panel
x 1260–1860 holds the rows and the big word.
- L1 the TOOT word (100 px tiles) top-right at y ≈ 200; tags pop onto it one at a time: O₁, O₂, T₁, T₂.
- L2 the 24 tagged lists appear in the grid, row by row (~6 frames per chip), in "unsorted" order = `itertools.permutations
  (["T1","O1","O2","T2"])` order, filled left-to-right, top-to-bottom. Blue counter `4! = 24 lists`.
- L3 the tags on the big word fade to show plain TOOT; the 4 chips in the grid that read TOOT (verify.py lists them) glow
  amber-outlined in turn.
- L4 on the big word, the two O tiles swap their tags (O₁ O₂ → O₂ O₁ and back): chip `2` (violet).
- L5 same for the T's: chip `2` (amber); row `2 \times 2 = 4`; under the big word a 2 × 2 mini-table of its four tagged
  versions (columns = O order, rows = T order).
- L6 SORT: the grid re-flows so that row r = word r of the says list (TOOT, TTOO, OOTT, OTTO, TOTO, OTOT) and column
  c = tag pattern (c0: O₁ before O₂ and T₁ before T₂; c1: O₂ first, T₁ first; c2: O₁ first, T₂ first; c3: O₂ first, T₂ first).
  Move one word's 4 chips together (staggered ~20 frames per word, 6 words), each moving chip tinted. Each row then gets a
  green frame and its plain word label at its left (x ≈ 20, 40 px tiles), counter "rows of 4".
- L7 rows `\dfrac{24}{4} = 6` (blue 24, green 6); the six plain words light green. Hold 0.5 s.

## Figure P2: BANANA with name tags (proof2)
BANANA big (100 px tiles, gap 12 px) at x 120–780, y 150–250. Tags: A₁ A₂ A₃ (amber light / mid / deep), N₁ N₂ (violet).
**Table** under it: 6 rows × 2 columns of tagged BANANA chips (48 px tiles, gap 4 px → 308 px wide). Column x = 300 and
640 (left edges), row y = 330, 390, 450, 510, 570, 630 (top edges). Row headers at x = 120 (amber, 36 px tiles):
A₁A₂A₃, A₁A₃A₂, A₂A₁A₃, A₂A₃A₁, A₃A₁A₂, A₃A₂A₁ (the order the tags fill the A spots, left to right). Column headers
above y = 300: N₁N₂, N₂N₁ (violet). Right panel x 1060–1860.
- L1 tags pop onto the big BANANA (A₁, N₁, A₂, N₂, A₃; B stays untagged); a blue stack-of-cards icon with
  `6! = 720 \text{ lists}` (blue). Never draw 720 lists.
- L2 column 1 fills one row at a time (~10 frames each): the A tags trade places, N order N₁N₂; amber chip `3! = 6`.
  Then column 2 copies across with the N tags swapped; violet chip `2! = 2`.
- L3 row `6 \times 2 = 12` (amber 6, violet 2); one green frame around all 12 chips, label "1 word: BANANA".
- L4 rows `\dfrac{720}{12} = 60` then `\dfrac{6!}{3!\;2!} = 60` (green 60). Do NOT show 60 before this line.
- L5 Figure H back (small, right panel or full): HORSE `120`, BANANA `60`, green chip "HALF!" — strong motion beat
  (BANANA's number pops, chime at line end).
- L6 tie-back card: "Tag the repeats, count every list, divide out the swaps." Hold 1.5 s.

## Example 1: LEVEL (ex1, ex1-solve; bank c5-025, choices hidden)
LEVEL tiles 110 px centred at y ≈ 300 (L amber, E violet, V neutral). Rows on the right half.
- ex1 L1 the word + "How many arrangements?" and a "?" chip. Do NOT show 30 before ex1-solve L4.
- ex1-solve L1 chips "all the letters ✓", "repeats ✓" → the formula card (small). L2 chips `n = 5` (blue), `a = 2` under
  the L's, `b = 2` under the E's, `1` under V. L3 rows `5! = 120`, `2! \times 2! = 4`. L4 row `\dfrac{120}{4} = 30` —
  green 30, chime at END of line. L5 red row `120` ✗ "counts every word 4 times" (four ghost copies of LEVEL with tags
  L₁/L₂, E₁/E₂ swapped fan out behind it).

## Example 2: digit product 24 (ex2, try2, ex2-solve; bank c5-023, d3)
- ex2 L1 question text (≥ 48 px) + four empty digit slots `□□□□` and `product = 24`. L2 choice chips A–E: 52, 60, 64, 72, 76.
- try2: pause card, question + chips visible, `<Countdown seconds={5}>`.
- ex2-solve: left panel = digit-set table (digit tiles 64 px; repeated digit amber, others neutral). Row y = 220 (three 1s),
  320 & 400 (two 1s), 500 & 580 (one 1), 680 (no 1s); case labels at x = 80, tiles from x = 380. Right panel = counts.
  - L1 pill "find the digits, then arrange". L2 row `24 = 2 \times 2 \times 2 \times 3`, chip `0 ✗` "product 0".
  - L3 row "three 1s": `1 1 1 [24]`, the 24 tile red ✗ "not a digit". L4 "two 1s": `1 1 3 8`, `1 1 4 6`.
  - L5 "one 1": `1 2 2 6`, `1 2 3 4`. L6 "no 1s": `2 2 2 3`; chip "5 sets".
  - L7 next to 1 1 3 8: `\dfrac{4!}{2!} = 12`. L8 `12` next to 1 1 4 6 and 1 2 2 6. L9 `4! = 24` next to 1 2 3 4,
    `\dfrac{4!}{3!} = 4` next to 2 2 2 3.
  - L10 rows `12 \times 3 = 36`, `36 + 24 + 4 = 64` — green 64, chime at END of line. Do NOT show 64 before L10.
  - L11 chip 60 grey + tag `64 − 4` (2 2 2 3 row dims); chip 52 grey + tag `64 − 12`. L12 chip 72 grey + red
    `\dfrac{4!}{2!} = 12` on the 2 2 2 3 row ✗ (`36 + 24 + 12`). L13 chip 76 grey + ghost row `1 1 2 [12]`, the 12 tile red ✗.

## Example 3: PAPAYA's place (ex3, try3, ex3-solve; bank c1-182, d3)
PAPAYA tiles 100 px at top (A amber, P violet, Y neutral), x 140–800, y 150–250. **Dictionary bar**: a horizontal
bar x 140–1760, y 330–390, 60 words × 27 px, word 1 at the left (the whole alphabetical list). Segments: A-words (#1–30) blue, PAA-words (#31–36) amber, PAPAAY (#37) violet, PAPAYA (#38) green,
the rest (#39–60) faint grey. Labels under each segment (≥ 40 px). Rows under the bar, x 140–1780, y 450–820.
- ex3 L1 the tiles + "listed A → Z" and an empty bar outline (no segments). L2 "position = ?". L3 chips 32, 37, 38, 44, 68.
- try3: pause card.
- ex3-solve: a green cursor box sits under the PAPAYA tile being checked (positions 1 → 5).
  - L1 pill "count the words BEFORE". L2 cursor on letter 1 (P); "A…" tag. L3 row `A + \text{arrange } A, A, P, P, Y`,
    `\dfrac{5!}{2!\;2!} = 30`; the blue A-segment fills (30). L4 cursor on letter 2 (A): chip "nothing before A".
  - L5 cursor on letter 3 (P): ghost word `P A A _ _ _`, row `3! = 6` (A, P, Y all different); amber segment fills (6).
  - L6 cursor on letter 4 (A): "nothing before A". L7 cursor on letter 5 (Y): ghost word `P A P A A Y`, `1`; violet segment.
  - L8 rows `30 + 6 + 1 = 37` then `37 + 1 = 38`; the green segment pops with label `#38` — strong motion beat, chime at
    END of line. Do NOT show 37 or 38 before L8.
  - L9 chip 37 grey + tag "PAPAYA not counted"; chip 32 grey + tag `30 + 1 + 1` (amber segment greys out).
    L10 chip 44 grey + tag `30 + 6 + 6 + 1 + 1`. L11 chip 68 grey + red row `\dfrac{5!}{2!} = 60` ✗, `60 + 6 + 2 = 68`.

## Traps, tips, summary
- **traps** L1 BANANA tiles small (top). L2 red row `720 \div 3 \div 2 = 120` ✗ "too many". L3 three amber A tiles cycle
  through their 6 orders (A₁A₂A₃ …), counter `3! = 6`, a grey `≠ 3`. L4 red row `\dfrac{720}{6 + 2} = 90` ✗.
  L5 the 6 × 2 table (Figure P2, small) flashes; row `6 \times 2 = 12` ✓. L6 digit tiles `2 0 2 6` (2 amber, 0 and 6
  neutral) + `□□□□`. L7 row `\dfrac{4!}{2!} = 12`, then a red 0 tile in the first slot with "✗ 0 first". L8 red struck
  ghosts `0226, 0262, 0622` (`3`), row `12 - 3 = 9` ✓ (green 9).
- **tips** L1 seven tiles A A A A B B B (A amber, B violet) and seven empty slots. L2 row `\dfrac{7!}{4!\;3!} = 35`.
  L3 three B tiles drop into three chosen slots, A tiles fill the rest; row `\binom{7}{3} = 35` (spoken "seven choose three").
- **summary** (the screenshot frame): the formula card big + "tag the repeats, divide out the swaps" + a small BANANA with
  tags. L3 three mini reminders "LEVEL: 5! ÷ (2! 2!)", "Digits: sets, then arrange", "PAPAYA: count before". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Spot a repeat? Divide it out!" />` (`at` is 0-based: line 4).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 10 Formula`, hook lines `HORSE vs` / `BANANA?` (96 px; check the 560 px column), figure: BANANA
tiles big with name tags (A₁ A₂ A₃ amber, N₁ N₂ violet) and two curved amber swap arrows over the A's. The formula card
may appear small under it. No numbers: never 120, 60, or an example's answer (30, 64, 38).

## Meta
`videos/2026-11-12-arrangements-with-repeats/meta.json` is written; add the chapter list from `tts.py` in place of `<chapters>`.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-arrangements-with-repeats <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 10 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC ten formula! Why do we DIVIDE when letters repeat?"
proof:  "Tag BANANA's letters: three A's, two N's. Six different tiles line up in seven hundred twenty ways."
        "Now take the tags off. The A tags had six orders, and the N tags had two."
        "Six times two: every word shows up twelve times."
        "Seven hundred twenty over twelve: sixty words. Six factorial over three factorial times two factorial!"
use:    "LEVEL: five factorial is one hundred twenty. Two L's and two E's, so divide by four."
        "One hundred twenty over four: thirty words!"
reveal: "Save this for the AMC 10! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: BANANA tiles (≈ 140 px, gap 12) centred at y ≈ 700, the formula card (96 px) at y ≈ 385. No fade-in.
- **proof** L1 tags pop on (A₁ N₁ A₂ N₂ A₃), blue stack icon `6! = 720`. L2 the A tags cycle through their orders on the big
  word (whoosh per swap), amber `3! = 6`; N tags swap, violet `2! = 2`. L3 Figure P2's table re-laid out for 9:16 (6 rows
  × 2 chips, chips ≈ 420 px wide, from y ≈ 900), rows fill one at a time (`SFX.click` on every 2nd), row `6 × 2 = 12`, one
  green frame "1 word". L4 rows `720 ÷ 12 = 60`, `6!/(3! 2!) = 60` (zoom 1.3 on the 60 and back).
- **use** LEVEL tiles (≈ 140 px) at y ≈ 700. L1 rows `5! = 120`, `2! × 2! = 4`. L2 row `120 ÷ 4 = 30`; answer chip `30` pops
  on "thirty" (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (BANANA tiles + card, same place)
  for a clean loop.
Every number in the short comes from the long video (3, 2, 6, 720, 12, 60, 5, 120, 4, 30), checked in verify.py.
