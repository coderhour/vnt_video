"""Verify 2026-11-18-robot-turns-north (amc_practice_amc8_geometry_template:c1-178).

Robot faces north; turn k is 12k degrees to the right. First n with the robot facing north again
(the heading is only checked where it stops after each turn)."""
CHOICES = [5, 9, 14, 15, 30]
CORRECT_INDEX = 3


def heading(step, n):
    """Heading (degrees right of north, 0..359) after n turns of step, 2*step, 3*step, ..."""
    return sum(step * k for k in range(1, n + 1)) % 360


def first_north(step):
    n = 1
    while heading(step, n) != 0:
        n += 1
    return n


def tri(n):
    return n * (n + 1) // 2


# --- answer (brute force) ---
ans = first_north(12)
assert ans == 15 and CHOICES.index(ans) == CORRECT_INDEX, ans
print("answer:", ans, "choice", "ABCDE"[CORRECT_INDEX])

# --- Solution 1: running sums 1+2+...+n, need a multiple of 30 (360 = 12 x 30) ---
sums = [tri(n) for n in range(1, 16)]
assert sums == [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91, 105, 120], sums
assert 360 == 12 * 30
assert [s for s in sums if s % 30 == 0] == [120]        # first multiple of 30 is the 15th sum
assert not any(s in (30, 60, 90) for s in sums)          # 30, 60, 90 never show up
assert 120 == 30 * 4 and 12 * 120 == 1440 and 1440 == 4 * 360
print("sol1: sums", sums, "-> 120 at n=15, 1440 deg = 4 full turns")

# --- Solution 2: total = 6 n (n+1); need 60 | n(n+1); 60 = 4*3*5 ---
for n in range(1, 200):
    assert 12 * tri(n) == 6 * n * (n + 1)
    assert 2 * tri(n) == n * (n + 1)                      # forwards + backwards: n columns of n+1
    assert (heading(12, n) == 0) == (n * (n + 1) % 60 == 0)
    m = n * (n + 1)
    assert (m % 60 == 0) == (m % 4 == 0 and m % 3 == 0 and m % 5 == 0)
    # one of n, n+1 is odd, so 4 | n(n+1) iff 4 divides n or n+1
    assert (m % 4 == 0) == (n % 4 == 0 or (n + 1) % 4 == 0)
five = [n for n in range(1, 16) if n % 5 == 0 or (n + 1) % 5 == 0]
assert five == [4, 5, 9, 10, 14, 15], five
four = [n for n in five if n % 4 == 0 or (n + 1) % 4 == 0]
assert four == [4, 15], four
assert 4 * 5 == 20 and 20 % 3 != 0
assert 15 * 16 == 240 and 240 == 60 * 4
print("sol2: five-candidates", five, "with a 4:", four, "-> 4x5=20 has no 3, 15x16=240 = 60x4")

# --- Traps ---
# A 5, B 9, C 14: the robot faces due SOUTH (half turns)
south = {5: (15, 180), 9: (45, 540), 14: (105, 1260)}
for n, (s, deg) in south.items():
    assert tri(n) == s and 12 * s == deg and deg % 360 == 180 and heading(12, n) == 180
assert 180 / 360 == 0.5 and 540 / 360 == 1.5 and 1260 / 360 == 3.5
# the south stops up to 15 turns are exactly 5, 9, 14
assert [n for n in range(1, 16) if heading(12, n) == 180] == [5, 9, 14]
# south <=> sum is a multiple of 15 but not of 30
for n in range(1, 500):
    assert (heading(12, n) == 180) == (tri(n) % 15 == 0 and tri(n) % 30 != 0)
# A is also the FIRST half turn
assert min(n for n in range(1, 50) if heading(12, n) == 180) == 5
# E 30: if every turn were 12 degrees, 360 / 12 = 30
assert 360 // 12 == 30 and min(n for n in range(1, 100) if (12 * n) % 360 == 0) == 30
assert ans < 30
print("traps: 5, 9, 14 face south (180, 540, 1260 deg); 30 = 360/12 if turns didn't grow")

# --- Variant: turns 10, 20, 30, ... ---
v = first_north(10)
assert v == 8, v
assert 360 == 10 * 36
vs = [tri(n) for n in range(1, 9)]
assert vs == [1, 3, 6, 10, 15, 21, 28, 36], vs
assert [s for s in vs if s % 36 == 0] == [36]
assert 10 * 36 == 360
print("variant (10 deg steps):", v, "turns; sums", vs)
print("all checks pass")
