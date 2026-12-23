# Review: 2026-12-21-perimeter-thirty-obtuse

Verdict: **FIXES: 2 MUST + 6 NICE**. Math is correct.

Checked: re-solved blind (19 triangles with perimeter 30; obtuse ones are 3-13-14, 4-12-14, 5-11-14, 6-10-14, 7-9-14, 8-8-14,
6-11-13, 7-10-13, 8-9-13, so 9; 5-12-13 is right; the variant gives 3-8-9, 4-7-9, 5-6-9, so 3). verify.py passes (49 lines).
Every trap story is true as spoken. The squares-on-sides rule and the 16×16 product picture are valid. Nothing leaks: before
try1 there are no labelled figures, no list, and no ✓ (only generic identical icons and a 125° angle icon), so there is
nothing to measure off-scale. The variant card and try2 show only the question. The 9 appears first at sol1-total L2 and the 3
first at variant-answer L6, each with a chime at the line end. Packaging: intro 7.67 s, card and choices fully in by about
7.9 s, hook distinct (Dolores is unique in hooks.txt), title 57 chars ending "| AMC 8 Geometry" with no answer, thumb "Not All
19!" shares no word with the title and reads at phone size, 7 chapters all ≥ 10 s (recap 12.4 s), "(Level 5 of 5)" present,
pinned_comment present, meta.json valid, duration 5:49. The near-twins (perimeter-24, acute 6-8) share no copied scenes or
wording beyond the standard shared lines.

## Fix list

1. **MUST: sol1-fourteen L4, the count on screen is 5 but the badge says 6.** The 3,13,14 table row (and its triangle)
   fades out at `endTab = L4 + 40`, and only 5 pair bars are drawn (`bars = [[4,12],[5,11],[6,10],[7,9],[8,8]]`). At the end
   of the line a kid counts 5 ✓ next to "6 obtuse". Fix: add 3,13 as the first bar and re-space:
   `bars = [[3,13],[4,12],[5,11],[6,10],[7,9],[8,8]]`, `PairBars y={240 + k * 84}` (rows at 240…660, last bar ends at about 704),
   and `bt = [endTab, w(3,'closer',0,46), w(3,'closer',0,58), w(3,'closer',0,70), w(3,'closer',0,82), w(3,'eight')]` so the
   3,13 bar replaces the fading table row. Move the `8, 8` label to `y={660 - 4}` and add a `3, 13` label (`x={730} y={236}`,
   size 52, start `endTab`) so the first and last bars are named (both were said). Leave the 4 middle bars unlabelled.
2. **MUST: recap L1, "→ obtuse" is on screen for only 0.6 s, and the "equal → exactly a right angle" note never shows.**
   The chip starts at 'obtuse' (word frame 159, L2 starts at 177). The note starts at obtuse + 24 = 183, after `end={L2}`, so it
   never appears. Fix: chip `start={wf(scene, 0, 'triangle')}` (frame 130, so 1.6 s, plus the panel already shows the rule
   from 'beats'). Note `start={wf(scene, 0, 'other')}` (frame 84), or delete the note: it isn't spoken, and sol1-thirteen
   already made the point.
3. NICE: question scene, first ~0.6 s. The full-size notebook is still shrinking (26 frames) under the question card and the
   choice row, so the text sits over the triangle grid (frames 230–250 are a mash). Fix: shrink faster, `k = ease(f, 0, 14)`,
   and give the card and the choices `start={10}` (QCard `start`, ChoiceRow `start` props already exist). The card is still
   fully in by about 8.1 s.
4. NICE: decorative notebook in the question scene (scale 0.4). "Dolores" renders at 24 px and the triangle icons at about
   30 px. Fix: hide the name once it shrinks. In `Notebook` add a prop `nameOp` and pass `1 - k` from Question, so the name
   fades out while it shrinks (the big "19?" stays at 84 px). Don't shrink anything further.
5. NICE: sol1-test L4, the obtuse arc turns amber at 'wide' (`arcAt`). Everywhere else amber means "= 90°" (5-12-13), so an amber
   wide corner can read as a right angle. Fix: keep the arc green (`arcCol = OK`, fill `OK_S`) and let the amber longest-side
   line (`hl`) do the highlighting alone.
6. NICE: sol2-products L2, "120. Beat 60!" skips the halving that sol2-picture L4 showed (two rectangles, then one). Fix
   (screen only, no new numbers): change the chip text to `half each: product > 60`.
7. NICE: sol2-products L4 ("needs a product over ninety") and variant-answer L4 ("over forty", "Seven fails too") give a
   threshold with no "where from". It's acceptable because the method was just shown twice, but a kid may stall. If the lines
   are ever re-voiced, use: "Longest side twelve: eighteen squared minus one forty-four, halved, is ninety." (11 words), then
   keep "But nine times nine is only eighty-one." as its own line. Don't do this without re-running TTS and name_check.
8. NICE: traps L2 (choice D). The struck "+1" and "= 90° / not over" appear at 'right' (line frame 190), and the card dims 0.9 s
   later when L3 starts. Fix: keep card D at full opacity a little longer, `active={[S[1], S[2] + 30]}`, so the tag reads
   for about 2 s.

Not an issue: the notebook text under 48 px is decorative and pre-pause (item 4 is optional). The two results the builder
flagged at about 2.0 s (6 obtuse: 2.4 s; the 3 badge: 2.7 s) pass. I found no stray shapes.

## Fixed
1. done: sol1-fourteen bars now 6 (3,13 first), re-spaced, 3, 13 / 8, 8 labels.
2. done: recap chip starts at 'triangle', note at 'other'.
3. done: question notebook shrinks in 14 frames, card/choices start 10.
4. done: Notebook nameOp fades the name while shrinking.
5. done: sol1-test arc stays green.
6. done: chip reads "half each: product > 60".
7. skipped: needs re-voicing (optional).
8. done: traps card D active until S[2] + 30.
