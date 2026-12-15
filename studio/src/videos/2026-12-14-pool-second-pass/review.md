# Review: 2026-12-14-pool-second-pass (Opus, independent)

Verdict: **FIXES 2 MUST + 7 NICE**. The math is correct. I re-solved it blind: speeds 2:3, Bob touches Ann's wall at 1 2/3 ticks,
Ann touches the far wall at 2 1/2 ticks, Bob is then at 50, they close the gap in 1/2 tick, so they pass at 80 (D). There is no
catch-up pass in between. Variant: 25:35, Ann swims 75, so 60 − 15 = 45. Every trap story is true as spoken. Packaging is OK:
intro 6.7 s, card and choices up at 6.7 s, title 57 chars, thumb "Spot #2 = ?" shares no word with the title and its "?" floats
mid-lane, chapters all ≥ 10 s (recap 20 s), 4:44 long, meta.json is valid, pinned_comment is present, "(Level 5 of 5)" is present.

1. **MUST: verify.py fails.** `python3 verify.py` stops at the caption check: `(97, "Their first pass is twenty-five meters
   from Ann's end. How far ...")` (variant L2). The burned-in caption is the caption_digits form, only 88 chars on 2 lines, so
   the video is fine and the check is what's wrong. Fix in verify.py: check the captions in `studio/public/<slug>/timeline.json`
   (`line["caption"]`) instead of the raw narration text, keeping ≤ 95. Or, if the narration should change instead, make
   variant L2 "Their first pass is twenty-five meters from Ann's end. Where's the second pass?" (re-voice).
2. **MUST: question L5–L6, the "?" hints at the answer.** The `<Q x={1700} y={110} …>` (Composition.tsx line 377) sits just
   right of the "Bob's end" label, so before the pause the question mark points at the Bob end of the pool, which is where
   D 80 and E 90 lie. The brief says no "?" at any particular spot before the pause. Fix: delete that `<Q>` (the asked-scene
   chip "2nd pass from Ann's end = ?" already carries the question). The intro "?" (x = 950, mid-lane) is fine.
3. NICE: **variant L2 has the same problem.** `<Q x={1560} y={400}>` (line 666) floats right of the 60 m lane's Bob wall, and the
   variant answer 45 is on that side. Fix: move it to x = 960 (the lane's middle), y = 330, size 110, above the "60 m" dimension
   label. Or drop it, since the card text asks the question.
4. NICE: **near-twin visual.** `2026-11-18-pool-swimmers-meet` already teaches with a pool distance-vs-time zigzag graph (its
   sol1-graph: "Time goes across…, the bottom is the west wall"). This video's Solution 2 is the same picture in the same
   setting. To keep it, make the 300 m bar (2 green + 3 violet blocks) the hero. Grow it from L3 ("1 length" = one 100 block
   split 40|60), triple it on L5, and shrink the graph to a small inset at the top right (≈ 600 × 300 at x 1240–1840, y 90–390).
5. NICE: **near-twin wording.** In sol2 L5, "The two return pieces fill one more length" echoes the ferries video ("the two return
   pieces fill one more width") and meet-twice ("those two pieces fill the road one more time"). New line: "Their two trips back,
   added together, cover one more length. So together, they've swum three hundred meters." (re-voice; caption under 95 chars)
6. NICE: **kid jump at sol1-walls L1.** "Bob reaches Ann's wall first" gives no reason. New line: "Bob is faster, so he reaches
   Ann's wall first, after one hundred meters, and turns around." (re-voice)
7. NICE: **sol1-meet L2–L3, the token and the bracket disagree.** The green "20" bracket runs from the wall to 80 m, but Ann's
   token freezes at 88 m (t = 2.8; it has to freeze, or the meeting would show early). Fix: during L2–L3, draw Ann's coming
   swim as a dashed green arrow from her token to the bracket's left end, at y = 525 − 40. Then the bracket reads as "where
   she's heading", and she does not look like she is already there.
8. NICE: **two shown-before-said spots.** (a) sol1-walls L2: the row `100 ÷ 40 =` appears whole on "one hundred", before
   "forty". Split it into `100 ÷` on 'one hundred' and `40 =` on 'of forty'. (b) sol1-meet L1: `50 ÷ 100 =` appears on 'meet',
   and "fifty" is not spoken in this line. Either show it from 'half' or change the line to "…so the fifty-meter gap takes half
   a tick." The "tick" word after the 1/2 also never shows in the stills (`wf(scene,0,'tick',0,0,1)` seems to miss). Check it.
9. NICE: **the hook names collide.** hooks.txt already has "Ann and Bob" (2026-12-01-fence-speed-swap), and Ann alone four
   more times. The names come from the bank and are on the card, so a name-free hook keeps the first 7 s distinct:
   "Two swimmers pass forty meters from one wall. Where next?" (10 words, re-voice).

Checked and OK: before the pause the lane is off-scale (the mark sits at 31–32 %; the 40-m ruler, twice the mark and the rest
of the lane never come nearest 80); no 80/120/150/300 shows before its line; D ✓ and the chime sit on reveal L4; the variant
shows no 45/75/180/15 before variant-answer; text is ≥ 48 px; everything stays above y ≈ 860; captions are ≤ 2 lines; Ann is
always green and Bob always violet; the trap cards cover all four wrong choices, E by a ratio test (110:190 ≠ 2:3).

## Fixed
1. done: verify.py now checks the burned-in captions from timeline.json (<= 95); passes.
2. done: deleted the L5 "?" at x=1700.
3. done: variant "?" moved to x=960, y=330.
4. skipped: hero-bar / graph-inset redesign is not cheap (Solution 2 left as is).
5. done: sol2 L5 re-voiced "Their two trips back, added up, cover one more length. So together, they've swum three hundred meters."
6. done: walls L1 "Bob is faster, so he reaches Ann's wall first, after one hundred meters, and turns around."
7. done: dashed green arrow from Ann's token to the bracket's left end during sol1-meet L2-L3.
8. done: walls row split; the line is now "That's one hundred divided by forty: two and a half ticks." so 100 / 40 are said before shown; meet L1 re-voiced "so the gap of fifty meters takes half a tick."; "tick" cue fixed.
9. done: hook "Two swimmers pass forty meters from one wall. Where next?" (hooks.txt row appended).
Duration 4:49 (289 s); chapters re-copied into meta.json. Text sizes: all >= 48.
