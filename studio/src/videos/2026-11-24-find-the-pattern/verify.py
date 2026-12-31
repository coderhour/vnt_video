"""AMC 8 Core Strategies #7: Find the pattern. Brute-force checks for every number said in the video.
Sources: hook + ex3 = amc_practice_amc8_arithmetic_template:c1-921 (multiples of 3 in 1, 3, 4, 7, ...);
ex1 = amc_practice_amc8_mixed_template:c1-320 (sign light); ex2 = amc_practice_amc8_mock_test_template:c2-759
(digit squares from 2025); challenge = amc_practice_amc8_mock_test_template:c3-153 (5, 3, -2, ... sum of 100).
Demo (Saturday + 100 days), trap 1 (MATH), trap 3 (circle regions) and trap 4 (3, 7, 11) are our own."""
from itertools import combinations
from math import comb

# hook + ex3: a1 = 1, a2 = 3, a(n) = a(n-1) + a(n-2)
a = [1, 3]
while len(a) < 60:
    a.append(a[-1] + a[-2])
assert a[:6] == [1, 3, 4, 7, 11, 18]
assert len(str(a[59])) == 13, a[59]  # "the sixtieth number has thirteen digits"
r = [x % 3 for x in a]
assert r[:10] == [1, 0, 1, 1, 2, 0, 2, 2, 1, 0]  # (1, 0) back at places 9 and 10
assert all(r[i] == r[i + 8] for i in range(52))  # repeats every 8
assert r[:8].count(0) == 2
assert divmod(60, 8) == (7, 4) and 7 * 2 == 14 and r[56:60] == [1, 0, 1, 1]
ex3 = sum(x % 3 == 0 for x in a)
assert ex3 == 15 == 14 + 1
# the rule works on remainders: (x + y) % 3 depends only on x % 3, y % 3
assert all(((x + y) % 3) == ((x % 3 + y % 3) % 3) for x in range(30) for y in range(30))
assert 2 + 2 == 4 and 4 % 3 == 1  # "two plus two is four, remainder one"
# wrong choices: 14 = 7 blocks only, 16 = 8 blocks, 20 = 60 / 3, 12 < 14
assert 8 * 2 == 16 and 60 // 3 == 20 and 12 < 14

# demo: Saturday + 100 days
days = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
assert days[1 % 7] == "Sunday" and days[2 % 7] == "Monday" and days[7 % 7] == "Saturday"
assert divmod(100, 7) == (14, 2) and days[100 % 7] == "Monday"

# ex1: on, on, off, on, off, off for 100 seconds
block = [1, 1, 0, 1, 0, 0]
light = [block[t % 6] for t in range(100)]
assert sum(block) == 3 and divmod(100, 6) == (16, 4) and 16 * 3 == 48
assert block[:4] == [1, 1, 0, 1] and sum(block[:4]) == 3
assert sum(light) == 51 == 48 + 3

# ex2: 2025, then sum of squares of digits; the 100th number
def step(n):
    return sum(int(d) ** 2 for d in str(n))
assert 2 ** 2 + 0 ** 2 + 2 ** 2 + 5 ** 2 == 4 + 0 + 4 + 25 == 33
s = [2025]
while len(s) < 100:
    s.append(step(s[-1]))
assert s[:14] == [2025, 33, 18, 65, 61, 37, 58, 89, 145, 42, 20, 4, 16, 37]
assert step(33) == 9 + 9 == 18 and step(16) == 1 + 36 == 37
first37 = s.index(37) + 1  # 1-based place
assert first37 == 6 and s.index(37, 6) + 1 == 14  # loop of 8 from the 6th number
loop = s[5:13]
assert loop == [37, 58, 89, 145, 42, 20, 4, 16] and len(loop) == 8
assert 100 - 6 == 94 and divmod(94, 8) == (11, 6)
assert loop[1:7] == [58, 89, 145, 42, 20, 4]  # six more steps after 11 laps
assert s[99] == 4
# wrong choices: 16 = one step too far, 20 = one step short, 37 = loop start,
# 42 = 100 / 8 remainder 4 counted from 37 (forgets the late start)
assert loop[7] == 16 and loop[5] == 20 and loop[0] == 37
assert 100 % 8 == 4 and loop[4] == 42

# trap 1: MATH repeating, the 48th letter
word = "MATH" * 20
assert divmod(48, 4) == (12, 0) and word[47] == "H"

# trap 3: points on a circle, every pair joined: pieces 1, 2, 4, 8, 16, then 31 (at most)
assert [1 + comb(n, 2) + comb(n, 4) for n in range(1, 7)] == [1, 2, 4, 8, 16, 31]
# brute force on the brief's 6 points (no three chords through one point): regions = E - V + 1
import math
ANG = [8, 62, 128, 181, 242, 311]  # degrees, brief's figure
P = [(math.cos(math.radians(t)), math.sin(math.radians(t))) for t in ANG]
def cross(o, p, q):
    return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0])
def meet(c1, c2):
    (p1, p2), (p3, p4) = c1, c2
    if len({p1, p2, p3, p4}) < 4:
        return None
    d1, d2 = cross(p3, p4, p1), cross(p3, p4, p2)
    d3, d4 = cross(p1, p2, p3), cross(p1, p2, p4)
    if d1 * d2 < 0 and d3 * d4 < 0:
        t = d1 / (d1 - d2)
        return (p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1]))
    return None
def regions(pts):
    chords = list(combinations(pts, 2))
    hits = [meet(c1, c2) for c1, c2 in combinations(chords, 2)]
    hits = [h for h in hits if h]
    for h1, h2 in combinations(hits, 2):  # general position: no two crossings coincide
        assert math.dist(h1, h2) > 0.02, "three chords meet: move a point"
    on = {c: sum(1 for c2 in chords if meet(c, c2)) for c in chords}
    V = len(pts) + len(hits)
    E = sum(k + 1 for k in on.values()) + (len(pts) if len(pts) > 1 else 0)
    return E - V + 1
for n in range(2, 7):
    assert regions(P[:n]) == [2, 4, 8, 16, 31][n - 2], n
# (a regular hexagon would put three diagonals through the centre and give only 30: draw the points uneven)

# trap 4: 100th term of 3, 7, 11, ...
assert 3 + 99 * 4 == 399 and [3 + 4 * k for k in range(3)] == [3, 7, 11]

# challenge (next video answers it): 5, 3, then a(n) = a(n-1) - a(n-2); sum of the first 100
c = [5, 3]
while len(c) < 100:
    c.append(c[-1] - c[-2])
assert c[:8] == [5, 3, -2, -5, -3, 2, 5, 3] and sum(c[:6]) == 0
assert divmod(100, 6) == (16, 4) and 16 * 6 == 96 and 5 + 3 - 2 - 5 == 1
assert sum(c) == 1
# visuals: the 60th tile, its remainder (tips), the signal-3 pencil strip
assert f"{a[59]:,}" == "3,461,452,808,002" and a[59] % 3 == 1 and sum(map(int, str(a[59]))) == 43
d = [5]
for _ in range(3):
    d.append(step(d[-1]))
assert d == [5, 25, 29, 85]
print("all find-the-pattern checks pass")
