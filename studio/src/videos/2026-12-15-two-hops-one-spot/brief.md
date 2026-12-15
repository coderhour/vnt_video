# Build brief: 2026-12-15-two-hops-one-spot

AMC 10-style explainer (app-first, `"mp4": "pending"`), question `amc_practice_amc10_mock_test_template:c1-671` (difficulty 5).
Answer **5/32** (Choice C, index 2): 40 of the 256 functions. Variant (f on {1,2,3}) answer **1/3** (9 of 27).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list every
reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-arrows-to-homes`** (f(f(x)) = f(x), counted with "homes" and "teams/captains"). Same topic, different
problem. Keep visuals different: NO "home" icons, no team/captain groupings, no list of home sets. This video's look is a
**hub with two concentric rings** (target style) and, in solution 2, an **output-set** panel.

Bank prompt (verbatim on the question card): "A function \(f\) from \(\{1, 2, 3, 4\}\) to \(\{1, 2, 3, 4\}\) is chosen at random,
with all \(256\) such functions equally likely. What is the probability that \(f(f(x))\) has the same value for every \(x\)?"
Choices (in this order): A \(\dfrac{1}{16}\), B \(\dfrac{1}{8}\), C \(\dfrac{5}{32}\), D \(\dfrac{3}{16}\), E \(\dfrac{1}{4}\) (use `\dfrac`, ≥ 48 px).
The narration adds the character Ruth (she picks the function); the card text stays verbatim.

Hook pattern: **number prompt** ("Put a fraction on her odds now!"): asks for a number, makes no size claim, rules out no choice,
names no method.

## Global rules
- **Never label the hub "c"** (or any letter): the answer is Choice C. The hub is a dot with a gold/green star ring and the word
  "hub" beside it. Ring labels are words: "ring 1", "ring 2".
- Before sol1-list L8 ("Five over thirty-two!") never show 5/32 highlighted or a ✓ on chip C (40/256 first appears in L6). "10 per hub" first appears in
  sol1-list L6, "40" in sol1-list L6. The reveal L8 highlights choice chip C + "5/32" in success green `#21c45d`, chime at the END of L8.
- **No hub-and-ring picture and no function that has the property before try1 ends.** Pre-pause figures use only the
  non-example f = (1→2, 2→3, 3→1, 4→1) (verify.py `intro_f`), drawn with the 4 dots on a plain square, not on rings.
- Variant: never show 9, 27-as-a-fraction result, or 1/3 before variant-ans L2/L3; "1/3" only on variant-ans L3 (own line,
  chime at its end). The variant and try2 cards show only the variant question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One equation per row, never chained
  (write `1 + 6 + 3 = 10` and then `4 × 10 = 40` as two rows). Use `\dfrac` (never `\tfrac`).
- Arrows: each number has exactly ONE outgoing arrow (a function). A self-arrow is a small loop on the dot. Arrowheads must be clear
  at 0.25 scale. Never animate an arrow sliding through invalid targets: arrows appear (draw-on) at their target.
- Trap cards use error red `#ef4343`; correct counts success `#21c45d`. Primary `#0cc281`, secondary `#7b61ff`.
- Full question card AND the choice row on screen by ~8 s: the card + chips enter at the START of `question` (≈ 5 s), before
  they are read; lines then only highlight.

## Shared visual: hub + rings (solution scenes)
Left stage, center (520, 470). Hub dot r = 46 at the center (star ring). Ring 1 = dashed circle radius 190, ring 2 = dashed
circle radius 340 (faint grey `#cfd6dd`, 3 px). Number dots: white disc r = 40, number 52 px bold, border 4 px `#333`.
Place a number at angle θ on its ring (θ measured screen-style, 0 = right). Ring-1 dots: θ ∈ {-90°, 30°, 150°} spots;
ring-2 dots go at the same θ as the ring-1 dot they point to (offset ±25° if two share it). Arrows: 6 px, `#7b61ff`,
straight, stopping at the target disc's edge; hub self-loop above the hub dot. The right half (x ≥ 1000) holds equation rows.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: four dots 1, 2, 3, 4 at the corners of a square (centers (760,300), (1160,300), (1160,700), (760,700)), arrows of the
non-example 1→2, 2→3, 3→1, 4→1, a "random?" dice-style shuffle shimmer on the arrows (they re-draw once to this same
function, deterministic). Small pill top-right "f : {1,2,3,4} → {1,2,3,4}". On "Put a fraction on her odds" a pill "Your
fraction?" with a blank "□/□". Numbers on screen: 1–4 (dot labels).

### question, 6 lines
At L1 the square figure shrinks to the left (scale 0.55, centre (330, 420)); the full prompt card (right, x 700–1860) and the
choice row (five chips under it, y ≈ 700) enter together.
- L2: highlight "from {1,2,3,4} to {1,2,3,4}". L3: highlight "256" and "equally likely". Numbers: 256.
- L4: highlight "f(f(x)) has the same value for every x".
- L5–L6: chips A, B, C then D, E pulse as each is read.

### asked, 1 line
Under the small figure: two-step trails for the non-example animate one at a time: `1 → 2 → 3`, `2 → 3 → 1`, `3 → 1 → 2`,
`4 → 1 → 2` (endings 3, 1, 2, 2: not all the same, red ✗ small). Right: row "Goal: every start ends on ONE shared spot".
Numbers: 1–4 only.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-rings (chapter "Solution 1: a hub and two rings"), 7 lines
- L1: a fresh four-dot picture; arrows draw one at a time from each dot ("one arrow out of every number"). Use dots only, no
  targets yet: show one single arrow 2→3 as the example of "number → output".
- L2: the hub appears: star dot labelled "hub", with a caption tag "every two-step trip ends here".
- L3: a generic dot "y" is NOT used (no letters). Instead: a dot with an incoming arrow glows ("landed on"), and a dashed
  two-step trail shows: someone → it → next step.
- L4: that glowing dot's next arrow goes straight to the hub. Row: "landed on ⇒ points at the hub".
- L5: hub self-loop draws. Row: "the hub points to itself".
- L6: rings fade in (ring 1, ring 2 labels). Example arrows: one ring-1 dot → hub, one ring-2 dot → that ring-1 dot. A red ✗ on a
  ghost arrow into the ring-2 dot ("nothing may point at ring 2").
- L7: trips animate: ring 2 → ring 1 → hub (2 steps), ring 1 → hub → hub, hub → hub → hub. Green ✓.

### sol1-list, 8 lines (hub = 1)
Hub dot shows "1". The other numbers 2, 3, 4. Right panel: a case list; each case gets a mini ring picture (scale 0.45,
stacked at x 1000–1860) plus its count.
- L1: "hub = 1", dots 2, 3, 4 waiting at the edge. Numbers: 1, 3.
- L2: case 1: 2, 3, 4 all on ring 1 → hub. Count "1". Numbers: 1.
- L3: case 2: cycle the 6 pictures (ring-2 dot: 2, 3, 4 = "3 ways"; it points at either of the other two = "2 ways");
  row `3 × 2 = 6`. Numbers: 3, 2, 6.
- L4: case 3: two ring-2 dots both pointing at the last number; cycle the 3 choices of the ring-1 number; row "3 ways".
  Numbers: 3.
- L5: case "all three in ring 2": the three dots on ring 2 with arrows having nowhere to land (ring 1 empty), red ✗.
  Numbers: 3 (as "all three").
- L6: rows `1 + 6 + 3 = 10` (per hub) then `4 × 10 = 40` then `\dfrac{40}{256}`. Numbers: 1, 6, 3, 10, 4, 40, 256.
- L7: row `\dfrac{40}{256} = \dfrac{5}{32}` builds with "÷ 8" on top and bottom, but the RESULT 5/32 is shown only at the
  start of L8 (L7 shows `\dfrac{40 ÷ 8}{256 ÷ 8} =` and a "?" box). Numbers: 8.
- L8: "5/32" pops in the box, chip C highlighted green + `Answer` badge, chime at the END. Numbers: 5, 32.

### sol2-outputs (chapter "Solution 2: list the outputs"), 9 lines
Visual: an "outputs" tray (a rounded box, top-left x 120–880, y 160–300) that shows the SET of outputs as dots; below it the
four-dot arrow picture. Right panel equation rows.
- L1: tray labelled "set of outputs"; a sample good function's outputs drop into it.
- L2: hub in the tray; a second output dot in the tray, and the pointer to it shown OUTSIDE the tray (not an output) — row
  "a 2nd output needs a pointer that isn't an output".
- L3: try two extra outputs: hub + 2 outputs + 2 pointers = 5 slots vs 4 numbers; row `1 + 2 + 2 = 5 > 4`. Numbers: 2, 5
  (say "five numbers"; the row may show the 1 + 2 + 2 breakdown in grey as the "where from").
- L4: row "1 output: everyone → hub": `4` functions. Numbers: 1, 4.
- L5: row `4 × 3 = 12` pairs (hub, other output). Numbers: 2, 4, 3, 12.
- L6: the other output → hub; the last two dots each flip between "hub" and "other output" toggles.
- L7: rows `2 × 2 = 4` then `4 − 1 = 3` (the crossed-out pattern: both pick the hub). Numbers: 2, 4, 1, 3.
- L8: rows `12 × 3 = 36` then `36 + 4 = 40` ✓. Numbers: 12, 3, 36, 4, 40.
- L9: tip card "Pick this route when a problem asks which values a function can take."

### traps (chapter "Common traps"), 8 lines
Trap cards in red, one per choice, each "x/256" next to the choice chip.
- L1: chip A `\dfrac{1}{16} = \dfrac{16}{256}`. L2: `1 + 3 = 4`, `4 × 4 = 16` (case-two row struck out). Numbers: 1, 16, 256, 3, 4.
- L3: chip B `\dfrac{1}{8} = \dfrac{32}{256}`. L4: the case-three "3 ways" shown as "1", row `1 + 6 + 1 = 8`, `8 × 4 = 32`.
  Numbers: 8, 32, 256, 1, 6, 4.
- L5: chip D `\dfrac{3}{16} = \dfrac{48}{256}`. L6: `12 × 4 = 48` with the "− 1" struck. Numbers: 3, 16, 48, 256, 12, 4.
- L7: chip E `\dfrac{1}{4} = \dfrac{64}{256}`. L8: hub 1 with the chain 2 → 3 → 4 → 1 drawn (three steps, counted "1, 2, 3"),
  a "3 steps" tag in red. Numbers: 1, 4, 64, 256, 2, 3.

### variant (chapter "Your turn: a variant"), 1 line
Card: "f : {1, 2, 3} → {1, 2, 3}, chosen at random. Chance that f(f(x)) is the same for every x?" (no choices). Three dots.
### try2 (pause, hold 5): `<Countdown seconds={5}>`, variant card visible.
### variant-ans, 3 lines
- L1: hub = 1 on a mini ring picture: (a) 2, 3 → hub; (b) 2 → 3 → hub; (c) 3 → 2 → hub; rows `1 + 2 = 3`. Numbers: 2, 3.
- L2: rows `3 × 3 = 9`, `3^3 = 27`, "? box". Numbers: 3, 9, 27.
- L3: `\dfrac{9}{27} = \dfrac{1}{3}` big green, chime at the END. Numbers: 1, 3.

### recap (chapter "Recap"), 2 lines
- L1: the hub + rings picture again with the sentence "Two steps always meet ⇒ every output points straight at the hub."
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Draw four dots tonight and test some arrows in two steps. Have a great week!" />`

## Figures / off-scale
No lengths or areas anywhere (arrow diagrams only), so there is no to-scale concern. Check: no figure accidentally shows a
function with the property before the pause (only the non-example).

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Two Hops, One Spot?"**. Figure: the four dots on the square with the non-example
arrows plus a big "?" where trips end; no rings, no hub star, no fraction, no choices. Title and hook share no words.

## Title + thumb pairs
1. f(f(x)) Is Constant: What Are the Odds? | AMC 10 Probability / Two Hops, One Spot?  ← picked
2. Random Function, Two Steps, One Value? | AMC 10 Probability / Where Do Arrows Meet?
3. 256 Functions: When Is f(f(x)) Constant? (62 chars, too long)
4. Apply f Twice, Always One Answer? | AMC 10 Probability / Same Spot Every Time? (too close to "Apply f Twice, Lose No Values")
5. Ruth's Random Function: Two Steps, One Value? | AMC 10 Probability (too long)
Pick 1 over 2: "f(f(x))" and "constant" are what a searcher types; 2 has no search term.
