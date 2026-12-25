"""Verify amc_practice_amc8_mixed_template:c1-680: most sides, all interior angles different multiples of 30, plus every spoken number."""
from itertools import combinations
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


CHOICES, CORRECT = [3, 4, 5, 6, 12], 1


def sets(step):
    """every set of different interior angles, multiples of step, under 180, with the polygon angle sum"""
    A = list(range(step, 180, step))
    return [c for k in range(3, len(A) + 1) for c in combinations(A, k) if sum(c) == (k - 2) * 180]


S, V = sets(30), sets(20)
assert max(map(len, S)) == CHOICES[CORRECT] == 4 and max(map(len, V)) == 5
assert [c for c in S if len(c) == 4] == [(30, 60, 120, 150)] and (30, 60, 90) in S
# solution 1
T = [180 - a for a in range(30, 180, 30)][::-1]
assert T == [30, 60, 90, 120, 150] and sum(T) == 450 and 450 - 360 == 90 and 30 + 60 + 120 + 150 == 360
said("sol1-turns", ", ".join(map(w, T[:-1])) + ", and " + w(T[-1])); said("sol1-total", w(sum(T)))
said("sol1-total", " plus ".join(map(w, [30, 60, 120, 150])))
said("sol1-total", w(len(T)) + " sides at most")
# solution 2
assert (5 - 2) * 180 == 540 > sum(range(30, 180, 30)) == 450 and (4 - 2) * 180 == 360 == 450 - 90
said("sol2", w(540)); said("sol2", w(450))
# traps
assert len(T) == 5 and len(range(30, 181, 30)) == 6 and 360 // 30 == 12 and 180 - 30 == 150 and 12 * 150 == 10 * 180
# variant
assert 180 == 9 * 20
six = list(range(20, 121, 20))
assert len(six) == 6 and sum(six) == 420 > 360 and sum(six[:-1]) == 300 and 360 - 300 == 60 and 100 + 60 == 160 < 180
said("variant-answer", ", ".join(map(w, six[:-1])) + ", and " + w(six[-1])); said("variant-answer", w(420))
five = [20, 40, 60, 80, 160]
assert sum(five) == 360 and tuple(sorted(180 - t for t in five)) in V
# figures
pre = [52, 45, 58, 47, 55, 50, 53]
print("pre-pause 7-gon", *realize(pre, (640, 200, 1280, 780)))
print("answer 4-gon", *realize([30, 120, 60, 150], (560, 220, 1360, 780)))
print("variant 5-gon", *realize([20, 80, 60, 40, 160], (560, 220, 1360, 780)))
