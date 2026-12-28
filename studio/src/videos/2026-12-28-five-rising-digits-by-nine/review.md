# Review

Own answer before opening the scenes: 14 (C), left-out sets 11 + 3. Variant 10. verify.py passes. No wrong maths on screen.

1. MUST intro: 9.6 s, and the card and choices came at frame 288 (limit 240). Fix: shorter line; card and choices appear on "how many" (about frame 209).
2. MUST asked L1: the green rule card covered the "no zero" / "no repeats" tags, and its wording had no subject. Fix: tags fade out first; "digit sum is a multiple of 9 <-> number is a multiple of 9".
3. MUST traps L1: the "forgot 27" tag covered the 3 7 8 9 chip row. Fix: rows moved down.
4. MUST list27 L0: the true equation 8+7+6+5 = 26 was struck out. Fix: grey plus "too small", like list18.
5. MUST sets L5: left-out digits 1234 / 6789 drawn as blue staircases (blue staircase = a number we count). Fix: grey left-out chips and a "sum of the 4 left out" header.
6. MUST thumb: a dashed tile ran off the right edge. Fix: smaller offset.
7. MUST sets L6, bottom L4, traps L4: results on screen under 2 s. Fix: scene holds 1.2 s.
8. MUST list18: digit tiles touched each other and the header; chip boxes nearly touched. Fix: smaller tiles, wider pitch.
9. NICE both pauses had an empty half. Fix: example staircase added.
10. NICE sets L4: "must be a multiple of 9" sat under "45 -" and in the sum-27 purple. Fix: under "sum of the 4 left out", green.
11. NICE list27: same header twice, chips off-centre, "too small" far from its sum. Fixed.
12. NICE bottom L2 blocks off-centre; bottom L4 never showed the count. Fix: centred; "3 numbers".
13. NICE top: "1 split -> 1 number" added; minus and plus spacing fixed; "= ?" is gone before the result fades in.
14. NICE traps L3: empty for the first 5 s. Fix: tiles appear on "zero go in front". Trap E: the 14 fakes are red, our 14 green.
15. NICE variant answer: "7 sets" lined up with "3 sets"; confetti no longer covers the numbers.
16. NICE captions broke inside 35 - 27 = 8 and similar sums. Fix: non-breaking spaces.

## Fixed

1. Fixed: card and choices on screen by frame 221. The intro scene still runs 8.7 s, its last 1.7 s with the question showing.
2. Fixed. 3. Fixed. 4. Fixed. 5. Fixed. 6. Fixed. 8. Fixed.
7. Fixed: 27, "3 numbers" and 28 now stay 2 s or more.
9 to 16. Fixed.
Final duration 6:58; chapters copied again into meta.json.
