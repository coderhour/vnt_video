"""Verify c1-626 (two 20-ft lamps 30 ft apart, Ava 5 ft, 10 ft from one post) + every spoken number."""
from fractions import Fraction as F

choices = [5, 8, 10, 12, 15]
correct_index = 2

def shadow(H, h, d):
    """Shadow length cast by a lamp of height H on a person of height h standing d from its base.
    Similar triangles: x/(d+x) = h/H  ->  x = h*d/(H-h)."""
    x = F(h * d, H - h)
    assert x / (d + x) == F(h, H)
    return x

def shadow_coord(H, h, d):
    """Independent check: intersect the ray from lamp top (0,H) through head (d,h) with the ground."""
    # line: y = H + (h-H)/d * X ; y=0 -> X = H*d/(H-h)
    X = F(H * d, H - h)
    return X - d

H, h, gap, dl = 20, 5, 30, 10
dr = gap - dl
xl, yr = shadow(H, h, dl), shadow(H, h, dr)
assert xl == shadow_coord(H, h, dl) and yr == shadow_coord(H, h, dr)
assert xl == F(10, 3) and yr == F(20, 3)          # "ten over three", "twenty over three"
assert xl == 3 + F(1, 3)                          # "three and one third"
total = xl + yr
assert total == F(30, 3) == 10                    # "thirty over three" ... "Ten feet"
assert choices[correct_index] == total
# spoken algebra: x/(10+x) = 5/20 = 1/4 ; 4x = 10 + x ; 3x = 10
assert F(5, 20) == F(1, 4) and 4 * xl == 10 + xl and 3 * xl == 10
assert 4 * yr == 20 + yr and 3 * yr == 20
# shadow tips stay on the ground between/around posts (no weirdness): left shadow tip at 40/3, right tip at 10/3
assert dl + xl == F(40, 3) and dl - yr == F(10, 3)

# Solution 2: lamp above head = 15; 5 is one third of 15; each shadow = distance/3
assert H - h == 15 and F(h, H - h) == F(1, 3)
assert xl == F(dl, 3) and yr == F(dr, 3) and F(gap, 3) == 10
# "move Ava anywhere between the posts, the total stays ten"
for k in range(1, 300):
    d = F(k, 10)
    assert shadow(H, h, d) + shadow(H, h, gap - d) == 10

# Traps
assert h == 5 == choices[0]                       # A: Ava's height as total (bank note)
assert H - h == 15 == choices[4]                  # E: lamp minus Ava (bank note); 15 = lamp above her head
# B (8) and D (12): each shadow is exactly one third of its distance, so the sum is exactly one third of 30
for wrong in (8, 12):
    assert wrong != total and wrong != F(gap, 3)

# Variant: lamps 24 and 16 tall, 25 apart, Ben 4 ft, 10 ft from the taller post.
vH1, vH2, vh, vgap, vd1 = 24, 16, 4, 25, 10
vd2 = vgap - vd1
assert vd2 == 15
assert vH1 - vh == 20 and F(vh, vH1 - vh) == F(1, 5)      # "twenty-four minus four leaves twenty", "four over twenty is one over five"
assert vH2 - vh == 12 and F(vh, vH2 - vh) == F(1, 3)      # "sixteen minus four leaves twelve", "four over twelve is one over three"
v1, v2 = shadow(vH1, vh, vd1), shadow(vH2, vh, vd2)
assert v1 == shadow_coord(vH1, vh, vd1) == 2 and v2 == shadow_coord(vH2, vh, vd2) == 5   # "one fifth of ten: two", "one third of fifteen: five"
vtotal = v1 + v2
assert vtotal == 7 and vtotal not in choices                # "Seven feet!" (not a choice of the main question)
# a single-ratio shortcut would fail here (the lamps differ) -> teaches "each lamp its own ratio"
assert F(vgap, 3) != vtotal and F(vgap, 5) != vtotal

# Off-scale pre-pause figure (px): posts 900 apart, Ava 330 from the left post, posts 620 tall, Ava 100 tall.
P_gap, P_dl, P_H, P_h = 900, 330, 620, 100
P_dr = P_gap - P_dl
px_total = shadow(P_H, P_h, P_dl) + shadow(P_H, P_h, P_dr)
rulers = {"30 ft gap": (P_gap, 30), "10 ft": (P_dl, 10), "20 ft": (P_dr, 20), "20 ft post": (P_H, 20), "5 ft Ava": (P_h, 5)}
for name, (px, ft) in rulers.items():
    measured = px_total / px * ft
    nearest = min(choices, key=lambda c: (abs(c - measured), c))
    print(f"ruler {name}: drawn total reads {float(measured):.2f} ft -> nearest choice {nearest}")
    assert nearest != total, name
    # no tie with the answer either
    assert abs(measured - total) > min(abs(c - measured) for c in choices if c != total)
# Also each drawn shadow must not look like 10 next to the "10" label, and the "10" and "20" spans not 1:2 exact
assert F(P_dl, P_dr) != F(1, 2)

print("left shadow", xl, "right shadow", yr, "total", total, "-> choice C")
print("variant shadows", v1, v2, "total", vtotal)
print("all checks pass")
