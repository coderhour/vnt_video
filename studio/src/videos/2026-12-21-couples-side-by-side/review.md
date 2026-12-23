# Review: 2026-12-21-couples-side-by-side

Verdict: **FIXES 2 MUST + 8 NICE**. The math is correct. I re-solved it blind: (3−1)! · 2³ = 16, and the variant is (4−1)! · 2² = 24.
`verify.py` passes. Every trap story is true as spoken; the 48 → 16 "cut at the 3 gaps" argument holds.
All seat moves go along the ring. I checked mid-move frames for the asked-L2 shift, the sol1-count swap and flips (lanes in/out),
the sol2, traps-A, variant-answer and recap flips, and the sol1-fix slide-in. Nothing cuts through the table centre.
No answer leaks: 16 first appears at sol1-count L4, 24 at variant-answer L4, the C ✓ at L4, and the chimes sit at the line ends.
Results stay on screen long enough: 16 shows 3.7 s (sol1), 2.4 s (sol3, the tightest) and through the scene end (sol2, traps); 24 shows 2.8 s.
Question card and choices are up at 5.9 s. Duration is about 5:06. Chapters are all ≥ 10 s, and meta.json is valid.

## Fixes

1. **MUST: hook wording clashes with two hooks in this batch** (intro L1, `narration.json` + `captions`, `Intro` in Composition.tsx).
   The hook "…chair one and chair six sit side by side." uses the same key phrase as the same-batch twin `couples-round-table`
   ("No partners side by side!") and as `elbow-room-chairs` ("won't sit side by side", title "Nobody Side by Side"). The twin is
   also about three couples at a round table, so the two hooks read almost alike.
   Fix: new line **"At Kirsten's round table, chair one and chair six touch."** (10 words; the sol3 L3 payoff "chair six and
   chair one touch!" still lands). Caption: "At Kirsten's round table, chair 1 and chair 6 touch." In `Intro`, change
   `wf(scene, 0, 'side by side')` to `wf(scene, 0, 'touch')`. Re-run TTS for this one line.

2. **MUST: the variant is a sub-step the twin solves on screen** (variant / variant-answer).
   `couples-round-table` sol1-two works this exact count: "Glue two couples: two blocks and two people, four things. Fix one
   block: the rest fill in six ways. Two flips each: six times four, twenty-four." It also shows the 24. Our variant-answer is
   the same computation in nearly the same words ("four things: two blocks and two friends … six ways … two times two … six
   times four … twenty-four"). A viewer of both videos gets the "your turn" answer already worked.
   Preferred fix: change the variant to **three couples + two single friends, eight chairs, couples together, turns count as the
   same**. That gives 5 items, (5−1)! = 24 orders, × 2³ = 8 flips → **192**, which is not a choice and not in the twin. Update
   verify.py, the variant cards, variant-answer L1–L4 (e.g. "Tie each couple: three blocks and two friends, five things." /
   "Fix one block at the top. The other four fill in four times three times two times one, twenty-four ways." / "Each couple
   can flip: two times two times two, eight ways. So twenty-four times eight makes…" / "One hundred ninety-two!") and
   `VarAnswer` (8-chair ring: `cpos` uses 60° steps, so add a chair-count parameter).
   Minimum fix if the rebuild is too costly: reword variant-answer L1 so it doesn't echo the twin, e.g. "Tie each couple.
   Count what goes around the table: two blocks, two friends." Then record in state.txt that these two videos must be spaced
   apart when publishing.

3. NICE: **sol3 L4–L5: stale "Pairing 1" / "Pairing 2" headers.** At L3 their `1–2 3–4 5–6` / `2–3 4–5 6–1` rows fade out, but the
   two labels stay, so `3 × 2 × 1` (y 490) sits right under "Pairing 2" and reads as Pairing 2's count. Add `end={L3}` to both
   `Label`s (x 1010, y 270 and y 420), so only the "2 ways to split" chip stays above the new rows.

4. NICE: **sol3: the 6 is never derived on screen.** L4 shows `3 × 2 × 1` and L5 then shows a `6` tagged "couples". Add `= 6` to the L4
   row, appearing at L5's spoken "six" (`[T\`= 6\`, sixLine]` as a 4th part of the `EqSplit` at y 490). Change the Factors tag
   under 6 from "couples" to "to couples". "couples" under a 6 reads as "6 couples".

5. NICE: **traps L2: the trap value "8" is drawn in green** (`Label x={CXA} y={735}`, `color={OK}`). Green means correct everywhere
   else. Use `color={C.ink}` (or RED) and keep the red "missed" under the second table.

6. NICE: **traps L6 (B): "= 6" is shown but never spoken** ("two plus two plus two, then doubled"). Either say it: "…two plus two plus
   two is six, then doubled" (re-TTS one line), or drop the `= 6` part and let the second row read `(2 + 2 + 2) × 2 = 12`. Also the
   `6 × 2 =` row only appears on "doubled" (the line's last word), and 12 lands just after the line. Fine as is, because the scene
   holds 7 s more.

7. NICE: **sol3 L6: "÷ 6 =" shows before "six" is said.** words.json gives "ninety-six" and "over" the same frame (148), so `96 ÷ 6 =`
   appears about 0.7 s before "six". Key `\div 6 =` to `wf(scene, 5, 'six', 0, 0, 1)`, not to 'over'. The brief also asked for
   `\dfrac{96}{6} = 16` here; the `÷` form is OK, but the brief's form matches the traps-D `\dfrac{48}{3}` row. Also raise the
   sol3 `hold` from 1.4 to 2.0: the 16 lands on the line's last word, and 2.4 s on screen is the tightest margin in the video.

8. NICE: **sol2 L6: the tip card completes on the last word.** "Tie each couple / Place the blocks / Flip each couple" pop on 'tie',
   'place', 'flip', which are the final words of the line. At the line end the third chip is still scaling, and the full card is
   up for only about the 0.6 s hold. Raise the sol2 `hold` to 1.5.

9. NICE: **wording close to the twin in sol2.** The twin's sol1-three says "three blocks around the table. Fix one block: the other
   two go in two ways. With eight flip patterns, that's sixteen." Our sol2 L2–L4 says "Three blocks sit around the table … The
   other two blocks fill the two open spots in two times one, two ways … eight flip patterns." The math is necessarily the
   same, but vary the words. For example, L3: "Lena and Paul's block and Gina and Ted's block can swap spots: two ways."
   And in sol2 L4, sol3 L4 and the sol2 label, say "flip choices" rather than "flip patterns". The visuals are distinct
   (ribbon capsules with bows and a lock, vs the twin's arcs and pins), so no visual change is needed.

10. NICE: **title** also uses "Side by Side", like `elbow-room-chairs` ("4 Friends, 8 Chairs, Nobody Side by Side"). Option:
    **"3 Couples Always Together at a Round Table | AMC 8 Counting"** (59 chars; shares no word with the thumb "Never Apart?").
    If you change it, update `narration.json` `title` and meta.json `title`.

## Checked and fine
- Pre-pause scenes show no blocks, ties, flips, chair pairings or "× 2"; the try1 card shows the prompt, the choices and a small seated table.
- The question card highlights match the spoken phrases. Choice pulses are on the spoken numbers.
- Intro: 1 and 6 glow on "chair one" and "chair six"; the arc 6–1 runs across the top. The chairs form a regular hexagon.
- sol1-row: the 1st-seat glow is on chair 3 (beside Max), and the ordinal tags are not chair numbers. sol1-count slot tags are "Lena's / Gina's order".
- "spin" appears nowhere on screen or in the narration. Every caption is ≤ 2 lines. No text is under 48 px, and nothing sits below y ≈ 860 except the captions.
- Thumb: "Never Apart?" reads at phone size, with three couples linked by thick arcs (one across the 6–1 top gap). No numbers, no answer.
- Description: chapters, "(Level 5 of 5)", CTA and credits are present, and the pinned comment is present.

## Fixed
1. done: hook now "At Kirsten's round table, chair one and chair six touch." (narration, caption, Intro cue on 'touch', hooks.txt row appended).
2. done: variant rebuilt as three couples + two friends, eight chairs, answer 192 (verify.py brute force passes; `n` chair-count param added to cpos/TableG/OnChair/Capsule/arcD; variant cards, Pause2 and VarAnswer rewritten; 192 only on the final line).
3. done: Pairing 1/2 labels end at L3.
4. done: "= 6" added to the 3 x 2 x 1 row at L5's "six"; Factors tag now "to couples" (Factors spacing widened to step 250).
5. done: trap value 8 drawn in ink, not green.
6. done: L6 line now says "two plus two plus two is six, then doubled"; "= 6" keyed to "six".
7. done: "÷ 6 =" keyed to the second "six"; sol3 hold 2.0.
8. done: sol2 hold 1.5.
9. done: sol2 L3 reworded ("...block can swap places: two times one, two ways."); "flip patterns" -> "flip choices" in narration and labels.
10. done: title "3 Couples Always Together at a Round Table | AMC 8 Counting" (narration + meta; meta description line and chapter times updated).
