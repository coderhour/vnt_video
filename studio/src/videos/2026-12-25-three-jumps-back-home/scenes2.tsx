import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Ab, Arrow, Card, Chime, Chip, Discs, GR, GREY, HEP, HEX, Lbl, LoopList, Mk, NEVER, ON, OR, PU, P, RD, ring, SelfLoop, Svg, TexAt, TICK, Token, Tri, win } from './parts';

const L = at;
const F3 = String.raw`f(f(f(x)))=x`;

// ============================================================ the table (sol2-idea + sol2-table)
const COLX = [100, 340, 640, 980, 1300];
const ROWY = (k: number) => 230 + (k - 1) * 88;
type Cell = [string, number];
type RowSpec = { show: number; stays: Cell; loop: Cell; tot: Cell };
const HDR = ['numbers in the set', '1 stays put', '1 is in a loop', 'functions'];
const COLORS = [C.ink, GR, PU, C.ink];
const cellRect = (row: number, col: number) => ({ x: COLX[col] + 3, y: ROWY(row), w: COLX[col + 1] - COLX[col] - 6, h: 76 });

const Table: React.FC<{ hdr: number[]; rows: RowSpec[]; glow?: [number, number, number, number][]; carry?: [number, number, number, number][]}> = ({ hdr, rows, glow = [], carry = [] }) => {
  const f = useCurrentFrame();
  const g = (r: number, c: number) => glow.reduce((m, [rr, cc, a, b]) => (rr === r && cc === c ? Math.max(m, win(f, a, b)) : m), 0);
  return (
    <>
      {HDR.map((h, c) => (
        <Ab key={c} x={COLX[c] + 3} y={118} start={hdr[c]} w={COLX[c + 1] - COLX[c] - 6} style={{ whiteSpace: 'normal', textAlign: 'center', fontSize: 36, fontWeight: 900, color: C.muted, lineHeight: 1.1, height: 100, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}>{h}</Ab>
      ))}
      {rows.map((r, i) => {
        const k = i + 1;
        const cells: [string, number][] = [[String(k), r.show], r.stays, r.loop, r.tot];
        return cells.map(([txt, t], c) => {
          const { x, y, w, h } = cellRect(k, c);
          const o = ease(f, t, 10);
          const gl = g(k, c);
          const loopNo = c === 2 && txt === 'no room';
          return (
            <div key={`${k}-${c}`} style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, transform: `scale(${1 + 0.05 * gl})`, background: gl > 0.3 ? C.primarySoft : '#fff', border: `${gl > 0.3 ? 6 : 4}px solid ${gl > 0.3 ? GR : C.line}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: loopNo ? 38 : 52, fontWeight: 900, color: loopNo ? C.muted : COLORS[c] }}>
              {txt}
            </div>
          );
        });
      })}
      {/* carry: from row a, col 3 down to row b, col 1 along the gap between rows */}
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
        {carry.map(([a, b, t, e], i) => {
          const o = win(f, t, e);
          if (o <= 0) return null;
          const x1 = COLX[3] + 100, x2 = COLX[1] + 100;
          const y1 = ROWY(a) + 76, ym = ROWY(b) - 6, y2 = ROWY(b) + 2;
          return (
            <g key={i} opacity={o}>
              <path d={`M${x1} ${y1} V${ym} H${x2} V${y2 - 12}`} fill="none" stroke={GR} strokeWidth={7} strokeLinejoin="round" />
              <polygon points={`${x2},${y2 + 2} ${x2 - 14},${y2 - 20} ${x2 + 14},${y2 - 20}`} fill={GR} />
            </g>
          );
        })}
      </svg>
    </>
  );
};

const R12: RowSpec[] = [
  { show: ON, stays: ['1', ON], loop: ['no room', ON], tot: ['1', ON] },
  { show: ON, stays: ['1', ON], loop: ['no room', ON], tot: ['1', ON] },
  { show: ON, stays: ['1', ON], loop: ['2', ON], tot: ['3', ON] },
];

// mini figure: n discs on a small ring
const MiniFig: React.FC<{ n: number; cx: number; cy: number; R?: number; children?: React.ReactNode; show?: number; end?: number }> = ({ n, cx, cy, R = 62, children, show = ON, end }) => (
  <Svg><Discs pos={ring(n, cx, cy, R)} r={26} size={32} show={show} end={end} />{children}</Svg>
);

export const Sol2Idea: SceneComponent = ({ scene }) => {
  const rows: RowSpec[] = [
    { show: L(scene, 1, 0.1), stays: ['1', L(scene, 1, 0.25)], loop: ['no room', L(scene, 1, 0.4)], tot: ['1', L(scene, 1, 0.55)] },
    { show: L(scene, 1, 0.3), stays: ['1', L(scene, 1, 0.45)], loop: ['no room', L(scene, 1, 0.6)], tot: ['1', L(scene, 1, 0.75)] },
    { show: L(scene, 2, 0.1), stays: ['1', L(scene, 2, 0.25)], loop: ['2', L(scene, 2, 0.4)], tot: ['3', L(scene, 2, 0.8)] },
  ];
  const ys = [285, 500, 715];
  const t = [L(scene, 2, 0.3), L(scene, 2, 0.5), L(scene, 2, 0.7)];
  return (
    <>
      <Table hdr={[L(scene, 0, 0.1), L(scene, 0, 0.3), L(scene, 0, 0.5), L(scene, 0, 0.7)]} rows={rows} />
      {ys.map((cy, k) => {
        const pos = ring(3, 1610, cy, 80);
        return (
          <Svg key={k}>
            <Discs pos={pos} r={36} size={48} show={t[k]} />
            {k === 0 && range(3).map((i) => <SelfLoop key={i} pos={pos} r={36} lr={20} i={i} t={t[0] + 6 * i} center={{ x: 1610, y: cy }} />)}
            {k > 0 && <Tri pos={pos} r={36} ids={[0, 1, 2]} t={t[k] + 6} color={PU} rev={k === 2} w={5} head={16} stagger={6} />}
          </Svg>
        );
      })}
    </>
  );
};

export const Sol2Table: SceneComponent = ({ scene }) => {
  const rows: RowSpec[] = [
    ...R12,
    { show: L(scene, 0, 0.05), stays: ['3', L(scene, 0, 0.3)], loop: ['6', L(scene, 1, 0.75)], tot: ['9', L(scene, 2, 0.35)] },
    { show: L(scene, 3, 0.05), stays: ['9', L(scene, 3, 0.3)], loop: ['12', L(scene, 4, 0.35)], tot: ['21', L(scene, 4, 0.8)] },
    { show: L(scene, 5, 0.05), stays: ['21', L(scene, 5, 0.3)], loop: ['60', L(scene, 6, 0.4)], tot: ['?', L(scene, 6, 0.9)] },
  ];
  const f = useCurrentFrame();
  const m = [1610, 410];
  const p4 = ring(4, m[0], m[1], 115);
  const done = f >= L(scene, 7, 0.45);
  return (
    <>
      <Table
        hdr={[ON, ON, ON, ON]}
        rows={rows.map((r, i) => (i === 5 ? { ...r, tot: [done ? '81' : '?', r.tot[1]] as Cell } : r))}
        glow={[[3, 3, L(scene, 0, 0.05), L(scene, 0, 0.7)], [4, 3, L(scene, 3, 0.05), L(scene, 3, 0.7)], [2, 3, L(scene, 4, 0.1), L(scene, 4, 0.65)], [5, 3, L(scene, 5, 0.05), L(scene, 5, 0.7)], [3, 3, L(scene, 6, 0.15), L(scene, 6, 0.7)], [6, 3, L(scene, 7, 0.45), L(scene, 8, 0)]]}
        carry={[[3, 4, L(scene, 0, 0.2), L(scene, 1, 0)], [4, 5, L(scene, 3, 0.2), L(scene, 4, 0)], [5, 6, L(scene, 5, 0.2), L(scene, 6, 0)]]}
      />
      {/* L1-L2: 1's arrow has 3 targets, the next 2 */}
      <Svg>
        <Discs pos={p4} r={36} size={48} show={L(scene, 1, 0.1)} end={L(scene, 3, 0)} />
        {[1, 2, 3].map((j, k) => <Arrow key={j} pos={p4} r={36} a={0} b={j} t={L(scene, 1, 0.3 + 0.1 * k)} end={L(scene, 3, 0)} color={PU} dash w={5} head={16} off={0} />)}
        {[2, 3].map((j, k) => <Arrow key={j} pos={p4} r={36} a={1} b={j} t={L(scene, 1, 0.62 + 0.08 * k)} end={L(scene, 3, 0)} color={OR} dash w={5} head={16} off={0} />)}
      </Svg>
      <Lbl x={1610} y={590} start={L(scene, 1, 0.6)} end={L(scene, 3, 0)} align="center" size={40} color={C.muted}>3 choices, then 2</Lbl>
      <TexAt x={1610} y={660} start={L(scene, 1, 0.65)} end={L(scene, 2, 0)} align="center" tex={String.raw`3\times2\times1=6`} size={56} />
      <TexAt x={1610} y={660} start={L(scene, 2, 0.3)} end={L(scene, 3, 0)} align="center" tex={String.raw`3+6=9`} size={64} />
      <TexAt x={1610} y={500} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)} align="center" tex={String.raw`4\times3\times1=12`} size={56} />
      <TexAt x={1610} y={620} start={L(scene, 4, 0.8)} end={L(scene, 5, 0)} align="center" tex={String.raw`9+12=21`} size={64} />
      <TexAt x={1610} y={500} start={L(scene, 6, 0.4)} end={L(scene, 7, 0)} align="center" tex={String.raw`5\times4\times3=60`} size={56} />
      <TexAt x={1610} y={560} start={L(scene, 7, 0.45)} end={L(scene, 8, 0)} align="center" tex={String.raw`21+60=81`} size={72} color={C.green} />
      <Mk x={1580} y={680} start={L(scene, 7, 0.6)} end={L(scene, 8, 0)} ok />
      <Chime at={L(scene, 7, 1)} />
      <Card x={1360} y={300} w={520} start={L(scene, 8, 0.1)} border={PU} style={{ fontSize: 46, textAlign: 'center' }}>Loops: see why</Card>
      <Card x={1360} y={430} w={520} start={L(scene, 8, 0.5)} border={GR} style={{ fontSize: 46, textAlign: 'center' }}>Table: bigger sets</Card>
    </>
  );
};

// ============================================================ traps
const Hdr: React.FC<{ t: number; e?: number; letter: string; val: string }> = ({ t, e, letter, val }) => (
  <Chip x={1000} y={130} start={t} end={e} color={RD} size={56}>{letter}&nbsp; {val}</Chip>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E4 = L(scene, 4, 0);
  const row = (y: number, t: number, label: string, tex: string, red?: boolean) => (
    <Ab x={1000} y={y} start={t} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 44, fontWeight: 800, color: red ? RD : C.ink }}>
      {label}<Tex tex={tex} size={52} color={red ? RD : C.ink} />
    </Ab>
  );
  return (
    <>
      <Svg>
        <Discs pos={HEX} show={L(scene, 0, 0.05)} end={L(scene, 2, 0)} />
        <Tri pos={HEX} ids={[0, 1, 2]} t={L(scene, 0, 0.1)} end={L(scene, 1, 0)} color={PU} />
        <Tri pos={HEX} ids={[3, 4, 5]} t={L(scene, 0, 0.6)} end={L(scene, 1, 0)} color={OR} dash />
        {range(6).map((i) => <SelfLoop key={i} pos={HEX} i={i} t={L(scene, 1, 0.5 + 0.05 * i)} end={L(scene, 2, 0)} color={GR} dash />)}
      </Svg>
      <Hdr t={L(scene, 0, 0.05)} e={L(scene, 1, 0)} letter="A" val="41" />
      <TexAt x={1000} y={240} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} tex={String.raw`1+40=41`} size={72} />
      <Lbl x={1000} y={360} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} color={RD} size={56}>+40 missing</Lbl>
      <Hdr t={L(scene, 1, 0.05)} e={L(scene, 2, 0)} letter="C" val="80" />
      <TexAt x={1000} y={240} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} tex={String.raw`40+40=80`} size={72} />
      <Lbl x={1000} y={360} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} color={RD} size={56}>+1 missing</Lbl>
      <Hdr t={L(scene, 2, 0.05)} e={E4} letter="E" val="121" />
      <TexAt x={1000} y={240} start={L(scene, 2, 0.25)} end={E4} tex={String.raw`1+40+20\times2\times2=121`} size={64} />
      <Ab x={1000} y={360} start={L(scene, 2, 0.5)} end={E4} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 900 }}>
        <span style={{ position: 'relative', color: RD }}>20 splits<span style={{ position: 'absolute', left: -8, right: -8, top: '52%', height: 8, borderRadius: 4, background: RD, opacity: ease(f, L(scene, 2, 0.6), 10) }} /></span>
        <span style={{ color: C.muted }}>→</span>
        <span style={{ color: C.green, opacity: ease(f, L(scene, 2, 0.8), 10) }}>10</span>
      </Ab>
      <Ab x={1000} y={500} start={L(scene, 3, 0.2)} end={E4} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 56, fontWeight: 900 }}>
        <span style={{ border: `5px solid ${PU}`, borderRadius: 18, padding: '2px 22px', color: PU, background: '#fff' }}>123 | 456</span>
        <span>=</span>
        <span style={{ border: `5px solid ${OR}`, borderRadius: 18, padding: '2px 22px', color: OR, background: '#fff' }}>456 | 123</span>
      </Ab>
      <Hdr t={L(scene, 4, 0.05)} letter="B" val="72" />
      <TexAt x={1000} y={240} start={L(scene, 4, 0.3)} end={L(scene, 5, 0)} tex={String.raw`72=\;?`} size={80} />
      {row(240, L(scene, 5, 0.12), '#1 loops: ', '60')}
      {row(330, L(scene, 5, 0.38), '#1 stays, #2 loops: ', String.raw`4\times3\times1=12`)}
      {row(420, L(scene, 5, 0.65), '#1 and #2 stay: ', '9', true)}
      <Lbl x={1560} y={425} start={L(scene, 5, 0.7)} size={46} color={RD}>lost</Lbl>
      <TexAt x={1000} y={540} start={L(scene, 5, 0.78)} tex={String.raw`60+12=72`} size={64} />
      <TexAt x={1000} y={640} start={L(scene, 5, 0.9)} tex={String.raw`72+9=81`} size={64} />
    </>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Svg><Discs pos={HEP} r={42} size={52} /></Svg>
    <TexAt x={1000} y={200} start={ON} tex={F3} size={76} color={PU} />
    <TexAt x={1000} y={340} start={L(scene, 0, 0.45)} tex={String.raw`\{1,\dots,7\}:`} size={64} />
    <Lbl x={1000} y={450} start={L(scene, 0, 0.6)} size={56}>how many functions?</Lbl>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Discs pos={HEP} r={42} size={52} /></Svg>
    <TexAt x={1000} y={130} start={ON} tex={F3} size={60} color={PU} />
    <TexAt x={1000} y={230} start={ON} tex={String.raw`\{1,\dots,7\}:\ \text{how many functions?}`} size={46} />
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
  </>
);

export const VariantA: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Discs pos={HEP} r={42} size={52} />
      <SelfLoop pos={HEP} r={42} i={6} t={L(scene, 2, 0.2)} color={GR} />
      <Tri pos={HEP} r={42} ids={[0, 1, 2]} t={L(scene, 2, 0.3)} color={PU} />
      <Tri pos={HEP} r={42} ids={[3, 4, 5]} t={L(scene, 2, 0.5)} color={OR} />
    </Svg>
    <LoopList show={ON} vals={[['1', L(scene, 0, 0.35)], ['70', L(scene, 1, 0.6)], ['280', L(scene, 3, 0.6)]]} />
    <Lbl x={40} y={400} start={L(scene, 2, 0.35)} size={52} color={GR}>7 ways</Lbl>
    <Lbl x={480} y={440} start={L(scene, 2, 0.7)} align="center" size={80} color={PU}>40</Lbl>
    <TexAt x={1000} y={410} start={L(scene, 0, 0.4)} tex={String.raw`7\times6\times5\div6=35`} size={60} />
    <TexAt x={1000} y={490} start={L(scene, 1, 0.3)} tex={String.raw`35\times2=70`} size={60} />
    <TexAt x={1000} y={570} start={L(scene, 3, 0.3)} tex={String.raw`7\times40=280`} size={60} />
    <TexAt x={1000} y={660} start={L(scene, 4, 0.25)} end={L(scene, 4, 0.72)} tex={String.raw`1+70+280`} size={76} color={C.green} />
    <TexAt x={1000} y={660} start={L(scene, 4, 0.72)} tex={String.raw`1+70+280=351`} size={76} color={C.green} />
    <Ab x={1000} y={760} start={L(scene, 4, 0.95)} style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 40, fontWeight: 800, color: C.muted }}>Table check:<Tex tex={String.raw`81+6\times5\times9=351`} size={48} color={C.ink} /></Ab>
    <Chime at={L(scene, 4, 1)} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Discs pos={HEX} />
      <Tri pos={HEX} ids={[0, 1, 2]} t={ON} color={PU} />
      {[3, 4, 5].map((i) => <SelfLoop key={i} pos={HEX} i={i} t={L(scene, 0, 0.55 + 0.06 * i)} color={GR} />)}
      <Token pos={HEX} path={[0, 1, 2, 0]} t={L(scene, 0, 0.2)} hop={24} />
    </Svg>
    <TexAt x={1000} y={180} start={L(scene, 1, 0.1)} tex={String.raw`1+40+40`} size={88} />
    <Chip x={1000} y={330} start={L(scene, 1, 0.25)} color={GR} size={46}>0 loops</Chip>
    <Chip x={1250} y={330} start={L(scene, 1, 0.4)} color={PU} size={46}>1 loop</Chip>
    <Chip x={1470} y={330} start={L(scene, 1, 0.55)} color={OR} size={46}>2 loops</Chip>
    <TexAt x={1000} y={470} start={L(scene, 1, 0.65)} tex={String.raw`123\,|\,456\;=\;456\,|\,123`} size={64} />
    <SignOff start={L(scene, 2, 0.1)} text="You have got this!" />
  </>
);
