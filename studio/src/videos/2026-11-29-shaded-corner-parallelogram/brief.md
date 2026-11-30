# Build brief: 2026-11-29-shaded-corner-parallelogram

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-360` (difficulty 5). Answer **45** (third
choice, index 2). Variant (same parallelogram, AE = 3 × EB, shaded [AEF] = 9) answer **56**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, and `captions` overrides join segment letters ("A E" → "AE") and show
fractions as 2/3 etc. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "In parallelogram \(ABCD\), point \(E\) is on \(AB\) with
\(AE = 2 \times EB\). Segment \(DE\) crosses diagonal \(AC\) at \(F\). The shaded triangle \(AEF\) has area \(6\). What
is the area of \(ABCD\)?"
Choices (in this order): 27, 36, 45, 54, 90.

Hook pattern: **claim + question** ("This shaded corner has area six. Can you work out the whole parallelogram from it?").
Not trap-first (the bank's tempting trap 36 sits right next to the answer). No size claim, no method named.

## LETTER COLLISION (hard rule)
The figure's points are A–F and the choices would be lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row = five value chips **without letters** (no A–E labels anywhere). Reveal / trap cards address chips by value.
- Point labels on the figure: italic, dark text `#333333`, 44 px, Nunito bold.

## Global rules
- **Full question card AND the choice chips on screen by ~8 s** (question L2 at the latest; L5 then just pulses each
  chip as its value is said).
- Never show 45, a ✓ on the 45 chip, "15" (ADE), "9" (AFD), "2 : 3", "2/5" or "2/15" before the scenes that say them
  (sol1-bowtie L4 for 2 : 3; sol1-areas L3 for 9; L4 for 15; sol1-whole L5 for 45). Nothing of the solution before try1.
- Never show the variant's answer 56, "12", "21" or "3/8" before variant-answer; the variant/try2 cards show only the
  variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, `\dfrac` for fractions, longest row ends before x ≈ 1880.
- Answer reveals (sol1-whole L5 "Forty-five!", variant-answer L5 "Fifty-six!"): chime at the END of the line, the
  answer number appears ON that line, not on the lead-in line before it.
- Trap cards use error red `#ef4343`; correct results success `#21c45d`. Bowtie: small triangle AEF primary
  `#0cc281` fill (35 % opacity), big triangle CDF secondary `#7b61ff` (25 %).

## The figure (OFF-SCALE on purpose, used for the whole video)
Math coords (y up): A(0,0), B(12,0), C(14,4), D(2,4), **E(6.6,0)**, F = AC ∩ DE = (4.9677, 1.4194)
(exactly F = A + (11/31)·(C − A)). Screen mapping: x_px = 520 + 70·x, y_px = 720 − 70·y →
A(520,720) B(1360,720) C(1500,440) D(660,440) E(982,720) F(868,621). Scale/translate the whole group as needed but keep
the proportions. Shaded triangle AEF grey `#d9d9d9` with dark outline until the solution colors it.
- **E is drawn at 0.55 of AB, not at the true 2/3** (AE : EB looks ≈ 11 : 9). verify.py checks every way a kid could
  measure this drawing (whole figure → 61.5; given AE with drawn AF/AC → 50.7; drawn AE with true AF/AC → 54.5): none lands
  nearest 45. Do NOT move E to the true 2/3 point (the bank SVG is to scale: don't use it).
- Never draw tick marks splitting AB into three equal parts ON the segment (that would put E at 2/3). The "three equal
  parts" in asked L1 is a separate bar diagram (below).
- No accidental right angles or isosceles triangles (checked: ∠DAB 63°, ∠AFE 123°, ∠AED 41°, ∠ADE 76°).
- Variant: same parallelogram, but **E slides from 6.6 to 7.2** (0.6 of AB; true 3/4) on variant L1, a small motion beat for
  "now AE is three times EB". F moves with it: F = A + (3/8)·(C − A) = (5.25, 1.5) → px (887.5, 615). Checked: no ruler
  lands within 8 of 56 (80 / 64 / 70), no accidental right angles.

## TTS notes
- Segments and triangles are spoken as spaced letters ("A E F", "segment D E"). If `--check` hears "a" / "see" / "be" /
  "dee" for a letter, reword minimally by adding the noun ("triangle A E F", "side A B", "segment D E") and list the change.
- Never let a line start with a bare letter (all 50 lines comply; keep it that way when rewording).
- "two fifteenths" / "one fifteenth" / "three eighths": if TTS slurs them, switch to "two over fifteen" style and keep the caption.

## Shared visual: the AB bar
A horizontal bar of 3 equal cells (each ~120 px wide, 56 px tall) labelled under it: cells 1–2 bracket "AE" (teal),
cell 3 "EB" (purple). Used in asked L1, sol1-bowtie L4, traps L4–L7. A second bar "CD" of 3 equal cells (all purple)
appears under it in sol1-bowtie L4. Variant: 4 cells (3 "AE" + 1 "EB"), CD 4 cells.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the figure, big, center, with AEF shaded and an area tag "6" inside it; a "?" badge over the whole parallelogram
(pulsing outline). Numbers: 6. No choices yet.

### question, 5 lines
Figure moves left (scale ~0.75, center x ≈ 560); the prompt card appears on the right on L1 ("Hi, I'm Vantee.") and the
**choice chips row (27, 36, 45, 54, 90, letterless)** appears under the card at L2 at the latest, so both are up by ~8 s.
- L2: highlight "AE = 2 × EB" in the prompt; E's label pulses. Numbers: 2.
- L3: segment DE and diagonal AC draw over (pulse), F's label pops. No numbers.
- L4: highlight "area 6" and "area of ABCD"; the "6" tag pulses. Numbers: 6.
- L5: each chip pulses as its value is said: 27, 36, 45, 54, 90.

### asked, 2 lines
Right panel "What we know".
- L1: the AB bar (3 equal cells, AE = 2 cells, EB = 1). Numbers: 3, 2, 1.
- L2: rows "Know: [AEF] = 6" and "Want: [ABCD] = ?". Numbers: 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips + figure still visible, calm.

### sol1-bowtie (chapter "Solution 1: the bowtie"), 5 lines
Figure large on the left. Only these lines matter: AB, CD, AC, DE.
- L1: triangle AEF fills teal, triangle CDF fills purple (the bowtie). Label "bowtie" pill. No numbers.
- L2: AB and CD glow with parallel arrow marks; matching angle arcs appear in pairs (at A & C on AC, at E & D on DE;
  the vertical angles at F). Text "same shape!". No numbers.
- L3: AE (teal) and CD (purple) segments highlighted; a "compare" double arrow between them. No numbers.
- L4: the AB bar and the CD bar (3 cells each) under the figure; AE = 2 cells, CD = 3 cells; row `AE : CD = 2 : 3`.
  Numbers: 3, 2, 3 (say/show "2 to 3").
- L5: on the figure, AC gets labels "2" on AF and "3" on FC; DE gets "2" on EF and "3" on FD (small part-chips, not
  lengths). Rows `AF : FC = 2 : 3`, `EF : FD = 2 : 3`. Numbers: 2, 3.

### sol1-areas, 4 lines
- L1: triangle AEF (teal) and triangle AFD (amber `#f5a524`, 30 %) highlighted; their bases EF and FD glow on line DE.
- L2: a dashed height from A perpendicular to line DE (foot on the extension of DE; that's fine, label "same height").
  Row `area AEF : area AFD = 2 : 3`. Numbers: 2, 3.
- L3: AEF shows "6" split as two part-chips "3" + "3"; AFD shows three part-chips "3", "3", "3" → tag "9".
  Numbers: 6, 3, 9.
- L4: AED outlined (AEF + AFD), row `6 + 9 = 15`, tag "15" in AED. Numbers: 6, 9, 15.

### sol1-whole, 6 lines
- L1: the whole parallelogram outlined, triangle AED shaded; one dashed height from D down to AB, labelled "h" shared by
  both. No numbers.
- L2: bracket AE with `AE = \dfrac{2}{3}\,AB`; small formula `triangle = \dfrac12 × base × height`. Numbers: 2/3, 1/2.
- L3: row `AED = \dfrac12 × \dfrac23 = \dfrac13` of ABCD. Numbers: 1/2, 2/3, 1/3.
- L4: row `\dfrac13 \text{ of } ABCD = 15` → `ABCD = 3 × 15`. Numbers: 1/3, 15, 3, 15. Do NOT show "= 45" yet.
- L5 ("Forty-five!"): `= 45` appears, big green; the 45 chip turns green with ✓ (strong motion beat). Chime at line end.
- L6: "third choice" — the third chip stays highlighted. No new numbers.

### sol2 (chapter "Solution 2: fractions of the whole"), 7 lines
Same figure; a fraction ladder builds on the right.
- L1: title "What fraction of the whole is AEF?". No numbers.
- L2: diagonal AC glows; triangle ABC shaded; ladder row 1 `ABC = \dfrac12 \text{ of } ABCD`. Numbers: 1/2.
- L3: triangle AEC shaded inside ABC; dashed height from C down to line AB (foot beyond B is fine). Row 2
  `AEC = \dfrac23 \text{ of } ABC`. Numbers: 2/3.
- L4: AC labelled "2" / "3" parts again (AF = 2 of 5); row 3 `AF = \dfrac25\,AC` → `AEF = \dfrac25 \text{ of } AEC`.
  Numbers: 2/5.
- L5: row `\dfrac12 × \dfrac23 × \dfrac25 = \dfrac{2}{15}`. Numbers: 1/2, 2/3, 2/5, 2/15.
- L6: rows `\dfrac{2}{15} \text{ of whole} = 6`, `\dfrac{1}{15} = 3`, `15 × 3 = 45` (45 green). Numbers: 2/15, 6, 1/15, 3,
  15, 45.
- L7: "When to use it" pill: "one fraction chain: shaded piece → whole". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong value, headed by the value chip (no letters). Voiced card full opacity, others dimmed.
- L1–L3 (36, bank's trap): L1: on the figure, a red dot F' at the midpoint of AC with a "middle?" tag; row
  `AF = \dfrac12\,AC`. Numbers: 36, 1/2. L2: row `\dfrac12 × \dfrac23 × \dfrac12 = \dfrac16` and `6 × 6 = 36`
  (red). Numbers: 1/2, 2/3, 1/6, 6, 36. L3: F' fades, the true F pulses with "2/5 from A"; strike the 36 card.
  Numbers: 2/5.
- L4–L5 (27): L4: the AB bar (2 : 1) with an arrow copying it onto AC as "2 : 1" (red "?"). Numbers: 27, 2, 1.
  L5: rows `\dfrac12 × \dfrac23 × \dfrac23 = \dfrac29`, `\dfrac19 = 3`, `9 × 3 = 27`. Numbers: 2/9, 1/9, 3, 9, 27.
- L6 (54): row `AF = \dfrac13\,AC` (red "?"), `\dfrac12 × \dfrac23 × \dfrac13 = \dfrac19`, `9 × 6 = 54`. Numbers: 54,
  1/3, 1/9, 9, 6.
  (Builder: the line says "one ninth" and "nine times six"; show the product row too since it is the "that gives".)
- L7: the AE bar next to the CD bar (2 cells vs 3 cells, green ✓ "AE : CD = 2 : 3"); the AE bar next to the EB bar
  (2 vs 1, red ✗ "AE : EB"). Strike the 27 and 54 cards. Numbers: 2, 3.
- L8 (90, bank's trap): row `6 × 15 = 90` (red) with tag "as if AEF = 1/15"; then green "AEF = 2/15"; strike.
  Numbers: 90, 6, 15, 1/15, 2/15.

### variant (chapter "Your turn: a three-to-one cut"), 2 lines
Same off-scale parallelogram, E slides to (7.2, 0) and F follows (see the figure section); prompt card: "Same parallelogram. AE = 3 × EB. Shaded [AEF] = 9. Area of ABCD?"
L1: "AE = 3 × EB" and the "9" tag in AEF. Numbers: 3, 9. L2: "?" over the parallelogram. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Three-to-one cut: the answer"), 5 lines
- L1: AB bar 4 cells (AE = 3, EB = 1) and CD bar 4 cells; row `AE : CD = 3 : 4`; bowtie fills. Numbers: 3, 4.
- L2: EF : FD = 3 : 4 part labels on DE; row `AFD = \dfrac43 × 9 = 12`, `9 + 12 = 21` → tag "21" in AED.
  Numbers: 4, 3, 4/3, 9, 12, 21.
- L3: row `AED = \dfrac12 × \dfrac34 = \dfrac38 \text{ of } ABCD`. Numbers: 3/4, 1/2, 3/8.
- L4: rows `\dfrac38 = 21`, `\dfrac18 = 7`, `8 × 7 = ` (no result yet). Numbers: 3/8, 21, 1/8, 7, 8.
- L5 ("Fifty-six!"): `56` appears, green badge; chime at line end. Numbers: 56.

### recap (chapter "Recap"), 3 lines
- L1: card "A line crosses a diagonal → the bowtie tells you how the diagonal is split." Small bowtie icon. No numbers.
- L2: card "Grow the small piece into the whole, one shared height at a time." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Hunt for the bowtie. Catch you later!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Whole Shape = ?"**. Figure: the off-scale parallelogram big, AEF shaded teal with a
big "6" tag, DE and AC drawn, point labels. Never 45, no choice row, no "2 : 3".

## Title + thumb pairs (≤ 60 chars)
1. `Shaded 6: How Big Is the Parallelogram? | AMC 8 Geometry` (56) + "Whole Shape = ?" ← **picked**
2. `Area 6 in the Corner: What's the Whole? | AMC 8 Geometry` (56) + "Find ABCD!"
3. `Corner Is 6. What's the Parallelogram? | AMC 8 Geometry` (55) + "Grow It Back?"
4. `From a Shaded 6 to the Whole Parallelogram | AMC 8 Geometry` (59) + "How Big?"
5. `Shaded Area 6: How Big Is the Parallelogram? | AMC 8 Geometry` (61, too long) + "One Clue Only"
#1 beats #2: it carries "parallelogram" (what a parent types: "AMC 8 parallelogram area problem") in the first 40 chars,
and the thumb's words don't repeat the title's.

## meta.json — see `videos/2026-11-29-shaded-corner-parallelogram/meta.json` (builder adds chapter lines from tts.py
and "Sound effects: Freesound (CC0)." after a blank line).
