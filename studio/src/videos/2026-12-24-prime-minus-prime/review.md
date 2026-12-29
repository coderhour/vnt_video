# Review: 2026-12-24-prime-minus-prime

Blind brute force (primes to 20000): 9 (C) = 2, 3, 5, 11, 17, 29, 41, 59, 71; variant 7 = 2, 3, 7, 13, 19, 37, 43. verify.py agrees.
All 25 grid primes, every p + 2 and p + 4, the 16 multiples of 6 and both ends (2; 97 → 99; middle 96, next middle 102 is out) are right.

1. MUST traps: strike lines run through "B · 8", "A · 7", "D · 10", "E · 25" and the 2 tile. Fix: a ✗ beside the label, no strikes.
2. MUST traps E: the last grid column touches the card's right border. Fix: narrower grid.
3. MUST sol2 L3: "a twin is never a multiple of 3" is false (3 and 5 are twins). Fix: say "twins above 3".
4. MUST sol2 L3: "so the middle one is" shows for under 1 s. Fix: a lasting "multiple of 3" tag under m.
5. MUST sol2 L5: "7 middles" shows about 1 s. Fix: hold it until "8 pairs" takes its place.
6. MUST sol1-parity L2, L4: "only even prime: 2" and the end of "odd − even = odd" vanish under 1 s after appearing. Fix: hold both; build "odd = odd − even" in spoken order.
7. MUST variant-answer L2-L4: "odd − even = odd", "so it is odd" and the + 4 test vanish under 1 s after appearing. Fix: hold them into the next lines.
8. MUST recap L1: "it's the prime 2" is gone almost at once. Fix: keep the chain up, line 2 below it.
9. MUST thumb: hook "Still a Prime?" repeats the title's "Prime". Fix: "Which Ones Work?", with the tiles labelled "prime".
10. NICE variant-answer L8: badge 7 touches "→ 51" and runs below y = 860. Fix: tighter grid, badge higher.
11. NICE variant-answer L6: grey landing numbers (21, 27, 33, 45, 51) are too pale to check. Fix: darker grey.
12. NICE pause cards: the question card is 15 px from the chapter pill (try1), and "Your turn!" sits on the card (try2). Fix: move the cards down.
13. NICE flying "found" tiles are see-through, so numbers mix. Fix: solid fill.
14. NICE spacing: "odd−", "□−", "=?", "small twins :"; "89 let in" off its row; the sign-off says "Take care!", the voice "Bye for now!".

## Fixed
1. Strikes gone; a ✗ stands beside each choice label, the 2 tile is plain red.
2. Grid E narrowed, clear of the border on all sides.
3. Label now "twins above 3: never a multiple of 3".
4. "multiple of 3" stays under m, next to "even", until the small twins.
5. "7 middles" stays until "8 pairs" replaces it.
6. Chip held through line 3; "odd = odd − even" held through line 5, "□ − 2" below it.
7. "odd = odd − even" held to the grid; "so it is odd" held until the new test; the test stays on as "our prime + 4 = prime?".
8. Chain stays up to the sign-off, line 2's chips below it.
9. Hook "Which Ones Work?", tiles labelled "prime".
10. Grid rows closer, badge clear of "→ 51" and above y = 860.
11. Grey landing numbers darker.
12. Cards moved down on try1 and try2, choice row on asked.
13. Flying tiles have a solid fill.
14. Spacing, alignment and the sign-off text fixed.
