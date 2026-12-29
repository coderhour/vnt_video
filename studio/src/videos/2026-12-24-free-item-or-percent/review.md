# Review: 2026-12-24-free-item-or-percent
Maths, choices, trap stories and variant all correct. sol2:3 "any other plan using deal two costs more" is TRUE: `verify.py` lists every split, and only the single all-five order pays 112; every other deal 2 plan pays more. The scene shows the reason (the tag leaves the 20% bag, "full price again", "so he pays more").

1. MUST sol1-deals:2: caption breaks "deal / 2". Same kind of break in sol1-both:1 "only / 75", sol1-both:2 "30 / dollars", sol2:1 "Free / the 25", traps:5 "5 / items", variant-answer:1 "at most / 25", :2 "60 plus 50 / is 110", :3 "The other / 3". Fix: `captions` overrides with non-breaking spaces.
2. MUST intro: frame 0 is empty (logo and badge only). Fix: first poster is up from frame 0.
3. MUST traps: each card fades out to nothing before the next fades in (blink). Fix: cut straight from card to card.
4. MUST traps:0: "112 - 110 = 2 too much" is up only 1.3-1.5 s. Fix: start the row at "it's close", strike at "but it's", and switch to card C on "one hundred fourteen".
5. MUST recap:0: "saves $30 / $28" is up 1.1 s before the sign-off. Fix: show it at "compare".
6. MUST sol1-deals:3: "both cost more" is up 0.9 s. Fix: show it at "two others".
7. NICE sol1-both:2-3: "= ?" is up 0.4 s, 110 shows 7 frames before it is spoken, and the row jumps sideways when ? becomes 110. Fix: earlier "- 30 = ?", reveal on the word, left-aligned row.
8. NICE sol2:3: the tag leaves the moment the bag appears, and the tags blink between lines 2 and 3. Fix: cross-fade, tag leaves at "out of".
9. NICE sol2 table: labels sit about 10 px above the equations. Fix: equations 8 px up.
10. NICE sol2:4-5: the right side is empty. Fix: the winning order comes back beside its row at "one hundred ten".
11. NICE variant-answer:4: "170 - 37 = ?" is up 0.8 s. Fix: start at "so you pay".

## Fixed
1. done (captions only, no line re-voiced)
2. done
3. done (checked frame pairs at C, D and E)
4. done
5. done
6. done
7. done
8. done
9. done
10. done
11. done
