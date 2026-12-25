# Brief: 2026-12-24-six-ten-raffle-tickets
Question `amc_practice_amc8_mixed_template:c1-432`. Answer **200, choice B (index 1)**. Variant (1 to 500, multiples of 10 or 14, not 35) answer **71**.
TWIN of `2026-12-14-six-or-ten-sieve` (numbers below 1000, answer 199): reuse its scenes, two-circle Venn, "× 15" stamp and two piles.
Prompt (verbatim): "How many whole numbers from \(1\) to \(1000\) are multiples of \(6\) or \(10\), but not multiples of \(15\)?"
Choices A–E: 167, 200, 233, 266, 300. No bank figure.
Level badge: Level 4. Lines are 1-based within each scene.

## Numbers that change from the parent
99 → 100 (multiples of 10), 265 → 266, 232 → 233, 199 → 200, 66 → 67 (second pile). Unchanged: 166, 33, 133, 996, 990.
In the parent 66 was the pile of tens; here 66 appears only in the traps (all multiples of 15).

## Not on screen too early
- Before try1 ends: no 30, 33, 233 or any count; circles carry only "× 6" and "× 10", equal size (never sized by count).
- 30 first at sol1-ten L2, 33 at sol1-both L1, 233 at sol1-both L3 (chip unlit). 200 and the ✓ on B first at sol1-answer L2; 133 and 67 only in sol2-piles.
- 71, 78, 70 and 7 only in variant-answer.

## Scenes
- **intro** (new): a roll of raffle tickets, one blank ticket tagged "winner?" gets a red "kicked out" stamp. No ticket numbers, no 6 / 10 / 15, no 30.
- **question** L2: Mark "from 1 to 1000", "multiples of 6 or 10". L3: Mark "not multiples of 15" red. L4: chips light as read.
- **asked** L1: ticket strip 1, 2, 3, …, 1000. L2: parent's two rows (in / out).
- **try1**: pause card, 5 s.
- **sol1-six**: parent as is (`6 × 166 = 996`, 166).
- **sol1-ten** L1: `10 × 100 = 1000`, 100. L2: lens amber, "× 30".
- **sol1-both** L1: `30 × 33 = 990`, 33. L2: `166 + 100 = 266`, lens flashes twice. L3: `266 − 33 = 233`.
- **sol1-fifteen**: parent as is (stamp lands on the lens, 33; "15" bounces off).
- **sol1-answer** L1: `233 − 33 =` blank. L2: 200, chime. L3: chip B ✓. Drop the parent's "200 − 1" note.
- **sol2-idea**: parent as is.
- **sol2-piles** L1: `166 − 33 = 133`. L2: `100 − 33 = 67`. L3: stamp finds nothing.
- **sol2-answer** L1: `133 + 67 =` blank. L2: 200, chime. L3: tip card.
- **traps** (chip lit per line) L1: D 266, `166 + 100`. L2: C 233. L3: A 167, `233 − 66 = 167`. L4: chips 15, 45 outside the Venn, ✗.
  L5: E 300 crossed, `166 + 100 = 266`.
- **variant** L1–L2: new Venn "× 10" / "× 14", stamp "× 35", "1 to 500". No counts, no choices. **try2**: pause card, 5 s.
- **variant-answer** L1: 50 and 35. L2: lens "× 70", 7; `50 + 35 − 7 = 78`. L3: "35 and 10 → × 70", "35 and 14 → × 70", stamp on lens.
  L4: `78 − 7 =` blank. L5: 71, chime. (Note: 35 is both the stamp's number and the count of 14s; label the count "35 numbers".)
- **recap** L1–L2: parent's cards. L3: SignOff "Good luck with your next raffle!".

## Traps
- 266: adds both circles, middle never removed (same number as the bank's slip, 233 + 33). 233: forgets the fifteens (bank note).
- 167: takes away all 66 multiples of 15, even odd ones never on the list. 300: no natural slip; more than both circles together.

## Thumb
Hook "Winning Tickets?". Parent's Venn with "× 6", "× 10" and the red "× 15" stamp, over a strip of blank tickets. No counts, no 200.
