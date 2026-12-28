"""Verify 2026-12-24-nina-bead-bags (amc_practice_amc8_number_theory_template:c1-330): 5 green counts, choice D."""
import json
from math import gcd
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-330")
CH = [2, 3, 4, 5, 7]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 3
splits = lambda p, *piles: all(n % p == 0 for n in piles)
most = lambda *piles: max(p for p in range(1, min(piles) + 1) if splits(p, *piles))
good = [n for n in range(100, 201) if most(84, 126, n) == 14]
assert good == [112, 140, 154, 182, 196] and len(good) == 5 == CH[3]
assert 100 not in good and 200 not in good                         # "between" with or without the ends: same count
# solution 1
L = [n for n in range(100, 201) if n % 14 == 0]
assert L == [112, 126, 140, 154, 168, 182, 196] and len(L) == 7
assert 14 * 7 == 98 < 100 and 14 * 8 == 112 and 196 + 14 == 210 > 200
past = [p for p in range(15, 85) if 84 % p == 0]
assert past == [21, 28, 42, 84] and [p for p in past if 126 % p == 0] == [21, 42]
out = [n for n in L if n % 21 == 0]
assert out == [21 * 6, 21 * 8] == [126, 168] and 42 == 2 * 21 and [n for n in L if n % 42 == 0 and n not in out] == []
assert [n for n in L if n not in out] == good and 7 - 2 == 5
assert [n for n in range(100, 201) if n % 21 == 0 and n not in L] == [105, 147, 189]        # on-screen note
# solution 2
assert (84 // 14, 126 // 14) == (6, 9) and 14 * 14 == 196 and 14 * 3 == 42
K = [n // 14 for n in L]
assert K == list(range(8, 15)) and len(K) == 7 and gcd(6, 9) == 3
k_ok = [k for k in K if k % 3]
assert [k for k in K if k % 3 == 0] == [9, 12] and [14 * k for k in k_ok] == good
assert all((most(84, 126, 14 * k) == 14) == (gcd(6, 9, k) == 1) for k in range(1, 60))
# traps, as spoken
assert len(out) == 2 == CH[0]                                                              # A
kb = [k for k in K if gcd(k, 14) == 1]
assert kb == [9, 11, 13] and len(kb) == 3 == CH[1] and gcd(6, 9, 9) == 3 and most(84, 126, 14 * 9) == 42   # B
assert len([n for n in good if n <= 182]) == 4 == CH[2] and good[-1] == 196                # C
assert len(L) == 7 == CH[4] and [most(84, 126, n) for n in out] == [42, 42]                # E
# variant: 48 red, 72 blue, 50 to 150 green, most bags 12
v = [n for n in range(50, 151) if most(48, 72, n) == 12]
assert (48 // 12, 72 // 12) == (4, 6) and gcd(4, 6) == 2 and 12 * 4 == 48 < 50 and 12 * 13 == 156 > 150
vk = [k for k in range(1, 20) if 50 <= 12 * k <= 150]
assert vk == list(range(5, 13)) and [k for k in vk if k % 2] == [5, 7, 9, 11]
assert v == [12 * k for k in (5, 7, 9, 11)] == [60, 84, 108, 132] and len(v) == 4
# recap: bags * (colors in one bag) with no shared factor <=> bags is the most
for g in range(1, 7):
    for r in range(1, 9):
        for u in range(1, 9):
            for k in range(1, 9): assert (most(g * r, g * u, g * k) == g) == (gcd(r, u, k) == 1)
print("answer 5 (D); variant 4: all checks pass")
