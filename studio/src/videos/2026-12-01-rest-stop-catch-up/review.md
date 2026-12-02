# Review: 2026-12-01-rest-stop-catch-up (independent, Opus)

**Verdict: FIXES 3 MUST + 7 NICE.** The math is right: I re-solved it without looking at the solution. Each cycle is 20 s. At 60 s Ali is at 180 and Bea at 210. On run 4 the gap of 30 m closes at 4 m/s in 7.5 s (< 10 s), so the catch is at 180 + 45 = **225 (C)**. Bea's side checks too: 90 + 2·67.5 = 225. The variant also checks: leads are 80, 50, 20. Then 20 ÷ 4 = 5 s, 5·5 = 25, and 100 + 25 = **125**. `verify.py` passes. Each trap story is true as spoken: A = his position at 60 s; B = 180 + 30; D = his first 60 m stop where he is ahead (240 vs Bea's 230); E = average 3 m/s, which gives 90 s and then 270.

No answer leaks:
- 225 first appears at sol1-catch L5, and the L4 box is empty.
- 125 first appears at variant-answer L5.
- The pre-pause figure is off-scale. Using "90 m" as a ruler, the path end is 350 m; using "60 m" as a ruler it is 525 m.
- The "?" meeting points in intro/asked sit at about 125–135 m.

Packaging is fine:
- The question card and choices are up at 6.97 s, and the intro is 6.97 s.
- The title is 58 chars, and the thumb hook shares no word with it.
- The hook was checked against hooks.txt and is distinct.
- Chapters each run ≥ 10 s and match timeline.json. The video is 5:38.
- The description has "(Level 5 of 5)", and the pinned comment is present.

On the near-twin (2026-11-17-run-rest-race): it is a different question (counting passes) with different visuals (distance–time graph + gap graph). This video uses a table, a to-scale number line and lead bars. Their hooks, sign-offs and scene code differ, and no scene is copied (see NICE 5 for one copied description phrase).

## MUST

1. **traps L4–L5 (D 240): the "already passed" marker is in the wrong place.** It is drawn at `flagX[3] - 275` = x 1374, which is about 166 m, *left of the 180 m flag* (x 1427). That says he passed her before the 180 stop, which contradicts the table (at 180 he is 10 m behind). Bea's dot (`flagX[3] - 130`, ≈ 205 m) is also behind the marker, so the order of things on the line is wrong.
   Fix (Composition.tsx, Traps, D block):
   - Marker bar and label: `left: flagX[3] - 110` (bar: `flagX[3] - 110 - 4`) → about 210 m, between the 180 flag and Bea.
   - Bea's `MiniDot x={flagX[3] - 60}`.
   - Check this order in one still: 180 flag < passed marker < Bea < Ali at 240. The px values are only a suggestion.
   - No numbers on either.

2. **traps L3 (B 210): the "she keeps walking" beat is mostly cut off.**
   - Bea's slide starts at `wd('she')` = frame 116 and lasts 70 frames.
   - The chip pops at frame 136.
   - The window fades from frame 155 (next line at 163).
   - So the slide stops halfway, and the chip shows for about 0.5 s while still popping.

   The slide is also wrong in size: +330 px is about 89 m, which is off the bar's end. Bea walks only 10 m while Ali covers 30.
   Fix:
   - Ali: `MiniDot x={slide(mx(180), mx(210), wd(scene, 2, 'while'), 36)}`, so Ali reaches the post at 210.
   - Bea: `slide(mx(210), mx(220), wd(scene, 2, 'while'), 36)` (no labels).
   - Chip "she keeps walking": `start={wd(scene, 2, 'she')}`.
   - Also keep the D/B windows' 8-frame fade from eating the chip, or add `hold` (traps hold is 1.0 only at the end).

   If you prefer to leave Ali still, at least start Bea's slide at `wd(scene, 2, 'wait')` (frame 25), move her only to `mx(222)`, and start the chip at `wd(scene, 2, 'while')`.

3. **(Changes narration: 48 → 49 lines; re-run `tts.py --check` + `name_check.py`, re-copy chapters into meta.json, and wire the new L7 as `wd(scene, 6, …)` in `Catch` — the `Win from={L5}` block must span L6–L7.)** **sol1-catch L6: the check has two unexplained jumps, and what's shown ≠ what's said.**
   - "Bea walked for sixty-seven and a half seconds" never says where 67.5 comes from (60 + 7.5).
   - The row `2 × 67.5 = 135` is shown, but "two times" is never said. The kid hears "ninety plus one hundred thirty-five" with no source for 135.

   Fix: split into two lines (adds ~4 s).
   - L6: "Check: Bea walked sixty plus seven and a half, so sixty-seven and a half seconds."
     - caption "Check: Bea walked 60 plus 7.5, so 67.5 seconds."
     - row `60 + 7.5 = 67.5\,\text{s}`, replacing "Bea walks 67.5 s".
   - L7: "Two times that is one hundred thirty-five. Plus her ninety-meter start: two hundred twenty-five too!"
     - caption "2 times that is 135. Plus her 90-meter start: 225 too!"
     - rows `2 \times 67.5 = 135` on "two", and `90 + 135 = 225` ✓ on "plus".
   - Then add these to the `captions` overrides, run tts `--check` and name_check, and re-copy the chapter times into meta.json.

## NICE

1. **traps L8 (E): the "average" never visibly meets Bea.** The dashed average line ends at t = 90, but Bea's line stops at t = 80, so "long before his average would" has no meeting point to compare with.
   Fix:
   - Extend Bea's line to t = 95: `x2 = gx0 + 0.95*gw`, `y2 = gy0 - (280/280)*gh`.
   - Add a grey dot at `(gx0 + 0.9*gw, gy0 - (270/280)*gh)` after the green dot appears (`f >= eLine + 70`). No number.

2. **traps L4 (D): every stop gets a green ✓, which reads as "caught here".**
   Fix: draw a muted grey ✗ or "behind" mark under the 60/120/180 flags, and keep the green ✓ only at 240. This makes "the first stop where he's ahead is 240" visible, and it adds no numbers.

3. **sol2 L4–L5: the "−20" labels are crammed into the 90 px gaps between bars.** They touch the bar edges, and at the 50 bar the label crosses the dashed 40 m line.
   Fix: `BAR_X = (k) => 1100 + k * 210` and `LBar w={96}` (gap 114 px). Keep the labels at `BAR_X(k) + 96 + 57` (centre of the gap) and move each one 20 px lower (`+ 44` instead of `+ 24`).

4. **sol1-setup L2: the trailing "…" (x 1115) is hidden under the table card (left 1110).**
   Fix: blocks at `left: 100 + i * 240`, `width: 226`, and the "…" at `x={1080}`. Alternatively, drop the "…" label.

5. **meta.json description, near-twin phrase.** "solved with a checkpoint table and by tracking …" copies run-rest-race's line ("solved with a checkpoint table and by tracking the gap").
   Fix: "AMC 8 practice problem on speed, distance and time with rest stops, solved with a position table every ten seconds and by watching her lead shrink at each run start (Level 5 of 5)".
6. **Thumb: "zzz" overlaps the right end of the 90 m bracket.**
   Fix: move it to `left: 92, top: 236` (left of the flag pole, above Ali).
7. **traps L2 (B): the red row `180 + 30 = 210` appears late.** It is gated on its first part `[180 +, wd('one')]`, and "one hundred eighty" is the *last* number spoken in the line. So nothing shows while "two hundred ten" and "thirty-meter" are said, and the whole row pops in at the end.
   Fix: start `180 +` at `wd(scene, 1, 'two')`. 180 is already on the A chip, so nothing leaks.

## Fixed
- MUST 1 (D marker order): done (marker at flagX[3]-110, Bea at -60; checked on still).
- MUST 2 (B she keeps walking): done (Ali slides to 210, Bea to 220, both from "while"; chip at "meters" so it holds ~0.5 s+; ok on still).
- MUST 3 (check split into two lines, 48 -> 49 lines): done (tts check + name_check pass, words.json rerun, chapters re-copied in meta.json, rows keyed to wd(scene,5/6,...)).
- NICE 1 (E: Bea line to t=95, grey dot): done.
- NICE 2 (grey x at 60/120/180, green check only at 240): done.
- NICE 3 (sol2 bar gaps, -20 labels): done (BAR_X 1100+k*210, w=96, labels in gap and lower).
- NICE 4 (setup blocks vs table): done (blocks 240 apart, "..." at x=1052).
- NICE 5 (meta description phrase): done.
- NICE 6 (thumb zzz): done.
- NICE 7 (180 + row earlier): done.
