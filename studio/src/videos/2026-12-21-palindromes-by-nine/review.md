# Review: 2026-12-21-palindromes-by-nine

Verdict: **FIXES 2 MUST + 4 NICE**. No math errors.

## What I checked
- **Math:** I solved it again without looking at the video's answer and got 100. A brute force agrees: 100 hits out of 900 palindromes. The variant gives 11. `verify.py` passes. All four trap stories are true as spoken:
  - A 90 = one middle digit per pair.
  - B 99 = 90 + 9, missing 9 + 9.
  - D 110 = 90 + 20.
  - E 900 = 9 × 10 × 10.
- **No leaks:** nothing shows 100, ✓ on C, "10 bonus" or 45054/45954 before the pause. Nothing shows the variant's 11, y = 4 or 54045 before try2.
- **Timing:** the question card and all five choices are up at 7.4 s, and the intro is 6.3 s. The total length is 5:31.
- **Results stay on screen at least 2 s:**
  - the 100 badge: about 3 s
  - the 11 badge: about 2.5 s
  - the sorted leftover row: about 2.6 s
  - y = 4: about 9 s
- **Line-end stills:** in a few line-end stills the last item looks missing or very small: the "18" card, "+ 7", "+ 1 pair", "9" in the recap, the second 54945 row and the asked-L1 last tile. These items are timed to the last word of their line. Single frames 5 to 10 frames later show each one fully in place, so these are not stray shapes or sync faults.
- **Packaging:**
  - The title is 59 characters, contains no answer, and ends "| AMC 8 Number Theory".
  - The thumb text "Same Both Ways?" shares no key word with the title, has no answer, and reads at phone size: the hook text is about 100 px and the tiles about 110 px on the 1280 frame.
  - The description chapters are 0:00 / 0:58 / 2:04 / 2:51 / 3:43 / 4:24 / 5:12, all accurate and all at least 10 s long, and the description includes "(Level 5 of 5)".
  - `pinned_comment` is present and meta.json is valid.
- **Near-twin `2026-11-18-palindromes-by-11`:** it has no table and no "score", and its visuals are different. Only one line is close to the twin (item 6).

## Fixes

1. **MUST: hook word "locker" is used three times in this batch.**
   - The problem: `ten-apart-lcm-gcf` ("Walter's two locker numbers…") and `climbing-locker-code` ("…lost his four-digit locker code…") also use it.
   - The fix: switch to an odometer, which is also the classic place people notice palindromes.
     - intro line: `Pearl's odometer reads two, five, four, five, two. Nine divides it exactly.` (12 words. Same length as now, so the intro stays well under 8 s.)
     - caption override: `Pearl's odometer reads 25452. Nine divides it exactly.`
   - Intro visual: replace the locker door and the "PEARL" name plate with an odometer window. Use a dark (#2b2f3a) rounded rect around the same five tiles, with a small "PEARL'S CAR" label above it in the same spot as the name plate. The tiles, mirror arcs and "÷ 9 ✓" chip stay as they are.
   - Also update the asked-L3 wording if needed ("Pearl's add to eighteen" still works), plus `script.md` and the hooks.txt row.
   - The name Pearl is unique in this batch and can stay.

2. **MUST: recap L2 caption says "…one choice, or 2."**
   - The problem: `caption_digits` turned "two" into a digit, so the caption reads "one choice, or 2". The screen label right beside it says "or two?".
   - The fix: add a captions override: `"Then check whether that digit has one choice, or two.": "Then check whether that digit has one choice, or two."`

3. **NICE: sign-off text runs almost edge to edge.**
   - The problem: in recap L3 the one line at 54 px spans about x 40–1880. It is not clipped, but it reads as one long strip.
   - Shared fix: in `lib/Brand.tsx` `SignOff`, give the text div `maxWidth: 1400` (it is already inside a centered column). Longer sign-offs then wrap to two centered lines, and short ones don't change.
   - Local-only alternative, if the shared change is not wanted: keep the spoken line and set `text="Spot a palindrome? Add up its digits. Talk soon!"`.

4. **NICE: sol2 L5 jumps from "each leftover once" to "exactly one outer digit".**
   - The problem: the line never says that the inside (2y + z) leaves its own leftover, which x has to make up.
   - The fix: reword L5 to `So whatever leftover the inside leaves, exactly one outer digit makes it up. No exceptions.` (no new numbers).
   - On screen, keep `every inside → exactly 1 outer digit`. Drop the "no bonus cases" chip, or keep it and re-time it to "exceptions".

5. **NICE: sol1-topup L3 gauge label touches the tick.**
   - The problem: the "multiple of 9" tick label starts right on the end of the tick line, at about x 1715.
   - The fix: shift that tick label right by 16 px, or put it at the left of the gauge like "middle digit".

6. **NICE: asked L2 is close to the twin's wording.**
   - Twin: "The first digit can't be zero, or the number isn't five digits long."
   - Ours: "…or the number wouldn't have five digits."
   - Optional reword: `A palindrome can't start with zero, or it would shrink to four digits.`

## Fixed
1. done: locker -> odometer (narration, caption, dark odometer window + "PEARL'S CAR" label, script.md, thumb comment). corrected hooks.txt row appended.
2. done: captions override keeps "one choice, or two."
3. done: local sign-off text shortened ("Spot a palindrome? Add up its digits. Talk soon!"); lib untouched.
4. done: sol2 L5 reworded; "no bonus cases" chip dropped, "no exceptions" chip moved to x=140.
5. done: labelled gauge tick shifted right 16 px.
6. done: asked L2 reworded ("A palindrome can't start with zero, or it would shrink to four digits."); cues 'wouldn't'/'five digits'/'number' re-keyed.
Also: meta.json chapters re-timed (0:59 / 2:05 / 2:52 / 3:44 / 4:25 / 5:13).
