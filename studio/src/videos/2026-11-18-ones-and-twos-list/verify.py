"""Verify 2026-11-18-ones-and-twos-list (amc_practice_amc8_mixed_template:c2-003).

List of every positive integer whose digits are all 1s and 2s, increasing. 100th term?
Choices: 211211, 211212 (correct, index 1), 211221, 211222, 2211211.
"""
from itertools import product

CHOICES = [211211, 211212, 211221, 211222, 2211211]
CORRECT_INDEX = 1


def lst(digits, max_len=8):
    out = []
    for k in range(1, max_len + 1):
        out += [int("".join(p)) for p in product(digits, repeat=k)]
    return sorted(out)


L = lst("12")
pos = {v: i + 1 for i, v in enumerate(L)}  # 1-based position
assert L[:8] == [1, 2, 11, 12, 21, 22, 111, 112]
ans = L[99]
assert ans == 211212 == CHOICES[CORRECT_INDEX], ans

# Solution 1: counts by length
counts = [2 ** k for k in range(1, 7)]
assert counts == [2, 4, 8, 16, 32, 64]
assert sum(counts[:5]) == 62
assert sum(1 for v in L if len(str(v)) <= 5) == 62
assert pos[111111] == 63                      # first six-digit number right after #62
assert sum(1 for v in L if len(str(v)) == 6 and str(v)[0] == "1") == 32
assert 62 + 32 == 94 and L[93] == 122222      # #94 = last starts-with-1
assert L[94] == 211111                        # #95
assert L[94:100] == [211111, 211112, 211121, 211122, 211211, 211212]
assert pos[211211] == 99 and pos[211212] == 100
assert L[99] < 10 ** 6 and L[62] >= 10 ** 5   # hook: six digits reached before #100
assert pos[222222] == 62 + 64 == 126          # six-digit numbers last until #126


# Solution 2: binary code = position + 1
def code(v, a="1", b="2"):
    return int("1" + str(v).replace(a, "0").replace(b, "1"), 2)


assert code(1) == 2 and code(12) == 5
assert sorted(code(v) for v in L) == list(range(2, len(L) + 2))   # no gaps, from 2 up
assert all(code(v) == i + 2 for i, v in enumerate(L))             # same order, = position + 1
assert 64 + 32 + 4 + 1 == 101 and bin(101)[2:] == "1100101"
s = bin(101)[3:]
assert s == "100101"
assert int(s.replace("1", "2").replace("0", "1")) == 211212

# Traps
# A: count 63 short numbers (1+2+4+...+32), so the 2-group "starts" at #96 -> take 5th item
assert 1 + 2 + 4 + 8 + 16 + 32 == 63
twos = [v for v in L if len(str(v)) == 6 and str(v)[0] == "2"]
assert twos[100 - (63 + 32) - 1] == 211211 == CHOICES[0] and pos[211211] == 99
# C: put 211111 at #94 -> #100 is the 7th item
assert twos[100 - 94] == 211221 == CHOICES[2] and pos[211221] == 101
assert L[93] == 122222
# D: forget 1 and 2 -> 60 + 32 = 92, 211111 at #93 -> #100 is the 8th item = real #102
assert 60 + 32 == 92
assert twos[100 - 93] == 211222 == CHOICES[3] and pos[211222] == 102
# E: 100 in binary, 0->1, 1->2 (no +1, front one kept)
assert 64 + 32 + 4 == 100 and bin(100)[2:] == "1100100"
assert int(bin(100)[2:].replace("1", "2").replace("0", "1")) == 2211211 == CHOICES[4]
assert len(str(2211211)) == 7

# Variant: digits 4 and 7, 50th number
V = lst("47")
assert V[:5] == [4, 7, 44, 47, 74]
assert 2 + 4 + 8 + 16 == 30 == sum(1 for v in V if len(str(v)) <= 4)
assert sum(1 for v in V if len(str(v)) == 5 and str(v)[0] == "4") == 16 and 30 + 16 == 46
assert V[46:50] == [74444, 74447, 74474, 74477]
assert V[49] == 74477
assert 32 + 16 + 2 + 1 == 51 and bin(51)[2:] == "110011"
assert int(bin(51)[3:].replace("1", "7").replace("0", "4")) == 74477
assert 74477 not in CHOICES

print("answer:", ans, "-> choice", "ABCDE"[CHOICES.index(ans)])
print("variant (4s and 7s, 50th):", V[49])
print("all checks pass")
