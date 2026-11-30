"""Verify c1-173 (printer with 100 copies of each digit) and every number the narration states."""
import json, subprocess

def ones(n): return str(n).count("1")
def cum(n, d="1"): return sum(str(k).count(d) for k in range(1, n + 1))

def simulate(k):
    """Print pages 1, 2, ... with k copies of every digit; return the last page fully printed."""
    stock = {d: k for d in "0123456789"}
    n = 0
    while True:
        s = str(n + 1)
        if any(stock[d] < s.count(d) for d in set(s)):
            return n, s
        for d in s:
            stock[d] -= 1
        n += 1

# Bank
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_counting_template:c1-173"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [150, 161, 162, 163, 199]
last, blocker = simulate(100)
assert last == 162 and choices[q["correct_index"]] == 162
assert blocker == "163"
# 163 is blocked by the digit 1 (not 3 or 6)
assert cum(162) == 100 and cum(163) == 101 and cum(162, "3") < 100 and cum(162, "6") < 100

# sol1: why 1 first: 10-19 and 100+ start with 1
assert all(str(n)[0] == "1" for n in list(range(10, 20)) + list(range(100, 163)))
# 1-99: units 10 (1,11,...,91), tens 10 (10-19), total 20, 80 left
assert sum(1 for n in range(1, 100) if n % 10 == 1) == 10 == len([1, 11, 21, 31, 41, 51, 61, 71, 81, 91])
assert sum(1 for n in range(1, 100) if (n // 10) % 10 == 1) == 10
assert cum(99) == 20 and 100 - 20 == 80
# blocks
blk = lambda a, b: sum(ones(n) for n in range(a, b + 1))
assert sum(1 for n in range(100, 110)) == 10 and ones(101) - 1 == 1          # ten leading ones + last 1 of 101
assert blk(100, 109) == 11 and 20 + 11 == 31
assert blk(110, 119) == 21 == 10 + 10 + 1 and ones(111) == 3 and 31 + 21 == 52
for a in (120, 130, 140, 150):
    assert blk(a, a + 9) == 11
assert [cum(n) for n in (129, 139, 149, 159)] == [63, 74, 85, 96]
# finish
assert 100 - 96 == 4 and ones(160) == 1 and cum(160) == 97 and ones(161) == 2 and cum(161) == 99
assert ones(162) == 1 and cum(162) == 100 and ones(163) >= 1
# quick check: zeros 26, twos 37, no other digit reaches 40
assert cum(162, "0") == 26 and cum(162, "2") == 37
assert max(cum(162, d) for d in "023456789") < 40

# sol2: by place up to 162
units = sum(1 for n in range(1, 163) if n % 10 == 1)
tens = sum(1 for n in range(1, 163) if (n // 10) % 10 == 1)
hund = sum(1 for n in range(1, 163) if n // 100 == 1)
assert units == 17 and [n for n in range(1, 163) if n % 10 == 1][-1] == 161
assert tens == 20 and [n for n in range(1, 163) if (n // 10) % 10 == 1] == list(range(10, 20)) + list(range(110, 120))
assert hund == 63 == 162 - 100 + 1 and 17 + 20 + 63 == 100

# traps
# 163: count 111 as only two ones -> through 162 only 99 used, 163 seems printable (total 100)
miscount = lambda n: sum(2 if k == 111 else ones(k) for k in range(1, n + 1))
assert miscount(162) == 99 and miscount(163) == 100 and miscount(164) == 101   # so you'd stop at 163
# 161: stop one page early; 162 uses copy number 100, allowed (100 <= 100)
assert cum(161) == 99 and cum(162) == 100 <= 100
# 150: only 86 used, 14 left
assert cum(150) == 86 and 100 - 86 == 14
# 199: leading ones only, one per page from 100: 100..199 is 100 pages
assert len(range(100, 200)) == 100 and cum(99) == 20 and ones(101) == 2

# variant: 50 copies -> 118
vlast, vblock = simulate(50)
assert vlast == 118 and vblock == "119" and cum(118) == 50 and cum(119) == 52 and ones(119) == 2
assert cum(99) == 20 and blk(100, 109) == 11 and cum(109) == 31
assert ones(110) == 2 and cum(110) == 33 and ones(111) == 3 and cum(111) == 36
assert [cum(n) for n in range(112, 119)] == [38, 40, 42, 44, 46, 48, 50]
assert all(ones(n) == 2 for n in range(112, 120))
assert max(cum(118, d) for d in "023456789") < 50   # the 1 still runs out first

# Off-scale: no figure lengths; the intro bins show "x100" and a page; nothing is a ruler.
print("all checks pass: answer 162 (choice C), variant 118")
