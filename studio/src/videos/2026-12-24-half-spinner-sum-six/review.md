# Review: 2026-12-24-half-spinner-sum-six

Maths, sector sizes, colours, choices and trap stories match the question in every scene; verify.py passes. Line numbers are 1-based.

1. MUST traps L5: "count each order twice" is up for 1 s before trap D. Fix: show it on "But"; trap D's chip and picture switch on the letter "D".
2. MUST sol1 L3: "= 6" of 2 + 2 + 2 is up 1.6 s, then the side goes blank for 1 s. Fix: switch to "Two kinds of results" on the word "two".
3. MUST sol1 L4: tile 3 and "in any order" are up 1.4–1.7 s. Fix: hold 0.5 → 1.0 s, "in any order" on the word "two".
4. MUST sol2 L6: pill about 11 px above the caption and 20 px under the 13/64. Fix: rows closer together, pill higher.
5. MUST sol1-mixed L1–L3: the right half is empty for 21 s, and nothing shows where 1/2 and 1/4 come from. Fix: the spinner there, its sector lit with each fraction.
6. MUST traps L1, L4, L6: nearly empty screen under the chips at the start. Fix: the trap's fraction shows at once; the six orders come with "six over sixty-four".
7. NICE sol1-mixed: the top tile almost touches the chapter pill. Fix: product row 17 px and order grid 7 px lower.
8. NICE variant-answer L5: the 64 shows 1.5 s before it is said. Fix: empty denominator until its word.
9. NICE intro: "sum = 6?" is up under 2 s. Fix: starts on "they".
10. NICE caption traps L5: "two slices" next to digits. Fix: 2 slices (caption only). Sol2 L4 keeps "Twelve ways": "labeled 1. 12 ways" reads as 1.12.
11. NICE sol1 L4, sol1-mixed L4, traps B and D: one blank frame at the cut to the next picture. Fix: its first part is already up at the cut.
12. NICE sol2 L1: the colon touches the first tile. Fix: 14 px more.

Checked, no change: pause-card chips (24 px clear of the caption and 52 px of the card, first still after the move), `asked` scene, leaks, thumb.

## Fixed

1. Trap B's labels start on "But", trap D switches on "D": up 2.3 s.
2. "Two kinds of results" replaces the working on the word "two": "= 6" stays 2.7 s.
3. sol1 hold 1.0 s, "in any order" on "two": tile 3 is up 2.2 s, the label 3.2 s; chapters in meta.json updated.
4. sol2 rows moved up; pill 46 px above the caption.
5. Spinner added at the right of sol1-mixed L1–L3, sector 1, 2, 3 lit with 1/2, 1/4, 1/4.
6. Traps A, B, D open with their fraction; trap A's tiles moved down to make room.
7. Product row and order grid moved down.
8. Denominator 64 appears on "sixty-four".
9. Intro pill starts on "they".
10. Caption says "2 slices"; "Twelve ways" kept.
11. First part of each new picture is fully up at the cut; checked on two consecutive frames.
12. Gap after "4 equal slices:".
