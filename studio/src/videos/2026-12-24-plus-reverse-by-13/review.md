# Review: 2026-12-24-plus-reverse-by-13

Brute force before opening the scenes: 49 58 67 76 85 94 = 6 (C); variant 16 25 34 43 52 61 70 + 59 68 77 86 95 = 12. Numbers ending in 0 can't reach digit total 13; in the variant only 70 counts (70 + 07 = 77).
verify.py: the build only added asserts to the committed version; none dropped or loosened.

1. MUST sol1-list L3: label "ones digit 9: the last" is false (the list runs by tens digit; its last number, 94, has ones digit 4). Fix: "tens digit 9: the last".
2. MUST traps A: "only 4 counted" was cued after the card was gone, so nobody saw it. Fix: show it at "missed".
3. MUST traps B, D: "6 digits" and "88 is not a multiple of 13" on screen for only about 1.5 and 0.9 s. Fix: a card and its red chip stay until the next choice's number is said.
4. MUST recap L1: the "digit total" pill popped in at "two-digit", 3 s before "11 ×". Fix: cue the second "digit".
5. MUST sol2 L5, traps D: true results 33 and 88 struck out. Fix: no strike; "not 143" beside 33, the "not a multiple" pill for 88.
6. MUST question / asked: tiles touched the chapter pill; the 45 + 54 tiles sat right under choice 8; "45 doesn't count" nearly touched the caption. Fix: moved.
7. MUST traps: choice chips touched the card's border. Fix: card starts 30 px lower.
8. MUST numbers early: 13 ringed at "leaves"; trap E's row before "twenty-nine"; 26 red before it is named; "start at 4" before "four". Fix: cued to their words.
9. MUST sol1-eleven: jump from two rows of 11 to "11 × digit total". Fix: rows named "tens digit" / "ones digit", plus "sum = 11 × tens + 11 × ones".
10. MUST variant: nothing said how to reverse a number ending in 0, and 70 depends on it. Fix: pause card "Reversing 20 gives 02, which is just 2." (20 is not an answer); answer shows "70 reversed is 07, just 7".
11. NICE question card: text re-wrapped when highlights came on. Fix: constant weight.
12. NICE sol1-thirteen, variant-answer L1: "∤" is unexplained notation, and the variant's conclusion stood left of its reason. Fix: words, reason first.
13. NICE sol1-list: no chime on the main answer. Fix: added at the end of the line.
14. NICE sol2: ones-column frame cut the "3" tile; "here: just 143" up for under 2 s. Fix: taller frame, earlier cue.
15. NICE intro: total box up for only 1.4 s. Fix: cued to "Does".
16. NICE uneven spacing ("10 +1", "11× 13", "9− 4"). Fix: proper operator spacing.
17. NICE thumb: arrow ended past the violet tile with a crooked head. Fix: tile centre to tile centre. Hook "Mirror Math" kept.
18. NICE caption "The biggest digit total is 9 + 9 = 18…" breaks inside the sum. Left: needs a voice-step rerun for one line break.

## Fixed

1-17 fixed as written above, all touched scenes re-rendered and looked at.
18 left (cosmetic). Narration and audio unchanged; verify.py gained asserts for numbers ending in 0.
