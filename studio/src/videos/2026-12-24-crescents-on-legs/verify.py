"""2026-12-24-crescents-on-legs: two crescents = 54 (B). Variant (leg 8, longest side 17): 60."""
import json, os, subprocess
from math import pi, sqrt, hypot, isclose
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                  capture_output=True, text=True, cwd=ROOT, check=True).stdout)
    val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "*pi"))
    return [val(c) for c in q["choices"]], q["correct_index"]
eq = lambda a, b, t=1e-9: abs(a - b) < t
CH, ci = bank("amc_practice_amc8_geometry_template:c1-821")
def pic(a, b, n=1300):
    """Grid areas. C = (0,0), A = (0,a), B = (b,0); half circles outward on the legs, big one toward C."""
    c = hypot(a, b); x0, x1, y0, y1 = -a / 2, b, -b / 2, a; dx, dy = (x1 - x0) / n, (y1 - y0) / n
    s = dict(moonA=0, moonB=0, caps=0, outline=0, big=0, odd=0)
    for i in range(n):
        x = x0 + (i + .5) * dx
        for j in range(n):
            y = y0 + (j + .5) * dy
            sa = x <= 0 and hypot(x, y - a / 2) <= a / 2; sb = y <= 0 and hypot(x - b / 2, y) <= b / 2
            near = x / b + y / a <= 1; big = near and hypot(x - b / 2, y - a / 2) <= c / 2; tri = near and x >= 0 and y >= 0
            s["moonA"] += sa and not big; s["moonB"] += sb and not big; s["caps"] += big and not tri
            s["outline"] += tri or sa or sb; s["big"] += big; s["odd"] += (sa and sb) or (big and not (tri or sa or sb)) or (tri and not big)
    return {k: v * dx * dy for k, v in s.items()}
p = pic(9, 12); moons = p["moonA"] + p["moonB"]
assert min(range(5), key=lambda i: abs(CH[i] - moons)) == ci == 1 and CH[1] == 54 == 9 * 12 / 2 and eq(moons, 54, .2) and p["odd"] == 0
# solution 1
assert 81 + 144 == 9 ** 2 + 12 ** 2 == 225 == 15 ** 2
half = lambda s: pi * (s / 2) ** 2 / 2
assert all(eq(half(s), pi / 8 * s * s) for s in (9, 12, 15)) and eq(half(9), 81 / 8 * pi) and eq(half(12), 144 / 8 * pi) and eq(half(9) + half(12), half(15))
assert eq(p["outline"], 54 + half(9) + half(12), .2) and eq(p["outline"], half(15) + moons, .2)
# solution 2
assert eq(p["big"] - p["caps"], 54, .2) and eq(moons, half(9) + half(12) - p["caps"], .2)
# traps
assert CH[3] == 9 * 12 and CH[0] == 54 / 2 and p["moonB"] - p["moonA"] > 5 and CH[2] == 9 ** 2 and CH[4] == 12 ** 2
# variant
assert 17 ** 2 - 8 ** 2 == 289 - 64 == 225 == 15 ** 2 and 8 * 15 / 2 == 60
v = pic(8, 15); assert eq(v["moonA"] + v["moonB"], 60, .3)
# brief: A and B on a horizontal line, C above (as in the bank figure); C's place from the sides
def place(a, b, c, u, ax, y):
    x = a * a / c * u; t = a * b / c * u
    return (ax, y), (ax + c * u, y), (ax + x, y - t)
rd = lambda P: [tuple(round(v, 1) for v in q) for q in P]
A, B, C = place(9, 12, 15, 44, 190, 720); assert rd((A, B, C)) == [(190, 720), (850, 720), (427.6, 403.2)]
assert eq(hypot(C[0] - 520, C[1] - 720), 330) and rd([((A[0] + C[0]) / 2, (A[1] + C[1]) / 2), ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)]) == [(308.8, 561.6), (638.8, 561.6)]
A, B, C = place(8, 15, 17, 40, 180, 720); assert rd((A, B, C)) == [(180, 720), (860, 720), (330.6, 437.6)]
assert eq(hypot(C[0] - 520, C[1] - 720), 340) and rd([((A[0] + C[0]) / 2, (A[1] + C[1]) / 2), ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)]) == [(255.3, 578.8), (595.3, 578.8)]
print("ok: 54 (B); variant 60")
