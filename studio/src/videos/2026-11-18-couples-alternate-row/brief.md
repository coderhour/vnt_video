# Builder brief: 2026-11-18-couples-alternate-row

Question `amc_practice_amc8_counting_template:c1-221` (no figure in the bank). Answer **B = 12**. Variant answer **144**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 49 lines. `caption_digits` is on.

Choices (letters fixed): A 6, B 12, C 24, D 36, E 72.

## Global visual language
- **Row of spots**: six spot slots in a row (rounded floor tiles / pads), numbered 1–6 underneath (≥ 52 px), centered,
  y ≈ 520–640. Variant: eight spots, 1–8 (shrink spacing, keep numbers ≥ 48 px).
- **People** = round tokens (≥ 110 px diameter) with the NAME inside (≥ 40 px bold) or below (≥ 48 px). Each COUPLE has one colour,
  man and woman share it; man = solid fill, woman = same colour with a white fill + thick coloured ring (so gender reads
  without stereotyped icons; optionally a small "M"/"W" tag under the token).
  - Max & Mia: primary green `#0cc281`
  - Leo & Lily: purple `#7b61ff`
  - Sam & Sue: orange `#f59e0b`
  - Tom & Tia (variant only): blue `#3b82f6`
- **Blocked neighbors**: when a woman's spot is being decided, draw a thin bracket/glow linking the spot to the man (or men)
  next to it, and show the blocked partners as small greyed tokens with a red `#ef4343` ✗ ("can't be"). The one that fits gets a
  green `#21c45d` check and drops into the spot.
- Empty spots for women in sol1 show a faint "W" placeholder; for men a faint "M".
- Traps: red `#ef4343` border + ✗ on trap cards; choice chips "E  72" style.
- No "!" factorial anywhere: write 3 × 2 × 1 and 4 × 3 × 2 × 1.
- **Spoiler rules**: never show 12 before `sol1-answer` L1 (no running total reaching 12 earlier; "6 + 6 =" may appear only
  with L1). Never show 144 before `variant-answer` L5, and never show the variant's "3 women's orders" total before L5
  (per-case counts "2" on L3 and "1" on L4 are fine). Never show a full valid 8-person row before `variant-answer`.

## Scenes

**intro** (chapter "The question", 1 line, ~5 s). Frame 0: the six empty spots plus the six tokens in their couples (pairs
side by side, a little heart or link between partners) above the row. On the line, a quick calc row appears big at the top:
`6 × 6 × 2 = 72` timed to the words ("six for the men" → first 6, "six for the women" → second 6, "two for who starts" → 2,
"seventy-two" → 72), then on "Nope" a red strike through the WHOLE row including "= 72" and a red ✗. Do not show 12.
The question card must be fully up right after this line (by ~8 s).

**question** (4 lines). Full prompt text on a card at the top (it stays readable through `asked`): "Three couples, each one man
and one woman, stand in a row. Men and women must alternate, and no one may stand next to their own partner. How many
orders are possible?" Below: the couples (no names needed yet, or names already on tokens) and the empty row.
- L1: `Mark` sweep on "alternate" then "next to their own partner".
- L3: the five choice chips A 6, B 12, C 24, D 36, E 72, each lighting as it is read.

**asked** (3 lines).
- L0 "Hi, I'm Vantee." (shared clip; nothing new on screen).
- L1: the three couples slide into a "meet the couples" row, each pair labelled: Max & Mia (green), Leo & Lily (purple),
  Sam & Sue (orange). Names ≥ 48 px.
- L2: two rule cards appear: "1. M W M W M W" (or W M W M W M shown faintly) and "2. Partners never side by side"
  (two same-colour tokens touching, with a red ✗).

**try1** (pause, hold 5): question card + the two rule cards stay visible, `<Countdown seconds={5}>`, choice chips at the bottom.

**sol1-start** (chapter "Solution 1: Pick who starts", 3 lines).
- L1: a fork card "first spot: Man or Woman → 2 choices", show "2" big.
- L2: spots 1, 3, 5 get faint "M" placeholders; spots 2, 4, 6 get faint "W". Show "men: 1, 3, 5" and "women: 2, 4, 6".

**sol1-men** (2 lines).
- L0: above spots 1/3/5 show "3", "2", "1" choice counts as said, then the row `3 × 2 × 1 = 6` and the label "6 men's orders".
- L1: Max drops into spot 1, Leo into spot 3, Sam into spot 5.

**sol1-women** (4 lines). Men stay: Max(1) Leo(3) Sam(5).
- L0: spot 2 glows; brackets to Max and Leo; Mia and Lily greyed with red ✗; Sue gets a green check and drops into spot 2.
- L1: spot 4 glows; brackets to Leo and Sam; Lily and Sue ✗ (Sue already placed, show her ✗ faintly or just Lily ✗ plus the
  note "Sue is used"); Mia drops into spot 4. Show the words "Not Lily, not Sue → Mia".
- L2: Lily drops into spot 6; bracket to Sam only; green check "allowed".
- L3: the three women pulse; label "women: exactly 1 order" (show "1").
Final row on screen: Max, Sue, Leo, Mia, Sam, Lily.

**sol1-why** (2 lines). Generic version: men tokens become generic labels "1st man", "2nd man", "3rd man" (grey, or keep
colours but caption them) in spots 1, 3, 5.
- L0: an arrow from spot 2 to the man in spot 5: "spot 2 = partner of the man in spot 5".
- L1: "spot 4 = partner of the 1st man", "spot 6 = partner of the middle man", each with an arrow.
(Matches Max-Leo-Sam: Sue = Sam's partner in spot 2, Mia = Max's in 4, Lily = Leo's in 6.)

**sol1-answer** (2 lines, hold 1.2).
- L0: two branches: "man first: 6 × 1 = 6" and "woman first: 6" (a mirrored mini-row W M W M W M).
- L1: `6 + 6 = 12` and the answer badge "B  12" with the one strong motion beat + chime at the END of the line.

**sol2** (chapter "Solution 2: One spot at a time", 9 lines). A fresh empty row of six spots; above each spot a choice
count appears as it is said, and a row at the top builds `6 × 2 × 1 × 1 × 1 × 1`.
Use one example fill to make it concrete: **spot 1 Max, spot 2 Sue, spot 3 Leo, spot 4 Mia, spot 5 Sam, spot 6 Lily**
(a valid row: no partners touch).
- L1: "6" over spot 1; all six tokens hover, Max drops in.
- L2: "2" over spot 2; Mia ✗ (Max's partner), Lily and Sue highlighted as the 2 choices; Sue drops in.
- L3: "1" over spot 3; men left = Leo and Sam ("2 left"); Sam ✗ (Sue's partner); Leo drops in.
- L4: "two left": Mia and Lily; label them "spot 1's partner" (Mia) and "spot 3's partner" (Lily).
- L5: spot 4 touches spot 3 (Leo), so Lily ✗; Mia drops in; "1" over spot 4.
- L6: Sam drops into spot 5, Lily into spot 6; "1" over each; small green checks on the 5–4, 5–6 neighbor pairs.
- L7: `6 × 2 × 1 × 1 × 1 × 1 = 12` (12 may show now: the answer was revealed in sol1).
- L8: a side note "each rule squeezes the next choice → count left to right".
(verify.py: every valid row gives 6, 2, 1, 1, 1, 1 choices spot by spot.)

**traps** (chapter "Common traps", 7 lines). One trap card at a time (red border, choice chip + calc row).
- L0: card "E  72": `2 × 6 × 6 = 72` with labels "starts", "men", "women".
- L1: strike the women's 6 AND "= 72" (the whole row), write "women: 1 order, not 6".
- L2: card "D  36": `6 × 6 = 36`, note "no partner rule, no choice of who starts".
- L3: card "A  6": `6 × 1 = 6`, note "men first only"; a small W-first mini-row with "women can start too!".
- L4: card "C  24": the Max-Leo-Sam row with Sue forced into spot 2 (green check on spot 2 only).
- L5: Mia/Lily shown swapping between spots 4 and 6 (two ghost rows: Sue Mia Lily and Sue Lily Mia), then
  `2 × 6 × 2 = 24` labelled "women", "men", "starts".
- L6: in the "Sue, Lily, Mia" ghost row, Lily in spot 4 sits next to Leo: red ✗ on that pair, strike that ghost row AND the
  "= 24" row together. Caption-level text "Check EVERY spot!".

**variant** (chapter "Your turn: four couples", 1 line). Add Tom & Tia (blue) to the couples row; eight empty spots; rule cards
re-shown; question text "Four couples. Men and women alternate, no one next to their own partner. How many orders?"

**try2** (pause, hold 5): variant card + `<Countdown seconds={5}>`. No choices.

**variant-answer** (6 lines, hold 1.2). Eight spots, men in 1, 3, 5, 7.
- L0: "2 starts" and `4 × 3 × 2 × 1 = 24` "men's orders".
- L1: Max(1) Leo(3) Sam(5) Tom(7) drop in; spot 2 glows between Max and Leo; Mia ✗ Lily ✗; "Sue or Tia" (two candidate tokens).
- L2: case card "If Sue in spot 2": Sue drops in; spots 6 (between Sam and Tom) and 8 (next to Tom) get a red ✗ for Tia;
  Tia drops into spot 4. Row so far: Max Sue Leo Tia Sam _ Tom _.
- L3: Mia and Lily into spots 6 and 8, shown both ways (two small rows): "2 orders".
- L4: case card "If Tia in spot 2": Tia in 2; spot 4 between Leo and Sam: Lily ✗ Sue ✗ → Mia; spot 6 (Sam, Tom): Sue ✗ → Lily;
  spot 8: Sue, next to Tom, ok. Row: Max Tia Leo Mia Sam Lily Tom Sue. "1 order".
- L5: "2 + 1 = 3 women's orders", then `2 × 24 × 3 = 144`, badge 144 with chime at the END of the line.
(verify.py checks these three women's orders and that every men's order gives exactly 3.)

**recap** (chapter "Recap", 3 lines, hold 1.5). Three short rule cards building in:
1. L0 "Two groups alternate? Pick which group starts." (show "× 2")
2. L1 "Count one group's orders. Check how the rules pin down the other group." (mini examples: "3 couples: 1 way",
   "4 couples: 3 ways").
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Numbers shown == said (per line)
- intro L0: 6, 6, 2, 72 (struck).
- question L3: 6, 12, 24, 36, 72 (choices).
- sol1-start L1: 2. L2: spots 1, 3, 5 / 2, 4, 6.
- sol1-men L0: 3, 2, 1, 6. L1: spot positions only.
- sol1-women L0: spot 2. L1: spot 4. L2: spot 6. L3: 1.
- sol1-why L0: spot 2, spot 5. L1: spot 4, spot 6.
- sol1-answer L0: 6, 1, 6. L1: 6 + 6 = 12, B.
- sol2 L1: 6. L2: 2. L3: 2 (people left), 1. L4: 2 (left), spots 1 and 3. L5: spot 4, 1. L6: spots 5 and 6, 1 each. L7: 6×2×1×1×1×1 = 12.
- traps L0: 72, 2, 6, 6. L1: 1, 6 (struck). L2: 36, 6 × 6. L3: 6. L4: 24, spot 2. L5: 2 × 6 × 2 = 24. L6: spot 4.
- variant L0: four couples (4).
- variant-answer L0: 2, 4 × 3 × 2 × 1 = 24. L1: spot 2. L2: spots 4, 6, 8. L3: spots 6, 8, 2 orders. L4: spots 2, 4; 1 order.
  L5: 3, 2 × 24 × 3 = 144.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook "Think it's 72?" (72 in red `#ef4343`), 96 px. Figure: the six-spot row with the three couples'
coloured tokens hovering above it (partners linked by a small heart), big. A "M W M W M W" strip under the spots. Never 12, no
filled valid row, no choices, no captions.

## meta.json text (step 7)
- **title**: `Think It's 72? Three Couples in a Row | AMC 8 Counting` (54 chars)
- **description**:
```
Three couples stand in a row, men and women alternating, and no one may stand next to their own partner. How many orders are possible?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on counting arrangements in a row, solved by choosing who starts, then placing one group and checking the rules spot by spot. (Level 5 of 5)
Two rules at once can shrink a count a lot. Watch how each rule cuts the choices, see the traps behind the tempting answers, then try a four-couple version yourself.

<chapter lines from tts.py>
```
- **pinned_comment**: `Three couples stand in a row: men and women alternate, and no one may stand next to their own partner. How many orders are possible? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_counting_template:c1-221`, `created`: `2026-11-18`.
