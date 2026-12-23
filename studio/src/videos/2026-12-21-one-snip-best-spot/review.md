# Review: 2026-12-21-one-snip-best-spot (independent, Opus)

Verdict: **FIXES 2 MUST + 5 NICE**. No math error.

## Checked and OK
- **Math**: re-solved blind. Folded square: 2 fold sides (top, right), 2 open sides, corner K = 4 paper corners. A part touching
  no fold → 4 pieces, one fold → 2, both folds → 1. Two parts per cut: the best is 4 + 1 = 5 (corner-K snip); through C 2 + 2 = 4;
  every other kind ≤ 3. Answer 5 (D). Variant (one fold, 2 layers): 2 + 1 = 3. `verify.py` re-run: ALL OK. Every trap story is true
  as spoken (E 4×2 = 8 with no joins; C corner bits only; A diamond hole + frame = 2; B straight across = 3 strips).
- No answer leak: no 5 / ✓ / 4+1 before sol1-open L4 ("5 pieces", tally 5 and chime all keyed to "five"); variant cards show no cut,
  "3 pieces" only at "Three!"; no lengths, so nothing off-scale. Pause cards show F / the rectangle.
- Packaging: intro 6.1 s; prompt card + choices at question L1 (6.1 s); hook has no size claim and names no method; title
  "Where Should the Snip Go? | AMC 8 Paper Folding" (47 chars, no answer); thumb "Aim the Scissors?" shares no word with the title,
  reads at 320 px wide, shows three NON-corner candidate cuts (not the key corner-K cut) and no numbers; description per §7, chapters
  match timeline (0:52, 2:30, 3:12, 3:51, 4:12, 4:42, all ≥ 10 s), "(Level 5 of 5)", pinned_comment present, meta.json valid,
  `"mp4": "pending"`; duration ≈ 5:00.
- Builder's open item **sol2 L6 "1 + 4 = 5" hold**: "5" appears at "five" (scene frame 1161), scene ends at 1253 → 3.1 s on screen. OK.
- Text sizes all ≥ 48 px; tally board ends at x = 1880; nothing over y ≈ 860 except captions.
- Visuals differ from the two other fold videos in this batch (quarter-fold-cut: folds left/bottom, diagonal, perimeter;
  snowflake: diagonal fold, hole area). Colour code, fan of layer cards and tally board are this video's own.

## Fix list
1. **MUST — sol2 L5 → L6, result "touches both folds → 1" (and "→ 2") flashes < 1 s.** "just one" is spoken at scene frame 932;
   the whole first `<Win to={l6}>` fades out at 954–962, so "→ 1" is on screen ~0.75 s (rule: every spoken result ≥ 2 s). It also
   leaves L6's "2 + 2 = 4" / "1 + 4 = 5" without the rules they come from (kid test).
   Fix in `Sol2`: move the three Parts rows `touches no fold → 4 pieces` (y 555), `touches 1 fold → pairs join → 2` (y 650) and
   `touches both folds → 1` (y 735) OUT of the first `<Win>` and drop their `end={l6}`, so they stay through L6 next to the
   Cut-7 square (x 170–470) and the sums (x 620, y 230 / 380). Leave the "no fold → 4 pieces" row dimmed from L(4) as now, but
   un-dim it for L6 (its 4 is used in "1 + 4"): e.g. a second, undimmed copy of that row with `parts` start = `l6`. Move the "the most" chip from (920, 520) to (980, 392), right of "1 + 4 = 5", so it does
   not hit the row at y 555.
2. **MUST — traps L4 (A · 2): "+ frame = 2 pieces" is in focus ~0.8 s.** "frame" is spoken at scene frame 768, the line ends
   at 783 and the A card + its Parts dim at `L(4)` = 793, so the line-end still shows only "hole". Fix: in `Traps`, A card
   `dimAt={L(4) + 45}` and the A `Parts` `dimAt={L(4) + 45}` (the B card's own content only starts at "three", L(4) + ~20).
3. **NICE — intro name "Howard" vs snowflake-snip-hole's "Harvey"** (same batch, same topic, both H-two-syllable boy names:
   viewers binging the fold videos will mix them up). Rename to a name not in hooks.txt with a different initial, e.g. "Nadia":
   intro line "Nadia gets one snip through her folded paper. Where would you aim it?" (12 words), `Chip` text in `Intro`,
   re-voice the intro line, update the hooks.txt row.
4. **NICE — question L2 wording copies snowflake-snip-hole's L2 template** ("In this AMC 8-style puzzle, a … square is folded in
   half, then in half again."). Reword: "This AMC 8-style puzzle starts with a paper square, folded in half twice." Meaning unchanged;
   the `wf(scene, 1, …)` keys in `Question` must follow the new words ('paper square' stays; fold 1 at "folded",
   fold 2 at "twice"); re-voice the line.
5. **NICE — sol1-open L3 chip "1 middle piece" shows a 1 that is never spoken** ("plus the big piece in the middle"). Change the
   chip text to "big middle piece" (keeps "4 corner bits" + "big middle piece", still no sum shown).
6. **NICE — confetti over the answer badges.** sol1-open L4: `<Confetti x={SO.ox + 300} y={150}>` sits on the "5 pieces" badge
   (y 96–196), the line-end still shows "5 pi*ces" under the burst. Move it to y = 330 (inside S, below the badge). Same in
   variant-answer: `<Confetti x={880} y={560}>` bursts over the "1 piece" chip; move to y = 720 (under the "3 pieces" badge).
7. **NICE — narration.json `"title"` is stale** ("Where Should the Snip Go? | AMC 8-Style Level 5"); set it to meta.json's
   "Where Should the Snip Go? | AMC 8 Paper Folding". Optional: variant-answer L4 caption reads "2 pieces plus one piece"
   (mixed digits/words); add a `captions` entry "2 pieces plus 1 piece. So the greatest number is…".

## Fixed
1. done: sol2 rows (no fold / 1 fold / both folds) moved out of the first Win, stay through L6; undimmed copy of "no fold → 4 pieces" from L6; "the most" chip at (980, 392).
2. done: traps A card + Parts dimAt = L(4) + 45.
3. done: Howard → Nadia (narration, Intro chip, script.md, brief.md, hooks.txt corrected row appended); intro re-voiced, name_check ok.
4. done: question L2 reworded; fold-2 key now 'twice'; re-voiced, all lines match.
5. done: chip "big middle piece".
6. done: confetti moved to y 330 (sol1-open) and y 750 (variant-answer).
7. done: narration title fixed; caption "2 pieces plus 1 piece. …" added. words.json re-aligned; meta chapters updated (2:29, 3:11, 4:41).
