# Build brief: 2026-12-01-equal-swap-cups

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-396` (difficulty 5). Answer **120** (third
choice, index 2). Variant (Gita: cup A 600 mL at 10%, cup B 400 mL at 35%, equal swap) answer **240**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Cup A holds 300 mL of a drink that is 10% juice. Cup B holds 200 mL of a
drink that is 60% juice. Leo takes the same amount from each cup at the same time, pours each amount into the other cup,
and stirs. Now both cups have the same percent of juice. How many mL did he take from each cup?"
Choices (in this order): 60, 100, 120, 150, 200. The bank has no figure and no choice_notes.

Hook pattern: **guess-first** ("Two cups trade equal pours until they taste the same. Guess first: how much moved?").
No size claim, no threshold, no method named, so it rules out no choice. (A "which is bigger" threshold was dropped: any
cut-off such as "more than half of cup B" lands on 100, itself a choice, and narrows the field.)

## LETTER COLLISION
The cups are A and B. The narration never says "choice A/B/…". Show the five choice chips **by value only, no A–E letters**.
The reveal (sol1-solve L4) highlights the 120 chip by value. "A drink" / "B drink" (solution 2) = the drink that started in
cup A / cup B: color them consistently everywhere: **A drink pale yellow `#f6d365`-ish (10%, weak), B drink deep orange
`#f08a24` (60%, strong)**; cup outlines labelled "A" and "B" in dark text.

## Global rules
- Never show 120, a ✓ on the 120 chip, "× 2 = 120", "2/5 of 300" or "90 mL" before the pause. Pre-pause scenes (intro,
  question, asked, try1) show no 30%, no 30 / 120 juice amounts, no 500, no 2/5, no arrows with amounts.
- 120 first appears as a result on sol1-solve L4 (the lead-in L3 shows only "x = 60 × 2" — no "= 120" yet).
  Note: cup B's starting juice is also 120 mL (sol1-start L2): that label is fine there (after the pause), but keep it
  labelled "juice in B: 120 mL" so it doesn't read as the answer.
- Never show the variant's answer 240 (or "2/5 of 600 =") before variant-answer L3; L1 ends at "2/5 × 600" with NO result.
  The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
  Show "one tenth of x" as `0.1x` or `\dfrac{1}{10}x` — pick `\dfrac{1}{10}x` / `\dfrac{6}{10}x` / `\dfrac{5}{10}x = \dfrac{1}{2}x` to match the speech.
- Never chain false equations: write `30 + 120 = 150` and `150 ÷ 500 = 30%` as two rows.
- Answer reveals (sol1-solve L4, variant-answer L3): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Figure: two cups (OFF-SCALE before the pause)
Two straight-sided glasses side by side, cup A left (center x ≈ 620), cup B right (center x ≈ 1300), bottoms at y ≈ 760.
**Before the pause**: cup A liquid 250 px tall, cup B 200 px tall (ratio 1.25, NOT the true 1.5), both 220 px wide.
Liquid is a **uniform tint** (A pale yellow, B deep orange), no juice/water layers, no level marks or scale ticks — a
layered juice band in cup B would be a 120-mL "ruler" right at the answer. Labels under each cup: "300 mL · 10% juice",
"200 mL · 60% juice". After the pause the cups may stay at these sizes (no layers needed: amounts are written as labels).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the two cups, labels A and B. On "trade equal pours" two curved arrows swap between the cups (A→B and B→A, same
thickness, no number). On "taste the same" a "= ?" between the cups. "Guess first!" pill on "Guess first". No numbers.

### question, 6 lines
L1 ("Hi, I'm Vantee."): cups shrink to the right half; the full prompt card (left) AND the five choice chips (under it)
appear on this line, so both are on screen by ~6–8 s.
- L2: highlight "300 mL … 10% juice"; cup A gets its label. Numbers: 300, 10.
- L3: highlight "200 mL … 60% juice"; cup B label. Numbers: 200, 60.
- L4: highlight "same amount … into the other cup"; the swap arrows replay. 
- L5: highlight "same percent of juice" and the question.
- L6: the choice chips pulse one by one as said: 60, 100, 120, 150, 200.

### asked, 2 lines
- L1: "Each cup keeps its size": an out-arrow and an in-arrow (no labels) beside each cup; levels stay put. No numbers.
- L2: goal pill "x mL each way = ?". 

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + chips still visible, calm.

### sol1-start (chapter "Solution 1: track the juice"), 2 lines
Cups at top-center (smaller), equation rows below.
- L1: `10% × 300 = 30 mL` under cup A, tag "juice in A". Numbers: 10, 300, 30.
- L2: `60% × 200 = 120 mL` under cup B, tag "juice in B". Numbers: 60, 200, 120.

### sol1-target, 3 lines
- L1: both cups slide together into one big outline (dashed) labelled "all together"; text "same % in both → same % overall".
- L2: rows `300 + 200 = 500 mL`, `30 + 120 = 150 mL juice`, `150 ÷ 500 = 30%`; a green "target 30%" pill.
  Numbers: 500, 30, 120, 150, 30.  (300 and 200 are on screen already; "five hundred" is said.)
- L3: cups split back; under cup A: `30% × 300 = 90 mL` → pill "A must end with 90 mL juice". Numbers: 30, 300, 90.

### sol1-swap, 3 lines
Zoom on cup A with an out-arrow (top-right) and an in-arrow (top-left).
- L1: out-arrow labelled "x mL of 10% drink". Numbers: 10.
- L2: row `juice out: \dfrac{1}{10}x` (red); in-arrow labelled "x mL of 60% drink". Numbers: 1/10, 60.
- L3: row `juice in: \dfrac{6}{10}x` (green); then `\dfrac{6}{10}x − \dfrac{1}{10}x = \dfrac{5}{10}x` and
  `\dfrac{5}{10}x = \dfrac{1}{2}x` (two rows) → pill "A gains \dfrac{1}{2}x juice". Numbers: 6/10, 5/10, 1/2.

### sol1-solve, 4 lines
- L1: rows `90 − 30 = 60` → "A needs 60 mL more juice". Numbers: 30, 90, 60.
- L2: rows `\dfrac{1}{2}x = 60` then `x = 60 × 2`. Numbers: 1/2, 60, 2.
- L3 (lead-in): nothing new; the `x = ` row glows. No 120.
- L4: `x = 120 mL` big; the 120 chip turns green with ✓ (strong motion beat). Chime at line end. Numbers: 120.

### sol1-check, 1 line
Under cup B: `120 − 60 = 60` ("half of 120 leaves") and `60 ÷ 200 = 30%` green; both cups show "30%" tags. Numbers: 120, 60, 200, 30.

### sol2 (chapter "Solution 2: ignore the percents"), 5 lines
- L1: the two "10%" / "60%" labels fade to grey with a "?" (percents don't matter). No new numbers.
- L2: a stacked bar: 300 yellow "A drink" + 200 orange "B drink", then the label "B drink = 2/5 of the whole" (`\dfrac{2}{5}`).
  Numbers: 300, 200, 2/5.
- L3: cup A drawn as its own bar: (300 − x) yellow + x orange, with the note "orange part must be 2/5". Numbers: 2/5.
- L4: row `\dfrac{2}{5} × 300 = 120` (green). Numbers: 2/5, 300, 120. Cup B check optional (no new spoken numbers →
  don't add it).
- L5: "When to use it" pill: "any equal swap between two cups of different strengths".

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed. Strike only trap rows
that are false as the problem's answer, never a true sum.
- L1–L2 (60): row "needs 60 mL more juice → pour 60?" (L1: 60). L2: row `\dfrac{1}{2} × 60 = 30` with tag "only 30 mL juice
  gained" then strike the "pour 60" row. Numbers L2: 1/2, 60, 30.
- L3–L4 (100): L3 row `30 + \dfrac{6}{10}x = 90` (the `− \dfrac{1}{10}x` term shown missing as a red empty slot) → `x = 100`.
  Numbers: 100, 30, 6/10, 90. L4: row `30 + \dfrac{1}{2} × 100 = 80` and "80 < 90" in red. Numbers: 100, 80.
- L5–L6 (150): L5 a 10…60 percent bar with a midpoint tick "35%" ("halfway"). Numbers: 150, 35, 10, 60. L6: the bar's
  real mark at 30% (closer to 10, because cup A is bigger: show the 300 vs 200 weights as two block sizes). Numbers: 10, 30.
- L7–L8 (200): L7 a one-way arrow B → A only, cup B emptying into cup A; card "pour B into A only, until A is 30%?" →
  "takes all 200 mL of B". No other rows (verify.py checks the 200). Numbers: 200, 30.
  L8: two-way arrows; after an equal swap of 200, cup B is all pale yellow A drink, tag "10%", and cup A tag "≠ 10%";
  strike the "200?" header. Numbers: 200, 10.
(Every trap story is checked in verify.py.)

### variant (chapter "Your turn: a bigger swap"), 3 lines
Fresh cups (same off-scale idea: draw cup A 260 px, cup B 220 px — NOT the true 1.5 ratio), labels "600 mL · 10%",
"400 mL · 35%", swap arrows, "x = ?". Numbers: L1 600, 10; L2 400, 35. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Your turn: the answer"), 5 lines
- L1: rows `400 ÷ 1000 = \dfrac{2}{5}` (B drink) and `\dfrac{2}{5} × 600` (no result yet). Numbers: 400, 1000, 2/5, 600.
- L2 (lead-in): nothing new.
- L3: `= 240 mL` and a green "240 mL" badge. Chime at line end. Numbers: 240.
- L4: rows `60 + 140 = 200 mL juice`, `200 ÷ 1000 = 20%`. Numbers: 60, 140, 200, 1000, 20.
- L5: rows `36 + 84 = 120`, `120 ÷ 600 = 20%` ✓. Numbers: 36, 84, 120, 600, 20.

### recap (chapter "Recap"), 3 lines
- L1: card "Equal swap → both cups match only when each matches the whole mix." No numbers.
- L2: card "Find the whole mix's % (or its ratio), then set up just ONE cup." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy mixing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Same Strength?"**. Figure: the two cups big (yellow "10%" cup A, orange "60%" cup B,
off-scale as above) with two crossing swap arrows and "x mL ?" on the arrows. Never 120, no choice row, no 30%.

## Title / thumb pairs (pick: 1)
1. "Two Juice Cups, One Equal Swap: How Much? | AMC 8 Mixture" / "Same Strength?"  ← picked
2. "Equal Swap, Same Juice Percent: How Much? | AMC 8 Mixture" / "Which Pour Works?"
3. "10% Cup, 60% Cup, Equal Swap: How Much? | AMC 8 Percents" / "Make Them Match?"
4. "Guess the Swap: Two Juice Cups Match | AMC 8 Mixture Problem" / "How Much Moved?"
5. "Swap Until Both Cups Match: How Much? | AMC 8 Mixture" / "Equal Strength?"
Why 1 beat 3: it carries "juice", "swap" and "mixture", the words a parent types ("AMC 8 mixture problem", "juice swap
percent problem"); 3 has the numbers but loses "juice" and "mixture". Thumb hook shares no word with the title.

## meta.json
Written to `videos/2026-12-01-equal-swap-cups/meta.json`; the builder adds the chapter lines from tts.py after the
"(Level 5 of 5)" block.
