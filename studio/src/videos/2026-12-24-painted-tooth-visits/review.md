# Review: 2026-12-24-painted-tooth-visits
Blind solve by stepping the turns: 0, 30, 18, 6, 36, 24, 12, back to 0 = 7 teeth (C). Variant: 0, 16, 32, 12, 28, 8, 24, 4, 20, back to 0 = 9. Both agree with the bank, script and scenes.
Reworded lines: 48 - 42 = 6 is right; "Put those numbers in order" keeps the meaning. verify.py only gained asserts. Chapter times match timeline.json.

1. MUST sol2 L6: "7 steps × 5 blocks = 5 full rings" reads as 35 = 5. Fix: "7 steps of 5 blocks = 5 rings of 7 blocks" (35 = 35), shown earlier and held 2 s.
2. MUST sol2 L7: the confetti bursts on top of "= 7". Fix: burst in the empty space below. Same for sol1-list (over the list chips) and variant-answer (touches "9 teeth").
3. MUST sol1-step: labels "41" and "0" touch and read as "410". Fix: move 41 away.
4. MUST traps D and E: the cards stay empty for over 2 s, the 35 clean teeth turn red for under 1 s. Fix: rows appear earlier, trap cards held into the next line.
5. MUST variant-answer: "= 4" is on screen for 0.7 s, "ring: 36" for 1.2 s; "4, 8" and "32" come before their words. Fix: stack the rows and keep them, one cue per number.
6. MUST sol1-step, sol2, traps B: "= 30 teeth later", "of 30 and 42", "1 step = 5 blocks", "never in between", "not how many dabs" show for under 2 s. Fix: hold into the next line.
7. MUST try2: the "Your turn!" chip touches the question card; asked, try1: the card nearly touches the chapter pill. Fix: move the cards down.
8. NICE sol1-step: the true gears are too small to see the teeth and the dab on tooth 0. Fix: draw them 1.6 times as large.
9. NICE thumb: the drip points up and looks like a pawn; the "?" sits on the hub. Fix: painted tooth at the bottom, no hub under "?".
10. NICE equations: "30 +30", "60 −42", "42 −7", "=?" are badly spaced; "greatest common factor / 16 and 36 = 4" lacks "of".
11. NICE try1, try2: "not to scale" stands far from the gears. Fix: move it next to them.
12. NICE verify.py: the turn directions and tooth speed were not tied to the code, nor where the paint lands on the drawn gear. Fix: add asserts.

## Fixed
1. The row now reads "7 steps of 5 blocks = 5 rings of 7 blocks", on screen 2.2 s; asserted in verify.py.
2. The three confetti bursts start in empty space; thin late flakes still drift past some text.
3. "41" moved 36 px left, clear of "0".
4. D shows 42 - 7 = 35 and the red teeth from "counted"; D is held until "forty-two" in line 4, where E opens with "42 teeth".
5. The variant-answer rows stack and stay; every number has its own cue; "= 9" replaces "= ?".
6. All five are held into the next line (about 2 s or more each).
7. Cards moved to y = 140 (asked, try1, variant) and 250 (try2).
8. The gears are drawn at 0.8 instead of 0.5.
9. The painted tooth points down and the hub under "?" is gone (intro too).
10. Spacing fixed, "of" added.
11. The chip now sits at the right edge of the card, beside the gears.
12. Asserts added for directions, speed and the landing teeth of both gear pairs; none removed.
