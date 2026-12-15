# Review: 2026-12-14-pegboard-area-six

Math: re-solved blind. Area(ABP) = |2·py − px − 1| with A(1,1), B(5,3): 2py − px = 7 → (1,4),(3,5),(5,6); 2py − px = −5 → (5,0). **4** ✓.
Variant A(0,1), B(3,2): |3py − px − 3| = 6 → top (0,3),(3,4),(6,5), bottom (3,0),(6,1): **5** ✓. verify.py: ALL OK.
Trap stories true as spoken (8 = 6 crossings on top in columns 1–6 + 2 below in columns 6–7; 6 = imagined 3 on the bottom rail).
No answer leak (rails, rings, 4, ✓ all after try1; variant 5 only on variant-answer L6). Duration 5:07.6, chapters match
timeline (0:52, 2:26, 3:06, 3:45, 4:46, all ≥ 10 s), question card + chips up by ~6 s, intro 5.8 s, title 59 chars,
thumb hook shares no word with the title, description has "(Level 5 of 5)", pinned_comment present, meta.json valid.
Number timing checked against words.json: "4" (sol1-find L2), "base = 3" (L3), variant "3"/"2 dots" appear on their spoken
word (line-end stills catch them mid fade-in; not a bug).

## Fixes

1. **MUST: character name.** intro L1 says "Petra", but Petra is the hook character of `2026-12-14-six-or-ten-sieve`
   (hooks.txt), and hooks.txt still lists this video as "Ilse". Rename to **Odile** everywhere:
   - `narration.json` intro L1 → "Odile pins a rubber band on two pegs. Where can the third peg go?"
   - `brief.md` ("Hook pattern: real-world setup (Petra, …)") → Odile
   - `videos/<slug>/script.md` (regenerate, it mirrors narration) and the hooks.txt row for this slug (Ilse → Odile)
   - meta.json and the Thumb carry no name today: nothing to change there, just confirm after the edit (`grep -n 'Ilse\|Petra'`
     over this slug's folders must be empty).
   Re-voice intro:0 only, then check words.json that the first word reads "Odile" (re-roll if TTS misreads it, as it did
   Ilse), rebuild timeline.json (intro length changes, so re-check the chapter stamps in the description).
2. NICE: **captions mix digits and words** (caption_digits leaves "one"). Add `captions` overrides:
   asked L1 → "A is 1 across and 1 up from the bottom left dot. B is 4 across and 2 up from A.";
   question L2 → "…the grid has 7 rows of 7 dots, 1 unit apart."; sol1-slide L4 → "2 across, 1 up: a dot! …";
   sol1-count L1 → "3 dots on top, 1 on the bottom. So the number of dots is…"; sol2 L6 → "3 plus 1 is 4 again. …";
   traps L5 → "…after just 1 dot."; variant-answer L3/L4 → "…step 3 across and 1 up. …".
3. NICE: **sol2 L6 repeats sol2 L1** ("…be sure nothing slipped past"). New L6: "Three plus one is four again. Two different
   ways, the same four dots!" (answer already revealed; re-voice that line only).
4. NICE: **asked L1 labels crowd** at the bottom-left: "1 across" and "1 up" sit side by side on one baseline and touch the
   start of the "4 across" arrow and the A label. Put "1 across" centred under its arrow (y + 50 px below the bottom row) and
   "1 up" left of its vertical arrow (anchor end, x = arrow x − 16), keep 48 px+.
5. NICE: **sol2 L1** line-end still shows only columns 1–6 lit and the "7" number missing; make the left-to-right column
   sweep finish (all 7 stripes + numbers) by ~85 % of the line, so "check every column" shows every column.
6. NICE: **Thumb at phone size**: hook "Which Pegs Work?" and the "Area = 6" tag read well; the dashed bands A→P, B→P are
   thin (~4 px at 1280) and vanish at phone size, and the "P ?" bubble sits on the top-right grid dot. Thicken the dashed
   bands to 8 px and nudge the bubble ~40 px up/right off the grid. No answer, no rails: OK.

## Fixed
1. done: Petra -> Odile (narration, brief.md, script.md, hooks.txt corrected row appended); intro re-voiced, voice check + words.json read "odile"; grep Ilse/Petra clean (review.md aside); meta/thumb had no name; chapters unchanged.
2. done: caption overrides for digits (asked L1, question L2, sol1-slide L4, sol1-count L1, sol2 L6, traps L5, variant-answer L3/L4).
3. done: sol2 L6 reworded and re-voiced.
4. done: "1 across" centred under its arrow, "1 up" left of its arrow (52 px).
5. done: column sweep starts 12 frames before "check", 3-frame stagger; all 7 stripes + numbers show by line end.
6. done: thumb dashed bands 8 px, P bubble nudged up/right off the grid.
