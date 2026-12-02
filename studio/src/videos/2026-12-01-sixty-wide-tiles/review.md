# Review: 2026-12-01-sixty-wide-tiles

Verdict: FIXES 2 MUST + 8 NICE. Math is correct.

Checks run:
- Re-solved blind. d = GCF(n, 60), x = n/d and y = 60/d share no factor, and xy = 10. That gives y = 1, 2, 5, 10, so
  d = 60, 30, 12, 6 and n = 600, 150, 24, 6. Each GCF(n, 60) = d checks out. The sum is 780 (E).
- Variant: xy = 4 and the pair must share no factor, so (1, 4) and (4, 1) work. n = 96 and n = 6, so the sum is 102.
- `verify.py` passes. Every trap story is true as spoken: A = 6 + 24, B leaves out 600, C leaves out 150, D = 150 + 600.
- Packaging is fine:
  - Intro lasts 7.4 s. The question card and the A–E row are up at 7.4 s.
  - Each chapter lasts at least 10 s (recap: 21.5 s). Total length is 5:58.
  - The title is 56 characters and gives no answer. The description has "(Level 5 of 5)". `pinned_comment` is present.
  - The thumb reads at phone size and gives no answer.
- No answer leaks before either pause: no grid, no 780 and no 6/24/150/600; the pre-pause figure gives n ≈ 90. The
  variant figure gives n ≈ 37, far from 6, 96 and 102.
- Things that looked late on the 90 % stills turned out to be fine, because they are timed to words.json: the sol2 L3 "6",
  the sol2 L5 "60" chip and the sol1-cases L1 "x = 1". The name "Ravi" stays, as this batch requires; no other hook uses it.

## Fixes

1. **MUST, variant-answer L2 (`Composition.tsx:618`).** The red label next to the struck (2, 2) row says
   "split, not equation". That makes no sense to a kid, and it doesn't match the voice ("both are even").
   - Fix: change the label text to `both even → they merge` (same x, y, size 52, RED).
   - Check that it still ends before the `24 ÷ 1 = 24` column. It sits on its own row, TY(1), so it should.

2. **MUST, `videos/<slug>/meta.json` title (sibling clash).** The sibling `2026-12-01-biggest-tile-four` is titled
   "Biggest Square Tile Is 4: How Many? | AMC 8 Number Theory". This video's title is
   "10 Biggest Square Tiles Cover n×60 | AMC 8 Number Theory". The two share the lead phrase "Biggest Square Tile(s)" and
   the same ending, so in search and the channel feed they read as one video.
   - New title: `Ravi's 10 Square Tiles Cover n×60 | AMC 8 Number Theory` (55 chars). It uses the hook's name and
     gives no answer.
   - Don't use "Exactly 10…". It clashes with the sibling `twelve-wide-squares`, "12 Wide, Exactly 4 Squares…".
   - Also update the title column of this video's row in `hooks.txt`.

3. **NICE, thumb hook (`Thumb` in Composition.tsx, `hooks.txt`).** "Which Lengths Work?" repeats the "Which …?" pattern of
   two sibling thumbs: `biggest-tile-four` "Which Rectangles Count?" and `tile-and-square-sides` "Which Rectangle?".
   - Change it to `Every Length, Added?`. It shares no key word with the new title and doesn't give the answer.

4. **NICE, intro L1 (hook wording).** "How long could it be?" is close to the sibling `twelve-wide-squares` hook
   ("How long was the rectangle?"). "How long…" is also used by z-fold-strip and corners-meet-crease.
   - New line: "Ravi's rectangle takes exactly ten giant square tiles. Guess how long it is!"
   - Caption: "Ravi's rectangle takes exactly 10 giant square tiles. Guess how long it is!"
   - This means a TTS re-roll. Keep the intro under 8 s, and keep the `n?` pulse on "how long".

5. **NICE, recap L3 sign-off.** "Next time you walk on a tiled floor, count the tiles along each wall." is close to two
   other sign-offs: `edge-tiles-tie` ("Next time you cross a tiled floor, count its edge tiles.") and
   `tile-and-square-sides` ("Next time you see floor tiles, …").
   - New line: "Pick a new tile count tonight, and hunt down every length. Keep stepping!"
   - It has no number, so there is nothing that needs to be shown on screen.

6. **NICE, traps L4 ("Choice C: 630.").** The row `6 + 24 + 600 = 630` is on screen during this line, but its sum is
   never said aloud (shown ≠ said). Choice B's line does say its sum.
   - New line: "Choice C: six hundred thirty. That's six plus twenty-four plus six hundred."
   - Caption: "Choice C: 630. That's 6 plus 24 plus 600."
   - Time the row's terms to those words.

7. **NICE, sol2 L4 ("And d must divide sixty.").** The line gives no reason, so the kid sees a rule with no "why".
   - New line: "And d must divide sixty, so the tiles fit across it exactly."
   - Caption: "And d must divide 60, so the tiles fit across it exactly."
   - Keep the label `d must divide 60`.

8. **NICE, sol1-cases L2 ("…so all 4 splits can work").** The number 4 is spoken but never shown.
   - Add a small "4 splits" tag (OK green, 48 px) under the label "no shared factor bigger than 1" (`Composition.tsx:431`),
     at x = 1390, y ≈ TY(0) + 150.
   - Time it to the word "four".

9. **NICE, variant card and try2 (`Composition.tsx:261`).** The last line of the card holds only an orphaned "*n*?".
   - Widen the card by about 120 px, or drop the font 2 px, so "values of *n*?" stays on one line.
   - Check that the try2 layout still clears the countdown ring.

10. **NICE, recap L1.** The card's second line ("whose only common factor is 1", `Composition.tsx:647`, centred at
    x = 960) sits off-centre from the first line, so it reads as misaligned.
    - Centre both lines on the same x, or left-align both at x ≈ 105.

Sibling check: `biggest-tile-four`, `tile-and-square-sides`, `twelve-wide-squares`.
- No scene is copied, and the figures differ. This video uses tile-unit grid shapes, an n×60 outline and a ×10 tile icon.
- `biggest-tile-four` also has the "x and y share no factor or a bigger tile fits" idea, but in its own example
  (8 by 16). That's acceptable.
- Only the title, the thumb pattern, the hook phrase and the sign-off overlap (items 2–5).

## Fixed
1. done: label now "both even → they merge".
2. done: meta.json title and hooks.txt row updated.
3. done: thumb "Every Length, Added?".
4. done: intro line re-voiced ("Guess how long it is!").
5. done: recap sign-off re-voiced.
6. done: traps L4 re-voiced; row terms keyed to the second "six".
7. done: sol2 L4 re-voiced as "And the side d must divide sixty, so the tiles fit across it exactly." (bare "And d" was misheard as "b"); label kept.
8. done: "4 splits" tag (48 px, OK green) keyed to "four".
9. done: VCard widened to 1300; no orphan "n?" on variant and try2.
10. done: recap second line given w=1500 so both lines align.
