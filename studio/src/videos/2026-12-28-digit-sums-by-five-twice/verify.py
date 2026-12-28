"""Verify amc_practice_amc10_number_theory_template:c4-102 (answer C = 18) and the variant (6)."""
import json
from pathlib import Path


def S(m):
    return sum(map(int, str(m)))


def nines(n):
    return len(str(n)) - len(str(n).rstrip('9'))


# --- main question: brute force
good = [n for n in range(1, 10**6) if S(n) % 5 == 0 and S(n + 1) % 5 == 0]
assert len(good) == 18
assert [0, 9, 18, 20, 36].index(len(good)) == 2

# carry rule: exactly k nines at the end -> change of 1 - 9k
assert all(S(n + 1) == S(n) + 1 - 9 * nines(n) for n in range(1, 10**6))
drops = [1 - 9 * k for k in range(7)]
assert drops == [1, -8, -17, -26, -35, -44, -53]
assert [k for k in range(7) if drops[k] % 5 == 0] == [4]
assert all(nines(n) == 4 for n in good)

# examples on screen
assert (S(23), S(24), S(39), S(40)) == (5, 6, 12, 4)
assert (S(99), S(100)) == (18, 1)

# form a b 9999, b != 9
AB = [(a, b) for a in range(10) for b in range(9) if (a + b + 36) % 5 == 0]
assert sorted(a * 10**5 + b * 10**4 + 9999 for a, b in AB) == good
assert max(a + b for a in range(10) for b in range(9)) == 17
assert {a + b for a, b in AB} == {4, 9, 14}

# solution 1
by = lambda t: [p for p in AB if sum(p) == t]
assert by(4) == [(0, 4), (1, 3), (2, 2), (3, 1), (4, 0)]
assert by(9) == [(a, 9 - a) for a in range(1, 10)] and len(by(9)) == 9
assert by(14) == [(6, 8), (7, 7), (8, 6), (9, 5)]
assert 5 + 9 + 4 == 18

# solution 2: each b in 0..8 has exactly two a
assert [a % 5 for a in range(10)] == [0, 1, 2, 3, 4] * 2
assert all(sum(q == b for _, q in AB) == 2 for b in range(9)) and 9 * 2 == 18
assert [a for a, b in AB if b == 2] == [2, 7]
assert (S(229999), S(230000), S(729999), S(730000)) == (40, 5, 45, 10)

# --- traps
assert not any(S(n) % 5 == 0 and S(n + 1) % 5 == 0 for n in range(1, 10**6) if nines(n) == 0)  # A: 0
loose = [n for n in range(1, 10**6) if n % 10**4 == 9999 and S(n) % 5 == 0]  # D: b may be 9
assert len(loose) == 20 and sorted(set(loose) - set(good)) == [99999, 599999]
assert nines(99999) == nines(599999) == 5
assert (S(599999), S(600000), S(99999), S(100000)) == (50, 6, 45, 1) and 50 - 6 == 45 - 1 == 44
assert len(by(9)) == 9  # B
assert 4 * 9 == 36  # E

# --- variant: n < 100,000, both multiples of 13
var = [n for n in range(1, 10**5) if S(n) % 13 == 0 and S(n + 1) % 13 == 0]
assert var == [48999, 57999, 66999, 75999, 84999, 93999] and len(var) == 6
assert [k for k in range(6) if drops[k] % 13 == 0] == [3]
assert {S(n) for n in var} == {39} and {S(n + 1) for n in var} == {13}
assert {n // 10**4 + n // 1000 % 10 for n in var} == {12}
assert [t for t in range(18) if (t + 27) % 13 == 0] == [12]
assert sorted(n // 1000 % 10 for n in var) == [3, 4, 5, 6, 7, 8]

# script limits
d = json.loads((Path(__file__).parent / 'narration.json').read_text())
lines = [l.replace('<short pause> ', '') for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95
print(f'all checks pass: answer 18 (C), variant 6, {len(lines)} lines, longest {max(map(len, lines))}')
