"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = HERE.parents[4] / "vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json"


def move(p, grow):
    q = [x - 1 for x in p]
    q[grow] += 3
    return tuple(q)


def reach(start):
    seen, todo = {start}, [start]
    while todo:
        p = todo.pop()
        for g in range(3):
            q = move(p, g)
            if min(q) >= 0 and q not in seen:
                seen.add(q)
                todo.append(q)
    return seen


def play(start, grows):
    out = [start]
    for g in grows:
        out.append(move(out[-1], g))
        assert min(out[-1]) >= 0
    return out


L, M, R = 0, 1, 2
S = (5, 7, 9)
seen = reach(S)
assert all(sum(p) == 21 for p in seen)
assert max(map(max, seen)) == 20
assert all(len(set(p)) == 3 for p in seen), "no two piles ever equal"
assert all({x % 3 for x in p} == {0, 1, 2} for p in seen)
for a, b, start in ((L, M, 2), (M, R, 2), (L, R, 4)):  # signed gap b - a
    assert S[b] - S[a] == start
    assert {(p[b] - p[a]) % 3 for p in seen} == {start % 3} != {0}
    for p in seen:
        for g in range(3):
            q = move(p, g)
            d = (q[b] - q[a]) - (p[b] - p[a])
            assert d == (3 if g == b else -3 if g == a else 0)

route = play(S, [R] * 5 + [L, R])
assert route == [(5, 7, 9), (4, 6, 11), (3, 5, 13), (2, 4, 15), (1, 3, 17), (0, 2, 19), (2, 1, 18), (1, 0, 20)]
assert [x % 3 for x in S] == [2, 1, 0] and [x % 3 for x in (20, 1, 0)] == [2, 1, 0]
assert play(S, [M] * 5)[-1] == (0, 17, 4)  # choice A

# variant
V = (4, 7, 10)
assert sum(V) == 21 and max(map(max, reach(V))) == 21 and [x % 3 for x in V] == [1, 1, 1]
vr = play(V, [R] * 4 + [L] + [R] * 2)
assert vr == [(4, 7, 10), (3, 6, 12), (2, 5, 14), (1, 4, 16), (0, 3, 18), (2, 2, 17), (1, 1, 19), (0, 0, 21)]


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-986":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(json.loads(BANK.read_text()))
assert q["prompt"].startswith("Three piles hold") and q["choices"][q["correct_index"]] == "\\(20\\)"

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
print("all checks pass:", len(lines), "lines, answer 20, variant 21")
