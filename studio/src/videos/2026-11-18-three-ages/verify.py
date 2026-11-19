"""Verify 2026-11-18-three-ages (amc_practice_amc8_mock_test_template:c2-843).

Pam, Quin and Rita's ages add up to 50. When Pam was Quin's current age, Rita was 4.
When Quin is Pam's current age, Rita will be 16. How old is Pam now?
Choices: 17, 20, 23, 26, 30; correct_index 2 (23).
"""
from fractions import Fraction as F

CHOICES = [17, 20, 23, 26, 30]
CORRECT_INDEX = 2


def brute(total, before, after):
    """All whole-number (P, Q, R) with the clues; ages at both moments must be >= 0."""
    out = []
    for P in range(total + 1):
        for Q in range(total + 1 - P):
            R = total - P - Q
            g = P - Q  # "when P was Q's age" = g years ago; "when Q is P's age" = g years ahead
            if g <= 0:  # P must reach Q's age in the past -> P older
                continue
            if R - g == before and R + g == after and Q - g >= 0:
                out.append((P, Q, R))
    return out


sols = brute(50, 4, 16)
print("brute force (P, Q, R):", sols)
assert sols == [(23, 17, 10)]
P, Q, R = sols[0]
assert CHOICES[CORRECT_INDEX] == P == 23

# Solution 1: timeline + bar model
gap_moments = 16 - 4                 # 12 = distance between the two moments = 2 gaps
rita = (4 + 16) // 2                 # 20 / 2 = 10, now is halfway
gap = rita - 4                       # 6
assert (4 + 16, rita, gap, gap_moments) == (20, 10, 6, 12) and 16 - rita == gap
share = 50 - rita                    # 40
quin = (share - gap) // 2            # 34 / 2 = 17
assert (share, share - gap, quin, quin + gap) == (40, 34, 17, 23)
# the illustrative example: "say Pam is 3 years older" -> 3 years ago Pam was Quin's age,
# in 3 years Quin is Pam's age (for any gap g, any Q)
for g in range(1, 10):
    for q in range(0, 30):
        p = q + g
        assert p - g == q and q + g == p
# check story: 6 years ago and 6 years ahead
assert P - gap == Q and R - gap == 4      # Pam 17 = Quin now, Rita 4
assert Q + gap == P and R + gap == 16     # Quin 23 = Pam now, Rita 16
assert P + Q + R == 50 and (23, 17, 10) == (P, Q, R)

# Solution 2: equations R - d = 4, R + d = 16, P + Q + R = 50, P - Q = d
assert (4 + 16) == 2 * 10 and 16 - 4 == 2 * 6       # add: 2R = 20; subtract: 2d = 12
assert 40 + 6 == 46 and 46 // 2 == 23               # 2P = 46
assert 40 - 6 == 34 and 34 // 2 == 17

# Traps (each story -> its choice value)
def pam_from_gap(g, share=40):
    return F(share + g, 2)

trap_D = pam_from_gap(16 - 4)        # gap taken as 12 -> (40 + 12) / 2 = 52 / 2
assert 40 + 12 == 52 and trap_D == 26 == CHOICES[3]
trap_E = pam_from_gap(4 + 16)        # gap taken as 20 -> (40 + 20) / 2 = 60 / 2
assert 40 + 20 == 60 and trap_E == 30 == CHOICES[4]
trap_B = F(40, 2)                    # split 40 evenly, no gap
assert trap_B == 20 == CHOICES[1]
trap_A = Q                           # Quin's age
assert trap_A == 17 == CHOICES[0]
# trap D, E, B ages break the clues
for p in (26, 30, 20):
    q = 40 - p
    g = p - q
    assert not (10 - g == 4 and 10 + g == 16)
# B: equal ages -> "when Pam was Quin's age" is now, Rita is 10, not 4
assert 20 - 20 == 0 and 10 - 0 == 10 != 4

# Variant: Ann, Ben, Cal add to 60; when Ann was Ben's age Cal was 2; when Ben is Ann's age Cal will be 22.
# How old is Ben?
vs = brute(60, 2, 22)
print("variant (Ann, Ben, Cal):", vs)
assert vs == [(29, 19, 12)]
cal = (2 + 22) // 2
vgap = cal - 2
assert (2 + 22, cal, vgap, 22 - cal) == (24, 12, 10, 10)
assert (60 - cal, 60 - cal - vgap, (60 - cal - vgap) // 2) == (48, 38, 19)
assert 19 + vgap == 29 and 29 + 19 + 12 == 60
# Cal's check: 10 years ago Ann 19 = Ben now, Cal 2; in 10 years Ben 29 = Ann now, Cal 22
assert 29 - 10 == 19 and 12 - 10 == 2 and 19 + 10 == 29 and 12 + 10 == 22

print("all checks pass: answer", P, "= choice", "ABCDE"[CORRECT_INDEX], "; variant Ben =", vs[0][1])
