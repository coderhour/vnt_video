# Review: 2026-12-14-one-face-share (Opus, independent)

**Verdict: FIXES 0 MUST + 6 NICE.** The video can ship as it is. The six items below are polish.

Checked:
- **Math.** Re-solved blind: f(n) = 6(n−2)²/n³ gives 24/64, 54/125, 96/216, 150/343, 216/512, so the max is n = 6 (C).
  The variant (4 side faces) is 4n(n−2)/n³ = 4(n−2)/n², which peaks at n = 4. `verify.py` passes. Every trap story is true as spoken.
- **Packaging.** Intro 6.1 s. Card + A–E row at 6.1 s. Hook leaks nothing. Zuri is unique in hooks.txt. Title 56 chars.
  Thumb "Pick the Best n" shares no word with the title, reads at phone size and shows no answer. Chapters match timeline.json, all ≥ 10 s.
  Description has "(Level 5 of 5)". pinned_comment is present. meta.json is valid. Duration 5:37.
- **Leaks.** Before the pause only a 3×3×3 cube is drawn. No green, ✓ or winner colour before "Six!" / "Four!".
  Chimes sit at lineEnd. All text is ≥ 48 px.
- **Near-twins.** The visuals differ from eighteen-bare-cubes (3D slab peel vs our flat face peel) and from tunnel-double-paint. No wording is copied.
- **Splits (59 lines).** The rhythm is fine. "Does 6 beat 5?" / "Does 6 beat 7?" (1.3–1.6 s) work as section headers.
  No split separates a reveal: "…486. Six wins!" stays together, and the "n equals…" / "Six!" / "Four!" pairs are as designed.

## Fixes

1. **NICE: variant-answer L3–L4, crowded algebra stack** (Composition.tsx ~l.665–667).
   `4n(n-2)` sits at y=170 and the fraction `\dfrac{4n(n-2)}{n^3}` at y=270. The gap between them is only about 20 px.
   It reads like a three-level fraction: 4n(n−2) over 4n(n−2) over n³.
   Fix: give the first row `end={wf(scene, 3, 'over')}` so it fades out when the fraction comes in.
   (Or move the fraction to y=330 and the `=\dfrac{4(n-2)}{n^2}` row to y=530.)

2. **NICE: traps L3–L4 (D, 7), the "why tempting" is thin.** "Rounded to whole percents, 6 and 7 both show 44." says they tie.
   It doesn't say why a kid ends up on 7.
   New L4: "Rounded to whole percents, 6 and 7 both show 44, so 7 can look just as good."
   That caption is about 75 chars, so 2 lines. Re-TTS that line only.

3. **NICE: sol2 L10 (index 10), unclear "the inside".** "Past 6, the inside grows faster, and the share only falls."
   The line before talks about the *whole cube*, so "the inside" is a new, unclear subject.
   New: "The whole cube grows like n cubed. Past 6, the whole cube pulls harder, and the share only falls."
   The cue `wf(scene, 10, 'six')` still matches.

4. **NICE: sol1-table L1–L4 captions read like ratios.** With caption_digits, "4: 6 times 2² is 24" shows "4: 6", which looks like the ratio 4:6.
   The same goes for "5: 6 times…", "6: 96 out of 216", "7: 150…" and "8: 216…".
   The lines also start with a bare label, which SKILL §6 says to avoid.
   Fix: "Now try each choice. Four first. Six times two squared is twenty-four, out of sixty-four." Then "Then five. Six times three squared…",
   "Six gives ninety-six out of two hundred sixteen.", "Seven gives one hundred fifty out of…" and "Eight gives two hundred sixteen out of…".
   Update the `rowStart` / `expr` cues: the n word is still in each line, but the first "six" in L1 is now the multiplier. Use `wf(scene, 0, 'six')` with nth as needed.

5. **NICE: sol2 L7 (6 vs 7), shown but not said.** 4/9 and 150/343 appear on "4 times 343 is 1372." but nobody says "150 over 343" there.
   The 6-vs-5 half has its own "Compare 4 over 9 with 54 over 125" line, so the two halves don't match.
   Either add the line "Compare four over nine with one hundred fifty over three hundred forty-three." (about 4 s), or hold the 150/343 fraction until `wf(scene, 8, 'one hundred')`.

6. **NICE: recap L3, the sign-off repeats earlier videos.** "Grab some sugar cubes…" was already used by 2026-11-29-cube-crossed-holes and 2026-12-01-hollow-cube-paint.
   New: "Build a little cube from blocks tonight, and hunt for its one-face pieces. Happy stacking!"
   The SignOff text "Happy stacking!" stays.

Info only, no fix: the bank's `choice_notes` key "4" ("comparing the counts…") describes choice E (8), not A. The video tells the right story for each choice.
If the bank is edited, that note belongs under 8.

## Fixed
1. variant-answer algebra stack: done (first row ends at 'over').
2. traps L3 reworded ("...so seven can look just as good."): done.
3. sol2 L10 reworded ("The whole cube grows like n cubed..."): done.
4. sol1-table L0-L4 reworded ("Four first.", "Then five.", "Six gives...", ...): done, cues still match.
5. sol2 L6 now says "Six versus seven: four over nine, against one hundred fifty over three hundred forty-three."; fractions/cross keyed to it: done.
6. recap L2 new sign-off: done.
Re-TTS, name_check, words.py, chapters in meta.json description, all 15 sheets read: done. No mp4 render.
