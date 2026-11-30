# Review: 2026-11-29-bug-sticky-dots (independent, SKILL §8)

Verdict: **FIXES 4 MUST + 5 NICE**. No math error.

## What checked out
- **Math**: I solved it without looking first. 252 paths in all; 6·20 = 120 through (2, 2); 20·6 = 120 through (3, 3); 6·2·6 = 72 through both;
  252 − 120 − 120 + 72 = **84** (C). `verify.py` passes. Every number in the grid fill (1/2/3 3/4 0 4/5 4 4 5/6 9 0 9 6/15 9 9 15/
  24 18 24/42 42/84) is right. Variant: C(8,4) = 70, 2·20 = 40, 20·2 = 40, 2·6·2 = 24, 70 − 80 + 24 = **14**. Each trap story
  is true as spoken: 72 = paths through both, 132 = 252 − 120, 12 = 252 − 240, and 168 = the bad paths.
- **No leaks**: 84 first shows on sol1-answer L3 ("84!", alone): the "?" box, the green C chip and the ✓ all come in on that line. The sol2 corner
  pill shows 84 on the spoken word. The variant answer 14 shows only on variant-answer L5. The pre-pause scenes show no counts. There is
  no off-scale risk because the figure is a plain grid.
- **Packaging**: the intro is 6.3 s. The question card and A–E chips are up at 6.3 s. The hook (a question) has no size claim, no method and doesn't
  rule out any choice, and its wording differs from every other line in hooks.txt. The title is exactly 60 characters, starts with the hook, ends with
  "| AMC 8 Counting" and has no answer. The thumb "Sticky Dots Ahead!" shares no word with the title, reads at phone size and has no numbers.
  The description has the hook, the skill-check link, "(Level 5 of 5)" and chapters that each last at least 10 s (shortest: 4:16→4:40 = 24 s).
  `pinned_comment` is present. The video runs 5:35.
- **Brief deviations** (grid origin moved up to y 770, rings at the start and home instead of → ↑ arrows on the question's L2, the → ↑ arrows kept on L3):
  all fine, and nothing goes past y ≈ 860.

## Fix list

1. **MUST**: variant L2 caption wraps inside a coordinate: "…dodge the points (1, / 1) and (3, 3)…". In `narration.json`
   `captions`, change the override for "This time it must dodge the points one, one and three, three. How many paths work?" to
   `"This time it must dodge the points (1, 1) and (3, 3). How many paths work?"` (non-breaking spaces; the precedent is
   `2026-11-19-isosceles-right-9-dots`). Do the same for every other coordinate in the `captions` overrides: `(0, 0)`, `(5, 5)`,
   `(2, 2)`, `(3, 3)`, `(4, 4)`, `(1, 1)`, so none of them can break later. Then re-run `tts.py 2026-11-29-bug-sticky-dots`.
   The audio is cached, so only timeline.json and script.md change.

2. **MUST**: sol1-all L3: the "10 choose 5" label (Label y=735) overlaps the bottom of the binomial's big parenthesis. Move both
   labels down: `<Label x={1010} y={775} …>10 choose 5</Label>` and `<Label x={1400} y={775} …>paths in all</Label>`. Their text
   ends at about y 833, which stays above 860.

3. **MUST**: some text is under 48 px. `EqSplit` draws non-KaTeX parts at `size * 0.78`:
   - asked: both rows (`10 steps = 5 rights + 5 ups`, `Goal: miss BOTH red dots`) use size 56, which gives 43.7 px. Change it to `size={64}` (50 px).
   - traps: every `inCard(...)` row uses size 60 or 56 (46.8 / 43.7 px). Change all of them to 64. For the A card, which has 3 rows, use the
     offsets y 96 / 156 / 216 so the KaTeX row `252 − 240 = 12` still ends inside the 310-px card. Check the A and E cards against their
     mini lattices (which start at x + 630) after the change.

4. **MUST**: recap L2: the green "+" stamp sits right on top of the (3, 3) sticky dot. It is at `PX(GM,2.5)+56, PY(GM,2.5)-56`, which is
   (551, 439), and (3, 3) is at (550, 440). It hides the dot and reads as "+ on dot 2", which blurs the "taken away twice, back once" idea.
   Move it into the empty cell above the staircase, between the two dots: `<Stamp x={PX(GM, 2.5)} y={PY(GM, 3.5)} … plus color={OK} />`,
   which is (495, 385), the centre of a cell the path doesn't use.

5. **NICE**: the bug sprite at (0, 0) half-hides the x-axis "0" label in every scene that uses `Lattice` with labels (question, asked,
   sol1-*, variant, try2, variant-answer, recap). In `Lattice`, draw the x-axis label for i = 0 at `x = PX(g, 0) - 44` (the y-label
   column), so a single corner "0" sits clear of the bug.

6. **NICE**: KaTeX parts that start with an operator render as unary signs, so "6 ×20", "120 +120 −72" and "2 ×6 ×2" come out unevenly
   spaced. Prefix each such part with `{}` to get binary spacing: `T\`{}\\times 20\``, `T\`{}+ 120\``, `T\`{}- 72\``,
   `T\`{}- 168\``, `T\`{}- 40\``, `T\`{}+ 24\``, and so on (sol1-each, sol1-both, sol1-answer, traps A row, variant-answer).

7. **NICE**: in sol1-each the first two binomial rows (y 140 and 300) almost touch: the bottom parenthesis of (4 over 2) meets the top of (6 over 3).
   Move them to y 140 / 330 / 500 / 620. The last row ends at about 700.

8. **NICE**: traps L2 (D 132): the label "then stop, still a dot?" is vague. Replace it with `(3, 3) forgotten` (keep the red dot icon at its left).
   It shows no new number, and it says what the trap is: (3, 3) was never taken away.

9. **NICE (kid test)**: sol1-both L2 says "Two ways on to (3, 3)" but doesn't show why. While the amber (2,2)–(3,3) box is up, draw its two
   routes as thin amber lines, right-then-up and up-then-right, starting at `wd(scene, 1, 'two', 1)`. That shows where the 2 comes from without
   adding a number that isn't said.

## Fixed
1. done: coordinate captions use non-breaking spaces (all `(a, b)` in `captions`); tts --check all lines match, timeline unchanged (5:35).
2. done: "10 choose 5" / "paths in all" labels at y 775.
3. done: asked rows size 64; trap cards size 64 (A rows at 96/156/216); stills checked.
4. done: recap "+" stamp moved to the empty cell above the staircase.
5. done: Lattice draws a single corner "0" at the y-label column.
6. done: `{}` prefix on operator-led KaTeX parts.
7. done: sol1-each rows at y 140/330/500/620.
8. done: D card label now "(3, 3) forgotten".
9. done: sol1-both draws both thin amber routes between (2,2) and (3,3) at the spoken "two".
Extra: sol1-answer equation rows shifted to x 880 so "168" no longer touches the right edge. name_check BAD is only the shared en-hi-im-vantee.wav clip (known).
