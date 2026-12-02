"""Verify 2026-12-01-flipped-decimal-twins (amc_practice_amc8_arithmetic_template:c1-137).
0.(ab) + 0.(ba) = 0.(7): how many ordered digit pairs (a, b)? Bank answer: 8 (index 3)."""
from fractions import Fraction as F
from decimal import Decimal, getcontext

getcontext().prec = 80
CHOICES = [4, 6, 7, 8, 16]
CORRECT_INDEX = 3


def rep(digits: str) -> F:
    """value of 0.(digits) repeating"""
    return F(int(digits), 10 ** len(digits) - 1)


def rep_long(digits: str, n=60) -> Decimal:
    """the same, by writing out n digits (no formula) -- independent check"""
    s = (digits * n)[:n]
    return Decimal("0." + s)


TARGET = rep("7")
assert TARGET == F(7, 9) == F(77, 99)

pairs = [(a, b) for a in range(10) for b in range(10) if rep(f"{a}{b}") + rep(f"{b}{a}") == TARGET]
assert pairs == [(a, 7 - a) for a in range(8)], pairs
answer = len(pairs)
assert answer == 8 == CHOICES[CORRECT_INDEX]

# independent long-decimal check: the sum of the written-out strings is 0.777... to 55 places
for a in range(10):
    for b in range(10):
        s = rep_long(f"{a}{b}") + rep_long(f"{b}{a}")
        close = abs(s - rep_long("7")) < Decimal("1e-55")
        assert close == ((a, b) in pairs), (a, b, s)

# Solution 1 (fractions over 99): 0.(ab) = (10a+b)/99
assert rep("25") == F(25, 99)                      # example shown: 0.2525... = 25/99
assert rep("07") == F(7, 99)                       # leading-zero example
for a in range(10):
    for b in range(10):
        assert rep(f"{a}{b}") == F(10 * a + b, 99)
        assert (10 * a + b) + (10 * b + a) == 11 * (a + b)
assert 7 * 11 == 77 and F(77, 99) == F(7, 9)       # 0.777... = 7/9 = 77/99
assert 77 // 11 == 7                               # 11(a+b) = 77 -> a+b = 7
# worked check line: (2,5): 25 + 52 = 77
assert 25 + 52 == 77 and rep("25") + rep("52") == TARGET

# Solution 2 (columns): every decimal place gets one a and one b -> sum = (a+b) * 0.111... = (a+b)/9
assert rep("1") == F(1, 9)
for a in range(10):
    for b in range(10):
        assert rep(f"{a}{b}") + rep(f"{b}{a}") == (a + b) * rep("1") == F(a + b, 9)
# (a+b) ninths = 7 ninths -> a+b = 7. If a+b >= 10 the sum is >= 10/9 > 1 (and carries) -> too big
assert F(10, 9) > 1 > TARGET
# example: 0.2525... + 0.5252... columns 2+5 = 7, 5+2 = 7
assert 2 + 5 == 7

# listing: (0,7)..(7,0) = 8; a cannot be 8 or 9 since b = 7 - a would be negative
assert [7 - a for a in range(8)] == [7, 6, 5, 4, 3, 2, 1, 0]
assert 7 - 8 < 0

# Traps
unordered = {tuple(sorted(p)) for p in pairs}
assert len(unordered) == 4 == CHOICES[0]           # 4: unordered {0,7},{1,6},{2,5},{3,4}
assert sorted(unordered) == [(0, 7), (1, 6), (2, 5), (3, 4)]
assert len([p for p in pairs if 0 not in p]) == 6 == CHOICES[1]   # 6: no zeros
assert 8 - 2 == 6
assert len([p for p in pairs if p[0] != 0]) == 7 == CHOICES[2]    # 7: a not zero
assert 8 - 1 == 7
assert 2 * 8 == 16 == CHOICES[4]                   # 16: "doubled the eight, flipping each pair again"
# the flip of a listed pair is already in the list
assert all((b, a) in pairs for a, b in pairs)
# no pair has a == b (7 is odd), so no pair is its own flip
assert all(a != b for a, b in pairs)

# Variant: 0.(ab) + 0.(ba) = 1.(3) = 4/3 = 12/9 -> a + b = 12 -> (3,9)..(9,3) = 7
VT = 1 + rep("3")
assert VT == F(4, 3) == F(12, 9)
assert rep("3") == F(3, 9)
vpairs = [(a, b) for a in range(10) for b in range(10) if rep(f"{a}{b}") + rep(f"{b}{a}") == VT]
assert vpairs == [(a, 12 - a) for a in range(3, 10)], vpairs
assert len(vpairs) == 7
assert 12 - 9 == 3 and 9 - 3 + 1 == 7               # a runs from 3 to 9
# long-decimal check of the variant
for a in range(10):
    for b in range(10):
        s = rep_long(f"{a}{b}") + rep_long(f"{b}{a}")
        assert (abs(s - (1 + rep_long("3"))) < Decimal("1e-55")) == ((a, b) in vpairs)
# naive "a from 0 to 12" would give 13; digits stop at 9
assert 12 + 1 == 13

print("OK: answer", answer, "pairs", pairs, "| variant", len(vpairs), vpairs)

# numbers in the asked / question lines that must NOT be solutions (no hints before the pause)
assert (1, 2) not in pairs and (2, 1) not in pairs   # "A = 1, B = 2 vs 2, 1"
assert (0, 3) not in pairs                           # "0.0303..."
assert rep("25") * 100 == 25 + rep("25")              # 100N = 25.2525...
assert 99 * rep("25") == 25
assert rep("7") * 10 == 7 + rep("7") and 9 * rep("7") == 7
assert rep("07") + rep("70") == TARGET                # trap-6 line: 0.0707... + 0.7070... = 0.777...
print("OK: extra narration checks")
