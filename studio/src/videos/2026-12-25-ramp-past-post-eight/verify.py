"""Checks every number in narration.json / brief.md. Run from any directory."""
import json
import math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def term(i, vi, j, vj, n):
    """Term n of the arithmetic sequence with terms i, j equal to vi, vj."""
    return vi + F(vj - vi) / (j - i) * (n - i)


def total(i, vi, j, vj, lo, hi):
    return sum(term(i, vi, j, vj, n) for n in range(lo, hi + 1))


def scan(i, j, lo, hi, limit, step=F(1, 20)):
    """Best total over a grid of (term i, term j) in the disk, straight from the sum's definition."""
    k = int(math.isqrt(limit) / step) + 25
    # the total is linear in the two terms, so two samples give it exactly
    cp, cq = total(i, 1, j, 0, lo, hi), total(i, 0, j, 1, lo, hi)
    pts = ((a * step, b * step) for a in range(-k, k + 1) for b in range(-k, k + 1))
    return max((cp * p + cq * q, p, q) for p, q in pts if p * p + q * q <= limit)


# --- the question and the variant: exact grid hits the optimum, polar sweep of the edge never beats it
assert scan(3, 8, 10, 16, 20) == (70, -2, 4)
assert scan(2, 5, 6, 10, 45) == (75, -3, 6)
for (i, j, lo, hi, lim, best) in ((3, 8, 10, 16, 20, 70), (2, 5, 6, 10, 45, 75)):
    cp, cq = float(total(i, 1, j, 0, lo, hi)), float(total(i, 0, j, 1, lo, hi))
    r = math.sqrt(lim)
    top = max(r * (cp * math.cos(t / 1e4) + cq * math.sin(t / 1e4)) for t in range(62832))
    assert best - 1e-4 < top < best + 1e-9

# --- bank
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c6-107" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r:
                return r


if bank.exists():
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(70\)"

# --- shrink: count, middle term, 2q - p
assert 16 - 10 + 1 == 7 and 10 - 6 + 1 == 5
for p in range(-5, 6):
    for r in range(-5, 6):
        assert total(3, p, 8, r, 10, 16) == 7 * term(3, p, 8, r, 13) == 7 * (2 * r - p)
        assert total(2, p, 5, r, 6, 10) == 5 * term(2, p, 5, r, 8) == 5 * (2 * r - p)
        # solution 2 identity
        assert (2 * r - p) ** 2 == 4 * r * r - 4 * p * r + p * p
        assert (r + 2 * p) ** 2 == r * r + 4 * p * r + 4 * p * p
        assert (2 * r - p) ** 2 + (r + 2 * p) ** 2 == 5 * p * p + 5 * r * r
# --- solution 1: line direction (2, 1) keeps 2q - p, touch point is a quarter turn from it
assert 2 * 1 - 2 == 0
assert 2 * (-1) + 1 * 2 == 0
assert (-2) ** 2 + 4 ** 2 == 5 * 2 ** 2 == 20 and 4 + 2 * (-2) == 0
assert (-3) ** 2 + 6 ** 2 == 5 * 3 ** 2 == 45 and 2 * 6 - (-3) == 15
# --- final ramps drawn in the brief
assert [term(3, -2, 8, 4, n) for n in range(10, 17)] == [F(x, 10) for x in (64, 76, 88, 100, 112, 124, 136)]
assert [term(2, -3, 5, 6, n) for n in range(6, 11)] == [9, 12, 15, 18, 21]
# --- traps
assert 7 * F(10, 2) == 35 and term(3, -2, 8, 4, 10) + term(3, -2, 8, 4, 16) == 20
pos = [(2 * r - p, p, r) for p in range(1, 5) for r in range(1, 5) if p * p + r * r <= 20]
assert max(pos) == (7, 1, 4) and 7 * 7 == 49
assert 7 * (2 * 4 - (-1)) == 63 and (-1) ** 2 + 4 ** 2 == 17
# --- neutral ramps used before the solution stay inside the limit
assert 2 ** 2 + 3 ** 2 <= 20 and 1 ** 2 + 3 ** 2 <= 20
# --- packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["title"] == n["title"]
print("ok", len(lines), "lines; title", len(m["title"]))
