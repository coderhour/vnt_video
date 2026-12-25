"""Verify amc_practice_amc8_mock_test_template:c2-397 (answer 50, choice C)."""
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

G, CH, CI = 105, [25, 40, 50, 55, 75], 2

def build(c, L=1.0):
    """D at 0, C at L on the x-axis, DA = L with angle C = c, B on line CD past D with AB = AD"""
    C = complex(L); A = L * ray(180 - 2 * c)               # DA = DC and angle C = c force angle ADC = 180 - 2c
    B = complex(2 * A.real)                             # mirror of D in the height from A
    return A, B, C, 0j

# 1. Brute force over angle C (hundredths of a degree): only one triangle has angle BAC = 105
sol = []
for k in range(1, 4500):
    A, B, C, D = build(k / 100)
    if B.real >= 0: continue                            # D must lie between B and C
    assert eq(abs(A - B), 1) and eq(abs(A - D), 1) and eq(abs(D - C), 1)
    if eq(ang(B, A, C), G): sol.append((k / 100, round(ang(A, B, C), 6)))
assert sol == [(25.0, 50.0)] and sol[0][1] == CH[CI], sol
said("sol1-close", w(CH[CI]) + " degrees! Choice C.")
said("question", "Is it " + ", ".join(w(c) for c in CH[:-1]) + ", or " + w(CH[-1]) + " degrees")

# 2. Every angle the solutions use
A, B, C, D = build(25)
x = round(ang(A, C, B), 7)
assert eq(ang(D, A, C), x) and eq(ang(A, D, B), 2 * x) and eq(ang(A, B, D), 2 * x)
rest = 180 - G; assert eq(3 * x, rest)
said("sol1-close", f"minus {w(G)}: {w(rest)}."); said("sol1-close", f"x is {w(rest/3)}"); said("sol1-close", f"two times {w(x)}")
bad = ang(B, A, D); assert eq(bad + x, G)
said("sol1-close", f"{w(2*x)} and {w(2*x)} leave {w(bad)}. {w(bad)} plus {w(x)} is {w(G)}.")
y = ang(A, B, C)
assert eq(ang(A, D, C), 180 - y) and eq(x, y / 2) and eq(x + y, rest)
said("sol2", f"together they're one hundred eighty minus {w(G)}: {w(rest)}."); said("sol2", f"Cut {w(rest)} into three equal parts of {w(rest/3)}"); said("sol2", f"gets two: {w(2*rest/3)} again")

# 3. Traps
assert CH[0] == x and CH[4] == 180 - G
said("traps", f"Choice A, {w(x)}, is angle C"); said("traps", f"Choice E, {w(rest)}, is one hundred eighty minus {w(G)}")
for letter, b in (("B", CH[1]), ("D", CH[3])):
    c = rest - b; assert 2 * c != b
    said("traps", f"Choice {letter}, {w(b)}: then angle C is {w(c)}. But double {w(c)} is {w(2*c)}, not {w(b)}.")
assert [b for b in CH if 2 * (rest - b) == b] == [CH[CI]]

# 4. Variant: angle BAC = 114
V = 114; vs = []
for k in range(1, 4500):
    A, B, C, D = build(k / 100)
    if B.real < 0 and eq(ang(B, A, C), V): vs.append((k / 100, round(ang(A, B, C), 6)))
assert vs == [(22.0, 44.0)]
vx = (180 - V) / 3
said("variant", f"angle B A C is {w(V)} degrees")
said("variant-answer", f"minus {w(V)}. That's {w(180-V)}, and x is {w(vx)}."); said("variant-answer", f"two times {w(vx)}.")
said("variant-answer", f"{w(2*vx)} degrees!"); said("variant-answer", f"{w(2*vx)} plus {w(vx)} plus {w(V)} is one hundred eighty")

# 5. Drawn figure, OFF scale: angle C drawn 21, so B drawn 42 (nearest choice 40); the three equal sides stay equal
A, B, C, D = build(21, 370)
scr = lambda z: (round(660 + z.real), round(700 - z.imag))
print("screen", dict(A=scr(A), B=scr(B), C=scr(C), D=scr(D)), "drawn B", round(ang(A, B, C), 1), "drawn A", round(ang(B, A, C), 1))
assert eq(ang(A, B, C), 42) and nearest(42, CH) == 40
A, B, C, D = build(18, 340)
print("variant screen", dict(A=scr(A), B=scr(B), C=scr(C), D=scr(D)), "drawn B", round(ang(A, B, C), 1), "drawn A", round(ang(B, A, C), 1))
assert abs(ang(A, B, C) - 44) > 7.99 and ang(B, A, C) > 117    # drawn wider at A than the main figure
print("ALL OK")
