# Review: 2026-12-14-fives-race-sixes

Verdict: **FIXES 2 MUST + 4 NICE**. Math is correct: re-solved blind (ties at N = 1–4, 6–9, 12–14, 18–19, 24 = 14, so 100 − 14 = 86;
for N ≥ 25, ⌊N/5⌋ > ⌊N/6⌋). Variant: ties 1–3, 5–7, 10–11, 15 = 9, so 50 − 9 = 41. `verify.py` passes. All four trap stories
are true as spoken (C: 100 − 14 − 1 = 85, B: 5 × 4 = 20). No answer leak: no 86, ✓ or `100 − 14` before sol1-count L5/L4, and no
41 or variant tie bands before variant-answer. Packaging checks out: question card + choices at 6.6 s, intro 6.6 s, title 59
chars, thumb "Think It's 14?" shares no word with the title, every chapter is ≥ 10 s, total 5:14, pinned_comment present,
meta.json valid. The near-twin `2026-11-15-exactly-two-of-2-3-5` has no copied scenes or wording.

1. **MUST: sol2 L4, the "bigger gap → shorter tie" chip covers the spoken "20" label.** The chip (`Chip x={960} y={250}`) appears
   at "bigger" and hides the green dot's "20" label (label top ≈ y 298, chip ≈ y 250–342). From then to the end of the line, the
   kid hears "twenty" while the green dot has no number. Fix: move the chip to `y={150}` in the L4 `<Win>` (Composition.tsx
   line ~534). Do the same for the L6 chip "gap ≥ 5 → fives score first" (line ~541), which nearly touches the green 25 dot.
   Also give the mini number line (16–22) tick labels at 48 px for 18, 19 and 20, so the band 18–19 reads as two numbers.

2. **MUST: variant-answer L2, the fours' first point at 4 is never said.** On screen the green dot at 4 lights up and the
   scoreboard goes 1 : 0 → 1 : 1 → 2 : 1. The voice jumps straight to "The fives score at five and tie it", so a kid never hears
   where the fours' lead came from. Replace L2 with:
   "The fours score first, at four. The fives tie it at five, until the fours score at eight. Five to seven: three ties."
   If that runs long, split it into two lines at "eight.". Label the green dot "4" and set the scoreboard to 1 : 0 on "four".

3. NICE: the intro hook's wording repeats "Tempting, but …" from Dov (`longest-eleven-even`, same batch) and Clara
   (`raise-then-sale`). New intro line (12 words, figure and tag unchanged):
   "Aziz races fives against sixes and says fourteen. That's the trap answer."
   The thumb "Think It's 14?" also has the same pattern as Dov's "Think It's 36?" and Nell's "Think It's 24?". An alternative is
   "Aziz Says 14?"; its words don't clash with the title.

4. NICE: the Thumb figure doesn't say what it is. It shows two unlabeled number lines; the second row has no ×5/×6 lane labels
   and no numbers. Use one race line with lane labels, and put the numerals 5, 10, 15 (green) and 6, 12, 18 (violet) at ≥ 48 px
   on their dots. Keep it without tie bands or a scoreboard.

5. NICE: tie-band labels don't match from scene to scene. In variant-answer, bands 1–3 and 5–7 are labelled "3 ties", but band
   10–11 says "tie" (it should say "2 ties") and band 15 should say "1 tie". In Solution 1 every band says "tie". Either label
   all bands with their counts (Solution 1: "4 ties", "4 ties", "3 ties", "2 ties", "1 tie", which the brief asked for, as each
   count is spoken), or use plain "tie" everywhere.

6. NICE: the captions mix digits and the word "one": "From one to 4", "2 to one", "4 plus 4 plus 3 plus 2 plus one",
   "from one to 50". With `caption_digits` on, map "one" to "1" in these number lines. The affected lines are sol1-start L2,
   sol1-more L1, sol1-count L4, variant L2, variant-answer L1 and L4, and traps L3 "at one". Leave "Hi, I'm …" and
   "one more step" as words.

## Fixed
1. MUST sol2 chips: done (L4 and L6 chips at y=150; mini line has 48 px tick labels 18/19/20, dn=200).
2. MUST variant-answer L2: done (split into "The fours score first, at four. The fives tie it at five." + "That lasts until the fours score at eight. Five to seven: three ties."; green dot "4" labelled, scoreboard 1:0 on "four"; scene indexes shifted).
3. NICE intro + thumb text: done ("...and says fourteen. That's the trap answer."; thumb "Aziz Says 14?").
4. NICE thumb figure: done (one race line 1-18, lane labels, 60 px numerals 5/10/15 and 6/12/18).
5. NICE tie labels: done (counts on all bands in sol1-start/more, traps, variant-answer; sol1-count left unlabelled because the arcs cross the labels).
6. NICE "one" in captions: done via narration.json "captions" overrides.
Duration 5:17 (316.6 s); chapter list in meta.json updated (Recap 4:58).
