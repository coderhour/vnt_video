# Review: 2026-12-24-largest-die-exactly-four

Maths brute-forced over all 216 rolls: max <= 4: 64, max <= 3: 27, max = 4: 37 (27 + 9 + 1), any 4: 91 (any 6: also 91), variant 125 - 64 = 61. All match the scenes. Pips 1-6 correct. No leftovers from another video.
Trap E ("at least one die shows a 4" = 91/216) is true, and 4, 6, 1 shows why it is wrong: it breaks "nothing higher". Same count as the bank's "at least one 6".

1. MUST sol1-subtract L4, variant-answer L5: confetti pieces between the digits ("64 - 27 =' 37", "61/216") for about 2 s, some look like minus signs. Fix: clip it to the empty corner right of the answer.
2. MUST factors and dice shown 5-14 frames before their word (asked L2, sol1-atmost L1 and L3, sol1-subtract L2, sol2 L3-L4, variant-answer L2-L3), "3 or less" 14 early in recap L1, "equally likely rolls" 20 early. Fix: frames re-heard from the cut clips.
3. MUST intro: "Is it a 4?" up 1.9 s. Fix: start 6 frames earlier (in the pause before "Will it").
4. NICE sol2 L6: tick beside 37 up only 1.1 s. Fix: it comes with the 37.
5. NICE variant-answer L1: 2nd and 3rd "5 choices" up under 2 s. Fix: all three together.
6. NICE traps L3: "one die shows a 4" next to three dice can read as "exactly one of the three" (75/216). Fix: "one die alone shows a 4".
7. NICE traps L6: where 91 comes from (216 - 125) is neither said nor shown. Needs a new voice line; left, since the trap is about why it is wrong.

## Fixed

1. `CornerConfetti`: clipped to x > 1200, y > 585; checked at 8 frames across both bursts.
2. `HEARD` table: 19 word frames corrected from the audio (it throws if a line's words change).
3. "Is it a 4?" is up 2.1 s.
4. The tick comes with the 37 (2.6 s).
5. The three "5 choices" come together (2 s).
6. "one die alone shows a 4".
7. Left as is (needs a new voice line).
