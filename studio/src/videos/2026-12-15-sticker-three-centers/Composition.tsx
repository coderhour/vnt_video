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

export const SLUG = '2026-12-15-sticker-three-centers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = '#7b61ff'; // O, circumcenter
const GRN = '#0cc281'; // I, incenter
const ORG = '#f59e0b'; // H, orthocenter
const GRY = '#333333'; // G, centroid
const BLU = '#3b82f6'; // triangle OIH
const RED = C.red;
const OK = C.green;
const MUT = '#8a91a0';
const STK = '#fff7d6';

type P = [number, number];
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (c: string, s: string) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Fade: React.FC<{ start?: number; end?: number; to?: number; dur?: number; children: React.ReactNode }> = ({ start = 0, end = INF, to = 1, dur = 10, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return <g opacity={ease(f, start, dur) * (1 - ease(f, end - 8, 8)) * to}>{children}</g>;
};
const Seg: React.FC<{ a: P; b: P; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number }> = ({ a, b, start, dur = 14, end = INF, color, w = 5, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 8, 8))} />;
};
const Dot: React.FC<{ p: P; start?: number; end?: number; color: string; r?: number; hollow?: boolean; to?: number }> = ({ p, start = 0, end = INF, color, r = 8, hollow = false, to = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = Math.min(1.15, pop(f, start));
  return <circle cx={p[0]} cy={p[1]} r={r * s} fill={hollow ? '#fff' : color} stroke={hollow ? color : '#fff'} strokeWidth={hollow ? 4 : 2} opacity={to * (1 - ease(f, end - 8, 8))} />;
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; italic?: boolean; to?: number; children: React.ReactNode }> = ({
  x, y, start = 0, end = INF, size = 48, color = C.ink, anchor = 'middle', weight = 800, italic = false, to = 1, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} dominantBaseline="central" style={{ fontStyle: italic ? 'italic' : 'normal' }} opacity={to * ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{children}</text>;
};
const Poly: React.FC<{ pts: P[]; fill?: string; fillOp?: number; stroke?: string; w?: number; start?: number; end?: number; dash?: string }> = ({ pts, fill = 'none', fillOp = 1, stroke = 'none', w = 4, start = 0, end = INF, dash }) => (
  <Fade start={start} end={end}>
    <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
  </Fade>
);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; op?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: op * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.9, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 48, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const AnsChip: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.12, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${s})`, display: 'flex', alignItems: 'center', gap: 16, background: OK, color: '#fff', borderRadius: 28, padding: '10px 36px', fontWeight: 900, fontSize: size * 0.8, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={T`\dfrac{1}{16}`} size={size} color="#fff" /> <span>✓</span>
    </div>
  );
};
const VI: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c }) => <span style={{ fontStyle: children === 'I' ? 'normal' : 'italic', fontWeight: 900, color: c }}>{children}</span>;

// ---------- the question card and the five value chips (no letters: A, B, C are the triangle's corners) ----------
const CHOICES = [T`\dfrac{1}{48}`, T`\dfrac{1}{32}`, T`\dfrac{1}{16}`, T`\dfrac{1}{8}`, T`\dfrac{1}{4}`];
const tint = (f: number, on: number, c: string): React.CSSProperties => (f >= on ? { color: c, fontWeight: 900 } : {});
const QCard: React.FC<{ x?: number; y: number; w: number; m?: number; o?: number; i?: number; h?: number; area?: number }> = ({ x = 60, y, w, m = INF, o = INF, i = INF, h = INF, area = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Triangle <VI>ABC</VI> has {m >= INF ? <span>AB = 13, BC = 14 and CA = 15</span> : <Mark on={m}>AB = 13, BC = 14 and CA = 15</Mark>}. Let <VI c={undefined}><span style={tint(f, o, VIO)}>O</span></VI> be its circumcenter,{' '}
      <span style={tint(f, i, GRN)}><VI>I</VI></span> its incenter and <span style={tint(f, h, ORG)}><VI>H</VI></span> its orthocenter.{' '}
      {area >= INF ? <span>What is the area of triangle <VI>OIH</VI>?</span> : <Mark on={area}>What is the area of triangle <VI>OIH</VI>?</Mark>}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; strike?: number[] }> = ({ x, y, size = 56, pulses = [], greenAt = INF, start = 0, strike = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 52, fontWeight: 900, marginLeft: 10 }}>✓</span>}
            {strike[i] !== undefined && f >= strike[i] && <div style={{ position: 'absolute', left: 6, top: '50%', width: `${ease(f, strike[i], 12) * 94}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-8deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the sticker figure (pre-pause, NOT to scale for O, I, H) ----------
const SB: P = [260, 760];
const SC: P = [736, 760];
const SA: P = [430, 352];
const bump = (f: number, on: number) => 1 + 0.28 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - on) / 22)));
/** The triangle sticker: 34 px/unit, B=(0,0), C=(14,0), A=(5,12). s/tx/ty place it on the 1920×1080 frame; text stays ≥ 48 px on screen. */
const Sticker: React.FC<{ s: number; tx: number; ty: number; pulses?: number[]; ring?: boolean; ringAt?: number }> = ({ s, tx, ty, pulses = [], ring = false, ringAt = 0 }) => {
  const f = useCurrentFrame();
  const fs = Math.ceil(50 / s);
  const lab: [string, P, number][] = [['13', [299, 537], 0], ['15', [626, 524], 2], ['14', [498, 815], 1]];
  return (
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
      <polygon points={`${SB.join(',')} ${SC.join(',')} ${SA.join(',')}`} fill="#000" opacity={0.1} transform="translate(8 10)" />
      <polygon points={`${SB.join(',')} ${SC.join(',')} ${SA.join(',')}`} fill={STK} stroke={C.ink} strokeWidth={3 / s} strokeLinejoin="round" />
      <path d="M 736 760 L 694 760 Q 720 748 726 718 Z" fill="#eadfae" stroke={C.ink} strokeWidth={2 / s} strokeLinejoin="round" />
      {lab.map(([t, p, k]) => (
        <text key={t} x={p[0]} y={p[1]} fontSize={fs * bump(f, pulses[k] ?? INF)} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{t}</text>
      ))}
      {ring && (
        <circle cx={464} cy={622} r={44 * ease(f, ringAt, 12)} fill="none" stroke="#64748b" strokeWidth={4 / s} strokeDasharray={`${14 / s} ${9 / s}`} />
      )}
    </g>
  );
};
/** The schematic bubble (fat triangle H, I, O). Original box x 1100–1700, y 370–750, centre (1400, 560). */
const BH: P = [1220, 650];
const BI: P = [1400, 470];
const BO: P = [1580, 600];
const Bubble: React.FC<{ s: number; cx: number; cy: number; conn?: number; pulse?: number[]; noTag?: boolean; showQ?: number }> = ({ s, cx, cy, conn = -1000, pulse = [], showQ = -1000 }) => {
  const f = useCurrentFrame();
  const fs = Math.ceil(52 / s);
  const sd = (k: number) => ease(f, conn + k * 12, 14);
  const fill = ease(f, conn + 36, 14);
  const q = ease(f, showQ, 10);
  const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const e1 = lerp(BH, BI, sd(0)), e2 = lerp(BI, BO, sd(1)), e3 = lerp(BO, BH, sd(2));
  return (
    <g transform={`translate(${cx - 1400 * s} ${cy - 560 * s}) scale(${s})`}>
      <rect x={1100} y={370} width={600} height={380} rx={32} fill="#fff" stroke="#cbd2e0" strokeWidth={3 / s} />
      <text x={1400} y={724} fontSize={Math.ceil(48 / s)} fontWeight={700} fill={MUT} textAnchor="middle" dominantBaseline="central">not to scale</text>
      <polygon points={`${BH.join(',')} ${BI.join(',')} ${BO.join(',')}`} fill={BLU} fillOpacity={0.25 * fill} />
      <line x1={BH[0]} y1={BH[1]} x2={e1[0]} y2={e1[1]} stroke={BLU} strokeWidth={4 / s} strokeLinecap="round" />
      <line x1={BI[0]} y1={BI[1]} x2={e2[0]} y2={e2[1]} stroke={BLU} strokeWidth={4 / s} strokeLinecap="round" />
      <line x1={BO[0]} y1={BO[1]} x2={e3[0]} y2={e3[1]} stroke={BLU} strokeWidth={4 / s} strokeLinecap="round" />
      <text x={1400} y={600} fontSize={Math.ceil(56 / s)} fontWeight={900} fill={BLU} textAnchor="middle" dominantBaseline="central" opacity={q}>? area</text>
      {([['H', BH, ORG, -52, 8], ['I', BI, GRN, 0, -42], ['O', BO, VIO, 52, 0]] as [string, P, string, number, number][]).map(([t, p, col, dx, dy], k) => (
        <g key={t}>
          <circle cx={p[0]} cy={p[1]} r={15} fill={col} stroke="#fff" strokeWidth={3} />
          <text x={p[0] + dx} y={p[1] + dy} fontSize={fs * bump(f, pulse[k] ?? INF)} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central" style={{ fontStyle: t === 'I' ? 'normal' : 'italic' }}>{t}</text>
        </g>
      ))}
    </g>
  );
};
/** Ring on the sticker and the connector to the bubble (screen coordinates). */
const Connector: React.FC<{ st: { s: number; tx: number; ty: number }; bu: { s: number; cx: number; cy: number }; start: number }> = ({ st, bu, start }) => {
  const f = useCurrentFrame();
  const rc: P = [st.tx + 464 * st.s, st.ty + 622 * st.s];
  const tg: P = [bu.cx - 300 * bu.s, bu.cy + 0 * bu.s];
  const d = Math.hypot(tg[0] - rc[0], tg[1] - rc[1]);
  const u: P = [(tg[0] - rc[0]) / d, (tg[1] - rc[1]) / d];
  const r = 44 * st.s;
  const a: P = [rc[0] + u[0] * r, rc[1] + u[1] * r];
  const p = ease(f, start, 18);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (tg[0] - a[0]) * p} y2={a[1] + (tg[1] - a[1]) * p} stroke="#64748b" strokeWidth={3} strokeDasharray="10 8" />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const conn = wf(scene, 0, 'connect');
  const ar = wf(scene, 0, 'area');
  return (
    <>
      <Svg>
        <Sticker s={1} tx={0} ty={0} ring ringAt={0} />
        <Connector st={{ s: 1, tx: 0, ty: 0 }} bu={{ s: 1, cx: 1400, cy: 560 }} start={0} />
        <Bubble s={1} cx={1400} cy={560} conn={conn} showQ={ar} />
      </Svg>
      <Chip x={60} y={150} start={wf(scene, 0, 'jasmine')} color={VIO} soft size={48}>Jasmine's sticker</Chip>
    </>
  );
};

// ---------- question ----------
const ST = { s: 0.78, tx: 20, ty: 200 };
const BU = { s: 0.85, cx: 1410, cy: 640 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const st = { s: 1 + (ST.s - 1) * k, tx: ST.tx * k, ty: ST.ty * k };
  const bu = { s: 1 + (BU.s - 1) * k, cx: 1400 + (BU.cx - 1400) * k, cy: 560 + (BU.cy - 560) * k };
  const side = [wf(scene, 1, 'thirteen'), wf(scene, 1, 'fourteen'), wf(scene, 1, 'fifteen')];
  const pulses = [wf(scene, 4, 'forty-eight'), wf(scene, 4, 'thirty-two'), wf(scene, 4, 'sixteen'), wf(scene, 4, 'eight'), wf(scene, 4, 'four')];
  return (
    <>
      <QCard y={110} w={1800} m={wf(scene, 1, 'sides')} o={wf(scene, 2, 'circumcenter')} i={wf(scene, 2, 'incenter')} h={wf(scene, 2, 'orthocenter')} area={wf(scene, 3, 'area')} />
      <ChoiceRow x={60} y={282} pulses={pulses} />
      <Svg>
        <Sticker {...st} pulses={[side[0], side[1], side[2]]} ring ringAt={0} />
        <Connector st={st} bu={bu} start={0} />
        <Bubble {...bu} showQ={-1000} pulse={[wf(scene, 2, 'orthocenter'), wf(scene, 2, 'incenter'), wf(scene, 2, 'circumcenter')]} />
      </Svg>
    </>
  );
};

// ---------- asked: three generic definitions ----------
type Tri = [P, P, P];
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const centersOf = ([a, b, c]: Tri) => {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const ux = ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) + (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) + (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
  const uy = ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) + (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) + (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
  const O: P = [ux, uy];
  const la = dist(b, c), lb = dist(a, c), lc = dist(a, b);
  const per = la + lb + lc;
  const I: P = [(la * a[0] + lb * b[0] + lc * c[0]) / per, (la * a[1] + lb * b[1] + lc * c[1]) / per];
  const H: P = [a[0] + b[0] + c[0] - 2 * ux, a[1] + b[1] + c[1] - 2 * uy];
  const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
  const foot = (p: P, q: P, r: P): P => {
    const dx = r[0] - q[0], dy = r[1] - q[1];
    const t = ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy);
    return [q[0] + t * dx, q[1] + t * dy];
  };
  return { O, I, H, R: dist(O, a), r: (2 * area) / per, foot };
};
const GEN: Tri = [[18, -130], [-85, 100], [80, 100]];
const Icon: React.FC<{ cx: number; cy: number; kind: 'O' | 'I' | 'H'; start: number; draw: number; dot: number }> = ({ cx, cy, kind, start, draw, dot }) => {
  const f = useCurrentFrame();
  const cs = centersOf(GEN);
  const col = kind === 'O' ? VIO : kind === 'I' ? GRN : ORG;
  const pt = (p: P): P => [cx + p[0], cy + p[1]];
  const [a, b, c] = GEN.map(pt) as Tri;
  const ctr = pt(kind === 'O' ? cs.O : kind === 'I' ? cs.I : cs.H);
  const e = ease(f, draw, 26);
  return (
    <>
      <Fade start={start}>
        <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill={STK} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      </Fade>
      {kind === 'O' && f >= draw && <circle cx={ctr[0]} cy={ctr[1]} r={cs.R * e} fill="none" stroke={VIO} strokeWidth={5} />}
      {kind === 'I' && f >= draw && <circle cx={ctr[0]} cy={ctr[1]} r={cs.r * e} fill="none" stroke={GRN} strokeWidth={5} />}
      {kind === 'H' && ([[a, b, c], [b, a, c], [c, a, b]] as Tri[]).map(([v, p, q], k) => {
        const ft = cs.foot(v, p, q);
        return <Seg key={k} a={v} b={[ft[0], ft[1]]} start={draw + k * 6} dur={20} color={ORG} w={5} dash="14 9" />;
      })}
      <Dot p={ctr} start={dot} color={col} r={11} />
    </>
  );
};
const Pill: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => (
  <Chip x={x} y={y} center start={start} color={color} size={48}>{children}</Chip>
);
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1800} />
    <ChoiceRow x={60} y={282} />
    <Svg>
      <Sticker s={0.62} tx={20} ty={310} />
      <Icon cx={770} cy={620} kind="O" start={0} draw={wf(scene, 0, 'circle')} dot={wf(scene, 0, 'corners')} />
      <Icon cx={1210} cy={620} kind="I" start={at(scene, 1)} draw={wf(scene, 1, 'touching')} dot={wf(scene, 1, 'sides')} />
      <Icon cx={1650} cy={620} kind="H" start={wf(scene, 1, 'h', 0, -12)} draw={wf(scene, 1, 'altitudes')} dot={wf(scene, 1, 'meet')} />
    </Svg>
    <Pill x={770} y={770} start={wf(scene, 0, 'circumcenter')} color={VIO}>circumcenter <VI>O</VI></Pill>
    <Pill x={1210} y={770} start={wf(scene, 1, 'incenter')} color={GRN}>incenter <VI>I</VI></Pill>
    <Pill x={1650} y={770} start={wf(scene, 1, 'h')} color={ORG}>orthocenter <VI>H</VI></Pill>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={110} w={1240} />
    <ChoiceRow x={60} y={335} />
    <Svg>
      <Sticker s={0.62} tx={40} ty={300} />
    </Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- the solution grid (true scale, 40 px per unit) ----------
const GX = (x: number) => 150 + 40 * x;
const GY = (y: number) => 760 - 40 * y;
const GP = (x: number, y: number): P => [GX(x), GY(y)];
const PA = GP(5, 12), PB = GP(0, 0), PC = GP(14, 0), PD = GP(5, 0);
const PI = GP(6, 4), PO = GP(7, 33 / 8), PH = GP(5, 15 / 4), PG = GP(19 / 3, 4);
const TRI: P[] = [PA, PB, PC];

const GridBase: React.FC<{ start?: number; faint?: number }> = ({ start = 0, faint = 1 }) => {
  const xs = Array.from({ length: 15 }, (_, i) => i);
  const ys = Array.from({ length: 13 }, (_, i) => i);
  return (
    <>
      <Fade start={start} to={faint}>
        {xs.map((x) => <line key={`x${x}`} x1={GX(x)} y1={GY(0)} x2={GX(x)} y2={GY(12)} stroke="#dfe3ee" strokeWidth={x % 5 === 0 ? 2.4 : 1.2} />)}
        {ys.map((y) => <line key={`y${y}`} x1={GX(0)} y1={GY(y)} x2={GX(14)} y2={GY(y)} stroke="#dfe3ee" strokeWidth={y % 4 === 0 ? 2.4 : 1.2} />)}
      </Fade>
      <Poly pts={TRI} fill={STK} fillOp={0.7} stroke={C.ink} w={5} start={start} />
    </>
  );
};
const Vtx: React.FC<{ a?: number; b?: number; c?: number; aTxt?: string; bTxt?: string; cTxt?: string }> = ({ a = 0, b = 0, c = 0, aTxt = 'A', bTxt = 'B', cTxt = 'C' }) => (
  <>
    <Txt x={PA[0]} y={PA[1] - 40} start={a} anchor="middle">{aTxt}</Txt>
    <Txt x={PB[0] - 20} y={PB[1] + 38} start={b} anchor="middle">{bTxt}</Txt>
    <Txt x={PC[0] + 20} y={PC[1] + 38} start={c} anchor="middle">{cTxt}</Txt>
  </>
);
/** Pins of the three centers' coordinates (bottom right) until the zoom inset takes over. */
const PinRow: React.FC<{ i?: number; o?: number; h?: number; end?: number }> = ({ i = INF, o = INF, h = INF, end = INF }) => (
  <>
    <Eq x={800} y={690} start={i} end={end} tex={T`${gc(GRN, 'I')}\,(6,\ 4)`} size={56} />
    <Eq x={1120} y={650} start={o} end={end} tex={T`${gc(VIO, 'O')}\,(7,\ \dfrac{33}{8})`} size={56} />
    <Eq x={1520} y={650} start={h} end={end} tex={T`${gc(ORG, 'H')}\,(5,\ \dfrac{15}{4})`} size={56} />
  </>
);
/** Letters next to the (overlapping) true dots of the cluster. */
const CLUSTER_LET: Record<string, P> = { I: [PI[0] - 26, PI[1] + 44], O: [PO[0] + 38, PO[1] - 42], H: [PH[0] - 40, PH[1] - 24] };

const SolGrid: SceneComponent = ({ scene }) => {
  const g = wf(scene, 0, 'coordinates');
  const alt = wf(scene, 1, 'two');
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  return (
    <>
      <Svg>
        <GridBase start={g - 4} />
        <Dot p={PB} start={l(0, 'b')} color={C.ink} r={8} />
        <Dot p={PC} start={l(0, 'c')} color={C.ink} r={8} />
        <Txt x={PB[0]} y={PB[1] + 42} start={l(0, 'zero', 0, 0, 1)} anchor="middle">B (0, 0)</Txt>
        <Txt x={PC[0] + 10} y={PC[1] + 42} start={l(0, 'zero', 0, 0, 2)} anchor="middle">C (14, 0)</Txt>
        <Seg a={PA} b={PD} start={alt} dur={20} color={MUT} w={4} dash="12 8" />
        <Dot p={PA} start={l(1, 'a')} color={C.ink} r={8} />
        <Poly pts={[PA, PB, PD]} fill={VIO} fillOp={0.14} start={l(1, 'five')} />
        <Poly pts={[PA, PD, PC]} fill={BLU} fillOp={0.14} start={l(1, 'nine')} />
        <Txt x={PA[0]} y={PA[1] - 42} start={l(1, 'twelve', 0, 0, 1)} anchor="middle">A (5, 12)</Txt>
        <Txt x={250} y={722} start={l(1, 'five')} color={VIO}>5</Txt>
        <Txt x={392} y={520} start={l(1, 'twelve')} color={C.ink}>12</Txt>
        <Txt x={205} y={503} start={l(1, 'thirteen')} color={VIO}>13</Txt>
        <Txt x={530} y={722} start={l(1, 'nine')} color={BLU}>9</Txt>
        <Txt x={574} y={494} start={l(1, 'fifteen')} color={BLU}>15</Txt>
      </Svg>
      <EqSplit x={800} y={150} parts={[[T`5,`, l(1, 'five')], [T`12,`, l(1, 'twelve')], [T`13`, l(1, 'thirteen')]]} color={VIO} />
      <EqSplit x={800} y={250} parts={[[T`9,`, l(1, 'nine')], [T`12,`, l(1, 'twelve', 0, 0, 1)], [T`15`, l(1, 'fifteen')]]} color={BLU} />
      <EqSplit x={800} y={370} parts={[[T`5 + 9 = 14`, l(1, 'so')]]} />
    </>
  );
};

// ---------- sol1-i: the incenter ----------
const footOn = (p: P, q: P, r: P): P => {
  const dx = r[0] - q[0], dy = r[1] - q[1];
  const t = ((p[0] - q[0]) * dx + (p[1] - q[1]) * dy) / (dx * dx + dy * dy);
  return [q[0] + t * dx, q[1] + t * dy];
};
const SolI: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const feet: P[] = [footOn(PI, PB, PC), footOn(PI, PA, PB), footOn(PI, PC, PA)];
  const rLab: P[] = [[PI[0] + 36, (PI[1] + feet[0][1]) / 2 + 4], [(PI[0] + feet[1][0]) / 2 - 2, (PI[1] + feet[1][1]) / 2 - 34], [(PI[0] + feet[2][0]) / 2 + 22, (PI[1] + feet[2][1]) / 2 - 30]];
  const rAt = l(1, 'radius');
  const t6 = l(3, 'six');
  return (
    <>
      <Svg>
        <GridBase faint={0.5} />
        <Vtx a={0} b={0} c={0} />
        <Seg a={PA} b={PD} start={l(0, 'times')} end={l(1, 'corner')} dur={18} color={MUT} w={4} dash="12 8" />
        <Txt x={392} y={520} start={l(0, 'twelve')} end={l(1, 'corner')}>12</Txt>
        <Txt x={430} y={812} start={l(0, 'fourteen')} end={l(1, 'corner')}>14</Txt>
        {/* slices */}
        <Poly pts={[PI, PA, PB]} fill="#06b6d4" fillOp={0.18} start={l(1, 'corner')} />
        <Poly pts={[PI, PB, PC]} fill="#ec4899" fillOp={0.14} start={l(1, 'corner')} />
        <Poly pts={[PI, PC, PA]} fill={BLU} fillOp={0.16} start={l(1, 'corner')} />
        <Seg a={PI} b={PA} start={l(1, 'each')} dur={14} color={GRN} w={3} />
        <Seg a={PI} b={PB} start={l(1, 'each', 0, 4)} dur={14} color={GRN} w={3} />
        <Seg a={PI} b={PC} start={l(1, 'each', 0, 8)} dur={14} color={GRN} w={3} />
        {feet.map((ft, k) => <Seg key={k} a={PI} b={ft} start={rAt - 8 + k * 3} dur={14} color={GRN} w={6} />)}
        {rLab.map((p, k) => <Txt key={k} x={p[0]} y={p[1]} start={rAt + k * 3} color={GRN} italic>r</Txt>)}
        <Dot p={PI} start={l(1, 'i')} color={GRN} r={8} />
        <Fade start={l(3, 'the')}>
          <circle cx={PI[0]} cy={PI[1]} r={160} fill="none" stroke={GRN} strokeWidth={4} />
        </Fade>
        {/* tangent length bracket */}
        <Seg a={[PB[0], 790]} b={[GX(6), 790]} start={l(3, 'thirteen')} dur={24} color={C.ink} w={5} />
        <Txt x={GX(3)} y={832} start={t6}>6</Txt>
        <Seg a={[GX(6), PB[1]]} b={PI} start={l(3, 'four')} dur={18} color={GRN} w={6} />
        <Txt x={CLUSTER_LET.I[0]} y={CLUSTER_LET.I[1]} start={l(3, 'point')} color={GRN}>I</Txt>
        <Dot p={PI} start={l(3, 'point')} color={GRN} r={9} />
      </Svg>
      <EqSplit x={800} y={150} end={l(3, 'the')} parts={[[T`\dfrac{1}{2} \times 14 \times 12 =`, l(0, 'one')], [T`84`, l(0, 'eighty-four')]]} />
      <EqSplit x={800} y={290} end={l(3, 'the')} parts={[[T`13 + 14 + 15 =`, l(2, 'bases')], [T`42`, l(2, 'forty-two')]]} />
      <EqSplit x={800} y={390} end={l(3, 'the')} parts={[[T`84 =`, l(2, 'eighty-four')], [T`21 \times r`, l(2, 'twenty-one')]]} />
      <Chip x={800} y={500} end={l(3, 'the')} start={l(2, 'radius', 0, 0, 1)} color={GRN} size={56}><Tex tex={T`r = 4`} size={60} color="#fff" /></Chip>
      <EqSplit x={800} y={150} parts={[[T`\dfrac{13 + 14 - 15}{2} =`, l(3, 'thirteen')], [T`6`, l(3, 'six')]]} />
      <PinRow i={l(3, 'point')} />
    </>
  );
};

// ---------- sol1-o: the circumcenter ----------
const SolO: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const x7 = GX(7);
  const slideAt = at(scene, 1);
  const sl = ease(f, slideAt, 40);
  const oy = GY(8) + (PO[1] - GY(8)) * sl; // slides down x = 7
  const oPos: P = [x7, f < slideAt ? GY(8) : oy];
  const settled = f >= l(2, 'o', 0, 0, 0);
  return (
    <>
      <Svg>
        <GridBase faint={0.5} />
        <Vtx a={0} b={0} c={0} />
        <Dot p={PI} color={GRN} r={8} />
        <Txt x={CLUSTER_LET.I[0]} y={CLUSTER_LET.I[1]} color={GRN}>I</Txt>
        <Seg a={[x7, PB[1]]} b={[x7, GY(9.6)]} start={l(0, 'above')} dur={22} color={VIO} w={5} dash="14 9" />
        <Seg a={[PB[0], 790]} b={[x7, 790]} start={l(0, 'seven')} dur={20} color={C.ink} w={5} />
        <Txt x={GX(3.5)} y={832} start={l(0, 'seven')}>7 across</Txt>
        {/* O slides down x = 7, with segments to B and A */}
        <Seg a={oPos} b={PB} start={l(1, 'from')} dur={1} color={VIO} w={5} />
        <Seg a={oPos} b={PA} start={l(1, 'from')} dur={1} color={VIO} w={5} />
        <Dot p={oPos} start={l(0, 'above')} end={l(2, 'and')} color={VIO} r={9} hollow />
        {/* legs of the two right triangles */}
        <Seg a={[x7, PB[1]]} b={oPos} start={l(1, 'forty-nine', 0, -10)} dur={1} color={VIO} w={4} dash="6 6" />
        <Seg a={PA} b={[x7, PA[1]]} start={l(1, 'four', 0, -14)} dur={14} color={VIO} w={4} dash="6 6" />
        <Seg a={[x7, PA[1]]} b={oPos} start={l(1, 'four', 0, -14)} dur={1} color={VIO} w={4} dash="6 6" />
        <Txt x={x7 + 34} y={(PB[1] + PO[1]) / 2} start={l(1, 'forty-nine', 1)} color={VIO} italic>y</Txt>
        <Txt x={x7 + 34} y={PA[1] - 10} start={l(1, 'four')} color={VIO}>2</Txt>
        <Dot p={PO} start={l(2, 'and')} color={VIO} r={8} />
        <Txt x={CLUSTER_LET.O[0]} y={CLUSTER_LET.O[1]} start={l(2, 'o')} color={VIO} italic>O</Txt>
        {settled && <circle cx={0} cy={0} r={0} />}
      </Svg>
      <EqSplit x={800} y={150} parts={[[T`49 + y^2`, l(1, 'forty-nine')], [T`=`, l(1, 'equals')], [T`4 +`, l(1, 'four')], [T`(12 - y)^2`, l(1, 'twelve')]]} />
      <Label x={800} y={250} center={false} start={l(1, 'forty-nine')} color={MUT}>49 = 7²</Label>
      <Label x={1130} y={250} center={false} start={l(1, 'four')} color={MUT}>4 = 2²</Label>
      <EqSplit x={800} y={350} parts={[[T`24y =`, l(2, 'twenty-four')], [T`99`, l(2, 'ninety-nine')]]} />
      <PinRow i={0} o={l(2, 'seven')} />
    </>
  );
};

// ---------- sol1-h: the orthocenter, from similar triangles ----------
const arc = (c: P, r: number, a0: number, a1: number): string => {
  const p0: P = [c[0] + r * Math.cos(a0), c[1] + r * Math.sin(a0)];
  const p1: P = [c[0] + r * Math.cos(a1), c[1] + r * Math.sin(a1)];
  return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${p1[0]} ${p1[1]}`;
};
const SolH: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const sim = l(1, 'triangles');
  const m3 = at(scene, 2);
  const th = Math.atan2(0.75, 1); // 36.87 degrees
  return (
    <>
      <Svg>
        <GridBase faint={0.5} />
        <Vtx />
        <Dot p={PI} color={GRN} r={8} />
        <Txt x={CLUSTER_LET.I[0]} y={CLUSTER_LET.I[1]} color={GRN}>I</Txt>
        <Dot p={PO} color={VIO} r={8} />
        <Txt x={CLUSTER_LET.O[0]} y={CLUSTER_LET.O[1]} color={VIO} italic>O</Txt>
        <Seg a={PA} b={PD} start={l(0, 'drops')} dur={30} color={ORG} w={6} dash="14 9" />
        <Txt x={PD[0]} y={PD[1] + 40} start={l(0, 'to')} end={m3} anchor="middle">D (5, 0)</Txt>
        <Txt x={PD[0]} y={PD[1] + 40} start={m3} anchor="middle">D</Txt>
        <Dot p={PD} start={l(0, 'to')} color={C.ink} r={7} />
        <Poly pts={[PH, PD, PB]} fill={ORG} fillOp={0.22} start={sim} />
        <Poly pts={[PC, PD, PA]} fill={VIO} fillOp={0.14} start={sim + 4} />
        {/* right angle marks at D */}
        <Fade start={l(1, 'angles')}>
          <path d={`M ${PD[0] - 22} ${PD[1]} L ${PD[0] - 22} ${PD[1] - 22} L ${PD[0]} ${PD[1] - 22}`} fill="none" stroke={C.ink} strokeWidth={3} />
          <path d={`M ${PD[0] + 22} ${PD[1]} L ${PD[0] + 22} ${PD[1] - 22} L ${PD[0]} ${PD[1] - 22}`} fill="none" stroke={C.ink} strokeWidth={3} />
        </Fade>
        <Seg a={PB} b={PH} start={l(1, 'angles')} dur={14} color={ORG} w={4} />
        <Seg a={PH} b={[508, 491]} start={l(1, 'angles')} dur={14} color={ORG} w={4} dash="10 8" />
        <Fade start={l(1, 'angles')}>
          <path d="M 490.4 504.2 L 477.2 486.6 L 494.8 473.4" fill="none" stroke={C.ink} strokeWidth={3} />
        </Fade>
        <Fade start={l(1, 'h')}>
          <path d={arc(PB, 70, 0, -th)} fill="none" stroke={C.ink} strokeWidth={5} />
          <path d={arc(PB, 82, 0, -th)} fill="none" stroke={C.ink} strokeWidth={5} />
        </Fade>
        <Fade start={l(1, 'c')}>
          <path d={arc(PA, 70, Math.PI / 2 - th, Math.PI / 2)} fill="none" stroke={C.ink} strokeWidth={5} />
          <path d={arc(PA, 82, Math.PI / 2 - th, Math.PI / 2)} fill="none" stroke={C.ink} strokeWidth={5} />
        </Fade>
        <Dot p={PH} start={l(1, 'h')} color={ORG} r={8} />
        <Txt x={CLUSTER_LET.H[0]} y={CLUSTER_LET.H[1]} start={l(1, 'h')} color={ORG} italic>H</Txt>
        <Txt x={252} y={738} start={m3} color={ORG}>5</Txt>
        <Txt x={532} y={738} start={l(2, 'nine')} color={VIO}>9</Txt>
        <Txt x={392} y={520} start={l(2, 'twelve')} color={VIO}>12</Txt>
        <Txt x={398} y={690} start={l(2, 'h')} color={ORG}>HD</Txt>
      </Svg>
      <Chip x={800} y={130} start={sim + 6} color={ORG} soft size={52}>similar triangles</Chip>
      <Eq x={1330} y={130} start={l(1, 'ninety')} tex={T`90^\circ - C`} size={60} />
      <EqSplit x={800} y={260} parts={[[T`\dfrac{HD}{5} =`, l(2, 'so')], [T`\dfrac{9}{12}`, l(2, 'nine')]]} />
      <EqSplit x={800} y={420} parts={[[T`HD =`, l(2, 'is')], [T`\dfrac{15}{4}`, l(2, 'fifteen')]]} />
      <PinRow i={0} o={0} h={l(2, 'five', 0, 0, 1)} />
    </>
  );
};

// ---------- the zoom inset (from sol1-area on: the main figure shrinks to the bottom-left, rows go in the left column) ----------
const IX = (x: number) => 1000 + 300 * (x - 5);
const IY = (y: number) => 520 - 900 * (y - 3.7);
const IPH: P = [IX(5), IY(15 / 4)], IPI: P = [IX(6), IY(4)], IPO: P = [IX(7), IY(33 / 8)], IPG: P = [IX(19 / 3), IY(4)];
const PANEL = { x: 860, y: 100, w: 1020, h: 520 };
const FS = { s: 0.5, tx: 5, ty: 440 };
const SmallFig: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g transform={`translate(${FS.tx} ${FS.ty}) scale(${FS.s})`}>
    <GridBase faint={0.5} />
    {children}
  </g>
);
const Inset: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14);
  const rx0 = GX(4.7), rx1 = GX(7.3), ry0 = GY(4.2), ry1 = GY(3.6);
  const a: P = [FS.tx + FS.s * rx1, FS.ty + FS.s * ((ry0 + ry1) / 2)];
  return (
    <>
      <g transform={`translate(${FS.tx} ${FS.ty}) scale(${FS.s})`}>
        <Fade start={start}>
          <rect x={rx0} y={ry0} width={rx1 - rx0} height={ry1 - ry0} fill="none" stroke={MUT} strokeWidth={6} strokeDasharray="14 10" />
        </Fade>
      </g>
      <Fade start={start}>
        <line x1={a[0]} y1={a[1]} x2={PANEL.x} y2={PANEL.y + PANEL.h} stroke={MUT} strokeWidth={2.5} strokeDasharray="8 6" />
      </Fade>
      <g opacity={o}>
        <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={28} fill="#fff" stroke="#cbd2e0" strokeWidth={3} />
        {[5, 6, 7].map((x) => <line key={x} x1={IX(x)} y1={PANEL.y + 50} x2={IX(x)} y2={PANEL.y + PANEL.h - 12} stroke="#dfe3ee" strokeWidth={3} />)}
        <line x1={PANEL.x + 52} y1={IY(4)} x2={PANEL.x + PANEL.w - 16} y2={IY(4)} stroke="#dfe3ee" strokeWidth={3} />
        {[5, 6].map((x) => <text key={x} x={IX(x) + 38} y={PANEL.y + 32} fontSize={48} fontWeight={700} fill={MUT} textAnchor="middle" dominantBaseline="central">{x}</text>)}
        <text x={PANEL.x + 28} y={IY(4)} fontSize={48} fontWeight={700} fill={MUT} textAnchor="middle" dominantBaseline="central">4</text>
        <text x={PANEL.x + PANEL.w - 24} y={PANEL.y + PANEL.h - 36} fontSize={48} fontWeight={700} fill={MUT} textAnchor="end" dominantBaseline="central">stretched ×3 up-down</text>
      </g>
    </>
  );
};
const InsetPins: React.FC<{ hOp?: number }> = ({ hOp = 1 }) => (
  <>
    <Eq x={1015} y={492} start={0} op={hOp} tex={T`${gc(ORG, 'H')}\,(5,\ \dfrac{15}{4})`} size={48} />
    <Eq x={1230} y={172} center start={0} tex={T`${gc(GRN, 'I')}\,(6,\ 4)`} size={48} />
    <Eq x={1618} y={108} start={0} tex={T`${gc(VIO, 'O')}\,(7,\ \dfrac{33}{8})`} size={48} />
  </>
);
const RoundChip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${color}`, borderRadius: 28, padding: '4px 28px', transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

// ---------- sol1-area: measure from H ----------
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const end = lineEnd(scene, 3);
  const flash = f >= end ? Math.max(0, 1 - (f - end) / 24) : 0;
  const triPts = [IPH, IPI, IPO];
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Svg>
        <SmallFig />
        <Inset start={0} />
        {/* legs */}
        <Seg a={IPH} b={[IPI[0], IPH[1]]} start={l(0, 'one')} dur={14} color={GRN} w={4} dash="9 7" />
        <Seg a={[IPI[0], IPH[1]]} b={IPI} start={l(0, 'quarter')} dur={14} color={GRN} w={4} dash="9 7" />
        <Seg a={[IPI[0], IPH[1]]} b={[IPO[0], IPH[1]]} start={l(0, 'two')} dur={14} color={VIO} w={4} dash="9 7" />
        <Seg a={[IPO[0], IPH[1]]} b={IPO} start={l(0, 'eighths')} dur={14} color={VIO} w={4} dash="9 7" />
        <Poly pts={triPts} fill={BLU} fillOp={0.25} stroke={BLU} w={4} start={end} />
        <Fade start={end}><polygon points={triPts.map((p) => p.join(',')).join(' ')} fill={BLU} opacity={flash * 0.4} /></Fade>
        <Seg a={IPH} b={IPI} start={l(0, 'point')} dur={14} color={GRN} w={6} />
        <Seg a={IPH} b={IPO} start={l(0, 'o')} dur={14} color={VIO} w={6} />
        <Seg a={IPI} b={IPO} start={end} dur={10} color={BLU} w={4} />
        <Dot p={IPH} color={ORG} r={10} />
        <Dot p={IPI} color={GRN} r={10} />
        <Dot p={IPO} color={VIO} r={10} />
      </Svg>
      <InsetPins />
      <Win from={0} to={L2}>
        <EqSplit x={60} y={140} parts={[[T`H \to I:`, l(0, 'point')], [T`1 \text{ right},`, l(0, 'one')], [T`\dfrac{1}{4} \text{ up}`, l(0, 'quarter')]]} color={GRN} size={52} />
        <EqSplit x={60} y={310} parts={[[T`H \to O:`, l(0, 'o')], [T`2 \text{ right},`, l(0, 'two')], [T`\dfrac{3}{8} \text{ up}`, l(0, 'three')]]} color={VIO} size={52} />
      </Win>
      <Win from={L2} to={L3}>
        <Eq x={60} y={140} start={l(1, 'cross')} tex={T`\text{Area} = \dfrac{1}{2}\,\bigl|\,${gc(VIO, 'x_1')}${gc(GRN, 'y_2')} - ${gc(GRN, 'x_2')}${gc(VIO, 'y_1')}\bigr|`} size={52} />
        <EqSplit x={60} y={310} parts={[[T`${gc(VIO, '2')} \times ${gc(GRN, '\\dfrac{1}{4}')} =`, l(1, 'two')], [T`\dfrac{1}{2}`, l(1, 'half')]]} size={52} />
        <EqSplit x={60} y={450} parts={[[T`${gc(GRN, '1')} \times ${gc(VIO, '\\dfrac{3}{8}')} =`, l(1, 'one', 0, 0, 1)], [T`\dfrac{3}{8}`, l(1, 'three', 0, 6)]]} size={52} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={60} y={140} parts={[[T`\dfrac{1}{2} - \dfrac{3}{8} =`, l(2, 'one')], [T`\dfrac{1}{8}`, l(2, 'eighth')]]} size={52} />
        <RoundChip x={60} y={330} start={l(2, 'take')} end={l(3, 'one') + 6} color={BLU}><Tex tex={T`\times \dfrac{1}{2}`} size={56} color={BLU} /></RoundChip>
      </Win>
      <AnsChip x={1560} y={650} start={end} />
      <Confetti x={1560} y={730} start={end} seed={16} />
      <Chime start={end} />
    </>
  );
};

// ---------- sol2: the Euler line ----------
const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const hBack = l(5, 'g');
  const dim = f < at(scene, 0) ? 1 : f < hBack ? 0.3 : 1;
  const end = lineEnd(scene, 7);
  const L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const mids: [P, P][] = [[PA, GP(7, 0)], [PB, GP(9.5, 6)], [PC, GP(2.5, 6)]];
  const eul = l(5, 'o', 0, 0, 1);
  const g2: P = [IPO[0] + (IPH[0] - IPO[0]) * (2 / 3), IPO[1] + (IPH[1] - IPO[1]) * (2 / 3)];
  return (
    <>
      <Svg>
        <SmallFig>
          <Seg a={PA} b={PD} start={0} dur={1} color={ORG} w={6} dash="14 9" op={dim} />
          {mids.map(([a, b], k) => <Seg key={k} a={a} b={b} start={l(1, 'average') + k * 4} dur={20} color={MUT} w={5} op={0.8} />)}
          <Dot p={PG} start={l(1, 'g')} color={GRY} r={12} hollow />
        </SmallFig>
        <Inset start={0} />
        <Fade start={0} to={dim}>
          <line x1={IPH[0]} y1={IPH[1]} x2={IPI[0]} y2={IPI[1]} stroke={BLU} strokeWidth={4} />
          <line x1={IPH[0]} y1={IPH[1]} x2={IPO[0]} y2={IPO[1]} stroke={BLU} strokeWidth={4} />
          <Dot p={IPH} color={ORG} r={10} />
        </Fade>
        <line x1={IPI[0]} y1={IPI[1]} x2={IPO[0]} y2={IPO[1]} stroke={BLU} strokeWidth={4} />
        <Dot p={IPI} color={GRN} r={10} />
        <Dot p={IPO} color={VIO} r={10} />
        <Dot p={IPG} start={l(1, 'g')} color={GRY} r={10} hollow />
        <Txt x={IPG[0] + 30} y={IPG[1] + 38} start={l(1, 'g')} color={GRY} italic>G</Txt>
        {/* level line y = 4 through I and G */}
        <Seg a={[PANEL.x + 52, IPI[1]]} b={[IPG[0] + 260, IPI[1]]} start={l(2, 'g')} dur={20} color={GRY} w={4} dash="10 8" end={L6} />
        {/* bracket IG with 1/3 */}
        <Seg a={[IPI[0], IPI[1] + 36]} b={[IPG[0], IPI[1] + 36]} start={l(2, 'flat')} dur={14} color={C.ink} w={5} end={L6} />
        {/* bracket from the level line up to O: 1/8 */}
        <Seg a={[IPO[0], IPI[1]]} b={[IPO[0], IPO[1]]} start={l(3, 'sits')} dur={14} color={C.ink} w={5} end={L6} />
        <Poly pts={[IPI, IPG, IPO]} fill="#9aa3b5" fillOp={0.5} start={l(3, 'triangle')} end={L6} />
        {/* the Euler line O-H through G, in thirds */}
        <Seg a={IPO} b={IPH} start={eul} dur={22} color={GRY} w={5} />
        <Fade start={l(5, 'third')}>
          <circle cx={g2[0]} cy={g2[1]} r={9} fill="#fff" stroke={GRY} strokeWidth={4} />
        </Fade>
        <Txt x={(IPO[0] + IPG[0]) / 2 + 36} y={(IPO[1] + IPG[1]) / 2 - 12} start={l(5, 'way')} end={L7} color={GRY}>1</Txt>
        <Txt x={(IPG[0] + IPH[0]) / 2 - 14} y={(IPG[1] + IPH[1]) / 2 + 40} start={l(5, 'way', 0, 8)} end={L7} color={GRY}>2</Txt>
        {/* triangle OIH again, base OH = 3 x OG */}
        <Poly pts={[IPH, IPI, IPO]} fill={BLU} fillOp={0.25} stroke={BLU} w={4} start={l(6, 'same')} />
        <Fade start={l(6, 'point')} end={l(6, 'point', 0, 40)}>
          <circle cx={IPI[0]} cy={IPI[1]} r={28} fill="none" stroke={GRN} strokeWidth={5} />
        </Fade>
      </Svg>
      <InsetPins hOp={dim} />
      <Eq x={IPG[0] - 60} y={IPI[1] + 58} center start={l(2, 'third')} end={L6} tex={T`\dfrac{1}{3}`} size={60} />
      <Eq x={IPO[0] + 90} y={IPO[1] + 100} center start={l(3, 'eighth')} end={L6} tex={T`\dfrac{1}{8}`} size={60} />
      <Chip x={900} y={650} start={0} end={l(1, 'the')} color={C.ink} soft size={52}>skip <VI>H</VI>: a faster way</Chip>
      <Win from={at(scene, 1)} to={L4}>
        <Eq x={60} y={140} start={l(1, 'average')} tex={T`G = (\dfrac{0 + 14 + 5}{3},\ \dfrac{0 + 0 + 12}{3})`} size={48} />
        <Eq x={60} y={320} start={l(1, 'nineteen')} tex={T`G = (\dfrac{19}{3},\ 4)`} size={52} />
      </Win>
      <Win from={L4} to={L7}>
        <EqSplit x={60} y={140} parts={[[T`\dfrac{1}{2}`, l(3, 'half')], [T`\times \dfrac{1}{3}`, l(3, 'third')], [T`\times \dfrac{1}{8}`, l(3, 'eighth', 0, 0, 1)]]} size={52} />
        <EqSplit x={60} y={310} parts={[[T`=`, l(4, 'one')], [T`\dfrac{1}{48}`, l(4, 'forty-eight')]]} color={MUT} size={52} />
      </Win>
      <Win from={L6} to={L7}>
        <Chip x={900} y={650} start={l(5, 'third')} color={GRY} soft size={52}><Tex tex={T`OG : GH = 1 : 2`} size={56} color={GRY} /></Chip>
      </Win>
      <Win from={L7} to={L8}>
        <Chip x={900} y={650} start={l(6, 'three')} color={BLU} soft size={52}>base <VI>OH</VI> = 3 × <VI>OG</VI></Chip>
        <EqSplit x={60} y={140} parts={[[T`3 \times`, l(6, 'three', 0, 0, 1)], [T`\dfrac{1}{48}`, l(6, 'forty-eight')]]} size={52} />
      </Win>
      <Win from={L8} to={INF}>
        <Eq x={60} y={140} start={l(7, 'one')} tex={T`3 \times \dfrac{1}{48} =`} size={52} color={MUT} />
      </Win>
      <AnsChip x={1560} y={650} start={end} />
      <Confetti x={1560} y={730} start={end} seed={17} />
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; shakeEnd?: number; strike: number; chip: string; children: React.ReactNode }> = ({ y, start, strike, chip, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const sh = f < start + 14 ? Math.sin((f - start) * 2.2) * 10 * (1 - (f - start) / 14) : 0;
  return (
    <div style={{ position: 'absolute', left: 90, top: y, width: 1300, height: 168, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 36, padding: '0 36px', opacity: ease(f, start, 8), transform: `translateX(${sh}px)` }}>
      <div style={{ position: 'relative', background: C.card, borderRadius: 18, padding: '4px 24px', border: `4px solid ${RED}33` }}>
        <Tex tex={chip} size={56} />
        {f >= strike && <div style={{ position: 'absolute', left: 6, top: '50%', width: `${ease(f, strike, 12) * 94}%`, height: 9, borderRadius: 5, background: RED, transform: 'rotate(-8deg)' }} />}
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const Y = [125, 310, 495, 680];
  return (
    <>
      <div style={{ position: 'absolute', left: 1500, top: 125 }}>
        <div style={{ background: OK, color: '#fff', borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{1}{16}`} size={60} color="#fff" /><span style={{ fontSize: 52, fontWeight: 900 }}>✓</span>
        </div>
      </div>
      <TrapCard y={Y[0]} start={at(scene, 0)} strike={l(0, 'forgot')} chip={T`\dfrac{1}{48}`}>
        <Mark on={l(0, 'stopped')}>stopped at △<VI>IGO</VI></Mark>, forgot × 3
      </TrapCard>
      <TrapCard y={Y[1]} start={at(scene, 1)} strike={l(1, 'twice')} chip={T`\dfrac{1}{32}`}>
        <Tex tex={T`\dfrac{1}{8} \times \dfrac{1}{2} \times \dfrac{1}{2}`} size={60} />
      </TrapCard>
      <TrapCard y={Y[2]} start={at(scene, 2)} strike={l(2, 'forgets')} chip={T`\dfrac{1}{8}`}>
        <span>no <Tex tex={T`\dfrac{1}{2}`} size={60} /></span>
      </TrapCard>
      <TrapCard y={Y[3]} start={at(scene, 3)} strike={l(3, 'doubles')} chip={T`\dfrac{1}{4}`}>
        <Tex tex={T`\dfrac{1}{8} \times 2`} size={60} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number }> = ({ w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 110, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '12px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      Triangle <VI>ABC</VI> has AB = 17, BC = 28 and CA = 25. <VI>O</VI>, <VI>I</VI>, <VI>H</VI> as before. What is the area of triangle <VI>OIH</VI>?
    </div>
  );
};
// sketch (not to scale, no centers): B (300, 760), C (1000, 760), A (480, 420)
const VB: P = [300, 760], VC: P = [1000, 760], VA: P = [480, 440];
const VSketch: React.FC<{ a: number; b: number; c: number; s?: number; tx?: number; ty?: number }> = ({ a, b, c, s = 1, tx = 0, ty = 0 }) => (
  <Svg>
    <g transform={`translate(${tx} ${ty}) scale(${s})`}>
    <polygon points={[VB, VC, VA].map((p) => p.join(',')).join(' ')} fill={STK} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    <Txt size={Math.ceil(50 / s)} x={VA[0] - 120} y={(VA[1] + VB[1]) / 2 - 20} start={a}>17</Txt>
    <Txt size={Math.ceil(50 / s)} x={(VB[0] + VC[0]) / 2} y={VB[1] + 42} start={b}>28</Txt>
    <Txt size={Math.ceil(50 / s)} x={(VA[0] + VC[0]) / 2 + 60} y={(VA[1] + VC[1]) / 2 - 24} start={c}>25</Txt>
    <Txt size={Math.ceil(50 / s)} x={VA[0]} y={VA[1] - 42} italic>A</Txt>
    <Txt size={Math.ceil(50 / s)} x={VB[0] - 40} y={VB[1] + 20} italic>B</Txt>
    <Txt size={Math.ceil(50 / s)} x={VC[0] + 40} y={VC[1] + 20} italic>C</Txt>
    </g>
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  return (
    <>
      <VCard w={1800} />
      <VSketch a={l(0, 'seventeen')} b={l(0, 'twenty-eight')} c={l(0, 'twenty-five')} />
      <Chip x={1230} y={470} start={l(1, 'o')} color={VIO} size={56}>O</Chip>
      <Chip x={1380} y={470} start={l(1, 'i')} color={GRN} size={56}>I</Chip>
      <Chip x={1530} y={470} start={l(1, 'h')} color={ORG} size={56}>H</Chip>
      <Chip x={1230} y={620} start={l(1, 'what')} color={BLU} soft size={56}>area of △<VI>OIH</VI> ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} />
    <VSketch a={0} b={0} c={0} s={0.9} tx={-120} ty={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- variant-answer: grid at 26 px per unit ----------
const VX = (x: number) => 180 + 26 * x;
const VY = (y: number) => 740 - 26 * y;
const VP = (x: number, y: number): P => [VX(x), VY(y)];
const QA = VP(8, 15), QB = VP(0, 0), QC = VP(28, 0), QD = VP(8, 0);
const QI = VP(10, 6), QO = VP(14, 13 / 6), QH = VP(8, 32 / 3);
const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const end = lineEnd(scene, 6);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  return (
    <>
      <Svg>
        {Array.from({ length: 29 }, (_, x) => <line key={`x${x}`} x1={VX(x)} y1={VY(0)} x2={VX(x)} y2={VY(15)} stroke="#dfe3ee" strokeWidth={x % 4 === 0 ? 2 : 1} />)}
        {Array.from({ length: 16 }, (_, y) => <line key={`y${y}`} x1={VX(0)} y1={VY(y)} x2={VX(28)} y2={VY(y)} stroke="#dfe3ee" strokeWidth={y % 5 === 0 ? 2 : 1} />)}
        <Poly pts={[QA, QB, QC]} fill={STK} fillOp={0.6} stroke={C.ink} w={5} />
        <Txt x={QB[0] - 30} y={QB[1] + 38}>B</Txt>
        <Txt x={QC[0] + 8} y={QC[1] + 38} start={l(0, 'c')}>C (28, 0)</Txt>
        <Dot p={QC} start={l(0, 'c')} color={C.ink} r={7} />
        <Seg a={QA} b={QD} start={l(0, 'eight')} dur={20} color={MUT} w={4} dash="12 8" />
        <Poly pts={[QA, QB, QD]} fill={VIO} fillOp={0.14} start={l(0, 'eight')} end={L2} />
        <Poly pts={[QA, QD, QC]} fill={BLU} fillOp={0.14} start={l(0, 'twenty')} end={L2} />
        <Txt x={QA[0]} y={QA[1] - 42} start={l(0, 'put', 0, 0, 1)}>A (8, 15)</Txt>
        <Dot p={QA} start={l(0, 'put', 0, 0, 1)} color={C.ink} r={7} />
        {/* centers */}
        <Dot p={QI} start={l(2, 'point')} color={GRN} r={9} />
        <Txt x={QI[0] + 34} y={QI[1] - 6} start={l(2, 'point')} color={GRN}>I</Txt>
        <Dot p={QO} start={l(3, 'circumcenter')} color={VIO} r={9} />
        <Txt x={QO[0] + 36} y={QO[1] + 14} start={l(3, 'circumcenter')} color={VIO} italic>O</Txt>
        <Dot p={QH} start={l(3, 'h')} color={ORG} r={9} />
        <Txt x={QH[0] - 36} y={QH[1] + 4} start={l(3, 'h')} color={ORG} italic>H</Txt>
        <Seg a={QI} b={[QO[0], QI[1]]} start={l(4, 'o')} dur={14} color={VIO} w={4} dash="8 6" end={L6} />
        <Seg a={[QO[0], QI[1]]} b={QO} start={l(4, 'twenty-three')} dur={14} color={VIO} w={4} dash="8 6" end={L6} />
        <Seg a={QI} b={QO} start={l(4, 'o')} dur={14} color={VIO} w={5} end={L6} />
        <Seg a={QI} b={[QH[0], QI[1]]} start={l(4, 'h')} dur={14} color={ORG} w={4} dash="8 6" end={L6} />
        <Seg a={[QH[0], QI[1]]} b={QH} start={l(4, 'fourteen')} dur={14} color={ORG} w={4} dash="8 6" end={L6} />
        <Seg a={QI} b={QH} start={l(4, 'h')} dur={14} color={ORG} w={5} end={L6} />
        <Poly pts={[QH, QI, QO]} fill={BLU} fillOp={0.25} stroke={BLU} w={4} start={L6} />
      </Svg>
      <Win from={0} to={L2}>
        <EqSplit x={1000} y={150} parts={[[T`8,\ 15,\ 17`, l(0, 'eight')]]} color={VIO} />
        <EqSplit x={1000} y={260} parts={[[T`20,\ 15,\ 25`, l(0, 'twenty')]]} color={BLU} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={1000} y={260} parts={[[T`\text{area} =`, l(1, 'area')], [T`210`, l(1, 'two')]]} />
        <EqSplit x={1000} y={370} parts={[[T`s =`, l(1, 'half')], [T`35`, l(1, 'thirty-five')]]} />
        <EqSplit x={1000} y={480} parts={[[T`r =`, l(1, 'radius')], [T`6`, l(1, 'six')]]} color={GRN} />
      </Win>
      <Eq x={1000} y={150} start={l(2, 'point', 0, 0, 0)} end={INF} tex={T`${gc(GRN, 'I')}\,(10,\ 6)`} size={60} />
      <Win from={L3} to={L4}>
        <EqSplit x={1000} y={260} parts={[[T`\dfrac{17 + 28 - 25}{2} =`, l(2, 'touches')], [T`10`, l(2, 'ten')]]} size={52} />
      </Win>
      <Eq x={1000} y={260} start={l(3, 'fourteen')} tex={T`${gc(VIO, 'O')}\,(14,\ \dfrac{13}{6})`} size={60} />
      <Eq x={1000} y={430} start={l(3, 'eight')} tex={T`${gc(ORG, 'H')}\,(8,\ \dfrac{32}{3})`} size={60} />
      <Win from={L5} to={L6}>
        <EqSplit x={1040} y={590} parts={[[T`I \to O:`, l(4, 'o')], [T`4 \text{ right},`, l(4, 'four')], [T`\dfrac{23}{6} \text{ down}`, l(4, 'twenty-three')]]} color={VIO} size={52} />
        <EqSplit x={1040} y={720} parts={[[T`I \to H:`, l(4, 'h')], [T`2 \text{ left},`, l(4, 'two')], [T`\dfrac{14}{3} \text{ up}`, l(4, 'fourteen')]]} color={ORG} size={52} />
      </Win>
      <Win from={L6} to={INF}>
        <EqSplit x={1480} y={120} parts={[[T`4 \times \dfrac{14}{3} =`, l(5, 'four')], [T`\dfrac{56}{3}`, l(5, 'three')]]} size={52} />
        <EqSplit x={1480} y={270} parts={[[T`2 \times \dfrac{23}{6} =`, l(5, 'two')], [T`\dfrac{23}{3}`, l(5, 'six')]]} size={52} />
        <EqSplit x={1480} y={420} parts={[[T`\dfrac{56}{3} - \dfrac{23}{3} =`, l(5, 'minus')], [T`11`, l(5, 'eleven')]]} size={52} />
      </Win>
      <Eq x={1480} y={570} start={l(5, 'half')} tex={T`\dfrac{1}{2} \times 11 =`} size={52} />
      <VarBadge start={end} />
      <Confetti x={1250} y={730} start={end} seed={18} />
      <Chime start={end} />
    </>
  );
};
const VarBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.12, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: 1250, top: 730, transform: `translate(-50%, -50%) scale(${s})`, background: OK, color: '#fff', borderRadius: 28, padding: '10px 40px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={T`\dfrac{11}{2}`} size={96} color="#fff" />
    </div>
  );
};

// ---------- recap ----------
const MiniIcon: React.FC<{ cx: number; cy: number; kind: 'O' | 'I' | 'H'; start: number }> = ({ cx, cy, kind, start }) => {
  const f = useCurrentFrame();
  const sc = 0.62;
  const col = kind === 'O' ? VIO : kind === 'I' ? GRN : ORG;
  const cs = centersOf(GEN);
  const pt = (p: P): P => [cx + p[0] * sc, cy + p[1] * sc];
  const [a, b, c] = GEN.map(pt) as Tri;
  const ctr = pt(kind === 'O' ? cs.O : kind === 'I' ? cs.I : cs.H);
  return (
    <g opacity={ease(f, start, 10)}>
      <polygon points={[a, b, c].map((p) => p.join(',')).join(' ')} fill={STK} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      {kind === 'O' && <circle cx={ctr[0]} cy={ctr[1]} r={cs.R * sc} fill="none" stroke={VIO} strokeWidth={4} />}
      {kind === 'I' && <circle cx={ctr[0]} cy={ctr[1]} r={cs.r * sc} fill="none" stroke={GRN} strokeWidth={4} />}
      {kind === 'H' && ([[a, b, c], [b, a, c], [c, a, b]] as Tri[]).map(([v, p, q], k) => {
        const ft = cs.foot(v, p, q);
        return <line key={k} x1={v[0]} y1={v[1]} x2={ft[0]} y2={ft[1]} stroke={ORG} strokeWidth={4} strokeDasharray="10 7" />;
      })}
      <circle cx={ctr[0]} cy={ctr[1]} r={9} fill={col} />
    </g>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, s = 0, o = 0, n = 0) => wf(scene, i, p, s, o, n);
  const L2 = at(scene, 1);
  return (
    <>
      <Label x={960} y={150} start={l(0, 'corners')} end={L2} size={68} weight={900}>Corners on whole numbers?</Label>
      <Label x={960} y={250} start={l(0, 'use')} end={L2} size={60} color={GRN} weight={900}>Use coordinates</Label>
      <Svg>
        <MiniIcon cx={400} cy={520} kind="O" start={l(0, 'find')} />
        <MiniIcon cx={960} cy={520} kind="I" start={l(0, 'each')} />
        <MiniIcon cx={1520} cy={520} kind="H" start={l(0, 'center')} />
      </Svg>
      <Chip x={400} y={690} center start={l(0, 'find')} end={L2} color={VIO} size={48}>circle through corners</Chip>
      <Chip x={960} y={690} center start={l(0, 'each')} end={L2} color={GRN} size={48}>circle touching sides</Chip>
      <Chip x={1520} y={690} center start={l(0, 'center')} end={L2} color={ORG} size={48}>altitudes meet</Chip>
      <Label x={960} y={320} start={l(0, 'find')} end={L2} size={56} weight={800}>each center from its own definition</Label>
      <SignOff start={at(scene, 1, 0.1)} text="Cut out a paper triangle tonight and mark all three of its centers. Enjoy the hunt!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': SolGrid,
  'sol1-i': SolI,
  'sol1-o': SolO,
  'sol1-h': SolH,
  'sol1-area': SolArea,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sticker triangle with a magnifier bubble on the three centers. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Three Famous', <span key="u" style={{ color: VIO }}>Centers</span>]}>
    <svg width={640} height={620} viewBox="230 230 700 640" style={{ overflow: 'visible' }}>
      <polygon points={`${SB.join(',')} ${SC.join(',')} ${SA.join(',')}`} fill="#000" opacity={0.1} transform="translate(8 10)" />
      <polygon points={`${SB.join(',')} ${SC.join(',')} ${SA.join(',')}`} fill={STK} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <text x={299} y={537} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">13</text>
      <text x={640} y={520} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">15</text>
      <text x={498} y={826} fontSize={64} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">14</text>
      <circle cx={464} cy={622} r={44} fill="none" stroke="#64748b" strokeWidth={5} strokeDasharray="14 9" />
      <line x1={500} y1={600} x2={560} y2={560} stroke="#64748b" strokeWidth={4} strokeDasharray="10 8" />
      <line x1={560} y1={560} x2={560} y2={468} stroke="#64748b" strokeWidth={4} strokeDasharray="10 8" />
      <g transform="translate(-100 18) scale(0.6)">
        <rect x={1100} y={370} width={600} height={380} rx={32} fill="#fff" stroke="#cbd2e0" strokeWidth={4} />
        <polygon points={`${BH.join(',')} ${BI.join(',')} ${BO.join(',')}`} fill={BLU} fillOpacity={0.28} stroke={BLU} strokeWidth={5} />
        <text x={1400} y={605} fontSize={110} fontWeight={900} fill={BLU} textAnchor="middle" dominantBaseline="central">?</text>
        <circle cx={BH[0]} cy={BH[1]} r={22} fill={ORG} stroke="#fff" strokeWidth={4} />
        <circle cx={BI[0]} cy={BI[1]} r={22} fill={GRN} stroke="#fff" strokeWidth={4} />
        <circle cx={BO[0]} cy={BO[1]} r={22} fill={VIO} stroke="#fff" strokeWidth={4} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
