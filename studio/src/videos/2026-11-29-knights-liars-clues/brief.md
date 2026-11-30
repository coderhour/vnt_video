# Build brief: 2026-11-29-knights-liars-clues

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-795` (difficulty 5). Answer **3** (fourth
choice, choice D, index 3). Variant (Eve, Finn, Gus, Hal) answer **1** (only Finn is a knight).
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin:** this exact puzzle (renamed Ava/Bob/Cora/Dan) is Example 3 of `2026-11-24-logic-puzzles`. That video
starts from Cora's clue; this one deliberately uses other routes (Sol 1 tests Dan first, Sol 2 = twins and opposites).
Don't copy that video's visuals or wording.

**No figure, nothing to scale.** The bank has no SVG. Visuals = four character cards with speech bubbles and K/L badges,
plus small pair brackets and a total counter. There are no lengths, so no off-scale concern. The only "leak" risk is
colouring or badging anyone before the pause.

Bank prompt (verbatim on the question card): "Ann, Bob, Cat and Dan are each a knight, who always tells the truth, or a
liar, who always lies. Ann says, "Bob and Cat are the same type." Bob says, "Dan is a liar." Cat says, "Ann is a knight."
Dan says, "Exactly one of us four is a knight." How many of them are knights?"
Choices (in this order): A 0, B 1, C 2, D 3, E 4.
(question L2 is spoken as "a knight, who never lies" to keep the caption under 95 chars; the card keeps the bank wording.)

Hook pattern: **claim + question** ("Knights never lie. Liars always lie. How many knights hide among these four?").
No size claim, no method, no choice ruled out.

## Global rules
- **Full question card AND the answer-choice row on screen by ~8 s** (from question L1 "Hi, I'm Vantee." on, regardless
  of which line is being read).
- Before sol1-dan, nobody gets a K/L badge, colour, ✓ or ✗. Cards are neutral grey-outlined.
- Never show "3", "three knights", a ✓ on the D chip, or three green badges together before sol1-check L4. Bob's
  green K badge first appears in sol1-bob L1; Dan's red L badge first in sol1-dan L3 (final). In sol1-dan L1–L2 the
  "suppose" badges are dashed/ghosted (a hypothesis), and get struck through on L3.
- "1 or 3" / "odd" never appear before sol2-pairs L5.
- Never show the variant's answer 1, a green badge on Finn, or "only Finn" before variant-answer L5. The variant and try2
  cards show only the variant question (no choices). "1 or 3" for the variant first appears in variant-answer L2.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Badges: knight = green `#21c45d` "K" shield; liar = red `#ef4343` "L". Hypothesis badges: same colours, dashed outline,
  50 % opacity. Contradiction = red flash on the offending speech bubble + a "✗ Contradiction" pill.
- Twins bracket (Ann–Cat) in primary `#0cc281` with "=" ; opposites bracket (Bob–Dan) in secondary `#7b61ff` with "≠".
- Answer reveals (sol1-check L4, variant-answer L5): chime at the END of the line.
- No "!" factorial confusion: no maths symbols besides 0–4, "=", "≠", "+", "or".

## Shared visual: the four cards
Four cards in a row, each ~300×360, centres x = 390, 790, 1190, 1590, y ≈ 380: a simple round avatar (flat colour circle
with initial, no faces needed), name below (48 px), speech bubble above or below with the quote (≥ 40 px, may wrap to 2
lines). Quotes: Ann "Bob and Cat are the same type." · Bob "Dan is a liar." · Cat "Ann is a knight." · Dan "Exactly one of
us four is a knight." A badge slot top-right of each avatar. When a sentence is judged, a small "true"/"false" tag appears
on its bubble (green/red text). Reuse the row (scale ~0.7, top of stage) in every solution/trap scene.
Variant row: Eve "Finn and Gus are the same type." · Finn "Hal is a liar." · Gus "Eve is a knight." · Hal "Exactly three
of us four are knights."

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four cards (names + bubbles visible, no badges), with a big "? knights" chip below. On "Knights never lie" a
small green K legend chip, on "Liars always lie" a red L legend chip. Numbers: none (the "four" is the four cards).

### question, 5 lines
Cards shrink to the top (scale 0.6, y ≈ 170); prompt card + choice row (0 1 2 3 4, lettered A–E) under them from L1.
- L2: highlight "knight … always tells the truth" / "liar … always lies".
- L3: pulse Ann's then Bob's bubble as each is read. L4: Cat's, then Dan's. L5: choice chips pulse in order 0–4.

### asked, 1 line
Rule panel: "Knight → sentence TRUE" (green) / "Liar → sentence FALSE" (red), then "All 4 must fit". Number: 4.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-dan (chapter "Solution 1: test Dan first"), 3 lines
Card row at top.
- L1: dashed green K on Dan, dashed red L on Ann, Bob, Cat; a "Suppose" tag over Dan. Numbers: 3 ("other three").
- L2: Bob and Cat badges glow (both L, "same type"), Ann's bubble gets a green "true".
- L3: Ann's bubble flashes red, "✗ Contradiction" pill; the dashed badges fade; Dan gets a solid red L.

### sol1-bob, 1 line
Bob's bubble gets "true" (Dan's L is visible); Bob gets a solid green K.

### sol1-twins, 2 lines
- L1: two mini-rows under Cat: "Cat K → Ann K", "Cat L → Ann L".
- L2: the Ann–Cat twins bracket "=" appears; "2 cases" tag. Number: 2.

### sol1-cases, 3 lines
Split the stage into two case panels (left "Case 1", right "Case 2"), each a mini card row.
- L1: Case 1: Ann, Cat red L; Bob K; Dan L; a counter "knights: 1". Numbers: 1.
- L2: Dan's bubble in case 1 gets "true", red flash, "✗"; the whole Case 1 panel greys out and is crossed out.
- L3: Case 2 panel lights up: Ann, Cat green K (Bob K, Dan L carried). No count shown yet.

### sol1-check, 4 lines
Case 2 full size. A checklist builds:
- L1: Ann's bubble "true" ✓, Bob's "true" ✓. L2: Cat's "true" ✓, Dan's "false" ✓ (red word, but a green check: fits a liar).
- L3: all four checks glow. No number.
- L4: counter pops "3 knights" in green, the D chip (3) gets ✓; chime at line end. Number: 3.

### sol2-pairs (chapter "Solution 2: twins and opposites"), 5 lines
Fresh card row, no badges.
- L1: "pairs?" tag. L2: Ann–Cat "=" twins bracket (green). L3: two mini-rows under Bob: "Bob K → Dan L", "Bob L → Dan K".
- L4: Bob–Dan "≠" opposites bracket (purple), "1 knight" under it. Number: 1.
- L5: an addition row: "twins: 0 or 2" + "opposites: 1" = "1 or 3", then an "odd" tag. Numbers: 0, 2, 1, 3.

### sol2-finish, 3 lines
- L1: the "1" option: Dan green K (dashed), Ann, Bob, Cat red L (dashed). Number: 1.
- L2: Bob and Cat glow (match), Ann's bubble "true" + red flash, "✗"; the "1" is struck out and "3" circles green. Number: 3.
- L3: a small "Use when clues link pairs" tip card.

### traps (chapter "Common traps"), 5 lines
Choice row centred; each wrong chip gets a red card in turn with a mini card row.
- L1: chip 0: all four red L; Bob/Cat glow; Ann's bubble "true" → ✗. Numbers: 0, 4.
- L2: chip 1: Dan "believed" (green K), Ann's bubble also "true" → ✗. Number: 1.
- L3: chip 2: only Ann and Cat green, Bob's card dashed outline with "left out". Number: 2.
- L4: chip 4: all green; Dan's bubble "false" → ✗. Number: 4.
- L5: chips 0, 2, 4 get an "even" strike together; "total is odd". Numbers: 0, 2, 4.

### variant (chapter "Your turn: a variant"), 4 lines
Variant card row (Eve, Finn, Gus, Hal) + the question "How many of them are knights?". No choices.
L2/L3 pulse each bubble as read. Number: 3 (in Hal's bubble), 4.

### try2 (pause, hold 5)
Pause card with the variant row + question only.

### variant-answer, 6 lines
- L1: Eve–Gus "=" twins bracket, Finn–Hal "≠" opposites bracket.
- L2: row "1 or 3"; then the "3" option: Hal dashed green K, Finn dashed red L. Numbers: 1, 3.
- L3: Eve and Gus dashed green K; Finn (L) vs Gus (K) highlighted as different; Eve's bubble "false" red flash, ✗; "3" struck.
- L4: no number.
- L5: "1 knight" pops green; chime at line end. Number: 1.
- L6: final badges: Finn K; Eve, Gus, Hal L; Hal's bubble "false" ✓. Number: 3 (Hal's "exactly three").

### recap (chapter "Recap"), 2 lines
- L1: three-step card: "Assume a type → Follow every claim → Cross out the case that breaks".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Challenge a friend with a knights-and-liars puzzle of your own. Stay truthful!" />`

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Trust Anyone?"**. Figure: the four cards with their speech bubbles (short
versions OK: "Same type." / "Dan lies." / "Ann's a knight." / "Exactly one knight!"), all badges replaced by a big "?"
on each avatar. No answer, no choice row.

## Title + thumb options
1. "Knights and Liars: Who Tells the Truth? | AMC 8 Logic Puzzle" (60) + "Trust Anyone?" ← **picked**
2. "Dan Says Only 1 Knight: How Many? | AMC 8 Logic Puzzle" (54) + "Who's Lying?"
3. "Knights or Liars? Count the Knights | AMC 8 Logic Puzzle" (56) + "4 Clues. Truth?"
4. "Bob, Dan and 2 More: How Many Knights? | AMC 8 Logic Puzzle" (59) + "Spot the Liars"
5. "Knights & Liars: How Many Tell the Truth? | AMC 8 Logic" (55) + "Who's Honest?"
Picked 1 over 2: "knights and liars" is the phrase parents and kids search, and 2 frames Dan's claim (choice 1, a trap) in the title.
