# Review: 2026-11-29-ann-gets-most (independent reviewer)

Verdict: **FIXES 3 MUST + 6 NICE**. The math is correct.

## Math (checked, no errors)
- Re-solved blind. Ann = 4: 6 left, each ≤ 3: 28 − 3·6 = 10. Ann = 5: 21 − 3 = 18. Ann = 6..10: 15, 10, 6, 3, 1. Total **63**. Ann ≤ 3 is impossible (3+2+2+2 = 9 < 10).
- Variant (8 candies): Ann = 3: (2,2,1) ×3 = 3; 4: 15 − 3 = 12; 5..8: 10, 6, 3, 1. Total **35**. `verify.py` passes ("answer 63 variant 35").
- Traps checked as spoken. 286 = C(13,3). 66 = 63 + the 3 ties at Ann = 5. 72: at Ann = 4, a kid with exactly 4 plus the other two sharing the last 2 gives 3 ways, ×3 = 9, and 63 + 9 = 72. 48: Ann ≥ max + 2 gives 1 + 12 + 15 + 10 + 6 + 3 + 1 = 48. All are worded "what you'd get if…".
- TTS rewording (10 lines against `ann_narr_orig.json`): the meaning is unchanged in all 10. "the kids Ben, Cy and Dee" and "the kids Cy and Dee" read a little stiffly but are correct. The line count is still 50.

## Fix list

1. **MUST: kid-card names at mini scale are ~31 px.** Where: `KidRow` (Composition.tsx ~line 203), used at `KID_S = 0.55` in sol1-ann, sol1-share, sol1-big, sol1-five, sol1-four and variant-answer (and at 0.6/0.55 in question). The name is `fontSize: 56`, so 56 × 0.55 ≈ 31 px on screen. Fix: when `scale < 0.8`, drop `<Face>` and set the name to `fontSize: Math.round(50 / scale)` (≈ 91 → 50 px on screen). The card (CH 270) still fits the name (~100) plus the 100 px amount. Ann's crown and green border still mark her. Keep full names and never use initials.

2. **MUST: sol1-share L2, Ben's card disagrees with the voice.** `benVal` stays at 3 (the end of L1's cycle) through all of L2, so the card shows "Ben 3" while the voice says "If Ben takes zero…". Fix in `SolShare`: for `f >= at(scene,1)`, step `benVal` 0 → 1 → 2 → 3 using `wf(scene,1,'ben takes zero',2)`, `r[0]`, `r[1]` and `r[2]`, so it matches the rows "Ben 0 / Ben 1: 3 / Ben 2: 2 / Ben 3: 1" as each one appears.

3. **MUST: traps L5, "3 ways for each kid" has no "where from".** The kid isn't told why there are 3 ways. Screen-only fix, no re-voice: change the third row of the 72 card from `3 ways per kid` to `other 2 share last 2: 3 ways` (size 52 so it fits the 870-wide card), and keep `× 3 kids = 9` on the same row or move it to the 63 + 9 row: `63 + 9 = 72` with "(× 3 kids = 9)" placed before it. The 72 card's bottom row already touches the card border (y ≈ 836), so either shrink the rows to `k * 56` spacing or raise the card to y = 470.

4. **NICE: choice row and question text under 48 px in asked / try1.** `Asked`: `ChoiceRow size={40}` and `QCard sz={40}`. `Pause`: `ChoiceRow size={44}` and `QCard sz={46}`. Choice values are maths and should be ≥ 48. Fix: Asked `ChoiceRow size={48}` at y = 300 (the "What we know" label at 398 still clears it), and Pause `ChoiceRow size={48}`. The QCard text can stay as it is, since it was read in full just before.

5. **NICE: sol1-four L3, the strike makes a true statement unreadable.** `Strike` at y = 436 runs through the middle of "Ben 4 + Cy 4 = 8 > 6", and striking a true inequality reads as "this is false". Fix: remove the `Strike` and add, after the row, a red chip `impossible` (`Chip x={1420} y={396} color={RED} soft size={50}`, start `wf(scene,2,'eight',0,16)`).

6. **NICE: sol1-share L3, the strip's 15 / 21 / 28 come with no visible working.** "The same adding gives every count" is fine for 1, 3, 6, 10, which the kid just saw, but 15, 21 and 28 just appear. Fix (screen only): while each of 15, 21 and 28 lands, show a small 48 px note above the strip (y ≈ 690): `5+4+3+2+1`, `6+5+…+1`, `7+6+…+1`. Each note replaces the one before.

7. **NICE: the hook's shape repeats in this batch.** "Ten candies, four kids, and Ann wants…" has the same `<N things>, <M things>, and…` opener as `camp-three-activities` ("Forty campers, three activities, and…") and close to `fold-and-snip` ("Four folds, two straight snips."). Alternative (no leak, no size claim, "Ann" not first): "Four friends split a pile of candy, and Ann must come out on top. How many ways?" This needs re-TTS of one line, and the intro must stay ≤ 8 s (it is 7.6 s now).

8. **NICE: the sign-off nearly duplicates its sibling.** This video uses `SignOff text="Keep counting!"` and the line "…Keep counting!", while `2026-11-29-seven-votes-clear-winner` (same batch, same topic) uses "keep on counting!" / "Keep on counting!". Change this one to e.g. line "Next time you split a snack, count the ways first. Happy sharing!" and `text="Happy sharing!"`. Otherwise the sibling has no copied wording. The shared 5-grams are only the template lines ("Comment your answer…", "When would you pick this one?", "is what you'd get if") and the bank's phrase "more than each of the other".

9. **NICE: thumb kid names are small at phone size.** In the Thumb, Ann/Ben/Cy/Dee are ~30 px on 1280×720, which is a smear at 0.25 scale. Either enlarge the kid row ~1.3× (there is room below it) or drop the names and keep the faces plus the crown. The hook "Beat All Three?" reads well, shares no key word with the title, and shows no answer.

## Checked and OK
- Leaks: no 63 / ✓ before sol1-total L2, no case counts before their lines (10 at sol1-four L4, 18 at sol1-five L2), no 35 or 3/12 before variant-answer. Nothing is split on screen before the pause (single pile, empty cards). No initials anywhere.
- No figure, so there is no off-scale concern.
- Intro 7.6 s. The question card and choices are up at ~7.6–8.5 s.
- Captions ≤ 2 lines. The stage stays above y ≈ 860.
- Chapters 0:00 / 0:59 / 3:24 / 4:20 / 5:12 / 5:34 / 6:20 match timeline.json, and each lasts ≥ 10 s (the shortest is 22 s).
- Duration 6:40.
- Title is 57 chars, hook first, ends "| AMC 8 Counting", no answer.
- Description has "(Level 5 of 5)", and the query words (candies, share, identical, more than each, AMC 8 Counting) appear in the title or description lines 1–3.
- `pinned_comment` is present. `"mp4": "pending"` is correct.

## Fixed
1. done: `KidRow` at scale < 0.8 drops the face and sets the name to 50 px on screen (Math.round(50 / scale)).
2. done: sol1-share L2, Ben's card steps 3 -> 0 ("ben takes zero") -> 1 / 2 / 3 with the rows (r[0..2]).
3. done: 72 card: row 3 now "other 2 share last 2: 3 ways" (52), row 4 "x 3 kids = 9, 63 + 9 = 72" (52, strike moved to the second part); the card starts at y = 470 and its rows end inside the border.
4. done: Asked and Pause `ChoiceRow` size 48 (QCard text unchanged).
5. done: sol1-four L3, `Strike` removed, red chip "impossible" at (1420, 396) from "eight".
6. done: sol1-share L3, notes "5 + 4 + 3 + 2 + 1 = 15", "6 + 5 + ... + 1 = 21", "7 + 6 + ... + 1 = 28" above the strip (y = 655), each on its own number's word.
7. done: hook re-voiced "Four friends split a pile of candy, and Ann must come out on top. How many ways?" (intro now 7.5 s of voice, 226 frames incl. hold); old caption override removed; intro chip "10 candies" keyed to "pile".
8. done: sign-off line "Next time you split a snack, count the ways first. Happy sharing!" and `SignOff text="Happy sharing!"`.
9. done: via item 1, the Thumb's kid row (scale 0.5) now has no faces and 50 px names.
Voice check: all lines match, name_check ok, words.json regenerated; chapters unchanged (0:00 / 0:59 / 3:24 / 4:20 / 5:12 / 5:34 / 6:20), duration 6:39 (11981 frames).
