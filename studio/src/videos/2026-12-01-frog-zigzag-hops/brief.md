# Build brief: 2026-12-01-frog-zigzag-hops

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-773` (difficulty 5). Answer **10** (choice B,
index 1). Variant (same frog, first 50 jumps, how many land on a number greater than 7) answer **18**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on; the `captions` map writes negatives as `−10` (true minus sign). Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above
y ≈ 860.

Bank prompt (verbatim on the question card): "A frog starts at \(0\) on a number line. On jump number \(n\) it moves \(n\)
units: right on odd-numbered jumps and left on even-numbered jumps. So it goes to \(1\), then \(-1\), then \(2\), and so
on. Of its first 40 jumps, how many land on a number less than \(-10\)?"
Choices (in this order): A 9, B 10, C 11, D 19, E 20.

Hook pattern: **character + guess prompt** ("Pip the frog zigzags, every hop longer. Guess: how many land below minus
ten?"). No size claim, no method named, no choice ruled out. The frog is "Pip" only in the intro line; elsewhere "the frog".

## Global rules
- **Full question card AND the choice row (A 9 · B 10 · C 11 · D 19 · E 20) on screen by ~8 s**: bring both in at the
  start of `question` L1 ("Hi, I'm Vantee."), not when they're read.
- Never show 10 as an answer, a ✓, "jumps 22 … 40", the landing dots −11 … −20, "minus half the jump number" / `−n/2`,
  or "only even jumps" before sol1-pairs / sol1-count as listed below. The ✓ on choice B appears only at sol1-count L6.
- Pre-pause scenes (intro, question, asked, try1) show only jumps 1–3 (landings 1, −1, 2) and the −10 boundary. No
  landing spot below −10, no jump 20/22, no pairing.
- Never show the variant's answer 18, "8 to 25", "jump 15" or "jump 49" before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions only as `\dfrac` (never `\tfrac`).
  One equation per row: never chain (`40 − 22 = 18`, then a new row `18 ÷ 2 = 9`).
- Answer reveals (sol1-count L6, variant-answer L6): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Right jumps (odd) in primary `#0cc281`,
  left jumps (even) in secondary `#7b61ff`, everywhere.

## Shared visual: the number line
Horizontal axis, 6 px stroke `#333333`, integer ticks, labels 40 px under the ticks (only labelled ticks listed per scene;
the rest unlabelled). Jumps are arcs above the line (height ∝ √length, capped at 260 px) from start to landing, with an
arrowhead; landing spots are 22 px dots in the jump's color. A small frog sprite (simple green SVG, ~70 px) sits on the
current landing spot and hops along each arc as it's drawn (step from spot to spot; never tween along the axis).
The boundary −10: a red `#ef4343` dashed vertical line at x(−10), label "−10" in red, and a pale red band over x < x(−10)
labelled "less than −10".
- **Line A (pre-pause, sol1-table, sol1-pairs):** range −12 … 12, 0 at x = 960, 62 px/unit (x(−12) = 216, x(12) = 1704),
  y = 640. Labels: 0, −10 (and the spots as they're landed on).
- **Line B (sol1-count, sol2, traps):** range −21 … 21, 0 at x = 960, 38 px/unit (x(−21) = 162, x(21) = 1758), y = 600.
- **Line C (variant-answer):** range −26 … 26, 0 at x = 960, 30 px/unit, y = 600; boundary at +7 (red dashed, "7"), pale
  band over x > x(7) labelled "greater than 7".
Not a length problem: the answer is a count, so the axis is a plain to-scale number line (verify.py: nothing on it is used as
a ruler). Keep the boundary band empty of dots before the pause.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: Line A with the frog on 0 and the −10 boundary already drawn. On "zigzags" draw jump 1 (0→1, green), jump 2
(1→−1, purple), jump 3 (−1→2, green), quick (~0.4 s each). "Guess!" pill fades in on "Guess". Numbers on screen: 0, −10
(the spot labels 1, −1, 2 stay small/unlabelled here; they're said in question L4).

### question, 5 lines
Line A shrinks to the lower third (y ≈ 760, scale 0.7). At L1 start the full prompt card (top, y ≈ 90–420) and the choice
row (A 9 · B 10 · C 11 · D 19 · E 20, under the card) appear together.
- L2: highlight "starts at 0 on a number line"; the frog pulses on 0. Numbers: 0, 8 (from "AMC 8").
- L3: highlight "jump number n … moves n units"; then "right on odd" (green) and "left on even" (purple).
- L4: highlight "1, then −1, then 2"; replay jumps 1–3 with spot labels 1, −1, 2. Numbers: 1, −1, 2.
- L5: highlight "first 40 jumps" and "less than −10"; then each choice chip pops as it's read. Numbers: 40, −10, 9, 10, 11, 19, 20.

### asked, 2 lines
Right panel "What we know" (two rows) over Line A.
- L1: row "Follow every landing spot, check each one". No numbers.
- L2: the pale red band left of −10 brightens with label "farther left than −10 ✓"; a hollow dot ON −10 with a red
  tag "on −10: not less ✗". Numbers: −10.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-table (chapter "Solution 1: jumps in pairs"), 4 lines
Left: a table with columns "jump" | "move" | "lands on" (rows 64 px). Right/bottom: Line A, each row's jump drawn as it's said.
- L1: empty table header appears. No numbers.
- L2: rows `1 | +1 | 1` and `2 | −2 | −1`; draw both jumps. Numbers: 1, 2, −1.
- L3: rows `3 | +3 | 2` and `4 | −4 | −2`. Numbers: 3, 2, 4, −2.
- L4: rows `5 | +5 | 3` and `6 | −6 | −3`. Then the "lands on" column gets a soft glow on even rows (−1, −2, −3, purple)
  and odd rows (1, 2, 3, green): "Spot the pattern?" pill. Numbers: 5, 3, 6, −3.

### sol1-pairs, 4 lines
- L1: brackets group the table rows into pairs (1–2, 3–4, 5–6), each tagged `1 − 2 = −1`, `3 − 4 = −1`, `5 − 6 = −1`
  ("one step left"); on Line A, a purple "−1" step arrow under each pair. Numbers: 1, −1 (words "one longer", "one step";
  the pair tags show the digits of rows already on screen).
- L2: a rule card: "after an even jump: lands on −(jump number ÷ 2)", i.e. `−\dfrac{n}{2}`, then example row
  `jump 6 → −3`. Numbers: 6, −3.
- L3: rule card 2 (green): "after an odd jump: lands on a positive number"; highlight the odd rows' landings 1, 2, 3 on the
  right of 0. No new numbers (zero said as a word).
- L4: the odd rows dim; a purple banner "only even jumps can land below −10". Numbers: −10.

### sol1-count, 6 lines
Switch to Line B with the boundary at −10.
- L1: draw jump 20 landing on −10 (purple dot ON the red line), red tag "−10 is not less than −10 ✗". Numbers: 20, −10.
- L2: jump 22 → −11, the first dot inside the red band, green ring + tag "first one below!". Numbers: 22, −11.
- L3: step the frog through even landings −12, −13, … −20 (one dot per ~0.15 s; label jump numbers 24, 26, … 40 small above
  only the first two and the last). Numbers: 24, 26, 40, −20.
- L4: bracket under −11 … −20: "−11, −12, …, −20". Numbers: −11, −12, −20.
- L5: count the 10 dots one by one with a running counter 1…9 ticking, but **hold before showing the final count** (the
  counter freezes at "…?" at line end). No answer shown on this line.
- L6: counter lands on **10** (big, success green), choice B chip turns green with ✓ (strong beat; chime at line end).
  Numbers: 10.

### sol2 (chapter "Solution 2: count landing spots"), 6 lines
Line B again, fresh (no jump arcs, just spots).
- L1: title "every landing spot, all 40". Numbers: 40.
- L2: green dots pop on 1, 2, 3, … 20 (left to right, quick); labels 1, 2, 3 and 20. Numbers: 1, 2, 3, 20.
- L3: purple dots pop on −1, −2, … −20 (right to left); labels −1, −2, −20. Numbers: −1, −2, −20.
- L4: tag "each spot hit exactly once" (no doubled dots anywhere); the dots −11 … −20 glow inside the red band, bracket
  "−11 to −20". Numbers: −11, −20.
- L5: rows `20 spots left of 0` and, under it, `20 − 10 = 10` (the −1 … −10 dots dim with a bracket "−1 to −10");
  green "10 again!" badge. Numbers: 20, 10, −1, −10.
- L6: "When to use it" pill: "each spot hit just once → count spots, not jumps". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its choice letter + value; the voiced card full opacity, others dimmed.
Miniature Line B under the cards to point at.
- L1 (C 11): the jump-20 dot sits ON the red dashed line, red "✗ not less than −10"; the card's "11" struck. Numbers: 11, 20, −10.
- L2 (E 20): all 20 purple even-jump dots glow, then the 10 on −1 … −10 turn grey with tag "−1 to −10: not below".
  Row `20 even jumps` struck. Numbers: 20, 10, −1, −10.
- L3 (D 19): row `jumps 22 to 40: 19 jumps` (green+purple ticks for every jump 22…40). Numbers: 19, 22, 40.
- L4: the odd jumps' landings (green, 12…20) light up far right of 0; strike the 19 row. No new numbers.
- L5 (A 9): rows `40 − 22 = 18` then a separate row `18 ÷ 2 = 9` (never chained). Numbers: 9, 40, 22, 18.
- L6: fence picture: the jump numbers 22, 24, … 40 as posts with 9 gaps between them; "+1 for jump 22" makes 10 posts;
  strike the 9. Numbers: 22 (the posts are drawn, not labelled except 22 and 40 already on screen).

### variant (chapter "Your turn: fifty jumps"), 2 lines
Variant card: "Same frog, same rules. Of its first 50 jumps, how many land on a number greater than 7?" Line C below with
the boundary at +7 and the frog on 0. No choices, no hints. L1 numbers: 50. L2 numbers: 50, 7.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Fifty jumps: the answer"), 6 lines
Line C.
- L1: banner "even jumps → negative numbers, only odd jumps can work"; the left half dims. No numbers.
- L2: green dots: jump 1 → 1, jump 3 → 2, jump 5 → 3; rule row `lands on \dfrac{n + 1}{2}` ("add 1, then halve").
  Numbers: 1, 3, 2, 5.
- L3: jump 13 → dot ON the red line at 7, tag "✗ not greater"; jump 15 → 8, first dot in the band. Numbers: 13, 7, 15, 8.
- L4: dots 9 … 25 step in; last label "jump 49 → 25"; bracket "8 to 25". Numbers: 49, 25, 8.
- L5: row `25 − 7 = ?` (the result held back). Numbers: 25, 7.
- L6: `= 18` fills in, green badge "18 jumps" (chime at line end). Numbers: 18.

### recap (chapter "Recap"), 3 lines
- L1: card "Take a zigzag in pairs of jumps → a simple pattern pops out". No numbers.
- L2: card "Check the edge: less than −10 leaves out a landing on −10". Numbers: −10.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Leap on over to the next puzzle!" />`.

## Title + thumb-hook candidates
1. `40 Frog Jumps: How Many Land Below −10? | AMC 8 Patterns` (56) + "Right, Left, Right…" **← picked**
2. `Jump Right, Jump Left: How Many Below −10? | AMC 8 Patterns` (59) + "Frog on the Loose?"
3. `Zigzag Frog on a Number Line: Past −10? | AMC 8 Patterns` (56) + "Count the Landings?"
4. `Right 1, Left 2, Right 3…: Below −10? | AMC 8 Patterns` (54) + "Where Does It Land?"
5. `Frog Zigzags Left and Right: How Many Below −10? | AMC 8 Patterns` (65, too long) + "Pip's Hops?"
Picked #1: the concrete "40 Frog Jumps" + "−10" read on their own in the first 40 chars and carry the search words
(frog, jumps); #4 is catchier but hides "frog", which is what people search.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Right, Left, Right…"**. Figure: Line A big (range −12 … 12), frog sprite, arcs for
jumps 1–5 alternating green/purple growing (landings 1, −1, 2, −2, 3), and the red dashed −10 wall with the pale band
and a big "?" in it. No landing dots below −10, never 10, no choice row.
