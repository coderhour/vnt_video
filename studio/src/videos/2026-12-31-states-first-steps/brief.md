# Builder brief: 2026-12-31-states-first-steps (AMC 10 Core Strategies #6: States and first steps)

Read `.claude/skills/math-strategy/SKILL.md` → `math-formula/SKILL.md` → `math-explainer/SKILL.md` and follow math-explainer
steps 4–7. `narration.json` and `verify.py` are the contract: don't change any maths or meaning; reword a line only when TTS
mishears it, and list every reworded line. The `last-answer` / `challenge` scenes come from `challenges.py`, never by hand.
Structure, captions, SignOff, Thumb and PauseCard: copy from a built AMC 8 strategy video (`2026-11-24-parity`).

Voice: default. The equation lines have `captions` overrides; if you reword such a line, move its override to the new text.
Listen for the single letters p, w, x, y, z. Only "Hi, I'm Vantee." says the name.

80 lines, about 8 min. All coordinates are 1920×1080 pixels, y down. Line numbers start at 0 in each scene.

## Visual language

- **One colour per letter, everywhere** (state on the figure, letter in the equations, answer rows):
  p and w = purple `#7b61ff` (the start in demo / ex3), x = blue `#3b82f6`, y = amber `#f59e0b`, z = pink `#ec4899`.
  Ends: goal / win = green `#21c45d`, other end / lose = red `#ef4343`. Neutral ink for everything else.
- **State bead**: a round bead (radius 44) with its letter; a small label under it says what it is ("1 token", "B or D").
  An **end** is a rounded square with its value: 1 or 0.
- **First-step branches**: arrows leaving one bead, each with its chance on it. Each arrow lights as the voice says it, and its term
  drops into the equation row in the bead's colour.
- **Signature motion, the merge**: twin positions slide together (~20 frames), overlap, and become ONE bead with one letter (small pop).
  Use it in `steps` 1, `ex2-solve` 1, `ex3-solve` 2–3, `traps` 3.
- **Loop arrow**: a curved arrow back to an earlier bead, drawn with a slow glow, whenever the voice says "back" or "again".
- Bug = small drawn beetle (not an emoji font); a move takes ~10 frames, with a small hop.
- Fractions in KaTeX. Each algebra step is its own row; finished rows dim to 45 % but stay.

## Scenes

- **intro**: frame 0 = a coin mid-screen (960, 460), radius 150, showing H, two player cards: "You" left (360, 460), "Friend" right (1560, 460).
  Line 0: the coin flips on alternate sides; chip "first head wins" at (960, 760). Line 1: "You flip first" arrow on the left card, big "Your chance = ?".
  Show no fraction here. Line 2: name line. Line 3: a tree tail–tail–tail running off the right edge with "…", then the title card
  "States and first steps".
- **signals**: three cards, trigger phrase highlighted (Mark sweep): 0 "They take turns **until** someone wins" and "A bug walks **until** it gets home";
  1 "Each minute it moves **at random** to a neighbor", with a tiny three-dot triangle and a dot that returns to an old spot;
  2 "**What is the chance** it ends at C?" and "**Average number** of steps?".
- **steps**: four rows: ① List the states, one letter each ② Merge twins ③ One step from each → an equation ④ Solve.
  Line 0 row ①, line 1 row ② with a mini merge (two dots into one bead), line 2 rows ③ then ④ on their words.
- **demo**: left half = the map, right half (x from 1040) = equations. "Your turn" bead p at (260, 440); "Friend's turn" plain grey bead at (260, 760).
  Ends at x = 760: "You win" 1 at (760, 440), "You lose" 0 at (760, 760).
  Line 1: arrow p → win, labelled H 1/2. Line 2: arrow p → friend, T 1/2, then friend → lose, H 1/2. Line 3: loop arrow friend → p, T 1/2, curving on the left;
  label "same state: p". Line 4: the two T arrows glow, `1/2 × 1/2 = 1/4`. Line 5: `p = 1/2 + 1/4 p`, each term flying from its arrow.
  Line 6: rows `3/4 p = 1/2`, `p = 2/3`; the last one in an answer box with a chime.
- **safe**: line 0: the demo map, small, with its branches lit one after another. Line 1: coin with a crossed-out "memory" bubble; after T, T the p bead glows.
  Line 2: bars "still playing": 2 tails `1/4`, 4 tails `1/16`, then unlabelled bars shrinking, "→ 0". Line 3: three small maps (tokens, pyramid, dots) with the farthest
  spot's shortest way out drawn, one label on the dots: "at most 4 steps". Line 4: "never reaching an end: chance 0" and "averages are finite ✓".
- **ex1**: a track of four spots at y = 420: 0 at x = 240, 1 at x = 560, 2 at x = 880, 3 at x = 1200. Spots 0 and 3 are ends (red, green), a token stack on the
  current spot. Line 0: Zoe at 1, arrows "+1: 2/3" to the right, "−1: 1/3" to the left. Line 1: ends get flags "stop", question chip "reaches 3 = ?".
  Line 2: beads appear on 1 and 2. Line 3: x on spot 1, y on spot 2, values 1 on spot 3, 0 on spot 0.
  Line 4: arrows from x: 2/3 to y, 1/3 to 0; row `x = 2/3 y` (equations at y ≥ 580). Line 5: arrows from y: 2/3 to 3, 1/3 back to x (loop arrow).
  Line 6: `y = 2/3 + 1/3 x`. Line 7: the `2/3 y` chip slides into x's place: `y = 2/3 + 1/3 · 2/3 y = 2/3 + 2/9 y`.
  Line 8: `7/9 y = 2/3 = 6/9`, `y = 6/7`. Line 9: `x = 2/3 · 6/7 = 4/7`, answer box.
- **ex2 / try2**: pyramid drawn in 3D, all 8 edges, no letters needed yet except A–D and T: A (360, 740) front left, B (820, 800) front right,
  C (960, 620) back right, D (500, 560) back left, T (660, 240). Edges AD, DC, DT are dashed (hidden). Bug at A.
  Line 1: the three edges at A (to B, D, T) glow, each labelled 1/3. Line 2: C gets a green ring, T a red ring. Choices A 1/8, B 2/9, C 2/7, D 3/7, E 1/2.
  PauseCard with `<Countdown seconds={5}>`.
- **ex2-solve**: the pyramid flattens into a top view on the left (the "map"): A (260, 780) bottom left, B (740, 780) bottom right, C (740, 300) top right,
  D (260, 300) top left, T (500, 540) centre; sides and the four lines to T. Equations from x = 1000.
  Line 0: C = green 1, T = red 0. Line 1: bead x on A; dashed mirror line A–C, B and D blink and both become amber y beads (keep both spots on the map, joined by a
  thin amber link "twins"). Line 2: three arrows from A, 1/3 each; `x = 1/3·0 + 2/3 y`. Line 3: three arrows from B, 1/3 each: C, T, back to A (loop).
  Line 4: `y = 1/3 + 1/3 x`. Line 5: `x = 2/3 (1/3 + 1/3 x) = 2/9 + 2/9 x`. Line 6: `7/9 x = 2/9`, `x = 2/7`, choice C green (chime).
- **ex2-check**: line 0: 1/8 red, map with only the A→B arrow lit, `x = 1/3 y` crossed out, `2/3 y` beside it. Line 1: 2/9 red, one path A→B→C (`2/3 × 1/3`) lit and the loop arrow
  back to A missing (dashed red). Line 2: 3/7 red on the y bead "from B"; 1/2 red "2 ends ≠ 50–50".
- **ex3 / try3**: the dot grid left: x = 260, 500, 740; y = 300, 540, 780. All 12 lines between neighbors. Bug at the start (260, 780) bottom left; goal (740, 300)
  top right with a green flag. Line 1: the start's two lines glow, small label "each line equally likely". Line 2: "average minutes = ?". Line 3: many small clock chips averaging into one.
  Choices A 4, B 16, C 17, D 18, E 30. PauseCard.
- **ex3-solve**: grid stays left, equations from x = 960.
  Line 0: "8 dots → 8 letters?" with a grey ? on each dot. Line 1: a distance number on every dot: 4 at (260, 780); 3 at (500, 780), (260, 540);
  2 at (500, 540), (260, 300), (740, 780); 1 at (740, 540), (500, 300). Line 2: the three 2-dots glow amber; from each, the closer lines green and the farther lines grey
  (centre: 2 and 2; the corners: 1 and 1), label "1/2 closer, 1/2 back". Line 3: the merge; mirror line start–goal for the other two pairs.
  Line 4: beads w (the 4-dot), x (3-dots), y (2-dots), z (1-dots), goal 0; a chain w – x – y – z – 0 appears under the header on the right,
  beads at y = 230, x = 1020, 1200, 1380, 1560, 1740. From here arrows are drawn on BOTH the grid and the chain.
  Line 5: "+1 minute per move" tag; `w = 1 + x`. Line 6: x's arrows: 1/3 to w (loop), 2/3 to y. Line 7: `x = 1 + 1/3 w + 2/3 y`. Line 8: `y = 1 + 1/2 x + 1/2 z`.
  Line 9: z's arrows 1/3 to 0, 2/3 to y (loop); `z = 1 + 2/3 y`.
  Line 10: rows `3x = 3 + w + 2y`, `3x = 3 + (1 + x) + 2y`, `2x = 4 + 2y`, `x = y + 2`, quick, one after another.
  Line 11: `2y = 2 + x + z`, then `2y = 2 + (y + 2) + (1 + 2/3 y) = 5 + 5/3 y`. Line 12: `6/3 y − 5/3 y = 5`, `1/3 y = 5`, `y = 15`.
  Line 13: `x = 15 + 2 = 17`, `w = 1 + 17 = 18`; the numbers land in the chain beads; choice D green (strong beat, chime, confetti).
  If the rows don't fit, clear lines 5–9 to a compact four-row card at the top right before line 10.
- **ex3-check**: line 0: 4 red, one straight 4-move path; 17 red on the x bead, "+1 missing". Line 1: 16 red: chain with 1/2, 1/2 at x and z crossed out; z's true 1/3 and 2/3 shown.
  Line 2: 30 red: at x, "2/3 back" crossed out, "1/3 back" beside it.
- **traps** (red cards): line 0: two mini rows `average: w = 1 + x` ✓ and `chance: x = 1 + 2/3 y` ✗. Line 1: table: goal = 1 for a chance, goal = 0 for steps left.
  Lines 2–3: the ex2 map, the green 1 moves from C to B; the old B–D link snaps red; mirror line B–D, A and C get joined as twins. No answer number here.
  Line 4: "How many ways?" → label "Core Formula: Recursion". Line 5: "exactly 3 moves" with three arrows and a stop sign, "follow the moves".
- **tips**: line 0: "all ends add up to 1". Line 1: pyramid with bar `5/7` (top, red) + `2/7` (C, green) = `1`. Line 2: coin row "goal: H H", two beads labelled "last flip: not H" and "last flip: H"
  (the start counts as "not H"), no numbers.
- **summary** (screenshot frame): title "States and first steps"; SIGNALS: "until" · random moves between a few situations · a chance or an average;
  STEPS: 1 list the states 2 merge twins 3 one step from each 4 solve; ENDS: chance → goal 1, steps → goal 0, "+1 per move"; examples in one line each: tokens 4/7 · pyramid 2/7 ·
  dots 18; hook "No last turn? Take the first one." Then `SignOff` on the last line, text "Happy solving!".

Every number said is on screen on its line; add no others.

## Thumbnail (`Thumb`)

Chip "AMC 10 Strategy", hook "Who Has the Edge?" (last word red), two player cards with the coin H between them and a looping arrow. No fraction.

## Short (`short/`, math-short + math-formula "Short" + math-strategy differences)

Chip "Core Strategy", 30–40 s: `hook`: "Math strategy! First head wins, and you flip first. What's your chance?" → `steps`: the demo map with the loop arrow, then `p = 1/2 + 1/4 p`,
`p = 2/3` (the strongest motion: the loop arrow) → `use`: Example 1's track, `4/7` → `reveal` (written by `challenges.py`: the 3×3 dots). Last frame = frame 0's two cards and coin.

## Neutral content

The video and short never name a contest: `badge="Core Strategy"`, "Core Formula: <name>" labels. AMC 10 only in title, description, tags and the thumbnail chip.

## As built (Dec 31)

- Every map (positions, arrows, chances, letters, values) is data in `graphs.json`; `verify.py` checks it against the models. Arrows are always drawn for a whole state, so its chances add up to 1.
- Maps moved up to stay clear of the two-line captions; the pyramid in ex2 / try2 sits under a full-width question card.
- ex3-solve: twins are merged by copies that slide from the grid into one bead of the chain; at line 10 the grid leaves and the four equations take its place on the left.
- demo lines 1-3: coin rows H / T H / T T on the right. safe line 0: two ticks instead of a second build of the map.
- Thumb hook is the opening's question, "First Head Wins. Your Chance?" (BUILD10), not "Who Has the Edge?".
- No short (app preview only).
