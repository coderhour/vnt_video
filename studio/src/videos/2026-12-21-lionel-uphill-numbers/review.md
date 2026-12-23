# Review: 2026-12-21-lionel-uphill-numbers

Verdict: **FIXES 1 MUST + 2 NICE**. The math is correct.

## Checked and clean
- **Math:** I re-solved it without looking at the video: 128, 136, 168, 248, 256, 368, 456, 568 = **8** (C). Variant: endings 24, 28, 36, 48, 56, 68
  take 1+1+2+3+4+5 = **16**. `verify.py` gives `OK: answer 8 (choice C), variant 16`. The sol2 parity argument (200 = 25·8; 100 = 96+4)
  and the per-ending digit lists (none / 2 / 2,4 / 1 / 1 / 1,3,5) are right. All four trap stories are true as spoken: 3+2+1 = 6;
  skipping 168 gives 7; 144 = 18·8 gives 9; 184 = 23·8 and 296 = 37·8 give 10. Every rule line (recap, "any hundreds digit is fine" for ÷4) holds exactly.
- **No leak:** no count of 8 appears before sol1-rest L9. The `3 + 2 + 1 + 1 + 1` row shows no total until "Eight!". The C chip turns green only on
  L9. 16 and the variant sums appear only in variant-answer. The variant and try2 cards show no choices. 158 never gets a ÷8 ✓.
- **Odometer (mid frames 1738–2393):** each roll is tied to its spoken word (128…192). Each changing digit rolls old-up / new-from-below in
  12 frames, never shows a wrong whole number, and is never ahead of the voice. The fade-in of 128 is grey for a few frames, which is fine. The "1xx: 3" chip pops in on
  "three" at size 60, and the end-of-line still only caught it mid-pop.
- **Visual:** nothing below y ≈ 860, no clipped text, all captions ≤ 2 lines. The count circles (52 px), chips and labels are all ≥ 48 px.
  The sol2 count column lights 48, 56, 28, 36, 68 in the spoken order (1, 2, 1, 1, 3).
- **Packaging:** intro 6.6 s. The full card and choices are up at 6.6 s (question L1). Title is 52 chars, hook first, ends "| AMC 8 Number Theory" and
  has no answer. Thumb "How Many Go Uphill?" shares no key word with the title, reads at phone size and shows no count. The description follows §7:
  the "(Level 5 of 5)" line is present and the chapters match timeline.json (0:45 / 2:26 / 3:57 / 4:29 / 4:45 / 5:17, each ≥ 10 s). `pinned_comment` is present,
  meta.json is valid, `"mp4": "pending"` is set, and the length is about 5:34.
- **Near-twins:** the visuals differ from both 9-videos (odometer, endings table, no digit-set columns or staircases).

## Fixes
1. **MUST: intro L1, hook wording repeats another hook in the batch.** "Pick a number!" is the opening of
   `2026-12-21-shuffled-one-to-six` ("Pick a number before we start: …"), and close to "Put a number on it!" / "Write down your number!".
   New line (11 words): **"Lionel hunts uphill numbers that eight divides. How big is his haul?"**
   Keep the "Your number: ___" pill, and cue it on `wd(scene, 0, 'haul')`. Update the hooks.txt row, then re-voice intro only.
2. **NICE: sol2 L6, tag wraps.** "odd hundreds digit: adds 4 more than a multiple of 8" breaks with an orphan "of 8" on a second line
   (x ≈ 700 → past 1880). Shorten both tags so they match the later "4 past a multiple of 8" wording, and add `whiteSpace: 'nowrap'`.
   Use L5 **"even hundreds: adds a multiple of 8"** and L6 **"odd hundreds: adds 4 past a multiple of 8"**, at the same size and x.
3. **NICE: asked L2, near-twin wording.** "a zero could only go first" echoes `2026-11-18-multiples-9-increasing` ("a zero
   could only sit in front"). Optional reword: **"And no zero: in a rising number it would have to be first, and three-digit numbers can't start with zero."**
   Check the caption stays ≤ 2 lines, or drop "in a rising number". Re-voice only if you also re-voice the intro.

## Fixed
1. MUST intro L1: done. New line "Lionel hunts uphill numbers that eight divides. How big is his haul?"; NumPill cued on 'haul'; hooks.txt corrected row appended; re-voiced (tts check ok, name_check ok, words.json rewritten). Chapters unchanged (scene lengths same).
2. NICE sol2 tags: done. "even hundreds: adds a multiple of 8" / "odd hundreds: adds 4 past a multiple of 8", one line, no wrap.
3. NICE asked L2 reword: skipped (optional; would need extra re-voice).
