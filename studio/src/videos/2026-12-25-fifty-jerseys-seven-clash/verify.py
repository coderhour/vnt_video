"""Checks for 2026-12-25-fifty-jerseys-seven-clash (question, both solutions, traps, variant, contract)."""
import json
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def clash_free(s, d):
    return all((a + b) % d for a, b in combinations(s, 2))


def best(n, d):
    """Exact largest clash-free set: include/exclude search on the clash graph, no remainder theory."""
    adj = {v: {w for w in range(1, n + 1) if w != v and (v + w) % d == 0} for v in range(1, n + 1)}

    def solve(vs):
        if not vs:
            return 0
        comp, todo = set(), [next(iter(vs))]
        while todo:
            v = todo.pop()
            if v not in comp:
                comp.add(v)
                todo += adj[v] & vs
        if comp != vs:
            return solve(frozenset(comp)) + solve(vs - comp)
        v = max(vs, key=lambda x: len(adj[x] & vs))
        if not adj[v] & vs:
            return 1
        return max(1 + solve(vs - adj[v] - {v}), solve(vs - {v}))

    return solve(frozenset(adj))


# the search agrees with trying every subset, for small n
for n, d in ((9, 7), (12, 7), (13, 5), (12, 8), (13, 6)):
    brute = max(m.bit_count() for m in range(2 ** n) if clash_free([i + 1 for i in range(n) if m >> i & 1], d))
    assert best(n, d) == brute, (n, d)

# question
choices = [22, 23, 24, 29, 30]
assert best(50, 7) == 23 == choices[1]
assert 3 + 4 == 7 and 10 + 11 == 21 == 3 * 7 and 3 + 10 == 13 and 13 % 7

# solution 1: columns
col = {r: [k for k in range(1, 51) if k % 7 == r] for r in range(7)}
assert {r: len(c) for r, c in col.items()} == {0: 7, 1: 8, 2: 7, 3: 7, 4: 7, 5: 7, 6: 7}
assert col[1] == [1, 8, 15, 22, 29, 36, 43, 50]
team = col[1] + col[2] + col[3] + [7]
assert len(team) == 8 + 7 + 7 + 1 == 23 and clash_free(team, 7)
sums = {a % 7 + b % 7 for a, b in combinations(team, 2)}
assert (min(sums), max(sums)) == (1, 6)
for r in range(1, 7):  # columns r and s fully clash exactly when r + s = 7
    for s in range(r, 7):
        hits = {(a + b) % 7 == 0 for a in col[r] for b in col[s] if a != b}
        assert hits == {r + s == 7}
assert all((a + b) % 7 == 0 for a, b in combinations(col[0], 2))

# solution 2: rival pairs row by row
pairs = [(7 * k + a, 7 * k + 7 - a) for k in range(7) for a in (1, 2, 3)]
assert pairs[:6] == [(1, 6), (2, 5), (3, 4), (8, 13), (9, 12), (10, 11)]
assert [a + b for a, b in pairs[::3]] == [7, 21, 35, 49, 63, 77, 91]
assert all(a + b == 14 * (i // 3) + 7 for i, (a, b) in enumerate(pairs))
assert len(pairs) == 21
assert set(range(1, 51)) - {x for p in pairs for x in p} == set(col[0]) | {50}
assert 21 + 1 + 1 == 23

# traps
assert 7 + 7 + 7 + 1 == choices[0]
assert 8 + 7 + 7 + 2 == choices[2] and 7 + 14 == 21
assert 8 + 7 + 7 + 7 == choices[3]
assert 8 + 7 + 7 + 7 + 1 == choices[4] and not clash_free(col[3] + col[4], 7)

# variant: 1 to 60, multiple of 8
v = {r: [k for k in range(1, 61) if k % 8 == r] for r in range(8)}
assert [len(v[r]) for r in range(8)] == [7, 8, 8, 8, 8, 7, 7, 7]
assert [57 % 8, 58 % 8, 59 % 8, 60 % 8] == [1, 2, 3, 4] and 7 * 8 == 56
vteam = v[1] + v[2] + v[3] + [4, 8]
assert clash_free(vteam, 8) and len(vteam) == 3 * 8 + 2 == 26 == best(60, 8)

# contract
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok:", len(lines), "lines; answer 23 (B); variant 26")
