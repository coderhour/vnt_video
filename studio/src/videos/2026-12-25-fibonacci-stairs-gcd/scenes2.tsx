import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, Bar, Card, Chime, Chip, endOf, Fp, HOP, INK, Item, L, LAND, Lbl, Opaque, PITCH, RED, Row, Stairs, Strip, SvgFull, T, TICK, tg, ta, tv, VIO, win, OK, cxOf, GREY, type View } from './parts';

const MUTED = C.muted;
const FIB = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377];
const fib = (n: number, t0: number, dt = 4, extra: Partial<Item> = {}): Item[] => range(n).map((i) => ({ p: i + 1, v: String(FIB[i]), start: t0 + i * dt, ...extra }));

const Choices5: React.FC<{ x: number; y: number; w?: number; size?: number; lit?: number; start?: number; struck?: { i: number; at: number }[]; gap?: number }> = ({ x, y, w = 200, size = 48, lit, start = 0, struck = [], gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {['12', '89', '144', '233', '377'].map((c, i) => {
        const st = struck.find((s) => s.i === i);
        const sp = st ? ease(f, st.at, 10) : 0;
        const on = lit === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: 78, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', opacity: ease(f, start + i * 3, 8) * (1 - 0.55 * sp), background: on ? 'rgba(33,196,93,0.15)' : '#fff', borderRadius: 22, fontWeight: 900, border: `4px solid ${on ? OK : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: MUTED, fontSize: size * 0.75 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, position: 'relative' }}>{c}{sp > 0 && <span style={{ position: 'absolute', left: -6, top: '50%', height: 7, width: `${(size * 0.55 * c.length + 12) * sp}px`, background: RED, borderRadius: 4, transform: 'rotate(-8deg)' }} />}</span>
          </div>
        );
      })}
    </>
  );
};

// ============================================================ sol2-loop
const REM = [1, 1, 2, 3, 5, 0, 5, 5, 2, 7, 1, 0];
const cellX = (k: number) => 270 + 125 * k;
const Cell: React.FC<{ k: number; v: number | string; start: number; y: number; p: number | string; dim?: boolean; hide?: boolean }> = ({ k, v, start, y, p, dim, hide }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (hide && o <= 0) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: cellX(k) - 31, top: y - 66, width: 62, height: 62, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 38, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.55 : 1 }}>{p}</div>
      <div style={{ position: 'absolute', left: cellX(k) - 60, top: y, width: 120, height: 110, boxSizing: 'border-box', borderRadius: 18, background: v === 0 && o > 0 ? 'rgba(33,196,93,0.16)' : '#fff', border: `5px solid ${v === 0 && o > 0 ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, color: v === 0 ? OK : INK, opacity: dim ? 0.6 : 1 }}>
        <span style={{ opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>{v}</span>
      </div>
    </>
  );
};
export const Loop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const t2 = [0.08, 0.2, 0.32, 0.44, 0.56, 0.7];
  const t3 = [0.04, 0.12, 0.2, 0.28, 0.35, 0.42];
  return (
    <>
      <Choices5 x={210} y={130} w={190} size={44} start={4} />
      <Lbl x={210} y={225} start={l(0, 0.3)} size={46} color={MUTED}>remainder when we divide by 8</Lbl>
      {REM.map((v, k) => <Cell key={k} k={k} v={v} p={k + 1} y={345} start={k < 6 ? l(2, t2[k]) : l(3, t3[k - 6])} />)}
      <Row x={210} y={500} tex={T`5+5=10,\ 10-8=2`} size={58} start={l(1, 0.3)} end={l(2, 0)} />
      <Row x={900} y={500} tex={T`3+5=8\to ${tg('0')}`} size={58} start={l(2, 0.62)} end={l(3, 0)} />
      <Cell k={0} v={1} p={13} y={650} start={l(3, 0.62)} dim hide />
      <Cell k={1} v={1} p={14} y={650} start={l(3, 0.72)} dim hide />
      <SvgFull>
        <path d={`M${cellX(11)} 462 C${cellX(11)} 560 ${cellX(0)} 480 ${cellX(0)} 575`} stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ease(f, l(3, 0.78), 22)} opacity={win(f, l(3, 0.78))} />
        <polygon points="-18,-14 18,-14 0,16" fill={VIO} transform={`translate(${cellX(0)} 580)`} opacity={ease(f, l(3, 0.88), 6)} />
      </SvgFull>
      <Chip x={1000} y={640} start={l(3, 0.8)} color={VIO} size={54}>loop: 12 places</Chip>
    </>
  );
};

// ============================================================ sol2-test
const Blocks: React.FC<{ y: number; n: number; start: number; tex: string }> = ({ y, n, start, tex }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Row x={60} y={y + 4} tex={tex} size={52} start={start} />
      {range(n).map((i) => (
        <div key={i} style={{ position: 'absolute', left: 440 + i * 156, top: y, width: 146, height: 84, boxSizing: 'border-box', borderRadius: 14, background: VIO, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + 6 + i * 6, 8), transform: `scale(${0.8 + 0.2 * ease(f, start + 6 + i * 6, 8)})` }}>12</div>
      ))}
      <div style={{ position: 'absolute', left: 440 + n * 156 + 6, top: y + 4, width: 76, height: 76, borderRadius: '50%', background: OK, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start + 12 + n * 6, 8) }}>0</div>
    </>
  );
};
export const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const e4 = l(4, 0);
  return (
    <>
      <Opaque start={0} end={e4}>
        <Blocks y={150} n={7} start={l(0, 0.05)} tex={T`84=7\times12`} />
        <Blocks y={270} n={5} start={l(0, 0.5)} tex={T`60=5\times12`} />
        <Row x={440} y={410} tex={T`8\mid ${Fp(84)}`} size={60} start={l(1, 0.1)} />
        <Row x={940} y={410} tex={T`8\mid ${Fp(60)}`} size={60} start={l(1, 0.4)} />
        <Row x={440} y={510} tex={T`8\mid\gcd(${Fp(84)},${Fp(60)})`} size={60} start={l(1, 0.7)} />
        <Choices5 x={150} y={640} w={210} size={50} start={l(2, 0)} lit={f >= l(3, 0.1) ? 2 : undefined} struck={[{ i: 1, at: l(2, 0.15) }, { i: 3, at: l(2, 0.25) }, { i: 4, at: l(2, 0.35) }, { i: 0, at: l(2, 0.7) }]} />
        <Chip x={1380} y={645} start={l(2, 0.4)} end={l(2, 0.68)} color={RED} size={48}>odd</Chip>
        <Row x={150} y={745} tex={T`12=8+4`} size={56} start={l(2, 0.75)} color={RED} />
        <Row x={1000} y={730} tex={T`144=8\times18`} size={62} start={l(3, 0.3)} box={OK} />
        <Check x={870} y={738} start={l(3, 0.55)} />
      </Opaque>
      <Chime start={endOf(scene, 3)} />
      <Card x={200} y={250} w={1500} start={l(4, 0.15)} color={LAND} size={58}><b>Test the choices:</b> when you have choices</Card>
      <Card x={200} y={450} w={1500} start={l(4, 0.5)} color={VIO} size={58}><b>Shrink the places:</b> always works</Card>
    </>
  );
};
const Check: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) }} width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={C.green} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const lit = [0, 1, 3, 4];
  const s = (i: number) => l(i, 0);
  const e = (i: number) => l(i + 1, 0);
  const b = fibList([0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89], l(1, 0.1), 6, 0);
  const d = fibList([1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233], l(2, 0.1), 6);
  return (
    <>
      <Choices5 x={150} y={130} w={230} size={46} lit={undefined} start={4} />
      {lit.map((c, k) => <LitBox key={c} x={150 + c * 252} y={130} w={230} start={s(k)} end={e(k)} />)}
      {/* A */}
      <Strip x={900} y={330} items={[{ p: 12, v: '', start: l(0, 0.1), end: e(0), blank: true }]} />
      <Chip x={620} y={520} start={l(0, 0.5)} end={e(0)} color={RED} size={54}>place, not value</Chip>
      {/* B */}
      <Strip x={250} y={330} items={b.map((it, i) => ({ ...it, end: e(1), hl: i === 11 ? [l(1, 0.85), HOP] as [number, string] : undefined }))} />
      <Lbl x={250} y={520} start={l(1, 0.6)} end={e(1)} size={46} color={RED}>a 0 in place 1 shifts every place</Lbl>
      {/* D */}
      <Strip x={250} y={330} items={d.map((it, i) => ({ ...it, end: e(2), hl: i === 11 ? [l(2, 0.85), HOP] as [number, string] : undefined, red: i === 0 }))} />
      <Lbl x={250} y={520} start={l(2, 0.6)} end={e(2)} size={46} color={RED}>one 1 is missing from the start</Lbl>
      {/* E */}
      <Strip x={560} y={330} items={[{ p: 12, v: '144', start: l(3, 0.1), end: e(3), hl: [l(3, 0.4), OK] }, { p: 13, v: '233', start: l(3, 0.2), end: e(3) }, { p: 14, v: '377', start: l(3, 0.3), end: e(3), hl: [l(3, 0.55), HOP] }]} />
      <Chip x={620} y={520} start={l(3, 0.6)} end={e(3)} color={RED} size={54}>2 too far</Chip>
      {/* last line */}
      <Strip x={300} y={330} items={fib(6, l(4, 0.1), 8)} />
      <Chip x={300} y={520} start={l(4, 0.5)} color={OK} size={50}>both 1s get a place</Chip>
    </>
  );
};
const fibList = (v: number[], t0: number, dt: number, shift = 1): Item[] => v.map((x, i) => ({ p: i + 1, v: String(x), start: t0 + i * dt, ...(shift === 0 && i === 0 ? { red: true } : {}) }));
const LitBox: React.FC<{ x: number; y: number; w: number; start: number; end: number }> = ({ x, y, w, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: 78, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${RED}`, background: 'rgba(239,67,67,0.1)', opacity: o }} />;
};

// ============================================================ variant
const SubRing: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <sub style={{ color: VIO, fontSize: '0.62em', border: `6px solid ${p > 0 ? VIO : 'transparent'}`, borderRadius: 999, padding: `0 ${4 + 10 * p}px`, background: p > 0 ? 'rgba(123,97,255,0.12)' : 'none' }}>{children}</sub>;
};
const VCard: React.FC<{ ring: number; x?: number; y?: number; w?: number; size?: number }> = ({ ring, x = 150, y = 200, w = 1200, size = 74 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 40px', fontSize: size, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
    What is gcd(F<SubRing on={ring}>75</SubRing>, F<SubRing on={ring}>45</SubRing>)?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard ring={L(scene, 1, 0.3)} x={200} y={240} w={1520} size={86} />
    <Chip x={200} y={480} start={L(scene, 1, 0.45)} color={VIO} size={56}>places, not values</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard ring={-99} x={70} y={260} w={1230} size={60} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Opaque start={0} end={l(2, 0)}>
        <Bar x={200} y={230} from={75} steps={[{ to: 30, start: l(0, 0.15) }, { to: 15, start: l(1, 0.1) }]} />
        <Bar x={200} y={340} from={45} steps={[{ to: 15, start: l(0, 0.6) }]} />
        <Row x={200} y={470} tex={T`(75,45)\to(30,45)\to(30,15)`} size={58} start={l(0, 0.15)} />
        <Row x={200} y={580} tex={T`(15,15)`} size={58} start={l(1, 0.15)} />
        <Row x={560} y={570} tex={T`\text{GCD}=${Fp(15)}`} size={62} start={l(1, 0.45)} box={OK} />
      </Opaque>
      <Strip x={560} y={220} items={[{ p: 12, v: '144', start: l(2, 0.1) }, { p: 13, v: '233', start: l(2, 0.45) }, { p: 14, v: '377', start: l(2, 0.8) }, { p: 15, v: '610', start: l(3, 0.55), hl: [l(3, 0.62), OK] }]} />
      <Row x={700} y={480} tex={T`233+377`} size={68} start={l(3, 0.25)} />
      <Row x={1060} y={480} tex={T`=610`} size={68} start={l(3, 0.52)} />
      <Badge x={960} y={720} value="610" start={endOf(scene, 3)} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.1), b = L(scene, 1, 0.1);
  return (
    <>
      <Row x={170} y={250} tex={T`\gcd(F_{${tv('m')}},F_{${tv('n')}})=F_{${tv('\\gcd(m,n)')}}`} size={96} start={a} />
      <Chip x={420} y={470} start={b} color={VIO} size={54}>m, n, gcd(m, n) are places</Chip>
      <Stairs n={4} v={{ tx: 1260, ty: 252, s: 0.62 }} nums={false} arcs={[{ a: 0, b: 2, color: LAND, start: a + 10 }, { a: 2, b: 3, color: LAND, start: a + 22 }, { a: 3, b: 4, color: LAND, start: a + 34 }]} />
      <div style={{ display: 'none', opacity: f }} />
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

// ============================================================ thumb figure
export const ThumbFig: React.FC = () => (
  <div style={{ width: 640, height: 520, position: 'relative' }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: 640, textAlign: 'center', fontSize: 52, fontWeight: 900, color: MUTED }}>gcd</div>
    {[{ x: 20, t: Fp(84) }, { x: 340, t: Fp(60) }].map((c, i) => (
      <div key={i} style={{ position: 'absolute', left: c.x, top: 70, width: 280, height: 130, borderRadius: 24, background: '#fff', border: `6px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
        <Tex tex={c.t} size={84} />
      </div>
    ))}
    <svg style={{ position: 'absolute', left: 0, top: 230 }} width={640} height={290} viewBox="0 0 640 290">
      {[1, 2, 3, 5, 8].map((v, i) => {
        const h = 72 + 46 * i;
        return (
          <g key={i}>
            <rect x={70 + i * 100} y={280 - h} width={100} height={h} fill="#e9edf6" stroke="#b7bfd2" strokeWidth={5} />
            <rect x={70 + i * 100} y={280 - h} width={100} height={12} fill={LAND} />
            <text x={120 + i * 100} y={280 - h + 62} textAnchor="middle" fontSize={50} fontWeight={900} fill={INK}>{v}</text>
          </g>
        );
      })}
    </svg>
  </div>
);
void GREY; void HOP; void Card; void ta; void PITCH; void cxOf; void Lbl; void fadeUp; void RED; void win;
