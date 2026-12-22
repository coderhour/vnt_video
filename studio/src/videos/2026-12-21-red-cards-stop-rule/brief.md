# Builder brief: 2026-12-21-red-cards-stop-rule

Question `amc_practice_amc10_mock_test_template:c2-144` (AMC 10, level 5). Answer **D = 157/200**. Variant (2 red + 2 black) = **7/9**.
`verify.py` asserts every number below (incl. brute force over all 2^14 stop/go strategies). 60 lines, hook = trap-first (choice C story).
Related older video: `2026-12-01-stop-while-ahead` (coin flips, full backward table). This one differs: cards without replacement,
the "whole deck = 1/2" shortcut, only ONE position needs work, then counting 20 orders / a tree. Don't copy that video's table look.

## Visual language
- Cards: white face, rounded 16 px, 2 px #333 border. Red card = big red ♥ (#d63c3c, NOT the trap colour #ef4343 as a fill;
  if they look alike, use #c62828) with letter-free face; black card = big black ♠ (#333). Face-down = Vantee purple #7b61ff back
  with a light diamond pattern. Card 150×210, gap 30 → a row of six is 1050 wide; centred row x 435…1485 (stage), y top ≈ 220.
  When a panel is on the right, shrink to 110×155, gap 20 (row 760 wide, x 80…840).
- Score readout under the turned cards: `\dfrac{r}{n}` ≥ 56 px, plus a small "red so far / turned" label.
- Card orders are always drawn as rows of mini-cards (♥/♠ chips 44×60), never as letters like "BRR".
- Stage above y ≈ 860. KaTeX rows end before x ≈ 1880. `\dfrac` everywhere.

## Global rules
- Never show 157/200 as a result, or highlight / check choice D, before sol1-sum L5 ("The answer is D").
- Line numbers below are 1-based within each scene (L1 = first line).
- Never show 57/100 as a result before sol1-sum L3 (it may appear only as a choice chip in the choice row).
- Never show 37/60 before rule-check L8; never show the "STOP" verdict for 2 red + 1 black before rule-check L9.
- Choice row (when shown): A 57/100, B 3/4, C 311/400, D 157/200, E 4/5 (`\dfrac`, ≥ 48 px).

## Scenes
**intro** (2 lines, ≤ 8 s, chapter "The question" at 0:00). Frame 0: six-card row, cards 1–3 face up **♠ ♥ ♥**
(black, red, red = the first moment red leads, a real game position), cards 4–6 face down; score chip 2/3. L1: card 4 lifts
slightly with a hand/arrow and a red "TRAP" stamp lands on the word TRAP. L2: cards flip back face down.
**question** L1 "Hi, I'm Vantee." L2–L5: full question card on screen by ~8 s (text left, six face-down cards right). L3: one card
flips at a time to show "turn over one at a time" (any order, e.g. ♥ ♠ ♠ …; DON'T stop at an ahead state with a score shown).
L4: score formula chip "score = red turned / cards turned". L6: choice row A–E.
**asked** L1: "average over many games" (stack of 3 small faded game rows). L2: two buttons "KEEP score" / "TURN another".
**try1** pause, `<Countdown seconds={5}>`, question + choices still visible.

**rule-behind** (chapter "Find the stop rule"). L1: all six cards flip face up (any order, e.g. ♠♥♠♥♥♠), readout 3/6 = 1/2 (big).
L2: a "red NOT ahead" example: ♠ ♥ ♠ turned → 1/3, then show tie ♠ ♥ → 1/2; inequality chip "now ≤ 1/2". L3: arrow from
"now ≤ 1/2" to "end = 1/2" with label "going on never hurts" (green). Keep the chip "Not ahead → keep going" pinned top-left for
the rest of the chapter.
**rule-ahead** L1: list of ahead positions as mini-card rows with scores: ♥ (1/1), ♥♥ (2/2) → green "STOP" stamps.
L2: three reds out: ♥♥♥ (3/3), ♥♥♥♠ (3/4), ♥♥♥♠♠ (3/5) with "only ♠ left" note → STOP. L3: the last row ♥♥♠ (show as ♠♥♥)
highlighted with a yellow "?" and chip "stop = 2/3".
**rule-check** a small tree, root "2 red, 1 black showing (2/3)". Remaining deck shown as ♥♠♠ mini cards.
- L1: branch 1 "♥ next, 1/3" → L2: leaf "3/4, stop".
- L3: branch 2 "♠ next, 2/3" → node "tie 2/4: keep going".
- L4: sub-branch "♥, 1/2" → leaf 3/5 stop. L5: sub-branch "♠, 1/2" → "last card ♥" → leaf 3/6 = 1/2.
- L6: node value under tie: `\tfrac12\cdot\tfrac35+\tfrac12\cdot\tfrac12=\tfrac{11}{20}` (write as dfrac rows).
- L7: row `\dfrac13\cdot\dfrac34+\dfrac23\cdot\dfrac{11}{20}`. L8: `=\dfrac{15}{60}+\dfrac{22}{60}=\dfrac{37}{60}`.
- L9: comparison chips `stop \dfrac23=\dfrac{40}{60}` > `go \dfrac{37}{60}`; green STOP on the stop chip.
- L10: rule banner (the one strong motion beat of the chapter): "Stop the first moment red is ahead."

**sol1** (chapter "Solution 1: Count the orders"). L1: "6 choose 3 = 20" with six slots and 3 ♥ placed. L2: chip "each order:
1/20". L3: 10 red-first rows (compressed: one stack labelled ×10, score 1). L4–L6: list the 10 black-first orders as mini-card
rows, cards after the stop point greyed (still shown, "imagine the rest"):
- 2/3 group (stop after card 3): ♠♥♥♠♠♥, ♠♥♥♠♥♠, ♠♥♥♥♠♠
- 3/5 group (stop after card 5): ♠♠♥♥♥♠, ♠♥♠♥♥♠
- 1/2 group (all six): ♠♠♠♥♥♥, ♠♠♥♠♥♥, ♠♠♥♥♠♥, ♠♥♠♠♥♥, ♠♥♠♥♠♥
Colour each group's bracket and score label on its line (L4 2/3, L5 3/5, L6 1/2).
**sol1-sum** L1: `3\times\dfrac23=2`, `2\times\dfrac35=\dfrac65`. L2: `5\times\dfrac12=\dfrac52`; total
`2+\dfrac65+\dfrac52=\dfrac{20}{10}+\dfrac{12}{10}+\dfrac{25}{10}=\dfrac{57}{10}` (in-between row required). L3: `\dfrac{57}{10}\div10=\dfrac{57}{100}`.
L4: `\dfrac{1+\frac{57}{100}}{2}=\dfrac{100}{200}+\dfrac{57}{200}` (show that row, voice skips it). L5: answer reveal
`\dfrac{157}{200}` + D chip green + chime at END of line.

**sol2** (chapter "Solution 2: A probability tree"). Tree from "♠ first (3♥ 2♠ left)". Edge labels = chances, multiplied along paths:
- L2: ♥ 3/5 → ♥ 2/4 ⇒ `\dfrac35\cdot\dfrac24=\dfrac{3}{10}` → leaf 2/3.
- L3: path ♥3/5 ♠2/4 ♥2/3 ♥1/2 = 1/10 and path ♠2/5 ♥3/4 ♥2/3 ♥1/2 = 1/10 (show both products) → leaf 3/5.
- L4: "everything else" `1-\dfrac3{10}-\dfrac2{10}=\dfrac5{10}` → 1/2.
- L5: `\dfrac3{10}\cdot\dfrac23+\dfrac2{10}\cdot\dfrac35+\dfrac5{10}\cdot\dfrac12=\dfrac{20}{100}+\dfrac{12}{100}+\dfrac{25}{100}`. L6: `=\dfrac{57}{100}` ✓.
- L7: two cards "Count: orders equally likely" / "Tree: works even when not".

**traps** (chapter "Common traps"), one red-bordered card per choice:
- A 57/100: shows only the ♠-first half; missing `\tfrac12\cdot1`.
- B 3/4 (L2–L3): "stop on a tie": ♠♥ tie → stop at 1/2; `\tfrac12\cdot1+\tfrac12\cdot\tfrac12=\tfrac34`.
- C 311/400: the three ♠♥♥ games use 37/60 instead of 2/3: `\dfrac{3\cdot\frac{37}{60}+\frac65+\frac52}{10}=\dfrac{111}{200}`,
  `\tfrac12+\tfrac12\cdot\tfrac{111}{200}=\tfrac{311}{400}`.
- E 4/5: `\tfrac12+\tfrac12\cdot\tfrac35=\tfrac45`, but best ♠ start `\tfrac{57}{100}<\tfrac{60}{100}=\tfrac35`.

**variant** (chapter "Your turn: a variant"): row of 4 face-down cards (2♥ 2♠). Never show 7/9 or 5/9 before variant-sol.
**try2** pause, `<Countdown seconds={5}>`.
**variant-sol** L1: 4 cards turned → 2/4 = 1/2; red first → 1. L2–L3: three orders ♠♥♥♠ (stop at 2/3), ♠♥♠♥ (1/2), ♠♠♥♥ (1/2).
L4: `\dfrac{\frac23+\frac12+\frac12}{3}=\dfrac{5/3}{3}=\dfrac59`, then `\dfrac{1+\frac59}{2}=\dfrac79` (chime at end of line).
**recap** (chapter "Recap"): key-idea card "1. Find where one choice is clearly best. 2. Work out only what's left."
L3 = `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Packaging
Title: "3 Red, 3 Black: When Do You Stop? | AMC 10 Probability" (54 chars). Thumb hook: "Turn One More?".

## Thumb (`<slug>-thumb`)
Chip "AMC 10 Practice". Hook (96 px): **"Turn One More?"** with "One More?" in red. Figure: big row ♠ ♥ ♥ face up + three
purple face-down cards, the 4th card lifted/tilted with a curved arrow, score chip 2/3 under the face-up cards. No answer,
no choices. Title shares no word with the hook ("3 Red, 3 Black: When Do You Stop?").
