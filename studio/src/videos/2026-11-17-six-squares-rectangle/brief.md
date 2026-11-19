# Builder brief: 2026-11-17-six-squares-rectangle

Question `amc_practice_amc8_geometry_template:c1-226` (difficulty 5). Answer **D = 96**. Variant answer **144**.
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 52 lines total. `caption_digits: true` plus a `captions` map for the
algebra lines (`x + 2`, `2x + 6`…). On screen, algebra in KaTeX: `x+2`, `3x+2 = 2x+10`, etc.

Prompt (bank wording): "The rectangle is made of six squares. The smallest square has side 2. What is the perimeter of the rectangle?"
Choices (letters fixed): A 72, B 84, C 90, D 96, E 104.

Hook pattern: **which is bigger / guess first** (intro L0: perimeter over or under 100?). Called back in sol1c L4 ("just under one
hundred") and traps L1 ("under one hundred, not over").

Note: the bank SVG's `<title>` says "six squares of different sizes". That's wrong (two squares are 8). Never show that text.

## The figure (base = the bank SVG, redrawn with our helpers)
Maths coordinates, **y up**, origin at the rectangle's bottom-left. Rectangle 22 wide × 26 tall. Suggested scale 24 px/unit
(528 × 624 px), on the left of the stage, top edge at about y = 150 px so the bottom stays above y ≈ 860. Equation rows on the right
panel (x ≈ 900–1880), one idea per row. Internal names below are for you only: **the narration never says letters, so draw no letters
on the squares**; label squares by their side (`x`, `x+2`… then numbers) written inside the square, ≥ 48 px.

| name | where | lower-left (x, y) | side | algebra label |
|---|---|---|---|---|
| A | bottom-left | (0, 0) | 10 | `x+2` |
| D | left-middle, just left of the 2 | (0, 10) | 8 | `x` |
| F | top-left | (0, 18) | 8 | `y`, then `x` |
| C | the small one | (8, 10) | 2 | `2` (always shown) |
| B | bottom-right | (10, 0) | 12 | `x+4` |
| E | big top-right | (8, 12) | 14 | `x+6` |

Check: one straight vertical line x = 8 runs from y = 10 to 26 (left of C, then left of E); x = 10 runs from y = 0 to 12
(right of A, then right of C); y = 10 runs from x = 0 to 10; y = 12 runs from x = 8 to 22. Nothing else is perpendicular "by accident".
C is tiny (2 units = 48 px): put its `2` label inside if it fits at 48 px, else just outside with a short leader line (as the bank does).
- Never show 8, 10, 12, 14, 22, 26 or 96 on the main figure before the line that says it (see per line).
- Variant figure (variant, try2, variant-sol): the **same picture** scaled ×1.5 in units (33 × 39); draw it at 16 px/unit so it is the
  same pixel size. Squares: A (0,0) 15; D (0,15) 12; F (0,27) 12; C (12,15) 3; B (15,0) 18; E (12,18) 21. Only `3` is labelled at
  first. **Never show 12, 15, 18, 21, 33, 39 or 144 before variant-sol.**

## intro — chapter "The question" (1 line, 13 words). Figure on screen from frame 0.
- L0: the six squares draw in (self-drawing outlines), the small `2` labelled. A perimeter tracer runs once around the outside edge.
  Two big chips "over 100?" / "under 100?" with a `?` between them. No choices yet. Shown: 2, 100.

## question (5 lines). Full prompt card + A–E choice chips up together at L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + full prompt text + Choices row (72, 84, 90, 96, 104 at ≥ 48 px), all at once. Figure stays on the left.
- L1: the outer rectangle pulses, then the six squares pulse one by one (a small count 1…6), then the small square glows with its `2`.
  Shown: 6, 2.
- L2: perimeter tracer around the outside; tag "perimeter = ?".
- L3: pulse choice chips left to right on each number (72, 84, 90, 96, 104).
- L4: "Hi, I'm Vantee." — no new visual.

## asked (2 lines)
- L0: the `2` glows; a `?` appears in each of the other five squares. Shown: 2.
- L1: width brace along the top (`width = ?`) and height brace on the right (`height = ?`); goal row `perimeter = width + height + width + height`.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure still visible.

## sol1 — chapter "Solution 1: name one square" (the `?`s from asked are cleared)
- L0: strategy card "Name one square, build the rest". No numbers.
- L1: D (left of the 2) highlights purple `#7b61ff`; label `x` inside. Shown: x.
- L2: highlight D's bottom edge (x) and C's bottom edge (2) as one run = A's top edge; label A `x+2`. Shown: x, 2, x + 2.
- L3: highlight A's right side (x + 2) and C's right side (2) as one run = B's left side; label B `x+4`. Shown: x + 2, 2, x + 4.
- L4: highlight C's top (2) and B's top (x + 4) as one run = E's bottom edge; label E `x+6`. Shown: 2, x + 4, x + 6.
- L5: F (top-left) highlights; label `y`. Shown: y.

## sol1b (6 lines) — right panel rows
- L0: top edge and bottom edge of the rectangle glow (two braces).
- L1: top brace split into F + E: row `top = y + (x+6)`; bottom brace split into A + B: row `bottom = (x+2) + (x+4) = 2x+6`. Shown: y, x + 6, x + 2, x + 4, 2x + 6.
- L2: row `y + x + 6 = 2x + 6`, then strike `x + 6` on BOTH sides in one beat, leaving `y = x` (write the result row cleanly: `y = x`).
  F's label morphs `y` → `x`. Shown: y, x + 6, 2x + 6.
- L3: left side brace split into F, D, A: row `left = x + x + (x+2) = 3x+2`. Shown: x, x + 2, 3x + 2.
- L4: right side brace split into B, E: row `right = (x+4) + (x+6) = 2x+10`. Shown: x + 4, x + 6, 2x + 10.
- L5: row `3x + 2 = 2x + 10`; next row `x + 2 = 10` (2x taken off both sides; show the "−2x" on both sides as a small note), then
  `x = 8` (green). Shown: 2x, x + 2, 10, 8.

## sol1c (5 lines)
- L0: labels morph on the figure: A `x+2` → `10`, B `x+4` → `12`, E `x+6` → `14` (rows `x+2 = 10`, `x+4 = 12`, `x+6 = 14`). Shown: x + 2, 10, x + 4, 12, x + 6, 14.
- L1: D and F → `8` both. Width check rows: `10 + 12 = 22` (bottom brace) and `8 + 14 = 22` (top brace), each with a green ✓. Shown: 8, 10, 12, 14, 22.
- L2: height rows: `8 + 8 + 10 = 26` (left) and `12 + 14 = 26` (right), green ✓; a small "It fits!" tag. Shown: 8, 10, 12, 14, 26.
- L3: perimeter tracer starts around the edge; as it passes each corner square (F, E, B, A) that square flashes twice (once per side).
  The middle-left 8 (D) flashes once. No new numbers on L3.
- L4: side totals appear outside on their words: top `22`, right `26`, bottom `22`, left `26`; row `22 + 26 + 22 + 26 = 96`; Answer badge "D · 96" (strong motion beat; chime at END of the line). The intro's "under 100?"
  chip lights green. Shown: 22, 26, 96, 100.

## sol2 — chapter "Solution 2: guess and check" (figure back to algebra labels: x, x, x+2, 2, x+4, x+6)
Right panel: a table with columns `x` | `left = x + x + (x+2)` | `right = (x+4) + (x+6)` | `gap`.
- L0: empty table header appears. No numbers.
- L1: `x = 4` row starts; on the figure the labels show `4`, `4`, `6`, `8`, `10` (D, F, A, B, E; small rows `x+2 = 6`, `x+4 = 8`,
  `x+6 = 10`). Shown: 4, 6, 8, 10.
- L2: row x = 4 fills: left `4 + 4 + 6 = 14`, right `8 + 10 = 18`, gap `4` (red); two bars of different height beside the figure.
  Shown: 4, 6, 14, 8, 10, 18.
- L3: figure back to algebra labels; the three left squares glow (+1 each) → "+3"; the two right squares glow → "+2". Shown: 1, 3, 2.
- L4: rows x = 5, 6, 7, 8 appear on "five, six, seven, eight" showing ONLY the `x` cell and the `gap` cell (3, 2, 1, 0 on "three, two,
  one, zero"); the left/right cells stay blank (dimmed "…") for rows 5–7. Then the note `4 + 4 = 8`. Shown: 5, 6, 7, 8, 3, 2, 1, 0, 4.
- L5: the x = 8 row's left/right cells fill `26 | 26`, row highlighted green. Shown: 8, 26.
- L6: small card "Pick it when an equation feels slippery, or to check". No numbers.

## traps — chapter "Common traps" (red `#ef4343` cards, one per wrong choice)
Solved figure on the left (8, 8, 10, 2, 12, 14 labels).
- L0: card E `104`: the rectangle's outline stretches into a 26 × 26 square (ghost, dashed red), row `4 × 26 = 104`. Shown: 104, 4, 26.
- L1: the ghost snaps back; top brace `22` with "not 26"; the intro's "over 100?" chip gets ✗. Card E ✗. Shown: 22, 100.
- L2: the 12 square glows; its right side and its bottom edge (both on the rectangle's outline) flash. Erase the bottom one (red dashed
  gap) and row `96 − 12 = 84`. Card B ✗. Shown: 84, 12, 2 (the "two sides" pair), 96.
- L3: erase the second one too: row `96 − 12 − 12 = 72`. Card A ✗. Shown: 72, 96, 12.
- L4: card C `90` with tag "not a multiple of 4" ✗. Then the reason rows on their words: `perimeter = 2 × (width + height)`,
  `even + even = even`, so `2 × even` → "a multiple of 4". No decimals (don't show 22.5). Card C ✗. Shown: 90, 4, 2.

## variant — chapter "Your turn: a variant"
- L0: the ×1.5 figure (see above) draws in with only `3` labelled on the small square; tag "same picture". Shown: 3, 6 (a small "6 squares" tag).
- L1: perimeter tracer + row `perimeter = ?`.

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible. Nothing else.

## variant-sol (7 lines)
- L0: D labelled `x`; A `x+3`, B `x+6`, E `x+9` appear one by one, each with a small "+3" tag. Shown: 3, x, x + 3, x + 6, x + 9.
- L1: F labelled `x` (row `y + (x+9) = (x+3) + (x+6)` → `y = x`, small). Shown: x.
- L2: rows `left = x + x + (x+3) = 3x+3` and `right = (x+6) + (x+9) = 2x+15`. Shown: x + 3, 3x + 3, x + 6, x + 9, 2x + 15.
- L3: rows `3x + 3 = 2x + 15` → `x + 3 = 15` → `x = 12`. Shown: 2x, x + 3, 15, 12.
- L4: labels morph to 12, 12, 15, 18, 21 (and `3` stays). Shown: 12, 15, 18, 21.
- L5: braces: bottom `15 + 18 = 33`, left `12 + 12 + 15 = 39`. Shown: 15, 18, 33, 12, 39.
- L6: row `33 + 39 = 72`, then `2 × 72 = 144`; Answer badge `144` (chime at end of line). Shown: 33, 39, 72, 144.
- L7: check row `3 = 1.5 × 2` and `96 × 1.5 = 144` ✓ (optionally the small original figure beside the big one). Shown: 3, 1.5, 2, 96, 144.

## recap — chapter "Recap"
- L0: original figure with algebra labels x, x, x+2, 2, x+4, x+6; text "Name one square x. Build the rest from it."
- L1: width braces (top vs bottom) and height braces (left vs right), each pair with `=` between; text "Width two ways, height two ways. Make each pair match."
- L2: `<SignOff start={at("recap", 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Over or under 100?"**. Figure big: the six-square rectangle (thick outlines), the small
  square's `2` big and highlighted, a `?` in each of the other five squares, and a `perimeter = ?` tag (or a tracer arrow round the edge).
  Never 96, 8, 22, 26 or any other side length. No captions, no choice row.

## meta.json text
- title (66 chars): `AMC 8 Practice: Rectangle Made of Six Squares — Over or Under 100?`
- description:
  ```
  AMC 8 practice problem on the perimeter of a rectangle made of six squares, solved by naming one square and matching side lengths (Level 5 of 5)
  Six squares fit together into one rectangle, and only the smallest square's side is given: 2. What is the perimeter of the rectangle?
  Solve it two ways: with one letter and two matching sides, then with a guess-and-check table. See every trap, then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `The rectangle is made of six squares. The smallest square has side 2. What is the perimeter of the rectangle? Is it over 100 or under? Comment your answer before you watch the solution!`
