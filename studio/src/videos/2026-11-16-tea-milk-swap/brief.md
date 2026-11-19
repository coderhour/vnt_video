# Build brief: 2026-11-16-tea-milk-swap

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-886` (difficulty 5). Answer **5/22, choice C**
(cup A ends with 25 mL milk + 85 mL tea = 110 mL). `narration.json` (55 lines) and `verify.py` are the contract: don't change
maths or meaning (reword only for TTS, and list it). `caption_digits` is on, and lines with fractions or "÷" have caption
overrides in `narration.json` `captions`. Keep them. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup** (one line of story, then the question).

The bank has **no figure**. Choices (letters fixed): A 1/5, B 5/24, C 5/22, D 1/4, E 3/11 (KaTeX `\dfrac`, ≥ 56 px).
Question text (card): "Cup A has 100 mL of tea and cup B has 100 mL of milk. Zoe pours 20 mL from A into B and stirs.
Then she pours 30 mL from B into A and stirs. What fraction of the liquid in cup A is now milk?"

## Colours (one meaning each, whole video, shapes AND KaTeX)
- **tea** = warm brown `#b5703a` (fill), text/labels in the same brown. **milk** = cream `#f3e9d2` fill with a `#c9b68e`
  2 px outline so it reads on the light background; milk numbers in KaTeX use a darker `#9a7b3f` so they stay readable.
- **totals** = dark text `#333333`. Pour arrows = secondary violet `#7b61ff` with an `−20 mL` / `+30 mL` tag.
- Highlights / Mark sweeps = primary `#0cc281`; final answer = success `#21c45d`; traps = error `#ef4343`.

## Figure A: the two cups (used in almost every scene)
Two straight-sided glass cups (rounded-bottom rectangles, 4 px `#333333` outline at 0.6 opacity, open top), drawn to scale
in **mL**: 1 mL = 3 px of height.
- Cup A: x 260–560 (300 wide), bottom at y 800, rim at y 380 (holds 140 mL). Label `A` under it is NOT possible (captions):
  put a big `A` chip (56 px) on the cup wall at the top-left, `B` likewise.
- Cup B: x 760–1060, same y range.
- Liquid is drawn as **stacked layers, not a blended colour**: milk band at the bottom, tea band on top, with a thin white
  divider. A mixed cup shows its two bands at their true heights (a "stirred" cup gets a few faint swirl lines over both
  bands to say "mixed", but the bands stay, so amounts are readable). Each band has its amount label inside or beside it
  (`80 tea`, `100 milk`…, ≥ 48 px).
- Pours animate as a violet arc arrow from cup to cup plus a small stream; the source band shrinks and the destination band
  grows in step (smooth tween is fine here: every in-between volume is a valid state). Never show a fraction readout during a tween.
- Right panel x 1180–1860: the **table** (Solution 1) or equation rows.

## Table (Solution 1), right panel x 1180–1860
Columns: `` | `milk` | `tea` | `total`; rows: `A start`, `B start`, `A after pour 1`, `B after pour 1`, `poured back`,
`A at end`. Cell text ≥ 48 px, row height 80. Fill cells only on the line that says them (never pre-fill 25, 110, 5/22).
If six rows don't fit, show only the rows for the current step and slide old rows up / out.

## Scenes

**intro** (chapter "The question"; ≤ 8 s; figure on screen from frame 0)
- Frame 0: Figure A, cup A full of tea (100), cup B full of milk (100), no labels yet except `A` / `B` chips. A violet arrow
  sweeps A → B, then B → A (looping hint, no numbers), and a small `?` over cup A. No fraction, no choice values.

**question** (no chapter)
- The question card goes up at the START of this scene (during L1, the name line) on the right (x 1150–1860), cups stay on
  the left, so the full question is on screen by about 8 s.
- L2 Mark `100 mL of tea`; cup A band label `100 tea`. L3 Mark `100 mL of milk`; cup B label `100 milk`.
- L4 Mark `pours 20 mL from A into B`; L5 Mark `30 mL from B into A`. (No pouring animation yet; just the marks.)
- L6 Mark `What fraction of the liquid in cup A is now milk?`
- L7 choice row `(A) 1/5  (B) 5/24  (C) 5/22  (D) 1/4  (E) 3/11` (≥ 56 px), each chip lighting as it's read.

**asked** (no chapter)
- L1 both cups pulse together; tag "each pour changes BOTH cups".
- L2 goal card: `\dfrac{\text{milk in A}}{\text{all liquid in A}}` (green outline). On screen "÷" in the caption, fraction on the card.

**try1** pause card `<Countdown seconds={5}>`, the question card + choice row still visible.

**sol1-pour1** (chapter "Solution 1: follow both cups")
- L1 table header draws in on the right panel; cups on the left reset to the start.
- L2 rows `A start | 0 | 100 | 100` and `B start | 100 | 0 | 100`.
- L3 pour animation A → B (tag `20 mL`): cup A tea band shrinks 100 → 80 (label `80 tea`). Row `A after pour 1 | 0 | 80 | 80`.
- L4 cup B gets a 20 tea band on top of its 100 milk (labels `100 milk`, `20 tea`, total `120`). Row `B after pour 1 | 100 | 20 | 120`.
- L5 swirl lines over cup B ("stirred"); tag "every sip: same mix".

**sol1-groups** (no chapter)
- Cups move left/shrink a little; centre stage now shows cup B's 120 mL as a **strip of 20 blocks of 6 mL** (each block = 5
  cream cells + 1 brown cell, cell ≈ 14 px, so the 120 cells read as 100 cream + 20 brown). Keep it on one or two rows, x 120–1100.
- L1 row `100 : 20 = 5 : 1` with a small `÷ 20` tag on both numbers.
- L2 highlight ONE block: `6 mL = 5 milk + 1 tea`.
- L3 five blocks lift out of the strip into a "poured" pile (violet outline); tag `30 = 5 × 6`.
- L4 counts under the pile: `5 × 5 = 25 milk` (milk colour) and `5 × 1 = 5 tea` (tea colour). Table row
  `poured back | 25 | 5 | 30`.
- L5 `25 + 5 = 30` ✓ check (green).

**sol1-answer** (no chapter)
- L1 pour B → A (tag `30 mL`): in cup A, the tea band grows 80 → 85 (label `80 + 5 = 85 tea`).
- L2 a milk band (25) appears at the bottom of cup A; cup A total label `85 + 25 = 110`. Table row `A at end | 25 | 85 | 110`.
- L3 big row `\dfrac{25}{110}` (25 in milk colour).
- L4 `\dfrac{25}{110} = \dfrac{5}{22}` with `÷ 5` tags top and bottom; `5/22` in success green, chip (C) lights green,
  chime at the END of the line (the one strong motion beat: shotcraft answer-reveal card).
- L5 cup B shows `120 − 30 = 90` (bands `75 milk`, `15 tea` may be shown as labels, but the voice doesn't say 75/15, so
  keep them small or leave them out; required on screen: `120 − 30 = 90` and `110 + 90 = 200`).

**sol2** (chapter "Solution 2: a quarter of the cup")
- Clear the table. Two columns of rows on the right panel: "total" then "milk".
- L1 title chip "total first, then milk".
- L2 cup A with violet tags `−20` then `+30`.
- L3 row `100 - 20 + 30 = 110` (dark). Tag "no mixing needed".
- L4 cup B (after pour 1: `100 milk`, `20 tea`, `120`) highlighted.
- L5 cup B's 120 mL split by 3 dashed lines into **4 equal quarters** (each 30 mL tall = 90 px); one quarter highlighted
  violet; row `120 \div 4 = 30`, `30 = \tfrac14` of the cup (use `\dfrac{1}{4}`).
- L6 the highlighted quarter shows its share of each band (a quarter of the milk band, a quarter of the tea band).
  Tag "1/4 of the cup → 1/4 of the milk".
- L7 row `\dfrac{1}{4} \times 100 = 25` (milk colour), then `\dfrac{25}{110}` ✓ "same as before".
- L8 card "Only one cup matters + the pour is a tidy part of its cup → use this" (green outline).

**traps** (chapter "Common traps")
- L1 choice row with every wrong chip in red outline (C stays green).
- L2 chip D `1/4` → row `\dfrac{25}{100}` (red).
- L3 cup A drawn at 100 mL (dashed) vs the real 110 mL (solid); `110`, not `100`.
- L4 chip B `5/24` → row `\dfrac{25}{120}`.
- L5 cup B highlighted with `120`, red tag "wrong cup!".
- L6 chip E `3/11` → row `\dfrac{30}{110}`.
- L7 the 30 mL pile from sol1-groups: its 5 tea cells flash; tag `5 tea`.
- L8 chip A `1/5` → row `\dfrac{20}{100}`.
- L9 the first pour arrow `20 mL` and cup A `100` highlighted; tag "skips the mixing".

**variant** (chapter "Your turn: new pours")
- Question card: "Same cups: 100 mL of tea in cup A, 100 mL of milk in cup B. Zoe pours 40 mL from A into B and stirs.
  Then she pours 70 mL from B back into A. What fraction of cup A is milk?" (no choices). Figure A at the start state.
  Note: cup B will hold 140 mL = 420 px, so set the rim at y 360 (cups hold 146 mL) or 1 mL = 2.8 px for these scenes.
- L1 `100 tea` / `100 milk`; L2 Mark `40 mL from A into B`; L3 Mark `70 mL from B back into A`.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "New pours: the answer")
- L1 pour A → B (`40 mL`); cup B bands `100 milk` + `40 tea`, total `140`.
- L2 cup B split in **2 halves** (dashed line); one half highlighted; rows `140 \div 2 = 70` and `\dfrac{1}{2} \times 100 = 50` milk.
- L3 row `100 - 40 + 70 = 130`.
- L4 `\dfrac{50}{130} = \dfrac{5}{13}` with `÷ 10` tags; `5/13` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Do the pours one at a time." (mini two-cup icon with arrows).
- L2 card row 2: table header icon `milk | tea | total` "for each cup, after each pour".
- L3 card row 3: "Stirred: any amount you pour has the same mix as the whole cup." (mini cup with a quarter highlighted).
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Stir well!" />` (0-based line index 3).

## Numbers that must be on screen per line (shown == said)
- question L2 100, L3 100, L4 20, L5 30, L7 the five choices. asked: none.
- sol1-pour1 L2 100, 100; L3 20, 80; L4 100, 20, 120.
- sol1-groups L1 100, 20, 5:1, ÷20; L2 6, 5, 1; L3 30, 5 groups of 6; L4 5×5 = 25, 5×1 = 5; L5 25 + 5 = 30.
- sol1-answer L1 80, 5, 85; L2 25, 85 + 25 = 110; L3 25/110; L4 ÷5, 5/22, (C); L5 120 − 30 = 90, 110 + 90 = 200.
- sol2 L2 20, 30; L3 100 − 20 + 30 = 110; L4 (pour 2); L5 120, 120 ÷ 4 = 30, 1/4; L6 1/4; L7 1/4 × 100 = 25, 25/110.
- traps L2 1/4, 25/100; L3 110, 100; L4 5/24, 25/120; L5 120; L6 3/11, 30/110; L7 30, 5; L8 1/5, 20/100; L9 20, 100.
- variant L1 100, 100; L2 40; L3 70. variant-answer L1 100, 40, 140; L2 70, 140, half, 50; L3 100 − 40 + 70 = 130; L4 50/130, ÷10, 5/13.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How much is milk?"** Figure: the two cups big (cup A tea, cup B milk, start state),
violet arc arrows `20 mL →` (A to B) and `← 30 mL` (B to A), a big `?` over cup A. Never 5/22, 25, 110 or any choice
value; no captions, no choice row.

## meta.json text (step 7)
- **title** (68 chars): `AMC 8 Practice: Two-Cup Mixture Problem — How Much Milk Is in Cup A?`
- **description**:
  ```
  AMC 8 practice problem on mixtures and ratios: tea and milk poured between two cups, solved with a cup-by-cup table and a fraction-of-the-cup shortcut. (Level 5 of 5)
  Zoe pours 20 mL of tea into the milk, stirs, then pours 30 mL back. What fraction of cup A is milk now?
  Vantee tracks the milk, the tea and the total in each cup after every pour, shows why every wrong choice is tempting, and gives you new pours to try.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Cup A has 100 mL of tea and cup B has 100 mL of milk. Zoe pours 20 mL from A into B and stirs. Then she pours 30 mL from B into A and stirs. What fraction of the liquid in cup A is now milk?\n(A) 1/5  (B) 5/24  (C) 5/22  (D) 1/4  (E) 3/11\n\nComment your answer before you watch the solution!`
