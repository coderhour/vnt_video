# Build brief: 2026-11-30-arc-midpoint-incenter

AMC 10-style explainer, question `amc_practice_amc10_mock_test_template:c4-120` (difficulty 5). Answer **AI = 3**
(first choice, index 0). Variant (MB = 10, MD = 4) answer **15**.
`narration.json` (56 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; spaced point names have caption overrides (`M B` -> `MB`).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920x1080 frame (y down).
Stage above y = 860.

Bank prompt (verbatim on the question card): "In triangle \(ABC\), the bisector of \(\angle A\) meets side \(\overline{BC}\) at
\(D\) and meets the circle through \(A\), \(B\) and \(C\) again at \(M\), as shown. Also \(MB=6\) and \(MD=4\). Point \(I\) is
the incenter of triangle \(ABC\) (the center of its inscribed circle). What is \(AI\)?"
Choices (this order): 3, 4, 5, 6, 9.

Hook pattern: **trap-first** (as assigned): "The tempting answer is four. It's wrong, and here's the trap." (4 = the bank's
"MA = MB + MD" trap). Figure on screen from frame 0. Sign-off: "Keep exploring!" (`SignOff text="Keep exploring!"`).

## LETTER COLLISION
Points A, B, C, D are also choice letters. The narration never says "choice A". Show the choice chips **without letters**
(values only); reveal by value (the 3 chip). Point labels are Nunito bold dark text by their dots, nothing like chips.

## TTS notes
- Point names are spaced ("M B", "A I"). "A I" may be heard as "AI": that is the right sound; if `--check` flags it, reword
  minimally ("segment A I") and list the change. "I" alone is the point I (sounds like "eye"), fine.
- "Point I is the incenter…" keeps "Point" so the line doesn't start with a bare letter.

## Global rules
- Never show 3, "9 - 6", MA = 9, MI = 6, AD = 5 or a check on the 3 chip before their lines. Pre-pause scenes (intro,
  question, asked, try1) show only the figure with labels 6 (MB) and 4 (MD), the prompt card and the chips: NO green/purple
  angle marks, NO small circle, NO point P.
- Never show the variant's 25 or 15 before their lines (variant-answer L2 / L4). The variant/try2 cards show the variant
  question only (no choices).
- Full question card + chips on screen by about 8 s (bring them in on question L1/L2).
- Shown == said: each number the voice says is on screen at that moment, nothing extra.
- Numbers and labels >= 48 px; KaTeX rows >= 56 px; use `\dfrac`; longest row ends before x = 1880.
- Colors: **green** = primary `#0cc281` (the two halves of angle A and every angle equal to them); **purple** = secondary
  `#7b61ff` (halves of angle B). Small circle (sol2) in purple-ish outline at ~60% opacity or a distinct dashed stroke.
  Traps `#ef4343`, correct `#21c45d`.
- Answer reveals (sol1-isosceles L8 "Three!", variant-answer L4 "Fifteen!"): one strong motion beat, chime at the END of the
  line. sol2 L11 "three again" = a soft check, no big beat.

## The figure (the bank SVG, drawn TO SCALE, scaled up)
The bank figure is exact (verify.py section 4: MB = 6, MD = 4, MA = 9, MI = 6, AI = 3 units, 18 bank px per unit; angles
A, B, C = 73.7, 79.0, 27.3, no right angles; AD is NOT perpendicular to BC, angle ADB = 64.2 deg). Use it.

**Layout 1 (question, asked, sol1, traps, variant): scale 3.0** (= bank x*3 + 80, y*3 + 20):
- Circle: centre (470, 380), r 270 (top y 110, bottom y 650).
- A (681.8, 212.6) label above-right; B (729.2, 455.6) label right; C (210.8, 455.6) label left;
  M (470, 650) label below; D (564.1, 455.6) label above-left of D (inside the triangle, clear of AD);
  I (611.2, 358.4) dot r 7, label left of I.
- Triangle ABC (stroke 4), bisector A -> M (stroke 4), segment M -> B (stroke 4). Label "6" mid-MB, outside the circle side
  (about (620, 575)); label "4" mid-MD, left of the segment (about (490, 560)).
- Right panel for rows/cards: x 1000-1880.

**Layout 2 (sol2): zoom out to scale 2.4** (= bank x*2.4 + 120, y*2.4 + 18); animate the scale change at sol2 L4:
- Big circle centre (432, 306), r 216. A (601.4, 172.1), B (639.4, 366.5), C (224.6, 366.5), M (432, 522),
  D (507.3, 366.5), I (545, 288.7), **P (319, 755.3)** (line AM extended past M, MP = 6 units).
- Small circle: centre M (432, 522), r 259.2 (spans x 172.8-691.2, y 262.8-781.2). It passes exactly through B, C, I, P.

Variant figure: the same drawing with labels 10 (MB) and 4 (MD) and a small grey "not to scale" note.

## Scenes

### intro (chapter "The question"), 1 line
Frame 0: the figure (layout 1, can be centred), labels 6 and 4, I dot. A red "4?" bubble pops near AI on "tempting answer
is four", then a red strike on "It's wrong". Numbers: 4.

### question, 6 lines
Figure moves to layout 1; prompt card on the right on L1; choice chips (3, 4, 5, 6, 9; no letters) under the card by L2.
- L2: highlight "bisector of angle A" in the card; AD glows; D pulses. L3: the circle stroke glows; M pulses.
- L4: MB glows with "6", then MD with "4". L5: I pulses, and a faint dashed incircle draws around I (centre (611.2, 358.4), radius 97.2 in layout 1;
  it touches all three sides). Nothing else new. L6: segment AI highlighted with "?", chips pulse in
  order 3, 4, 5, 6, 9.

### asked, 3 lines
"What we know" panel: L1 rows "MB = 6", "MD = 4". L2: dashed bisectors from B and C through I appear faintly (showing I is on
every bisector), I sits on AD. L3: row "Find AI", AI highlighted in secondary with "?".

### try1 (pause, hold 5): `<Countdown seconds={5}>`, figure + question still visible.

### sol1-similar (chapter "Solution 1: similar triangles"), 10 lines
- L1: two green angle arcs at A (BAM and MAC), equal tick marks.
- L2: a side note "Same arc -> equal angles".
- L3: arc MC (the minor arc from M to C, bottom-left) highlighted; draw angle MAC (rays AM, AC) and angle MBC
  (rays BM, BC), both resting on arc MC. Draw segment MC faintly if helpful.
- L4: a green arc appears at B (angle MBC = angle MBD).
- L5: fill small triangle MBD (light green tint) then big triangle MAB (light grey-blue tint, NOT purple: purple is for angle B; outline only if overlap is busy);
  the angle at M glows in both (shared).
- L6: green arc at B in MBD, green arc at A in MAB, both pulse.
- L7: "similar" stamp; optional: small triangle MBD copied out to the right panel next to MAB, rotated/flipped to match
  (M->M, B->A, D->B).
- L8: row `\dfrac{MA}{MB} = \dfrac{MB}{MD}`.
- L9: row `\dfrac{MA}{6} = \dfrac{6}{4}`, then `MA = \dfrac{36}{4} = 9`. Segment MA labelled 9.
- L10: "Careful!" pill; MA bracket from M up to A; then MI highlighted with "?".

### sol1-isosceles, 8 lines
- L1: segment BI drawn; L2: two purple arcs at B (angles ABI and IBC).
- L3: angle MBI marked as green (MBC) + purple (CBI), stacked arcs at B; row "angle MBI = green + purple".
- L4: triangle ABI outlined; exterior angle MIB at I marked (between IM and IB).
- L5: the green at A and purple at B (inside triangle ABI) fly to the I corner; row "angle MIB = green + purple".
- L6: triangle MBI tinted; equal-angle marks at B and I; tick marks on MI and MB; MI labelled 6.
- L7: row `AI = MA - MI = 9 - 6`. L8: "3" reveal on AI + the 3 chip turns green (strong beat, chime at line end).

### sol2 (chapter "Solution 2: crossing chords"), 12 lines
- L1: segment MC drawn; L2: arcs BM and MC highlighted in green, row "MC = MB".
- L3: tick marks on MB, MC, MI, each labelled 6.
- L4: zoom to layout 2, then the small circle centred at M (radius 6) draws itself through B, C, I.
- L5: AM extends past M to P on the small circle; MP labelled 6.
- L6: side note "chords cross: piece x piece = piece x piece".
- L7: chords BC and IP highlighted in the small circle; D pulses.
- L8: DI labelled 2 (row "DI = 6 - 4 = 2"), DP labelled 10 ("DP = 4 + 6 = 10"), row "2 x 10 = 20".
- L9: row "BD x DC = 20" (BD and DC highlighted).
- L10: small circle dims; big circle and chord AM highlighted; row "AD x 4 = 20".
- L11: row "AD = 5", row "AI = 5 - 2 = 3" (soft check).
- L12: tip pill "One point, three equal distances -> draw the circle".

### traps (chapter "Common traps"), 6 lines, red trap cards on the right, figure layout 1 on the left
- Card 4 (L1-L2): "MA = MB + MD = 6 + 4 = 10, then 10 - 6 = 4" with a red X; L2: MB flashes red (not on the bisector),
  then MA splits into MD (4) + DA (5): row "MA = 4 + 5 = 9".
- Card 5 (L3-L4): "AD = 9 - 4 = 5"; AD highlighted; L4: DI segment labelled 2, AI = 5 - 2 = 3.
- Card 6 (L5): "MI = 6", MI highlighted from I down to M, AI greyed.
- Card 9 (L6): "MA = 9", whole chord highlighted, MI piece crossed out.

### variant (chapter "Your turn: ten and four"), 1 line + try2 (pause, hold 5)
Same figure, labels 10 and 4, "not to scale" note; AI with "?". Countdown 5.

### variant-answer (chapter "Ten and four: the answer"), 4 lines
L1 row `\dfrac{MA}{10} = \dfrac{10}{4}`; L2 `MA = \dfrac{100}{4} = 25`; L3 "MI = MB = 10", `AI = 25 - 10`;
L4 "15" reveal (chime at end).

### recap (chapter "Recap"), 3 lines
L1: figure with M glowing. L2: the small circle centred at M through B, C, I, three equal tick marks.
L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice"; hook **"Think It's 4?"** at 96 px with the "4" in red `#ef4343`; figure big on the right: circle,
triangle ABC, bisector AM, MB labelled 6, MD labelled 4, I dot, AI highlighted in secondary with a "?". No answer, no
choices, no captions. Hook shares no word with the title.

## meta.json
Title: "Bisector Meets the Circle: How Long Is AI? | AMC 10 Geometry" (58 chars). Description has a "CHAPTERS" placeholder line:
replace it with the chapter lines from `tts.py`.
