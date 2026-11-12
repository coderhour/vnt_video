# Build brief: 2026-11-11-ratio-parts

**AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`; read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model to match: `studio/src/videos/2026-11-11-pythagorean-theorem/`.
No `question_id`: `meta.json` gets `"contest": "AMC 8"`, `"formula": "amc8-ratio"`. Badge (Explainer `badge` prop):
`AMC 8 Core Formula`. `narration.json` and `verify.py` are the contract: do not change maths or meaning (reword only
for TTS, and list it). 83 lines; line numbers below are 1-based per scene.

## The one visual idea: equal blocks (bar / tape model)
Every figure is made of **blocks**: rounded rectangles (radius 8), 3 px outline, pale tint fill, all blocks of a figure the same
width unless stated. A ratio m : n is always drawn as a bar of m blocks over a bar of n blocks, **left-aligned**, so the
right-hand overhang of the longer bar IS the gap (difference). "Scaling" is always drawn as **cutting existing blocks**
(a dashed vertical line through each block that then becomes solid), never as new shapes or a change of bar length.

## Colours (fixed for the whole video, figure AND KaTeX)
- first amount / a / m / boys / Ava / Ali = violet `C.violet` #7b61ff (fill `C.violetSoft`)
- second amount / b / n / girls / Cara / Bea = amber `C.amber` #f59f0a (fill rgba(245,159,10,0.16))
- total = primary green `C.primary` #0cc281 (braces and the word/number "total", "40", "120")
- one block's value ("5 per block", "15", "12", "4") = blue `C.blue` #3c83f6, shown as a small blue tag in the block's top-right corner
- Ben (Example 1, never needed) = grey `C.muted` #8a91a0
- traps red `C.red` #ef4343; correct answer chips success green `C.green` #21c45d (distinct from the green total: answer chips
  are filled green with white text, totals are green text/braces only).
KaTeX: `{\color{#7b61ff}a} = \dfrac{\color{#7b61ff}m}{{\color{#7b61ff}m}+{\color{#f59f0a}n}}\cdot{\color{#0cc281}\text{total}}`.

## TTS / voice-check risks (flag in the voice check)
- "m" and "n" are near-homophones: check every line with "m over m plus n", "m to n", "k times m to k times n" in the
  `heard:` output. If the check mishears, reword around the letters ("the first number over the sum"), keep the letters on screen.
- "a to b" may be heard as "a TOB"/"atob": check `names` L3 and `summary` L2.
- Short `use` L1 starts with "Ava": check it is not heard as "a va"/"Eva".
- "Ava" (Ex 1) is used instead of the bank's "Ann" (heard as "and"). Keep "Ava".

## Stage layout
1920×1080. Figures on the left (x 140…960), equation rows / cards on the right (x 1040…1800), as in the pilot.
Unless stated, bar height 90 px, boys/first bar top y = 300, girls/second bar top y = 440.

## Figure 1: the class (intro, names, proof1, proof2, traps, tips, summary, Thumb)
Block width **100 px**. Boys bar: 3 blocks x 160…460, y 300…390. Girls bar: 5 blocks x 160…660, y 440…530.
Bar labels left of the bars (x≈60, right-aligned): "Boys" (violet), "Girls" (amber). Green brace on the right of both bars,
"40 kids" (green).
- **intro L1 (frame 0)**: question card at top right: `\text{Boys} : \text{Girls} = 3 : 5`, "40 kids in all", "How many boys?".
  The two bars are drawn UNCUT from frame 0 (one solid violet bar 300 px, one solid amber bar 500 px, left-aligned), a big
  "?" over the boys bar. No block lines, no dots, no 15. On "instant" a soft pulse on the bars. L2: title card
  "Ratio and Proportion" (≥ 96 px) slides in over the right half; the bars stay.
- **names** L1 the card's `3 : 5` glows; small caption under the bars "for every 3 boys → 5 girls" (violet 3, amber 5).
  L2 the "?" pulses (we don't know the boys yet). L3 row `{\color{#7b61ff}a} : {\color{#f59f0a}b} = {\color{#7b61ff}m} : {\color{#f59f0a}n}`
  at ≥ 72 px, with "a = boys", "b = girls" under it (colour-matched), and tags "a" / "b" appear beside the bar labels "Boys" / "Girls".
- **formula** L1 build `a = \dfrac{m}{m+n}\cdot \text{total}` term by term at ≥ 96 px (right half). L2 the b row under it
  (`b = \dfrac{n}{m+n}\cdot\text{total}`), 72 px.
- **check** L1 two pills: "order: first number ↔ first thing named" and "total = a + b". L2 small row
  `1 : 1,\ \text{total } 10 \;\Rightarrow\; \tfrac{1}{2}\cdot 10 = 5` each (use `\dfrac`), with a tiny 2-block bar (one violet,
  one amber) labelled 5 and 5. Do not use the class bars here (no 15/25 yet).

## Figure 1 animation: the proof (proof1, proof2) — THE key visual, build it exactly
Coordinates as above. The 40 kids are dots, radius 10 (violet = boy, amber = girl).
- **proof1 L1** the question card shrinks to the top right corner ("40 kids, 3 : 5, boys?"). A cloud of 40 dots (15 violet,
  25 amber; fixed pseudo-random positions inside x 1080…1760, y 200…600, ≥ 26 px apart) fades in. The uncut bars stay.
- **L2** the dots sort into 5 group columns (pure translations, staggered 4 frames): column centres x = 1140, 1280, 1420,
  1560, 1700; in each column 3 violet dots on top then 5 amber dots, y = 230, 270, 310, then 370, 410, 450, 490, 530
  (a 20 px gap between boys and girls). Each column gets a thin rounded outline = one group. No numeral for the
  number of groups yet.
- **L3** the first column highlights; tag beside it "3 + 5 = 8" (violet 3, amber 5).
- **L4** the bars get their block lines: the uncut boys bar splits into 3 blocks, the girls bar into 5 (lines draw top→bottom,
  one per 6 frames). Blocks are empty (pale tint).
- **L5** group 1's 8 dots translate one by one (6 frames apart) into the 8 blocks: its 3 violet dots into boys blocks 1, 2, 3,
  its 5 amber dots into girls blocks 1…5. Then groups 2–5 do the same, faster (all 8 dots of a group at once, 10 frames
  per group). Inside each block the dots take dice-five slots (block-relative: (30,25) (70,25) (50,45) (30,65) (70,65)), filled in
  group order. Each group's outline fades as it empties. Caption under the bars: "1 kid per group in every block".
  Every block ends with exactly 5 dots — the counts are only spoken on L6, so no numeral before L6.
- **L6** right rows: `40 \div 8 = 5` (green 40, blue 5) and the blue tag "5" appears in each block corner, one block at a
  time (3 frames apart).
- **L7** violet brace under the boys bar, row `3 \times 5 = 15` — **reveal of the hook**: the "?" over the boys bar turns
  into "15" (violet, success-green flash), the question card in the corner gets "15 boys" ✓. Soft chime at the END of the line.
- **L8** amber brace, `5 \times 5 = 25`, then `15 + 25 = 40\ ✓` (green 40).
- **L9** the numbers morph to letters: boys brace "m blocks", girls brace "n blocks", green brace "m + n blocks = total",
  block tags change "5" → `\tfrac{\text{total}}{m+n}` (use `\dfrac`, ≥ 48 px, or put it once as a legend "each block =
  total ÷ (m + n)").
- **L10** the formula `a = \dfrac{m}{m+n}\cdot\text{total}` builds big (≥ 96 px) under the rows, strong motion beat
  (shotcraft reveal), soft chime at the end.
(proof1 has 10 lines.)

**proof2** (bars back to numbers: block tags "5", braces "3 blocks" / "5 blocks")
- **L1** the right-hand overhang of the girls bar (girls blocks 4 and 5, x 460…660) gets a red-free highlight
  (amber, stronger tint) and a "?" between the bars' right ends (x 460…660, y 395…435).
- **L2** row `5 - 3 = 2` blocks, then `2 \times 5 = 10` kids; label "gap = 10" on the overhang.
- **L3** row `\text{gap} = (\text{bigger} - \text{smaller})` blocks; for this picture `(n - m)` blocks.
- **L4** a dashed vertical line drops through the middle of every block (8 cuts), then becomes solid: 6 small boys blocks,
  10 small girls blocks (each 50 px). The dots fade out over the first 15 frames of L4. The bars' outer outlines pulse: same length as before.
  Counters "6" over the boys bar, "10" over the girls bar. Row `3 : 5 = 6 : 10`.
- **L5** row `m : n = km : kn` (k in blue). Optional: a quick "k = 3" demo is NOT in the script; don't add it.
- **L6** the halves merge back (cut lines fade); row `15 : 25 \xrightarrow{\div 5} 3 : 5`.
- **L7** tie-back card: the bars + "equal blocks, counted" (no new numbers). Hold 1.5.

## Figure 2: three shares (ex1, ex1-solve)
Block width **110 px**, bar height 80. Ava bar (violet): 1 block x 160…270, y 300…380. Ben bar (grey): 2 blocks
x 160…380, y 420…500. Cara bar (amber): 5 blocks x 160…710, y 540…620. Names left of bars. Green brace "120 dollars"
to the right of all three. Example 1 has **no answer choices**.
- **ex1 L1** question card at right ("Ava, Ben and Cara share 120 dollars in the ratio 1 : 2 : 5."), the three bars draw
  UNCUT (solid, lengths 110 / 220 / 550). L2 card adds "How many more dollars does Cara get than Ava?"; a "?" on the
  stretch of Cara's bar right of Ava's (x 270…710, y 540…620 outline, dashed).
- **ex1-solve L1** pill "ratio + total → blocks"; tag "3 amounts → 3 bars". **L2** block lines appear; row `1 + 2 + 5 = 8` blocks.
  **L3** `120 \div 8 = 15`, blue tag "15" in each block. **L4** Cara's blocks 2…5 (x 270…710) highlight; row `5 - 1 = 4` blocks.
  **L5** `4 \times 15 = 60` — answer reveal: the "?" becomes "60", chime at the END of the line.
  **L6** Ben's bar dims further, tag "not needed".

## Figure 3: candies (ex2, try2, ex2-solve)
Block width **70 px**, bar height 80. Ali violet on the left part of each bar, Bea amber on the right part.
- Top bar "7 : 3": x 160…860, y 300…380; Ali 7 blocks x 160…650, Bea 3 blocks x 650…860.
- Bottom bar "3 : 2": same total length x 160…860, y 460…540. **Before the doubling** it has 5 blocks of 140 px:
  Ali 3 blocks x 160…580, Bea 2 blocks x 580…860.
- Labels "7 : 3" and "3 : 2" left of the bars (x≈60…140, 44 px). Green brace "total" (no number) on the right.
- **ex2 L1** question card right; top bar draws (uncut first, then its 10 block lines). L2 bottom bar (uncut, then 5 block
  lines); card adds "Bea would get 12 more". Do NOT show 120 anywhere. L3 choice chips: 40, 60, 100, 120, 150 (A–E).
- **try2** pause card, `<Countdown seconds={5}>`.
- **ex2-solve L1** pill "same total!" over the brace; both bars' outlines pulse (same length). **L2** counters "10 blocks"
  (top) and "5 blocks" (bottom). **L3** each bottom block is cut in half (dashed → solid, like proof2 L4): bottom bar becomes
  6 Ali blocks (x 160…580) + 4 Bea blocks (x 580…860), all 70 px; label changes "3 : 2" → "6 : 4"; row `3 : 2 = 6 : 4`.
  **L4** all 20 blocks flash once together (same size). **L5** Bea's parts glow: top x 650…860 (3 blocks), bottom
  x 580…860 (4 blocks); the extra block x 580…650 on the bottom bar gets a strong amber tint; row `4 - 3 = 1` block.
  **L6** tag "12" (blue) on that extra block, then blue "12" in all 10 blocks of the top bar, row `10 \times 12 = 120` —
  answer reveal, chip 120 green, strong motion beat, chime at the END of the line.
  **L7** rows `\tfrac{3}{10}\cdot 120 = 36`, `\tfrac{4}{10}\cdot 120 = 48`, `48 - 36 = 12\ ✓` (use `\dfrac`).
  **L8** chip 40 grey, tag "12 = 3 blocks → 4 each". **L9** chip 60 grey, tag "5 × 12 (no doubling)".
  **L10** chips 100 and 150 grey with tags "+10" and "+15".

## Figure 4: the club (ex3, try3, ex3-solve1, ex3-solve2)
Drawn **to scale in kids** (15 px per kid), so the gap is the same width in all three stages. Bar height 50, boys over girls,
left-aligned at x = 220. Stage labels at x≈60…200 (36 px): "start", "+4 each", "+? each".
- Stage 1 (3 : 5), block 60 px: boys 3 blocks x 220…400, y 250…300; girls 5 blocks x 220…520, y 310…360.
- Stage 2 (2 : 3), block 120 px: boys 2 blocks x 220…460, y 460…510; girls 3 blocks x 220…580, y 520…570.
- Stage 3 (3 : 4), block 120 px: boys 3 blocks x 220…580, y 670…720; girls 4 blocks x 220…700, y 730…780.
Ratio labels right of each pair (x≈740, 44 px): "3 : 5", "2 : 3", "3 : 4". No kid counts on the bars until ex3-solve2.
(Check: 12 boys = 180 px, 20 girls = 300, 16 = 240, 24 = 360, 24 = 360, 32 = 480: every gap = 120 px = 8 kids.)
- **ex3 L1** card + stage 1. **L2** stage 2 appears under it with a "+4" (violet) and "+4" (amber) tag between the stages.
  **L3** stage 3 with "+?" tags. **L4** chips 8, 12, 16, 20, 24 (A–E). Do NOT show 16, 8 or 4 as counts before they're said.
- **try3** pause card, `<Countdown seconds={5}>`.
- **ex3-solve1 L1** pill "equal numbers join". **L2** the three overhangs (x 400…520, 460…580, 580…700) glow amber with a
  bracket each, label "gap", and a pill "gap stays fixed". **L3** gap counters: "2 blocks", "1 block", "1 block".
  **L4** stage 2 and stage 3 blocks get dashed cut lines through the middle. **L5** cuts become solid; labels change
  "2 : 3" → "4 : 6", "3 : 4" → "6 : 8"; rows `2 : 3 = 4 : 6`, `3 : 4 = 6 : 8`; gap counters all "2 blocks".
  **L6** all blocks of all stages flash together (same 60 px size).
- **ex3-solve2 L1** the boys bars glow in turn with counters "3", "4", "6" blocks. **L2** the stage-2 boys block x 400…460
  (the new one) highlights, tag "+4 boys = 1 block", blue "4" in every block. **L3** rows `12, 20` → `16, 24`, `16 : 24 = 2 : 3\ ✓`
  (labels "12"/"20" on stage-1 bars, "16"/"24" on stage-2 bars). **L4** stage-3 boys blocks 5–6 (x 460…580) highlight,
  `6 - 4 = 2` blocks, `2 \times 4 = 8` boys. **L5** the girls' new blocks (stage 3 x 580…700 vs stage 2 x 460…580: two
  blocks) highlight too, row `8 + 8 = 16` — answer reveal: "+?" tags become "+8", chip 16 green, strong motion beat
  (the strongest in the video), chime at the END of the line.
  **L6** chips 8 ("boys who joined"), 12 ("boys at start"), 20 ("girls at start") grey. **L7** chip 24 grey ("girls before 2nd join").
  **L8** pill "find what stays fixed → scale to match".

## Traps (reuse Figure 1, numbers 3 : 5, 40)
- **L1** class bars (block lines, tags "5"), card "3 : 5, 40 kids".
- **L2** labels swap red: "Boys" on the 5-block bar, red row `5 \times 5 = 25` boys ✗, then labels swap back.
- **L3** red: a 40-bar cut into **5** blocks (8 each) with 3 shaded, row `\tfrac{3}{5}\cdot 40 = 24` ✗ (dismissed: it's the trap
  picture, drawn red/dashed, under the real bars). **L4** the real 8-block bar beside it: `\tfrac{3}{5}` = boys ÷ girls,
  `\tfrac{3}{8}` = boys ÷ class (both `\dfrac`).
- **L5** the 3- and 5-block bars each get one more block on the right (red outline, labelled "+1"), so 4 over 6; row `3 + 1 : 5 + 1 = 4 : 6`. **L6** `4 : 6 = 2 : 3 \ne 3 : 5` ✗; two pills: "× keeps a ratio ✓", "+ can break it ✗".

## Tips
- **L1** pill "whole things → lowest terms". **L2** the 8-block class bar, tag "total = multiple of 8". **L3** rows
  `40 = 8 \times 5\ ✓`, `42 \div 8` not whole ✗ (no decimal). **L4** three small cards: "total fixed (Ex 2)",
  "gap fixed (Ex 3)", "one amount fixed", each with a mini bar icon.

## Summary (the screenshot frame — keep it clean)
Card: Figure 1 small (bars with blocks, braces m / n / m + n) + `a = \dfrac{m}{m+n}\cdot\text{total}` big +
"gap = bigger − smaller, in blocks" + `a : b = ka : kb` + "adding can break it". L5 three mini reminders:
"Dollars: count blocks", "Candies: match totals", "Club: match gaps". Last line =
`<SignOff start={at(scene, 5, 0.6)} text="Now go try one without me!" />` (late in the line so the card shows first).

## Numbers that must NOT appear before their line
15 / 25 (proof1 L7 / L8), 10 gap (proof2 L2), 6 : 10 (proof2 L4), 15 per block and 60 (ex1-solve L3 / L5),
12-per-block and 120 (ex2-solve L6; 120 only as a choice chip), 36 / 48 (ex2-solve L7), 4-per-block, 12, 20, 16, 24 as counts
(ex3-solve2 L2–L5; only as choice chips before), 8 as a count (ex3-solve2 L4). No readout may sweep through these values.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines "Ratios =" / "Equal Blocks" (96 px; check it fits the 560 px column), figure:
Figure 1 big — boys bar 3 blocks over girls bar 5 blocks, left-aligned, violet/amber, block lines, labels "Boys"/"Girls",
green brace "40", violet "?" over the boys bar. No dots, no 15, no 25, no 5-per-block tags.

## Meta (videos/2026-11-11-ratio-parts/meta.json)
```json
{"title": "AMC 8 Core Formula: Ratio and Proportion — Proof + 3 Problems",
 "description": "AMC 8 core formula: ratio and proportion, with a visual proof and AMC-style practice problems (basic to hard).\nWhat does three to five really mean? We draw it as equal blocks, find the gap, see why doubling keeps a ratio, and use it on shared dollars, a new candy split and a growing club.\nPlus the three traps to avoid and a quick way to cross out answer choices.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Ali and Bea share some candies in the ratio 7 : 3. If they had shared them 3 : 2 instead, Bea would have gotten 12 more candies. How many candies are there? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-ratio",
 "tags": ["AMC 8", "AMC 8 formulas", "Ratio and proportion", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "What 3 : 5 Really Means, in One Picture #Shorts",
   "description": "A ratio is just equal blocks. Here's the picture that solves ratio problems in seconds.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula",
   "tags": ["AMC 8", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-ratio-parts <sec>` (step 7).

## Short (`short/narration.json`, math-short + math-formula "## Short")
Chip **"AMC 8 · Core Formula"** (no challenge number). Vertical 1080×1920; bars re-laid out big: block width 110 px,
bar height 110, boys bar x 100…430 (3 blocks), girls bar x 100…650 (5 blocks), tops y 560 and 720; formula/rows under
them (y 900…1250); captions own y 1330…1500.
- **hook** (1 line, frame 0): chip at y≈280, title "3 : 5, 40 kids. How many boys?" (96 px, may wrap to 2 lines) at y≈385,
  Figure 1's UNCUT bars (violet 330 px, amber 550 px) with a "?" over the boys bar, and the formula row `a = \dfrac{m}{m+n}\cdot\text{total}` small (56 px) under the title, in a `PushIn`.
- **proof** = the long video's proof1 animation (Figure 1), sped up. L1 block lines cut the bars (3, then 5), `SFX.click` per
  cut. L2 the 40 dots pour into the blocks group by group (5 quick waves, click every 2nd wave), then `40 \div 8 = 5` and blue
  "5" tags. L3 zoom (scale ~1.4, origin on the boys bar) for "fifteen" (the "?" becomes 15), whoosh back out, the overhang
  glows with "gap = 2 blocks = 10". L4 the formula `a = \dfrac{m}{m+n}\cdot\text{total}` builds big (≥ 56 px).
- **use** = Example 1 (Figure 2 re-laid out: 3 bars, block 100 px, x 100…600): L1 bars + "120" brace + `120 \div 8 = 15`;
  L2 Cara's 4 extra blocks highlight, `4 \times 15 = 60`, answer chip "60" pops ON the word "sixty" with `SFX.riser`
  31 frames before it, chime + confetti at the end of the line.
- **reveal** "Save this for the AMC 8! …" with `<CtaPill start={at(scene, 0)} />`; at the end the screen returns to the
  hook's uncut bars with the "?" at the same place (clean loop: last frame = frame 0's figure).
No Example 2/3 answers anywhere in the short.
