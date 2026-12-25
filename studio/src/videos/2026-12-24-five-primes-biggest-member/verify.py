"""5 different primes sum 50, largest possible -> 29 (C). Variant: sum 62 -> 41."""
QID = "c1-973"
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

pr = [p for p in range(2, 70) if all(p % d for d in range(2, p))]
teams = lambda t, k=5: [c for c in combinations(pr, k) if sum(c) == t]
best = lambda t: max(max(c) for c in teams(t))
assert choices == [19, 23, 29, 31, 37] == line("question", "Is it")
assert best(50) == 29 == choices[Q["correct_index"]] and Q["correct_index"] == 2
assert line("asked", "A prime")[2:] == pr[:5]
assert pr[:4] == [2, 3, 5, 7] and sum(pr[:4]) == 17 and 50 - 17 == 33 == 3 * 11
assert max(p for p in pr if p <= 33) == 31 and 50 - 31 == 19 and max(p for p in pr if p < 31) == 29
s4 = sorted({sum(c) for c in combinations(pr, 4)})
assert s4[:2] == [17, 21] and not teams(19, 4) and teams(21, 4) == [(2, 3, 5, 11)]
assert min(sum(c) for c in combinations(pr, 4) if max(c) >= 11) == 21
assert line("sol1-test", "Check") == [2, 3, 5, 11, 29, 50] and sum([2, 3, 5, 11, 29]) == 50
# odd / even
assert all(2 in c for c in teams(50)) and 50 - 2 == 48 and 48 - 31 == 17 and 48 - 29 == 19
s3 = sorted((sum(c), c) for c in combinations(pr[1:], 3))
assert s3[:2] == [(15, (3, 5, 7)), (19, (3, 5, 11))] and s3[2][0] > 19
# traps
assert tuple(line("traps", "Choice A")[1:6]) in teams(50) and max(line("traps", "Choice A")[1:6]) == 19
assert tuple(sorted(line("traps", "Choice B"))) in teams(50) and max(line("traps", "Choice B")) == 23
assert not [c for c in teams(50) if max(c) in (31, 37)]
assert 2 + 3 + 7 + 7 == 19 and 50 - 37 == 13 < 17
# variant
assert best(62) == 41 and 62 - 17 == 45 == 5 * 9 and max(p for p in pr if p <= 45) == 43
assert 62 - 43 == 19 and max(p for p in pr if p < 43) == 41 and 62 - 41 == 21
print("ok: 29 (C), variant 41")
