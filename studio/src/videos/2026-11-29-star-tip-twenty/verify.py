"""verify.py for 2026-11-29-star-tip-twenty (amc_practice_amc8_mixed_template:c1-676).

Star {n/k}: n evenly spaced points, join each point to the k-th after it. Brute force with real coordinates.
"""
import math, json, subprocess
from fractions import Fraction as F

def pts(n):
    return [(math.cos(2*math.pi*i/n), math.sin(2*math.pi*i/n)) for i in range(n)]

def tip_angle(n, k):
    """Measured angle at point 0 between chords to point k and point -k (coordinates)."""
    p = pts(n); a, b, c = p[0], p[k % n], p[(-k) % n]
    v1 = (b[0]-a[0], b[1]-a[1]); v2 = (c[0]-a[0], c[1]-a[1])
    cos = (v1[0]*v2[0]+v1[1]*v2[1]) / (math.hypot(*v1)*math.hypot(*v2))
    return math.degrees(math.acos(max(-1, min(1, cos))))

def one_path(n, k):
    """Follow the path from 0; True if it visits every point before closing."""
    seen, x = set(), 0
    while x not in seen:
        seen.add(x); x = (x + k) % n
    return len(seen) == n

def stars(n):
    """All real stars (2 <= k < n/2) that are one unbroken path, with their tip angle."""
    return {k: round(tip_angle(n, k), 6) for k in range(2, (n + 1)//2) if 2*k < n and one_path(n, k)}

def fewest(angle, limit=400):
    for n in range(3, limit):
        for k, a in stars(n).items():
            if abs(a - angle) < 1e-6:
                return n, k

# formula check: tip = 180(n-2k)/n = half the far arc
for n in range(5, 60):
    for k in range(2, (n+1)//2):
        if 2*k < n:
            assert abs(tip_angle(n, k) - 180*(n-2*k)/n) < 1e-9

# --- the bank question
q = json.loads(subprocess.check_output(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                                        "amc_practice_amc8_mixed_template:c1-676"]))
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [9, 12, 18, 20, 36]
n, k = fewest(20)
assert (n, k) == (9, 4) and choices[q["correct_index"]] == 9
# every (n,k), one path or not, with a 20 degree tip, n < 400: n = 9m, k = 4m, path only when m = 1
all20 = [(n, k) for n in range(3, 400) for k in range(2, (n+1)//2) if 2*k < n and abs(tip_angle(n, k) - 20) < 1e-6]
assert all20 == [(9*m, 4*m) for m in range(1, len(all20)+1)]
assert [one_path(n, k) for n, k in all20] == [True] + [False]*(len(all20)-1)
print("20 degree tips:", all20[:4], "... only (9,4) is one path")

# narration numbers
assert 2*20 == 40 and F(40, 360) == F(1, 9)                 # far arc forty degrees = one ninth of the circle
assert 360/9 == 40                                          # each step on nine points is forty degrees
assert 9 - 2*4 == 1                                         # nine points: gap of one step between the two ends
assert 180 - 20 == 160                                      # turn at each tip
assert 9*160 == 1440 == 4*360                               # nine tips * 160 = four full turns
assert all((160*n) % 360 != 0 or (4*n == 9*(160*n//360)) for n in range(1, 100))
assert [n for n in range(1, 40) if (160*n) % 360 == 0] == [9, 18, 27, 36]   # n must be a multiple of nine
# pentagram example (k = 2) in the question scene: 5 points, tip 36 (not shown as a number)
assert stars(5) == {2: 36.0}
# star tip of the pentagram shown in try / turning example: pencil turns twice around for 5/2
assert 5*(180-36) == 2*360

# traps
# 18: k = 8 gives a 20 degree tip, but jumps of eight land only on even points: nine of them, then it closes
assert abs(tip_angle(18, 8) - 20) < 1e-9 and not one_path(18, 8)
seen = {(8*i) % 18 for i in range(18)}; assert seen == set(range(0, 18, 2)) and len(seen) == 9
assert 360 / 20 == 18                                       # trap story: "three sixty over twenty is eighteen"
# 36: k = 16 gives 20 degrees, lands on every fourth point: nine points, four separate stars
assert abs(tip_angle(36, 16) - 20) < 1e-9 and not one_path(36, 16)
seen = {(16*i) % 36 for i in range(36)}; assert seen == set(range(0, 36, 4)) and len(seen) == 9 and 36 // 9 == 4
assert 2*18 == 36                                           # trap story: doubling eighteen
# 12: only one-path star is k = 5, tips of thirty degrees
assert stars(12) == {5: 30.0}
# 20: one-path stars k = 3, 7, 9 with tips 126, 54, 18
assert stars(20) == {3: 126.0, 7: 54.0, 9: 18.0}

# --- variant: tip angle twelve degrees
n, k = fewest(12)
assert (n, k) == (15, 7)
assert 2*12 == 24 and F(24, 360) == F(1, 15) and 15 - 2*7 == 1 and 360/15 == 24
assert 180 - 12 == 168 and 15*168 == 7*360
assert abs(tip_angle(15, 7) - 12) < 1e-9 and one_path(15, 7)
print("variant 12 degrees:", (n, k))

# figure checks: example pentagram (5) and the intro tip.
# Off-scale: no star with a point count drawn before the pause except the 5-point example (not a choice).
print("all checks pass")

# sol2 pentagram check as spoken: tips of 36 -> turns of 144, five of them = 720 = two laps
assert 180 - 36 == 144 and 5*144 == 720 == 2*360 and stars(5) == {2: 36.0}
# "No count below nine" makes whole turns with 160 each
assert all((n*160) % 360 for n in range(1, 9))
print("sol2 checks pass")

# spoken jump order on nine points, step four
assert [(4*i) % 9 for i in range(10)] == [0, 4, 8, 3, 7, 2, 6, 1, 5, 0]
# 20 trap as spoken: NO step (one path or not) on 20 points gives 20 degrees; closest is step 9 with 18
t20 = {k: tip_angle(20, k) for k in range(2, 10)}
assert all(abs(a - 20) > 1e-6 for a in t20.values())
assert min(t20, key=lambda k: abs(t20[k] - 20)) == 9 and abs(t20[9] - 18) < 1e-9
# variant: jumps of seven on fifteen visit all fifteen
assert len({(7*i) % 15 for i in range(15)}) == 15
print("extra checks pass")
