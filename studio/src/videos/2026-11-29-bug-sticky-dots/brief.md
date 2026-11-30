# Build brief: 2026-11-29-bug-sticky-dots

AMC 8-style explainer, question `amc_practice_amc8_mock_test_template:c2-568` (difficulty 5). Answer **84** (choice C,
index 2). Variant ((0,0) → (4,4), dodge (1,1) and (3,3)) answer **14**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with `captions` overrides for every coordinate line. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "A bug walks from \((0,0)\) to \((5,5)\). Each step moves it \(1\) unit right
or \(1\) unit up. How many of its paths pass through neither \((2,2)\) nor \((3,3)\)?"
Choices (in this order): A 12, B 72, C 84, D 132, E 168. The bank has no figure: draw the grid below.

Hook pattern: **question** ("How many ways can this bug crawl home without touching a sticky dot?"). No size claim, no
method, no choice ruled out. "Sticky dot" = the two forbidden points, drawn red.

## Global rules
- **Full question card AND the answer-choice row (A–E chips) on screen by ~8 s** (bring both in on question L1–L2; the
  voice reads the choices on L5, chips highlight as each is said).
- Never show 84, a ✓ on the 84 chip, "168 bad", "72 both", "120" or any filled grid number before the line that says it.
  84 first appears on sol1-answer L3 (the line "Eighty-four!", alone). sol1-answer L2 must not show 84.
- The pre-pause scenes (intro, question, asked, try1) show only the grid, the bug, the two red dots and the question.
  No path counts, no "choose", no shaded paths through the dots.
- Never show the variant's answer 14, or its 70 / 40 / 24, before variant-answer. "14" first on variant-answer L5 ("Fourteen!", alone).
- Shown == said: numbers listed per line are the full set of NEW numbers for that line.
- Coordinates on screen as `(2, 2)`; "choose" as `\binom{10}{5}` with the word "choose" under it the first time
  (sol1-all L3), then just the binomial.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
- Reveals (sol1-answer L3, variant-answer L5): chime at the END of the line; the strong motion beat.
- Traps use error red `#ef4343`; correct counts success `#21c45d`. Sticky dots: red `#ef4343` filled circles r = 18 with a
  soft glow; normal lattice dots grey r = 8.
- Off-scale: the figure has no lengths, areas or rulers; a square grid is exact by nature. No off-scale concern (verify.py notes it).

## Shared visual: the grid
6 × 6 lattice points (0..5 each way), spacing 110 px. Main position: point (x, y) at screen
(220 + 110·x, 820 − 110·y), so (0,0) = (220, 820), (5,5) = (770, 270). Light grid lines `#d9dde3` 3 px, dots grey.
Axis labels 0–5 small (32 px) under the bottom row and left of the left column. Bug: a small cute ladybug/beetle sprite
(SVG, ~56 px) at (0,0); a green "home" flag at (5,5). Red sticky dots at (2,2) = (440, 600) and (3,3) = (550, 490).
Paths drawn as thick polylines (8 px) stepping dot to dot (never a smooth tween through off-lattice points; step one unit
per ~0.12 s). The right half (x ≥ 900) holds equation rows / cards. For sol2 scale the grid up (spacing 120: (0,0) at
(300, 900), (5,5) at (900, 300)) so the dot numbers fit at 48 px in white pills over the dots.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: grid at main position, bug at (0,0), flag at (5,5), the two red dots pulsing gently. The bug walks one sample
path that dodges both dots, (0,0)→(4,0)→(4,5)→(5,5), leaving a faint dashed trail, ending at home on "sticky dot". No numbers.

### question, 5 lines
Grid shrinks to the left (spacing 80, origin (160, 760)); question card on the right (x 820–1860) appears on L1 with the
A–E choice chips row under it (or at the stage bottom) — both visible by ~8 s.
- L2: highlight "(0,0)" and "(5,5)" in the prompt; pulse the start and home. Numbers: 0, 5.
- L3: highlight "1 unit right or 1 unit up"; two small arrows → and ↑ at the bug. Numbers: 1.
- L4: highlight "(2,2)" and "(3,3)"; the red dots pulse with labels (2, 2) and (3, 3). Numbers: 2, 3.
- L5: chips A 12, B 72, C 84, D 132, E 168 light up one by one as said.

### asked, 2 lines
Right panel "What we know".
- L1: row "Every path: 10 steps = 5 → + 5 ↑, in some order" with a mini strip of 10 slots (empty). Numbers: 10, 5.
- L2: row "Goal: miss BOTH red dots"; a sample path touching (2,2) flashes red with an ✗. Numbers: none.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the question card + choice chips still visible.

### sol1-all (chapter "Solution 1: take away, add back"), 3 lines
- L1: grid on the left; equation area right. Title pill "good = all − bad". Numbers: none.
- L2: 10-slot strip: fill R/U letters for one sample path, then highlight 5 of the 10 slots as "up" spots. Numbers: 10, 5.
- L3: row `\binom{10}{5} = 252` ("10 choose 5" under it). Numbers: 10, 5, 252.

### sol1-each, 4 lines
- L1: shade the 2×2 box (0,0)–(2,2) teal; row `to (2, 2): \binom{4}{2} = 6`. Numbers: 2, 4, 6.
- L2: shade the 3×3 box (2,2)–(5,5) purple; row `on to (5, 5): \binom{6}{3} = 20`. Numbers: 5, 3, 6, 20.
- L3: row `6 × 20 = 120` (label "through (2, 2)"). Numbers: 6, 20, 120.
- L4: boxes swap: (0,0)–(3,3) purple, (3,3)–(5,5) teal; row `through (3, 3): 20 × 6 = 120`. Numbers: 3, 20, 6, 120.

### sol1-both, 3 lines
- L1: the staircase path (0,0)→(1,0)→(1,1)→(2,1)→(2,2)→(3,2)→(3,3)→(4,3)→(4,4)→(5,4)→(5,5) glows; it gets two red "−" stamps,
  one per dot ("taken away twice!"). Numbers: none.
- L2: three boxes (0,0)–(2,2), (2,2)–(3,3), (3,3)–(5,5) with labels 6, 2, 6 as said. Numbers: 6, 2, 3, 6.
- L3: row `6 × 2 × 6 = 72` (label "through both"). Numbers: 6, 2, 72.

### sol1-answer, 3 lines
- L1: row `bad = 120 + 120 − 72 = 168` (build in two steps). Numbers: 120, 72, 168.
- L2: row `good = 252 − 168 = ?` with a "?" box. Numbers: 252, 168 (NOT 84).
- L3: "?" → `84` (green), the C chip (84) gets a ✓. Chime at line end.

### sol2 (chapter "Solution 2: fill in the grid"), 9 lines
Big grid (see Shared visual), empty dots; numbers appear in white pills on dots.
- L1: pill "number on a dot = safe paths to it". No numbers.
- L2: 1s fill along the bottom row and left column (11 dots: (0..5,0) and (0,1..5)). Numbers: 1.
- L3: show the rule on dot (1,1): arrows from (0,1) and (1,0) into it, little "1 + 1" bubble then **leave (1,1) blank**
  (its 2 is said on L5). Rule pill "left + below". Numbers: (only the existing 1s).
- L4: red dots get a big `0`. Numbers: 0.
- L5: fill slanted rows x + y = 2, 3, 4 as said: (1,1)=2; (1,2)=3, (2,1)=3; (1,3)=4, (2,2)=0 (already), (3,1)=4.
  Numbers: 2, 3, 4, 0.
- L6: x + y = 5: (1,4)=5, (2,3)=4, (3,2)=4, (4,1)=5; x + y = 6: (1,5)=6, (2,4)=9, (3,3)=0, (4,2)=9, (5,1)=6.
- L7: x + y = 7: (2,5)=15, (3,4)=9, (4,3)=9, (5,2)=15; x + y = 8: (3,5)=24, (4,4)=18, (5,3)=24; x + y = 9: (4,5)=42, (5,4)=42.
- L8: arrows from (4,5) and (5,4) into (5,5); `42 + 42 = 84`, corner pill turns green. Numbers: 42, 84.
- L9: "When to use it" pill: "many blocked dots → fill the grid (nothing counted twice)". No numbers.
(Full grid, row y = 5 down to y = 0, x = 0..5:
`1 6 15 24 42 84` / `1 5 9 9 18 42` / `1 4 4 0 9 24` / `1 3 0 4 9 15` / `1 2 3 4 5 6` / `1 1 1 1 1 1` — checked in verify.py.)

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1 (B 72): row `72 = paths through both` with tag "the add-back, not the answer". Numbers: 72.
- L2 (D 132): row `132 = only (2, 2) taken away, then stop`; the (3,3) dot stays red with a "?". Numbers: 132, 2.
- L3 (A 12): row `12 = take away 120 twice, add nothing back`. Numbers: 12, 120.
- L4: row `252 − 240 = 12`, then the both-dots path from sol1-both with its two red "−" stamps. Numbers: 252, 240, 12, 72.
- L5 (E 168): `168 = bad paths` (paths that DO touch a dot, sample path red). Numbers: 168.
After L5, all four cards struck, C 84 green.

### variant (chapter "Your turn: a smaller trip"), 2 lines
New 5 × 5 lattice (0..4), spacing 120, origin (300, 800); bug at (0,0), flag at (4,4).
- L1: Numbers: 0, 4. L2: red dots at (1,1) and (3,3) appear; "How many?" Numbers: 1, 3. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "A smaller trip: the answer"), 5 lines
- L1: `\binom{8}{4} = 70`. Numbers: 8, 4, 70.
- L2: `through (1, 1): 2 × 20 = 40`, `through (3, 3): 20 × 2 = 40` (boxes shaded as in sol1). Numbers: 1, 2, 20, 40, 3.
- L3: `through both: 2 × 6 × 2 = 24`. Numbers: 2, 6, 24.
- L4: `70 − 40 − 40 + 24 = ?`. Numbers: 70, 40, 24 (NOT 14).
- L5: "?" → `14`, green badge "14 safe paths". Chime at line end.

### recap (chapter "Recap"), 3 lines
- L1: card "all − (through dot 1) − (through dot 2) + (through both)". No numbers.
- L2: the both-dots path: two "−" stamps, then one "+" stamp → net taken away once. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Have fun exploring!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Sticky Dots Ahead!"** (title words Bug/Dodges/Paths not repeated). Figure: the
6 × 6 grid big, bug at (0,0), flag at (5,5), the two red sticky dots glowing, one dashed path weaving around them. Never 84,
no numbers on dots, no choice row.

## Title + thumb pairs
1. `Bug Dodges (2,2) and (3,3): How Many Paths? | AMC 8 Counting` (60) + "Sticky Dots Ahead!" ← **picked**
2. `Grid Paths That Skip (2,2) and (3,3)? | AMC 8 Counting` (54) + "Miss Both Dots?"
3. `Bug Paths to (5,5) Dodging 2 Points | AMC 8 Counting` (52) + "Steer Clear?"
4. `Skip Both Dots: How Many Grid Paths? | AMC 8 Counting` (53) + "Bug's Way Home?"
5. `Bug on a 5×5 Grid: Paths Missing 2 Dots | AMC 8 Counting` (56) + "Dodge the Red!"
#1 beats #2: the bug is a picture in the head and the exact points match the search "paths avoiding (2,2)"; "paths" is the
query word ("AMC 8 grid paths", "lattice paths avoiding points"), and line 1 of the description carries "grid" and "lattice".
