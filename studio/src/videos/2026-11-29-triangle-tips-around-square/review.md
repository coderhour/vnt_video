# Review: 2026-11-29-triangle-tips-around-square (independent, SKILL §8)

Verdict: **FIXES 2 MUST + 5 NICE**. The math is correct.

## Checks that passed
- **Math**: I solved it without looking first. At the top-right pivot the triangle's free side sits at 120° (screen angle) and has to reach the square's right side at −90°. That open space is 360 − 90 − 60 = 210° clockwise, the same at all 4 corners, so the total is 840° (C). verify.py OK. Solution 2 also works: 4 flat tips × 120 = 480, plus the exterior turns 4 × 90 = 360, gives 840. Variant: 360 − 120 − 90 = 150, × 6 = 900. Its check (6 × 90 + 360 = 900) is also right. Every trap story is true as spoken: 480 = 4 × (180 − 60); 1080 = 4 × (360 − 90); 1200 = 4 × (360 − 60); 600 = 4 × (360 − 90 − 120), worded as "what you'd get". "2 full spins + 120" = 840 is right, and the painted arrow does end pointing down-right.
- **No leaks**: before the pause there are no angle numbers apart from 360°. The Total chip steps 210 → 420 → 630 → "?" → 840, and 840 appears only on "eight hundred forty". I rendered mid-line frames of every roll: sol1-corner swing (f 2835/2860/2885), sol1-total tips 2 and 4 (f 3620/3712/3725), the question demo tip (f 600/620) and the variant lap (f 8800). None has a live degree counter. The wedges just follow the triangle, and every tip snaps flat. Variant: "6 × 150°" has no "=" before the pause line, and 900 first shows on L4.
- **Packaging**: the intro is 5.8 s. The question card and choices are up at 5.8 s. The hook (person + question) leaks nothing and differs from every hook in hooks.txt. The title is exactly 60 characters, leads with the hook, ends "| AMC 8 Geometry" and holds no answer. The thumb hook "How Many Degrees?" shares no key word with the title, reads at phone size and holds no answer. Chapters are at 0:00 / 1:05 / 2:16 / 3:06 / 4:03 / 4:24 / 5:11, all ≥ 10 s. "(Level 5 of 5)" and the pinned comment are present. The video runs 5:34.
- **Visual**: every caption fits in 2 lines. Nothing sits below y ≈ 860. Labels and maths are ≥ 48 px, with no overlaps or clipping.
- **Same-batch overlap**: coin-racetrack-lap ("bonus turn" for going around) and toy-car-wheels ("the bends add up to one full turn") share the "one extra full turn per lap" idea with Solution 2 and the recap. The problems, hooks and titles are distinct, so this is fine. When publishing, space these three apart, and maybe link them in the descriptions or pinned comments as a "rolling around" trio.

## Fix list

1. **MUST: question card drops facts from the bank prompt** (`QCard`, used in the question and try1 scenes). The card leaves out "with one side on the square's top side". It also shortens "until one of its sides lies flat on the next side of the square" to "until one side lies flat on the next side", which is ambiguous: next side of what? (The build brief asked for the prompt word for word.) Fix: the card text becomes
   "An equilateral triangle and a square have the same side length. The triangle sits on top of the square, with one side on the square's top side. It rolls clockwise around the outside of the square, each time turning about a corner of the square until one of its sides lies flat on the next side of the square. Through how many degrees has the triangle turned when it first gets back to the top side?"
   Keep the same `Mark` spans. That makes 1 more line at 48 px, so the card bottom goes from about 632 to about 700. Move `ChoiceRow` y from 730 to 750 in `Question` and `Pause`; the row bottom then lands at about 820, still under 860. Re-check that the right edge of the question card stays inside 1880.

2. **MUST: variant-answer L1 skips the "÷ 6" step.** The line goes "four times one hundred eighty is seven hundred twenty, so each corner is one hundred twenty". The 720 → 120 step has no "where from". New line:
   "Split a hexagon into four triangles: four times one hundred eighty is seven hundred twenty. Six equal corners share it, so each is one hundred twenty."
   The caption is about 100 characters, 2 lines; check it after TTS, and if it wraps to 3 lines, split it at "Six equal corners…" into its own line. On screen, change the second EqSplit to `720° ÷ 6 = 120°` (parts: `720^\circ` on "seven hundred twenty", `\div 6` on "six equal", `=\,120^\circ` on "one hundred twenty") and keep "each corner". Also start the six corner "120°" `Lab`s on "six equal" so all six are up before the line ends. At the line-end still, only the 3 right-hand labels had popped in.

3. **NICE: the try1 pause card has no figure.** The bank prompt has no figure and the text says everything, so this is not a MUST. A kid pausing still benefits from the picture, though. Add a small `FigT` (no arrow arc) in the free top-right area above the countdown, e.g. `cam = { s: 0.45, tx: 1600, ty: 235, ox: 960, oy: 425 }`. That puts the apex at about y 143 and the square bottom at about y 327, x about 1550–1650. Check it clears the "Pause & try it!" label (about y 345). If it doesn't, drop the countdown's `y` by about 40.

4. **NICE: the question figure is tiny** (`CAM_Q` s = 0.55, so the square is about 120 px) next to a 1280-px card, through question / asked / try1. Raise it to `CAM_Q = { s: 0.8, tx: 300, ty: 540, ox: 960, oy: 520 }`. The square is then 176 px, apex at about y 300, bottom about 628. In the demo tip the right-side apex lands at x ≈ 540, which still clears the card at x = 600. The `Pivots` dots in `asked` follow the cam automatically.

5. **NICE: the question-scene demo tip rolls back counter-clockwise** (`prog = te(..) - te(..)` around frame `r0`). A kid can read the backward roll as the triangle rolling the other way. Instead, fade the tipped triangle out and fade it back in on top: hold prog = 1, then cross-fade to prog = 0 over about 12 frames.

6. **NICE: recap L2 is ambiguous**: "Then add up the swings. Going once around the outside of a polygon adds one extra full turn." It sounds like a full turn gets added on top of the swings, which would give 1200. New line: "Then add up the swings. Compared with a flat floor, one lap around a polygon adds one extra full turn." On screen, change the chip "once around the outside =" to "a lap vs. a flat floor:".

7. **NICE: sol2 L7 "when to pick it" just repeats the setup.** New line: "When would you pick this one? When the shape goes all the way around: count flat tips, then add one full turn." The on-screen chip "flat tips + one full turn" already matches this.

## Fixed
1. done: QCard has the full bank prompt (+1 line); ChoiceRow y 750 in Question and Pause; right edge inside 1880.
2. done: variant-answer L1 reworded ("Six equal corners share it, so each is one hundred twenty"); on screen `720° ÷ 6 = 120°`; all six corner labels start on "six equal".
3. done: try1 pause card has a small FigT (s 0.45, top right) above the countdown; clears the "Pause & try it!" label.
4. done: CAM_Q = s 0.8.
5. done: demo tip cross-fades back (triOp) instead of rolling backwards.
6. done: recap L2 reworded; chip "a lap vs. a flat floor:".
7. done: sol2 L7 reworded and split in two lines (a 3-line caption otherwise): "When would you pick this one?" / "When the shape goes all the way around: ...". Voice check clean, words.json rebuilt, duration 5:38, chapters re-copied (meta description).
