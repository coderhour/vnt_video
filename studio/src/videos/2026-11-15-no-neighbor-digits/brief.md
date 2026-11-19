# Builder brief: 2026-11-15-no-neighbor-digits

Contract: `narration.json` + `verify.py` (re-run `python3 verify.py` after any reword). Don't change any maths or meaning.
Question: bank `amc_practice_amc8_mock_test_template:c2-271` (no figure in the bank; we draw our own). AMC 8-style, Level 5.
Hook pattern = surprise ("a pentagon hides inside" — true, shown in sol2). 59 lines (~6:40).
Copy structure from `2026-11-15-marbles-red-ahead` (newest layout) and `2026-10-29-dot-grid-squares` (counting visuals).

## Visual language for this video
- **Digit tiles**: rounded squares ~120 px, digit 72 px Nunito bold, one colour per digit (keep it everywhere, tiles AND map dots):
  1 `#0cc281`, 2 `#7b61ff`, 3 `#f59e0b` (3 is the star — give it a soft glow when it is "placed"), 4 `#0ea5e9`, 5 `#ec4899`.
  Digits are also written inside, so colour is never the only cue.
- **A number** = a row of 5 tiles with small gaps. "Bad pair" = red `#ef4343` ✗ in the gap; "good pair" = small green ✓ in the gap.
- **Leaf counter**: every finished good number lands in a "found" tray on the right, as a small 5-tile row. Use it in sol1 so the
  14 builds up visibly (4 → 8 → 10 → 12 → 14). The running count label appears only as narrated (see leak rules).
- Stage above y ≈ 860. Rows ≥ 48 px.

## ANSWER LEAK rules
- No "14", no highlighted choice D, before sol1-middle L7 ("Eight plus six… fourteen! Choice D"). The tray can show tiles before
  that, but no total label other than the ones narrated: "4" (sol1-ends L6), "8" (L7), "6" (sol1-middle L6). Chime at END of L7.
- The intro may show the five tiles sliding into pentagon formation (dots only, NO lines and no counts). That's the hook, not the answer.
- Variant: no 20 before variant-sol L6. Partial counts only as narrated (4, 2, 6, 6, 3/2/3).

## Scenes (key visuals per line)
- **intro** (frame 0): the five tiles 1 2 3 4 5 in a row, centre stage. L1: they shuffle into 1 3 5 2 4, small green ✓ pops in each
  gap one by one; a red ✗ demo between a "2 3" ghost pair to the side is optional. L2: the five tiles lift off the row and glide to
  the corners of a regular pentagon (order around the ring: 1, 3, 5, 2, 4), a faint dashed pentagon outline appears, "?" next to it.
  Total ≤ 20 words / ≤ 8 s.
- **question**: full prompt card (KaTeX): "The digits \(1,2,3,4\) and \(5\) are each used once to make a five-digit number. No two digits
  that differ by \(1\) may be next to each other. How many such numbers are there?" Choices A 8, B 10, C 12, D 14, E 16 (neutral).
  On screen by ~8 s (= start of this scene). L5 choices pulse one by one. L6 "Hi, I'm Vantee." nothing new.
- **asked**: L1 four "can't touch" pair chips in red: `1–2`, `2–3`, `3–4`, `4–5` (appear as spoken). L2 row 1 3 5 2 4 with each gap's
  difference shown under it (2, 2, 3, 2) and green ✓ per gap. L3 goal chip "count ALL good numbers".
- **try1**: PauseCard, `Countdown seconds={5}`, prompt + choices visible.
- **sol1**: L1 title chip "Place the pickiest digit first". L2 a neighbour table, one row per digit (tile + "can sit next to:" tiles):
  `1: 3 4 5` · `2: 4 5` · `3: 1 5` · `4: 1 2` · `5: 1 2 3`. Highlight rows 1 and 5 ("3 each"), then rows 2, 3, 4 ("only 2").
  L3 row 3 glows; its friends 1 and 5 enlarge. L4 five empty slots; tile 3 hops to slot 1 ("end: 1 neighbour"), then to slot 3
  ("middle: 2 neighbours"). Keep the table small at top-right for the next two scenes.
- **sol1-ends**: build a small tree left→right from a "3" root in slot 1:
  ```
  3 ─ 1 ─ 4 ─ 2 ─ 5    → 31425   (L2 branch 1→{4,5}; ghost "2" after 1 with ✗ "2 can't touch 1"; L3 leaf)
        └ 5 ─ 2 ─ 4    → 31524   (L3: after 5, ghost 4 ✗; 2 forced, then 4)
    └ 5 ─ 1 ─ 4 ─ 2    → 35142   (L4 branch 5→{1,2}; ghost "4" after 5 with ✗; L5 leaf)
        └ 2 ─ 4 ─ 1    → 35241   (L5: after 1 ghost 2 ✗ → 4 forced; after 2 ghost 1 ✗ → 4 forced)
  ```
  In L3/L5 "forces" = the forced tile slides in with a small arrow, the other ghost shows ✗. L6 the 4 leaves drop into the tray, label
  "3 first: 4". L7 each row flips (tiles reverse with a mirror animation): 52413, 42513, 24153, 14253 → tray, label "ends: 8".
- **sol1-middle**: L1 three empty slots `_ 3 _` with 1 and 5 flying into the two neighbour slots. L2 the block `1 3 5` gets a rounded
  outline, then flips to `5 3 1` and back ("or backwards"). L3 two red rule chips: "4 can't touch 5", "2 can't touch 1".
  L4 five slots, block at slots 1–3: `1 3 5 | 2 4` (2 slides next to 5, a ghost 4 there shows ✗) and `5 3 1 | 4 2` → tray.
  L5 block at slots 2–4: `4 | 1 3 5 | 2` and `2 | 5 3 1 | 4` → tray. L6 block at slots 3–5 = L4's rows read
  backwards: `4 2 | 5 3 1` (= 42531) and `2 4 | 1 3 5` (= 24135) → tray; row `2 + 2 + 2 = 6`.
  L7 row `8 + 6 = 14`, Answer chip "14", choice D highlight; chime at END of line.
- **sol2** (the strong motion beat = L4, the pentagon reveal):
  L1 title "Friendship map". L2 five dots in a plain circle in order 1, 2, 3, 4, 5 (clockwise from top). L3 draw the six lines as
  spoken: 1–3, 1–4, 1–5; 2–4, 2–5; 3–5. With this placement the lines cross — that's the point. L4 the dots glide (lines stretch
  with them) to the ring order 1 (top), 3, 5, 2, 4 clockwise: now the outer sides are 1–3, 3–5, 5–2, 2–4, 4–1 and no lines cross.
  Label "pentagon!". L5 the five sides pulse green, the inside diagonal 1–5 turns purple `#7b61ff`, label "shortcut".
  L6 a marker travels 1→3→5→2→4 along sides, each visited dot fills; the row "1 3 5 2 4" writes underneath.
  L7 marker starts at dot 1 going clockwise, then (fast) counter-clockwise: 1 3 5 2 4 and 1 4 2 5 3. Ghost the other start dots.
  L8 row `5 × 2 = 10` (5 starts × 2 directions). L9 shortcut glows; dot 3 with its two lines (to 1 and 5) highlighted, and a small
  ✗ demo "1–3–5 + shortcut = loop". L10 two trips drawn in purple: 3→1→5→2→4 and 3→5→1→4→2, rows `31524`, `35142`, then their
  backwards rows `42513`, `24153` (row label "+ backwards = 4"). L11 row `10 + 4 = 14` (small check, no chime) + badge
  "rule about neighbours → draw the map".
- **traps**: four cards, wrong value big in red, a small fix line.
  L1 "8 = ends only" with the 8 tray rows; ✗ "3 can sit in the middle". L2 "10 = ring trips only" with the pentagon, shortcut dashed red.
  L3 "12 = 8 + front 2 + back 2", the centre block `4 1 3 5 2` / `2 5 3 1 4` missing (red dashed outline). L4 "16 = 8 + 8".
  L5 fix: `_ 1 3 5 _` squeeze picture, "2 per spot × 3 = 6". L6 habit chip "pickiest digit first · check every spot".
- **variant**: card "Digits 1, 2, 3, 4, **6**, each once. No two digits that differ by 1 side by side. How many numbers?" Tiles with
  the 6 in a new colour (`#64748b` slate) and a "new!" tag. try2 PauseCard seconds=5.
- **variant-sol**: L1 mini table row `3: 1 6`. L2 `3 1 _ _ _`, row `3! = 6` orders of 2, 4, 6, ✗ on the two where 2 follows 1
  (31246, 31264), row `6 − 2 = 4`. L3 `3 6 _ _ _` → `36142`, `36241` (4 between 1 and 2), label "2". L4 row `4 + 2 = 6`, flip → "6 more",
  `6 + 6 = 12`. L5 block `1 3 6` at three spots with counts `3`, `2`, `3`: front 13624, 13642, 63142; centre 41362, 26314;
  back = the front ones read backwards (42631, 24631, 24136). Row `3 + 2 + 3 = 8`. L6 `12 + 8 = 20` Answer chip, chime at END.
- **recap**: 2 rule rows ("Can't be neighbours? → place the pickiest digit first", "try every spot: ends and middle, count each case")
  + the small pentagon map on the side. `<SignOff start={at(scene, 2, 0.1)} text="See you at the next puzzle!" />` on line index 2.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook (96 px): **"Which digits can touch?"** Figure: five big
digit tiles `1 2 3 4 5` in a row with a red ✗ between 2 and 3, and a faint pentagon of five dots (no lines) behind. NO 14, no
choice row, no numbers list.

## Packaging (write `videos/2026-11-15-no-neighbor-digits/meta.json`)
- title: `AMC 8 Practice: Counting Digit Arrangements — A Hidden Pentagon` (63 chars)
- description:
  ```
  AMC 8 practice problem on counting digit arrangements with a neighbor rule, solved with casework and a friendship map (Level 5 of 5).
  The digits 1 to 5 make a five-digit number, and no two digits that differ by 1 may sit side by side. How many numbers work?
  We place the pickiest digit first, then turn the rule into a pentagon and count the trips around it.
  Plus the trap behind every wrong choice, and a variant to try yourself.

  CHAPTERS
  ```
  (replace the literal CHAPTERS line with the tts.py chapter list)
- pinned_comment: `The digits 1, 2, 3, 4 and 5 are each used once to make a five-digit number, and no two digits that differ by 1 may be next to each other. How many such numbers are there? Comment your answer before you watch the solution!`
- created `2026-11-15`, question_id `amc_practice_amc8_mock_test_template:c2-271`, posts `[]`, no `status`.
