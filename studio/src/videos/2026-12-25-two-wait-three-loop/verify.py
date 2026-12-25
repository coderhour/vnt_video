"""Checks every number in the script. Run from anywhere."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def divide(n):
    """Long division 1/n -> (waiting digits, block, remainders up to and including the first repeat)."""
    r, seen, digits, rems = 1, {}, "", []
    while r and r not in seen:
        seen[r] = len(digits)
        rems.append(r)
        digits += str(10 * r // n)
        r = 10 * r % n
    if not r:
        return digits, "", rems + [0]
    return digits[:seen[r]], digits[seen[r]:], rems + [r]


def shape(n):
    w, b, _ = divide(n)
    return len(w), len(b)


# answer and choices
fits = [n for n in range(1, 100 * 999 + 1) if 99900 % n == 0 and shape(n) == (2, 3)]
assert next(n for n in range(1, 2000) if shape(n) == (2, 3)) == 108 == 4 * 27
assert [shape(n) for n in (54, 108, 135, 148, 675)] == [(1, 3), (2, 3), (1, 3), (2, 3), (2, 3)]
assert (54, 135, 148, 675) == (2 * 27, 5 * 27, 4 * 37, 25 * 27)
assert divide(54) == ("0", "185", [1, 10, 46, 28, 10])
assert divide(108) == ("00", "925", [1, 10, 100, 28, 64, 100])
assert [divide(n)[:2] for n in (135, 148, 675)] == [("0", "074"), ("00", "675"), ("00", "148")]

# Solution 1: the tile argument, as an iff over every n below 3000 and every divisor of 99900
assert 100 * 999 == 99900 == 2**2 * 5**2 * 3**3 * 37
for n in {*range(1, 3000), *(d for d in range(1, 99901) if 99900 % d == 0)}:
    rule = 99900 % n == 0 and (n % 4 == 0 or n % 25 == 0) and (n % 27 == 0 or n % 37 == 0)
    assert (shape(n) == (2, 3)) == rule
    if 9990 % n == 0:
        assert shape(n)[0] <= 1 or not shape(n)[1]
    if 900 % n == 0:
        assert shape(n)[1] <= 1
assert min(fits) == 108
assert F(123, 999) * 1000 - F(123, 999) == 123

# intro examples
assert divide(7)[:2] == ("", "142857") and divide(12)[:2] == ("08", "3")

# variant: 3 waiting, block of 2
assert next(n for n in range(1, 2000) if shape(n) == (3, 2)) == 88 == 8 * 11
assert divide(88)[:2] == ("011", "36") and divide(72)[:2] == ("013", "8") and 99 == 3 * 3 * 11

# bank
if BANK.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-887":
                return o
            o = o.values()
        elif not isinstance(o, list):
            return None
        return next((r for r in map(find, o) if r), None)

    q = find(json.loads(BANK.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(108\)"

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(x, x)) <= 100 for x in lines)
assert [x for x in lines if "Vantee" in x] == ["Hi, I'm Vantee."]
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("ok:", len(lines), "lines; answer 108 (B), variant 88; title", len(meta["title"]))
