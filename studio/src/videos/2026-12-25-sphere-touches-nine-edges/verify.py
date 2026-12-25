"""Checks for amc_practice_amc10_geometry_template:c2-072 (sphere touching all nine edges of a right triangular prism)."""
import json, math
from fractions import Fraction as F
from itertools import combinations
from pathlib import Path

HERE = Path(__file__).resolve().parent
R3 = math.sqrt(3)
close = lambda a, b: math.isclose(a, b, abs_tol=1e-9)


def seg_dist(o, p, q):
    """Distance from o to line pq, and the foot's position t along the segment."""
    d = [b - a for a, b in zip(p, q)]
    t = sum((c - a) * e for a, c, e in zip(p, o, d)) / sum(e * e for e in d)
    return math.dist(o, [a + t * e for a, e in zip(p, d)]), t


# 1. Search all integer/half-integer triangles with one side 6: does a sphere touch all nine edges for some height?
# Side edges touched => center over the circumcenter; base edges touched => center over the incenter.
found = []
for i in range(1, 61):
    for j in range(i, 61):
        a, b, c = 6.0, i / 2, j / 2
        if not a + b > c + 1e-9 or not a + c > b + 1e-9 or not b + c > a + 1e-9:
            continue
        s = (a + b + c) / 2
        area = math.sqrt(s * (s - a) * (s - b) * (s - c))
        r, R = area / s, a * b * c / (4 * area)
        if R * (R - 2 * r) < 1e-9:  # Euler: distance incenter-circumcenter squared
            h = 2 * math.sqrt(R * R - r * r)
            found.append((b, c, h, area * h))
assert len(found) == 1, found
b, c, h, vol = found[0]
assert (b, c) == (6, 6) and close(h, 6) and close(vol, 54 * R3)

# 2. Solution 1: x = (PQ + PR - QR)/2 at bottom and top; 2x = 2y = 2z = height; exact rational check of the algebra.
for x, y, z in [(F(1), F(2), F(3)), (F(5, 2), F(7), F(1, 3))]:
    assert (x + y) + (x + z) - (y + z) == 2 * x


# 3. The actual prism: sphere touches all nine edges at their middles, tangent stretches are 3.
def prism(e):
    base = [(-e / 2, -e * R3 / 6), (e / 2, -e * R3 / 6), (0, e * R3 / 3)]
    bot, top = [(*p, -e / 2) for p in base], [(*p, e / 2) for p in base]
    return bot, top, list(combinations(bot, 2)) + list(combinations(top, 2)) + list(zip(bot, top))


for e in (6, 4):
    bot, top, edges = prism(e)
    assert len(edges) == 9
    for p, q in edges:
        d, t = seg_dist((0, 0, 0), p, q)
        assert close(d, e / R3) and close(t, .5) and close(math.dist(p, q), e)
assert close(6 / R3, math.sqrt(12)) and close(2 * R3, math.sqrt(12))
assert close(0.5 * 6 * 3 * R3 * 6, 54 * R3)

# 4. Solution 2: small radius, sphere radius, half height; the sphere bulges through every face.
r, R = 3 * R3 / 3, math.sqrt(3 + 9)
assert close(r, R3) and close(math.sqrt(R * R - r * r), 3) and R > r and R > 3

# 5. Choices and trap sums (coefficients of root 3).
area = F(9)
choices = [18, 27, 54, 81, 108]
assert [area * 6 / 3, area * 3, area * 6, area * 9, 2 * area * 6] == choices
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def walk(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-072':
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from walk(v)
    q = next(walk(json.loads(bank.read_text())))
    assert q['correct_index'] == 2 and [int(''.join(filter(str.isdigit, c.split('\\sqrt')[0]))) for c in q['choices']] == choices

# 6. Variant: nine equal edges add up to 36.
assert 36 / 9 == 4 and close(0.5 * 4 * math.sqrt(16 - 4) * 4, 16 * R3)

# 7. Script shape.
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(k in lines for k in n['captions'])

# 8. 3D view for the brief: orthographic, turned AZ, seen from EL above. depth > 0 = towards the viewer.
AZ, EL = math.radians(20), math.radians(20)


def view(p):
    x, y, z = p
    u, v = x * math.cos(AZ) - y * math.sin(AZ), x * math.sin(AZ) + y * math.cos(AZ)
    return u, z * math.cos(EL) + v * math.sin(EL), z * math.sin(EL) - v * math.cos(EL)


if __name__ == '__main__':
    bot, top, edges = prism(6)
    names = dict(zip(bot + top, ['P', 'Q', 'R', "P'", "Q'", "R'"]))
    for p in bot + top:
        print(names[p], '(%.3f, %.3f)' % view(p)[:2])
    for p, q in edges:
        m = view([(a + b) / 2 for a, b in zip(p, q)])
        # share of the edge in front of the ball (or outside its outline)
        vis = 0
        for k in range(1001):
            u, v, d = view([a + (b - a) * k / 1000 for a, b in zip(p, q)])
            vis += u * u + v * v >= 12 - 1e-9 or d > 0
        print(names[p] + names[q], 'touch (%.3f, %.3f) %s' % (m[0], m[1], 'front' if m[2] > 0 else 'back'), 'visible %.2f' % (vis / 1001))
    print(len(lines), 'lines, all checks pass')
