# Review: 2026-12-14-tiles-one-to-seven (Opus reviewer, 2026-12-14)

Verdict: **CLEAN** (0 MUST, 4 NICE).

Checked:
- **Math.** I solved it blind: total 28; the three-tile sum B is 6–18, so the gap 28 − 2B runs from −8 to 16 and can only be 0 or 11. 11 is odd, so B = 14. The teams are {1,6,7}, {2,5,7}, {3,4,7}, {3,5,6}, so 4 × 3! × 4! = 576 (D).
  Variant: total 35; the gap 35 − 2B runs from −7 to 17, so it can only be 11, B = 12. The teams are {2,3,7}, {2,4,6}, {3,4,5}, so 432. verify.py passes. Zeke's 5,713,642 = 11 × 519,422.
  The trap stories hold as spoken: 144/288/432 are partial counts, 5040/11 ≈ 458 lands nearest 432, and 720 = 5 × 144.
- **Leaks.** D stays neutral and 576 stays hidden until sol1-orders L5; "4 teams × 144 =" shows no result. The variant, try2 and variant-answer scenes show no choice row (432 = original C, OK). 432 and "3 teams" appear only from variant-answer L4/L6, and "3 × 144 =" shows no result. There are no team colours, 14 or 28 before the pause. The thumb shows no answer.
- **Timing.** End-of-line stills that looked "late" (18, 14, {3,5,6}, the "4 teams" bracket, the green/violet = 14 pills) all land on their word: words.json times are past the 93 % still. Frames 3795 and 4785 confirm the finished layouts.
- **Packaging.**
  - Intro is 6.5 s. The card and choices are up at 6.5 s.
  - Duration is 5:56. The chapters match the timeline (0:50, 3:16, 3:51, 4:37, 4:56, 5:36) and are all ≥ 10 s.
  - Title: 57 chars. The thumb "Zeke Got Lucky?" shares no word with it, and reads at phone size.
  - Description has "(Level 5 of 5)". pinned_comment is present and meta.json is valid.
  - The hook and the name Zeke are unique in hooks.txt.
- **Near-twins.** I checked digits-112233-by-88 and two-clue-digits. Only the generic "eleven test" phrasing is shared. No scenes or layouts are copied: tiles and teams here vs digit strips there.

## Fixes

1. NICE: variant-answer L2. "leads by seventeen at most, the other by seven" gives no where-from for 17 and 7. Main Solution 1 showed the smallest/biggest rows. If audio is regenerated, split it into two lines:
   - "The four-tile team is at most twenty-six, the other at least nine: a lead of seventeen."
   - "The three-tile team leads by seven at most. So the four-tile team leads by eleven."
   On screen, add the rows `5 + 6 + 7 + 8 = 26` and `2 + 3 + 4 = 9` above the existing pills. Skip it if no re-voice is planned.
2. NICE: traps L2, B card. The grey "missing" label sits under the {3, 4, 7} chip only, so it reads as if just that team is missing. Centre it under both dashed chips ({3, 4, 7} and {3, 5, 6}), or put "missing" inside each dashed chip's row as one label spanning x of both.
3. NICE: variant-answer L4 caption. "Teams of 12: 2, 3, 7. 2, 4, 6. 3, 4, 5. 3 teams, …" runs the lists together, and "5. 3 teams" reads like 5.3. Change the captions-map value to:
   "Teams of 12: 2, 3, 7; 2, 4, 6; 3, 4, 5. Three teams, each with 144 orders."
4. NICE: sol1-orders L4. The returning choice row's chip bottoms sit at y ≈ 870, just past the 860 stage line and close to the caption box. Move the choice row up to y ≈ 780 (top), or drop the team list 40 px higher, so the chips end ≤ 850.

## Fixed
1. skipped: variant-answer L2 split needs a re-voice (none planned).
2. done: "missing" label centred under both dashed chips (x 666).
3. done: variant-answer L4 caption reworded (timeline.json regenerated via tts.py --check; audio unchanged).
4. done: sol1-orders L4 choice row moved to y 745 (chips end ~830).
