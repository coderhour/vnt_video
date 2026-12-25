"""Largest k with 2^k | 51*...*100 -> 50 (D). Variant 31*...*60 -> 30."""
QID = "c1-654"
import json, os, re
from itertools import combinations
H = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(os.path.join(H, "narration.json")))
say = {s["id"]: s["lines"] for s in N["scenes"]}
Q = next(q for q in json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json"))["questions"] if q["id"] == QID)
choices = [int(c.strip("\\()")) for c in Q["choices"]]
def cap(l): return N["captions"].get(l)
W = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TN = {t: 20 + 10 * i for i, t in enumerate("twenty thirty forty fifty sixty seventy eighty ninety".split())}
def nums(line):
    """every number spoken in a line, in order"""
    out = []; cur = None
    for w in re.findall(r"[a-z]+(?:-[a-z]+)?|[,.:;?!]", line.lower().replace("<short pause>", "")):
        a = w.split("-")
        v = W.index(w) if w in W else TN[w] if w in TN else TN[a[0]] + W.index(a[1]) if len(a) == 2 and a[0] in TN and a[1] in W else None
        if w == "hundred" and cur is not None: cur *= 100
        elif v is not None:
            if cur is not None and cur >= 100 and cur % 100 == 0: cur += v
            else:
                if cur is not None: out.append(cur)
                cur = v
        else:
            if cur is not None: out.append(cur)
            cur = None
    return out + ([cur] if cur is not None else [])
def line(scene, start):
    m = [l for l in say[scene] if l.startswith(start)]; assert len(m) == 1, (scene, start); return nums(m[0])

from math import prod
def v2(n):
    c = 0
    while n % 2 == 0: n //= 2; c += 1
    return c
mult = lambda lo, hi, m: [n for n in range(lo, hi + 1) if n % m == 0]
layers = lambda lo, hi: [len(mult(lo, hi, 2**i)) for i in range(1, 9) if mult(lo, hi, 2**i)]
assert choices == [25, 47, 49, 50, 97] == line("question", "The choices")
P = prod(range(51, 101)); assert v2(P) == 50 == choices[Q["correct_index"]] and Q["correct_index"] == 3
L = layers(51, 100); assert L == [25, 13, 6, 3, 2, 1] and sum(L) == 50
assert line("sol1-layers", "Add the layers") == L
assert all(len(mult(a, a + 9, 2)) == 5 for a in range(51, 100, 10)) and len(range(51, 100, 10)) == 5
assert v2(12) == 2 and v2(52) == 2 and 52 == 4 * 13
m4 = mult(51, 100, 4); assert (m4[0], m4[-1]) == (52, 100) and 100 == 4 * 25 and 25 - 13 + 1 == 13 == len(m4)
assert line("sol1-layers", "Multiples of eight:") == [8] + mult(51, 100, 8) + [6]
assert line("sol1-layers", "Multiples of sixteen:") == [16] + mult(51, 100, 16) + [3]
assert line("sol1-layers", "Multiples of thirty-two:") == [32] + mult(51, 100, 32) + [2]
assert mult(51, 100, 64) == [64] and 2 * 64 == 128
# top minus bottom
top, bot = layers(1, 100), layers(1, 50)
assert top == [100 // 2**i for i in range(1, 7)] == [50, 25, 12, 6, 3, 1] and bot == top[1:]
assert line("sol2", "Divide by four") == [4, 8, 16, 32, 64] + top[1:]
assert line("sol2", "Now divide fifty") == [50, 2, 4, 8, 16, 32] + bot
assert 32 <= 50 < 64 <= 100 < 128  # why the two lists stop
assert sum(top) - sum(bot) == 50
# traps
assert L[0] == choices[0] and sum(bot) == choices[1] == v2(prod(range(1, 51))) and sum(L[:-1]) == choices[2] and sum(top) == choices[4] == v2(prod(range(1, 101)))
assert v2(64) > 1
# variant
V = layers(31, 60); assert V == [15, 8, 4, 2, 1] and sum(V) == 30 == v2(prod(range(31, 61)))
assert line("variant-answer", "Fifteen plus") == V
m4 = mult(31, 60, 4); assert (m4[0], m4[-1]) == (4 * 8, 4 * 15)
assert line("variant-answer", "Multiples of eight:") == [8] + mult(31, 60, 8) + [4]
assert line("variant-answer", "Multiples of sixteen:") == [16] + mult(31, 60, 16) + [2, 32, 1, 2, 64]
print("ok: 50 (D), variant 30")
