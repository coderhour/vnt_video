"""verify.py for 2026-12-21-couples-side-by-side
Question amc_practice_amc8_counting_template:c1-195: three couples, round table, 6 chairs,
rotations count as the same, each couple sits together. Choices 8, 12, 16, 48, 96; correct_index 2 (16).
"""
from itertools import permutations
from math import factorial

CHOICES = [8, 12, 16, 48, 96]
CORRECT_INDEX = 2

def adj(i, j, n):
    return (i - j) % n in (1, n - 1)

def canon(seat):  # rotation class representative
    n = len(seat)
    return min(tuple(seat[(k + r) % n] for k in range(n)) for r in range(n))

def couples_ok(seat, couples, circular=True):
    n = len(seat)
    pos = {p: i for i, p in enumerate(seat)}
    for a, b in couples:
        i, j = pos[a], pos[b]
        if circular:
            if not adj(i, j, n): return False
        elif abs(i - j) != 1: return False
    return True

people = ["Kirsten", "Max", "Lena", "Paul", "Gina", "Ted"]
couples = [("Kirsten", "Max"), ("Lena", "Paul"), ("Gina", "Ted")]

labelled = [s for s in permutations(people) if couples_ok(s, couples)]
classes = {canon(s) for s in labelled}
assert len(labelled) == 96, len(labelled)          # numbered chairs (choice E story, solution 3)
assert len(classes) == 16                            # the answer
assert CHOICES[CORRECT_INDEX] == 16
# every seating of 6 different people has 6 different spins
assert all(len({tuple(s[(k + r) % 6] for k in range(6)) for r in range(6)}) == 6 for s in labelled)
assert 96 // 6 == 16

# Solution 1: Kirsten at the top (chair 0). Max right (1) or left (5): 2.
fixed = [s for s in labelled if s[0] == "Kirsten"]
assert len(fixed) == 16
for s in fixed:
    m = s.index("Max"); assert m in (1, 5)
    row = [s[(m + k) % 6] for k in range(1, 5)] if m == 1 else [s[(0 - k) % 6] for k in range(2, 6)]
    # the 4 empty chairs form one curved row; chairs 1-2 of the row hold one couple, 3-4 the other
    assert frozenset(row[:2]) in {frozenset(c) for c in couples[1:]}
    assert frozenset(row[2:]) in {frozenset(c) for c in couples[1:]}
assert sum(1 for s in fixed if s[1] == "Max") == 8 and sum(1 for s in fixed if s[5] == "Max") == 8
assert 2 * 2 * 2 * 2 == 16  # Max's side, which couple first, Lena/Paul order, Gina/Ted order

# Solution 2: glue -> 3 blocks around the table, fix one: 2 x 1 = 2 orders; flips 2^3 = 8; 2 x 8 = 16
assert factorial(3 - 1) == 2 and 2 ** 3 == 8 and 2 * 8 == 16

# Solution 3: numbered chairs. Side-by-side chair pairings of a 6-cycle: exactly 2
def pairings(chairs):
    if not chairs: return [[]]
    a = chairs[0]; out = []
    for b in chairs[1:]:
        if adj(a, b, 6):
            rest = [c for c in chairs if c not in (a, b)]
            out += [[(a, b)] + p for p in pairings(rest)]
    return out
P = pairings(list(range(6)))
assert len(P) == 2, P   # {01,23,45} and {12,34,50}  (spoken: 1-2,3-4,5-6 / 2-3,4-5,6-1)
assert 2 * factorial(3) * 8 == 96

# Trap A (bank note): flip each couple, never arrange the couples around the table: 2*2*2 = 8
assert 2 * 2 * 2 == 8 == CHOICES[0]
# "eight only covers half": two ways to place the other two blocks
assert 16 // 8 == 2
# Trap D (bank note): couples in a straight row: 3*2*1 * 8 = 48
row = [s for s in permutations(people) if couples_ok(s, couples, circular=False)]
assert len(row) == 48 == factorial(3) * 8 == CHOICES[3]
# each round-table seating shows up as exactly 3 of those rows (cut between couples)
from collections import Counter
cnt = Counter(canon(s) for s in row)
assert set(cnt) == classes and set(cnt.values()) == {3}
assert 48 // 3 == 16
# Trap B (story, not in choice_notes): add the three flips instead of multiplying, then double
assert (2 + 2 + 2) * 2 == 12 == CHOICES[1]
# Trap E (story): stop solution 3 before dividing by six
assert 96 == CHOICES[4]

# Variant: three couples + two single friends, eight-chair round table, couples together, rotations same
vpeople = ["A1", "A2", "B1", "B2", "C1", "C2", "F1", "F2"]
vcouples = [("A1", "A2"), ("B1", "B2"), ("C1", "C2")]
vl = [s for s in permutations(vpeople) if couples_ok(s, vcouples)]
vans = len({canon(s) for s in vl})
assert vans == 192, vans
assert len(vl) == 192 * 8                       # every class has 8 distinct spins
assert factorial(5 - 1) == 24 and 2 ** 3 == 8 and 24 * 8 == 192
assert vans not in CHOICES
print("all checks pass: answer 16 (C), variant 192")
