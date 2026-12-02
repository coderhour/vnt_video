# Review: 2026-12-01-three-gears-marks-home

Verdict: **FIXES 2 MUST + 7 NICE**. No math error. I re-solved it without looking at the script: lcm(10, 14, 21) = 210 teeth,
210 / 10 = 21 turns of A, 21 × 2 s = 42 s. The variant: lcm(6, 15, 10) = 30, 30 / 6 = 5 turns, 5 × 4 s = 20 s, with B at 2 turns and C at 3.
`verify.py` prints `OK: answer 42 (index 2), variant 20`. Every trap is true as spoken: 21 is turns, not seconds. 420 is
10 × 42. At 30 s there are 150 teeth, and 150/14 = 10 5/7, so B's mark is 5/7 of a turn past home. At 60 s there are 300 teeth,
which is not a multiple of 14 or of 21.
Nothing leaks: 42 first shows at sol1-time L3 (the chip ✓ comes with it), and 20 first shows at variant-answer L4. The figure
has no lengths, so there is no off-scale risk. The packaging passes. The card and the choice chips are up at 7.4 s. The intro
is 7.4 s. The hook is a surprise claim, true, and different from every row in hooks.txt. The title is 56 chars, has no answer
and shares no word with the thumb hook "All Marks Home?". The chapters are each ≥ 10 s and match the timeline. The
description ends with "(Level 5 of 5)". The pinned comment is present. The length is 5:43.

## Fixes

1. **MUST — sol2 L4 (narration, false as spoken + no "where from").** The line says "Gear C first comes home at 210 teeth." That is
   false: C is first home after 21 teeth. Solution 1 just said C is home at any multiple of 21. The line also gives no
   reason for 210 inside Solution 2. Replace it with:
   `"Gear C needs a multiple of twenty-one. Counting by tens, the first one is two hundred ten. That's twenty-one turns of A."`
   Change the screen to match: replace the `210 = 10 × 21` row with `210 = 21 × 10` (or `\dfrac{210}{10} = 21`). Keep the chip
   "C home at 21 turns of A". Show 210 on "two hundred ten" and 21 on "twenty-one turns". Then re-voice this one line
   (tts.py) and re-check the timing of sol2 L5–L6.

2. **MUST — sol1-multiple L5 and variant-answer L2 ("Each prime once").** The kid will remember this as a rule, and it is
   false in general (for 4 and 6, "each prime once" gives 6, but the LCM is 12). Replace the lines with:
   - sol1-multiple L5: `"Seven shows up twice, but one seven is enough here. So we need two times three times five times seven."`
   - variant-answer L2: `"No prime repeats inside a number here, so take each prime once: two times three times five, thirty teeth."`
   Keep the visuals. Re-voice both lines.

3. **NICE — sol1-teeth L3, the "C: n teeth" counter.** It still reads "C: 9 teeth" near the end of the line, while A and B
   show 10, which works against "the same count". Run `c3` from `wd(scene, 2, 'c')` to `wd(scene, 2, 'every') + 6` (it counts while
   "…on to gear C" is spoken), so it already reads 10 during "Every gear sees the same number".

4. **NICE — sol2 L2, the turns ticker out of sync.** At "…up to 70" the header still shows "turns of A: 6" while 70 is already
   on screen. Step the "turns of A" counter together with each teeth value: 7 must appear the same frame as 70.

5. **NICE — sol1-time L4, missing unit.** "210/21 = 10" shows without "turns of C" until L5, but L4 says "ten turns". Show
   `\text{turns of C}` on the word "ten" in L4, the way "15 turns of B" already works.

6. **NICE — asked, the headline wraps.** "home = a whole number of turns" breaks with "turns" alone on line 2. Change the `Label` at
   (1380, 250) to `w={1000}` and `size={60}`, or set the text to "home = whole turns".

7. **NICE — sol1-teeth L1–L2, gear C clipped.** At the 1.15× zoom, C runs off the right edge (x > 1920), and its mark is cut. Either
   cap the zoom at 1.0 (px ≈ 1180) so C stays in frame, or fade C to 0.3 opacity during the zoom so the crop looks deliberate.

8. **NICE — Thumb, figure too small, marks overlap.** The gears fill only the top half of the right side, the bottom ~40% is
   empty, and A's and B's red marks meet at the contact point as one red blob. Enlarge the SVG to `width={1120} height={580}`
   (centered vertically with the hook), and rotate A so its mark points up-left (for example `a={0.4}`) so that no two marks touch.
   Keep the marks off home.

9. **NICE — sol1-time L1, KaTeX spacing.** "210 teeth  ÷10 teeth per turn" has a double gap before ÷ and none after it.
   Use `210\text{ teeth} \div 10\text{ teeth per turn}`.

## Fixed
1. done: sol2 L4 re-voiced ("needs a multiple of twenty-one ... first one is two hundred ten"), row now `210 = 21 x 10`, chip kept.
2. done: sol1-multiple L5 and variant-answer L2 re-voiced (no "each prime once" rule claim); cues re-keyed (seven #2, 'enough').
3. done: C counter now runs from "C" to "every"+6.
4. done: "turns of A" ticker steps on the same word as 10/20/30/70.
5. done: "turns of C" shows with "ten" in L4 ('= 10' moved to the right "ten").
6. done: headline now "home = whole turns" (w 900, 64 px).
7. done: zoom capped at 1.0 (px 1180), C stays in frame.
8. done: thumb figure 860x440, A mark rotated (a=0.875), marks no longer touch (1120 wide was clipped by the frame).
9. done: KaTeX spacing fixed.
