import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc, ArcArrow, COLF, COLT, Cd, Chime, GN, Pin, Pos, RD, Ring, type It, MAIN, Strip, Tx, TexAt, XMark, OkMark, endOf, spot, tc, wt, win } from './parts';
import { Legend } from './s1';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const RUN_BG = 'rgba(60,131,246,0.13)';
const NONE: It[] = Array.from({ length: 9 }, () => ({ c: -2 }));

// ---------- runs ----------
export const Runs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tG = [at(scene, 0, 0.18), at(scene, 0, 0.3), at(scene, 0, 0.42)];
  const tArcs = wt(scene, 0, 'The three grays');
  const tPair = wt(scene, 1, 'green and purple');
  const tX = wt(scene, 1, "can't sit");
  const tOne = wt(scene, 1, 'so each run');
  const tLab = at(scene, 2, 0.1);
  const tTag = at(scene, 3, 0);
  const t4 = at(scene, 4, 0);
  const t5 = at(scene, 5, 0);
  const tLong = wt(scene, 5, 'a long run');
  const items: It[] = NONE.map((x): It => ({ ...(x as NonNullable<It>) }));
  [0, 2, 5].forEach((k, i) => (items[k] = { c: 0, o: ease(f, tG[i], 10), sc: 0.6 + 0.4 * ease(f, tG[i], 10) }));
  if (f >= tPair) {
    const c4 = f >= tOne ? 1 : 2;
    items[3] = { c: 1, o: ease(f, tPair, 8) };
    items[4] = { c: c4, o: ease(f, tPair + 6, 8), sc: f >= tOne && f < tOne + 8 ? 1.15 : 1 };
  }
  if (f >= tLong) {
    items[1] = { c: 1, o: ease(f, tLong + 14, 10) };
    [6, 7, 8].forEach((k, i) => (items[k] = { c: 2, o: ease(f, tLong + 4 + 5 * i, 10) }));
  }
  const arcO = ease(f, tArcs, 14);
  const lab = (k: number, txt: string) => {
    const p = spot(MAIN.cx, MAIN.cy, MAIN.R + 112, k);
    return (
      <Tx key={txt} x={p.x} y={p.y} a={t5} size={64} weight={900} color={C.blue}>
        {txt}
      </Tx>
    );
  };
  const mid = spot(MAIN.cx, MAIN.cy, MAIN.R, 3.5);
  const cardRow = (y: number, tex: string, sub: string, a: number, ok: boolean) => (
    <>
      <Cd x={1440} y={y} a={a} w={800} color={ok ? GN : RD} style={{ padding: '2px 24px 6px' }}>
        <Tex tex={tex} size={52} />
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, marginTop: -4 }}>{sub}</div>
      </Cd>
      {ok ? <OkMark x={1440 + 380} y={y - 70} a={a + 8} /> : <XMark x={1440 + 380} y={y - 70} a={a + 8} />}
    </>
  );
  return (
    <>
      <Arc from={0.5} to={1.5} color={RUN_BG} o={arcO} />
      <Arc from={2.5} to={4.5} color={RUN_BG} o={arcO} />
      <Arc from={5.5} to={8.5} color={RUN_BG} o={arcO} />
      <Ring items={items} extra={() => null} />
      <XMark x={mid.x} y={mid.y} a={tX} b={tOne} size={70} />
      {lab(1, '1')}
      {lab(3.5, '2')}
      {lab(7, '3')}
      <Legend a={-1} />
      <TexAt x={1440} y={350} a={tLab + 6} b={t4} tex="\square + \square + \square = 6" size={66} />
      <Tx x={1440} y={445} a={tLab + 16} b={t4} size={46} color={C.muted}>each run has at least 1 spot</Tx>
      <Pos x={1440} y={560} a={tTag} b={t4} style={{ fontSize: 54, fontWeight: 900, color: COLT[1], display: 'flex', alignItems: 'center', gap: 18 }}>
        greens: 3 spots
      </Pos>
      <Pos x={1440} y={650} a={tTag + 28} b={t4} style={{ fontSize: 54, fontWeight: 900, color: COLT[2] }}>
        purples: 3 spots
      </Pos>
      {cardRow(375, '2,\\ 2,\\ 2', 'sums: 2, 4, 6 (no 3)', wt(scene, 4, 'Runs of two'), false)}
      {cardRow(540, '1,\\ 1,\\ 4', 'sums: 1, 2, 4, 5, 6 (no 3)', wt(scene, 4, 'Neither'), false)}
      {cardRow(705, '1,\\ 2,\\ 3', '3 = 3 and 1 + 2 = 3', t5, true)}
    </>
  );
};

// ---------- pin ----------
const ORDERS = [
  [1, 2, 3],
  [1, 3, 2],
  [2, 1, 3],
  [2, 3, 1],
  [3, 1, 2],
  [3, 2, 1],
];
const BASE = [0, 1, 0, 1, 1, 0, 2, 2, 2];
const ROWS = [175, 253, 331];

const Chip: React.FC<{ y: number; a: number; b?: number; label: string; val: React.ReactNode }> = ({ y, a, b, label, val }) => (
  <Pos x={1000} y={y} a={a} b={b} anchor="l" style={{ background: C.card, borderRadius: 22, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800 }}>
    <span>{label}</span>
    {val}
  </Pos>
);

const PF = [
  { v: '6', l: 'orders', col: C.blue },
  { v: '2', l: 'swap', col: '#6b7280' },
  { v: '2', l: 'color', col: C.amber },
  { v: '6', l: 'greens', col: COLT[1] },
  { v: '6', l: 'purples', col: COLT[2] },
];

export const Pinned: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tPin = wt(scene, 0, 'pin the nine');
  const tArrow = at(scene, 1, 0.05);
  const tStrips = wt(scene, 1, 'the run lengths');
  const tEq = wt(scene, 1, 'three times');
  const tOth = wt(scene, 2, 'The other two');
  const tSw1 = wt(scene, 2, 'can swap');
  const tSw2 = wt(scene, 2, "That's two");
  const tTog1 = wt(scene, 3, 'all green');
  const tTog2 = wt(scene, 3, 'purple');
  const tGr = [wt(scene, 4, 'one,'), wt(scene, 4, 'four'), wt(scene, 4, 'seven')];
  const tPu = [wt(scene, 5, 'Two,'), wt(scene, 5, 'five'), wt(scene, 5, 'eight')];
  const t6 = at(scene, 6, 0);
  const t7 = at(scene, 7, 0);

  const pinned = ease(f, tPin, 6);
  const wob = f < t6 ? 7 * Math.sin(f * 0.33) * (1 - pinned) : 0;
  const flip = ease(f, tTog1, 14) * (1 - ease(f, tTog2, 14)) > 0.5 || (f >= tTog1 && f < tTog2);
  const longC = flip ? 1 : 2;
  const shortC = flip ? 2 : 1;
  const m1 = ease(f, tSw1 + 4, 26) * (1 - ease(f, tSw2 + 4, 26));
  const p2 = spot(MAIN.cx, MAIN.cy, MAIN.R, 2), p5 = spot(MAIN.cx, MAIN.cy, MAIN.R, 5);
  const vx = p5.x - p2.x, vy = p5.y - p2.y, vl = Math.hypot(vx, vy);
  const nx = -vy / vl, ny = vx / vl;
  const arc = Math.sin(Math.PI * m1) * 70;
  const items: It[] = BASE.map((c, k) => {
    const col = c === 0 ? 0 : k >= 6 ? longC : shortC;
    return { c: col };
  });
  items[0] = { c: 0, d: 9, dO: ease(f, tPin, 8) };
  const g = (n: number) => Math.max(0, ease(f, n, 10));
  items[2] = { c: 0, d: 3, dO: g(tOth), dx: vx * m1 + nx * arc, dy: vy * m1 + ny * arc };
  items[5] = { c: 0, d: 6, dO: g(tOth + 6), dx: -vx * m1 - nx * arc, dy: -vy * m1 - ny * arc };
  [1, 3, 4].forEach((k, i) => (items[k] = { ...(items[k] as NonNullable<It>), d: [1, 4, 7][i], dO: g(tGr[i]) }));
  [6, 7, 8].forEach((k, i) => (items[k] = { ...(items[k] as NonNullable<It>), d: [2, 5, 8][i], dO: g(tPu[i]) }));
  const p0 = spot(MAIN.cx, MAIN.cy, MAIN.R, 0);
  const out = 1 - ease(f, t6 - 4, 10);
  const pb = pop(f, at(scene, 7, 0.3), fps);
  const pfOn = (i: number) => at(scene, 6, 0.06 + 0.12 * i);
  return (
    <>
      <Ring items={items} rot={wob} o={out} lineO={1} />
      <Pin x={p0.x + 26} y={p0.y - 24} rot={65} o={ease(f, tPin, 4) * out} dy={-140 * (1 - pinned)} />
      <ArcArrow R={205} from={0.2} to={7.6} color={C.blue} o={ease(f, tArrow, 14) * out * (1 - ease(f, tOth, 10))} />

      {ORDERS.map((o, i) => (
        <Strip key={i} x={i % 2 === 0 ? 1000 : 1440} y={ROWS[Math.floor(i / 2)]} order={o} a={tStrips + 6 * i} b={t6 - 4} color={C.violet} />
      ))}
      <TexAt x={1000} y={418} a={tEq} b={t6 - 4} tex="3 \times 2 \times 1 = 6" size={60} anchor="l" />
      <Chip y={505} a={tSw2 + 8} b={t6 - 4} label="swap 3 and 6" val={<b style={{ color: '#6b7280', fontSize: 52 }}>× 2</b>} />
      <Chip y={583} a={wt(scene, 3, 'Two more') } b={t6 - 4} label="green or purple" val={<b style={{ color: C.amber, fontSize: 52 }}>× 2</b>} />
      <Chip y={661} a={wt(scene, 4, 'six ways')} b={t6 - 4} label="1, 4, 7 on green" val={<Tex tex="3 \times 2 \times 1 = 6" size={46} color={COLT[1]} />} />
      <Chip y={739} a={wt(scene, 5, 'six ways')} b={t6 - 4} label="2, 5, 8 on purple" val={<b style={{ color: COLT[2], fontSize: 52 }}>6</b>} />

      <div style={{ position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 20, opacity: 1 }}>
        {PF.map((p, i) => {
          const o = win(f, pfOn(i));
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 20, opacity: o }}>
              {i > 0 && <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: '120px' }}>×</div>}
              <div style={{ textAlign: 'center', width: 190 }}>
                <div style={{ fontSize: 130, fontWeight: 900, color: p.col, lineHeight: '120px' }}>{p.v}</div>
                <div style={{ fontSize: 44, fontWeight: 800, color: p.col }}>{p.l}</div>
              </div>
            </div>
          );
        })}
        <div style={{ display: 'flex', gap: 24, opacity: win(f, at(scene, 6, 0.8)) }}>
          <div style={{ fontSize: 100, fontWeight: 900, color: C.muted, lineHeight: '120px' }}>=</div>
          <div style={{ fontSize: 130, fontWeight: 900, color: GN, lineHeight: '120px' }}>864</div>
        </div>
      </div>
      {pb > 0 && (
        <div style={{ position: 'absolute', left: 640, top: 540, width: 240, height: 240, borderRadius: '50%', background: GN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pb})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          C
        </div>
      )}
      {pb > 0 && (
        <div style={{ position: 'absolute', left: 940, top: 590, fontSize: 150, fontWeight: 900, color: GN, transform: `scale(${pb})`, transformOrigin: 'left center' }}>864</div>
      )}
      <Chime at={endOf(scene, 7, 6)} />
    </>
  );
};
export { COLF, lerp };
