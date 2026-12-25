"""Checks every number used in narration.json / brief.md (amc_practice_amc10_number_theory_template:c4-026)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def digits(n, b):
    s = ""
    while n:
        s = str(n % b) + s
        n //= b
    return s


def pal(n, b):
    return digits(n, b) == digits(n, b)[::-1]


# Answer, and the bank's key
winners = [n for n in range(1, 200) if pal(n, 3) and pal(n, 4)]
assert winners == [1, 2, 10, 130] and sum(winners) == 143
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-026":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for x in o if (r := find(x))), None)
    q = find(json.loads(bank.read_text()))
    assert "143" in q["choices"][q["correct_index"]] and q["correct_index"] == 2

# Example: 5
assert (digits(5, 3), digits(5, 4)) == ("12", "11")

# Solution 1: the list, built from its place-value pairs
rows = {
    1: [1, 2],
    2: [4, 8],
    3: [10 * a + 3 * m for a in (1, 2) for m in range(3)],
    4: [28 * a + 12 * m for a in (1, 2) for m in range(3)],
    5: [n for a in (1, 2) for b in range(3) for m in range(3) if (n := 82 * a + 30 * b + 9 * m) < 200],
}
assert rows[3] == [10, 13, 16, 20, 23, 26] and rows[4] == [28, 40, 52, 56, 68, 80]
assert rows[5] == [82, 91, 100, 112, 121, 130, 142, 151, 160, 164, 173, 182, 194]
L = sum(rows.values(), [])
assert L == [n for n in range(1, 200) if pal(n, 3)] and len(L) == 29
assert all(len(digits(n, 3)) == k for k, r in rows.items() for n in r)
gone = [n for n in L if n % 4 == 0]
assert gone == [4, 8, 16, 20, 28, 40, 52, 56, 68, 80, 100, 112, 160, 164] and len(gone) == 14
assert set(rows[4]) <= set(gone)
left = [n for n in L if n % 4]
assert left == [1, 2, 10, 13, 23, 26, 82, 91, 121, 130, 142, 151, 173, 182, 194]
base4 = {10: "22", 13: "31", 23: "113", 26: "122", 82: "1102", 91: "1123", 121: "1321", 130: "2002",
         142: "2032", 151: "2113", 173: "2231", 182: "2312", 194: "3002"}
assert all(digits(n, 4) == s for n, s in base4.items()) and set(base4) == set(left) - {1, 2}
ends = [n for n in left if n >= 64 and digits(n, 4)[0] != digits(n, 4)[-1]]
assert ends == [82, 91, 151, 173, 194]
assert [n for n in left if n >= 64 and n not in ends] == [121, 130, 142, 182]

# Solution 2: four-digit base-4 palindromes are multiples of 5
assert all(n % 5 == 0 for n in range(64, 256) if pal(n, 4)) and 4**3 == 64 and 4**4 == 256
assert len(rows[5]) == 13 and all(len(digits(n, 4)) == 4 for n in rows[5])
assert [n for n in rows[5] if n % 5 == 0] == [100, 130, 160]
assert (digits(100, 4), digits(160, 4)) == ("1210", "2200")

# Traps
assert 143 - 10 == 133 and 143 - 1 == 142 and 143 + 10 == 153 and 143 + 130 == 273
assert digits(10, 3) == "101" and digits(130, 3) == "11211"

# Variant: below 50, bases 3 and 5
v = [n for n in range(1, 50) if pal(n, 3) and pal(n, 5)]
assert v == [1, 2, 4, 26] and sum(v) == 33
small = [n for n in L if n < 50]
assert small == [1, 2, 4, 8, 10, 13, 16, 20, 23, 26, 28, 40] and len(small) == 12
assert [n for n in small if n % 5 == 0] == [10, 20, 40]
assert [digits(n, 5) for n in (8, 13, 16, 23, 26, 28)] == ["13", "23", "31", "43", "101", "103"]

# Script shape
lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 112 for l in lines), [l for l in lines if len(l) > 112]
print("all checks passed;", len(lines), "lines")
