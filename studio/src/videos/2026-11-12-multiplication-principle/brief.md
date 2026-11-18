# Build brief: 2026-11-12-multiplication-principle

AMC 8 Core Formulas series (skill `.claude/skills/math-formula/SKILL.md`; read it AND `.claude/skills/math-explainer/SKILL.md`
steps 4–8). Model videos: `2026-11-11-mean-sum`, `2026-11-11-pythagorean-theorem`. No `question_id`: `meta.json` has
`"contest": "AMC 8"`, `"formula": "amc8-multiplication"`. Badge (Explainer `badge` prop): `AMC 8 Core Formula`.
`narration.json` (76 lines) and `verify.py` are the contract: do not change maths or meaning (reword only for TTS, and list it).
`narration.json` uses `"caption_digits": true` plus a `"captions"` override map (for lines where "one" is a number, e.g.
"Step 1", "Case 1"). If you reword a line that has an override, update its key in `captions` too.
Line numbers below are 1-based within each scene. Do not say or show "permutation", "factorial", "combination", "subset"
or powers like `2^4` / `4^4`: always write the product out (`2 × 2 × 2 × 2`). Combinations get their own video later.

## Colours (one per quantity, whole video, figure AND KaTeX)
Slot / step colours go by **position** (step 1, 2, 3, 4 of a choice, or the 1st, 2nd, 3rd, 4th digit), never by fill order:
- step 1 / **m** / shirts / 1st digit = blue `C.blue` #3c83f6
- step 2 / **n** / pants / 2nd digit = violet `C.violet` #7b61ff
- step 3 / **p** / hats / 3rd digit = amber `C.amber` #f59f0a
- step 4 / shoes / 4th digit = teal #0ea5a4 (add as a local constant)
- the total / number of ways / leaf counter = primary green `C.primary` #0cc281
- separate cases (addition rule): case 1 / pizzas = rose #e64980, case 2 / pastas = slate #475569 (frames and tints)
- traps red `C.red` #ef4343, correct answers success green `C.green`.
- KaTeX formula: `\text{ways} = {\color{#3c83f6}m} \times {\color{#7b61ff}n} \times {\color{#f59f0a}p} \times \cdots`.
Each icon family has 2–4 variants shown as shades/patterns of its colour (solid, light tint, striped, dotted) so options
are visibly different without names. Edges of a tree are coloured by the level they lead INTO (root→shirt blue, shirt→pants
violet, pants→hat amber).

## Shared component: slot boxes (Figure S)
A row of k boxes, 150 × 150 px, 40 px gaps, a `×` (56 px, ink) centred in each gap. Inside each box: the option count
(≥ 80 px, slot colour) once it is known, else empty. Above each box: its label (≥ 40 px, slot colour): "shirt", "pants",
"hat", "shoes" or "1st", "2nd", "3rd", "4th". Below each box (where the brief says so): its allowed options as small tiles
(52 px squares, digit ≥ 40 px): lit = allowed (slot colour outline), greyed + struck = not allowed. A fill-order badge
(circled number, 44 px, ink on white) sits on a box's top-left corner when the order isn't left to right.
Running-product rows go on the right panel (x 1250–1880) or under the boxes, one row per spoken step.

## Figure H: the wardrobe (intro, proof L11–L12)
Four columns of three icons, 120 px each: shirts (blue) x = 300, pants (violet) x = 560, hats (amber) x = 820,
shoes (teal) x = 1080 (screen px, centres); rows y = 300, 460, 620. Column headers ≥ 48 px. Right panel counters.
- **intro** L1 (frame 0: the 12 icons already on screen): counter `12 things` (ink, 72 px) right panel on "twelve".
  L2 one outfit lights up: one icon per column joined by a green line; it re-picks a different outfit every ~12 frames
  (deterministic order, never the same twice in a row) while a green counter `81 outfits` (96 px) appears on
  "EIGHTY-ONE". Then a title card "The Multiplication Principle" (≥ 96 px) top of the stage.
- Do NOT show `3 × 3 × 3 × 3` or 9 / 27 in the intro: the working comes in proof L12.

## says + add (formula card, mini-check, uneven tree, addition rule)
- **says** L1 chip "Counting" + the title. L2 two step boxes appear as a flow: `step 1 → step 2` (empty Figure S boxes).
  L3 labels: box 1 gets blue `m`, box 2 violet `n`. L4 the big formula card `\text{ways} = m \times n` (≥ 96 px, coloured).
  L5 the card extends: `\times\, p \times \cdots` (amber p), a third box joins.
  L6 two blue shirt icons + three violet pants icons in Figure S boxes (`2`, `3`), row `2 \times 3 = 6` (green 6) on "six".
  L7 pill "same NUMBER of options for step 2, whatever step 1 was" (violet outline).
- L8 **uneven tree** (right half), screen px: root (1000, 480); level-1 nodes (1250, 330) and (1250, 630), blue edges;
  top node's 3 leaves (1500, 230), (1500, 330), (1500, 430); bottom node's 1 leaf (1500, 630), violet edges. Leaf dots 28 px.
  Leaves count in turn `1, 2, 3, 4` (green), then a red tag `4 \ne 2 \times 3` ✗. Draw nothing that suggests 6 leaves.
- **add** L1 card "addition rule: separate cases → add" (≥ 64 px). L2 two framed groups side by side: rose frame with 3 pizza
  icons ("pizza"), slate frame with 2 pasta icons ("pasta"); "ONE dish" chip; row `3 + 2 = 5` (rose 3, slate 2, green 5).
  L3 the summary pair card: `steps in a row → ×` and `separate cases → +` (both ≥ 64 px). It stays small top-right
  through proof L1.

## Figure T: the outfit tree (proof) — THE key visual, build it exactly
Horizontal tree, left to right, on the left 2/3 of the stage; the right panel x 1250–1880 holds the leaf counter and rows.
Screen px (y down):
- root R (160, 465), a 24 px ink dot, label "start" (40 px) under it.
- shirts: S1 (440, 265), S2 (440, 665) — blue shirt icons 72 px (S1 solid, S2 striped).
- pants: S1's P1 (760, 145), P2 (760, 265), P3 (760, 385); S2's P1 (760, 545), P2 (760, 665), P3 (760, 785) —
  violet pants icons 60 px (P1 solid, P2 light tint, P3 striped; the same three variants under each shirt).
- hats (proof L6): each pants node at (760, y) sprouts two amber hat leaves at (1080, y − 28) and (1080, y + 28),
  icons 44 px (H1 solid, H2 striped). Lowest leaf centre y = 813 (bottom 835): nothing in this figure may go below y = 860.
- edges 4 px, curved (cubic, horizontal tangents), coloured by the level they lead into. Each edge draws in ~20 frames,
  ONE GROUP AT A TIME (a group = the branches out of one node), ~35 frames per group.
Per line:
- L1 root appears; panel title "2 shirts, 3 pants" (blue 2, violet 3); the says/add card fades out.
- L2 the two blue edges + shirt icons; green leaf counter `2` (96 px) in the panel.
- L3 S1's three violet edges + pants icons, then S2's three. The counter does NOT change yet.
- L4 one path glows green, root → S2 → P2, and a small outfit chip (mini shirt + mini pants, 56 px) pops at that leaf;
  on "this shirt, these pants" the S2 and P2 icons pulse in turn.
- L5 two braces at x ≈ 830 grouping the leaves {145, 265, 385} and {545, 665, 785}, each labelled `3` (violet);
  row `2 \times 3 = 6`, counter → `6`.
- L6 the amber hat edges sprout, one pants node at a time, top to bottom (6 groups × ~20 frames). Panel adds "2 hats".
- L7 small braces on each hat pair labelled `2`; row `6 \times 2 = 12`, counter → `12`.
- L8 the six hat pairs flash in turn (each shows `2`), chip "same split everywhere ✓" (green). Optional: the says uneven
  tree as a tiny greyed inset with ✗.
- L9 the hats fade; the six pants leaves fly (one at a time, ~15 frames each) into a 2 × 3 grid in the panel: cells 130 px,
  grid x 1400–1790, y 340–600; row headers = the two blue shirt icons (left of the grid), column headers = the three violet
  pants icons (above). Each cell shows its mini outfit. Row `2 \times 3 = 6` under the grid ("rows × columns").
- L10 clear the tree; the add scene's two framed groups come back as two small separate trees (rose: root → 3 pizza leaves;
  slate: root → 2 pasta leaves), side by side with a `+` between them; row `3 + 2 = 5`.
- L11 Figure H (scaled 0.7, left) with Figure S boxes "shirt, pants, hat, shoes" each `3` (blue, violet, amber, teal).
- L12 a thin-line fan tree (1.5 px edges, level colours, no icons): levels at x = 160, 420, 680, 940, 1200; level k has
  3^k nodes spaced evenly between y = 120 and y = 830 (81 dots at level 4 are 6 px dots). It grows level by level on
  "three times three is nine" (level 2), "twenty-seven" (level 3), "eighty-one" (level 4). Rows `3 \times 3 = 9`,
  `9 \times 3 = 27`, `27 \times 3 = 81` appear on those words; green counter `81` — strong motion beat (the last level
  bursts out), soft chime at the END of the line.
- L13 tie-back card "Counting leaves, one level at a time." Hold 1.5 s.

## Figure E1: Nora (ex1, ex1-solve, short `use`)
Left panel header "Nora" (64 px). Three icon columns: 3 blue shirts (x 200), 4 violet pants (x 360), 2 amber hats (x 520),
icons 90 px, rows from y 260 every 120 px. Right: Figure S boxes labelled shirt, pants, hat.
- ex1 L1 icons appear column by column. L2 rule card `1 shirt + 1 pants + (1 hat or no hat)`, "?" on the total.
- ex1-solve L1 the three empty boxes. L2 box 1 `3`, box 2 `4`. L3 a dashed amber circle "no hat" joins the hat column;
  box 3 shows `2`, struck, then `3`. L4 rows `3 \times 4 = 12`, `12 \times 3 = 36`; answer chip `36` green — chime at END
  of line. L5 red tag rows `3 \times 4 \times 2 = 24` ✗ "forgot no hat" and `3 \times 4 = 12` ✗ "no hats".
- Do NOT show 36 or 24 before their lines. No choice chips in Example 1.

## Figure E2: the lock code (ex2, try2, ex2-solve)
Question card on top. Figure S, 4 boxes "1st … 4th" (blue, violet, amber, teal), each with digit tiles 1 2 3 4 below.
A "sample code" readout above the boxes (digits in slot colours, 72 px).
- ex2 L1 boxes + tiles. L2 a red "≠" mark between each pair of neighbouring boxes. L3 choice chips A–E: 24, 81, 108, 144, 256.
- try2: `<Countdown seconds={5}>`, question + chips visible.
- ex2-solve L1 box 1: all 4 tiles lit, count `4`; sample digit 2 picked (sample `2 _ _ _`).
  L2 box 2: tile 2 greyed/struck, others lit, count `3`; sample `2 3 _ _`.
  L3 box 3: tile 3 greyed; tile 2 lit with a green ring "can match the 1st!"; count `3`; sample `2 3 2 _`.
  L4 box 4: tile 2 greyed, count `3`; then the sample switches to `1 4 1 3`: the greyed tiles jump to their new places
  (box 2: 1, box 3: 4, box 4: 1) while the counts `3 3 3` stay fixed and glow. Pill "which changes, how many doesn't".
  (Both samples are valid codes; checked in verify.py.)
- L5 rows `4 \times 3 = 12`, `12 \times 3 = 36`, `36 \times 3 = 108` on the words; chip 108 green — chime at END of line.
- L6 chip 256 grey + row `4 \times 4 \times 4 \times 4 = 256`. L7 chip 24 grey + row `4 \times 3 \times 2 \times 1 = 24`,
  and a code `1 2 1 2` with a green ✓. L8 chip 144 grey + `4 \times 4 \times 3 \times 3 = 144`; chip 81 grey +
  `3 \times 3 \times 3 \times 3 = 81`.
- Do NOT show 108 (other than its choice chip) or 12 / 36 rows before L5.

## Figure E3: picky slots (ex3, try3, ex3-solve)
Figure S, 4 boxes "1st … 4th", fill-order badges: 1st box ①, 4th box ②, 2nd box ③, 3rd box ④ (badges appear as each
box is filled). Allowed-digit tiles under the boxes as stated.
- ex3 L1 question card + empty boxes. L2 pill "4 different digits". L3 choice chips 1008, 1120, 1232, 1400, 2500.
- try3: Countdown 5, question + chips visible.
- ex3-solve L1 box 1 badge ①, tiles 5 6 7 8 9 (blue). L2 box 4 badge ②, tiles 1 3 5 7 9 (teal).
  L3 tiles 5, 7, 9 glow in BOTH boxes, joined by thin amber arcs; amber "!" chip "count changes".
  L4 badges swap (box 4 ①, box 1 ②) and box 1's tiles flicker between 5 and 4 lit (red "still depends"). Then swap back.
  L5 the board splits into two framed panels: Case 1 (rose, left) and Case 2 (slate, right), pill "separate cases → add".
- L6 Case 1: box 1 tiles 5 7 9, count `3`; box 4 with sample first digit 7: tiles 1 3 5 9 lit, 7 struck, count `4`.
  L7 boxes 2 and 3 counts `8`, `7`, notes `10 - 2 = 8`, `10 - 3 = 7` (0 is allowed in the middle).
  L8 rows `3 \times 4 = 12`, `12 \times 8 = 96`, `96 \times 7 = 672`.
- L9 Case 2: box 1 tiles 6 8, count `2`; box 4 tiles 1 3 5 7 9 all lit, count `5`; boxes 2, 3 `8`, `7`.
  L10 rows `2 \times 5 = 10`, `10 \times 8 = 80`, `80 \times 7 = 560`.
- L11 the two panels slide together: `672 + 560 = 1232`; chip 1232 green — strong motion beat (panels merge, number pops),
  chime at END of line.
- L12 chip 1400 grey + `5 \times 5 \times 8 \times 7 = 1400`; chip 1120 grey + `5 \times 4 \times 8 \times 7 = 1120`.
- L13 chip 2500 grey + `5 \times 10 \times 10 \times 5 = 2500`; chip 1008 grey + rows `5\_\_\_:\ 1 \times 4 \times 8 \times 7 = 224`,
  `1232 - 224 = 1008`.
- Do NOT show 672 / 560 / 1232 (other than the choice chip) before their lines.

## Traps, tips, summary
- **traps** L1 red title "Trap 1". L2 3 blue shirts (left column) and 4 violet pants (right column); red `3 + 4 = 7` ✗; then
  each shirt draws lines to all 4 pants (shirt by shirt, 12 lines), row `3 \times 4 = 12` ✓.
  L3 "Trap 2" + three boxes "1st 2nd 3rd" (blue, violet, amber), tiles 0–9 under box 1 with 0 red-struck.
  L4 boxes `9`, `10`, `10`; rows `10 \times 10 \times 10 = 1000` ✗ (red, small) and `9 \times 10 \times 10 = 900` ✓.
  L5 "Trap 3" + three boxes "1st 2nd 3rd", tiles 1–5 under each; pill "odd, no repeats".
  L6 left to right: sample `1 3 _` → box 3 lights only 5 (count `1`), then sample `2 4 _` → box 3 lights 1 3 5 (count `3`);
  red "depends!". Then badge ① on box 3: tiles 1 3 5, count `3` (amber).
  L7 badges ② on box 1 (count `4`, "4 digits left") and ③ on box 2 (count `3`); row
  `{\color{#f59f0a}3} \times {\color{#3c83f6}4} \times {\color{#7b61ff}3} = 36` ✓.
- **tips** L1 one blue box labelled "topping 1" with `2` and the chips "on / off". L2 a pizza (circle 300 px) with 4 topping
  spots (blue, violet, amber, teal), each toggling on/off in turn; four boxes `2 2 2 2` in those colours; row
  `2 \times 2 \times 2 \times 2 = 16` on "sixteen". L3 a 4 × 4 grid of 16 mini pizzas (each showing its toppings; all 16
  different), the plain one ringed green, label "plain".
- **summary** (the screenshot frame; keep it clean): Figure T small (2 levels, 6 leaves) + the formula card
  `\text{ways} = m \times n \times p \times \cdots` big + `steps in a row → ×   separate cases → +` + pill
  "same NUMBER of options each step". L3 three mini reminders: "Nora: no hat counts", "Lock: which changes, how many
  doesn't", "Picky slots: split into cases". Last line =
  `<SignOff start={at(scene, 3, 0.55)} text="Keep counting!" />` (`at` is 0-based: line 4), late so the card reads first.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, hook lines `Why Do We` / `Multiply?` (96 px; check the 560 px column), figure: Figure T
with root, 2 shirt icons and 6 pants icons (no hats), big, with a green `2 × 3` under the leaves. The formula
`ways = m × n` may appear small. Never an example's answer (no 36, 108, 1232) and no 81.

## Meta (videos/2026-11-12-multiplication-principle/meta.json, already written)
Add the chapter list from `tts.py` into the description where it says `<chapters>`, nothing else.
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-12-multiplication-principle <sec>`.

## Short (`short/narration.json`, 1080×1920; chip "AMC 8 · Core Formula", no challenge number)
Use the mean-sum short's header (`style` brisk, `line_gap` 0.15, `scene_tail` 0.4, `caption_digits` true). Lines (reword
only for TTS):
```
hook:   "AMC eight formula! Why do we MULTIPLY to count outfits?"
proof:  "Two shirts, three pairs of pants. Grow a tree: two branches, one for each shirt."
        "Each shirt splits three ways, one per pair of pants. Six leaves: two times three!"
        "Add two hats. Every leaf sprouts two more. Six times two: twelve outfits."
        "Every branch splits the same way, so the leaves come in equal groups. That's why we multiply!"
use:    "Nora has three shirts, four pairs of pants and two hats. Or no hat!"
        "So the hat has three options. Three times four times three: thirty-six outfits!"
reveal: "Save this for the AMC 8! Which formula should I do next? Tell me below!"  (hold 0.8)
```
- **hook** frame 0: Figure T root + 2 shirt icons + 6 pants icons (no edges yet, icons ≈ 1.4× size, tree rotated to grow
  DOWNWARD to fit 9:16: root at top y ≈ 520, shirts y ≈ 760, pants y ≈ 1000), card `ways = m × n` (96 px) at y ≈ 385.
  No fade-in.
- **proof** L1 blue edges draw (whoosh). L2 violet edges, group by group, counter `6`, row `2 × 3 = 6`. L3 amber hat leaves
  sprout (y ≈ 1240), `SFX.click` on every 2nd group, row `6 × 2 = 12`, counter `12`. L4 the equal groups flash in turn
  (zoom 1.3 on one group and back).
- **use** Figure E1 re-laid out (icons in three rows), boxes shirt/pants/hat. L1 boxes `3`, `4`, hat box `2` then the dashed
  "no hat" circle joins. L2 hat box → `3`, rows `3 × 4 = 12`, `12 × 3 = 36`; answer chip `36` pops on "thirty-six"
  (riser 31 frames before, chime at line end).
- **reveal** `<CtaPill start={at(scene, 0)} />`; the last frame returns to frame 0's figure (same place) for a clean loop.
Every number in the short comes from the long video (2, 3, 6, 12, 3, 4, 36), checked in verify.py.
