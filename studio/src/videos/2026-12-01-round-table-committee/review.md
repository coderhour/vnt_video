# Review: 2026-12-01-round-table-committee

Verdict: **FIXES 6 MUST + 5 NICE**. The math is right. I re-solved it without looking at the solution: n/(n−k)·C(n−k,k) = 10/6·C(6,4) = 25, and the variant 9/6·C(6,3) = 30. verify.py passes ("answer 25 (B), variant 30"). Every step in both solutions holds: Case 1 C(5,3) = 10, Case 2 C(6,4) = 15, leader 10·C(5,3) = 100, 100 ÷ 4 = 25. The trap stories are true: 15 = C(6,4), 35 = 10 + 10 + 15 = C(7,4) for a straight row of 10, 210 = C(10,4).
Packaging checks out. Intro 6.2 s. Question card and choices are up by 6.2 s. Total length 4:57. Chapters 0:00 / 0:50 / 2:20 / 3:08 / 3:42 / 4:03 / 4:39 all run ≥ 10 s. Title is 60 chars. The description has "(Level 5 of 5)" and pinned_comment is present. The answer doesn't leak: the 25 chip, box and ✓ appear only on sol1-total L2, and 30 only on variant-answer L6.
round-table-hats (same batch) has its own Table component: 6 seats, hats and link bars, and a different thumb. Nothing is copied from it. The ideas in asked L2 overlap but are worded differently, so no change is needed there.

## MUST

1. **Thumb hook is close to an existing video** (`Thumb`, `hooks.txt` row 125). "Nobody Side by Side!" nearly repeats the thumb of `2026-11-29-lea-shelf-books`, "Never Side by Side?". That video also teaches the same no-two-adjacent gap method. Fix: `lines={['Keep', 'Them', <span key="s" style={{ color: RED }}>Apart!</span>]}`. No title word is repeated. Update the hooks.txt row.
2. **Intro hook wording repeats lea-shelf-books** ("…but never two side by side"). New intro line (11 words): `"Imani picks four at this table. No two may be neighbors."`. The caption comes out automatically. In `Intro` set `flash = w('neighbors')` and `cross = w('neighbors') + 8`, and keep the `pick 4` chip on `w('four')`. Re-run TTS for the line and re-check that the intro stays ≤ 8 s. Update script.md and the hooks.txt row.
3. **Thumb seat numbers are 44 px** (`Thumb`, the `<text fontSize={44}>`). Raise to `fontSize={52}`. Seat radius 42/46 still fits "10".
4. **variant-answer L2 overlap.** The first purple gap slot cuts through the "4 empty" label (Label y=580 sits on the GapRow top at y≈624), and "5 gaps" touches the slots. Move both labels below the row: `<Label x={960} y={770} …>4 empty</Label>` and `<Label x={1260} y={770} … color={VIO}>5 gaps</Label>`. Nothing else is at y 770 in that window.
5. **variant-answer L4: "over six" has no "where from"** (kid test). The video never says why it divides by 6 (= 3·2·1). Split L4 into two lines:
   - L4a: `"Three members leave five empty seats and six gaps."`
   - L4b: `"Pick three of the six gaps. Six times five times four, over three times two times one, is twenty."`

   On screen, keep `8 − 3 = 5 empty` and the 6-gap row on L4a. On L4b, add the row `choose 3 of 6` (EqSplit text, y 400) and `\dfrac{6 \times 5 \times 4}{3 \times 2 \times 1} =` + `20` (y 480). Point the Case 2 badge "20" and `sl4`/`sq4` at the new line indices. This adds about 4 s.
6. **traps L4 rule isn't exactly true.** "But each committee has four leaders" is wrong: each committee has one leader, and it was counted once for each of its 4 members as leader. New line: `"Fifty is what you'd get dividing the hundred by two. But each committee was counted four times."` (caption "50 is what you'd get dividing the 100 by 2. But each committee was counted 4 times."). In `Traps`, set `w(3,'by two')` on "by two" (unchanged) and `Strike` on `w(3,'but')`. Change the crowns and label to start at `w(3,'four times')`, with label text `counted 4 times` instead of `4 leaders`.

## NICE

7. **Title collides with an existing video.** "No Neighbors" repeats `lea-shelf-books`'s "8 Books, No Neighbors". Alternative (58 chars, adds the search word "adjacent"): `4 of 10 at a Round Table, No Two Adjacent | AMC 8 Counting`. Re-check that the new thumb hook "Keep Them Apart!" still shares no word with it (it doesn't).
8. **traps L2 is ambiguous when heard.** "counting the case where seat one is picked twice" sounds like seat one gets picked twice. Reword: `"Thirty-five comes from counting the seat-one-picked case twice: ten plus ten plus fifteen."` (the bank's choice_notes state this as fact, so the plain claim is fine).
9. **sol1-case-in L2 shows "pick 3" too early.** The label "row of 7, pick 3" appears on "row of seven", before "three more" is spoken. Change the label text to `row of 7`. The "need 3 more" label already shows the 3 on time.
10. **variant-answer L4 rows are cramped.** The `\dfrac{6×5×4}{6}` numerator nearly touches the `8 − 3 = 5 empty` row above it (≈20 px). If item 5 is done, use the y values given there. Otherwise move the fraction EqSplit from y 410 to 440.
11. **sol1-gaps L4 / sol1-case-out L4: the "over two" isn't explained.** "Leave two out" gives 5 × 4, but the ÷2 (the two left-out gaps in either order) is never said. Optional: re-voice as `"…Five times four, over two for the two orders, is ten."` (and the same for 6 × 5), keeping each caption ≤ 2 lines.

## Fixed
1. done: thumb hook now "Keep Them Apart!" (hooks.txt updated).
2. done: intro line reworded ("Imani picks four at this table. No two may be neighbors."), flash/cross keyed to 'neighbors'; intro 5.6 s.
3. done: thumb seat numbers 52 px.
4. done: variant-answer L2 labels moved to y 770 (x 960 / 1260).
5. done: L4 split into L3 (gaps) + L4 (choose 3 of 6, 6x5x4 over 3x2x1 = 20); badge/answer cues re-indexed; GapRow moved to y 712.
6. done: traps L3 reworded ("each committee was counted four times"); crowns/label "counted 4 times" (label and crowns shifted to stay inside the card).
7. done: title now "4 of 10 at a Round Table, No Two Adjacent | AMC 8 Counting" (58 chars); chapters re-copied to meta.json.
8. done: traps L1 reworded ("seat-one-picked case twice").
9. done: label "row of 7".
10. done: covered by item 5.
11. skipped: optional; the longer lines would push captions toward 3 lines.
