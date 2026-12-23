# Build brief: 2026-12-21-two-picks-square

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-671` (difficulty 5). Answer **11/190**
(choice C, index 2). Variant (same question for 1 to 15) answer **1/21** (= 5/105).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: keep visuals different** from `2026-12-14-pairs-product-six` (same shape: two different numbers, probability
about their product; that one is "multiple of 6" from 1–10, solved with cases). Also same topic (square-free part) as
`2026-11-29-square-maker-multiplier`. Don't reuse their layouts: here the core visual is a **4 × 5 tile board of 1–20**
whose tiles later re-sort into colored "leftover" groups.

Bank prompt (verbatim on the question card): "Two different numbers are chosen at random from \(1, 2, 3, \ldots, 20\).
What is the probability that their product is a perfect square?"
Choices (in this order): A \(\dfrac{7}{190}\), B \(\dfrac{9}{190}\), C \(\dfrac{11}{190}\), D \(\dfrac{13}{190}\),
E \(\dfrac{3}{38}\). Use `\dfrac` everywhere (never `\tfrac`).

Hook pattern: **number prompt** (name: Quincy). "Your number: odds of a perfect square?" invites a number without "guess",
names no method and rules out no choice.

**No figure / no scale issue.** No bank SVG; visuals are number tiles, groups and equation rows. No lengths.

## Global rules
- Full question card AND the 5-choice row on screen by ~8 s (question L2–L5 come in fast; the card can appear complete on
  question L1 already, with highlights following the voice).
- Never show 11/190 highlighted, a ✓, "11 good pairs", or the group colors before sol1-count L3 / sol1-answer L2.
  "11" first appears on sol1-count L3; the C chip turns green only on sol1-answer L2 (chime at line end).
- Before the pause (intro, question, asked, try1): NO leftover colors, no grouping, no "square part" hints, no listed
  square pairs (other than the asked L2 example 2 & 8 shown as just a pair of tiles, no product shown).
- Never show the variant's 105, 5 good pairs or 1/21 before variant-answer. The variant/try2 cards show only the variant
  question (no choices).
- Shown == said: numbers that appear on a line are the numbers spoken on it; nothing else new.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- No chained equations (write `20 × 19 = 380` and `380 ÷ 2 = 190` as two rows, never `20×19=380÷2=190`).
- Trap cards use error red `#ef4343`; correct results success `#21c45d`.

## Shared visual: the tile board
20 rounded tiles, 4 rows × 5 columns, numbers 1–20 in reading order, ~120 px tiles with 20 px gaps, light grey fill,
dark `#333` Nunito numbers. Full size (≈ 680 × 540) centered-left in the intro; shrinks to ~0.55 in the top-left corner for
solution scenes.
Leftover group colors (used from sol1-groups on): leftover 1 = green `#0cc281`, leftover 2 = purple `#7b61ff`,
leftover 3 = amber `#f5a524`, leftover 5 = sky `#3aa0ff`; loners stay grey.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the tile board, big. Two tiles light up in turn (pick 6, then 13 — not a square pair, no groups), a "×" between
them and a box "= ?" with a small "perfect square?" tag. On "Your number" a pill "Your number?" pops in. Numbers: 1–20 on
the board only (and the "?"). Don't show 6×13's value.

### question, 5 lines
Board slides to top-left (scale 0.55); the prompt card appears on L1 ("Hi, I'm Vantee.") with the 5-choice row beneath,
so everything is visible by ~8 s.
- L2: highlight "two different numbers", "1, 2, 3, …, 20". L3: highlight "product is a perfect square".
- L4: chips A, B pulse as read. L5: chips C, D, E pulse as read.

### asked, 2 lines
Panel "What we know".
- L1: row "perfect square = a whole number times itself" and `36 = 6 × 6`. Numbers: 36, 6.
- L2: on the board, tiles 2 and 8 glow; row "{2, 8} = {8, 2}: one pair", "different: no number twice". Numbers: 2, 8.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choices visible, calm.

### sol1-total (chapter "Solution 1: sort by leftovers"), 2 lines
- L1: rows `20 × 19 = 380` (first pick, second pick slots). Numbers: 20, 19, 380.
- L2: next row `380 ÷ 2 = 190 pairs` with a tiny "2 & 8 = 8 & 2" reminder. Numbers: 380, 2, 190.

### sol1-leftover, 3 lines
A "leftover machine": a number tile goes in, a square block falls out, the leftover tile remains.
- L1: title "pull out the biggest square → leftover". No numbers.
- L2: `18 = 9 × 2`, the 9 is boxed as square (green outline), leftover chip **2**. Numbers: 18, 9, 2.
- L3: `12 = 4 × 3` → leftover **3**; then `16 = 16 × 1` → leftover **1** (16 marked "square"). Numbers: 12, 4, 3, 16, 1.

### sol1-rule, 2 lines
- L1: `(square part) × (square part)` = square (green), the two leftovers left in purple: `a × b = (squares) × (leftover × leftover)`
  as words/blocks, no letters required. No new numbers.
- L2: sentence card "leftovers have no repeated prime" then "Square product ⇔ equal leftovers" (≥ 56 px). No numbers
  (no worked example: none is spoken).

### sol1-groups, 4 lines
Big beat: board tiles fly into colored group rows (stagger per spoken number).
- L1: group "leftover 1": tiles 1, 4, 9, 16 (green). Numbers: 1, 4, 9, 16.
- L2: group "leftover 2": 2, 8, 18 (purple). L3: "leftover 3": 3, 12 (amber); "leftover 5": 5, 20 (sky).
- L4: the remaining 9 tiles (6, 7, 10, 11, 13, 14, 15, 17, 19) drift to a grey "alone" shelf, 7 briefly pulses. Since all
  nine are shown but only seven is spoken, render them small and faded (they're the board's existing tiles, not new numbers).

### sol1-count, 3 lines
- L1: in the green group, draw the 6 links between the 4 tiles one by one (arcs), row `4 × 3 ÷ 2 = 6`. Numbers: 4, 3, 2, 6.
- L2: purple group 3 links (`3`), amber 1 link, sky 1 link. Numbers: 3, 1.
- L3: row `6 + 3 + 1 + 1 = 11` good pairs. Numbers: 6, 3, 1, 11.

### sol1-answer, 3 lines
- L1: fraction frame `good ÷ all` = `\dfrac{?}{?}`. L2: `\dfrac{11}{190}` (strong motion beat), chip C green ✓, chime at
  line END. L3: "C" + "190 = 2 × 5 × 19, 11 is prime: can't simplify" — only show `11/190` and the words "can't be
  simplified" (the factorisation isn't spoken; don't show it).

### sol2 (chapter "Solution 2: square by square"), 8 lines
A vertical ladder of squares (left) with the pairs that make each one (right). Row per square, each row in when said.
- L1: `19 × 20 = 380` (biggest product). Numbers: 19, 20, 380.
- L2: rows `4 = 1 × 4`, `9 = 1 × 9`. L3: `16 = 1 × 16 = …` → write as two chips "1 × 16", "2 × 8"; `36`: "2 × 18", "3 × 12",
  "4 × 9". L4: `64`: "4 × 16"; `100`: "5 × 20". L5: `144`: "8 × 18", "9 × 16".
- L6: faded rows for the other squares with a red tag; show only `14 × 14 = 196` with "same number twice ✗" (the one spoken).
- L7: count badges 1, 1, 2, 3, 1, 1, 2 by each row, then `= 11` in green. L8: "when the list is short / double-check".

### traps (chapter "Common traps"), 5 lines
Red trap cards, one per choice.
- L1–L2: B `\dfrac{9}{190}`: `6 + 3 = 9`; the amber (3, 12) and sky (5, 20) groups appear crossed out as "left out".
- L3: A `\dfrac{7}{190}`: "only squares" `6` + `2 × 8` → `6 + 1 = 7` (worded as a possible story).
- L4: E: `\dfrac{3}{38} = \dfrac{15}{190}` (×5 arrows top and bottom). L5: `15 − 11 = 4` too many; D `\dfrac{13}{190}`:
  `13 − 11 = 2` too many.

### variant (chapter "Your turn: a variant"), 2 lines + try2 (pause, hold 5)
A 3 × 5 board of 1–15 (no colors). Card: "Two different numbers are chosen at random from 1, 2, 3, …, 15. What is the
probability that their product is a perfect square?" `<Countdown seconds={5}>`.

### variant-answer, 4 lines
- L1: `15 × 14 ÷ 2 = 105`; green group 1, 4, 9 with 3 links. Numbers: 15, 14, 2, 105, 1, 4, 9, 3.
- L2: purple 2, 8 (1 link); amber 3, 12 (1 link); 5 alone with a ghost "20" tile crossed out. Numbers: 2, 8, 3, 12, 5, 20.
- L3: `3 + 1 + 1 = 5`, `\dfrac{5}{105}`. Numbers: 3, 1, 5, 105. L4: `= \dfrac{1}{21}` big, green, chime at line end.

### recap (chapter "Recap"), 2 lines
- L1: card "Pull out the biggest square. Square product ⇔ equal leftovers."
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Sort 1 to 30 by leftovers. Happy counting!" />`.
  Spoken sign-off: "Sort one to thirty by leftovers tonight, and see who finds a partner. Happy counting!"

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Which Pairs Work?"**. Figure: the 1–20 tile board, big, with two tiles glowing
(6 and 13, as in the intro) joined by "×" and a "= □?" box. No colors by group, no answer, no choices.

## Title choices (picked #1)
1. "When Is a × b a Perfect Square? | AMC 8 Probability" (51) / thumb "Which Pairs Work?"
2. "190 Pairs: How Many Multiply to a Square? | AMC 8 Probability" (61, too long) / "Find the Partners"
3. "Two Numbers Up to 20 Make a Square? | AMC 8 Probability" (55) / "Which Pairs Work?"
4. "Quincy's Square Products, 1 to 20 | AMC 8 Probability" (53) / "Square or Not?"
5. "Pick Two From 1 to 20: Product a Square? | AMC 8 Probability" (60) / "Square or Not?"
#1 beat #5 because #5 copies the near-twin's title shape ("Pick 2 of 1–10: Product a Multiple of 6?").
Queries: "AMC 8 perfect square probability", "product of two numbers perfect square" → title + description line 1.
