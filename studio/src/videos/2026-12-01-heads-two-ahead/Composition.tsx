import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-heads-two-ahead';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` in line i (words.json, ~0.1 s accurate). */
const w = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let n = 0;
  for (const [t, fr] of (WORDS as unknown as Words)[`${s.id}:${i}`]) {
    if (t === word && n++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
void gc;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- coins ----------
const HG = '#0cc281';
const Coin: React.FC<{ x: number; y: number; r?: number; face: string; start?: number; end?: number; dim?: number; dimAt?: number; ring?: string }> = ({
  x, y, r = 44, face, start = 0, end = INF, dim = 1, dimAt = INF, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const bg = face === 'H' ? HG : face === 'T' ? VIO : face === '?' ? '#fff' : '#d5d9e4';
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: bg,
      border: ring ? `6px solid ${ring}` : face === '?' ? '5px dashed #b7bdcc' : 'none', color: face === '?' ? '#9aa3b5' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
      transform: `scale(${Math.min(1, p)})`, opacity: ease(f, start, 6) * dim * (f >= dimAt ? 0.35 : 1) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>
      {face === '?' ? '?' : face === '' ? '' : face}
    </div>
  );
};
const CoinRow: React.FC<{ x: number; y: number; faces: string; starts: number[]; r?: number; step?: number; dimAt?: number; end?: number; ring?: string }> = ({ x, y, faces, starts, r = 44, step = 100, dimAt = INF, end = INF, ring }) => (
  <>
    {[...faces].map((c, i) => <Coin key={i} x={x + i * step} y={y} r={r} face={c} start={starts[i]} dimAt={dimAt} end={end} ring={ring} />)}
  </>
);

// ---------- the 16 orders ----------
const ORD = ['HHHH', 'HHHT', 'HHTH', 'HHTT', 'HTHH', 'HTHT', 'HTTH', 'HTTT', 'THHH', 'THHT', 'THTH', 'THTT', 'TTHH', 'TTHT', 'TTTH', 'TTTT'];
const HH4 = ['HHHH', 'HHHT', 'HHTH', 'HHTT'];
type GK = 'green' | 'amber' | 'outV' | 'outG' | 'red' | 'ping';
type GM = { o: string[]; s: number; e?: number; k: GK };
const GX = 80, GY = 205, GW = 205, GH = 130;
const Grid: React.FC<{ start?: number; end?: number; marks?: GM[] }> = ({ start = 0, end = INF, marks = [] }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {ORD.map((o, i) => {
        let bg = '#fff', bd = '#d5d9e4', bw = 4, pulse = 0;
        for (const m of marks) {
          if (!m.o.includes(o) || f < m.s || f >= (m.e ?? INF)) continue;
          pulse = Math.max(pulse, Math.sin(Math.PI * Math.min(1, (f - m.s) / 16)));
          if (m.k === 'green') { bg = 'rgba(33,196,93,0.28)'; bd = OK; bw = 5; }
          else if (m.k === 'amber') { bg = 'rgba(245,159,10,0.30)'; bd = AMB; bw = 6; }
          else if (m.k === 'outV') { bd = VIO; bw = 7; }
          else if (m.k === 'outG') { bd = OK; bw = 7; }
          else if (m.k === 'red') { bg = 'rgba(239,67,67,0.14)'; bd = RED; bw = 7; }
        }
        return (
          <div key={o} style={{ position: 'absolute', left: GX + (i % 4) * GW, top: GY + Math.floor(i / 4) * GH, width: GW - 12, height: GH - 14, boxSizing: 'border-box', background: bg, border: `${bw}px solid ${bd}`, borderRadius: 22,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.1 * pulse})`, fontSize: 48, fontWeight: 900, letterSpacing: 5 }}>
            {[...o].map((c, j) => <span key={j} style={{ color: c === 'H' ? '#0aa56f' : VIO }}>{c}</span>)}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the lead chart ----------
type CP = { seq: string; starts: number[]; color: string; w?: number; op?: number; from?: number; end?: number; dots?: [number, number, string][] };
const CX0 = 1100, CU = 62, CCY = 485;
const PX = (k: number, n = 4) => CX0 + (n === 4 ? 160 : 110) * k;
const PY = (l: number) => CCY - CU * l;
const Chart: React.FC<{ n?: number; x0?: number; step?: number; cy?: number; unit?: number; start?: number; end?: number; plus2?: number; tabs?: [number, number][]; odd?: [number[], number]; paths?: CP[]; lead?: boolean }> = ({
  n = 4, x0 = CX0, step = n === 4 ? 160 : 110, cy = CCY, unit = CU, start = 0, end = INF, plus2 = INF, tabs = [], odd, paths = [], lead = true,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const X = (k: number) => x0 + step * k;
  const Y = (l: number) => cy - unit * l;
  const xr = X(n) + 20;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {odd && odd[0].map((k) => (
        <g key={k} opacity={ease(f, odd[1], 12)}>
          <rect x={X(k) - 45} y={Y(4)} width={90} height={unit * 8} rx={14} fill="rgba(138,145,160,0.22)" />
          <text x={X(k)} y={Y(-4) - 14} textAnchor="middle" fontSize={48} fontWeight={800} fill={MET}>odd</text>
        </g>
      ))}
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((l) => <line key={l} x1={X(0) - 20} x2={xr} y1={Y(l)} y2={Y(l)} stroke={l === 0 ? '#8d9ab3' : '#e3e6ee'} strokeWidth={l === 0 ? 4 : 2} />)}
      {Array.from({ length: n + 1 }, (_, k) => <line key={k} x1={X(k)} x2={X(k)} y1={Y(4)} y2={Y(-4)} stroke="#eef0f6" strokeWidth={2} />)}
      {Array.from({ length: n + 1 }, (_, k) => <text key={k} x={X(k)} y={Y(-4) + 58} textAnchor="middle" fontSize={48} fontWeight={800} fill={MET}>{k}</text>)}
      <text x={X(0) - 55} y={Y(-4) + 58} textAnchor="end" fontSize={48} fontWeight={800} fill={MET}>flip</text>
      {[-4, -2, 0, 2, 4].map((l) => <text key={l} x={X(0) - 32} y={Y(l) + 17} textAnchor="end" fontSize={48} fontWeight={800} fill={MET}>{l < 0 ? `−${-l}` : l}</text>)}
      {lead && <text transform={`translate(${X(0) - 120} ${cy}) rotate(-90)`} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink}>lead</text>}
      <g opacity={ease(f, plus2, 12)}>
        <line x1={X(0)} x2={X(n)} y1={Y(2)} y2={Y(2)} stroke={OK} strokeWidth={6} strokeDasharray="16 12" />
        <text x={X(n) + 16} y={Y(2) + 17} fontSize={48} fontWeight={900} fill={OK}>+2</text>
      </g>
      {tabs.map(([k, s]) => <circle key={k} cx={X(k)} cy={Y(2)} r={16 * Math.min(1, pop(f, s))} fill={OK} opacity={f >= s ? 1 : 0} />)}
      {paths.map((p, pi) => {
        const pts: [number, number][] = [[X(0), Y(0)]];
        let l = 0;
        for (const c of p.seq) { l += c === 'H' ? 1 : -1; pts.push([X(pts.length), Y(l)]); }
        const from = p.from ?? 0;
        const o = (p.op ?? 1) * (1 - ease(f, (p.end ?? INF) - 7, 7));
        return (
          <g key={pi} opacity={o}>
            {f >= p.starts[from] && <circle cx={pts[from][0]} cy={pts[from][1]} r={11} fill={p.color} />}
            {p.seq.split('').map((_, k) => {
              if (k < from) return null;
              const pr = Math.max(0, Math.min(1, (f - p.starts[k]) / 10));
              if (pr <= 0) return null;
              const a = pts[k], b = pts[k + 1];
              return (
                <g key={k}>
                  <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * pr} y2={a[1] + (b[1] - a[1]) * pr} stroke={p.color} strokeWidth={p.w ?? 9} strokeLinecap="round" />
                  {pr >= 1 && <circle cx={b[0]} cy={b[1]} r={11} fill={p.color} />}
                </g>
              );
            })}
            {(p.dots ?? []).map(([k, s, col]) => f >= s && <circle key={k} cx={pts[k][0]} cy={pts[k][1]} r={22 * Math.min(1.15, pop(f, s))} fill={col} stroke="#fff" strokeWidth={4} />)}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card, choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Kira flips a {mk(m[0], 'fair coin 4 times')} and {mk(m[1], 'keeps count of the heads and tails so far')}. What is the probability that {mk(m[2], 'at some moment')} she has {mk(m[3], '2 more heads than tails')}?
    </div>
  );
};
const CHO = [T`\dfrac{1}{16}`, T`\dfrac{1}{4}`, T`\dfrac{5}{16}`, T`\dfrac{3}{8}`, T`\dfrac{1}{2}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; gap?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, gap = 22, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHO.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', display: 'flex', alignItems: 'center', gap: 10, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};
const Slots: React.FC<{ x: number; y: number; n: number; r: number; step: number; start?: number }> = ({ x, y, n, r, step, start = -10 }) => (
  <>{Array.from({ length: n }, (_, i) => <Coin key={i} x={x + i * step} y={y} r={r} face="" start={start + i * 2} />)}</>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tie = w(scene, 0, 'tied'), win = w(scene, 0, 'win');
  const sc = f >= tie ? 2 : 0;
  const pill = (bg: string, t: string) => (
    <div style={{ background: bg, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 96, fontWeight: 900, transform: `scale(${f >= tie ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - tie) / 16)) : 1})` }}>{t}</div>
  );
  return (
    <>
      <Slots x={335} y={470} n={4} r={62} step={150} />
      <div style={{ position: 'absolute', left: 1000, top: 410, display: 'flex', alignItems: 'center', gap: 28, ...fadeUp(f, 0, 10) }}>
        {pill(HG, `H ${sc}`)}
        <span style={{ fontSize: 96, fontWeight: 900, color: MET }}>–</span>
        {pill(VIO, `T ${sc}`)}
      </div>
      <Chip x={1450} y={560} center start={tie} color={AMB} size={56}>tie</Chip>
      <Chip x={1090} y={290} center start={win} color={AMB} soft size={56}>★ win?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const L = (a: number, b: number) => a + (b - a) * k;
  const pulses = [w(scene, 3, 'one'), w(scene, 3, 'one', 1), w(scene, 3, 'five'), w(scene, 3, 'three'), w(scene, 3, 'one', 2)];
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Coin key={i} x={L(335 + 150 * i, 130 + 90 * i)} y={L(470, 215)} r={L(62, 36)} face="" start={-10} />)}
      <QCard y={290} w={1800} sz={52} m={[w(scene, 1, 'fair'), w(scene, 1, 'keeps'), w(scene, 2, 'at'), w(scene, 2, 'two')]} />
      <ChoiceRow x={80} y={600} size={56} pulses={pulses} start={4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = w(scene, 0, 'any');
  const tabs = [t0, t0 + 10, t0 + 20, w(scene, 0, 'four')];
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={400} size={48} />
      <Label x={80} y={600} center={false} size={52} start={w(scene, 0, 'at')}>at some moment = after flip</Label>
      {tabs.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 800 + i * 92, top: 593, width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1, pop(f, t))})`, opacity: f >= t ? 1 : 0 }}>{i + 1}</div>
      ))}
      <Label x={1190} y={602} center={false} size={48} color={C.muted} start={w(scene, 0, 'not')}>(not just the end)</Label>
      <EqSplit x={80} y={720} size={62} parts={[[W('Goal: orders where heads gets'), w(scene, 1, 'orders')], [W('2 ahead,'), w(scene, 1, 'two')], [W('even once'), w(scene, 1, 'even')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={500} size={48} />
    <Slots x={110} y={700} n={4} r={44} step={110} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Setup: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3);
  return (
    <>
      <EqSplit x={80} y={135} size={60} parts={[[T`2 \times 2 \times 2 \times 2 =`, w(scene, 0, 'two')], [T`16`, w(scene, 0, 'sixteen')]]} lastColor={GRN} />
      <Eq x={700} y={140} start={w(scene, 0, 'fourth')} tex={T`2^{4}`} size={60} color={VIO} />
      <Grid start={w(scene, 0, 'sixteen')} />
      <Chip x={80} y={745} start={w(scene, 1, 'equally')} color={GRN} soft size={48}>equally likely</Chip>
      <EqSplit x={1000} y={118} size={56} parts={[[T`\text{lead} =`, w(scene, 1, 'lead')], [T`\text{heads}`, w(scene, 1, 'heads')], [T`- \text{tails}`, w(scene, 1, 'minus')]]} />
      <Chart start={w(scene, 1, 'track')} plus2={w(scene, 3, 'two')} tabs={[[2, w(scene, 3, 'two', 1)], [4, w(scene, 3, 'four')]]} odd={[[1, 3], w(scene, 3, 'odd')]}
        paths={[{ seq: 'HT', starts: [w(scene, 2, 'head'), w(scene, 2, 'tail')], color: GRN, end: L4 }]} />
      <Label x={1190} y={365} start={w(scene, 2, 'one')} end={L4} color={GRN} size={56} weight={900}>+1</Label>
      <Label x={1350} y={490} start={w(scene, 2, 'one', 1)} end={L4} color={VIO} size={56} weight={900}>−1</Label>
    </>
  );
};

const Flip2: SceneComponent = ({ scene }) => {
  const h2 = w(scene, 0, 'heads', 1);
  const s3 = w(scene, 0, 'last'), s4 = w(scene, 0, 'be');
  return (
    <>
      <Chart plus2={0} tabs={[[2, 0], [4, 0]]}
        paths={[
          ...['HHHH', 'HHHT', 'HHTH', 'HHTT'].map((seq, i) => ({ seq, starts: [0, 0, s3 + (i >> 1) * 3, s4 + (i & 1) * 3], color: MET, op: 0.5, w: 6, from: 2 })),
          { seq: 'HH', starts: [w(scene, 0, 'heads'), h2], color: GRN, dots: [[2, h2 + 10, OK]] as [number, number, string][] },
        ]} />
      <Grid marks={[{ o: HH4, s: w(scene, 1, 'heads', 1), k: 'green' }]} />
      <EqSplit x={80} y={135} size={60} parts={[[T`2 \times 2 =`, w(scene, 1, 'two')], [T`4`, w(scene, 1, 'four')]]} lastColor={GRN} />
      <Chip x={80} y={745} start={w(scene, 1, 'heads', 1)} color={GRN} size={48}>first at flip 2</Chip>
    </>
  );
};

const Flip4: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const pos = ['first', 'second', 'third', 'fourth'];
  const hS = [w(scene, 3, 'heads', 0), w(scene, 3, 'tails', 0), w(scene, 3, 'heads', 1), w(scene, 3, 'heads', 2)];
  const tS = [w(scene, 3, 'tails', 1), w(scene, 3, 'heads', 3), w(scene, 3, 'heads', 4), w(scene, 3, 'heads', 5)];
  return (
    <>
      <Grid marks={[
        { o: HH4, s: 0, k: 'green' },
        { o: HH4, s: w(scene, 2, 'heads', 1), e: w(scene, 2, 'heads', 1) + 16, k: 'ping' },
        { o: ['HTHH'], s: hS[3] + 10, k: 'green' },
        { o: ['THHH'], s: tS[3] + 8, k: 'green' },
      ]} />
      {/* L1 */}
      <Win from={0} to={L2}>
        <Chip x={1000} y={170} start={w(scene, 0, 'four')} color={GRN} soft size={56}>first at flip 4</Chip>
        {[0, 1, 2, 3].map((i) => <Coin key={i} x={1100 + i * 100} y={380} face={i < 3 ? 'H' : 'T'} start={[w(scene, 0, 'heads'), w(scene, 0, 'heads', 0, 8), w(scene, 0, 'heads', 0, 16), w(scene, 0, 'tail')][i]} />)}
        <Label x={1250} y={460} start={w(scene, 0, 'three')} size={56} color={HG} weight={900}>3 heads</Label>
        <Label x={1250} y={540} start={w(scene, 0, 'one')} size={56} color={VIO} weight={900}>1 tail</Label>
      </Win>
      {/* L2-L3 */}
      <Win from={L2} to={L4}>
        {pos.map((p, i) => (
          <CoinRow key={i} x={1060} y={290 + i * 110} faces={'HHHH'.split('').map((c, j) => (j === i ? 'T' : c)).join('')} starts={[0, 1, 2, 3].map(() => w(scene, 1, p))} dimAt={i >= 2 ? w(scene, 2, 'we') : INF} />
        ))}
        <Chip x={1650} y={380} center start={w(scene, 1, 'four')} color={VIO} size={56}>4 orders</Chip>
        <Chip x={1430} y={500} start={w(scene, 2, 'we')} color={MET} soft size={48}><span style={{ lineHeight: 1.1, textAlign: 'center' }}>↖ already<br />counted</span></Chip>
      </Win>
      {/* L4 */}
      <Chart start={L4} plus2={0} tabs={[[4, 0]]} paths={[
        { seq: 'HTHH', starts: hS, color: GRN, dots: [[4, hS[3] + 10, OK]] as [number, number, string][] },
        { seq: 'THHH', starts: tS, color: VIO, dots: [[4, tS[3] + 10, OK]] as [number, number, string][] },
      ]} />
      <Chip x={1000} y={125} start={L4 + 4} color={GRN} soft size={48}>first at flip 4</Chip>
      <Chip x={1440} y={125} start={w(scene, 3, 'two')} color={GRN} size={48}>2 new orders</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Grid marks={[{ o: [...HH4, 'HTHH', 'THHH'], s: 0, k: 'green' }]} />
      <ChoiceRow x={900} y={140} size={48} gap={12} greenAt={w(scene, 1, 'three')} start={0} />
      <EqSplit x={1000} y={300} size={72} parts={[[T`4 + 2 =`, w(scene, 0, 'four')], [T`6`, w(scene, 0, 'six')]]} lastColor={GRN} />
      <EqSplit x={1000} y={450} size={72} parts={[[T`\dfrac{6}{16}`, w(scene, 0, 'six', 1)], [T`= \dfrac{3}{8}`, L2 + 4]]} lastColor={OK} />
      <Confetti x={1560} y={170} start={w(scene, 1, 'three')} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the tree ----------
const Node: React.FC<{ cx: number; cy: number; l1: string; l2: string; start: number; color?: string; bg?: string }> = ({ cx, cy, l1, l2, start, color = VIO, bg = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 155, top: cy - 66, width: 310, height: 132, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.2, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <div style={{ fontWeight: 900, color }}>{l1}</div>
      <div>{l2}</div>
    </div>
  );
};
const Edge: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color?: string; dash?: boolean; end?: number; arrow?: boolean }> = ({ x1, y1, x2, y2, start, color = MET, dash = false, end = INF, arrow = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={dash ? '18 14' : undefined} />
      {arrow && p >= 1 && <polygon points={`${x2},${y2} ${x2 - 28 * Math.cos(ang - 0.45)},${y2 - 28 * Math.sin(ang - 0.45)} ${x2 - 28 * Math.cos(ang + 0.45)},${y2 - 28 * Math.sin(ang + 0.45)}`} fill={color} />}
    </svg>
  );
};
const EL: React.FC<{ x: number; y: number; tex: string; start: number; color?: string }> = ({ x, y, tex, start, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.min(1.1, pop(f, start))})`, background: C.bg, padding: '0 12px', borderRadius: 16, whiteSpace: 'nowrap', opacity: ease(f, start, 6) }}>
      <Tex tex={tex} size={56} color={color} />
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4), L8 = at(scene, 7);
  const RX = 380, NX = 830, N2 = 1480;
  const end7 = lineEnd(scene, 6);
  return (
    <>
      <Win from={0} to={L8 + 6}>
        <Node cx={230} cy={470} l1="start" l2="lead 0" start={w(scene, 0, 'tree')} />
        {/* L1 */}
        <Edge x1={RX} y1={450} x2={NX - 155} y2={250} start={w(scene, 0, 'heads', 0)} />
        <EL x={600} y={305} tex={T`\dfrac{1}{4}`} start={w(scene, 0, 'one')} />
        <Node cx={NX} cy={230} l1="HH" l2="lead +2 ✓" start={w(scene, 0, 'four')} color={OK} bg="rgba(33,196,93,0.16)" />
        {/* L2 */}
        <Edge x1={RX} y1={490} x2={NX - 155} y2={690} start={w(scene, 1, 'tails', 0)} />
        <EL x={560} y={625} tex={T`\dfrac{1}{4}`} start={w(scene, 1, 'one')} />
        <Node cx={NX} cy={710} l1="TT" l2="lead −2" start={w(scene, 1, 'behind')} />
        {/* L3 */}
        <Edge x1={990} y1={650} x2={1270} y2={520} start={w(scene, 2, 'climb')} end={L5} color={AMB} dash arrow />
        <Label x={1000} y={665} center={false} size={48} color={AMB} start={w(scene, 2, 'ahead')} end={L5}>needs +4 in 2 flips</Label>
        <Label x={650} y={655} size={80} color={RED} weight={900} start={w(scene, 2, 'never')}>✗</Label>
        <Chip x={1000} y={735} start={w(scene, 2, 'never')} end={L5} color={RED} soft size={48}>never wins</Chip>
        {/* L4 */}
        <Edge x1={RX} y1={470} x2={NX - 155} y2={470} start={w(scene, 3, 'heads')} />
        <EL x={530} y={470} tex={T`\dfrac{1}{2}`} start={w(scene, 3, 'one')} />
        <Node cx={NX} cy={470} l1="HT or TH" l2="lead 0" start={w(scene, 3, 'lead')} />
        {/* L5 */}
        <Edge x1={NX + 155} y1={470} x2={N2 - 155} y2={470} start={w(scene, 4, 'heads')} />
        <EL x={1240} y={470} tex={T`\dfrac{1}{4}`} start={w(scene, 4, 'one')} />
        <Node cx={N2} cy={470} l1="HH" l2="lead +2 ✓" start={w(scene, 4, 'four')} color={OK} bg="rgba(33,196,93,0.16)" />
        <EqSplit x={1010} y={580} size={64} parts={[[T`\dfrac{1}{2}`, w(scene, 4, 'one', 1)], [T`\times`, w(scene, 4, 'times')], [T`\dfrac{1}{4}`, w(scene, 4, 'one', 2)], [T`=`, w(scene, 4, 'is')], [T`\dfrac{1}{8}`, w(scene, 4, 'one', 3)]]} />
        {/* L6-L7 */}
        <EqSplit x={1010} y={118} size={64} parts={[[T`\dfrac{1}{4}`, w(scene, 5, 'one')], [T`= \dfrac{2}{8}`, w(scene, 5, 'two')]]} />
        <EqSplit x={1380} y={118} size={64} lastColor={OK} parts={[[T`\dfrac{2}{8} +`, w(scene, 5, 'and')], [T`\dfrac{1}{8}`, w(scene, 5, 'one', 1)], [T`= \dfrac{3}{8}`, at(scene, 6)]]} />
        <Chime start={end7} />
      </Win>
      <Chip x={960} y={330} center start={at(scene, 7)} color={VIO} size={64}>When to use it</Chip>
      <Label x={960} y={450} start={w(scene, 7, 'with')} size={56} weight={800} w={1500}>
        <div style={{ textAlign: 'center' }}>many flips: follow the lead,<br />don’t list every order</div>
      </Label>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; tex: string }> = ({ letter, tex }) => (
  <div style={{ position: 'absolute', left: 1010, top: 170, display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, color: RED }}>
    <span>Choice {letter}: {tex}</span>
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 4), L4 = at(scene, 6);
  const rowStarts = (i: number, ws: [string, number][]) => ws.map(([t, n]) => w(scene, i, t, n));
  const cardsBorder = (from: number, to: number) => <Card x={980} y={150} w={880} h={650} start={from} end={to} color={RED} />;
  return (
    <>
      <Grid marks={[
        { o: HH4, s: w(scene, 0, 'heads'), e: L2, k: 'green' },
        { o: ['HTHH'], s: w(scene, 1, 'heads', 2), e: L2, k: 'amber' },
        { o: ['THHH'], s: w(scene, 1, 'heads', 5), e: L2, k: 'amber' },
        { o: ['HHHH', 'HHHT', 'HHTH', 'HTHH', 'THHH'], s: w(scene, 2, 'three'), e: L3, k: 'outV' },
        { o: ['HHTT'], s: w(scene, 3, 'tails', 1), e: L3, k: 'amber' },
        { o: HH4, s: w(scene, 4, 'heads', 0), e: L4, k: 'outG' },
        { o: ['HHHT', 'HHTH', 'HTHH', 'THHH'], s: w(scene, 4, 'three'), e: L4, k: 'outV' },
        { o: ['HHHT', 'HHTH'], s: w(scene, 5, 'twice'), e: L4, k: 'red' },
        { o: ['HHHH'], s: w(scene, 6, 'four'), k: 'green' },
      ]} />
      {/* B */}
      <Win from={0} to={L2}>
        {cardsBorder(0, INF)}
        <TrapHead letter="B" tex="1/4" />
        <EqSplit x={1010} y={290} size={64} parts={[[T`\dfrac{4}{16} =`, w(scene, 0, 'heads')], [T`\dfrac{1}{4}`, w(scene, 0, 'first')]]} />
        <CoinRow x={1060} y={520} faces="HTHH" starts={rowStarts(1, [['heads', 0], ['tails', 0], ['heads', 1], ['heads', 2]])} />
        <CoinRow x={1060} y={630} faces="THHH" starts={rowStarts(1, [['tails', 1], ['heads', 3], ['heads', 4], ['heads', 5]])} />
        <Chip x={1500} y={545} start={w(scene, 1, 'heads', 5)} color={AMB} size={48}>missed</Chip>
      </Win>
      {/* C */}
      <Win from={L2} to={L3}>
        {cardsBorder(0, INF)}
        <TrapHead letter="C" tex="5/16" />
        <EqSplit x={1010} y={290} size={64} parts={[[W('3 heads'), w(scene, 2, 'three')], [W('or 4 heads'), w(scene, 2, 'four')]]} />
        <Chart n={4} x0={1450} step={78} cy={540} unit={44} lead={false} start={w(scene, 3, 'heads', 0)} plus2={w(scene, 3, 'two')}
          paths={[{ seq: 'HHTT', starts: rowStarts(3, [['heads', 0], ['heads', 1], ['tails', 0], ['tails', 1]]), color: AMB, dots: [[2, w(scene, 3, 'two'), OK]] as [number, number, string][] }]} />
        <Chip x={1010} y={440} start={w(scene, 3, 'tied')} color={AMB} soft size={48}>ends tied</Chip>
        <EqSplit x={1010} y={520} size={64} parts={[[T`5 + 1 =`, w(scene, 3, 'missing')], [T`6`, w(scene, 3, 'sixth')]]} lastColor={OK} />
        <Chip x={1010} y={640} start={w(scene, 3, 'missing')} color={RED} soft size={48}>missing 6th</Chip>
      </Win>
      {/* E */}
      <Win from={L3} to={L4}>
        {cardsBorder(0, INF)}
        <TrapHead letter="E" tex="1/2" />
        <Win from={0} to={at(scene, 5)}>
          <Chip x={1010} y={270} start={w(scene, 4, 'four')} color={GRN} soft size={48}>start HH: 4</Chip>
          <Chip x={1010} y={350} start={w(scene, 4, 'with')} color={VIO} soft size={48}>3 heads: 4</Chip>
        </Win>
        <EqSplit x={1010} y={425} size={64} parts={[[T`4 + 4 =`, w(scene, 4, 'three')], [T`8`, w(scene, 4, 'heads', 2)]]} />
        <EqSplit x={1010} y={515} size={64} parts={[[T`\dfrac{8}{16} = \dfrac{1}{2}`, lineEnd(scene, 4) - 6]]} />
        <Strike x={1005} y={585} w={260} start={w(scene, 5, 'is')} />
        <Win from={at(scene, 5)} to={INF}>
          <CoinRow x={1060} y={285} faces="HHHT" starts={rowStarts(5, [['heads', 0], ['heads', 1], ['heads', 2], ['tails', 0]])} ring={RED} />
          <CoinRow x={1060} y={375} faces="HHTH" starts={rowStarts(5, [['heads', 3], ['heads', 4], ['tails', 1], ['heads', 5]])} ring={RED} />
          <Chip x={1500} y={305} start={w(scene, 5, 'twice')} color={RED} size={48}>twice</Chip>
          <EqSplit x={1010} y={680} size={64} parts={[[T`8 - 2 =`, w(scene, 5, 'eight')], [T`6`, w(scene, 5, 'six')]]} lastColor={OK} />
        </Win>
      </Win>
      {/* A */}
      <Win from={L4} to={INF}>
        {cardsBorder(0, INF)}
        <TrapHead letter="A" tex="1/16" />
        <CoinRow x={1060} y={300} faces="HHHH" starts={[0, 6, 12, 18].map((o) => w(scene, 6, 'four') + o)} />
        <Label x={1010} y={365} center={false} size={48} start={w(scene, 6, 'row')}>4 heads in a row</Label>
        <EqSplit x={1010} y={455} size={64} parts={[[T`\dfrac{1}{16}`, w(scene, 6, 'sixteen')]]} />
        <Chip x={1010} y={640} start={w(scene, 6, 'too')} color={RED} soft size={48}>too strict: HH already counts</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ t: number[] }> = ({ t }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 175, width: 880, height: 420, borderRadius: 28, background: C.card, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    <EqSplit x={100} y={195} size={62} parts={[[W('Kira flips a fair coin'), t[0]]]} />
    <EqSplit x={100} y={265} size={62} parts={[[W('6 times.'), t[1]]]} />
    <EqSplit x={100} y={355} size={62} parts={[[W('Probability that at some'), t[2]]]} />
    <EqSplit x={100} y={425} size={62} parts={[[W('moment she has'), t[2] + 2], [W('2 more'), t[3]]]} />
    <EqSplit x={100} y={495} size={62} parts={[[W('heads than tails?'), t[4]]]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarCard t={[w(scene, 0, 'kira'), w(scene, 0, 'six'), w(scene, 1, 'probability'), w(scene, 1, 'two'), w(scene, 1, 'heads')]} />
    <Slots x={110} y={690} n={6} r={44} step={100} start={w(scene, 0, 'six')} />
    <Chart n={6} start={w(scene, 0, 'six')} plus2={w(scene, 1, 'two')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarCard t={[0, 0, 0, 0, 0]} />
    <Slots x={110} y={690} n={6} r={44} step={100} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L7 = at(scene, 6);
  const CXs = [330, 960, 1590];
  const rx = (c: number) => c - 220;
  const hd = (c: number, text: string, s: number) => <Chip x={c} y={160} center start={s} color={VIO} soft size={48}>{text}</Chip>;
  const q = (i: number, word: string, nth = 0) => w(scene, i, word, nth);
  const list = [['HHTT', 'HTHT', 'HTTH'], ['THHT', 'THTH', 'TTHH']];
  const strikeAt = w(scene, 4, 'was');
  return (
    <>
      <Win from={0} to={L7}>
        {/* col 1 */}
        {hd(CXs[0], 'first at flip 2', q(0, 'flip', 0))}
        <CoinRow x={rx(CXs[0])} y={290} faces="HH????" step={88} r={40} starts={[q(0, 'heads', 0), q(0, 'heads', 1), ...[0, 1, 2, 3].map((k) => q(0, 'any') + k * 8)]} />
        <EqSplit x={CXs[0]} y={380} center size={64} parts={[[T`2^{4} =`, q(0, 'four')], [T`16`, q(0, 'sixteen')]]} lastColor={OK} />
        <Chip x={CXs[0]} y={500} center start={q(0, 'orders')} color={OK} size={48}>16 orders</Chip>
        {/* col 2 */}
        {hd(CXs[1], 'first at flip 4', q(1, 'four'))}
        <CoinRow x={rx(CXs[1])} y={290} faces="HTHH??" step={88} r={40} starts={[q(1, 'heads', 0), q(1, 'tails', 0), q(1, 'heads', 1), q(1, 'heads', 2), q(1, 'heads', 2) + 14, q(1, 'heads', 2) + 22]} />
        <CoinRow x={rx(CXs[1])} y={390} faces="THHH??" step={88} r={40} starts={[q(1, 'tails', 1), q(1, 'heads', 3), q(1, 'heads', 4), q(1, 'heads', 5), q(1, 'heads', 5) + 12, q(1, 'heads', 5) + 20]} />
        <EqSplit x={CXs[1]} y={470} center size={64} parts={[[T`2 \times {}`, q(2, 'each')], [T`4 =`, q(2, 'four')], [T`8`, q(2, 'eight')]]} lastColor={OK} />
        <Chip x={CXs[1]} y={590} center start={q(2, 'orders')} color={OK} size={48}>8 orders</Chip>
        {/* col 3 */}
        {hd(CXs[2], 'first at flip 6', q(3, 'six'))}
        <Win from={0} to={L5}>
          <CoinRow x={rx(CXs[2])} y={290} faces="????HH" step={88} r={40} starts={[q(3, 'four'), q(3, 'four') + 8, q(3, 'four') + 16, q(3, 'four') + 24, q(3, 'heads', 0), q(3, 'heads', 1)]} />
          <Label x={CXs[2]} y={370} start={q(3, 'four')} size={48} w={600}>first 4 flips tied,</Label>
          <Label x={CXs[2]} y={435} start={q(3, 'never')} size={48} w={600}>never 2 ahead</Label>
        </Win>
        <Win from={L5} to={INF}>
          <Label x={CXs[2]} y={335} start={0} size={48} color={OK} w={600}>then H H</Label>
          {list.map((col, ci) => col.map((o, ri) => (
            <Ord key={o} x={1340 + ci * 270} y={405 + ri * 62} o={o} at={q(4, 'six') + (ci * 3 + ri) * 5} redAt={o === 'HHTT' ? strikeAt : INF} />
          )))}
          <Strike x={1335} y={430} w={170} start={strikeAt} />
          <Label x={CXs[2]} y={605} start={strikeAt} size={48} color={RED} w={600}>HHTT: 2 ahead at flip 2</Label>
          <EqSplit x={CXs[2]} y={690} center size={64} parts={[[T`6 - 1 =`, q(4, 'leaves')], [T`5`, q(4, 'five')]]} lastColor={OK} />
        </Win>
        {/* totals */}
        <Win from={at(scene, 5)} to={INF}>
          <EqSplit x={200} y={640} size={60} lastColor={OK} parts={[[T`16`, q(5, 'sixteen')], [T`{} + 8`, q(5, 'eight')], [T`{} + 5`, q(5, 'five')], [T`{} = 29`, q(5, 'twenty-nine')]]} />
          <EqSplit x={200} y={730} size={60} parts={[[T`2^{6} =`, q(5, 'sixth')], [T`64`, q(5, 'sixty-four')]]} />
        </Win>
      </Win>
      <Win from={L7} to={INF}>
        <div style={{ position: 'absolute', left: 960 - 350, top: 200, width: 700, height: 500, borderRadius: 48, background: OK, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          <Tex tex={T`\dfrac{29}{64}`} size={150} color="#fff" />
        </div>
        <Confetti x={960} y={450} start={L7 + 4} seed={7} />
      </Win>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};
const Ord: React.FC<{ x: number; y: number; o: string; at: number; redAt: number }> = ({ x, y, o, at: a, redAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 48, fontWeight: 900, letterSpacing: 5, opacity: ease(f, a, 8), transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)` }}>
      {[...o].map((c, j) => <span key={j} style={{ color: f >= redAt ? RED : c === 'H' ? '#0aa56f' : VIO }}>{c}</span>)}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const box = (y: number, color: string, start: number, children: React.ReactNode) => <RBox y={y} color={color} start={start}>{children}</RBox>;
  const t = [w(scene, 0, 'sort'), w(scene, 0, 'first') + 6, w(scene, 0, 'lead'), w(scene, 0, 'reaches')];
  return (
    <>
      {box(180, GRN, w(scene, 0, 'sort'), <>Sort the orders by the FIRST moment the lead reaches 2.</>)}
      {box(520, VIO, w(scene, 1, 'each'), <>Each order counted once, none missed.</>)}
      <Chart plus2={w(scene, 0, 'reaches')} paths={[{ seq: 'HTHH', starts: t, color: GRN, dots: [[4, w(scene, 0, 'two') + 4, OK]] as [number, number, string][] }]} />
      <SignOff start={at(scene, 2, 0.1)} text="Track the lead, flip by flip. Enjoy the ride!" />
    </>
  );
};
const RBox: React.FC<{ y: number; color: string; start: number; children: React.ReactNode }> = ({ y, color, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: 800, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 36px', fontSize: 56, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start, 12) }}>{children}</div>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-setup': Setup,
  'sol1-flip2': Flip2,
  'sol1-flip4': Flip4,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the lead chart with a zigzag that never touches +2. No answer, no choices.
export const Thumb: React.FC = () => {
  const X = (k: number) => 70 + k * 130;
  const Y = (l: number) => 215 - 62 * l;
  const pts = [0, 1, 0, 1, 0].map((l, k) => [X(k), Y(l)]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Pull', <span key="u" style={{ color: RED }}>Ahead?</span>]}>
      <svg width={640} height={600} viewBox="0 0 640 600">
        {[-2, -1, 0, 1, 2, 3].map((l) => <line key={l} x1={50} x2={600} y1={Y(l)} y2={Y(l)} stroke={l === 0 ? '#8d9ab3' : '#e3e6ee'} strokeWidth={l === 0 ? 5 : 3} />)}
        <line x1={50} x2={525} y1={Y(2)} y2={Y(2)} stroke={OK} strokeWidth={9} strokeDasharray="22 14" />
        <text x={540} y={Y(2) + 20} fontSize={60} fontWeight={900} fill={OK}>+2</text>
        <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={14} strokeLinejoin="round" strokeLinecap="round" />
        {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={VIO} />)}
        {['H', 'T', 'H', 'T'].map((c, i) => (
          <g key={i}>
            <circle cx={115 + i * 140} cy={470} r={60} fill={c === 'H' ? HG : VIO} />
            <text x={115 + i * 140} y={492} textAnchor="middle" fontSize={68} fontWeight={900} fill="#fff">{c}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
