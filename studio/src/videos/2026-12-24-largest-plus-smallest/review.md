# Review: 2026-12-24-largest-plus-smallest

1. **MUST** variant + try2: the screen never says the three digits are DIFFERENT (or that one set of digits makes both numbers). With repeats allowed, 7, 7, 6 also gives 1453, so the paused screen has the answer 3, not 2. Fix: a full question card, like the first question.
2. **NICE** length: nothing moves or is spoken at the end of question, asked, sol2-fit, traps, traps-c, traps-d and variant. Fix: shorter holds, last result still up >= 2 s.
3. **NICE** sol1 L3: "big + small" of the hundreds row is up for under 2 s (it fades in 8 frames late). Fix: show it with its label.
4. **NICE** sol2-fit L3: the "14" row comes 14 frames after the word (words.json puts "fourteen" at 247, the voice starts at 233). Fix: fixed offset.
5. **NICE** Board: the word "middle" nearly touches both edges of its card. Fix: tighter letter spacing.
6. **NICE** intro: the "? + ? = ?" row sits left of centre under centred cards. Fix: centre it.
7. **NICE** traps: the red heading of trap A sits 20 px lower than in C, D, E, so it jumps at the cut. Fix: same height.

## Fixed

1. variant and try2 show the full question card (different digits, total 1453, the question), building up with the voice; the "Your turn!" chip is gone (the chapter pill says it).
2. shorter holds in those seven scenes: 5:34 -> 5:31; the rest is speech. Last results stay 2.2 s or more.
3. "big + small" appears with "hundreds:" (63 frames).
4. the "14" row starts at the voice (offset -14).
5. letter spacing -2 on the word cards of the board.
6. the intro row is centred.
7. trap A's heading is at the same height as the others.
