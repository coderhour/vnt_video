"""Checks every number in the video; 'stops' is decided by real long division, not by the 2/5 rule."""
import json
from math import gcd
from pathlib import Path


def stops(a, b):
    seen, r = set(), a % b
    while r and r not in seen:
        seen.add(r)
        r = r * 10 % b
    return r == 0


def digits(a, b, k):
    return str(a * 10**k // b).zfill(k)


def bottoms(total):
    return [b for b in range(1, total) if total - b < b and gcd(total - b, b) == 1 and stops(total - b, b)]


# the question
good = bottoms(999)
assert good == [500, 512, 625, 640, 800]
pairs = [(999 - b, b) for b in range(500, 999)]
assert len(pairs) == 499 and all(0 < a < b for a, b in pairs) and not 499 < 499
n_stop = sum(stops(a, b) for a, b in pairs)  # simplest form or not
assert n_stop == 21  # hook: "nearly all" of the 499 go on forever (478 do)
assert 999 == 3**3 * 37

# decimals shown on screen
for a, b, d in [(499, 500, "998"), (487, 512, "951171875"), (374, 625, "5984"), (359, 640, "5609375"), (199, 800, "24875")]:
    assert a + b == 999 and a * 10**len(d) == int(d) * b
assert 625 * 16 == 10000 and 374 * 16 == 5984
assert digits(1, 998, 12) == "001002004008" and digits(2, 997, 12) == "002006018054"
assert digits(3, 996, 12) == "003012048192" and digits(4, 995, 12) == "004020100502"
assert digits(373, 626, 6) == "595846"
assert not any(stops(*p) for p in [(1, 998), (2, 997), (3, 996), (4, 995), (373, 626)])
assert 333 + 666 == 999 and stops(333, 666) and gcd(333, 666) > 1   # stops, but not simplest form
assert gcd(375, 625) == 125 and 375 + 625 == 1000

# the reverse direction and the 'comes free' step
for b in range(2, 999):
    m = b
    for p in (2, 5):
        while m % p == 0:
            m //= p
    assert all(stops(a, b) == (m == 1) for a in (1, b - 1))
    if m == 1:
        assert gcd(999 - b, b) == 1 == gcd(333, b)


# doubling rows: the table, and exactly one landing per row
def rows(lo, hi):
    out, s = {}, 1
    while s <= hi:
        r = [s]
        while r[-1] * 2 <= hi:
            r.append(r[-1] * 2)
        hits = [x for x in r if x >= lo]
        assert len(hits) == 1
        out[s] = hits[0]
        s *= 5
    return out


assert rows(500, 998) == {1: 512, 5: 640, 25: 800, 125: 500, 625: 625} and 5**5 == 3125
assert sorted(rows(500, 998).values()) == good
assert all(500 <= 2 * x <= 998 for x in range(250, 500)) and all(2 * x >= 1000 for x in range(500, 999))

# wrong choices
assert len([b for b in good if b % 10 == 0]) == 3                      # A: only bottoms with a 2 and a 5
assert len([b for b in good if b >= 512]) == 4                         # B: 500 missed
assert len(good + [1000]) == 6 and 999 - 1000 == -1                    # D: 1000 let in
assert len([2**k for k in range(1, 20) if 2**k < 999]) == 9            # E: powers of two 2..512
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json"))
q = next(q for q in (bank if isinstance(bank, list) else bank["questions"]) if q["id"] == "c1-924")
assert q["choices"][q["correct_index"]] == r"\(5\)" and len(good) == 5

# variant: a + b = 333
var = bottoms(333)
assert var == [200, 250, 256, 320] and 333 == 3 * 3 * 37
assert rows(167, 332) == {1: 256, 5: 320, 25: 200, 125: 250} and 166 + 167 == 333

nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, [l for l in lines if len(l) > 100]
print("ok", len(lines), "lines; question", len(good), good, "; variant", len(var), var)
