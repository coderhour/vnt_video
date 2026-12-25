"""Verify 2026-12-24-decagon-diagonal-angle (amc_practice_amc8_mixed_template:c1-678).
Regular 10-gon A..J, diagonals AD and BG cross at P: angle APB = 72 = choice C (index 2).
Variant: regular 9-gon A..I, diagonals AD and BH -> 100."""
import json, math
bank = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json'))
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-678': return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(bank)
CHOICES = [int(c.strip('\\()')) for c in q['choices']]
assert CHOICES == [54, 60, 72, 90, 108] and q['correct_index'] == 2

def poly(n): return [(math.cos(2*math.pi*k/n), math.sin(2*math.pi*k/n)) for k in range(n)]
def ang(at, p, q):
    a, b = [(z[0]-at[0], z[1]-at[1]) for z in (p, q)]
    return math.degrees(math.acos(max(-1, min(1, (a[0]*b[0]+a[1]*b[1])/math.hypot(*a)/math.hypot(*b)))))
def cross(a, b, c, d):
    r, s = (b[0]-a[0], b[1]-a[1]), (d[0]-c[0], d[1]-c[1])
    k = r[0]*s[1]-r[1]*s[0]
    t = ((c[0]-a[0])*s[1]-(c[1]-a[1])*s[0])/k; u = ((c[0]-a[0])*r[1]-(c[1]-a[1])*r[0])/k
    assert 0 < t < 1 and 0 < u < 1
    return (a[0]+t*r[0], a[1]+t*r[1])
eq = lambda a, b: abs(a-b) < 1e-6

V = poly(10); A, B, C, D, E, F, G, H, I, J = V; O = (0, 0)
P = cross(A, D, B, G); apb = ang(P, A, B)
assert eq(apb, 72) and eq(apb, CHOICES[q['correct_index']])
# solution 1: center
assert 360/10 == 36 and (6-1) == 5 and (1-6) % 10 == 5 and 5*36 == 180 and eq(ang(O, B, G), 180)
assert eq(math.dist(O, P)+math.dist(P, B), 1)                    # P lies between O and B
assert eq(ang(O, A, P), 36) and eq(ang(O, A, D), 3*36) and 3*36 == 108
assert eq(ang(A, O, D), 36) and (180-108)/2 == 36 and eq(ang(A, O, P), 36)
assert eq(ang(P, A, O)+36+36, 180) and eq(ang(P, A, O)+apb, 180) and 36+36 == 72
# solution 2: 18 per side
assert eq(ang(A, O, B), 72) and (180-36)/2 == 72 and eq(ang(A, B, J), 144) and 2*72 == 144
assert all(eq(ang(A, V[k], V[k+1]), 18) for k in range(1, 9)) and len(range(1, 9)) == 8 and 144/8 == 18 == 36/2
assert eq(ang(D, A, B), 18) and eq(ang(B, D, G), 54) and (6-3) == 3 and 3*18 == 54
assert eq(ang(P, B, D)+apb, 180) and 18+54 == 72 == 4*18         # APB is the outside angle of BPD
# traps
assert CHOICES[0] == round(ang(B, D, G))
assert CHOICES[1] == 180/3 and eq(ang(B, A, P), 72) and eq(ang(A, B, P), 36)   # ABP is not equilateral
assert CHOICES[3] == 90 and not eq(apb, 90)
assert CHOICES[4] == round(ang(P, B, D)) == 180-72
# figure = bank SVG (same shape): vertices A, B, D, G
s = [(100.3,216.6), (159.7,216.6), (226.0,125.3), (100.3,34.0)]
Ps = cross(s[0], s[2], s[1], s[3]); assert abs(ang(Ps, s[0], s[1])-72) < .3
# coordinates used in brief.md
bv = lambda n, k, r=310: (480+r*math.cos(math.radians(90+180/n-360/n*k)), 470+r*math.sin(math.radians(90+180/n-360/n*k)))
for n, (x, y) in ((10, (3, 6)), (9, (3, 7))):
    w = [bv(n, k) for k in range(n)]; p = cross(w[0], w[x], w[1], w[y])
    print(n, 'vertices', [(chr(65+k), round(a, 1), round(b, 1)) for k, (a, b) in enumerate(w)], 'P', [round(z, 1) for z in p], 'APB', round(ang(p, w[0], w[1]), 3))
# variant: 9-gon, AD and BH
W = poly(9); Q = cross(W[0], W[3], W[1], W[7])
assert 360/9 == 40 and eq(ang(W[3], W[0], W[1]), 20) and (7-3) == 4 and eq(ang(W[1], W[3], W[7]), 4*20)
assert eq(ang(Q, W[0], W[1]), 100) and 20+80 == 100
assert eq(ang(Q, W[1], W[3])+100, 180)
print('all checks pass')
