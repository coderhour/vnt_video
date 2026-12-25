"""Checks every number in the script. Run from anywhere: python3 verify.py"""
import json
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
QID = "c1-062"


def by_quadratics(P, Q):
    """Blind brute force: test every (p, q), any integer roots, via the discriminant."""
    out = set()
    for p in range(1, P + 1):
        for q in range(1, Q + 1):
            d = p * p - 4 * q
            if d >= 0 and isqrt(d) ** 2 == d and (p - isqrt(d)) % 2 == 0:
                out.add(((p - isqrt(d)) // 2, (p + isqrt(d)) // 2))
    return out


def by_roots(P, Q):
    """Second brute force: all integer root pairs, negatives and zero included."""
    M = max(P, Q)
    return {(r, s) for r in range(-M, M + 1) for s in range(r, M + 1) if 1 <= r + s <= P and 1 <= r * s <= Q}


pairs = by_quadratics(50, 50)
assert pairs == by_roots(50, 50) and len(pairs) == 106
assert min(r for r, _ in pairs) == 1  # no zero or negative roots
rows = [sorted(s for r, s in pairs if r == k) for k in range(1, 9)]
assert [len(x) for x in rows] == [49, 24, 14, 9, 6, 3, 1, 0]
assert [x[-1] for x in rows[:7]] == [49, 25, 16, 12, 10, 8, 7]
assert all(x == list(range(k + 1, x[-1] + 1)) for k, x in enumerate(rows[:7]))
assert [k + 2 + x[-1] for k, x in enumerate(rows[1:7])] == [27, 19, 16, 15, 14, 14]
assert 49 + 24 + 14 == 87 and 9 + 6 + 3 + 1 == 19 and 87 + 19 == 106

# Way 2
floors = [50 // f for f in range(1, 8)]
assert floors == [50, 25, 16, 12, 10, 8, 7] and sum(floors) == 128
repeats = [sum(1 for s in range(1, 50 // f + 1) if s < f) for f in range(1, 8)]
assert repeats == [0, 1, 2, 3, 4, 5, 6] and sum(repeats) == 21
prod_only = {(r, s) for r in range(1, 51) for s in range(r, 51) if r * s <= 50}
assert len(prod_only) == 128 - 21 == 107 and prod_only - pairs == {(1, 50)}  # also the hook

# Wrong choices
unequal = {(r, s) for r, s in pairs if r < s}
trap = {
    "A": len({(r, s) for r, s in unequal if (r, s) != (1, 49)}),
    "B": len(unequal),
    "C": len({(r, s) for r, s in pairs if r * s < 50}),
    "D": len(pairs - {(7, 7)}),
}
assert trap == {"A": 98, "B": 99, "C": 104, "D": 105}
assert {(r, s) for r, s in pairs if r * s == 50} == {(2, 25), (5, 10)}
assert len(pairs) - len(unequal) == 7

# Variant
v = by_quadratics(10, 20)
assert v == by_roots(10, 20) and len(v) == 22
assert [[s for r, s in sorted(v) if r == k] for k in range(1, 6)] == [
    list(range(1, 10)), list(range(2, 9)), [3, 4, 5, 6], [4, 5], []]

# Files
qs = []
def walk(o):
    if isinstance(o, dict):
        if o.get("id") == QID and "choices" in o:
            qs.append(o)
        for x in o.values():
            walk(x)
    elif isinstance(o, list):
        for x in o:
            walk(x)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    walk(json.loads(bank.read_text()))
    assert len(qs) == 1 and qs[0]["choices"][qs[0]["correct_index"]] == r"\(106\)"
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"] and "0:00 The question" in meta["description"]
print("all checks passed: answer 106 (E), variant 22,", len(lines), "lines")
