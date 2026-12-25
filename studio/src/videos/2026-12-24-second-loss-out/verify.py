"""Verify 2026-12-24-second-loss-out (amc_practice_amc8_counting_template:c1-342)."""
import json, math, pathlib, re, sys
from itertools import product
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
import tts


def bank(name, qid):
    d = json.loads(pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{name}.json").read_text())
    q = next(q for q in d["questions"] if q["id"] == qid)
    return [int(c.strip("\\()")) for c in q["choices"]], q["correct_index"]


def check_spoken(said):
    """Every number in every caption must equal the derived list in `said` (scene -> one list per line)."""
    n = json.loads((HERE / "narration.json").read_text())
    for s in n["scenes"]:
        want = said.get(s["id"], [[]] * len(s["lines"]))
        assert len(want) == len(s["lines"]), s["id"]
        for line, w in zip(s["lines"], want):
            c = n.get("captions", {}).get(line) or tts.caption(line, True)
            got = [int(x) for x in re.findall(r"\d+", c.replace("AMC 8", ""))]
            assert got == list(w), (s["id"], c, got, w)


from functools import lru_cache


def game_counts(teams, out_at):
    """Every possible play order: {champion's losses: set of total games}. State = how many live teams have 0, 1, ... losses."""
    @lru_cache(None)
    def go(state):
        if sum(state) == 1:
            return frozenset({(state.index(1), 0)})
        res = set()
        for lose, win in product(range(out_at), repeat=2):
            if not state[lose] or not state[win] or (lose == win and state[win] < 2):
                continue
            s = list(state)
            s[lose] -= 1
            if lose + 1 < out_at:
                s[lose + 1] += 1
            res |= {(c, g + 1) for c, g in go(tuple(s))}
        return frozenset(res)
    out = {}
    for c, g in go((teams,) + (0,) * (out_at - 1)):
        out.setdefault(c, set()).add(g)
    return out


C, ci = bank("amc_practice_amc8_counting_template", "c1-342")
T, K, champ = 16, 2, 1
R = game_counts(T, K)
assert R == {0: {30}, 1: {31}}                     # whatever the schedule
G = R[champ].copy().pop()
assert C == [15, 16, 30, 31, 32] and C[ci] == G and ci == 3
out = T - 1
assert out * K + champ == G
g2, g3 = (game_counts(n, K)[1].copy().pop() for n in (2, 3))
assert g2 == 3 and g3 == 5
assert all(game_counts(n + 1, K)[1].copy().pop() - game_counts(n, K)[1].copy().pop() == K for n in range(2, 16))
new = T - 2
assert g2 + new * K == G
assert C[0] == out and C[1] == T and C[2] == out * K and C[4] == out * K + K
VT, VK, vc = 10, 3, 2
V = game_counts(VT, VK)[vc]
assert V == {29}
v = V.copy().pop()
assert v not in C and (VT - 1) * VK + vc == v
check_spoken({
    "question": [[], [T], [], [], C],
    "sol1-count": [[T, out], [K], [out, K, out * K], [out * K], [G, G]],
    "sol2": [[], [2], [g2, g2], [K, g3], [K, K], [2, T, new, new, K, new * K], [g2, new * K, G], []],
    "traps": [[out, K], [T], [out * K], [out * K + K, K]],
    "variant": [[VT], [vc], []],
    "variant-answer": [[], [VT - 1, VK, (VT - 1) * VK], [vc, (VT - 1) * VK, vc], [v]],
    "recap": [[], [2], []],
})
print("ok: answer", G, "variant", v)
