# Builder brief: 2026-11-18-bike-roads-a-to-b

Question `amc_practice_amc8_counting_template:c1-479` (bank SVG map). Answer **13, choice E** (index 4).
`python3 verify.py` brute-forces every ride and checks every number below. Do not change any maths or line meaning.
47 lines. Hook: states the rule only ("never ride the same road twice"); no number comparison, so the choices are not narrowed
(the old fingers hook and its `hook-check` scene were cut).

## Visual language (all scenes)
- **Map** = the bank figure, scaled ~2.4x (viewBox 400x320). Towns as circles r=15 (scaled), labels >= 48 px:
  A (40,160), C (200,160), B (360,160), P (140,50), Q (260,50), R (140,270), S (260,270).
  Roads: A-C, C-B; top loop C-P, P-Q, Q-C; bottom loop C-R, R-S, S-C. Roads neutral grey/dark, 6 px.
  Keep the map on the left half (or centered when alone) and above y ≈ 860.
- **Loop colors**: top loop = secondary `#7b61ff`, bottom loop = primary `#0cc281` (use them whenever a loop is lit). Keep error red
  `#ef4343` for traps / banned moves only.
- **Riding a road**: a small bike dot (or bike icon) travels town to town along roads, leaving a colored trail. Step road by road;
  never tween through a non-road path. A used road gets a faint "used" tint.
- **Direction arrows**: a curved arrow inside each loop, "P first" = C→P→Q→C, "Q first" = C→Q→P→C (same for R first / S first).
- **Case list** (sol1-cases): right panel, one row per case: label, mini map (tiny, loops lit), count.
- KaTeX equations >= 56 px, `\times`, one idea per row, ending before x ≈ 1880. No "!", no "C(n,k)".
- `caption_digits` is on; add `captions` overrides so numbers read as digits ("two times two times two is eight" -> "2 × 2 × 2 = 8",
  "Case one" -> "Case 1", "one plus two plus two plus eight" -> "1 + 2 + 2 + 8"), and keep each caption ≤ 2 lines.
- Off-scale: nothing in this problem can be measured; the map's shape gives nothing away. Just never show 13 (or 79) early:
  no running ride counter that passes 10 before sol1-cases L8, and no "13" in the intro/hook fingers.

## Scenes (L = line within the scene; "Shown" = every number on screen during that line)

**intro** (chapter "The question"; ONE line, 15 words)
- Map on screen from frame 0, both loops softly pulsing in their colors. Narration: "One bike, one map, and one rule: never ride the same road twice."
  Tag "never the same road twice". No hands, no "?" badge, no 10 (the old fingers hook narrowed the choices). Shown: none. Never 13.

**question**
- L1 question card right of the map: "Mia rides her bike from A to B along the roads shown." A and B pulse. Shown: none.
- L2 adds "She may pass through a town more than once, but never rides the same road twice." Shown: none.
- L3 adds "How many different rides are possible?" and the choice row `(A) 1 (B) 5 (C) 7 (D) 9 (E) 13`. Shown: 1, 5, 7, 9, 13
  (the choice row is the question, so that's fine).
- L4 "Hi, I'm Vantee." Nothing new; keep the card.

**asked**
- L1 road A-C highlights with tag "only road out of A"; road C-B highlights with tag "only road into B". Shown: none.
- L2 bike dot arrives at B; road C-B gets a lock/red ✕ "leaving reuses it" (B is a dead end). Shown: none.
- L3 C gets a big ring and the label "What can she do at C?". Shown: none.

**try1** pause card, `<Countdown seconds={5}>`, map + question + choices visible. No working.

**sol1-loops** (chapter "Solution 1: make a list")
- L1 top loop lights purple, its 3 roads numbered 1, 2, 3 by small chips (or just "3 roads" tag). Shown: 3.
- L2 bike goes C→P, then tries P→C on the SAME road: the road flashes error red, ✕ "same road twice". Shown: none.
- L3 bike rides C→P→Q→C all the way around; tag "all the way around". Shown: none.
- L4 two copies of the top loop side by side with arrows: "P first" (C→P→Q→C) and "Q first" (C→Q→P→C). Tag "2 ways". Shown: 2.
- L5 after one lap, the loop's roads are tinted "used"; a second lap attempt gets ✕ "roads used up". Shown: none.

**sol1-cases** (hold 1.2; the reveal)
- L1 right panel title "Cases: which loops?". Shown: none.
- L2 row "Case 1: no loops" — bike rides A→C→B on the map; ride tag "A, C, B"; count **1**. Shown: 1, 1.
- L3 row "Case 2: top loop only" — two mini maps (P first, Q first); count **2**. Shown: 2, 2.
- L4 row "Case 3: bottom loop only" — R first, S first; count **2**. Shown: 3, 2.
- L5 row "Case 4: both loops" — on the main map the bike rides A, C, S, R, C, P, Q, C, B (bottom loop first, S first; then top, P first;
  then B), trail in the loop colors. Shown: 4.
- L6 two order chips: "top, then bottom" / "bottom, then top"; tag "2 orders". Shown: 2.
- L7 row `2 \times 2 \times 2 = 8` with the factors labelled "orders", "top ways", "bottom ways"; case 4 count **8**. Shown: 2, 2, 2, 8.
- L8 row `1 + 2 + 2 + 8 = 13`; choice E chip turns success green; Answer reveal + chime at the END of the line. Shown: 1, 2, 2, 8, 13, E.

**sol2** (chapter "Solution 2: three choices per loop")
- L1 under each loop a 3-option chip set: "skip" / "P first" / "Q first" (top) and "skip" / "R first" / "S first" (bottom). Shown: 3, 2
  (tag "3 choices", "2 ways").
- L2 example: top chip "skip" selected, bottom chip "R first" selected; bike rides A, C, R, S, C, B; ride tag "A, C, R, S, C, B".
  Shown: none.
- L3 a 3 × 3 grid of plan cells (rows = top choice, columns = bottom choice); row `3 \times 3 = 9 \text{ plans}`. Shown: 3, 3, 9.
- L4 the 4 cells where neither loop is skipped glow (the "both loops" block), tag "which loop first?". Shown: none.
- L5 row `2 \times 2 = 4` beside those 4 cells; each of the 4 cells splits into 2 (a second order, "top first / bottom first"). Shown: 2, 2, 4, 2.
  (If "second order" needs a number, show "×2" next to the split cells; "second" is said.)
- L6 row `9 + 4 = 13`; check "Same answer!". Shown: 9, 4, 13.
- L7 compare chips: "Solution 1: list the cases" vs "Solution 2: choices per loop, then the order"; tag "many loops? use 2". No other numbers.

**traps** (chapter "Common traps"; one red trap card per choice; card stays for its lines)
- L1 card **A 1**: mini map with only A-C-B lit, loops greyed; tag "skipped the loops". Shown: 1.
- L2 card **B 5**: row `1 + 2 + 2 = 5`, with the missing case-4 slot as a grey ghost "both loops?". Shown: 1, 2, 2, 5.
- L3 card **C 7**: the 2 order chips "top first" / "bottom first", each counted as 1 ride; tag "both loops: 2 rides?". Shown: 7, 2.
- L4 row `1 + 2 + 2 + 2 = 7`; strike the WHOLE row (including "= 7"); under it the direction arrows tag "each loop: 2 directions".
  Shown: 1, 2, 2, 2, 7, 2.
- L5 card **D 9**: row `3 \times 3 = 9`; strike the whole row; tag "order matters too: which loop first?". Shown: 3, 3, 9.
- L6 habit card: "Two loops? Ask: which comes first?". Shown: none.

**variant** (chapter "Your turn: three loops")
- L1 new map (viewBox 400x300): C (200,150), A (25,150), B (375,150); road A-C, road C-B.
  Top loop P (153,34), Q (247,34) [purple]; lower-left loop R (151,265), S (85,199) [green]; lower-right loop X (315,199), Y (249,265)
  [a third color, e.g. amber `#f59e0b`]. Each loop = C–first town, first–second, second–C. X–Y road labels big.
  Text: "3 loops at C. Same rules. How many rides?". Shown: 3. Never 79, no case counts.

**try2** pause card, `<Countdown seconds={5}>`, variant map visible. No working, no answer.

**variant-answer** (chapter "Three loops: the answer")
- L1 case panel again, title "Sort by number of loops"; row "0 loops: 1". Shown: 0, 1.
- L2 row "1 loop: `3 \times 2 = 6`" (3 mini maps, one loop lit each). Shown: 1, 3, 2, 6.
- L3 "2 loops": 3 mini maps, each with ONE loop greyed out ("skip"); row `2 \times 2 \times 2 = 8` labelled "orders, ways, ways".
  Shown: 2, 3, 2, 2, 2, 8.
- L4 row `3 \times 8 = 24`. Shown: 3, 8, 24.
- L5 "3 loops": row `3 \times 2 \times 1 = 6 \text{ orders}`, row `2 \times 2 \times 2 = 8 \text{ directions}`. Shown: 3, 3, 2, 1, 6, 2, 2, 2, 8.
- L6 row `6 \times 8 = 48`, then `1 + 6 + 24 + 48 = 79`; "79" success green, chime at the END of the line. Shown: 6, 8, 48, 1, 6, 24, 48, 79.

**recap** (chapter "Recap")
- L1 card: "Split into cases: which loops get ridden?" with the mini case list. No numbers.
- L2 card adds: "Loops at one town: orders × 2 directions per loop". Shown: 2.
- L3 `<SignOff start={at(scene, 2, 0.1)} text="Draw your own map!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"10 fingers enough?"** (or "How many rides?").
- Figure big: the map with both loops in their colors and direction arrows, a bike icon at A. Optional two hand outlines.
  Never 13, no choice row, no captions.

## meta.json (step 7)
- **title**: `Can Ten Fingers Count These Bike Rides? | AMC 8 Counting` (56 chars)
- **description**:
  ```
  Two loops, one bike ride from A to B, and no road used twice. How many different rides can Mia take?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting paths on a map, solved by splitting into cases and counting loop directions and orders. (Level 5 of 5)
  Vantee counts it two ways, explains every wrong choice, and gives you a three-loop version to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `Mia rides her bike from A to B on this map. She may pass through a town more than once, but she never rides the same road twice. How many different rides are possible? Comment your answer before you watch the solution!`
- `created`: 2026-11-18, `question_id`: `amc_practice_amc8_counting_template:c1-479`, `posts`: [].

## TTS watch-outs
- Town lists "A, C, B" / "A, C, R, S, C, B" may get swallowed or merged; if `--check` flags them, reword to "A to C to B" etc. and report it.
- "Choice A, one" — "A" alone can blur; if flagged, use "Choice A, just one ride".
- "X to Y" may be heard as "extra Y"; if flagged, say "C to X, then X to Y".
