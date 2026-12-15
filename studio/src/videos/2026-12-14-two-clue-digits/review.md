# Review: 2026-12-14-two-clue-digits (Opus, fresh)

Verdict: FIXES 2 MUST + 4 NICE. Math is correct (re-solved blind: A−B+C−D = 2(C−B) ∈ [−18, 18], even → 0, so ABBA,
9 × 10 = 90; variant A odd → 5 × 10 = 50; verify.py passes). No answer leak: 90 / ✓ first on sol1-count L4, 50 and
the odd list only in variant-answer, variant/try2 show no choices. Question card + choices up at 6.7 s, intro 6.7 s,
chapters match timeline (all ≥ 10 s), duration 5:28, title 59 chars, meta.json valid, pinned_comment present.
Builder's last fixes checked on stills: intro (slots from frame 4, clue cards, pill), sol2 L3 regroup ((A−D)+(C−B) mid-line,
then (C−B)+(C−B) and 2×(C−B)), variant-answer (1 3 5 7 9 complete by line end, 5 × 10 = box → 50), thumb bracket
(= at the A B | C D joint) all fine. Thumb reads at phone size, no answer, no shared word with the title.

1. **MUST, recap L3 (rule not exactly true + near-twin wording).** "Next time a number reads the same both ways, try
   dividing it by eleven." implies palindromes go with 11; odd-length ones often don't (131, 12321), which is exactly
   what the twin `2026-11-18-palindromes-by-11` teaches, and it echoes its sign-off ("Next time you spot a palindrome,
   give it the eleven test."). New line: "Next time two clues meet, line them up and look for digits that must match.
   Keep playing with digits!" (re-voice this one line; caption fits 2 lines).
2. **MUST, asked L2–L3 (overlap).** The eleven-test labels sit under the crossing arcs: the B–D arc runs through the "C" of
   the `A + C` label (visible at asked L2 and L3 ends; slots sit at the left edge, so there is no room beside them).
   Put both labels on one row ~70 px below the arcs' lowest point (full frame y ≈ 580): `A + C` centred under slot A
   (x ≈ 160), `B + D` centred under slot D (x ≈ 580), each in its arc's colour, 56 px. That row is clear of the
   "What we know" panel (starts x ≈ 720) and well above y 860.
3. NICE, question L3 / sol1-count L1 / traps L2 captions: mixed number words, "Clue one: … Clue 2: …", "one through 9",
   "from one to 99". Map "one" the same way in these captions ("Clue 1", "1 through 9", "1 to 99") so the pairs match.
4. NICE, sol1-splits L4: the red "odd" result of `odd + even = odd` lands on the last word and the whole row starts
   fading right away (it is gone at L5's start, replaced by "total: odd? ✗"). Hold the row at full opacity until L5's
   "But" (fade on L5 start + 10).
5. NICE, traps L2 (99 card): the header "99" is repeated as a big black "99 front pair" row, which reads as "99 front
   pair". Make the row "front pairs 01, 02, …, 99" (or just keep the "front pairs 1 to 99" chip) and drop the big 99.
6. NICE, asked L3: the row "first digit ≠ 0" renders in the KaTeX serif font while the other rows are Nunito; write
   "first digit" as plain text and only `\neq 0` in KaTeX.

## Fixed
1. MUST recap L3: done (re-voiced "Next time two clues meet, line them up and look for digits that must match. Keep playing with digits!"; tts check, words.json redone; chapters unchanged, 5:28).
2. MUST asked eleven-test labels: done (one row at y 580, A + C under slot A, B + D under slot D; clear of arcs on stills).
3. NICE caption numbers: done (captions overrides in narration.json: Clue 1/2, 1 through 9, 1 to 99, 2 pairs).
4. NICE splits L4 row hold: done (end = "But" + 10 frames).
5. NICE traps 99 card: done (big counting "99" row dropped, chip "front pairs 1 to 99" kept, shown from "run from").
6. NICE asked "first digit": done (plain text + KaTeX only for ≠ 0).
