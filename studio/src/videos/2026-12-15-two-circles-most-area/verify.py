"""verify.py — amc_practice_amc10_geometry_template:c2-064 (answer (29-16√3)π, index 2; variant 17π)."""
from math import sqrt, pi, hypot, isclose

R3 = sqrt(3)
W, H = 3, 2                       # AB = 3 (bottom), BC = 2 (right side); A at origin
choices = [(29 - 16*R3)*pi/2, (37 - 20*R3)*pi/2, (29 - 16*R3)*pi, (53 - 28*R3)*pi/2, (37 - 20*R3)*pi]
CORRECT = 2

def touching(x, y, w=W, h=H):
    """circle at A: center (x,x); circle at C: center (w-y, h-y); tangent externally?"""
    return isclose(hypot((w - y) - x, (h - y) - x), x + y, abs_tol=1e-9)

def fits(x, y, w=W, h=H):
    return 0 < x and 0 < y and 2*x <= min(w, h) + 1e-12 and 2*y <= min(w, h) + 1e-12

# --- brute force: scan x, solve y numerically (bisection) for tangency, keep valid configs
def solve_y(x, w=W, h=H):
    f = lambda y: hypot((w - y) - x, (h - y) - x) - (x + y)
    lo, hi = 1e-12, min(w, h)/2
    if f(lo) * f(hi) > 0: return None
    for _ in range(200):
        mid = (lo + hi)/2
        if f(lo)*f(mid) <= 0: hi = mid
        else: lo = mid
    return (lo + hi)/2

best = (0, None)
worst = (1e9, None)
N = 200000
for i in range(1, N + 1):
    x = i / N * 1.0               # radius ≤ 1 (height 2)
    y = solve_y(x)
    if y is None or not fits(x, y): continue
    a = pi*(x*x + y*y)
    best = max(best, (a, (x, y)))
    worst = min(worst, (a, (x, y)))
print("brute max", best, "min", worst)
assert isclose(best[0], choices[CORRECT], rel_tol=1e-6)
assert min(range(5), key=lambda i: abs(choices[i] - best[0])) == CORRECT

# --- the algebra as spoken
# gaps: across 3-k, up 2-k; (3-k)^2+(2-k)^2 = k^2  ->  k^2 - 10k + 13 = 0  -> (k-5)^2 = 12
for k in (5 - 2*R3, 5 + 2*R3):
    assert isclose(k*k - 10*k + 13, 0, abs_tol=1e-9)
    assert isclose((3-k)**2 + (2-k)**2, k*k, abs_tol=1e-9)
    assert isclose((k - 5)**2, 12)
# in-between row: 9 - 6k + k^2 + 4 - 4k + k^2 = k^2
k = 5 - 2*R3
assert isclose(9 - 6*k + k*k + 4 - 4*k + k*k, k*k)
assert 5 + 2*R3 > 8 and k <= 2           # "more than eight", k at most two
assert isclose(k, best[1][0] + best[1][1], rel_tol=1e-6)  # sum locked
# easy-sum test (sum ten)
assert 5**2 + 5**2 == 50 and 7**2 + 3**2 == 58 and 9**2 + 1**2 == 82
# width alone would allow 3/2; height gives 1
assert W/2 == 1.5 and H/2 == 1
small = k - 1
assert isclose(small, 4 - 2*R3) and 0.5 < small < 1          # "a bit more than one over two", fits
assert touching(1, small) and fits(1, small)
assert isclose(small**2, 16 - 16*R3 + 12) and isclose(small**2, 28 - 16*R3)
assert isclose(pi*(1 + small**2), (29 - 16*R3)*pi)
# solution 2: x^2+y^2 = k^2 - 2xy
assert isclose(k*k, 37 - 20*R3)
assert isclose(2*1*small, 8 - 4*R3)
assert isclose(k*k - 2*small, 29 - 16*R3)

# --- traps
eq = k/2
assert fits(eq, eq) and touching(eq, eq)
assert isclose(2*pi*eq*eq, choices[1])                 # equal circles
assert isclose(worst[0], choices[1], rel_tol=1e-6)     # ... is the SMALLEST total
assert isclose(pi*(1.5**2 + (k - 1.5)**2), choices[3]) # radius 3/2: 3 wide > 2 tall, pokes out
assert not fits(1.5, k - 1.5)
assert isclose(pi*k*k, choices[4]) and k > 1           # all of k to one circle: radius > 1, can't fit
assert choices[3] > W*H and choices[4] > W*H           # both bigger than the rectangle's area, six
assert isclose(choices[0], choices[2]/2)               # half our answer
assert isclose((pi*1 + pi*small**2)/2, choices[0])     # averaging the two areas
print("choices ≈", [round(c, 3) for c in choices])

# --- figure before the pause: rectangle to scale, circles at a mid configuration (hook sweep x in [0.70, 0.88])
for xf in [0.70 + j*0.01 for j in range(19)]:
    yf = k - xf
    assert touching(xf, yf) and fits(xf, yf)
    a = pi*(xf*xf + yf*yf)
    nearest = min(range(5), key=lambda i: abs(choices[i] - a))
    assert nearest != CORRECT, (xf, a)
xf = 0.85
print("drawn config x=0.85, y=%.3f, area %.3f, nearest choice index %d" % (k - xf, pi*(xf*xf + (k-xf)**2),
      min(range(5), key=lambda i: abs(choices[i] - pi*(xf*xf + (k-xf)**2)))))

# --- variant: AB = 8, BC = 9 -> answer 17π
VW, VH = 8, 9
assert all(isclose((VW-t)**2 + (VH-t)**2, t*t) for t in (5, 29))
assert all(t*t - 34*t + 145 == 0 for t in (5, 29)) and (VW-5)**2 + (VH-5)**2 == 25
vbest = 0
for i in range(1, N + 1):
    x = i / N * min(VW, VH)/2
    y = solve_y(x, VW, VH)
    if y is None or not fits(x, y, VW, VH): continue
    vbest = max(vbest, pi*(x*x + y*y))
assert isclose(vbest, 17*pi, rel_tol=1e-6)
assert touching(4, 1, VW, VH) and fits(4, 1, VW, VH) and 4**2 + 1**2 == 17
assert 29 > 8                                           # k ≤ 8 (both radii ≤ 4)
print("variant max", vbest / pi, "π")
print("ALL OK")
