import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc, ArcArrow, COLT, Cd, Chime, GN, Pin, Pos, Ring, type It, MAIN, Tx, XMark, endOf, spot, wq, wt, win } from './parts';
import { Legend, MT } from './s1';

const RUN_BG = 'rgba(60,131,246,0.13)';
const NONE: It[] = Array.from({ length: 7 }, () => ({ c: -2 }));
const sc = (f: number, a: number) => 0.6 + 0.4 * ease(f, a, 10);

// ---------- runs ----------
export const Runs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tPair = wt(scene, 0, 'two grays');
  const tNo = wt(scene, 0, "can't");
  const tCut = wt(scene, 0, 'cut');
  const tArcs = wt(scene, 0, 'two runs');
  const tGp = wt(scene, 1, 'green and purple');
  const tX = wt(scene, 1, "can't");
  const tOne = wt(scene, 1, 'so each');
  const tAG = wt(scene, 2, 'all green');
  const tAP = wt(scene, 2, 'all purple');
  const items: It[] = NONE.map((x): It => ({ ...(x as NonNullable<It>) }));
  [0, 4].forEach((k) => {
    if (f >= tCut) items[k] = { c: 0, o: ease(f, tCut, 10), sc: sc(f, tCut) };
  });
  if (f >= tGp) {
    items[1] = { c: 1, o: ease(f, tGp, 8) };
    items[2] = { c: f >= tOne ? 1 : 2, o: ease(f, tGp + 6, 8), sc: f >= tOne && f < tOne + 8 ? 1.15 : 1 };
  }
  if (f >= tAG) items[3] = { c: 1, o: ease(f, tAG, 10) };
  if (f >= tAP) [5, 6].forEach((k, i) => (items[k] = { c: 2, o: ease(f, tAP + 6 * i, 10) }));
  const mid = spot(MAIN.cx, MAIN.cy, MAIN.R, 1.5);
  const arcO = ease(f, tArcs, 14);
  return (
    <>
      <Arc from={0.5} to={3.5} color={RUN_BG} o={arcO} />
      <Arc from={4.5} to={6.5} color={RUN_BG} o={arcO} />
      <Ring items={items} />
      <XMark x={mid.x + 60} y={mid.y - 20} a={tX} b={tOne} size={70} />
      <Cd x={1440} y={470} a={tPair} b={tCut + 6} w={560} color={C.amber}>
        <div style={{ display: 'flex', gap: 26, justifyContent: 'center', alignItems: 'center' }}>
          <MT c={0} />
          <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>+</span>
          <MT c={0} />
        </div>
        <div style={{ fontSize: 52, fontWeight: 900, color: COLT[0], marginTop: 8 }}>can't touch</div>
      </Cd>
      <Cd x={1440} y={470} a={tOne} color={C.blue} style={{ fontSize: 60, fontWeight: 900, color: C.blue, padding: '16px 44px' }}>1 run = 1 color</Cd>
      <XMark x={1440 + 250} y={470 - 100} a={tNo} b={tCut + 6} />
      <Tx x={440} y={430} a={wt(scene, 3, 'two purples')} size={56} weight={900} color={COLT[2]}>2 purples</Tx>
      <Tx x={650} y={565} a={wt(scene, 3, 'three greens')} size={56} weight={900} color={COLT[1]}>3 greens</Tx>
      <Legend a={-1} />
    </>
  );
};

// ---------- pin ----------
const A = [0, 1, 1, 1, 0, 2, 2];
const B = [0, 2, 2, 0, 1, 1, 1];
const AMB = '#c47d00';

const Chip: React.FC<{ y: number; a: number; b?: number; label: React.ReactNode; val: React.ReactNode }> = ({ y, a, b, label, val }) => (
  <Pos x={1000} y={y} a={a} b={b} anchor="l" style={{ background: C.card, borderRadius: 22, height: 84, boxSizing: 'border-box', padding: '0 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 48, fontWeight: 800 }}>
    <span>{label}</span>
    {val}
  </Pos>
);

export const Pinned: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tPin = wt(scene, 0, 'pin the three');
  const tArrow = at(scene, 1, 0.05);
  const tTog2 = wt(scene, 1, 'the purple run');
  const tEnd = wt(scene, 1, 'two ways');
  const t2 = at(scene, 2, 0);
  const tSix = wt(scene, 2, 'six');
  const t3 = at(scene, 3, 0);
  const tG = wq(scene, 3, 'one four seven');
  const tG6 = wt(scene, 3, 'six ways');
  const tP = wq(scene, 4, 'two five');
  const tP2 = wt(scene, 4, 'two ways');
  const tEq = wt(scene, 5, 'twenty four');
  const t6 = at(scene, 6, 0);
  const tAns = wt(scene, 6, 'b');

  const pinned = ease(f, tPin, 6);
  const wob = 7 * Math.sin(f * 0.33) * (1 - pinned);
  const layoutB = f >= tTog2 && f < tEnd;
  const cols = layoutB ? B : A;
  const g = (n: number) => Math.max(0, ease(f, n, 10));
  const items: It[] = cols.map((c) => ({ c }));
  items[0] = { c: 0, d: 3, dO: g(tPin) };
  if (!layoutB) {
    items[4] = { c: 0, d: 6, dO: g(tSix), ring: f >= t2 && f < t3 ? C.amber : undefined };
    [1, 2, 3].forEach((k, i) => (items[k] = { c: 1, d: [1, 4, 7][i], dO: g(tG[i]) }));
    [5, 6].forEach((k, i) => (items[k] = { c: 2, d: [2, 5][i], dO: g(tP[i]) }));
  }
  const p0 = spot(MAIN.cx, MAIN.cy, MAIN.R, 0);
  const pb = pop(f, tAns, fps);
  const row = (a: number, b: number | undefined, color: string, txt: string) => (
    <span style={{ opacity: win(f, a, b), color, position: 'relative' }}>{txt}</span>
  );
  const X = <span style={{ fontSize: 100, fontWeight: 900, color: C.muted }}>×</span>;
  return (
    <>
      <Ring items={items} rot={wob} />
      <Pin x={p0.x + 26} y={p0.y - 24} rot={88} o={ease(f, tPin, 4)} dy={-140 * (1 - pinned)} />
      <ArcArrow R={205} from={0.2} to={6.6} color={C.blue} o={ease(f, tArrow, 14) * (1 - ease(f, t2, 10))} />
      <Legend a={-1} />

      <Pos x={1000} y={362} a={tEnd} anchor="l" style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 110, fontWeight: 900 }}>
        {row(tEnd, undefined, AMB, '2')}
        {f >= tG6 && <span style={{ opacity: win(f, tG6), display: 'flex', gap: 24 }}>{X}<span style={{ color: COLT[1] }}>6</span></span>}
        {f >= tP2 && <span style={{ opacity: win(f, tP2), display: 'flex', gap: 24 }}>{X}<span style={{ color: COLT[2] }}>2</span></span>}
        <span style={{ opacity: win(f, tP2), color: f >= tEq ? GN : C.muted }}>= {f >= tEq ? '24' : '?'}</span>
      </Pos>

      <Chip y={484} a={tEnd} b={t6 - 4} label="green or purple first" val={<b style={{ color: AMB, fontSize: 56 }}>× 2</b>} />
      <Chip y={582} a={tSix} b={t6 - 4} label="the 6 is forced" val={<b style={{ color: C.muted, fontSize: 48 }}>no choice</b>} />
      <Chip y={680} a={tG6} b={t6 - 4} label={<span style={{ color: COLT[1] }}>1, 4, 7</span>} val={<Tex tex="3 \times 2 \times 1 = 6" size={56} color={COLT[1]} />} />
      <Chip y={778} a={tP2} b={t6 - 4} label={<span style={{ color: COLT[2] }}>2, 5</span>} val={<Tex tex="2 \times 1 = 2" size={56} color={COLT[2]} />} />

      {pb > 0 && (
        <div style={{ position: 'absolute', left: 1010, top: 540, width: 220, height: 220, borderRadius: '50%', background: GN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pb})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          B
        </div>
      )}
      {pb > 0 && (
        <div style={{ position: 'absolute', left: 1270, top: 580, fontSize: 150, fontWeight: 900, color: GN, transform: `scale(${pb})`, transformOrigin: 'left center' }}>24</div>
      )}
      <Chime at={endOf(scene, 6, 6)} />
    </>
  );
};
