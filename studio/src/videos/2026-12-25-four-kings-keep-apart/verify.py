"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from itertools import combinations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")


def ok(p):  # no two kings touch, even at a corner
    return all(max(abs(a[0] - b[0]), abs(a[1] - b[1])) > 1 for a, b in combinations(p, 2))


def squares(rows, cols):
    return list(product(range(1, rows + 1), range(1, cols + 1)))


def ways(rows, cols, k):
    return [p for p in combinations(squares(rows, cols), k) if ok(p)]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-059":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)


# Bank answer, and the hook: a fifth king never fits
W = ways(4, 4, 4)
assert len(W) == 79 and not ways(4, 4, 5)
if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    ch = [int(c.strip("\\()")) for c in q["choices"]]
    assert ch == [63, 72, 77, 79, 81] and ch[q["correct_index"]] == 79


def quarter(s):
    return ((s[0] - 1) // 2, (s[1] - 1) // 2)


assert all(len({quarter(s) for s in p}) == 4 for p in W)
for qr in product((0, 1), repeat=2):
    assert not any(ok(p) for p in combinations([s for s in squares(4, 4) if quarter(s) == qr], 2))

# Solution 1: top pair (left, right), cases by its rows; column pairs 13, 14, 24
top = ways(2, 4, 2)
assert {tuple(sorted(c for _, c in p)) for p in top} == {(1, 3), (1, 4), (2, 4)} and len(top) == 12 == 3 * 2 * 2


def tl_tr(p):  # rows of the top left and top right kings
    k = {quarter(s): s for s in p}
    return k[0, 0][0], k[0, 1][0]


case = {rc: [p for p in W if tl_tr(p) == rc] for rc in product((1, 2), repeat=2)}
assert {k: len(v) for k, v in case.items()} == {(1, 1): 36, (2, 2): 9, (1, 2): 17, (2, 1): 17}
assert 3 * 12 == 36 and 3 * 3 == 9 and 3 * 6 - 1 == 17 and 36 + 9 + 17 + 17 == 79
assert all(r in (2, 4) for p in case[2, 2] for r, _ in p)

# Solution 2: nine column plans x nine row plans, then exactly two center clashes
Q = [[s for s in squares(4, 4) if quarter(s) == qr] for qr in ((0, 0), (0, 1), (1, 0), (1, 1))]
plans = [p for p in product(*Q) if all(ok(e) for e in ((p[0], p[1]), (p[2], p[3]), (p[0], p[2]), (p[1], p[3])))]
assert len(plans) == 81 and len({tuple(c for _, c in p) for p in plans}) == 9 == len({tuple(r for r, _ in p) for p in plans})
bad = {tuple(sorted(p)) for p in plans if not ok(p)}
assert bad == {((1, 1), (2, 3), (3, 2), (4, 4)), ((1, 4), (2, 2), (3, 3), (4, 1))}
for a, b in product(Q[0], Q[1]):  # "touch exactly when both are in inside columns"
    assert ok((a, b)) == (not (a[1] == 2 and b[1] == 3))
for a, c in product(Q[0], Q[2]):
    assert ok((a, c)) == (not (a[0] == 2 and c[0] == 3))
for a, d in [*product(Q[0], Q[3]), *product(Q[1], Q[2])]:  # only the center point
    assert ok((a, d)) == ({a, d} not in ({(2, 2), (3, 3)}, {(2, 3), (3, 2)}))

# Traps
assert 9 * 9 == 81 and 81 - 2 * 2 == 77 and (9 - 1) * 9 == 72 and (9 - 2) * 9 == 63

# Variant: 2 rows x 6 columns, 3 kings
V = ways(2, 6, 3)
sides = {"".join("LR"[(c - 1) % 2] for _, c in sorted(p, key=lambda s: s[1])) for p in V}
assert len(V) == 32 == 4 * 2 ** 3 and sides == {"LLL", "LLR", "LRR", "RRR"}
assert all([(c - 1) // 2 for _, c in sorted(p, key=lambda s: s[1])] == [0, 1, 2] for p in V)

# Example placements drawn in the brief
for p in [((1, 2), (2, 4), (3, 1), (4, 3)), ((1, 1), (1, 3), (3, 2), (4, 4)), ((2, 1), (2, 3), (4, 2), (4, 4)),
          ((1, 1), (2, 4), (3, 2), (4, 4)), ((2, 1), (1, 4), (4, 1), (3, 3))]:
    assert ok(p) and tuple(sorted(p)) in W, p
assert ok(((1, 1), (2, 4), (1, 6))) and ok(((2, 1), (1, 3), (2, 6)))

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(set(lines)) == len(lines)
print("all checks pass,", len(lines), "lines")
