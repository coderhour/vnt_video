# Build brief: 2026-12-21-frogs-meet-decagon

AMC 10-style app-first explainer (`"mp4": "pending"`: no video.mp4 render), question
`amc_practice_amc10_counting_template:c2-032` (difficulty 5, concept probability).
Answer **8** = choice **C** (index 2). Variant (regular 8-gon, frogs two corners apart) answer **6**.
`narration.json` (57 lines, `caption_digits` on, plus a `captions` map writing 1/4, E₂, E₄ and equations) and `verify.py`
(runs and asserts: brute force over all frog positions, both solutions, every trap value, variant, seeded Monte Carlo) are
the contract: don't change maths or meaning (reword only for TTS, list every reworded line).
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twins (same topic, NOT the same problem; keep visuals different, space them when publishing):
`2026-12-15-tesseract-bug-chase` (two bugs on a 4-D cube, "follow the difference", has a "count the waits" solution:
ours is called "tries and detours"; don't reuse its tesseract art or mark tiles), `2026-11-07-frog-hexagon-cover`
(ONE frog on a hexagon, cover time; don't reuse its hexagon/frog art as is — new decagon, two frogs),
`2026-12-01-token-ends-at-five` (one token on a number line).

Bank prompt (verbatim on the question card): "Two frogs sit on vertices of a regular \(10\)-gon, two vertices apart. Each
second, each frog jumps to one of its two neighboring vertices, chosen at random, and the two frogs choose independently.
What is the expected number of seconds until the two frogs are on the same vertex?"
Choices (in order): A 4, B 6, C 8, D 12, E 16.

Hook pattern: **surprise** (as assigned): "Two frogs jump every second, yet half the time their gap doesn't change." True
(both jump the same way with chance 2/4; verify.py asserts it), checkable, and it is the key fact of Solution 1, but it
reveals no answer and rules out no choice.

Thumb hook chosen: **"How Many Seconds?"** (title "Frogs on a 10-Gon: When Do They Meet? | AMC 10 Probability"; no shared
key word). Pairs considered: (1) chosen; (2) "Half Their Jumps Change Nothing | AMC 10 Expected Value" / "2 Frogs, 1 Corner?";
(3) "Two Frogs, 10 Corners: Average Wait? | AMC 10 Probability" / "Same Spot When?"; (4) "Two Jumping Frogs: How Long to Meet?
| AMC 10 Probability" / "Wait How Long?"; (5) "Random Frogs on a 10-Gon | AMC 10 Expected Value" / "Catch Me?".
(1) beat (2) because it names the object and the question a parent searches ("frogs", "meet", "10-gon"); (2) is catchy but
hides the problem from search.

## Global rules
- **Full question card + the five choice chips (A–E letters) on screen by question L2 (~8 s)**, even though the choices are
  read at L6. Highlight each chip as it is read.
- Never show **8**, a ✓ on chip C, or "E₂ = 8" before **sol1-solve L9**. Never show **12** as E₄ (or "E₄ = 12") before
  **traps L5** (12 is a choice; in sol1 only "E₄ = E₂ + 4" appears).
- Never show the variant answer **6** before **variant-answer L5**. variant / try2 cards show only the variant question
  (no choices).
- Pre-pause scenes (intro … try1) show no gap chain, no state bubbles, no 1/4, 1/2, 3/4, E₂/E₄.
- **No timer / seconds counter anywhere** (a ticking clock would pass through 4, 6, 8, 12). Jumps are shown as discrete
  hops corner to corner (never a smooth slide around the rim through non-corners; arc-shaped hop paths are fine).
  The intro hop must NOT make the frogs meet.
- Shown == said: every spoken number/expression is on screen on its line; every spoken result stays ≥ 2 s.
- KaTeX ≥ 48 px (rows ~56 px), `\dfrac` for fractions in rows/chips. One idea per row; rows end before x ≈ 1880.
  Each algebra step is its own row (don't chain).
- Colours: frog A primary green `#0cc281`, frog B violet `#7b61ff` everywhere; the GAP (arc between frogs + gap chip) amber
  `#f59e0b`; traps red `#ef4343`; correct answer `#21c45d`. Frogs = simple round frog badges (circle + two eye bumps) or
  plain big dots with a frog glyph, ~44 px radius, sitting ON the vertex dots.
- Answer reveals (sol1-solve L9, variant-answer L5): soft chime at the END of the line.

## Shared visual 1: the decagon (left stage)
Regular 10-gon, centre (520, 430), R = 300, vertex k at angle −90° + 36°·k (k clockwise, y down):
k0 (520,130) k1 (696.3,187.3) k2 (805.3,337.3) k3 (805.3,522.7) k4 (696.3,672.7) k5 (520,730) k6 (343.7,672.7)
k7 (234.7,522.7) k8 (234.7,337.3) k9 (343.7,187.3). Grey edges 4 px, vertex dots r = 12. No vertex labels needed
(the gap chip carries the number). Start: frog A on k0, frog B on k2. Gap arc = thick amber stroke along the two edges
k0–k1–k2 (the short way), with a chip "gap 2" outside the polygon near k1 (~(780,140)). Nothing here is scale-sensitive
(no lengths), so it can't mislead; just keep the polygon regular.
Right panel x 1000–1860 for text rows / state diagram.

## Scenes
**intro** (L1–2, ≤ 8 s, decagon from frame 0, frogs on k0 and k2, gap arc + "gap 2" chip visible).
- L1: both frogs hop CLOCKWISE one corner (A k0→k1, B k2→k3), small curved green/violet arrows; the gap arc slides with them
  and the chip still reads "gap 2" with a little "same!" pulse. Then both hop counterclockwise back (k1→k0, k3→k2), chip again "2".
  Caption-level text on the right: "Same direction → same gap". No probabilities.
- L2: big "?" between the frogs, text "Same corner… when?".

**question** (L1 name line; L2–L6). Question card (verbatim prompt) on the right half (x 1000–1860), decagon stays left
(may shrink to R = 240). Choice chips A 4, B 6, C 8, D 12, E 16 in a row under the card by L2; highlight each on L6.
L3: draw tiny double-headed arrow at each frog to the two neighbours ("2 choices each"). L4: "independently" word Mark.

**asked** (L1–2). L1: Mark "expected number" → note "= average wait over many runs". L2: note "Both frogs jump every second
(no sitting still)".

**try1**: pause card, `<Countdown seconds={5}>`, question + decagon still visible.

**sol1-gap** (chapter "Solution 1: follow the gap").
- L1: fade the frogs a bit, brighten the amber gap arc + chip "gap 2". Title row "Follow the gap".
- L2: definition row "gap = steps apart, the short way".
- L3: a 2×2 table on the right (x 1050–1800, y 220–620): rows = frog A ↻ / ↺, columns = frog B ↻ / ↺, 4 cells, header
  "4 pairs, all equally likely".
- L4: colour the two diagonal cells (both ↻, both ↺) grey/amber "gap +0", show "2 of 4"; on the decagon demonstrate both ↻ hop
  (gap stays 2), hop back.
- L5: colour the "toward" cell (A ↻, B ↺: A k0→k1, B k2→k1 — they'd MEET; that's fine and correct here, it shows "−2") green-ish
  "gap −2", "1 of 4". Animate on the decagon as a ghost (semi-transparent) then reset to k0/k2.
- L6: "away" cell (A ↺ to k9, B ↻ to k3) "gap +2", "1 of 4". Ghost animate, reset.
  End state: table reads +0: 2/4, −2: 1/4, +2: 1/4 (fractions `\dfrac`).

**sol1-wrap**.
- L1: row "gap: 2 → changes by 2 → always even".
- L2: row "short way ≤ 5 steps" → three bubbles appear: **0 (meet)**, **2**, **4** at (1150, 300), (1400, 300), (1650, 300), r 60.
- L3–L4 (the twist): decagon shows frog A on k0, frog B on k4 (gap 4 the short way: arc k0-k1-k2-k3-k4). L3: "away" hop A k0→k9,
  B k4→k5; draw the clockwise arc k9→k0→…→k5 dashed red labelled "6". L4: draw the other arc k5-k6-k7-k8-k9 solid amber
  labelled "4", the 6-arc fades: "6 one way = 4 the other way". Gap chip "gap 4 → 4!".
- L5–L6: state diagram arrows from 2 and 4. Show ALL arrows now: 2→0 "1/4", 2 self-loop "1/2", 2→4 "1/4", 4→2 "1/4" (L5),
  4 self-loop "3/4" (L6). Keep arrow labels ≥ 48 px, placed so no label overlaps another arrow.

**sol1-solve** (rows on the right under/after the state diagram shrinks to the top-right, y ≤ 200).
- L1: "E₂ = average wait from gap 2", "E₄ = average wait from gap 4" (two short rows).
- L2: "1 + …" with a tiny note "1 = this second". L3: note "chance × wait from where you land; meet → 0".
- L4: row `E_2 = 1 + \dfrac12 E_2 + \dfrac14 E_4 + \dfrac14\cdot 0` (the "·0" term can fade after a beat).
- L5: row `E_4 = 1 + \dfrac34 E_4 + \dfrac14 E_2`.
- L6: two rows: `\dfrac14 E_4 = 1 + \dfrac14 E_2` then `E_4 = E_2 + 4` (boxed).
- L7: substitution rows: `E_2 = 1 + \dfrac12 E_2 + \dfrac14 (E_2 + 4)` → `E_2 = 1 + \dfrac12 E_2 + \dfrac14 E_2 + 1` →
  `E_2 = 2 + \dfrac34 E_2` (the voice says only the last; show the in-between rows briefly, fade older rows to keep space).
- L8: row `\dfrac14 E_2 = 2`.
- L9: reveal `E_2 = 8` big success green, chip C ✓, chime at end of line.

**sol2** (chapter "Solution 2: tries and detours"). Right panel; left: bubbles 0 / 2 / 4 again (or decagon small).
- L1: at bubble 2: "changes: 1/4 + 1/4 = 1/2" (the two moving cells). L2: "1 ÷ 1/2 = 2 s per try".
- L3: coin icon split: "meet" / "→ 4". L4: "2 tries on average → 1 detour". Make the reason visible: "1 in 2 tries works → 2 tries;
  every failed try = 1 detour".
- L5: row "2 tries × 2 s = 4 s". L6: row "detour: back from 4 with chance 1/4 → 4 s".
- L7: total row "4 + 4 = 8 ✓" (8 already revealed; green).
- L8: note "Use it when the chase keeps returning to the same spot".

**traps** (chapter "Common traps"): one red card per choice, stacked or replaced, each with its sum:
- L1–2 **A 4**: "1 ÷ \dfrac14 = 4 s ✗ — only if every second were a fresh 1-in-4 shot" ; L2 adds "a miss can push the gap to 4 → extra time".
- L3–4 **B 6**: "2 × 2 s + 1 × **2 s** = 6 ✗" vs green "2 × 2 s + 1 × **4 s** = 8"; L4: small decagon gap-4 picture: "growing wraps around → only 1 of 4 pairs gets closer".
- L5 **D 12**: "E₄ = E₂ + 4 = 12 ← wait from 4 apart, not 2 ✗" (first time 12 = E₄ appears).
- L6 **E 16**: "8 × 2 = 16 ✗ — counts each second as two jumps".

**variant** (chapter "Your turn: an eight-sided polygon"): regular 8-gon, centre (520, 430), R = 300, vertex k at −90° + 45°·k:
k0 (520,130) k1 (732.1,217.9) k2 (820,430) k3 (732.1,642.1) k4 (520,730) k5 (307.9,642.1) k6 (220,430) k7 (307.9,217.9).
Frog A k0, frog B k2, amber gap arc k0-k1-k2. Variant question text on the right. No choices.
**try2**: pause card, countdown 5, variant question + 8-gon visible.
**variant-answer**:
- L1: bubbles 0 / 2 / 4 with the same arrows from 2 (1/4, 1/2, 1/4).
- L2: 8-gon with A k0, B k4 (straight across): ghost "toward" hop (A→k1, B→k3: gap 2) and "away" hop (A→k7, B→k5: gap 2 the other way). Label "toward OR away → 2".
- L3: arrow 4→2 "1/2", loop 4 "1/2"; row "detour: 1 ÷ 1/2 = 2 s".
- L4: row "2 × 2 s + 1 × 2 s". L5: "= 6 s" green, chime at end.

**recap** (chapter "Recap"): L1 key-idea card "Follow the gap: it's a walk of its own" with the decagon + amber gap arc; L2 note
"Which gaps can happen? Where does it wrap?" (the gap-4 6-vs-4 picture small). L3 `<SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />`.

## Thumb (`<slug>-thumb`, `ThumbFrame`)
Chip "AMC 10 Practice"; hook "How Many Seconds?" 96 px (two lines OK: "How Many" / "Seconds?", "Seconds?" may be amber).
Figure: big decagon (R ≈ 260) right side, frog A (green) and frog B (violet) two corners apart with the amber gap arc and
small curved hop arrows on both sides of each frog. No answer and no numbers at all (no "8", no choices, no captions).
