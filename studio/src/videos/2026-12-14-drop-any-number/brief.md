# Build brief: 2026-12-14-drop-any-number

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-208` (difficulty 5). Answer **75** (Choice A,
index 0). Variant (five different positive whole numbers, total 102, remove any one → the other four have a whole mean)
answer **70**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twin note: same batch has `2026-12-14-toss-the-smallest` (Soren, remove the smallest, mean) and the older
`2026-12-01-median-drops-and-climbs`. Different problems, but keep visuals different: NO five-slot sorted row with "?"
slots, no median marker. Our shared visual is a row of six number TILES plus a "five times table" number strip.

Bank prompt (verbatim on the question card): "Six different positive whole numbers have a sum of \(150\). If any one of
them is removed, the mean of the other five is a whole number. What is the greatest possible value of the largest number?"
Choices (in this order, lettered A–E): 75, 100, 125, 135, 145.

Hook pattern: **surprise claim** ("Lucan drops any one of his six numbers, and the average is always whole!", 14 words).
Lucan is the assigned character, only in the hook. No size claim, names no method (no "five", no "multiple"), rules out no
choice.

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern. Tiles are all the SAME size
(never size a tile by its value; a tall tile for the largest would hint at a ratio).

## Global rules
- Never show 75 as the answer, a ✓ on the 75 chip, or the filled list `5, 10, 15, 20, 25, 75` before sol1-max L6.
  The running chain in sol1-max L3–L5 shows 145, 135, 120, 100 and then "− 25 = ?" (the "= 75" lands on L6 with the chime).
  Note: 5 + 10 + 15 + 20 + 25 also equals 75 (coincidence, half the total); don't show that sum before L6 (sol1-check
  L2 is where "the rest add to 75" appears).
- Pre-pause scenes (intro, question, asked, try1) never show "multiple of 5", "÷ 5", the five-times table, or any example list.
- Never show the variant answer 70, "remainder 2", or the list 2, 6, 10, 14 before variant-answer. The variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (`150 − 5 = 145` and `145 − 10 = 135` are two rows, never `150 − 5 = 145 − 10 = 135`). `\dfrac` for fractions, never `\tfrac`.
- No "mod", no "≡". The letter x is italic, secondary `#7b61ff`.
- Answer reveals (sol1-max L6, variant-answer L5): chime at the END of the line, one strong motion beat (shotcraft card).
- Traps in error red `#ef4343`; the correct answer chip in success `#21c45d`.

## TTS notes
- "Say the number removed is x." / "Remove x, and …": if `--check` hears "ex" badly or drops x, use "the letter x" and list it.
- Lists ("five, ten, fifteen, twenty and twenty-five") must keep every number.
- Sign-off has no hyphen.

## Shared visual: six tiles
A row of six rounded tiles (~180×140 px, gap 28, centered, y ≈ 300), Nunito numbers 64 px. Before the pause all six show
"?" in `#7b61ff` on pale purple. A "sum = 150" chip at the right end. Reuse it scaled ~0.6 at the top in solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the six "?" tiles big at center and a "sum 150" chip. On "drops any one", one tile (4th) lifts out and fades to a
dashed ghost; a small "mean = whole ✓" badge pops under the remaining five; the tile drops back. Then a second tile (1st)
lifts out, same badge. No numbers on screen (shown == said): label the row "six numbers", no 150 chip yet; 150 arrives in
question L2.

### question, 5 lines
Tiles slide up to y ≈ 170 (scale 0.7). The full prompt card AND the five choice chips A–E (75, 100, 125, 135, 145) appear
together on L1 ("Hi, I'm Vantee."), so both are on screen by ~8 s. Later lines only highlight.
- L2: highlight "Six different positive whole numbers" and "sum of 150"; the "sum 150" chip appears by the tiles.
- L3: highlight "If any one of them is removed, the mean of the other five is a whole number".
- L4: highlight "greatest possible value of the largest number".
- L5: the chips are already there; each chip pulses as its value is said: 75, 100, 125, 135, 145.

### asked, 2 lines
Right panel "What we know":
- L1: rows "no repeats", "no zero (positive)", "total 150", "remove any one → the 5 left have a whole mean".
- L2: row "Goal: the largest as big as possible" with an up arrow over the 6th tile.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-test (chapter "Solution 1: the remove-one test"), 4 lines
- L1: equation row `mean = total ÷ how many`.
- L2: row `five numbers, whole mean → total is a multiple of 5`, and under it `total = 5 × whole number` (no example
  numbers: shown == said).
- L3: the tiles: one tile labelled *x* lifts out; the other five get a bracket "150 − x".
- L4: row `150 ✓ multiple of 5` (150 glows green), then the *x* tile turns green with label "multiple of 5".
  Numbers: 150, 5 (don't show 30 here: it isn't spoken until sol2).

### sol1-all, 2 lines
- L1: the *x* label sweeps across all six tiles one by one; each tile gets a small green "×5" corner tag. Big caption-free
  banner: "every number is a multiple of 5".
- L2: a red side card: a tile "7" lifts out, the rest bracket "143", red ✗ "not a multiple of 5". Then the card fades.

### sol1-max, 6 lines
- L1: the 6th tile grows a glow (largest); the other five tiles get a "shrink ↓" arrow.
- L2: the five small tiles fill in one per number spoken: 5, 10, 15, 20, 25 (green). The 6th stays "?".
- L3: a subtraction column on the right: row `150 − 5 = 145`, row `145 − 10 = 135` (each row as it is said). Each small tile
  dims as it is "taken away".
- L4: rows `135 − 15 = 120`, `120 − 20 = 100`.
- L5: row `100 − 25 = ?` (the ? in purple).
- L6: "?" → **75** (reveal beat: the 6th tile fills 75 in success green, the 75 chip A gets ✓, chime at line end).

### sol1-check, 2 lines
- L1: full tile row `5 10 15 20 25 75`, "all different ✓", "sum 150 ✓".
- L2: 75 tile lifts out → bracket "75" over the others, `75 ÷ 5 = 15` ✓; tile back; 5 tile lifts out → `145 ÷ 5 = 29` ✓.

### sol2 (chapter "Solution 2: shrink by five"), 5 lines
- L1: all six tiles get a "÷ 5" stamp and visibly shrink (scale 0.6) — a "shrink ray" moment, the one playful beat.
- L2: row `150 ÷ 5 = 30`; label "six different whole numbers, sum 30".
- L3: small tiles show 1, 2, 3, 4, 5 and a bracket "15".
- L4: rows `30 − 15 = 15` and `15 × 5 = 75` (separate rows); tiles grow back.
- L5: tip card "Every number shares a factor? Shrink → solve → scale back up".

### traps (chapter "Common traps"), 7 lines
Choice chips row at top; each wrong chip gets a red card as discussed.
- L1–L2: 145 chip red. Card: `150 − 5 = 145`; then five empty tiles trying to fit into a box labelled "5", overflowing, red ✗
  "Impossible!". Numbers: 145, 5.
- L3–L4: 135 chip red. Card: tiles `1 2 3 4 5 135`, label "skipped the multiple of 5 rule" (this trap is NOT in the bank's
  notes: keep it worded as "what you'd get if…"). L4: tile 1 lifts out → `150 − 1 = 149`, red ✗ "not a multiple of 5".
- L5: 125 chip red. Card `150 − 25 = 125`, only the 25 tile crossed off.
- L6: 100 chip red. Card `150 − 5 − 10 − 15 − 20 = 100` written as one subtraction row is fine (it's true), the 25 tile
  shown greyed with "left out".
- L7: both 125 and 100 cards side by side; under them the five small tiles 5…25 with a bracket "at least 75".

### variant (chapter "Your turn: a total of 102"), 2 lines
Five "?" tiles (new color accent: secondary purple outline) and a "sum 102" chip. L2: "remove any one → the 4 left have a
whole mean" and "largest = ?". No choices.

### try2 (pause, hold 5)
Same pause card with the variant question.

### variant-answer (chapter "Total 102: the answer"), 6 lines
- L1: *x* tile lifts out, bracket "102 − x", label "multiple of 4".
- L2: row `102 ÷ 4 → remainder 2`; every tile gets a "remainder 2" tag.
- L3: four small tiles fill 2, 6, 10, 14, bracket "32".
- L4: row `102 − 32 = ?`.
- L5: "?" → **70** reveal (chime at line end).
- L6: row `70 ÷ 4 → remainder 2` ✓; full list `2 6 10 14 70`.

### recap (chapter "Recap"), 3 lines
- L1: card "Remove any one → whole mean ⇒ every number has the same remainder as the total".
- L2: "÷ how many are left" and "others as small as allowed → the largest gets the rest".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Pick six numbers of your own, drop one, and test the mean. Have fun averaging!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Biggest One?"**. Figure: the six tiles big, five as "?" and the last one larger-glow
"?" (same size box, glow only), one tile lifting out with a dashed ghost, a "sum 150" chip. Never 75, no choice row.

## Title + thumb options (picked #1)
1. `Sum 150, Drop Any One: Mean Still Whole? | AMC 8 Mean` (53) / thumb "Biggest One?"
2. `Drop Any One, the Mean Stays Whole: Largest? | AMC 8 Mean` (57) / "How Big Can It Get?"
3. `Remove Any Number, Mean Still Whole? | AMC 8 Averages` (53) / "Sum 150 → ?"
4. `6 Numbers, Sum 150, Any One Removed | AMC 8 Mean Problem` (56) / "Always Whole?"
5. `The Mean Stays Whole, Whatever Leaves | AMC 8 Averages` (54) / "Largest = ?"
#1 wins: the problem's own number plus the odd "any one" condition is the hook in ~40 chars; #2 runs longer and its thumb
is 5 words. Query test: "AMC 8 mean remove any number whole", "six numbers sum 150 largest" → mean, sum 150, any one,
largest in title / description line 1.
