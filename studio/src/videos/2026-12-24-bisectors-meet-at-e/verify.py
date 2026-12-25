"""Verify amc_practice_amc8_geometry_template:c1-076 (answer 32, choice B)."""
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

G, CH, CI = 64, [26, 32, 58, 64, 116], 1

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

# 2. Solution 1: small triangle x + p, big triangle half of (64 + 2p)
for b in range(2, 180 - G, 2):
    A, B, C, D, E = build(G, b)
    p, x = b / 2, ang(B, E, C)
    assert eq(ang(E, C, D), p + x) and eq(ang(A, C, D), G + 2 * p) and eq(ang(E, C, D), G / 2 + p)

# 3. Solution 2 as spoken: B = 50 and B = 70
b = 50; out = G + b
said("sol2", f"Say angle B is {w(b)}.")
said("sol2", f"{w(G)} plus {w(b)}, which is {w(out)}. Half is {w(out/2)}.")
said("sol2", f"Half of angle B is {w(b/2)}. In triangle B C E, {w(b/2)} plus x is {w(out/2)}.")
said("sol2", f"So x is {w(out/2 - b/2)} again!")
assert eq(out / 2 - b / 2, 32) and eq(bec(G, b), 32)
b = 70
said("sol2", f"angle B is {w(b)}. The halves are {w(b/2)} and {w((G+b)/2)}, and x is still {w((G+b)/2 - b/2)}.")

# 4. Traps
said("traps", f"Choice D, {w(CH[3])}, is angle A itself"); assert CH[3] == G == 2 * CH[CI]
said("traps", f"Choice E, {w(180-G)}, is one hundred eighty minus {w(G)}"); assert 180 - G == CH[4]
assert all(eq(ang(A, B, C) + ang(A, C, B), CH[4]) for A, B, C, D, E in (build(G, b) for b in range(1, 116)))
said("traps", f"Choice C, {w((180-G)/2)},"); assert (180 - G) / 2 == CH[2]     # half B + half C (inside)
said("traps", f"Choice A, {w(90-G)}, is what you'd get if you took {w(G)} from ninety"); assert 90 - G == CH[0]
assert all(eq(ang(p[0], p[1], p[2]) + ang(p[0], p[2], p[1]), CH[4]) and eq(ang(p[0], p[1], p[2]) / 2 + ang(p[0], p[2], p[1]) / 2, CH[2])
           for p in (build(G, b) for b in range(1, 180 - G)))   # inside angles B + C, and their halves

# 5. Variant: A = 84; check with B = 40
VG, b = 84, 40
assert all(eq(bec(VG, k), 42) for k in range(1, 96))
said("variant", f"angle A is {w(VG)} degrees"); said("variant-answer", f"{w(VG/2)} degrees!")
said("variant-answer", f"angle B equal to {w(b)}. The outside angle is {w(VG+b)}, and half is {w((VG+b)/2)}.")
said("variant-answer", f"half of {w(b)}, which is {w(b/2)}. That leaves {w((VG+b)/2 - b/2)}.")
assert VG / 2 not in CH

# 6. Drawn figure, OFF scale: angle A drawn 48, angle B drawn 70; the bisectors stay true bisectors
A, B, C, D, E = build(48, 70, 500)
scr = lambda z: (round(200 + z.real), round(780 - z.imag))
print("screen", dict(A=scr(A), B=scr(B), C=scr(C), D=scr(complex(780)), E=scr(E)))
dx = ang(B, E, C); print("drawn x", round(dx, 1), "nearest choice", nearest(dx, CH))
assert eq(dx, 24) and nearest(dx, CH) == 26
# variant figure: A drawn 96, B drawn 34
A, B, C, D, E = build(96, 34, 440)
print("variant screen", dict(A=scr(A), B=scr(B), C=scr(C), D=scr(complex(700)), E=scr(E)), "drawn x", round(ang(B, E, C), 1))
assert abs(ang(B, E, C) - 42) > 5
print("ALL OK")
