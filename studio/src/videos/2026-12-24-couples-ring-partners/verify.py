"""Verify 2026-12-24-couples-ring-partners (amc_practice_amc8_counting_template:c1-218).
People: (couple, 'M'|'W'). Chairs 0..2n-1 clockwise, 0 = top. Mirror images are different (only rotations are named)."""
from collections import Counter
from itertools import permutations, product
from math import factorial

CHOICES = [6, 12, 24, 48, 96]
CORRECT_INDEX = 1


def ok(s):
    n = len(s)
    return all(s[i][1] != s[(i + 1) % n][1] for i in range(n)) and all(
        (s[i][0], "W" if s[i][1] == "M" else "M") in (s[i - 1], s[(i + 1) % n]) for i in range(n))


def key(s):
    return min(s[k:] + s[:k] for k in range(len(s)))


def fixed_top(n):
    """All valid seatings with Leo = (0,'M') in the top chair, chair by chair (complete search)."""
    people = [(c, g) for c in range(n) for g in "MW" if (c, g) != (0, "M")]
    out = []

    def rec(s, left):
        if not left:
            if ok(tuple(s)):
                out.append(tuple(s))
            return
        for p in left:
            if p[1] != s[-1][1]:
                if len(s) >= 2 and s[-1][0] not in (s[-2][0], p[0]):
                    continue                      # the last person would have no partner beside them
                rec(s + [p], [q for q in left if q != p])

    rec([(0, "M")], people)
    return out


# answer: full brute force over 8! chair-labelled seatings, then by spins
people = [(c, g) for c in range(4) for g in "MW"]
lab = [s for s in permutations(people) if ok(s)]
cls = {key(s) for s in lab}
ans = len(cls)
assert ans == 12 == CHOICES[CORRECT_INDEX] and len(lab) == 8 * 12

# solution 1: Leo on top, Ivy = (0,'W')
F = fixed_top(4)
assert sorted(F) == sorted(s for s in lab if s[0] == (0, "M")) and len(F) == 12
assert Counter(s.index((0, "W")) for s in F) == {1: 6, 7: 6}      # two choices, same count each side
cw = [s for s in F if s[1] == (0, "W")]
assert not {key(s) for s in cw} & {key(s) for s in F if s[7] == (0, "W")}   # the other side gives new seatings
assert all(s[2][1] == "M" and s[4][1] == "M" and s[6][1] == "M" for s in cw)
assert all(s[3] == (s[2][0], "W") and s[5] == (s[4][0], "W") and s[7] == (s[6][0], "W") for s in cw)  # forced
assert len({s[2] for s in cw}) == 3
assert all(len({s[4] for s in cw if s[2] == m}) == 2 for m in {s[2] for s in cw})
assert 2 * 3 * 2 * 1 == 12

# solution 2: every seating has all blocks facing one way
for s in F:
    partner_next = {s[(i + 1) % 8][0] == s[i][0] for i in range(8) if s[i][1] == "M"}
    assert len(partner_next) == 1
assert 3 * 2 * 1 == 6 and 2 * 6 == 12

# traps as spoken
assert len(cw) == 6 == CHOICES[0] and 12 - 6 == 6
rows = list(permutations(range(4)))
assert len(rows) == 4 * 3 * 2 * 1 == 24 == CHOICES[2]
assert set(Counter(min(r[k:] + r[:k] for k in range(4)) for r in rows).values()) == {4}
assert 2 * 24 == 48 == CHOICES[3]
dirs = list(product((0, 1), repeat=4))
assert len(dirs) == 2 * 2 * 2 * 2 == 16 and 16 * 6 == 96 == CHOICES[4]
good = 0
for d in dirs:                                                      # only two of the 16 alternate
    s = tuple(p for c in range(4) for p in ([(c, "M"), (c, "W")] if d[c] else [(c, "W"), (c, "M")]))
    good += ok(s)
assert good == 2

# variant: six couples, twelve chairs
v = len(fixed_top(6))
assert v == 240 == 2 * factorial(5) and 5 * 4 * 3 * 2 * 1 == 120
print("answer", ans, "B | variant", v)
