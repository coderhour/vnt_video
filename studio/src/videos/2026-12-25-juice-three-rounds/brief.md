# Builder brief: 2026-12-25-juice-three-rounds

Question id: `amc_practice_amc10_mixed_template:c4-105` (AMC 10, level 4)
Prompt: Bottle A holds 1 liter of juice and bottle B holds 1 liter of water. One round means: pour 1/4 liter from A into B and mix well, then pour 1/4 liter from B back into A and mix well. After 3 rounds, what fraction of the liquid in bottle A is juice?
Choices: A 27/64 · B 76/125 (correct) · C 17/25 · D 3/4 · E 4/5
Core trick: the gap between the two juice fractions shrinks by the same factor (3/5) every round, while the fractions always add to 1.
Variant: pours of 1/3 liter, 4 rounds: gap × 1/2 per round, answer 17/32.
Hook pattern: trap-first (as assigned). Every number is asserted in `verify.py`.

## Global rules
- Never show 76/125 (or 304/500, 152/125) as a result before `sol1-round3` line 3; the choices row (all five, neutral, same style) is the only exception. No mark on choice B before `sol1-round3` line 4.
- Never show 4/5 or 17/25 as a running result before its line in `sol1-round1` / `sol1-round2`. In the question, asked and pause scenes, no percent, fraction or gauge on the bottles beyond "1 L juice", "1 L water", "1/4 L". An animated demo pour there must not show a juice readout.
- Never show 17/32, 1/16 or the variant's factor 1/2 before `variant-sol` line 4 (17/16 and 17/32: line 5).
- `27/64` may be shown in the intro: it is the trap, red, never with a check mark.
- Two things are called A and B: bottles and choices. Always write "Bottle A" / "Bottle B" on the bottles, and show choices as chips with the value; never a lone letter "A" chip next to a bottle.
- Fractions with `\dfrac`, digits at least 48 px. Stage above y = 860; rows end before x = 1880.

## Figure: two bottles (one shared component, volumes to scale)
- Interior width 260, 90 px per quarter liter, so 1 L = 360 px high and 5/4 L = 450 px. Interior floor y = 780; the 1 L level is y = 420, the 5/4 L level y = 330. Straight sides up to y = 310 (so 5/4 L fits), then shoulders and a neck, top about y = 230.
- Two-bottle layout: Bottle A interior x 180–440, Bottle B interior x 620–880. Labels "Bottle A" / "Bottle B" below, y about 830. The right panel (x 980–1860) holds equations.
- Liquid colour = straight blend from water blue (juice fraction 0) to juice orange (fraction 1), using the exact fraction from the `verify.py` simulation. The colour is uniform inside a bottle (well mixed); never draw juice and water as separate layers.
- "Cups": dashed lines every 90 px. They are equal quarter-liter amounts of the SAME mix, so all cups in one bottle share one colour. Exception: the moment just before mixing in `sol2-shrink`.
- A pour: one 90 px cup of liquid leaves the top of the source, travels as a block along an arc (labelled 1/4 L), lands on top of the target, then the target's colour blends. Levels: A 420 → 510 → 420, B 420 → 330 → 420. Volumes never jump or pass a wrong level.

## Scenes
**intro**: from frame 0, both bottles full to 1 L (A orange, B blue), centred larger if wanted. Line 1: big "27/64?" in red with a strike-through on "wrong". Line 2: a curved arrow from B to A with a few small orange drops in it.

**question**: full question card (prompt text exactly as above, 48 px) on the right with the bottles on the left; the full card is up from line 1 and each sentence is highlighted as it is read. Line 2: cup pour A → B and mix. Line 3: cup pour B → A and mix. Line 4: highlight "After 3 rounds" and "what fraction of the liquid in bottle A is juice".

**asked**: line 1 name line, nothing new. Line 2: three round chips, each with two arrows (→ then ←), and "3 × 2 = 6 pours". Line 3: glow around bottle A with "juice / all liquid in A = ?"; then the five choices appear as chips on "five choices".

**try1**: countdown 5, question card and the five choices still visible.

**sol1-rules**: line 2: A's four cups numbered 1–4, cup 4 travels to B; "A keeps 3/4 of its juice". Line 3: B's five cups numbered 1–5, cup 5 goes back; "B gives back 1/5 of its juice". Line 4: strip of length 1 split into an "in A" part and an "in B" part: "juice in A + juice in B = 1 L". The three facts stay as three small cards (reuse at the top of the round scenes if there is room).

**sol1-round1 / round2 / round3**: bottles left, one table right with columns "A keeps (× 3/4)", "B has (1 − that)", "B gives back (× 1/5)", "A now has"; one table row per round, earlier rows stay (dimmed). The active pour animates with its line. Working rows under the table:
- round 1: L1 `3/4 × 1 = 3/4`, `1 − 3/4 = 1/4`; L2 `1/5 × 1/4 = 1/20`; L3 `3/4 + 1/20 = 15/20 + 1/20 = 16/20 = 4/5`; L4 bottle A at the 1 L line, "4/5 L of juice in 1 L → 4/5 juice".
- round 2: L1 `3/4 × 4/5 = 3/5`; L2 `1 − 3/5 = 2/5`, `1/5 × 2/5 = 2/25`; L3 `15/25 + 2/25 = 17/25`.
- round 3: L1 `3/4 × 17/25 = 51/100`; L2 `1 − 51/100 = 49/100`, `1/5 × 49/100 = 49/500`; L3 `255/500 + 49/500 = 304/500`; L4 `304/500 = 76/125` with "÷ 4" on top and bottom, then the answer reveal + chime + confetti, choice B green.

**sol2-line**: number line "juice fraction" from 0 at x = 260 to 1 at x = 1660 (1400 px), y = 560. A = orange marker labelled "Bottle A" above the line, B = blue marker labelled "Bottle B" below it, so labels cannot collide. Line 2: bracket between the markers, "gap = 1".

**sol2-shrink** (small bottles at the top, number line below; this is round 1):
- L1: A's marker stays at 1 (small pulse on "doesn't change"). Bottle B as 4 blue cups + 1 orange cup from A, drawn unmixed for this line only ("before mixing"), then it blends.
- L2: B's marker slides 0 → 1/5 (x 260 → 540). Five equal ticks across the old gap; the first is highlighted. "gap × 4/5".
- L3: Bottle A as 3 orange cups + 1 cup of B's new mix, then it blends.
- L4: A's marker slides 1 → 4/5 (x 1660 → 1380), with four equal ticks across the current gap (from 1/5 to 1), the last highlighted. "gap × 3/4".
- L5: `4/5 × 3/4 = 3/5` as a purple rule card "each round: gap × 3/5". Bracket from 1/5 to 4/5.

**sol2-finish**: L1: the markers move through rounds 2 and 3: round 2 B 1/5 → 8/25, then A 4/5 → 17/25; round 3 B 8/25 → 49/125, then A 17/25 → 76/125 (final x: B 808.8, A 1111.2). Show `1 → 3/5 → 9/25 → 27/125`; no labels for the marker positions, only the gap. L2: `A + B = 1`. L3: two bars: A bar = B bar + gap piece; the gap piece added to (A + B) makes two A bars: `2 × A = 1 + gap`. L4: `125/125 + 27/125 = 152/125`. L5: `152/125 ÷ 2 = 76/125`, chime. L6: two chips "1–2 rounds: track the juice", "many rounds: use the gap".

**traps**: five-chip row; each card opens on its line.
- A (L1–L3): `3/4 × 3/4 × 3/4 = 27/64`; L2 the B → A arrow with a blue "only water?" cup crossed out and the mixed cup shown instead; L3 a 0–1 line with 1/2 marked, "after every round: A right of 1/2, B left", and 27/64 (32/64 = 1/2) marked left of it in red.
- E and C (L4): "after round 1: 4/5", "after round 2: 17/25", "we need round 3". E lights up on "Choice E", C on "Choice C".
- D (L5): bottle A at 3/4 L (level y = 510), all orange, "3/4 L of juice, after 1 pour of 6". Do NOT call it a juice fraction: at that moment A is pure juice.

**variant**: fresh bottles, 1 L each, label "1/3 L" on the arrows, "4 rounds" chip, full text card: "Bottle A: 1 L of juice. Bottle B: 1 L of water. One round: pour 1/3 L from A into B and mix, then 1/3 L from B back into A and mix. After 4 rounds, what fraction of bottle A is juice?"
**try2**: countdown 5, the variant card still visible.
**variant-sol**: cups are now 120 px (third-liters); B reaches 4 cups (480 px, y = 300), so raise the straight sides to y = 290. L1 B = 3 + 1 cups. L2 gap × 3/4 (B's marker 0 → 1/4). L3 A = 2 + 1 cups, gap × 2/3 (A's marker 1 → 3/4). L4 `3/4 × 2/3 = 1/2`, then `1 → 1/2 → 1/4 → 1/8 → 1/16`. L5 `1 + 1/16 = 17/16`, `17/16 ÷ 2 = 17/32`, chime.

**recap**: L1 the number line with both markers closing in on 1/2 (they never cross or touch). L2 two cards: "each round: gap × the same number", "A + B = 1". L3 `<SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />`.

## Thumb
Chip "AMC 10 Practice". Hook: "Think it's 27/64?" with 27/64 in red. Figure: the two bottles, big, side by side (A orange, B blue, both at 1 L), with two curved arrows between them, → above and ← below, and "×3" between the arrows. No other fractions, no choices.
Title + hook pairs considered:
1. "Juice Into Water and Back, 3 Times | AMC 10 Mixture Problem" + "Think it's 27/64?" (chosen)
2. "Think It's 27/64? Juice Sneaks Back | AMC 10 Mixtures" + "Pour it back?"
3. "Pour, Mix, Pour Back, Three Times | AMC 10 Mixture Problem" + "Not 27/64!"
4. "Two Bottles, Six Pours: How Much Juice? | AMC 10 Fractions" + "Watch the gap"
5. "The Juice That Sneaks Back | AMC 10 Mixture Problem" + "Only water?"
Pair 1 beats pair 2: the title carries the search words (juice, water, mixture problem) and the trap number is bigger in the picture than in a title.
