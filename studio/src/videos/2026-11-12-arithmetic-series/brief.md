# Build brief: 2026-11-12-arithmetic-series

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-arithmetic-series"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines, `caption_digits: true`) and `verify.py` are the contract: do not change maths or meaning
(reword only for TTS, and list every reworded line). Line numbers below are 1-based within each scene.

**Spoken vs shown:** the voice never says "S", "a sub one" or "a sub n". It says "the sum", "the first term", "the last term",
"the nth term". The screen shows `S`, `a_1`, `a_n` with those words as small labels the first time (says L4, L7; formula L1).
**"Gauss"** (intro L2, proof3 L1) must sound like GOWSS (rhymes with "house"). If `tts.py --check` or a listen shows otherwise,
add `"Gauss": '/ɡaʊs/ (GOWSS, rhymes with "house")'` to `PRONOUNCE` in `tts.py` (one entry, nothing else in that file) and
regenerate those two lines; say so in your report.

## Colours (one per quantity, whole video, figures AND KaTeX)
- first term **a₁** = blue `C.blue` #3c83f6.
- last term / nth term **aₙ** = primary green `C.primary` #0cc281.
- step **d**, every hop arc `+4` / `+3` / `+12`, and the extra blocks a step adds = amber `C.amber` #f59f0a.
- count / place **n** (and "20th", "21 terms", "100 columns", "41 terms") = violet `C.violet` #7b61ff.
- sum **S** (and 2S, every finished total: 52, 15, 26, 5050, 900, 10455) = pink `SUM = '#e0458b'` (define it in this video's
  files; it is not in `theme.ts`). Nothing else is pink.
- Staircase blocks: original = pale neutral fill #e8edf5, 2 px slate outline #64748b. The upside-down copy = pale pink fill
  #fde4ef with a 2 px pink outline (it is "the second sum"). While a piece moves it keeps its own outline and gets a 25 %
  stronger tint, then settles.
- Traps red `C.red` #ef4343 (wrong rows struck in red), correct answers success green `C.green`.
- KaTeX, the two cards (≥ 72 px, built term by term):
  `{\color{#0cc281}a_n} = {\color{#3c83f6}a_1} + ({\color{#7b61ff}n} - 1)\,{\color{#f59f0a}d}` and
  `{\color{#e0458b}S} = \dfrac{{\color{#7b61ff}n}\,({\color{#3c83f6}a_1} + {\color{#0cc281}a_n})}{2}`.
  Word labels under the second card: `count`, `first`, `last` in the matching colours.

## intro (Figure T1 + Figure G, reused; no third figure)
- Frame 0 (no fade-in): row `1 + 2 + 3 + \cdots + 100 = ?` (96 px) at y ≈ 300, and Figure T1's original staircase
  (1–5, no numbers, no copy) below it at its normal place. L1: on the spoken "five thousand fifty" the `?` flips to pink
  `5050` with a pop (chime at line END).
- L2 a small name card "Gauss" (≥ 56 px, text only: no portrait, no year) beside the row; on "I'm Vantee" nothing extra
  (the watermark is enough); on "his trick" the pink copy of the staircase fades in at x 1000 … 1400 (still unrotated),
  a teaser for proof1.

## Figure N: the fence (says, ex1, ex1-solve, traps L1–L2, short `use`)
A horizontal line at screen y = 560, x 200 … 1720. Terms are fence posts: vertical slate posts 16 px wide, 110 px tall, standing
on the line, the value above each post (≥ 56 px), the place under it in violet (`1st`, `2nd`, …, ≥ 44 px).
Posts for 7, 11, 15, 19 at x = 300, 560, 820, 1080 (260 px apart). Between neighbours an amber hop arc (peak 70 px above the
post tops) labelled `+4`.
- **says** L1 title chip "Arithmetic sequences" (≥ 72 px) top left. L2 the posts appear one by one with their values as
  spoken; each amber `+4` arc draws from post to post just before the next value. L3 chip `common difference d = 4`
  (amber d), word "arithmetic sequence" pill. L4 the post 7 turns blue with label `a_1 = 7` ("first term"); the `+4` arcs pulse,
  `d = 4`. L5 row `7 + 3 \times 4 = 19` (blue 7, violet 3, amber 4); the three arcs count 1-2-3 with small violet numbers.
- L6 the posts get a rail (fence): violet labels `4 posts`, amber `3 gaps`; nothing else.
- L7 the card `a_n = a_1 + (n - 1)d` builds term by term; label "nth term" under `a_n`. The fence stays small above it.

## formula (right panel rows, fence small at top left)
- L1 the sum card `S = \dfrac{n(a_1 + a_n)}{2}` builds term by term with the labels `count`, `first`, `last`; `S` labelled "sum".
- L2 row `7 + 11 + 15 + 19 = 52` (pink 52). L3 rows `7 + 19 = 26` (blue 7, green 19), `4 \times 26 = 104` (violet 4),
  `104 \div 2 = 52` ✓ pink. Do NOT show 104 or the second 52 before L3.
- L4 pill "same step every time" over both cards (small cards side by side).

## Figure T1: staircase 1–5 doubled (proof1, Thumb, short `proof`) — THE key visual, build it exactly
Unit blocks 80 × 80 px. Original staircase: columns k = 0..4 at x = 300 + 80k … 380 + 80k, standing on baseline y = 820,
heights 1, 2, 3, 4, 5 blocks (top of the tallest at y = 420). Height numbers under each column (≥ 48 px, blue for the 1,
green for the 5, ink for the others). The finished rectangle is 5 wide × 6 tall: x 300 … 700, y 340 … 820.
- L1 the staircase builds block by block, column by column (1 then 2 … then 5), row `1 + 2 + 3 + 4 + 5` on the right
  (x ≥ 1000, y ≈ 300) with NO total yet.
- L2 a pink copy appears at x 1000 … 1400 on the same baseline, then rotates 180° about its own centre (≈ 35 frames):
  now it hangs top-aligned, tall column (5) on the LEFT, short (1) on the right.
- L3 the copy slides in one straight path (≈ 40 frames) until its top-left corner sits at (300, 340): its 5-block column
  hangs over the original's 1-block column, etc. The two fit with no gap and no overlap: rectangle outline glows,
  strong motion beat (soft pop at line end).
- L4 the five columns get split labels, one at a time as spoken: `1 + 5`, `2 + 4`, `3 + 3`, then `4 + 2`, `5 + 1` silently,
  each `= 6` (blue first, green last on column 0). Pill "first + last".
- L5 violet brace under the rectangle `5 columns`, side brace `6`; row `5 \times 6 = 30` ("blocks"), then row
  `30 \div 2 = 15` pink. The pink copy fades to 30 % so one staircase reads as "half".
- L6 the original row on the right completes: `1 + 2 + 3 + 4 + 5 = 15` ✓ pink.

## Figure T2: staircase 2, 5, 8, 11 doubled (proof2)
Blocks 100 px wide × 40 px tall. Columns k = 0..3 at x = 300 + 100k … 400 + 100k, baseline y = 820, heights 2, 5, 8, 11
blocks; rectangle 4 wide × 13 tall: x 300 … 700, y 300 … 820. Each column's top 3 blocks (the step it adds over the
previous column; column 0's own 2 blocks stay neutral) get a thin amber inner outline so "steps of three" is visible.
- L1 the staircase builds; values 2, 5, 8, 11 under the columns (blue 2, green 11); amber `+3` arcs between the labels.
- L2 pink copy appears, rotates and slides (same choreography as T1, faster: ≈ 25 + 30 frames). Column 0 label `2 + 11 = 13`.
- L3 a highlight frame moves from column 0 to column 1: the bottom's 3 new blocks flash amber with `+3`, the top's missing
  3 blocks show as a dashed grey outline where they were, with `−3` (grey, not red: it isn't a mistake). Repeat once for column 1 → 2.
- L4 every column gets `13`; pill "first + last".
- L5 rows `4 \times 13 = 52`, `52 \div 2 = 26` pink, then the sum card `S = \dfrac{n(a_1 + a_n)}{2}` glows with
  `n = 4, a_1 = 2, a_n = 11` under it. Hold 0.5 s.

## Figure G: Gauss rows (proof3, short `proof`)
Two KaTeX rows at y ≈ 360 and 450, columns aligned (fixed-width cells, 110 px apart):
`S = 1 + 2 + 3 + \cdots + 99 + 100` and `S = 100 + 99 + 98 + \cdots + 2 + 1` (copy row in pink outline box).
- L1 row 1 types left to right, then row 2 right to left (the "backwards" feel). L2 a sum bar under each visible column:
  `101` (first column: blue 1 + green 100), then `101`, `101` … every column, ticking in as spoken. L3 violet brace
  `100 columns`, row `2S = 100 \times 101 = 10100`. L4 row `S = 10100 \div 2 = 5050` pink, strong beat (chime at line end).
- L5 general row `1 + 2 + \cdots + n = \dfrac{n(n + 1)}{2}` (violet n, the `n + 1` labelled "first + last").
- L6 tie-back card: "Two staircases make one rectangle." with Figure T1's finished rectangle small beside it. Hold 1.5 s.

## Example 1 (ex1, ex1-solve): Figure N extended
Posts 7, 11, 15, 19 as in Figure N, then "…" and a last post at x = 1600 with "?" (green) and violet place `20th`.
- ex1 L1 posts + arcs. L2 two question chips: `20th term = ?` and `sum of first 20 = ?`. No choices on screen.
  Do NOT show 76, 83, 90 or 900 before their lines.
- ex1-solve L1 chips `a_1 = 7` (blue), `d = 4` (amber), `n = 20` (violet). L2 amber brace over the arcs `19 steps`, row
  `19 \times 4 = 76`. L3 row `a_{20} = 7 + 76 = 83`; the "?" post becomes `83` (green) — reveal, chime at line END.
- L4 row `S = \dfrac{20\,(7 + 83)}{2}`. L5 rows `7 + 83 = 90`, `20 \times 90 = 1800`. L6 row `1800 \div 2 = 900` pink — reveal,
  chime at END.

## Example 2 (ex2, try2, ex2-solve): the halfway line
Question card at top: "The first n terms of 5, 9, 13, 17, … have a mean of 45. What is n?" Choices row (A–E) `11, 20, 21, 22, 41`.
Below: a number line y ≈ 600, x 300 … 1620 at 16.5 px per unit from value 5 (x = 300) to value 85 (x = 1620). Post `5` blue at
x = 300; a green post `?` at x = 1620; the mean marker `45` (green dashed vertical, label `mean 45`) at x = 960, exactly halfway.
- ex2 L1 card + line. L2 choice chips. try2: `<Countdown seconds={5}>`, question still visible.
- ex2-solve L1 rows `\text{mean} = \dfrac{S}{n} = \dfrac{n(a_1 + a_n)}{2n}`. L2 the two violet n's strike through →
  `\text{mean} = \dfrac{a_1 + a_n}{2}`; pill "halfway between first and last" and the 45 marker pulses at the midpoint.
- L3 rows `\dfrac{5 + a_n}{2} = 45`, `5 + a_n = 90`. L4 row `a_n = 90 - 5 = 85`; the green post's "?" becomes 85.
  Do NOT show 85 before L4.
- L5 amber brace 5 → 85 `80`, rows `85 - 5 = 80`, `80 \div 4 = 20` ("steps"). L6 row `n = 20 + 1 = 21` violet — answer
  reveal, chip 21 green, chime at END. Do NOT show 21 (as an answer) before L6.
- L7 chip 20 grey + tag "steps, not terms". L8 chip 11 grey + tag `\dfrac{45 - 5}{4} + 1 = 11` "45 as the last term".
- L9 chip 22 grey + check card `a_{22} = 89`, `\dfrac{5 + 89}{2} = 47 \ne 45` ✗. L10 chip 41 grey + check card
  `a_{41} = 165`, `\dfrac{5 + 165}{2} = 85 \ne 45` ✗.

## Example 3 (ex3, try3, ex3-solve): rows of three
Question card at top: "Sequence 7, 11, 15, 19, … What is the sum of all its terms that are less than 500 and are multiples of 3?"
Choices (A–E) `10200, 10455, 10710, 10965, 20910` (plain digits, ≥ 48 px) in ONE row at y ≈ 230 (≈ 1100 px wide, centred),
under the question card (y 80 … 190). The choice row stays for the whole scene; the question card shrinks to one line at ex3-solve L1.
**Layout through ex3-solve:** L1–L5 the grid on the left (x 300 … 750, y 300 … 620), the lifted row of 15, 27, 39 on the right
(x ≥ 1000, y ≈ 340). At L6 the grid and lifted row shrink into a 0.5× thumbnail at top-left (x 80 … 400, y 280 … 440); the number
line sits at y ≈ 520, x 300 … 1600. From L8 the solution rows stack at x ≥ 1000, y 300 … 800 (one row per line, max 5 visible,
older rows fade up). Tags for wrong chips (L13–L14) sit directly under their chips at y ≈ 290. Everything stays above y ≈ 860.
- ex3 L1–L2 card. L3–L4 choices appear as read (A–C on L3, D–E on L4). try3 countdown.
- ex3-solve L1 pill "make a list". The terms appear in a grid of 3 columns (cells 150 px, x from 300, rows y 300, 380, 460, 540):
  `7 11 15 / 19 23 27 / 31 35 39 / 43 47 51`, then `⋮`. L2 each term as spoken gets a small grey ✗ or a green ✓
  (7 ✗, 11 ✗, 15 ✓, 19 ✗, 23 ✗, 27 ✓); the rest of the grid fills silently after.
- L3 the whole third column gets a highlighter sweep (`Mark`); row `4 = 3 + 1`. L4 remainder labels under the columns,
  `remainder 1`, `remainder 2`, `remainder 0` (as spoken). Amber arrows: column 1 → 2 labelled `+1`; column 2 → 3 labelled
  `2 + 1 = 3 \to 0` (the wrap); and from column 3 back to the next row's column 1 labelled `+1` (0 → 1, ordinary).
- L5 the third column lifts out into a new row on the right: `15, 27, 39, …` with amber hop arcs `+12`; row `3 \times 4 = 12`.
- L6 number line: 15 (blue) at the left, a dashed end at 500, bracket `500 - 15 = 485`. L7 rows `40 \times 12 = 480 \le 485` ✓,
  `41 \times 12 = 492 > 485` ✗ (grey, not red).
- L8 row `a_n = 15 + 480 = 495` (green), violet `40 steps → 41 terms`. Do NOT show 495 or 41 before L8.
- L9 row `S = \dfrac{41\,(15 + 495)}{2}`. L10 rows `15 + 495 = 510`, `510 \div 2 = 255`.
- L11 rows `40 \times 255 = 10200`, `10200 + 255`. L12 `= 10455` pink, chip B green — the payoff: strongest motion beat of
  the video (choice chip pops, the column of 41 terms flashes), chime at END. Do NOT show 10455 highlighted before L12
  (it may only sit in the choice row, neutral).
- L13 chip 10200 grey + tag `40 \times 255` "fence slip"; chip 10710 grey + tag `42 \times 255`.
- L14 chip 10965 grey + tag `43 \times 255`; chip 20910 grey + tag `41 \times 510` "no ÷ 2".

## Traps, tips, summary
- **traps** L1 trap card "Trap 1: n steps, not n − 1". L2 red row `7 + 20 \times 4 = 87` struck ✗, Figure N mini: the post
  87 is labelled violet `21st`, and `83` = `20th` ✓ beside it. L3 card "Trap 2: gaps vs terms", list `4, 7, 10, …, 31`.
  L4 rows `31 - 4 = 27`, `27 \div 3 = 9` (amber "steps"), `9 + 1 = 10` ✓ violet; a red ✗ on `9 numbers`.
  L5 card "Trap 3: wrong shortcut", list `2 + 4 + 6 + \cdots + 20`. L6 red row `\dfrac{20 \times 21}{2} = 210` ✗, chip
  `only 10 terms` violet. L7 rows `2 + 20 = 22`, `\dfrac{10 \times 22}{2} = 110` ✓ pink.
- **tips** L1 seven posts of an evenly spaced row (no values yet) with the middle post green, pairs joined by arcs around it
  (1st↔7th, 2nd↔6th, 3rd↔5th), pill "middle = mean". L2 row `147 \div 7 = 21` (pink 147, violet 7), middle post `21`.
  L3 last post `36`, amber brace `3 steps`, rows `36 - 21 = 15`, `15 \div 3 = 5`. L4 row `21 - 15 = 6`, the first post `6`;
  the full row `6, 11, 16, 21, 26, 31, 36` fades in.
- **summary** (the screenshot frame): both formula cards big (`a_n = a_1 + (n − 1)d`, `S = \dfrac{n(a_1 + a_n)}{2}`), Figure T1's
  rectangle small, pill "same step every time". L3 three mini reminders "20th term: 19 steps", "Mean = halfway",
  "Rows of three". Last line = `<SignOff start={at(scene, 3, 0.6)} text="Keep stepping up!" />` (`at` is 0-based: line 4).

## Answer-leak rules (summary)
Never before their line: 76 / 83 / 90 / 1800 / 900 (ex1-solve L2–L6), 85 / 20 steps / 21 (ex2-solve L4–L6), 495 / 41 / 255 /
10455 highlighted (ex3-solve L8–L12). 5050 is fine in the intro (it's the hook fact, not an example answer).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `1 + 2 + … + 100` / `in seconds?` (96 px; check it fits the 560 px column, else
`Add 1 to 100` / `in seconds?`), figure: Figure T1 big, the original staircase plus the pink copy hanging just above-right
(offset one block up and one right, mid-slide), with a pink arrow into place. The sum card may appear small. No 5050 and no
example answer (83, 900, 21, 10455).

## Meta
`videos/2026-11-12-arithmetic-series/meta.json` is written; add the chapter list from `tts.py` after the description's third line
(before the MAA footer). Poster from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-arithmetic-series <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Style "warm and upbeat, speaking at a brisk, energetic pace, no laughing", `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true
(copy the header of `2026-11-11-mean-sum/short/narration.json`). Suggested lines (builder may tighten, numbers fixed):
- **hook** (~3 s): "AMC eight formula! How do you add one to one hundred in ten seconds?" Frame 0: the row
  `1 + 2 + 3 + \cdots + 100 = ?` (96 px) at y ≈ 385 and Figure T1's original staircase (blocks ≈ 120 px) centred below. No fade-in.
- **proof** (15–18 s): "Build one to five as a staircase. Copy it, and flip it upside down." (copy appears, rotates, whoosh) /
  "They snap into a rectangle: five columns of six. Thirty blocks, so one staircase is fifteen!" (slide, `1 + 5`… labels,
  `5 × 6 = 30`, `30 ÷ 2 = 15`) / "Every column is first plus last. For one to one hundred, that's one hundred one, one hundred
  times." (Figure G rows, `101` bars ticking, `SFX.click` on every 2nd) / "Ten thousand one hundred, over two: five thousand
  fifty!" (pink 5050 pops, zoom 1.3 and back).
- **use** (~8 s): Example 1 only: "Seven, eleven, fifteen, nineteen. The twentieth term? Nineteen steps of four: seventy-six.
  Seven plus seventy-six: eighty-three!" Figure N posts, `19 × 4 = 76`, answer chip `83` pops on "eighty-three" (riser 31 frames
  before, chime at line end).
- **reveal** (~5 s): "Save this for the AMC 8! Which formula should I do next? Tell me below!" with
  `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0 (row + staircase, same place) for a clean loop.
Every number in the short is from the long video (1–6, 30, 15, 100, 101, 10100, 5050, 7, 11, 19, 20, 76, 83; checked in
verify.py). Nothing from Example 2 or 3.
