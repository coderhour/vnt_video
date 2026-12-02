# Build brief: 2026-12-01-z-fold-strip

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-943` (difficulty 5). Answer **8 cm** (Choice A,
index 0). Variant (50 cm strip, Z 18 cm long) answer **14 cm**. `narration.json` (47 lines) and `verify.py` are the
contract: don't change maths or meaning (reword only for TTS, and list every reworded line). `caption_digits` is on.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame
(y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A paper strip \(40\) cm long is folded at two places into a Z shape. The
folded strip is \(16\) cm long, and no part sticks out past its ends. How long is the part of the folded strip that is
three layers thick, in cm?"
Choices (in this order, lettered A–E): 8, 12, 16, 20, 24.

Hook pattern: **real-world setup** (a person, Malik, then the question). No size claim, no method named ("overlap" is
never said before the pause), no choice ruled out.

## Timing (packaging)
- intro is ONE line (~5 s). The Z figure is on screen from frame 0.
- The full question card AND the answer-choice row are on screen by ~8 s: bring the prompt card in at the start of
  question L1 ("Hi, I'm Vantee.") and the choice row at the start of question L2 (they don't have to wait for L4).
  On L4 each chip pulses as its value is said.

## Global rules
- Never show 8 (as an answer), a ✓ on the 8 chip, "24 − 16", or an "overlap" label before sol1-overlap L4. The value 8
  first appears on sol1-overlap L7 ("Eight centimeters!"); L6 (the lead-in) shows only "3-layer part = ?".
- "24" (flap total) first appears on sol1-middle L4.
- Never show the variant answer 14, "32 − 18" or "36" before variant-answer. The variant and try2 cards show only the
  variant question (no choices). 14 first appears on variant-answer L4; L3 (lead-in) shows "thick part = ?".
- Pre-pause scenes (intro, question, asked, try1) show no flap lengths, no 24, no overlap highlight; only the 16 cm
  bracket and the 40 cm text in the prompt.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Never chain equations (`40 − 16 = 24` and
  `24 − 16 = 8` are two separate rows). Use `\dfrac` if ever needed, never `\tfrac`.
- Answer reveals (sol1-overlap L7, variant-answer L4): soft chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared visual: the Z side view (`ZFold` component)
Side view of the flattened strip, three thick horizontal bands (stroke 14 px, round caps) stacked with a 34 px gap,
joined by fold arcs (half circles, radius 17) at the two ends of the MIDDLE layer:
- Scale: `u` px per cm. Middle layer from x0 to x0 + 16u (y = yMid).
- Top flap (y = yMid − 34), purple `#7b61ff`: from x0 + (16 − a)u to x0 + 16u, joined to the middle by a fold arc on the
  RIGHT end.
- Middle layer, dark grey `#555`.
- Bottom flap (y = yMid + 34), green `#0cc281`: from x0 to x0 + c·u, joined to the middle by a fold arc on the LEFT end.
- Reads as a Z: top stroke runs right, fold, middle runs left, fold, bottom runs right.
- 3-layer band (only from sol1-overlap L4 on): a pale amber rectangle `#ffd166` at 45 % behind all three layers over
  x ∈ [x0 + (16 − a)u, x0 + c·u].
- Props: `a`, `c`, `u`, `x0`, `yMid`, plus which labels to show. Labels at 48 px+, each in its own slot:
  "16 cm" bracket under the bottom layer spanning the middle; flap labels above/below their flap.

**OFF-SCALE before the pause (hard rule).** In a true-scale drawing the overlap is forced to half the middle (8 of 16),
which gives the answer away. Pre-pause (intro, question, asked, try1) draw **a = 14, c = 13** (overlap drawn 11 of 16 →
nearest choice 12, not 8; verified in verify.py). Flaps are unequal and each visibly shorter than the middle. Only label:
"16 cm" under the middle (from question L3). Intro: u = 50, x0 = 560, yMid = 430 (centre stage). From question L1 on,
shrink to u = 34, x0 = 1180, yMid = 470 (right half; prompt card on the left, x 80–1080, choice row below it at y ≈ 700).
**True scale after the pause:** a = 14, c = 10 (overlap x ∈ [2, 10] cm = 8). Switch on sol1-middle L1 (a brief morph from
14/13 to 14/10 is fine: it happens after the pause and shows no number).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: ZFold big, off-scale (a 14, c 13); no name label, keep it clean. A "?" bracket pulses over the region where the top and bottom flaps both lie (the drawn 11-unit overlap) on "three-layer
part". No numbers on screen.

### question, 4 lines
- L1 ("Hi, I'm Vantee."): figure shrinks to the right; prompt card fades in on the left.
- L2: choice row (A 8, B 12, C 16, D 20, E 24) slides in under the card; highlight "40 cm" and "folded at two places
  into a Z shape". Numbers: 40.
- L3: highlight "16 cm long" and "no part sticks out"; the "16 cm" bracket draws under the figure's middle. Numbers: 16.
- L4: highlight "three layers thick"; chips pulse in order as said: 8, 12, 16, 20, 24.

### asked, 3 lines
Figure grows back to centre (u = 50, x0 = 560), prompt card shrinks to a top strip (prompt text one line, ≥ 40 px, or
just "40 cm strip · Z · 16 cm long").
- L1: a small arrow traces the strip: along the top band to the right, around the right fold, left along the middle,
  around the left fold, right along the bottom band.
- L2: both fold arcs glow; "16 cm" bracket between them. Two tiny "no poking out" stoppers (short vertical ticks) at the
  folds. Numbers: 16.
- L3: "3 layers = ?" label above the figure, "?" over the drawn overlap. No length.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row + off-scale figure, calm.

### sol1-middle (chapter "Solution 1: the two flaps"), 4 lines
True scale from L1: a = 14, c = 10, u = 50, x0 = 560, yMid = 400.
- L1: middle layer highlights (thicker, dark), a finger-line runs fold to fold.
- L2: "middle = 16 cm" label under it. Numbers: 16.
- L3: top flap and bottom flap pulse in their colours, labels "top flap", "bottom flap" (no lengths).
- L4: below the figure (y ≈ 640), an UNFOLDED strip, 20 px/cm, x 560–1360, three coloured pieces in strip order:
  top flap 14 (purple) | middle 16 (grey) | bottom flap 10 (green). Braces: "16" over the middle, one "24" brace under
  both flaps together (dashed join). Rows at right: `40 − 16 = 24`. Numbers: 40, 16, 24. Do NOT label 14 or 10 here.

### sol1-overlap, 9 lines
Unfolded strip fades out. Figure stays.
- L1: a 16 cm "track" ruler appears under the middle layer; the top flap glows. Numbers: 16.
- L2: the bottom flap glows; small "stop" ticks at the far ends (top flap can't pass the left fold, bottom can't pass
  the right fold).
- L3: side-by-side ghost: the two flaps laid end to end in a row under the track (24 long at 50 px/cm would be 1200 px:
  use x 360–1560), sticking out past the 16 track on the right in red dashes. Numbers: 24, 16.
- L4: ghost row slides back up into place; the overlap band lights amber. Row `24 − 16` (no "= 8" yet). Numbers: 24, 16.
- L5: inside the amber band, a vertical cross-section marker shows 3 stacked dots (purple, grey, green) with "3 layers".
- L6 (lead-in): label over the band "3-layer part = ?". No 8.
- L7: "= 8 cm" pops in (success green), chip A gets ✓; chime at line end. Numbers: 8.
- L8: the flaps slide (bottom flap grows as top shrinks, always a + c = 24, both ≤ 16): 14/10 → 12/12, length labels on
  the flaps; the band readout stays "8". Numbers: 14, 10, 8, 12. Show the 14/10 labels first, then 12/12.
- L9: one more slide to 16/8 and back to 12/12 is optional; caption row "each flap ≤ 16". Numbers: 16.

### sol2 (chapter "Solution 2: count the layers"), 6 lines
Figure with a = 14, c = 10.
- L1: layer-count strip under the figure: a row of cells along the 16 cm, each showing its layer count.
- L2: the middle gets "1 everywhere"; flaps fill in from opposite ends ("24 > 16"); no blank cell. Numbers: 24.
- L3: cells read 2 outside the band and 3 inside it (2 on [0,2] and [10,16], 3 on [2,10]).
- L4: row `2 × 16 = 32`. Numbers: 2, 16, 32.
- L5: row `40 − 32 = 8` (separate row), the 8 sits on the amber band; "Same answer!". Numbers: 40, 32, 8.
- L6: "When to pick it" card: "folded or stacked paper → count layers, match the length".

### traps (chapter "Common traps"), 8 lines
Red trap cards, one per choice, the figure small at top right.
- L1–L2: card "C · 16" over the whole folded length (bracket 0–16); then shading shows 2 layers outside the band, 3 inside.
  Numbers: 16.
- L3–L4: card "E · 24": both flaps light up, "top + bottom = 24"; then only the amber band stays bright. Numbers: 24.
- L5–L6: card "D · 20": an unfolded 40 strip snipped in half "40 ÷ 2 = 20", then crossed out; the Z with 3 layers.
  Numbers: 40, 20.
- L7–L8: card "B · 12": flaps set to 12/12 on the figure, "one flap = 12"; then row `12 + 12 − 16 = 8` (one row, not
  chained) with the amber band 8. Numbers: 12, 16, 8.

### variant (chapter "Your turn: a longer strip"), 2 lines
Card: "A strip 50 cm long is folded into a Z 18 cm long. No part sticks out. How long is the 3-layer part?" Small Z
figure, OFF-scale like the pre-pause one: middle 18 units, flaps a = 13, c = 14 (drawn overlap 9 of 18 → nearest
neither 14 nor any flap sum of 32; verified in verify.py). Label only "18 cm". Numbers: 50, 18.

### try2 (pause, hold 5)
Countdown 5 with the variant card.

### variant-answer (chapter "Longer strip: the answer"), 5 lines
True scale (a = 17, c = 15 → overlap [1, 15] = 14; u = 44, x0 = 564).
- L1: row `50 − 18 = 32`, flaps glow. Numbers: 18, 50, 32.
- L2: row `32 − 18` (no result). Numbers: 32, 18.
- L3 (lead-in): "thick part = ?" on the amber band. No 14.
- L4: "= 14 cm" in green; chime at line end. Numbers: 14.
- L5: rows `2 × 18 = 36` and `50 − 36 = 14` (two rows). Numbers: 2, 18, 36, 50, 14.

### recap (chapter "Recap"), 3 lines
- L1: the Z, middle labelled "folded length", band labelled "flaps' extra".
- L2: two rule rows: "overlap = flap total − track length" and "layers: 2 everywhere + a third on the overlap".
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Fold your own Z. Happy folding!" />`

## Thumb (`Thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 8 Practice", hook **"Where's It Thickest?"** at 96 px, the off-scale Z (a 14, c 13) big with only "40 cm" and
"16 cm" labels and a "?" over the middle region. No answer, no choice row.

## Title + thumb hook candidates
1. **Fold 40 cm Into a 16 cm Z: 3 Layers? | AMC 8 Paper Folding** / "Where's It Thickest?" ← picked
2. 40 cm Strip, 16 cm Z: 3 Layers Long? | AMC 8 Paper Folding / "How Thick, Where?"
3. A 40 cm Strip Folded Into a Z | AMC 8 Paper Folding / "Triple Layer?"
4. Z-Fold a 40 cm Strip to 16: 3 Layers Where? | AMC 8 Geometry / "Stack Them Up?"
5. 40 cm Strip in a Z, 16 cm Long: 3 Layers? | AMC 8 Paper Folding (63 chars, too long) / "Count the Layers?"
Picked 1 over 2: it leads with the action (fold) and both numbers in under 40 chars; 2 reads clumsy ("3 Layers Long").
"Overlap" titles were rejected: they name the method.
