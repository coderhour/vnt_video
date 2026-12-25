"""Checks for amc_practice_amc10_number_theory_template:c1-933 and its variant."""
import json
from collections import Counter
from fractions import Fraction
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_number_theory_template:c1-933"


def stops(m, n):
    """Independent of the 2-and-5 rule: long division, stops iff the remainder reaches 0."""
    seen, r = set(), m % n
    while r and r not in seen:
        seen.add(r)
        r = r * 10 % n
    return r == 0


def leftover(n):
    for p in (2, 5):
        while n % p == 0:
            n //= p
    return n


def groups(N):
    """leftover -> (bottoms, tops), checked column by column against long division."""
    g = {}
    for n in range(1, N + 1):
        r = leftover(n)
        tops = [m for m in range(1, N + 1) if stops(m, n)]
        assert tops == [m for m in range(1, N + 1) if m % r == 0]
        g.setdefault(r, ([], tops))[0].append(n)
    return g


# question
g = groups(20)
assert g[1] == ([1, 2, 4, 5, 8, 10, 16, 20], list(range(1, 21)))
assert g[3] == ([3, 6, 12, 15], [3, 6, 9, 12, 15, 18])
assert g[7] == ([7, 14], [7, 14])
assert g[9] == ([9, 18], [9, 18])
assert all(g[p] == ([p], [p]) for p in (11, 13, 17, 19))
assert len(g) == 8 and 8 + 4 + 2 + 2 + 4 == 20
total = sum(stops(m, n) for m in range(1, 21) for n in range(1, 21))
assert total == 8 * 20 + 4 * 6 + 2 * 2 + 2 * 2 + 4 * 1 == 160 + 24 + 4 + 4 + 4 == 196

# solution 2: the repeaters
repeat = sum(not stops(m, n) for m in range(1, 21) for n in range(1, 21))
assert repeat == 4 * 14 + 4 * 18 + 4 * 19 == 56 + 72 + 76 == 204
assert 400 - repeat == 196 and repeat - total == 8

# spoken examples
assert Fraction(3, 8) == Fraction(375, 1000) and 8 * 125 == 1000 and 3 * 125 == 375
assert Fraction(7, 14) == Fraction(1, 2) and Fraction(6, 14) == Fraction(3, 7)
assert stops(3, 6) and not stops(3, 9) and not stops(6, 14) and not stops(1, 7)
assert all(10**k % 7 for k in range(1, 50))

# traps (sums on the cards)
assert (160, 160 + 24, 160 + 24 + 4, 160 + 24 + 4 + 4 + 4 * 2) == (160, 184, 188, 200)

# variant: 1..12
v = groups(12)
assert v[1] == ([1, 2, 4, 5, 8, 10], list(range(1, 13)))
assert v[3] == ([3, 6, 12], [3, 6, 9, 12])
assert all(v[r] == ([r], [r]) for r in (7, 9, 11)) and len(v) == 5
assert sum(stops(m, n) for m in range(1, 13) for n in range(1, 13)) == 6 * 12 + 3 * 4 + 3 == 87

# bank answer (skipped if the vnt repo is not here)
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (QID.split(":")[0] + ".json")
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == QID.split(":")[1] and "choices" in o:
                yield o
            for x in o.values():
                yield from walk(x)
        elif isinstance(o, list):
            for x in o:
                yield from walk(x)
    q = next(walk(json.loads(bank.read_text())))
    assert str(total) in q["choices"][q["correct_index"]] and q["correct_index"] == 3

# script limits
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 100, max(lines, key=len)
print("OK", total, "variant 87,", len(lines), "lines")
