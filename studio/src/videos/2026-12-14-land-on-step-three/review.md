# Review: 2026-12-14-land-on-step-three (Opus, independent)

**Verdict: FIXES 3 MUST + 4 NICE.** The math is correct. I re-solved it blind: 13 ways, 3 × 3 = 9 pass step 3, P = 9/13 (D).
The variant is also right: 21 ways, 5 × 3 = 15, 15/21 = 5/7, and the miss check gives 3 × 2 = 6, 21 − 6 = 15. `verify.py` passes.
Every trap story holds as spoken: 3/13 is the ways up only; 1/2 treats 9 vs 4 as two equal cases; 10/13 is step 2's chance; 8/13 is step 5's chance.
Nothing leaks before the pauses: no counts in intro/question/asked/try1, the D ✓ shows only at the end of sol1-split L7, and the
variant/try2 cards show no numbers. The figure has no lengths, so there's no off-scale ruler. Intro is 5.2 s and the full card + choices are up at 6.2 s.
The title is 56 chars, and the thumb ("Touch It or Jump?") shares no key word with it and shows no answer. Chapters are all ≥ 10 s, total 5:24.
The description, "(Level 5 of 5)" and pinned_comment are OK, and meta.json is valid.

## MUST

1. **sol1-split L7 (reveal), `ChoiceRow`**: when chip D turns green, the inline ✓ span (+66 px) and the 1.2× pulse push chip E
   to x ≈ 1915, past the 1880 safe edge, so it touches the frame edge (frame 4800).
   Fix: draw the ✓ as an absolutely positioned badge so the chip width doesn't change. Give the chip `position: 'relative'` and replace
   `{green && <span style={{ fontSize: 56 }}>✓</span>}` with
   `{green && <div style={{ position: 'absolute', top: -30, right: -24, width: 60, height: 60, borderRadius: '50%', background: OK, border: '4px solid #fff', color: '#fff', fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</div>}`.
   In `Split`, also move the row to `x={1030}`. Check frame ≈ 4800 again: E must end ≤ 1880.

2. **try1 / try2 (`QStair`, sc 0.45)**: the "floor" label (x ≈ 940–1050, y ≈ 775) runs into step "1" (x ≈ 1060), so they
   read as "floor1" (frame 1950; try2 has the same problem at the left). The question scene (sc 0.6) is tight too.
   Fix in `Stair`: for `k === 0` when `sc < 0.7`, draw the label below the floor line, `y = bot + 52`, `x = cx - 10`.
   Keep the current position for sc ≥ 0.7. For try1 that puts the floor label at y ≈ 812, clear of "1" (baseline 764) and still above 860.

3. **traps, heading chips (`HEADS`)**: the 56 px `\dfrac` is taller than the 150 px chip. The numerators (3, 1, 10, 8) touch the top
   border and "13" touches the bottom border (frames 6120, 7400).
   Fix: chip `top: 150 → 140`, `height: 150 → 180` (box 140–320; the body card starts at BY = 325, so it stays clear). Move the `Strike` `y` from 222 to 232 so
   it stays centred on the taller chip.

## NICE

4. **asked L1 (near-twin wording)**: "A way up is a list of moves, like one, two, two, one." is almost word for word
   `2026-11-16-staircase-same-moves` asked L2 ("A way up is a list of moves, like single, double, double, single"), with the same example.
   Fix: "Write a climb as its moves in order, like two, one, two, one. Each different list is a different way."
   On screen: Dots `2, 1, 2, 1`, token steps `[0, 2, 3, 5, 6]`. It still ENDS on step 3, so L2's "stands here ✓" still works. Update the caption
   override and the `verify.py` example (`sum((2,1,2,1)) == 6 and 3 in stands((2,1,2,1))`), then re-voice this one line.

5. **Character name**: "Lily" is also used by `2026-12-14-treehouse-lock-code` in this batch (hooks.txt line 244). Both names come
   verbatim from their bank prompts (c1-809, c1-099), so keep the card text so it matches the app question. Do NOT publish the two on the same
   day. Optionally, drop the name from this title so the two titles don't both lead with "Lily's":
   `Random Climb, 6 Steps: Step 3 or Skip? | AMC 8 Probability` (58 chars; no word shared with the thumb hook).

6. **sol1-split L5–L7**: after the 1, 2, 1, 2 hop, the token parks on the left edge of step 6, pressed against badge "8" (frame 4800).
   Fix: give the token `hide: L5` (it has done its job once the climb is cut), or park it at the centre of tread 6.

7. **recap L2**: the "(ways up to it) × (ways on from it)" card vanishes when "÷ all the ways" appears, so the formula is off screen
   while the rule finishes. Fix: keep the L1 elements until `L3` (end of L2), move them up (title y 150, chips y 270/500, × y 380),
   and show "÷ all the ways = probability" as one row at y 640, size 72.

## Fixed
1. MUST 1 done: ChoiceRow ✓ is an absolute badge, Split row x=1030; E clear of the edge.
2. MUST 2 done: floor label below the line for sc < 0.7 (try1, try2, question, traps).
3. MUST 3 done: HEADS chips top 140 / height 180, Strike y 232.
4. NICE 4 done: asked L1 reworded ("Write a climb as its moves in order, like two, one, two, one."), Dots 2,1,2,1, token, caption, verify.py; re-voiced, voice check and words.json OK.
5. NICE 5 done: title now "Random Climb, 6 Steps: Step 3 or Skip? | AMC 8 Probability" (narration.json + meta.json); card text keeps "Lily".
6. NICE 6 done: split token hide: L5.
7. NICE 7 done: recap L1 card kept until L3, moved up; "÷ all the ways = probability" one row at y 640, size 72.
Chapters re-copied into meta.json description (1:08, 2:40, 3:19, 4:11, 4:34, 5:07). Total 9709 frames (5:24). Text sizes < 48: none. All 13 sheets read.
