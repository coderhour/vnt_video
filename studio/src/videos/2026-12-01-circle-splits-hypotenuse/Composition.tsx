import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-circle-splits-hypotenuse';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const BLU = C.blue;
const MET = '#8a91a0';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken `word` in line i (from words.json), plus `off`. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, fr] of WS(s, i)) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + fr + off;
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- geometry (px on the 1920x1080 frame; drawn OFF scale on purpose, see verify.py) ----------
type Pt = [number, number];
type G = { A: Pt; B: Pt; C: Pt; O: Pt; r: number; P: Pt; TL: Pt; TB: Pt };
const GM: G = { A: [300, 448], B: [820, 760], C: [300, 760], O: [413, 647], r: 113, P: [471, 550], TL: [300, 647], TB: [413, 760] };
const GV: G = { A: [560, 490], B: [1160, 760], C: [560, 760], O: [666, 654], r: 106, P: [710, 557], TL: [560, 654], TB: [666, 760] };
const mapG = (g: G, s = 1, ax = g.C[0], ay = g.C[1]): G => {
  const m = (p: Pt): Pt => [ax + (p[0] - g.C[0]) * s, ay + (p[1] - g.C[1]) * s];
  return { A: m(g.A), B: m(g.B), C: m(g.C), O: m(g.O), r: g.r * s, P: m(g.P), TL: m(g.TL), TB: m(g.TB) };
};
const GS = mapG(GM, 1, 300, 720); // solution scenes: figure 40 px higher so the bottom label clears the captions
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const outN = (g: G): Pt => {
  const dx = g.B[0] - g.A[0], dy = g.B[1] - g.A[1], L = Math.hypot(dx, dy);
  return [dy / L, -dx / L];
};
const pulse = (f: number, s: number, d = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- svg building blocks ----------
const Ln: React.FC<{ p: Pt; q: Pt; color: string; w?: number; dash?: string; start: number; end?: number; dur?: number }> = ({ p, q, color, w = 8, dash, start, end = INF, dur = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const t = ease(f, start, dur);
  return <line x1={p[0]} y1={p[1]} x2={p[0] + (q[0] - p[0]) * t} y2={p[1] + (q[1] - p[1]) * t} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={1 - ease(f, end - 6, 6)} />;
};
const Tk: React.FC<{ p: Pt; q: Pt; n: number; start: number; color?: string }> = ({ p, q, n, start, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mid(p, q);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, nx = -uy, ny = ux;
  return (
    <g opacity={ease(f, start, 8)}>
      {range(n).map((i) => {
        const o = (i - (n - 1) / 2) * 16;
        const cx = m[0] + ux * o, cy = m[1] + uy * o;
        return <line key={i} x1={cx - nx * 17} y1={cy - ny * 17} x2={cx + nx * 17} y2={cy + ny * 17} stroke={color} strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};
const St: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; italic?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, italic = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" fontStyle={italic ? 'italic' : 'normal'} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>{children}</text>;
};
const Dot: React.FC<{ p: Pt; start: number; color?: string; r?: number }> = ({ p, start, color = VIO, r = 10 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * pop(f, start)} fill={color} />;
};

type FigProps = {
  g: G; start?: number; glow?: number; sq?: number; l3?: number; l10?: number; lP?: number; t3?: string; t10?: string;
  hl3?: number; hl10?: number; hyp?: number; ls?: number; vb?: string; w?: number; h?: number; rel?: boolean; children?: React.ReactNode;
};
/** The triangle + incircle + P and the two hypotenuse pieces. Overlays go in `children` (same svg). */
const Fig: React.FC<FigProps> = ({ g, start = -100, glow = INF, sq = INF, l3 = 0, l10 = 0, lP = 0, t3 = '3', t10 = '10', hl3 = INF, hl10 = INF, hyp = INF, ls = 48, vb = '0 0 1920 1080', w = 1920, h = 1080, rel = false, children }) => {
  const f = useCurrentFrame();
  const n = outN(g);
  const o = ease(f, start, 12);
  const gl = pulse(f, glow, 36);
  const lab = (m: Pt, text: string, on: number, hl: number, bigD: number) => {
    if (f < on) return null;
    const d = 34 + 14 * text.length + (ls - 48) / 2 + bigD;
    const sc = 1 + 0.4 * pulse(f, hl, 30);
    const col = f >= hl ? GRN : C.ink;
    return <text x={m[0] + n[0] * d} y={m[1] + n[1] * d} fontSize={ls * sc} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" opacity={ease(f, on, 8)}>{text}</text>;
  };
  const hw = 7 + 8 * ease(f, hyp, 12);
  const S = 26;
  return (
    <svg width={w} height={h} viewBox={vb} style={rel ? { position: 'relative', display: 'block' } : { position: 'absolute', left: 0, top: 0 }}>
      <g opacity={o}>
        <polygon points={`${g.A} ${g.B} ${g.C}`} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={g.O[0]} cy={g.O[1]} r={g.r} fill={`rgba(60,131,246,${0.1 + 0.18 * gl})`} stroke={BLU} strokeWidth={6 + 10 * gl} />
        {hyp < INF && <line x1={g.A[0]} y1={g.A[1]} x2={g.B[0]} y2={g.B[1]} stroke={C.ink} strokeWidth={hw} strokeLinecap="round" />}
        {sq < INF && f >= sq && <polyline points={`${g.C[0] + S},${g.C[1]} ${g.C[0] + S},${g.C[1] - S} ${g.C[0]},${g.C[1] - S}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, sq, 8)} />}
      </g>
      {f >= lP && <circle cx={g.P[0]} cy={g.P[1]} r={9} fill={C.ink} />}
      {lab(mid(g.A, g.P), t3, l3, hl3, 0)}
      {lab(mid(g.P, g.B), t10, l10, hl10, 0)}
      {f >= lP && <text x={g.P[0] + n[0] * 46} y={g.P[1] + n[1] * 46} fontSize={ls} fontWeight={900} fontStyle="italic" fill={VIO} textAnchor="middle" dominantBaseline="central" opacity={ease(f, lP, 8)}>P</text>}
      {children}
    </svg>
  );
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const fx = (t: string) => (/^\s*(\+|=|\\times|-)/.test(t) ? `{}${t}` : t);
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={fx(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Frac: React.FC<{ num: Part[]; den: Part[]; size?: number }> = ({ num, den, size = 60 }) => {
  const f = useCurrentFrame();
  const row = (ps: Part[]) => (
    <span style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      {ps.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}>{typeof t === 'string' ? <Tex tex={fx(t)} size={size} /> : t}</span>
      ))}
    </span>
  );
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      {row(num)}
      <span style={{ alignSelf: 'stretch', height: 5, background: C.ink, borderRadius: 3, margin: '2px 0' }} />
      {row(den)}
    </span>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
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
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; soft?: boolean; pad?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, soft = true, pad = 14, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', lineHeight: 1.25, fontSize: 48, fontWeight: 900, padding: `${pad}px 28px`, borderRadius: 30,
      background: soft ? '#fff' : color, color: soft ? C.ink : '#fff', border: `5px solid ${color}`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; italic?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, italic = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Ck: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = '#fff' }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><path d="M9 23 L19 33 L36 12" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 135, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 10) }}>
      The {mk(m1, 'circle inside a right triangle')} touches {mk(m2, <>the hypotenuse at <i style={{ color: VIO }}>P</i></>)}, splitting it into pieces of length {mk(m3, '3 and 10')}, as shown. What is the {mk(m4, 'area')} of the triangle?
    </div>
  );
};
const CH = ['15', '26', '30', '39', '60'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, border: `4px solid ${green ? OK : p > 0.05 ? GRN : C.line}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: 48 }}>{'ABCDE'[i]}</span>
            {c}
            {green && <Ck size={40} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const say = wd(scene, 0, 'fifteen');
  const wob = wd(scene, 0, 'says');
  const sh = f > wob ? Math.sin((f - wob) * 1.1) * 7 * (1 - ease(f, wob + 40, 20)) : 0;
  return (
    <>
      <Fig g={GM} start={0} />
      <Chip x={1000} y={310} start={0} color={VIO} soft size={52}>Freya</Chip>
      {f >= say && (
        <div style={{ position: 'absolute', left: 1000, top: 410, transform: `scale(${pop(f, say)}) rotate(${sh}deg)`, transformOrigin: '30% 100%', background: f > wob ? RED : '#fff', color: f > wob ? '#fff' : RED, border: `8px solid ${RED}`, borderRadius: 48, padding: '6px 54px', fontSize: 150, fontWeight: 900, boxShadow: '0 8px 24px rgba(239,67,67,0.25)' }}>
          15?
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['fifteen', 'twenty-six', 'thirty', 'thirty-nine', 'sixty'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Fig g={GM} glow={wd(scene, 1, 'circle')} hl3={wd(scene, 2, 'three')} hl10={wd(scene, 2, 'ten')} />
      <QCard x={900} y={140} w={960} m1={wd(scene, 1, 'circle')} m2={wd(scene, 2, 'hypotenuse')} m3={wd(scene, 2, 'three')} m4={wd(scene, 3, 'area')} />
      <ChoiceRow x={900} y={565} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const G_ASK = mapG(GM, 0.8, 260, 830);
const Asked: SceneComponent = ({ scene }) => {
  const RX = 940;
  const hy = wd(scene, 0, 'hypotenuse');
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={398} />
      <Fig g={G_ASK} hyp={hy} hl3={wd(scene, 0, 'three')} hl10={wd(scene, 0, 'ten')}>
        <Ln p={G_ASK.A} q={G_ASK.C} color={VIO} w={14} start={wd(scene, 1, 'pieces')} dur={10} />
        <Ln p={G_ASK.C} q={G_ASK.B} color={VIO} w={14} start={wd(scene, 1, 'pieces')} dur={10} />
      </Fig>
      <Label x={RX} y={410} start={0} center={false} size={56} color={GRN}>What we know</Label>
      <EqSplit x={RX} y={495} size={64} parts={[[T`3`, wd(scene, 0, 'three')], [T`+ 10`, wd(scene, 0, 'ten')], [T`= 13`, wd(scene, 0, 'thirteen')]]} />
      <EqSplit x={RX} y={610} size={64} parts={[[T`\text{Area} =`, wd(scene, 1, 'area')], [T`\dfrac{1}{2}`, wd(scene, 1, 'half')], [T`\times\, ?`, wd(scene, 1, 'leg')], [T`\times\, ?`, wd(scene, 1, 'other')]]} />
    </>
  );
};

const G_PAUSE = mapG(GM, 0.8, 520, 830);
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} />
    <ChoiceRow x={60} y={462} />
    <Fig g={G_PAUSE} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-tangents ----------
const Fold: React.FC<{ g: G; s0: number; s1: number; u0: number; u1: number }> = ({ g, s0, s1, u0, u1 }) => {
  const f = useCurrentFrame();
  if (f < s0 - 8 || f > u1 + 12) return null;
  const A = g.A, O = g.O, Tl = g.TL;
  const L = Math.hypot(O[0] - A[0], O[1] - A[1]);
  const ex = (O[0] - A[0]) / L, ey = (O[1] - A[1]) / L;
  const k = (Tl[0] - A[0]) * ex + (Tl[1] - A[1]) * ey;
  const F: Pt = [A[0] + ex * k, A[1] + ey * k];
  const th = Math.PI * (ease(f, s0, s1 - s0) - ease(f, u0, u1 - u0));
  const X: Pt = [F[0] + (Tl[0] - F[0]) * Math.cos(th), F[1] + (Tl[1] - F[1]) * Math.cos(th)];
  const o = ease(f, s0 - 8, 8) * (1 - ease(f, u1 + 2, 10));
  return <polygon points={`${A} ${O} ${X}`} fill="rgba(123,97,255,0.26)" stroke={VIO} strokeWidth={5} strokeLinejoin="round" opacity={o} />;
};

const Tangents: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = (i: number) => at(scene, i);
  const rl = wd(scene, 0, 'radius');
  const sqf = wd(scene, 5, 'square', 0);
  const s3 = wd(scene, 3, 'three', 1), s10 = wd(scene, 4, 'ten', 1);
  const fs = wd(scene, 2, 'center', 0, 6), fu = wd(scene, 2, 'right', 0, 40);
  return (
    <>
      <Fig g={g} sq={sqf}>
        {/* square C-TL-O-TB */}
        <Win2 from={wd(scene, 5, 'square', 1)}>
          <polygon points={`${g.C} ${g.TL} ${g.O} ${g.TB}`} fill={VT} stroke="none" />
        </Win2>
        {/* radii */}
        <Ln p={g.O} q={g.TL} color={VIO} w={6} dash="12 9" start={rl} />
        <Ln p={g.O} q={g.TB} color={VIO} w={6} dash="12 9" start={rl + 4} />
        <Ln p={g.O} q={g.P} color={VIO} w={6} dash="12 9" start={rl + 8} />
        <Dot p={g.TL} start={rl + 10} /><Dot p={g.TB} start={rl + 12} /><Dot p={g.P} start={rl + 14} />
        <St x={g.O[0] + 28} y={g.O[1] + 58} start={wd(scene, 0, 'r')} size={56} color={VIO} italic>r</St>
        {/* L1: the two pieces from A */}
        <Ln p={g.A} q={g.P} color={GRN} w={13} start={wd(scene, 1, 'pieces')} />
        <Ln p={g.A} q={g.TL} color={GRN} w={13} start={wd(scene, 1, 'pieces', 0, 4)} />
        {/* L2: fold */}
        <Ln p={g.A} q={g.O} color={MET} w={6} dash="14 10" start={wd(scene, 2, 'line')} end={L(3)} />
        <Fold g={g} s0={fs} s1={fs + 34} u0={fu} u1={fu + 18} />
        {/* L3 */}
        <Tk p={g.A} q={g.P} n={1} start={wd(scene, 3, 'three', 0)} color={GRN} />
        <Tk p={g.A} q={g.TL} n={1} start={s3} color={GRN} />
        <St x={mid(g.A, g.TL)[0] - 48} y={mid(g.A, g.TL)[1]} start={s3} size={56} color={GRN}>3</St>
        {/* L4 */}
        <Ln p={g.B} q={g.P} color={GRN} w={13} start={wd(scene, 4, 'right')} />
        <Ln p={g.B} q={g.TB} color={GRN} w={13} start={wd(scene, 4, 'right', 0, 4)} />
        <Tk p={g.P} q={g.B} n={2} start={wd(scene, 4, 'ten', 0)} color={GRN} />
        <Tk p={g.TB} q={g.B} n={2} start={s10} color={GRN} />
        <St x={mid(g.TB, g.B)[0]} y={g.C[1] + 46} start={s10} size={56} color={GRN}>10</St>
        {/* L5 */}
        <Ln p={g.O} q={g.TL} color={VIO} w={12} start={wd(scene, 5, 'radii')} end={wd(scene, 5, 'radii', 0, 45)} dur={8} />
        <Ln p={g.O} q={g.TB} color={VIO} w={12} start={wd(scene, 5, 'radii')} end={wd(scene, 5, 'radii', 0, 45)} dur={8} />
        <Tk p={g.C} q={g.TL} n={3} start={wd(scene, 5, 'r', 0)} color={VIO} />
        <Tk p={g.C} q={g.TB} n={3} start={wd(scene, 5, 'r', 1)} color={VIO} />
        <St x={g.C[0] - 62} y={mid(g.C, g.TL)[1]} start={wd(scene, 5, 'r', 0)} size={56} color={VIO} italic>r</St>
        <St x={mid(g.C, g.TB)[0]} y={g.C[1] + 52} start={wd(scene, 5, 'r', 1)} size={56} color={VIO} italic>r</St>
      </Fig>
      <Chip x={960} y={300} start={wd(scene, 0, 'r')} end={L(1)} color={VIO} soft size={52}>r = the radius</Chip>
      <Note x={960} y={300} w={880} color={GRN} start={wd(scene, 1, 'equal')} end={L(2)}>from one corner, the two pieces are equal</Note>
      <Note x={960} y={300} w={880} color={VIO} start={wd(scene, 2, 'fold')} end={L(3)}>fold along the line: they match!</Note>
      <Eq x={960} y={290} start={s3} tex={T`\text{top: } 3 = 3`} size={80} color={GRN} />
      <Eq x={960} y={420} start={s10} tex={T`\text{right: } 10 = 10`} size={80} color={GRN} />
      <Eq x={960} y={560} start={wd(scene, 5, 'by', 0, -4)} tex={T`${vc('r')} \times ${vc('r')}`} size={72} />
    </>
  );
};
const Win2: React.FC<{ from: number; children: React.ReactNode }> = ({ from, children }) => {
  const f = useCurrentFrame();
  if (f < from) return null;
  return <g opacity={ease(f, from, 12)}>{children}</g>;
};

// ---------- shared leg brackets ----------
const Brackets: React.FC<{ g: G; start: number; startB?: number }> = ({ g, start, startB = start }) => {
  const f = useCurrentFrame();
  const a = g.A, c = g.C, b = g.B;
  return (
    <Svg>
      {f >= start && <path d={`M${c[0] - 38},${a[1]} H${c[0] - 52} V${c[1]} H${c[0] - 38}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, start, 10)} />}
      {f >= startB && <path d={`M${c[0]},${c[1] + 10} V${c[1] + 22} H${b[0]} V${c[1] + 10}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, startB, 10)} />}
    </Svg>
  );
};

// ---------- sol1-legs ----------
const Legs: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = (i: number) => at(scene, i);
  const RX = 920;
  const tr = wd(scene, 0, 'r');
  const c1 = wd(scene, 2, 'one', 0), c4 = wd(scene, 2, 'four'), c11 = wd(scene, 2, 'eleven');
  const r2 = wd(scene, 4, 'two');
  return (
    <>
      <Fig g={g} sq={0}>
        <Ln p={g.O} q={g.TL} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.TB} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.P} color={VIO} w={5} dash="12 9" start={0} />
        {/* ring around the r = 2 row is HTML below */}
      </Fig>
      <Brackets g={g} start={tr} startB={wd(scene, 0, 'r', 1)} />
      <Eq x={g.C[0] - 150} y={(g.A[1] + g.C[1]) / 2 - 36} center start={tr} tex={T`r + 3`} size={60} color={VIO} />
      <Eq x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 28} center start={wd(scene, 0, 'r', 1)} tex={T`r + 10`} size={60} color={VIO} />
      <Win from={0} to={L(2)}>
        <EqSplit x={RX} y={205} size={60} parts={[[T`(r + 3)^2`, wd(scene, 1, 'legs')], [T`+ (r + 10)^2`, wd(scene, 1, 'add')], [T`= 13^2`, wd(scene, 1, 'thirteen')]]} />
        <EqSplit x={RX} y={370} size={64} parts={[[T`13^2`, wd(scene, 1, 'thirteen', 0, 12)], [T`= 169`, wd(scene, 1, 'sixty-nine')]]} />
      </Win>
      <Eq x={RX} y={205} start={L(2)} tex={T`(r + 3)^2 + (r + 10)^2 = 169`} size={60} />
      {/* guess table */}
      <Label x={965} y={310} start={wd(scene, 2, 'guess')} size={48} color={MET} weight={800}>r</Label>
      <Label x={1130} y={310} start={wd(scene, 2, 'guess')} size={48} color={MET} weight={800}>legs</Label>
      <Label x={1560} y={310} start={wd(scene, 2, 'guess')} size={48} color={MET} weight={800}>sum of squares</Label>
      <EqSplit x={950} y={380} size={60} parts={[[T`1`, c1]]} />
      <EqSplit x={1060} y={380} size={60} parts={[[T`4`, c4], [T`,\ 11`, c11]]} />
      <EqSplit x={1330} y={380} size={60} parts={[[T`16`, wd(scene, 3, 'sixteen')], [T`+ 121`, wd(scene, 3, 'one', 0)], [T`= 137`, wd(scene, 3, 'one', 1)]]} />
      <Chip x={1330} y={458} start={wd(scene, 3, 'too')} color={RED} soft size={48}>too small</Chip>
      <EqSplit x={950} y={535} size={60} parts={[[T`2`, r2]]} />
      <EqSplit x={1060} y={535} size={60} parts={[[T`5`, wd(scene, 4, 'five')], [T`,\ 12`, wd(scene, 4, 'twelve')]]} />
      <EqSplit x={1330} y={535} size={60} parts={[[T`25`, wd(scene, 4, 'twenty-five')], [T`+ 144`, wd(scene, 4, 'one', 0)], [T`= 169`, wd(scene, 4, 'one', 1)]]} />
      <Chip x={1330} y={612} start={wd(scene, 4, 'fits')} color={OK} size={48}><Ck size={40} />fits</Chip>
      <RingRow start={wd(scene, 5, 'two')} />
      <Note x={RX} y={692} w={940} color={VIO} pad={6} start={wd(scene, 5, 'bigger')}>bigger r: both legs longer,<br />so the sum only grows</Note>
    </>
  );
};
const RingRow: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 925, top: 521, width: 940, height: 90, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 24, opacity: ease(f, start, 10), transform: `scale(${1 + 0.04 * (1 - ease(f, start, 14))})` }} />;
};

// ---------- sol1-reveal ----------
const Reveal: SceneComponent = ({ scene }) => {
  const g = GS;
  const L1 = at(scene, 1);
  const end = lineEnd(scene, 1);
  const RX = 940;
  return (
    <>
      <Fig g={g} sq={0} />
      <Label x={g.C[0] - 60} y={(g.A[1] + g.C[1]) / 2 - 36} start={wd(scene, 0, 'five')} size={64} color={GRN}>5</Label>
      <Label x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 20} start={wd(scene, 0, 'twelve')} size={64} color={GRN}>12</Label>
      <EqSplit x={RX} y={250} size={64} parts={[[T`\text{Area} =`, wd(scene, 0, 'area')], [T`\dfrac{1}{2}`, wd(scene, 0, 'half')], [T`\times 5`, wd(scene, 0, 'five', 1)], [T`\times 12`, wd(scene, 0, 'twelve', 1)]]} />
      <EqSplit x={RX} y={410} size={88} lastColor={OK} parts={[[T`\text{Area} =`, L1 + 2], [T`30`, L1 + 2]]} />
      <ChoiceRow x={RX} y={620} greenAt={L1 + 4} />
      <Confetti x={1700} y={400} start={end} seed={30} />
      <Badge x={1700} y={400} value="30" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2 ----------
const FactBox: React.FC<{ s1: number; s2: number; s3: number; moveAt: number; end: number }> = ({ s1, s2, s3, moveAt, end }) => {
  const f = useCurrentFrame();
  if (f < s1 || f >= end) return null;
  const y = 630 - 380 * ease(f, moveAt, 16);
  const part = (t: string, s: number) => <span style={{ opacity: ease(f, s, 8), display: 'inline-block' }}><Tex tex={fx(t)} size={60} /></span>;
  return (
    <div style={{ position: 'absolute', left: 920, top: y, display: 'flex', gap: 12, alignItems: 'center', padding: '4px 26px', border: `6px solid ${VIO}`, borderRadius: 22, background: VT, whiteSpace: 'nowrap', opacity: ease(f, s1, 8) * (1 - ease(f, end - 7, 7)) }}>
      {part(T`r^2`, s1)}{part(T`+ 13r`, s2)}{part(T`= 30`, s3)}
    </div>
  );
};
const SwapBox: React.FC<{ box: number; swap: number }> = ({ box, swap }) => {
  const f = useCurrentFrame();
  const sw = f >= swap;
  return (
    <span style={{ display: 'inline-block', padding: '0 12px', borderRadius: 16, border: `5px solid rgba(123,97,255,${ease(f, box, 8)})`, transform: `scale(${sw ? 0.9 + 0.1 * pop(f, swap) : 1})` }}>
      {sw ? <Tex tex={T`30`} size={60} color={VIO} /> : <Tex tex={T`r^2 + 13r`} size={60} />}
    </span>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const g = GS;
  const L = (i: number) => at(scene, i);
  const RX = 920;
  const f = useCurrentFrame();
  const eq1 = wd(scene, 0, 'multiply');
  const l4 = (wd: number) => wd;
  void l4;
  return (
    <>
      <Fig g={g} sq={0} hl3={wd(scene, 5, 'three')} hl10={wd(scene, 5, 'ten')}>
        <Ln p={g.O} q={g.TL} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.TB} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.P} color={VIO} w={5} dash="12 9" start={0} />
      </Fig>
      <Brackets g={g} start={0} />
      <Eq x={g.C[0] - 150} y={(g.A[1] + g.C[1]) / 2 - 36} center start={0} tex={T`r + 3`} size={60} color={VIO} />
      <Eq x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 28} center start={0} tex={T`r + 10`} size={60} color={VIO} />
      {/* L0-L2 */}
      <Win from={0} to={L(3)}>
        <EqSplit x={RX} y={240} size={60} parts={[[T`(r + 3)^2 + (r + 10)^2 = 169`, eq1]]} />
        <EqSplit x={RX} y={340} size={60} parts={[[T`2r^2`, wd(scene, 1, 'two')], [T`+ 26r`, wd(scene, 1, 'twenty-six')], [T`+ 109`, wd(scene, 1, 'one', 0)], [T`= 169`, wd(scene, 1, 'one', 1)]]} />
        <Chip x={RX} y={420} start={wd(scene, 2, 'one')} color={VIO} soft size={48}>↓ take away 109</Chip>
        <EqSplit x={RX} y={528} size={52} color={MET} parts={[[T`2r^2 + 26r = 60`, wd(scene, 2, 'sixty')]]} />
        <Chip x={RX + 440} y={420} start={wd(scene, 2, 'halve')} color={VIO} soft size={48}>↓ halve</Chip>
      </Win>
      <FactBox s1={wd(scene, 2, 'r', 0)} s2={wd(scene, 2, 'thirteen')} s3={wd(scene, 2, 'thirty')} moveAt={L(3) + 10} end={L(5) + 6} />
      {/* L3-L4 */}
      <Win from={L(3)} to={L(5)}>
        <EqSplit x={RX} y={385} size={60} parts={[[T`\text{Area} =`, wd(scene, 3, 'area')], [T`\dfrac{1}{2}`, wd(scene, 3, 'half')], [T`(r + 3)`, wd(scene, 3, 'r', 0)], [T`(r + 10)`, wd(scene, 3, 'r', 1)]]} />
        <EqSplit x={RX} y={560} size={60} parts={[
          [T`=`, wd(scene, 3, 'r', 2)],
          [<Frac key="fr" size={60}
            num={[[<SwapBox key="sb" box={wd(scene, 4, 'r')} swap={wd(scene, 4, 'thirty', 0)} />, wd(scene, 3, 'r', 2)], [T`+ 30`, wd(scene, 3, 'thirty')]]}
            den={[[T`2`, wd(scene, 3, 'two')]]} />, wd(scene, 3, 'r', 2)],
        ]} />
        <EqSplit x={RX} y={745} size={72} lastColor={OK} parts={[[T`=`, wd(scene, 4, 'thirty', 2)], [T`30`, wd(scene, 4, 'thirty', 2)]]} />
      </Win>
      {/* L5 aha */}
      <Win from={L(5)} to={L(6) + 10}>
        <EqSplit x={1380} y={470} center size={120} parts={[[T`30 =\,`, wd(scene, 5, 'thirty')], [T`3`, wd(scene, 5, 'three')], [T`\times`, wd(scene, 5, 'times')], [T`10`, wd(scene, 5, 'ten')]]} />
      </Win>
      <Note x={RX} y={250} w={940} color={GRN} start={wd(scene, 6, 'every')}>Right triangle + circle inside:<br />Area = piece × piece</Note>
      <Label x={1390} y={450} start={wd(scene, 6, 'when')} size={64} color={VIO}>When to pick it?</Label>
      <Note x={RX} y={560} w={940} color={VIO} start={wd(scene, 7, 'whole')}>the radius isn't a whole number → guessing gets stuck</Note>
      {f < 0 && null}
    </>
  );
};

// ---------- traps ----------
const CARD_Y = 230;
const Hdr: React.FC<{ start: number; end?: number; letter: string; value: string }> = ({ start, end, letter, value }) => (
  <Chip x={100} y={CARD_Y + 20} start={start} end={end} color={RED} size={56}>{letter}<span style={{ opacity: 0.6 }}>·</span>{value}</Chip>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const gR = mapG(GM, 0.8, 930, 740);
  const sFig = wd(scene, 1, 'pieces');
  return (
    <>
      {/* A: 15 */}
      <Card x={60} y={CARD_Y} w={1800} h={620} start={0} end={L(2)} />
      <Hdr start={wd(scene, 0, 'fifteen')} end={L(2)} letter="A" value="15" />
      <Chip x={100} y={CARD_Y + 120} start={wd(scene, 0, "freya's")} end={L(2)} color={VIO} soft size={48}>Freya</Chip>
      <Win from={0} to={L(2)}>
        <Svg>
          <Win2 from={wd(scene, 0, 'used')}>
            <polygon points="200,450 200,570 600,570" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          </Win2>
          <St x={150} y={510} start={wd(scene, 0, 'three', 0)} end={INF} size={56}>3</St>
          <St x={400} y={622} start={wd(scene, 0, 'ten', 0)} size={56}>10</St>
          <Ln p={[124, 528]} q={[176, 494]} color={RED} w={9} start={wd(scene, 1, 'hypotenuse')} />
          <Ln p={[356, 642]} q={[444, 602]} color={RED} w={9} start={wd(scene, 1, 'hypotenuse')} />
        </Svg>
        <EqSplit x={100} y={690} size={60} parts={[[T`\dfrac{1}{2}`, wd(scene, 0, 'half')], [T`\times 3`, wd(scene, 0, 'three', 1)], [T`\times 10`, wd(scene, 0, 'ten', 1)], [T`= 15`, wd(scene, 0, 'ten', 1, 12)]]} />
      </Win>
      <Win from={wd(scene, 1, 'pieces')} to={L(2)}>
        <Fig g={gR} l3={sFig} l10={sFig + 6} lP={sFig + 4} />
        <Label x={gR.C[0] - 70} y={650} start={wd(scene, 1, 'gets')} size={56} color={VIO}>+ r</Label>
        <Label x={(gR.C[0] + gR.B[0]) / 2} y={gR.C[1] + 22} start={wd(scene, 1, 'gets')} size={56} color={VIO}>+ r</Label>
      </Win>
      {/* E: 60 */}
      <Card x={60} y={CARD_Y} w={1800} h={620} start={L(2)} end={L(4)} />
      <Hdr start={wd(scene, 2, 'sixty')} end={L(4)} letter="E" value="60" />
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={300} y={CARD_Y + 120} size={72} parts={[[T`5`, wd(scene, 2, 'five')], [T`\times 12`, wd(scene, 2, 'twelve')], [T`= 60`, wd(scene, 2, 'twelve', 0, 12)]]} />
        <Chip x={1080} y={CARD_Y + 125} start={wd(scene, 2, 'forgets')} color={RED} size={56}>forgot ½</Chip>
        <Svg>
          <Win2 from={wd(scene, 3, 'rectangle')}>
            <rect x={300} y={470} width={540} height={225} fill="#fff" stroke={C.ink} strokeWidth={7} />
            <line x1={300} y1={695} x2={840} y2={470} stroke={C.ink} strokeWidth={6} />
          </Win2>
          <Win2 from={wd(scene, 3, 'cut')}>
            <polygon points="300,695 840,695 840,470" fill="rgba(12,194,129,0.35)" />
          </Win2>
        </Svg>
        <Label x={258} y={560} start={wd(scene, 3, 'five')} size={56}>5</Label>
        <Label x={570} y={715} start={wd(scene, 3, 'twelve')} size={56}>12</Label>
        <Chip x={940} y={540} start={wd(scene, 3, 'half', 1)} color={GRN} soft size={48}>cut in half</Chip>
      </Win>
      {/* D: 39 */}
      <Card x={60} y={CARD_Y} w={1800} h={620} start={L(4)} end={L(6)} />
      <Hdr start={wd(scene, 4, 'thirty-nine')} end={L(6)} letter="D" value="39" />
      <Win from={L(4)} to={L(6)}>
        <EqSplit x={100} y={CARD_Y + 120} size={72} parts={[[T`r = 3\,?`, wd(scene, 4, 'three')]]} />
        <Strike x={92} y={CARD_Y + 175} w={250} start={wd(scene, 5, 'hypotenuse')} />
        <EqSplit x={100} y={CARD_Y + 235} size={64} parts={[[T`\text{legs: }`, wd(scene, 4, 'legs')], [T`6`, wd(scene, 4, 'six')], [T`,\ 13`, wd(scene, 4, 'thirteen')]]} />
        <EqSplit x={100} y={CARD_Y + 340} size={64} parts={[[T`\dfrac{1}{2} \times 6 \times 13`, wd(scene, 4, 'half')], [T`= 39`, wd(scene, 4, 'product')]]} />
        <Svg>
          <Win2 from={wd(scene, 5, 'leg')}>
            <polygon points="1050,640 1050,530 1530,640" fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
          </Win2>
          <St x={1290} y={690} start={wd(scene, 5, 'thirteen', 0)} size={56}>13</St>
          <St x={1350} y={560} start={wd(scene, 5, 'thirteen', 1)} size={56} color={RED}>13</St>
        </Svg>
        <Chip x={1000} y={CARD_Y + 520} start={wd(scene, 5, 'hypotenuse')} color={RED} soft size={52}>leg = hypotenuse?</Chip>
      </Win>
      {/* B: 26 */}
      <Card x={60} y={CARD_Y} w={1800} h={620} start={L(6)} />
      <Hdr start={wd(scene, 6, 'twenty-six')} letter="B" value="26" />
      <EqSplit x={300} y={CARD_Y + 160} size={84} parts={[[T`3`, wd(scene, 6, 'three')], [T`+ 10`, wd(scene, 6, 'ten')], [T`+ 13`, wd(scene, 6, 'thirteen')], [T`= 26`, wd(scene, 6, 'thirteen', 0, 14)]]} />
      <Chip x={300} y={CARD_Y + 340} start={wd(scene, 6, 'length')} color={RED} size={60}>a length, not an area</Chip>
    </>
  );
};

// ---------- variant ----------
const G_VAR = mapG(GV, 1, 300, 740);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_VAR} start={wd(scene, 0, 'another')} lP={wd(scene, 1, 'splits')} l3={wd(scene, 1, 'four')} t3="4" l10={wd(scene, 1, 'six')} t10="6" />
    <EqSplit x={900} y={170} size={72} parts={[[W('Pieces'), wd(scene, 1, 'pieces')], [W('4'), wd(scene, 1, 'four')], [W('and'), wd(scene, 1, 'four', 0, 8)], [W('6.'), wd(scene, 1, 'six')]]} />
    <EqSplit x={900} y={265} size={80} parts={[[T`\text{Area} =\ ?`, wd(scene, 1, 'area')]]} lastColor={VIO} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig g={G_VAR} t3="4" t10="6" />
    <EqSplit x={900} y={170} size={72} parts={[[W('Pieces 4 and 6.'), 0]]} />
    <EqSplit x={900} y={265} size={80} parts={[[T`\text{Area} =\ ?`, 0]]} lastColor={VIO} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = G_VAR;
  const RX = 1000;
  const L3 = at(scene, 3);
  const end = lineEnd(scene, 3);
  const six = wd(scene, 1, 'six'), eight = wd(scene, 1, 'eight');
  return (
    <>
      <Fig g={g} t3="4" t10="6" sq={0}>
        <Ln p={g.O} q={g.TL} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.TB} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.P} color={VIO} w={5} dash="12 9" start={0} />
      </Fig>
      <Brackets g={g} start={wd(scene, 0, 'r', 0)} startB={wd(scene, 0, 'r', 1)} />
      <Eq x={g.C[0] - 150} y={(g.A[1] + g.C[1]) / 2 - 36} center start={wd(scene, 0, 'r', 0)} end={six} tex={T`r + 4`} size={60} color={VIO} />
      <Eq x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 28} center start={wd(scene, 0, 'r', 1)} end={eight} tex={T`r + 6`} size={60} color={VIO} />
      <Eq x={g.C[0] - 150} y={(g.A[1] + g.C[1]) / 2 - 36} center start={six} tex={T`6`} size={72} color={GRN} />
      <Eq x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 28} center start={eight} tex={T`8`} size={72} color={GRN} />
      <EqSplit x={RX} y={210} size={64} parts={[[T`4`, wd(scene, 0, 'four', 1)], [T`+ 6`, wd(scene, 0, 'plus', 2)], [T`= 10`, wd(scene, 0, 'ten')]]} />
      <EqSplit x={RX} y={310} size={64} parts={[[T`r = 2`, wd(scene, 1, 'two')]]} />
      <EqSplit x={RX} y={410} size={64} parts={[[T`36`, wd(scene, 1, 'thirty-six')], [T`+ 64`, wd(scene, 1, 'sixty-four')], [T`= 100`, wd(scene, 1, 'one', 0)]]} />
      <Chip x={RX + 520} y={415} start={wd(scene, 1, 'fits')} color={OK} size={48}><Ck size={40} />fits</Chip>
      <EqSplit x={RX} y={525} size={64} parts={[[T`\dfrac{1}{2}`, wd(scene, 2, 'half')], [T`\times 6`, wd(scene, 2, 'six', 0)], [T`\times 8`, wd(scene, 2, 'eight')], [T`= 24`, L3 + 2]]} lastColor={OK} />
      <EqSplit x={RX} y={705} size={64} parts={[[T`4`, wd(scene, 2, 'four')], [T`\times 6`, wd(scene, 2, 'six', 1)], [T`= 24`, L3 + 2]]} lastColor={OK} />
      <Confetti x={1710} y={640} start={end} seed={24} />
      <Badge x={1710} y={640} value="24" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const g = GS;
  const RX = 900;
  const t0 = wd(scene, 0, 'two');
  return (
    <>
      <Fig g={g} sq={0} l3={wd(scene, 2, 'two')} t3="piece" l10={wd(scene, 2, 'two', 0, 6)} t10="piece" hl3={wd(scene, 2, 'two')} hl10={wd(scene, 2, 'two', 0, 6)}>
        <Ln p={g.O} q={g.TL} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.TB} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.O} q={g.P} color={VIO} w={5} dash="12 9" start={0} />
        <Ln p={g.A} q={g.P} color={GRN} w={13} start={t0} />
        <Ln p={g.A} q={g.TL} color={GRN} w={13} start={t0} />
        <Ln p={g.B} q={g.P} color={GRN} w={13} start={t0 + 6} />
        <Ln p={g.B} q={g.TB} color={GRN} w={13} start={t0 + 6} />
        <Tk p={g.A} q={g.P} n={1} start={t0 + 8} color={GRN} />
        <Tk p={g.A} q={g.TL} n={1} start={t0 + 8} color={GRN} />
        <Tk p={g.P} q={g.B} n={2} start={t0 + 14} color={GRN} />
        <Tk p={g.TB} q={g.B} n={2} start={t0 + 14} color={GRN} />
      </Fig>
      <Label x={g.C[0] - 125} y={(g.A[1] + g.C[1]) / 2 - 24} start={wd(scene, 1, 'plus')} size={48} color={VIO}>r + piece</Label>
      <Label x={(g.C[0] + g.B[0]) / 2} y={g.C[1] + 20} start={wd(scene, 1, 'plus', 0, 6)} size={48} color={VIO}>r + piece</Label>
      <Note x={RX} y={170} w={960} color={GRN} start={wd(scene, 0, 'idea')}>From one corner, the two pieces to a circle's touch points are equal.</Note>
      <Note x={RX} y={390} w={960} color={VIO} start={wd(scene, 1, 'each')}>Leg = r + piece, so Pythagoras finds r</Note>
      <Note x={RX} y={590} w={960} color={OK} soft={false} start={wd(scene, 2, 'skip')}>Right triangle: Area = piece × piece</Note>
      <SignOff start={at(scene, 3, 0.1)} text="Happy circle hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tangents': Tangents,
  'sol1-legs': Legs,
  'sol1-reveal': Reveal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the off-scale figure, P, 3 and 10. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think', <span key="u" style={{ color: RED }}>It's 15?</span>]}>
    <div style={{ position: 'relative', width: 790, height: 524, marginTop: 60 }}>
      <Fig g={GM} sq={-20} l3={-20} l10={-20} lP={-20} ls={76} vb="230 400 680 450" w={790} h={524} rel />
      <div style={{ position: 'absolute', left: 345, top: 335, fontSize: 54, fontWeight: 900, color: VIO }}>Area = ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
