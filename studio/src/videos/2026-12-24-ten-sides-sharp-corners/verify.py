"""Verify amc_practice_amc8_geometry_template:c1-117: most acute interior angles in a convex 10-gon, plus every spoken number."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    n = int(n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    if n < 1000: return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return _U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


import math


def realize(turns, box):
    """Exterior turns in degrees -> screen px corners (y down) of a real convex polygon with those turns, plus the interior angle at
    each corner. Every side touches one circle, so the side between turns s and t is tan(s/2) + tan(t/2): always positive, always closes."""
    n = len(turns); assert sum(turns) == 360 and all(0 < t < 180 for t in turns)
    p, x, y, h = [], 0.0, 0.0, 0.0
    for i, t in enumerate(turns):  # side i starts at the corner with turn turns[i-1] and ends at the one with turns[i]
        p.append((x, y)); l = math.tan(math.radians(turns[i - 1] / 2)) + math.tan(math.radians(t / 2))
        x += l * math.cos(math.radians(h)); y += l * math.sin(math.radians(h)); h += t
    assert abs(x) + abs(y) < 1e-6
    xs, ys = [q[0] for q in p], [q[1] for q in p]
    k = min((box[2] - box[0]) / (max(xs) - min(xs)), (box[3] - box[1]) / (max(ys) - min(ys)))
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    s = [(round(cx + (u - (max(xs) + min(xs)) / 2) * k), round(cy - (v - (max(ys) + min(ys)) / 2) * k)) for u, v in p]
    ang = [180 - turns[i - 1] for i in range(n)]
    for i in range(n):  # measure the drawn corners
        P, Q, S = s[i - 1], s[i], s[(i + 1) % n]
        d = abs(math.degrees(math.atan2(P[1] - Q[1], P[0] - Q[0]) - math.atan2(S[1] - Q[1], S[0] - Q[0]))) % 360
        assert abs(min(d, 360 - d) - ang[i]) < 2, (i, d, ang[i])
    return s, ang


CHOICES, CORRECT = [1, 2, 3, 4, 5], 2


def most(n, limit):
    """Most interior angles < limit in a convex n-gon: k such turns are each > 180 - limit, the other n - k are > 0, total 360.
    Any positive turns under 180 that add to 360 close up into a convex polygon, so this strict inequality is the whole condition."""
    return max(k for k in range(n + 1) if (k * (180 - limit) < 360 if k < n else n * (180 - limit) < 360 and 360 / n < 180))


def most_dp(n, limit):
    """same by search over whole-degree turns 1..179: best[s] = most small angles using turns that add to s"""
    best = {0: 0}
    for _ in range(n):
        new = {}
        for s, b in best.items():
            for t in range(1, min(179, 360 - s) + 1):
                v = b + (180 - t < limit)
                if v > new.get(s + t, -1): new[s + t] = v
        best = new
    return best[360]


assert most(10, 90) == most_dp(10, 90) == CHOICES[CORRECT] == 3
assert most(12, 120) == most_dp(12, 120) == 5
assert all(most_dp(n, 90) == 3 for n in range(5, 15))
# solution 1
ans = [92, 12, 12, 92, 12, 12, 92, 12, 12, 12]
assert len(ans) == 10 and sum(ans) == 360 and sum(180 - t < 90 for t in ans) == 3
for t in (180 - 92, 92, 3 * 92, 360 - 3 * 92, (360 - 3 * 92) // 7, 180 - 12): said("sol1-build", w(t))
assert 7 * 12 == 360 - 3 * 92
# solution 2
total = 8 * 180
assert total == sum(180 - t for t in ans) == 1440 and total - 4 * 90 == 1080 == 6 * 180
said("sol2", w(total)); said("sol2", w(total - 4 * 90))
# traps
assert 4 * 90 == 360 and 5 * 90 == 450 and 10 // 2 == 5 and 360 - 2 * 92 == 176 and 176 - 92 == 7 * 12
said("traps", w(450)); said("traps", w(176))
# variant
var = [65, 5, 65, 5, 5, 65, 5, 65, 5, 5, 65, 5]
assert len(var) == 12 and sum(var) == 360 and sum(180 - t < 120 for t in var) == 5 and 6 * 60 == 360
said("variant-answer", w(5 * 65)); said("variant-answer", w(360 - 5 * 65)); assert 360 - 5 * 65 == 7 * 5
# figures
pre = [30, 44, 28, 40, 36, 42, 30, 38, 34, 38]
p, a = realize(pre, (560, 190, 1240, 790)); assert min(a) > 90 and max(a) < 180
print("pre-pause 10-gon", p, a)
print("answer 10-gon", *realize(ans, (560, 190, 1240, 790)))
print("variant 12-gon", *realize(var, (560, 190, 1240, 790)))
