# Review: 2026-12-14-tails-never-lead (independent, Opus)

Verdict: FIXES 3 MUST + 4 NICE. Math is correct: re-solved blind (ballot / reflection: 20 of 64 = 5/16, choice B),
`verify.py` passes, ladder counts 1 / 1,1 / 2,1 / 2,3,1 / 5,4,1 / 5,9,5,1 right, Solution 2 (32 + 8 + 4 = 44) right,
variant 10/64 = 5/32 right, every trap story true as spoken (40 → 24/64 = 3/8; 2 bad → 22/64 = 11/32; 5 of 20 tied
→ 1/4). No answer leak: 5/16, 20, the B ✓ and the flip-6 column show only as spoken; reveal captions "5/16!" and
"5/32!" start on the spoken word (frame 0 of their lines); the variant/try2 cards show no choices or 5/32. Packaging is OK:
intro 6.6 s, question card + choices at 6.6 s, title 52 chars with no answer, the thumb ("Can Heads Hold On?") shares no word
with the title and reads at phone size, chapters all ≥ 10 s, "(Level 5 of 5)" and pinned_comment are there, duration 5:18,
and the hook and the name Daria are unique in hooks.txt.
Ladder fills are word-synced. (End-of-line stills catch some last fills mid-pop. That is the 0.93 sampling, not lag.)

1. **MUST: recap L3, SignOff overflows.** `text="Flip a coin ten times tonight, and watch your lead climb and dip. Happy flipping!"`
   runs almost edge to edge (x ≈ 15 → 1905) and wraps, leaving "flipping!" alone on the 2nd line. Composition.tsx line 682:
   `<SignOff start={at(scene, 2, 0.1)} text="Watch your lead climb and dip. Happy flipping!" />` (46 chars, one line).

2. **MUST: variant-answer, the red band still reads "tails ahead" after the floor slides up to lead 1.** In the variant,
   dropping to lead 0 is a tie, not "tails ahead", so the label is false right where the kid learns the new rule.
   Fix: give `Ladder` a prop `bandText = 'tails ahead'` (used at line 284 instead of the literal) and pass
   `bandText="not ahead"` from `VarAnswer` (line 636). Keep it at 48 px.

3. **MUST: traps L7, the counts have no "where from".** "Only five of those twenty tied orders stay safe, so one over four."
   "Those twenty" was never shown (it's C(6,3), not the 20 good orders from Solution 1). The same number for a different set
   reads like a mistake to a kid, and the 5 isn't tied to the ladder either. Replace L7 with two lines (re-voice, about +5 s):
   - L7a: "Pick which three of the six flips are heads: twenty orders end tied." On screen: six grey slots, three turn green
     (H) in turn, then the row `\text{tied orders} = 20` (KaTeX ≥ 56 px).
   - L7b: "Our ladder's lead zero spot at flip six says only five stay safe: one over four." On screen: a mini copy of
     the flip-6 / lead-0 spot showing **5** (green ring, Ø 72, 56 px digit) with an arrow into `\dfrac{5}{20} = \dfrac{1}{4}` (red).
   - Keep L8 ("But Daria does not have to finish tied!") and its HHHHHT example unchanged.
   Captions stay ≤ 2 lines. Add to verify.py: `assert comb(6,3) == 20 and ladder[6][0] == 5`.

4. **NICE: sol1-setup L2 copies the near-twin's wording.** It's close to `2026-12-01-heads-two-ahead` ("Let's track the lead: heads
   minus tails." / "Each head adds one to the lead, and every tail takes one away."). Reword: "Call heads minus tails the lead.
   Each heads lifts it one, each tails drops it one." (the +1 / −1 visuals stay; re-cue `adds`/`takes` to `lifts`/`drops`).
   The spoken sign-off ("Flip a coin ten times tonight, and watch your lead…") is also close to that video's "Grab a coin tonight, track
   the lead after every flip…". If you re-voice anyway: "Next time you flip coins, picture the ladder and its floor. Happy flipping!"
   (then SignOff text "Picture the ladder and its floor. Happy flipping!").

5. **NICE: variant-answer L1, the "new floor" chip shows for less than 1 s.** It starts at "floor" (scene frame 125) and ends at L2 (149).
   Line 637: change `end={L2}` to `end={L2 + 45}` so it can be read before the ladder dims.

6. **NICE: sol1-setup L4, the labels are far from their arrows.** "from below (heads ↑)" / "from above (tails ↓)" sit at (360, 235/315),
   about 600 px from the two arrows into (flip 3, lead 1) at (960, 705). Add a thin dashed leader (3 px, same color) from each
   label's right end to its arrow's midpoint: green to (860, 752), violet to (860, 657).

7. **NICE / FYI: the bank still says "Lia".** `pick_question.py --show` prints "Lia flips a fair coin…" (brief.md says the bank names Daria).
   For an app-first video, the quiz question and the video should use the same name: rename in the vnt bank too, or note it.

## Fixed
1. done: recap sign-off now "Picture the ladder and its floor. Happy flipping!" (one line, re-voiced).
2. done: local `Ladder` got `bandText`; VarAnswer passes "not ahead".
3. done: L7 split into two lines (C(6,3)=20 with six coins + "tied orders = 20"; flip-6/lead-0 spot "5" -> 5/20 = 1/4); verify.py asserts added.
4. done: sol1-setup L2 reworded (lifts/drops), sign-off reworded.
5. done: "new floor" chip end = L2 + 45.
6. done: dashed leaders from both labels to their arrows.
7. done (override): bank says Lia, so Daria reverted to Lia everywhere; narration spells "Leah" (TTS), captions override shows "Lia". Also "But Lia doesn't have to finish tied!" (contraction, "does not" was heard as "that").
