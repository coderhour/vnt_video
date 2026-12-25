"""Checks for amc_practice_amc10_mock_test_template:c2-110 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def solve(states, step, value):
    """Exact chances: value(s) at an end state, else the weighted average over step(s) (Gauss-Jordan)."""
    idx = {s: i for i, s in enumerate(states)}
    n = len(states)
    rows = []
    for s in states:
        row = [F(0)] * (n + 1)
        row[idx[s]] += 1
        end = value(s)
        if end is not None:
            row[n] = F(end)
        else:
            for t, w in step(s):
                row[idx[t]] -= w
        rows.append(row)
    for c in range(n):
        k = next(r for r in range(c, n) if rows[r][c])
        rows[c], rows[k] = rows[k], rows[c]
        d = rows[c][c]
        rows[c] = [x / d for x in rows[c]]
        for r in range(n):
            f = rows[r][c]
            if r != c and f:
                rows[r] = [x - f * y for x, y in zip(rows[r], rows[c])]
    return {s: rows[i][n] for s, i in idx.items()}


def rounds(weight):
    """One round of the real game; weight = how likely each living pair is to be picked."""
    def step(s):
        pairs = list(combinations([i for i in range(3) if s[i]], 2))
        total = sum(weight(s, p) for p in pairs)
        for i, j in pairs:
            for win, lose in ((i, j), (j, i)):
                t = list(s)
                t[win] += 1
                t[lose] -= 1
                yield tuple(t), F(weight(s, (i, j)), 2 * total)
    return step


# The real game, every state (a, b, c), solved exactly. Second rule: pairs with more tokens are picked more often.
STATES = [(a, b, 10 - a - b) for a in range(11) for b in range(11 - a)]
uniform = rounds(lambda s, p: 1)
lopsided = rounds(lambda s, p: s[p[0]] * s[p[1]])
for step in (uniform, lopsided):
    ben = solve(STATES, step, lambda s: F(s[1] == 10) if 10 in s else None)
    assert all(ben[s] == F(s[1], 10) for s in STATES)
ends = solve(STATES, uniform, lambda s: 1 if 10 in s else None)
assert set(ends.values()) == {1}  # the game ends with probability 1
START = (2, 3, 5)
answer = solve(STATES, uniform, lambda s: F(s[1] == 10) if 10 in s else None)[START]
assert answer == F(3, 10)

# Bank: the answer and the choices.
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-110":
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            hit = find(v)
            if hit:
                return hit


q = find(bank)
CHOICES = [F(1, 5), F(9, 38), F(3, 10), F(1, 3), F(1, 2)]
assert q["choices"] == [r"\(\frac15\)", r"\(\frac{9}{38}\)", r"\(\frac{3}{10}\)", r"\(\frac13\)", r"\(\frac12\)"]
assert CHOICES[q["correct_index"]] == answer and answer < F(1, 3)


# Solution 1: the ladder. Every middle rung is the average of its neighbours -> equal climbs.
def ladder(low, high):
    return solve(list(range(low, high + 1)), lambda n: [(n - 1, F(1, 2)), (n + 1, F(1, 2))],
                 lambda n: {low: 0, high: 1}.get(n))


lad = ladder(0, 10)
assert all(lad[n + 1] - lad[n] == F(1, 10) for n in range(10)) and lad[3] == F(3, 10)

# Solution 2: the average stays 3, both in the two-flip tree and in the real game, round after round.
two = [1, 3, 3, 5]
assert sorted(x + d for x in (2, 4) for d in (-1, 1)) == two and sum(two) == 12 and F(12, 4) == 3
dist = {START: F(1)}
for _ in range(12):
    new = {}
    for s, w in dist.items():
        for t, v in ([(s, F(1))] if 10 in s else uniform(s)):
            new[t] = new.get(t, 0) + w * v
    dist = new
    assert sum(w * s[1] for s, w in dist.items()) == 3
assert 10 * answer == 3

# Traps.
assert F(2, 10) == CHOICES[0] and F(5, 10) == CHOICES[4] and F(2 + 3 + 5, 10) == 1
assert F(3**2, 2**2 + 3**2 + 5**2) == CHOICES[1] and 4 + 9 + 25 == 38 and 10 * CHOICES[1] == F(90, 38) < 3 == F(114, 38)
assert 10 * CHOICES[3] > 3 > 2  # Ana's average would jump from 2 to 3 1/3

# Variant: start at 4, stop at 7 or 2.
var = ladder(2, 7)[4]
assert var == F(2, 5) and 7 - 2 == 5 and 4 - 2 == 2
assert 7 * var == F(14, 5) and 2 * (1 - var) == F(6, 5) and F(14, 5) + F(6, 5) == F(20, 5) == 4

# Script and packaging limits.
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and sum("Vantee" in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
assert all(k in lines for k in n.get("captions", {}))
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"]
print("all checks pass:", answer, "variant", var, "lines", len(lines))
