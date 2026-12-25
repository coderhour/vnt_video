"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json")


def find(x, qid):
    if isinstance(x, dict):
        if x.get("id") == qid and "prompt" in x:
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for v in x if (r := find(v, qid))), None)


def s(n):
    return sum(map(int, str(n)))


def f(n):
    return n - s(n)


# the question, by brute force
R = {f(n) for n in range(1, 100000)}
K = sorted(k for k in R if 1 <= k <= 500)
assert len(K) == 50
q = find(json.loads(BANK.read_text()), "c1-176")
assert [c.strip("\\()") for c in q["choices"]] == ["45", "50", "51", "55", "56"]
assert q["correct_index"] == 1

# intro + asked
assert {f(n) for n in range(20, 30)} == {18}
assert s(137) == 11 and f(137) == 126

# Solution 1: one result per block, always climbing by >= 9
assert {f(n) for n in range(130, 140)} == {126} and {f(n) for n in range(1, 10)} == {0}
for t in range(1, 9999):
    assert len({f(n) for n in range(10 * t, 10 * t + 10)}) == 1
    d = s(10 * t + 10) - s(10 * t)
    assert d == 1 if t % 10 != 9 else d < 0
    assert f(10 * t + 10) - f(10 * t) >= 9
assert (f(140), s(190), s(200), f(190), f(200)) == (135, 10, 2, 180, 198)
assert (f(500), f(510)) == (495, 504)
assert K == [f(10 * t) for t in range(1, 51)]

# Solution 2: k = 9(11a + b)
for n in range(1, 1000):
    a, b, c = n // 100, n // 10 % 10, n % 10
    assert f(n) == 99 * a + 9 * b == 9 * (11 * a + b)
assert f(1000) == 999 and min(f(n) for n in range(1000, 100000)) == 999
assert 9 * 55 == 495 and 9 * 56 == 504
rows = {a: [11 * a + b for b in range(10) if 1 <= 11 * a + b <= 55] for a in range(6)}
assert [(r[0], r[-1]) for r in rows.values()] == [(1, 9), (11, 20), (22, 31), (33, 42), (44, 53), (55, 55)]
assert [len(r) for r in rows.values()] == [9, 10, 10, 10, 10, 1]
skipped = sorted(set(range(1, 56)) - set(sum(rows.values(), [])))
assert skipped == [10, 21, 32, 43, 54] and 55 - 5 == 50
assert [9 * m for m in skipped] == [90, 189, 288, 387, 486]

# traps
mult = [k for k in range(1, 501) if k % 9 == 0]
assert len(mult) == 55 and len(mult) + 1 == 56 and len(K) + 1 == 51
assert len([t for t in range(1, 51) if t % 10]) == 45
assert 189 % 9 == 0 and 189 not in R

# variant
V = [k for k in R if 1 <= k <= 900]
assert len(V) == 91 and (f(900), s(910), f(910), s(920), f(920)) == (891, 10, 900, 11, 909)

# script + packaging shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
n_lines = sum(len(x["lines"]) for x in scenes)
assert n_lines <= 60
meta = json.loads((HERE.parents[3] / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"]
print("all checks pass,", n_lines, "lines, title", len(meta["title"]), "chars")
