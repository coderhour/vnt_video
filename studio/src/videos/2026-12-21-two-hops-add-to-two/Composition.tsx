import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-two-hops-add-to-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // hops that start on an even number
const VIO = C.violet; // hops that start on an odd number
const ORG = C.amber; // c
const OK = C.green;
const RED = C.red;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const oc = (s: string) => T`\textcolor{#f59f0a}{${s}}`;
const c = oc('c');

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, end = INF, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: fade(f, start, end) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 120, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

/** Straight horizontal bracket with a label above it. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label: React.ReactNode }> = ({ x1, x2, y, start, end = INF, color = C.ink, label }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const xe = lerp(x1, x2, ease(f, start, 14));
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + 16} L${x1},${y} L${xe},${y} M${xe},${y + 16} L${xe},${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={fade(f, start, end)} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y - 10, transform: 'translate(-50%, -100%)', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: fade(f, start + 4, end) }}>{label}</div>
    </>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Ov>
      <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p}>
        <line x1={x - r} y1={y - r} x2={x + r} y2={y + r} />
        <line x1={x + r} y1={y - r} x2={x - r} y2={y + r} />
      </g>
    </Ov>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 12);
  return (
    <Ov>
      <path d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.7} L${x + r},${y - r * 0.8}`} fill="none" stroke={OK} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </Ov>
  );
};

/** A hop: arc from a to b. sign +1 bows to the right of travel (below on a left-to-right line), -1 the other way. */
type P = [number, number];
const Hop: React.FC<{ a: P; b: P; sign: 1 | -1; color: string; start: number; end?: number; bulge?: number; dashed?: boolean; label?: React.ReactNode; labelStart?: number; trimA?: number; trimB?: number; w?: number; lx?: number; ly?: number }> = ({
  a, b, sign, color, start, end = INF, bulge = 55, dashed = false, label, labelStart, trimA = 48, trimB = 50, w = 9, lx = 0, ly = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const u: P = [dx / len, dy / len];
  const perp: P = [-u[1] * sign, u[0] * sign];
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const ctrl: P = [mid[0] + perp[0] * 2 * bulge, mid[1] + perp[1] * 2 * bulge];
  const p0: P = [a[0] + u[0] * trimA, a[1] + u[1] * trimA];
  const p1: P = [b[0] - u[0] * trimB, b[1] - u[1] * trimB];
  const p = ease(f, start, 18);
  const ang = Math.atan2(p1[1] - ctrl[1], p1[0] - ctrl[0]);
  const head = 28;
  const h1: P = [p1[0] + head * Math.cos(ang + 2.7), p1[1] + head * Math.sin(ang + 2.7)];
  const h2: P = [p1[0] + head * Math.cos(ang - 2.7), p1[1] + head * Math.sin(ang - 2.7)];
  const apex: P = [mid[0] + perp[0] * bulge + lx, mid[1] + perp[1] * bulge + ly];
  const ls = labelStart ?? INF;
  return (
    <>
      <Ov>
        <g opacity={fade(f, start, end)}>
          <path d={`M${p0[0]},${p0[1]} Q${ctrl[0]},${ctrl[1]} ${p1[0]},${p1[1]}`} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '0.03 0.025' : '1'} strokeDashoffset={dashed ? 0 : 1 - p} opacity={dashed ? p : 1} />
          {p > 0.85 && <polygon points={`${p1[0]},${p1[1]} ${h1[0]},${h1[1]} ${h2[0]},${h2[1]}`} fill={color} />}
        </g>
      </Ov>
      {f >= ls && label && (
        <div style={{ position: 'absolute', left: apex[0], top: apex[1], transform: `translate(-50%, -50%) scale(${pop(f, ls)})`, background: 'rgba(246,247,251,0.94)', borderRadius: 14, padding: '0 10px', whiteSpace: 'nowrap', opacity: fade(f, ls, end) }}>
          <Tex tex={String(label)} size={48} color={color} />
        </div>
      )}
    </>
  );
};

// ---------- concrete number line: x = 960 + 52k ----------
const X = (v: number) => 960 + 52 * v;
const fmt = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const NLine: React.FC<{ y?: number; start?: number; end?: number; above?: boolean; labelOp?: (v: number, f: number) => number; tickOp?: (v: number, f: number) => number; xOf?: (v: number) => number; lo?: number; hi?: number; labelEvery?: number; labelDy?: number }> = ({
  labelDy = 0, y = 470, start = -99, end = INF, above = false, labelOp, tickOp, xOf = X, lo = -14, hi = 14, labelEvery = 2,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const vals: number[] = [];
  for (let v = lo; v <= hi; v++) vals.push(v);
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ opacity: o }}>
      <Ov>
        <line x1={xOf(lo) - 24} y1={y} x2={xOf(hi) + 24} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {vals.map((v) => {
          const t = tickOp ? tickOp(v, f) : 1;
          const big = v % labelEvery === 0;
          return <line key={v} x1={xOf(v)} y1={y - (big ? 18 : 11)} x2={xOf(v)} y2={y + (big ? 18 : 11)} stroke={C.muted} strokeWidth={big ? 6 : 4} strokeLinecap="round" opacity={t} />;
        })}
      </Ov>
      {vals.filter((v) => v % labelEvery === 0).map((v) => (
        <div key={v} style={{ position: 'absolute', left: xOf(v), top: above ? y - 92 + labelDy : y + 26, transform: 'translateX(-50%)', fontSize: 44, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap', opacity: labelOp ? labelOp(v, f) : 1 }}>{fmt(v)}</div>
      ))}
    </div>
  );
};

const Dot: React.FC<{ v: number; y?: number; start: number; end?: number; color?: string; r?: number; hollow?: boolean; label?: boolean; o?: number; xOf?: (v: number) => number; dy?: number }> = ({ v, y = 470, start, end = INF, color = ORG, r = 17, hollow = false, label = false, o = 1, xOf = X, dy = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <>
      <Ov>
        <circle cx={xOf(v)} cy={y + dy} r={r * p} fill={hollow ? '#fff' : color} stroke={color} strokeWidth={hollow ? 5 : 0} opacity={o * fade(f, start, end)} />
      </Ov>
      {label && (
        <div style={{ position: 'absolute', left: xOf(v), top: y + 28, transform: 'translateX(-50%)', fontSize: 46, fontWeight: 900, color, opacity: ease(f, start, 8) }}>{fmt(v)}</div>
      )}
    </>
  );
};

/** Horizontal band over the integers lo..hi (each tick owns 52 px). */
const Band: React.FC<{ lo: number; hi: number; y: number; h?: number; color: string; start: number; end?: number; label: string; o?: number }> = ({ lo, hi, y, h = 46, color, start, end = INF, label, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = X(lo) - 26, x2 = X(hi) + 26;
  const w = (x2 - x1) * ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', left: x1, top: y, width: w, height: h, borderRadius: 12, background: color, opacity: 0.88 * o * fade(f, start, end), overflow: 'hidden', whiteSpace: 'nowrap' }}>
      <span style={{ position: 'absolute', left: 14, top: 0, lineHeight: `${h}px`, fontSize: 34, fontWeight: 900, color: '#fff' }}>{label}</span>
    </div>
  );
};

// ---------- the symbolic chain (solution 1) ----------
const TY = 330, BY = 560;
const CX = { m2: 260, z: 560, two: 860, four: 1160, cm2: 410, c: 710, c2: 1010, c4: 1310 };
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; kind: 'top' | 'bot' | 'c' | 'grey' | 'red'; children: React.ReactNode; o?: number; size?: number }> = ({ x, y, start, end = INF, kind, children, o = 1, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st = {
    top: { bg: '#fff', bd: C.ink, fg: C.ink },
    bot: { bg: '#fff', bd: ORG, fg: ORG },
    c: { bg: ORG, bd: ORG, fg: '#fff' },
    grey: { bg: '#eceef4', bd: C.muted, fg: C.muted },
    red: { bg: '#fff', bd: RED, fg: RED },
  }[kind];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, minWidth: 110, height: 76, boxSizing: 'border-box', padding: '0 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: st.bg, border: `5px solid ${st.bd}`, color: st.fg, borderRadius: 22, fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: o * fade(f, start, end), whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Fx: React.FC<{ s: string; color?: string; size?: number }> = ({ s, color = 'inherit', size = 50 }) => <Tex tex={s} size={size} color={color} />;

type CT = { chip0: number; c: number; hop1: number; lab1: number; chip2: number; hop2: number; lab2: number; cp2: number; hop3: number; lab3: number; chip4: number; cp4: number; hop4: number; hop5: number; dots: number };
const ALL: CT = { chip0: -99, c: -99, hop1: -99, lab1: -99, chip2: -99, hop2: -99, lab2: -99, cp2: -99, hop3: -99, lab3: -99, chip4: -99, cp4: -99, hop4: -99, hop5: -99, dots: -99 };

const Chain: React.FC<{ t?: Partial<CT>; glow?: [number, number]; lit?: number }> = ({ t: tt = {}, glow, lit = INF }) => {
  const t = { ...ALL, ...tt };
  const f = useCurrentFrame();
  const g = glow && f >= glow[0] && f < glow[1] ? 14 : 9;
  const L = (s: string) => s;
  return (
    <>
      <Hop a={[CX.z, TY]} b={[CX.c, BY]} sign={-1} color={GRN} start={t.hop1} label={L(T`+${c}`)} labelStart={t.lab1} w={g} lx={45} ly={-15} />
      <Hop a={[CX.c, BY]} b={[CX.two, TY]} sign={1} color={VIO} start={t.hop2} label={L(T`+(2-${c})`)} labelStart={t.lab2} lx={25} ly={-5} bulge={70} />
      <Hop a={[CX.two, TY]} b={[CX.c2, BY]} sign={-1} color={GRN} start={t.hop3} label={L(T`+${c}`)} labelStart={t.lab3} w={g} lx={45} ly={-15} />
      <Hop a={[CX.c2, BY]} b={[CX.four, TY]} sign={1} color={VIO} start={t.hop4} bulge={70} />
      <Hop a={[CX.four, TY]} b={[CX.c4, BY]} sign={-1} color={GRN} start={t.hop5} w={g} />
      <NumChip x={CX.z} y={TY} start={t.chip0} kind="top">0</NumChip>
      <NumChip x={CX.c} y={BY} start={t.c} kind="c"><Fx s="c" color="#fff" /></NumChip>
      <NumChip x={CX.two} y={TY} start={t.chip2} kind="top">2</NumChip>
      <NumChip x={CX.c2} y={BY} start={t.cp2} kind="bot"><Fx s={T`\textcolor{#f59f0a}{c}+2`} /></NumChip>
      <NumChip x={CX.four} y={TY} start={t.chip4} kind="top">4</NumChip>
      <NumChip x={CX.c4} y={BY} start={t.cp4} kind="bot"><Fx s={T`\textcolor{#f59f0a}{c}+4`} /></NumChip>
      <Label x={CX.c4 + 120} y={BY - 30} start={t.dots} size={60} color={C.muted}>…</Label>
      <Label x={CX.four + 120} y={TY - 40} start={t.dots} size={60} color={C.muted}>…</Label>
      {f >= lit && <div />}
    </>
  );
};

/** Left extension: -2 and c-2 */
const LeftExt: React.FC<{ m2: number; x: number; hopA: number; hopB: number; morph: number; dots: number }> = ({ m2, x, hopA, hopB, morph, dots }) => {
  return (
    <>
      <Hop a={[CX.m2, TY]} b={[CX.cm2, BY]} sign={-1} color={GRN} start={hopA} dashed={true} />
      <Hop a={[CX.cm2, BY]} b={[CX.z, TY]} sign={1} color={VIO} start={hopB} />
      <NumChip x={CX.m2} y={TY} start={m2} kind="top">−2</NumChip>
      <NumChip x={CX.cm2} y={BY} start={x} end={morph} kind="grey"><Fx s="x" color={C.muted} /></NumChip>
      <NumChip x={CX.cm2} y={BY} start={morph} kind="bot"><Fx s={T`\textcolor{#f59f0a}{c}-2`} /></NumChip>
      <Label x={110} y={TY - 40} start={dots} size={60} color={C.muted}>…</Label>
      <Label x={250} y={BY - 40} start={dots} size={60} color={C.muted}>…</Label>
    </>
  );
};

// ---------- the question card (also the pause card) ----------
const Choice: React.FC<{ x: number; y: number; show: number; lit?: (i: number) => [number, number] }> = ({ x, y, show, lit }) => {
  const f = useCurrentFrame();
  const vals = ['1', '9', '10', '19', '21'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const [a, b] = lit ? lit(i) : [INF, INF];
        const on = f >= a && f < b;
        return (
          <div key={i} style={{ ...fadeUp(f, show + i * 3, 10), background: on ? C.ink : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const RuleCard: React.FC<{ narrow?: boolean; r1: string; r2: string; q: string; t: [number, number, number, number]; mk1?: number; mk2?: number; tag?: number; tagTxt?: string }> = ({ narrow = false, r1, r2, q, t, mk1 = INF, mk2 = INF, tag = INF, tagTxt = '' }) => {
  const f = useCurrentFrame();
  const w = narrow ? 1290 : 1720;
  const x = narrow ? 60 : 100;
  const h = narrow ? 600 : 470;
  const rowX = narrow ? 110 : 150;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: 122, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, t[0] - 4, 10) }} />
      <div style={{ position: 'absolute', left: rowX, top: 150, display: 'flex', alignItems: 'center', gap: 36, whiteSpace: 'nowrap', ...fadeUp(f, t[0], 10) }}>
        <Tex tex={T`f:\mathbb{Z}\to\mathbb{Z}`} size={58} />
        <span style={{ fontSize: 44, fontWeight: 700, color: C.muted }}>integers in, integers out</span>
      </div>
      <div style={{ position: 'absolute', left: rowX, top: 246, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, t[1], 10) }}>
        <span style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>Rule 1</span>
        <span style={{ fontSize: 58 }}><Mark on={mk1}><Tex tex={r1} size={58} /></Mark></span>
        {tag < INF && <span style={{ fontSize: 40, fontWeight: 800, color: GRN, ...fadeUp(f, tag, 10) }}>{tagTxt}</span>}
      </div>
      <div style={{ position: 'absolute', left: rowX, top: 372, display: 'flex', alignItems: 'center', gap: 28, whiteSpace: 'nowrap', ...fadeUp(f, t[2], 10) }}>
        <span style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 40, fontWeight: 900 }}>Rule 2</span>
        <span style={{ fontSize: 58 }}><Mark on={mk2}><Tex tex={r2} size={58} /></Mark></span>
      </div>
      <div style={{ position: 'absolute', left: rowX, top: 492, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 700, ...fadeUp(f, t[3], 10) }}>{q}</div>
    </>
  );
};
const R1 = T`f(f(n))=n+2`;
const R2 = T`|f(n)-n|\le 10`;
const QTXT = 'How many such functions f are there?';

// ---------- intro ----------
const IX = (v: number) => 660 + 150 * v;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const y = 450;
  const chipT = S(0, 0.3), strikeT = S(0, 0.55);
  const dim = 1 - 0.6 * ease(f, S(0, 0.85), 10);
  return (
    <>
      <Eq x={960} y={150} center tex={R1} start={-99} size={80} />
      <NLine y={y} xOf={IX} lo={0} hi={4} labelEvery={2} above start={-99} />
      <Hop a={[IX(0), y]} b={[IX(1), 600]} sign={1} color={GRN} start={8} bulge={34} trimA={14} trimB={72} w={10} />
      <Pill x={IX(1)} y={576} center start={14} color={C.muted} size={50} soft>?</Pill>
      <Hop a={[IX(1), 600]} b={[IX(2), y]} sign={1} color={VIO} start={30} bulge={34} trimA={72} trimB={14} w={10} />
      {f >= chipT && (
        <div style={{ position: 'absolute', left: 1500, top: y, transform: `translate(-50%, -50%) scale(${pop(f, chipT)})`, background: RED, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 76, fontWeight: 900, opacity: dim, whiteSpace: 'nowrap' }}>10?</div>
      )}
      {f >= strikeT && (
        <Ov>
          <line x1={1370} y1={y + 52} x2={1370 + 260 * ease(f, strikeT, 12)} y2={y - 52} stroke={C.ink} strokeWidth={12} strokeLinecap="round" opacity={dim} />
        </Ov>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const starts = [S(4, 0.05), S(4, 0.42), S(4, 0.68), S(5, 0.05), S(5, 0.55)];
  const hl = (i: number): [number, number] => [starts[i], i < 4 ? starts[i + 1] : S(6, 0)];
  return (
    <>
      <RuleCard r1={R1} r2={R2} q={QTXT} t={[S(0, 0.1), S(0, 0.35), S(0, 0.6), S(0, 0.8)]} mk1={S(1, 0.45)} mk2={S(2, 0.4)} tag={S(1, 0.7)} tagTxt="use f twice → up 2" />
      <Choice x={290} y={680} show={S(3, 0.4)} lit={hl} />
    </>
  );
};

// ---------- asked ----------
const ZX = (v: number) => 960 + 150 * (v - 2);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const y = 470;
  const l3 = S(2, 0);
  const stairs: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4]];
  return (
    <>
      <Pill x={110} y={105} start={S(0, 0.1)} color={GRN} size={44} soft>for EVERY integer n (negatives too)</Pill>
      <Pill x={1180} y={105} start={S(0, 0.6)} color={VIO} size={44} soft>goal: count the functions f</Pill>
      <Win to={l3 + 6}><NLine y={y} above start={S(0, 0.2)} end={l3 + 6} /></Win>
      <Win from={S(1, 0.05)} to={l3}>
        <Eq x={960} y={185} center tex={R2} start={S(1, 0.05)} size={56} />
        <Pill x={960} y={268} center start={S(1, 0.55)} color={C.ink} size={46} soft>every hop ≤ 10 long</Pill>
      </Win>
      <Label x={X(3)} y={y - 130} center start={S(1, 0.15)} end={l3} size={46} color={VIO} weight={900}>3</Label>
      <Hop a={[X(3), y]} b={[X(8), y + 128]} sign={1} color={VIO} start={S(1, 0.2)} end={l3} bulge={50} trimA={10} trimB={44} w={9} />
      <Pill x={X(8)} y={y + 95} center start={S(1, 0.3)} end={l3} color={C.muted} size={46} soft>?</Pill>
      <Brace x1={X(3)} x2={X(13)} y={y + 275} start={S(1, 0.6)} end={l3} color={C.ink} label="≤ 10" />
      <Win from={l3}>
        <NLine y={y} xOf={ZX} lo={-1} hi={5} labelEvery={1} above labelDy={-34} start={l3} />
        <Eq x={960} y={215} center tex={T`f(n)=n+1`} start={l3 + 4} size={64} />
        {stairs.map(([a, b], k) => (
          <Hop key={a} a={[ZX(a), y]} b={[ZX(b), y]} sign={a % 2 === 0 ? -1 : 1} color={a % 2 === 0 ? GRN : VIO} start={l3 + 14 + k * 14} bulge={52} trimA={8} trimB={8} w={9} />
        ))}
        <Pill x={960} y={640} center start={S(2, 0.55)} color={C.muted} size={52} soft>others?</Pill>
      </Win>
      <div style={{ display: f < 0 ? 'block' : 'none' }} />
    </>
  );
};

// ---------- pause cards ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <RuleCard narrow r1={R1} r2={R2} q={QTXT} t={[-99, -99, -99, -99]} />
    <Choice x={60} y={740} show={-99} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);
const R1V = T`f(f(n))=n\textcolor{#f59f0a}{-}2`;
const R2V = T`|f(n)-n|\le 6`;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <RuleCard narrow r1={R1V} r2={R2V} q={QTXT} t={[-99, -99, -99, -99]} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: follow the hops ----------
const Sol1Chain: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const t: Partial<CT> = {
    chip0: S(0, 0.5), c: S(1, 0.55), hop1: S(1, 0.6), lab1: S(1, 0.85),
    chip2: S(2, 0.7), hop2: S(2, 0.75),
    cp2: S(4, 0.5), hop3: S(4, 0.55),
    chip4: S(5, 0.35), hop4: S(5, 0.4), cp4: S(5, 0.65), hop5: S(5, 0.7), dots: S(5, 0.9),
    lab2: S(6, 0.45), lab3: S(6, 0.8),
  };
  return (
    <>
      <Chain t={t} />
      <Win from={S(1, 0.2)} to={S(2, 0)}><Eq x={960} y={680} center tex={T`f(0)=${c}`} start={S(1, 0.2)} size={72} /></Win>
      <Win from={S(2, 0.3)} to={S(3, 0)}><Eq x={960} y={680} center tex={T`f(f(0))=2`} start={S(2, 0.3)} size={72} /></Win>
      <Win from={S(3, 0.2)} to={S(4, 0)}><Eq x={960} y={680} center tex={T`f(f(${c}))=${c}+2`} start={S(3, 0.2)} size={72} /></Win>
      <Win from={S(4, 0.15)} to={S(5, 0)}><Eq x={960} y={680} center tex={T`f(${c})=2\;\Rightarrow\;f(2)=${c}+2`} start={S(4, 0.15)} size={72} /></Win>
    </>
  );
};

const Sol1Left: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chain />
      <LeftExt m2={S(0, 0.45)} x={S(0, 0.6)} hopA={S(0, 0.65)} hopB={S(1, 0.1)} morph={S(2, 0.4)} dots={S(2, 0.7)} />
      <Eq x={960} y={615} center tex={T`f(x)=0`} start={S(1, 0.1)} size={54} />
      <Label x={1290} y={625} start={S(1, 0.15)} size={40} color={C.muted}>(from f(f(−2)) = −2 + 2 = 0)</Label>
      <Eq x={960} y={682} center tex={T`f(0)=f(f(x))=x+2`} start={S(1, 0.55)} size={54} />
      <Eq x={960} y={749} center tex={T`x+2=${c}\;\Rightarrow\;x=${c}-2`} start={S(2, 0.15)} size={54} />
    </>
  );
};

const Sol1Odd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const lit = S(3, 0.5);
  const glowOn: [number, number] = [S(0, 0.1), S(0, 0.9)];
  const oddOn = f >= lit;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-175px) scale(0.8)', transformOrigin: '960px 330px' }}>
        <Chain glow={glowOn} />
        <LeftExt m2={-99} x={-99} hopA={-99} hopB={-99} morph={-99} dots={-99} />
        {oddOn && (
          <Ov>
            {[CX.cm2, CX.c, CX.c2, CX.c4].map((x) => (
              <rect key={x} x={x - 90} y={BY - 50} width={180} height={100} rx={28} fill="none" stroke={VIO} strokeWidth={9} opacity={ease(f, lit, 12)} />
            ))}
          </Ov>
        )}
      </div>
      <Win from={S(0, 0.1)} to={S(3, 0)}>
        <Pill x={960} y={365} center start={S(0, 0.1)} color={GRN} size={46} soft>every even number hops +c</Pill>
      </Win>
      <Win from={S(0, 0.55)} to={S(3, 0)}>
        <Eq x={960} y={450} center tex={T`${c}\text{ even?}`} start={S(0, 0.55)} size={70} />
      </Win>
      <Win from={S(1, 0.2)} to={S(3, 0)}>
        <Eq x={960} y={540} center tex={T`${c}\text{ even}\;\Rightarrow\;f(${c})=${c}+${c}=2${c}`} start={S(1, 0.2)} size={58} />
      </Win>
      <Win from={S(2, 0.3)} to={S(3, 0)}>
        <Eq x={960} y={625} center tex={T`f(${c})=2\;\Rightarrow\;2${c}=2\;\Rightarrow\;${c}=1`} start={S(2, 0.3)} size={58} />
        <Label x={960} y={705} center start={S(2, 0.7)} size={60} color={RED} weight={900}>1 is not even!</Label>
      </Win>
      <Win from={S(3, 0.1)}>
        <Eq x={960} y={400} center tex={T`${c}\text{ is odd}`} start={S(3, 0.1)} size={74} />
        <Label x={960} y={490} center start={S(3, 0.55)} size={50} color={VIO} weight={900}>c − 2, c, c + 2, c + 4, … = every odd number</Label>
      </Win>
      <Pill x={560} y={580} center start={S(4, 0.1)} color={GRN} size={46} soft>evens hop +c</Pill>
      <Pill x={1230} y={580} center start={S(4, 0.4)} color={VIO} size={46} soft>odds hop +(2 − c)</Pill>
      <Eq x={900} y={670} center tex={T`n\text{ even: }n\to n+${c}\to n+${c}+(2-${c})=n+2`} start={S(5, 0.2)} size={52} />
      <Tick x={1750} y={700} start={S(5, 0.6)} />
      <Eq x={900} y={760} center tex={T`n\text{ odd: }n\to n+(2-${c})\to n+2`} start={S(6, 0.2)} size={52} />
      <Tick x={1750} y={790} start={S(6, 0.6)} />
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(3, 0.35);
  const inOv = (v: number) => v >= -8 && v <= 10;
  const dim = 1 - 0.65 * ease(f, l4, 14);
  const oddVals = [-7, -5, -3, -1, 1, 3, 5, 7, 9];
  const evenFade = (v: number, ff: number) => (v % 2 === 0 && inOv(v) ? 1 - ease(ff, l4, 12) : 1);
  const tickFade = (v: number, ff: number) => (v % 2 === 0 && inOv(v) ? 1 - 0.7 * ease(ff, l4, 12) : 1);
  return (
    <>
      <NLine y={470} labelOp={evenFade} tickOp={tickFade} />
      <Eq x={520} y={95} center tex={T`|${c}|\le 10`} start={S(0, 0.3)} size={60} />
      <Eq x={1290} y={95} center tex={T`|2-${c}|\le 10`} start={S(0, 0.6)} size={60} />
      <Band lo={-10} hi={10} y={392} color={GRN} start={S(1, 0.25)} label="hop c" o={dim} />
      <Band lo={-8} hi={12} y={338} color={VIO} start={S(2, 0.2)} label="hop 2 − c" o={dim} />
      <Win from={S(2, 0.45)} to={l4}>
        <Eq x={960} y={180} center tex={T`|2-${c}|\le 10\;\Leftrightarrow\;-8\le ${c}\le 12`} start={S(2, 0.45)} size={56} />
      </Win>
      <Win from={l4}>
        <Eq x={960} y={180} center tex={T`${c}\text{ odd},\;\;-8\le ${c}\le 10`} start={l4} size={56} />
        <div style={{ position: 'absolute', left: X(-8) - 26, top: 326, width: X(10) - X(-8) + 52, height: 126, boxSizing: 'border-box', border: `6px solid ${C.ink}`, borderRadius: 18, opacity: ease(f, l4, 14) }} />
        <Label x={X(1)} y={262} center start={l4 + 6} size={44} color={C.ink}>both</Label>
      </Win>
      {oddVals.map((v, k) => (
        <Dot key={v} v={v} start={S(4, 0.13 + k * 0.098)} label r={17} />
      ))}
      <Dot v={-9} start={S(4, 0.95)} hollow o={0.45} r={15} />
      <Dot v={11} start={S(4, 0.97)} hollow o={0.45} r={15} />
      <Win from={S(5, 0.4)}>
        <Eq x={760} y={640} center tex={T`9\text{ values}\;\to\;9\text{ functions}`} start={S(5, 0.4)} size={68} />
        <Badge x={1520} y={650} value="9" start={S(5, 1)} r={95} />
        <Label x={1520} y={752} center start={S(5, 1)} size={44} color={OK} weight={900}>choice B</Label>
      </Win>
      <Chime start={S(5, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l4 = S(3, 0), l5 = S(4, 0);
  const row = (children: React.ReactNode, y: number, start: number, end = INF) => {
    if (f < start || f >= end) return null;
    return <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 26, whiteSpace: 'nowrap', opacity: fade(f, start, end), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{children}</div>;
  };
  return (
    <>
      {row(<Tex tex={R1} size={72} />, 150, S(0, 0.05), l4)}
      {row(
        <>
          <Tex tex={T`\textcolor{#f59f0a}{f(}f(f(n))\textcolor{#f59f0a}{)}`} size={72} />
          <Tex tex="=" size={72} />
          <Mark on={S(1, 0.2)}><Tex tex={T`\textcolor{#f59f0a}{f(}n+2\textcolor{#f59f0a}{)}`} size={72} /></Mark>
        </>, 260, S(0, 0.55), l4)}
      {row(<Tex tex={T`m=f(n)\;\Rightarrow\;f(f(m))=m+2`} size={64} />, 390, S(2, 0.25), l4)}
      {row(<Tex tex={T`f(f(\boxed{f(n)}))=\boxed{f(n)}+2`} size={64} />, 490, S(2, 0.6), l4)}
      <Win from={l4} to={l5}>
        <div style={{ position: 'absolute', left: 460, top: 150, width: 1000, height: 140, whiteSpace: 'nowrap', boxSizing: 'border-box', border: `7px solid ${OK}`, borderRadius: 30, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, l4 + 4, 12) }}>
          <Tex tex={T`f(n+2)=f(n)+2`} size={84} />
        </div>
        <Eq x={960} y={370} center tex={T`n\;\xrightarrow{\;+2\;}\;n+2`} start={S(3, 0.3)} size={62} />
        <Eq x={960} y={470} center tex={T`f(n)\;\xrightarrow{\;+2\;}\;f(n+2)`} start={S(3, 0.6)} size={62} />
      </Win>
      <Win from={l5}>
        <Eq x={960} y={150} center tex={T`f(n+2)=f(n)+2`} start={l5} size={56} color={C.muted} />
      </Win>
      <Pill x={560} y={250} center start={S(4, 0.25)} color={GRN} size={46} soft>even n: f(n) = n + a</Pill>
      <Pill x={1330} y={250} center start={S(4, 0.6)} color={VIO} size={46} soft>odd n: f(n) = n + b</Pill>
      <Win from={S(5, 0.25)} to={S(6, 0.1)}>
        <Eq x={960} y={370} center tex={T`a\text{ even}\;\Rightarrow\;f(f(0))=f(a)=2a=2\;\Rightarrow\;a=1`} start={S(5, 0.25)} size={54} />
        <Label x={960} y={460} center start={S(5, 0.7)} size={60} color={RED} weight={900}>1 is not even!</Label>
      </Win>
      <Win from={S(6, 0.1)} to={S(7, 0)}>
        <Eq x={960} y={370} center tex={T`a\text{ odd}\;\Rightarrow\;f(f(0))=f(a)=a+b=2`} start={S(6, 0.1)} size={54} />
        <Pill x={960} y={480} center start={S(6, 0.6)} color={OK} size={50}>same count → 9</Pill>
      </Win>
      <Win from={S(7, 0.45)}>
        <div style={{ position: 'absolute', left: 260, top: 560, width: 1400, height: 130, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: OK, ...fadeUp(f, S(7, 0.45), 12) }}>
          Tip: see f(f(…))? Use f once more.
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const y = 520;
  const idx = [0, 2, 3, 4];
  const which = f < S(1, 0) ? 0 : f < S(3, 0) ? 2 : f < S(5, 0) ? 3 : 4;
  const hdr = (from: number, to: number, title: string, tex: string) => (
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: 120, top: 262, background: RED, color: '#fff', borderRadius: 24, padding: '4px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, from, 10) }}>{title}</div>
      <Eq x={560} y={250} tex={tex} start={from + 6} size={66} />
    </Win>
  );
  const l3 = S(2, 0);
  const odds = [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9];
  const all19: number[] = []; for (let v = -8; v <= 10; v++) all19.push(v);
  const all21: number[] = []; for (let v = -10; v <= 10; v++) all21.push(v);
  return (
    <>
      <div style={{ position: 'absolute', left: 290, top: 118, display: 'flex', gap: 22 }}>
        {['1', '9', '10', '19', '21'].map((v, i) => {
          const bad = i === which;
          return (
            <div key={i} style={{ background: bad ? RED : C.card, color: bad ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: i === 1 ? 0.5 : 1 }}>
              <span style={{ color: bad ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>{v}
            </div>
          );
        })}
      </div>
      <NLine y={y} above />
      {/* A */}
      {hdr(S(0, 0), S(1, 0), 'A · 1', T`f(n)=n+1\;\Rightarrow\;\text{only }${c}=1`)}
      <Dot v={1} y={y} start={S(0, 0.6)} end={S(1, 0)} r={20} />
      {/* C */}
      {hdr(S(1, 0), S(3, 0), 'C · 10', T`\text{10 odd numbers }(-9\ldots 9)`)}
      <Win from={S(1, 0.02)} to={S(3, 0)}>
        <Band lo={-10} hi={10} y={y - 140} h={44} color={GRN} start={S(1, 0.1)} label="hop c fits: −10 … 10" />
      </Win>
      {odds.map((v, k) => (
        <Dot key={v} v={v} y={y} start={S(1, 0.25 + k * 0.05)} end={S(3, 0)} r={16} color={v === -9 && f >= S(2, 0.3) ? RED : ORG} />
      ))}
      <Win from={S(2, 0.3)} to={S(3, 0)}>
        <Eq x={960} y={725} center tex={T`2-(-9)=11>10`} start={S(2, 0.4)} size={60} color={RED} />
        <Hop a={[X(1), y]} b={[X(12), y]} sign={1} color={VIO} start={S(2, 0.6)} bulge={95} trimA={8} trimB={8} w={9} />
        <Label x={X(6.5)} y={y + 118} center start={S(2, 0.8)} size={56} color={RED} weight={900}>too far!</Label>
      </Win>
      {/* D */}
      {hdr(S(3, 0), S(5, 0), 'D · 19', T`-8\ldots 10\;\to\;19\text{ numbers}`)}
      {all19.map((v, k) => (
        <Dot key={v} v={v} y={y} start={S(3, 0.3 + k * 0.025)} end={S(5, 0)} r={11} color={v % 2 === 0 && f >= S(4, 0.2) && v === 2 ? RED : ORG} />
      ))}
      <Win from={S(4, 0.15)} to={S(5, 0)}>
        <NumChip x={760} y={680} start={S(4, 0.2)} kind="top">0</NumChip>
        <NumChip x={1000} y={680} start={S(4, 0.35)} kind="top">2</NumChip>
        <NumChip x={1240} y={680} start={S(4, 0.5)} kind="red">4</NumChip>
        <Hop a={[760, 680]} b={[1000, 680]} sign={-1} color={GRN} start={S(4, 0.3)} bulge={50} trimA={62} trimB={62} />
        <Hop a={[1000, 680]} b={[1240, 680]} sign={-1} color={GRN} start={S(4, 0.45)} bulge={50} trimA={62} trimB={62} />
        <Eq x={960} y={750} center tex={T`f(f(0))=4\ne 2`} start={S(4, 0.6)} size={58} color={RED} />
        <Cross x={1440} y={780} start={S(4, 0.75)} r={34} />
      </Win>
      {/* E */}
      {hdr(S(5, 0), INF, 'E · 21', T`-10\ldots 10\;\to\;21\text{ numbers}`)}
      {all21.map((v, k) => (
        <Dot key={v} v={v} y={y} start={S(5, 0.35 + k * 0.02)} r={11} color={ORG} />
      ))}
    </>
  );
};

// ---------- variant ----------
const VarQ: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return (
    <RuleCard r1={R1V} r2={R2V} q={'How many such functions f are there?'} t={[S(0, 0.0), S(0, 0.1), S(1, 0.0), S(1, 0.55)]} tag={S(0, 0.6)} tagTxt="the sign flipped!" />
  );
};

const VX = (v: number) => 960 + 52 * v;
const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const l3 = S(2, 0), l4 = S(3, 0.0);
  const dim = 1 - 0.6 * ease(f, l4, 14);
  return (
    <>
      <Win to={l3}>
        <Hop a={[CX.z, TY]} b={[CX.c, BY]} sign={-1} color={GRN} start={S(0, 0.45)} label={T`+${c}`} labelStart={S(0, 0.7)} lx={45} ly={-15} />
        <Hop a={[CX.c, BY]} b={[CX.two, TY]} sign={1} color={VIO} start={S(0, 0.6)} label={T`+(-2-${c})`} labelStart={S(0, 0.85)} lx={25} ly={-5} bulge={70} />
        <NumChip x={CX.z} y={TY} start={S(0, 0.2)} kind="top">0</NumChip>
        <NumChip x={CX.c} y={BY} start={S(0, 0.4)} kind="c"><Fx s="c" color="#fff" /></NumChip>
        <NumChip x={CX.two} y={TY} start={S(0, 0.6)} kind="top">−2</NumChip>
        <Eq x={960} y={650} center tex={T`${c}\text{ even}\;\Rightarrow\;2${c}=-2\;\Rightarrow\;${c}=-1`} start={S(1, 0.15)} size={58} />
        <Label x={960} y={735} center start={S(1, 0.5)} size={58} color={RED} weight={900}>−1 is not even!</Label>
        <Eq x={1450} y={735} tex={T`${c}\text{ odd}`} start={S(1, 0.8)} size={58} />
      </Win>
      <Win from={l3}>
        <NLine y={470} labelOp={(v, ff) => (v % 2 === 0 && v >= -6 && v <= 4 ? 1 - ease(ff, l4, 12) : 1)} />
        <Eq x={520} y={95} center tex={T`|${c}|\le 6`} start={S(2, 0.3)} size={60} />
        <Eq x={1290} y={95} center tex={T`|{-2}-${c}|\le 6`} start={S(2, 0.6)} size={60} />
        <Band lo={-6} hi={6} y={392} color={GRN} start={S(2, 0.3)} label="hop c" o={dim} />
        <Band lo={-8} hi={4} y={338} color={VIO} start={S(2, 0.65)} label="hop −2 − c" o={dim} />
        <Eq x={960} y={180} center tex={T`|{-2}-${c}|\le 6\;\Leftrightarrow\;-8\le ${c}\le 4`} start={S(2, 0.75)} size={56} />
        {[-5, -3, -1, 1, 3].map((v, k) => (
          <Dot key={v} v={v} start={S(3, 0.15 + k * 0.12)} xOf={VX} label r={17} />
        ))}
        <div style={{ position: 'absolute', left: VX(-6) - 26, top: 326, width: VX(4) - VX(-6) + 52, height: 126, boxSizing: 'border-box', border: `6px solid ${C.ink}`, borderRadius: 18, opacity: ease(f, l4, 14) }} />
        <Badge x={1520} y={700} value="5" start={S(3, 1)} r={95} />
      </Win>
      <Chime start={S(3, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const card = (y: number, st: number, color: string, head: string, body: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 160, top: y, width: 1600, height: 200, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, st, 12) }}>
      <div style={{ fontSize: 44, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 62, fontWeight: 800, marginTop: 4, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>{body}</div>
    </div>
  );
  return (
    <>
      {card(150, S(0, 0.1), GRN, 'Rule with f(f(…)) → shift rule', <><Tex tex={T`f(f(n))=n+2`} size={62} /><span>→</span><Tex tex={T`f(n+2)=f(n)+2`} size={62} /></>)}
      {card(400, S(1, 0.1), VIO, 'Then', <><span style={{ color: GRN }}>even</span><span>/</span><span style={{ color: VIO }}>odd</span><span>hops, and every hop ≤ the limit</span></>)}
      <SignOff start={S(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-chain': Sol1Chain,
  'sol1-left': Sol1Left,
  'sol1-odd': Sol1Odd,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): f(f(n)) = n + 2 over a 0…4 line with a green hop 0 → "?" and a purple hop "?" → 2. No answer, no choices.
export const Thumb: React.FC = () => {
  const tx = (v: number) => 40 + 140 * v;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', <span key="u">It&apos;s <span style={{ color: RED }}>10</span>?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 620 }}>
        <div style={{ position: 'absolute', left: 0, top: 40, width: 660, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex={R1} size={74} /></div>
        <svg width={660} height={620} viewBox="0 0 660 620" style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={tx(0) - 24} y1={330} x2={tx(4) + 24} y2={330} stroke={C.muted} strokeWidth={9} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((v) => <line key={v} x1={tx(v)} y1={310} x2={tx(v)} y2={350} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />)}
          <path d={`M${tx(0)},${352} Q${tx(0)},${480} ${tx(1) - 66},${480}`} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" />
          <polygon points={`${tx(1) - 56},${480} ${tx(1) - 90},${460} ${tx(1) - 90},${500}`} fill={GRN} />
          <path d={`M${tx(1) + 66},${480} Q${tx(2)},${480} ${tx(2)},${360}`} fill="none" stroke={VIO} strokeWidth={16} strokeLinecap="round" />
          <polygon points={`${tx(2)},${352} ${tx(2) - 20},${388} ${tx(2) + 20},${388}`} fill={VIO} />
        </svg>
        {[0, 2, 4].map((v) => <div key={v} style={{ position: 'absolute', left: tx(v), top: 232, transform: 'translateX(-50%)', fontSize: 62, fontWeight: 900, color: C.muted }}>{v}</div>)}
        <div style={{ position: 'absolute', left: tx(1), top: 480, transform: 'translate(-50%, -50%)', background: '#fff', border: `8px solid ${C.muted}`, borderRadius: 999, padding: '0 38px', fontSize: 84, fontWeight: 900, color: C.ink }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
