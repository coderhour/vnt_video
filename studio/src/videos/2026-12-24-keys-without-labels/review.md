# Review: keys-without-labels
Answer 10 (B) and variant 21 agree with `verify.py`. Keys, locks and marks counted by hand in every scene: right, except item 3.

1. **MUST** sol1 lines 5-7: the check marks of rows 2, 3 and 4 were at full strength for only 23, 21 and 34 frames before the row faded. Fix: check earlier, fade later, >= 2 s each.
2. **MUST** sol2 line 5: after the locks trade, the dashed "never tested" lines joined each key to its OWN lock. Fix: they go as the trade starts.
3. **MUST** traps, D 20: after greying, keys 2 to 5 had a miss in every lock they had left (14 x marks), which can't happen. Fix: end on 10 x marks, 5 checks, 10 grey cells.
4. **MUST** variant-answer: row totals were 44 px. Fix: 48 px minimum in `Dot`.
5. **NICE** sol1 line 5: tag "3 tries" came on "known", not with "three misses". Fix: on "misses".
6. **NICE** captions: "No 2 keys" (the card says "no two keys"); line break inside "4 tries". Fix: caption overrides.
7. **NICE** sol1-sum: plus signs sat below the digits. Fix: 6 px up.
8. **NICE** traps: choice row was 55 px left of the card's centre. Fix: x 495.

Reworded sol1 line 5 ("After three misses, the last lock is known."): right (key 2, 4 locks left, 3 misses) and clear beside "known: no try"; kept.

## Fixed
1. rows 2, 3, 4 now stay bright 64, 60, 60 frames; the next row lights up, and "Key 5: one lock left" shows, only when the old one fades
2. dashed lines and pill fade out on "trade", then the locks move
3. checks added on the last lock left; stagger cut so the last row stays about 2 s
4. done
5. done
6. two overrides, no re-voicing
7. done
8. done
