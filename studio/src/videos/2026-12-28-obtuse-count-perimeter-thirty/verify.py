"""verify.py for amc_practice_amc10_geometry_template:c5-086 (obtuse triangles, perimeter 30). Run: python3 verify.py"""
import json, math, os

def tris(P):
    return [(a, b, P - a - b) for a in range(1, P) for b in range(a, P)
            if P - a - b >= b and a + b > P - a - b]

def obtuse(t):
    a, b, c = t
    return a * a + b * b < c * c

def right(t):
    a, b, c = t
    return a * a + b * b == c * c

def max_angle(t):
    a, b, c = t
    return math.degrees(math.acos((a * a + b * b - c * c) / (2 * a * b)))

T = tris(30)
OB = [t for t in T if obtuse(t)]
RT = [t for t in T if right(t)]

# brute force over every triangle, with the law of cosines as an independent check
assert all((max_angle(t) > 90 + 1e-9) == obtuse(t) for t in T)
assert len(T) == 19 and len(OB) == 9 and RT == [(5, 12, 13)]

# bank: choices 8, 9, 10, 12, 19; correct_index 1 -> 9
choices = [8, 9, 10, 12, 19]
assert choices[1] == len(OB) == 9

# rule: only the longest side can face the obtuse angle (biggest angle opposite longest side)
for a, b, c in T:
    for x, y, z in [(b, c, a), (a, c, b)]:
        assert not (x * x + y * y < z * z) or z == c

# range of longest side: < 15 (half of 30), >= 10 (9+9+9 = 27 < 30)
assert 9 * 3 == 27 and {t[2] for t in T} == {10, 11, 12, 13, 14}

# --- Solution 1, longest 14: other two add to 16; 14^2 = 196
assert 30 - 14 == 16 and 14 ** 2 == 196
assert 2 ** 2 + 14 ** 2 == 4 + 196 == 200 and 200 > 196        # 2,14,14 not obtuse
assert 3 ** 2 + 13 ** 2 == 9 + 169 == 178 and 178 < 196        # 3,13,14 obtuse
row14 = [t for t in T if t[2] == 14]
assert len(row14) == 7
ob14 = [t for t in row14 if obtuse(t)]
assert ob14 == [(3, 13, 14), (4, 12, 14), (5, 11, 14), (6, 10, 14), (7, 9, 14), (8, 8, 14)] and len(ob14) == 6
assert 8 ** 2 + 8 ** 2 == 64 + 64 == 128 < 196                    # 8,8,14 obtuse
# "closer pairs -> smaller sum of squares" (fixed sum)
for s in range(2, 40):
    sq = [a * a + (s - a) ** 2 for a in range(0, s // 2 + 1)]
    assert sq == sorted(sq, reverse=True)

# longest 13: other two add to 17; 13^2 = 169
assert 30 - 13 == 17 and 13 ** 2 == 169
assert 4 ** 2 + 13 ** 2 == 16 + 169 and 16 + 169 > 169          # 4,13,13 not obtuse
assert 5 ** 2 + 12 ** 2 == 25 + 144 == 169                      # right triangle
ob13 = [t for t in T if t[2] == 13 and obtuse(t)]
assert ob13 == [(6, 11, 13), (7, 10, 13), (8, 9, 13)] and len(ob13) == 3

# longest 12: closest pair 9,9: 81+81 = 162 > 144
assert 9 * 9 == 81 and 81 + 81 == 162 and 12 ** 2 == 144 and 162 > 144
assert not any(obtuse(t) for t in T if t[2] <= 12)
# "eleven and ten fail by even more": gap (closest pair sum of squares - c^2) grows
gap = {c: min(a * a + b * b for a, b, cc in T if cc == c) - c * c for c in (10, 11, 12)}
assert gap == {12: 18, 11: 60, 10: 100}

# total
assert 6 + 3 == 9

# --- Solution 2, the product test: a^2 + b^2 = (a+b)^2 - 2ab
for a, b, c in T:
    assert a * a + b * b == (a + b) ** 2 - 2 * a * b
    assert obtuse((a, b, c)) == (a * b > ((a + b) ** 2 - c * c) / 2)
assert 16 ** 2 == 256 and 256 - 196 == 60 and 60 // 2 == 30
assert 2 * 14 == 28 and 28 < 30 and 3 * 13 == 39 and 39 > 30
prods14 = [a * b for a, b, c in row14]
assert prods14 == sorted(prods14) and prods14[-1] == 8 * 8 == 64     # "products only grow, up to 8 x 8"
assert 17 ** 2 == 289 and 289 - 169 == 120 and 120 // 2 == 60
assert 5 * 12 == 60 and 6 * 11 == 66 and 66 > 60
assert 18 ** 2 == 324 and 324 - 144 == 180 and 180 // 2 == 90 and 9 * 9 == 81 < 90
assert max(a * b for a, b, c in T if c == 12) == 81

# --- traps (as spoken)
row13 = [t for t in T if t[2] == 13]
assert len(T) == 19                                            # E: every triangle
assert len(OB) + len(RT) == 10                                 # C: counting 5,12,13 too
assert (len(row14), len(row13)) == (7, 5) and 7 + 5 == 12      # D: all with longest side 14 or 13, untested
assert [t for t in OB if len(set(t)) < 3] == [(8, 8, 14)] and len(OB) - 1 == 8   # A: missed the only isosceles one

# --- variant: perimeter 24 -> 5 (parent's variant is perimeter 20 -> 3)
V = tris(24)
VOB = [t for t in V if obtuse(t)]
assert all((max_angle(t) > 90 + 1e-9) == obtuse(t) for t in V)
assert VOB == [(3, 10, 11), (4, 9, 11), (5, 8, 11), (6, 7, 11), (7, 7, 10)] and len(VOB) == 4 + 1 == 5
assert {t[2] for t in V} == {8, 9, 10, 11} and 3 * 8 == 24
assert [t for t in V if right(t)] == [(6, 8, 10)]
need = {c: ((24 - c) ** 2 - c * c) / 2 for c in (8, 9, 10, 11)}
assert need == {11: 24, 10: 48, 9: 72, 8: 96}
assert 24 - 11 == 13 and 11 ** 2 == 121 and 13 ** 2 - 121 == 48
assert 2 * 11 == 22 < 24 < 3 * 10 == 30 and min(4 * 9, 5 * 8, 6 * 7) > 24
assert 24 - 10 == 14 and 14 ** 2 - 100 == 96
assert 6 * 8 == 48 and 7 * 7 == 49 > 48
assert max(a * b for a, b, c in V if c == 9) == 7 * 8 == 56 < 72
assert max(a * b for a, b, c in V if c == 8) == 64 < 96

# --- to-scale apexes used in brief.md: longest side c on the x axis from (0, 0), short side a from the origin
for (a, b, c), (x, y, ang) in {(2, 14, 14): (0.14, 1.99, 85.9), (3, 13, 14): (1.29, 2.71, 103.3),
                               (8, 8, 14): (7.00, 3.87, 122.1), (4, 13, 13): (0.62, 3.95, 81.2),
                               (5, 12, 13): (1.92, 4.62, 90.0)}.items():
    X = (a * a + c * c - b * b) / (2 * c)
    assert abs(X - x) < .006 and abs(math.sqrt(a * a - X * X) - y) < .006 and abs(max_angle((a, b, c)) - ang) < .06

# --- narration numbers: captions <= 95 chars, line count <= 58
here = os.path.dirname(os.path.abspath(__file__))
p = os.path.join(here, "narration.json")
if os.path.exists(p):
    N = json.load(open(p))
    lines = [l for s in N["scenes"] for l in s["lines"]]
    assert len(lines) <= 58, len(lines)
    import re
    U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    TENS = {"twenty": 20, "thirty": 30, "forty": 40, "fifty": 50, "sixty": 60, "seventy": 70, "eighty": 80, "ninety": 90}
    W = "|".join(U + list(TENS) + ["hundred"])
    rx = re.compile(r"\b(?:(?:%s)(?:[- ](?:%s))*)\b" % (W, W), re.I)
    def val(m):
        n = cur = 0
        for w in re.split(r"[- ]", m.group(0).lower()):
            if w == "hundred": cur *= 100
            elif w in TENS: cur += TENS[w]
            else: cur += U.index(w)
        return str(n + cur)
    for l in lines:
        cap = rx.sub(val, l)   # caption_digits: captions show digits
        assert len(cap) <= 95, (len(cap), cap)
        assert len(l.split()) <= 18, l
    print("lines:", len(lines))
print("OK: answer 9 (choice B, index 1); variant (perimeter 24) answer 5")
