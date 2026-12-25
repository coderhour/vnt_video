"""Verify amc_practice_amc8_mixed_template:c1-625 (answer 34, choice B)."""
import json, math, os, re

def w(n):
    """whole number -> spoken words"""
    ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
    tens = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
    assert abs(n - round(n)) < 1e-9, n
    n = round(n)
    if n < 20: return ones[n]
    if n < 100: return tens[n // 10] + ("-" + ones[n % 10] if n % 10 else "")
    if n < 1000: return ones[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")

SC = {s["id"]: s["lines"] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
def said(scene, phrase):
    """the derived phrase must be in the script, word for word"""
    assert any(phrase.lower() in l.lower() for l in SC[scene]), (scene, phrase)

def ang(P, Q, R):
    """angle PQR in degrees (points are complex numbers)"""
    z = (P - Q) / (R - Q)
    return abs(math.degrees(math.atan2(z.imag, z.real)))
def ray(d): return complex(math.cos(math.radians(d)), math.sin(math.radians(d)))
def meet(P, u, Q, v):
    """P + s u = Q + t v -> (point, s, t)"""
    k = (u.conjugate() * v).imag
    s = ((Q - P).conjugate() * v).imag / k
    t = ((Q - P).conjugate() * u).imag / k
    return P + s * u, s, t
eq = lambda a, b: abs(a - b) < 1e-7
def nearest(v, ch): return min(ch, key=lambda c: abs(c - v))

G, CH, CI = 68, [22, 34, 56, 68, 112], 1

def build(a, b, bc=1.0):
    """triangle with angles a, b; B at 0, C on the x-axis; E = meet of the two bisectors; returns angles + points"""
    B, C, D = 0j, complex(bc), complex(bc * 1.5)
    A, s, t = meet(B, ray(b), C, ray(a + b))            # side CA leaves C at a + b above ray CD
    assert s > 0 and t > 0
    E, s, t = meet(B, ray(b / 2), C, ray((a + b) / 2))
    assert s > 0 and t > 0                              # E really lies on both bisector rays
    assert eq(ang(A, B, E), ang(E, B, C)) and eq(ang(A, C, E), ang(E, C, D))
    assert eq(ang(B, A, C), a) and eq(ang(A, B, C), b) and eq(ang(A, C, D), a + b)
    return A, B, C, D, E
bec = lambda a, b: (lambda p: ang(p[1], p[4], p[2]))(build(a, b))

# 1. Brute force: whatever angle B is, angle BEC is the same
assert all(eq(bec(G, b), CH[CI]) for b in range(1, 180 - G))
assert CH[CI] == G / 2
said("sol1-big", w(CH[CI]) + " degrees! Choice B.")
said("question", "Is it " + ", ".join(w(c) for c in CH[:-1]) + ", or " + w(CH[-1]))

# 2. Solution 1 (outside angles twice) and Solution 2 (bow tie at G), for every angle B
for b in range(2, 180 - G, 2):
    A, B, C, F, E = build(G, b)
    p, x = b / 2, ang(B, E, C)
    assert eq(ang(E, C, F), p + x) and eq(ang(A, C, F), G + 2 * p) and eq(ang(E, C, F), G / 2 + p)
    X, s, t = meet(B, E - B, A, C - A)                  # the crossing point G of BE and AC
    assert 0 < s < 1 and 0 < t < 1                      # inside both segments: BE really crosses side AC
    assert eq(ang(A, X, B), ang(E, X, C))               # opposite angles
    assert eq(ang(X, A, B), G) and eq(ang(X, B, A), p)  # triangle ABG: 68 and p
    assert eq(ang(X, E, C), x) and eq(ang(X, C, E), p + x)  # triangle ECG: x and angle ACE = p + x
    assert eq(G + p, x + p + x)
said("sol2", f"that's {w(G)} plus p"); said("sol2", f"two x is {w(G)}. So x is {w(G/2)} again.")

# 3. Traps
said("traps", f"Choice D, {w(CH[3])}, is angle A itself"); assert CH[3] == G == 2 * CH[CI]
said("traps", f"Choice E, {w(180-G)}, is one hundred eighty minus {w(G)}"); assert 180 - G == CH[4]
said("traps", f"Choice C, {w((180-G)/2)}, is what you'd get if you cut that {w(180-G)} in half"); assert (180 - G) / 2 == CH[2]
said("traps", f"Choice A, {w(90-G)}, is what you'd get if you took {w(G)} from ninety"); assert 90 - G == CH[0]
assert all(eq(ang(p[0], p[1], p[2]) + ang(p[0], p[2], p[1]), CH[4]) and eq(ang(p[0], p[1], p[2]) / 2 + ang(p[0], p[2], p[1]) / 2, CH[2])
           for p in (build(G, b) for b in range(1, 180 - G)))   # inside angles B + C, and their halves

# 4. Variant, backward: angle E = 27; the only whole-degree angle A that works (and any B) is 54
VE = 27
good = [a for a in range(1, 179) if any(eq(bec(a, b), VE) for b in range(1, 180 - a))]
assert good == [54] == [2 * VE]
said("variant", f"angle at E. It's {w(VE)} degrees"); said("variant-answer", f"{w(good[0])} degrees!")
said("variant-answer", f"half of {w(good[0])} is {w(VE)}")

said("question", "the measure of angle B E C")

# 5. Drawn figure, OFF scale: angle A drawn 50, angle B drawn 56; the halving lines stay true
A, B, C, F, E = build(50, 56, 440)
scr = lambda z: (round(140 + z.real), round(780 - z.imag))
X = meet(B, E - B, A, C - A)[0]
print("screen", dict(A=scr(A), B=scr(B), C=scr(C), F=scr(complex(700)), E=scr(E), G=scr(X)))
dx = ang(B, E, C); print("drawn x", round(dx, 1), "nearest choice", nearest(dx, CH))
assert eq(dx, 25) and nearest(dx, CH) == 22
# variant figure: A drawn 74, B drawn 44 (a protractor on A must not read 54)
A, B, C, F, E = build(74, 44, 440)
print("variant screen", dict(A=scr(A), B=scr(B), C=scr(C), F=scr(complex(700)), E=scr(E)), "drawn E", round(ang(B, E, C), 1))
print("ALL OK")
