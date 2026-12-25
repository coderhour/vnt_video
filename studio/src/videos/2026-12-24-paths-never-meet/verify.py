"""Checks every number used in the video. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def paths(a, b):
    r, u = b[0] - a[0], b[1] - a[1]
    out = []
    for rights in combinations(range(r + u), r):
        x, y = a
        p = [a]
        for i in range(r + u):
            x, y = (x + 1, y) if i in rights else (x, y + 1)
            p.append((x, y))
        out.append(tuple(p))
    return out


def walk(start, moves):
    p = [start]
    for m in moves:
        x, y = p[-1]
        p.append((x + 1, y) if m == "R" else (x, y + 1))
    return tuple(p)


def swap(p, q):
    i = next(i for i, d in enumerate(p) if d in q)
    j = q.index(p[i])
    assert i == j  # same slanted row = same step number
    return p[:i] + q[i:], q[:i] + p[i:]


def solve(a0, a1, b0, b1):
    pairs = [(p, q) for p in paths(a0, a1) for q in paths(b0, b1)]
    meet = [pq for pq in pairs if set(pq[0]) & set(pq[1])]
    crossed = [(p, q) for p in paths(a0, b1) for q in paths(b0, a1)]
    assert all(set(p) & set(q) for p, q in crossed)  # every crossed pair must meet
    assert {swap(*pq) for pq in meet} == set(crossed) and len(meet) == len(crossed)
    assert all(swap(*swap(*pq)) == pq for pq in meet)
    return len(pairs), len(meet), len(pairs) - len(meet)


# main question
assert solve((0, 1), (3, 4), (1, 0), (4, 3)) == (400, 225, 175)
assert comb(6, 3) == 20 and len(paths((0, 1), (4, 3))) == len(paths((1, 0), (3, 4))) == comb(6, 2) == 15
assert 225 > 400 / 2 and 400 - 250 == 150
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-315":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for v in o if (r := find(v))), None)
    q = find(json.loads(bank.read_text()))
    assert "175" in q["choices"][q["correct_index"]] and q["correct_index"] == 1

# solution 2: tables keyed by (Ann's x, Bo's x)
T = [{(0, 1): 1}]
for _ in range(3):
    new = {}
    for (a, b), n in T[-1].items():
        for da in (0, 1):
            for db in (0, 1):
                if a + da != b + db:
                    new[a + da, b + db] = new.get((a + da, b + db), 0) + n
    T.append(new)
assert T[1] == {(0, 1): 1, (0, 2): 1, (1, 2): 1}
assert T[2] == {(0, 1): 1, (0, 2): 2, (0, 3): 1, (1, 2): 3, (1, 3): 2, (2, 3): 1}
assert T[3] == {(0, 1): 1, (0, 2): 3, (0, 3): 3, (0, 4): 1, (1, 2): 6, (1, 3): 8, (1, 4): 3,
                (2, 3): 6, (2, 4): 3, (3, 4): 1}
assert T[2][1, 2] + T[2][1, 3] + T[2][0, 2] + T[2][0, 3] == 3 + 2 + 2 + 1 == 8
row = [sum(n * n for (a, _), n in T[3].items() if a == r) for r in range(4)]
assert row == [20, 109, 45, 1] and sum(row) == 175
# each halfway spot really has count^2 complete safe pairs; the fold is (x, y) -> (4 - y, 4 - x)
safe = [(p, q) for p in paths((0, 1), (3, 4)) for q in paths((1, 0), (4, 3)) if not set(p) & set(q)]
for (a, b), n in T[3].items():
    assert sum(p[3][0] == a and q[3][0] == b for p, q in safe) == n * n
fold = lambda d: (4 - d[1], 4 - d[0])
assert fold((3, 4)) == (0, 1) and fold((4, 3)) == (1, 0) and all(fold((x, 4 - x)) == (x, 4 - x) for x in range(5))

# drawn sample paths
A, B = (0, 1), (1, 0)
good = walk(A, "URURUR"), walk(B, "RURURU")
assert good[0][-1] == (3, 4) and good[1][-1] == (4, 3) and not set(good[0]) & set(good[1])
m1 = walk(A, "URRUUR"), walk(B, "RUURRU")
assert m1[0][-1] == (3, 4) and m1[1][-1] == (4, 3) and set(m1[0]) & set(m1[1]) == {(2, 2)}
assert swap(*m1) == (walk(A, "URRRRU"), walk(B, "RUUUUR"))
m2 = walk(A, "URRURU"), walk(B, "RUURUR")
assert m2[0][-1] == (3, 4) and m2[1][-1] == (4, 3) and set(m2[0]) & set(m2[1]) == {(2, 2), (3, 3)}
gaps = [q[0] - p[0] for p, q in zip(*swap(*m1))]
assert gaps == [1, 2, 1, 0, -1, -2, -1]

# variant: Ann (0,1)->(2,3), Bo (1,0)->(3,2)
assert solve((0, 1), (2, 3), (1, 0), (3, 2)) == (36, 16, 20)
assert sum(n * n for n in T[2].values()) == 1 + 4 + 1 + 9 + 4 + 1 == 20

n = json.loads((HERE / "narration.json").read_text())
count = sum(len(s["lines"]) for s in n["scenes"])
assert count <= 60
print("all checks pass;", count, "narration lines")
