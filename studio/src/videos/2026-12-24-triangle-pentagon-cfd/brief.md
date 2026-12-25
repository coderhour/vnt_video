# Build brief: 2026-12-24-triangle-pentagon-cfd

Question `amc_practice_amc8_mock_test_template:c2-404` (Level 4). Answer **84°** (index 2). Variant answer **30°**. Parent: 2026-12-14-pentagon-angle-at-f (TWIN).
Badge: "AMC 8-style · Level 4". Line numbers are 1-based within a scene. `narration.json` and `verify.py` are the contract.

Prompt (verbatim): Equilateral triangle \(ABF\) is drawn inside regular pentagon \(ABCDE\), and segments \(FC\) and \(FD\) are drawn, as shown. What is the measure of \(\angle CFD\)?
Choices (in order): 72°, 78°, 84°, 90°, 96°. Chips show values WITHOUT letters: the points are also called A, B, C…

## Global rules
- Must not show early: 84 (label, tick or green chip) before sol1-turn L6; 168/192 before sol1-turn L4; 48, 66 before sol1-iso; 30 anywhere in the variant before variant-answer L5.
- Pre-pause scenes show no angle values except the five chips. Shown = said. Numbers ≥ 48 px, one idea per row, never chain equations.
- Traps red #ef4343, correct green #21c45d. Stage above y ≈ 860.

## Shared figure (px on 1920×1080, y down), OFF-SCALE on purpose
A (370, 760), B (670, 760), C (762.7, 474.7), D (520, 298.3), E (277.3, 474.7), F (520, 526)
The drawn target angle measures 78.1°, nearest the choice 78°, so a protractor on the screen does not give the answer (asserted in verify.py). Keep these points for the
whole video; labels carry the true values. Equation panel x ≈ 1000–1880. Point labels ≥ 48 px, outside the shapes.
Exactly the parent's shared figure (F off-scale, one F for the whole video), same colours; segments FC, FD dark.

## Scenes
Parent: 2026-12-14-pentagon-angle-at-f. TWIN: same figure and same maths; reuse its scenes. Differences only:
### intro / question / asked
- Drop the parent's "Quill" tag and the dashed 90° marker everywhere (90 is a CHOICE here). Intro: figure, FC and FD draw from F, amber `?` on CFD.
- question L2 draws triangle ABF, then FC and FD. L3 chips in THIS order: 72°, 78°, 84°, 90°, 96° (no letters: points are A–E). asked L1 as the parent; L2 FC, FD flash, no 90° marker.
### sol1-corner, sol1-iso, sol1-turn L1–L6, sol2: as the parent, line for line
- sol1-corner: walker, `360° ÷ 5 = 72°`, `180° − 72° = 108°`.
- sol1-iso L1 `108° − 60° = 48°`; L2 ticks BF, BA, BC; L3 equal `?` arcs at F and C; L4 `180° − 48° = 132°`, `132° ÷ 2 = 66°`.
- sol1-turn L1–L2 fold over line DF, 66° mirrors to AFE; L3 five wedges, 360°; L4 `60° + 66° + 66° = 192°`, `360° − 192° = 168°`; L5 `168° ÷ 2 =` EMPTY box; L6 `84°`, chip green, chime. The parent's L7 (square corner) is gone.
- sol2 L2 `108° − 66° = 42°` at C; L3 `108° ÷ 2 = 54°` at D; L4 `180° − 42° − 54° =` EMPTY (don't show 42 + 54 = 96: 96 is a wrong choice and is not said); L5 `84°`; L6 "When?" pill.
### traps (one red card per wrong choice, headed by its value)
- 72 (L1–L2): parent's centre O with spokes, `360° ÷ 5 = 72°`; arrow: F is above O, wedge CFD wider.
- 78 (L3–L4): red 48° at C, 54° at D, `180° − 48° − 54° = 78°`; then 48° struck, green 42°.
- 90 (L5, NEW card): red dashed square-corner marker on CFD with `90°?`; "nothing says square".
- 96 (L6–L7): red `FC = FD`, 42° at C and D, `96°`; then FD shorter than FC, green 54° at D.
- The parent's 66 card is gone (66 is not a choice here).
### variant, try2 (Countdown 5), variant-answer
Square ABCD, equilateral triangle ABE BELOW side AB (outside), segments EC and ED crossing AB, amber arc CED. New figure, not the parent's (E is inside there). Right half, off-scale: A (1291, 520), B (1549, 520), C (1549, 220), D (1291, 220), E (1420, 780). Question text on the left; no angle values before variant-answer.
L1: at B wedges 90° + 60°, `90° + 60° = 150°`. L2: ticks BE, BC; `180° − 150°` with the result box left EMPTY (its value is the variant's answer: never show it here), 15° at E and C. L3: fold over the vertical mirror line, 15° at AED. L4: `60° − 15° − 15° =` EMPTY box. L5: `30°` (chime).
### recap
L1–L2 as the parent. L3: `<SignOff … text="Until next time!" />`.

## Thumb (`ThumbFrame`)
Chip "AMC 8 Practice". Hook **"How Wide at F?"** (last word red). The shared figure, big, with `?` on the target arc. No angle values, no ticks, no chips, no helper line.
