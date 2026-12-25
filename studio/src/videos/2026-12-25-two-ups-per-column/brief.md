# Builder brief: 2026-12-25-two-ups-per-column

`amc_practice_amc10_mixed_template:c1-470` (AMC 10-style, level 4). **Answer A = 126.** Choices A 126, B 136, C 210, D 246, E 252.
Prompt: A path goes from (0,0) to (5,5). Each step moves 1 unit right or 1 unit up. The path never makes more than 2 up steps at the same x-value. How many such paths are there?
Core trick: all paths C(10,5) = 252 minus the paths with one column of 3+ ups (can happen only once): 6 × C(7,2) = 126.
Hook pattern: trap-first. Sign-off: "You have got this!". Chip "AMC 10-style". App-first: `mp4: pending`, no mp4 render.
Replace the `CHAPTERS` line in `videos/<slug>/meta.json` with the chapter list from tts.py.
Re-run `verify.py` after any reword (it checks the maths, ≤ 60 lines and ≤ 100 characters per line).

## Figure (one component for the whole video)
Dots (x, y), 0 ≤ x, y ≤ 5, y UP, equal unit on both axes (about 110 px), thin grey streets, axis numbers 0–5. Start (0,0) green, finish (5,5) violet.
A path is given by its six up-counts `cols`: at x = i climb cols[i], then step right (no right step after x = 5). Draw every path from this one function.
Under the axis, six boxes, one per column, can show the counts (≥ 48 px).
- `GOOD` = [1,0,2,1,1,0]: (0,0) (0,1) (1,1) (2,1) (2,3) (3,3) (3,4) (4,4) (4,5) (5,5).
- `BAD` = [0,3,0,1,1,0]: (0,0) (1,0) (1,3) (2,3) (3,3) (3,4) (4,4) (4,5) (5,5). Tall column x = 1.
- `LIFT` = [0,1,3,1,0,0]: (0,0) (1,0) (1,1) (2,1) (2,4) (3,4) (3,5) (5,5). Tall column x = 2, rows 1 to 4.
  `SHORT` = [0,1,0,1,0,0], ending at (5,2): (0,0) (1,0) (1,1) (2,1) (3,1) (3,2) (5,2).
Colours: legal path and singles green, doubles violet, tall column red, empty columns grey.
Any walker moves dot to dot, right or up only.

## Never show early
- 126 (as a result), 6, 60, 60: not before their own line in `sol1-*`. The unmarked choice row may show 126 from `question` on. No green choice mark before `sol1-two` L5.
- Until `sol2-count` L4 the subtraction row reads "252 − bad = ?".
- Variant: 70, 25, 45 only in `variant-sol`, each on its own line.
- Pause cards show no path, counts or column marks.
- No column highlight before `asked` L2; the six-box row not before `sol1-code` L2.

## Scenes (L1 = first line)
**intro**: figure from frame 0, `BAD` already drawn in grey. L1 big "252?". L2 252 is struck red; the climb (1,0)→(1,3) turns red. No other numbers.

**question**: figure left, no path. Card right with the full prompt from L1, choice row A–E below it.
L1 (0,0) and (5,5) pulse. L2 "→ 1 unit", "↑ 1 unit". L3 rule marked in the card. L4 "How many" marked.

**asked**: L1 small name moment, no wordmark. L2 `BAD` appears, column x = 1 tinted red, "3 ups ✕"; beside it "0, 1 or 2 ups ✓". L3 path fades; the six vertical lines light one by one with the spoken numbers, then "6 columns" (x = 5 gets an extra pulse: it is easy to miss).

**try1**: `<Countdown seconds={5}>`, plain figure, question and choices visible.

**sol1-code**: L1 `GOOD` draws itself. L2 the six empty boxes appear. L3 boxes fill 1, 0, 2, 1, 1, 0 on the words, each climb lighting up. L4 a walker replays the path from the boxes. L5 right panel: "□+□+□+□+□+□ = 5" and "each □ is 0, 1 or 2".

**sol1-none**: L1 panel "How many 2s?" with three empty case rows: "no doubles", "one double", "two doubles". L2 boxes 1,1,1,0,1,1. L3 the 0 slides through all six boxes (one row, not six copies); row 1 "= 6".

**sol1-one**: L1 a violet 2 slides through the six boxes, "6 choices", ends at x = 0. L2 boxes 2,1,0,1,1,0; "3 singles, 2 empty". L3 the two empty boxes pulse; "(5 × 4) ÷ 2 = 10". Also show why ÷ 2: "x = 2 then 5" and "x = 5 then 2" joined by "same". L4 row 2 "6 × 10 = 60".

**sol1-two**: L1 two violet 2s, boxes 2,_,2,_,_,_ ; "(6 × 5) ÷ 2 = 15". L2 the single 1 slides through the four open boxes, ends 2,0,2,0,1,0; "4 choices". L3 row 3 "15 × 4 = 60". L4 "2 + 2 + 2 = 6 > 5 ✕". L5 "6 + 60 + 60 = 126", `Answer` badge "A · 126", chime at line end (the strong beat).

**sol2-all**: L1 "all paths − bad paths". L2 ten step slots, five of them turned to ↑ (the steps of `BAD`: → ↑ ↑ ↑ → → ↑ → ↑ →). L3 "\binom{10}{5} = \dfrac{10·9·8·7·6}{5·4·3·2·1} = 252"; then "252 − bad = ?".

**sol2-once**: L1 `BAD`, x = 1 column red, "3 or more ups". L2 "3 + 3 = 6 > 5 ✕" with two empty tall blocks that do not fit. L3 "exactly 1 tall column".

**sol2-lift**: L1 `LIFT` drawn; ups (2,1)→(2,4) are red, lift out to the side, and the part from (2,4) on slides down 3 so it joins at (2,1). L2 `SHORT` stands, ending at (5,2); "5 → and 2 ↑". L3 the three red ups drop back at x = 2, upper part slides back up; then lift again and drop at x = 4 to show another column: this gives [0,1,0,1,3,0], also a full path to (5,5). Slide only as a cut-and-rejoin (piece detached, translucent), never as a path with a gap called a path. L4 "bad path = column + short path".
Side note for the reviewer: if the short path already climbs at the chosen column, that column just has 4 or 5 ups. The match stays one to one.

**sol2-count**: L1 seven slots, two of them ↑: "→ ↑ → → ↑ → →" (= `SHORT`). L2 "(7 × 6) ÷ 2 = 21". L3 "6 × 21 = 126 bad paths" in red. L4 "252 − 126 = 126", good one in green, chime at line end; tick next to the parked Solution 1 total. L5 two small cards: "cases: see every type" / "subtract: rule breaks only once".

**traps**: red cards, one per choice, mini figure beside them.
L1 E "252 = all paths, no rule" (with `BAD`). L2 D "252 − 6 = 246". L3 same card adds "each column: 21 bad paths". L4 C "\binom{10}{4} = 210", "5 ups, not 4". L5 B "252 − 126 → 136 ✕", column subtraction with the tens digit: 5 − 2 = 3 crossed out, 4 − 2 = 2 written next to it.
Only E's story comes from the bank; word C, D and B on screen as "what you'd get if…".

**variant**: NEW figure, dots 0–4, five columns. Card with the full variant question: "A path goes from (0,0) to (4,4), each step 1 right or 1 up. It never makes more than 2 up steps at the same x-value. How many such paths are there?" L1 ends pulse. L2 rule marked.
**try2**: `<Countdown seconds={5}>`, variant figure and card visible.
**variant-sol**: L1 "\binom{8}{4} = 70". L2 five columns light ("5 columns"); path [0,3,0,1,0] with x = 1 red, lift to [0,0,0,1,0] ending at (4,1); "1 ↑ and 4 →". L3 five slots, the ↑ slides through them, "5 places"; then "5 × 5 = 25". L4 "70 − 25 = 45", chime at line end.

**recap**: L1 main figure with `BAD`; "all − rule breakers", "252 − 126 = 126". L2 "check: 6 + 60 + 60 = 126". L3 `<SignOff text="You have got this!">`.

## Thumb (`ThumbFrame`, 1280×720)
Chip "AMC 10 Practice". Hook, two lines at 96 px: "Not" / "252!" with 252 in red. Figure big on the right: 0–5 dot grid with `BAD`, its climb at x = 1 thick red with a ✕. No axis numbers, no counts.

## Title + thumb pairs considered
1. "Never 3 Ups in One Column: Grid Paths | AMC 10 Counting" + "Not 252!" (chosen: the rule is the puzzle and can be pictured; the thumb adds the trap with no shared words)
2. "Only 2 Steps Up at a Time | AMC 10 Grid Paths" + "Not 252!" (runner-up: drops the column idea, which is what the viewer sees in the figure)
3. "Think It's 252 Paths? | AMC 10 Counting" + "Too Tall!" (hides the rule)
4. "Climb to (5,5), but Not Too Fast | AMC 10 Counting" + "3 Ups? Nope!" (no search word for paths)
5. "Count the Paths, Drop the Rule Breakers | AMC 10" + "Which Ones Break?" (gives away the method)
