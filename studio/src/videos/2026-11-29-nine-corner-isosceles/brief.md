# Build brief: 2026-11-29-nine-corner-isosceles

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-566` (difficulty 5). Answer **30** (choice B,
index 1). Variant (regular 12-sided polygon) answer **52**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "How many isosceles triangles have all three vertices among the 9 vertices of a
regular 9-sided polygon? (Equilateral triangles count as isosceles.)"
Choices (in this order, lettered A–E as usual): A 27, B 30, C 33, D 36, E 39.

Hook pattern: **question-first** ("How many triangles with two equal sides hide among these nine corners?"). No size claim,
no method named, rules out no choice. Trap-first was not used because the bank's most tempting traps (33, 36) and 27 sit
next to the answer.

## Figure (no off-scale rule here)
The bank has no SVG. Draw a **regular** 9-gon: nothing is labelled with a length, sum or area, so no figure can act as a
ruler and the off-scale rule does not apply. The polygon must NOT be distorted (regularity is the premise).
- Main figure: centre (520, 450), radius 290. Vertex k (k = 0…8) at angle −90° + 40°·k (screen coords, clockwise from the
  top): x = 520 + 290·cos θ, y = 450 + 290·sin θ. Vertex 0 at the top, so the mirror axis from vertex 0 is vertical.
  Faint circle (the circumcircle) behind it, polygon edges in light grey, vertices as 18 px dots in text colour. No vertex
  labels (the narration never names a vertex).
- Variant figure: regular 12-gon, same centre/radius, vertex k at −90° + 30°·k; vertex 0 on top, vertex 6 straight below.
- In solution scenes, the figure may shrink to radius ~230 on the left (centre ≈ (480, 440)) with a right panel for rows
  (x from ~900 to 1880).
- Step colours: the 4 mirror pairs of sol1 use 4 distinct colours (pair at 1 step teal `#0cc281`, 2 steps purple `#7b61ff`,
  3 steps amber `#f59e0b`, 4 steps blue `#3b82f6`); equilateral triangles in pink/magenta `#e14ba0` (not error red, they
  are correct triangles).

## Global rules
- Full question card AND the five choice chips (A 27 … E 39) are on screen from question L1 (≈ 5–6 s), so both are up by ~8 s.
  Question L4 only highlights each chip as its value is spoken.
- Before sol1-apex: no triangle drawn on the figure, no axis, no pairing lines, and none of "4", "36", "3 equilateral" on
  screen. Intro/question may only pulse the nine corners.
- Never show 30, a ✓ on chip B, or "36 − 6" before sol1-repeats L6 (the row `36 − 6 =` appears on L6, `= 30` and the green
  chip only on L7). Chime at the END of L7.
- Never show the variant's answer 52, "60 − 8", "5 pairs", "4 equilateral" before variant-answer; the variant and try2 cards
  show only the 12-gon and the question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Counting many copies: rotate ONE triangle around the polygon with faint ghosts and a ×n counter. Never pop 36 (or 27)
  triangles on screen at once, and never draw a mesh of overlapping outlines.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Trap cards use error red `#ef4343`; correct
  counts success `#21c45d`.

## TTS notes
- sol2 L4 is a list of bare numbers ("Gaps of one, one, seven. Two, two, five…"). If `--check` drops or merges a digit,
  give each a noun ("the gaps one, one, seven") and report the change.
- The two lead-in lines end with `<short pause>`; drop the tag if `--check` complains (the line gap gives the beat).
- "isosceles" / "equilateral": if misheard, reword minimally and report.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the 9-gon big, centre stage (centre (960, 430), radius 300). The nine corner dots pulse gently one after another.
A small "2 equal sides?" chip with two matching tick marks near the figure. Numbers: 2, 9.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): figure slides left (centre (480, 420), radius 260); the full prompt card + choice row (A 27,
  B 30, C 33, D 36, E 39) appear on the right. Full question and choices on screen from here.
- L2: highlight "9 vertices of a regular 9-sided polygon" in the prompt. Numbers: 9.
- L3: highlight "isosceles" and "(Equilateral triangles count as isosceles.)". Numbers: 3.
- L4: each chip pops as spoken: 27, 30, 33, 36, 39.

### asked, 2 lines
Right panel "What we know":
- L1: row "Regular: all sides equal, all corners on one circle". On the figure: tick marks on all 9 edges, the circumcircle
  brightens. No numbers.
- L2: row "Isosceles: at least 2 equal sides" and a small row "Equilateral (all 3 equal) counts too". Numbers: 2, 3.
  Don't draw any triangle on the 9-gon here.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-apex (chapter "Solution 1: count from the top corner"), 7 lines
Figure left (centre (480, 440), radius 230), right panel for rows.
- L1: a small generic isosceles triangle icon in the panel: two equal sides with tick marks, the corner between them marked
  "top". No numbers beyond the 2 in "two equal sides" (show "2 equal sides").
- L2: vertex 0 (top) turns green with a "top" tag; the other eight dots brighten. Numbers: 8.
- L3: dashed vertical axis from vertex 0 through the centre to the bottom edge. Small curved mirror arrows link vertex 1↔8
  and 2↔7 as examples. No numbers.
- L4: draw triangle 0-1-8 (teal) with tick marks on the two equal sides 0-1 and 0-8. No numbers.
- L5: pulse each mirror pair together (step labels come on L6) to show they are the only equal-distance matches. Row: "same distance ⟺ mirror pair". No numbers.
- L6: the four pairs light one per phrase: (1,8) teal "1 step", (2,7) purple "2 steps", (3,6) amber "3 steps", (4,5) blue
  "4 steps", each with its triangle from vertex 0 drawn as the phrase is said (keep earlier ones as faint ghosts). Then row
  "4 pairs → 4 triangles". Numbers: 1, 2, 3, 4.
- L7: the "top" tag rotates around the nine corners (step every ~0.3 s), the 4-triangle fan rotating with it as faint
  ghosts, counter "×9". Then row `9 × 4 = 36` (white/neutral, not green). Numbers: 4, 9, 36.

### sol1-repeats, 7 lines
- L1: row "exactly 2 equal sides → 1 top → counted once" with triangle 0-2-7 (one top marked). Numbers: 2, 1.
- L2: draw equilateral triangle 0-3-6 (magenta), tick marks on all three sides. Numbers: 3.
- L3: the "jump 3 steps" path: from vertex 0 hop to 3, 6, back to 0 (arc arrows "+3"), then 1-4-7 and 2-5-8 appear
  (three magenta shades). Row "3 equilateral triangles". Numbers: 3, 9.
- L4: focus 0-3-6: each of its three corners gets a "top" tag in turn with a tally 1, 2, 3; then "should be 1" and
  "2 extra". Numbers: 3, 1, 2 (the tally digits 1, 2, 3 are part of "three times").
- L5: row `3 × 2 = 6 extra`. Numbers: 3, 2, 6.
- L6: row `36 − 6 =` (no result yet). Numbers: 36, 6.
- L7: `= 30` appears, chip B (30) turns green with a ✓ (strong motion beat), chime at line end. Numbers: 30.

### sol2 (chapter "Solution 2: sort by shape"), 8 lines
Figure left with triangle 0-1-8 drawn (a 1,1,7 example).
- L1: walk a highlight around the circle from vertex 0 clockwise; the three arcs between the corners of 0-1-8 get colour
  bands. Numbers: 3, 9.
- L2: the row "gaps add to 9" (bands only, no gap labels yet: the voice says only the total). Then tick marks on the two
  sides over the two equal bands and the row "2 equal sides ⟺ 2 equal gaps". Numbers: 9, 2.
- L3: row "equal + equal + third = 9". Numbers: 9.
- L4: four shape cards appear one per phrase, each a mini 9-gon with its triangle and gap labels: (1,1,7) teal,
  (2,2,5) purple, (4,4,1) blue, (3,3,3) magenta. Numbers: 1, 7, 2, 5, 4, 3.
- L5: the 1,1,7 triangle rotates one corner at a time around the big figure, ghosts left behind, counter ×1 … ×9.
  Numbers: 1, 7, 9.
- L6: counters "×9" appear under the 2,2,5 and 4,4,1 cards (quick rotations optional); then the 3,3,3 card rotates: after
  3 steps it lands on itself, counter stops at "×3". Numbers: 2, 3.
- L7: row `3 × 9 = 27`, `27 + 3 = 30` (green 30). Numbers: 3, 9, 27, 30.
- L8: "When to use it" pill: "a list you can check shape by shape". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its letter and value; voiced card full opacity, others dimmed.
- L1 (D 36): row `9 × 4 = 36` with "no fixing"; a magenta equilateral triangle with "×3" badge. Numbers: 36, 3.
  (Bank choice_note, so it is stated as fact.)
- L2 (C 33): row `36 − 3 = 33` struck; beside it the correct "each: 2 extra copies, not 1". Numbers: 33, 3, 2, 1.
  (Bank choice_note.)
- L3–L4 (A 27, a "what you'd get if" story): L3 shows "leave out the equilateral triangles" with the three magenta
  triangles fading. L4: row `36 − 9 = 27` with a small note "all 9 of their counts", then a green note "Equilateral counts!"
  and strike the 27 row. Numbers L3: 27. L4: 36, 9, 27.
- L5–L6 (E 39): row `36 + 3 = 39` struck; L6: the 36 fan with the three magenta triangles glowing inside it, "×3 each".
  Numbers L5: 39, 3, 36. L6: 36, 3.

### variant (chapter "Your turn: twelve corners"), 2 lines
The regular 12-gon big, centre stage, corners pulsing; card "Regular 12-sided polygon: how many isosceles triangles?
(Equilateral counts.)". Numbers: 12, 3 (in "all 3 corners"). No choices, no hints, no axis.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Twelve corners: the answer"), 6 lines
- L1: vertex 0 green "top"; vertex 6 (straight below) outlined; "11 left". Numbers: 11.
- L2: vertex 6 gets a grey "no partner" tag; the five pairs (1,11), (2,10), (3,9), (4,8), (5,7) light one by one with
  mirror arrows; row "10 → 5 pairs". Numbers: 10, 5.
- L3: row `12 × 5 = 60` (rotate the fan with a ×12 counter, ghosts only). Numbers: 5, 12, 60.
- L4: equilateral triangles 0-4-8, 1-5-9, 2-6-10, 3-7-11 appear (magenta shades), "+4" hop arcs on the first; row
  "4 equilateral, each counted 3 times". Numbers: 4, 3.
- L5: rows `4 × 2 = 8 extra`, then `60 − 8 =` (no result). Numbers: 2, 8, 60.
- L6: `= 52` big, green badge "52 triangles", chime at line end. Numbers: 52.

### recap (chapter "Recap"), 3 lines
- L1: card "Count each isosceles triangle from its top corner." (with the small fan icon). No numbers.
- L2: card "Fix shapes with more than one top: an equilateral triangle has 3!". Numbers: 3.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="So long for now!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Two Equal Sides?"**. Figure: the regular 9-gon big with ONE isosceles triangle
(0-2-7, purple) drawn with tick marks on its two equal sides, the nine dots glowing. No equilateral triangle (it would hint
the overcount). Never 30, no choice row, no count.

## Title + thumb-hook candidates
1. "How Many Isosceles Triangles in a 9-Gon? | AMC 8 Counting" (57) + "Two Equal Sides?" ← **picked**
2. "9 Corners, Equal Sides: How Many Triangles? | AMC 8 Counting" (60) + "Isosceles Hunt"
3. "Isosceles Triangles on 9 Dots: Count Them All | AMC 8 Counting" (62, too long) + "Find Every One?"
4. "Regular Nonagon: How Many Isosceles Triangles? | AMC 8 Counting" (63, too long) + "Two Sides Match?"
5. "Equal Sides in a Regular 9-Gon: How Many? | AMC 8 Counting" (58) + "Count Them All?"
Why 1: it carries the search words a parent types ("isosceles triangles", "9-gon", "AMC 8 counting") in 57 chars and the
hook is the whole question; 2 opens with the overused "number + things" pattern and drops "isosceles". Thumb "Two Equal
Sides?" shares no word with the title.

## meta.json
Written to `videos/2026-11-29-nine-corner-isosceles/meta.json` (title, description without chapters, pinned_comment,
created, question_id, posts, mp4 pending). Builder: append the tts.py chapter lines and "Sound effects: Freesound (CC0)."
to the description.
