# Build brief: 2026-12-28-tea-milk-rounds-to-45

Question `amc_practice_amc10_algebra_template:c6-063` (AMC 10, level 4). Answer **D = 6** (index 3). Variant (50 mL pours, at least 49 mL) answer **4**.
Parent: `2026-12-25-juice-three-rounds`. `narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene).
1920x1080, stage above y = 860, rows end before x = 1880, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 4", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Cup A holds \(100\) mL of tea and cup B holds \(100\) mL of milk. One round means: pour \(20\) mL from A into B and stir, then pour \(20\) mL from B back into A and stir. After how many rounds does cup A first contain at least \(45\) mL of milk?"
Choices: A \(3\), B \(4\), C \(5\), D \(6\), E \(7\).

## What differs from the parent
- Cups of tea and milk, not bottles of juice and water. We track what A GAINS (milk, from 0 up), not what it loses. **A is on the LEFT of the number line, B on the right** (the parent is the other way round).
- Pours are 1/5 of a cup: A is 5 scoops, B is 6 while it holds 120 mL. Factors 5/6, then 4/5, so 2/3 per round (parent: 4/5, 3/4, 3/5).
- The question asks for the number of ROUNDS, so solution 1 is a 6-row table and solution 2 ends with "gap 10 or less". New scenes: `sol1-rounds3to6`, `sol2-goal`.
- All trap stories and the variant are new. Leave no parent text: juice, water, bottle, liter, 1/4, 3/5, 27/64, 76/125, 17/32.

## Not on screen too early
- No milk readout, percent or gauge on the cups before sol1-round1 beyond "100 mL tea", "100 mL milk", "20 mL". Any demo pour stops after ONE round, and no round counter runs past 1.
- 16 2/3: not before sol1-round1 L1. 27 7/9: not before sol1-round2 L2. Table rows 3 to 6 open one by one as their round is spoken; no empty numbered rows waiting (six empty rows give the answer away).
- 6 as the answer, or a mark on choice D: not before sol1-rounds3to6 L3. The neutral choices row is the only exception.
- Factor 2/3 not before sol2-shrink L4. Variant factor 1/3 not before variant-sol L3; variant answer 4 not before L6. Do not prepare four empty variant rows.
- "A" and "B" are cups AND choices: always write "Cup A" / "Cup B" on the cups, and show choices as chips with their value, never a lone letter chip beside a cup.

## Figure: two cups (one shared component, volumes to scale)
- Straight-sided glasses, interior width 260, 3.6 px per mL, floor y = 780: 80 mL level y = 492, 100 mL y = 420, 120 mL y = 348, rim y = 310.
- Cup A interior x 180-440, Cup B interior x 620-880, labels at y about 830. Right panel x 980-1860 for the table and equations.
- Colour = straight blend from tea brown (0 % milk) to milk cream (100 % milk) by the exact fraction in `verify.py`, uniform in a stirred cup, with a dark outline so the cream reads on the light background. Never tea and milk as separate layers.
- Scoops = dashed lines every 72 px, equal 20 mL amounts of the SAME mix. Only exception: the unmixed moment in sol2-shrink L0 and L2.
- A pour: one 72 px scoop leaves the top, travels on an arc labelled 20 mL, lands on top, then the target blends. Levels: A 420 -> 492 -> 420, B 420 -> 348 -> 420.

## Scenes
- **intro**: both cups full to 100 mL from frame 0. L0 two curved arrows between them, "20 mL". L1 a glow round cup A, "almost half milk?", no number.
- **question**: full card (prompt verbatim, 48 px) at the right from L0, cups left; each sentence is highlighted as it is read. L1 pour A to B, stir. L2 pour B to A, stir. L3 highlight "first" and "at least 45 mL of milk".
- **asked**: L0 nothing new. L1 glow on cup A, "milk in cup A: 45 mL or more, first time", the five choice chips are already up (from the question scene, frame 240).
- **try1**: countdown, card and choices visible.
- **sol1-rules**: L1 A's scoops numbered 1-5, scoop 5 travels to B, "A keeps 4/5 of its milk" (words only: A has no milk yet; the fact is for later rounds). L2 B's scoops 1-6, scoop 6 goes back, "B gives back 1/6 of its milk". L3 strip of length 100 split in two, "milk in A + milk in B = 100 mL". Keep the three facts as small cards.
- **sol1-round1 / round2 / rounds3to6**: cups left, one table right: "A keeps (x 4/5)", "B has (100 - that)", "B gives back (x 1/6)", "A now has". Earlier rows stay, dimmed. In rounds 1 and 2 show the working below the table.
  - round1: L0 `0`, `100`. L1 `100/6 = 16 2/3`. L2 `0 + 16 2/3 = 16 2/3`.
  - round2: L0 `4/5 x 16 2/3 = 4/5 x 50/3 = 40/3 = 13 1/3`. L1 `100 - 13 1/3 = 86 2/3`, `1/6 x 260/3 = 130/9 = 14 4/9`. L2 `13 3/9 + 14 4/9 = 27 7/9`. L3 two gain bars: `+16 2/3`, then `+11 1/9`.
  - rounds3to6 (one decimal, header "rounded"): L0 row 3 `22.2 | 77.8 | 13.0 | 35.2`. L1 row 4 `28.1 | 71.9 | 12.0 | 40.1` on "round four", row 5 `32.1 | 67.9 | 11.3 | 43.4` on "round five", `43.4 < 45`. L2 row 6 `34.7 | 65.3 | 10.9 | 45.6`, `45.6 > 45`. L3 answer reveal, choice D green, chime, confetti.
- **sol2-line**: number line "percent milk", 0 at x = 260, 100 at x = 1660 (14 px per percent), y = 560. A = brown marker "Cup A" above the line, B = purple-outlined cream marker "Cup B" below it. L0 the line. L1 the markers land on 0 and 100. L2 bracket "gap = 100".
- **sol2-shrink** (small cups on top, line below; this is round 1):
  - L0 A's marker stays at 0; B = 5 milk scoops + 1 tea scoop, unmixed for this line, then blends. L1 B slides 100 -> 83 1/3 (x 1660 -> 1426.7), six equal ticks on the old gap, `gap x 5/6`.
  - L2 A = 4 tea scoops + 1 scoop of B's mix, then blends. L3 A slides 0 -> 16 2/3 (x 260 -> 493.3), five equal ticks on the current gap, `gap x 4/5`. L4 `4/5 x 5/6 = 20/30 = 2/3`, rule card "each round: gap x 2/3".
- **sol2-goal**: L0 both cups at the 100 mL line, "1 percent of 100 mL = 1 mL". L1 a fresh line: A at 45 (x 890), B at 55 (x 1030), bracket `55 - 45 = 10`. L2 A nudges right, B left, bracket shrinks; `gap <= 10 = 1/10 x 100`. The markers never meet at 50.
- **sol2-finish**: L0 `(2/3)^5 = 32/243`, five x 2/3 chips. L1 `1/10 of 243 = 24.3`, `32 > 24.3`, "too big". L2 a sixth chip, `32/243 x 2/3 = 64/729`. L3 `1/10 of 729 = 72.9`, `64 < 72.9`, "6 rounds" with chime. L4 two chips "a few rounds: track the milk", "many rounds: use the gap".
  If the markers move here, (A, B) after rounds 1-6 are x = (493.3, 1426.7), (648.9, 1271.1), (752.6, 1167.4), (821.7, 1098.3), (867.8, 1052.2), (898.5, 1021.5).
- **traps**: chips row, one card per choice.
  - A (L0-L1): `16 2/3 + 16 2/3 + 16 2/3 = 50`; on L1 the A to B arrow with a drop of milk in it.
  - B (L2): "nothing leaves A?" row `16.7 -> 30.6 -> 42.1 -> 51.8` in red (each step adds 1/6 of the milk not in A). Beside it, the true value after round 4: `40.1`.
  - C (L3): `43.4 < 45`. E (L4): `round 6: 45.6`, `round 7: 47.1`, the word "first" underlined.
- **variant**: fresh cups, 100 mL each; arrows labelled 50 mL from L1; full text card: "Cup A: 100 mL of tea. Cup B: 100 mL of milk. One round: pour 50 mL from A into B and stir, then 50 mL from B back into A and stir. After how many rounds does cup A first contain at least 49 mL of milk?" (complete by L1). **try2**: countdown, card visible.
- **variant-sol**: cups at 2.8 px per mL here, so 150 mL = 420 px fits (floor 780, level y = 360); a scoop is 140 px. L0 B = 2 + 1 scoops. L1 B 100 -> 66 2/3, `gap x 2/3`. L2 A = 1 + 1 scoops, A 0 -> 33 1/3, `gap x 1/2`. L3 `1/2 x 2/3 = 1/3`. L4 `51 - 49 = 2`, `gap <= 2`. L5 `100 / (3 x 3 x 3) = 100/27`, about 3.7, more than 2. L6 `100/81`, about 1.2, less than 2, "4 rounds", chime.
- **recap**: L0 both markers closing in on 50, never touching. L1 card "each round: gap x the same number". L2 `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 3: every round adds 16 2/3 · B 4: nothing leaves A (gains 1/6 of B's milk, 51.8 at round 4) · C 5: 43.4, one round short · E 7: enough milk (47.1), but not the first time.

## Thumb
Chip "AMC 10 Practice", hook **"Pour, Stir, Repeat"** ("Repeat" red). Figure: the two cups, brown and cream, both at 100 mL, two curved arrows between them, "20 mL" on each. No round count, no gap, no 2/3.
Title + hook pairs considered:
1. "How Many Rounds Until Tea Is 45% Milk? | AMC 10 Algebra" + "Pour, Stir, Repeat" (chosen)
2. "Tea and Milk Trade Places | AMC 10 Mixture Problem" + "When 45 mL?"
3. "20 mL There, 20 mL Back | AMC 10 Algebra" + "How Milky?"
4. "The Shrinking Pour Trap | AMC 10 Word Problem" + "Tea or Milk?"
5. "Two Cups, One Spoonful Swap | AMC 10 Mixtures" + "Count the Rounds"
Pair 1 beats pair 2: its title asks the whole question, and the hook adds the action without repeating a word.

## As built
- Table in sol1-round1/2 and rounds3to6 uses 328 px columns; rows 1-2 stay as dimmed fractions in rounds3to6. sol2-shrink's two cards sit side by side (x 560 and 1240, y 285); number line at y 700.
- sol2-goal draws the cups first (L0), then fades them for the fresh line (L1). variant-sol keeps the right column in rows: L1/L2 factors side by side, L3 product, L4 `51 - 49 = 2`, L5 and L6 results lower down; chime at the end of L6.
- Thumb hook is three lines "Pour, / Stir, / Repeat" ("Repeat" red).
