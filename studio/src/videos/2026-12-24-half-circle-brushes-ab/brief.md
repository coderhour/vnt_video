# Build brief: 2026-12-24-half-circle-brushes-ab
Question `amc_practice_amc8_mock_test_template:c2-489`. Answer **3** (choice B, index 1). Variant answer **8**. TWIN of `2026-12-14-half-circle-on-leg` (12-16-20, answer 6, variant 4).
Prompt (verbatim): "Right triangle \(ABC\) has its right angle at \(C\), with \(AC = 6\) and \(CB = 8\). A semicircle has its diameter along \(CB\), with one end of the diameter at \(C\), and it touches side \(AB\), as shown. What is the radius of the semicircle?"
Choices: A 2, B 3, C 4, D 5, E 6.

## Global rules
- `narration.json` and `verify.py` are the contract. Line numbers are 1-based within a scene. Numbers on screen = numbers spoken in that line.
- Full prompt card + five choice chips on screen by ~8 s. Chips WITH letters A–E, as in the parent (the voice says "Choice A: two").
- Pixels: 1920×1080 frame, y down; stage above y ≈ 860; figure on the left (x < 800), equation rows on the right (x 860–1880), one equality per row, KaTeX ≥ 56 px, `\dfrac` only.
- Colours: triangle / rectangle `#333333`, known or matching pieces `#0cc281`, unknown piece `#7b61ff`, traps `#ef4343`, correct `#21c45d`.
- Reveal lines: chime at the END of the line, the one strong motion beat. Pause cards: `<Countdown seconds={5}>`, question still visible.
- Chip "AMC 8-style · Level 4". Tag "not drawn to scale" on every pre-pause figure and on the variant card.
- **Our triangle is exactly the parent's at half size, and the choices are the parent's halved.** So every parent COORDINATE stays; only number labels change (all below).
- The prompt does NOT give AB: no "10" on the figure, and no 10 anywhere, before sol1-tangents L2.
- Before the pause never show: T, radius OT, segment AO, 10, 4 as TB, r = 3. `r = 3` first appears on sol1-pythag L7. Variant: never 8 as a radius, 6 as TB or 10 as OB before variant-answer.

## Figures (the parent's pixels)
**P (intro → try1), OFF scale:** C = (300, 800), A = (300, 173), B = (547, 800); O = (419, 800), radius 119, upper half only. Labels "6" left of AC, "8" under BC; NO label on AB. Tag "not drawn to scale".
**S (sol1 → traps, recap), TRUE, 60 px per unit:** C = (200, 780), A = (200, 420), B = (680, 780); O = (380, 780), r = 180; T = (488, 636).
**V-P (variant, try2), OFF scale:** C = (240, 760), A = (240, 640), B = (780, 760); O = (336.3, 760), radius 96.3, upper half. (Flatter than the parent's V-P, whose AB used as a ruler reads close to 8.) Labels 24 (AC), 18 (BC), 30 (AB).
**V-S (variant-answer), TRUE, 15 px per unit:** C = (240, 780), A = (240, 420), B = (510, 780); O = (360, 780), r = 120; T = (456, 708).

## Scenes: reuse each parent scene of the same id, with these changes
- intro: no "Talia" pill anywhere (the hook is new); the arc draws itself and AB flashes as it touches. Chip "radius = ?".
- question: parent, prompt card replaced; L2 pulses only 6 and 8; L5 chips 2, 3, 4, 5, 6.
- asked, try1: as the parent.
- sol1-tangents (6 lines): L1 = parent L1; **L2 is new**: `36 + 64 = 100`, `AB = 10`, label 10 on AB; L3–L5 = parent L2–L4; L6 = parent L5 + L6 together: `AT = AC = 6`, then `TB = 10 − 6 = 4`.
- sol1-pythag: L2 labels r, 4, `8 − r`; L3 `(8 − r)² = r² + 16`; L4 `64 − 16r + r² = r² + 16`; L5 cancel r², `64 − 16r = 16`, `16r = 48`; L6 "÷ 16", no result; L7 `r = 3`, chip B ✓; L8 OB 5, rows `3² + 4² = 25`, `5² = 25`.
- sol2: L2 `\dfrac{1}{2} × 6 × r = 3r`; L3 `\dfrac{1}{2} × 10 × r = 5r`; L4 (parent L4 + L5 together) `3r + 5r = 8r`, then `\dfrac{1}{2} × 6 × 8 = 24`; L5 `8r = 24`, `r = 3`. The parent's last line (when to use it) is dropped.
- traps (6 lines; the parent's L2, the half circle over all of BC, is dropped): L1 card "C · 4 = TB"; L2 "E · 6 = AC"; L3 "D · 5 = 10 ÷ 2"; L4 the circle through all three corners; L5 "A · 2", the circle touching all three sides (center (320, 660), radius 120 px); L6 ours beside it.
- variant, try2: labels 24, 18, 30.
- variant-answer (6 lines): L1 `AT = 24`, `TB = 30 − 24 = 6`; L2 `(18 − r)² = r² + 36`; L3 `324 − 36r = 36`, `36r = 288`; L4 "÷ 36", no result; L5 `r = 8`; L6 OB 10, pill "6 · 8 · 10".
- recap: as the parent, `<SignOff text="Until the next triangle!" />`.

## Traps
C 4 = TB · E 6 = AC · D 5 = half of AB (circumradius) · A 2 = inradius.

## Thumb
Hook "Just a Touch?" (last word red). Figure P, half circle glowing purple, "r = ?", labels 6 and 8. No T, no 10, no answer, and no "Talia".
