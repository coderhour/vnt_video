"""Checks for amc_practice_amc10_number_theory_template:c1-582 (89, choice C) and the variant (31)."""
import json
import re
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def gaps(*coins):  # every positive amount that can't be paid; all are below the square of the largest coin
    top = max(coins) ** 2
    ok = [True] + [False] * top
    for n in range(1, top + 1):
        ok[n] = any(n >= c and ok[n - c] for c in coins)
    assert all(ok[-min(coins):])  # a full run of payable amounts, so everything above works too
    return [n for n in range(1, top) if not ok[n]]


def runs(xs):
    out = []
    for x in xs:
        if out and x == out[-1][-1] + 1:
            out[-1].append(x)
        else:
            out.append([x])
    return out


# the question, by brute force over a (the count grows with a: a(a-1)/2 >= a-1, so a <= 46)
hits = [(a, max(gaps(a, a + 1))) for a in range(2, 47) if len(gaps(a, a + 1)) == 45]
assert hits == [(10, 89)], hits


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-582" and "prompt" in o:
            return o
        o = list(o.values())
    return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None


q = find(json.loads(BANK.read_text()))
choices = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
assert "a+1" in q["prompt"] and "45" in q["prompt"]
assert choices == [45, 79, 89, 90, 109] and choices[q["correct_index"]] == 89

# small case 4 and 5
assert gaps(4, 5) == [1, 2, 3, 6, 7, 11]

# solution 1: gap sizes a-1, ..., 1; k coins pay ka..k(a+1)
for a in range(2, 30):
    assert [len(r) for r in runs(gaps(a, a + 1))] == list(range(a - 1, 0, -1))
    # solution 2: a-1 rows of width a, green k+1 and red a-1-k in row k, last cell red
    g = set(gaps(a, a + 1))
    rows = [[k * a + j for j in range(a)] for k in range(a - 1)]
    assert [sum(n in g for n in r) for r in rows] == list(range(a - 1, 0, -1))
    assert all((n in g) == (j > k) for k, r in enumerate(rows) for j, n in enumerate(r))
    assert rows[-1][-1] == max(g) == 2 * len(g) - 1 == a * (a + 1) - a - (a + 1)
s, sums = 0, []
for i in range(1, 10):
    s += i
    sums.append(s)
assert sums == [1, 3, 6, 10, 15, 21, 28, 36, 45]
G = gaps(10, 11)
assert runs(G)[-2:] == [[78, 79], [89]] and len(runs(G)) == 9
pay = lambda k, lo, hi: sorted({k * lo + j for j in range(k * (hi - lo) + 1)})
assert (pay(8, 10, 11)[0], pay(8, 10, 11)[-1]) == (80, 88) and (pay(9, 10, 11)[0], pay(9, 10, 11)[-1]) == (90, 99)

# traps
assert 79 in G and 9 * 10 == 90 and 10 * 11 - 1 == 109 == 9 * 11 + 10

# variant: a, a+1, a+2 with 16 gaps (the count is at least a-1, so a <= 17)
v = [(a, max(gaps(a, a + 1, a + 2))) for a in range(2, 18) if len(gaps(a, a + 1, a + 2)) == 16]
assert v == [(8, 31)], v
assert [len(r) for r in runs(gaps(8, 9, 10))] == [7, 5, 3, 1]
assert len(gaps(7, 8, 9)) == 12 and len(gaps(9, 10, 11)) == 20
assert (3 * 8, 3 * 10, 4 * 8) == (24, 30, 32)

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
cap = lambda l: n["captions"].get(l, l)
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(cap(l)) <= 100 for l in lines), [l for l in lines if len(cap(l)) > 100]
m = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert m["title"] == n["title"] and len(m["title"]) <= 60
print("all checks pass:", len(lines), "lines; answer 89 (C); variant 31; title", len(m["title"]))
