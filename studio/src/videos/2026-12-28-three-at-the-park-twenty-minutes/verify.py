"""Verify amc_practice_amc10_counting_template:c5-128: three arrivals uniform in an hour, each stays 20 min.
All together <=> last arrival - first arrival <= 20 min. Answer 7/27 (choice B)."""
import json, random
from fractions import Fraction as F
from pathlib import Path

ANS = F(7, 27)
CHOICES = [F(1, 27), ANS, F(1, 3), F(5, 9), F(20, 27)]
rng = random.Random(1)

# brute force: scan the minutes; is anyone-at-every-bar moment there? (independent of the max - min rule)
def moment(ts, stay):  # a common moment, if any, can always be taken at some arrival
    return any(all(x <= m <= x + stay for x in ts) for m in ts)
def monte(stay, T=300000):
    return sum(moment([60 * rng.random() for _ in range(3)], stay) for _ in range(T)) / T
assert abs(monte(20) - ANS) < 0.004
assert abs(monte(30) - F(1, 2)) < 0.004

# exact grid: hour = n ticks at tick midpoints, stay = k ticks; tends to the answer like 1/n
def grid(n, k):
    return F(sum(max(a, b, c) - min(a, b, c) <= k for a in range(n) for b in range(n) for c in range(n)), n**3)
g1, g2 = grid(60, 20), grid(120, 40)
assert abs(2 * g2 - g1 - ANS) < F(1, 1000)

# solution 1: box of side n units (1 unit = one stay)
def box(n):
    stick, tip = F(n - 1) * 1 * 1, F(1, 3)
    return stick, stick + tip, 3 * (stick + tip), 3 * (stick + tip) / n**3
assert box(3) == (2, F(7, 3), 7, ANS) and 3**3 == 27
assert abs(sum(((i + .5) / 1000)**2 for i in range(1000)) / 1000 - 1/3) < 1e-6  # shrinking squares = 1/3

# solution 2: rough answer, then the edge
rough = 3 * F(1, 3)**2
assert rough == F(3, 9) == F(9, 27) == F(1, 3)
assert F(40, 60) == F(2, 3)  # Ann after 1:40 has chance 1/3
assert F(1, 3) * F(1, 9) == F(1, 27)
over = F(1, 3) * (F(1, 9) - F(1, 27))
assert over == F(1, 3) * F(2, 27) == F(2, 81) and 3 * over == F(2, 27)
assert rough - 3 * over == ANS
late = [60 * (2 + rng.random()) / 3 for _ in range(200000)]
both = sum(all(t <= 60 * rng.random() <= t + 20 for _ in range(2)) for t in late) / 200000
assert abs(both - 1/27) < 0.003  # Ann late: both fit 1/27 of the time

# choices
assert CHOICES.index(ANS) == 1 and len(set(CHOICES)) == 5
assert CHOICES[0] == F(1, 3)**3                       # A: all in one set third of the hour
assert CHOICES[2] == rough                            # C: no edge fix
assert CHOICES[3] == 1 - F(2 * 2, 3 * 3)              # D: two named friends (two leg-2 corners = 2x2 square)
two = sum(abs(rng.random() - rng.random()) <= 1/3 for _ in range(200000)) / 200000
assert abs(two - 5/9) < 0.005 and ANS < CHOICES[3]
assert CHOICES[4] == 1 - ANS                          # E: never all together

# variant: 30-minute stays
assert box(2) == (1, F(4, 3), 4, F(1, 2)) and 2**3 == 8 and F(4, 8) == F(1, 2)
vr, vo = 3 * F(1, 2)**2, F(1, 2) * (F(1, 4) - F(1, 12))
assert vr == F(3, 4) and vo == F(1, 12) and 3 * vo == F(1, 4) and vr - 3 * vo == F(1, 2)

# brief.md figure: example bars, and the box projection stays in the left half above the captions
a, b, c = F(6, 10), F(11, 10), F(14, 10)
assert c <= a + 1 and F(19, 10) > a + 1 and 250 + 470 * 3 == 1660
P = lambda x, y, z, u=1: (240 + u * (147 * x + 90 * y), 800 - u * (30 * y + 147 * z))
assert P(3, 3, 3) == (951, 269) and P(2, 2, 2, 1.5) == (951, 269)

# script limits and no leftovers from the parent (15 min, 3:00-4:00, 64, Ana/Cara, cafe)
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58 and set(n['captions']) <= set(lines)
text = json.dumps(n).lower()
for w in ('fifteen', 'cafe', 'cara', '"ana', ' ana ', 'sixty-four', 'thirty-two', 'sixteen', 'quarter', 'three forty', "four o'clock", '3:00', '3:15', '3:45', '4:00', '/64', '/32', '/16'):
    assert w not in text, w
print('all checks pass: answer 7/27 (B); variant 1/2;', len(lines), 'lines')
