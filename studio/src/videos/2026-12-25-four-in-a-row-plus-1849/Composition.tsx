import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-four-in-a-row-plus-1849';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = '#d98200';
const NEVER = 1e9;
const T = String.raw;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 20;
const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const ta = (s: string) => T`{\color{#d98200}${s}}`;
const tb = (s: string) => T`{\color{#3c83f6}${s}}`;
const N = tg('n');

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

/** Maths, centred on (x, y) when c, else left edge at x. */
const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; s?: number; o?: number; c?: boolean; color?: string }> = ({ x, y, tex, size = 60, s = 0, o, c, color }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', whiteSpace: 'nowrap', color: color ?? C.ink }}>
      <Tex tex={tex} size={size} />
    </div>
  </A>
);

/** Plain text centred on (x, y) (left edge when l). */
const Lb: React.FC<{ x: number; y: number; size?: number; color?: string; s?: number; o?: number; weight?: number; l?: boolean; rot?: boolean; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, s = 0, o, weight = 900, l, rot, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: `${l ? 'translateY(-50%)' : 'translate(-50%,-50%)'}${rot ? ' rotate(-90deg)' : ''}`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; dashed?: boolean; bg?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, dashed, bg, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg ?? C.card, borderRadius: 28, border: color ? `6px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', boxShadow: dashed ? 'none' : '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 84 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}>
        <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
    </A>
  );
};

/** A red strike line across [x1, x2] at y, drawn left to right from s. */
const Strike: React.FC<{ x1: number; x2: number; y: number; s: number; o?: number; w?: number }> = ({ x1, x2, y, s, o, w = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <A s={s} o={o}>
      <div style={{ position: 'absolute', left: x1, top: y - w / 2, width: (x2 - x1) * p, height: w, borderRadius: w, background: RED }} />
    </A>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: st }) => (
  <Sequence from={st} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pill: React.FC<{ x: number; y: number; color: string; s?: number; o?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, s = 0, o, size = 56, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: color, color: '#fff', borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

// ---------- helpers ----------
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => clamp01(x) * clamp01(x) * (3 - 2 * clamp01(x));
const pulse = (f: number, s: number, amp = 0.18) => 1 + amp * Math.sin(clamp01((f - s) / 30) * Math.PI);

/** Maths with its right edge at x. */
const EqR: React.FC<{ x: number; y: number; tex: string; size?: number; s?: number; o?: number }> = ({ x, y, tex, size = 60, s = 0, o }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-100%,-50%)', whiteSpace: 'nowrap', color: C.ink }}>
      <Tex tex={tex} size={size} />
    </div>
  </A>
);

const Pul: React.FC<{ s: number; children: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 50%', transform: `scale(${pulse(f, s, 0.07)})` }}>{children}</div>;
};

// ---------- figure A: outer rectangle becomes inner rectangle (unit 64 px, drawn with n = 5, never labelled with 5) ----------
type FL = { tex: string; x: number; y: number; s: number; o?: number; size?: number };
const FigA: React.FC<{ sc?: number; ox?: number; oy?: number; s: number; mv?: number; mvd?: number; pulseAt?: number; labels?: FL[] }> = ({ sc = 1, ox = 0, oy = 0, s, mv, mvd = 70, pulseAt, labels = [] }) => {
  const f = useCurrentFrame();
  const fixed = mv === undefined;
  const a = ease(f, s, 18);
  const lin = fixed ? 1 : clamp01((f - (mv as number)) / mvd);
  const u1 = smooth(lin / 0.3);
  const u2 = smooth((lin - 0.3) / 0.3);
  const u3 = smooth((lin - 0.6) / 0.4);
  const cx = 640 + (320 - 640) * u3;
  const cy = lin <= 0.6 ? 640 + (300 - 640) * u1 : 300 + (448 - 300) * u3;
  const rot = 90 * u2;
  const cutP = fixed ? 1 : ease(f, (mv as number) - 24, 12);
  const em = fixed ? ease(f, s + 8, 14) : ease(f, (mv as number) + mvd, 14);
  const pk = pulseAt !== undefined ? pulse(f, pulseAt, 0.3) : 1;
  const sw = 7 * Math.max(1, 0.75 / sc);
  const grid = [];
  for (let i = 1; i < 7; i++) grid.push(<line key={`v${i}`} x1={160 + i * 64} y1={480} x2={160 + i * 64} y2={800} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} />);
  for (let j = 1; j < 5; j++) grid.push(<line key={`h${j}`} x1={160} y1={480 + j * 64} x2={608} y2={480 + j * 64} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} />);
  const colLines = [];
  for (let j = 1; j < 5; j++) colLines.push(<line key={`c${j}`} x1={-32} y1={-160 + j * 64} x2={32} y2={-160 + j * 64} stroke="#fff" strokeOpacity={0.8} strokeWidth={3} />);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
        <g transform={`translate(${ox} ${oy}) scale(${sc})`}>
          <rect x={160} y={480} width={448} height={320} fill={PUR} fillOpacity={0.28} stroke={PUR} strokeWidth={sw} />
          {grid}
          <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
            <rect x={-32} y={-160} width={64} height={320} fill={PUR} fillOpacity={0.28} stroke={PUR} strokeWidth={sw} />
            {colLines}
          </g>
          {!fixed && cutP > 0 && lin < 0.02 && <line x1={608} y1={470} x2={608} y2={810} stroke={C.ink} strokeWidth={5} strokeDasharray="12 9" opacity={cutP} />}
          <rect x={480 + (128 - 128 * pk) / 2} y={416 + (64 - 64 * pk) / 2} width={128 * pk} height={64 * pk} fill="#fff" fillOpacity={0.7 * em} stroke={RED} strokeOpacity={em} strokeWidth={sw} strokeDasharray="14 10" />
        </g>
      </svg>
      {labels.map((l, i) => (
        <A key={i} s={l.s} o={l.o}>
          <div style={{ position: 'absolute', left: ox + l.x * sc, top: oy + l.y * sc, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', color: C.ink }}>
            <Tex tex={l.tex} size={l.size ?? 52} />
          </div>
        </A>
      ))}
    </>
  );
};

// ---------- table C ----------
const X8 = [
  ['1 \\cdot 462', '461', '460', '4 \\cdot 461 + 5'],
  ['2 \\cdot 231', '229', '228', '4 \\cdot 229 + 5'],
  ['3 \\cdot 154', '151', '150', '4 \\cdot 151 + 5'],
  ['6 \\cdot 77', '71', '70', '4 \\cdot 71 + 5'],
  ['7 \\cdot 66', '59', '58', '4 \\cdot 59 + 5'],
  ['11 \\cdot 42', '31', '30', '4 \\cdot 31 + 5'],
  ['14 \\cdot 33', '19', '18', '4 \\cdot 19 + 5'],
  ['21 \\cdot 22', '1', '0', '4 \\cdot 1 + 5'],
];
const V6 = [
  ['1 \\cdot 342', '341', '340'],
  ['2 \\cdot 171', '169', '168'],
  ['3 \\cdot 114', '111', '110'],
  ['6 \\cdot 57', '51', '50'],
  ['9 \\cdot 38', '29', '28'],
  ['18 \\cdot 19', '1', '0'],
];
const TY0 = 215;
const TDY = 78;
const Tbl: React.FC<{ rows: string[][]; cx: number[]; y0: number; dy: number; hdr: string[]; hdrS: number; hdrS0?: number; st: (i: number, j: number) => number; o?: number; size?: number }> = ({ rows, cx, y0, dy, hdr, hdrS, hdrS0 = -30, st, o, size = 52 }) => (
  <>
    {hdr.map((h, j) => (h ? <Eq key={`h${j}`} x={cx[j]} y={y0 - 75} tex={h} size={48} s={j === 2 ? hdrS : hdrS0} o={o} c color={C.muted} /> : null))}
    {rows.map((r, i) => r.map((c, j) => (c ? <Eq key={`${i}-${j}`} x={cx[j]} y={y0 + dy * i} tex={j === 1 ? ta(c) : c} size={size} s={st(i, j)} o={o} c /> : null)))}
  </>
);
const Mk: React.FC<{ x: number; y: number; ok: boolean; s: number; o?: number; sx?: number; ex?: number }> = ({ x, y, ok, s, o, sx, ex }) => (
  <>
    <Icon x={x} y={y} ok={ok} s={s} o={o} d={64} />
    {!ok && sx !== undefined && ex !== undefined && <Strike x1={sx} x2={ex} y={y} s={s} o={o} w={7} />}
  </>
);

// ---------- question card ----------
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: a > 0 ? 900 : 700 });
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i>{children}</i>;
type QM = { f?: number[]; k?: number; many?: number; sq?: number };
const QCard: React.FC<{ x: number; y: number; w: number; size: number; kk?: number; m?: QM; s?: number }> = ({ x, y, w, size, kk = 1849, m = {}, s = -30 }) => {
  const f = useCurrentFrame();
  const g = (v?: number) => ease(f, v ?? NEVER, 18);
  const fs = m.f ?? [NEVER, NEVER, NEVER, NEVER];
  return (
    <Card x={x} y={y} w={w} h={size * 1.45 * (w > 1300 ? 3.3 : 3.5) + 30} s={s}>
      <div style={{ padding: '26px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.45 }}>
        For <span style={hl(g(m.many))}>how many</span> positive integers <I>n</I> is{' '}
        <span style={{ whiteSpace: 'nowrap' }}>
          <span style={hl(g(fs[0]))}><I>n</I></span>
          <span style={hl(g(fs[1]))}>(<I>n</I> + 1)</span>
          <span style={hl(g(fs[2]))}>(<I>n</I> + 2)</span>
          <span style={hl(g(fs[3]))}>(<I>n</I> + 3)</span>
        </span>{' '}
        <span style={hl(g(m.k))}>+ {kk}</span> a <span style={hl(g(m.sq))}>perfect square</span>?
      </div>
    </Card>
  );
};
const CH = ['2', '3', '4', '7', '8'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; w?: number; gap?: number }> = ({ x, y, start, size = 56, w = 235, gap = 24 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- the four stair blocks (intro, thumb) ----------
const stairs = (lit: (i: number) => number) =>
  [0, 1, 2, 3].map((i) => {
    const h = 120 + i * 50;
    return (
      <g key={i} opacity={lit(i)}>
        <rect x={140 + i * 210} y={600 - h} width={160} height={h} rx={14} fill={i % 3 === 0 ? PUR : GRN} fillOpacity={0.3} stroke={i % 3 === 0 ? PUR : GRN} strokeWidth={8} />
      </g>
    );
  });

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const lit = (i: number) => 0.35 + 0.65 * ease(f, t(0, 0.1 + 0.14 * i), 10);
  const labs = ['n', 'n + 1', 'n + 2', 'n + 3'];
  return (
    <>
      <A s={-30}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {stairs(lit)}
          <rect x={1520} y={360} width={240} height={240} rx={18} fill="#fff" stroke={C.muted} strokeWidth={8} strokeDasharray="20 14" />
        </svg>
      </A>
      {labs.map((l, i) => <Eq key={l} x={220 + i * 210} y={570 - (120 + i * 50) / 2 + 30} tex={tg(l)} size={46} s={-30} c />)}
      {[0, 1, 2].map((i) => <Lb key={i} x={325 + i * 210} y={520} size={64} s={-30} color={C.muted}>×</Lb>)}
      <A s={t(0, 0.6)}>
        <div style={{ position: 'absolute', left: 1010, top: 440, width: 360, height: 160, transform: `scale(${pulse(f, t(0, 0.75), 0.12)})`, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `6px solid ${AMB}`, textAlign: 'center', lineHeight: '148px', fontSize: 80, fontWeight: 900 }}>+ 1849</div>
      </A>
      <Lb x={1445} y={480} size={80} color={C.muted} s={t(0, 0.8)}>=</Lb>
      <Lb x={1640} y={480} size={150} color={RED} s={t(0, 0.85)}>?</Lb>
      <Card x={200} y={690} w={700} h={130} s={t(1, 0.35)} color={C.muted}><div style={{ lineHeight: '118px', textAlign: 'center', fontSize: 60, fontWeight: 900 }}>just a few</div></Card>
      <Card x={1020} y={690} w={700} h={130} s={t(1, 0.55)} color={C.muted}><div style={{ lineHeight: '118px', textAlign: 'center', fontSize: 60, fontWeight: 900 }}>endlessly many</div></Card>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={130} w={1600} size={68} m={{ f: [t(0, 0.4), t(0, 0.55), t(0, 0.7), t(0, 0.85)], k: t(1, 0.05), many: t(1, 0.35), sq: t(1, 0.75) }} />
      <Chips x={287} y={600} start={(i) => t(3, 0.14 + i * 0.17)} size={60} w={250} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const L = t(2, 0);
  return (
    <>
      <Eq x={800} y={200} tex={T`${N} = 1:\ \ 1 \cdot 2 \cdot 3 \cdot 4 = 24`} size={72} s={t(0, 0.1)} o={L} c />
      <Eq x={800} y={330} tex={T`24 + 1849 = 1873`} size={76} s={t(0, 0.55)} o={L} c />
      <Eq x={800} y={500} tex={T`43^2 < 1873 < 44^2`} size={76} s={t(1, 0.1)} o={L} c />
      <Icon x={1500} y={400} ok={false} s={t(1, 0.6)} o={L} d={120} />
      <Lb x={800} y={620} size={56} color={RED} s={t(1, 0.65)} o={L}>n = 1 fails</Lb>
      <Pill x={960} y={460} color={PUR} s={L} size={72}>Count every n that works</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} />
    <Chips x={100} y={560} start={() => 0} size={48} w={200} gap={20} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== sol1-pattern ==============================
const Pattern: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const E = t(1, 0.75);
  return (
    <Pul s={E}>
      <Eq x={960} y={300} tex={T`1 \cdot 2 \cdot 3 \cdot 4 = 24 = 25 ${ta('- 1')} = 5^2 ${ta('- 1')}`} size={76} s={t(0, 0.1)} c />
      <Eq x={960} y={520} tex={T`2 \cdot 3 \cdot 4 \cdot 5 = 120 = 121 ${ta('- 1')} = 11^2 ${ta('- 1')}`} size={76} s={t(1, 0.1)} c />
    </Pul>
  );
};

// ============================== sol1-pair ==============================
const Pair: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const mv = t(2, 0.1);
  const labels: FL[] = [
    { tex: tv('n'), x: 100, y: 640, s: t(1, 0.4), o: mv + 40 },
    { tex: tv('n + 3'), x: 416, y: 845, s: t(1, 0.55), o: mv + 40 },
    { tex: tg('n + 1'), x: 70, y: 608, s: mv + 75 },
    { tex: tg('n + 2'), x: 384, y: 845, s: mv + 75 },
  ];
  const X = [1000, 1230, 1490, 1750];
  const terms = [tv('n'), tg('(n + 1)'), tg('(n + 2)'), tv('(n + 3)')];
  return (
    <>
      <A s={t(0, 0.55)}><svg width={1920} height={1080}><path d="M1000,222 C1000,140 1750,140 1750,222" fill="none" stroke={PUR} strokeWidth={8} strokeLinecap="round" /></svg></A>
      <A s={t(0, 0.8)}><svg width={1920} height={1080}><path d="M1230,222 C1230,175 1490,175 1490,222" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" /></svg></A>
      {X.map((x, i) => <Eq key={i} x={x} y={290} tex={terms[i]} size={64} s={t(0, 0.1 + i * 0.1)} c />)}
      <FigA ox={40} oy={-60} s={t(1, 0.1)} mv={mv} pulseAt={t(3, 0.4)} labels={labels} />
      <Eq x={930} y={450} tex={T`${tv('(n + 3)')} - 1 = ${tg('n + 2')}`} size={60} s={t(3, 0.3)} />
      <Eq x={930} y={560} tex={T`(${tg('n + 2')}) - ${tv('n')} = ${tr('2')}`} size={60} s={t(3, 0.65)} />
      <Eq x={930} y={720} tex={T`${tg('(n + 1)(n + 2)')} = ${tv('n(n + 3)')} + 2`} size={54} s={t(4, 0.2)} />
    </>
  );
};

// ============================== sol1-middle ==============================
const Middle: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const cards = [
    { cx: 600, w: 500, tex: T`${tv('n(n + 3)')} = ${X} - 1`, s: t(0, 0.25) },
    { cx: 1030, w: 240, tex: X, s: t(0, 0.55) },
    { cx: 1520, w: 620, tex: T`${tg('(n + 1)(n + 2)')} = ${X} + 1`, s: t(0, 0.8) },
  ];
  return (
    <>
      <FigA sc={0.5} ox={90} oy={215} s={t(0, 0.05)} labels={[{ tex: tg('n + 1'), x: 0, y: 608, s: 0, size: 48 }, { tex: tg('n + 2'), x: 384, y: 845, s: 0, size: 48 }]} />
      {cards.map((c, i) => (
        <Card key={i} x={c.cx - c.w / 2} y={170} w={c.w} h={130} s={c.s} color={i === 1 ? AMB : undefined}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={c.tex} size={52} /></div>
        </Card>
      ))}
      <A s={t(0, 0.2)}><svg width={1920} height={1080}><line x1={400} y1={345} x2={1830} y2={345} stroke={C.muted} strokeWidth={5} />{[600, 1030, 1520].map((x) => <line key={x} x1={x} y1={330} x2={x} y2={360} stroke={C.muted} strokeWidth={5} />)}</svg></A>
      <Eq x={430} y={470} tex={T`(${X} - 1)(${X} + 1) = ${X}^2 + ${X} - ${X} - 1`} size={60} s={t(1, 0.05)} o={t(1, 0.45)} />
      <Eq x={430} y={470} tex={T`(${X} - 1)(${X} + 1) = ${X}^2 - 1`} size={60} s={t(1, 0.45)} />
      <Eq x={430} y={590} tex={T`${N} = 1:\ \ 4 \cdot 6 = 5^2 - 1`} size={52} s={t(1, 0.7)} />
      <Eq x={1110} y={590} tex={T`${N} = 2:\ \ 10 \cdot 12 = 11^2 - 1`} size={52} s={t(1, 0.85)} />
      <Eq x={430} y={740} tex={T`${X}^2 - 1 + 1849 = ${X}^2 + 1848`} size={64} s={t(2, 0.25)} />
    </>
  );
};

// ============================== sol1-factor ==============================
const Factor: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const L4 = t(4, 0);
  return (
    <>
      <Eq x={960} y={140} tex={T`${X}^2 + 1848 = y^2`} size={64} s={t(0, 0.1)} c />
      <Eq x={960} y={250} tex={T`y^2 - ${X}^2 = 1848`} size={64} s={t(0, 0.5)} c />
      <Eq x={960} y={360} tex={T`(y - ${X})(y + ${X}) = 1848`} size={64} s={t(1, 0.2)} c />
      <A s={t(2, 0.05)} o={L4}>
        <svg width={1920} height={1080}>
          <line x1={500} y1={560} x2={1420} y2={560} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <circle cx={500} cy={560} r={14} fill={C.ink} /><circle cx={1420} cy={560} r={14} fill={C.ink} />
          <path d="M500,530 L500,510 L1420,510 L1420,530" fill="none" stroke={AMB} strokeWidth={6} />
        </svg>
      </A>
      <Eq x={500} y={630} tex={T`y - ${X}`} size={56} s={t(2, 0.1)} o={L4} c />
      <Eq x={1420} y={630} tex={T`y + ${X}`} size={56} s={t(2, 0.2)} o={L4} c />
      <Eq x={960} y={465} tex={T`${ta('2x')}\ \text{apart}`} size={56} s={t(2, 0.35)} o={L4} c />
      <Pill x={620} y={730} color={PUR} s={t(2, 0.6)} o={L4} size={52}>both even</Pill>
      <Pill x={1300} y={730} color={C.muted} s={t(2, 0.75)} o={L4} size={52}>both odd</Pill>
      <Strike x1={1170} x2={1430} y={730} s={t(3, 0.1)} o={L4} w={9} />
      <Lb x={960} y={805} size={46} color={RED} s={t(3, 0.2)} o={L4}>odd × odd = odd, but 1848 is even</Lb>
      <Eq x={960} y={480} tex={T`\dfrac{y - ${X}}{2} \cdot \dfrac{y + ${X}}{2} = \dfrac{1848}{4} = 462`} size={56} s={t(4, 0.05)} c />
      <Eq x={960} y={650} tex={T`\dfrac{y + ${X}}{2} - \dfrac{y - ${X}}{2} = ${X}`} size={56} s={t(4, 0.5)} c />
      <Pill x={520} y={800} color={PUR} s={t(4, 0.7)} size={46}>small half × big half = 462</Pill>
      <Pill x={1420} y={800} color={AMB} s={t(4, 0.85)} size={46}>big half − small half = x</Pill>
    </>
  );
};

// ============================== sol1-list ==============================
const List: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const drop = (s: number) => smooth((f - s) / 24);
  const E = t(1, 0);
  const px = [1150, 1290, 1430, 1570];
  const to = [1090, 1570, 1250, 1730]; // 2 and 7 go left, 3 and 11 go right
  return (
    <>
      <Tbl rows={X8.map((r) => [r[0], r[1]])} cx={[270, 560]} y0={TY0} dy={TDY} hdr={[T`\text{pair}`, ta('x')]} hdrS={0} st={(i, j) => (j === 0 ? t(0, 0.5 + i * 0.05) : t(1, 0.05 + i * 0.07))} />
      <Eq x={1400} y={140} tex={T`462 = 2 \cdot 3 \cdot 7 \cdot 11`} size={60} s={t(0, 0.05)} o={E} c />
      <Card x={960} y={400} w={420} h={170} s={t(0, 0.35)} o={E} color={PUR} dashed bg="rgba(255,255,255,0.5)" />
      <Card x={1440} y={400} w={420} h={170} s={t(0, 0.35)} o={E} color={GRN} dashed bg="rgba(255,255,255,0.5)" />
      {[2, 3, 7, 11].map((p, i) => {
        const d = drop(t(0, 0.3 + 0.08 * i));
        return <Lb key={i} x={px[i] + (to[i] - px[i]) * d} y={260 + 225 * d} size={68} color={i === 0 || i === 2 ? PUR : GRN} s={t(0, 0.2)} o={E}>{p}</Lb>;
      })}
      <Eq x={1170} y={640} tex={tv('2 \\cdot 7 = 14')} size={56} s={t(0, 0.65)} o={E} c />
      <Eq x={1650} y={640} tex={tg('3 \\cdot 11 = 33')} size={56} s={t(0, 0.7)} o={E} c />
      <Eq x={1390} y={770} tex={T`2 \cdot 2 \cdot 2 \cdot 2 = 16\ \text{factors} \to 8\ \text{pairs}`} size={48} s={t(0, 0.8)} o={E} c />
      <Eq x={1400} y={300} tex={T`462 - 1 = ${ta('461')}`} size={80} s={t(1, 0.1)} c />
      <Eq x={1400} y={430} tex={T`\text{big} - \text{small} = ${ta('x')}`} size={60} s={t(1, 0.25)} c />
    </>
  );
};

// ============================== sol1-check ==============================
const Check: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const Y0 = TY0;
  const my = (i: number) => Y0 + TDY * i;
  const w = (i: number, s: number, o: number | undefined, tex: string, y: number, size = 56) => <Eq key={`${i}-${s}`} x={930} y={y} tex={tex} size={size} s={s} o={o} />;
  const ch = (x: number, s: number, tex: string) => (
    <Card key={tex} x={x} y={265} w={250} h={90} s={s} color={OK}><div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tex} size={52} /></div></Card>
  );
  return (
    <>
      <Tbl rows={X8.map((r) => [r[0], r[1], r[2]])} cx={[250, 490, 690]} y0={Y0} dy={TDY} hdr={[T`\text{pair}`, X, T`${X} - 1`]} hdrS={t(0, 0.4)} st={(i, j) => (j === 2 ? t(0, 0.4 + i * 0.05) : -30)} size={48} />
      <Eq x={930} y={150} tex={T`${X} - 1 = ${N}(${N} + 3)`} size={64} s={t(0, 0.1)} />
      {ch(930, t(1, 0.7), T`${N} = 20`)}
      {ch(1200, t(2, 0.7), T`${N} = 7`)}
      {ch(1470, t(2, 0.85), T`${N} = 3`)}
      {w(1, t(1, 0.15), t(2, 0), T`460 = ${tv('20 \\cdot 23')}`, 470, 64)}
      {w(2, t(2, 0.1), t(3, 0), T`70 = 7 \cdot 10`, 440, 60)}
      {w(3, t(2, 0.5), t(3, 0), T`18 = 3 \cdot 6`, 560, 60)}
      {w(4, t(3, 0.2), t(4, 0), T`13 \cdot 16 = 208 < 228 < 238 = 14 \cdot 17`, 470, 48)}
      {w(5, t(4, 0.05), t(5, 0), T`10 \cdot 13 = 130 < 150 < 154 = 11 \cdot 14`, 440, 48)}
      {w(6, t(4, 0.4), t(5, 0), T`6 \cdot 9 = 54 < 58 < 70 = 7 \cdot 10`, 540, 48)}
      {w(7, t(4, 0.7), t(5, 0), T`4 \cdot 7 = 28 < 30 < 40 = 5 \cdot 8`, 640, 48)}
      {w(8, t(5, 0.15), t(6, 0), T`0 = 0 \cdot 3 \Rightarrow`, 470, 64)}
      <Eq x={1350} y={470} tex={T`${N} = 0`} size={64} s={t(5, 0.3)} o={t(6, 0)} />
      <Strike x1={1340} x2={1535} y={470} s={t(5, 0.5)} o={t(6, 0)} />
      <Lb x={1560} y={470} size={46} color={RED} s={t(5, 0.5)} o={t(6, 0)} l>not positive</Lb>
      {w(9, t(6, 0.1), t(7, 0), T`3 \cdot 4 \cdot 5 \cdot 6 = 360`, 450, 64)}
      {w(10, t(6, 0.45), t(7, 0), T`360 + 1849 = 2209 = 47^2`, 570, 64)}
      <Eq x={1400} y={460} tex={T`${N} = ${tg('3, 7, 20')}`} size={88} s={t(7, 0.1)} c />
      {CH.map((c, i) => (
        <Card key={i} x={930 + i * 185} y={700} w={165} h={100} s={t(7, 0.45)} color={i === 1 ? OK : undefined} bg={i === 1 ? '#dff7e8' : undefined}>
          <div style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: '92px', fontSize: 52, fontWeight: 900, color: i === 1 ? OK : C.ink }}>{'ABCDE'[i]} · {c}</div>
        </Card>
      ))}
      {[[0, true, t(1, 0.5)], [3, true, t(2, 0.35)], [6, true, t(2, 0.65)], [1, false, t(3, 0.6)], [2, false, t(4, 0.3)], [4, false, t(4, 0.6)], [5, false, t(4, 0.9)], [7, false, t(5, 0.5)]].map(([i, ok, s]) => (
        <Mk key={i as number} x={872} y={my(i as number)} ok={ok as boolean} s={s as number} sx={i === 7 ? 430 : undefined} ex={760} />
      ))}
      <Chime at={endOf(scene, 7)} />
    </>
  );
};

// ============================== sol2-test ==============================
const FigB: React.FC<{ s: number; lit: [number, number, number] }> = ({ s, lit }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 16);
  const X0 = 160;
  const Y0 = 240;
  const g = (v: number) => 0.2 + 0.6 * ease(f, v, 12);
  const strips: React.ReactNode[] = [];
  for (let k = 1; k < 3; k++) {
    strips.push(<line key={`tv${k}`} x1={380 + k * 44} y1={240} x2={380 + k * 44} y2={460} stroke="#fff" strokeWidth={3} />);
    strips.push(<line key={`bv${k}`} x1={380 + k * 44} y1={592} x2={380 + k * 44} y2={812} stroke="#fff" strokeWidth={3} />);
    strips.push(<line key={`lh${k}`} x1={160} y1={460 + k * 44} x2={380} y2={460 + k * 44} stroke="#fff" strokeWidth={3} />);
    strips.push(<line key={`rh${k}`} x1={512} y1={460 + k * 44} x2={732} y2={460 + k * 44} stroke="#fff" strokeWidth={3} />);
  }
  const cells: React.ReactNode[] = [];
  for (let i = 1; i < 3; i++) {
    cells.push(<line key={`cv${i}`} x1={380 + i * 44} y1={460} x2={380 + i * 44} y2={592} stroke="#fff" strokeWidth={3} />);
    cells.push(<line key={`ch${i}`} x1={380} y1={460 + i * 44} x2={512} y2={460 + i * 44} stroke="#fff" strokeWidth={3} />);
  }
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: a }}>
      {[[X0, Y0], [512, Y0], [X0, 592], [512, 592]].map(([x, y], i) => <rect key={i} x={x} y={y} width={220} height={220} fill={GRN} fillOpacity={g(lit[0])} stroke={GRN} strokeWidth={5} />)}
      {[[380, 240, 132, 220], [380, 592, 132, 220], [160, 460, 220, 132], [512, 460, 220, 132]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={PUR} fillOpacity={g(lit[1])} stroke={PUR} strokeWidth={5} />)}
      <rect x={380} y={460} width={132} height={132} fill={AMB} fillOpacity={g(lit[2])} stroke={AMB} strokeWidth={5} />
      {strips}{cells}
    </svg>
  );
};
const Test: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const lit: [number, number, number] = [t(1, 0.15), t(1, 0.45), t(1, 0.7)];
  const EQ = 1290;
  return (
    <>
      <FigB s={t(0, 0.1)} lit={lit} />
      <Eq x={446} y={140} tex={T`2n + 3`} size={56} s={t(0, 0.5)} c />
      <A s={t(0, 0.4)}><svg width={1920} height={1080}><path d="M160,185 L160,172 L732,172 L732,185" fill="none" stroke={C.ink} strokeWidth={5} /></svg></A>
      <Eq x={270} y={215} tex={tg('n')} size={52} s={t(0, 0.6)} c />
      <Eq x={446} y={215} tex={ta('3')} size={52} s={t(0, 0.7)} c />
      <Eq x={622} y={215} tex={tg('n')} size={52} s={t(0, 0.8)} c />
      <Pill x={1000} y={300} color={GRN} s={t(1, 0.2)} size={52}>×4</Pill>
      <Pill x={1240} y={300} color={PUR} s={t(1, 0.5)} size={52}>×12</Pill>
      <Pill x={1480} y={300} color={AMB} s={t(1, 0.75)} size={52}>×9</Pill>
      <EqR x={EQ - 10} y={390} tex={T`(2n + 3)^2`} size={58} s={t(1, 0.85)} />
      <Eq x={EQ} y={390} tex={T`= ${tg('4n^2')} + ${tv('12n')} + ${ta('9')}`} size={58} s={t(1, 0.85)} />
      <Eq x={930} y={490} tex={T`${X} = n(n + 3) + 1 = n^2 + 3n + 1`} size={56} s={t(2, 0.1)} />
      <EqR x={EQ - 10} y={585} tex={T`4${X}`} size={58} s={t(2, 0.55)} />
      <Eq x={EQ} y={585} tex={T`= 4n^2 + 12n + ${ta('4')}`} size={58} s={t(2, 0.55)} />
      <Eq x={1100} y={680} tex={T`${ta('9')} - ${ta('4')} = 5`} size={60} s={t(3, 0.15)} c />
      <Pill x={1590} y={680} color={C.muted} s={t(3, 0.7)} size={46}>2n + 3 is odd</Pill>
      <Eq x={1100} y={775} tex={T`(2n + 3)^2 = 4${X} + 5`} size={64} s={t(3, 0.4)} c />
    </>
  );
};

// ============================== sol2-run ==============================
const Run: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const Y0 = TY0;
  const my = (i: number) => Y0 + TDY * i;
  const E5 = t(5, 0);
  const L = (s: number, o: number, tex: string, y: number, size = 56) => <Eq key={`${s}-${y}`} x={930} y={y} tex={tex} size={size} s={s} o={o} />;
  return (
    <>
      <Tbl rows={X8.map((r) => [r[0], r[1], r[3]])} cx={[250, 490, 690]} y0={Y0} dy={TDY} hdr={[T`\text{pair}`, ta('x'), T`4x + 5`]} hdrS={t(0, 0.1)} st={(i, j) => (j === 2 ? t(0, 0.1 + i * 0.04) : -30)} size={48} />
      <A s={t(1, 0.2)}>
        <div style={{ position: 'absolute', left: 1400, top: 100, width: 420, height: 110, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `5px solid ${AMB}`, textAlign: 'center', lineHeight: '98px', fontSize: 64, fontWeight: 900, transform: `scale(${pulse(f, t(1, 0.2), 0.12)})` }}>+ 1849</div>
      </A>
      {L(t(0, 0.2), t(1, 0), T`4 \cdot 461 + 5 = 1849`, 300, 60)}
      {L(t(1, 0.3), t(2, 0), T`1849 = ${tg('43^2')}`, 330, 60)}
      {L(t(1, 0.55), t(2, 0), T`2n + 3 = 43 \Rightarrow ${N} = ${tg('20')}`, 440, 60)}
      {L(t(2, 0.1), t(3, 0), T`4 \cdot 71 + 5 = 289 = 17^2`, 280, 54)}
      {L(t(2, 0.2), t(3, 0), T`2n + 3 = 17 \Rightarrow ${N} = ${tg('7')}`, 360, 54)}
      {L(t(2, 0.55), t(3, 0), T`4 \cdot 19 + 5 = 81 = 9^2`, 480, 54)}
      {L(t(2, 0.65), t(3, 0), T`2n + 3 = 9 \Rightarrow ${N} = ${tg('3')}`, 560, 54)}
      {L(t(3, 0.1), t(4, 0), T`4 \cdot 1 + 5 = 9 = 3^2`, 360, 60)}
      {L(t(3, 0.4), t(4, 0), T`2n + 3 = 3 \Rightarrow`, 470, 60)}
      <Eq x={1385} y={470} tex={T`${N} = ${tr('0')}`} size={60} s={t(3, 0.4)} o={t(4, 0)} />
      <Strike x1={1377} x2={1575} y={470} s={t(3, 0.6)} o={t(4, 0)} />
      {L(t(4, 0.05), E5, T`30^2 = 900 < 921 < 961 = 31^2`, 260, 50)}
      {L(t(4, 0.3), E5, T`24^2 = 576 < 609 < 625 = 25^2`, 370, 50)}
      {L(t(4, 0.55), E5, T`15^2 = 225 < 241 < 256 = 16^2`, 480, 50)}
      {L(t(4, 0.8), E5, T`11^2 = 121 < 129 < 144 = 12^2`, 590, 50)}
      <Card x={930} y={300} w={900} h={160} s={t(5, 0.2)} color={GRN}><div style={{ lineHeight: '150px', textAlign: 'center', fontSize: 56, fontWeight: 900 }}>Small x: hunt for n</div></Card>
      <Card x={930} y={520} w={900} h={160} s={t(5, 0.55)} color={PUR}><div style={{ lineHeight: '150px', textAlign: 'center', fontSize: 56, fontWeight: 900 }}>Big x: is 4x + 5 a square?</div></Card>
      {[[0, true, t(1, 0.6)], [3, true, t(2, 0.3)], [6, true, t(2, 0.7)], [7, false, t(3, 0.6)], [1, false, t(4, 0.35)], [2, false, t(4, 0.55)], [4, false, t(4, 0.8)], [5, false, t(4, 0.95)]].map(([i, ok, s]) => (
        <Mk key={i as number} x={872} y={my(i as number)} ok={ok as boolean} s={s as number} sx={i === 7 ? 430 : undefined} ex={i === 7 ? 800 : 760} />
      ))}
    </>
  );
};

// ============================== traps ==============================
const Trap: React.FC<{ x: number; y: number; head: string; s: number; children?: React.ReactNode }> = ({ x, y, head, s, children }) => (
  <Card x={x} y={y} w={880} h={330} s={s} color={RED}>
    <div style={{ position: 'absolute', left: 26, top: 14, fontSize: 60, fontWeight: 900, color: RED }}>{head}</div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const xs = [461, 229, 151, 71, 59, 31, 19];
  const bad = [1, 2, 4, 5];
  const dot = (n: number) => 1010 + 120 + n * 33;
  return (
    <>
      <Trap x={50} y={120} head="C · 4" s={t(0, 0.05)} />
      <Eq x={80} y={265} tex={T`${N} = 3, 7, 20, ${tr('0')}`} size={64} s={t(0, 0.2)} />
      <Strike x1={480} x2={535} y={265} s={t(0, 0.6)} />
      <Lb x={80} y={370} size={46} color={RED} s={t(0, 0.65)} l>0 is not positive</Lb>
      <Trap x={990} y={120} head="D · 7" s={t(1, 0.05)} />
      {xs.map((v, i) => (
        <Fragment key={v}>
          <Card x={1015 + i * 118} y={230} w={108} h={90} s={t(1, 0.15 + i * 0.05)} color={bad.includes(i) ? RED : C.muted}>
            <div style={{ position: 'absolute', inset: 0, textAlign: 'center', lineHeight: '80px', fontSize: 48, fontWeight: 900 }}>{v}</div>
          </Card>
          {bad.includes(i) && <Strike x1={1022 + i * 118} x2={1115 + i * 118} y={275} s={t(1, 0.6 + 0.05 * i)} w={7} />}
        </Fragment>
      ))}
      <Lb x={1020} y={385} size={44} color={RED} s={t(1, 0.7)} l>struck x values have no n</Lb>
      <Trap x={50} y={480} head="E · 8" s={t(2, 0.05)} />
      <Eq x={80} y={640} tex={T`8\ \text{pairs} \neq 8\ \text{values of}\ ${N}`} size={56} s={t(2, 0.35)} />
      <Trap x={990} y={480} head="A · 2" s={t(3, 0.05)} />
      <A s={t(3, 0.15)}>
        <svg width={1920} height={1080}>
          <line x1={1040} y1={690} x2={1830} y2={690} stroke={C.muted} strokeWidth={6} />
        </svg>
      </A>
      {[3, 7].map((n, i) => <Eq key={n} x={dot(n) - 10} y={640} tex={tg(String(n))} size={52} s={t(3, 0.2 + 0.12 * i)} c />)}
      <A s={t(3, 0.4)}><svg width={1920} height={1080}><line x1={dot(10)} y1={600} x2={dot(10)} y2={730} stroke={RED} strokeWidth={9} /></svg></A>
      <Lb x={dot(10) + 20} y={745} size={46} color={RED} s={t(3, 0.45)} l>stopped here</Lb>
      <Eq x={dot(20) - 10} y={640} tex={tg('20')} size={58} s={t(3, 0.75)} c />
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return <QCard x={160} y={170} w={1600} size={72} kk={1369} m={{ k: t(0, 0.45), sq: t(1, 0.5) }} />;
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={130} w={1150} size={54} kk={1369} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </>
);

// ============================== variant-answer ==============================
const VAns: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const Y0 = 220;
  const my = (i: number) => Y0 + 100 * i;
  const E1 = t(1, 0);
  const W = (s: number, tex: string, y: number, size = 46, o?: number) => <Eq key={`${y}-${s}`} x={110} y={y} tex={tex} size={size} s={s} o={o} />;
  return (
    <>
      <Eq x={110} y={240} tex={T`y^2 - ${X}^2 = 1368`} size={68} s={t(0, 0.1)} o={E1} />
      <Eq x={110} y={400} tex={T`\dfrac{1368}{4} = 342`} size={72} s={t(0, 0.55)} o={E1} />
      <Tbl rows={V6.map((r) => [r[0], r[1], r[2]])} cx={[1180, 1450, 1710]} y0={Y0} dy={100} hdr={[T`\text{pair}`, X, T`${X} - 1`]} hdrS={t(2, 0.0)} hdrS0={t(1, 0.05)} st={(i, j) => (j === 2 ? t(2, 0.05 + 0.05 * i) : t(1, 0.1 + 0.1 * i))} size={52} />
      {W(t(2, 0.15), T`340 = ${tv('17 \\cdot 20')}`, 230, 56)}
      {W(t(2, 0.55), T`28 = 4 \cdot 7`, 330, 56)}
      {W(t(3, 0.1), T`0 = 0 \cdot 3 \Rightarrow ${N} = 0`, 440, 48)}
      <Strike x1={410} x2={575} y={440} s={t(3, 0.2)} />
      {W(t(3, 0.3), T`11 \cdot 14 = 154 < 168 < 180 = 12 \cdot 15`, 540, 48)}
      {W(t(3, 0.45), T`9 \cdot 12 = 108 < 110 < 130 = 10 \cdot 13`, 620, 48)}
      {W(t(3, 0.6), T`5 \cdot 8 = 40 < 50 < 54 = 6 \cdot 9`, 700, 48)}
      <Eq x={1450} y={800} tex={T`${N} = ${tg('4, 17')} \to 2\ \text{values}`} size={64} s={t(3, 0.8)} c />
      {[[0, true, t(2, 0.3)], [4, true, t(2, 0.65)], [5, false, t(3, 0.2)], [1, false, t(3, 0.55)], [2, false, t(3, 0.7)], [3, false, t(3, 0.85)]].map(([i, ok, s]) => (
        <Mk key={i as number} x={1810} y={my(i as number)} ok={ok as boolean} s={s as number} sx={i === 5 ? 1380 : undefined} ex={1790} />
      ))}
      <Chime at={endOf(scene, 3)} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X = ta('x');
  const E = t(2, 0);
  const chip = (y: number, s: number, tex: string, key: string) => (
    <Card key={key} x={900} y={y - 55} w={960} h={110} s={s} o={E} color={PUR}>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tex} size={52} /></div>
    </Card>
  );
  return (
    <>
      <FigA sc={0.7} ox={60} oy={140} s={t(0, 0.05)} labels={[{ tex: tg('n + 1'), x: 60, y: 608, s: 0, size: 48 }, { tex: tg('n + 2'), x: 384, y: 845, s: 0, size: 48 }]} />
      <Eq x={1380} y={230} tex={T`${N}(${N}+1)(${N}+2)(${N}+3) = ${X}^2 - 1`} size={52} s={t(0, 0.4)} o={E} c />
      {chip(420, t(1, 0.1), T`y^2 - ${X}^2 = 1848`, 'a')}
      {chip(570, t(1, 0.4), T`8\ \text{factor pairs}`, 'b')}
      {chip(720, t(1, 0.7), T`${X} - 1 = ${N}(${N} + 3),\ \ ${N} > 0`, 'c')}
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pattern': Pattern,
  'sol1-pair': Pair,
  'sol1-middle': Middle,
  'sol1-factor': Factor,
  'sol1-list': List,
  'sol1-check': Check,
  'sol2-test': Test,
  'sol2-run': Run,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Rare or', <span key="a" style={{ color: RED }}>Endless?</span>]}>
    <svg width={660} height={660} viewBox="0 0 660 660">
      {[0, 1, 2, 3].map((i) => {
        const h = 90 + i * 45;
        return (
          <g key={i}>
            <rect x={10 + i * 150} y={290 - h} width={108} height={h} rx={12} fill={i % 3 === 0 ? PUR : GRN} fillOpacity={0.35} stroke={i % 3 === 0 ? PUR : GRN} strokeWidth={8} />
            <text x={64 + i * 150} y={290 - h / 2} textAnchor="middle" dominantBaseline="central" fontSize={i === 0 ? 56 : 44} fontWeight={900} fill={C.ink}>{['n', 'n+1', 'n+2', 'n+3'][i]}</text>
            {i < 3 && <text x={134 + i * 150} y={250} textAnchor="middle" dominantBaseline="central" fontSize={56} fontWeight={900} fill={C.muted}>×</text>}
          </g>
        );
      })}
      <text x={20} y={400} dominantBaseline="central" fontSize={92} fontWeight={900} fill={AMB}>+ 1849</text>
      <text x={400} y={400} dominantBaseline="central" fontSize={92} fontWeight={900} fill={C.muted}>=</text>
      <rect x={470} y={310} width={170} height={170} rx={16} fill="#fff" stroke={C.muted} strokeWidth={9} strokeDasharray="18 12" />
      <text x={555} y={398} textAnchor="middle" dominantBaseline="central" fontSize={120} fontWeight={900} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);
