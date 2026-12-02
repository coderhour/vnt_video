# Review: 2026-12-01-cable-cars-pass

Verdict: **FIXES: 4 MUST + 8 NICE**. The math is right. I solved it blind: one 8-minute cycle with a pass at minute 3 + 8k. That gives 3, 11, …, 59, so 8 passes; 67 is too late. Variant: 5 + 14k = 5, …, 89 gives 7; 103 is too late. `verify.py` passes. Every trap story is true as spoken (D: no-wait passes at 3 + 6k up to 57 = 10).
Timing was checked against the new whisper `words.json`. Each number appears on its spoken word (27 @ +213, "8" @ +170, "5" @ +203; the 0.9-of-line stills land just before them). No answer leaks before either reveal: no counter, no ✓, no "7 r 2" early, and no timeline or lengths before the pause.
Packaging: intro 7.0 s; question card and chips are on screen at 7.0 s; duration 5:05. Every chapter is ≥ 10 s, and the description's chapter times match timeline.json. "(Level 5 of 5)" and the pinned_comment are both present. The title is 56 characters.

## MUST

1. **sol2 L6, the "long time limit → count cycles" pill overlaps "4 min left"** (`Composition.tsx` Sol2). The violet pill at x=800 (centred) and y=745 runs over the amber `4 min left` chip at x=1150 and y=745. The two read as one smeared pill ("…count cycles min left").
   Fix: give the `4 min left` chip `end={at(scene, 5)}` (it fades as L6 starts), and give `1 pass each` / `→ 7 passes` the same end (they already have `end={L6}`; keep that). The pill then has the y=745 row to itself.

2. **sol1-meet L5–L7, the "59" label collides with the red 60 flag pole.** The mark label is centred at X(59)=1733, so its glyph spans about 1703–1763 and the pole at x=1760 cuts through the "9". The "60" flag label sits directly under it, so the decisive last pass reads as "59|60" in a jumble.
   Fix: in `TL`'s mark label (`<text x={x} y={axisY + 62} …>{mk.m}</text>`), shift labels within 2 min of `M` left by 18 px and right-align them: `x={M - mk.m <= 2 && !mk.ghost ? x + 6 : x}` and `textAnchor={M - mk.m <= 2 && !mk.ghost ? 'end' : 'middle'}`. Alternatively, start the flag pole at the axis (y ≥ axisY) so it doesn't cross the label row.

3. **variant-answer L3–L6, the "103" ghost label touches the 100 flag pole and sits on top of the "100" label.** X(103)=1808 with the flag at 1760, so the label's left edge meets the pole and the frame shows "|103" stacked over "100".
   Fix: give ghost marks a right-anchored-away label, `textAnchor="start"` at `x + 4` when `mk.ghost`, i.e. 1812–1900 (this stays inside 1920; check that it ends before about 1905). Alternatively, put the ghost's label above its ✗ at `y = r1Y - 50`. Apply the same rule to 67 in sol1-meet; it has room there already, but keep the two consistent.

4. **The thumb hook "When Do They Cross?" is almost the same as `2026-12-01-cars-meet-on-loop`'s "Where Do They Cross?"** (same batch, same "AMC 8 Rates" shelf). The other variants are taken: `two-lifts-pass` already uses "Up, Down… Cross?".
   Fix: change the thumb hook to **"Ride 6, Rest 2"**: no word shared with the title, no answer, and no method. Drop the now-duplicate amber tag `6 min ride · 2 min wait` (Thumb, line ~666), or replace it with nothing. Update this video's row in the scratchpad `hooks.txt` (thumb column).

## NICE

5. **The title repeats another title in the same batch.** "…: How Many Passes? | AMC 8 Rates" duplicates `three-runners-track`'s "3 Runners, One Track: How Many Passes?".
   Suggest **"2 Cable Cars, 1 Hour: How Many Crossings? | AMC 8 Rates"** (55 chars). It still shares no key word with the thumb "Ride 6, Rest 2", and it still passes the query test ("cable cars pass each other").

6. **sol1-meet L3: the "8" in the row `8 + 3 = 11` is never spoken.** The line says "three minutes into the next trip. That's minute eleven." The 8 is the next trip's start, so the shown-vs-said rule breaks and the "where from" is missing.
   Cheapest fix (no TTS): drop the row and instead pulse the existing "8" tick label during "next trip". If the line is re-voiced anyway, use: "Then they swap directions and pass again, three minutes into the next trip, which starts at eight. That's minute eleven."

7. **Trap E (L8–L9) leaves a sceptic's question open.** If 15 counts each pass twice, half of 15 is 7½, not 8. The trap is framed "what you'd get if", so it is allowed as is.
   Optional clarity: add a small grey note at the end of L9, "each car really starts 8 trips: 0, 8, …, 56", so the doubled count matches 2 × 8 = 16, not 15. Do this only if it fits without a new line. Don't cut the trap.

8. **The intro hook "Every single trip!" hints at the key step** (one pass per trip, so passes = trips). It doesn't rule out a choice, so it's acceptable.
   If the intro is re-voiced, consider: "These two cable cars always pass at the very same spot. Can you see why?" Keep it ≤ 14 words.

9. **The "4 min left" chip in sol2 L2 sits about 400 px left of the amber band** it names (56–60, x ≈ 1653–1760).
   Move it to x=1380, y=745 (right edge about 1670, clear of the "60" label at 1760). This also helps item 1.

10. **"too late" in variant-answer L3 sits at x=1380, under 75/89, far from the 103 ghost.**
    Move it to start at x≈1620, y=800 (below the 89 label, left of "100"), so it reads as belonging to the ✗.

11. **The traps L9 "counted twice" figure is tiny.** The cable figure at the card's bottom-right has cars about 25 px tall and hair-thin tally marks that can't be read.
    Scale `CableFig` to s≈0.6 at about (1300, 560) inside the card, and draw the two red tally marks 8 px wide and 50 px tall.

12. **The captions mix digits and words:** "from minute zero to minute 60" (asked L2), and "minute zero" in traps L2/L3, against the `minute 0` chips. If the caption builder can, map "zero" to "0" after "minute" so captions match the screen. Cosmetic.

Not issues (checked):
- sol1-cycle L1 shows the 60 stop flag; 60 was said in the question.
- The "+8" hop toward 27 appears a moment before "27"; +8 itself was said.
- The variant marks 61/75/89 appear as said, with no counter before "Seven times!".
- All text is ≥ 48 px (the QCard is 48), every stage element is above y ≈ 860, and every caption is ≤ 2 lines.

## Fixed
1. done: "4 min left" ends at L6 (and moved to x=1380 per item 9), so the pill has the row alone.
2. done: TL labels within 2 min of the flag are right-anchored (59 clear of the 60 pole).
3. done: ghost labels (67, 103) start-anchored at x+4.
4. done: thumb hook "Ride 6, Rest 2", amber tag removed; hooks.txt updated.
5. done: title "2 Cable Cars, 1 Hour: How Many Crossings? | AMC 8 Rates" (meta.json, script.md, hooks.txt).
6. done (no TTS): dropped the unspoken "8 + 3 = 11" row in sol1-meet L3.
7. skipped: optional, no room without a new line.
8. skipped: intro acceptable, no re-voice.
9. done: chip at x=1380.
10. done: "too late" at x=1620, y=800.
11. done: traps L9 CableFig s=0.6 at (930,430), tally marks 12 px wide, 50 px tall (stays inside the card).
12. skipped: caption builder cosmetic.
No narration change; words.json re-run (whisper). No text under 48 px.
