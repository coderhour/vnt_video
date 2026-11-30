"""Verify amc_practice_amc8_counting_template:c1-176 (erase every 0 and 1 from 1..500) and every spoken number."""
CHOICES = [1092, 1101, 1111, 1192, 1301]
CORRECT_INDEX = 1


def written(lo, hi):
    return "".join(map(str, range(lo, hi + 1)))


s = written(1, 500)
total, zeros, ones = len(s), s.count("0"), s.count("1")
left = sum(c not in "01" for c in s)
assert left == CHOICES[CORRECT_INDEX] == 1101

# Solution 1: total by length
assert len(written(1, 9)) == 9
assert len(range(10, 100)) == 90 and len(written(10, 99)) == 180
assert len(range(100, 501)) == 401 and len(written(100, 500)) == 1203
assert 9 + 180 + 1203 == total == 1392
# zeros
assert written(10, 99).count("0") == 9 and [n for n in range(10, 100) if "0" in str(n)] == list(range(10, 100, 10))
for h in (100, 200, 300, 400):
    blk = range(h, h + 100)
    assert sum(str(n)[2] == "0" for n in blk) == 10      # ones place
    assert sum(str(n)[1] == "0" for n in blk) == 10      # tens place, h..h+9
    assert [n for n in blk if str(n)[1] == "0"] == list(range(h, h + 10))
    assert written(h, h + 99).count("0") == 20
assert 4 * 20 == 80 and "500".count("0") == 2
assert 9 + 80 + 2 == zeros == 91
# ones
units1 = sum(str(n)[-1] == "1" for n in range(1, 501))
tens1 = sum(len(str(n)) >= 2 and str(n)[-2] == "1" for n in range(1, 501))
hund1 = sum(len(str(n)) == 3 and str(n)[0] == "1" for n in range(1, 501))
assert units1 == 50 and tens1 == 50 and hund1 == 100
for h in (0, 100, 200, 300, 400):   # ten tens-place ones in each hundred, 5 hundreds
    assert sum(len(str(n)) >= 2 and str(n)[-2] == "1" for n in range(max(h, 1), h + 100)) == 10
assert 50 + 50 + 100 == ones == 200
assert 91 + 200 == 291 and 1392 - 291 == 1101

# Solution 2: survivors by column (2..9 = 8 of 10 digits)
assert len("23456789") == 8
col = lambda k: sum(len(str(n)) > k and str(n)[-1 - k] not in "01" for n in range(1, 501))
assert all(sorted(str(n)[-1] for n in range(b, b + 10)) == sorted("0123456789") for b in range(1, 501, 10))  # 1-10, 11-20, ...
assert len(range(1, 501, 10)) == 50 and col(0) == 50 * 8 == 400
for h in (0, 100, 200, 300, 400):
    assert sum(len(str(n)) >= 2 and str(n)[-2] not in "01" for n in range(max(h, 1), h + 100)) == 80
assert "500"[1] == "0" and col(1) == 5 * 80 == 400
assert sum(1 for n in range(200, 500)) == 300 and col(2) == 300 + 1 == 301
assert 400 + 400 + 301 == 1101

# Traps (as spoken)
assert 1392 - 200 == 1192 == CHOICES[3]                      # erase only the ones (bank note)
assert 1392 - 91 == 1301 == CHOICES[4]                       # "what you'd get if" you erased only the zeros
assert 5 * 20 == 100 and 100 + 200 == 300 and 1392 - 300 == 1092 == CHOICES[0]   # 20 zeros in all five hundreds
assert written(1, 99).count("0") == 9
assert sum(str(n)[-2] == "1" for n in range(10, 20)) == 10   # tens-place ones in 10..19
assert 200 - 10 == 190 and 91 + 190 == 281 and 1392 - 281 == 1111 == CHOICES[2] and 291 - 281 == 10
# no digit is both erased as a zero and a one
assert zeros + ones == sum(c in "01" for c in s)

# Variant: 1..400, erase every 0 and every 5
v = written(1, 400)
vleft = sum(c not in "05" for c in v)
assert vleft == 941
assert len("12346789") == 8
vcol = lambda k: sum(len(str(n)) > k and str(n)[-1 - k] not in "05" for n in range(1, 401))
assert len(range(1, 401, 10)) == 40 and vcol(0) == 40 * 8 == 320
assert "400"[1] == "0" and vcol(1) == 4 * 80 == 320
assert len(range(100, 400)) == 300 and vcol(2) == 300 + 1 == 301
assert 320 + 320 + 301 == 941
# cross-check the variant the solution-1 way
assert len(v) == 9 + 180 + 903 == 1092 and v.count("0") == 71 and v.count("5") == 80 and 1092 - 151 == 941
assert 941 not in CHOICES

# Pre-pause screen: no number other than the prompt's 1, 500, 0, 1 and the five choices (nothing to scale here)
print("all checks pass: answer", left, "(index", CORRECT_INDEX, "), variant", vleft)
