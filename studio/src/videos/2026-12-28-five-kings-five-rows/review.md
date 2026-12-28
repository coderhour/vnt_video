# Review: 2026-12-28-five-kings-five-rows

Own answer: 14 (A); variant 20; 53 = orders with no step up by 1. verify.py passes; every trip, row and count on screen checked.

1. MUST traps, 32 card: the tiles "3145 → 3142" ran past the card's right edge and did not show "not all have two". Fix: 3 1 4 → 2, "1 choice".
2. MUST sol2: the first trip's purple trail never went away, so the shortcut trips 31524 / 35142 could not be told from it. Fix: hide it when the ring trips start.
3. MUST variant-sol: dot 4 and its lines came back while the trips shown were still the ones without 4. Fix: 4 stays out to the end.
4. MUST question: the corner-touch inset overlapped choice A. Fix: smaller, lower.
5. MUST sol1 and sol2 first line: empty for about 2 s. Fix: digits 1-5 / "neighbors must differ by 2 or more" from the start.
6. NICE chips touching each other or the chapter pill (sol1-code, sol1, sol2, variant, recap), first trap card touching the pill. Fix: spread.
7. NICE sol1-ends: "ends: 8" ran into the caption. Fix: moved up, labels too.
8. NICE "= 14" black while "= 6" was green; "=" glued to the left side; loop X far from its text. Fix: colour, gap, position.
9. MUST intro: the question card and choices came at frame ~270, after the 240 limit (intro scene is 8.2 s). Fix: they come in with "Guess now" (frame 125), the guess sits under them.

## Fixed
1. 32 card: 3 1 4 → 2, "1 choice", inside the card.
2. Trail hidden from the ring trips on; each shortcut trip reads alone.
3. Dot 4 stays out to the end.
4. Inset clear of the choices.
5. First lines of sol1 and sol2 filled.
6. Chips and trap cards spread.
7. "ends: 8" and labels above the caption.
8. Colour, "=" gap, loop X.
9. Card + choices from frame 125.
