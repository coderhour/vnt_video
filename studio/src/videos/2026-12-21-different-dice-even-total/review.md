# Review: 2026-12-21-different-dice-even-total

Math: re-solved blind. 0 odd: {2,4,6} = 1 set. 2 odd: C(3,2) x 3 evens = 9 sets. 10 sets x 6 orders = 60/216 = 5/18 (C).
Variant: one face from each remainder group = 2^3 = 8 sets, x6 = 48/216 = 2/9. `verify.py` passes. Trap stories hold as spoken:
E = 120/216 (all-different only), B = 54/216 (the 9 sets without 2 4 6), A = 6 sets, D = 12 sets. The flip argument
(new = 7 - old, total 21 - old, 21 odd) is correct. **No math error.**
Packaging: intro 5.6 s; question card at 7.3 s and choices at 7.5 s; title 55 chars; description chapters all >= 10 s, with
"(Level 5 of 5)"; pinned_comment present; meta.json valid; 5:04 long. No answer leaks before either pause, and no reveal
caption holds the answer behind a pause. 5/18 stays on screen 3.4 s and 2/9 stays 2.8 s.

## Fixes

1. **MUST: sol2 L2-L3 (`Sol2`): "3 + 4" shows for only 1.1 s, then the screen goes blank and the start roll flashes by.**
   The `3 + 4` PairChip starts at "four" (L2 +145 f) and everything ends at `cubeEnd + 12` (L3 +12): 33 frames. Then the frame
   is empty from L3 +12 to L3 +35 (checked at frame 4390). The dice then show **2 3 5** for only about 18 frames before they flip
   on "upside" (L3 +53), so a kid never sees the roll that gets flipped.
   Fix: give the Cube, the "opposite faces add to 7" EqSplit and all three PairChips `end={L(2) + 50}`. Set
   `diceAt = L(2) + 44`. Flip on the second sentence: `flipAt = wf(scene, 2, 'each') - 8`. That gives 3 + 4 about 2.3 s, no
   blank frame, and 2 3 5 about 1.6 s before it flips while "Each new number is seven minus the old one" is spoken.
   Leave the `new = 7 - old` EqSplit on its own word cues.

2. **MUST: text below 48 px.** In `EqSplit`, a non-KaTeX part is drawn at `size * 0.78`, so `size={52}` gives 40.6 px:
   - sol1-sets L4, the "2 odd : 3 ways" header (`x={1342} y={192}`);
   - traps L4, "forgot 2 4 6" (`x={1000} y={778}`);
   - variant-answer L2, the shelf labels "remainder 0/1/2" (`EqSplit x={190} y={y + 28} size={52}`);
   - variant-answer L3, "only 2 faces" (`x={1240} y={362}`).
   Fix: use `size={62}` (48.4 px) on all four. The shelf label row: `y={y + 24}`. The shelves are 120 px tall and the label
   ends near x 420, before the tiles at x 700, so it fits. "only 2 faces": move it to `y={355}`. The "3 6 + 1" row at y 470
   still clears it.

3. **MUST: sol2 L5 has a kid jump. Where does 21 come from?** On screen it is only `new total = 21 - old total`. Nothing says
   that three dice each give 7. Re-voice L5 as two lines (both under 95 chars):
   - "Three dice, three sevens: twenty-one. So the new total is twenty-one minus the old one."
   - "Since twenty-one is odd, even totals turn odd."
   On screen: add a row `7 + 7 + 7 = 21` (size 64, `x={960} y={180}` centered) on "three sevens: twenty-one". Keep the
   existing row, the "21 is odd" chip and "even total -> odd total" on their words.

4. **MUST: the thumb and intro dice copy the twin.** `dice-product-by-four`'s Thumb is three flat pip dice showing **3, 2, 5**
   in a row. Ours shows **2, 3, 5** in a row, the same three faces. Next to each other in the channel feed they read as the same
   video. Change the faces in `Thumb` (`[2, 3, 5]` -> `[1, 4, 5]`, total 10, still all different) and in the `Dice3` default
   `vals` (intro + question). Keep the sol2 example roll 2 3 5: it is separate. Re-check the Thumb at scale 0.25.

5. **MUST: captions mix words and digits** (they read like typos, and the choice line wraps "5 / over 18"). In `narration.json`,
   add `captions` overrides, then rebuild the timeline (no re-voice):
   - question L4: `"Is it 1 over 6, 1 over 4, 5 over 18, 1 over 3, or 5 over 9?"`
   - traps L3: `"Choice B, 1 over 4, is 54 over 216."`
   - variant-answer L4 (if item 6 isn't taken): `"Two from one group and one from another always leaves a remainder. So take one from each!"`

6. **MUST: variant-answer L4 states the key rule without a reason.** "Always leaves a remainder" and "so take one from each"
   are never shown to work: 0 + 1 + 2 = 3 is never said. Replace L4 with two lines:
   - "Two from one group and one from another leave a remainder, like zero plus zero plus one."
   - "One from each group works: zero plus one plus two is three!"
   On screen, keep the 3 6 + 1 ✗ example. Under it, add `0 + 0 + 1 = 1` in red (size 60) on "zero plus zero plus one". Put the
   green "one from each" chip and the shelf picks on the second line with a row `0 + 1 + 2 = 3` (size 60, green) on
   "zero plus one plus two". The answer 2/9 is still not shown before L7.

7. **MUST: traps L4 has stray dots in the missing "2 4 6" card.** It is `Mini ... dashed blank`, which draws three "·" spans,
   and the 2/4/6 digits are laid over them at different x. A dot still shows between 4 and 6 (frame 6420: "2 4·6"). Fix: drop
   the `blank` dots (render the dashed Mini with `nums={[]}`) and keep the three overlaid digits.

8. NICE: sol1-orders L3. The ten "×6" chips (`y={284}`, about 80 px tall) touch the dimmed choice tiles above slot 1 (`y={360}`).
   Move the chips to `y={280}` and the choice tiles to `y={372}` (the "1st/2nd/3rd" labels are at 452, so it still fits).

9. NICE: the thumb repeats "even total" from the title ("No Repeats, Even Total"), and its two chips add 4 words to a
   2-word hook. Keep the chips and change the title instead: "No Repeats, Even Sum: 3 Dice Odds | AMC 8 Probability"
   (52 chars). The query words "dice", "probability" and "even" stay.

10. NICE: copied wording with the twins. Description line 1 "Roll three dice: what are the chances…" echoes
    `dice-product-by-four`'s "Roll three dice and multiply: what's the chance…". Use "Three dice, no number repeated, and an
    even total: how likely is that?" The sign-off "roll three dice and test Carmen's rule" is a third "go roll dice" closer in a
    row (twins: "Go roll some dice…", "Grab two dice tonight…"). Consider "At your next game night, make up a bonus rule and count
    its sets. Happy puzzling!" (spoken + `SignOff text`). That also avoids the one-word "puzzling!" orphan on the sign-off card.

11. NICE: traps L5. 1/6 and 1/3 show on the A and D cards but are never spoken. It's fine, since the values are known choices.
    If L5 is ever re-voiced: "Choice A, one over six, means thirty-six rolls, or six sets." and the same for D.

## Fixed
1. done: sol2 cube / opposite-faces / PairChips end at L(2)+50, dice at L(2)+44, flip on "each" - 8.
2. done: the four labels are size 62; shelf labels y+24; "only 2 faces" y=355.
3. done: sol2 L5 split into two lines (indices shifted); `7 + 7 + 7 = 21` row on "sevens".
4. done: Thumb and Dice3 default faces are 1 4 5 (sol2 example 2 3 5 kept).
5. done: captions overrides for question L4 and traps L3 (variant-answer L4 replaced by item 6).
6. done: variant-answer L4 split in two; red `0 + 0 + 1 = 1` and green `0 + 1 + 2 = 3` rows (red group ends at L(4)+14).
7. done: dashed Mini uses nums={[]}, no stray dots.
8. done: x6 chips y=280, choice tiles y=372.
9. done: meta title "No Repeats, Even Sum: 3 Dice Odds | AMC 8 Probability".
10. done: description line 1 reworded; sign-off "At game night, invent a bonus rule and list its sets. Happy puzzling!" (spoken + SignOff; shortened so it stays on one line).
11. skipped: traps L5 not re-voiced (fine as is).
