"""Checks every number in the video. Exact: region borders lie on x=int, y=int, y-x=int, so each unit
cell splits into 2 triangles that are fully in or out; testing centroids counts area exactly."""
import json, random
from fractions import Fraction as F
from pathlib import Path


def pieces(x, y, n):
    a, b = sorted((x, y))
    return a, b - a, n - b


def prob(n, test):
    hits = 0
    for i in range(n):
        for j in range(n):
            for u, v in ((F(1, 3), F(2, 3)), (F(2, 3), F(1, 3))):
                hits += bool(test(i + u, j + v))
    return F(hits, 2 * n * n)


P = lambda t, n=10: prob(n, lambda x, y: t(pieces(x, y, n)))
ans = P(lambda p: max(p) >= 6)
assert ans == F(12, 25) == F(48, 100)
for k in range(3):
    assert P(lambda p: p[k] >= 6) == F(4, 25) == F(4, 10) ** 2 == F(16, 100)
assert P(lambda p: sum(q >= 6 for q in p) > 1) == 0

# middle piece: opposite end zones, both ways; exactly half of them win
low, high = (lambda c: c <= 4), (lambda c: c >= 6)
opp = lambda x, y: (low(x) and high(y)) or (high(x) and low(y))
assert prob(10, opp) == F(8, 25)
assert prob(10, lambda x, y: opp(x, y) and pieces(x, y, 10)[1] >= 6) == F(4, 25)
assert (1 + 2, (4 - 1) + (4 - 2), 3 + 5) == (3, 5, 8)
# each top-left / bottom-right map triangle has area 8
assert prob(10, lambda x, y: y - x >= 6) * 100 == 8 == prob(10, lambda x, y: x - y >= 6) * 100

# wrong choices
zone = lambda c: low(c) or high(c)
assert P(lambda p: p[0] >= 6 or p[2] >= 6) == F(8, 25)                    # B
assert prob(10, lambda x, y: x <= 6 and y <= 6) == F(9, 25) == F(6, 10) ** 2   # C
assert prob(10, lambda x, y: zone(x) and zone(y)) == F(16, 25) == F(8, 10) ** 2   # E

# example cuts on screen
assert pieces(2, 9, 10) == (2, 7, 1) and pieces(3, 7, 10) == (3, 4, 3)
assert pieces(7, 9, 10)[0] >= 6 and pieces(1, 3, 10)[2] >= 6
assert pieces(1, 8, 10) == (1, 7, 2) and pieces(3, 8, 10) == (3, 5, 2)

# variant
assert P(lambda p: p[0] >= 8, 12) == F(1, 9)
assert P(lambda p: max(p) >= 8, 12) == F(1, 3)
assert P(lambda p: max(p) < 8, 12) == F(2, 3)
assert pieces(4, 9, 12) == (4, 5, 3)

# independent seeded simulation
r = random.Random(1)
N = 200_000
assert abs(sum(max(pieces(r.random() * 10, r.random() * 10, 10)) >= 6 for _ in range(N)) / N - 0.48) < 0.005
assert abs(sum(max(pieces(r.random() * 12, r.random() * 12, 12)) < 8 for _ in range(N)) / N - 2 / 3) < 0.005

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    q = next(q for q in json.loads(bank.read_text())["questions"] if q["id"] == "c1-969")
    assert q["choices"][q["correct_index"]] == r"\(\frac{12}{25}\)"
print("ok:", ans, "variant 2/3,", len(lines), "lines")
