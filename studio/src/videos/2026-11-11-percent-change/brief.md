# Build brief: 2026-11-11-percent-change

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model to match: `studio/src/videos/2026-11-11-pythagorean-theorem/`. No `question_id`: `meta.json` gets
`"contest": "AMC 8"`, `"formula": "amc8-percent"`. Badge (top right, Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (85 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and
list it). Line numbers below are 1-based **within each scene**.

## Colours (one per meaning, whole video, figure AND KaTeX)
- **old / whole amount** (the original 100 squares, the bar before a change, "whole", "old" in equations):
  violet `C.violet` #7b61ff, cells filled `C.violetSoft` with a violet outline.
- **increase** (added rows, `+p\%`, the `1 + \frac{p}{100}` multiplier): primary green `C.primary` #0cc281.
- **decrease** (removed columns, `-p\%`, the `1 - \frac{p}{100}` multiplier, the part taken off a price): amber `C.amber` #f59f0a.
- `p` itself: ink. Multiplier results (`×1.2`, `×0.8`, `×0.96`) in a violet-outlined pill.
- **soup only**: water blue `C.blue` #3c83f6; the part that isn't water, brown `#a0522d` (define locally; used nowhere else).
- Traps / wrong moves red `C.red` #ef4343; correct answers success green `C.green`.
- KaTeX formula card: `{\color{#7b61ff}\text{whole}}\times\dfrac{p}{100}`,
  `\text{new} = {\color{#7b61ff}\text{old}}\times\left({\color{#0cc281}1+\dfrac{p}{100}}\right)` and the amber
  `{\color{#f59f0a}1-\dfrac{p}{100}}` version. Use `\dfrac` everywhere (digits ≥ 48 px).

Decimals: the multipliers 1.2, 0.8, 0.96, 1.1, 0.88 are spoken ("one point two"); always show the fraction next to them
on first appearance (`\dfrac{120}{100} = 1.2`, `\dfrac{80}{100} = 0.8`, `\dfrac{96}{100}`). The examples work in whole numbers.

## The grid (per100, formula, proof-*, thumbnail, short) — THE key visual, build it exactly
Cell = 44 px square, 4 px gap (pitch 48 px). Grid coords: column `c` = 0…9 left→right, row `r` = 0…11 **bottom→top**
(row 0 at the bottom; new rows are added on TOP). The 10×10 block's bottom-left corner sits at screen (200, 900)
(so the block spans x 200…680, y 420…900; rows 10–11 later reach y 324). Equations/rows go in the right panel x 820…1800.

**per100** (3 lines)
- L1 the 10×10 grid draws in (cells pop row by row, ~1 s total), pale grey cells, violet outline around the whole block.
  Label under it: `100 squares`. Title chip top: `percent = per 100`.
- L2 cells of rows 0–1 (20 cells) fill violet, one row at a time; counter `20 out of 100` → `20\%`.
- L3 row `20\% = \dfrac{20}{100} = \dfrac{1}{5}`; the block splits visually into 5 bands of 2 rows (thin dividers), the
  shaded band highlighted as "one fifth".

**formula** (5 lines)
- L1 formula big (≥ 80 px), built term by term: `p\% \text{ of whole} = \dfrac{p}{100} \times \text{whole}` ("whole" violet).
- L2 row `20\% \text{ of } 50 = \dfrac{20}{100} \times 50 = 10` (build left to right with the words).
- L3 the grid's label changes to `whole = 50`; a tag `= 5` appears at the right end of each row (all 10 rows).
- L4 the two shaded rows' tags `5` and `5` slide together into `5 + 5 = 10` ✓ next to the L2 row's `10`.
- L5 pill `% of WHAT?` (the "OF" emphasised), it stays in the corner of the stage until the end of proof-down.

**proof-up** (5 lines). Clear the rows; reset the grid label to `1 square = \$1`, price chip `\$100` (violet) above the block.
All 100 cells violet (the whole). Shaded-20 state from per100 is gone.
- L1 the 100 cells fill violet in a quick sweep; chip `\$100`.
- L2 row `20\% \text{ of } 100 = 20`; then rows 10 and 11 (20 cells, green) grow on TOP of the block, one row at a time
  (each slides down from above into place: a pure translation, then fades to full opacity). Chip becomes `\$120`.
- L3 a bracket on the left of the block from row 0 to row 11: `100\% + 20\% = 120\%` (100 violet, 20 green).
- L4 row `\times \dfrac{120}{100} = \times 1.2` (green multiplier pill).
- L5 row `\text{up } p\% \;\Rightarrow\; \times\left(1+\dfrac{p}{100}\right)` (green).
Keep the green rows green from here on (they are the "added" part; the corner needs it).

**proof-down** (6 lines). Block = 12 rows × 10 columns: rows 0–9 violet, rows 10–11 green.
- L1 the `% of WHAT?` pill pulses; an arrow from it to the whole 12-row block, label `of \$120` (the whole block gets a
  white glow outline).
- L2 thin dividers split the block into its 10 columns; columns 8 and 9 (the two on the RIGHT) get an amber outline;
  row `\tfrac{1}{5} \text{ of } 10 \text{ columns} = 2 \text{ columns}`. **No 24 yet.**
- L3 the 24 cells of columns 8–9 (rows 0–11) get an amber hatch over their own fill; counter beside the strip counts
  2 × 12 → `24`; red-crossed `20` next to it ("Not twenty!").
- L4 the amber strip (columns 8–9, all 12 rows, as one rigid piece) slides RIGHT by 3 cells (+144 px) and dims to 35 %
  (a pure translation; it stays visible as a ghost for proof-tie). What's left: columns 0–7, rows 0–11 = 12 × 8.
  Row `12 \times 8 = 96`, chip `\$96`. **96 appears only here.**
- L5 bracket across the 8 remaining columns `80\%`; row `\times \dfrac{80}{100} = \times 0.8` (amber pill).
- L6 row `\text{down } p\% \;\Rightarrow\; \times\left(1-\dfrac{p}{100}\right)` (amber).

**proof-tie** (6 lines, hold 1.5)
- L1 row `1.2 \times 0.8 = 0.96` (green × amber = violet pill). Soft chime at END of line.
- L2 row `\dfrac{96}{100} = 96\%`; a dashed outline of the ORIGINAL 10×10 block (rows 0–9, columns 0–9) appears over the
  figure: the 12×8 block sticks out on top and falls short on the right. Chip `-4\%` (red) — **4 first appears here.**
- L3 two tags: on the green rows `+20` (green), on the ghost strip `-24` (amber).
- L4 zoom (scale ~1.4, origin on the strip's top) onto the ghost strip: its top 2×2 cells (columns 8–9, rows 10–11, the
  ones that are green under the hatch) pulse; label `4 = 20\% \text{ of } 20`. The strip's other 20 cells (violet) get the
  label `20`. Zoom back out at the end of the line.
- L5 side by side small: `20\% \text{ of } 100 = 20` (green) vs `20\% \text{ of } 120 = 24` (amber), with `<`.
- L6 the summary row: `\times 1.2 \;\times\; 0.8` with a strike-through `+20\% - 20\% = 0` in red beside it.
Valid states only: no cell is ever both in the block and in the moved strip; the dashed 10×10 outline is an outline, not cells.

## Hook (intro, 2 lines) — on screen from frame 0, no numbers but the two percents
A price bar (violet, 120 px wide, base at y 900, height 400 px) with a small tag icon. A dashed horizontal line at its
top labelled `start`.
- L1 on "up twenty percent" a green segment grows on top (+80 px, to 480), chip `+20\%`; on "down twenty percent" an
  amber segment the height of 20 % of the NEW bar (96 px) lifts off the top and fades (bar ends at 384 px, 16 px under the
  dashed line — exact proportions, don't exaggerate); chip `-20\%`. On "Back where you started?" a ghost outline at the
  start height with `?`; on "No!" red rotated stamp `NO` and the 16 px gap glows red (no number on it).
- L2 title card `Percent & Percent Change` (≥ 96 px) beside the bar; three chips appear: `What it says` · `Why it's true` · `3 examples`.

## Example 1: the jacket (ex1, ex1-solve). No choices.
Price bar like the hook's, scale 5 px per dollar: \$80 = 400 px (violet), base y 900, x 260…400.
- ex1 L1 bar + jacket icon + chip `\$80`. L2 chips `+20\%` (green) then `-25\%` (amber), `?` at the end.
- ex1-solve rows one per line (right panel):
  L1 pill `one change at a time`. L2 `20\% \text{ of } 80 = 16`, `80 + 16 = 96`; a 16-dollar (80 px) green segment grows
  on top, chip `\$96`. L3 `80 \times 1.2 = 96`. L4 `25\% \text{ of } \mathbf{96}` (96 highlighted: "of the NEW price").
  L5 the 96 bar splits into 4 equal quarters (120 px each); `\tfrac14 \text{ of } 96 = 24`. L6 the top quarter (amber,
  covering the green 80 px and 40 px of violet) lifts off; `96 - 24 = 72`, chip `\$72` green — answer reveal, chime at END.

## Example 2: boiling soup (ex2, try2, ex2-solve). Bank figure: none.
Pot drawing (side view, width 600 px, x 160…760) holding a 5 × 10 grid of cups (cell 52 px, pitch 56 px, bottom-left at
(200, 880)), row 0 at the bottom. Cells (0,0) and (0,1) (row 0, columns 0–1) brown, the other 48 blue. Grid label
`50 cups`. Steam wisps above the pot.
- ex2 L1 pot + grid, chips `50 \text{ cups}`, `96\% \text{ water}`. L2 chip `90\% \text{ water}`, `? \text{ boiled away}`.
  L3 choice chips 3, 6, 20, 30, 45 (A–E). **No 48, 2, 20 or 30 labels on the figure before they are said.**
- try2 pause card, `<Countdown seconds={5}>`.
- ex2-solve: L1 pill `find the part that does NOT change`; the blue cells shimmer ("can boil"), the brown ones get a lock icon.
  L2 row `96\% \text{ of } 50 = \dfrac{96}{100} \times 50 = 48` (the formula moment: flash a mini formula card), the 48 blue
  cells outlined, tag `48 water`. L3 row `50 - 48 = 2`, the 2 brown cells tagged `2 \text{ not water}`.
  L4 a new 10-segment bar on the right (each segment 60 px): 9 blue, 1 brown; labels `90\%` / `10\%`; the brown segment
  linked by a dotted line to the 2 brown cells: `10\% = 2 \text{ cups}`. L5 row `\text{soup} = 10 \times 2 = 20` (the formula
  run backwards: `2 = \dfrac{10}{100} \times \text{soup}`). Now the pot BOILS: blue cells of rows 4, 3, 2 lift up as steam
  (fade upward, row by row; 30 cells), leaving rows 0–1 = 20 cells (2 brown + 18 blue, unlabelled). Grid label `20 cups`.
  L6 the 30 steamed cells reappear as faint ghosts above the pot, bracket `50 - 20 = 30`, chip 30 green — answer reveal,
  strong beat, chime at END. L7 chip 20 grey, tag `soup left`. L8 chip 6 grey, `96 - 90 = 6`. L9 chip 3 grey, `6\% \text{ of } 50 = 3`.
  L10 chip 45 grey, `90\% \text{ of } 50 = 45`, the old 50-cup outline crossed in red. L11 pill `whole changes? find what stays`.

## Example 3: up x, down 2x (ex3, try3, ex3-solve1, ex3-solve2)
- ex3 L1 chips `+x\%` (green) and `-2x\%` (amber, "of the new price"). L2 row `\text{final} = 88\% \text{ of start}`.
  L3 choice chips 4, 6, 10, 12, 20.
- try3 pause card.
- ex3-solve1: price bars, scale 4 px per dollar, base y 900. L1 violet bar `\$100` (400 px) and a dashed target line at
  88 (352 px) labelled `\$88`. L2 the choice chips row moves to the right panel; chip 10 highlighted `try 10`.
  L3 `10\% \text{ of } 100 = 10`, green 40 px segment on top → `\$110`. L4 `20\% \text{ of } \mathbf{110} = 22`, amber
  88 px piece outlined at the top. L5 the amber piece lifts off, `110 - 22 = 88`, the bar top lands exactly on the dashed line;
  chip 10 green ✓ — answer reveal, chime at END. L6 row `1.1 \times 0.8 = 0.88`.
- ex3-solve2: L1 second bar set for x = 20: `\$100` → `\$120` → `40\% \text{ of } 120 = 48` → `\$72`, the bar top lands
  BELOW the dashed line; chip 20 ✗ `72`. L2 chips 4, 6, 12 get ✗ (no values shown). L3 red row
  `+x\% - 2x\% = -x\%` ✗, `100 - 88 = 12` → chip 12 grey `x \ne 12`. L4 red row `x + 2x = 12 \Rightarrow x = 4` ✗, chip 4 grey.
  L5 red row `2x = 12 \Rightarrow x = 6` ✗, chip 6 grey. L6 chip 20 grey tag `= 2x`.

## Traps, tips, summary
- **traps** L1 red card `+20\% - 20\% \ne 0`, beside it a mini of the proof grid (12×8 block + dashed 10×10). L2 the jacket
  bar: red row `+20\% - 25\% = -5\% \Rightarrow \$76` ✗ (76 crossed out), green `72` ✓.
  L3 two small dot rows: 40 dots → 50 dots (club icon). L4 `\dfrac{10}{40} = 25\%` (40 violet: the old amount). L5 `\dfrac{10}{50} = 20\%`
  (50 violet now: it's the old amount for this change). L6 pill `% of the amount right BEFORE`. L7 `25\% \text{ off} \Rightarrow \text{pay } 75\%`
  ✓ and red `\text{pay } 25\%` ✗.
- **tips** L1 two rows with a swap arrow between them: `+20\%,\ -20\% \Rightarrow 96` and `-20\%,\ +20\% \Rightarrow 96`.
  L2 card `+p\%,\ -p\% \Rightarrow \text{lose } \dfrac{p^2}{100}\%`.
  L3 three mini rows: `10 \to 1\%`, `20 \to 4\%`, `50 \to 25\%`. L4 `x\% \text{ of } y = y\% \text{ of } x`.
  L5 `8\% \text{ of } 50 = 50\% \text{ of } 8 = 4` (the left side greyed "tricky", the right side green).
- **summary** formula card (the screenshot frame: clean, readable alone): the small 12×8 grid with ghost strip, plus
  `p\% \text{ of whole} = \dfrac{p}{100} \times \text{whole}`, `\text{up } p\%: \times\left(1+\dfrac{p}{100}\right)`,
  `\text{down } p\%: \times\left(1-\dfrac{p}{100}\right)`, `\text{changes multiply}`, pill `% of what?`, built on L1–L5.
  L6 three mini reminders `Jacket: one change at a time` · `Soup: find what stays` · `x: test the choices`.
  L7 `<SignOff start={at(scene, 6, 0.6)} text="Keep exploring!" />` (late in the line so the card shows first).

## Numbers that must NOT appear before their line
24 (proof-down L3), 96 (proof-down L4), 4 / −4% (proof-tie L2); 72 (ex1-solve L6); 48, 2, 20, 30 (ex2-solve L2, L3, L5, L6);
110, 22, 88-landing and the ✓ on 10 (ex3-solve1 L3–L5); 72 for x = 20 (ex3-solve2 L1). No animation may pass through a
choice value (e.g. a counter ticking down 50 → 20 must not stop on 30 visibly; fade cells, don't count them).

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, lines `+20%, −20%` (green / amber) and `Not even!`, 96 px (must fit the 560 px column;
check). Figure: the proof grid big — 12 rows × 8 columns (violet rows 0–9, green rows 10–11) with the amber 2-column
strip lifted out to the right and its 2×2 green corner glowing, and the dashed 10×10 outline. No numbers on the figure.

## Meta (videos/2026-11-11-percent-change/meta.json)
```json
{"title": "AMC 8 Core Formula: Percent and Percent Change — Proof + 3 Problems",
 "description": "AMC 8 core formula: percent and percent change, with a visual proof and AMC-style practice problems (basic to hard).\nWhy doesn't up 20% then down 20% bring a price back? We prove it on a 10-by-10 grid, then use it on a jacket, a pot of boiling soup, and a price that goes up x% and down 2x%.\nPlus the three traps to avoid and three shortcuts for the contest.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "A pot holds 50 cups of soup, and 96% of it is water. Some water boils away, and now 90% of the soup is water. How many cups of water boiled away? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-percent",
 "tags": ["AMC 8", "AMC 8 formulas", "percent and percent change", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "Up 20%, then down 20%. Back to start? #Shorts",
  "description": "Why a 20% rise and a 20% drop don't cancel, shown on a 10-by-10 grid.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula",
  "tags": ["AMC 8", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-percent-change <sec>` (step 7).

## Short (`short/narration.json`, 9 lines, aim 32–38 s)
Chip `AMC 8 · Core Formula` (violet, y≈280), no challenge number. Vertical frame; the grid re-laid out big: cell 56 px,
pitch 60 px, 10 columns = 600 px wide (x 160…760), bottom of row 0 at y 1250; rows 10–11 reach y 530.
Word captions own y 1330…1500. Same colours as the long video.
- **hook** (1 line): frame 0 = the 10×10 violet grid with chips `+20\%` (green) and `-20\%` (amber) and title
  `Back to the start?` (88 px) at y≈385. No fade-in.
- **proof** (5 lines) — reuses the long video's proof-up / proof-down / proof-tie animation, same cell coordinates
  (scaled): L1 rows 10–11 grow on top (green), counter chip `100 → 120`. L2 dividers, columns 8–9 outlined amber,
  `\tfrac15 \text{ of the NEW } 120`. L3 strip hatch, count `24`, red-crossed `20`, `SFX.click` per column. L4 strip slides
  RIGHT by 2 cells (+120 px, to x 760…880, inside the x ≤ 920 safe zone) and dims, chip `96`,
  dashed 10×10 outline, `-4\%` red stamp, zoom (scale 1.4) onto the 2×2 corner and back. L5 row `1.2 \times 0.8 = 0.96`.
- **use** (2 lines) — reuses Example 1's bar (\$80 → \$96 → \$72), shrunk, beside a small grid: L1 chips `\$80`, `+20\%`,
  `-25\%`. L2 `\$96`, quarter split, the top quarter lifts off, answer chip `\$72` pops ON the word "seventy-two" with
  `SFX.riser` 31 frames before (0.3), chime at end.
- **reveal** (1 line, hold 0.8): `<CtaPill start={at(scene, 0)} />`; the figure morphs back to frame 0's 10×10 grid with the
  same chips, same place (clean loop).
Captions: `caption_digits` writes "20%"-style digits; check `timeline.json` captions for "1.2 × 0.8" style oddities and fix
with the `captions` map if needed.
