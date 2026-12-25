"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def divs(n):
    small = [d for d in range(1, int(n**0.5) + 1) if n % d == 0]
    return sorted({*small, *(n // d for d in small)})


def val(n, p):
    e = 0
    while n % p == 0:
        n //= p
        e += 1
    return e


def rows(n, p):
    out = {}
    for d in divs(n):
        out.setdefault(val(d, p), []).append(d)
    return [out[i] for i in sorted(out)]


# Brute force: divisor counts by sieve
L = 60000
d = [0] * (10 * L + 1)
for i in range(1, 10 * L + 1):
    for j in range(i, 10 * L + 1, i):
        d[j] += 1
hits = [n for n in range(1, L + 1) if (d[n], d[2 * n], d[3 * n]) == (20, 24, 30)]
assert hits[0] == 240 and len(hits) > 100
assert {d[6 * n] for n in hits} == {36}
assert all(val(n, 2) == 4 and val(n, 3) == 1 for n in hits)

# All N: exponents x, y and k = choices from the other primes
sols = [(x, y, k) for x in range(20) for y in range(20) for k in range(1, 21)
        if ((x + 1) * (y + 1) * k, (x + 2) * (y + 1) * k, (x + 1) * (y + 2) * k) == (20, 24, 30)]
assert sols == [(4, 1, 2)]
assert 6 * 3 * 2 == 24 + 12 == 24 * 3 // 2 == 36

# Bank key
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-070":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(36\)" and q["correct_index"] == 1

# Solution 1 pictures
assert rows(12, 2) == [[1, 3], [2, 6], [4, 12]]
assert rows(24, 2) == [[1, 3], [2, 6], [4, 12], [8, 24]]
for n in hits[:50]:
    assert [len(r) for r in rows(n, 3)] == [10, 10]
    assert [len(r) for r in rows(3 * n, 3)] == [10, 10, 10]
    assert [len(r) for r in rows(2 * n, 3)] == [12, 12]
    assert [len(r) for r in rows(6 * n, 3)] == [12, 12, 12]
    # trap A: exactly two divisors use both the extra 2 and the extra 3
    both = [t for t in divs(6 * n) if (2 * n) % t and (3 * n) % t]
    assert len(both) == 2 and 20 + 4 + 10 + len(both) == 36
assert [t for t in divs(1440) if 480 % t and 720 % t] == [288, 1440]
assert [d[240 * m] for m in (1, 2, 3, 6)] == [20, 24, 30, 36]

# Traps
assert (20 + 4 + 10, 4 * 10, 20 + 24, 24 * 2) == (34, 40, 44, 48)
assert all(d[3 * n] == 2 * d[n] if n % 3 else d[3 * n] < 2 * d[n] for n in range(1, 5000))

# Variant
v = [n for n in range(1, L + 1) if (d[n], d[2 * n], d[5 * n]) == (12, 16, 18)]
assert v[0] == 60 and {d[10 * n] for n in v} == {24}
for n in v[:50]:
    assert [len(r) for r in rows(n, 5)] == [6, 6]
    assert [len(r) for r in rows(2 * n, 5)] == [8, 8]
    assert [len(r) for r in rows(10 * n, 5)] == [8, 8, 8]

# Recap: times a prime adds exactly one row; old rows = old count / new row
for n in range(1, 400):
    for p in (2, 3, 5, 7):
        a, b = rows(n, p), rows(p * n, p)
        assert b[:-1] == a and len({len(r) for r in b}) == 1
        assert len(a) == d[n] // (d[p * n] - d[n])
assert gcd(6, 5) == 1

# Script and package limits
s = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [t for x in s for t in x["lines"]]
assert len(lines) <= 60 and all(len(t) <= 102 for t in lines), [t for t in lines if len(t) > 102]
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and "0:00 The question" in m["description"]
print("ok:", len(lines), "lines, title", len(m["title"]), "chars")
