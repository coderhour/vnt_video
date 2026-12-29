"""geometry c1-988: two reflections, lines at 35 deg -> angle POQ = 70 (index 2); variant 65 -> 130"""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
L = {s["id"]: [l.lower() for l in s["lines"]] for s in D["scenes"]}
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 0: return "negative " + w(-n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    if n % 1000 >= 100 and n > 1000: return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
def said(scene, line, *vals):
    """The derived values are spoken, in this order, in that line (1-based)."""
    t, at = L[scene][line - 1], 0
    for v in vals:
        v = w(v) if isinstance(v, int) else v
        k = t.find(v, at); assert k >= 0, (scene, line, v, t); at = k + len(v)


import cmath, math
CH = [35, 55, 70, 110, 145]
def refl(z, deg):
    u = cmath.exp(1j * math.radians(deg)); return u * u * z.conjugate()
def poq(p, q): return abs(math.degrees(cmath.phase(q / p)))
def allp(t):
    """P in every direction, several distances, m on either side of l, either order."""
    r = set()
    for s in (t, -t):
        for k in range(720):
            for rad in (0.3, 1, 7):
                p = cmath.rect(rad, math.radians(k / 2 + 0.1))
                for f, g in ((0, s), (s, 0)):
                    r.add(round(poq(p, refl(refl(p, f), g)), 6))
    return r
assert allp(35) == {70.0} and CH[2] == 70 and allp(65) == {130.0}
ang = lambda z: round(math.degrees(cmath.phase(z)), 6)
def walk(t, x):
    p = cmath.rect(1, math.radians(x)); i = refl(p, 0); q = refl(i, t); return ang(i), ang(q)
i, q = walk(35, 10); assert i == -10 and q == 80 and 35 - i == 45 and q - 35 == 45 and 35 - 10 == 25 and 25 + 45 == 70
said("question", 5, "thirty-five", "fifty-five", "seventy", "one hundred ten", "one hundred forty-five")
said("sol1", 3, 10); said("sol1", 4, 10, 35, 45); said("sol1", 5, 45); said("sol1", 6, 10, 35, 10, 25); said("sol1", 7, 25, 45); said("sol1", 8, 70)
for x in range(0, 100): assert walk(35, x)[1] == 70 + x and walk(35, x)[0] == -x
said("sol2", 5, 35, 35, 35, 70); said("sol2", 6, 70, 70)
assert 90 - 35 == CH[1] and 180 - 70 == CH[3] and 180 - 35 == CH[4]
said("traps", 1, 35); said("traps", 2, 55, 90, 35); said("traps", 3, "one hundred ten", 70, "one hundred eighty"); said("traps", 5, "one hundred forty-five", "one hundred eighty", 35)
i, q = walk(65, 20); assert i == -20 and q == 150 and 65 + 20 == 85 == q - 65 and 65 - 20 == 45 and 45 + 85 == 130 == 2 * 65
said("variant-answer", 1, 20, 20); said("variant-answer", 2, 20, 65, 85, 85); said("variant-answer", 3, 65, 20, 45); said("variant-answer", 4, 45, 85); said("variant-answer", 5, "one hundred thirty"); said("variant-answer", 6, 65)
# off-scale figure before the pause: lines drawn at 50 deg -> a measured double is 100, nearest choice 110, not 70
assert min(CH, key=lambda c: abs(c - 100)) == 110 and min(CH, key=lambda c: abs(c - 50)) == 55
# every angle between P, l and m as DRAWN before the pause (P0 / VFIG in Composition.tsx): none is nearest 70, none within 20 of 130
def drawn(m, e):
    p = math.degrees(math.atan2(170 * math.sin(math.radians(e)), 300 * math.cos(math.radians(e))))
    d = [abs(p) % 180, abs(m - p) % 180, m]; return [x for y in d for x in (y, 180 - y)] + [2 * m]
assert all(min(CH, key=lambda c: abs(c - x)) != 70 for x in drawn(50, -17))
assert all(abs(x - 130) >= 20 for x in drawn(75, -35)), drawn(75, -35)
# each drawn flip is a true mirror image: midpoint on the line, move perpendicular to it (sol1 10, sol2 15, variant 20)
for t, x in ((35, 10), (35, 15), (65, 20)):
    for a0, a1, ln in ((x, -x, 0), (-x, 2 * t + x, t)):
        u = cmath.rect(1, math.radians(-ln)); p, q = (cmath.rect(320, math.radians(k)) * u for k in (a0, a1))
        assert abs((p + q).imag) < 1e-9 and abs((p - q).real) < 1e-9
print("OK 70 / 130")
