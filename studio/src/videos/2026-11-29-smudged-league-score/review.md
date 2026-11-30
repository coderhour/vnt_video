# Review: 2026-11-29-smudged-league-score

Verdict: **FIXES: 2 MUST + 5 NICE.** The math is correct. Re-solved blind: the records are forced (7 = 2W 1T, 5 = 1W 2T,
4 = 1W 1T 1L). Four tie spots means at least 2 tied games, so the total is at most 16 = 7 + 5 + 4, and the fourth team has **0**.
The variant 7, 5, 2 gives **1**. `verify.py` passes ("answer 0 (choice A); variant {1}", "trap D both versions refuted").
Every trap story is true as spoken: C 18 − 16, B 17 − 16, E 20 − 16, and D (1W 2L gives 5 wins against 3 losses; 3T gives
4 wins against 1 loss).

Cue timing was judged on the new whisper `words.json` (49/49 lines aligned).

Packaging passes:
- Intro 6.8 s.
- The full prompt card and the A–E choice chips are up from 6.8 s (frame 203 + an 8-frame fade, so about 7.0 s, well before frame 240).
- The asked scene's one-line question is fine, because the full card was already up.
- Hook: no size claim, no choice ruled out, no method named. It is distinct from `hooks.txt`.
- Title: 57 chars, hook first, ends "| AMC 8 Logic Puzzle", no answer.
- Thumb "Under the Smudge?": no shared key word with the title, readable at phone size, ragged blot, no 0, no choices.
- Description: 7 chapters, all ≥ 10 s (shortest: variant 21 s), "(Level 5 of 5)". `pinned_comment` is present.
- Duration 5:50.
- No answer leaks: 0 appears only on sol1-total L8, and 1 only on variant-answer L7 (the "at most 1 / at least 1" chips
  on L6 are spoken in the same line). No caption wraps to 3 lines, and nothing sits below y ≈ 860.

## Fixes

1. **MUST: sol1-total, game-tile pool stays at "3, 3, 3, 3, 3, 3" (= 18) through L4–L8.** From L6 the voice says the
   total is capped at 16 and "nothing left over". Meanwhile all six tiles still show 3, and the reveal lands next to six 3s,
   so a kid who adds up the tiles gets 18. The L5 pair boxes already pair 7–5 and 5–4 as the tied games, which is the same
   season sol1-check then confirms.
   Fix in `Total`:
   - In the `PAIRS.map` `vals`, give tile k=0 (7–5) and tile k=3 (5–4) a last value `{ t: <Tex tex={T`1 + 1`} size={56} />, from: w(5, 'eighteen') }`.
     The 3 before it gets `to: w(5, 'eighteen')`.
   - Pass `glow` (amber border) to those two tiles from that frame. Make `glow` a start frame, or wrap the two tiles.
   - Then the pool reads 3 + 3 + 3 + 3 + 2 + 2 = 16 exactly when "eighteen minus two, sixteen" is said.
   - Also move the L2 tie demo to the 7–5 tile, so the season is consistent from the start: k=0 shows `1 + 1 = 2` from
     `w(1, 'one plus one')` to `three[0] + 8`, and k=1 (7–4) shows `3` from `w(1, 'three points')`.

2. **MUST: traps L2, card B text runs over the card's bottom border.** The label `only 1 tie; records need 2` (w=520, 48 px)
   wraps to 2 lines at y 200, and "need 2" sits on the red border at y ≈ 460 (CY + CH).
   Fix: shorten it to one line, `<Label x={24} y={205} … w={undefined}>1 tie, but we need 2</Label>` (no `w`, so nowrap; check that it ends inside the card's 556 px interior),
   or keep the text and raise `CH` to 350. A larger `CH` also needs `D`'s card `y` to go from 490 to 520 and its height to
   320, with the Strike's `y` set to the new card top + 30. The shorter label is simpler.

3. **NICE: sol1-records L2/L3, key chips get about 1 s on screen.** The "5 < 7, not enough" chip starts at "not enough",
   frame 228 of 255, and the Win ends at L3, so it shows for about 37 frames. On L3, the "+1 tie" chip and the third T slot
   start at "tie", frame 166 of 187, and the Win ends at L4, about 31 frames. Show them on the earlier words:
   - L2 chip: `start={w(1, 'five', 0, 10)}` (5 and 7 are both already spoken).
   - L3 chip and third slot: `w(2, 'last point')` in place of `w(2, 'tie')`.

4. **NICE: sol2 L3, the balance pans are empty while "4 wins … only one loss" is said.** The pans fill only at L4 + 20.
   Fix: `leftT={[['4', e5], ['4', L5 + 10]]}`, `rightT={[['1', w(2, 'only one')], ['4', L5 + 10]]}`, and keep the tip at L4 + 20.

5. **NICE: variant-answer L4, the "?" badge sticks out of its pair box on the right** (badge right edge at bx(4) + 186,
   box ends at bx(4) + 178). Fix: `const mx = bx(5);` (right edge at bx(4) + 176).

6. **NICE: captions mix words and digits in the same sum**: "3 plus one plus 1, 5", "one, plus 2, plus one. That's 4",
   "2 plus one plus 1, 4 wins", "Tie spots: one plus 2 plus 2, 5", "Choice A: zero. Choice B: one. Choice C: 2…".
   Add `narration.json` `"captions"` overrides with digits throughout, for example:
   - "With at most one win, the best it can do is 3 plus 1 plus 1, 5. Not enough."
   - "Now count the ties in our 3 records: 1, plus 2, plus 1. That's 4 tie spots."
   - "Our 3 teams have 2 plus 1 plus 1, 4 wins. But only 1 loss, from the four-point team."
   - "Tie spots: 1 plus 2 plus 2, 5. That's odd, but tied games fill spots in pairs!"
   - "Choice A: 0. Choice B: 1. Choice C: 2. Choice D: 3. Choice E: 4."

   This changes captions only, not the audio.

7. **NICE: sol1-total L8, the confetti (x 1560, y 330) bursts over the "nothing left over" chip and the top tiles.** Move
   it to the green A chip on the choice row: `<Confetti x={RX + 90} y={790} …/>`.

## Builder notes checked
- The asked scene's one-line question is OK: the full question and the choices are visible from about 7.0 s in the
  question scene, and again on the try1 pause card.
- The last stills (variant-answer, recap, sign-off) were re-reviewed here. variant-answer L1–L7 and recap are clean apart
  from item 5. The sign-off card "See you next season!" is fine.

## Fixed
1. done: Total tile pool: 7-5 and 5-4 tiles switch to 1 + 1 with amber glow at "eighteen" (L6), L2 tie demo moved to the 7-5 tile.
2. done: card B label shortened to "1 tie, but we need 2" (one line, inside the card).
3. done: L2 chip on "five", L3 chip and third T slot on "last point".
4. done: sol2 L3 pans fill at e5 / "only one".
5. done: variant-answer badge `mx = bx(5)`.
6. done: five digit-caption overrides added to narration.json (audio unchanged; tts --check all lines match).
7. done: confetti moved to the A chip (RX + 90, 790).
Note: name_check flags the shared clip en-hi-im-vantee.wav (T heard as S); not touched (shared across videos).
