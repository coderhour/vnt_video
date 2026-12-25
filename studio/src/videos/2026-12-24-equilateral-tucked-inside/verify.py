"""Verify amc_practice_amc8_mixed_template:c1-629 (answer 150, choice D)."""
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

G, CH, CI = 40, [120, 130, 140, 150, 160], 3

def build(a, bpc, half=1.0):
    """AB = AC with apex a; P on the axis with PB = PC and angle BPC; BC = 2 half on the x-axis"""
    B, C = complex(-half), complex(half)
    A = complex(0, half / math.tan(math.radians(a / 2))); P = complex(0, half / math.tan(math.radians(bpc / 2)))
    assert 0 < P.imag < A.imag                          # P is inside
    return A, B, C, P

# 1. Coordinates
A, B, C, P = build(G, 60)
assert eq(abs(P - B), abs(B - C)) and eq(abs(P - C), abs(B - C)) and eq(abs(A - B), abs(A - C))
x = ang(A, P, B); assert eq(x, CH[CI]) and eq(ang(B, A, C), G)
said("sol1-close", w(x) + " degrees! Choice D.")
said("question", "Is it " + ", ".join(w(c) for c in CH[:-1]) + ", or " + w(CH[-1]))

# 2. Solution 1
base, abp, bap = ang(A, B, C), ang(A, B, P), ang(B, A, P)
said("sol1-b", f"One hundred eighty minus {w(G)} is {w(180-G)}. Half of that is {w(base)} each.")
said("sol1-b", f"takes sixty of the {w(base)} at B. That leaves {w(abp)} degrees")
said("sol1-a", f"cuts the {w(G)} in half. Angle B A P is {w(bap)} degrees")
said("sol1-close", f"has {w(abp)}, {w(bap)} and x. So x is one hundred eighty minus {w(abp)} minus {w(bap)}.")
assert eq(180 - abp - bap, x) and eq(ang(A, P, C), x)
# 3. Solution 2: around P; the apex angle doesn't matter
left = 360 - ang(B, P, C)
said("sol2", f"so it's {w(ang(B, P, C))}. That leaves {w(left)}"); said("sol2", f"half of {w(left)}. {w(left/2)} again!")
for a in range(1, 60):                                  # P is inside only while the apex is under 60
    A2, B2, C2, P2 = build(a, 60); assert eq(ang(A2, P2, B2), x)

# 4. Traps
assert CH == [360 / 3, 180 - abp - G, 180 - G, x, 180 - bap] or all(eq(u, v) for u, v in zip(CH, [360 / 3, 180 - abp - G, 180 - G, x, 180 - bap]))
said("traps", f"Choice E, {w(180-bap)}, is one hundred eighty minus {w(bap)}. It forgets the {w(abp)} at B.")
said("traps", f"Choice C, {w(180-G)}, is what you'd get if you just took angle A, {w(G)},")
said("traps", f"Choice B, {w(180-abp-G)}, is what you'd get if you took away the {w(abp)} at B, and the whole {w(G)} at A")
said("traps", f"Choice A, {w(120)},"); assert x > 120

# 5. Variant: apex 50, right angle at P
VA = 50; A, B, C, P = build(VA, 90); v = ang(A, P, B); assert eq(v, 135) and 135 not in CH
said("variant", f"angle A is {w(VA)} degrees"); said("variant-answer", f"minus ninety is {w(270)}."); said("variant-answer", f"{w(v)} degrees!")
b, pb, r = ang(A, B, C), ang(P, B, C), ang(A, B, P)
said("variant-answer", f"leaves {w(180-90)}, so {w(pb)} each at B and C"); assert eq(pb, 90 / 2)
said("variant-answer", f"B is half of {w(180-VA)}, {w(b)}. Take away {w(pb)}, and {w(r)} is left."); h = ang(B, A, P)
said("variant-answer", f"half of {w(VA)} is {w(h)}. {w(r)} plus {w(h)} plus {w(v)} is one hundred eighty"); assert eq(r + h + v, 180)

# 6. Drawn figure, OFF scale: apex drawn 48, angle BPC drawn 76 -> x drawn 142 (nearest choice 140)
scr = lambda z: (round(560 + z.real), round(800 - z.imag))
A, B, C, P = build(48, 76, 250)
print("screen", dict(A=scr(A), B=scr(B), C=scr(C), P=scr(P)), "drawn x", round(ang(A, P, B), 1), "ABP", round(ang(A, B, P), 1))
assert nearest(ang(A, P, B), CH) == 140
A, B, C, P = build(58, 112, 280)
print("variant screen", dict(A=scr(A), B=scr(B), C=scr(C), P=scr(P)), "drawn", round(ang(A, P, B), 1))
assert abs(ang(A, P, B) - 135) >= 8
print("ALL OK")
