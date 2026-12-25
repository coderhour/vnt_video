"""Checks every number in narration.json for a^b = b^(2a). Run: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def brute(mult, n=300):
    return [(a, b) for a in range(2, n) for b in range(2, n) if a**b == b ** (mult * a)]


# 1. Answer
pairs = brute(2)
assert pairs == [(2, 16), (4, 16), (9, 27)]
assert sum(a + b for a, b in pairs) == 74


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-065" and "choices" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == [18, 38, 54, 56, 74] and q["correct_index"] == 4

# 2. Hook: no tie, and the left side wins
assert 2**20 == 1048576 and 20**4 == 160000 and 2**20 > 20**4

# 3. Solution 1. Case b >= 2a: a^(2a) | b^(2a) iff a | b. Case b < 2a: b^b | a^b iff b | a.
for a in range(2, 40):
    for b in range(2, 40):
        assert (b ** (2 * a) % a ** (2 * a) == 0) == (b % a == 0)
        assert (a**b % b**b == 0) == (a % b == 0)
# a = m b would need m = b^(2m-1), but 2^(2m-1) > m always (x4 beats +1)
assert all(2 ** (2 * m - 1) > m for m in range(1, 500))
for a in range(2, 12):
    for k in range(1, 12):
        assert a ** (k * a) == (a**k) ** a and (k * a) ** (2 * a) == ((k * a) ** 2) ** a
        assert (a ** (k * a) == (k * a) ** (2 * a)) == (a**k == k**2 * a**2)
hits = {k: a for k in range(1, 60) for a in range(2, 200) if a**k == k**2 * a**2}
assert hits == {3: 9, 4: 4, 8: 2}
assert {(a, k * a) for k, a in hits.items()} == set(pairs)
assert 2**3 == 8 < 25 < 27 == 3**3
assert 2**4 == 16 < 36 < 81 == 3**4
assert 2**5 == 32 < 49 < 243 == 3**5
assert 2**6 == 64 == 8**2
assert 2**7 == 128 > 81 == 9**2
assert all((k + 1) ** 2 < 2 * k**2 for k in range(9, 1000))  # so 2^(k-2) stays ahead of k^2
assert 9**27 == 27**18 == 3**54 and 4**16 == 16**8 == 2**32 and 2**16 == 16**4

# 4. Solution 2: a = n^x, b = n^(x+h), x(n^h - 2) = 2h
sols = [(h, n, x) for h in range(1, 12) for n in range(2, 60) for x in range(1, 60) if x * (n**h - 2) == 2 * h]
assert sols == [(1, 3, 2), (1, 4, 1), (2, 2, 2), (3, 2, 1)]
assert {(n**x, n ** (x + h)) for h, n, x in sols} == set(pairs)
assert all(2**h - 2 > 2 * h for h in range(4, 500))
assert 4 - 2 <= 2 < 5 - 2 and 2**2 - 2 <= 4 < 3**2 - 2 and 2**3 - 2 <= 6 < 3**3 - 2  # which n fit for h = 1, 2, 3

# 5. Traps
s = {p: sum(p) for p in pairs}
assert s == {(2, 16): 18, (4, 16): 20, (9, 27): 36}
assert 36 + 20 == 56 and 20 + 18 == 38 and 36 + 18 == 54

# 6. Variant a^b = b^a, a < b
assert [(a, b) for a, b in brute(1) if a < b] == [(2, 4)] and 2**4 == 4**2 == 16
assert [(k, a) for k in range(2, 60) for a in range(2, 60) if a ** (k - 1) == k] == [(2, 2)]
assert all(2 ** (k - 1) > k for k in range(3, 500))

# 7. Script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks pass:", len(lines), "lines")
