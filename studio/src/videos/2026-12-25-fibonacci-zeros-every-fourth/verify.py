"""Checks for 2026-12-25-fibonacci-zeros-every-fourth: every number in the script and brief."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]

F = [0, 1, 1]
while len(F) <= 1000:
    F.append(F[-1] + F[-2])

# --- the question, by brute force on the real numbers
hits = [n for n in range(1, 1001) if F[n] % 3 == 0 and F[n] % 9]
assert len(hits) == 167
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c4-057":
                return x
            x = list(x.values())
        if isinstance(x, list):
            return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(167\)"
assert len(str(F[1000])) == 209 and F[1000] % 3 == 0 and F[1000] % 9 != 0

# --- solution 1: the loops
def loop(m, k):
    return [F[n] % m for n in range(1, k + 1)]
B1 = [1, 1, 2, 3, 5, 8, 4, 3, 7, 1, 8, 0]
B2 = [8, 8, 7, 6, 4, 1, 5, 6, 2, 8, 1, 0]
assert loop(3, 10) == [1, 1, 2, 0, 2, 2, 1, 0, 1, 1]
assert loop(9, 26) == B1 + B2 + [1, 1]
threes = [n for n in range(1, 1001) if F[n] % 3 == 0]
nines = [n for n in range(1, 1001) if F[n] % 9 == 0]
assert threes == list(range(4, 1001, 4)) and len(threes) == 250
assert nines == list(range(12, 1001, 12)) and len(nines) == 83 and nines[-1] == 996
assert set(nines) < set(threes) and divmod(1000, 12) == (83, 4) and 250 - 83 == 167
assert F[4] == 3 and F[8] == 21 and F[12] == 144 == 9 * 16

# --- solution 2: every block is 8 times the block before (mod 9)
assert B2 == [8 * r % 9 for r in B1]
assert all(F[n + 12] % 9 == 8 * F[n] % 9 for n in range(1, 989))
for r in range(9):
    assert (8 * r % 9 == 0) == (r == 0) and (8 * r % 3 == 0) == (r % 3 == 0)
assert [n for n in hits if n <= 12] == [4, 8]
assert sum(n <= 996 for n in hits) == 166 and [n for n in hits if n > 996] == [1000]

# --- traps
assert 250 - len(range(8, 1001, 8)) == 125 and F[8] % 9 == 3

# --- variant: first 100, multiples of 2 but not of 4
assert loop(2, 5) == [1, 1, 0, 1, 1] and loop(4, 8) == [1, 1, 2, 3, 1, 0, 1, 1]
assert sum(F[n] % 2 == 0 for n in range(1, 101)) == 33
assert sum(F[n] % 4 == 0 for n in range(1, 101)) == 16
assert sum(F[n] % 2 == 0 and F[n] % 4 != 0 for n in range(1, 101)) == 17

# --- the giant's digits on screen are the real first digits of F_1000
tsx = (HERE / "Composition.tsx").read_text()
digits = tsx.split("const DIGITS = '")[1].split("'")[0]
assert len(digits) >= 40 and str(F[1000]).startswith(digits)

# --- script format
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and all(len(l) <= 112 for l in lines), [l for l in lines if len(l) > 112]
assert set(nar["captions"]) <= set(lines) and all(len(c) <= 100 for c in nar["captions"].values())
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print(f"all checks pass, {len(lines)} lines")
