"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def prime(n):
    return n > 1 and all(n % d for d in range(2, int(n**0.5) + 1))


P = [p for p in range(2, 200) if prime(p)]

# the question (p = 2 gives 0, which every positive integer divides)
assert (2 + 4) * (2 - 2) == 0
good = [p for p in P if p > 2 and len(divs((p + 4) * (p - 2))) == 4]
assert good == [5, 7, 13, 19, 43, 103, 109, 193]
bank = json.loads((Path("/home/brad/code/vnt/priv/quiz_banks") / "amc_practice_amc10_number_theory_template.json").read_text())


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c4-051" and "choices" in x:
            return x
        x = list(x.values())
    return next((r for v in x if (r := find(v))), None) if isinstance(x, list) else None


q = find(bank)
assert q["choices"][q["correct_index"]] == rf"\({len(good)}\)" == r"\(8\)"

# intro, asked, small cases
assert 191 * 197 == 37627 and divs(37627) == [1, 191, 197, 37627] and divs(6) == [1, 2, 3, 6]
assert 11 * 5 == 55 and divs(55) == [1, 5, 11, 55]
assert (3 + 4) * (3 - 2) == 7 and divs(7) == [1, 7]

# seats: from p = 5 on, four different divisors are always there; 17 is the example with a fifth
for p in P:
    if p >= 5:
        four = {1, p - 2, p + 4, (p - 2) * (p + 4)}
        assert len(four) == 4 and four <= set(divs((p - 2) * (p + 4)))
assert 17 - 2 == 15 and 3 in divs(15 * 21) and 3 not in {1, 15, 21, 315}
assert [p for p in P if p >= 5 and (p + 4) % (p - 2) == 0] == [5] and divs(27) == [1, 3, 9, 27]

# solution 1: list
twins = [p for p in P if p > 5 and prime(p - 2)]
assert twins == [7, 13, 19, 31, 43, 61, 73, 103, 109, 139, 151, 181, 193, 199] and len(twins) == 14
crossed = {p: p + 4 for p in twins if not prime(p + 4)}
assert crossed == {31: 35, 61: 65, 73: 77, 139: 143, 151: 155, 181: 185, 199: 203}
assert 77 == 7 * 11 and 143 == 11 * 13 and 203 == 7 * 29
kept = [p for p in twins if prime(p + 4)]
assert len(kept) == 7 and [5] + kept == good

# solution 2: shapes, then last digits
assert all((len(divs(n)) == 4) == (any(n == a * b for a in P for b in P if a < b) or any(n == a**3 for a in P)) for n in range(1, 400))
sieve = [p for p in range(8, 200) if p % 2 and p % 3 == 1 and p % 10 in (3, 9)]
assert sieve == [13, 19, 43, 49, 73, 79, 103, 109, 133, 139, 163, 169, 193, 199] and len(sieve) == 14
assert all(p % 3 == 1 and p % 10 in (3, 9) for p in good if p > 7)
assert sorted([*range(13, 200, 30), *range(19, 200, 30)]) == sieve  # +30 finds all fourteen
assert max(sieve) + 4 == 203 < 17 * 17 and all(m % d for p in sieve for m in (p - 2, p, p + 4) for d in (2, 3, 5))  # 7, 11, 13 are enough
out = {49: (49, 7, 7), 73: (77, 7, 11), 79: (77, 7, 11), 133: (133, 7, 19), 139: (143, 11, 13), 163: (161, 7, 23), 169: (169, 13, 13), 199: (203, 7, 29)}
assert all(n in (p - 2, p, p + 4) and n == a * b for p, (n, a, b) in out.items()) and len(out) == 8
left = [p for p in sieve if p not in out]
assert left == [13, 19, 43, 103, 109, 193] and [5, 7] + left == good

# wrong choices
assert len(kept) == 7  # B: p = 5 forgotten
assert len(left) == 6  # A: only the 3-or-9 endings
assert len(good + [3]) == 9  # D: p = 3 let in
assert len(good + [139, 199]) == 10  # E: 143 and 203 taken for primes

# variant (p + 2)(p - 4), primes 4 < p < 100
V = [p for p in P if 4 < p < 100]
v = [p for p in V if len(divs((p + 2) * (p - 4))) == 4]
assert v == [7, 11, 17, 41, 71] and (5 + 2) * (5 - 4) == 7 and 9 * 3 == 27
assert [p for p in V if p > 7 and prime(p - 4)] == [11, 17, 23, 41, 47, 71, 83]
assert {p: p + 2 for p in V if p > 7 and prime(p - 4) and not prime(p + 2)} == {23: 25, 47: 49, 83: 85}

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok", len(lines), "lines,", sum(len(l.split()) for l in lines), "words, title", len(meta["title"]))
