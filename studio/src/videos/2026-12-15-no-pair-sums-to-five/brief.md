# Builder brief: 2026-12-15-no-pair-sums-to-five

Question `amc_practice_amc10_mock_test_template:c2-025` (AMC 10, level 5): how many subsets of {1, …, 20}, empty set
included, have no two different elements whose sum is divisible by 5? Choices A 4804, **B 4805** (correct_index 1),
C 4960, D 5120, E 15376. Answer = 5 · 31 · 31 = 4805. Variant: subsets of {1, …, 12}, no two summing to a multiple of 6 →
**441** = 3 · 3 · 7 · 7. `verify.py` brute-forces all 2^20 subsets and all 2^12 variant subsets and asserts every number below.
Contract: `narration.json` (60 lines, `caption_digits` on) + `verify.py`. Don't change maths or meaning; reword only for TTS
and list every reworded line. App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create
mp4 yet and only for vnt repo"). meta.json description has a `CHAPTERS` placeholder line: replace it with tts.py's chapter lines.
Hook pattern: which is bigger / guess first ("more or fewer than five thousand?"). Sign-off: "Keep exploring!".

## Core figure: the five remainder boxes (used in almost every scene)
Five rounded cards ("boxes"), each a column of 4 number chips (≥ 56 px digits), header "remainder r" (or "÷5 → r"):
- box 0: 5, 10, 15, 20 (grey/neutral, `#333` text on light grey)
- box 1: 1, 6, 11, 16 (primary green `#0cc281`)  · box 4: 4, 9, 14, 19 (green, lighter tint)
- box 2: 2, 7, 12, 17 (secondary purple `#7b61ff`) · box 3: 3, 8, 13, 18 (purple, lighter tint)
Default layout (stage 1920 × ~860, keep everything above y ≈ 860): cards 220 wide × 420 tall, tops at y = 220.
First shown in order 0,1,2,3,4 at x-centres 360, 660, 960, 1260, 1560. On sol1-clash line 6 ("three rules") they
re-group into three clusters: [1 | 4] left (centres 330, 570), [0] middle (960), [2 | 3] right (1350, 1590), with a
bracket + label under each cluster ("group 1", "group 2", "group 3" or just the rule). Keep this grouped layout from then on.
Rule cards in the text must be EXACT: "at most one multiple of 5", "never 1-box and 4-box together", "never 2-box and 3-box together".

## Never-before rules
- Never show 4805 (or "B" highlighted) before sol1-multiply line 3 (the multiplication result); the answer chip/chime on line 4.
- Never show 31 before sol1-pair line 6; never 961 before sol1-multiply line 3.
- Never show 441 before variant-sol line 5. The variant's twist (3 + 3 = 6) is not drawn before variant-sol line 2.
- No running counter that passes through a choice value (4804, 4960, 5120 …).

## Scenes
**intro** (≤ 8 s, chapter "The question" at 0:00). Frame 0: the 20 numbers 1–20 as chips in a 4 × 5 grid (left half), big
text "2²⁰ = 1,048,576 subsets" appears on line 1 ("over a million"). Line 2: a big "> 5000 or < 5000 ?" badge with the two
options as pills (purple "more" / green "fewer"), no answer. Optional: a few random chips flash red when "one rule knocks
most out" (seeded, deterministic).
**question** (full question card up by ~8 s): question text (KaTeX: "How many subsets of {1, 2, 3, …, 20}, including the
empty set, have no two different elements whose sum is divisible by 5?"), choices row A–E (`Choices`) shown on lines 4–6
(A, B on line 4; C, D line 5; E line 6). Keep the 1–20 chip row small above.
**name**: shared name line. Keep the question card.
**asked**: line 1 underline "no two … sum divisible by 5" (`Mark`). Line 2: two mini examples: "1 + 4 = 5 ✗" (red) and
"1 + 6 = 7 ✓" (green), digits ≥ 56 px. Line 3: "{ } = 1 subset ✓" chip.
**try1** (pause, hold 5): `PauseCard`/`Countdown seconds={5}` with the question card still visible.

**sol1-sort** (chapter "Solution 1: sort by remainder"). Line 1: the 20 chips. Line 2: show "6 = 1 + 5" and "6 + 4 = 10,
1 + 4 = 5: both multiples of 5" (or simply 6 slides onto 1 with "+5"). Line 3: label "only the remainder ÷ 5 matters". Line 4:
chips fly into the five boxes (one chip at a time per column, or column by column, NOT all at once), headers 0–4; "4 each".
**sol1-clash**. Line 1: draw a red clash arc between box 1 and box 4 with "1 + 4 = 5". Line 2: highlight 6 and 9 → "6 + 9 = 15",
then 11 and 19 → "11 + 19 = 30" (pull the chips out briefly, red). Line 3: red arc box 2 ↔ box 3, "2 + 3 = 5". Line 4: a red
self-loop on box 0, "5 + 10 = 15". Line 5: green self-loops on boxes 1–4 with "1+1=2, 2+2=4, 3+3=6, 4+4=8" (none a multiple of 5;
all four sums visible). Line 6: re-group into the three clusters (see layout) and show the three rule cards.
**sol1-zero**: highlight box 0. Line 2: options "{ }" + four single-chip picks {5}, {10}, {15}, {20} → "1 + 4 = 5 ways"
(write "5 ways" under the box 0 cluster; keep it there for the rest of the solution).
**sol1-pair**: focus cluster [1 | 4] (dim the rest). Line 1: a "pick a side" toggle/seesaw between the two boxes. Line 2:
"nothing: 1". Line 3: box 1 side: each of the 4 chips gets an in/out switch, "2⁴ = 16". Line 4: strike one of the 16 (the empty
pick) → "16 − 1 = 15". Line 5: box 4 side: "15". Line 6: "1 + 15 + 15 = 31" under the cluster. Line 7: copy "31" to the [2 | 3]
cluster (same steps flash quickly, no new numbers).
**sol1-multiply**: three results under their clusters: 31 · 5 · 31 (left-to-right as laid out; the equation reads
"5 × 31 × 31"). Line 3: "31 × 31 = 961", "961 × 5 = 4805". Line 4: `Answer` chip "B  4805" with chime at END of the line
(confetti optional).

**sol2** (chapter "Solution 2: count the banned"). Cluster [1 | 4]. Line 2: "8 numbers → 2⁸ = 256". Line 3: a 2 × 2 table
(box-1 part empty/non-empty × box-4 part empty/non-empty), the non-empty × non-empty cell red: "15 × 15 = 225 banned".
Line 4: "256 − 225 = 31 ✓" (green, next to the Solution 1 result 31). Line 5: box 0: "2⁴ = 16 subsets", banned = 2 or more.
Line 6: "6 pairs + 4 triples + 1 (all four) = 11", "16 − 11 = 5 ✓". Line 7: a small pill "pick this when the banned cases are
easy to count".
**traps** (chapter "Common traps"). One red trap card per choice, each with its sum, and the green correct row
"5 × 31 × 31 = 4805" kept small at the top for comparison:
- line 1: A 4804 = 4805 − 1, "dropped { }" (the empty-set chip crossed out).
- lines 2–3: D 5120 = 5 × 32 × 32, with "16 + 16 = 32 (empty pick counted twice)" under each pair.
- line 4: C 4960 = 5 × 31 × 32 (only one pair double-counted).
- lines 5–6: E 15376 = 16 × 31 × 31, with "2⁴ = 16 picks of multiples of 5" and a red "5 + 10 = 15 ✗".
Order on screen follows the narration: A, D, C, E.
**variant** (chapter "Your turn: a variant"): card "Subsets of {1, …, 12}: no two numbers add to a multiple of 6. How many?"
Line 2: "check every box" pill. No boxes drawn yet.
**try2** (pause, hold 5): `Countdown seconds={5}`, variant card visible.
**variant-sol**. Line 1: six boxes of two: 0: {6, 12}, 1: {1, 7}, 2: {2, 8}, 3: {3, 9}, 4: {4, 10}, 5: {5, 11}; red arcs
1 ↔ 5 and 2 ↔ 4 ("1 + 5 = 6", "2 + 4 = 6"). Line 2: red self-loop on box 3 "3 + 3 = 6" (the twist; flash it) and on box 0.
Line 3: under box 0 and box 3: "1 + 2 = 3 ways" each. Line 4: under each clashing pair: "1 + 3 + 3 = 7" (2² − 1 = 3 per side).
Line 5: "3 × 3 × 7 × 7 = 441" with chime at line end.
**recap** (chapter "Recap"). Line 1: "< 5000 ✓  4805" (the hook badge resolved). Line 2: four step pills: "sort by
remainder → find clashing boxes → count each group → multiply". Line 3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

Figure-accuracy notes: the boxes must list exactly the numbers above (each column = one remainder, 4 numbers each, 6 + 9 etc.
from the right boxes). Don't draw any arc between box 1 and box 2/3 or between box 0 and others (those don't clash).

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice". Hook (96 px): **"More Than 5,000?"** ("5,000" in red). Title is "No Pair Sums to a Multiple of 5
| AMC 10 Counting Subsets"; the thumb shares no key word. Figure: the five remainder boxes (grouped [1|4] [0] [2|3]) with
two red clash arcs (1 ↔ 4, 2 ↔ 3) and a red self-loop on box 0; digits big; no counts, no 31, no answer, no choices.
Title pairs considered: (1) "No Pair Sums to a Multiple of 5 | AMC 10 Counting Subsets" / "More Than 5,000?" (chosen: the
puzzle's rule is the search phrase, the thumb carries the guess-first hook); (2) "Over a Million Subsets, One Rule | AMC 10
Counting" / "How Many Survive?" (runner-up: catchy but loses "multiple of 5", the words people search); (3) "Subsets of 1 to 20
With No Bad Pairs | AMC 10 Counting" / "Over 5,000?"; (4) "How Many Subsets Dodge Multiples of 5? | AMC 10 Counting" / "Pick a Side";
(5) "1 to 20, No Two Add to 5k | AMC 10 Counting" / "Sort by Remainder".
