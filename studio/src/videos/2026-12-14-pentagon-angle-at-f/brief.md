# Build brief: 2026-12-14-pentagon-angle-at-f

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-631` (difficulty 5). Answer **84** (fourth
choice, index 3). Variant (square ABCD, E inside, ABE equilateral, angle CED) answer **150**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-pentagon-equilateral`** (same pentagon + equilateral triangle, it asks angle BCF = 66, which is a
step here). Keep the visuals different: that video used a triangulated pentagon, a circle around B and a square variant
drawn as a green/violet split. Here: the "walk around and turn" arrows for 108, a FOLD animation along the mirror line,
a full-turn "pie" of five angle wedges at F, and the small triangle FCD. Different colours for the wedges (see below).

Bank prompt (verbatim on the question card): "\(ABCDE\) is a regular pentagon. Point \(F\) inside it makes triangle \(ABF\)
equilateral. What is the measure of \(\angle CFD\)?"
Choices (in this order): 66, 72, 78, 84, 96 (degrees; show as `66°` … chips).

Hook pattern: **guess-first / which is bigger** (vs a square corner). The hook makes no size claim about the answer and
rules out no choice ("bigger or smaller?" is a question). Quill is the character; he never appears as a picture, only a
small name tag "Quill: square corner?" next to the angle in the intro.

## LETTER COLLISION (most important rule)
The points are A–E and the choices are normally lettered A–E. The narration NEVER says "choice A/B/…".
- The choice row shows the five values as chips **without letters** (no A–E labels anywhere).
- Reveals highlight the **84°** chip by value. Trap cards are headed by the value ("66°"), never a letter.

## Global rules
- Never show 84, a ✓ on the 84° chip, 168, 192 or "÷ 2" before sol1-turn L6 (L5 may show `168 ÷ 2 =` with the result
  box empty/"?"). The lead-in line L5 must not show the result.
- Never show 66, 48, 108, 72 or 42/54 on the figure before the scene that says them. Pre-pause scenes (intro, question,
  asked, try1) show NO angle values at all: only the arc on CFD, labelled `?`.
- Never show the variant's answer 150, 30, 75 or 210 before variant-answer. The variant and try2 cards show only the
  variant question (no choices, no angle values).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. Never chain equations
  (`360 − 192 = 168`, then a separate row `168 ÷ 2 = 84`). Use `\dfrac` if any fraction, never `\tfrac`.
- Answer reveals (sol1-turn L6, sol2 L5, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- The square-corner comparison: a small grey dashed 90° corner marker (an L with a tiny square) is the visual for
  "square corner" whenever it's mentioned (intro, asked L2, sol1-turn L7).

## Shared figure: pentagon + triangle (OFF-SCALE on purpose)
Regular pentagon, side 300 px, figure on the left half (right half = equation panel x ≈ 980–1880):
A (370, 760), B (670, 760), C (762.7, 474.7), D (520, 298.3), E (277.3, 474.7).
**F is drawn at (520, 526)**, NOT at the true equilateral apex (520, 500.2). verify.py checks: at the drawn F, angle CFD
measures 78.1° (nearest choice 78, a trap, not 84) and AFB 65°, so a protractor on the screen can't hand over the answer.
Keep this one F for the WHOLE video (the labels carry the true values; don't tween F, no jump mid-video).
Draw: pentagon outline (dark #333, 4 px), triangle ABF filled pale violet `#7b61ff` 12% with a violet outline, segments FC
and FD (dark). Point labels A–E, F at ≥ 48 px, outside the shape (F label to the left of F, around (478, 540)).
Tick marks on AB, BF, FA (one tick each) when "equilateral" is said; the pentagon side BC gets the same tick when
"B F equals B A, which equals B C" is said.
Angle marks: arcs at the vertex, radius ~55 px, with the value label just outside the arc. Wedge colours at F
(used in sol1-turn): AFB violet `#7b61ff`, BFC and AFE teal `#0cc281`, CFD and DFE amber `#f5a524` (CFD the target, gets
the label `x` until revealed).
Mirror line: dashed grey line through D (520, 298) and F, extended to the midpoint of AB (520, 760).
Centre O (for the 72 trap only): (520, 553.5). It sits BELOW the drawn F (and below the true F), matching "F sits higher".

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the shared figure, big, centred-left. Angle CFD marked with an amber arc and "?" and, next to it, the dashed
square-corner marker with a small tag "Quill: square corner?". On "Bigger or smaller?" two small pills "bigger" / "smaller"
pop in; "Guess first!" pill on the last words. No numbers.

### question, 4 lines
Figure shifts left/shrinks slightly (scale 0.85); the full prompt card appears on the right on L1, so the full question is
on screen by ~5 s.
- L1: highlight "regular pentagon". L2: highlight "triangle ABF equilateral"; tick marks on AB, BF, FA.
- L3: highlight "∠CFD"; the five choice chips slide in, one per value as it's said: 66°, 72°, 78°, 84°, 96°
  (no letters). The prompt card + choices must be fully up by ~8 s.
- L4 ("Hi, I'm Vantee."): nothing new.

### asked, 2 lines
Right panel "What we know".
- L1: rows "Regular: 5 equal sides, 5 equal corners" (small equal-tick on every pentagon side, equal arcs at all 5 corners,
  no values) and "Equilateral: 3 equal sides". Numbers: 5, 3.
- L2: row "Goal: ∠CFD (between FC and FD)"; FC and FD flash amber; the square-corner marker beside it with "?". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice chips still visible, calm.

### sol1-corner (chapter "Solution 1: a full turn at F"), 3 lines
Hide F and the triangle (fade to 15%) to focus on the outline.
- L1: a small arrow "walker" travels along the pentagon outline A→B→C→D→E→A; at each corner a short curved turn arrow
  (exterior angle, drawn OUTSIDE the corner, extending the previous side as a dotted ray) appears. Counter "turns: 1…5".
  Numbers: 5.
- L2: the five turn arrows gather into one full circle icon; rows `one full trip = 360°`, `360° ÷ 5 = 72°`.
  Numbers: 360, 72 (5 already shown).
- L3: at corner B: the dotted extension of AB beyond B makes a straight angle; the exterior 72° wedge + interior wedge
  fill it. Row `180° − 72° = 108°`; then "108°" labels pop on all 5 corners. Numbers: 180, 72, 108.

### sol1-iso, 4 lines
Triangle and F back to full.
- L1: at B, the 108° arc splits: violet wedge ABF `60°`, teal wedge FBC `48°`. Row `108° − 60° = 48°`. Numbers: 60, 108, 48.
- L2: segments BF, BA, BC glow in turn with the same tick; row `BF = BA = BC`. No numbers.
- L3: triangle FBC fills pale teal; two matching arcs at F (angle BFC) and at C (angle BCF), both labelled "?" with a
  "=" between. Tag "isosceles". No numbers.
- L4: rows `180° − 48° = 132°` and `132° ÷ 2 = 66°`; both arcs get `66°`. Numbers: 180, 48, 132, 66.

### sol1-turn, 7 lines
- L1: the dashed mirror line through D and F draws in; then the figure does a FOLD: the left half (A, E side) flips
  over the line onto the right half (3D-ish scaleX from 1 → −1 about x = 520, 0.8 s), then flips back. No numbers.
- L2: during/after the fold, A↔B and E↔C pairs flash; the teal wedge BFC mirrors to AFE with label `66°`. Numbers: 66.
- L3: the five wedges at F fill in their colours (violet AFB, teal BFC, amber CFD "x", amber DFE "x", teal EFA) and a
  small circular "pie" legend appears on the right labelled `360°`. Numbers: 360.
- L4: rows `60° + 66° + 66° = 192°` then `360° − 192° = 168°` (two separate rows). The three known wedges dim.
  Numbers: 60, 66, 192, 360, 168.
- L5: the two amber wedges pulse, with a "= ="; row `168° ÷ 2 =` with an empty answer box. Numbers: 168, 2.
- L6: answer box fills `84°`; the CFD arc label `x` → `84°`; the 84° chip in the choice row turns green with ✓ (the one
  strong motion beat; chime at line end). Numbers: 84.
- L7: the dashed square-corner marker overlays angle CFD: 90° vs 84°; row `90° − 84° = 6°`; the "Quill: square corner?"
  tag gets a gentle red ✗ ("smaller"). Numbers: 90, 84, 6.

### sol2 (chapter "Solution 2: triangle F C D"), 6 lines
- L1: everything dims except triangle FCD (fill pale amber); camera zooms ~1.4× onto it. No numbers.
- L2: at C: the 108° corner shows two parts: teal `66°` (BCF, from sol1-iso) and the rest. Row `108° − 66° = 42°`;
  label angle FCD `42°`. Numbers: 108, 66, 42.
- L3: at D: the mirror line (dashed) splits the 108° corner; label angle FDC `54°`. Row `108° ÷ 2 = 54°`.
  Numbers: 108, 2, 54.
- L4: rows `42° + 54° = 96°` then `180° − 96° =` with an empty box. Numbers: 180, 42, 54, 96.
  (96 is a choice value, but here it is the sum of two angles; show it neutral grey, not highlighted.)
- L5: box fills `84°`, green; chime at line end. Numbers: 84.
- L6: pill "When to use it: your angle sits in a triangle whose other angles you can find". No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; the voiced card full opacity, others dimmed. Small figure on the
left showing the relevant angle.
- L1 (66°): the BFC wedge highlighted teal with `66°`; card "∠BFC, not ∠CFD". Numbers: 66.
- L2–L3 (72°): L2: centre O appears as a grey dot (520, 553.5) with five spokes to the corners; the wedge COD labelled
  `72°`; row `360° ÷ 5 = 72°`. Numbers: 72, 360, 5. L3: an arrow shows F above O; the CFD wedge (amber) visibly wider than
  COD; tag "F is higher → wider angle". No new numbers.
- L4–L5 (78°): L4: in triangle FCD, a red `48°` at C, `54°` at D; row `180° − 48° − 54° = 78°` in red. Numbers: 78, 48,
  180, 54. L5: the red 48° is struck and replaced with green `42°`. Numbers: 42, 48.
- L6–L7 (96°): L6: FC and FD shown with "=" in red (false assumption), `42°` at both C and D in red; row
  no equation row (180 isn't spoken): just the red `96°` label at F. Numbers: 96, 42. L7: FD and FC drawn as measuring bars side
  by side: FD shorter; angle at D corrected to green `54°`. Numbers: 54.

### variant (chapter "Your turn: a square"), 2 lines
New figure (different look from the near-twin's square: AB at the bottom, violet triangle, amber target arc):
square A (1100, 800), B (1460, 800), C (1460, 440), D (1100, 440); E (1280, 488.2); triangle ABE pale violet; segments EC,
ED; angle CED marked amber "?". Put the question text on the left half. L1: tick marks on AB, BE, EA. L2: highlight ∠CED.
Numbers: none (no choices, no hints).

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Square: the answer"), 5 lines
- L1: at B: `90°` corner splits into violet `60°` and teal `30°`; row `90° − 60° = 30°`. Numbers: 90, 60, 30.
- L2: BE and BC with matching ticks; rows `180° − 30° = 150°` and `150° ÷ 2 = 75°`; arcs BEC and BCE labelled `75°`.
  Numbers: 180, 30, 150, 75. (Saying "split one hundred fifty" shows 150 as the leftover of triangle EBC; it is not the
  answer box. Keep it inside the triangle, neutral colour.)
- L3: dashed mirror line x = 1280; quick fold; AED labelled `75°`. Numbers: 75.
- L4: wedges at E coloured like the pentagon pie; row `360° − 60° − 75° − 75° =` with an empty box. Numbers: 360, 60, 75.
- L5: box fills `150°`, green, arc CED labelled `150°`; chime at line end. Numbers: 150.

### recap (chapter "Recap"), 3 lines
- L1: card "Angles around a point make a full turn: 360°" with the pie icon. Numbers: 360.
- L2: card "Find the angles you can → take them away → let the mirror split what's left" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy angle chasing!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Square Corner?"** (title has no "square"/"corner"). Figure: the shared off-scale
pentagon figure big, triangle ABF violet, angle CFD amber with "?", the dashed 90° marker beside it. Never 84, no choice
row, no angle values.

## Title / thumb pairs (picked #1)
1. "Triangle Inside a Pentagon: Angle CFD? | AMC 8 Geometry" / "Square Corner?"  ← picked
2. "Is This Pentagon Angle 90°? | AMC 8 Geometry" / "Bigger or Smaller?"
3. "Pentagon + Equilateral Triangle: Find ∠CFD | AMC 8 Geometry" / "Square Corner?"
4. "Quill Says It's a Right Angle. Is It? | AMC 8 Geometry" / "Pentagon Puzzle"
5. "One Angle at F, Five Choices | AMC 8 Angle Chase" / "Square Corner?"
#1 beats #3: it fits in 55 chars, names both shapes a parent would search ("triangle inside a pentagon") and leaves the
square-corner question to the thumb; #2 leans on 90° (close to the answer, reads as a hint).
Query test: "AMC 8 pentagon angle problem", "equilateral triangle inside regular pentagon angle": key words are in the
title + description line 1 + line 3.

## meta.json
Written at `videos/2026-12-14-pentagon-angle-at-f/meta.json` (no chapters: add the tts.py chapter lines at the end of the
description, then a blank line and "Sound effects: Freesound (CC0).").
