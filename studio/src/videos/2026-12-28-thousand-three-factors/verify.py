"""Checks for 2026-12-28-thousand-three-factors (amc_practice_amc10_mixed_template:c4-116):
ways to write 1000 as an unordered product of three positive integers. Answer 19 (choice C, index 2)."""
import json
from collections import Counter
from pathlib import Path


def analyse(n):
    divs = [d for d in range(1, n + 1) if n % d == 0]
    ordered = [(a, b, n // (a * b)) for a in divs for b in divs if (n // a) % b == 0]
    orders = Counter(tuple(sorted(t)) for t in ordered)
    by = {k: sorted(t for t in orders if len(set(t)) == k) for k in (1, 2, 3)}
    for k, want in ((1, 1), (2, 3), (3, 6)):          # orders per type
        assert all(orders[t] == want for t in by[k])
    return ordered, sorted(orders), by


def shares(k):                                        # ways the 2nd and 3rd factor split what the 1st leaves
    return [sum(1 for b in range(k + 1) if a + b <= k) for a in range(k + 1)]


# ---- main question ----
ordered, ways, by = analyse(1000)
assert 2 * 5 * 100 == 1000 == 10**3 == 2**3 * 5**3
assert shares(3) == [4, 3, 2, 1] and sum(shares(3)) == 10
assert len(ordered) == 10 * 10 == 100 and 100 % 6 != 0
assert by[1] == [(10, 10, 10)]
assert [a for a in range(1, 1001) if 1000 % (a * a) == 0] == [1, 2, 5, 10]
assert by[2] == [(1, 1, 1000), (2, 2, 250), (5, 5, 40)]
assert 3 * 3 == 9 and 100 - 9 - 1 == 90 and 90 // 6 == 15 == len(by[3]) and 90 % 6 == 0
assert 15 + 3 + 1 == 19 == len(ways)

# ---- Solution 2: list by the smallest factor ----
LIST = {
    1: [(1, 1000), (2, 500), (4, 250), (5, 200), (8, 125), (10, 100), (20, 50), (25, 40)],
    2: [(2, 250), (4, 125), (5, 100), (10, 50), (20, 25)],
    4: [(5, 50), (10, 25)],
    5: [(5, 40), (8, 25), (10, 20)],
    10: [(10, 10)],
}
assert sorted((a, *p) for a, ps in LIST.items() for p in ps) == ways
assert [len(v) for v in LIST.values()] == [8, 5, 2, 3, 1] and 8 + 5 + 2 + 3 + 1 == 19
# 8: both pairs of 125 use a factor below 8; divisors after 10 start at 20, and 11^3 > 1000
assert [(b, 125 // b) for b in range(1, 12) if 125 % b == 0] == [(1, 125), (5, 25)] and 11**3 > 1000
assert [d for d in range(1, 11) if 1000 % d == 0] == [1, 2, 4, 5, 8, 10]

# ---- choices ----
choices = [15, 18, 19, 22, 100]
assert choices[2] == len(ways)
assert choices[0] == len(by[3])                       # only all-different
assert choices[1] == 15 + 3                           # forgot 10 x 10 x 10
assert choices[3] == 15 + 2 * 3 + 1 == 15 + 6 + 1     # each two-equal product twice
assert choices[4] == len(ordered)                     # every order

# ---- variant: 225 ----
o, w, v = analyse(225)
assert 225 == 3**2 * 5**2 and shares(2) == [3, 2, 1] and sum(shares(2)) == 6
assert len(o) == 6 * 6 == 36
assert [a for a in range(1, 226) if 225 % (a * a) == 0] == [1, 3, 5, 15]
assert v[2] == [(1, 1, 225), (1, 15, 15), (3, 3, 25), (5, 5, 9)] and v[1] == []
assert 6**3 < 225 < 7**3
assert 36 - 4 * 3 == 24 and 24 // 6 == 4
assert v[3] == [(1, 3, 75), (1, 5, 45), (1, 9, 25), (3, 5, 15)]
assert len(w) == 4 + 4 == 8

# ---- script limits, and the bank entry when vnt is on this machine ----
scenes = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())['scenes']
assert sum(len(s['lines']) for s in scenes) == 58
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c4-116' and 'choices' in x: yield x
            x = list(x.values())
        if isinstance(x, list):
            for y in x: yield from find(y)
    q = next(find(json.loads(bank.read_text())))
    assert [int(c.strip('\\()')) for c in q['choices']] == choices and q['correct_index'] == 2

print('all checks pass: answer 19 (C); variant 225 -> 8')
