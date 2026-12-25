"""Checks every number in narration.json / brief.md for 2026-12-25-no-square-partners."""
import json
from itertools import combinations
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def sq(n):
    return isqrt(n) ** 2 == n


def left(n):
    """n divided by its biggest square divisor."""
    return n // max(d for d in range(1, n + 1) if n % d == 0 and sq(d))


def largest(n):
    """Exact maximum clash-free set (max independent set by branching), no leftover theory used."""
    adj = {a: {b for b in range(1, n + 1) if b != a and sq(a * b)} for a in range(1, n + 1)}

    def mis(vs):
        if not vs:
            return 0
        v = max(vs, key=lambda x: len(adj[x] & vs))
        if not adj[v] & vs:
            return len(vs)
        return max(mis(vs - {v}), 1 + mis(vs - {v} - adj[v]))

    return mis(frozenset(adj))


def groups(n):
    g = {}
    for k in range(1, n + 1):
        g.setdefault(left(k), []).append(k)
    return g


# bank question
assert largest(50) == 31
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-027" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(BANK.read_text()))
    assert q["correct_index"] == 2 and [int(c.strip("\\()")) for c in q["choices"]] == [25, 30, 31, 32, 36]

# the rule: clash exactly when leftovers match
assert all(sq(a * b) == (left(a) == left(b)) for a, b in combinations(range(1, 51), 2))
assert 2 * 8 == 16 and 2 * 18 == 36 and 8 * 18 == 144 == 12 * 12 == 4 * 9 * 2 * 2 and not sq(2 * 5)
assert [left(n) for n in (2, 8, 18, 12, 16, 6, 10)] == [2, 2, 2, 3, 1, 6, 10] and 6 * 10 == 2 * 2 * 3 * 5

# solution 1
g = groups(50)
big = {k: v for k, v in g.items() if len(v) > 1}
assert big == {
    1: [1, 4, 9, 16, 25, 36, 49], 2: [2, 8, 18, 32, 50], 3: [3, 12, 27, 48], 5: [5, 20, 45],
    6: [6, 24], 7: [7, 28], 10: [10, 40], 11: [11, 44],
}
alone = sorted(v[0] for v in g.values() if len(v) == 1)
assert alone == [13, 14, 15, 17, 19, 21, 22, 23, 26, 29, 30, 31, 33, 34, 35, 37, 38, 39, 41, 42, 43, 46, 47]
assert 7 + 5 + 4 + 3 + 4 * 2 == 27 and 50 - 27 == 23 == len(alone) and len(big) == 8 and 8 + 23 == 31 == len(g)
assert 4 * 13 == 52 > 50 and min(alone) == 13

# solution 2
assert all(min(v) == k for k, v in g.items())
m = {d: {n for n in range(1, 51) if n % d == 0} for d in (4, 9, 16, 25, 36, 49)}
assert [len(m[d]) for d in (4, 9, 25, 49)] == [12, 5, 2, 1]
assert m[16] <= m[4] and m[36] <= m[4]
P = (4, 9, 25, 49)
assert [(a, b, m[a] & m[b]) for a, b in combinations(P, 2) if m[a] & m[b]] == [(4, 9, {36})]
gone = m[4] | m[9] | m[25] | m[49]
assert len(gone) == 19 == 12 + 5 + 2 + 1 - 1 and set(range(1, 51)) - gone == set(g) and 50 - 19 == 31

# traps
assert len(g) - 1 == 30 == 50 - 20            # no squares group / 36 counted twice
assert 50 - len(m[4] | m[9] | m[25]) == 32    # 49 forgotten

# variant: 1 to 30, fewest picks that force a clash
g30 = groups(30)
m = {d: {n for n in range(1, 31) if n % d == 0} for d in (4, 9, 25)}
assert [len(v) for v in m.values()] == [7, 3, 1] and not any(m[a] & m[b] for a, b in combinations(m, 2))
assert largest(30) == 19 == len(g30) == 30 - 11 and largest(30) + 1 == 20

# script limits and packaging
N = json.loads((HERE / "narration.json").read_text())
lines = [l for s in N["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 108 for l in lines), [l for l in lines if len(l) > 108]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "0:00 The question" in meta["description"]
print("ok: answer 31, variant 20,", len(lines), "lines")
