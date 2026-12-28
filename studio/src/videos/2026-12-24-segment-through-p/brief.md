# Build brief: 2026-12-24-segment-through-p
Question `amc_practice_amc8_geometry_template:c1-611`. Answer **8** (second choice, index 1). Variant (bases 20 and 30): **24**.
Parent: `2026-11-15-sat-trapezoid-brace` (its scenes are named below). Contract: `narration.json` (50 lines) + `verify.py`.

Prompt (verbatim): "In trapezoid \(ABCD\), \(AB = 12\) is parallel to \(DC = 6\). The diagonals meet at \(P\). A segment through \(P\), parallel to \(AB\), has ends \(E\) on \(AD\) and \(F\) on \(BC\). What is \(EF\)?"
Choices: 4, 8, 9, 12, 18. **Chips have NO letters** (A–E are points here); the voice names choices by value.

## Rules for every scene
- 1920×1080, stage above y ≈ 860; numbers ≥ 48 px, rows ≥ 56 px, `\dfrac`, one equation per row. Shown == said, line by line.
- Prompt card AND the choice row are on screen from question L1. Reveals: chime at the END of the line.
- `caption_digits` is on with a `captions` map. Line numbers are 1-based inside each scene.

## Changes from the parent everywhere
AMC 8 chip, never "SAT"; no bridge, brace, stones, meters or Desmos scene. The parent never labels points: here label A, B, C, D, E, F, P.

## Must not be on screen early
- Before the pause: no "1 : 2", no thirds ticks, no grid, no midsegment, EF labelled "?".
- The piece labels "4": sol1b L4 (left) and L5 (right). 8 on EF, green on chip 8: not before sol1b L7 (L6 shows `4 + 4 = ☐`).
- Variant: "12" on the pieces from variant-sol L3, 24 from L5.

## Figures (maths plane, y up; coordinates checked in verify.py)
- **Before the pause, OFF scale** (top drawn 3/10 of the bottom, tag "not to scale"): A (0, 0), B (12, 0), C (6, 6), D (2.4, 6),
  P (4.615, 4.615), E (1.846, 4.615), F (7.385, 4.615). With 12 as a ruler EF reads 5.5 (nearest choice 4), with 6 it reads 9.2 (nearest 9).
- **From sol1 L1, true scale** (morph the top base wider, tag "now to scale"): A (0, 0), B (12, 0), C (7.5, 6), D (1.5, 6),
  P (5, 4), E (1, 4), F (9, 4). These are the parent's coordinates (its D, C, B, A, O, P, Q in this order: A, B, C, D, P, E, F).
- Variant **before its pause, OFF scale** (top drawn 12 of 30, slant 6, tag "not to scale"): EF reads 17.1 with 30 as a ruler, 28.6 with 20.
- Variant from variant-sol L1, true scale (morph, tag "now to scale"): A (0, 0), B (30, 0), C (22.5, 14), D (2.5, 14), P (13.5, 8.4), E (1.5, 8.4), F (25.5, 8.4), points unlabelled.
- Colours as in the parent: diagonals violet, EF green 10–12 px, midsegment red dashed.

## Scenes
- **intro**: off-scale figure, EF sweeps across through P with a "?".
- **question**: L2 AB = 12 and DC = 6; L3 parallel marks, diagonals, P; L4 EF, E, F; L5 chips pulse.
- **asked**: parent `asked`.
- **sol1**: parent `sol1` (morph to true scale on L1). Triangles DCP (top) and ABP (bottom).
- **sol1b**: parent `sol1b`. L1 triangle A–B–D (left leg AD, base AB, diagonal BD). L2 small triangle D–E–P. L4 `\dfrac13 \times 12 = 4`.
  L5 triangle A–B–C with small C–P–F, `PF = 4`. L6 `4 + 4 = ☐`. L7 **8**, chip 8 green.
- **sol2**: parent `sol2` L1–L5 with the sliding width bar; new L3 shows two equal steps down adding equal bits of width. L5 `6 + \dfrac13 \times 6`.
  L6 `6 + 2 = 8`. L7 "Pick this when" card. No 9 here and no shortcut formula.
- **traps**: parent trap cards with new values, below. Its "3" card is gone.
- **variant / try2**: parent `variant`; bases labelled 20 (top) and 30 (bottom), segment "?".
- **variant-sol**: L1 `20 : 30 = 2 : 3`, "5 parts". L2 "2/5 down". L3 `\dfrac25 \times 30 = 12` on both pieces. L4 `12 + 12 = ☐`. L5 **24**. L6 red dashed midsegment, "25".
- **recap**: L1, L2 rule cards. L3 `<SignOff text="Look for the hidden triangles!" />`.

## Traps (one line each)
- 9: midsegment (joins the middles of the legs: mark both middles), halfway down instead of one third down. (L2–L4)
- 4: only the left piece EP. (L5)
- 12: the bottom side itself; the trapezoid is narrower higher up. (L6)
- 18: 6 + 12, the two parallel sides added. (L7)

## Thumb
Chip "AMC 8 Practice", hook **"Find the Green Line"** (last word red). Figure: the OFF-scale trapezoid with 12, 6, both diagonals and the green
EF with "?". Don't copy the parent's thumb: it draws the midsegment with "9?", a trap here. No 8, no choices.
Title: "6 on Top, 12 Below: How Long Is EF? | AMC 8 Geometry".


## As built (where it differs from the plan above)
- Own Composition, not the parent's scenes: one `Fig` for every scene, all reveals keyed to `words.json` (throws on a missing phrase).
- **asked**: the prompt card and the choices stay up; **try1 / try2**: short question text and the countdown at 85 %.
- **sol1** L6 marks the top third of each diagonal; the height arrow comes only in sol2 L4 (when the voice says it).
- **sol2**: no running width number (it would pass 9); two equal steps down show equal red bits of width.
- **traps**: one big figure on the left, four cards on the right; 18 is shown as bars (6 + 12, bottom side, EF).
