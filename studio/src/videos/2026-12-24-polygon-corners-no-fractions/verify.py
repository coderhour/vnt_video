"""Verify amc_practice_amc8_mock_test_template:c2-265 (whole interior angles): brute force plus every spoken number."""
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


from fractions import Fraction as F
CHOICES, CORRECT = [20, 21, 22, 23, 24], 2


def interior(n): return F(180 * (n - 2), n)


def div(n): return [d for d in range(1, n + 1) if n % d == 0]


def pairs(n): return [(a, n // a) for a in div(n) if a * a <= n]


# past n = 360 the turn 360/n is between 0 and 1, so never whole; 2000 is a safe check
good = [n for n in range(3, 2001) if interior(n).denominator == 1]
assert len(good) == CHOICES[CORRECT] == 22 and good == div(360)[2:]
assert interior(4) == 90 and interior(7).denominator != 1 and all(interior(n) == 180 - F(360, n) for n in range(3, 400))
P = pairs(360)
assert len(P) == 12 and len(div(360)) == 24 and 360 % 19 and P[-1] == (18, 20)
for a, b in P: said("sol1-list", f"{w(a)} and {w(b)}")
skipped = [n for n in range(1, 20) if n not in {a for a, _ in P}]
assert {7, 19} <= set(skipped) and all(360 % n for n in skipped)
assert 2 ** 3 * 3 ** 2 * 5 == 360 and 4 * 3 * 2 == 24
# traps
assert len(div(360)) - 1 == 23 and len([n for n in good if n != 360]) == 21 and interior(360) == 179
assert (15, 24) in P and len(set(good) - {15, 24}) == 20
# variant: interior angle an even number of degrees
V = [n for n in range(3, 2001) if interior(n).denominator == 1 and interior(n) % 2 == 0]
assert V == div(180)[2:] and len(V) == 16 and len(div(180)) == 18 == 3 * 3 * 2 and 180 == 2 * 2 * 3 * 3 * 5 and 360 == 180 * 2
said("variant-answer", w(len(div(180))) + " divisors"); said("variant-answer", w(len(V)) + " numbers of sides")
assert interior(8) == 135  # sign-off: a stop sign's corner is whole
# what the scenes draw: the pair tiles are exactly the pairs of 360, and every polygon tagged "even" has an even corner
import re
_C = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
drawn = re.search(r"const PAIRS[^=]*= (\[\[.*\]\]);", _C).group(1)
assert [tuple(p) for p in json.loads(drawn)] == P
even = [int(n) for n in re.findall(r"<Poly n=\{(\d+)\}[^\n]*'even'", _C)]
assert len(even) == 2 and all(n in V for n in even), even
# polyPts rebuilt: n equal sides and the claimed interior angle at every corner
import math
for n in (4, 5, 6, 7, 8, 9):
    q = [complex(math.cos(2 * math.pi * k / n), math.sin(2 * math.pi * k / n)) for k in range(n)]
    for k in range(n):
        a, b = q[k - 1] - q[k], q[(k + 1) % n] - q[k]
        ang = math.degrees(math.acos((a.real * b.real + a.imag * b.imag) / abs(a) / abs(b)))
        assert abs(ang - interior(n)) < 1e-6 and abs(abs(a) - abs(b)) < 1e-9
print("answer", len(good), "variant", len(V))
