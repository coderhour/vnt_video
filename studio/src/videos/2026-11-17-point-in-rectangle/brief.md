# Builder brief: 2026-11-17-point-in-rectangle

Question `amc_practice_amc8_geometry_template:c1-480` (difficulty 5). Answer **B = 13**. Variant answer **9** (never before `try2`).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
TTS: the gap letters x, y, h, k are spoken alone. If `--check` mishears one (h → "age"/"each"), you may rename that letter only
consistently across narration, captions and every on-screen row/brace, and you must list it in your report.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines total. `caption_digits: true` plus a `captions` map
(every "squared" line shows `²`, e.g. "PA² + PC² = PB² + PD²"); put the same KaTeX on screen.

Prompt (bank): "Point P is inside rectangle ABCD. PA = 5, PB = 9 and PC = 15. What is PD?"
Choices (letters fixed): A 11, B 13, C 15, D 16, E 19.

Hook pattern: **surprise** (intro L0: three corner distances give the fourth, and the rectangle's size never matters).
The question scene does NOT repeat it; `asked` L2 only notes that no width/height is given.

## The figure (bank SVG as the base, redrawn with our helpers)
Bank SVG scale is 16 px per unit (verify.py prints 15.99). Maths coordinates, **y up**:
- A (0, 0) bottom-left, B (13.22, 0) bottom-right, C (13.22, 14.41) top-right, D (0, 14.41) top-left.
- P (4.49, 2.20). Segments PA, PB, PC, PD (thick, text colour or primary `#0cc281`), dot at P, labels A, B, C, D outside corners, P just below-right of the dot. All labels ≥ 48 px.
- Suggested: 1 unit ≈ 40 px → figure ≈ 530 × 576 px on the left half (x ≈ 140–670, y ≈ 160–736 in screen px). Right panel x 1000–1880 for equation rows. Stage above y ≈ 860.
- Length labels at the segment midpoints: `5` on PA, `9` on PB, `15` on PC (shown from question L2). PD gets `?` (from question L2) — **never "13" before sol1b L5**.
- The rectangle is NOT a square (13.2 × 14.4) and P is NOT centred: don't add tick marks, a centre dot or a midline (except the traps L0–L1 midline, see below).
- Gaps (from verify.py): x = 4.49 (P to left side), y = 8.73 (P to right side), h = 2.20 (P above bottom), k = 12.21 (P below top). **Never show these decimals**; on screen they are only the letters x, y, h, k.
- Colours for the four gaps (keep consistent all video): x and y = purple `#7b61ff` family (across parts), h and k = green `#0cc281` family (up parts). Or one colour per letter; just be consistent.

## intro — chapter "The question" (1 line, 15 words). Figure on screen from frame 0.
- L0: rectangle + P + four segments self-draw; small tags `5`, `9`, `15` may pop in, plus `PD = ?` on PD. A small chip "no width? no height?" near the rectangle's sides is a nice touch (no numbers on the sides). No choice values.

## question (5 lines). Full prompt card + A–E choice chips up together at L0 (full question on screen by ~8 s).
- L0: "AMC 8-style" chip + prompt text (KaTeX) + Choices row A–E (11, 13, 15, 16, 19), all at once. Figure stays left.
- L1: pulse the rectangle outline and the dot P.
- L2: pulse PA "5", PB "9", PC "15" in turn, then PD "?" . Shown: 5, 9, 15.
- L3: pulse the choice chips left to right on each number (11, 13, 15, 16, 19).
- L4: "Hi, I'm Vantee." — no new visual.

## asked (3 lines)
- L0: the four segments glow from P out to the corners.
- L1: PA, PB, PC tagged with green ✓ "known"; PD highlighted with `?`. Goal row: `PD = ?`.
- L2: red-ish "?" markers on the bottom side ("width ?"), left side ("height ?") and on P ("where?"). No numbers.

## try1 — pause card, hold 5, `<Countdown seconds={5}>`, question + figure still visible.

## sol1 — chapter "Solution 1: four little rectangles"
- L0: a horizontal dashed line through P (y = 2.20, x 0 → 13.22) and a vertical dashed line through P (x = 4.49, y 0 → 14.41) draw in.
- L1: the four little rectangles tint lightly one by one (bottom-left, bottom-right, top-right, top-left), 4 different light tints.
- L2: braces along the bottom: `x` under A→(4.49,0), `y` under (4.49,0)→B. Shown: x, y.
- L3: braces on the left side: `h` from A up to (0,2.20), `k` from there up to D. Shown: h, k. (Mirror `h` on the right side too if it helps PB later.)
- L4: highlight the bottom-left little rectangle; PA is its diagonal; right-angle mark at the corner (4.49, 0) or (0, 2.20) of the right triangle P–(4.49,0)–A with legs labelled x and h.
- L5: row `PA² = x² + h²`.
- L6: three more rows appear one per clause, each with its little rectangle flashing: `PB² = y² + h²` (bottom-right), `PC² = y² + k²` (top-right), `PD² = x² + k²` (top-left). Shown: 4 rows total.

## sol1b (6 lines)
- L0: highlight rows PA and PC (opposite corners A and C glow on the figure); row `PA² + PC² = x² + h² + y² + k²`; the letters x, h, y, k each tick once ("all four letters").
- L1: rows PB and PD highlighted (corners B, D glow); row `PB² + PD² = y² + h² + x² + k²`.
- L2: the two right sides shown equal → boxed key row `PA² + PC² = PB² + PD²` (a balance-scale icon is a nice touch: A, C pans vs B, D pans).
- L3: row `5² + 15² = 25 + 225 = 250`. Shown: 5, 15, 25, 225, 250.
- L4: row `81 + PD² = 250` (from `9² = 81`), then `PD² = 250 − 81 = 169`. Shown: 9, 81, 250, 169.
- L5: row `13 × 13 = 169` → `PD = 13`; now PD's "?" becomes "13" on the figure. Answer badge "B · 13" (strong motion beat; chime at END of line).

## sol2 — chapter "Solution 2: the difference trick" (fresh figure: PD back to "?", keep x, y, h, k braces and the two dashed lines)
- L0: corners A and B glow; segments PA and PB highlighted.
- L1: the h brace pulses (shared by PA and PB); x and y braces pulse in turn ("from x to y").
- L2: row `PB² − PA² = (y² + h²) − (x² + h²) = y² − x²` with both `h²` struck through (`\cancel`). The row stays true after striking.
- L3: corners D and C glow; segments PD and PC highlighted; k brace pulses.
- L4: row `PC² − PD² = (y² + k²) − (x² + k²) = y² − x²`, both `k²` struck.
- L5: row `PB² − PA² = 81 − 25 = 56` (label "bottom"). Shown: 81, 25, 56.
- L6: row `PC² − PD² = 225 − PD² = 56` (label "top"). Shown: 225, 56.
- L7: row `PD² = 225 − 56 = 169`, `PD = 13` → "Same answer!" badge on B · 13 (chime at end of line). Shown: 225, 56, 169, 13.
- L8: card "Two corners share a side → the shared part cancels". No numbers.

## traps — chapter "Common traps" (red `#ef4343` cards, one per wrong choice; correct figure, PD back to "?")
- L0: card C: `15 = PC` — highlight PC red and corner C; arrow to corner D "asked for D". Shown: 15.
- L1: draw the upright middle line (vertical dashed at x = 6.61, halfway across) and a ghost P on it; small note "PD = PC → P on the middle line". Shown: 15.
- L2: on the ghost: `PA = PB`? then back to the real P: `5 ≠ 9` → card C gets ✗. Shown: 5, 9. Remove the midline and ghost after this line.
- L3: card A: `5 + 15 − 9 = 11` with "lengths, not squares" tag; ✗. Shown: 5, 15, 9, 11.
- L4: card E: `PA + PD = PB + PC` → `9 + 15 − 5 = 19` with "neighbors A, D" tag (corners A and D glow, the same side); ✗. Shown: 9, 15, 5, 19.
- L5: "check" row: `PB² + PD² = 250?` with `25 + 225 = 250` beside it. Shown: 250, 25, 225.
- L6: card D: `16² = 256`, `PB² + 16² = 81 + 256 = 337 ≠ 250` → ✗ "too big". Shown: 16, 256, 81, 337.
- L7: green card: `13² = 169`, `81 + 169 = 250` ✓ (13 passes). Shown: 13, 81, 169, 250.

## variant — chapter "Your turn: a variant"
- New rectangle, same scale (≈ 70 px per unit so it's not tiny): A (0, 0), B (7.48, 0), C (7.48, 8.02), D (0, 8.02); P (1.6, 1.2).
  (verify.py: x = 1.6, h = 1.2, y = 5.88, k = 6.82; never show these.) It's near-square but not a square: no centre marks.
- L0: rectangle + P + four segments draw in.
- L1: labels `2` on PA, `6` on PB, `7` on PD, `?` on PC; row `PC = ?`. Shown: 2, 6, 7. **Never 9 on screen before variant-sol L3.**

## try2 — pause card, hold 5, `<Countdown seconds={5}>`, variant figure still visible.

## variant-sol — chapter "Variant: the answer" (4 lines)
- L0: corners A and C glow (opposite); row `PA² + PC² = PB² + PD²`.
- L1: row `6² + 7² = 36 + 49 = 85`. Shown: 6, 7, 36, 49, 85.
- L2: row `4 + PC² = 85` (from `2² = 4`), `PC² = 85 − 4 = 81`. Shown: 2, 4, 81.
- L3: row `9 × 9 = 81` → `PC = 9`; "?" on PC becomes 9. Answer badge `PC = 9` (chime at end of line).

## recap — chapter "Recap"
- L0: the main figure (A–D, P, four segments; dashed cross through P) with opposite pairs colour-matched: A & C one colour, B & D another.
- L1: boxed `PA² + PC² = PB² + PD²` + small tag "square first, then balance".
- L2: `<SignOff start={at("recap", 2, 0.1)} text="Bye for now!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"No width. No height."** Figure big: the rectangle with P, four segments, labels 5, 9, 15 and a big `PD = ?` on PD.
  Never 13 (or 169). No captions, no choice row, no x/y/h/k.

## meta.json text
- title (62 chars): `AMC 8 Practice: Point Inside a Rectangle — No Width, No Height`
- description:
  ```
  AMC 8 practice problem on a point inside a rectangle and its distances to the four corners, solved with the Pythagorean theorem. (Level 5 of 5)
  Point P sits somewhere inside a rectangle. You know how far it is from three corners, but not the rectangle's size. Can you find the fourth distance?
  Solve it by cutting the rectangle into four little ones, then with a quick difference trick. Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- pinned_comment: `Point P is inside rectangle ABCD. PA = 5, PB = 9 and PC = 15. What is PD? Comment your answer before you watch the solution!`
