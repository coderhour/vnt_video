"""Verify amc_practice_amc8_mock_test_template:c2-392 (answer 60, choice B)."""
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

CH, CI = [40, 60, 80, 120, 140], 1

def build(n):
    V = [ray(360 * k / n) for k in range(n)]
    A, B, C, D, E = V[:5]
    P, s, t = meet(B, B - A, D, D - E); assert s > 0 and t > 0   # past B and past D
    return V, P

# 1. Coordinates
V, P = build(9); A, B, C, D, E = V[:5]
p = ang(B, P, D); assert eq(p, CH[CI])
said("triangle", w(p) + " degrees! Choice B.")
said("question", "Is it " + ", ".join(w(c) for c in CH[:-1]) + ", or " + w(CH[-1]) + " degrees")
# 2. Solution 1
tri = 9 - 2; tot = 180 * tri; inn = tot / 9; out = 180 - inn
assert eq(inn, ang(A, B, C)) and eq(out, ang(P, B, C)) and eq(out, ang(C, D, P))
said("corner", f"nine minus two, which is {w(tri)} triangles"); said("corner", f"{w(tri)} triangles hold {w(tri)} times one hundred eighty. That's {w(tot)} degrees")
said("corner", f"{w(tot)} divided by nine is {w(inn)}"); said("corner", f"one hundred eighty minus {w(inn)}. That's {w(out)} degrees")
base = ang(C, B, D); assert eq(base, (180 - inn) / 2) and eq(base, ang(C, D, B)) and eq(abs(C - B), abs(C - D))
said("triangle", f"minus {w(inn)} leaves {w(180-inn)} for the other two"); said("triangle", f"are {w(base)} degrees each")
said("triangle", f"{w(out)} plus {w(base)}, which is {w(out+base)}. At D"); assert eq(ang(P, B, D), out + base) and eq(ang(P, D, B), out + base) and eq(180 - 2 * (out + base), p)
assert eq(abs(P - B), abs(B - D)) and eq(abs(P - D), abs(B - D))
# 3. Solution 2: turns; the walk A-B-P-D-E turns only at P
turn = 360 / 9; said("walk", f"divided by nine is {w(turn)} degrees per turn"); said("walk", f"Three times {w(turn)} is {w(3*turn)} degrees")
def turned(path): return sum(math.degrees(math.atan2(z.imag, z.real)) for z in ((c - b) / (b - a) for a, b, c in zip(path, path[1:], path[2:])))
assert eq(turned([A, B, C, D, E]), 3 * turn) and eq(turned([A, B, P, D, E]), 3 * turn) and eq(180 - ang(B, P, D), 3 * turn)
said("walk", f"one hundred eighty minus {w(3*turn)}. {w(180-3*turn)} again!")
# 4. Traps
for l, v, t in (("A", out, "the outside angle at B"), ("C", 2 * out, "the two outside angles put together: forty plus forty"), ("D", 3 * out, "three outside angles of forty"), ("E", inn, "a corner of the nine-sided shape")):
    assert eq(CH["ABCDE".index(l)], v); said("traps", f"Choice {l}, {w(v)}"); said("traps", t)
# 5. Variant: 15 sides
V, P = build(15); v = ang(V[1], P, V[3]); t = 360 / 15; assert eq(v, 108) and eq(v, 180 - 3 * t) and 108 not in CH
said("variant", "fifteen sides"); said("variant-answer", f"That's {w(t)} degrees per turn"); said("variant-answer", f"Three times {w(t)} is {w(3*t)}.")
said("variant-answer", f"minus {w(3*t)}."); said("variant-answer", w(v) + " degrees!")
# recap: stop sign (8 sides) also meets: three turns are 135 < 180
assert 3 * 360 / 8 < 180; build(8)
# 6. Screen coordinates of the 15-gon (AB along the bottom, A left of B; y down), radius 260, center (420, 480)
r = lambda z: 260 * z * ray(-90 - 12)
scr = lambda z: (round(420 + r(z).real), round(480 - r(z).imag))
print("15-gon", dict(zip("ABCDE", map(scr, V))), "P", scr(P)); assert scr(V[0])[1] == scr(V[1])[1] == scr(P)[1] and scr(V[0])[0] < scr(V[1])[0]
print("ALL OK")
