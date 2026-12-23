# Review: 2026-12-21-plus-reverse-99 (independent, Opus)

Verdict: **FIXES 2 MUST + 5 NICE**. The math is correct.

Checked: I re-solved it without looking: the sum is 1001(outer) + 110(middle) = 11 × (91·outer + 10·middle), so 99 divides it
exactly when 9 divides the digit total, i.e. when 9 divides the number. There are 1000 four-digit multiples of 9, minus the 100
that end in 0, giving **900**. The variant gives 3000 − 300 = **2700**. `verify.py` passes. Every trap is true as spoken:
1000 (zero-enders not dropped), 800 (the same 100 dropped twice), 890 (the 10 palindromes 1881…9009 and 9999), and
999 = (9999 − 1008) ÷ 9. The sign-off claim (any 4-digit year plus its flip is a multiple of 11) is in verify.py.
Packaging: intro 7.7 s. The question card and choices are up at 7.7 s. Title 59 chars, hook first, ends
"| AMC 8 Number Theory", no answer. Description has the chapters (shortest is the recap, 21.8 s) and "(Level 5 of 5)".
pinned_comment is present, meta.json is valid JSON, duration 5:47.
No leak: 900 / ✓ only appear on sol1-count L6 (fill at lineEnd, then 3.1 s on screen). 2700 only appears on variant-answer L6 (3.8 s).
Before the pause nothing shows 9 as a divisor, 11, 1001 or 110. No figure, so there is no off-scale issue.
Stills: the "missing last word" in the end-of-line stills (sol1-count L0 "9", L2 "90", recap L0 "11", variant-answer L1 "3", traps L4 "÷ 9 = 999")
is only the 0.93 sampling point. Each one appears on its word.
Thumb: reads well at 320×180. No answer, no 9/11 hints.

## Fix list

1. **MUST: thumb hook too close to another video in the batch.** "Which Ones Work?" follows the same pattern as
   `2026-12-21-two-picks-square`'s "Which Pairs Work?" (hooks.txt). "Ones" also echoes "ones digit". Change the `Thumb` hook to
   **"How Many Pass?"**. It shares no key word with the title, has no answer and no 9/11, and keeps the red last word ("Pass?").
   Update hooks.txt to match.

2. **MUST: wording copied from near-twin `2026-11-29-reverse-sum-8778`.**
   - variant L1 matches 8778's line at 0.95 ("Your turn! Same rules: a four-digit number, ones digit not zero, plus its reverse.").
     New line: **"Your turn! Again a four-digit number, ones digit not zero, added to its reverse."**
     Keep the same visual. Re-voice the line and re-check name_check/words.
   - sol1-eleven L1 matches 8778's "The sum is one thousand one times the outer total, plus one hundred ten times the inner total" at 0.81.
     New line: **"Add up the weights: one thousand one outer sums, plus one hundred ten middle sums."**
     Caption map: "Add up the weights: 1001 × (outer sum) + 110 × (middle sum)." Re-key `w(1, …)` anchors in `Eleven` ('one' / 'hundred ten').

3. **NICE: sol2 L2 arrows read as one double-headed arrow.** The red arrow is drawn tip-to-tail back along the same line
   (y 706) on top of the green one, so the "+1 over / 1 under, then cancel" idea is lost. Draw the red line 26 px lower
   (y1 = y2 = 732, from x 620+170 back to 620), keep both visible, and leave the "−" label up through "cancel!" (drop `end={sumAt}`).
   Then on "cancel" pop a small "0" chip on the tick (620, 640). "0" is said in the next line, so you could also use just the tick glow.

4. **NICE: traps L4 KaTeX gaps.** `( 9999  −1008)` has a wide blank where the 9999 slot is reserved (`190` width),
   and it stays on screen. Render the whole row as one `Tex` `(9999 - 1008) \div 9 = 999` and reveal each part by
   `\textcolor` opacity per word (or keep Seq but drop the reserved width and put 9999 first). Optional: add a small grey word tag under 1008,
   "first 4-digit multiple of 9" (no new number), so the kid knows where 1008 comes from.

5. **NICE: traps L2 (800) struck row reads "1000 − 100 = 800".** Once the second "− 100" is struck, the line left on screen
   is a false equation. Keep the row unstruck, circle the second "− 100" in red, and point the existing "same 100 numbers" tag at it with an arrow.

6. **NICE: sol1-pairs L2–L3 bracket paths cross.** The two green connector paths (number[0]→reverse[3] and
   number[3]→reverse[0]) overlap at y ≈ 265–283 and their verticals cross, which looks tangled. Route the second trip
   below the reverse row instead (number[3] down the right side → under the reverse tiles at y = PBY + TH + 60 → up into reverse[0]),
   or fade the first bracket to 40 % when the second draws.

7. **NICE: thumb "÷ 99" badge sits 15 px from the bottom edge** (1280×720). Move the badge and figure up ~30 px, or shrink the
   badge to 0.9, so YouTube's duration stamp (bottom-right) doesn't cover it.

## Fixed
1. done: Thumb hook now "How Many / Pass?" (red "Pass?"); hooks.txt corrected row appended.
2. done: variant L0 and sol1-eleven L1 reworded and re-voiced (check + name_check pass, words.json rebuilt); Eleven/Variant anchors re-keyed; meta chapters re-copied.
3. done: sol2 L2 red arrow drawn on its own line below the green one, "-" stays through "cancel!", tick glows on "cancel" (no 0 chip); group moved up 30 px, "cancel!" at 48 px.
4. done: traps L4 row without the reserved 190 px gap (grey 1008 tag skipped, optional).
5. done: traps L2 row unstruck, second "- 100" circled in red, "same 100 numbers" tag points at it.
6. done: sol1-pairs first bracket fades to 40% when the second draws.
7. done: thumb badge scaled 0.9 and figure moved up 30 px.
