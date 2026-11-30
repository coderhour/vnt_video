"""Verify c1-172: how many times is the digit 1 written from 1 to 2025? (answer 1613, choice D, index 3)."""
import json, subprocess

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc8_counting_template:c1-172"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]

def count(d, lo, hi):
    return sum(str(n).count(str(d)) for n in range(lo, hi + 1))

def place(d, lo, hi, p):  # digit d in place p (0 = ones) over lo..hi
    return sum(1 for n in range(lo, hi + 1) if n >= 10 ** p and (n // 10 ** p) % 10 == d)

ans = count(1, 1, 2025)
assert ans == 1613 == choices[q["correct_index"]], (ans, choices)
assert q["correct_index"] == 3 and choices == [613, 1600, 1603, 1613, 1623]

# asked: 11 has two ones, 111 three, 1111 four
assert str(11).count("1") == 2 and str(111).count("1") == 3 and str(1111).count("1") == 4

# Solution 1: blocks with padded zeros
pad = [f"{n:03d}" for n in range(0, 1000)]
assert len(pad) == 1000 and len("".join(pad)) == 3000
for p in range(3):
    for dig in "0123456789":
        assert sum(s[p] == dig for s in pad) == 100       # each digit 100 times per place
assert "".join(pad).count("1") == 300 == count(1, 1, 999)
assert f"{7:03d}" == "007" and f"{42:03d}" == "042"
assert count(1, 1000, 1999) == 1300 == 300 + 1000
assert sum(str(n)[1:].count("1") for n in range(1000, 2000)) == 300
assert count(1, 1, 1999) == 1600 == 300 + 300 + 1000
assert len(range(2000, 2026)) == 26
left_ones = [n for n in range(2000, 2026) if n % 10 == 1]
assert left_ones == [2001, 2011, 2021]
left_tens = [n for n in range(2000, 2026) if (n // 10) % 10 == 1]
assert left_tens == list(range(2010, 2020)) and len(left_tens) == 10
assert all(str(n)[:2] == "20" for n in range(2000, 2026))
assert count(1, 2000, 2025) == 13 == 3 + 10
assert str(2011).count("1") == 2
assert 1600 + 3 + 10 == 1613

# Solution 2: place by place over 1..2025
assert place(1, 1, 2025, 0) == 203 and (2021 - 1) == 2020 and 2020 // 10 == 202 and 202 + 1 == 203
assert place(1, 1, 2025, 1) == 210 == 20 * 10 + 10
assert place(1, 1, 2025, 2) == 200 == 100 + 100
assert place(1, 1, 2025, 3) == 1000
assert 203 + 210 + 200 + 1000 == 1613

# Traps (as spoken)
assert 203 + 210 + 200 == 613            # A: leave out thousands place (bank note)
assert 1613 - 1000 == 613
assert 1600 == count(1, 1, 1999)         # B: stop at 1999 (not in bank notes -> "what you'd get if")
assert 1613 - 1600 == 13
assert 1600 + 3 == 1603                  # C: leave out tens place in 2010-2019 (bank note)
assert 1600 + 3 + 20 == 1623             # E: count 2010s tens place twice (bank note)

# Variant: digit 2 from 1 to 2025 -> 635
v = count(2, 1, 2025)
assert count(2, 1, 999) == 300 and count(2, 1000, 1999) == 300 and count(2, 1, 1999) == 600
assert all(str(n)[0] in "1" for n in range(1000, 2000))
assert sum(1 for n in range(2000, 2026) if str(n)[0] == "2") == 26
assert [n for n in range(2000, 2026) if (n // 10) % 10 == 2] == list(range(2020, 2026))
assert [n for n in range(2000, 2026) if n % 10 == 2] == [2002, 2012, 2022]
assert all((n // 100) % 10 == 0 for n in range(2000, 2026))
assert v == 635 == 600 + 26 + 6 + 3
assert v not in choices
print("all checks pass: answer", ans, "variant", v)
