"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def biggest(n, ok):
    """Exact largest pairwise-ok subset of 1..n on the numbers themselves (branch and bound, greedy-colouring bound)."""
    nb = {a: {b for b in range(1, n + 1) if b != a and ok(a + b)} for a in range(1, n + 1)}
    best = []

    def grow(cur, cand):
        nonlocal best
        classes = []
        for v in sorted(cand):
            for c in classes:
                if not nb[v] & c:
                    c.add(v)
                    break
            else:
                classes.append({v})
        order = [(v, i + 1) for i, c in enumerate(classes) for v in c]
        cand = set(cand)
        for v, bound in reversed(order):
            if len(cur) + bound <= len(best):
                return
            grow(cur + [v], cand & nb[v])
            cand.discard(v)
        if len(cur) > len(best):
            best = cur

    grow([], set(nb))
    return best


def by_class(n, m, ok, keep=lambda rs: True):
    """Independent method: choose remainder classes mod m; a class whose double fails holds at most one."""
    size = [sum(1 for x in range(1, n + 1) if x % m == r) for r in range(m)]
    val = [size[r] if ok(2 * r) else min(1, size[r]) for r in range(m)]
    return max(sum(val[r] for r in rs) for k in range(m + 1) for rs in combinations(range(m), k)
               if keep(rs) and all(ok(a + b) for a, b in combinations(rs, 2)))


ok = lambda s: s % 3 != 0 and s % 4 != 0
assert ok(2 + 5) and not ok(2 + 6)

# the question
best = biggest(100, ok)
assert len(best) == 12 == by_class(100, 12, ok)
main = list(range(1, 101, 12))
assert main == [1, 13, 25, 37, 49, 61, 73, 85, 97]
full = main + [9, 4, 10]
assert len(set(full)) == 12 and all(ok(a + b) for a, b in combinations(full, 2))
assert sorted(a + b for a, b in combinations([9, 4, 10], 2)) == [13, 14, 19]
assert all((a + b) % 3 == 2 and (a + b) % 4 == 2 for a, b in combinations(main, 2))
assert 9 * 12 == 108 > 100 - 1

# solution 2: big spots, clashes, friends of spot 1, other big spots
bigs = [r for r in range(12) if ok(2 * r)]
assert bigs == [1, 5, 7, 11]
assert not any(ok(a + b) for a, b in combinations(bigs, 2))
assert [len(range(r, 101, 12)) for r in bigs] == [9, 8, 8, 8]
assert [r for r in range(12) if r != 1 and ok(1 + r)] == [0, 4, 6, 9, 10]
for r, want in zip(bigs, [12, 11, 11, 11]):
    assert by_class(100, 12, ok, lambda rs: r in rs) == want
assert by_class(100, 12, ok, lambda rs: not set(rs) & set(bigs)) == 3
assert len(range(1, 101, 12)) + len(range(5, 101, 12)) == 17

# variant: 1..50, no two add to a multiple of 6
ok6 = lambda s: s % 6 != 0
assert len(biggest(50, ok6)) == 20 == by_class(50, 6, ok6)
assert [sum(1 for x in range(1, 51) if x % 6 == r) for r in range(6)] == [8, 9, 9, 8, 8, 8]
v = [x for x in range(1, 51) if x % 6 in (1, 2)] + [3, 6]
assert len(v) == 20 and all(ok6(a + b) for a, b in combinations(v, 2))

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks") / (meta["question_id"].split(":")[0] + ".json")
if bank.exists():
    def find(o):
        kids = o.values() if isinstance(o, dict) else o if isinstance(o, list) else ()
        if isinstance(o, dict) and o.get("id") == "c2-070" and "choices" in o:
            return o
        return next((r for k in kids if (r := find(k))), None)
    q = find(json.loads(bank.read_text()))
    assert "12" in q["choices"][q["correct_index"]]
print("all checks pass:", len(lines), "lines; answer 12 (D); variant 20")
