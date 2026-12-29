"""10 coins, turn exactly 3 per move, all tails: 4 moves (B). Variant: 14 coins -> 6."""
QID = "c1-860"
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

def bfs(n, k=3, start=None):
    """distances over the number of heads (coins are interchangeable, so this is the full search)"""
    d = {start if start is not None else n: 0}; q = list(d)
    for h in q:
        for a in range(k + 1):
            if a <= h and k - a <= n - h:
                x = h - a + (k - a)
                if x not in d: d[x] = d[h] + 1; q.append(x)
    return d
assert choices == [3, 4, 5, 6, 10] == line("question", "Is it")
assert bfs(10)[0] == 4 == choices[Q["correct_index"]] and Q["correct_index"] == 1
# full search on real coin patterns, layer by layer
masks = [sum(1 << i for i in c) for c in combinations(range(10), 3)]
S, seen, m = {1023}, {1023}, 0
while 0 not in S: S = {s ^ x for s in S for x in masks} - seen; seen |= S; m += 1
assert m == 4
# counting turns
assert 3 * 3 == 9 < 10 and 4 * 3 == 12 and 12 - 10 == 2
# with 12 turns and every coin odd, one coin takes both extras
odd12 = set()
def go(left, coins, lo, acc):
    if coins == 0:
        if left == 0: odd12.add(tuple(acc))
        return
    for t in range(lo, left + 1, 2): go(left - t, coins - 1, t, acc + [t])
go(12, 10, 1, []); assert odd12 == {(1,) * 9 + (3,)}
moves = [(1, 2, 3), (1, 4, 5), (1, 6, 7), (8, 9, 10)]
cnt = {i: sum(i in x for x in moves) for i in range(1, 11)}
assert cnt == {1: 3, **{i: 1 for i in range(2, 11)}}
b = "sol1-build"
assert line(b, "Move one")[1:] == [1, 2, 3] and line(b, "Next move") == [1, 4, 5, 1, 6, 7] and line(b, "The last move") == [8, 9, 10]
def ok(path, n):  # legal head counts, one move per step
    return all(any(a <= x and 3 - a <= n - x and x - a + 3 - a == y for a in range(4)) for x, y in zip(path, path[1:]))
path = line("sol2", "Then turn")[1:6]; assert path == [10, 7, 4, 3, 0] and ok(path, 10)
assert [h for h in range(11) if ok([h, 0], 10)] == [3] and 4 - 2 + 1 == 3
# traps
assert 10 // 3 == choices[0] and 10 % 3 == 1
g = [10]
while g[-1] >= 3: g.append(g[-1] - 3)
assert line("traps", "Choice D")[1:] == [3] + g and g == [10, 7, 4, 1]
assert ok([1, 2, 3, 0], 10) and bfs(10, start=1)[0] == 3 and len(g) - 1 + 3 == choices[3]
assert {abs(3 - 2 * a) for a in range(4)} == {1, 3}
odd_reach = {10}
for _ in range(5): odd_reach = {y for x in odd_reach for y in range(11) if ok([x, y], 10)}
assert 0 not in odd_reach and all(x % 2 for x in odd_reach)
assert choices[4] == 10
# variant
assert bfs(14)[0] == 6 and 4 * 3 == 12 < 14 and 5 * 3 == 15 and 6 * 3 - 14 == 4
vp = line("variant-answer", "Fourteen, eleven"); assert vp == [14, 11, 8, 5, 4, 3, 0] and ok(vp, 14)
# coins drawn in sol2 (0-based, as in Composition.tsx): exactly three per move, head counts match the chain
up = [1] * 10; drawn = [10]
for mv in [(0, 1, 2), (3, 4, 5), (0, 6, 7), (0, 8, 9)]:
    assert len(set(mv)) == 3
    for i in mv: up[i] ^= 1
    drawn.append(sum(up))
assert drawn == path
# tally boxes at the end of sol1-turns
assert 3 + 9 * 1 == 4 * 3
print("ok: 4 (B), variant 6")
