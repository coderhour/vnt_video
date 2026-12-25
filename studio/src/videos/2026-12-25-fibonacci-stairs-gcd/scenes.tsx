import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Arc, ArcPath, Badge, Bar, Bracket, Card, Chime, Chip, DTag, endOf, Fp, fx, fy, GREY, HOP, Hl, INK, Item, L, LAND, Lbl, Opaque, PITCH, PlaceTag, RED, Row, Stairs,
  STx, Strip, SvgFull, T, ta, tg, TICK, tr, tv, VIO, win, OK, cxOf, type View,
} from './parts';

const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];
/** Tiles for places 1..n, appearing from `t0` spaced `dt` frames. */
const fib = (n: number, t0: number, dt = 4, extra: Partial<Item> = {}): Item[] => range(n).map((i) => ({ p: i + 1, v: String(FIB[i]), start: t0 + i * dt, ...extra }));
const MUTED = C.muted;
const Arrow: React.FC<{ d: string; color?: string; start: number; end?: number; head: [number, number, number] }> = ({ d, color = VIO, start, end, head }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const [x, y, a] = head;
  return (
    <g opacity={o}>
      <path d={d} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 16)} />
      <polygon points="-18,14 18,14 0,-16" fill={color} transform={`translate(${x} ${y}) rotate(${a})`} opacity={ease(f, start + 12, 6)} />
    </g>
  );
};
const Ring: React.FC<{ x: number; y: number; r: number; color?: string; start: number; end?: number }> = ({ x, y, r, color = OK, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={8} strokeDasharray={2 * Math.PI * r} strokeDashoffset={(1 - ease(f, start, 16)) * 2 * Math.PI * r} opacity={o} transform={`rotate(-90 ${x} ${y})`} />;
};

// ---------------------------------------------------------------- question cards
const SubRing: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <sub style={{ color: VIO, fontSize: '0.65em', border: `5px solid ${p > 0 ? VIO : 'transparent'}`, borderRadius: 999, padding: '0 10px', opacity: 1, background: p > 0 ? 'rgba(123,97,255,0.12)' : 'none' }}>{children}</sub>;
};
const QCard: React.FC<{ scene: Scene; v?: boolean; x?: number; y?: number; w?: number; size?: number; ring?: number }> = ({ scene, v, x = 120, y = 130, w = 1680, size = 46, ring }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    {!v && <><div>The Fibonacci numbers are</div><div><Tex tex={T`F_1=F_2=1,\ F_{n+2}=F_{n+1}+F_n\ (n\ge1)`} size={size + 4} /></div></>}
    <div>
      What is <Hl on={L(scene, 2, 0.35)}>{v ? <>gcd(F<SubRing on={ring ?? 1e9}>75</SubRing>, F<SubRing on={ring ?? 1e9}>45</SubRing>)</> : <Tex tex={T`\gcd(F_{84},F_{60})`} size={size + 6} />}</Hl>?
    </div>
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; lit?: number; gap?: number }> = ({ x, y, start, w = 250, size = 48, cols = 5, lit, gap = 26 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['12', '89', '144', '233', '377'].map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + gap), top: y + Math.floor(i / cols) * 100, width: w, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 24px', ...fadeUp(f, start(i), 10), background: lit === i ? 'rgba(239,67,67,0.1)' : '#fff', color: INK, borderRadius: 22, fontWeight: 900, border: `4px solid ${lit === i ? RED : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
          <span style={{ color: MUTED, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
          <span style={{ fontSize: size }}>{c}</span>
        </div>
      ))}
    </>
  );
};

// ============================================================ intro
const V4: View = { tx: 0, ty: -214, s: 1.3 };
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = [T`1+1+1+1`, T`1+1+2`, T`1+2+1`, T`2+1+1`, T`2+2`];
  const l1 = L(scene, 1, 0);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, l1, 10) }}>
      <Stairs n={4} v={V4} nums={false} arcs={[{ a: 0, b: 1, color: LAND, start: -99 }, { a: 1, b: 3, color: LAND, start: -99 }, { a: 3, b: 4, color: LAND, start: -99 }]}>
        <Climber4 />
      </Stairs>
      {rows.map((r, i) => <Row key={i} x={1040} y={110 + i * 84} tex={r} size={54} start={L(scene, 0, 0.06 + 0.13 * i)} end={l1} />)}
      <Lbl x={1040} y={540} start={L(scene, 0, 0.74)} end={l1} color={LAND} size={64}>5 ways</Lbl>
      <Strip x={1040} y={640} items={[1, 1, 2, 3, 5, 8].map((v, i) => ({ p: i + 1, v: String(v), start: L(scene, 0, 0.8), end: l1, hl: i === 4 ? [L(scene, 0, 0.88), LAND] as [number, string] : undefined }))} />
      </div>
      <div style={{ opacity: ease(f, l1, 10) }}><QCard scene={{ ...scene, lines: [] }} y={110} size={44} /></div>
    </>
  );
};
const Climber4: React.FC = () => (
  <g transform={`translate(${fx(4)} ${fy(4) - 28})`}>
    <circle r={24} fill={C.primary} stroke="#fff" strokeWidth={5} />
    <circle cx={-8} cy={-5} r={4} fill="#fff" /><circle cx={8} cy={-5} r={4} fill="#fff" />
    <path d="M-9 7 Q0 15 9 7" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const s1 = L(scene, 1, 0.55);
  return (
    <>
      <QCard scene={scene} y={110} size={44} />
      <ChoiceRow x={120} y={410} start={(i) => 4 + i * 4} />
      <Strip x={250} y={530} items={[1, 1, 2, 3, 5, 8].map((v, i) => ({ p: i + 1, v: String(v), start: s1 + i * 14 }))} />
      <SvgFull>
        {[2, 3, 4, 5].map((i) => [i - 2, i - 1].map((j) => {
          const x1 = cxOf(250, j), x2 = cxOf(250, i), dep = j === i - 1 ? 40 : 80;
          return <Arrow key={`${i}-${j}`} d={`M${x1} 710 Q${(x1 + x2) / 2} ${710 + dep * 2} ${x2 - (j === i - 1 ? 8 : -8)} 714`} color={GREY} start={s1 + i * 14 - 6} head={[x2 - (j === i - 1 ? 8 : -8), 718, 0]} />;
        }))}
      </SvgFull>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 150;
  const items: Item[] = [...fib(6, 8, 6), { p: '…', v: '…', start: L(scene, 0, 0.4) }, { p: 84, v: '?', start: L(scene, 0, 0.5), color: RED }];
  return (
    <>
      <Strip x={x0} y={140} items={items} />
      <SvgFull><Ring x={cxOf(x0, 7)} y={171} r={46} start={L(scene, 0, 0.7)} color={VIO} /></SvgFull>
      <Card x={150} y={400} w={1200} start={L(scene, 1, 0.05)} color={LAND}><b>GCD</b> = the <Hl on={L(scene, 1, 0.4)}>biggest number that divides both</Hl></Card>
      <Row x={150} y={640} tex={Fp(84)} size={64} start={L(scene, 2, 0.1)} />
      {range(18).map((i) => <div key={i} style={{ position: 'absolute', left: 330 + i * 64, top: 640, width: 56, height: 76, boxSizing: 'border-box', border: `5px solid ${C.line}`, borderRadius: 10, background: '#fff', opacity: ease(f, L(scene, 2, 0.1 + i * 0.012), 6) }} />)}
      <Chip x={1530} y={642} start={L(scene, 2, 0.55)} color={RED} size={46}>18 digits</Chip>
    </>
  );
};

// ============================================================ pauses
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={{ ...scene, lines: [] }} x={90} w={1180} size={40} />
    <ChoiceRow x={90} y={420} start={() => 0} w={230} size={46} cols={3} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-small
export const Small: SceneComponent = ({ scene }) => {
  const x0 = 250;
  const hl3 = L(scene, 1, 0.3), hl4 = L(scene, 2, 0.5);
  const items = fib(9, 0, 3).map((it, i) => ({ ...it, hl: i === 2 ? [hl3, LAND] as [number, string] : i === 3 ? [hl4, LAND] as [number, string] : undefined }));
  const hdr = { fontSize: 44, color: MUTED, fontWeight: 800 };
  return (
    <>
      <Strip x={x0} y={130} items={items} />
      <Lbl x={200} y={390} start={4} size={44} color={MUTED}>places</Lbl>
      <Lbl x={560} y={390} start={4} size={44} color={MUTED}>values</Lbl>
      <Lbl x={960} y={390} start={4} size={44} color={MUTED}>GCD</Lbl>
      <Row x={200} y={460} tex={tv('6,\\ 9')} size={58} start={L(scene, 0, 0.05)} />
      <Row x={560} y={460} tex={T`8,\ 34`} size={58} start={L(scene, 0, 0.35)} />
      <Row x={960} y={460} tex={T`2`} size={58} start={L(scene, 0, 0.85)} />
      <Row x={200} y={570} tex={tv('4,\\ 8')} size={58} start={L(scene, 2, 0.05)} />
      <Row x={560} y={570} tex={T`3,\ 21`} size={58} start={L(scene, 2, 0.3)} />
      <Row x={960} y={570} tex={T`3`} size={58} start={L(scene, 2, 0.7)} />
      <Row x={1250} y={460} tex={T`\gcd(6,9)=3`} size={58} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} color={VIO} />
      <Row x={1250} y={570} tex={T`\gcd(4,8)=4`} size={58} start={L(scene, 3, 0.05)} color={VIO} />
      <SvgFull>
        <Arrow d={`M1400 440 C1400 360 900 340 ${cxOf(x0, 2)} 322`} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} head={[cxOf(x0, 2), 312, 0]} />
        <Arrow d={`M1500 550 C1500 380 1000 350 ${cxOf(x0, 3)} 322`} start={L(scene, 3, 0.25)} head={[cxOf(x0, 3), 312, 0]} />
      </SvgFull>
      <Chip x={1250} y={700} start={L(scene, 3, 0.55)} color={RED} solid size={56}>WHY?</Chip>
      <div style={{ display: 'none', ...hdr }} />
    </>
  );
};

// ============================================================ sol1-stairs
const V8: View = { tx: 0, ty: -40, s: 1 };
export const StairsScene: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const cnt = [1, 2, 3, 5, 8, 13, 21, 34];
  const ct = [0.05, 0.2, 0.36, 0.5, 0.62, 0.74, 0.86, 0.97];
  return (
    <>
      <Stairs n={8} v={V8} arcs={[{ a: 7, b: 8, color: LAND, start: L(scene, 0, 0.3), end: l1 }, { a: 6, b: 8, color: HOP, start: L(scene, 0, 0.55), end: l1 }]}>
        {cnt.map((c, i) => <STx key={i} x={fx(i + 1)} y={fy(i + 1) - 24} t={String(c)} start={L(scene, 1, ct[i])} />)}
        {range(8).map((i) => <PlaceTag key={i} x={fx(i + 1)} y={842} t={i + 2} start={L(scene, 2, 0.05 + 0.07 * i)} />)}
        <Ring x={fx(8)} y={fy(8) - 38} r={46} start={L(scene, 2, 0.6)} />
      </Stairs>
      <Row x={1040} y={150} tex={T`\text{ways}(8)=\text{ways}(7)+\text{ways}(6)`} size={48} start={L(scene, 0, 0.35)} />
      <Row x={1040} y={290} tex={T`8\text{ stairs}\to ${Fp(9)}=34`} size={62} start={L(scene, 2, 0.5)} />
      <Lbl x={1040} y={410} start={L(scene, 2, 0.1)} size={44} color={MUTED}>place = stairs + 1</Lbl>
    </>
  );
};

// ============================================================ sol1-split
export const Split: SceneComponent = ({ scene }) => {
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), a = L(scene, 0, 0.05), b = L(scene, 0, 0.55);
  const green = (s: number, e: number): Arc[] => [[0, 1], [1, 3], [3, 5], [5, 6], [6, 8]].map(([p, q], i) => ({ a: p, b: q, color: LAND, start: s + i * 6, end: e }));
  const orange = (s: number, e: number): Arc[] => [[0, 2], [2, 4], [4, 6], [6, 7], [7, 8]].map(([p, q], i) => ({ a: p, b: q, color: HOP, start: s + i * 6, end: e }));
  const arcs = [...green(a, b - 4), ...orange(b, l1), ...green(l1, l2), ...orange(l2, l3)];
  const x6 = 105 + 95 * 6 + 3, x8 = 105 + 95 * 9 - 3;
  return (
    <>
      <Stairs n={8} v={V8} hl={[[5, a, VIO]]} arcs={arcs}>
        <STx x={250} y={320} t="to stair 5: 8 ways" size={42} color={LAND} start={L(scene, 1, 0.1)} end={l2} />
        <Bracket x1={x6} x2={x8} y={175} color={LAND} start={L(scene, 1, 0.45)} end={l2} />
        <STx x={250} y={320} t="to stair 4: 5 ways" size={42} color={HOP} start={L(scene, 2, 0.1)} end={l3} />
        <Bracket x1={105 + 95 * 7 + 3} x2={x8} y={205} color={HOP} start={L(scene, 2, 0.6)} end={l3} />
      </Stairs>
      <Lbl x={1040} y={200} start={L(scene, 1, 0.5)} end={l2} size={44} color={LAND}>3 stairs left: 3 ways</Lbl>
      <Lbl x={1040} y={200} start={L(scene, 2, 0.65)} end={l3} size={44} color={HOP}>2 stairs left: 2 ways</Lbl>
      <Row x={1040} y={300} tex={T`${tg('8\\times3')}=24`} size={62} start={L(scene, 1, 0.75)} />
      <Row x={1040} y={410} tex={T`${ta('5\\times2')}=10`} size={62} start={L(scene, 2, 0.8)} />
      <Row x={1040} y={560} tex={T`34=${tg('8\\times3')}+${ta('5\\times2')}`} size={62} start={L(scene, 3, 0.15)} box={OK} />
      <Row x={1040} y={690} tex={T`${Fp(9)}=${Fp(6)}${Fp(4)}+${Fp(5)}${Fp(3)}`} size={58} start={L(scene, 3, 0.5)} />
    </>
  );
};

// ============================================================ sol1-shared
const EqSeg: React.FC<{ tex: string; tag?: [number, number?]; size?: number }> = ({ tex, tag, size = 70 }) => {
  const f = useCurrentFrame();
  const o = tag ? win(f, tag[0], tag[1]) : 0;
  return (
    <div style={{ position: 'relative' }}>
      <Tex tex={tex} size={size} />
      {tag && o > 0 && <div style={{ position: 'absolute', left: '50%', top: '100%', marginLeft: -30, marginTop: 6, width: 60, height: 60, borderRadius: '50%', background: HOP, color: '#fff', fontSize: 40, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o }}>d</div>}
    </div>
  );
};
const MovingD: React.FC<{ x: number; y: number; stops: { i: number; start: number }[] }> = ({ x, y, stops }) => {
  const f = useCurrentFrame();
  let cx = cxOf(x, stops[0].i);
  for (let k = 1; k < stops.length; k++) cx += (cxOf(x, stops[k].i) - cx) * ease(f, stops[k].start, 14);
  return <DTag x={cx} y={y} start={stops[0].start} />;
};
export const Shared: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x0 = 150, sy = 420;
  const l = (i: number, t = 0) => L(scene, i, t);
  const g = win(f, l(0, 0.5), l(4, 0));
  return (
    <>
      <div style={{ position: 'absolute', left: 150, top: 110, display: 'flex', alignItems: 'flex-start', gap: 22 }}>
        <EqSeg tex="34" tag={[l(0, 0.08)]} />
        <EqSeg tex="=" />
        <div style={{ position: 'relative', display: 'flex', gap: 10 }}>
          <EqSeg tex="8" tag={[l(0, 0.08)]} />
          <EqSeg tex={T`\times 3`} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 185, height: 16, borderBottom: `7px solid ${HOP}`, borderLeft: `7px solid ${HOP}`, borderRight: `7px solid ${HOP}`, opacity: win(f, l(0, 0.45), l(4, 0)) }} />
          {f >= l(0, 0.5) && <div style={{ position: 'absolute', left: '50%', top: 210, marginLeft: -30, width: 60, height: 60, borderRadius: '50%', background: HOP, color: '#fff', fontSize: 40, fontWeight: 900, fontStyle: 'italic', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g }}>d</div>}
        </div>
        <EqSeg tex="+" />
        <EqSeg tex={T`5\times 2`} tag={[l(0, 0.78)]} />
      </div>
      <Row x={950} y={110} tex={T`34=24+10`} size={60} start={l(0, 0.55)} end={l(4, 0)} />
      <Strip x={x0} y={sy} items={[1, 1, 2, 3, 5, 8].map((v, i) => ({ p: i + 1, v: String(v), start: l(1, 0.02 + i * 0.03), dim: i === 4 ? [l(3, 0)] as [number] : undefined, end: l(4, 0) }))} />
      <SvgFull>
        <path d={`M${cxOf(x0, 4)} 612 V630 H${cxOf(x0, 5)} V612`} stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" opacity={win(f, l(1, 0.3), l(4, 0))} />
      </SvgFull>
      <Chip x={x0} y={745} start={l(1, 0.5)} end={l(4, 0)} color={RED} size={46}>no shared factor {'>'} 1</Chip>
      {f >= l(2, 0.2) && f < l(3, 0) && <MovingD x={x0} y={690} stops={[{ i: 4, start: l(2, 0.2) }, { i: 3, start: l(2, 0.35) }, { i: 2, start: l(2, 0.6) }, { i: 1, start: l(2, 0.85) }]} />}
      {f >= l(3, 0.0) && f < l(4, 0) && <MovingD x={x0} y={690} stops={[{ i: 1, start: l(3, 0) }, { i: 2, start: l(3, 0.15) }]} />}
      <Row x={950} y={420} tex={T`8-5=3`} size={64} start={l(2, 0.3)} end={l(4, 0)} />
      <Row x={950} y={520} tex={T`5-3=2`} size={64} start={l(2, 0.55)} end={l(4, 0)} />
      <Row x={950} y={620} tex={T`3-2=1`} size={64} start={l(2, 0.8)} end={l(4, 0)} />
      <Chip x={950} y={320} start={l(3, 0.5)} end={l(4, 0)} color={OK} size={50}>8 and 2 → 34</Chip>
      <Row x={150} y={430} tex={T`\gcd(34,8)=\gcd(2,8)`} size={66} start={l(4, 0.15)} box={OK} />
      <Row x={150} y={560} tex={T`\gcd(${Fp(9)},${Fp(6)})=\gcd(${Fp(3)},${Fp(6)})`} size={64} start={l(4, 0.4)} box={OK} />
      <Row x={150} y={690} tex={T`${tv(3)}=${tv(9)}-${tv(6)}`} size={62} start={l(4, 0.65)} />
    </>
  );
};

// ============================================================ sol1-big
const P = (t: number): [number, number] => [170 + 700 * t, 780 - 400 * t];
const T58 = 0.5, T59 = 0.6, T60 = 0.7;
const BigArc: React.FC<{ a: number; b: number; color: string; start: number; end?: number; lift?: number }> = ({ a, b, color, start, end, lift = 130 }) => {
  const [x1, y1] = P(a), [x2, y2] = P(b);
  return <Arrow2 d={`M${x1} ${y1 - 22} Q${(x1 + x2) / 2 - 40} ${(y1 + y2) / 2 - lift * 2 + 10} ${x2} ${y2 - 22}`} color={color} start={start} end={end} />;
};
const Arrow2: React.FC<{ d: string; color: string; start: number; end?: number }> = ({ d, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <path d={d} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, start, 22)} opacity={o} />;
};
export const Big: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const marks: [number, string][] = [[T58, '58'], [T59, '59'], [T60, '60'], [1, '83']];
  return (
    <>
      <SvgFull>
        <path d={`M${P(0)[0]} ${P(0)[1]} L${P(1)[0]} ${P(1)[1]}`} stroke="#e1e6f1" strokeWidth={64} strokeLinecap="round" />
        <path d={`M${P(0)[0]} ${P(0)[1]} L${P(1)[0]} ${P(1)[1]}`} stroke="#b7bfd2" strokeWidth={6} strokeDasharray="4 30" strokeLinecap="round" />
        {marks.map(([t, n]) => {
          const [x, y] = P(t);
          return (
            <g key={n}>
              <circle cx={x} cy={y} r={15} fill="#fff" stroke={GREY} strokeWidth={5} />
              <text x={x + 36} y={y + 60} textAnchor="middle" fontSize={42} fontWeight={900} fill={INK}>{n}</text>
            </g>
          );
        })}
        <g transform={`translate(${P(0)[0]} ${P(0)[1] - 30})`}><circle r={26} fill={C.primary} stroke="#fff" strokeWidth={5} /><circle cx={-8} cy={-5} r={4} fill="#fff" /><circle cx={8} cy={-5} r={4} fill="#fff" /><path d="M-9 8 Q0 17 9 8" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" /></g>
        <Ring x={P(T59)[0]} y={P(T59)[1]} r={34} color={VIO} start={l(0, 0.55)} />
        <BigArc a={0} b={T59} color={LAND} start={l(1, 0.1)} end={l(2, 0)} lift={150} />
        <BigArc a={T59} b={1} color={LAND} start={l(1, 0.4)} end={l(2, 0)} lift={90} />
        <BigArc a={0} b={T58} color={HOP} start={l(2, 0.1)} end={l(3, 0)} lift={140} />
        <BigArc a={T58} b={T60} color={HOP} start={l(2, 0.35)} end={l(3, 0)} lift={80} />
        <BigArc a={T60} b={1} color={HOP} start={l(2, 0.55)} end={l(3, 0)} lift={90} />
      </SvgFull>
      <Lbl x={560} y={790} start={l(0, 0.15)} size={40} color={MUTED}>(not to scale)</Lbl>
      <Row x={1050} y={250} tex={T`83\text{ stairs}\to ${Fp(84)}`} size={58} start={l(0, 0.1)} end={l(3, 0)} />
      <Row x={1050} y={340} tex={T`59\text{ stairs}\to ${Fp(60)}`} size={56} start={l(1, 0.15)} end={l(2, 0)} color={LAND} />
      <Row x={1050} y={430} tex={T`24\text{ left}\to ${Fp(25)}`} size={56} start={l(1, 0.45)} end={l(2, 0)} color={LAND} />
      <Row x={1050} y={520} tex={T`${tg(`F_{60}F_{25}`)}`} size={62} start={l(1, 0.75)} end={l(3, 0)} />
      <Row x={1050} y={340} tex={T`58\text{ stairs}\to ${Fp(59)}`} size={56} start={l(2, 0.15)} end={l(3, 0)} color={HOP} />
      <Row x={1050} y={430} tex={T`23\text{ left}\to ${Fp(24)}`} size={56} start={l(2, 0.55)} end={l(3, 0)} color={HOP} />
      <Row x={1050} y={610} tex={T`${ta(`F_{59}F_{24}`)}`} size={62} start={l(2, 0.8)} end={l(3, 0)} />
      <div style={{ position: 'absolute', left: 150, top: 120, whiteSpace: 'nowrap', opacity: win(f, l(3, 0.05)), display: 'flex', gap: 14, alignItems: 'center' }}>
        <Tex tex={T`${Fp(84)}=${tg(`F_{60}F_{25}`)}+`} size={62} />
        <span style={{ opacity: 1 - 0.7 * ease(f, l(3, 0.4), 12) }}><Tex tex={ta(`F_{59}`)} size={62} /></span>
        <Tex tex={ta(`F_{24}`)} size={62} />
      </div>
      <Chip x={1000} y={112} start={l(3, 0.4)} color={RED} size={44}>F₅₉: neighbor of F₆₀</Chip>
      <Row x={150} y={230} tex={T`\gcd(${Fp(84)},${Fp(60)})=\gcd(${Fp(24)},${Fp(60)})`} size={62} start={l(3, 0.6)} box={OK} />
    </>
  );
};

// ============================================================ sol1-chain
export const Chain: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const x0 = 200;
  return (
    <>
      <Opaque start={0} end={l(3, 0)}>
        <Bar x={x0} y={230} from={84} steps={[{ to: 24, start: l(0, 0.5) }, { to: 12, start: l(2, 0.1) }]} />
        <Bar x={x0} y={340} from={60} steps={[{ to: 36, start: l(1, 0.15) }, { to: 12, start: l(1, 0.55) }]} />
        <Row x={x0} y={470} tex={T`(84,60)\to(24,60)`} size={58} start={l(0, 0.5)} />
        <Row x={x0 + 700} y={470} tex={T`84-60=24`} size={58} start={l(0, 0.55)} color={MUTED} />
        <Row x={x0} y={570} tex={T`(24,60)\to(24,36)\to(24,12)`} size={58} start={l(1, 0.15)} />
        <Row x={x0} y={670} tex={T`(12,12)`} size={58} start={l(2, 0.3)} />
        <Row x={x0 + 450} y={660} tex={T`\text{GCD}=${Fp(12)}`} size={62} start={l(2, 0.6)} box={OK} />
      </Opaque>
      <Row x={150} y={150} tex={T`\text{GCD}=${Fp(12)}`} size={62} start={l(3, 0.1)} box={OK} />
      <Strip x={150} y={330} items={fib(11, l(3, 0.05), 12)} />
      <Strip x={150 + 11 * PITCH} y={330} items={[{ p: 12, v: '144', start: l(4, 0.57), hl: [l(4, 0.65), OK] }]} />
      <Row x={500} y={590} tex={T`55+89`} size={64} start={l(4, 0.3)} />
      <Row x={800} y={590} tex={T`=144`} size={64} start={l(4, 0.57)} />
      <Badge x={1500} y={700} value="C) 144" start={endOf(scene, 4)} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};
