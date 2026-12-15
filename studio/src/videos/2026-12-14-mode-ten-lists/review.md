# Review: 2026-12-14-mode-ten-lists (Opus reviewer, 2026-12-14)

Verdict: **FIXES 3 MUST + 5 NICE**. Math correct (re-solved blind: 35, variant 10; verify.py passes). No answer leak
(checked frames 5012 / 5030 / 8640 / 8655: 35 and 10 boxes stay empty until their lines). Packaging OK: intro 6.8 s, card + choices
at 6.8 s, chapters 0:00 / 0:59 / 2:50 / 3:26 / 3:56 / 4:50 (all ≥ 10 s), 5:09 total, title 56 chars, thumb "3 Clues, 7 Seats"
shares no key word with the title and reads at phone size, hook/name "Briar" unique in hooks.txt, meta.json valid.

1. **MUST** — sol1-tens L3: "Just a single ten beats nothing" reads/hears as the idiom "better than nothing" (opposite meaning),
   and the screen says "1 ten: only a tie". New line: "A single ten would only tie, since every number shows up at least once. So exactly two tens."
   (re-voice this line only; screen unchanged).

2. **MUST** — variant-answer L3 (the builder's question): `56 − 6 − 14 − 12 = 24` shows 14 and 12 that are never spoken, and 12 has
   no "where from" on screen (seats stay "?"). Not OK. Split L3 into two lines:
   - L3a: "The left three are different numbers from one to five. At most five plus four plus three, twelve."
     Screen: pool 1–5 as now, plus a row `5 + 4 + 3 = 12` (KaTeX 56 px) at y ≈ 300, left x = 50.
   - L3b: "So the last seat is at least fifty-six minus six minus fourteen minus twelve: twenty-four. Safe!"
     Screen: move the existing `56 − 6 − 14 − 12 = 24` row to y ≈ 400, with a small green `7 + 7` (≥ 48 px) under the 14
     (same style as `10 + 10` in sol1-last L3); keep the "at least 24: safe" chip right of it.
   Also (NICE, same scene L2): put a small `7 + 7 + 7` under the 21 in `56 − 6 − 21 = 29`, like the main solution's `10 + 10`.

3. **MUST** — sol2 L3/L4: rows 5, 6, 7 give 6, 10, 15 ways with no "where from" (only rows 3 and 4 list their pairs; a kid can't
   see why biggest 5 gives 6). Reword L3: "Biggest four: two from one, two and three, three ways. Biggest five: two from one to four, six ways."
   and L4 start: "Biggest six: two from one to five, ten ways. Biggest seven: two from one to six, fifteen ways." (split L4 so each
   caption stays ≤ 2 lines: L4b = "One plus three plus six plus ten plus fifteen is thirty-five again!").
   Screen: in "the other two" column put a grey "2 from 1–4", "2 from 1–5", "2 from 1–6" (≥ 48 px) on rows 5, 6, 7 as said.

4. **NICE** — captions with `caption_digits`: "one" stays a word while neighbours become digits: "from one to 8" (traps L1),
   "be one and 2" (sol2 L2), "from one to 7" (sol1-once L2, traps L4/L5), "from one to 5" (variant-answer L3). Give these lines a
   caption override with the digit (1) so the caption matches the on-screen pools.

5. **NICE** — sol1-last L1: the amber label "the rest of 63" is centered under seat 4; move it under seat 7 (center x ≈ 1282,
   y ≈ 350 at full scale) so it points at the amber "?".

6. **NICE** — sol1-count L3 and variant-answer L4: the `=` of `\dfrac{210}{6} =` / `\dfrac{60}{6} =` touches the dashed answer box;
   shift each box right by 30 px (sol1-count: left 900 → 930; variant: left 700 → 730).

7. **NICE** — near-twin `2026-11-18-median-after-adding` also uses the seats metaphor, scene id `sol1-seats` and opens Solution 1 with
   "Welcome back! Strategy one: give each number a seat". Ours: "Welcome back! Let's give the sorted list seven seats." Reword to
   "Welcome back! Picture the sorted list as a row of seven seats. The eight sits in seat four, right in the middle."
   Space the two videos apart when publishing (brief already says so).

8. **NICE** — sign-off "See you soon!" is also the ending of `2026-12-14-eighteen-bare-cubes` (hooks.txt line 206); change this one's
   line and SignOff text to "…fill the fixed seats first. Happy counting!" if you re-voice anything anyway.

## Fixed
1. done: sol1-tens L3 reworded ("A single ten would only tie...").
2. done: variant-answer L3 split (3a 5+4+3=12 row, 3b 56-6-14-12=24 row with green 7+7), plus 7+7+7 under the 21 in L2.
3. done: sol2 L3/L4 reworded and split (L4b = sum line); grey "2 from 1-4/1-5/1-6" on rows 5-7.
4. done: caption overrides with digit 1 in narration.json "captions" (traps, sol1-once, sol2, variant-answer).
5. done: "the rest of 63" moved under seat 7.
6. done: answer boxes shifted right 30 px (sol1-count, variant-answer).
7. done: sol1-seats L1 reworded.
8. done: sign-off "Happy counting!" (recap L3 + SignOff text).
Voice check all lines match; words.json rewritten; meta chapters updated (new length 5:24). No mp4 render.
