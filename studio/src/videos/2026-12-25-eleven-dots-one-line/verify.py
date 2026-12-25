"""Checks every number in narration.json / brief.md for amc_practice_amc10_mock_test_template:c2-060."""
import json
import random
from fractions import Fraction as F
from itertools import combinations, combinations_with_replacement as cwr
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
QID = "amc_practice_amc10_mock_test_template:c2-060"
total = lambda xs: sum(abs(a - b) for a, b in combinations(xs, 2))

# Bank question
def find(o, qid):
    if isinstance(o, dict):
        if o.get("id") == qid and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in (find(v, qid) for v in o) if r), None)

bank, qid = QID.split(":")
q = find(json.loads(Path(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json").read_text()), qid)
assert q["choices"][q["correct_index"]] == r"\(30\)" and q["correct_index"] == 1
assert [c.strip(r"\()") for c in q["choices"]] == ["25", "30", "33", "36", "55"]

# Brute force: every multiset of 11 numbers on the grid 0, 1/6, ..., 1
best = max(total(c) for c in cwr(range(7), 11))
assert F(best, 6) == 30
winners = [c for c in cwr(range(7), 11) if total(c) == best]
assert (0,) * 5 + (6,) * 6 in winners and (0,) * 6 + (6,) * 5 in winners
assert len(list(combinations(range(11), 2))) == 55 == 11 * 10 // 2

# Hook: the even spread
even = [F(i, 10) for i in range(11)]
assert total(even) == 22 == F(220, 10) < 30

# Solution 1: slide one dot towards the side with fewer dots (tie: either): the total never drops
rng = random.Random(1)
for _ in range(300):
    xs = [F(rng.randint(0, 12), 12) for _ in range(11)]
    for i in range(11):
        rest = xs[:i] + xs[i + 1:]
        L, R = sum(r < xs[i] for r in rest), sum(r > xs[i] for r in rest)
        for end in ([1] if L > R else [0] if L < R else [0, 1]):
            path = [total(rest + [xs[i] + (end - xs[i]) * F(t, 24)]) for t in range(25)]
            assert all(a <= b for a, b in zip(path, path[1:]))
    start = total(xs)
    for i in range(11):
        L, R = sum(r < xs[i] for r in xs), sum(r > xs[i] for r in xs)
        xs[i] = F(1 if L >= R else 0)
    assert set(xs) <= {0, 1} and start <= total(xs) <= 30

# Demo figure of sol1-slide (units: 1/20 of the line), mover at 10
behind, ahead = [0, 2, 4, 5, 7, 8], [12, 14, 17, 20]
rest = behind + ahead
assert len(behind) == 6 and len(ahead) == 4
slide = [total(rest + [p]) for p in range(10, 21)]
assert [b - a for a, b in zip(slide, slide[1:])] == [2, 2, 4, 4, 6, 6, 6, 8, 8, 8]

table = [a * (11 - a) for a in range(1, 11)]
assert table == [10, 18, 24, 28, 30, 30, 28, 24, 18, 10] and max(table) == 30
assert all(total([0] * a + [1] * (11 - a)) == a * (11 - a) for a in range(12))

# Solution 2: gap k is crossed by k(11-k) pairs
assert sum(table) == 220
for _ in range(300):
    xs = sorted(F(rng.randint(0, 1000), 1000) for _ in range(11))
    gaps = [b - a for a, b in zip(xs, xs[1:])]
    assert len(gaps) == 10 and sum(gaps) <= 1
    assert total(xs) == sum(g * t for g, t in zip(gaps, table)) <= 30 * sum(gaps) <= 30
# sol2 figure (units 1/20)
fig = [0, 1, 3, 5, 8, 10, 12, 13, 16, 18, 20]
assert len(fig) == 11 and len(set(fig)) == 11
assert sum(a <= fig[2] and b >= fig[3] for a, b in combinations(fig, 2)) == 24 == 3 * 8
assert fig[7] - fig[4] == (10 - 8) + (12 - 10) + (13 - 12) == 5

# Traps
assert total([0] * 5 + [1] * 5) == 25 and 25 + 5 == 30 and 6 * 6 == 36 and 6 + 6 == 12
assert total([0] * 5 + [1] * 5 + [F(1, 3)]) == 30  # the 11th dot adds 5 wherever it goes
assert 3 * 11 == 33 and 3 * 8 == 24
assert max(total(c) for c in cwr(range(7), 3)) == 2 * 6  # three dots never reach 3

# Variant: nine numbers from 2 to 5
assert F(max(total(c) for c in cwr(range(4, 11), 9)), 2) == 60 == 20 * 3
assert [a * (9 - a) for a in range(1, 5)] == [8, 14, 18, 20]
assert len(list(combinations(range(9), 2))) == 36

# Script and packaging
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert max(map(len, lines)) <= 102, max(lines, key=len)
m = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(m["title"]) <= 60 and m["question_id"] == QID and "\n0:00 The question\n" in m["description"]
print("ok", len(lines), "lines; longest", max(map(len, lines)), "; title", len(m["title"]))
