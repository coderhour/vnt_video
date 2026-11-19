"""Verify 2026-11-17-letters-no-repeat (amc_practice_amc8_counting_template:c1-258).

Arrangements of A,A,A,B,B,B,C with no two identical letters adjacent.
"""
from itertools import permutations

CHOICES = [12, 14, 16, 18, 20]
CORRECT_INDEX = 3


def rows(letters):
    return sorted(set("".join(p) for p in permutations(letters)))


def pairs(s):
    return sum(1 for a, b in zip(s, s[1:]) if a == b)


def good(s):
    return pairs(s) == 0


# Answer by brute force
full = [s for s in rows("AAABBBC") if good(s)]
assert len(full) == 18 and CHOICES[CORRECT_INDEX] == 18, len(full)

# Solution 1: set C aside; 20 rows of AAABBB sorted by touching pairs
six = rows("AAABBB")
assert len(six) == 20
zero = [s for s in six if pairs(s) == 0]
one = [s for s in six if pairs(s) == 1]
more = [s for s in six if pairs(s) >= 2]
assert zero == ["ABABAB", "BABABA"]
assert sorted(one) == sorted(["ABBABA", "ABABBA", "BAABAB", "BABAAB"]), one
assert len(more) == 20 - 2 - 4
assert pairs("AAABBB") == 4 and pairs("AAA") == 2  # three in a row = two pairs


def inserts(s):
    return [s[:i] + "C" + s[i:] for i in range(len(s) + 1)]


assert len(inserts("ABABAB")) == 7  # 5 between letters + 2 ends
for s in zero:
    assert all(good(t) for t in inserts(s))
for s in one:
    assert sum(good(t) for t in inserts(s)) == 1
for s in more:
    assert sum(good(t) for t in inserts(s)) == 0  # one C can't save them
assert "ABCBABA" in full
assert 2 * 7 == 14 and 14 + 4 == 18
# every good 7-row comes from removing C: bijection check
assert sorted(t for s in zero + one for t in inserts(s) if good(t)) == full

# Solution 2: C is a wall; count by C's position (1..7)
by_pos = [sum(1 for s in full if s.index("C") == p) for p in range(7)]
assert by_pos == [2, 2, 4, 2, 4, 2, 2], by_pos
assert by_pos[0] + by_pos[6] == 4      # ends
assert by_pos[1] + by_pos[5] == 4      # second / second from end
assert by_pos[2] + by_pos[4] == 8      # third / third from end (2 x 2 each)
assert by_pos[3] == 2                  # middle: ABA|BAB, BAB|ABA
assert sorted(s for s in full if s[3] == "C") == ["ABACBAB", "BABCABA"]
assert "ABCABAB" in full  # wall example
# alternating 5 has 3 of its first letter; even alternating is half/half
assert "ABABA".count("A") == 3 and "ABAB".count("A") == 2 and "AB".count("A") == 1

# Traps
assert 2 * 7 == 14           # B: only the perfect rows
assert 2 * 6 == 12           # A: six spots instead of seven
bb_rows = [s for s in one if "BB" in s]
assert len(bb_rows) == 2 and 14 + len(bb_rows) == 16   # C: only the B-B rows
assert len(six) == 20        # E: keep all twenty rows

# Variant: A,A,A,B,B,C
var = [s for s in rows("AAABBC") if good(s)]
assert len(var) == 10, len(var)
five = rows("AAABB")
vz = [s for s in five if pairs(s) == 0]
vo = [s for s in five if pairs(s) == 1]
assert vz == ["ABABA"] and len(inserts("ABABA")) == 6
assert sorted(vo) == sorted(["AABAB", "ABAAB", "BAABA", "BABAA"]), vo
assert 6 + 4 == 10
vpos = [sum(1 for s in var if s.index("C") == p) for p in range(6)]
assert vpos == [1, 2, 2, 2, 2, 1], vpos

assert vpos[0] + vpos[5] == 2 and sum(vpos[1:5]) == 8

# Rows named in brief.md
for r in ["ABACBAB", "ABCBABA", "BCABABA", "ACBABAB", "ABCABAB", "BACABAB", "BACBABA", "ABACBAB", "BABCABA"]:
    assert r in full, r

print("answer", len(full), "variant", len(var), "by position", by_pos, "variant by position", vpos)
print("all checks pass")
