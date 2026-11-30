"""Verify c1-745 (reverse-and-add, second result is the first palindrome) and every number the narration says.
Run: python3 studio/src/videos/2026-11-29-reverse-add-palindrome/verify.py"""
CHOICES = [15, 21, 22, 30, 31]
CORRECT_INDEX = 2

rev = lambda n: int(str(n)[::-1])          # 110 -> "011" -> 11
pal = lambda n: str(n) == str(n)[::-1]
ds = lambda n: n // 10 + n % 10


def results(n, k=6):
    out, x = [], n
    for _ in range(k):
        x = x + rev(x)
        out.append(x)
    return out


def first_pal_round(n):
    for i, x in enumerate(results(n, 40)):
        if pal(x):
            return i + 1
    return None


TWO = range(10, 100)
# --- main answer (brute force)
hits = [n for n in TWO if first_pal_round(n) == 2]
assert len(hits) == CHOICES[CORRECT_INDEX] == 22, hits
# --- question example
assert results(57)[:2] == [132, 363] and 57 + 75 == 132 and 132 + 231 == 363
assert not pal(132) and pal(363) and pal(44)

# --- sol1: place value, first result = 11 * digit total
assert 5 * 10 + 7 + 7 * 10 + 5 == 12 * 10 + 12 == 12 * 11 == 132 and 5 + 7 == 12
for n in TWO:
    assert n + rev(n) == 11 * ds(n)
assert ds(10) == 1 and ds(99) == 18 and {ds(n) for n in TWO} == set(range(1, 19))
assert [11 * s for s in range(1, 10)][0] == 11 and 11 * 2 == 22 and 11 * 9 == 99
assert all(pal(11 * s) for s in range(1, 10)) and pal(11 * 11) and 11 * 11 == 121
assert [s for s in range(1, 19) if not pal(11 * s)] == [10, 12, 13, 14, 15, 16, 17, 18]
# round two per total
R2 = {s: 11 * s + rev(11 * s) for s in [10, 12, 13, 14, 15, 16, 17, 18]}
assert 11 * 10 == 110 and rev(110) == 11 and 110 + 11 == 121
assert R2 == {10: 121, 12: 363, 13: 484, 14: 605, 15: 726, 16: 847, 17: 968, 18: 1089}
assert 143 + 341 == 484 and 154 + 451 == 605
assert [s for s, v in R2.items() if pal(v)] == [10, 12, 13]
# group counts
grp = lambda s: [n for n in TWO if ds(n) == s]
assert grp(10) == [19, 28, 37, 46, 55, 64, 73, 82, 91]
assert grp(12) == [39, 48, 57, 66, 75, 84, 93] and grp(13) == [49, 58, 67, 76, 85, 94]
assert len(grp(10)) == 9 and len(grp(12)) == 7 and len(grp(13)) == 6 and 9 + 7 + 6 == 22
assert sorted(grp(10) + grp(12) + grp(13)) == hits

# --- sol2: column view, three-digit 11s = 1, s-9, s-10 ; middle doubles
for s in range(10, 19):
    d = str(11 * s)
    assert d == f"1{s-9}{s-10}", (s, d)
assert (1 + 2, 3 + 3) == (3, 6)          # 132 over 231: outside columns 3, middle 6
for s in range(10, 19):
    assert 1 + (s - 10) < 10                            # outside columns always under ten
for s in [10, 12, 13]:
    assert 1 + (s - 10) < 10 and 2 * (s - 9) < 10      # no carry -> mirrored sum
for s in range(14, 19):
    assert 2 * (s - 9) >= 10 and not pal(R2[s])       # carry, and (checked) not a palindrome
assert 2 * (13 - 9) == 8 and 2 * (14 - 9) == 10

# --- traps (as spoken)
assert grp(11) == [29, 38, 47, 56, 65, 74, 83, 92] and 22 + len(grp(11)) == 30 == CHOICES[3]
assert 11 * 11 == 121 and pal(121)
assert 22 + 9 == 31 == CHOICES[4]                      # total eleven given 9 numbers like total ten
assert 1 + 10 == 11                                    # tens digit 1 would need ones digit 10
assert 22 - 1 == 21 == CHOICES[1] and rev(55) == 55 and 55 + 55 == 110 and 110 + 11 == 121 and 55 in hits
assert 9 + 6 == 15 == CHOICES[0] and 57 in grp(12)

# --- variant: third result is the first palindrome
v = [n for n in TWO if first_pal_round(n) == 3]
assert v == grp(14) == [59, 68, 77, 86, 95] and len(v) == 5
assert 605 + 506 == 1111 and pal(1111)
R3 = {s: R2[s] + rev(R2[s]) for s in range(15, 19)}
assert R3 == {15: 1353, 16: 1595, 17: 1837, 18: 10890} and not any(pal(x) for x in R3.values())
assert rev(1089) == 9801
# totals up to nine and eleven stop at round one; ten, twelve, thirteen at round two
assert all(first_pal_round(n) == 1 for n in TWO if ds(n) <= 9 or ds(n) == 11)

# no figure / no to-scale concern: number-theory video, visuals are digit tiles and sums.
print("all checks pass: answer 22 (choice C), variant 5")
