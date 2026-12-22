# Builder brief: 2026-12-22-outside-bisector-ae

Question `amc_practice_amc10_geometry_template:c1-349` (AMC 10, level 4). AB = 8, AC = 6, BC = 7; the bisector of the
exterior angle at A meets line BC at E beyond C. **Answer: AE = 6√15 (choice B).** Variant: AB = 6, AC = 4, BC = 5 → AE = 3√14.
`verify.py` checks everything (run it). 60 narration lines; `caption_digits` + `captions` overrides already set.
Hook pattern: **trap-first** ("The tempting answer here is 14√3"), payoff in traps line 2 ("the missing piece from the start").
Sign-off: `<SignOff text="Now go try the variant again without me!" />` on the last recap line.
Thumb hook: **"Think It's 14√3?"** (title: "Exterior Angle Bisector: How Long Is AE? | AMC 10 Geometry"; no shared words).

## Figure (maths coords, y up; to scale, same as the bank SVG)
- B = (0, 0), C = (7, 0), A = (5.5, 3√15/2 ≈ 5.809), E = (28, 0).
- X (on ray BA past A, for the outside angle) = A + 0.35·(A − B) ≈ (7.425, 7.842); draw BA's extension A→X dashed grey.
- H (foot of height) = (5.5, 0): between B and C, 1.5 left of C. BH = 11/2, HC = 3/2, HE = 45/2.
- F (on AB, CF ∥ AE) = (1.375, 1.452) = B + ¼(A − B). AF = 6, BF = 2.
- Angles: ∠BAC ≈ 57.9°, outside angle ∠XAC ≈ 122.1°, each half ≈ 61.0°; ∠AEB ≈ 14.5°. ∠ACB acute (≈ 75.5°).
- Whole figure is 28 wide × 5.8 tall: ~58 px/unit fits (B at x≈120, E at x≈1745); in scenes that work on the small
  triangle (find-e-angles, sol1-height) zoom on B..C..A (x from −0.5 to 9) and pan out to E when E/BE matter.
- **Do not mislead:** triangle AFC is isosceles (AF = AC = 6) and FC ≈ 5.81 happens to equal the height AH (both² = 135/4):
  never label FC, never show FC and AH together with lengths. Don't draw AE perpendicular-looking to anything.
- Colours: AE purple `#7b61ff`; the two equal half-angles green arcs; traps red `#ef4343`; correct green `#21c45d`.

## Global rules
- Never show 6√15, 540 or AE's length before sol1-finish line 3 ("…which is five hundred forty"). The choice row (question
  scene) is the only place 6√15 appears earlier, unhighlighted.
- Never show BE = 28 / CE = 21 before find-e-copy line 3; never show 3√14 / 126 before variant-sol line 2.
- Keep "Choice E" (the answer choice) visually distinct from point E: choice chips are "(E) 4√42" in the choice row.
- Every spoken number on screen at that moment (KaTeX ≥ 48 px, `\dfrac`).

## Scenes
1. **intro** (chapter "The question", ≤ 8 s): full figure from frame 0 (A, B, C, E, sides 8/6/7, dashed BA extension, AE
   purple with "?"). Line 1: big red-outlined chip "14√3 ?" pops beside AE. Line 2: red ✗ stamps on the chip; a small
   grey puzzle-piece / "missing piece" gap mark next to it (no numbers).
2. **question**: question card (prompt text) + figure. L1: labels 8, 6, 7 pulse in turn. L2: dashed extension B→A→X draws,
   outside angle ∠XAC shaded faint. L3: bisector AE draws in purple, E dot lands on line BC past C (BC extension solid grey).
   L4: "AE = ?" label. L5–L6: choice row (A) 12√3 (B) 6√15 (C) 14√3 (D) 2√159 (E) 4√42, chips appearing as read. L7: name line.
3. **asked**: L1 highlight the three side labels + E with an "out past C" arrow. L2: two numbered job cards
   "① find E" "② measure AE".
4. **try1** (pause, 5 s): `<Countdown seconds={5}>`, figure + choice row visible.
5. **find-e-angles** (chapter "Step 1: where is E?"), zoom on the small triangle with AE leaving to the right:
   L1 card "parallel-line trick". L2: line through C parallel to AE draws (purple dashed) until it hits AB at F; F dot + label;
   a small "∥" arrow-pair mark on AE and CF. L3: the outside angle ∠XAC splits into two green arcs (∠XAE and ∠EAC), tick marks
   "equal". L4: highlight transversal AC; green arc appears at C for ∠ACF, with a faint Z drawn through A-E / C-F / AC.
   L5: green arc at F for ∠AFC, linked by a faint arrow to ∠XAE (same corner on line BA). L6: triangle AFC fills faint green;
   tick marks on AF and AC, label "AF = 6". L7: brace on BF, "BF = 8 − 6 = 2".
6. **find-e-copy**: zoom out to show B..E. L1: triangle BFC outlined orange and triangle BAE outlined purple; angle B marked
   shared; "∥" marks on FC and AE. L2: "BF : BA = 2 : 8 = 1 : 4". L3: "BC = ¼ · BE  ⇒  BE = 4 × 7 = 28" brace under B..E.
   L4: brace under C..E "CE = 28 − 7 = 21". L5: rule card "EB : EC = AB : AC" with "28 : 21 = 4 : 3 = 8 : 6".
   L6: small red card: "8 : 6 does NOT split BC = 7" with a red ✗ over a 4|3 split of BC; arrows from E to B and E to C.
7. **sol1-height** (chapter "Solution 1: drop a height"): zoom on triangle ABC (E off-right, AE leaving). L1: height AH
   drops, right-angle mark at H. L2: "BH = x", "HC = 7 − x" labels. L3: triangle ABH tinted, row "AH² = 64 − x²".
   L4: triangle AHC tinted, row "AH² = 36 − (7 − x)²". L5: rows "64 − x² = 36 − (49 − 14x + x²)" then the x² terms strike
   (cancel both) → "64 = 14x − 13". L6: "14x = 77", "x = 11/2" (BH label updates to 11/2). L7: "AH² = 64 − 121/4 = 135/4".
8. **sol1-finish**: pan out to H..E. L1: brace H..E "HE = 28 − 11/2 = 45/2". L2: right triangle AHE tinted, row
   "AE² = 2025/4 + 135/4". L3: "= 2160/4 = 540". L4: "540 = 36 × 15", answer badge **AE = 6√15**, choice (B) chip glows
   green, chime at line END.
9. **sol2** (chapter "Solution 2: Stewart's theorem"): full figure, triangle ABE outlined, cevian AC highlighted; base pieces
   "7" (B..C) and "21" (C..E). L2: colour AB and its far piece CE the same colour (orange), AE and its far piece BC
   the same (purple). Row "64 × 21 + AE² × 7". L3: "= 28 × (36 + 7 × 21)". L4: "÷ 7: 192 + AE² = 732". L5: "AE² = 540 ✓".
   L6: "540 = 28 × 21 − 8 × 6". L7: boxed rule "AE² = EB · EC − AB · AC" (outside bisector). L8: card "pick Stewart: every
   piece along the base known".
10. **traps** (chapter "Common traps"): choice cards, red for wrong. L1: card C "14√3 → 588 = 28 × 21". L2: missing "− 8 × 6"
    slot flashes (ties back to the hook). L3: card D "2√159 → 636 = 588 + 48". L4: right triangle AHE highlighted, AE long
    side; bar "AE² > HE² ≈ 506". L5: card A "12√3 → 432 < 506 too short". L6: triangle AHC, AC = 6 hypotenuse, "AH < 6".
    L7: bar "AE² < HE² + 36 ≈ 542". L8: card E "4√42 → 672 > 542 too long"; C (588) and D (636) cards also get a "> 542" tag.
    Number line for AE² from 400 to 700: window 506..542 green, 540 dot green inside; 432 left, 588/636/672 right (red).
11. **variant** (chapter "Your turn: a variant"): new figure B=(0,0), C=(5,0), A=(4.5, √15.75 ≈ 3.969), E=(15,0); sides 6, 4, 5,
    outside angle + purple AE "?". (Do NOT show F/BE yet.)
12. **try2**: pause 5 s, `<Countdown seconds={5}>`, variant figure visible.
13. **variant-sol**: L1: F at B + ⅓(A − B), "AF = 4, BF = 2", "BE = 3 × 5 = 15", "CE = 10". L2: "AE² = 15 × 10 − 6 × 4 = 126".
    L3: "126 = 9 × 14", badge **AE = 3√14**, chime at END.
14. **recap** (chapter "Recap"): L1: card "EB : EC = AB : AC (outside bisector)". L2: card "height + Pythagoras, or Stewart:
    AE² = EB·EC − AB·AC". L3: `<SignOff text="Now go try the variant again without me!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **14√3**?" (14√3 red). Figure big: triangle ABC with 8 / 6 / 7, dashed BA
extension past A, two green equal arcs on the outside angle, purple AE to E far right with a big "?" on it. No answer, no captions,
no choice row.
