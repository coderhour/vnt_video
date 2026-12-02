"""verify.py for 2026-12-01-hub-town-routes (amc_practice_amc8_counting_template:c1-481).
Wheel graph: rim A,P,Q,B,R,S (in order), hub O joined to all. Count simple paths A->B."""
import itertools

def wheel(n):
    rim = [f"T{i}" for i in range(n)]
    adj = {t: set() for t in rim + ["O"]}
    for i in range(n):
        a, b = rim[i], rim[(i + 1) % n]
        adj[a].add(b); adj[b].add(a); adj[a].add("O"); adj["O"].add(a)
    return rim, adj

def paths(adj, s, t):
    out = []
    def go(p):
        if p[-1] == t:
            out.append(tuple(p)); return
        for x in adj[p[-1]]:
            if x not in p:
                go(p + [x])
    go([s])
    return out

# --- main question: 6 rim towns, A=T0, P=T1, Q=T2, B=T3, R=T4, S=T5
rim, adj = wheel(6)
name = dict(zip(rim, "APQBRS")); name["O"] = "O"
ps = [''.join(name[x] for x in p) for p in paths(adj, "T0", "T3")]
choices = [15, 17, 19, 21, 23]; correct_index = 3
assert len(ps) == 21 == choices[correct_index], len(ps)

skip = [p for p in ps if "O" not in p]
assert sorted(skip) == ["APQB", "ASRB"]                     # two skip the hub
thru = [p for p in ps if "O" in p]
assert all(p.count("O") == 1 for p in thru)
def entry(p): return p[p.index("O") - 1]
def exit_(p): return p[p.index("O") + 1]
by_entry = {e: sum(1 for p in thru if entry(p) == e) for e in "APQRS"}
assert by_entry == {"A": 5, "P": 4, "S": 4, "Q": 3, "R": 3}, by_entry
assert "B" not in {entry(p) for p in thru}
assert 2 + 5 + 2 * 4 + 2 * 3 == 21
assert 2 + 5 + 8 + 6 == 21

# narration ways-on lists
fromA = sorted(p[1:] for p in thru if entry(p) == "A")
assert fromA == sorted(["OB", "OQB", "ORB", "OPQB", "OSRB"])
fromP = sorted(p[2:] for p in thru if entry(p) == "P")
assert fromP == sorted(["OB", "OQB", "ORB", "OSRB"])
fromQ = sorted(p[3:] for p in thru if entry(p) == "Q")
assert fromQ == sorted(["OB", "ORB", "OSRB"])

# Solution 2: entry x exit table
ins = {"A": "A", "P": "AP", "Q": "APQ", "S": "AS", "R": "ASR"}
outs = {"B": "B", "Q": "QB", "P": "PQB", "R": "RB", "S": "SRB"}
assert len(ins) * len(outs) == 25
clash = [(i, o) for i in ins for o in outs if set(ins[i]) & set(outs[o])]
assert sorted(clash) == sorted([("P", "P"), ("Q", "P"), ("Q", "Q"), ("S", "S"), ("R", "S"), ("R", "R")]), clash
ok = {ins[i] + "O" + outs[o] for i in ins for o in outs if (i, o) not in clash}
assert ok == set(thru) and 25 - 6 == 19 == len(thru) and 19 + 2 == 21

# --- traps (none in bank choice_notes; spoken as "that's what you'd get if you...")
assert 21 - 2 == 19                       # C: forgot the two that skip the hub
assert 21 - (3 + 3) == 15 == 2 + 5 + 8    # A: never turned in at Q or R
assert 2 + 5 + 8 + 2 == 17                # B: from Q/R only straight to B (1 each)
assert 2 + 5 + 8 + 8 == 23                # E: gave Q and R four ways on each
assert 23 - 21 == 2

# --- variant: 8 rim towns, A and B opposite (3 towns between on each side)
rim8, adj8 = wheel(8)
vp = paths(adj8, "T0", "T4")
assert len(vp) == 39
vskip = [p for p in vp if "O" not in p]; assert len(vskip) == 2
def ent(p): return p[p.index("O") - 1]
ve = {}
for p in vp:
    if "O" in p:
        ve[ent(p)] = ve.get(ent(p), 0) + 1
assert ve["T0"] == 7 == 1 + 6
assert ve["T1"] == ve["T7"] == 6 == 1 + 2 + 3
assert ve["T2"] == ve["T6"] == 5
assert ve["T3"] == ve["T5"] == 4
assert 6 + 5 + 4 == 15 and 2 + 7 + 2 * 15 == 39
assert 39 not in choices or True
print("all checks pass: answer 21 (index 3), variant 39")
