# Build brief: 2026-11-29-fruit-fans-all-three

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-448` (difficulty 5). Answer **6** (third choice,
choice C, index 2). Variant (32 kids: 20 soccer, 15 swim, 14 dance, everyone at least one) answer **8**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (don't copy their look): `2026-10-31-pizza-pasta-soup` (same template, SMALLEST all-three, big Venn) and
`2026-11-29-camp-three-activities` (sign-up lists, "extra sign-ups"). This video's own visual is the **class grid of 25
student tiles with fruit stickers**, and the "bonus hands" picture. Never write "sign-ups" or "extras" on screen.

Bank prompt (verbatim on the question card): "In a class of \(25\) students, \(15\) like apples, \(12\) like bananas, and
\(10\) like cherries. Every student likes at least one of the three fruits. What is the largest possible number of
students who like all three?"
Choices (in this order): (A) 3, (B) 4, (C) 6, (D) 10, (E) 12. Letters are fine here (the narration says "Choice E, twelve").

Hook pattern: **person + question** ("Ms. Patel's class loves fruit. How many kids could like all three, at most?").
No size claim, no choice ruled out, no method named. Ms. Patel appears only in the intro (a small "Ms. Patel's class" tag);
the question card uses the bank wording.

## Global rules
- **Full question card AND the choice row on screen by ~8 s**: both appear together at question L1 ("Hi, I'm Vantee.",
  ~5 s), not chip by chip at L4. L4 only pulses each chip as its value is said.
- Never show 6 as the answer (green ✓, "= 6 students", the 6-kid build, "12 ÷ 2") before sol1-seven L4 ("Six!").
  Sol1-top and sol1-seven L1–L3 may show only the numbers they say. sol1-seven L3 (the lead-in) shows no 6.
- Never show 37, 12 bonus hands, or any region count on the Venn before sol1-top L4. The pre-pause scenes (intro,
  question, asked, try1) show only 25, 15, 12, 10 and the choices.
- Never show the variant's answer 8, 49, 17 or "16" before variant-answer; the variant and try2 cards show only the variant
  question (no choices). The variant answer gets its own line (variant-answer L5 "Eight!").
- Shown == said: numbers listed per line are the full set of new numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use "×", "−", "=", "÷" and words ("at most 10",
  not "≤ 10"); no Σ, no set notation (no ∩, ∪, |A|).
- Answer reveals (sol1-seven L4, variant-answer L5): chime at the END of the line; strong motion beat only there.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`.
- Fruit colors (stickers, circle strokes, labels): apple `#f2555a` (always with an apple icon, so it never reads as
  error red), banana `#f5c518`, cherry `#b0306a`. Icons do the identifying, colors are secondary.

## TTS notes
- If `--check` hears "Ms." as "Miss"/"Mizz", change the intro to "Mrs. Patel's class…" (pre-approved; list the change).
- "all-three" shows as "all-3" in captions (caption_digits); that's accepted.

## Figure 1: the Venn (intro → asked, and traps)
Three **equal** circles, radius 230, centers A (apples) (820, 380), B (bananas) (1100, 380), C (cherries) (960, 620)
(bottom edge y = 850, above the caption band).
Equal radii on purpose: circle sizes must NOT reflect 15/12/10 (verify.py: the drawn centre region is 5% of the union,
far from the answer's 6/25 = 24%, so it can't be read as a ruler). Labels outside each circle: fruit icon + "15", "12",
"10" (the group sizes, not region counts). The centre region shows a "?" only. No region numbers ever on this Venn
before the pause; after the pause it is only used in traps (no region numbers there either).

## Figure 2: the class grid (sol1, sol2, variant-answer)
25 rounded student tiles in a 5 × 5 grid, tile 96 × 96, gap 16, top-left (1180, 170) (grid ends x ≈ 1700, y ≈ 690), on the
right half; equation rows on the left half (x 120–1080). Each tile holds up to three small fruit stickers (apple, banana,
cherry), top row of the tile. A "like" = one sticker. Sol2 reuses the same tiles with a raised-hand icon per sticker:
the first sticker's hand is grey ("first hand"), others are gold ("bonus hand").
Variant grid: 32 tiles, 8 × 4, smaller tiles 72 × 72, gap 12, top-left (1180, 200) (right edge ≈ 1840, bottom ≈ 528).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the Venn (Figure 1) with the fruit icons only (no 15 / 12 / 10 yet: the intro doesn't say them), "?" in the
centre gently pulsing. Small tag top-left "Ms. Patel's class". On "at most", a pill "at most?" next to the "?".
Numbers on screen: none.

### question, 4 lines
Venn shrinks to the right (scale 0.6, centre ≈ (1500, 480)); the prompt card (left) AND the choice row (bottom, five
chips "A 3 · B 4 · C 6 · D 10 · E 12") appear at L1.
- L2: highlight "25 students", "15 … apples", "12 … bananas", "10 … cherries" one by one as said; the Venn's 15 / 12 / 10
  labels fade in with them.
- L3: highlight "at least one".
- L4: highlight "largest possible … all three"; each chip pulses as its value is said.

### asked, 2 lines
"What we know" panel.
- L1: three mini tiles: one sticker, two stickers, three stickers; plus a struck-out empty tile labelled "zero: not allowed".
  Numbers: 1, 2, 3 (as sticker counts; "one fruit", "two", "all three", "zero").
- L2: the Venn centre "?" grows with an up arrow and the goal row "Make the all-three group as BIG as possible".

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choices still visible, calm.

### sol1-top (chapter "Solution 1: test from the top"), 6 lines
Choice row stays at the bottom (small). The grid (Figure 2) on the right, all tiles empty.
- L1: a "test from the top" arrow over the choice row pointing at 12. Numbers: none new.
- L2: chip 12 → row "all three: at most 10 (cherry fans)", 12 chip turns red ✗. Numbers: 12, 10.
- L3: 10 tiles get all three stickers (fill row by row, quick stagger); row `10 × 3 = 30 likes`. Numbers: 10, 3, 30.
- L4: row `15 + 12 + 10 = 37 likes`. Numbers: 15, 12, 10, 37.
- L5: row `37 − 30 = 7 likes left`; the other 15 tiles outline in amber with a "15 students" bracket. Numbers: 37, 30, 7, 15.
- L6: 7 single stickers drop onto 7 of the 15 tiles; 8 tiles stay empty and flash red; chip 10 turns red ✗.
  Numbers: 7, 15 (the 8 empty tiles are shown, not labelled).

### sol1-seven, 4 lines
- L1: grid resets; text "try 7" with a down-arrow from the red 10 chip. No number line (it would show 6). Numbers: 10, 7.
- L2: 7 tiles get three stickers; rows `7 × 3 = 21`, `37 − 21 = 16 likes`, `25 − 7 = 18 students`; 16 single stickers
  drop onto 16 tiles, 2 stay empty and flash red; tag "too few". Numbers: 7, 3, 21, 16, 18 (25 and 37 are re-shown
  givens; OK).
- L3: a row "bigger than 7 → even fewer likes left" (red). No 6 anywhere. Numbers: 7.
- L4: "6" chip in the choice row turns green with ✓; big green "6" pops (strong beat). Chime at line end.

### sol1-build, 4 lines
- L1: 6 tiles with three stickers each; rows `6 × 3 = 18 likes`, `37 − 18 = 19 likes left`. Numbers: 6, 3, 18, 37, 19.
- L2: row `25 − 6 = 19 students`; 19 single stickers drop, one per remaining tile, "exactly enough" in green.
  Numbers: 25, 6, 19.
- L3: color-group the single-sticker tiles: 9 apple-only, 6 banana-only, 4 cherry-only, with brackets "9", "6", "4"; the
  6 all-three tiles bracketed "6". Numbers: 6, 9, 6, 4.
- L4: check rows `6 + 9 = 15` 🍎, `6 + 6 = 12` 🍌, `6 + 4 = 10` 🍒, `6 + 9 + 6 + 4 = 25` with green ticks (draw the
  fruit as icons, not emoji glyphs). Numbers: 15, 12, 10, 25 (and the parts).

### sol2 (chapter "Solution 2: count the bonus hands"), 7 lines
Grid with hands (Figure 2, sol2 style), start from all 25 tiles with a single grey hand each.
- L1: one tile zooms: three stickers → three raised hands. Numbers: none.
- L2: counter "37 hands"; 25 grey hands light up across the grid, row "25 first hands". Numbers: 37, 25.
- L3: row `37 − 25 = 12 bonus hands` with 12 gold hands in a pile. Numbers: 37, 25, 12.
- L4: two mini tiles: "likes 2 → 1 bonus hand", "likes all 3 → 2 bonus hands". Numbers: 2, 1, 3, 2.
- L5: the 12 gold hands fly in pairs onto tiles: 6 tiles get 2 each; row `12 ÷ 2 = 6 students`. Numbers: 12, 2, 6.
- L6: row "6 is less than 10 cherry fans ✓". Numbers: 6, 10.
- L7: "When to use it" pill: "groups add up to more than the class + you want the most overlap". No numbers.

### traps (chapter "Common traps"), 5 lines
One red card per wrong choice, headed by its letter + value; the voiced card full opacity.
- L1 (E, 12): "12 = banana group" + "but only 10 like cherries" → strike. Numbers: 12, 10.
- L2 (D, 10): "10 = cherry group" + mini grid: 10 triple-sticker tiles, 7 singles on 15 tiles, 8 empty in red. Numbers: 10, 7, 15.
- L3 (B, 4): trap row `12 ÷ 3 = 4` (it's a trap product, strike it at L4). Numbers: 12, 3, 4.
- L4: a tile with three hands: one grey "first", two gold "bonus"; strike `12 ÷ 3 = 4`, show `12 ÷ 2` beside it **without
  the result** (6 already revealed, but keep the card about the slip). Numbers: 2.
- L5 (A, 3): cards for 3 and 4 get an amber "possible, not largest" stamp (NOT a red strike: 3 and 4 can happen,
  verify.py checks it); the 6 chip glows green. Numbers: 3, 4, 6.

### variant (chapter "Your turn: three activities"), 2 lines
Card: "A club has 32 kids. 20 play soccer, 15 swim, 14 dance. Every kid does at least one. Largest possible number who do
all three?" with soccer ball / goggles / music-note icons in an equal-circle Venn (same geometry as Figure 1, no region
numbers). Numbers: 32, 20, 15, 14. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three activities: the answer"), 8 lines
32-tile grid (8 × 4) on the right.
- L1: row `20 + 15 + 14 = 49 hands`. Numbers: 20, 15, 14, 49.
- L2: rows `32 first hands`, `49 − 32 = 17 bonus hands`. Numbers: 32, 49, 17.
- L3: gold hands pair up two by two; one lone gold hand left (glow). Row "17 is odd → 1 left over". Numbers: 2, 17, 1.
- L4: the lone hand moves onto a tile with two stickers (soccer + swim). No 8, no "16". Numbers: 2.
- L5: big green "8" pops; chime at line end.
- L6: rows `8 × 2 = 16`, `16 + 1 = 17`, and red `9 × 2 = 18 > 17` "too many". Numbers: 8, 16, 9, 18 (+1, 17 re-shown).
- L7: 8 tiles with three stickers, 1 tile soccer + swim. Numbers: 8.
- L8: brackets: 11 soccer-only, 6 swim-only, 6 dance-only; total `8 + 1 + 11 + 6 + 6 = 32` with a green tick.
  Numbers: 11, 6, 6, 32.

### recap (chapter "Recap"), 3 lines
- L1: card: one tile, grey "first hand" + gold "bonus hands". Text "Everyone raises one first hand. The rest are bonus
  hands." No numbers.
- L2: card "Biggest all-three group: give it the bonus hands, 2 per student, then check the counts." Numbers: 2.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Ask your family which fruits they like, and tally the hands. Enjoy your snack!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Biggest Overlap?"** (words differ from the title). Figure: the equal-circle Venn,
big, fruit icons + 15 / 12 / 10 outside, a big "?" in the centre. Never 6, no choice row, no region numbers.

## Title + thumb options
1. **How Many Love All 3 Fruits, at Most? | AMC 8 Venn Diagram** (57) / thumb "Biggest Overlap?" ← picked
2. Apples, Bananas, Cherries: Most Who Like All 3? | AMC 8 Sets (60) / "Pack the Middle?"
3. Max Overlap of 15, 12 and 10 in a Class of 25 | AMC 8 Sets (58) / "How Big?"
4. Fruit Fans: How Big Can the Middle Get? | AMC 8 Venn Diagram (60) / "Class of 25"
5. Ms. Patel's Fruit Poll: All 3, at Most? | AMC 8 Venn Diagram (60) / "Biggest Middle?"
Why 1 beat 2: it reads as a question in the first 36 chars, says "at most" (what makes this the max version, not the
pizza video's minimum), and "Venn Diagram" is the parent's search word; 2 burns 26 chars on fruit names.
Query test: "AMC 8 Venn diagram all three maximum", "largest number who like all three", "how many like all three fruits"
→ "All 3", "Venn Diagram", "AMC 8" in the title; "largest possible number", "all three" in description line 1.
