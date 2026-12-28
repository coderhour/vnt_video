"""Verify 2026-12-28-self-powers-thousand-end-six (amc_practice_amc10_number_theory_template:c1-380).
For how many n in 1..1000 does n^n have units digit 6?  Choices 200,250,300,350,400, correct_index 2 (300)."""
import json
from pathlib import Path

ud = lambda n: pow(n, n, 10)
cyc = lambda d, k=4: [pow(d, e, 10) for e in range(1, k + 1)]
N = range(1, 1001)
good = [n for n in N if ud(n) == 6]
end = lambda *ds: [n for n in N if n % 10 in ds]
choices = [200, 250, 300, 350, 400]
assert len(good) == 300 == choices[2]
assert all(int(str(n ** n)[-1]) == ud(n) for n in range(1, 101))  # pow(.,.,10) really is the last digit

# asked
assert len(str(10 ** 3)) == 4 and 1000 ** 1000 == 10 ** 3000  # 3001 digits: "over three thousand"

# sol1
assert all(pow(16, e, 10) == pow(6, e, 10) == 6 for e in range(1, 60))
assert all(ud(n) % 2 == 1 for n in N if n % 2) and all(ud(n) == 0 for n in end(0))
assert all(len(end(d)) == 100 for d in range(10))
assert 6 * 6 == 36 and end(6)[:3] == [6, 16, 26] and end(6)[-1] == 996 and all(ud(n) == 6 for n in end(6))
assert cyc(4) == [4, 6, 4, 6] and end(4)[:3] == [4, 14, 24] and all(ud(n) == 6 for n in end(4))
assert cyc(2, 5) == [2, 4, 8, 6, 2] and cyc(8, 5) == [8, 4, 2, 6, 8]
assert all((ud(n) == 6) == (n % 4 == 0) for n in end(2, 8))
assert [n % 4 == 0 for n in (2, 12, 22, 32)] == [False, True, False, True]
assert 10 % 4 == 2 and all((n % 4 == 0) != ((n + 10) % 4 == 0) for n in N if n % 2 == 0)
assert [n % 4 == 0 for n in (8, 18, 28)] == [True, False, True]
good2, good8 = [n for n in end(2) if n in good], [n for n in end(8) if n in good]
assert len(good2) == len(good8) == 50 and 100 + 100 + 50 + 50 == 300

# sol2
assert 20 == 5 * 4 and all(ud(n) == ud(n + 20) for n in N)
# last digit + remainder mod 4 settle the ending
seen = {}
for n in N:
    assert seen.setdefault((n % 10, n % 4), ud(n)) == ud(n)
assert [n for n in range(1, 21) if ud(n) == 6] == [4, 6, 8, 12, 14, 16]
assert ud(2) == 4 and ud(18) == 4 and ud(10) == ud(20) == 0
assert 1000 == 50 * 20 and 50 * 6 == 300

# traps
assert len(end(4, 6)) == 200 and 12 ** 12 % 10 == 6                  # A
assert len(end(2, 4, 6, 8)) == 400 and 22 ** 22 % 10 == 4            # E
assert len(end(4, 6)) + len(good2) == 250                            # B: eights skipped
assert len(end(4, 6)) + len(good2) + len(end(8)) == 350              # D: eights not halved

# variant: 1..240, units digit 3 -> 24
V = range(1, 241)
v = [n for n in V if ud(n) == 3]
assert len(v) == 24 and v[:4] == [7, 13, 27, 33]
assert all(ud(n) == n % 10 for n in V if n % 10 in (1, 5)) and all(ud(n) % 2 == 0 for n in V if n % 2 == 0)
assert cyc(9) == [9, 1, 9, 1] and cyc(3) == [3, 9, 7, 1] and cyc(7) == [7, 9, 3, 1]
assert v == [n for n in V if (n % 10 == 3 and n % 4 == 1) or (n % 10 == 7 and n % 4 == 3)]
assert [n % 4 for n in (3, 13)] == [3, 1] and [n % 4 for n in (7, 17)] == [3, 1]
assert [n for n in range(1, 21) if ud(n) == 3] == [7, 13] and 240 == 12 * 20 and 12 * 2 == 24

# script shape
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in scenes["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(scenes["captions"]) <= set(lines)
print("answer", len(good), "| variant", len(v), "| lines", len(lines), "| all checks pass")
