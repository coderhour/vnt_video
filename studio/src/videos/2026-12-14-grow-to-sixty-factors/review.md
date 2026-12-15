# Review: 2026-12-14-grow-to-sixty-factors (Opus, fresh)

Math: re-solved blind (2³·3⁴ has 20 factors; brute force over k < 200: 20, 25, 28, 30, 42, ... → smallest 20; variant
2³·3·k = 24 factors: 15, 20, 21, 25, ... → 15). verify.py OK. Hook true (648·8 → 35 factors, 648·7 → 40). Every trap
count checked (25 → 60, 30 → 60, 40 → 70, 60 → 72). Case list in sol1-cases is complete (two new primes would be ×4 > ×3).
**No 20 leak**: before sol1-count L3 the only 20 on screen is the A chip; intro/question/asked/try1 show no factor count;
no ✓/green on 20 before sol1-cases L11; the k = 20 ledger row is neutral until "Choice A". Title 57 chars, chapters all
≥ 10 s, duration 5:06, thumb clean (no answer, readable). Not a copy of the near-topic videos.

## Fixes

1. **MUST**: variant-answer L4–L6 (Composition.tsx `VarAnswer`, `twosL`). The twos box keeps "4 → 6 options" while
   the voice switches to the cheaper move (one more three, k = 15). On screen the boxes then read 6, 3, 2 options
   (= 36 factors), not k = 15's 4 × 3 × 2 = 24. Fix: reset the twos box when the line changes:
   `const twosL: Seq = [['4 options', w(0, 'four')], ['4 → 6\noptions', w(2, 'six')], ['4 options', w(3, 'but')]];`

2. **MUST**: traps L4 (choice D), red "too many" chip. It starts at `w(3, 'too many')` = frame 235 of the line's 248,
   and the group's `<Win to={L(4)}>` starts fading at 240, so the chip is never really seen. Fix: keep that group on
   20 frames longer: `<Win from={L(3)} to={L(4) + 20}>`. It does not overlap L5's card (x ≥ 990, y 250–440); the chip
   sits at (1380, 540).

3. NICE: traps L2 (choice C), `20 < 30` Eq. It appears at "twenty" (frame 217 of 231), and the Win fades from 223, so
   it flashes. Fix: `<Win from={L(1)} to={L(2) + 20}>`. L3's `40 = 60 − 20` first shows at "forty" (+29 f), after the fade.

4. NICE: sol1-cases L7/L8, the left row `k = 4 × 5 = 20` / `k = 2 × 3 × 5 = 30`. The final number lands 12 f / 7 f
   before the row's Win ends, so it is barely readable (the ledger keeps it, so this is not a sync error). Fix: end
   each row when the next row's "k is" is spoken: L6 row `<Win from={L(6)} to={w(7, 'k is')}>`, L7 row
   `<Win from={w(7, 'k is') - 8} to={w(8, 'k is')}>`, L8 row `<Win from={w(8, 'k is') - 8} to={L(10)}>`.

5. NICE: the hook is never paid off. Nothing says why ×7 beats ×8, although the boxes show it: a new prime doubles
   the count (×2), while 2³ only takes the twos from 4 to 7 options. Fix: re-voice sol1-cases L6 as
   "It doubles the count, like Esme's times seven. So the twos and threes must make thirty."
   Then add a small soft violet Chip "× 7 = new prime → × 2" at (840, 720), from `w(5, 'seven')` to `L(6)`. It shows
   no 20 and no count.

6. NICE: traps L2, `2⁴` `·3⁵` `·5` sit at x = 560 / 880 / 1200. With those gaps they read as three separate terms, each
   with its dot stuck to the next number. Fix: Eq x = 560, 720, 940; labels "extra 2" / "extra 3" / "+ 5" centred
   at x = 610, 800, 1000. "✓ works" stays at 1480.

7. NICE: sol1-cases `ChoiceRow x={950}` with cw 176 / gap 16 ends at x = 1894 (> 1880). Fix: `x={930}`.

## Fixed
1. done: variant-answer twosL resets to '4 options' at "but".
2. done: traps D chip group Win extended to L(4) + 20.
3. done: traps C Win extended to L(2) + 20.
4. done: sol1-cases left rows end at next "k is" (L7 and L8 rows start 8 f early).
5. done: sol1-cases line 5 re-voiced ("like Esme's times seven"); soft chip "x 7 = new prime -> x 2" at (470, 700) (moved from 840,720: it hit the choice row).
6. done: traps C Eq x = 560 / 720 / 940; labels 610 / 815 / 1000.
7. done: sol1-cases ChoiceRow x = 930.
Voice check, name check, words.json, meta chapters redone; duration 5:08. Font sizes under 48: none found.
