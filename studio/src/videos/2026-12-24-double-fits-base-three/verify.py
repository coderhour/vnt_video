"""Checks for 2026-12-24-double-fits-base-three
(amc_practice_amc10_number_theory_template:c4-130). Run: python3 verify.py"""
import json
from pathlib import Path


def b3(n):
    s = ""
    while n:
        s = str(n % 3) + s
        n //= 3
    return s or "0"


def ok(n):
    return len(b3(n)) == len(b3(2 * n))


# main question, brute force
good = [n for n in range(1, 2026) if ok(n)]
choices = [365, 549, 550, 551, 1093]
assert len(good) == 550 and choices.index(550) == 2

# asked: 4 works, 5 fails
assert (b3(4), b3(8), b3(5), b3(10)) == ("11", "22", "12", "101")

# solution 1: three digits, then the table
assert (b3(9), b3(26), b3(13)) == ("100", "222", "111") and b3(27) == "1000"
assert [n for n in good if len(b3(n)) == 3] == [9, 10, 11, 12, 13]
table = {1: (1, 1, 1), 2: (3, 4, 2), 3: (9, 13, 5), 4: (27, 40, 14),
         5: (81, 121, 41), 6: (243, 364, 122), 7: (729, 1093, 365)}
running = []
for L, (a, b, c) in table.items():
    g = [n for n in good if len(b3(n)) == L]
    assert g == list(range(a, b + 1)) and len(g) == c == (3 ** (L - 1) + 1) // 2
    assert b3(a) == "1" + "0" * (L - 1) and b3(b) == "1" * L and b3(2 * b) == "2" * L
    running.append(sum(t[2] for t in table.values()) if L == 7 else sum(table[i][2] for i in range(1, L + 1)))
assert running == [1, 3, 8, 22, 63, 185, 550]
# 1094..2025: seven digits, doubles have eight
assert all(len(b3(n)) == 7 and len(b3(2 * n)) == 8 for n in range(1094, 2026))

# solution 2: first digit
assert not any(ok(n) for n in range(1, 2026) if b3(n)[0] == "2")
row = [b3(n) for n in range(9, 18)]
assert row == ["100", "101", "102", "110", "111", "112", "120", "121", "122"]
assert [ok(n) for n in range(9, 18)] == [True] * 5 + [False] * 4
assert b3(2025) == "2210000"  # so every seven-digit number starting with 1 is in range
assert sum(3 ** k for k in range(7)) == 1093 and (1093 + 7) // 2 == 550

# traps
assert table[7][2] == 365                                   # A: only seven-digit numbers
assert sum(ok(n) for n in range(2, 2026)) == 549            # B: forgets n = 1
assert sum(ok(n) for n in range(0, 2026)) == 551            # D: also counts 0
assert max(good) == 1093                                    # E: the largest that works

# variant: 1..100
assert sum(ok(n) for n in range(1, 101)) == 42 == (1 + 2 + 5 + 14) + (100 - 81 + 1)

# thumb
assert (b3(14), b3(28)) == ("112", "1001")

# script limits
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks pass;", len(lines), "lines; title", len(n["title"]), "chars")
