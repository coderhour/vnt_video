import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Card, Eq, MarkIcon, Say, Stg, Tag, Vis } from '../2026-11-18-hexagon-diagonal-regions/parts';
import {
  Badge, FIG, HEX, HEX_DIAGS, HEX_LONG, HPIECES, NAMES, OCT, OCT_CENTER, OCT_DIAGS, OCT_LONG, OCT_MEETS, ORANGE, PCOL, PIECES, SLUG, TEAL, TICK, TRIPLES,
  WOBBLY, X, hasD, lerp, lerpT, m, rotCW, triOn, type Tr, type U, type VS,
} from './parts';

export { SLUG };

const VIO = C.violet, GRN = C.primary, ERR = C.red, BLU = C.blue;
const PX = 1150;
const PW = 730;
const CHS = ['72', '80', '86', '91', '99'];
const Q1 = 'All diagonals of a regular octagon are drawn. Into how many regions do they divide the inside of the octagon?';
const pulse = (f: number, s: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));
const win = (f: number, s: number, e: number, d = 8) => ease(f, s, d) * (1 - ease(f, e, d));

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- figure primitives (inside <Stg>) ----------
const pathOf = (T: Tr, pts: U[]) => `M ${pts.map((p) => m(T, p).join(' ')).join(' L ')} Z`;
const Poly: React.FC<{ T: Tr; pts: U[]; fill: string; o?: number; stroke?: string; sw?: number }> = ({ T, pts, fill, o = 1, stroke, sw = 0 }) =>
  o <= 0.002 ? null : <path d={pathOf(T, pts)} fill={fill} opacity={o} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;

const Outline: React.FC<{ T: Tr; V: VS; names?: string; o?: number; w?: number; fill?: string; color?: string }> = ({ T, V, names = NAMES, o = 1, w = 7, fill = '#fff', color = C.ink }) => (
  <path d={pathOf(T, names.split('').map((c) => V[c]))} fill={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} />
);

const Dg: React.FC<{ T: Tr; V: VS; n: string; p?: number; w?: number; color?: string; o?: number; dash?: string }> = ({ T, V, n, p = 1, w = 3.5, color = TEAL, o = 1, dash }) => {
  if (p <= 0 || o <= 0.002) return null;
  const [x0, y0] = m(T, V[n[0]]);
  const [x1, y1] = m(T, V[n[1]]);
  return <line x1={x0} y1={y0} x2={x0 + (x1 - x0) * p} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Dgs: React.FC<{ T: Tr; V: VS; names: string[]; w?: number; color?: string; o?: number | ((n: string) => number) }> = ({ T, V, names, w = 3.5, color = TEAL, o = 1 }) => (
  <>{names.map((n) => <Dg key={n} T={T} V={V} n={n} w={w} color={color} o={typeof o === 'function' ? o(n) : o} />)}</>
);

const Lbls: React.FC<{ T: Tr; V: VS; o?: number; size?: number; only?: string; off?: number; dim?: number }> = ({ T, V, o = 1, size = 48, only, off = 50, dim = 1 }) => (
  <g fontFamily="Nunito, sans-serif" fontWeight={800} fontSize={size} fill={C.ink} textAnchor="middle" dominantBaseline="central">
    {Object.keys(V).filter((c) => !only || only.includes(c)).map((c) => {
      const [x, y] = m(T, V[c]);
      const d = Math.hypot(V[c][0], V[c][1]) || 1;
      const left = c === 'A';
      return <text key={c} x={left ? x - 62 : x + (V[c][0] / d) * off} y={left ? y + 14 : y - (V[c][1] / d) * off} opacity={o * dim}>{c}</text>;
    })}
  </g>
);

const Dt: React.FC<{ T: Tr; p: U; s?: number; r?: number; color?: string }> = ({ T, p, s = 1, r = 9, color = C.ink }) => {
  if (s <= 0) return null;
  const [x, y] = m(T, p);
  return <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={2.5 * Math.min(1, s)} />;
};
const Rg: React.FC<{ T: Tr; p: U; r?: number; o?: number; color?: string; w?: number }> = ({ T, p, r = 22, o = 1, color = ORANGE, w = 6 }) => {
  if (o <= 0.002) return null;
  const [x, y] = m(T, p);
  return <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;
};

const Txt: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode; anchor?: 'middle' | 'start' }> = ({ x, y, o = 1, size = 44, color = C.ink, children, anchor = 'middle' }) => (
  <text x={x} y={y} opacity={o} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={size} fill={color} textAnchor={anchor} dominantBaseline="central">{children}</text>
);

/** Choice chips as a wrapping grid in the right panel. */
const Chs: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; hl?: number }> = ({ x, y, w = PW, start, hl = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18 }}>
      {CHS.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: hl === i ? C.green : C.card, color: hl === i ? '#fff' : C.ink, borderRadius: 18, padding: '10px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: hl === i ? '#fff' : C.muted, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Big number pill (piece counter). */
const Pill: React.FC<{ x: number; y: number; start: number; end?: number; label: string; value: string; color?: string }> = ({ x, y, start, end, label, value, color = VIO }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 40, padding: '10px 36px', textAlign: 'center', whiteSpace: 'nowrap', boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>
      <div style={{ fontSize: 40, fontWeight: 800 }}>{label}</div>
      <div style={{ fontSize: 110, fontWeight: 900, lineHeight: 1.05 }}>{value}</div>
    </div>
  );
};

const QCard: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; x?: number; y?: number; w?: number; size?: number; end?: number }> = ({ scene, x = PX, y = 110, w = PW, size = 42, end }) => (
  <Card x={x} y={y} w={w} start={0} end={end} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
    All diagonals of a <Mark on={at(scene, 0, 0.1)}>regular octagon</Mark> are drawn. Into <Mark on={at(scene, 1, 0.3)}>how many regions</Mark> do they divide the <Mark on={at(scene, 1, 0.6)}>inside</Mark> of the octagon?
  </Card>
);

/** The question figure: octagon, all 20 diagonals, labels. */
const FigAll: React.FC<{ T?: Tr; o?: (n: string) => number; w?: number; labels?: number; color?: string }> = ({ T = FIG, o = () => 1, w = 3.5, labels = 1, color = TEAL }) => (
  <>
    <Outline T={T} V={OCT} />
    <Dgs T={T} V={OCT} names={OCT_DIAGS} w={w} color={color} o={o} />
    <Lbls T={T} V={OCT} o={labels} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sp = ease(f, a(1, 0.0), 24);
  const TL = lerpT(FIG, { cx: 480, cy: 420, R: 290 }, sp);
  const TR: Tr = { cx: 1440, cy: 420, R: 290 };
  const cen = pulse(f, a(1, 0.55), 40);
  return (
    <Bg>
      <Stg>
        <Outline T={TL} V={OCT} />
        {OCT_DIAGS.map((n, i) => <Dg key={n} T={TL} V={OCT} n={n} w={3.5} p={ease(f, 6 + i * 4, 14)} />)}
        <Lbls T={TL} V={OCT} o={1 - sp} />
        <g opacity={sp}>
          <Outline T={TR} V={WOBBLY} />
          <Dgs T={TR} V={WOBBLY} names={OCT_DIAGS} w={3.5} />
        </g>
        <Rg T={TL} p={OCT_CENTER} r={26} o={cen} color={ERR} w={7} />
      </Stg>
      <Say x={480} y={45} center start={a(1, 0.1)} size={56} color={C.ink}>regular</Say>
      <Say x={1440} y={45} center start={a(1, 0.4)} size={56} color={C.ink}>wobbly</Say>
      <Say x={480} y={725} center start={a(1, 0.2)} size={60} color={GRN}>fewer pieces</Say>
      <Say x={1440} y={725} center start={a(1, 0.5)} size={60} color={VIO}>more pieces</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><FigAll /></Stg>
    <QCard scene={scene} />
    <Chs x={PX} y={470} start={(i) => at(scene, 2, 0.12 + 0.13 * i)} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const hl = ease(f, a(1, 0.1), 10);
  const sideO = ease(f, a(1, 0.45), 10);
  const [ax, ay] = m(FIG, OCT.A), [bx, by] = m(FIG, OCT.B);
  const mx = (ax + bx) / 2, my = (ay + by) / 2;
  const sides = NAMES.split('').map((c, i) => [OCT[c], OCT[NAMES[(i + 1) % 8]]] as [U, U]);
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={OCT} />
        <Dgs T={FIG} V={OCT} names={OCT_DIAGS} o={(n) => (n === 'AD' ? 1 : 1 - 0.8 * hl)} />
        <Dg T={FIG} V={OCT} n="AD" w={5 + 7 * hl} color={VIO} o={hl} />
        <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#9aa1b0" strokeWidth={14} strokeLinecap="round" opacity={sideO * 0.9} />
        <path d={`M ${mx - 30} ${my - 30} L ${mx + 30} ${my + 30} M ${mx + 30} ${my - 30} L ${mx - 30} ${my + 30}`} stroke={ERR} strokeWidth={9} strokeLinecap="round" opacity={sideO} />
        {sides.map(([p, q], i) => {
          const [x0, y0] = m(FIG, p), [x1, y1] = m(FIG, q);
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
          const nx = -dy / L, ny = dx / L;
          return <line key={i} x1={cx + nx * 14} y1={cy + ny * 14} x2={cx - nx * 14} y2={cy - ny * 14} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, a(2, 0.3 + 0.03 * i), 8)} />;
        })}
        <Lbls T={FIG} V={OCT} />
      </Stg>
      <QCard scene={scene} end={a(1, 0.05)} />
      <Card x={PX} y={130} w={PW} start={a(1, 0.08)} color={VIO} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.25, padding: '14px 26px' }}>
        <b style={{ color: VIO }}>diagonal:</b> joins two corners that are not next to each other
      </Card>
      <Card x={PX} y={340} w={PW} start={a(1, 0.45)} style={{ fontSize: 42, fontWeight: 700, padding: '14px 26px' }}>
        <b style={{ color: C.muted }}>side AB:</b> a side, not a diagonal
      </Card>
      <Card x={PX} y={470} w={PW} start={a(2, 0.15)} color={GRN} style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.25, padding: '14px 26px' }}>
        <b style={{ color: GRN }}>regular:</b> all sides equal, all angles equal
      </Card>
      <Card x={PX} y={650} w={PW} start={a(2, 0.65)} color={GRN} style={{ fontSize: 46, fontWeight: 800, padding: '14px 26px' }}>
        Count the regions inside: <b style={{ color: GRN }}>?</b>
      </Card>
    </Bg>
  );
};

// ---------- pause 1 ----------
const TLeft: Tr = { cx: 470, cy: 480, R: 300 };
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><FigAll T={TLeft} labels={1} /></Stg>
    <Card x={880} y={90} w={1000} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, padding: '18px 30px' }}>{Q1}</Card>
    <Chs x={880} y={300} w={1000} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1400} y={680} tick={TICK} />
  </Bg>
);

// ---------- solution 1: slices ----------
const SLICE_COL = ['#fde7c3', '#d9e6ff'];
const Sol1Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const longT = [a(2, 0.42), a(2, 0.58), a(2, 0.72), a(2, 0.86)];
  const dim = ease(f, a(2, 0.1), 12) * 0.82;
  const glow = (n: string) => ease(f, longT[OCT_LONG.indexOf(n)] ?? 1e9, 10);
  const rot = ease(f, a(5, 0.25), 40) * 45;
  const rOn = ease(f, a(5, 0.2), 10);
  const [ox, oy] = m(FIG, OCT_CENTER);
  const oct = NAMES.split('').map((c) => OCT[c]);
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={OCT} />
        {range(8).map((k) => <Poly key={k} T={FIG} pts={[OCT_CENTER, OCT[NAMES[k]], OCT[NAMES[(k + 1) % 8]]]} fill={SLICE_COL[k % 2]} o={ease(f, a(3, 0.15 + 0.08 * k), 10) * 0.85} />)}
        <Dgs T={FIG} V={OCT} names={OCT_DIAGS.filter((n) => !OCT_LONG.includes(n))} o={1 - dim} />
        {OCT_LONG.map((n) => <Dg key={n} T={FIG} V={OCT} n={n} w={3.5 + 8 * glow(n)} color={glow(n) > 0.5 ? VIO : TEAL} o={1 - dim * (1 - glow(n))} />)}
        <Dt T={FIG} p={OCT_CENTER} s={ease(f, a(1, 0.45), 8)} r={13} color={ERR} />
        {/* rotation: ghost + turning copy */}
        <g opacity={rOn}>
          <path d={pathOf(FIG, oct)} fill="none" stroke="#9aa1b0" strokeWidth={9} strokeDasharray="14 12" strokeLinejoin="round" />
          <g transform={`rotate(${rot} ${ox} ${oy})`} opacity={0.9}>
            <path d={pathOf(FIG, oct)} fill="none" stroke={ORANGE} strokeWidth={7} strokeLinejoin="round" />
            {OCT_LONG.map((n) => <Dg key={n} T={FIG} V={OCT} n={n} w={6} color={ORANGE} />)}
          </g>
        </g>
        <Lbls T={FIG} V={OCT} />
        <Txt x={ox + 36} y={oy + 30} size={56} o={ease(f, a(1, 0.5), 8)} color={ERR}>O</Txt>
      </Stg>
      <Say x={PX} y={150} start={a(0, 0.3)} end={a(1, 0.2)} size={52} color={C.muted}>that's a LOT of pieces</Say>
      <Tag x={PX} y={150} start={a(1, 0.45)} end={a(2, 0.2)} size={50} color={ERR}>center = O</Tag>
      {OCT_LONG.map((n, i) => <Tag key={n} x={PX + (i % 2) * 240} y={150 + Math.floor(i / 2) * 90} start={longT[i]} end={a(3, 0)} size={52} color={VIO}>{n[0]} {n[1]}</Tag>)}
      <Tag x={PX} y={150} start={a(3, 0.2)} size={50} color={GRN}>8 thin slices</Tag>
      <Card x={PX} y={290} w={PW} start={a(4, 0.2)} color={VIO} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, padding: '16px 28px' }}>
        slice walls = <b style={{ color: VIO }}>diagonals</b>
        <div style={{ fontSize: 42, fontWeight: 700, color: C.muted, marginTop: 6 }}>so no piece is cut in two</div>
      </Card>
      <Card x={PX} y={290} w={PW} start={a(5, 0.1)} color={ORANGE} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, padding: '16px 28px' }}>
        turn one corner: <b style={{ color: ORANGE }}>45°</b>
        <div style={{ fontSize: 42, fontWeight: 700, color: C.muted, marginTop: 6 }}>lands on itself, so all 8 slices match</div>
      </Card>
      <Vis a={a(5, 0.85)}><Tag x={PX} y={560} start={0} size={52} color={GRN}>same picture ✓</Tag></Vis>
    </Bg>
  );
};

// ---------- solution 1: count one slice ----------
const ZOOM: Tr = { cx: 620, cy: 840, R: 700 };
const PIECE_AT = (a: (i: number, t?: number) => number): number[] => [
  a(1, 0.4), a(1, 0.65), a(2, 0.35), a(2, 0.55), a(3, 0.5), a(4, 0.3), a(4, 0.4), a(4, 0.6), a(4, 0.7), a(5, 0.3),
];
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const z = ease(f, a(0, 0.25), 30) * (1 - ease(f, a(6, 0), 30));
  const T = lerpT(FIG, ZOOM, z);
  const pa = PIECE_AT(a);
  const slice: U[] = [OCT_CENTER, OCT.A, OCT.B];
  const cnt = f < a(1, 0.8) ? '' : f < a(2, 0.85) ? '2' : f < a(3, 0.85) ? '4' : f < a(4, 0.88) ? '5' : f < a(5, 0.75) ? '9' : '10';
  const cStart = a(1, 0.8);
  const outAll = 1 - z;
  const zoomed = f < a(6, 0.0) + 30;
  return (
    <Bg>
      <Stg>
        <defs>
          <clipPath id="sl"><path d={pathOf(T, slice)} /></clipPath>
        </defs>
        <g opacity={outAll}><Outline T={T} V={OCT} /><Dgs T={T} V={OCT} names={OCT_DIAGS} w={3.5} /></g>
        <Poly T={T} pts={slice} fill="#fff" o={z} />
        {PIECES.map((p, i) => <Poly key={i} T={T} pts={p} fill={PCOL[i]} o={ease(f, pa[i], 10) * 0.6} />)}
        {range(7).map((k0) => {
          const k = k0 + 1;
          const s = a(6, 0.04 + 0.055 * k);
          return PIECES.map((p, i) => <Poly key={`${k}-${i}`} T={T} pts={p.map((u) => rotCW(u, 45 * k))} fill={PCOL[i]} o={ease(f, s, 10) * 0.6} />);
        })}
        <g clipPath="url(#sl)"><Dgs T={T} V={OCT} names={OCT_DIAGS} w={4} /></g>
        <path d={pathOf(T, slice)} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={z} />
        <Lbls T={T} V={OCT} o={outAll} />
        <Lbls T={T} V={OCT} only="AB" o={z} />
        <Txt x={m(T, OCT_CENTER)[0] + 40} y={m(T, OCT_CENTER)[1] - 8} size={56} color={ERR} o={z}>O</Txt>
      </Stg>
      {zoomed && <Pill x={980} y={330} start={cStart} end={a(6, 0)} label="pieces so far" value={cnt} />}
      {!zoomed && null}
      <Card x={980} y={170} w={720} start={a(0, 0.5)} end={a(6, 0)} style={{ fontSize: 46, fontWeight: 800, padding: '12px 26px' }}>one slice: <b style={{ color: VIO }}>triangle O A B</b></Card>
      <Eq x={PX} y={300} start={a(6, 0.42)} end={a(6, 0.6)} tex="8 \times 10" size={72} />
      <Eq x={PX} y={300} start={a(6, 0.58)} tex="8 \times 10 = 80" size={72} color={C.green} />
      <Badge f={f} x={1500} y={620} start={a(6, 0.9)} value="80" sub="Choice B" />
      <Card x={PX} y={130} w={PW} start={a(7, 0.15)} color={GRN} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25, padding: '14px 26px' }}>
        when the shape <b style={{ color: GRN }}>repeats</b> all the way around: use slices
      </Card>
    </Bg>
  );
};

// ---------- solution 2: the rule ----------
const Sol2Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const allOn = ease(f, a(2, 0.5), 14);
  const dim = ease(f, a(3, 0), 10) * (1 - ease(f, a(7, 0), 12));
  const base = (n: string) => (n === 'AD' || n === 'CF' ? 1 - 0.85 * dim : allOn * (1 - 0.85 * dim));
  const xAD = X(OCT, 'AD', 'CF') as U;
  const pAD = ease(f, a(0, 0.35), 20);
  const pCF = ease(f, a(1, 0.12), 24);
  const A5 = ['AC', 'AD', 'AE', 'AF', 'AG'];
  const quad: U[] = [OCT.A, OCT.C, OCT.D, OCT.F];
  const lit4 = win(f, a(4, 0.1), a(7, 0), 10);
  const regions = f < a(0, 0.75) ? '1' : f < a(1, 0.62) ? '2' : '4';
  const [sx, sy] = m(FIG, xAD);
  const [cx0, cy0] = m(FIG, OCT.C);
  const [fx0, fy0] = m(FIG, OCT.F);
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={OCT} />
        <Poly T={FIG} pts={quad} fill={VIO} o={0.14 * lit4} />
        {OCT_DIAGS.filter((n) => n !== 'AD' && n !== 'CF').map((n) => <Dg key={n} T={FIG} V={OCT} n={n} o={base(n)} />)}
        <Dg T={FIG} V={OCT} n="AD" p={pAD} w={5} o={base('AD')} />
        {/* CF in two pieces: each piece splits one region */}
        {pCF > 0 && f < a(2, 0.0) + 100 && (
          <>
            <line x1={cx0} y1={cy0} x2={cx0 + (sx - cx0) * Math.min(1, pCF * 2)} y2={cy0 + (sy - cy0) * Math.min(1, pCF * 2)} stroke={ORANGE} strokeWidth={10} strokeLinecap="round" opacity={1 - ease(f, a(2, 0.5), 10)} />
            {pCF > 0.5 && <line x1={sx} y1={sy} x2={sx + (fx0 - sx) * (pCF * 2 - 1)} y2={sy + (fy0 - sy) * (pCF * 2 - 1)} stroke={BLU} strokeWidth={10} strokeLinecap="round" opacity={1 - ease(f, a(2, 0.5), 10)} />}
          </>
        )}
        <Dg T={FIG} V={OCT} n="CF" p={pCF} w={4} o={base('CF')} />
        <Dt T={FIG} p={xAD} s={pop(f, a(1, 0.45))} r={11} />
        {A5.map((n, k) => <Dg key={n} T={FIG} V={OCT} n={n} w={9} color={VIO} o={win(f, a(3, 0.08 + 0.07 * k), a(4, 0), 8)} />)}
        <Rg T={FIG} p={OCT.A} r={34} o={win(f, a(3, 0.05), a(4, 0), 8)} color={VIO} />
        {['AD', 'CF'].map((n) => <Dg key={`l${n}`} T={FIG} V={OCT} n={n} w={9} color={VIO} o={lit4} />)}
        {['A', 'C', 'D', 'F'].map((c) => <Rg key={c} T={FIG} p={OCT[c]} r={34} o={lit4} color={VIO} />)}
        <Dt T={FIG} p={xAD} s={pop(f, a(4, 0.35)) * lit4 * 0 + (f > a(4, 0.35) ? 1 : 0) * lit4} r={14} color={ERR} />
        <Lbls T={FIG} V={OCT} />
      </Stg>
      <Pill x={PX} y={420} start={a(0, 0.3)} end={a(2, 0)} label="regions" value={regions} />
      <Tag x={PX} y={150} start={a(0, 0.75)} end={a(1, 0.55)} size={50} color={GRN}>+1 region</Tag>
      <Tag x={PX + 330} y={490} start={a(1, 0.5)} end={a(1, 0.9)} size={44} color={ORANGE}>+2 regions</Tag>
      <Card x={PX} y={130} w={PW} start={a(1, 0.7)} end={a(2, 0.0)} color={GRN} style={{ fontSize: 48, fontWeight: 800, lineHeight: 1.25, padding: '16px 26px' }}>
        new diagonal: <b style={{ color: GRN }}>+1</b>, plus <b style={{ color: ORANGE }}>1 per crossing point</b> with earlier ones
      </Card>
      <Card x={PX} y={110} w={PW} start={a(2, 0.4)} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.25, padding: '12px 26px' }}>
        regions =
        <div style={{ color: GRN }}>1 + <span style={{ color: VIO }}>diagonals</span> + <span style={{ color: ORANGE }}>crossings</span></div>
        <div style={{ fontSize: 40, color: C.muted, fontWeight: 700 }}>(if no 3 diagonals meet)</div>
      </Card>
      <Eq x={PX} y={330} start={a(3, 0.55)} tex="\dfrac{8 \times 5}{2} = 20" size={56} color={VIO} />
      <Say x={PX} y={485} start={a(4, 0.3)} end={a(7, 0)} size={46} color={VIO}>4 corners → 1 crossing</Say>
      <Eq x={PX} y={550} start={a(5, 0.5)} end={a(7, 0)} tex="8 \times 7 \times 6 \times 5 = 1680" size={56} />
      <Eq x={PX} y={630} start={a(6, 0.25)} end={a(7, 0)} tex="4 \times 3 \times 2 \times 1 = 24" size={56} />
      <Eq x={PX} y={710} start={a(6, 0.62)} end={a(7, 0)} tex="\dfrac{1680}{24} = 70" size={56} color={ORANGE} />
      <Eq x={PX} y={470} start={a(7, 0.15)} tex="1 + 20 + 70 = 91" size={72} />
      <Vis a={a(7, 0.62)}>
        <div style={{ position: 'absolute', left: PX + 60, top: 620, transform: 'rotate(-8deg)', border: `10px solid ${ERR}`, color: ERR, borderRadius: 24, padding: '8px 40px', fontSize: 84, fontWeight: 900, background: 'rgba(255,255,255,0.85)' }}>not yet!</div>
      </Vis>
    </Bg>
  );
};

// ---------- solution 2: crowded points ----------
const pairs = ['AE · BF', 'AE · CG', 'AE · DH', 'BF · CG', 'BF · DH', 'CG · DH'];
const T_AD_BE_CG = TRIPLES.find((e) => hasD(e, 'AD') && hasD(e, 'BE') && hasD(e, 'CG'))!;
const T_CG2 = triOn('CG').find((e) => e !== T_AD_BE_CG)!;
const REST6 = ['AE', 'BF', 'DH'].flatMap((n) => triOn(n));
const Sol2Crowded: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const all = ease(f, a(1, 0.0), 12);              // 0 → focus on the 4 long diagonals
  const mir = ease(f, a(4, 0.0), 12);
  const mirEnd = ease(f, a(7, 0.0), 12);
  const longT = [a(1, 0.55), a(2, 0.38), a(2, 0.56), a(2, 0.74)];
  const dimOthers = (n: string) => (OCT_LONG.includes(n) ? 1 : 1 - 0.85 * all);
  const longP = (n: string) => ease(f, longT[OCT_LONG.indexOf(n)], 14);
  const allMeets = ease(f, a(0, 0.3), 10) * (1 - ease(f, a(1, 0.0), 10));
  const second = ease(f, a(6, 0.12), 8);
  const restAt = REST6.map((_, i) => a(6, 0.3 + 0.1 * i));
  const ring9 = ease(f, a(7, 0.2), 10);
  const mirDim = (n: string) => 1 - 0.85 * mir * (['CG', 'AD', 'BE'].includes(n) ? 0 : 1);
  const [dx, dy] = m(FIG, T_AD_BE_CG.pt);
  const showDim = (n: string) => (mir > 0 ? mirDim(n) * (1 - mirEnd) + mirEnd * 0.3 : dimOthers(n));
  const lit = ['AD', 'BE', 'CG'];
  const arrowCol = '#666';
  const ar = (p: U, q: U, k: number) => {
    const [x0, y0] = m(FIG, p), [x1, y1] = m(FIG, q);
    const dx0 = x1 - x0, dy0 = y1 - y0, L = Math.hypot(dx0, dy0);
    const ux = dx0 / L, uy = dy0 / L;
    const head = (x: number, y: number, s: number) => `M ${x + ux * s * 0} ${y} `;
    void head;
    const hd = (x: number, y: number, s: number) => `M ${x - s * (ux * 22 - uy * 12)} ${y - s * (uy * 22 + ux * 12)} L ${x} ${y} L ${x - s * (ux * 22 + uy * 12)} ${y - s * (uy * 22 - ux * 12)}`;
    return (
      <g key={k} stroke={arrowCol} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={mir * (1 - mirEnd)}>
        <line x1={x0 + ux * 8} y1={y0 + uy * 8} x2={x1 - ux * 8} y2={y1 - uy * 8} strokeDasharray="2 12" />
        <path d={hd(x1 - ux * 6, y1 - uy * 6, 1)} />
        <path d={hd(x0 + ux * 6, y0 + uy * 6, -1)} />
      </g>
    );
  };
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={OCT} />
        {OCT_DIAGS.filter((n) => !OCT_LONG.includes(n) && !lit.includes(n)).map((n) => <Dg key={n} T={FIG} V={OCT} n={n} o={showDim(n)} />)}
        {OCT_LONG.map((n) => <Dg key={n} T={FIG} V={OCT} n={n} p={all > 0.5 ? longP(n) : 1} w={all > 0.5 ? 6 : 3.5} color={all > 0.5 && mir < 0.1 ? VIO : TEAL} o={lit.includes(n) && mir > 0 ? 0 : (showDim(n) < 0.3 ? 0.3 : 1)} />)}
        {mir > 0.01 && <Dg T={FIG} V={OCT} n="CG" w={7} color={VIO} dash="16 12" o={mir * (1 - 0.7 * mirEnd)} />}
        {mir > 0.01 && <Dg T={FIG} V={OCT} n="AD" w={8} color={ORANGE} o={mir * (1 - mirEnd)} />}
        {mir > 0.01 && <Dg T={FIG} V={OCT} n="BE" w={8} color={BLU} o={mir * (1 - mirEnd)} />}
        {ar(OCT.A, OCT.E, 1)}
        {ar(OCT.D, OCT.B, 2)}
        {/* all crowded points pulse (L32) */}
        <Rg T={FIG} p={OCT_CENTER} r={24} o={allMeets * (0.6 + 0.4 * pulse(f, a(0, 0.3), 40))} />
        {TRIPLES.map((e, i) => <Rg key={i} T={FIG} p={e.pt} r={20} o={allMeets * (0.6 + 0.4 * pulse(f, a(0, 0.3), 40))} />)}
        {/* center: lines add one at a time */}
        <Dt T={FIG} p={OCT_CENTER} s={ease(f, a(2, 0.4), 8) * (1 - ease(f, a(4, 0), 10))} r={12} color={ERR} />
        {/* the mirror point */}
        <Dt T={FIG} p={T_AD_BE_CG.pt} s={pop(f, a(5, 0.35))} r={13} color={ERR} />
        <Rg T={FIG} p={T_AD_BE_CG.pt} r={30} o={ease(f, a(5, 0.4), 8) * (1 - ease(f, a(7, 0), 10))} color={ORANGE} />
        <Dt T={FIG} p={T_CG2.pt} s={pop(f, a(6, 0.12))} r={13} color={ERR} />
        {REST6.map((e, i) => <Dt key={i} T={FIG} p={e.pt} s={pop(f, restAt[i])} r={13} color={ERR} />)}
        {/* 9 ringed */}
        <Rg T={FIG} p={OCT_CENTER} r={28} o={ring9} color={ORANGE} w={8} />
        {TRIPLES.map((e, i) => <Rg key={`r${i}`} T={FIG} p={e.pt} r={28} o={ring9} color={ORANGE} w={8} />)}
        {f > a(5, 0.4) && f < a(6, 0.0) + 5 && <line x1={dx + 12} y1={dy - 6} x2={PX + 60} y2={500} stroke={ORANGE} strokeWidth={5} opacity={ease(f, a(5, 0.45), 8)} />}
        <Lbls T={FIG} V={OCT} />
      </Stg>
      {/* panel */}
      <Tag x={PX} y={150} start={a(0, 0.15)} end={a(1, 0.0)} size={50} color={ORANGE}>crowded points</Tag>
      {['passes through', '+1', '+1', '+1'].map((t, i) => (
        <Tag key={i} x={PX} y={230 + i * 68} start={longT[i]} end={a(4, 0)} size={44} color={i === 0 ? '#9aa1b0' : VIO}>{OCT_LONG[i][0]} {OCT_LONG[i][1]}: {t}</Tag>
      ))}
      <Eq x={PX} y={510} start={a(2, 0.86)} end={a(4, 0)} tex="0 + 1 + 1 + 1 = 3" size={60} color={VIO} />
      {pairs.map((p, i) => (
        <Tag key={p} x={PX + (i % 2) * 260} y={600 + Math.floor(i / 2) * 70} start={a(3, 0.3 + 0.07 * i)} end={a(4, 0)} size={40} color="#9aa1b0">{p}</Tag>
      ))}
      <Eq x={PX} y={125} start={a(3, 0.8)} end={a(8, 0.5)} tex="91 - 3" size={72} />
      <Eq x={PX} y={125} start={a(8, 0.55)} end={a(9, 0.4)} tex="91 - 3 - 8" size={72} />
      <Eq x={PX} y={125} start={a(9, 0.45)} tex="91 - 3 - 8 = 80" size={72} color={C.green} />
      <Tag x={PX} y={250} start={a(4, 0.1)} end={a(6, 0)} size={44} color={VIO}>CG: mirror line</Tag>
      <Tag x={PX} y={330} start={a(4, 0.3)} end={a(6, 0)} size={44} color={ORANGE}>AD</Tag>
      <Tag x={PX + 140} y={330} start={a(4, 0.45)} end={a(6, 0)} size={44} color={BLU}>BE</Tag>
      <Say x={PX} y={410} start={a(4, 0.6)} end={a(5, 0.2)} size={44} color={C.muted}>A ↔ E and D ↔ B</Say>
      <Tag x={PX} y={500} start={a(5, 0.4)} end={a(6, 0)} size={50} color={ORANGE}>3 meet here</Tag>
      <Eq x={PX} y={480} start={a(6, 0.62)} end={a(7, 0.0)} tex="2 \times 4 = 8 \text{ points}" size={56} />
      <Tag x={PX} y={440} start={a(6, 0.3)} end={a(6, 0.62)} size={50} color={ORANGE}>× 8</Tag>
      <Tag x={PX} y={250} start={a(7, 0.3)} end={a(8, 0)} size={48} color={ORANGE}>9 crowded points</Tag>
      <Tag x={PX} y={250} start={a(8, 0.15)} end={a(9, 0)} size={48} color={C.green}>adds 2</Tag>
      <Tag x={PX + 220} y={250} start={a(8, 0.3)} end={a(9, 0)} size={48} color={ERR}>counted 3</Tag>
      <Badge f={f} x={1500} y={650} start={a(9, 0.88)} value="80" sub="again" />
      <Card x={PX} y={290} w={PW} start={a(10, 0.15)} color={VIO} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25, padding: '14px 26px' }}>
        no slices to copy? <b style={{ color: VIO }}>count the crossings</b>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TT: Tr = { cx: 470, cy: 470, R: 290 };
const TCard: React.FC<{ start: number; end?: number; letter: string; value: string; tex: string; texAt: number; note: string; noteAt: number }> = ({ start, end, letter, value, tex, texAt, note, noteAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: 960, top: 140, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '26px 36px', border: `6px solid ${ERR}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 24}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ fontSize: 64, fontWeight: 900, color: ERR }}>{letter}</span>
        <span style={{ fontSize: 96, fontWeight: 900 }}>{value}</span>
        <MarkIcon ok={false} size={64} start={start + 8} />
      </div>
      <div style={{ marginTop: 16, minHeight: 90, opacity: ease(f, texAt, 12) }}><Tex tex={tex} size={72} /></div>
      <div style={{ marginTop: 10, fontSize: 48, fontWeight: 800, color: ERR, opacity: ease(f, noteAt, 12) }}>{note}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sTD = a(1, 0.0), sTC = a(3, 0.0), sTA = a(5, 0.0);
  const circ = win(f, a(1, 0.05), a(3, 0), 12);
  const normal = 1 - circ;
  const caps = ease(f, a(2, 0.35), 14);
  const chordNames = OCT_DIAGS.concat(NAMES.split('').map((c, i) => c + NAMES[(i + 1) % 8]));
  const sidesOnly = NAMES.split('').map((c, i) => [OCT[c], OCT[NAMES[(i + 1) % 8]]] as [U, U]);
  const pts = (T: Tr, p: U) => m(T, p);
  const dDot = ease(f, a(0, 0.5), 10) * (1 - ease(f, sTD, 8));
  const cOn = win(f, sTC, sTA, 10);
  const aOn = ease(f, sTA, 10);
  const cen = pts(TT, OCT_CENTER);
  return (
    <Bg>
      <Stg>
        <g opacity={normal}>
          <Outline T={TT} V={OCT} />
          <Dgs T={TT} V={OCT} names={OCT_DIAGS} w={3} />
        </g>
        {/* E: the circle with all 28 chords */}
        <g opacity={circ}>
          <circle cx={cen[0]} cy={cen[1]} r={TT.R} fill="#fff" stroke={C.muted} strokeWidth={5} />
          {sidesOnly.map(([p, q], i) => <path key={i} d={`M ${pts(TT, p).join(' ')} A ${TT.R} ${TT.R} 0 0 1 ${pts(TT, q).join(' ')} Z`} fill={ERR} opacity={0.45 * caps} stroke={ERR} strokeWidth={2} />)}
          <path d={pathOf(TT, NAMES.split('').map((c) => OCT[c]))} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          {chordNames.filter((n) => !(n.length === 2 && NAMES.indexOf(n[1]) - NAMES.indexOf(n[0]) === 1) && n !== 'AH' && n !== 'HA').map((n) => <Dg key={n} T={TT} V={OCT} n={n} w={2.5} color={TEAL} o={0.55} />)}
        </g>
        {/* D: crowded points (missed by 91) */}
        {[{ pt: OCT_CENTER }, ...TRIPLES].map((e, i) => <Rg key={`d${i}`} T={TT} p={e.pt} r={22} o={dDot} color={ERR} w={7} />)}
        {/* C: center is one dot; triple points missed */}
        <g opacity={cOn}>
          <Dt T={TT} p={OCT_CENTER} r={14} color={ERR} />
          {TRIPLES.map((e, i) => <Dt key={i} T={TT} p={e.pt} r={11} color="#b8bdca" s={ease(f, a(4, 0.1), 8)} />)}
          <Txt x={cen[0] + 46} y={cen[1] + 38} size={60} color={ERR}>1</Txt>
        </g>
        {/* A: each triple point +1 */}
        <g opacity={aOn}>
          {TRIPLES.map((e, i) => {
            const [x, y] = pts(TT, e.pt);
            const d = Math.hypot(e.pt[0], e.pt[1]);
            return (
              <g key={i}>
                <Dt T={TT} p={e.pt} r={11} color={ORANGE} />
                <Txt x={x + (e.pt[0] / d) * 46} y={y - (e.pt[1] / d) * 46} size={42} color={ERR}>+1</Txt>
              </g>
            );
          })}
        </g>
        {normal > 0.5 && <Lbls T={TT} V={OCT} o={normal} />}
      </Stg>
      <Say x={710} y={85} center start={a(0, 0.5)} end={a(1, 0)} size={44} color={ERR}>crowded points: missed</Say>
      <Say x={710} y={85} center start={a(2, 0.4)} end={a(3, 0)} size={44} color={ERR}>8 caps outside the octagon</Say>
      <Say x={710} y={85} center start={a(4, 0.1)} end={a(5, 0)} size={44} color={ERR}>8 triple points missed</Say>
      <TCard start={a(0, 0.05)} end={sTD} letter="D" value="91" tex="1 + 20 + 70 = 91" texAt={a(0, 0.3)} note="misses the crowded points" noteAt={a(0, 0.55)} />
      <TCard start={a(1, 0.05)} end={sTC} letter="E" value="99" tex="91 + 8 = 99" texAt={a(2, 0.5)} note="caps are outside!" noteAt={a(2, 0.7)} />
      <TCard start={a(3, 0.05)} end={sTA} letter="C" value="86" tex="91 - 5 = 86" texAt={a(4, 0.2)} note="center = 1 dot, triples missed" noteAt={a(4, 0.5)} />
      <TCard start={a(5, 0.05)} letter="A" value="72" tex="80 - 8 = 72" texAt={a(5, 0.5)} note="triple point: +1, not +2" noteAt={a(5, 0.7)} />
    </Bg>
  );
};

// ---------- variant: hexagon ----------
const HexFig: React.FC<{ T: Tr; o?: (n: string) => number; w?: number; labels?: number }> = ({ T, o = () => 1, w = 4, labels = 1 }) => (
  <>
    <Outline T={T} V={HEX} names="ABCDEF" />
    <Dgs T={T} V={HEX} names={HEX_DIAGS} w={w} o={o} />
    <Lbls T={T} V={HEX} o={labels} />
  </>
);
const VQ = 'Draw all the diagonals of a regular hexagon. How many regions are inside?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={HEX} names="ABCDEF" />
        {HEX_DIAGS.map((n, i) => <Dg key={n} T={FIG} V={HEX} n={n} w={4} p={ease(f, 8 + i * 5, 14)} />)}
        <Lbls T={FIG} V={HEX} />
      </Stg>
      <Card x={PX} y={200} w={PW} start={0} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '22px 30px' }}>
        A <b style={{ color: GRN }}>regular hexagon</b> has all of its diagonals drawn.
        <div style={{ marginTop: 16, opacity: ease(f, at(scene, 1, 0.05), 12) }}>How many <b style={{ color: VIO }}>regions</b> are inside?</div>
      </Card>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stg><HexFig T={TLeft} w={3.5} /></Stg>
    <Card x={880} y={110} w={1000} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '20px 30px' }}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1380} y={680} tick={TICK} />
  </Bg>
);

const SLC = ['#fde7c3', '#d9e6ff'];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const longO = (n: string) => (HEX_LONG.includes(n) ? 1 : 1 - 0.8 * ease(f, a(0, 0.1), 10) * (1 - ease(f, a(2, 0), 12)));
  const hexpts = (k: number): U[] => [OCT_CENTER, HEX['ABCDEF'[k]], HEX['ABCDEF'[(k + 1) % 6]]];
  const sl = ease(f, a(0, 0.55), 12) * (1 - ease(f, a(1, 0), 10));
  const pa = [a(1, 0.1), a(1, 0.2), a(1, 0.3), a(1, 0.4)];
  const cen = ease(f, a(4, 0.1), 10);
  return (
    <Bg>
      <Stg>
        <Outline T={FIG} V={HEX} names="ABCDEF" />
        {range(6).map((k) => <Poly key={k} T={FIG} pts={hexpts(k)} fill={SLC[k % 2]} o={sl * ease(f, a(0, 0.55 + 0.04 * k), 8) * 0.9} />)}
        {HPIECES.map((p, i) => <Poly key={i} T={FIG} pts={p} fill={PCOL[i]} o={ease(f, pa[i], 10) * 0.65} />)}
        <Dgs T={FIG} V={HEX} names={HEX_DIAGS} w={4} o={longO} />
        {HEX_LONG.map((n, i) => <Dg key={n} T={FIG} V={HEX} n={n} w={11} color={VIO} o={win(f, a(0, 0.35 + 0.1 * i), a(1, 0.0), 10)} />)}
        <Lbls T={FIG} V={HEX} />
        <Rg T={FIG} p={OCT_CENTER} r={34} o={cen * (0.6 + 0.4 * pulse(f, a(4, 0.1), 40))} color={ERR} w={8} />
        <Dt T={FIG} p={OCT_CENTER} s={cen} r={12} color={ERR} />
      </Stg>
      <Tag x={PX + 50} y={130} start={a(0, 0.5)} end={a(1, 0)} size={50} color={VIO}>6 slices</Tag>
      <Eq x={PX + 50} y={115} start={a(1, 0.62)} tex="6 \times 4 = 24" size={64} color={VIO} />
      <Eq x={PX + 50} y={230} start={a(2, 0.55)} tex="\dfrac{6 \times 5 \times 4 \times 3}{24} = 15" size={56} color={ORANGE} />
      <Say x={1590} y={140} start={a(2, 0.2)} size={46} color={C.muted}>9 diagonals</Say>
      <Eq x={PX + 50} y={400} start={a(3, 0.45)} tex="1 + 9 + 15 = 25" size={64} />
      <Tag x={PX + 50} y={520} start={a(4, 0.35)} size={46} color={ERR}>3 meet: +2, not +3</Tag>
      <Eq x={PX + 50} y={620} start={a(5, 0.35)} tex="25 - 1 = 24" size={72} color={C.green} />
      <Badge f={f} x={1740} y={800} start={a(5, 0.9)} value="24" d={200} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Stg>
        <FigAll />
        {OCT_MEETS.map((e, i) => <Dt key={i} T={FIG} p={e.pt} r={7} />)}
      </Stg>
      <Card x={PX} y={150} w={PW} start={a(0, 0.3)} color={GRN} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.25, padding: '18px 30px' }}>
        new line: <b style={{ color: GRN }}>+1</b>, plus <b style={{ color: ORANGE }}>1 per crossing point</b>
      </Card>
      <Card x={PX} y={430} w={PW} start={a(1, 0.3)} color={VIO} style={{ padding: '18px 30px' }}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25 }}>m lines through one point add</div>
        <div style={{ marginTop: 8 }}><Tex tex="m - 1" size={72} color={VIO} /></div>
      </Card>
      <SignOff start={a(2, 0.1)} text="Happy solving!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slices': Sol1Slices,
  'sol1-count': Sol1Count,
  'sol2-rule': Sol2Rule,
  'sol2-crowded': Sol2Crowded,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: the octagon with every diagonal and the crowded points ----------
export const Thumb: React.FC = () => {
  const T: Tr = { cx: 350, cy: 350, R: 320 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think It's</span>, <span key="b" style={{ color: ERR }}>91?</span>]}>
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        <Outline T={T} V={OCT} w={10} />
        <Dgs T={T} V={OCT} names={OCT_DIAGS} w={7} o={(n) => (OCT_LONG.includes(n) ? 1 : 0.9)} color={TEAL} />
        {OCT_LONG.map((n) => <Dg key={n} T={T} V={OCT} n={n} w={7} color={VIO} />)}
        <Dt T={T} p={OCT_CENTER} r={17} color={ORANGE} />
        {TRIPLES.map((e, i) => <Dt key={i} T={T} p={e.pt} r={15} color={ORANGE} />)}
      </svg>
    </ThumbFrame>
  );
};
