import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, mulberry32 } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-shifted-windows-do-they-meet';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = '#7b61ff'; // Cora
const ORG = '#f59e0b'; // Dan
const GRN = '#0cc281'; // meeting zone
const DKG = '#0a9b67';
const GRY = '#c9ced9'; // miss
const RED = C.red;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const mid = (p: Pt, q: Pt, t = 0.5): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; halo?: string }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', rot = 0, halo = C.card }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={halo} strokeWidth={9} strokeLinejoin="round" transform={rot ? `rotate(${rot} ${p[0]} ${p[1]})` : undefined}>
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Pg: React.FC<{ pts: Pt[]; color: string; o?: number; fo?: number; stroke?: string; w?: number; dash?: string }> = ({ pts, color, o = 1, fo = 0.4, stroke, w = 5, dash }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={fo * o} stroke={stroke ?? 'none'} strokeWidth={w} strokeDasharray={dash} strokeOpacity={o} strokeLinejoin="round" />;

/** Cora and Dan: one drawn face (Cora has a ponytail, Dan a cap). */
const Face: React.FC<{ x: number; y: number; r?: number; who: 'c' | 'd'; o?: number }> = ({ x, y, r = 36, who, o = 1 }) => {
  if (o <= 0) return null;
  const col = who === 'c' ? PUR : ORG;
  return (
    <g opacity={o}>
      {who === 'c' ? <circle cx={x + r * 0.95} cy={y - r * 0.35} r={r * 0.36} fill={col} /> : <path d={`M ${x - r} ${y - r * 0.15} A ${r} ${r} 0 0 1 ${x + r} ${y - r * 0.15} Z`} fill={col} />}
      <circle cx={x} cy={y} r={r} fill="#fff" stroke={col} strokeWidth={r * 0.14} />
      {who === 'd' && <path d={`M ${x - r} ${y - r * 0.15} A ${r} ${r} 0 0 1 ${x + r} ${y - r * 0.15} Z`} fill={col} />}
      {who === 'c' && <path d={`M ${x - r} ${y - r * 0.1} A ${r} ${r} 0 0 1 ${x + r} ${y - r * 0.1} Q ${x} ${y - r * 0.55} ${x - r} ${y - r * 0.1} Z`} fill={col} />}
      <circle cx={x - r * 0.33} cy={y + r * 0.05} r={r * 0.09} fill={C.ink} />
      <circle cx={x + r * 0.33} cy={y + r * 0.05} r={r * 0.09} fill={C.ink} />
      <path d={`M ${x - r * 0.35} ${y + r * 0.4} Q ${x} ${y + r * 0.7} ${x + r * 0.35} ${y + r * 0.4}`} fill="none" stroke={C.ink} strokeWidth={r * 0.09} strokeLinecap="round" />
    </g>
  );
};

// ---------- clock timeline ----------
const X = (m: number) => 300 + 22 * m; // minutes after 5:00 -> px
const YC = 390; // Cora strip centre
const YD = 500; // Dan strip centre
type Bar = { from: number; p: number; label?: number };
const Bars: React.FC<{ y: number; col: string; bar?: Bar }> = ({ y, col, bar }) =>
  !bar || bar.p <= 0 ? null : (
    <g>
      <rect x={X(bar.from)} y={y - 22} width={330 * bar.p} height={44} rx={12} fill={col} stroke="#fff" strokeWidth={4} />
      {bar.p >= 1 && (bar.label ?? 1) > 0 && <text x={X(bar.from) + 165} y={y} fill="#fff" opacity={bar.label ?? 1} fontFamily={NUNITO} fontWeight={900} fontSize={36} textAnchor="middle" dominantBaseline="central">15 min</text>}
    </g>
  );

const TL: React.FC<{ tx?: number; ty?: number; s?: number; faces?: number; clock?: number; mins?: number; cBar?: Bar; dBar?: Bar; o?: number; children?: React.ReactNode }> = ({ tx = 0, ty = 0, s = 1, faces = 1, clock = 1, mins = 0, cBar, dBar, o = 1, children }) => (
  <g transform={`translate(${tx} ${ty}) scale(${s})`} opacity={o}>
    <rect x={X(0)} y={YC - 30} width={880} height={60} rx={14} fill={PUR} fillOpacity={0.22} stroke={PUR} strokeWidth={4} />
    <rect x={X(20)} y={YD - 30} width={880} height={60} rx={14} fill={ORG} fillOpacity={0.22} stroke={ORG} strokeWidth={4} />
    <Face x={X(0) - 54} y={YC} who="c" o={faces} />
    <Face x={X(20) - 54} y={YD} who="d" o={faces} />
    {([[0, YC - 56, PUR, '5:00', '0'], [40, YC - 56, PUR, '5:40', '40'], [20, YD + 58, ORG, '5:20', '20'], [60, YD + 58, ORG, '6:00', '60']] as const).map(([m, y, col, ck, mn]) => (
      <g key={ck}>
        <Lbl p={[X(m), y]} text={ck} color={col} size={44} o={clock} />
        <Lbl p={[X(m), y]} text={mn} color={col} size={44} o={mins} />
      </g>
    ))}
    <Bars y={YC} col={PUR} bar={cBar} />
    <Bars y={YD} col={ORG} bar={dBar} />
    {children}
  </g>
);

// ---------- the square ----------
type Q = { k: number; ox: number; oy: number; d0: number; w: number; h: number };
const Q1: Q = { k: 16, ox: 240, oy: 800, d0: 20, w: 40, h: 40 };
const QS: Q = { k: 12, ox: 100, oy: 780, d0: 20, w: 40, h: 40 };
const QV: Q = { k: 21, ox: 240, oy: 800, d0: 10, w: 30, h: 30 };
const pt = (q: Q, c: number, d: number): Pt => [q.ox + q.k * c, q.oy - q.k * (d - q.d0)];
/** the line d = c + kk inside the square, as two pixel points */
const bseg = (q: Q, kk: number): [Pt, Pt] => {
  const c0 = Math.max(0, q.d0 - kk);
  const c1 = Math.min(q.w, q.d0 + q.h - kk);
  return [pt(q, c0, c0 + kk), pt(q, c1, c1 + kk)];
};
const SqBox: React.FC<{ q: Q; o?: number; id: string; children?: React.ReactNode }> = ({ q, o = 1, id, children }) => (
  <g opacity={o}>
    <defs>
      <clipPath id={id}>
        <rect x={q.ox} y={q.oy - q.k * q.h} width={q.k * q.w} height={q.k * q.h} />
      </clipPath>
    </defs>
    <rect x={q.ox} y={q.oy - q.k * q.h} width={q.k * q.w} height={q.k * q.h} fill={C.card} stroke={C.line} strokeWidth={4} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </g>
);
const ZONE: Pt[] = [pt(Q1, 5, 20), pt(Q1, 35, 20), pt(Q1, 40, 25), pt(Q1, 40, 55)];
const BIG: Pt[] = [pt(Q1, 5, 20), pt(Q1, 40, 20), pt(Q1, 40, 55)];
const TINY: Pt[] = [pt(Q1, 35, 20), pt(Q1, 40, 20), pt(Q1, 40, 25)];

/** axes ticks of the 40 x 40 square: minutes + small clock labels. */
const Axes: React.FC<{ a1: number; a2: number; clocks?: boolean }> = ({ a1, a2, clocks = true }) => (
  <>
    <Seg a={pt(Q1, 0, 20)} b={pt(Q1, 40, 20)} color={PUR} w={9} p={a1} o={a1} />
    <Seg a={pt(Q1, 0, 20)} b={pt(Q1, 0, 60)} color={ORG} w={9} p={a2} o={a2} />
    <Lbl p={[240, 826]} text="0" color={PUR} o={a1} />
    <Lbl p={[286, 828]} text="5:00" color={PUR} size={34} o={clocks ? a1 : 0} anchor="start" />
    <Lbl p={[880, 826]} text="40" color={PUR} o={a1} />
    <Lbl p={[830, 828]} text="5:40" color={PUR} size={34} o={clocks ? a1 : 0} anchor="end" />
    <Lbl p={[190, 800]} text="20" color={ORG} o={a2} anchor="end" />
    <Lbl p={[190, 160]} text="60" color={ORG} o={a2} anchor="end" />
    <Lbl p={[68, 800]} text="5:20" color={ORG} size={34} o={a2} />
    <Lbl p={[68, 160]} text="6:00" color={ORG} size={34} o={a2} />
    <Lbl p={[34, 480]} text="Dan, minutes after 5:00 →" color={ORG} size={38} o={a2} rot={-90} />
  </>
);

// ---------- tiles ----------
const WHOLE = (i: number, j: number) => j >= 0 && i - 6 <= j && j <= i - 2;
const TOPH = (i: number, j: number) => i >= 1 && i <= 7 && j === i - 1;
const BOTH = (i: number, j: number) => i === 7 && j === 0;
const tc = (q: Q, ts: number, i: number, j: number) => {
  const x0 = q.ox + q.k * ts * i;
  const x1 = x0 + q.k * ts;
  const y1 = q.oy - q.k * ts * j;
  const y0 = y1 - q.k * ts;
  return { x0, x1, y0, y1 };
};
type TG = { q: Q; id: string; grid?: number; whole?: number; grey?: number; half?: number; full?: number; diag?: number; flash?: (i: number, j: number) => number };
const TileGrid: React.FC<TG> = ({ q, id, grid = 1, whole = 0, grey = 0, half = 0, full = 0, diag = 0, flash }) => {
  const n = 8;
  const ts = 5;
  const cells: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const { x0, x1, y0, y1 } = tc(q, ts, i, j);
      const th = TOPH(i, j);
      const bh = BOTH(i, j);
      const w = WHOLE(i, j);
      const isHalf = th || bh;
      cells.push(
        <g key={`${i}-${j}`}>
          {!w && !isHalf && grey > 0 && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={GRY} fillOpacity={0.55 * grey} />}
          {w && whole > 0 && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={GRN} fillOpacity={0.55 * whole} />}
          {isHalf && half > 0 && <Pg pts={th ? [[x0, y1], [x1, y1], [x1, y0]] : [[x0, y1], [x0, y0], [x1, y0]]} color={GRN} fo={0.55} o={half} />}
          {isHalf && half > 0 && <Pg pts={th ? [[x0, y1], [x0, y0], [x1, y0]] : [[x0, y1], [x1, y1], [x1, y0]]} color={GRY} fo={0.55} o={half} />}
          {isHalf && full > 0 && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={GRN} fillOpacity={0.55 * full} />}
          {isHalf && diag > 0 && <Seg a={[x0, y1]} b={[x1, y0]} color={DKG} w={5} o={diag} />}
          {flash && flash(i, j) > 0 && <rect x={x0 + 3} y={y0 + 3} width={x1 - x0 - 6} height={y1 - y0 - 6} fill="none" stroke={ORG} strokeWidth={7} opacity={flash(i, j)} />}
        </g>,
      );
    }
  }
  const lines: React.ReactNode[] = [];
  for (let t = 0; t <= n; t++) {
    const a = q.ox + q.k * ts * t;
    const b = q.oy - q.k * ts * t;
    lines.push(<line key={`v${t}`} x1={a} y1={q.oy} x2={a} y2={q.oy - q.k * ts * n} stroke={C.muted} strokeWidth={2.5} opacity={grid} />);
    lines.push(<line key={`h${t}`} x1={q.ox} y1={b} x2={q.ox + q.k * ts * n} y2={b} stroke={C.muted} strokeWidth={2.5} opacity={grid} />);
  }
  void id;
  return (
    <>
      {cells}
      {lines}
    </>
  );
};
const BorderLines: React.FC<{ q: Q; kt: number; kb: number; o?: number; w?: number }> = ({ q, kt, kb, o = 1, w = 8 }) => {
  const [a, b] = bseg(q, kt);
  const [c, d] = bseg(q, kb);
  return (
    <>
      <Seg a={a} b={b} color={DKG} w={w} o={o} />
      <Seg a={c} b={d} color={DKG} w={w} o={o} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number; strong?: boolean; color?: string }> = ({ y, tex, start, x = 1000, size = 52, out, strong, color }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={strong ? size + 8 : size} color={color ?? (strong ? C.green : C.ink)} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 46, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 860, start, out, color = RED, size = 46, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};
const CHOICES = ['\\dfrac{1}{4}', '\\dfrac{5}{16}', '\\dfrac{3}{8}', '\\dfrac{7}{16}', '\\dfrac{1}{2}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: 44, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 34 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={52} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bob = (k: number) => Math.sin((f + k) / 12) * 3;
  const card = (x: number, txt: string, col: string, a: number) => (
    <div style={{ position: 'absolute', left: x, top: 660, width: 480, height: 170, boxSizing: 'border-box', background: C.card, border: `8px solid ${col}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 84, fontWeight: 900, color: col, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, a) }}>
      {txt}
      <span style={{ color: C.ink }}>?</span>
    </div>
  );
  return (
    <>
      <Stage>
        <TL cBar={{ from: 10, p: ease(f, at(scene, 0, 0.25), 20) }} dBar={{ from: 40, p: ease(f, at(scene, 0, 0.5), 20) }}>
          <g transform={`translate(0 ${bob(0)})`} />
        </TL>
      </Stage>
      {card(420, 'Meet', GRN, at(scene, 1, 0.1))}
      {card(1020, 'Miss', '#8a91a0', at(scene, 1, 0.1))}
    </>
  );
};

const PROMPT = (f: number, scene: Parameters<SceneComponent>[0]['scene']) => (
  <>
    Cora arrives at a random time between <Mark on={at(scene, 0, 0.5)}>5:00 and 5:40</Mark>. Dan arrives at a random time between <Mark on={at(scene, 1, 0.1)}>5:20 and 6:00</Mark>, <Mark on={at(scene, 1, 0.6)}>independently</Mark>. Both times are uniform. Each waits{' '}
    <Mark on={at(scene, 2, 0.1)}>15 minutes</Mark> for the other and then leaves. What is the <Mark on={at(scene, 2, 0.6)}>probability that they meet</Mark>?
    {void f}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 110, width: 1760, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '22px 44px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        {PROMPT(f, scene)}
      </div>
      <ChoiceRow x={90} y={380} start={(i) => 10 + i * 6} />
      <Stage>
        <TL tx={190} ty={300} s={0.8} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = ease(f, at(scene, 1, 0.15), 14);
  const l2 = ease(f, at(scene, 2, 0.1), 14);
  const l2out = 1 - ease(f, at(scene, 2, 0.05), 8);
  const mark = pulse(f, at(scene, 1, 0.45), at(scene, 1, 1));
  const nm = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.9));
  return (
    <>
      <Stage>
        <TL cBar={{ from: 25, p: l1 * l2out }} dBar={{ from: 20, p: ease(f, at(scene, 2, 0.15), 18), label: 0 }}>
          <rect x={X(20)} y={YD - 36} width={440} height={72} rx={16} fill="none" stroke={GRN} strokeWidth={8} opacity={mark} />
          <Seg a={[X(40), YC + 30]} b={[X(40), YD - 36]} color={GRN} w={6} dash="10 8" o={ease(f, at(scene, 1, 0.5), 10) * l2out} />
          <Face x={X(30)} y={YD} r={28} who="c" o={l2 * (1 - 0) } />
          <circle cx={X(0) - 54} cy={YC} r={46 + nm * 6} fill="none" stroke={PUR} strokeWidth={6} opacity={nm} />
        </TL>
      </Stage>
      <Card x={470} y={660} w={980} color={GRN} start={at(scene, 3, 0.1)} size={54}>
        arrivals <b>at most 15 minutes</b> apart
      </Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <TL tx={-60} ty={190} s={0.7} />
    </Stage>
    <Text x={80} y={130} w={1100} size={50} weight={800} style={{ lineHeight: 1.3 }}>Cora: 5:00 to 5:40 · Dan: 5:20 to 6:00<br />Each waits 15 minutes. P(meet) = ?</Text>
    <ChoiceRow x={60} y={700} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tlO = 1 - ease(f, at(scene, 1, 0), 10);
  const sq = ease(f, at(scene, 1, 0), 14);
  const a1 = ease(f, at(scene, 1, 0.1), 22);
  const a2 = ease(f, at(scene, 1, 0.5), 22);
  const sp = ease(f, at(scene, 2, 0.1), 14);
  const dotO = 1 - ease(f, at(scene, 3, 0), 10);
  const rnd = mulberry32(7);
  const dots: Pt[] = [];
  for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) dots.push(pt(Q1, (a + 0.15 + 0.7 * rnd()) * (40 / 12), 20 + (b + 0.15 + 0.7 * rnd()) * (40 / 12)));
  return (
    <>
      <Stage>
        <TL o={tlO} clock={1 - ease(f, at(scene, 0, 0.35), 14)} mins={ease(f, at(scene, 0, 0.35), 14)} />
        <SqBox q={Q1} o={sq} id="s1">
          {dots.map((p, i) => <Dot key={i} p={p} color="#6b7a99" r={6} o={ease(f, at(scene, 2, 0.45) + i * 0.3, 8) * dotO * 0.8} />)}
        </SqBox>
        <g opacity={sq}>
          <Axes a1={a1} a2={a2} />
          <Seg a={pt(Q1, 10, 20)} b={pt(Q1, 10, 40)} color={PUR} w={5} dash="10 8" p={sp} o={sp} />
          <Seg a={pt(Q1, 0, 40)} b={pt(Q1, 10, 40)} color={ORG} w={5} dash="10 8" p={sp} o={sp} />
          <Dot p={pt(Q1, 10, 40)} color={C.ink} r={13} o={sp} />
          <Lbl p={[400, 826]} text="10" color={PUR} o={sp} />
          <Lbl p={[185, 480]} text="40" color={ORG} o={sp} anchor="end" />
        </g>
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 1, 0.15)} color={PUR} out={at(scene, 2, 0)} size={42}>Cora: across</Tag>
      <Tag x={1000} y={260} start={at(scene, 1, 0.55)} color={ORG} out={at(scene, 2, 0)} size={42}>Dan: up</Tag>
      <Tag x={1000} y={170} start={at(scene, 2, 0.1)} color={PUR} out={at(scene, 3, 0)}>Cora 10</Tag>
      <Tag x={1000} y={260} start={at(scene, 2, 0.2)} color={ORG} out={at(scene, 3, 0)}>Dan 40</Tag>
      <Text x={1000} y={360} w={850} size={46} weight={800} style={{ ...fadeUp(f, at(scene, 2, 0.35)), opacity: fadeUp(f, at(scene, 2, 0.35)).opacity as number * (1 - ease(f, at(scene, 3, 0), 10)) }}>one point = one pair of arrival times</Text>
      <Eq y={170} start={at(scene, 3, 0.2)} tex={`\\text{probability} = \\dfrac{\\text{meeting area}}{\\text{whole area}}`} size={50} />
      <Eq y={400} start={at(scene, 3, 0.65)} tex={`40 \\times 40 = 1600`} size={56} />
    </>
  );
};

const SolBorders: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const same = ease(f, at(scene, 0, 0.1), 25);
  const [s0, s1] = bseg(Q1, 0);
  const up = 15 * ease(f, at(scene, 2, 0.35), 40);
  const dn = -15 * ease(f, at(scene, 3, 0.25), 40);
  const kt = up;
  const kb = dn;
  const zone = ease(f, at(scene, 4, 0.15), 18);
  const sameO = 1 - zone;
  const cut = pulse(f, at(scene, 1, 0.45), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <SqBox q={Q1} id="b1">
          <Pg pts={ZONE} color={GRN} o={zone} fo={0.4} />
          <Pg pts={[pt(Q1, 20, 20), pt(Q1, 40, 20), pt(Q1, 40, 40)]} color={ORG} o={cut} fo={0.8} />
          <Seg a={s0} b={s1} color={C.ink} w={7} p={same} o={same * sameO} />
          {up > 0 && <Seg a={bseg(Q1, kt)[0]} b={bseg(Q1, kt)[1]} color={DKG} w={8} />}
          {kb < 0 && <Seg a={bseg(Q1, kb)[0]} b={bseg(Q1, kb)[1]} color={DKG} w={8} />}
        </SqBox>
        <Axes a1={1} a2={1} />
        <Lbl p={[600, 640]} text="same time" size={40} rot={-45} o={same * sameO} />
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 1, 0.5)} color={ORG}>Dan opens at 20</Tag>
      <Tag x={1000} y={300} start={at(scene, 2, 0.5)} color={DKG}>↑ Dan 15 later</Tag>
      <Tag x={1000} y={420} start={at(scene, 3, 0.4)} color={DKG}>↓ Dan 15 earlier</Tag>
      <Tag x={1000} y={560} start={at(scene, 4, 0.2)} color={GRN} size={56}>they meet</Tag>
    </>
  );
};

const SolTriangles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = ease(f, at(scene, 0, 0.2), 18);
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const stair = ease(f, at(scene, 2, 0.1), 14);
  const r35 = ease(f, at(scene, 2, 0.55), 14);
  const grey = ease(f, at(scene, 3, 0.15), 16);
  const tiny = ease(f, at(scene, 4, 0.05), 14);
  const bl = pt(Q1, 5, 20);
  const br = pt(Q1, 40, 20);
  const tr = pt(Q1, 40, 55);
  // zoom inset (5 minutes = 72 px)
  const iz = (c: number, d: number): Pt => [1060 + (c - 35) * 72, 740 - (d - 20) * 72];
  return (
    <>
      <Stage>
        <SqBox q={Q1} id="t1">
          <Pg pts={ZONE} color={GRN} fo={0.25} />
          <Pg pts={BIG} color={GRN} o={big} fo={0.18} stroke={DKG} w={7} />
          <Pg pts={TINY} color={GRY} o={grey} fo={0.9} />
          <BorderLines q={Q1} kt={15} kb={-15} />
          <Dot p={bl} color={C.ink} r={13} o={l1} />
          <Seg a={[bl[0], 764]} b={[br[0], 764]} color={PUR} w={7} p={l1} o={l1} />
          <Seg a={[bl[0], 750]} b={[bl[0], 778]} color={PUR} w={6} o={l1} />
          <Seg a={[br[0], 750]} b={[br[0], 778]} color={PUR} w={6} o={l1} />
          <Seg a={[440, 680]} b={[520, 680]} color={PUR} w={7} p={stair} o={stair} />
          <Seg a={[520, 680]} b={[520, 600]} color={ORG} w={7} p={stair} o={stair} />
          <Seg a={[br[0] + 0, br[1] - 4]} b={[br[0], tr[1]]} color={ORG} w={0} o={0} />
          <rect x={792} y={712} width={96} height={96} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" opacity={tiny} />
        </SqBox>
        <Axes a1={1} a2={1} clocks={false} />
        <Lbl p={[bl[0], 826]} text="5" color={PUR} o={l1} />
        <Lbl p={[720, 722]} text="35" color={DKG} o={l1} />
        <Seg a={[912, br[1]]} b={[912, tr[1]]} color={ORG} w={7} p={r35} o={r35} />
        <Seg a={[900, br[1]]} b={[924, br[1]]} color={ORG} w={6} o={r35} />
        <Seg a={[900, tr[1]]} b={[924, tr[1]]} color={ORG} w={6} o={r35} />
        <Lbl p={[830, 520]} text="35" color={DKG} o={r35} />
        <Lbl p={[822, 222]} text="55" color={ORG} o={r35} />
        <Lbl p={[450, 722]} anchor="start" text="5 across" size={48} color={PUR} o={stair} />
        <Lbl p={[545, 640]} anchor="start" text="5 up" size={48} color={ORG} o={stair} />
        <Seg a={[862, 784]} b={[944, 772]} color={C.ink} w={4} o={grey * (1 - tiny)} />
        {/* inset of the tiny corner */}
        <g opacity={tiny}>
          <rect x={1010} y={300} width={490} height={530} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Pg pts={[iz(35, 20), iz(40, 20), iz(40, 25)]} color={GRY} fo={0.9} stroke={C.ink} w={5} />
          <Seg a={[iz(35, 20)[0], 772]} b={[iz(40, 20)[0], 772]} color={PUR} w={7} />
          <Seg a={[iz(35, 20)[0], 758]} b={[iz(35, 20)[0], 786]} color={PUR} w={6} />
          <Seg a={[iz(40, 20)[0], 758]} b={[iz(40, 20)[0], 786]} color={PUR} w={6} />
          <Lbl p={[iz(35, 20)[0], 808]} text="35" color={PUR} size={44} />
          <Lbl p={[iz(40, 20)[0], 808]} text="40" color={PUR} size={44} />
          <Lbl p={[1240, 700]} text="5" color={DKG} />
          <Lbl p={[1458, 560]} text="5" color={DKG} />
        </g>
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 0, 0.3)} color={GRN} out={at(scene, 3, 0)}>big triangle</Tag>
      <Eq y={265} start={at(scene, 1, 0.5)} tex={`40 - 5 = 35`} size={56} out={at(scene, 3, 0)} />
      <Tag x={940} y={735} start={at(scene, 3, 0.3)} color="#8a91a0" out={at(scene, 4, 0)}>Dan has left</Tag>
      <Eq y={200} start={at(scene, 4, 0.4)} tex={`40 - 35 = 5`} size={56} />
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out3 = 1 - ease(f, at(scene, 3, 0), 10);
  const mi = ease(f, at(scene, 0, 0.4), 14);
  const big = (x: number, y: number, s: number, n: string, dim: number) => (
    <g opacity={dim}>
      <rect x={x} y={y} width={s} height={s} fill="none" stroke={C.muted} strokeWidth={4} />
      <Pg pts={[[x, y + s], [x + s, y + s], [x + s, y]]} color={GRN} fo={0.5} stroke={DKG} w={5} />
      <Pg pts={[[x, y + s], [x, y], [x + s, y]]} color={GRN} o={mi} fo={0.1} stroke={DKG} w={4} dash="10 8" />
      <Lbl p={[x + s / 2, y + s + 36]} text={n} color={DKG} size={44} />
    </g>
  );
  const bar = ease(f, at(scene, 4, 0.1), 20);
  return (
    <>
      <Stage>
        <SqBox q={Q1} id="a1" o={0.6}>
          <Pg pts={ZONE} color={GRN} fo={0.4} />
          <BorderLines q={Q1} kt={15} kb={-15} />
        </SqBox>
        {big(1000, 150, 280, '35', out3)}
        {big(1360, 390, 40, '5', out3)}
        <g opacity={1}>
          <rect x={1000} y={620} width={840 * bar} height={80} rx={14} fill={GRN} opacity={bar > 0 ? 1 : 0} />
          <rect x={1000 + 315} y={620} width={525 * bar} height={80} rx={0} fill={GRY} opacity={bar > 0 ? 1 : 0} />
          <rect x={1000} y={620} width={840 * bar} height={80} rx={14} fill="none" stroke={C.ink} strokeWidth={4} opacity={bar > 0 ? 1 : 0} />
          {bar > 0.9 && <><Lbl p={[1157, 660]} text="3 meet" color="#fff" size={48} halo={GRN} /><Lbl p={[1580, 660]} text="5 miss" color={C.ink} size={48} /></>}
        </g>
      </Stage>
      <Eq y={512} start={at(scene, 0, 0.5)} tex={`\\dfrac{35 \\times 35 - 5 \\times 5}{2}`} size={52} out={at(scene, 3, 0)} />
      <Eq y={650} x={1000} start={at(scene, 1, 0.25)} tex={`35 \\times 35 = 1225`} size={48} out={at(scene, 3, 0)} />
      <Eq y={650} x={1480} start={at(scene, 1, 0.6)} tex={`5 \\times 5 = 25`} size={48} out={at(scene, 3, 0)} />
      <Eq y={730} start={at(scene, 2, 0.2)} tex={`1225 - 25 = 1200`} size={48} out={at(scene, 3, 0)} />
      <Eq y={730} x={1480} start={at(scene, 2, 0.6)} tex={`1200 \\div 2 = 600`} size={48} out={at(scene, 3, 0)} />
      <Eq y={200} start={at(scene, 3, 0.1)} tex={`\\dfrac{600}{1600} = \\dfrac{3}{8}`} size={72} strong />
      <Answer x={1640} y={440} value="C" start={at(scene, 3, 0.9)} chime={CHIME} />
      <Text x={1000} y={780} w={850} size={44} weight={800} style={{ opacity: ease(f, at(scene, 4, 0.2), 10) * 0 }}>.</Text>
    </>
  );
};

const SolTiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grid = ease(f, at(scene, 1, 0.15), 30);
  const diag = ease(f, at(scene, 2, 0.2), 20);
  const bord = ease(f, at(scene, 2, 0.1), 14);
  const fl = (i: number, j: number) => ((TOPH(i, j) || BOTH(i, j)) ? pulse(f, at(scene, 2, 0.3) + i * 3, at(scene, 2, 0.3) + i * 3 + 10) : 0);
  const fin = ease(f, at(scene, 3, 0.2), 20);
  const z = ease(f, at(scene, 2, 0.6), 12);
  const T = (i: number, j: number): Pt => [tc(Q1, 5, i, j).x0, tc(Q1, 5, i, j).y1];
  void T;
  return (
    <>
      <Stage>
        <SqBox q={Q1} id="tl">
          <TileGrid q={Q1} id="tl" grid={grid} whole={fin} grey={fin} half={ease(f, at(scene, 3, 0.1), 12)} diag={diag} flash={fl} />
          <BorderLines q={Q1} kt={15} kb={-15} o={bord} w={6} />
        </SqBox>
        <Axes a1={1} a2={1} />
        <g opacity={z}>
          <rect x={1000} y={380} width={500} height={420} rx={20} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Pg pts={[[1100, 700], [1380, 700], [1380, 440]]} color={GRN} fo={0.5} stroke={C.ink} w={4} />
          <Pg pts={[[1100, 700], [1100, 440], [1380, 440]]} color={GRY} fo={0.55} stroke={C.ink} w={4} />
          <Lbl p={[1290, 640]} text="half" color={DKG} size={48} />
          <Lbl p={[1190, 500]} text="half" color="#6b7280" size={48} />
        </g>
      </Stage>
      <Eq y={130} start={at(scene, 0, 0.2)} tex={`20 = 4 \\times 5`} size={52} x={1000} />
      <Eq y={130} start={at(scene, 0, 0.5)} tex={`15 = 3 \\times 5`} size={52} x={1380} />
      <Eq y={230} start={at(scene, 0, 0.8)} tex={`40 = 8 \\times 5`} size={52} x={1000} />
      <Eq y={330} start={at(scene, 1, 0.5)} tex={`8 \\times 8 = 64`} size={60} x={1000} out={at(scene, 2, 0)} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cnt = [1, 2, 3, 4, 5, 5];
  const tt = [0.05, 0.14, 0.23, 0.32, 0.42, 0.62];
  const h1 = pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.45));
  const h2 = pulse(f, at(scene, 2, 0.6), at(scene, 2, 0.95));
  const colO = (i: number) => (i >= 2 ? pulse(f, at(scene, 1, tt[i - 2]), at(scene, 1, tt[i - 2]) + 24) : 0);
  const fl = (i: number, j: number) => (TOPH(i, j) ? h1 : BOTH(i, j) ? h2 : 0);
  const icons = ease(f, at(scene, 5, 0.1), 14);
  const rowsOut = at(scene, 5, 0);
  return (
    <>
      <Stage>
        <SqBox q={Q1} id="cn">
          <TileGrid q={Q1} id="cn" whole={1} grey={1} half={1} diag={1} flash={fl} />
          {Array.from({ length: 8 }, (_, i) => colO(i) > 0 && <rect key={i} x={Q1.ox + 80 * i} y={160} width={80} height={640} fill={DKG} opacity={0.3 * colO(i)} />)}
        </SqBox>
        <Seg a={[250, 158]} b={[390, 158]} color={C.ink} w={5} o={ease(f, at(scene, 0, 0.1), 10)} />
        <Lbl p={[320, 138]} text="0" color={C.ink} o={ease(f, at(scene, 0, 0.1), 10)} />
        {cnt.map((n, k) => <Lbl key={k} p={[Q1.ox + 80 * (k + 2) + 40, 138]} text={String(n)} color={DKG} size={44} o={ease(f, at(scene, 1, tt[k]), 8)} />)}
      </Stage>
      <Eq y={130} start={at(scene, 1, 0.82)} tex={`1 + 2 + 3 + 4 + 5 + 5 = 20`} size={50} out={rowsOut} />
      <Eq y={230} start={at(scene, 2, 0.8)} tex={`7 + 1 = 8 \\text{ halves}`} size={50} out={rowsOut} />
      <Eq y={330} start={at(scene, 3, 0.1)} tex={`8 \\times \\dfrac{1}{2} = 4`} size={52} out={rowsOut} />
      <Eq y={470} start={at(scene, 3, 0.6)} tex={`20 + 4 = 24`} size={52} out={rowsOut} />
      <Eq y={590} start={at(scene, 4, 0.1)} tex={`\\dfrac{24}{64} = \\dfrac{3}{8}`} size={60} strong out={rowsOut} />
      {f < at(scene, 5, 0) && <Answer x={1640} y={730} value="✓" start={at(scene, 4, 0.9)} chime={CHIME} />}
      {([[1000, 'tiles', 'same block size'], [1420, 'triangles', 'any numbers']] as const).map(([x, a, b], k) => (
        <div key={a} style={{ position: 'absolute', left: x, top: 260, width: 400, height: 420, boxSizing: 'border-box', background: C.card, border: `6px solid ${k ? PUR : GRN}`, borderRadius: 26, opacity: icons, textAlign: 'center', fontSize: 60, fontWeight: 900, paddingTop: 40 }}>
          <svg width={200} height={170} viewBox="0 0 200 170">
            {k === 0 ? (
              [0, 1, 2, 3].flatMap((i) => [0, 1, 2].map((j) => <rect key={`${i}${j}`} x={i * 50} y={j * 50} width={46} height={46} fill={i - j >= 1 ? GRN : GRY} fillOpacity={0.6} />))
            ) : (
              <Pg pts={[[10, 160], [190, 160], [190, 20]]} color={PUR} fo={0.35} stroke={PUR} w={7} />
            )}
          </svg>
          <div>{a}</div>
          <div style={{ fontSize: 40, color: C.muted, fontWeight: 800 }}>{b}</div>
        </div>
      ))}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const win = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const w0 = win(at(scene, 0, 0), at(scene, 1, 0));
  const w1 = win(at(scene, 1, 0), at(scene, 2, 0));
  const w2 = win(at(scene, 2, 0), at(scene, 4, 0));
  const w4 = win(at(scene, 4, 0), at(scene, 5, 0));
  const w5 = ease(f, at(scene, 5, 0), 10);
  const A = ease(f, at(scene, 2, 0.5), 14);
  const p3 = ease(f, at(scene, 3, 0.1), 12);
  const pe = pt(QS, 10, 22);
  return (
    <>
      <Stage>
        <SqBox q={QS} id="tr">
          <g opacity={w0 + w1}>
            <TileGrid q={QS} id="tr" whole={1} grey={w0} half={0} full={w1} diag={w1} />
          </g>
          <Pg pts={[pt(QS, 0, 20), pt(QS, 40, 20), pt(QS, 40, 60), pt(QS, 0, 60)]} color={GRY} o={w5} fo={0.6} />
          <Pg pts={[pt(QS, 5, 20), pt(QS, 35, 20), pt(QS, 40, 25), pt(QS, 40, 55)]} color={GRN} o={w5} fo={0.65} />
          <Pg pts={[pt(QS, 20, 20), pt(QS, 40, 20), pt(QS, 40, 40), pt(QS, 20, 40)]} color={PUR} o={A * (1 - ease(f, at(scene, 4, 0), 8))} fo={0.3} stroke={PUR} w={6} />
          <BorderLines q={QS} kt={15} kb={-15} o={w5 * 0 + (w2 > 0 ? 1 : 0) * (1 - w4)} w={5} />
        </SqBox>
        <Dot p={pe} color={C.ink} r={12} o={p3 * (1 - ease(f, at(scene, 4, 0), 8))} />
        <Seg a={pt(QS, 10, 20)} b={pe} color={PUR} w={4} dash="8 6" o={p3 * (1 - ease(f, at(scene, 4, 0), 8))} />
        <Seg a={pt(QS, 0, 22)} b={pe} color={ORG} w={4} dash="8 6" o={p3 * (1 - ease(f, at(scene, 4, 0), 8))} />
        <Lbl p={[pe[0] + 8, 796 + 28]} text="10" color={PUR} size={48} o={p3 * (1 - ease(f, at(scene, 4, 0), 8))} />
        <Lbl p={[pe[0] - 120, pe[1] - 10]} text="22" color={ORG} size={48} o={p3 * (1 - ease(f, at(scene, 4, 0), 8))} />
      </Stage>
      <div style={{ opacity: w0 }}>
        <Card x={700} y={160} w={1150} start={at(scene, 0, 0.1)} size={48}>Choice B: only the whole tiles<div style={{ marginTop: 10 }}><Tex tex={`\\dfrac{20}{64} = \\dfrac{5}{16}`} size={60} /></div></Card>
      </div>
      <div style={{ opacity: w1 }}>
        <Card x={700} y={160} w={1150} start={at(scene, 1, 0.1)} size={48}>Choice D: halves counted as whole<div style={{ marginTop: 10 }}><Tex tex={`\\dfrac{20 + 8}{64} = \\dfrac{28}{64} = \\dfrac{7}{16}`} size={56} /></div></Card>
      </div>
      <div style={{ opacity: w2 }}>
        <Card x={700} y={160} w={1150} start={at(scene, 2, 0.1)} size={48}>Choice A: both come in the shared time<div style={{ marginTop: 10 }}><Tex tex={`\\dfrac{20}{40} \\times \\dfrac{20}{40} = \\dfrac{1}{4}`} size={60} /></div></Card>
        <Eq x={760} y={480} start={at(scene, 3, 0.6)} tex={`22 - 10 = 12 \\le 15`} size={56} color={DKG} />
      </div>
      <div style={{ opacity: w4 }}>
        <Card x={700} y={160} w={1150} start={at(scene, 4, 0.1)} size={48}>Choice E: meet or miss, 1 out of 2
          <div style={{ marginTop: 14, display: 'flex', gap: 30, alignItems: 'center' }}>
            <div style={{ width: 260, height: 100, borderRadius: 18, background: GRN, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>meet</div>
            <div style={{ width: 260, height: 100, borderRadius: 18, background: GRY, color: C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>miss</div>
            <Tex tex={`\\dfrac{1}{2}`} size={64} />
          </div>
        </Card>
      </div>
      <div style={{ opacity: w5 }}>
        <Tag x={700} y={180} start={at(scene, 5, 0.2)} color={GRN} size={52}>meet: the smaller part</Tag>
        <Tag x={700} y={290} start={at(scene, 5, 0.4)} color="#8a91a0" size={52}>miss: the bigger part</Tag>
      </div>
    </>
  );
};

const VCARD = (scene: Parameters<SceneComponent>[0]['scene']) => (
  <>
    Mia arrives at a random time between <Mark on={at(scene, 0, 0.6)}>3:00 and 3:30</Mark>. Leo arrives at a random time between <Mark on={at(scene, 1, 0.2)}>3:10 and 3:40</Mark>, <Mark on={at(scene, 1, 0.75)}>independently</Mark>. Each waits <Mark on={at(scene, 2, 0.1)}>10 minutes</Mark> for the other. What is the <Mark on={at(scene, 2, 0.6)}>probability that they meet</Mark>?
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 140, top: 200, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '40px 60px', fontSize: 56, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {VCARD(scene)}
    </div>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 140, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      Mia: 3:00 to 3:30. Leo: 3:10 to 3:40. Each waits 10 minutes. What is the probability that they meet?
    </div>
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, at(scene, 0, 0.3), 24);
  const top = ease(f, at(scene, 1, 0.3), 24);
  const bot = ease(f, at(scene, 2, 0.3), 20);
  const wholeO = ease(f, at(scene, 3, 0.2), 14);
  const ts = 10;
  const tiles: React.ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const { x0, x1, y0, y1 } = tc(QV, ts, i, j);
      const th = i === j;
      const bh = i === 2 && j === 0;
      const w = j === i - 1;
      tiles.push(
        <g key={`${i}${j}`}>
          {w && <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={GRN} fillOpacity={0.55 * wholeO} />}
          {th && <Pg pts={[[x0, y1], [x1, y1], [x1, y0]]} color={GRN} fo={0.55} o={wholeO} />}
          {bh && <Pg pts={[[x0, y1], [x0, y0], [x1, y0]]} color={GRN} fo={0.55} o={wholeO} />}
          {th && <Seg a={[x0, y1]} b={[x1, y0]} color={DKG} w={6} o={top} />}
          {bh && <Seg a={[x0, y1]} b={[x1, y0]} color={DKG} w={6} o={bot} />}
        </g>,
      );
    }
  }
  const lines: React.ReactNode[] = [];
  for (let t = 0; t <= 3; t++) {
    lines.push(<line key={`v${t}`} x1={240 + 210 * t} y1={800} x2={240 + 210 * t} y2={170} stroke={C.muted} strokeWidth={3} opacity={g} />);
    lines.push(<line key={`h${t}`} x1={240} y1={800 - 210 * t} x2={870} y2={800 - 210 * t} stroke={C.muted} strokeWidth={3} opacity={g} />);
  }
  return (
    <>
      <Stage>
        <SqBox q={QV} id="va">
          {tiles}
          {lines}
          <BorderLines q={QV} kt={10} kb={-10} o={0} />
          <Seg a={bseg(QV, 10)[0]} b={bseg(QV, 10)[1]} color={DKG} w={8} p={top} o={top} />
          <Seg a={bseg(QV, -10)[0]} b={bseg(QV, -10)[1]} color={DKG} w={8} p={bot} o={bot} />
        </SqBox>
        <Lbl p={[240, 826]} text="0" color={PUR} o={g} />
        <Lbl p={[870, 826]} text="30" color={PUR} o={g} />
        <Lbl p={[185, 800]} text="10" color={ORG} o={g} anchor="end" />
        <Lbl p={[185, 170]} text="40" color={ORG} o={g} anchor="end" />
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.6)} tex={`3 \\times 3 = 9`} size={56} />
      <Tag x={1000} y={300} start={at(scene, 1, 0.5)} color={DKG}>top border: Leo 10 later</Tag>
      <Tag x={1000} y={400} start={at(scene, 2, 0.5)} color={DKG}>bottom border: Leo 10 earlier</Tag>
      <Eq y={510} start={at(scene, 3, 0.55)} tex={`2 + 4 \\times \\dfrac{1}{2} = 4`} size={56} />
      <Eq x={1000} y={650} start={at(scene, 4, 0.3)} tex={`\\dfrac{4}{9}`} size={72} strong />
      <Answer x={1500} y={720} value="✓" start={at(scene, 4, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const j = ease(f, at(scene, 0, 0.3), 20);
  const zone = ease(f, at(scene, 0, 0.6), 20);
  const bd = ease(f, at(scene, 1, 0.5), 20);
  const sqO = ease(f, at(scene, 0, 0.1), 14);
  const tlO = 1 - ease(f, at(scene, 0, 0.1), 14);
  return (
    <>
      <Stage>
        <TL tx={-60} ty={-60} s={0.7} o={tlO} />
        <SqBox q={Q1} id="rc" o={sqO}>
          <Pg pts={ZONE} color={GRN} o={zone} fo={0.4} />
          <BorderLines q={Q1} kt={15} kb={-15} o={bd} />
        </SqBox>
        <Axes a1={sqO} a2={sqO} />
        <Dot p={pt(Q1, 12, 34)} color={C.ink} r={14} o={j} />
        <Seg a={pt(Q1, 12, 20)} b={pt(Q1, 12, 34)} color={PUR} w={5} dash="10 8" o={j} />
        <Seg a={pt(Q1, 0, 34)} b={pt(Q1, 12, 34)} color={ORG} w={5} dash="10 8" o={j} />
      </Stage>
      <Tag x={1000} y={200} start={at(scene, 0, 0.3)} color={C.ink} size={50}>2 times = 1 point</Tag>
      <Tag x={1000} y={320} start={at(scene, 1, 0.1)} color={PUR} size={50}>1. draw the square</Tag>
      <Tag x={1000} y={440} start={at(scene, 1, 0.5)} color={DKG} size={50}>2. find the borders</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-square': SolSquare,
  'sol1-borders': SolBorders,
  'sol1-triangles': SolTriangles,
  'sol1-area': SolArea,
  'sol2-tiles': SolTiles,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two offset windows, purple Cora and orange Dan, a "?" over the overlap; no square, no answer.
export const Thumb: React.FC = () => {
  const x = (m: number) => 40 + 10 * m;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Is it', <span key="s" style={{ color: RED }}>50–50?</span>]}>
      <svg viewBox="0 0 700 520" style={{ width: '100%', height: '100%' }}>
        <rect x={x(0)} y={140} width={400} height={110} rx={20} fill={PUR} fillOpacity={0.3} stroke={PUR} strokeWidth={8} />
        <rect x={x(20)} y={290} width={400} height={110} rx={20} fill={ORG} fillOpacity={0.3} stroke={ORG} strokeWidth={8} />
        <Face x={x(0) + 70} y={195} r={46} who="c" />
        <Face x={x(20) + 330} y={345} r={46} who="d" />
        <Lbl p={[x(0), 100]} text="5:00" color={PUR} size={56} anchor="start" />
        <Lbl p={[x(40), 100]} text="5:40" color={PUR} size={56} anchor="end" />
        <Lbl p={[x(20), 450]} text="5:20" color={ORG} size={56} anchor="start" />
        <Lbl p={[x(60), 450]} text="6:00" color={ORG} size={56} anchor="end" />
        <Lbl p={[x(30), 270]} text="?" color={C.ink} size={140} />
      </svg>
    </ThumbFrame>
  );
};
