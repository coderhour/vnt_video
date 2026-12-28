"""verify.py for amc_practice_amc10_mock_test_template:c4-048 (obtuse triangles, perimeter 36). Run: python3 verify.py"""
import json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def tris(P):
    return [(a, b, P - a - b) for a in range(1, P) for b in range(a, P) if b <= P - a - b < a + b]


def obtuse(t): return t[0] ** 2 + t[1] ** 2 < t[2] ** 2
def right(t): return t[0] ** 2 + t[1] ** 2 == t[2] ** 2
def angle(t): return math.degrees(math.acos((t[0] ** 2 + t[1] ** 2 - t[2] ** 2) / (2 * t[0] * t[1])))
def bar(P, c): return ((P - c) ** 2 - c * c) / 2  # obtuse <=> product of the short sides > bar
def pairs(T, c): return [t[:2] for t in T if t[2] == c]


T = tris(36)
OB, RT = [t for t in T if obtuse(t)], [t for t in T if right(t)]
ACUTE = [t for t in T if t[0] ** 2 + t[1] ** 2 > t[2] ** 2]
# independent brute force: all ordered triples, dedupe, biggest of the three angles by the law of cosines
ALL = {tuple(sorted((a, b, 36 - a - b))) for a in range(1, 35) for b in range(1, 36 - a)}
ALL = {t for t in ALL if t[0] + t[1] > t[2]}
assert ALL == set(T)
assert sum(max(angle((a, b, c)), angle((a, c, b)), angle((b, c, a))) > 90 + 1e-9 for a, b, c in ALL) == 14
choices = [12, 13, 14, 15, 27]
assert choices[2] == len(OB) == 14 and len(T) == 27 and RT == [(9, 12, 15)]

# range of the longest side
assert {t[2] for t in T} == set(range(12, 18)) and 36 / 2 == 18 and 3 * 11 == 33 < 36
# fixed sum: closer pair -> smaller total of squares, bigger product
for s in range(2, 60):
    sq = [a * a + (s - a) ** 2 for a in range(1, s // 2 + 1)]
    pr = [a * (s - a) for a in range(1, s // 2 + 1)]
    assert sq == sorted(set(sq), reverse=True) and pr == sorted(set(pr))

# Solution 1
ob = {c: [t[:2] for t in OB if t[2] == c] for c in range(12, 18)}
assert 36 - 17 == 19 and 17 ** 2 == 289 and 4 + 289 == 293 > 289 and 16 ** 2 == 256 and 9 + 256 == 265 < 289
assert pairs(T, 17)[0] == (2, 17) and ob[17] == [(a, 19 - a) for a in range(3, 10)] and len(ob[17]) == 7
assert 36 - 16 == 20 and 16 + 256 > 256 and 25 + 225 == 250 < 256 and pairs(T, 16)[0] == (4, 16)
assert ob[16] == [(a, 20 - a) for a in range(5, 11)] and len(ob[16]) == 6
assert 36 - 15 == 21 and 15 ** 2 == 225 and 81 + 144 == 225 and 100 + 121 == 221 < 225
assert pairs(T, 15) == [(6, 15), (7, 14), (8, 13), (9, 12), (10, 11)] and ob[15] == [(10, 11)]
assert pairs(T, 14)[-1] == (11, 11) and 121 * 2 == 242 > 14 ** 2 == 196
gap = [min(a * a + b * b for a, b in pairs(T, c)) - c * c for c in (14, 13, 12)]
assert gap == [46, 96, 144]  # "thirteen and twelve fail by even more"
assert not ob[14] and not ob[13] and not ob[12] and 7 + 6 + 1 == 14

# Solution 2
for P in (36, 24):
    for a, b, c in tris(P):
        assert a * a + b * b == (a + b) ** 2 - 2 * a * b
        assert obtuse((a, b, c)) == (a * b > bar(P, c)) and right((a, b, c)) == (a * b == bar(P, c))
assert 19 ** 2 == 361 and 361 - 289 == 72 and bar(36, 17) == 36 and 2 * 17 == 34 < 36 < 48 == 3 * 16
assert 20 ** 2 - 256 == 144 and bar(36, 16) == 72 and 4 * 16 == 64 < 72 < 75 == 5 * 15
assert 21 ** 2 - 225 == 216 and bar(36, 15) == 108 == 9 * 12 < 10 * 11
assert bar(36, 14) == 144 > 11 * 11 == 121
assert bar(36, 13) == 180 > 11 * 12 and bar(36, 12) == 216 > 12 * 12

# traps: E all, D counts the right triangle, B stops after longest 16, A counts the acute ones
assert len(T) == choices[4] and len(OB) + len(RT) == choices[3] and abs(angle((9, 12, 15)) - 90) < 1e-9
assert len(ob[17]) + len(ob[16]) == choices[1] and len(ACUTE) == choices[0]

# variant: perimeter 24 -> 5 (parent used 20)
V = tris(24)
VO = [t for t in V if obtuse(t)]
assert VO == [(3, 10, 11), (4, 9, 11), (5, 8, 11), (6, 7, 11), (7, 7, 10)] and len(VO) == 5
assert {t[2] for t in V} == {8, 9, 10, 11} and 3 * 7 == 21 < 24
assert 24 - 11 == 13 and 13 ** 2 - 121 == 48 and bar(24, 11) == 24 and 2 * 11 == 22 < 24 < 30 == 3 * 10
assert 24 - 10 == 14 and 14 ** 2 - 100 == 96 and bar(24, 10) == 48 == 6 * 8 < 49 == 7 * 7
assert bar(24, 9) == 72 and max(a * b for a, b in pairs(V, 9)) == 56 == 7 * 8 and bar(24, 8) == 96 > 64
assert [t for t in V if right(t)] == [(6, 8, 10)]

# figure apexes quoted in brief.md: longest side c on the x axis from 0 to c, side a at the left end
for (a, b, c), x, y, deg in [((2, 17, 17), .12, 2.0, 86.6), ((3, 16, 17), 1.24, 2.73, 104.5), ((4, 16, 16), .5, 3.97, 82.8),
                             ((5, 15, 16), 1.75, 4.68, 92.3), ((9, 12, 15), 5.4, 7.2, 90), ((10, 11, 15), 6.8, 7.33, 91.0),
                             ((9, 10, 17), 7.94, 4.24, 126.9)]:
    assert abs((a * a + c * c - b * b) / (2 * c) - x) < .006 and abs(math.sqrt(a * a - x * x) - y) < .02
    assert abs(angle((a, b, c)) - deg) < .06

# script limits, with the real caption code
N = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in N['scenes'] for l in s['lines']]
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption
assert len(lines) <= 58, len(lines)
for l in lines:
    cap = N['captions'].get(l) or caption(l, True)
    assert len(cap) <= 95, (len(cap), cap)
    if '-v' in sys.argv: print(cap)
print(f'OK: answer 14 (choice C, index 2); variant (perimeter 24) 5; {len(lines)} lines')
