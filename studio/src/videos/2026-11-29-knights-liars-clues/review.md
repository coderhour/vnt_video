# Review: 2026-11-29-knights-liars-clues (5:16, app-first)

Verdict: **FIXES: 5 MUST + 7 NICE**. The maths is right. I solved it blind and got 3 (Ann, Bob and Cat are knights,
Dan is a liar). The variant answer is 1 (only Finn), which I also checked by hand. `verify.py`: ALL CHECKS PASS. Every
trap story is true as spoken. There's no answer leak: no badge, colour or ✓ shows before sol1-dan, "1 or 3" first shows
in sol2-pairs L5, and nothing about the variant shows before try2. Packaging is fine: the question card and choices are
up at 7.9 s, the title is 60 chars, the thumb doesn't share a word with the title and reads at phone size, every chapter
lasts at least 10 s, "(Level 5 of 5)" and the pinned comment are there, and the hook isn't in hooks.txt.

The reworded variant reveal ("So the answer is…" / "One!") reads well. The 3 is struck in L3, then the pause, then the
"1 knight" chip pops on "One!", and the chime plays at the end of the line.

## MUST

1. **asked: none of the clues are on screen.** The scene only has the compact avatar row (names), the rule chips and the
   choices. Its line says "All four sentences have to fit" while not one sentence is visible. A kid who pauses here
   can't see the clues. Fix in `Asked`:
   - replace `<Row compact />` with the full `<Row />` (bubbles at 48 px, y 125–495);
   - put the three rule chips on one row at y = 530, size 54, shortened:
     `<KL t="K"/> Knight → TRUE` centred at x = 420, `<KL t="L"/> Liar → FALSE` at x = 960, `All 4 must fit` at x = 1500;
   - move the `ChoiceRow` to y = 680.

   (The question card and the try1 pause card are fine. Every quote is on the 48 px `QCard`, and nothing is clipped.)

2. **The "true"/"false" tags sit next to the WRONG person's avatar.** `TagPill` is placed with `right: 6` inside each
   420 px card, which puts it about 30 px left of the next speaker's avatar. Where you can see it:
   - sol1-bob: Bob's "true" sits beside Cat's avatar, so it reads as "Cat: true";
   - sol1-dan L2 and sol2-finish L2: Ann's "true" sits beside Bob;
   - sol1-check: each "true ✓" sits beside the next person;
   - traps L1 and L2: "true ✗" sits beside Bob.

   Fix in `Row`: render the tag at `left: AV + 44` (just right of the speaker's own avatar and badge) instead of
   `right: 6`. Change `TagPill` to take `left`, keep `top: avY + 15`, and set `transformOrigin: '0 50%'`.

3. **Overlap with 2026-11-24-logic-puzzles Example 3: Solution 1 takes the same route.** After Dan and Bob, sol1-twins
   and sol1-cases replay that video's solution step for step: Cat's clue, then "If Cora is a knight, Ava is a knight. If
   Cora is a liar, Ava is a liar.", then "same type, two cases", then case one breaks on Dan's sentence, then case two is
   checked. Using Cat's twins here also makes Solution 2's main idea ("Cat's clue makes Ann and Cat twins") a repeat
   inside this same video.

   Fix: in Solution 1, test **Ann's** clue instead. Bob is already known to be a knight at this point. Rewrite
   sol1-twins as 3 lines:
   - L1: "Next, test Ann. If she's a knight, Bob and Cat match, so Cat is a knight too."
   - L2: "If she lies, Bob and Cat differ, so Cat is a liar."
   - L3: "Either way, Ann and Cat match. That leaves two cases."

   The maths holds. If Ann lies, Cat ≠ Bob (a knight), so Cat lies, and Cat's "Ann is a knight" is false, which fits.
   sol1-cases stays exactly as it is.

   Visuals:
   - L1: the mini-rows go under **Ann**: "Ann K → Cat K" and "Ann L → Cat L". Pulse Ann's bubble and glow Bob's K badge.
   - L1 and L2: the second mini-row appears on L2.
   - L3: the Ann–Cat bracket with the label "match" (not "twins"), and the "2 cases" chip.

   This keeps "twins" and Cat's clue for Solution 2 only. Re-run tts for these lines and verify.py, and add a
   Solution 1 assert that Ann's clue forces Cat = Ann once Bob is a knight.

4. **try2: the countdown ring is over the caption zone.** `<Countdown … x={1660} y={780}>` puts the ring's bottom at
   about y 1010, and it touches the caption box. Fix: `y={590}`, the same as try1. The ring then fits to the right of
   the "How many of them are knights?" label, which ends at about x 910.

5. **variant-answer L3: the "✗ Contradiction" pill (y = 770) touches the top of the 2-line caption.** It ends at about
   y 855 and the caption box starts at about 850. Fix: put it on the same row as "1 or 3":
   `<Contra x={1450} y={665} …/>`. "1 or ~~3~~" ends at about x 1060, so this is clear of it.

## NICE

6. **More near-verbatim lines from logic-puzzles Example 3. Reword them:**
   - sol1-check L2: "Dan: exactly one knight? False, just right for a liar." is word for word from ex3-solve. New line:
     "Cat says Ann is a knight. True. Dan's "exactly one" is false, and Dan is a liar. It fits!"
     The visuals don't change.
   - traps L1: "Zero means all four lie. But then Bob and Cat match, so Ann tells the truth." echoes ex3-check L1. New
     line: "Now the traps. With zero knights, Bob and Cat are both liars. Then Ann's sentence comes out true!"
     Keep the label "0 knights means all 4 are liars".
   - intro hook: "Knights never lie. Liars always lie. How many knights hide among these four?" has the same shape as
     logic-puzzles' "Four kids. Each one always tells the truth, or always lies. How many tell the truth?". Option:
     "Four friends, four sentences, and some of them are lying. Can you count the knights?" It has no method and no
     size claim.

7. **The caption digits are mixed.** On screen you see "Case one:" … "Case 2:" (under the "Case 1" panel label),
   "Zero, 1, 2, 3, or 4?", "zero or 2 … one or 3", and "One comes…" next to "2 counts…" and "4 counts…". Add
   `"captions"` overrides in narration.json for these lines: "Case 1:", "0, 1, 2, 3, or 4?", "0 or 2 knights, the
   opposites add 1. The total is 1 or 3!", "1 comes from believing Dan…", "0 means…" (or the new traps L1), and
   "If it's 1, …" in sol2-finish L1.

8. **variant-answer L6: why Finn and not Hal isn't said.** "Only Finn tells the truth" doesn't explain it. New line:
   "Hal's "exactly three" is false, so Hal lies. Only Finn tells the truth. Everything fits." (86 chars). The badge
   timings stay the same: Hal's L on "Hal lies", then Finn's K.

9. **The hypothesis badges are too faint.** These are sol1-dan L1–2, sol2-finish, traps and variant-answer: opacity
   0.55 on a white fill, half hidden by the avatar. Raise `BadgeDot` hyp opacity to 0.85 and keep the dashed border.

10. **traps L1: "true ✗" on Ann's bubble shows for only about 1.1 s.** It pops on "truth" at frame 201 and the row
    leaves at 236. Start it at `w(0, 'so ann')`, which is frame 172.

11. **Query test: "knights and knaves" is the common search phrase, and it's missing.** Add it to description line 3:
    "AMC 8 practice problem on a knights and liars (knights and knaves) logic puzzle, …".

12. **variant-answer L4 ("So the answer is…"): the stage empties.** The brackets and "1 or ~~3~~" all end at L4, so
    only the bare row is left for about 2 s. Keep the brackets until L5 (`end={L5}`), or leave it as it is. Neither
    option leaks anything, since this comes after the pause.

## Fixed
1. done: Asked shows the full Row, three rule chips at y 530 (size 54), choices at y 680.
2. done: TagPill now `left: AV + 44` beside the speaker's own avatar.
3. done: sol1-twins rewritten to test Ann's clue (3 lines, "match" bracket, mini-rows under Ann, Bob K glow); verify.py has the new assert; voice, words.json and chapters redone.
4. done, adjusted: Pause2 countdown at x 1690 / y 750 (y 590 put its "Pause & try it!" label over Hal's avatar; checked on a still).
5. done: Contradiction pill at (1450, 665).
6. done: sol1-check L2, traps L1 and the intro hook reworded (traps cues re-keyed to the new words).
7. done: caption overrides with digits.
8. done: variant-answer L6 now says why Hal lies (Hal's L badge keyed to "Hal lies").
9. done: hypothesis badge opacity 0.85.
10. done: the traps L1 "true ✗" tag now starts at "Ann's sentence".
11. done: "(knights and knaves)" added to description line 3.
12. skipped: keeping the brackets to L5 would collide with the "1 knight" chip.
