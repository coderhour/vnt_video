# Review: 2026-11-29-root-past-a-million

Verdict: **FIXES 4 MUST + 6 NICE**. The math is correct, there is no answer leak, the TTS audio has no real errors, and the packaging passes.

## Checks run
- **Math**: solved blind (gap = 0.1/(√1,000,000.1 + 1000) ≈ 0.1/2000 = 0.00005, a hair under). `verify.py` passes:
  the gap is 0.0000499999988 and the variant gap is 0.000999995 ≈ 0.001. Every trap story is true as spoken
  (1000.1² = 1,000,200.01; √0.1 ≈ 0.316; 1/2000 = 0.0005; 1000.0005² = 1,000,001.00000025).
- **Leaks**: the figure first appears after try1, so it can't serve as a ruler before the pause. The chips and the place-value table show only the choices. The answer box stays empty until
  sol1-strips L8 and the variant-answer L4. Chip B turns green on "five", the last word. The chime comes at the line end.
- **Packaging**: the intro is 7.6 s. The question card shows at 7.6 s and the chips at about 8.6 s. The title is 54 chars and ends "| AMC 8 Square Roots". The thumb
  ("No Calculator!") shares no word with the title and shows no answer. The 7 chapters are all ≥ 10 s and match the timeline. The description has
  "(Level 5 of 5)". `pinned_comment` is present. Duration is 6:09.
- **TTS `--check`** (run twice, all 11 flagged lines judged): **no real audio errors.** Every flagged line is the checker's
  number normalisation. "one tenth" is written "1/10" and flagged as "over ten". "one million point one", "one million two hundred" and "one million and ONE"
  are written as digits, and "1,000,000" is flagged as "thousand thousand". In the second listen of every flagged line, every decimal is heard exactly right:
  1,000,000.1 · 0.00005 · 0.0005 · 0.316 · 1,000.1 · 1,000,200 · 1,000.0005 · 1,000,001 · 0.001. The first run also had three
  one-off mishearings: "nine times … one hundredth" in traps L5, "1,200" in traps L4 and "one-thousandth" in traps L1. Each was clean on the other listen and clean
  on both listens of the second run, so they are transcriber noise. "Hi, I'm Vanti" is the shared name clip and is out of scope. No rewording is needed.

## Fixes

1. **MUST: traps L1, the "=" is drawn through the 0** (`Traps`, card A). `1000 - 1000 =` at x 1070 ends at about x 1450, exactly where
   the `0` sits (x 1450). Before the strike even starts, the 0 looks crossed out by a black bar. Fix: move the `0` Eq to
   **x 1500** and the A `Strike` to **x 1490** (w 50).

2. **MUST: traps L4 and L9, the strikes cross out TRUE statements.** On card D the strike (y 402, x CX−10, w 760) runs through
   `1000.1² > 1,000,200`, which is correct and is the check that disproves the trap. On card C the strike (x 1190, y 760, w 650) runs through
   `1000.0005² ≈ 1,000,001`, which is also true. A kid reads "this is false". Fix: strike the wrong idea instead.
   - D: `<Strike x={890} y={330} w={440} start={w(3, 'big')} />` (through `→ 1000 + 0.1 ?`), or keep the row and
     strike the card's chip `D 0.1` (x 84–220, y ≈ 360).
   - C: strike the red `1` / "not 0.1" pair, or put a red ✗ on the chip `C 0.0005` (x 84, y ≈ 768) at `w(8, 'whole')`.
     Never strike the `1000.0005² ≈ 1,000,001` row.

3. **MUST: sol1-strips and sol1-check, the choice row is clipped and under 48 px.** `<ChoiceRow x={1030} y={792} size={40}>`:
   chip "E 0.3" runs to the frame edge (≈ x 1918) and is cut off once chip B grows green with ✓ at L8 and in sol1-check. The 40 px text
   is under the 48 px minimum, and its bottom (≈ y 846) touches the 2-line caption box. Fix in both scenes: `x={850} y={560} size={48}`
   (≈ 1013 px wide, so it ends near x 1865; nothing sits there in either scene. sol1-check rows end at about y 500, and the figure's corner labels are at x ≤ 1090
   and y ≥ 720). In sol1-strips, give it `start={L7}` so it doesn't sit under the L5 rows (`0.1/2 = 0.05` reaches y ≈ 690).

4. **MUST: recap L2 caption wraps to 3 lines** ("When the extra is small, that sum is about twice the whole number. So the gap
   is about the extra over that double."). Split it into two narration lines with no change in meaning:
   - "When the extra is small, that sum is about twice the whole number."
   - "So the gap is about the extra over that double."
   Then key the second chip (`gap ≈ extra ÷ (2 × whole number)`) to the new L3 (`w(2, 'so the')`) and move the SignOff to
   `at(scene, 3, 0.1)`. Re-run tts.py, which synthesizes only the two new lines.

5. **NICE: sol1-strips L6, the third decimal-point hop ends just as the line ends.** The hops start at "three" (+0/+15/+30 frames), so the final
   position (after 3 hops) shows for under half a second before the L7 window fades it out. Fix: start the hops at
   `w(5, 'move')`, which leaves about 2 s on the final state. Also, the label "point hops left: 2" reads as "2 hops remaining". Rename it to
   `hops: {count}`.

6. **NICE: traps L5–L6 (E, 0.3), the last step is missing.** The card shows `√1,000,000 + √0.1` and `√0.1 ≈ 0.316`, but nothing says
   why that gives 0.3. Add a small on-screen row at `w(5, 'about')` with no new narration: `\to 1000.316 - 1000 \approx 0.3`
   (x 1180, y 532, 48 px). The "✗ √(a+b)" row starts at x 380, so there's room.

7. **NICE: title wording collides with a sibling.** `2026-11-29-erase-zeros-and-ones` is "Erase Every 0 and 1 in 1–500: What's Left? | …".
   Both are in the same batch, so the two titles look alike in a channel list. Consider runner-up 2: "How Far Is √1,000,000.1 From 1000? | AMC 8 Square Roots"
   (53 chars; the thumb "No Calculator!" still shares no word with it). If you change the title, update the description's line 1 to match.

8. **NICE: small text under 48 px.** The place-value column headers are 32 px. That is readable only as decoration, so it can stay, but
   48 px is the rule; consider 40 px with a shorter "ten-thous." / "hundred-thous.". These labels are also under 48 px: "tiny, set aside" (44), the sol2 "gap"/"sum" tags (44),
   "squaring undoes a root" (46), "not 0.1" (46) and "a hair less: the tiny corner" (46). Raise them all to 48.

9. **NICE: sol1-check L1 spacing.** `2000 \times` and `0.00005 =` are separate parts, so the row renders "2000× 0.00005". Use
   `2000 \times 0.00005 =` as one part keyed to `w(0, 'zero point')`, or add `\;` after `\times`.

10. **NICE: asked L2, the decimal-point dots in the place-value table sit low** (`top: ry + 40`, so they hang below the digit baseline).
    Use `top: ry + 34`.

## Fixed
1. done: traps A, `0` moved to x 1500 and its strike to x 1490.
2. done: D strike now runs through `→ 1000 + 0.1 ?` (x 890, y 330, w 440). C: the strike is replaced by a red ✗ on the chip at `w(8,'whole')`; the true `1000.0005² ≈ 1,000,001` row is no longer struck.
3. done: sol1-strips and sol1-check ChoiceRow now x 850, y 560, size 48 (sol1-strips `start={L7}`).
4. done: recap L2 split into two narration lines; second chip keyed to the new L3 (`w(2,'so the')`, moved to y 668 to clear the first chip); SignOff at line 3. tts `--check` shows both new lines match, `name_check` ok, words.json regenerated. Chapters unchanged.
5. done: hops start at `w(5,'move')+10` (dot appears with the boxes), label is now `hops: N`.
6. done: added `→ 1000.316 − 1000 ≈ 0.3` row (x 1180, y 532, 48 px) at `w(5,'about')`.
7. done: meta.json title is now "How Far Is √1,000,000.1 From 1000? | AMC 8 Square Roots" (description line 1 is a hook sentence, not the title, so left as is).
8. done: place-value headers 40 px with shorter names (ten-thous., hundred-thous.); the 44/46 px labels raised to 48. Also moved "tiny, set aside" down 18 px so it no longer touches `d × d`.
9. done: `2000 × 0.00005 =` is one part keyed to `w(0,'zero point')`.
10. done: decimal-point dots at `ry + 34`.
