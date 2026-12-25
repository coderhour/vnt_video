import json
def bank(f,i): return next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'))['questions'] if q['id']==i)
def vals(q): return [int(c.strip('\\() ')) for c in q['choices']]

from itertools import combinations, combinations_with_replacement as cwr
q=bank('amc_practice_amc8_arithmetic_template','c1-780'); ch=vals(q)
S=lambda k:{t for t in combinations(range(-k,k+1),3) if sum(t)==0}
neg=lambda t:tuple(sorted(-x for x in t))
s=S(4); z={t for t in s if 0 in t}; w=s-z
assert len(s)==8==ch[q['correct_index']] and q['correct_index']==2 and ch==[4,6,8,12,16]
assert z=={(-i,0,i) for i in range(1,5)}
lone_neg={t for t in w if t[1]>0}; lone_pos=w-lone_neg
assert lone_neg=={(-3,1,2),(-4,1,3)} and lone_pos=={(-2,-1,3),(-3,-1,4)}=={neg(t) for t in lone_neg}
big={m:{t[:2] for t in s if t[2]==m} for m in range(-4,5)}
assert big[4]=={(-4,0),(-3,-1)} and big[3]=={(-3,0),(-2,-1),(-4,1)} and big[2]=={(-2,0),(-3,1)} and big[1]=={(-1,0)}
assert not any(big[m] for m in range(-4,1)) and 2+3+2+1==8
# traps: 4 = zero sets; 6 = zero sets + lone-negative sets; 12 = 8 + sets with one card used twice; 16 = 2 x 8
rep={t for t in cwr(range(-4,5),3) if sum(t)==0 and len(set(t))==2}
assert (-2,-2,4) in rep and len(rep)==4
assert ch[0]==len(z) and ch[1]==len(z)+len(lone_neg) and ch[3]==len(s)+len(rep) and ch[4]==2*len(s)
assert all(neg(t)==t for t in z)
v=S(5); vz={t for t in v if 0 in t}; vn={t for t in v-vz if t[1]>0}
assert len(v)==13 and len(vz)==5 and vn=={(-3,1,2),(-4,1,3),(-5,1,4),(-5,2,3)} and len(v-vz-vn)==4
print('OK 8, variant 13')
