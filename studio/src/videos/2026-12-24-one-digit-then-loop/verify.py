"""Checks every number in the video by real long division (no 2/5 theory used for the counts)."""
import json
from math import gcd
from pathlib import Path


def dec(n, top=1):
    """(whole part, digits before the block, block) of top/n; block '' = the decimal stops."""
    whole, r = divmod(top, n)
    seen, out = {}, ""
    while r and r not in seen:
        seen[r] = len(out)
        r *= 10
        out += str(r // n)
        r %= n
    return (whole, out[:seen[r]], out[seen[r]:]) if r else (whole, out, "")


def waits(k, limit=100):
    return [n for n in range(1, limit) if dec(n)[2] and len(dec(n)[1]) == k]


# examples on screen
assert dec(6) == (0, "1", "6") and dec(6, 10) == (1, "", "6")
assert dec(3) == (0, "", "3") and dec(12) == (0, "08", "3") and dec(4) == (0, "25", "")
assert dec(7) == (0, "", "142857") and 142857 * 7 == 999999
assert dec(15) == (0, "0", "6") and dec(30) == (0, "0", "3") and dec(2) == (0, "5", "")
assert dec(5) == (0, "2", "") and dec(10) == (0, "1", "")

# the question
good = waits(1)
assert len(good) == 29
free = [m for m in range(1, 100) if gcd(m, 10) == 1]  # no factor 2 or 5
fam = {c: [c * m for m in free if m > 1 and c * m < 100] for c in (2, 5, 10)}
assert [len(fam[c]) for c in (2, 5, 10)] == [19, 7, 3]
assert sorted(sum(fam.values(), [])) == good
assert len([m for m in free if m <= 49]) == 20 and len([m for m in free if m <= 19]) == 8

# 10/n repeats right away exactly when its lowest-terms bottom has no 2 or 5 (and is not 1)
for n in range(1, 1000):
    d = n // gcd(10, n)
    w, pre, block = dec(n, 10)
    assert (bool(block) and pre == "") == (gcd(d, 10) == 1 and d > 1)
# 'nines' argument, shown with 7: 9 and 9999999 leave the same remainder
assert 9 % 7 == 9999999 % 7 == 2 and 9999999 - 9 == 999999 * 10 and 999999 % 7 == 0

# solution 2: cross out on the 1..99 grid
s4 = {n for n in range(1, 100) if n % 4 == 0}
s25 = {25, 50, 75}
assert len(s4) == 24 and not s4 & s25
left = set(range(1, 100)) - s4 - s25
assert len(left) == 72
odd = {n for n in left if n % 10 in (1, 3, 7, 9)}
assert len(odd) == 40 == len(free)
left -= odd
assert len(left) == 32
assert sorted(left - {2, 5, 10}) == good

# wrong choices: A = 2m only, B = 2m + 10m, C = 2m + 5m, E = with n = 2 let in
assert (19, 19 + 3, 19 + 7, 29 + 1) == (19, 22, 26, 30)
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json"))
q = next(q for q in (bank if isinstance(bank, list) else bank["questions"]) if q["id"] == "c1-884")
assert q["choices"][q["correct_index"]] == r"\(29\)"

# variant: exactly two digits before the block
two = waits(2)
assert two == [12, 28, 36, 44, 52, 60, 68, 75, 76, 84, 92] and len(two) == 11
assert len([m for m in free if m <= 24]) == 10
assert [n for n in two if n % 20 and n % 25] == [4 * m for m in free if 1 < m <= 24]
assert 50 * 3 > 100

# recap rule: digits that wait = larger exponent of 2 or 5
def exp(n, p):
    return 0 if n % p else 1 + exp(n // p, p)
assert all(len(dec(n)[1]) == max(exp(n, 2), exp(n, 5)) for n in range(1, 1000))

nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 104, [l for l in lines if len(l) > 104]
print("ok", len(lines), "lines; question", len(good), good, "; variant", len(two), two)
