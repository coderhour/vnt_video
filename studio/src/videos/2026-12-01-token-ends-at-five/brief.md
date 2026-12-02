# Builder brief: 2026-12-01-token-ends-at-five

Question `amc_practice_amc10_counting_template:c2-057` (AMC 10, level 5). Token at 1, fair ±1 steps, stops at 0 or 5;
given it stops at 5, expected number of moves. Answer **C = 8** (correct_index 2).
`verify.py` checks: P(end at 5 from k) = k/5; the answer by exact path-length DP, by an exact linear system and by seeded
Monte Carlo; the tilted up-chances 1, 3/4, 2/3, 5/8; climb times 1, 5/3, 7/3, 3 (= (2k+1)/3); the shortcut (5²−1²)/3;
every trap number; the variant (0..7, given ends at 7 → 16). 60 narration lines. `caption_digits: true`.
Hook pattern: **surprise** ("every move is a fair flip, yet the first move is certain": given it ends at 5, from 1 the
token must step up, since stepping to 0 ends the walk at 0). Sign-off: `<SignOff text="Happy solving!" />` on recap L2.
App-first: meta.json has `"mp4": "pending"`; its description has a `CHAPTERS` placeholder line for the chapter list.

Title: "Random Walk to 5: How Many Moves? | AMC 10 Probability" (54 chars). Thumb hook: **"First Step Certain?"**
Pairs considered: (1) "Random Walk to 5: How Many Moves?" / "First Step Certain?" — chosen: "random walk" is the search
phrase, the 5 is from the problem, and the thumb carries the surprise hook; (2) "Token Ends at 5: How Many Moves?" / "Fair
Coin, Tilted?" — runner-up, but "token" is not what anyone searches; (3) "Given It Stops at 5, How Many Moves?" / "Odds Just
Changed"; (4) "A Fair Walk That Isn't Fair" / "Ends at 5?" (no number hook, vague); (5) "Knowing the Ending Changes the
Odds" / "Not 4 Moves" (thumb hints a choice). Query test: "AMC 10 random walk expected moves", "random walk conditional
expected value", "gambler's ruin expected time given win" → title + description lines 1 and 3.

## Shared visuals
**Number line:** spots 0..5 at x = 360 + 240·k (0 → 360, 5 → 1560), y = 420 (move up to y = 300 when equations sit
below). Ticks 24 px, digit labels 56 px under the ticks. Spot 0 = a grey/red "stop" post (#ef4343 outline), spot 5 = a green
#21c45d flag ("finish"). **Token:** purple #7b61ff disc r = 34 with a white outline. It moves by stepping hop arcs from spot
to spot (~10 frames per hop), never sliding through half-spots; it never stands on 0 or 5 except to end a trip.
**Chance labels** (sol1-odds): small boxes above each spot, `\dfrac{k}{5}` ≥ 48 px. **Tilt arrows** (sol1-tilt): from a
spot, a green up-arrow (right) and a red/grey down-arrow (left), arrow thickness ∝ weight, label the weights (k+1 : k−1).
"Up" = to the right on the line; say/show right = up consistently (the narration says "up" for the larger number, so
draw a small "up = toward 5 →" legend once in sol1-tilt L0).
Equations right/under at ≥ 56 px, `\dfrac` everywhere. Traps #ef4343, correct #21c45d. Line indices are 0-based per scene.

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): number line on screen at frame 0 with the token on 1 and a
coin icon above it. L0: the coin flips (stepped frames, seeded), then a red X falls on the left hop arrow 1 → 0 and a big
green arrow 1 → 2 with a "certain!" pill. L1: a faint "ends at 5" tag pops on the flag. No numbers beyond the line digits.

**question:** question card top (prompt verbatim with `\tfrac12`/`\dfrac12`), number line below it (smaller), choice row
A 4, B 6, C 8, D 12, E 24. Full card by ~8 s. L1: the token hops 1→2→1 to show left/right. L2: Mark "reaches 0 or 5"
(both endpoints pulse). L3: Mark "Given that it stops at 5" and "expected number of moves". L4: highlight each choice as read.

**asked:** L0 name line (no "Vantee" wordmark of your own). L1: a few example trips drawn as short path strips (sequences
like `1→2→3→4→5` (4 moves), `1→2→1→2→3→4→5` (6 moves), `1→0` (1 move)); the trips ending at 0 grey out and drop away,
the ones ending at 5 stay green. L2: a "moves = ?" box with "average" label. Do NOT show 8.

**try1** (pause, hold 5): `<Countdown seconds={5}>`, question + choices still visible.

**sol1-odds** (chapter "Solution 1: Tilted odds, one climb at a time"): number line at y = 300. L1: label 0 under spot 0 and 1
over spot 5 (chance boxes). L2: from spot 2, two hop arrows to 1 and 3, each "½". L3: show `P(2) = \dfrac{P(1)+P(3)}{2}` as an
example. L4: the chances become a straight staircase/line from (0,0) to (5,1): draw a small bar chart above the spots, bar
heights equal steps; each step labelled `+\dfrac15`. L5: boxes fill `0, \dfrac15, \dfrac25, \dfrac35, \dfrac45, 1`; spot 1's
`\dfrac15` circled. Then `P(k) = \dfrac{k}{5}` on the right.

**sol1-tilt:** L1: token at 2, arrows to 3 and 1 each "½". L2: under spot 3 "`\dfrac35` finish at 5", under spot 1 "`\dfrac15`".
L3: show `\tfrac12\cdot\dfrac35 : \tfrac12\cdot\dfrac15 = 3 : 1`. L4: up arrow thick green "`\dfrac34`", down thin "`\dfrac14`";
a tilted coin icon. L5: general `(k+1) : (k-1)` and `\text{up} = \dfrac{k+1}{2k}`. L6: spot 1: `2 : 0` → up chance `1`
(the hook payoff: green arrow, red X on 1→0). L7: spot 3 `4 : 2` → `\dfrac23`, spot 4 `5 : 3` → `\dfrac58`. End state: a
row of up-chances above spots 1..4: `1, \dfrac34, \dfrac23, \dfrac58` (keep this row for sol1-climb).

**sol1-climb:** number line with the up-chance row. L0: four bracket arcs under the line: 1→2, 2→3, 3→4, 4→5, labelled
`C_1 … C_4` (shown as "climb 1→2" etc.; the voice says C only in L5, write it as `C` on screen there). L1: `\text{moves} =
C_1 + C_2 + C_3 + C_4`. L2: `C_1 = 1` (token hops 1→2 once). L3: token at 2 hops to 3, label `\dfrac34`. L4: token at 2
slips to 1 (label `\dfrac14`), hops back to 2 ("1 move"), loop arrow "try again". L5: rows: `C = 1 + \dfrac14(1 + C)` →
`\dfrac34 C = \dfrac54` → `C = \dfrac53` (put the middle row on screen; voice skips it). L6: `C = 1 + \dfrac13\left(\dfrac53 + C\right)`.
L7: `\dfrac23 C = \dfrac{14}{9}` → `C = \dfrac73`. L8: `C = 1 + \dfrac38\left(\dfrac73 + C\right)`. L9: `\dfrac58 C = \dfrac{15}{8}`
→ `C = 3`. Each solved C drops into its bracket arc label. L10: `1 + \dfrac53 + \dfrac73 + 3`. L11: `= 8`, Answer card "C · 8",
chime at END of the line, Confetti (the one strong motion beat).

**sol2** (chapter "Solution 2: The odd-number shortcut"): L0: the four arcs relabelled `\dfrac33, \dfrac53, \dfrac73, \dfrac93`.
L1: tops 3, 5, 7, 9 coloured; small "+⅔" chevrons between consecutive arcs. L2: one line note "same slip equation ⇒ next climb
+⅔" (no new algebra). L3: an L-shaped "odd numbers make squares" picture: a 5×5 dot square built from nested L's of
1, 3, 5, 7, 9 dots (colour each L), label `1+3+5+7+9 = 5^2 = 25`. L4: the 1-dot corner fades out: `3+5+7+9 = 24`. L5: `\dfrac{24}{3} = 8`.
L6: boxed `\dfrac{5^2 - 1^2}{3}`.

**traps** (chapter "Common traps"): one red trap card per choice, each with its sum:
- L0–L2 **A 4**: card "all trips, no condition". L1: two bins: "ends at 5: avg 8, chance `\dfrac15`" and "ends at 0: avg 3, chance
  `\dfrac45`". L2: `8\cdot\dfrac15 + 3\cdot\dfrac45 = \dfrac85 + \dfrac{12}{5} = 4`.
- L3 **B 6**: `4 + 1\cdot2 = 6` ("one step back = 2 extra moves"); then the true count: `8 \text{ moves} = 6 \text{ up} + 2 \text{ back}`.
- L4 **D 12**: `4 \times 3 = 12` (all four climbs at the slowest, 3).
- L5 **E 24**: a wall drawn at 0 with a bounce arrow; `5^2 - 1^2 = 24`. L6: `3+5+7+9 = 24` with the missing "÷ 3" in red.
- C 8 is correct (already shown); no card needed, or a small green check on the choice row.

**variant** (chapter "Your turn: a variant"): number line 0..7 (x = 300 + 190·k, so 7 → 1630), token on 1, green flag at 7. L0–L1
text card "stops at 0 or 7 · given it stops at 7 · expected moves?". No choices.
**try2** (pause, hold 5): `<Countdown seconds={5}>`, the variant card visible.
**variant-answer:** L0: up-chances `\dfrac{k+1}{2k}` over spots 1..6 (`1, \dfrac34, \dfrac23, \dfrac58, \dfrac35, \dfrac7{12}`) with
the first four arcs labelled `1, \dfrac53, \dfrac73, 3` (copied over). L1: arcs 5→6 `\dfrac{11}{3}`, 6→7 `\dfrac{13}{3}`. L2:
`\dfrac{7^2-1}{3} = \dfrac{48}{3} = 16`, green answer pill, chime at line end.

**recap** (chapter "Recap", hold 3): L0: the rule card "Known ending → reweigh each move" with the `(k+1) : (k-1)` arrows icon.
L1: "Cut into one-step climbs, add the averages" with the four arcs. L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`Thumb` export, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"First Step Certain?"** ("Certain?" in secondary #7b61ff). Figure: a big number line
0..5 across the lower 60 % (ticks 0–5, 64 px digits), the purple token on 1, a coin above it, a big green arrow 1 → 2 and a
red-crossed arrow 1 → 0, a green flag on 5. No 8, no choices, no fractions.
