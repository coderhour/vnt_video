# Review: 2026-12-15-knight-round-trip (Opus, independent)

Math: re-solved blind (checkerboard: 13 green / 12 purple, every knight hop flips color, so a loop holds at most 12 + 12 = 24;
the shown LOOP is a valid 24-loop skipping (0,4)). `verify.py` passes from the repo root. Variant 3×7: 11/10 split, cap 20,
VLOOP valid. All trap stories (25 open tour ends 2 rows from home, 12 = purple only, 16 ring vs corner hops, 20 smaller loop) are
true as spoken. Sol 2 hop labels (+1/+3/−1/−3 around the center) all checked. No answer leak before sol1-build L6 / variant-answer
L4 (pre-pause board is plain; bound rows show "≤ 12" only; 10 + 10 appears before "Twenty!" but without the sum).
Packaging OK: intro 6.5 s, full card + choices at 6.5 s, title 51 chars, thumb "Close the Loop?" shares no word with the title,
reads at phone size, its dashed "?" hop (2,2)→(0,3) is a real knight move; chapters all ≥ 18 s; duration 4:42; pinned comment present.
Hook name Greta is unique in hooks.txt.

## Fixes

1. **MUST** — sol2 L6 (frames ≈ 5200–5270): the mini 24-loop thumbnail (`MINI`, line ~529) starts at the word "built", draws at
   2 frames/hop (48 frames) and is cut at L7 after ~0.5 s, so the viewer only sees a half-drawn open zigzag next to "24 ✓ even".
   Fix: start it at `ans` (word "twenty-four") instead of `thumb`, use `per={1}`, and keep it until the end of the scene
   (`f >= ans` with no `f < L7` cutoff, or move it into the L7 window too), so the closed loop is complete and visible ≥ 2 s.

2. **MUST** — recap L3 copies the near-twin `2026-11-29-knight-five-hops` sign-off almost word for word
   (twin: "Set up a chessboard and send a knight on a five-hop trip of your own. Happy hopping!").
   New line: "Draw a five by five grid tonight and hunt for your own loop. Happy looping!" (SignOff text "Happy looping!" can stay.)

3. **NICE** — asked L1 is the twin's asked L1 with one verb changed ("A knight moves in an L shape: two squares one way, then one
   square to the side."). New line: "A knight jumps like the letter L: two squares straight, then one sideways." Keep the 2 / 1 tick labels.
   Also fixes the mixed caption "2 squares … one square" (caption_digits turns only "two" into a digit).

4. **NICE** — sol1-paint L4 echoes the twin ("Any step to a side-by-side square switches the color… three of those steps").
   New line: "Why? Moving one square over always changes the color. An L is three such moves."
   (Matching on-screen tag "3 steps" stays.)

5. **NICE** — intro end (frame ≈ 190): the knight glyph sits on (2,0) on top of the hop label "25", the number being spoken.
   Fix: at the end of the tour fade the knight to 0 (or shift it +30 px right/down inside the cell) so "25" reads cleanly.

6. **NICE** — variant-answer L3: the row `10 + 10` appears on "And here's a loop that really does it", where no 10 is spoken.
   Fix: show `10 + 10` together with `= 20` at the start of L4 ("Twenty!"), or start it at the word "answer" in L3.

Visual sweep otherwise clean: no text < 48 px, nothing below y ≈ 860, captions ≤ 2 lines, pause cards show the board + question,
traps cards and the 24 vs 20 comparison read well, colors/board style clearly different from the twin (green/purple vs tan board).

## Fixed
1. done: mini 24-loop starts at "twenty-four", per=1, stays to end of scene (checked on stills); L7 text narrowed so it no longer overlaps the mini.
2. done: recap L3 "Draw a five by five grid tonight and hunt for your own loop. Happy looping!"; hooks.txt corrected row appended (>>).
3. done: asked L1 "A knight jumps like the letter L: two squares straight, then one sideways." (cue 'one sideways'; "1" tick nudged right).
4. done: sol1-paint L4 reworded; cues re-keyed (one square / changes).
5. done: knight already hidden at the end of the intro tour; "25" reads cleanly.
6. done: `10 + 10 = 20` row shows only from L4 ("Twenty!").
Voice check all match, name_check ok, words.json rebuilt, verify.py passes, meta.json valid, duration 280.5 s (chapters unchanged).
