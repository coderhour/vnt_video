"""Verify amc_practice_amc10_mixed_template:c1-720 (circles stacked in the V of y = 2|x|).

Run: python3 verify.py   (asserts everything the narration says)
"""
from math import sqrt, isclose, atan2, degrees

S5 = sqrt(5)


def dist_to_line(px, py, a, b, c):
    """distance from (px, py) to the line a x + b y + c = 0"""
    return abs(a * px + b * py + c) / sqrt(a * a + b * b)


def bisect(f, lo, hi, n=200):
    flo = f(lo)
    for _ in range(n):
        mid = (lo + hi) / 2
        if (f(mid) > 0) == (flo > 0):
            lo, flo = mid, f(mid)
        else:
            hi = mid
    return (lo + hi) / 2


# ---------- brute force (no formula): find each circle numerically ----------
def center_height_for_radius(r, slope):
    # center (0, c) above the corner, tangent to y = slope*x  <=>  dist = r
    return bisect(lambda c: dist_to_line(0, c, slope, -1, 0) - r, 0, 1e4)


def next_radius(r, slope):
    c = center_height_for_radius(r, slope)
    # next circle (radius R > r) touches this one from above: its center - c = R + r
    return bisect(lambda R: center_height_for_radius(R, slope) - c - (R + r), r, 1e4)


def stack(r0, slope, n):
    rs = [r0]
    for _ in range(n - 1):
        rs.append(next_radius(rs[-1], slope))
    return rs


rs = stack(1.0, 2.0, 3)
k = (3 + S5) / 2
top = (7 + 3 * S5) / 2
assert isclose(rs[1], k, rel_tol=1e-9), rs
assert isclose(rs[2], top, rel_tol=1e-9), rs
choices = [(3 + S5) / 2, 3 + S5, (7 + 3 * S5) / 2, 5 + 2 * S5, 9 + 4 * S5]
assert min(range(5), key=lambda i: abs(choices[i] - rs[2])) == 2  # bank correct_index 2 (choice C)
print("radii (brute force):", [round(r, 4) for r in rs], " -> choice C")

# ---------- solution 1: similar triangles ----------
# slope triangle O(0,0), Q(0,2), P(1,2): legs 1 (across) and 2 (up), slanted side root 5
assert isclose(sqrt(1 + 4), S5)
# corner angle between the y-axis and the line: facing side 1, longest side root 5
ang = atan2(1, 2)
for r in [1, k, top, 0.37]:
    c = center_height_for_radius(r, 2)
    assert isclose(c, S5 * r, rel_tol=1e-9)             # center = root5 * r above the corner
    # touch point T, radius CT is perpendicular to the line, triangle O T C has the same corner angle
    T = (2 * r / S5, 4 * r / S5)
    assert isclose(T[1], 2 * T[0])                        # T is on y = 2x
    assert isclose(sqrt(T[0] ** 2 + (T[1] - c) ** 2), r)  # CT = r
    assert isclose((T[0]) * 1 + (T[1] - c) * 2, 0, abs_tol=1e-12)  # CT perpendicular to direction (1,2)
    assert isclose(sqrt(T[0] ** 2 + T[1] ** 2) / c, 2 / S5)  # OT/OC = OQ/OP (same shape)
print("corner angle (deg):", round(degrees(ang), 2), "(not a nice angle: no accidental symmetry)")
print("bottom touch point T =", tuple(round(v, 3) for v in (2 / S5, 4 / S5)))

# middle radius m: root5 m - root5 = m + 1
m = (S5 + 1) / (S5 - 1)
assert isclose(S5 * m - S5, m + 1)
assert isclose(m, (S5 + 1) ** 2 / (5 - 1))
assert isclose((S5 + 1) ** 2, 6 + 2 * S5)
assert isclose((6 + 2 * S5) / 4, k)
assert 2.5 < k < 2.7  # "a bit over two and a half"
# zoom from the corner by k: lines map to themselves (slope kept), circle i -> circle i+1
for r in [1, k]:
    assert isclose(next_radius(r, 2), k * r, rel_tol=1e-9)
assert isclose(k * k, (9 + 6 * S5 + 5) / 4)
assert isclose((14 + 6 * S5) / 4, top)
print("middle", round(k, 4), " top", round(top, 4))

# ---------- solution 2: lowest / highest points on the y-axis ----------
for r in [1, k, top]:
    low, high = (S5 - 1) * r, (S5 + 1) * r
    c = S5 * r
    assert isclose(low, c - r) and isclose(high, c + r)
# touching circles with centers on the y-axis touch ON the y-axis: top of one = bottom of next
for a, b in [(1, k), (k, top)]:
    assert isclose((S5 + 1) * a, (S5 - 1) * b)

# ---------- traps (every wrong choice) ----------
assert isclose(choices[0], k)               # A: the middle radius (one step early)
assert isclose(choices[1], 2 * k)           # B: double the middle radius (= its diameter)
assert isclose(choices[3], k + top)         # D: middle + top radius = distance between their centers
assert isclose(S5 * top - S5 * k, k + top)
assert isclose(choices[4], k ** 3)          # E: one zoom too many (a fourth circle)
assert isclose(stack(1.0, 2.0, 4)[3], 9 + 4 * S5, rel_tol=1e-9)
# center-height-as-2r mistake (not a choice, not narrated): 2(m-1) = m+1 -> m = 3, top 9
print("choices:", [round(c, 3) for c in choices])

# ---------- variant: y = (4/3)|x|, bottom radius 1, three circles ----------
vs = stack(1.0, 4 / 3, 3)
assert isclose(sqrt(9 + 16), 5)
for r in [1, 4, 16]:
    assert isclose(center_height_for_radius(r, 4 / 3), 5 * r / 3, rel_tol=1e-9)
    assert isclose(5 * r / 3 - r, 2 * r / 3) and isclose(5 * r / 3 + r, 8 * r / 3)
assert isclose(8 / 3 * 1, 2 / 3 * 4)        # top of bottom = bottom of middle -> factor 4
assert isclose(vs[1], 4, rel_tol=1e-9) and isclose(vs[2], 16, rel_tol=1e-9)
assert 4 * 3 == 12 and not isclose(vs[2], 12)  # trap: adding steps
print("variant radii:", [round(v, 6) for v in vs], " -> top 16")

# ---------- figure coordinates for the builder (maths coords, y up, corner at origin) ----------
for name, r in [("bottom", 1), ("middle", k), ("top", top)]:
    print(f"{name}: center (0, {S5 * r:.3f}) r {r:.3f}  low {(S5 - 1) * r:.3f} high {(S5 + 1) * r:.3f}  "
          f"touch R ({2 * r / S5:.3f}, {4 * r / S5:.3f})")
print("variant top circle: center (0, 26.667) r 16, top at 42.667; touch R (", 16 * 4 / 5, ",", 16 * 4 / 5 * 4 / 3, ")")
print("all checks passed")
