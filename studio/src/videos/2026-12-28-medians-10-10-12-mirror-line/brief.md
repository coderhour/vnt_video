# Builder brief: 2026-12-28-medians-10-10-12-mirror-line

Question `amc_practice_amc10_mixed_template:c4-121` (AMC 10, level 4)
Prompt (verbatim): "A triangle has medians of lengths \(10\), \(10\) and \(12\). What is the area of the triangle?"
Choices: A 36, B 48, **C 64** (correct, index 2), D 72, E 96. The bank has no figure.
Variant: medians 16, 17, 17, answer **160**.
Parent: `2026-12-25-triangle-from-three-medians` (medians 10, 17, 21, answer 112). Copy its Composition.tsx and adapt.
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). Badge "AMC 10-style · Level 4".
Hook pattern: guess first. Sign-off: `<SignOff start={at('recap', 2, 0.1)} text="You have got this!" />`.

## What differs from the parent
- The triangle is isosceles. Solution 1 is NEW: mirror line, right triangle G D B, base 32/3. No flipped piece, no point P, no 4/9, no scenes `sol1-third`, `sol1-flip`, `sol1-scale`, `sol1-height`.
- `sol1-center` has one extra line (L1 names the lengths), so the parent's cues for L1-L4 move to L2-L5.
- Solution 2 = the parent's build, but the median triangle is introduced here for the first time and its area (48) is worked out in `sol2-build` L6-L7.
- `sol2-area` L5 also says "times four over three"; L6 is a new comparison of the two ways.
- Traps: new numbers and a new order (B, A, D, D, E). Variant and intro are new.
- LEFTOVERS to hunt: 17 and 21 as question medians, 84, 98, 112, 126, 168, 28, 4/9, 73.5, variant 10-13-13 / 60 / 80, the "84?" intro, choice A as the "medians are sides" trap (here it is **B**).

## Not on screen too early
- 64 (choices row excepted) and the green C: not before `sol1-answer` L2, and only at the end of that line. L1 shows `1/2 x 32/3 x 12` with no result.
- 48 not before `sol2-build` L7, always tagged "sides 10, 10, 12". 3/4 of the area not before `sol2-area` L3; 4/3 not before `sol2-area` L5.
- The mirror line, the right-angle mark at D and "height" not before `sol1-mirror` (L1 fold, L2 mark, L3 height). 16/3 not before `sol1-base` L4, 32/3 not before `sol1-answer` L0.
- 160 not before `variant-sol` L3. In `variant` and `try2` the three sticks stay loose.
- Never put a length on a side of ABC other than BC (BD = 16/3 and BC = 32/3, from the lines above).

## Figure (true to scale, y up, one unit = one length unit; printed by verify.py)
A (0, 12), B (-16/3, 0), C (16/3, 0). D (0, 0) mid BC, E (8/3, 6) mid AC, F (-8/3, 6) mid AB. G (0, 4). H (8, 6). M (4, 3), on both AC and DH.
AD = 12, BE = CF = 10, GD = 4, GB = GC = 20/3, DH = AH = 10.
- One map for every scene: screen = (420 + 40x, 690 - 40y). A (420, 210), B (207, 690), C (633, 690), D (420, 690), E (527, 450), F (313, 450), G (420, 530), H (740, 450), M (580, 570). Right panel x 900-1880.
- True right angles: at D (AD and BC) and at (0, 6), where FH crosses AD. Checked: no other angle in the figure is within 5 degrees of 90.
- F, E and H are level, and FH crosses AD at (0, 6), which is NOT G. Keep G's label clear of it.
- D's label goes below BC, A's beside the corner (clear of the chapter pill), G's to the right of AD.
- Enlarged triangle G D B (`sol1-base`): B (1160, 560), D (1640, 560), G (1640, 200), 90 px a unit, same way round as in the figure; right-angle mark at D. Equation rows below it, y 630-840.
- Median colours, moved copies included: AD = 12 blue `#3c83f6`, BE = 10 amber `#f59f0a`, CF = 10 violet `#7b61ff`. Outline ink, traps red `#ef4343`, answer green `#21c45d`.
- Lengths of a whole median are chips beside it ("AD = 12"), so they are not read as the length of one part. KaTeX with `\dfrac`, maths and letters >= 48 px, stage above y ~ 860.

## Scenes
- **intro**: frame 0 has ABC with the three coloured medians and chips 10, 10, 12, no letters. L0 the medians pulse, the sides get "?". L1 the interior shades, "area = ?".
- **question**: question card and choices A-E on the right from the first frame, figure left. L0 name line, no wordmark. L1 sweep "medians of lengths 10, 10 and 12". L2 sweep "area".
- **asked**: L0 only one median is lit, equal ticks on the two halves of its side; then the other two with their ticks. L1 medians pulse, sides "?", interior shaded.
- **try1**: `Countdown seconds={5}`, question card and figure visible.
- **sol1-center**: L0 letters A, B, C, then D, E, F with ticks. L1 chips "AD = 12", "BE = 10", "CF = 10". L2 G pops; on AD, AG and GD get "long" / "short". L3 draw DE, arrows on DE and AB, "DE = 1/2 AB". L4 shade GDE and GAB in two tints; matching sides light in pairs GD-GA, GE-GB. L5 AD as a bar of three equal parts: "long = 2/3", "short = 1/3".
- **sol1-mirror** (the aha, one strong motion beat): L0 shade GBC, equal ticks on GB and GC, row "GB = GC". L1 the left half GDB folds over GD (horizontal squash about x = 0) and B lands on C, a ghost stays on the left. L2 GD dashed longer as a mirror line, right-angle mark at D. L3 the mirror line runs up to A; chip "AD = height = 12".
- **sol1-base**: L0 BC pulses with "?", triangle GDB lifts out to the enlarged copy; its side BD is "?". L1 GD: "1/3 x 12 = 4 = 12/3". L2 GB: "2/3 x 10 = 20/3". L3 row "12, 16, 20 = 4 x (3, 4, 5)". L4 row "each divided by 3: 12/3, 16/3, 20/3"; BD's "?" turns into 16/3.
- **sol1-answer**: L0 "BC = 2 x 16/3 = 32/3" with DB and DC lit. L1 "area = 1/2 x 32/3 x 12". L2 "= 6 x 32/3 = 64", badge C, chime at the END of the line.
- **sol2-build** (sol1 shading, mirror line and G gone; ABC, D, E, F, medians): L0 three loose sticks 10, 10, 12 on the right, not joined. L1 FE drawn, arrows on FE and BC, "FE = 1/2 BC". L2 FE extends past E to H, equal ticks on FE and EH. L3 shade BDHE; BE slides parallel to itself onto DH, amber "10". L4 shading moves to AFCH, diagonals AC and FH with ticks; FC slides onto AH, violet "10". L5 AD blue "12", outline A-D-H bold. L6 the height from H lands on the middle of AD at (0, 6): "6 | 6", right-angle mark, "8", row "6, 8, 10". L7 "1/2 x 12 x 8 = 48", tag "sides 10, 10, 12".
- **sol2-area**: slid copies and the height fade. L0 shade DCHE lightly. L1 its diagonals DH and CE cross at M, ticks; AC as four equal parts: AE = 2, EM = 1. L2 shade ADC "1/2", then ADM "3/4 x 1/2 = 3/8", note "same height from D". L3 ticks DM = MH, shade AMH in a second tint, "3/8 + 3/8 = 6/8 = 3/4". L4 bar of four quarters, three filled = 48, each 16. L5 the fourth fills: "4 x 16 = 64", then "48 x 4/3 = 64". L6 two pills: "any three medians -> median triangle" / "two that match -> mirror line".
- **traps** (one card at a time on the right, median triangle or figure left): L0 B: "48 = area with SIDES 10, 10, 12", "= 3/4 of ours". L1 A: "3/4 x 48 = 36", chip "ours is bigger than 48". L2 D: "48 x 3/2 = 72", 3/2 struck, "4/3" beside it. L3 on AD: "long part x 3/2 = whole median", chip "length, not area". L4 E: "12 x 8 = 96", the missing "1/2" in red, on the 10-10-12 triangle with its height 8.
- **variant**: question card and three loose sticks 16, 17, 17.
- **try2**: `Countdown seconds={5}`, card and sticks visible.
- **variant-sol**: L0 sticks join: base (0, 0) to (16, 0), top (8, 15), sides 17; the height lands at (8, 0), "8 | 8" (about 32 px a unit). L1 "8, 15, 17", height 15. L2 "1/2 x 16 x 15 = 120", tag "3/4 of the area". L3 four-quarter bar, 40 each, "4 x 40 = 160", green badge, chime at the end.
- **recap**: ABC with triangle ADH. L0 "median triangle = 3/4 of the area". L1 "area = 4/3 x median triangle". L2 SignOff.

## Traps in one line each
A 36: `48 x 3/4`, the wrong way round · B 48: medians used as sides · D 72: `48 x 3/2` · E 96: `12 x 8`, no one half. The bank explains only A and B, so D and E are worded "what you'd get".

## Thumb (`ThumbFrame`, chip "AMC 10 Practice")
Hook **"No Side Lengths?"** ("Lengths?" red; shares no key word with the title). Figure: ABC with its three thick coloured medians and chips 10, 10, 12.
No point letters, no right-angle mark, no median triangle, no choices, no 64.

## As built
- Whole figure on the one map (420 + 40x, 690 - 40y); median chips sit ON the medians (AD 12, BE 10, CF 10) and only in intro / question / asked / try1, later the lengths are right-panel chips.
- sol1-center: "long / short" are brackets at x 700 (the triangle is too narrow at the top for labels). sol1-base: enlarged GDB at B (1160, 500), D (1640, 500), G (1640, 140), one derivation row at a time at y 670. sol2-build: the 6 | 6 split is a bracket at x 104 plus ticks on AD; the height from H lies along FH.
- asked / try1 also show the question card and choices; Countdown at (895, 560). Traps: median triangle (10, 10, 12) on cards B and E, our triangle on A, D, D.
- Thumb "No side lengths?" (title has no such words), three coloured medians + chips 10, 10, 12.
- After review: intro / question / asked / try1 and the thumb use an OFF-SCALE, slightly slanted triangle (map `MQ`, note "not to scale"; `verify.py` checks that no median used as a ruler lands nearest 64). The true-to-scale map `MA` starts at sol1-center.
- After review: question card and choices 48 px (choices in two columns); AD parts are always blue; results (16/3, 48, 3/8, 3/4, 64, 120) appear on their words.
