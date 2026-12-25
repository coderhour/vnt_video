"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from math import comb
from pathlib import Path

ones = lambda n: bin(n)[2:].count("1")
zeros = lambda n: bin(n)[2:].count("0")
wins = lambda n: ones(n) > zeros(n)
free = lambda n: bin(n)[3:]
A = range(1, 256)

# Question
ans = sum(map(wins, A))
assert ans == 142

# Solution 1: zeros in the k-1 free places, zeros < k/2
rows = {1: [1], 2: [1], 3: [1, 2], 4: [1, 3], 5: [1, 4, 6], 6: [1, 5, 10], 7: [1, 6, 15, 20], 8: [1, 7, 21, 35]}
totals = []
for k, r in rows.items():
    assert r == [comb(k - 1, z) for z in range(k) if 2 * z < k]
    for z, c in enumerate(r):
        assert c == sum(n.bit_length() == k and zeros(n) == z for n in A)
    assert sum(r) == sum(n.bit_length() == k and wins(n) for n in A)
    totals.append(sum(r))
assert totals == [1, 1, 3, 4, 11, 16, 42, 64] and sum(totals) == 142
assert 4 * 3 // 2 == 6 and 5 * 4 // 2 == 10 and 6 * 5 // 2 == 15 and 6 * 5 * 4 // 6 == 20 and 7 * 6 // 2 == 21 and 7 * 6 * 5 // 6 == 35
assert [n for n in A if n.bit_length() == 3 and wins(n)] == [5, 6, 7]
assert [n for n in A if n.bit_length() == 4 and wins(n)] == [11, 13, 14, 15]

# Solution 2: flip every digit after the first
def flip(n):
    return n ^ ((1 << (n.bit_length() - 1)) - 1)
assert bin(18) == "0b10010" and flip(18) == 29 and bin(29) == "0b11101" and flip(5) == 6
for n in A:
    f, g = free(n), free(flip(n))
    assert flip(flip(n)) == n and flip(n) in A
    if f.count("0") > f.count("1"):
        assert not wins(n) and wins(flip(n))
    if f.count("0") == f.count("1"):
        assert wins(n) and wins(flip(n))
ties = [n for n in A if free(n).count("0") == free(n).count("1")]
assert [sum(n.bit_length() == k for n in ties) for k in (1, 3, 5, 7)] == [1, 2, 6, 20]
assert len(ties) == 29 and 255 - 29 == 226 and 226 // 2 == 113 and 113 + 29 == 142

# Traps
pad = [f"{n:08b}" for n in range(256)]
a = sum(s.count("1") > s.count("0") for s in pad)
t = sum(s.count("1") == s.count("0") for s in pad)
assert (a, t, a + t) == (93, 70, 163)          # A and E
assert pad[7] == "00000111" and wins(7)
assert 256 // 2 == 128 and 142 - 1 == 141      # B and C
assert [93, 128, 141, 142, 163][3] == ans

# Variant: less than 64, more 0s than 1s
v = [n for n in range(1, 64) if zeros(n) > ones(n)]
assert [sum(n.bit_length() == k for n in v) for k in range(1, 7)] == [0, 0, 1, 1, 5, 6] and len(v) == 13
assert [n for n in v if n < 32] == [4, 8, 16, 17, 18, 20, 24] and [n for n in v if n >= 32] == [32, 33, 34, 36, 40, 48]

# asked / thumb examples
assert bin(13) == "0b1101" and 8 + 4 + 1 == 13 and wins(13)
assert bin(12) == "0b1100" and ones(12) == zeros(12) and not wins(12)

# Script shape
j = json.loads(Path(__file__).with_name("narration.json").read_text())
lines = [l for s in j["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
print("ok", ans, len(v), "lines", len(lines))
