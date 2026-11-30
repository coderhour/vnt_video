"""Verify 2026-11-19-pages-sevens-vs-zeros (amc_practice_amc8_counting_template:c1-168).
Pages 1..999. How many more times is the digit 7 printed than the digit 0?
Choices 9, 99, 100, 111, 120; correct_index = 3.
"""

CHOICES = [9, 99, 100, 111, 120]
CORRECT_INDEX = 3


def count(lo, hi, d, place=None):
    """How many times digit d is printed on pages lo..hi (place: 0 ones, 1 tens, 2 hundreds)."""
    n = 0
    for p in range(lo, hi + 1):
        s = str(p)[::-1]
        for i, c in enumerate(s):
            if c == str(d) and (place is None or i == place):
                n += 1
    return n


# --- brute force
sev, zer = count(1, 999, 7), count(1, 999, 0)
assert (sev, zer) == (300, 189)
assert sev - zer == 111 == CHOICES[CORRECT_INDEX]

# --- hook: page 100 has two zeros, page 707 has two sevens
assert str(100).count("0") == 2 and str(707).count("7") == 2

# --- Solution 1: place by place
# sevens, ones place: 7, 17, 27, ..., 997; in front: nothing or 1..99 -> 100
ones7 = [p for p in range(1, 1000) if p % 10 == 7]
assert ones7[:3] == [7, 17, 27] and ones7[-1] == 997 and len(ones7) == 1 + 99 == 100
assert count(1, 999, 7, 0) == 100
# sevens, tens place: block 70-79 in each of ten hundreds-groups (0-99, ..., 900-999)
assert count(1, 999, 7, 1) == 10 * 10 == 100
assert all(sum(1 for p in range(max(h, 1), h + 100) if p // 10 % 10 == 7) == 10 for h in range(0, 1000, 100))
# sevens, hundreds place: 700..799
assert count(1, 999, 7, 2) == len(range(700, 800)) == 100
assert 100 + 100 + 100 == 300
# zeros, ones place: 10, 20, ..., 990 = 10x1 .. 10x99 -> 99 (no page 0)
ones0 = [p for p in range(1, 1000) if p % 10 == 0]
assert ones0[:3] == [10, 20, 30] and ones0[-1] == 990 == 10 * 99 and len(ones0) == 99
assert count(1, 999, 0, 0) == 99
# zeros, tens place: only three-digit pages, like 105; 9 first digits x 10 last digits
assert str(105)[1] == "0"
assert count(1, 99, 0, 1) == 0
assert count(1, 999, 0, 1) == 9 * 10 == 90
# zeros, hundreds place: never
assert count(1, 999, 0, 2) == 0
assert 99 + 90 == 189
assert 300 - 189 == 111
# place-by-place gaps: 100-99, 100-90, 100-0
assert (100 - 99, 100 - 90, 100 - 0) == (1, 10, 100) and 1 + 10 + 100 == 111

# --- Solution 2: fake zeros (pad to three digits, add page 000)
pad = [f"{p:03d}" for p in range(0, 1000)]
assert f"{7:03d}" == "007" and f"{42:03d}" == "042" and pad[0] == "000" and pad[-1] == "999"
assert len(pad) == 1000 == len(set(pad))
for place in range(3):
    for d in "0123456789":
        assert sum(1 for s in pad if s[place] == d) == 1000 // 10 == 100
pad7 = sum(s.count("7") for s in pad)
pad0 = sum(s.count("0") for s in pad)
assert pad7 == pad0 == 300 == sev          # every seven is real
fake_000 = 3
fake_1_99 = 99                             # one fake front zero each
fake_1_9 = 9                               # a second fake zero each
assert sum(1 for p in range(1, 100)) == 99 and sum(1 for p in range(1, 10)) == 9
assert pad0 - (fake_000 + fake_1_99 + fake_1_9) == zer
assert 3 + 99 + 9 == 111

# --- Traps (as spoken)
# E 120: ninety zeros in the ones place, like the tens: 300 - (90 + 90)
assert 90 + 90 == 180 and 300 - 180 == 120 == CHOICES[4]
# C 100: zero gets 100 in ones and tens, like seven: 300 - 200; real losses 1 (ones) and 10 (tens)
assert 300 - (100 + 100) == 100 == CHOICES[2]
assert 100 - count(1, 999, 0, 0) == 1 and 100 - count(1, 999, 0, 1) == 10
# B 99: take back only the fake front zeros of pages 1-99: gap = those 99
assert sev - (pad0 - fake_1_99) == 99 == CHOICES[1]
# A 9: take back only the second fake zero of pages 1-9: gap = 9
assert sev - (pad0 - fake_1_9) == 9 == CHOICES[0]

# --- Variant: pages 1..299 -> 11
vs, vz = count(1, 299, 7), count(1, 299, 0)
assert vs - vz == 11
# each hundred-group (1-99, 100-199, 200-299) has 10 sevens in ones and 10 in tens
for h in (0, 100, 200):
    lo = max(h, 1)
    assert count(lo, h + 99, 7, 0) == 10 and count(lo, h + 99, 7, 1) == 10
assert count(1, 299, 7, 2) == 0
assert vs == 30 + 30 == 60
assert count(1, 299, 0, 0) == 29 == 290 // 10
assert count(1, 299, 0, 1) == 20 == len(range(100, 110)) + len(range(200, 210))
assert vz == 29 + 20 == 49
assert 60 - 49 == 11
assert 11 not in CHOICES

print("verify: all checks pass. answer 111 (choice D), variant 11")
