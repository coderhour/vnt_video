# Builder brief: 2026-12-22-taller-neighbor-row

Question `amc_practice_amc10_counting_template:c1-107` (AMC 10, level 4). Answer **D = 64** (= 2^6; brute force over all 5040 rows).
Variant: 8 kids, same rule, tallest NOT at either end → **126** (= 2^7 − 2). `verify.py` brute-forces everything below.
Hook pattern: trap-first ("The tempting answer is 128"). Sign-off: `<SignOff text="You have got this!" />` on the last recap line. 54 lines.
Related (not a duplicate): `2026-11-30-mountain-order-a2-a5` (unimodal perms with an extra a2<a5 condition) and `2026-11-30-peak-numbers`
use the same "pick a side of the peak" count; this one's idea is proving the taller-neighbour rule FORCES the mountain.

Packaging: title "7 Kids, Each Next to Someone Taller? | AMC 10 Counting" (54 chars); **thumb hook "Think It's 128?"** (no shared word).
Pairs considered: (1) chosen; (2) "Think It's 128? Seven Kids in a Row" / "Taller Buddy Rule"; (3) "Seven Heights, One Rule: How Many Rows?" / "Not 128!";
(4) "The Mountain Hidden in a Row of 7 Kids" / "Taller Buddy?" (gives the method away); (5) "Every Kid Beside a Taller Kid" / "How Many Rows?" (repeats "rows" idea with title).
(1) beat (3): it states the exact rule with the problem's number, so the puzzle reads on its own; the thumb carries the trap in different words.

## Global visual language
- Kids = vertical rounded bars of 7 distinct heights standing on one floor line (y ≈ 640), labelled with their height rank 1..7 (1 = shortest,
  7 = tallest) at ≥ 56 px under each bar. Height of kid k ≈ 90 + 50·k px (kid 7 = 440 px, kid 1 = 140 px), bar width 110, gap 30, 7 slots
  centred (slot x-centres 540, 680, 820, 960, 1100, 1240, 1380). Kid 7 in primary green `#0cc281`, others neutral grey-blue; kid being discussed in secondary `#7b61ff`.
- Slot order = row order left to right. Heights strictly increase with rank, so the picture can't mislead.
- Moving a kid between slots: lift, slide, drop (never overlap two bars in one slot; never show an invalid "half" state as a row).
- **Never show 64 (or "2^6 = 64") before sol1-sides line 6** ("That's two to the sixth, or sixty-four"). Before that, "2 × 2 × … " may build but no product.
  Never show 126 before variant-answer line 2.

## Scenes
**intro** (figure from frame 0): the 7 bars in a scrambled valid row (1,3,5,7,6,4,2), above it a big red "128?" chip. Line 0 ("It's wrong"): red strike
through 128. Line 1: the strike holds, the row stays; small text "1 rule".

**question**: question card top (prompt text, ≥ 48 px), the 7 bars below (row 1,3,5,7,6,4,2, no ranks yet needed). Lines 3–4: Choices row
A 30 · B 32 · C 62 · D 64 · E 128 (Choices helper), each lighting as read. Line 5 = shared name line.

**asked**: Line 0: rank labels 1..7 pop under the bars; legend "1 = shortest, 7 = tallest". Line 1: goal box "kids 1–6: a taller kid right beside".
Line 2: row A = 1,3,5,7,6,4,2 with green ✓ ("works"); then row B = 3,1,2,7,6,5,4 below/replacing with kid 3 (left end) in red, its only neighbour kid 1
outlined, red ✗. Only kid 3 fails in row B (verified).

**try1**: pause card, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-hilltop** (chapter "Solution 1: Find the mountain"):
- L0: bars row (1,4,6,3,7,5,2) – a BAD row used to show the hilltop idea.
- L1: definition chip "hilltop = taller than everyone right beside them"; small triangle marker above kid 6 and kid 7 (both hilltops in this row).
- L2: "no taller neighbour" → kid 6's marker turns red; kid 7's stays green. Text: "only 7 may be a hilltop".
- L3: an arrow walks left from kid 7: step to 3 (down arrow ↓ green), L4: step to 6 (↑ rising, orange), step to 4 (↓) → the rise stopped at 6: red "hilltop!" + ✗.
- L5: morph to a valid mountain row (1,3,5,7,6,4,2): heights rise to 7 then fall; draw the outline line over bar tops.
- L6: the outline becomes a mountain silhouette, kid 7 crowned "top".

**sol1-sides**:
- L0: kid 7 alone in the middle; kids 1–6 in a holding row above with an L / R toggle chip each.
- L1: rule chips "left: going up" / "right: going down".
- L2: kids 2, 5, 6 toggle L and slide into slots left of 7 in order 2,5,6.
- L3: kids 1,3,4 toggle R, slide right of 7 in order 4,3,1 → row 2,5,6,7,4,3,1 (verified valid).
- L4: small arrows from each non-7 kid to its neighbour toward the top (each points at a taller bar), green ✓.
- L5: six chips "2" with "×" between: 2 × 2 × 2 × 2 × 2 × 2 (no product yet).
- L6: = 2^6 = 64 (Tex ≥ 48 px), choice D lights, Answer reveal + chime at END of the line.

**sol2** (chapter "Solution 2: Fill from the outside in"): 7 empty seats (outlined slots).
- L1: kid 1 dropped into seat 3 (inside) with a "?" (a schematic: other seats show "?" bars, not a real row).
- L2–L3: arrow from kid 1's right neighbour climbing right: "taller → taller → … → 7".
- L4: a version where the climb hits the right wall: end bar red "no taller neighbour".
- L5: the same climb on the left also needs a "7" → two "7" tags, only one kid 7 card exists → red ✗ on the inside spot; kid 1 slides to an end.

**sol2-fill**: 7 empty seats again; a "×" tally on the right.
- L0: kid 1 → far right seat (seat 7), tally "2".  L1: dim kid 1, others "still follow the rule".
- L2: kid 2 → leftmost empty seat (seat 1), tally "2 × 2".
- L3: kid 3 → right end (seat 6), kid 4 → right end (seat 5), kid 5 → left (seat 2), kid 6 → left (seat 3); tally grows to six 2s.
- L4: kid 7 drops into seat 4, "× 1", = 2^6 = 64. Final row 2,5,6,7,4,3,1 = the same row as Solution 1 (verified).
- L5: chip "build one kid at a time".

**traps** (chapter "Common traps"): one trap card at a time, red header with the wrong number.
- L0–L1: card "128 = 2^7": seven "2" chips, the one under kid 7 crossed out ("top has no side").
- L2: card "62 = 64 − 2". L3: show row 7,6,5,4,3,2,1 (kid 7 at the left end), each kid with an arrow to the taller kid on its left, green ✓ (verified valid).
- L4–L5: card "32 = 2^5": kid 6 shown on BOTH sides of 7 (ghost copies left and right, each ✓).
- L6: card "30 = 2^5 − 2".

**variant** (chapter "Your turn: a variant"): 8 bars (ranks 1–8, kid 8 tallest; may rescale heights: 80 + 45·k), text "tallest NOT at an end".
**try2**: pause card `<Countdown seconds={5}>`.
**variant-answer**: L0: seven chips "2" → 2^7 = 128. L1: two thin rows: 1..8 increasing and 8..1 decreasing, kid 8 at an end, red ✗ on each ("2 rows").
L2: 128 − 2 = 126, Answer chime at end.

**recap** (chapter "Recap"): mountain silhouette over the row 1,3,5,7,6,4,2, "only the tallest is a hilltop", then "each kid picks a side: × 2"; last line SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice"; hook "Think It's 128?" at 96 px with "128" in red; figure = the 7 rank-labelled bars in row (1,3,5,7,6,4,2) big on the
right, kid 7 green, plus one small upward "taller?" arrow between a short kid and its neighbour. No answer, no choices, no captions.
