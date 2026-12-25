"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def prods(add, gap, count):
    """P[n] = product of the first n brackets 1 + add/(k(k+gap)), multiplied out exactly."""
    p = [F(1)]
    for k in range(1, count + 1):
        p.append(p[-1] * (1 + F(add, k * (k + gap))))
    return p


# Main question, by brute force
P = prods(2, 3, 300)
assert all(a < b for a, b in zip(P, P[1:]))
ans = next(n for n in range(1, 301) if P[n] > F(29, 10))
assert ans == 58 and P[57] == F(29, 10) and P[58] == F(177, 61)
choices = [29, 57, 58, 59, 87]

# Solution 1: tops, split, chains, formula, inequality
assert [k * (k + 3) + 2 for k in (1, 2, 3)] == [6, 12, 20] and [k * (k + 3) for k in (1, 2, 3)] == [4, 10, 18]
for n in range(1, 301):
    assert n * (n + 3) + 2 == (n + 1) * (n + 2)
    assert 1 + F(2, n * (n + 3)) == F(n + 1, n) * F(n + 2, n + 3)
    a = b = F(1)
    for k in range(1, n + 1):
        a *= F(k + 1, k)
        b *= F(k + 2, k + 3)
    assert a == n + 1 and b == F(3, n + 3) and P[n] == F(3 * (n + 1), n + 3)
    assert (P[n] > F(29, 10)) == (30 * n + 30 > 29 * n + 87) == (n > 57)
    # Solution 2: the gap
    assert 3 - P[n] == F(6, n + 3) and 3 * (n + 3) - 3 * (n + 1) == 9 - 3 == 6
    assert (P[n] > F(29, 10)) == (F(6, n + 3) < F(1, 10)) == (n + 3 > 60)
assert P[1:6] == [F(3, 2), F(9, 5), 2, F(15, 7), F(9, 4)]
assert [3 - p for p in P[1:6]] == [F(3, 2), F(6, 5), 1, F(6, 7), F(3, 4)]
assert 3 - F(29, 10) == F(1, 10) == F(6, 60)

# Traps
assert 3 - P[29] == F(6, 32) > F(1, 10)
assert P[59] > F(29, 10) and P[87] > F(29, 10) and 29 * 3 == 87
assert [round(float(P[n]), 4) for n in (56, 57, 58, 59)] == [2.8983, 2.9, 2.9016, 2.9032]

# Variant: 1 + 4/(k(k+5)), at least 9/2
V = prods(4, 5, 300)
assert next(n for n in range(1, 301) if V[n] >= F(9, 2)) == 35 and V[35] == F(9, 2)
assert [k * (k + 5) + 4 for k in (1, 2)] == [10, 18] == [2 * 5, 3 * 6]
for n in range(1, 301):
    assert 1 + F(4, n * (n + 5)) == F(n + 1, n) * F(n + 4, n + 5) and V[n] == F(5 * (n + 1), n + 5)
    assert (V[n] >= F(9, 2)) == (10 * n + 10 >= 9 * n + 45) == (n >= 35)

# Script contract
nar = json.loads((HERE / "narration.json").read_text())
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert sum(len(s["lines"]) for s in nar["scenes"]) <= 60
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (meta["question_id"].split(":")[0] + ".json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c2-037" and "prompt" in x:
                return x
            x = list(x.values())
        if isinstance(x, list):
            return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == choices and choices[q["correct_index"]] == ans
print("ok: answer 58 (C), variant 35")
