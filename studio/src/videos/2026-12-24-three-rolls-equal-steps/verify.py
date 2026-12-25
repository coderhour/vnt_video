"""verify.py for 2026-12-24-three-rolls-equal-steps (amc_practice_amc8_mock_test_template:c2-750)."""
from itertools import product
from fractions import Fraction as F
choices = [F(1, 36), F(1, 18), F(1, 12), F(1, 9), F(1, 6)]
def good(n):
    return [r for r in product(range(1, n + 1), repeat=3) if r[1] - r[0] == r[2] - r[1]]
def by_step(n):
    d = {}
    for r in good(n): d.setdefault(r[1] - r[0], []).append(r)
    return d
G, D = good(6), by_step(6)
assert 6**3 == 216 and len(G) == 18 and F(len(G), 216) == choices[2]
# asked: 1,3,5 works; 3,1,5 fails with -2 then +4
assert (1, 3, 5) in G and (3, 1, 5) not in G and (1 - 3, 5 - 1) == (-2, 4)
# lists exactly as spoken
assert D[0] == [(k,) * 3 for k in range(1, 7)]
assert D[1] == [(1, 2, 3), (2, 3, 4), (3, 4, 5), (4, 5, 6)]
assert D[2] == [(1, 3, 5), (2, 4, 6)]
assert set(D) == {-2, -1, 0, 1, 2} and 1 + 2 * 3 == 7 > 6
up = D[1] + D[2]; down = D[-1] + D[-2]
assert len(up) == 6 and sorted(r[::-1] for r in up) == sorted(down) and (6, 4, 2) in down
# solution 2
assert F(2 + 6, 2) == 4 and F(2 + 5, 2) == F(7, 2)
pairs = [(a, c) for a, c in product(range(1, 7), repeat=2) if (a + c) % 2 == 0]
assert len(pairs) == 18 == 6 * 3 and sorted((a, c) for a, _, c in G) == sorted(pairs)
assert all(sum(1 for c in range(1, 7) if (a + c) % 2 == 0) == 3 for a in range(1, 7))
# traps
assert F(len(D[0]), 216) == choices[0]
assert len(D[0]) + len(up) == 12 and F(12, 216) == choices[1]
assert choices[3] * 216 == 24
assert F(6 * 6, 216) == choices[4] and 36 - len(pairs) == 18 == 36 // 2
# variant: spinner 1 to 5
W, E = good(5), by_step(5)
odd = [k for k in range(1, 6) if k % 2]; even = [k for k in range(1, 6) if k % 2 == 0]
assert odd == [1, 3, 5] and even == [2, 4] and 9 + 4 == len(W) == 13 and F(13, 5**3) == F(13, 125)
assert (len(E[0]), sum(len(v) for s, v in E.items() if s > 0), sum(len(v) for s, v in E.items() if s < 0)) == (5, 4, 4)
print("OK: 1/12 (choice C), variant 13/125")
