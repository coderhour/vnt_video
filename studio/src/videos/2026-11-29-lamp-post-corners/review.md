# Review: 2026-11-29-lamp-post-corners (independent, SKILL §8)

Verdict: **FIXES 1 MUST + 6 NICE.** Math is clean.

## What I checked
- **Math, solved blind:** PA² + PC² = PB² + PD², so PD² = 4 + 81 − 36 = 49 and PD = 7 (choice 2). Such a point can exist,
  e.g. P = (√3, 1), w = √3 + √35, h = 1 + √46. Variant: PC² = 49 + 16 − 1 = 64, so PC = 8, and that point can exist too.
  Solution 2 also works: PB² − PA² = PC² − PD² = blue² − red² = 32.
  Every trap story holds as spoken: 4 + 81 + 36 = 121 = 11²; 2 + 9 − 6 = 5, and 25 + 36 = 61 ≠ 85; 6 + 9 − 2 = 13; 2 + 6 + 9 = 17; 13² = 169 > 85.
  `verify.py` passes ("all checks pass: PD = 7, variant PC = 8"), and every off-scale ruler reads the drawn PD nearest 5.
- **No answer leak:** nothing before try1 shows 4, 36, 81, colored paths or a ✓. The 7 chip turns green only on sol1-balance L6,
  and 49 appears only on L5. The variant scene and try2 show no 8, 64 or 65.
- **Packaging:** the intro lasts 6.6 s, and the question card with all choices is up at 6.6 s. The hook ("A ranger measured…") is
  a real-world setup that differs from the other hooks in hooks.txt and leaks nothing. The title is 55 characters, starts with the
  hook, ends "| AMC 8 Geometry" and has no answer. The thumb "Fourth Corner?" shares no key word with the title, reads at phone
  size and shows no answer. The description follows §7 and includes "(Level 5 of 5)". Chapters: 61 s, 104 s, 43 s, 62 s, 25 s,
  28 s and 20 s, all at least 10 s. The pinned comment is present. Length is 5:43.
- **Visual:** captions never go past 2 lines, no text overlaps another element, the stage stays above y ≈ 860, and all math is 48 px or larger.
- **sol1-balance L7 stretch:** I rendered 16 frames across the line (scene frames 1201–1431). The legs run BASE → tall → wide →
  post-top-right → BASE. They move smoothly with no jumps, the paths and right-angle marks follow the post, the "7 m" label fades
  out at the start, and the shape is back to BASE before the "pairs balance" badge lands. It works. See NICE 3–5 for polish.

## Fix list

1. **MUST — traps L6/L7, card "17" (TrapCard pos 3, second `CRow`, y=180):** the 17 card repeats the 13 card's row
   `13^2 = 169 > 85`. With 13 printed on the 17 card, a kid will think something got mixed up, and nothing on screen says why 17 is
   wrong. Replace that row with `T\`17 > 13\`` at `w(6, 'both are')`, then the label `even bigger` (Label, size 48, RED) at
   x=330, y=190, also at `w(6, 'both are')`. Keep the strike on the 17 badge. No re-voice is needed.

2. **NICE — traps L1, card "11":** EqSplit reserves the slots, so the red `36` shows alone in the middle of an empty row for
   about 5 s until L2 fills in "4 + 81 +". Bring the whole row in on L1: set the parts `4 +` and `81 +` to start at
   `w(0, 'thirty six')` as well (L1 already mentions corner B's 36; 4 and 81 have been on screen since sol1). Optional: the red
   strike at y=126 crosses the digits of a sum that is arithmetically true. Move the strike under the red `36` only
   (left ≈ 205, width ≈ 70), since the error is the sign of 36, not the arithmetic.

3. **NICE — sol1-balance L7 (stretch), D line:** the D line stays solid success-green (`solidAt` = sevenAt) through the whole
   stretch, while its length visibly changes. Green has meant "7 m" until now. In `Balance`, give the D line
   `solidAt: sevenAt` only while `f < L7`. For example, pass `lineColor={f >= L7 ? { A: VIO, C: VIO, B: '#d98305', D: '#d98305' } : {}}`
   with `D.solidAt` turned off from L7. The pairs then stay colored as pairs while the park stretches, which matches the recap's coloring.

4. **NICE — sol1-balance L7, `KEY[3]` = `{ w: 760, h: 560, px: 560, py: 120 }` is fine, but `KEY[2]` = `{ w: 960, h: 420, px: 140, py: 320 }`
   puts the post 100 units below the top fence. At s = 0.75, the lamp head (≈ 62 px above P) sits on the top fence and covers the
   short gold path and its right-angle mark (frames +94…+108). Change `KEY[2]` to `{ w: 960, h: 420, px: 140, py: 250 }`.

5. **NICE — sol1-balance L7, right panel:** every equation row ends at L7, and the "pairs balance" badge waits until
   `pairs − 10` (≈ 4.7 s into the line). For about 4.5 s the right side shows only the choice row while the voice says "Any rectangle,
   any spot inside". Start the badge `Win` at `wf(scene, 6, 'any rectangle')` instead of `pairs − 10`, and keep the letter recolor at `pairs`.

6. **NICE — sol2 L1–L2 (≈ 11 s):** the right panel is empty while the voice compares A and B. On L1 ("Compare the 2 bottom corners"),
   show the two rows from sol1-paths at x=RX, y=160 / 250: `2^2 = 4 = red^2 + green^2` and `6^2 = 36 = blue^2 + green^2`. On L2
   ("Both use the same green path"), pulse both `green^2` terms. Push the existing rows down by 180 px or swap them in place on L3
   (they currently start at y=160, and the last row at y=660 + 180 = 840 is too low). Simplest option: fade these two rows out at L3
   and keep the current layout from L3 on.

7. **NICE — sol1-balance L3 / sol2 L4, notation:** the rows `B^2 + D^2` and `C^2 - D^2 = …` square bare corner letters. That symbol
   is never said or defined, and the recap uses `PA^2 … PD^2`. Write them as `PB^2 + PD^2` and `PC^2 - PD^2 = …`, or as `6^2 + {?}^2`
   and `9^2 - {?}^2`, in line with the `?²` used elsewhere. Optional kid-test touch for traps L7, if anything is re-voiced: "…way
   past eighty-five, and seventeen is even bigger." Without a re-voice, fix 1 covers this.

## Fixed
1. MUST (17 card row) - done: now `17 > 13` + "even bigger", at `both are`.
2. NICE (card 11 row) - done: 4 + and 81 + come in with 36 on L1; strike moved under the red 36.
3. NICE (D line color in stretch) - done: D dashed/solid logic only before L7; lineColor pairs (VIO/AMB) from L7.
4. NICE (KEY[2]) - done: py 320 -> 250 (not re-checked on stretch frames).
5. NICE (badge timing) - done: badge starts at `any rectangle`.
6. NICE (sol2 L1-L2 empty panel) - done: two rows (2^2 = 4 = red^2 + green^2, 6^2 = 36 = blue^2 + green^2) fade out at L3; the green pulse already on the path.
7. NICE (notation) - done: PB^2 + PD^2 and PC^2 - PD^2. No re-voice.
