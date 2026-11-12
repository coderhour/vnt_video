# Build brief: 2026-11-11-mean-sum

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model video: `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` gets `"contest": "AMC 8"`,
`"formula": "amc8-mean"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
Line numbers below are 1-based within each scene.

## Colours (one per quantity, whole video, figure AND KaTeX)
- mean **m** and every level line = primary green `C.primary` #0cc281 (dashed horizontal line, 4 px).
- count **n**, and the new count **n + 1** / **k** = violet `C.violet` #7b61ff.
- new value **v**, its tower, the "extra" v − m, the added numbers 30 and 6 in Example 3 = amber `C.amber` #f59f0a.
- **sum** / total = blue `C.blue` #3c83f6.
- Blocks at rest: pale neutral fill (#e8edf5, light mode; matching dark-mode token) with a 2 px slate outline. A block that is
  moving gets its own outline and tint (amber if it is part of v's extra, else blue) while it moves, then returns to neutral.
- Traps red `C.error` #ef4343, correct answers success green.
- KaTeX: `{\color{#3c83f6}\text{sum}} = {\color{#0cc281}\text{mean}} \times {\color{#7b61ff}\text{count}}`;
  new-mean formula `{\color{#0cc281}m} + \dfrac{{\color{#f59f0a}v} - {\color{#0cc281}m}}{{\color{#7b61ff}n} + 1}`.

## Figure H: hook bars (intro, traps L1–L5)
Four test bars, heights 72, 81, 64, 83 (mean 75, checked in verify.py; none equals the new score 85; never print these four numbers: "we don't know the old scores", each bar
wears a "?" label instead). Bars 0-based i = 0..3 at x = 2i … 2i+1.2 (units), scale 5 px per point (85 → 425 px), baseline
y ≈ 780 px. Labels under bars "Test 1" … "Test 4" (≥ 48 px). Green dashed level line at 75, label `mean 75`.
- intro L1 (frame 0: bars + level line already on screen): a fifth bar (x = 8 … 9.2) outlined amber dashed with "?",
  grows to its true height (85 on this scale, NO number); on "exactly two points" the green line slides up by 2 points (10 px)
  with a chip `+2`. L2: the four old bars' "?" labels pulse; small title card "Mean ⇄ Sum" (≥ 96 px) top left.
- Do NOT show 85 or 77 anywhere before proof3 L5 (85) / traps L5 (77).

## Figure T: the towers (says, formula, proof1, proof3, summary, Thumb, short) — THE key visual, build it exactly
Unit blocks, 60 px squares. Maths coords (units, y up): tower i (0-based) occupies x ∈ [2i, 2i+1], blocks at y ∈ [j, j+1].
Towers A, B, C, D = i 0..3 with heights 3, 7, 4, 6 (x span 0..7 → 420 px). Baseline at screen y ≈ 800, so height 10
(proof3) tops out at y ≈ 200. Height number under each tower (48 px). Place the figure on the left half; rows on the right.

**says** L1 chip `average = mean` (green). L2 towers build up block by block, left to right; numbers 3, 7, 4, 6 appear under them as said.
L3 blue brace over all blocks, row `3 + 7 + 4 + 6 = 20` (blue 20). L4 violet `count = 4` (towers flash violet in turn
1-2-3-4), then row `\text{mean} = \dfrac{\text{sum}}{\text{count}} = \dfrac{20}{4} = 5` (5 green). Do NOT draw the green
level line yet (it appears in proof1).
**formula** L1 the big card `sum = mean × count` (≥ 96 px, coloured words), built word by word. L2 row `5 \times 4 = 20` ✓.
L3 pill "count every number, repeats too" with a mini list `6, 6` → `count = 2` (no other numbers).

**proof1** (each move one block at a time, ~35 frames each, PURE TRANSLATIONS in three straight legs: lift 0.5 unit,
slide across above the tops, drop; never through another block):
- L1 the towers again (3, 7, 4, 6). A faint dashed outline at y = 5 shows the target height (no label yet).
- L2 B's top block (x 2..3, y 6..7) → A's slot (x 0..1, y 3..4); then B's next block (y 5..6) → A (y 4..5). A and B
  labels change to 5 when their move lands.
- L3 D's top block (x 6..7, y 5..6) → C (x 4..5, y 4..5). C and D labels → 5.
- L4 all blocks briefly tint blue, chip `total = 20` stays the same (counter never changes, shown on screen as `20` with
  a lock/same icon); then the four towers flash violet in turn.
- L5 green dashed level line solid at y = 5, label `level = 5`; rows `20 = 5 \times 4` and `5 = \dfrac{20}{4} = \text{mean}`.
- L6 inset: two small unlabelled towers, 3 and 4 blocks tall: the top block of the taller one is cut into two halves and
  one half slides onto the shorter one; both end the same height. NO numbers in the inset (none are spoken).
- L7 card `\text{mean} = \text{level height}` and `sum = mean × count` glows. Hold 0.5 s.

**proof2** (algebra, right panel, one row per line, colours as above; the leveled towers stay on the left, small):
- L1 labels: green `m` on the level line, violet `n` under the row of towers (brace), new amber tower slot "v" (x 8..9, empty dashed).
- L2 rows `\text{old sum} = m \times n`, then `\text{new sum} = m \times n + v`.
- L3 the new amber tower appears (height 10 blocks is fine visually, no number), split by the green line into a lower part
  `m` (neutral fill) and an amber upper part `v − m` (label "extra"). Row `v = m + (v - m)`.
- L4 row `\text{new sum} = m \times n + m + (v - m)`.
- L5 row `= m \times (n + 1) + (v - m)` (the "m × n + m" part highlighted as n green blocks + 1 green block, then collapsing into "m × (n + 1)").
- L6 row `\text{new mean} = \dfrac{m(n+1)}{n+1} + \dfrac{v - m}{n+1}`, then the first fraction strikes through to `m`.
- L7 boxed result, big, centred: `\text{new mean} = m + \dfrac{v - m}{n + 1}` — strong motion beat, soft chime at line end.

**proof3** (towers, numbers):
- L1 towers A–D at height 5 (the leveled state), level line at 5 (`m = 5`), new tower E at x 8..9 with 10 blocks, amber
  outline on the 5 blocks above the line (labels `10` under E).
- L2 those five extra blocks glow amber, chip `extra = 10 − 5 = 5`. Then, one at a time (~30 frames, same three-leg
  translations): E's block y 9..10 → A (y 5..6), y 8..9 → B, y 7..8 → C, y 6..7 → D; block y 5..6 stays on E.
- L3 level line slides from 5 to 6; rows `\dfrac{5}{5} = 1` and `5 + 1 = 6` (6 green).
- L4 back to Figure H (small): row `\dfrac{\text{extra}}{5} = 2` (violet 5 = new count 4 + 1).
- L5 rows `\text{extra} = 2 \times 5 = 10`, `v = 75 + 10 = 85` — the fifth bar gets its label 85.
- L6 tie-back card: "Moving blocks never changes the total." Hold 1.5 s.

## Figure E1: the bar graph (ex1, ex1-solve, short `use`)
Redraw the bank SVG (c2-693) as towers of unit blocks: Ava 5, Ben 8, Cai 3, Dan 9, Eva 6, Fay 7, plus a 7th column "New"
(dashed outline, "?"). Grid lines and y-axis labels 0..11 (≥ 40 px axis labels OK, ≥ 48 px for bar labels/names), 48 px per
unit (11 units ≈ 530 px), column width 70 px, gap 30 px, x range ≈ 7 columns → 700 px, left half. Axis title "Goals".
- ex1 L1 bars rise in turn. L2 the "New" dashed column appears; green dashed line at 7, label `mean = 7`.
  L3 "?" pulses on the New column. Do NOT show 11 or 49 or 38 before their lines.
- ex1-solve L1 chips "mean ✓", "count ✓" → `sum`. L2 row `7 \times 7 = 49` (green 7 × violet 7 = blue 49).
- L3–L4 a running-total readout ticks as each bar flashes: 5 → 13 → 16 → 25 (L3), → 31 → 38 (L4); rows
  `5 + 8 + 3 + 9 + 6 + 7 = 38`.
- L5 row `49 - 38 = 11`; the New column fills block by block to 11, label 11 — answer reveal, chime at END of line.
  (Optional, silent, during the 1 s hold: the blocks above the 7 line light amber; nothing else.)

## Figure E2: Jo's tests (ex2, try2, ex2-solve)
Left: a row of violet "test" towers whose number is UNKNOWN: draw 3 towers, then "…", then 1 more, under a violet brace
labelled `? tests` (never draw 7 towers). Green level line `84`. New amber tower to the right.
- ex2 L1 towers + line `mean 84`. L2 amber tower `100`, line moves up to `86` (show `+2`). L3 a second amber ghost tower
  `76` beside it with "?" on the mean. L4 choice chips 80, 81, 82, 83, 84 (A–E).
- ex2-solve L1 the `? tests` brace pulses. L2 row `100 - 84 = 16` (amber extra above the line, labelled 16); `+2`.
  L3 rows `\dfrac{16}{n + 1} = 2`, then `n + 1 = 16 \div 2 = 8` (violet 8). Do NOT show 8 before L3.
- L4 76 tower: its top sits 8 below the green line, gap bracket red/amber `76 - 84 = -8`.
- L5 rows `\dfrac{-8}{8} = -1`, `84 - 1 = 83` — answer reveal, chip 83 green, chime at END of line. Do NOT show 83 earlier.
- L6 chip 82 grey + tag `84 − 2`. L7 chip 80 grey + tag `(84 + 76) ÷ 2`. L8 rows `100 - 76 = 24`, `24 \div 8 = 3`.
  L9 `86 - 3 = 83` ✓, chip 81 grey + tag `84 − 3`. L10 chip 84 grey + tag "no change".

## Figure E3: the number line (ex3, try3, ex3-solve)
A horizontal number line, x from 0 to 36 (scale ≈ 40 px per unit, ≈ 1440 px wide, at screen y ≈ 420). NO ticks or numbers
except the ones named here. Points: amber dot `6` at x = 6, amber dot `30` at x = 30, green dot `m` at x = 12 — position is
honest (the gaps are 1k and 3k) but it must carry NO number label until ex3-solve L7.
- ex3 L1 the list as a row of grey towers with a green level line `m` (no number) and an amber `+30` tower, chip
  `mean +3`. L2 amber `+6` tower instead, chip `mean −1`. L3 "m = ?". L4 chips 10, 11, 12, 13, 18.
- ex3-solve L1 pill "run it backwards". L2 rows `m = \text{old mean}`, `k = n + 1` (violet).
  L3 row `\dfrac{30 - m}{k} = 3`. L4 rows `30 - m = 3k`, `m - 6 = k`. L5 the number line appears: dots 6, m, 30; violet
  segment 6→m labelled `k`, m→30 split into three equal violet segments each `k`; under-brace 6→30 `4k`.
- L6 rows `30 - 6 = 24`, `4k = 24`, `k = 6`. L7 row `m = 6 + 6 = 12`; the m dot gets the label 12 — answer reveal, strong
  motion beat (dot pops, line glows), chime at END of line. L8 rows `30 - 12 = 18`, `18 \div 6 = 3` ✓.
- L9 chip 11 grey + tag `12 − 1` "after adding 6"; chip 18 grey + tag `(30 + 6) ÷ 2`.
- L10 red check card `m = 10`: `10 - 6 = 4 \Rightarrow k = 4`, `30 - 10 = 20`, `20 \div 4 = 5 \ne 3` ✗, chip 10 grey.
- L11 red check card `m = 13`: `13 - 6 = 7`, `30 - 13 = 17`, `17 \div 7 \ne 3` ✗, chip 13 grey.

## Traps, tips, summary
- **traps** (Figure H back): L2 red row `75 + 4 \times 2 = 83` ✗ (violet 4 struck). L3 the fifth bar joins the brace,
  `75 + 5 \times 2 = 85` ✓ (violet 5). L4 red row `\dfrac{75 + 85}{2} = 80` ✗. L5 row `75 + 2 = 77` ✓ and the fifth bar
  shown as one of five equal-width columns ("1 of 5"). L6 two groups: 2 small figures (or towers) labelled `mean 10`,
  8 labelled `mean 20`. L7 red `\dfrac{10 + 20}{2} = 15` ✗, rows `2 \times 10 + 8 \times 20`. L8 `20 + 160 = 180`,
  `180 \div 10 = 18` ✓. L9 pill "same-size groups only".
- **tips** L1 a green level line labelled `100`. L2 the five numbers 97, 98, 102, 103, 105 as a deviation chart: each a
  block column starting AT the line, going down 3, 2 or up 2, 3, 5 blocks (same block size for all), number on its label. L3 each tower's difference appears (`−3, −2, +2, +3, +5`,
  below-line in grey, above-line amber), row `-3 - 2 + 2 + 3 + 5 = 5`. L4 `5 \div 5 = 1`, `100 + 1 = 101`, line moves up to 101.
- **summary** (the screenshot frame): card with Figure T (leveled, level line 5) small + `sum = mean × count` big +
  `\text{new mean} = m + \dfrac{v - m}{n + 1}` + "count includes repeats". L3 three mini reminders "Missing bar: sum",
  "Jo: hidden count", "Number line: backwards". Last line =
  `<SignOff start={at(scene, 3, 0.6)} text="Happy problem solving!" />` (`at` is 0-based: line 4) (start late so the card is readable first).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Level the` / `Towers!` (96 px; check the 560 px column), figure: towers
3, 7, 4, 6 (no numbers) with the green dashed level line at 5 and two amber ghost arrows (B's top blocks → A). The formula
`sum = mean × count` may appear small under the figure. Never an example's answer (no 11, 83, 12, 85).

## Meta (videos/2026-11-11-mean-sum/meta.json)
```json
{"title": "AMC 8 Core Formula: Sum = Mean × Count — Proof + 3 Problems",
 "description": "AMC 8 core formula: sum = mean × count, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is the mean the sum divided by the count? We level towers of blocks to see it, then find how one new number moves a mean.\nThen we use it on a missing bar, a hidden number of tests, and a mean you have to run backwards. Plus three traps to avoid.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Jo's mean score on her tests so far is 84. If she scores 100 on the next test, her mean will be 86. What will her mean be if she scores 76 on the next test instead? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-mean",
 "tags": ["AMC 8", "AMC 8 formulas", "mean and average", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Why is sum = mean × count? The block proof #Shorts",
  "description": "Level the towers and the mean appears: sum = mean × count.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula",
  "tags": ["AMC 8", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-mean-sum <sec>` (step 7).

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
- **hook** L1: frame 0 = Figure T towers 3, 7, 4, 6 (with their numbers) centred big (≈ 90 px blocks), the card
  `sum = mean × count` above (96 px) at y ≈ 385. No fade-in.
- **proof** reuses proof1 + proof3 (re-laid out big, blocks ≈ 90 px). L1 B's two top blocks fly to A (whoosh).
  L2 D's top block to C, all four at 5, blue counter `20` stays fixed, green level line. L3 rows `20 = 5 × 4`,
  `mean = 5` (zoom 1.4 on the level line and back). L4 amber tower of 10 appears; its 5 extra blocks hop one per tower
  (`SFX.click` on every 2nd), line rises to 6, chip `mean 6`.
- **use** reuses Figure E1 (bars with names, 7th column "?"). L1 bars + `38` readout + `mean = 7` line. L2 rows
  `7 × 7 = 49`, `49 − 38 = 11`; answer chip `11` pops on the word "eleven" (riser 31 frames before, chime at line end), the
  New column fills to 11.
- **reveal** L1 `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (towers 3, 7, 4, 6 + card,
  same place) for a clean loop.
Every number in the short comes from the long video (3, 7, 4, 6, 20, 5, 4, 10, 6, 38, 7, 49, 11), checked in verify.py.
