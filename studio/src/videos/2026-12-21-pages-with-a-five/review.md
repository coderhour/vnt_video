# Review: 2026-12-21-pages-with-a-five (independent, Opus)

Verdict: **FIXES: 3 MUST + 9 NICE**. The math is correct.

## What I checked
- **Math:** I re-solved it blind. Pages 1–99 use 189 digits. 180 digits are left, which is 60 three-digit pages, so the book ends at page 159. Ones list 16, tens list 20, overlap {55, 155}, so 34 (C). The complement gives 80 + 45 = 125 pages with no 5, and 159 − 125 = 34. The variant: 402 − 189 = 213, 213 / 3 = 71, so the book ends at page 170, and 17 + 20 − 2 = 35. `verify.py` passes. Every trap story is true as spoken: A = ones digit only; B = 16−2 + 20−2 = 32, worded "what you'd get if"; D = 36, and 36 really is the number of 5s printed; E is above the 36 upper bound.
- **No leaks:** the tape before the pause is one solid bar with no split. Nothing shows 159, 34, a ✓ or a green C before sol1-lists L8. The variant cards show no choices and no 170/35.
- **Packaging:** the intro is 5.8 s. The question card and all 5 chips are up at 5.8 s. Total length 5:20. The chapters match the timeline: 0:00 / 0:51 / 1:32 / 2:25 / 3:25 / 4:03 / 5:06, and every chapter is at least 10 s (Recap 13.9 s). The title is 50 chars, puts the hook first, ends "| AMC 8 Counting" and has no answer. The description has "(Level 5 of 5)". The pinned_comment is there. meta.json is valid, with `"mp4": "pending"`. The hook names no method and rules out no choice. Its wording ("How fast…") and the name Trent are unique in hooks.txt.
- **Results stay on screen at least 2 s:** 80 (2.4 s), "07 = page 7" (2.3 s) and 35 (2.4 s) are the tightest, and all pass.
- **Grid numbers at 20–22 px:** these are fine as texture. Every number the voice uses is also in the caption and, except for item 5, in a 48 px or larger label.
- **Near-twins:** the visuals are distinct. The digit tape replaces page-digits' group table. There are no gauges or block bars (printer-runs-out), and no slot/choice-box visual (complementary-counting). The only overlap is in wording, in items 9 and 12.

## Fix list

1. **MUST: sol1-lists L2–L3, the place-value "5" token.** The token hops ones → tens during L1 (`tokT1 = w(0,'ones')`, `tokT2 = w(0,'tens')`) and stays in the **tens** slot. So while the voice says "First list: a five in the ones place… sixteen pages", the chip shows the 5 in the tens place.
   - Fix: make the token's slot follow the list being built. It hops ones → tens in L1 as now, then returns to the ones slot at `at(scene, 1)` (L2, "First list"), then hops to tens again at `w(3, 'tens place')` (L4, "Second list").
   - Example: `hop = ease(f, tokT2, 12) * (1 - ease(f, at(scene,1), 12)) + ease(f, w(3,'tens place'), 12)`, clamped to 0..1.

2. **MUST: sol1-lists L6, the arrows from "counted twice?" point at 56 and 156, not 55 and 155.** The tip `x2 = gcx(p) + 40` is 40 px right of the cell centre with cells 52 px wide, so the arrowheads land on cells 56 and 156 and cover the "156" text (checked at frame 4000, full size).
   - Fix: `x2={gcx(55) + 28}` and `x2={gcx(155) + 28}`, so each arrow stops at the cell's right edge.

3. **MUST: traps L2–L5, the "×2" tags.** They sit left of the grid at the row-label position (`Tag right={240}` at the rows of 55 and 155), next to the fully violet 50s and 150s rows. They read as "this whole row is counted twice", which would be 20 extra, not 2.
   - Fix: change the text to `55 ×2` and `155 ×2` (same Tag, same position, 48 px), so each tag names its cell.
   - Optional: add a short amber arrow from each tag to its striped cell.

4. **NICE: sol1-lists L3, the "+10" chip.** At x 1600 it sits right after "ones digit 5: 16 pages" and reads as "16 pages + 10".
   - Fix: change the text to `steps of 10`.
   - Or move the chip next to the green column (e.g. above it at y ≈ 120, x ≈ gcx(5)).

5. **NICE: sol1-lists L6 and variant-answer L5.** "Fifty-five and one hundred fifty-five" and "forty-four and one hundred forty-four" appear on screen only as 22 px grid cells.
   - Fix: change the chip texts to `55, 155: counted twice?` (sol1-lists) and `44, 144: on both lists` (variant-answer). Keep size 52, and check that the sol1-lists chip still ends before x ≈ 1880.

6. **NICE: variant-answer L5.** The row `17 + 20 = 37` shows 37, but the voice never says it ("Seventeen plus twenty, minus two, gives…").
   - Fix: reword the line to "Forty-four and one hundred forty-four are on both lists. Seventeen plus twenty is thirty-seven, minus two gives…".
   - Caption: "44 and 144 are on both lists. 17 plus 20 is 37, minus 2 gives…" fits 2 lines.
   - Point the `37` part at `w(4, 'thirty seven')`.

7. **NICE: variant-answer L2, the off-by-one "where from".** "Seventy-one pages, so the book ends at page one hundred seventy" skips why the last page is 170 and not 171.
   - Fix: "Two hundred thirteen divided by three is seventy-one pages, from one hundred up to one hundred seventy."
   - Keep the `100 … 170` row; point its `170` part at the new "one hundred seventy".

8. **NICE: variant-answer L6, the chime timing.** The line is only 28 frames, so `lineEnd` gives `from + 14`, and the chime fires in the middle of "Thirty-five".
   - Fix: `<Chime start={at(scene, 5) + 26} />` (just after the word), or `lineEnd = from + frames - 2` for this line.

9. **NICE: near-twin wording, sol1-last L2–L3.** These lines are almost word for word `2026-10-30-page-digits` groups L2–L3 ("Pages one to nine… one digit each. That's nine digits." / "Pages ten to ninety-nine are ninety pages… two digits each… one hundred eighty digits").
   - Fix: keep the budget voice.
     - L2: "Spend the budget: pages one to nine cost one digit apiece. Nine digits spent."
     - L3: "Pages ten to ninety-nine: ninety pages at two digits apiece. One hundred eighty spent."
   - Keep the same on-screen rows; point the parts at the new words.

10. **NICE: Thumb.** The hook "Hunt the **Fives**" restates the title's "Show a **5**", and the amber pill "**369 digits**" repeats the title's opening words "369 Digits".
    - Fix: change the pill text to `last page = ?`, the same size.
    - Optional: change the hook to something without "five", e.g. "Where Are They?" with the green 5s on the tiles carrying the idea.
    - At phone size it is readable and shows no answer.

11. **NICE: sol1-last L1, the budget "purse" icon.** At 90 px it reads as a yellow bell.
    - Fix: replace it with a coin stack (2–3 stacked ellipses).
    - Or drop it: the "369 digits" label already carries the budget idea.

12. **NICE: recap L2, the sign-off.** "Pick a book off your shelf and find its fives" echoes printer-runs-out's "Grab any book and watch how fast the ones pile up".
    - Fix: "Next time you count pages, spend the digits first. Catch you later!" (no "Vantee"; `SignOff text` unchanged).

## Fixed
1. done: token returns to ones at L2, tens again at "tens place" (L4).
2. done: arrow tips x2 = gcx(p) + 28.
3. done: tags now "55 ×2" / "155 ×2".
4. done: chip text "by 10s" (a longer text would overflow the right edge).
5. done: chips "55, 155: counted twice?" and "44, 144: on both lists".
6. done: line reworded (says thirty-seven); 37 row keyed to "thirty seven".
7. done: "...seventy-one pages, from one hundred up to one hundred seventy."
8. done: chime at at(scene, 5) + 26.
9. done: sol1-last L2/L3 reworded (budget voice).
10. done: Thumb pill "last page = ?"; hook left unchanged (optional).
11. done: purse icon removed.
12. done: recap sign-off reworded.
Meta chapters re-timed (1:34 / 2:27 / 3:27 / 4:04 / 5:10). Duration 5:25. verify.py passes, name_check clean, words.json rebuilt.
