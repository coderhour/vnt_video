"""Checks every number in narration.json / brief.md for amc_practice_amc10_number_theory_template:c4-061."""
import json
from math import gcd, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def find(o, qid):
    if isinstance(o, dict):
        if o.get("id") == qid and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            if r := find(x, qid):
                return r


def v(p, n):
    k = 0
    while n % p == 0:
        n //= p
        k += 1
    return k


N = range(1, 101)
good = [n for n in N if 2 * lcm(n, 18) == 3 * lcm(n, 12)]
assert len(good) == 66
q = find(json.loads(BANK.read_text()), "c4-061")
assert q["choices"][q["correct_index"]] == r"\(66\)"
assert [c.strip("\\()") for c in q["choices"]] == ["64", "66", "72", "75", "89"]

# hook and test rows
assert {1, 2, 3} <= set(good) and 4 not in good
assert (lcm(1, 18), lcm(1, 12), lcm(4, 18), lcm(4, 12)) == (18, 12, 36, 12)
assert (2 * 18, 3 * 12, 2 * 36) == (36, 36, 72)

# solution 1: prime counts on each side
for n in range(1, 5000):
    L, R = 2 * lcm(n, 18), 3 * lcm(n, 12)
    a, b = v(2, n), v(3, n)
    assert (v(2, L), v(2, R)) == ((2, 2) if a <= 1 else (a + 1, a))
    assert (v(3, L), v(3, R)) == ((2, 2) if b <= 1 else (b, b + 1))
    assert all(v(p, L) == v(p, R) == v(p, n) for p in (5, 7, 11, 13))
    assert (L == R) == (n % 4 != 0 and n % 9 != 0)
    # solution 2: both tops are 36n, so the gcfs must match
    assert L == 36 * n // gcd(n, 18) and R == 36 * n // gcd(n, 12)
    assert (L == R) == (gcd(n, 18) == gcd(n, 12))
    if n % 4 == 0:
        assert gcd(n, 12) in (4, 12)
    if n % 9 == 0:
        assert gcd(n, 18) in (9, 18)
    if L == R:
        assert gcd(n, 18) in (1, 2, 3, 6)
    # variant
    ok = 2 * lcm(n, 12) == 3 * lcm(n, 8)
    assert ok == (gcd(n, 12) == gcd(n, 8)) == (n % 3 != 0 and n % 8 != 0)

divs = lambda m: [d for d in range(1, m + 1) if m % d == 0]
assert divs(18) == [1, 2, 3, 6, 9, 18] and divs(12) == [1, 2, 3, 4, 6, 12] and divs(8) == [1, 2, 4, 8]
m4, m9 = {n for n in N if n % 4 == 0}, {n for n in N if n % 9 == 0}
assert (len(m4), len(m9), sorted(m4 & m9)) == (25, 11, [36, 72]) and 100 - 25 - 11 + 2 == 66

# traps
assert (100 - 25 - 11, 100 - 25, 100 - 11) == (64, 75, 89)
rule = lambda n: n % 4 and n % 9
assert sum(1 for n in range(1, 37) if rule(n)) == 24 and 3 * 24 == 72 and 3 * 36 == 108
assert [n for n in range(101, 109) if rule(n)] == [101, 102, 103, 105, 106, 107]

# variant
var = [n for n in N if 2 * lcm(n, 12) == 3 * lcm(n, 8)]
m3, m8 = {n for n in N if n % 3 == 0}, {n for n in N if n % 8 == 0}
assert (len(m3), len(m8), sorted(m3 & m8)) == (33, 12, [24, 48, 72, 96])
assert len(var) == 59 == 100 - 33 - 12 + 4 and 2 * 12 == 3 * 8 == 24

nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60
assert set(nar["captions"]) <= set(lines)
print("ok:", len(good), len(var), len(lines), "lines")
