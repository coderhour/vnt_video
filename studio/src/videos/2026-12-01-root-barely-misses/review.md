# Review: 2026-12-01-root-barely-misses

Verdict: **FIXES 1 MUST + 7 NICE**. The math is correct.

## What I checked (passes)
- **Math.** I solved it blind. For n = k² ± 1 the gap is 1 / (k + √(k² ± 1)), so it is under 1/100 only when that sum is over 100.
  k = 49: 49 + √2402 ≈ 98.01 (miss). k = 50, below: 50 + √2499 ≈ 99.99 (miss). k = 50, above: 50 + √2501 ≈ 100.01 (hit), so the answer is
  **2501**. The variant (1/20): 10 + √99 ≈ 19.95 (miss) and 10 + √101 ≈ 20.05 (hit), so the answer is **101**. `verify.py` OK.
  Every step of the window argument holds: (k ± 1/100)² = k² ± k/50 + 1/10000, and k < 50 gives k/50 + crumb < 1. Each trap story is true as spoken:
  2402 misses by about 1/98, and 2499 misses the cutoff by about 1.0 × 10⁻⁶ ("about one millionth"). The recap rule is exactly true for k² ± 1.
- **Leaks.** No 50, 2501 highlight, window edge or sum appears before the pause. 2501 first shows as the big card at the end of sol1-fifty L7,
  where the chime also sits. The variant card has no choices, and 101, 99, 20 and 10 first show in variant-answer. The intro figure has no labels, so it can't be used as a ruler.
- **Packaging.** The intro runs 6.9 s. The question card and A–E row are fully in at about 7.1 s. Total length 5:52. Every chapter is at least 21 s.
  The title has 55 characters, starts with the hook, ends "| AMC 8 Square Roots" and doesn't give the answer. The thumb hook "Off by a Hair?" shares no word with the title. The description
  follows §7 and has "(Level 5 of 5)". The pinned comment is there. The hook is worded differently from the rows in hooks.txt, and no other row in hooks.txt uses the name Amina.
- **Near-twin (root-past-a-million).** The visuals differ: that video uses growing-square strips and a 5 & 3 example, this one uses a number-line window,
  zoom insets and gap/sum bars. No scene is copied. The shared ideas (gap × sum, recap formula) come from the math, and the wording is different.
- **Captions and type.** Every caption fits on 2 lines or fewer. Every maths size is 48 px or more (the grey crumb tag is 48 px by design). Nothing on the stage sits below y ≈ 860.

## Fixes
1. **MUST, Thumb (`Thumb` in Composition.tsx).** On the small number line the dot sits at left 306, about half a tick-spacing past the
   circled tick at x 230 and outside the amber ring. That reads as "far off", which undercuts the "Off by a Hair?" hook, and the ring circles
   the tick instead of the dot. Fix: move the dot to `left: 238, top: 491` (center ≈ 252, 505: on the line, just right of the tick, inside
   the ring of radius 36).
2. **NICE, Thumb.** The `\sqrt{n}` overline runs into the lens ring at top right. Move the `\sqrt{n}` div to `left: 470, top: 0`, beside and above
   the lens, keeping it violet at 96 px.
3. **NICE, intro (`Fig` tags).** The "?" (top 150, 72 px) sits on the magnifier's top rim (lens top = 160). Move it inside the lens, above
   the dot: `top: 190`.
4. **NICE, sol1-window L3–L6.** The two "square both edges" arrows start at y0 = 410 and touch the "100" denominators of the
   `k ± 1/100` labels (label bottom ≈ 415). Use `y0={440}` for both `Arrow`s.
5. **NICE, sol1-fifty L4–L6 zoom insets.**
   (a) The right inset's "inside" chip (center x 1160) almost touches the green `50^2 + 1` label at x 1380. Move the chip to `x={1110}`.
   (b) In both insets the green edge tick (y 640, h 110, top ≈ 585) goes into the "10000" denominator of the label above
   (top 470). Move both labels to `y={450}`, or set the edge ticks to `h={90}`.
6. **NICE, traps-near.** The rows are stacked tight. In the B card the "gap ≈ 1/98" numerator touches the row above, and "a hair more" touches the "100" denominator.
   The cards run to y 830, so spread the rows. B card: rows at y 305 / 420 / 590, "a hair more" label at 755. C card: rows at 305 / 410 / 510,
   "misses by about" row at 690.
7. **NICE, sol2-product L3 (kid jump).** "Difference times sum gives 2402 minus 49 squared" uses (a − b)(a + b) = a² − b² without
   showing it. The near-twin spent two lines on it. Without changing the voice, add a small grey tag at `wf(scene, 2, 'difference times sum')`,
   x 1320, y 640 (below "gap × sum = 1", above the y 715 row's right end): `(a-b)(a+b) = a^2 - b^2` at 48 px, colour MUT.
8. **NICE, intro hook wording.** "Amina's square root" reads as if a person had a square root. If the intro is re-voiced anyway, use
   "Amina's number has a root that barely misses a whole number. Guess the smallest!" (14 words, still makes no size claim and names no method) and change the
   hooks.txt row to match. If the line stays as it is, the figure label "Amina's root" is fine.

## Fixed
1. Thumb dot: done (left 238, top 491).
2. Thumb sqrt(n): done (moved to left 505, top -6, clear of the lens).
3. Intro "?": done (top 190, inside lens).
4. sol1-window arrows: done (y0=440).
5. sol1-fifty insets: done (chip x=1110, both labels y=450).
6. traps-near: done (B rows 305/420/590, label 755; C rows 305/410/510, "misses by about" at 655 because 690 pushed the denominator out of the card).
7. sol2-product kid-jump tag: done ((a-b)(a+b)=a^2-b^2, 48 px MUT, x 1285, y 640, keyed to 'difference times sum').
8. Hook wording: skipped (no re-voice needed; the figure label "Amina's root" stays).
