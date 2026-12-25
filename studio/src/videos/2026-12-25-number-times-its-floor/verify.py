"""Checks every number used in narration.json / brief.md for x*floor(x) = N."""
import json
from fractions import Fraction as F
from math import floor
from pathlib import Path

HERE = Path(__file__).resolve().parent


def sols(N):
    """All real x with x*floor(x) = N: floor n must divide out as x = N/n (|n| <= N, since |x| < |n|+1)."""
    return [F(N, n) for n in range(-N - 2, N + 3) if n and floor(F(N, n)) == n]


def hit(N):
    return bool(sols(N))


# question
top = 100
pos = [N for N in range(1, top + 1) if any(x > 0 for x in sols(N))]
neg = [N for N in range(1, top + 1) if any(x < 0 for x in sols(N))]
squares = [k * k for k in range(1, 11)]
miss = [N for N in range(1, top + 1) if not hit(N)]
assert len(pos) == 46 == sum(range(1, 10)) + 1 and len(neg) == 55 == sum(range(1, 11))
assert sorted(set(pos) & set(neg)) == squares
assert 46 + 55 == 101 and 101 - 10 == 91 == sum(map(hit, range(1, 101)))
assert miss == [n * (n + 1) for n in range(1, 10)] == [2, 6, 12, 20, 30, 42, 56, 72, 90]
assert 10 * 11 == 110 and 100 - 10 == 90 and 100 - 8 == 92  # stories for C and E


# rows: what each floor hits
def row(n, hi=10**6):
    return [N for N in range(1, min(hi, n * n + abs(n) + 2) + 1) if floor(F(N, n)) == n]


assert row(3) == [9, 10, 11] and row(2) == [4, 5] and row(-3) == [7, 8, 9]
for k in range(1, 15):
    assert row(k) == list(range(k * k, k * k + k)) and row(-k) == list(range(k * k - k + 1, k * k + 1))
assert row(10, 100) == [100] and row(-10)[-1] == 100 and row(11)[0] == 121 and row(-11)[0] == 111

# spoken examples
g = lambda x: x * floor(x)
assert g(F(5, 2)) == 5 and floor(F(-5, 2)) == -3 and g(F(-3)) == 9
assert [g(F(N, 3)) for N in (9, 10, 11)] == [9, 10, 11] and [g(F(-N, 3)) for N in (7, 8, 9)] == [7, 8, 9]

# graph segments in the brief: (floor, filled end, open end), and open ends pair up in height
SEG = {n: ((n, n * n), (n + 1, n * (n + 1))) for n in (-4, -3, -2, -1, 1, 2, 3)}
assert SEG[2] == ((2, 4), (3, 6)) and SEG[-3] == ((-3, 9), (-2, 6)) and SEG[-4] == ((-4, 16), (-3, 12))
for n in (1, 2, 3):
    assert SEG[n][1][1] == SEG[-n - 1][1][1] == n * (n + 1)

# variant: 1 to 200
miss2 = [N for N in range(1, 201) if not hit(N)]
assert miss2 == [n * (n + 1) for n in range(1, 14)] and miss2[-1] == 182 and 14 * 15 == 210
assert sum(map(hit, range(1, 201))) == 187 == 200 - 13

# bank answer and script limits
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-035":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for v in o if (r := find(v))), None)


q = find(bank)
assert "91" in q["choices"][q["correct_index"]]
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
long = [l for l in lines if len(l) > 105]
assert not long, long
root = next(p for p in HERE.parents if (p / "videos").is_dir() and (p / "studio").is_dir())
meta = json.loads((root / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass; answer 91, variant 187, lines", len(lines))
