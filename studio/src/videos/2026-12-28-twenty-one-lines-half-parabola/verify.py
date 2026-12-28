"""Checks every number in narration.json / brief.md. sqrt(x)=t>=0, x=t^2, so solutions of m*sqrt(x)=x-k <-> t>=0 with k=t^2-m*t."""
import json, math
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def count(m, k):
    """Exact number of real x with m*sqrt(x) = x-k: roots t >= 0 of t^2 - m t - k."""
    disc = m * m + 4 * k
    if disc < 0:
        return 0
    if disc == 0:
        return 1
    return 1 if k > 0 else 2  # product of roots is -k, sum is m > 0


def scan(m, k):
    """Independent count on the original equation: zeros on a fine grid + sign changes."""
    n = prev = 0
    for i in range(80 * 256):
        x = i / 256
        v = m * math.sqrt(x) - (x - k)
        s = 0 if abs(v) < 1e-12 else (1 if v > 0 else -1)
        n += s == 0 or (prev * s == -1)
        prev = s
    return n


# main question
R = range(-10, 11)
assert len(R) == 21
assert all(count(1, k) == scan(1, k) for k in R)
good = [k for k in R if count(1, k) == 1]
assert good == list(range(1, 11)) and count(1, 0) == 2 and all(count(1, k) == 0 for k in range(-10, 0))
choices = [9, 10, 11, 20, 21]
assert choices.index(len(good)) == 1
# solution 1
for x, y in ((0, 0), (1, 1), (4, 2)):
    assert math.sqrt(x) == y
assert all(math.sqrt(i / 100) > i / 100 for i in range(1, 100))         # k = 0: curve higher between the hits
assert all(math.sqrt(i / 100) < i / 100 for i in range(101, 3000))      # after that the line is higher
assert all(math.sqrt(x / 10 + 1) - math.sqrt(x / 10) < 0.5 for x in range(10, 1000))  # each step from x >= 1
assert math.sqrt(4) == 4 - 2
assert all(math.sqrt(i / 100) <= 1 <= i / 100 + 1 for i in range(101))  # k = -1 on [0, 1]
assert 0 + 1 == 1 and math.sqrt(0) == 0
# solution 2: valley k = t(t-1)
val = lambda t: t * (t - 1)
assert val(F(0)) == val(F(1)) == 0 and val(F(1, 2)) == F(1, 2) * F(-1, 2) == F(-1, 4)
assert min(val(F(i, 100)) for i in range(400)) == F(-1, 4) and -1 < F(-1, 4)
assert all(val(F(i + 1, 50)) > val(F(i, 50)) >= 0 for i in range(50, 400))
# traps
assert choices[0] == len([k for k in good if k != 10])                   # A leaves out k = 10
assert choices[2] == len(good + [0])                                     # C also counts k = 0
assert choices[3] == len(good) + len(range(-10, 0))                      # D also counts the 10 negatives
assert choices[4] == len(R)                                              # E every integer
assert [x for x in range(100) if x == (x - 2) ** 2] == [1, 4] == [x for x in range(100) if x * x - 5 * x + 4 == 0]
assert math.sqrt(1) == 1 and 1 - 2 == -1 and count(1, 2) == 1
# variant 4 sqrt(x) = x - k
V = range(-6, 7)
assert all(count(4, k) == scan(4, k) for k in V)
assert [k for k in V if count(4, k) == 1] == [-4, 1, 2, 3, 4, 5, 6]      # 7 of them
assert [k for k in V if count(4, k) == 2] == [-3, -2, -1, 0] and [k for k in V if count(4, k) == 0] == [-6, -5]
v = lambda t: t * (t - 4)
assert v(0) == v(4) == 0 and v(2) == 2 * -2 == -4 and 4 * math.sqrt(4) == 4 + 4 and 6 + 1 == 7
# figure tables and screen coordinates in brief.md
for k, x in ((1, 2.618), (2, 4), (3, 5.303), (10, 13.702)):
    assert abs(((1 + math.sqrt(1 + 4 * k)) / 2) ** 2 - x) < 1e-3
A = lambda x, y: (round(70 + 120 * (x + .8)), round(70 + 120 * (3.8 - y)))
I = lambda x, y: (round(70 + 42 * (x + 1)), round(80 + 42 * (12 - y)))
B = lambda t, k: (round(130 + 200 * (t + .3)), round(80 + 60 * (10.6 - k)))
Z = lambda t, k: (round(200 + 230 * (t + .3)), round(90 + 230 * (.35 - k)))
FK = lambda x, y: (round(90 + 140 * (x + .6)), round(60 + 140 * (2.9 - y)))
W = lambda t, k: (round(130 + 150 * (t + .3)), round(80 + 55 * (6.6 - k)))
assert [A(0, 0), A(1, 1), A(4, 2), A(0, -2)] == [(166, 526), (286, 406), (646, 286), (166, 766)]
assert I(0, 0) == (112, 584)
assert [B(0, 0), B(1, 0), B(2, 2), B(.5, -.25)] == [(190, 716), (390, 716), (590, 596), (290, 731)]
assert [Z(0, 0)[0], Z(1, 0)[0], Z(.5, -.25), Z(0, -1)[1]] == [269, 499, (384, 228), 400]
assert [FK(0, 0), FK(1, 1), FK(1, -1), FK(4, 2)] == [(174, 466), (314, 326), (314, 606), (734, 186)]
assert [W(0, 0), W(4, 0), W(2, -4), W(2 + math.sqrt(10), 6)] == [(175, 443), (775, 443), (475, 663), (949, 113)]
# script limits
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert max(map(len, lines)) <= 95, max(lines, key=len)
print("all checks pass; answer", len(good), "| variant 7 |", len(lines), "lines, longest", max(map(len, lines)))
