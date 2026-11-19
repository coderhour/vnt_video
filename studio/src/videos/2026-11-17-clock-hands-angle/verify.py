"""Verify c1-175 (clock hands, same angle at 7:m and 8:m) and the variant (5:m and 8:m)."""
from fractions import Fraction as F

CORRECT_INDEX = 3
CHOICES = [15, 30, 150, 165, 180]


def hands(h, m):
    """Degrees clockwise from 12: (hour hand, minute hand) at m minutes after h:00."""
    return (F(30 * h) + F(m) / 2) % 360, (6 * F(m)) % 360


def smaller(h, m):
    hr, mn = hands(h, m)
    d = abs(hr - mn) % 360
    return min(d, 360 - d)


def solve(h1, h2):
    """All m in [0, 30] with equal smaller angles. Exact: on each piece the angles are linear
    in m, so solve every sign combination and keep the ones that check."""
    sols = set()
    for k1 in range(-2, 3):
        for s1 in (1, -1):
            for k2 in range(-2, 3):
                for s2 in (1, -1):
                    # s1*(30h1 - 5.5m) + 360k1 = s2*(30h2 - 5.5m) + 360k2
                    a = F(-11, 2) * (s1 - s2)
                    b = s2 * 30 * h2 + 360 * k2 - s1 * 30 * h1 - 360 * k1
                    if a == 0:
                        continue
                    m = b / a
                    if 0 <= m <= 30 and smaller(h1, m) == smaller(h2, m):
                        sols.add(m)
    # also a dense brute-force scan to make sure nothing is missed
    for i in range(0, 30 * 11 * 100 + 1):
        m = F(i, 1100)
        if smaller(h1, m) == smaller(h2, m):
            sols.add(m)
    return sorted(sols)


# --- main question ---
sols = solve(7, 8)
assert sols == [F(90, 11)], sols
m = sols[0]
ang = smaller(7, m)
assert ang == 165 and smaller(8, m) == 165
assert CHOICES[CORRECT_INDEX] == ang
print("m =", m, "≈", float(m), "min; angle =", ang)

# Solution 1: mirror line
h7, mn = hands(7, m)
h8, _ = hands(8, m)
assert h8 - h7 == 30                      # hour hand moves 30 deg in an hour
mid_near = (h7 + h8) / 2                  # 225 + m/2
mid_far = (mid_near + 180) % 360          # 45 + m/2
assert mn == mid_far                      # minute hand on the far end
assert 225 <= mid_near <= 240   # near end between the 7 (210) and 8 (240)
assert 45 <= mid_far <= 60                # far end between the 1 (30) and 2 (60)
assert 180 - 15 == ang
# for any m in [0,30): near end in [225,240] (left half), far end in [45,60] (right half),
# minute hand 6m in [0,180] (right half)
for i in range(0, 301):
    mm = F(i, 10)
    near = 225 + mm / 2
    assert 180 < near < 360 and 0 <= 6 * mm <= 180
print("mirror line: hour hands", h7, h8, "near end", mid_near, "far end", mid_far, "minute", mn)

# Solution 2: equations
assert 210 + m / 2 - 6 * m == 210 - F(11, 2) * m          # 7 o'clock gap
assert 240 - F(11, 2) * m - (210 - F(11, 2) * m) == 30    # gaps differ by 30
assert (210 - F(11, 2) * m) + (240 - F(11, 2) * m) == 360   # measured two ways round, they add to 360
assert 450 - 11 * m == 360
assert 11 * m == 90
assert F(11, 2) * m == 45
assert 210 - 45 == 165 and 240 - 45 == 195 and 195 > 180 and 165 <= 180
assert 8 < m < 9
print("sol2: 11m = 90, m = 90/11, 5.5m = 45, gaps 165 and 195 -> 165")

# Traps
assert smaller(7, 0) == 150 and smaller(8, 0) == 120               # C: exactly 7:00 (and 8:00 is 120)
m_near = F(450, 11)                                               # minute hand on the near end
assert 6 * m_near == 225 + m_near / 2 and m_near > 30
assert smaller(7, m_near) == 15 and smaller(8, m_near) == 15       # A: near end, after half past (~7:41)
assert 40 < m_near < 41
assert h8 - h7 == 30                                              # B: gap between hour hands
assert 180 != ang                                                 # E: straight line, ignores the 15 offset
print("traps: 150 at 7:00 (8:00 gives 120); 15 needs m =", m_near, "≈", float(m_near))

# --- variant: 5:m and 8:m ---
vs = solve(5, 8)
assert vs == [F(30, 11)], vs
vm = vs[0]
va = smaller(5, vm)
assert va == 135 and smaller(8, vm) == 135
h5, vmn = hands(5, vm)
h8v, _ = hands(8, vm)
assert h8v - h5 == 90
near = (h5 + h8v) / 2
far = near - 180
assert 180 <= near <= 210 and 0 <= far <= 30 and vmn == far     # near end 6-7, far end 12-1
assert 180 - 45 == va
for i in range(0, 300):                                          # near end left half for all m<30
    mm = F(i, 10)
    assert 195 + mm / 2 < 210
assert va not in CHOICES
print("variant: m =", vm, "≈", float(vm), "angle =", va)
print("all checks pass")
