# Review: 2026-12-31-parity-and-remainders (independent reviewer, Dec 31)

Hook: nothing before Example 2's solution gives "never prime" away (intro, title card, signals, steps, pause screens, poster). Every example, trap, tip and both challenges solved from scratch: all answers right.

1. MUST steps 2: the card with remainder 2 was blocked on top of the open hole 0, and the card with remainder 3 over hole 1; cards also overlapped. Fix: blocked cards stop over solid bar, one card at a time.
2. MUST ex3-solve 5–6: the squares had already shrunk while the row still said "= 1920" (then 480, 120), a false equation for up to 4 s. Fix: "= ?" until the new total is spoken.
3. MUST demo 4–5: 1126 and 1146 crossed each other on the bar, 1176 fell onto 1156 and the word "maybe". Fix: later starts, 1156 rests further left, "maybe" after both have landed.
4. MUST traps 3: the falling cards covered each other. Fix: wider holes, each card drops in its own place.
5. NICE demo 1–2: the exponent of (2k)² and (2k + 1)² showed before "its square". Fix: 2k first, the exponent on its word.
6. NICE ex2-solve 2: "a, b, c, e: the digits of n" was up for only about 1.2 s, and the first row had no "n =". Fix: it stays, "n =" added.
7. NICE ex2-solve 5: five rows of algebra at full strength. Fix: the finished rows dim.
8. NICE ex2-solve 6: 4 s without a change. Fix: "n is below 2034" on its words.
9. NICE ex1 1: the signal words were not marked, 3 s without a change. Fix: "primes" and "p²" are highlighted on their words.
10. NICE ex3-solve 2: "÷ 4 can't decide" left early and the screen stood empty. Fix: it stays until "eight".
11. NICE ex2-solve header: "digit sum of n" changed weight when highlighted. Fix: constant weight.
12. NICE safe 0 and 2: "different numbers" came before its words; the beads left of the arrow sat 8 px low. Fix: both.
13. MUST caption traps 4: the superscript of 2¹⁰⁰ renders unevenly (small, low 1). See below.
14. NICE captions: a sentence ending in a digit followed by one starting with a digit reads like one number ("27. 28 cases"), and ex3-solve 1 differs from the speech. See below.
15. NICE last-answer (lib/Challenge.tsx): each step shows at the start of its line, before it is spoken.

## Caption edits

- traps 4 -> "Also, learn when NOT to filter. What's the remainder when 2 to the 100th power is divided by 7?"
- ex2-solve 7 -> "So d is 9, 18, or 27. All 28 cases are down to 3! Now test them."
- ex3-solve 1 -> "All even fits. But all odd fits too: 1 + 1 + 1 + 1 = 4, which leaves 0."
- ex3-solve 6 -> "That's a multiple of 8, so halve again: 120. And 8 divides that too, so halve once more: 30."
- ex3-solve 9 -> "Of the squares below 30, only 16 leaves 0, and only 4 leaves 4. And 1 and 9 make the other 10."
- ex1 3 -> "1² = 1, and 2² = 4, and that leaves 1 again. So p² always leaves 1!"
- ex1 4 -> "20 leaves 2, and 1 + 2 = 3, so the total is a multiple of 3."

## Fixed

- 1–12: fixed in s1–s4.tsx; all lines rendered again at the end and at 0.5 and read, plus frame bursts through the sieves, the halving and the new texts.
- 13–14: not applied, they need a tts.py run by the orchestrator.
- 15: not applied, shared library outside this folder.
