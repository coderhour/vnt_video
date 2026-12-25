"""Checks every number in narration.json / brief.md for 2026-12-25-which-bases-divide."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
val = lambda digits, b: sum(int(c) * b**i for i, c in enumerate(reversed(digits)))
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]

# --- main question: brute force, far past the proven bound 2b+3 <= 165
bases = [b for b in range(4, 20001) if val("10103", b) % val("23", b) == 0]
assert bases == [4, 6, 15, 26, 81] and sum(bases) == 132
CHOICES = [51, 117, 126, 128, 132]
assert CHOICES.index(sum(bases)) == 4  # correct_index
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c3-021":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                r = find(x)
                if r:
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 4 and [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# --- hook and small tests
assert divmod(10103, 23) == (439, 6)
assert (val("10103", 4), val("23", 4)) == (275, 11) and 275 == 11 * 25
assert (val("10103", 5), val("23", 5)) == (653, 13) and divmod(653, 13) == (50, 3)
assert (val("10103", 6), val("23", 6)) == (1335, 15) and 1335 == 15 * 89

# --- solution 1: each row is an identity, checked at more points than its degree
for b in range(-20, 21):
    m, N = 2 * b + 3, b**4 + b**2 + 3
    r1 = -3 * b**3 + 2 * b**2 + 6
    r2 = 13 * b**2 + 12
    r3 = -39 * b + 24
    assert 2 * N == 2 * b**4 + 2 * b**2 + 6 and b**3 * m == 2 * b**4 + 3 * b**3 and 2 * N - b**3 * m == r1
    assert 2 * r1 == -6 * b**3 + 4 * b**2 + 12 and 3 * b**2 * m == 6 * b**3 + 9 * b**2 and 2 * r1 + 3 * b**2 * m == r2
    assert 2 * r2 == 26 * b**2 + 24 and 13 * b * m == 26 * b**2 + 39 * b and 2 * r2 - 13 * b * m == r3
    assert 2 * r3 == -78 * b + 48 and 39 * m == 78 * b + 117 and 2 * r3 + 39 * m == 165
    # --- solution 2
    assert m % 2 == 1 and 2 * b == m - 3 and (m - 3) ** 2 == m * (m - 6) + 9
    assert 16 * N == (2 * b) ** 4 + 4 * (2 * b) ** 2 + 48
    assert (16 * N - 165) % m == 0
assert ((-3) ** 4, 4 * (-3) ** 2, 16 * 3) == (81, 36, 48) and 81 + 36 + 48 == 165

assert 165 == 3 * 5 * 11 and divs(165) == [1, 3, 5, 11, 15, 33, 55, 165]
assert [(d - 3) // 2 for d in divs(165) if d >= 2 * 4 + 3] == bases
assert (4 + 6 + 15, 4 + 6 + 15 + 26) == (25, 51)

# --- traps: each wrong choice = the total with one base lost
assert {132 - 81: 51, 132 - 15: 117, 132 - 6: 126, 132 - 4: 128} == {51: 51, 117: 117, 126: 126, 128: 128}

# --- variant: 1000_b divisible by 25_b, b >= 6
var = [b for b in range(6, 20001) if val("1000", b) % val("25", b) == 0]
assert var == [10, 60] and sum(var) == 70 and 1000 == 25 * 40
assert divs(125) == [1, 5, 25, 125] and (-5) ** 3 == -125 and 2 * 6 + 5 == 17
assert [(d - 5) // 2 for d in divs(125) if d >= 17] == var
assert all((8 * b**3 + 125) % (2 * b + 5) == 0 for b in range(6, 500))

# --- script limits
f = HERE / "narration.json"
if f.exists():
    n = json.loads(f.read_text())
    lines = [l for s in n["scenes"] for l in s["lines"]]
    assert len(lines) <= 60 and set(n["captions"]) == set(lines)
    assert not [c for c in n["captions"].values() if len(c) > 105]
    assert not any(ch.isdigit() for l in lines for ch in l.replace("AMC 10", ""))
    print(len(lines), "lines")
print("all checks pass: answer 132 (E), variant 70")
