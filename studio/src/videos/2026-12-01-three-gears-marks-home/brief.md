# Build brief: 2026-12-01-three-gears-marks-home

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-374` (difficulty 5). Answer **42 seconds**
(third choice, index 2). Variant (gears 6, 15, 10 teeth; A turns every 4 s) answer **20 seconds**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "Three gears sit in a row. Gear \(A\) has \(10\) teeth and touches gear \(B\),
which has \(14\) teeth. Gear \(B\) also touches gear \(C\), which has \(21\) teeth. Each gear has a mark that starts in its
place. Gear \(A\) makes one full turn every \(2\) seconds. After how many seconds are all three marks first back in their
starting places?" (The bank names no one; the narration calls them Milo's gears. The card keeps the bank text.)
Choices (in this order): 21, 30, 42, 60, 420.

Hook pattern: **surprise claim** — "Milo's middle gear can't change the last gear's speed." True (C turns at 5/21 turns
per second whatever B's tooth count; checked in verify.py), sounds wrong, and is paid off in sol1-teeth L4. It names no
method, makes no size claim and rules out no choice.

## LETTER COLLISION (most important rule)
Gears are A, B, C; choices are normally lettered A–E. The narration NEVER says "choice A/B/C…".
- Choice row: five value chips **without letters** (no A–E labels anywhere). Reveal highlights the **42** chip by value.
- Gear labels A, B, C: bold, in the gear's own color (A `#0cc281`, B `#7b61ff`, C `#f59e0b` amber), drawn at each hub.

## TTS notes
- "Gear A" may be read "gear uh". If `--check` hears it, reword minimally ("gear A," / "the A gear") and list it.
- "two hundred ten over fourteen" is fine as is; on screen `\dfrac{210}{14} = 15`.

## Global rules
- Full question card (bank prompt) AND the 5-chip choice row on screen by ~8 s (question L2–L5 read while they're up;
  the intro's gear figure is on screen from frame 0 and shrinks to the left of the card at question L2).
- Never show 42, a ✓ on the 42 chip, "21 turns" or "× 2 seconds = …" before sol1-time L1/L3: "210" first appears
  in sol1-multiple L6; "21 turns of A" in sol1-time L1; **42** first in sol1-time L3 (own line, chime at its END).
- The intro/question/asked/try1 scenes show no LCM, no primes, no 210, no "5 teeth per second".
- Never show the variant's 30 teeth, "5 turns" or 20 before variant-answer (30 in L2, 5 turns in L3, **20** in L4 = own
  line, chime at END). The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers appearing per line are exactly the numbers spoken on that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row; never chain (`10×21=210` and
  `210/10=21` are separate rows, never `210÷10=21×2=42`). Fractions use `\dfrac`, never `\tfrac`.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.

## Shared figure: the three gears (draw as SVG, no lengths, no labels other than A/B/C and tooth counts)
Real meshing gears with exactly 10, 14 and 21 teeth, radius ∝ teeth: pitch radius r = 12 × teeth → A 120, B 168,
C 252 px. Centers on one horizontal line y = 470: A at x = 380, B at x = 380+120+168 = 668, C at x = 668+168+252 = 1088
(scale whole group 0.85 if needed). Tooth depth ~16 px, trapezoid teeth. Each gear has a white hub with its letter and a
small "10 teeth" / "14 teeth" / "21 teeth" tag under it, and a **mark**: a red dot + short radial line at the top
(12 o'clock) of each gear, plus a faint ghost tick at 12 o'clock that stays fixed ("home").
Rotation: A turns at 0.5 turn/s (clockwise), B at 10/14 of A's turn rate counter-clockwise, C at 10/21 clockwise.
Offset B by half a tooth so the teeth mesh visually. Gears may rotate slowly in the intro (A at 0.25 turn/s, keeping the
same ratios); stop rotation before the pause card. Nothing in the figure is a length or area, so no off-scale concern —
but never show the gears all reaching home before sol1-time L3.

## Per-scene visuals
- **intro L1**: gears spinning slowly, centered. The middle gear B pulses on "middle gear", C glows on "last gear's speed".
  Big question text top: "When are all marks home?" (≤ 5 words).
- **question L1**: shared "Hi, I'm Vantee." clip; gears shrink to the left half (scale 0.55), card on the right.
  L2: the full card AND the choice row (chips 21 · 30 · 42 · 60 · 420, dimmed) appear together (by ~8 s). L2–L4: card lines highlight as read (10, 14, 21, 2 seconds). L5: the chips light up one by one as read.
- **asked L1**: one gear (B) turns 1.5 turns: mark leaves home, comes back after 1 turn (green flash on the ghost tick),
  passes by at 1.5 (no flash). Text "home = whole number of turns". L2: chips "FIRST" + "all three" + "seconds" tags.
- **try1**: pause card, `<Countdown seconds={5}>`, question card + chips still visible.
- **sol1-teeth L1**: zoom on the A–B contact point; one tooth of A highlighted pushes one tooth of B (both turn 1 tooth).
  L2: counter "10 teeth" on both A's and B's side of the contact. L3: same counter appears at the B–C contact: "10 teeth".
  L4: hook payoff card: "middle gear = messenger" with a ✓ next to the intro claim.
- **sol1-multiple L1**: row "A home: 10, 20, 30, …" (A's color). L2: rows "B home: multiples of 14", "C home: multiples of 21".
  L3: "teeth = multiple of 10, 14 and 21 → smallest?". L4: three rows `10 = 2 × 5`, `14 = 2 × 7`, `21 = 3 × 7` (each
  appears as said). L5: the two 7s glow, one is merged; row `2 × 3 × 5 × 7`. L6: `= 210 teeth` (new row, big).
- **sol1-time L1**: rows `210 teeth ÷ 10 teeth per turn` then `= 21 turns of A` (separate row). L2: `21 turns × 2 s` —
  no result yet. L3: result row **`42 seconds`** in success green; gears spin to home (all marks on ghost ticks, green
  flash), the 42 chip gets a ✓. Chime at end. L4: `\dfrac{210}{14} = 15` turns of B, `\dfrac{210}{21} = 10` turns of C.
  L5: ✓ on each gear.
- **sol2 L1**: counter "turns of A" with "1 turn = 10 teeth". L2: ticker 10, 20, 30, … 70 (stop at 70, one value per
  beat; B's mark at home flashes at 70). L3: `70 = 5 × 14` and "B home every 7 turns of A". L4: `210 = 10 × 21` and
  "C home at 21 turns of A". L5: `21 = 3 × 7` ✓ B; `21 × 2 s = 42 s` (42 allowed now). L6: tip card "One gear sets the
  clock: count its turns, test the rest."
- **traps** (red cards, one per trap, the chip being discussed glows red): L1: chip 21 — "21 = turns, not seconds".
  L2: chip 420 — `210 × 2 = 420`. L3: "2 s = one whole turn, not one tooth" and "10 times too long". L4: chip 30 —
  "30 s → 15 turns → 150 teeth" (arrows, never a chained "="). L5: `\dfrac{150}{14}` ✗ "not whole", B's mark drawn stuck partway (about 5/7 of a turn past
  home). L6: chip 60 — "60 s → 30 turns → 300 teeth" (arrows), `300 ÷ 14` ✗, `300 ÷ 21` ✗.
- **variant L1–L2**: new gear figure: A 6 teeth, B 15, C 10 (r = 12 × teeth → 72, 180, 120; centers y 470, x 560, 812,
  1112), question text "A turns once every 4 seconds. When are all marks home?" No choices.
- **try2**: pause card, `<Countdown seconds={5}>`, variant question visible.
- **variant-answer L1**: rows `6 = 2 × 3`, `15 = 3 × 5`, `10 = 2 × 5`. L2: `2 × 3 × 5 = 30` teeth. L3: `30 ÷ 6 = 5`
  turns of A, "× 4 s" (no result). L4: **`20 seconds`** green, chime at end. L5: "B: 2 turns, C: 3 turns" ✓✓.
- **recap L1**: summary card: "Same teeth pass every gear → smallest common multiple of the tooth counts".
  L2: "÷ one gear's teeth → turns → time". L3: `<SignOff start={at(scene, 2, 0.1)} text="Spin some gears, and watch the marks come home!" />`
  (sign-off spoken: "Spin some gears in your head, and watch the marks come home. See you at the next puzzle!").

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice", hook **"All Marks Home?"** at 96 px, the three gears big with red marks at 12 o'clock (not
spinning, marks NOT all home — rotate A by 90°, B and C by the matching amounts). No answer, no choices.

## Titles (5 title + thumb-hook pairs)
1. "Gears With 10, 14, 21 Teeth: When Do They Reset? | AMC 8 Number Theory" — 70 chars, too long.
2. **"10, 14, 21 Teeth: When Do 3 Gears Line Up? | AMC 8 Gears"** — thumb "All Marks Home?" (56 chars) ← picked
3. "When Do 3 Spinning Gears Line Up Again? | AMC 8 Number Theory" — thumb "Back to Start?" (61, too long)
4. "3 Gears, 1 Mark Each: First Time Back? | AMC 8 Gear Problem" — thumb "10 · 14 · 21"
5. "The Middle Gear Doesn't Matter?! | AMC 8 Gear Problem" — thumb "When Do They Meet?"
Pick 2 over 4: it leads with the problem's real numbers (number beats adjective), fits in 60, and names no method
("LCM" left out of the packaging); the thumb hook shares no words with it.
