"""Verify 2026-11-29-square-wedged-triangle (amc_practice_amc8_geometry_template:c1-541)."""
import json, math, subprocess
r = math.sqrt(3)
close = lambda a, b: abs(a - b) < 1e-9

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
    "amc_practice_amc8_geometry_template:c1-541"], capture_output=True, text=True).stdout)
choices = {"A": 4*r-6, "B": 6*r-9, "C": 3*r-3, "D": 6-2*r, "E": 12*r-18}
assert q["correct_index"] == 4

# --- brute force: equilateral triangle side 6, base on x-axis from 0 to 6; find the square by bisection
def inscribed(base, H):
    """square on the base of an isosceles triangle (base, height H): bisection on s so top corners touch the sides"""
    lo, hi = 0.0, base
    for _ in range(200):
        s = (lo+hi)/2
        y = s; x_left_side = (base/2) * (y / H)   # left side's x at height y
        width_at_y = base - 2*x_left_side
        if width_at_y > s: lo = s
        else: hi = s
    return s
s = inscribed(6, 3*r)
best = min(choices, key=lambda k: abs(choices[k]-s))
assert best == "E" and close(s, choices["E"]), (s, best)
print("answer", s, "= choice E")

# --- solution 1 lines (as spoken)
assert 6**2 - 3**2 == 27 and close(math.sqrt(27), 3*r)              # height^2 = 36 - 9 = 27, root 27 = 3 root 3
assert close(r/2*6, 3*r)                                             # side six -> height root3/2 * 6
# small top triangle: top edge length s, apex height above it 3r - s; equilateral height (r/2)s
assert close(3*r - s, r/2*s)
assert close(s + r/2*s, 3*r)                                         # s + (r/2)s = 3r
assert close((2+r)*s, 6*r)                                           # double: (2+r)s = 6r
assert close(6*r/(2+r), s)
assert close((2+r)*(2-r), 4-3) and 4-3 == 1
assert close(6*r*2, 12*r) and close(6*r*r, 18)
assert 12*r < 21 and 12*r > 20 and s < 3                             # "a bit under twenty-one", "just under three"

# --- solution 2: along the base
gap = s/r                                                            # short leg = long leg / root3
assert close(r*gap, s)
assert close(s + 2*gap, 6)
assert close(6*r, r*s + 2*s)                                         # times root3: same equation
# corner triangle angles: base angle 60, square's side vertical -> 30-60-90
assert close(math.degrees(math.atan2(s, gap)), 60)

# --- traps, as spoken
# B: exactly half; = using side three
assert close(choices["B"], s/2)
s3 = inscribed(3, 3*r/2); assert close(s3, choices["B"])
# C: s + root3 s = 6 (gap taken as (root3/2)s)
assert close(6/(1+r), choices["C"]); assert close(choices["C"] + 2*(r/2)*choices["C"], 6)
assert not close(r/2, 1/r)
# D: guess square 3 tall -> each gap 3/root3 = root3 -> 6 - 2 root3, which is less than 3 (guess doesn't check)
assert close(3/r, r) and close(6 - 2*(3/r), choices["D"]) and choices["D"] < 3
# A: one third; root3 = distance from center to base (inradius) used as the whole height
assert close(choices["A"], s/3)
inradius = 6/(2*r); assert close(inradius, r)
assert close(r/(1+r/2), choices["A"])
# every wrong choice is distinct from the answer
assert all(not close(v, s) for k, v in choices.items() if k != "E")

# --- variant: equilateral triangle with height 6
H = 6; side = 2*H/r
sv = inscribed(side, H)
assert close(sv + r/2*sv, 6) and close((2+r)*sv, 12) and close(12*(2-r), sv)
assert close(sv, 24 - 12*r)
print("variant", sv, "= 24 - 12 root3")

# --- off-scale pre-pause figure: base 600 px, drawn height 460 px (true 519.6)
b, Hd = 600.0, 460.0
sd = inscribed(b, Hd); assert close(sd, b*Hd/(b+Hd))
meas = sd / b * 6                                                    # ruler: the labelled base "6"
near = min(choices, key=lambda k: abs(choices[k]-meas))
assert near != "E", (meas, near)
print(f"drawn square {sd:.1f}px, measured vs base {meas:.3f} -> nearest {near}")
# unlabelled slanted side if someone assumes it is 6 too
slant = math.hypot(b/2, Hd); meas2 = sd/slant*6
near2 = min(choices, key=lambda k: abs(choices[k]-meas2))
print(f"vs slanted side {meas2:.3f} -> nearest {near2} (unlabelled)")
print("base angle drawn", round(math.degrees(math.atan2(Hd, b/2)), 1))
# true-scale post-pause figure
print("true scale: height", round(300*r, 1), "square", round(inscribed(600, 300*r), 1))
print("all checks pass")
