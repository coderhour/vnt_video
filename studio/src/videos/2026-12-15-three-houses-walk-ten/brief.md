# Builder brief: 2026-12-15-three-houses-walk-ten

Question `amc_practice_amc10_mock_test_template:c1-707` (AMC 10, level 5): for how many integers k does
|x − 1| + |x − 5| + |x − k| = 10 have exactly two real solutions? Choices A 11, B 13, C 14, **D 15** (correct_index 3), E 16.
**Answer 15 (D)**: k = −4 … 10 (the outer gap max − min of {1, 5, k} must be < 10, i.e. −5 < k < 11).
Variant: |x + 3| + |x − 4| + |x − k| = 15 → **22** (k = −10 … 11).
Contract: `narration.json` (60 lines, `caption_digits` + `captions` map) + `verify.py` (exact piece solver + grid scan, runs and asserts).
App-first: `meta.json` has `"mp4": "pending"`. Do NOT render video.mp4 (user: no mp4 yet, only for the vnt repo).
Hook pattern: **real-world setup** (assigned): three friends on one road, meeting spot with total walk 10 miles.
Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.
Related older video `2026-11-18-absolute-value-sum` (minimum of a sum of 5 distances) uses the median idea too: different
question, but give this one its own look (a road with houses + a valley graph), not that video's layout.

Line refs are `scene[i]` (0-based line index within the scene).

## Global rules
- Never show 15 as THE answer, highlight choice D, or show a total count of k values before `sol1-cases[7]`.
  In `sol1-cases` show per-case tallies "5 values" only; the sum 5 + 5 + 5 = 15 appears on `[7]`.
- No live numeric readout of the walking total while a dot moves (it would pass through 11, 13, 14, 15, 16 = choice values).
  Only label the specific points named below.
- No running counter while integer dots light up in `sol2` / `variant-answer`; the count appears when spoken.
- Every number spoken is on screen at that moment; captions use the `captions` map (|x − 1| etc. as maths).
- Math ≥ 48 px, one idea per KaTeX row, rows end before x ≈ 1880, stage above y ≈ 860. Trap red `#ef4343`, correct green
  `#21c45d`, primary `#0cc281`, secondary `#7b61ff` (use secondary for house k and anything about k).

## Shared figures
**Road** (number line, horizontal): integer ticks, labels only at the named points. Houses = small house icons sitting on
the road at 1 and 5 (primary) and k (secondary, labelled "k"). A meeting-spot dot "x" (dark) with thin walk arrows from x to
each house (only in `asked` / `sol1-valley[1..5]`). Positive to the RIGHT ("going right" = bigger k).

**Valley graph** for k = 10 (sol1, reused in traps): y = |x − 1| + |x − 5| + |x − 10| (same formula as verify.py).
- Plot window x ∈ [−1, 12], y ∈ [0, 16]; unequal scales are fine (≈ 75 px per x unit, ≈ 36 px per y unit). Road sits under the
  plot with the same x scale (x-axis = road).
- Corners: (1, 13), (5, 9), (10, 14). Curve clipped at y = 16: drawn from x = 0 (y = 16) to x = 32/3 ≈ 10.67 (y = 16).
  Slopes −3 (x < 1), −1 (1–5), +1 (5–10), +3 (x > 10).
- Level line y = 10 dashed, label "10". Crossings at (4, 10) and (6, 10) — NOT at corners (checked). Floor (5, 9).
- The middle house 5 is NOT the midpoint of 1 and 10 (5.5), so the picture doesn't suggest "floor at the centre". Keep it.
- Don't label the corner values 13 and 14 (they are choice values); label only the floor "9" and level "10".

**Edge valleys** (sol2[6..7], traps[5]): same style, smaller.
- k = 11: corners (1, 14), (5, 10), (11, 16). Floor (5, 10) sits ON the level line: one dot, label "touches".
- k = −5: houses −5, 1, 5; corners (−5, 16), (1, 10), (5, 14). Floor (1, 10) on the level line: one dot.
  Window for this one x ∈ [−6, 7].

## Scenes
**intro** (chapter "The question", ≤ 8 s). From frame 0: road with houses at mile 1, mile 5 and a purple house "k" (at 8, say,
unlabelled position number; it may glide a little left/right with a "?" to show k varies). `intro[1]`: a meeting dot appears with
three walk arrows to the houses and a pill "total walk = 10 miles". Real-world story only; no answer, no counts.

**question** (full question card by ~8 s): KaTeX |x − 1| + |x − 5| + |x − k| = 10, "exactly two real solutions",
"how many integers k?", choices row A 11 · B 13 · C 14 · D 15 · E 16. Highlight each choice as read (`[3]`, `[4]`).
`[0]` is the shared name line. `[2]`: Mark-sweep the three |…| terms as they are read.

**asked**: `[0]` box |x − 1| on the card → on the road a bracket from x to 1 labelled "distance". `[1]`: three brackets from x
to houses 1, 5, k (colours match the terms) and the card's left side labelled "total walk". `[2]`: Mark-sweep "exactly two"
and "= 10"; two ghost meeting dots with "?" (no positions implied).

**try1**: pause card, `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-valley** (chapter "Solution 1: find the valley floor"): road with houses at 1, 5, 10 (`[0]`, k house moves to 10, label
"k = 10"), valley plot above it.
- `[1]`: walker dot at x = −1 on the road, three arrows all pointing toward the houses (green "closer").
- `[2]`: walker steps right; the curve self-draws from x = 0 to x = 1; slope badge "−3 per mile". (No total readout.)
- `[3]`: walker passes 1; arrow to house 1 turns red "farther"; curve draws 1 → 5; badge "−1 per mile" (= −2 + 1 shown small).
- `[4]`: walker passes 5; two red, one green; curve draws 5 → 10; badge "+1 per mile".
- `[5]`: walker passes 10; curve draws to 32/3; badge "+3 per mile"; label "valley".
- `[6]`: floor dot at (5, 9); row 4 + 0 + 5 = 9 (brackets from 5 to 1 = 4, to 5 = 0, to 10 = 5 on the road).
- `[7]`: bracket over the road from 1 to 10 labelled "gap = 9"; house 5 glows "walks 0".
- `[8]`: dashed level line y = 10; two green dots at (4, 10) and (6, 10); labels x = 4, x = 6.
- `[9]`: arrows "down" on the left side, "up" on the right; note "at most 2 crossings".
- `[10]`–`[11]`: three mini sketches side by side: floor below 10 → 2 dots; floor = 10 → 1 dot (touch); floor above 10 → 0 dots.
  Under them a rule card "floor < 10 ⇒ exactly 2". Keep that rule card pinned top-right through `sol1-cases`.

**sol1-cases**: road from −7 to 13 with houses 1 and 5; purple k house moves per case.
- `[0]`: row "floor = outer gap < 10".
- `[1]`–`[2]`: k inside [1, 5] (shade 1..5 primary); bracket 1–5 "gap 4"; integer dots 1, 2, 3, 4, 5 light green; tally "5 values".
- `[3]`: k right of 5; bracket 1 → k "k − 1"; row k − 1 < 10. `[4]`: row k < 11; dots 6…10 green; open red circle at 11; tally "5 more".
- `[5]`: k left of 1; bracket k → 5 "5 − k"; row 5 − k < 10. `[6]`: row k > −5; dots −4…0 green; open red circle at −5; tally "5 more".
- `[7]`: row 5 + 5 + 5 = 15; Answer reveal (chime at END of the line), choice D chip green.

**sol2** (chapter "Solution 2: fit them in a window"): road from −7 to 13, houses 1 and 5.
- `[1]`: a translucent window bar "shorter than 10 miles" containing 1 and 5.
- `[2]`: window anchored at mile 1 stretches right to 11 (open circle at 11, "less than 10 miles"); row k < 11.
- `[3]`: window anchored at mile 5 stretches left to −5 (open circle at −5); row k > −5.
- `[4]`: row −5 < k < 11; integer dots −4 … 10 appear (green), −5 and 11 hollow.
- `[5]`: group braces under the dots: "4 negatives" (−4…−1), "0", "10 positives" (1…10); then "= 15".
- `[6]`: small k = 11 edge valley (see Shared figures), single dot touching at (5, 10), label "1 spot".
- `[7]`: small k = −5 edge valley, single dot at (1, 10), "1 spot".
- `[8]`: "when to pick" card: "know the floor rule → count a window".

**traps** (chapter "Common traps"): one trap card per choice, red header with the choice letter and value.
- `[0]`–`[1]` B 13: card "15 − 2 = 13 (skipped k = 1, k = 5)". Road: house k slides onto house 1 (two roofs stacked), gap bracket 1–5
  "still 4". Mini valley for k = 1: y = 2|x − 1| + |x − 5|, corners (1, 4), (5, 8); level 10 crossings at x = −1 and x = 17/3 —
  two green dots (no coordinate labels needed).
- `[2]`–`[3]` C 14: card "k < 10 → −4 … 9: 14 values"; then the k = 10 valley from Solution 1 returns (floor 9, dots at 4 and 6), tag "counts!".
- `[4]`–`[5]` E 16: card "−5 … 10: 16 values"; k = −5 edge valley, single touching dot, "1 spot, not 2".
- `[6]`–`[7]` A 11: road with houses 1, 5; red dot at the midpoint 3 labelled "midpoint"; row 4 + |3 − k| < 10 → −2 ≤ k ≤ 8;
  card "11 values".
- `[8]`: the k = 10 valley again: red dot at (3, 11) labelled "x = 3: 11" vs green floor (5, 9) labelled "floor 9"; "middle HOUSE".
  (11 here is a total, shown only on this line as the spoken value.)

**variant** (chapter "Your turn: a variant"): card |x + 3| + |x − 4| + |x − k| = 15, "exactly two real solutions — how many
integers k?"; road with houses at −3 and 4 and a purple k. **try2**: `<Countdown seconds={5}>`, variant card still visible.

**variant-answer**: road from −14 to 15.
- `[0]` rule card "outer gap < 15". `[1]` window from −3 right to 12 (open circle), row k < 12.
- `[2]` window from 4 left to −11 (open circle), row k > −11. `[3]` row −11 < k < 12 → −10 … 11, dots appear.
- `[4]` braces "10 negatives", "0", "11 positives" → "= 22", green Answer (chime at line end).

**recap** (chapter "Recap", hold 2.0): two rule cards: "Sum of 3 distances: lowest at the middle point = outer gap" and
"Exactly 2 solutions ⇔ floor < target · check the edges". `recap[2]`: `<SignOff start={at('recap', 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` export on `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 10 Practice". Hook (96 px): **"Think It's 16?"** with 16 in red.
- Figure, big: the road with three house icons at 1, 5 and a purple "k?" house with ↔ arrows, and above it the equation
  |x − 1| + |x − 5| + |x − k| = 10 in a box. Optionally a faint valley curve with a dashed level line (no dots, no labels).
  No answer, no choices row, no captions. Check readability at 0.25 scale.

## Packaging (meta.json written; description has the "CHAPTERS" placeholder line for the chapter list)
Title + thumb-hook pairs considered:
1. "Exactly Two Solutions: How Many k? | AMC 10 Absolute Value" / "Think It's 16?"  ← chosen
2. "Three Houses, 10 Miles: How Many k? | AMC 10 Absolute Value" / "Two Spots Only?"
3. "|x − 1| + |x − 5| + |x − k| = 10: How Many k? | AMC 10" / "Think It's 16?"
4. "Why k = −5 Doesn't Count | AMC 10 Absolute Value Equation" / "Two or One?"
5. "Sum of Distances = 10: Two Solutions? | AMC 10 Algebra" / "How Many k?"
#1 beat #2: it carries the words people search ("exactly two solutions", "absolute value") in the hook + tail, while #2's story
hook doesn't say it's an equation; #4 gives the edge case away. Thumb hook shares no key word with the title.
Query test: "AMC 10 absolute value equation exactly two solutions", "|x-1|+|x-5|+|x-k|=10", "sum of distances absolute value
how many k" — key words in the title or the first description lines.
