# Build brief: 2026-11-17-run-rest-race

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-160` (difficulty 5). Answer **5 passes, choice D**
(passes at minutes 4.5, 6, 9, 12, 13.5; the voice never says these times, so do not label them on screen).
`narration.json` (58 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
it). `caption_digits` is on. Line numbers below are 1-based within each scene.
Coordinates are px on the 1920×1080 frame (y down on screen). Keep the stage above y ≈ 860 (captions).
Hook pattern: **real-world setup**.

The bank has **no figure**. Choices (letters fixed): A 2, B 3, C 4, D 5, E 6 (KaTeX, ≥ 56 px).
Question card text: "Ann runs 300 meters per minute for 3 minutes, then rests 2 minutes, and repeats this over and over.
Ben jogs 200 meters per minute without stopping. They start together at the same spot and go the same way. In the first
15 minutes, how many times does one of them pass the other? Do not count the start. A runner who goes by the other while
that one is resting also passes."

## Colours (one meaning each, whole video, shapes AND text)
- **Ann** = secondary violet `#7b61ff` (her runner dot, her graph line, her table column, "Ann ahead" labels).
- **Ben** = primary green `#0cc281` (same uses for Ben).
- **pass** markers = amber `#f59e0b` dots / numbered badges `1`…`5`.
- Rest stretches: a light grey band `#eceff3` behind the graph for minutes 3–5, 8–10, 13–15 (variant: 2–4, 6–8, 10–12),
  with a small "rest" tag; run stretches stay white.
- Final answer = success `#21c45d`; traps = error `#ef4343`; Mark sweeps = primary.

## Figure A: the track (intro, question, asked, variant, Thumb)
A horizontal track, x 120–1800 at y 300 (thick 14 px light-grey line, a start flag at x 120), meters to scale: 1 px = 2 m
(3000 m = 1500 px, so the track ends at x 1620; add faint ticks every 300 m, no labels except `0`).
Two runner dots (r 26) with name chips `Ann` (violet, above the track) and `Ben` (green, below). Ann's chip carries
`300 m/min · run 3, rest 2`, Ben's `200 m/min · nonstop` (these appear in the question scene as they're read, not in intro).
In the intro the dots move by the true formula (verify.py `ann_pos`) for ~minutes 0–6 compressed into the line, so the
lead visibly flips (Ann ahead, then Ben goes by while she's still, then Ann again). A small "Ann rests" "zz" tag while she
stands. **No counter, no pass badges, no numbers in the intro.**

## Figure B: distance–time graph (sol1 scenes)
Maths plane, y up. Axes on the right panel: x(t) = 1010 + 54·t (t = 0…15 min → 1010…1820),
y(d) = 800 − 0.16·d (d = 0…3000 m → 800…320). Axis labels "minutes" (under x axis, small, ≥ 36 px is fine for axis
words, numbers ≥ 48 px) and "meters". x ticks only at 3, 5, 8, 10, 13, 15; y ticks at 900, 1800, 2700 (drawn only when
that value is said).
- Ann (violet): staircase (0,0) → (3,900) → (5,900) → (8,1800) → (10,1800) → (13,2700) → (15,2700).
- Ben (green): straight line (0,0) → (15,3000).
- Crossings (amber dots, only on sol1-count L5, counted 1→5 as the voice counts):
  (4.5, 900), (6, 1200), (9, 1800), (12, 2400), (13.5, 2700). No time labels on them.
- **Draw both lines stretch by stretch, in step with the table rows** (never draw all of Ben's line at once ahead of the
  voice). Each stretch's segments appear on the line that gives its row.
Table (left panel, x 80–900, y 170–800): columns `minute | Ann | Ben | leader`; the Ben column header reads
`Ben: +200 every minute` (said in sol1-table L5) and his cells hold plain numbers (no `200 × 8` working, which is never said); rows 0, 3, 5, 8, 10, 13, 15 (row 0 =
`0 | 0 | 0 | level`). Leader cell = name chip in that runner's colour. Rest rows (5, 10, 15) get the grey rest tint on the
Ann cell with a small "resting" tag.

## Figure C: the gap graph (sol2 scenes; reused small in recap)
Same x mapping as Figure B. Zero line at y 560 (dark, labelled `level`). Ann's lead upward, Ben's downward:
y(g) = 560 − 0.6·g (g = +400 → 320, −400 → 800). Upper half tinted violet 8 % with tag "Ann ahead", lower half green 8 %
with tag "Ben ahead". Points: (0,0) (3,+300) (5,−100) (8,+200) (10,−200) (13,+100) (15,−300). Zero crossings at
t = 4.5, 6, 9, 12, 13.5 get amber numbered badges 1…5 (no time labels). Point labels in words-of-leader form, NEVER
signed numbers: `Ann +300`, `Ben +100`, `Ann +200`, `Ben +200`, `Ann +100`, `Ben +300`. (The voice never says
"minus/negative".) Left panel: the chain as stacked leader chips with step tags `Ann gains 300` (violet) /
`Ben gains 400` (green) between them, never `−400`.

## Scene by scene

**intro** (chapter "The question"; ONE line, 14 words; ≤ 8 s) — Figure A from frame 0, dots racing as above.

**question** (no chapter) — question card up at the START of this scene (during L1, the name line), right side
(x 980–1860), track shrinks to the top-left (x 80–900). Full question on screen by ~8 s.
- L2 Mark `300 meters per minute for 3 minutes`; Ann chip `300 m/min`.
- L3 Mark `rests 2 minutes, and repeats`; Ann chip adds `run 3, rest 2`.
- L4 Mark `200 meters per minute without stopping` and `start together…same way`; Ben chip `200 m/min · nonstop`.
- L5 Mark `In the first 15 minutes, how many times does one of them pass the other?`
- L6 Mark `Do not count the start` and `while that one is resting also passes`.
- L7 choice row `(A) 2 (B) 3 (C) 4 (D) 5 (E) 6`, each chip lighting as it's read.

**asked** (no chapter)
- L1 goal card "count every overtake, either way" with two small arrows (violet over green, green over violet).
- L2 Ann chip pulses `faster while running`, then a "zz" rest tag; Ben chip `never stops`.

**try1** pause card `<Countdown seconds={5}>`, question card + choice row still visible.

**sol1-table** (chapter "Solution 1: check the clock") — table left, graph (Figure B) right, both empty at L1.
- L1 table header + row 0 (`0 | 0 | 0 | level`).
- L2 time bar under the graph's x axis: `3 min run` (white) + `2 min rest` (grey) = `5 min`.
- L3 row cell `300 × 3 = 900` → Ann 900 at minute 3; Ann segment (0,0)→(3,900); y tick 900. Tag "then she stands still".
- L4 Ann at minute 5 = `900` (resting tag); Ann flat segment (3,900)→(5,900).
- L5 Ben header `Ben: +200 every minute`; cells `600` (min 3), `1000` (min 5); Ben segment (0,0)→(5,1000).
- L6 leader cells: minute 3 `Ann` (violet chip), minute 5 `Ben` (green chip). Small arrow on the graph near the first
  rest: "Ben goes by" (no dot yet, no number).

**sol1-more** (no chapter)
- L1 row 8: Ann `900 + 900 = 1800`, Ben `1600`; segments to t = 8; y tick 1800.
- L2 leader `Ann`. Row 10: Ann `1800` (resting), Ben `2000`; leader `Ben`; segments to t = 10.
- L3 row 13: Ann `1800 + 900 = 2700`, Ben `2600`; leader `Ann`; segments to t = 13; y tick 2700.
- L4 row 15: Ann `2700` (resting), Ben `3000`; leader `Ben`; segments to t = 15.

**sol1-count** (no chapter)
- L1 the leader column highlights top to bottom: Ann, Ben, Ann, Ben, Ann, Ben (each chip pops as said).
- L2 on the graph, a run stretch highlights; tag "running: Ann gains". L3 a rest stretch highlights; tag
  "resting: Ben gains"; card "≤ 1 change per stretch".
- L4 brackets between consecutive table rows. Only the brackets 3→5, 5→8, 8→10, 10→13, 13→15 go amber (leader changes);
  the 0→3 bracket stays grey, tagged "start: level, not a pass" ("once someone leads").
- L5 count badges `1 2 3 4 5` on the 5 amber brackets AND the 5 amber crossing dots on the graph, in sync with the voice.
  Then `5` in success green, chip (D) lights green, chime at the END of the line (the one strong motion beat).

**sol2** (chapter "Solution 2: track the gap") — clear the table; Figure C axes appear empty.
- L1 title chip "track the gap".
- L2 row `300 − 200 = 100` per minute, tag "Ann gains (running)"; then `100 × 3 = 300` per run.
- L3 row `200` per minute, tag "Ben gains (resting)"; `200 × 2 = 400` per rest.

**sol2-chain** (no chapter) — Figure C draws one segment per line; left panel builds the chain.
- L1 point (0, level) then segment to (3, `Ann +300`); tag `Ann gains 300`.
- L2 segment to (5, `Ben +100`); tag `Ben gains 400`; badge `1` at the zero crossing.
- L3 segment to (8, `Ann +200`); `Ann gains 300`; badge `2`.
- L4 segment to (10, `Ben +200`); `Ben gains 400`; badge `3`.
- L5 segment to (13, `Ann +100`); `Ann gains 300`; badge `4`.
- L6 segment to (15, `Ben +300`); `Ben gains 400`; badge `5`; all five badges glow, `5 passes ✓` (green).
- L7 card "Many rounds? Keep adding the same two gains" with the two step tags `Ann gains 300` / `Ben gains 400` (green outline).

**traps** (chapter "Common traps") — keep the gap graph small at the top right with its 5 badges, choice row at top-left.
- L1 chip A `2` red; on the graph badges 2 and 4 (in Ann's runs, minutes 5–8 and 10–13) highlight violet; tag
  "Ann passes Ben"; `2`.
- L2 Mark on a mini question snippet "…while that one is resting also passes"; badges 1, 3, 5 (in the rests) highlight
  green, tag "Ben passes Ann, once per rest".
- L3 chip B `3` red; badges 1, 3, 5 only; `3`.
- L4 chip C `4` red; graph cut by a dashed red line at minute 13 (end of her last run); badges 1–4 kept; minute `13`
  labelled on the axis.
- L5 the last rest band (13–15) highlights, tag "still inside 15 min"; badge 5 flashes red, tag "missed"; `15`.
- L6 chip E `6` red; three 5-minute brackets each tagged `2?`; `2 × 3 = 6` (red).
- L7 first bracket (0–5) shows only badge 1; tag "only 1 here"; start point tagged "start: not a pass".

**variant** (chapter "Your turn: a new race") — new question card (no choices): "Ann runs 400 meters per minute for
2 minutes, then rests 2 minutes, over and over. Ben jogs 250 meters per minute without stopping. Same start, same
direction. In the first 12 minutes, how many times does one of them pass the other?" Figure A with new chips
`400 m/min · run 2, rest 2` and `250 m/min · nonstop`, dots at the start, NOT moving.
- L1 Mark `400`, `2 minutes`, `rests 2 minutes`. L2 Mark `250`, `without stopping`. L3 Mark `12 minutes`.
- Nothing about the answer: no graph, no gap values, no count before the pause.

**try2** pause card `<Countdown seconds={5}>`, the variant card still visible.

**variant-answer** (chapter "New race: the answer") — Figure C re-scaled for 0–12 min: x(t) = 1010 + 67·t,
y(g) = 560 − 0.4·g (±600 fits 320…800). Points (0,0) (2,`Ann +300`) (4,`Ben +200`) (6,`Ann +100`) (8,`Ben +400`)
(10,`Ben +100`) (12,`Ben +600`). Rest bands 2–4, 6–8, 10–12. Crossings (at t = 3.2, 5⅓, 6.4) get amber badges 1–3
WITHOUT time labels.
- L1 row `400 − 250 = 150` per minute, then `150 × 2 = 300` per run.
- L2 `250 × 2 = 500` per rest. L3 `2 + 2 = 4` min per round, `12 ÷ 4 = 3` rounds; empty gap axes appear.
- L4 segments to t = 2 (`Ann +300`) and t = 4 (`Ben +200`), step tag `Ben gains 500`; badge 1.
- L5 segments to t = 6 (`Ann +100`, tag `Ann gains 300`, badge 2) and t = 8 (`Ben +400`, tag `Ben gains 500`, badge 3).
- L6 badges 1–3 glow ("three switches"); segment to (10, `Ben +100`) stays BELOW the zero line, tag
  `Ann gains 300` + "still behind" (red outline on that segment's end).
- L7 segment to (12, `Ben +600`); big `3` in success green + chime at the END of the line.

**recap** (chapter "Recap")
- L1 card row 1: "Track the gap, one stretch at a time." (mini gap zigzag icon).
- L2 card row 2: "In one run or one rest, the gap only grows or only shrinks." (one stretch with a single arrow).
- L3 card row 3: "Once someone is ahead: every switch of leader = exactly one pass."
- L4 `<SignOff start={at(scene, 3, 0.1)} text="Mind the gap!" />` (0-based line index 3).

## Numbers that must be on screen per line (shown == said)
- intro: none. question L2 300, 3; L3 2; L4 200; L5 15; L7 2, 3, 4, 5, 6. asked: none.
- sol1-table L2 5, 3, 2; L3 300 × 3 = 900; L4 5, 900; L5 200, 600 (min 3), 1000 (min 5); L6 3, 5.
- sol1-more L1 900, 1800, 8, 1600; L2 10, 1800, 2000; L3 13, 900, 2700, 2600; L4 15, 2700, 3000.
- sol1-count L5 1, 2, 3, 4, 5, (D).
- sol2 L2 300 − 200, 100, 3, 300; L3 200, 2, 400.
- sol2-chain L1 300; L2 "Ben gains 400", Ben +100, pass 1; L3 "Ann gains 300", Ann +200, pass 2; L4 "Ben gains 400",
  Ben +200, pass 3; L5 "Ann gains 300", Ann +100, pass 4; L6 "Ben gains 400", Ben +300, pass 5; L7 the two step tags (no new numbers).
- traps L1 2 (A); L3 3 (B); L4 4 (C), 13; L5 15; L6 6 (E), 2, 5, 3 (`2 × 3 = 6`, "every 5 min"); L7 5 ("first 5 minutes"), 1.
- variant L1 400, 2, 2; L2 250; L3 12. variant-answer L1 400 − 250 = 150, 2, 300; L2 250, 2, 500; L3 4, 12, 3;
  L4 300, 500, 200; L5 300, 100, 500, 400; L6 3, 300, 100; L7 600, 3.

## Thumb (`lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"How many passes?"** Figure: Figure A big — the track with Ann (violet) resting,
"zz", and Ben (green) about to go by, chips `300 m/min · run 3, rest 2` and `200 m/min · nonstop`, a `15 min` tag.
Never the distance–time graph with crossings, never 5 or any choice value; no captions, no choice row.

## meta.json text (step 7)
- **title** (65 chars): `AMC 8 Practice: Two Runners, Distance and Time — How Many Passes?`
- **description**:
  ```
  AMC 8 practice problem on speed, distance and time: a runner who sprints and rests vs a steady jogger, solved with a checkpoint table and by tracking the gap. (Level 5 of 5)
  Ann runs fast, then rests. Ben jogs and never stops. In 15 minutes, how many times does one pass the other?
  Vantee tracks who is ahead after every run and rest, shows why each wrong choice is tempting, and gives you a new race to try.

  <chapter lines from tts.py>

  Vantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.

  Sound effects: Freesound (CC0).
  ```
- **pinned_comment**: `Ann runs 300 meters per minute for 3 minutes, then rests 2 minutes, and repeats. Ben jogs 200 meters per minute without stopping. They start together and go the same way. In the first 15 minutes, how many times does one of them pass the other? (The start doesn't count; going by a resting runner counts.)\n(A) 2  (B) 3  (C) 4  (D) 5  (E) 6\n\nComment your answer before you watch the solution!`
