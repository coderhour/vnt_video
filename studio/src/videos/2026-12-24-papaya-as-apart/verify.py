"""PAPAYA, no two A's touching, amc_practice_amc8_counting_template:c1-238."""
import json
from itertools import permutations,combinations
from math import comb
b=json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))
Q=next(q for q in (b if isinstance(b,list) else b["questions"]) if q["id"]=="c1-238")
ch=[int(c.strip("\\()")) for c in Q["choices"]]
assert ch==[6,12,18,24,60]
def rows(w): return {"".join(p) for p in permutations(w)}
def good(w): return {r for r in rows(w) if "AA" not in r}
G=good("PAPAYA")
assert len(G)==12==ch[Q["correct_index"]] and "PAPAYA" in G
# solution 1: letter rows, gaps, and the two-way match
L=rows("PPY"); assert len(L)==3 and {r.index("Y") for r in L}=={0,1,2}
def fill(r,gs): return "".join(("A" if i in gs else "")+(r[i] if i<len(r) else "") for i in range(len(r)+1))
built=[fill(r,g) for r in L for g in combinations(range(4),3)]
assert len(built)==len(set(built))==12 and set(built)==G and comb(4,3)==4 and 2+2==4
# solution 2: the spot sets, sorted by where the spare spot goes
sets={tuple(i+1 for i,c in enumerate(r) if c=="A") for r in G}
assert sets=={(1,3,5),(2,4,6),(1,4,6),(1,3,6)}
assert all(sum(tuple(i+1 for i,c in enumerate(r) if c=="A")==t for r in G)==3 for t in sets)
tight=[1,3,5]; assert {tuple(x+(i>=k) for i,x in enumerate(tight)) for k in range(4)}==sets and tight[-1]==5
# traps as spoken
assert len(rows("PAPAYA"))==60==ch[4]
assert len(list(permutations("PQY")))*4==24==ch[3]==2*12
assert comb(4,2)==6 and 3*6==18==ch[2]
every2=[t for t in sets if t[1]-t[0]==t[2]-t[1]==2]
assert sorted(every2)==[(1,3,5),(2,4,6)] and len(every2)*3==6==ch[0]
assert max(b-a for t in sets for a,b in zip(t,t[1:]))-1==2
# trap D card: P's told apart (P, Q): 24 rows, each true row exactly twice; the card shows PAPAYA with its P's swapped
D=[r for r in rows("PAQAYA") if "AA" not in r]
assert len(D)==24 and all([r.replace("Q","P") for r in D].count(g)==2 for g in G) and {"PAQAYA","QAPAYA"}<=set(D)
# solution 2: the Y steps through the open spots of set 1 3 5, P's in the other two
assert {"AYAPAP","APAYAP","APAPAY"}=={r for r in G if r[0]==r[2]==r[4]=="A"}
# on-screen working in the video (C card, A card, solution 2 sets)
assert 3*2*1*4==24==12*2 and 6*3==18 and 2*3==6
assert {tuple(i+1 for i,c in enumerate(k) if c=="A") for k in ["A?A?AS","SA?A?A","AS?A?A","A?AS?A"]}==sets  # Composition.tsx SETS
# variant
assert len("BANDANA")==7 and len(good("BANDANA"))==120
assert len(rows("BNDN"))==12==4*3*2*1//2 and 3+2==5 and 5*4//2==10==comb(5,3)==comb(5,2) and 12*10==120
print("ok: 12 (B), variant 120")
