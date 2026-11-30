# Review: 2026-11-29-garden-path-equal (5:36, app-first)

Verdict: **FIXES 1 MUST + 6 NICE**. No math error.

## What I checked
- **Math (blind):** path = (L+4)(W+4) − LW = 4L + 4W + 16, so LW = 4L + 4W + 16 gives (L−4)(W−4) = 32. The pairs 1·32, 2·16, 4·8
  give 5×36 = 180, 6×20 = 120 and 8×12 = **96 (B)**. verify.py prints `OK: answer 96 (choice B) … variant 24 … main figure
  implies 176 -> nearest 180 ; variant figure implies 81`. Variant: (L−2)(W−2) = 8 gives 3×10 = 30 and 4×6 = **24**. Table rows
  W = 5…11 are right (9, 10, 11 give 5L = 52, 6L = 56, 7L = 60, none whole); "W ≤ 4 fails" is true (4L ≥ LW); "from 12 on, the same
  gardens sideways" is true. Band = 4L + 4W − 16, garden = band + 32: right. Traps as spoken: A (no corners gives (L−4)(W−4) = 16,
  smallest 8×8 = 64), C (6×20), D (5×36), E (12×16 = 192 outside, 192 − 96 = 96 path) are all true.
- **TTS "l → liters":** these mismatches are a normalizer false positive. `MATH_WORDS` in tts.py has `(?<=\d)\s*l\b → liters`, and
  that rule fires on the transcript "4 L". The aligned transcripts in `words.json` show the bare letter every time ("four l plus
  four w", "five l equals four l", "two l is forty", "l minus four"…) and the word "liters" never. The voice says the letter L.
  Nothing to re-voice.
- **Off-scale (pre-pause):** the main figure is 720 × 300 with a 70 px ring. With 2 m as the ruler, that is 20.6 × 8.6 = 176, nearest
  choice 180, a trap. The 2.4 : 1 shape is far from 12 : 8, and the drawn ring (162 400 px²) visibly ≠ the garden (216 000 px²). The
  question, asked, try1 and thumb figures are the same shape. The variant figure implies 81, far from 24 and 30. Pass.
- **Leaks:** none. 96, B ✓ and "= 96" appear only on sol1-answer L4; the L3 caption ends "covers…"; "4 × 6 = 24" and the badge
  appear after "twenty-four"; the variant and try2 cards show no choices and no 8 / 4×6. No strips or corner squares before sol1.
- **Packaging:** the intro is 5.4 s, and the question card plus choice row are full by ~6.8 s. Title is 49 chars, hook first, ends
  "| AMC 8 Geometry", no answer. Thumb hook "How Small?" shares no word with the title. Description has line 1 / skill-check / "(Level 5 of 5)";
  all 7 chapters match the timeline (1:01, 2:44, 3:38, 4:22, 4:43, 5:17), each ≥ 10 s. pinned_comment is present. The hook wording
  differs from everything in hooks.txt. Captions are all ≤ 2 lines, and nothing sits below y ≈ 860.

## Fix list

1. **MUST: sol1-table L2–L5, rows 5/6/7/8 (Composition.tsx `Table`).** Kid jump: the right-hand numbers 36, 40, 44, 48 never show
   where they come from (4W + 16 with W plugged in). Rows 7 and 8 also jump straight to "3L = 44" / "4L = 48" without the
   "7L = 4L + 44" / "8L = 4L + 48" step that row 6 shows. The fix is visual only, so no re-voice:
   - Under each equation cell, add a grey 48 px note at `top: ry(k) + 58` (it fits: rows are 72 px apart, so shrink the row pitch to
     `ry = 375 + k*80`, and the last pill then ends ≈ 830):
     row 5 `4·5 + 16 = 36`, row 6 `4·6 + 16 = 40`, row 7 `4·7 + 16 = 44`, row 8 `4·8 + 16 = 48`, colour `C.muted`, start = the same
     frame as that row's equation cell. If the pitch gets too tight, put the note to the right of the equation instead (x = COL.eq + 420),
     only for rows 5 and 7, and give rows 6/8 the full form below.
   - Row 7: change the equation cell to `7L = 4L + 44 ⇒ 3L = 44`, in the same layout as row 6 (`7L = 4L + 44` at COL.eq and
     `⇒ 3L = 44` at COL.eq + 520). Then move the red note "44 ÷ 3 not whole" into the length column as `✗ 44 ÷ 3` (x = COL.len + 30,
     48 px, red) and drop the separate ✗.
   - Row 8: `8L = 4L + 48` at COL.eq, `⇒ 4L = 48` at COL.eq + 520, both at `wf(scene, 4, 'four l')`.

2. **NICE: variant-answer L2.** "the leftover rectangle has area 8" has no "where from"; sol2 showed `garden = path = band + 32 (16 + 16)`,
   but the variant skips that step. Add the row `garden = band + 8` with a small amber `4 + 4` under the 8, at y = 410, at
   `wf(scene, 1, 'leftover')`, and move `(L−2)×(W−2) = 8` down to y = 480. Shift the chips to y = 570 / 720, "add 2 to each" to y = 650,
   and drop "3 × 10 = 30" / "4 × 6 = 24" into the space left of the chips, or put them in the chips (see item 3). Also draw the 2-wide band
   inside the small figure (same purple tint as sol2, the band ≈ 2·44·0.7 px), since the line says "fold the path inside: a band 2 meters wide"
   and nothing on screen folds.

3. **NICE: variant-answer L3–L5, label collisions.** "add 2 to each" (y = 597) touches the bottom of the `1 × 8` / `2 × 4` chips
   (y = 510, ~84 px tall), and "closer pair" (x = R + 560) touches the right edge of the `4 × 6` chip. Move "add 2 to each" to y = 608 and
   "closer pair" to x = R + 590 (or above the chip, y = 625). Even better, show the areas inside the bottom chips (`3 × 10 = 30` on "is thirty",
   `4 × 6 = 24` at `end − 10`) and delete the separate y = 755 row, which sits tight under the chips.

4. **NICE: sol2 L2 caption.** It reads "because the four-by-4 corner counts twice" (mixed word/digit). In narration.json write
   "because the four by four corner counts twice" (same audio sound, so a re-voice is optional), or override the caption to "4-by-4".
   Similarly "32 is one times 32" / "8 is one times 8" show the word "one" among digits. Accept it if `caption_digits` deliberately
   leaves "one" alone; otherwise caption it as "1 times 32".

5. **NICE: traps L1, row shown before it's said.** `4L + 4W = L × W` and "no corners" pop in on L1 at "forgot", but the voice says
   "four L plus four W equals the garden" only in L2. Start that EqSplit at `wf(scene, 1, 'then four l')`, and keep "no corners" on L1.

6. **NICE: sol1-path L2–L4, side-strip labels.** The left "W × 2" label (right-aligned to x = strip left) touches the left strip after the
   pieces slide out (its "2" sits on the strip edge in the L2–L4 stills). Change `lab(lx, lyy, …, 'right')` to use `x - 16`,
   and the right-hand one `x + 16`, as the corner labels already do (±12).

7. **NICE: thumb.** The "path = garden" pill row repeats two title words ("Path", "Garden"). It is not the hook, so this is allowed,
   but it weakens the "different words" pairing. Consider an icon row instead: an amber swatch, "=", and a green swatch. Also: "2 m" sits jammed
   in the ring's top-left corner with no arrow (use the FigLabels double arrow, as in the video); "L" is off-centre (`g.cx - 70`), so set it to
   `g.cx`; and the "=" badge straddles the garden's right border. Centre it in the right ring band (`px(g, g.gw/2 + g.t/2, 0)`) at 80 px,
   or drop it, since the pill row already says "=". Re-still the thumb after the change; it was not re-stilled after the last label edit.

## Fixed
1. MUST sol1-table: done. Added a "4W + 16" note column (4·5 + 16 = 36 ... 4·8 + 16 = 48) at each row's equation frame; rows 7 and 8 now show `7L = 4L + 44 => 3L = 44` / `8L = 4L + 48 => 4L = 48`; red `✗ 44 ÷ 3` moved into the length column. Notes sit to the right of the equation (not under it: no vertical room); the unused "area" header was replaced by the note header.
2. variant-answer L2 "where from": done. Row `garden = band + 8 (4 + 4)`, leftover row moved down, 2 m band drawn in the small figure.
3. variant-answer label collisions: done. Chips re-spaced (y 600 / 750, right column x R+500), labels at y 690, areas `= 30` / `= 24` inside the bottom chips, separate row removed.
4. sol2 L2 caption "four-by-4": skipped (needs a re-voice for a cosmetic caption mix; `caption_digits` leaves "one" alone by design).
5. traps L1 EqSplit: done, now starts at "then four l" (line 1).
6. sol1-path side labels: done (x -/+ 16).
7. thumb: done. Swatch row (amber = green) replaces the word pills, "L" centred, "=" badge centred in the right ring band at 80 px, "↕ 2 m" moved above the ring. Re-stilled.
