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

export const SLUG = '2026-12-01-doubles-refuse-partner';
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
const YEL = '#ffc83d';
// players: Ann purple, Bo amber, the rest teal / grey
const PCOL = [VIO, AMB, '#14b8a6', '#64748b', '#2dd4bf', '#94a3b8', '#0f766e', '#7c8aa0', '#0ea5a4', '#6b7a90'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  ((WORDS as unknown as Words)[`${s.id}:${i}`]).flatMap(([w, fr]) => w.split('-').map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- layout helpers ----------
const R8 = (i: number, y: number, sp = 187): [number, number] => [960 + (i - 3.5) * sp, y];
const BX = (b: number, n = 4, sp = 350) => 960 + (b - (n - 1) / 2) * sp;
type KF = [number, number, number][];
const place = (kf: KF, f: number): [number, number] => {
  if (f <= kf[0][0]) return [kf[0][1], kf[0][2]];
  for (let i = 1; i < kf.length; i++) {
    if (f < kf[i][0]) {
      const [f0, x0, y0] = kf[i - 1];
      const [f1, x1, y1] = kf[i];
      const t = ease(f, f0, Math.max(1, f1 - f0));
      return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
    }
  }
  const l = kf[kf.length - 1];
  return [l[1], l[2]];
};

// ---------- building blocks ----------
const Mv: React.FC<{ kf: KF; s?: number; start?: number; end?: number; z?: number; children: React.ReactNode; after?: React.ReactNode }> = ({ kf, s = 1, start = 0, end = INF, z = 1, children, after }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const [x, y] = place(kf, f);
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: p * (1 - ease(f, end - 7, 7)), zIndex: z }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transform: `translate(-50%, -50%) scale(${s * (0.6 + 0.4 * Math.min(1, p))})` }}>{children}</div>
      {after}
    </div>
  );
};

/** A round player token (headband + face). Ann / Bo are labelled; the others are plain. */
const Tok: React.FC<{ id: number; kf: KF; s?: number; label?: string; labelEnd?: number; labelR?: boolean; glow?: number; glowEnd?: number; start?: number; end?: number; dim?: number }> = ({
  id, kf, s = 1, label, labelEnd = INF, labelR = false, glow = INF, glowEnd = INF, start = 0, end = INF, dim = 1,
}) => {
  const f = useCurrentFrame();
  const g = f >= glow && f < glowEnd;
  return (
    <Mv kf={kf} s={s} start={start} end={end} after={label && f < labelEnd ? (
      <div style={{ position: 'absolute', left: labelR ? 55 * s + 10 : -100, top: labelR ? -26 : 55 * s + 4, width: labelR ? 120 : 200, textAlign: labelR ? 'left' : 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1, color: PCOL[id] === AMB ? '#c07a00' : PCOL[id], opacity: dim }}>{label}</div>
    ) : null}>
      <div style={{ position: 'relative', width: 110, height: 110, opacity: dim }}>
        {g && <div style={{ position: 'absolute', left: -9, top: -9, width: 128, height: 128, borderRadius: '50%', border: `7px solid ${YEL}`, boxShadow: `0 0 26px ${YEL}` }} />}
        <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: 'absolute', left: 0, top: 0 }}>
          <defs><clipPath id={`tc${id}`}><circle cx={55} cy={55} r={52} /></clipPath></defs>
          <circle cx={55} cy={55} r={52} fill={PCOL[id]} stroke="#fff" strokeWidth={4} />
          <g clipPath={`url(#tc${id})`}><rect x={0} y={20} width={110} height={16} fill="#fff" opacity={0.92} /></g>
          <circle cx={38} cy={62} r={6} fill="#333" />
          <circle cx={72} cy={62} r={6} fill="#333" />
          <path d="M38 80 Q55 92 72 80" stroke="#333" strokeWidth={5} fill="none" strokeLinecap="round" />
        </svg>
      </div>
    </Mv>
  );
};

const SHAPE_COL = ['#3c83f6', AMB, '#ec4899', '#14b8a6'];
const Shp: React.FC<{ k: number; kf: KF; s?: number; start?: number; end?: number; glow?: number }> = ({ k, kf, s = 1, start = 0, end = INF, glow = INF }) => {
  const f = useCurrentFrame();
  const col = SHAPE_COL[k];
  return (
    <Mv kf={kf} s={s} start={start} end={end}>
      <svg width={110} height={110} viewBox="-5 -5 110 110" style={{ filter: f >= glow ? `drop-shadow(0 0 12px ${YEL})` : 'none' }}>
        {k === 0 && <circle cx={50} cy={50} r={46} fill={col} />}
        {k === 1 && <rect x={6} y={6} width={88} height={88} rx={14} fill={col} />}
        {k === 2 && <polygon points="50,4 96,92 4,92" fill={col} strokeLinejoin="round" stroke={col} strokeWidth={8} />}
        {k === 3 && <polygon points="50,2 62,36 98,37 69,59 80,95 50,74 20,95 31,59 2,37 38,36" fill={col} strokeLinejoin="round" stroke={col} strokeWidth={4} />}
        {f >= glow && k === 0 && <circle cx={50} cy={50} r={52} fill="none" stroke={YEL} strokeWidth={7} />}
      </svg>
    </Mv>
  );
};

const Lock: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={64} height={74} viewBox="0 0 64 74" style={{ position: 'absolute', left: x - 32, top: y - 37, transform: `scale(${pop(f, start)})`, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))' }}>
      <path d="M16 34 V22 a16 16 0 0 1 32 0 V34" fill="none" stroke="#7a1f1f" strokeWidth={8} />
      <rect x={6} y={32} width={52} height={38} rx={9} fill={RED} />
      <circle cx={32} cy={50} r={6} fill="#fff" />
    </svg>
  );
};

const TBox: React.FC<{ cx: number; cy: number; w?: number; h?: number; start?: number; end?: number; redAt?: number; lockAt?: number; color?: string }> = ({
  cx, cy, w = 300, h = 130, start = 0, end = INF, redAt = INF, lockAt = INF, color = GRN,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const red = f >= redAt;
  const col = red ? RED : color;
  const p = ease(f, start, 10);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${col}`, background: red ? 'rgba(239,67,67,0.09)' : 'rgba(12,194,129,0.07)', opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${0.92 + 0.08 * p})` }} />
      {lockAt < INF && f < end && <Lock x={cx + w / 2 - 10} y={cy - h / 2 + 4} start={lockAt} />}
    </>
  );
};

const XMark: React.FC<{ cx: number; cy: number; start: number; end?: number; s?: number }> = ({ cx, cy, start, end = INF, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: cx - 45, top: cy - 45, transform: `scale(${pop(f, start) * s})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle r={40} fill="#fff" stroke={RED} strokeWidth={6} />
      <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

const Arc: React.FC<{ x0: number; y0: number; x1: number; y1: number; c?: number; start: number; end?: number; color?: string; redAt?: number; cut?: boolean; w?: number }> = ({
  x0, y0, x1, y1, c = 0, start, end = INF, color = GRN, redAt = INF, cut = false, w = 6,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = f >= redAt ? RED : color;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2 - c;
  const ang = (Math.atan2(y1 - cy, x1 - cx) * 180) / Math.PI;
  const mx = 0.25 * x0 + 0.5 * cx + 0.25 * x1;
  const my = 0.25 * y0 + 0.5 * cy + 0.25 * y1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
        <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} fill="none" stroke={col} strokeWidth={w} strokeDasharray="14 10" strokeLinecap="round" />
        <polygon points="0,0 -28,-14 -28,14" fill={col} transform={`translate(${x1},${y1}) rotate(${ang})`} />
      </svg>
      {cut && f >= redAt && <XMark cx={mx} cy={my} start={redAt} end={end} s={0.8} />}
    </>
  );
};

const Pip: React.FC<{ kf: KF; start: number; end?: number }> = ({ kf, start, end = INF }) => (
  <Mv kf={kf} start={start} end={end} z={5}>
    <svg width={56} height={44} viewBox="0 0 56 44"><polygon points="4,4 52,4 28,40" fill={YEL} stroke="#a67c00" strokeWidth={4} strokeLinejoin="round" /></svg>
  </Mv>
);

// ---------- text blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** Empty answer slot that fills with `text` at `fill`. */
const SlotN: React.FC<{ fill: number; text: string; size: number; color?: string }> = ({ fill, text, size, color = OK }) => {
  const f = useCurrentFrame();
  const done = f >= fill;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 1.9, height: size * 1.1, borderRadius: 18, border: done ? '5px solid transparent' : `5px dashed ${MET}`, color, fontSize: size, fontWeight: 900, transform: `scale(${done ? Math.min(1.15, pop(f, fill)) : 1})` }}>
      <span style={{ opacity: ease(f, fill, 6) }}>{text}</span>
    </span>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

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

// ---------- pairings (piles of mini cards) ----------
const MiniCard: React.FC<{ x: number; y: number; w: number; h: number; red?: boolean; op?: number }> = ({ x, y, w, h, red = false, op = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${red ? RED : '#cfd4e2'}`, display: 'flex', gap: 6, padding: 8, opacity: op, boxShadow: '0 3px 8px rgba(30,40,80,0.10)' }}>
    {[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, borderRadius: 8, border: `3px solid ${red ? '#f4a3a3' : GRN}` }} />)}
  </div>
);
const Pile: React.FC<{ cx: number; cy: number; s?: number; start?: number; end?: number; redAt?: number; liftAt?: number; reds?: number[] }> = ({ cx, cy, s = 1, start = 0, end = INF, redAt = INF, liftAt = INF, reds = [1, 3, 5] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = 8;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(n).map((i) => {
        const red = reds.includes(i) && f >= redAt;
        const lift = red && f >= liftAt ? ease(f, liftAt, 22) : 0;
        return <MiniCard key={i} x={cx - 140 * s + i * 14 * s + lift * 520 * s} y={cy - 56 * s - i * 12 * s + lift * 40 * s} w={280 * s} h={112 * s} red={red} />;
      })}
    </div>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m[0], 'Eight players')} are split into {mk(m[1], '4 pairs')} for a doubles game. {mk(m[2], 'Ann and Bo refuse to be partners.')} In {mk(m[3], 'how many ways')} can the 8 players be split into pairs?
    </div>
  );
};
const CHOICES = ['15', '75', '90', '96', '105'];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12, fontSize: size }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- small pairing diagram (asked) ----------
const Pairing: React.FC<{ x: number; y: number; teams: number[][]; start: number }> = ({ x, y, teams, start }) => (
  <>
    {teams.map((t, b) => {
      const cx = x + 95 + b * 204;
      return (
        <div key={b}>
          <TBox cx={cx} cy={y} w={190} h={104} start={start + b * 3} />
          {t.map((id, k) => <Tok key={k} id={id} kf={[[0, cx - 46 + k * 92, y]]} s={0.5} start={start + b * 3} />)}
        </div>
      );
    })}
  </>
);

// ---------- scenes ----------
const NM = ['Ann', 'Bo'];

const Intro: SceneComponent = ({ scene }) => {
  const two = wf(scene, 0, 'two');
  const ref = wf(scene, 0, 'refuse');
  const snag = wf(scene, 0, 'snag');
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 170, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', border: `5px solid ${GRN}`, borderRadius: 26, padding: '14px 36px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
        <svg width={56} height={70} viewBox="0 0 56 70"><rect x={4} y={10} width={48} height={58} rx={8} fill="#fff" stroke={GRN} strokeWidth={5} /><rect x={16} y={2} width={24} height={16} rx={5} fill={GRN} /><path d="M14 34 H42 M14 46 H42 M14 58 H32" stroke={MET} strokeWidth={5} strokeLinecap="round" /></svg>
        Coach Ito
      </div>
      <Chip x={600} y={178} start={snag} color={RED} size={56}>snag!</Chip>
      {range(8).map((i) => {
        const [x, y] = R8(i, 520);
        const dx = i === 0 ? -30 : i === 1 ? 30 : 0;
        return <Tok key={i} id={i} kf={[[0, x, y], [ref, x, y], [ref + 18, x + dx, y]]} start={i * 3} label={i < 2 ? NM[i] : undefined} glow={i < 2 ? two : INF} />;
      })}
      <XMark cx={(R8(0, 0)[0] + R8(1, 0)[0]) / 2} cy={520} start={ref + 8} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'fifteen'), wf(scene, 3, 'seventy five'), wf(scene, 3, 'ninety'), wf(scene, 3, 'ninety six'), wf(scene, 3, 'one hundred five')];
  const boxes = wf(scene, 1, 'four');
  return (
    <>
      {range(8).map((i) => {
        const [x0, y0] = R8(i, 520);
        const dx = i === 0 ? -30 : i === 1 ? 30 : 0;
        const x1 = 960 + (i - 3.5) * 135;
        return <Tok key={i} id={i} kf={[[0, x0 + dx, y0], [26, x1, 150]]} s={1 - 0.45 * k} label={i < 2 ? NM[i] : undefined} />;
      })}
      <XMark cx={555} cy={150} s={0.5} start={wf(scene, 2, 'refuse')} />
      <QCard x={60} y={290} w={1800} sz={50} m={[wf(scene, 1, 'eight'), wf(scene, 1, 'four'), wf(scene, 2, 'ann'), wf(scene, 2, 'how')]} />
      <ChoiceRow x={60} y={575} w={1800} size={54} pulses={pulses} />
      {range(4).map((b) => <TBox key={b} cx={BX(b, 4, 380)} cy={750} w={330} h={120} start={boxes + b * 4} />)}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const A: number[][] = [[2, 3], [4, 5], [6, 7], [8, 9]];
  const B: number[][] = [[7, 6], [3, 2], [8, 9], [5, 4]];
  return (
    <>
      <Label x={960} y={118} start={0} size={60} weight={900}>What we know</Label>
      <Label x={120} y={215} w={840} center={false} size={52} start={wf(scene, 0, 'only')}>Only who is with whom matters</Label>
      <Pairing x={120} y={410} teams={A} start={wf(scene, 0, 'only', 0, 6)} />
      <Label x={520} y={470} start={wf(scene, 0, 'changes')} size={92} weight={900} color={GRN}>=</Label>
      <Pairing x={120} y={620} teams={B} start={wf(scene, 0, 'which')} />
      <Label x={1020} y={215} w={820} center={false} size={52} start={L1}>Rule: Ann and Bo never in the same box</Label>
      <TBox cx={1440} cy={560} w={400} h={250} start={wf(scene, 1, 'ann')} color={GRN} />
      <Tok id={0} kf={[[0, 1360, 535]]} s={0.95} label="Ann" start={wf(scene, 1, 'ann')} />
      <Tok id={1} kf={[[0, 1520, 535]]} s={0.95} label="Bo" start={wf(scene, 1, 'ann')} />
      <XMark cx={1440} cy={535} start={wf(scene, 1, 'never')} />
      <Strike x={1250} y={540} w={380} start={wf(scene, 1, 'never')} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={50} />
    <ChoiceRow x={60} y={540} w={1240} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ----- solution 1: warm-up with four shapes -----
const PCARDS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
const Warmup: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2);
  const fan = wf(scene, 1, 'partner');
  const three = wf(scene, 1, 'three');
  const then = wf(scene, 1, 'then');
  const lastTwo = wf(scene, 1, 'must');
  const SX: [number, number][] = [[400, 430], [900, 250], [900, 430], [900, 610]];
  const slot = (b: number, k: number): [number, number] => [1500 + (k === 0 ? -75 : 75), b === 0 ? 330 : 560];
  const shapeStart = wf(scene, 0, 'just');
  return (
    <>
      <Win from={0} to={L2}>
        {range(4).map((k) => {
          const [x, y] = SX[k];
          let kf: KF = [[0, x, y]];
          if (k === 0) kf = [[0, x, y], [then, x, y], [then + 16, ...slot(0, 0)]];
          if (k === 1) kf = [[0, x, y], [then, x, y], [then + 16, ...slot(0, 1)]];
          if (k === 2) kf = [[0, x, y], [lastTwo, x, y], [lastTwo + 16, ...slot(1, 0)]];
          if (k === 3) kf = [[0, x, y], [lastTwo + 6, x, y], [lastTwo + 22, ...slot(1, 1)]];
          return <Shp key={k} k={k} kf={kf} s={0.9} start={shapeStart + k * 4} glow={k === 0 ? wf(scene, 1, 'first') : INF} />;
        })}
        <Chip x={650} y={730} center start={wf(scene, 0, 'four')} end={at(scene, 1)} color={GRN} soft size={56}>4 players</Chip>
        {[1, 2, 3].map((k) => (
          <Arc key={k} x0={470} y0={430} x1={830} y1={SX[k][1]} start={fan + k * 4} end={then} color={GRN} />
        ))}
        <Chip x={650} y={700} center start={three} end={then} color={GRN} size={56}>3 choices</Chip>
        {[0, 1].map((b) => <TBox key={b} cx={1500} cy={b === 0 ? 330 : 560} w={360} h={150} start={then - 8 + b * 12} />)}
      </Win>
      <Chip x={420} y={175} center start={wf(scene, 2, 'four')} color={GRN} soft size={56}>4 players</Chip>
      <Chip x={420} y={310} center start={wf(scene, 2, 'three')} color={VIO} size={56}>3 pairings</Chip>
      {PCARDS.map((pc, i) => {
        const st = [wf(scene, 2, 'here'), wf(scene, 2, 'they', 0, 6), wf(scene, 2, 'all')][i];
        const cy = 250 + i * 190;
        return (
          <div key={i}>
            <Card x={590} y={cy - 80} w={740} h={160} start={st} color="#cfd4e2" />
            {pc.map((pair, b) => {
              const cx = 960 + (b === 0 ? -170 : 170);
              return (
                <div key={b}>
                  <TBox cx={cx} cy={cy} w={290} h={120} start={st} />
                  {pair.map((k, j) => <Shp key={j} k={k} kf={[[0, cx - 55 + j * 110, cy]]} s={0.6} start={st} />)}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

// ----- solution 1: all eight -----
const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const Y = 380;
  const S = 0.85;
  const BY = 640;
  const slotX = (b: number, k: number) => BX(b) + (k === 0 ? -72 : 72);
  const mvAt = [wf(scene, 0, 'seven', 0, 10), wf(scene, 1, 'choose', 0, 4), wf(scene, 2, 'choices', 0, 8), wf(scene, 2, 'one', 0, 10, 0)];
  // [token, box, slot, moveFrame]
  const moves: [number, number, number, number][] = [
    [0, 0, 0, mvAt[0]], [3, 0, 1, mvAt[0] + 4],
    [1, 1, 0, mvAt[1]], [4, 1, 1, mvAt[1] + 4],
    [2, 2, 0, mvAt[2]], [5, 2, 1, mvAt[2] + 4],
    [6, 3, 0, mvAt[3]], [7, 3, 1, mvAt[3] + 4],
  ];
  const ringAt = [wf(scene, 3, 'first'), wf(scene, 3, 'first', 0, 10), wf(scene, 3, 'pick', 0, 10), wf(scene, 3, 'waiting', 0, 6)];
  const firsts = [0, 1, 2, 6];
  const s = (n: string, i: number, sk = 0, nth = 0) => wf(scene, i, n, sk, 0, nth);
  const rowY = 735;
  return (
    <>
      {range(4).map((b) => <TBox key={b} cx={BX(b)} cy={BY} w={300} h={130} start={0} />)}
      {range(8).map((i) => {
        const [x, y] = R8(i, Y);
        const mv = moves.find((m) => m[0] === i)!;
        const kf: KF = [[0, x, y], [mv[3], x, y], [mv[3] + 16, slotX(mv[1], mv[2]), BY]];
        const fi = firsts.indexOf(i);
        return <Tok key={i} id={i} kf={kf} s={S} label={i < 2 ? NM[i] : undefined} labelEnd={mv[3]} glow={fi >= 0 ? ringAt[fi] : INF} />;
      })}
      <Label x={1700} y={150} start={s('eight', 0)} end={L1} size={52} color={C.muted}>8 players</Label>
      <Pip kf={[[0, R8(0, Y)[0], Y - 96], [L1 + 25, R8(0, Y)[0], Y - 96], [L1 + 40, R8(1, Y)[0], Y - 96], [L2 + 4, R8(1, Y)[0], Y - 96], [L2 + 16, R8(2, Y)[0], Y - 96], [L2 + 55, R8(2, Y)[0], Y - 96], [L2 + 70, R8(6, Y)[0], Y - 96]]} start={s('first', 0)} end={mvAt[3] + 12} />
      {/* L1: arcs from the first player */}
      {[1, 2, 3, 4, 5, 6, 7].map((j, k) => (
        <Arc key={j} x0={R8(0, Y)[0]} y0={Y - 56} x1={R8(j, Y)[0]} y1={Y - 56} c={50 + 0.13 * Math.abs(R8(j, 0)[0] - R8(0, 0)[0])} start={s('one of', 0) + k * 3} end={mvAt[0] + 8} w={5} />
      ))}
      {[2, 4, 5, 6, 7].map((j, k) => (
        <Arc key={j} x0={R8(1, Y)[0]} y0={Y - 56} x1={R8(j, Y)[0]} y1={Y - 56} c={50 + 0.13 * Math.abs(R8(j, 0)[0] - R8(1, 0)[0])} start={s('five', 1) + k * 3} end={mvAt[1]} w={5} />
      ))}
      {[5, 6, 7].map((j, k) => (
        <Arc key={j} x0={R8(2, Y)[0]} y0={Y - 56} x1={R8(j, Y)[0]} y1={Y - 56} c={50 + 0.13 * Math.abs(R8(j, 0)[0] - R8(2, 0)[0])} start={s('three', 2) + k * 3} end={mvAt[2] + 8} w={5} />
      ))}
      <Arc x0={R8(6, Y)[0]} y0={Y - 56} x1={R8(7, Y)[0]} y1={Y - 56} c={70} start={s('one', 2, 0, 0) + 4} end={mvAt[3] + 8} w={5} />
      {/* chips over the boxes */}
      {[['7', s('seven', 0)], ['5', s('five', 1)], ['3', s('three', 2)], ['1', s('one', 2, 0, 0)]].map(([t, st], b) => (
        <Chip key={b} x={BX(b)} y={518} center start={st as number} color={GRN} soft size={56}>{t}</Chip>
      ))}
      <EqSplit x={960} y={rowY} center size={66} lastColor={OK} parts={[[T`7 \times\;`, s('seven', 2)], [T`5 \times\;`, s('five', 2)], [T`3 \times\;`, s('three', 2, 0, 1)], [T`1 =\;`, s('one', 2, 0, 1)], [T`105`, s('one hundred five', 2)]]} />
      <Label x={960} y={150} start={L3} size={52} color={VIO}>Always the first player still waiting</Label>
      <Label x={960} y={215} start={s('so', 3)} size={52} color={C.muted}>each pairing counted once</Label>
    </>
  );
};

// ----- solution 1: subtract the bad ones -----
const Bad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  // pile: big in the middle (L0), small top-left (L1-L2), medium (L3+)
  const e1 = ease(f, L1, 22), e3 = ease(f, L3, 22);
  const pcx = f < L3 ? 960 + (250 - 960) * e1 : 250 + (480 - 250) * e3;
  const pcy = f < L3 ? 430 + (250 - 430) * e1 : 250 + (320 - 250) * e3;
  const ps = f < L3 ? 1.3 + (0.55 - 1.3) * e1 : 0.55 + (1.0 - 0.55) * e3;
  const Y = 400, BY = 650, S = 0.85;
  const slotX = (b: number, k: number) => BX(b) + (k === 0 ? -72 : 72);
  const lock = s('lock', 1);
  const mv: Record<number, [number, number, number]> = {
    0: [lock, 0, 0], 1: [lock + 4, 0, 1],
    2: [s('five', 2, 0, 6), 1, 0], 3: [s('five', 2, 0, 10), 1, 1],
    4: [s('three', 2, 0, 4), 2, 0], 5: [s('three', 2, 0, 8), 2, 1],
    6: [s('one', 2, 0, 4), 3, 0], 7: [s('one', 2, 0, 8), 3, 1],
  };
  const redAt = s('together', 1);
  return (
    <>
      <Pile cx={pcx} cy={pcy} s={ps} start={s('one', 0)} redAt={s('break', 0)} liftAt={s('take', 3)} />
      <Label x={960} y={600} start={s('one', 0)} end={L1} size={72} weight={900}>105 pairings</Label>
      <Label x={420} y={205} center={false} start={L1} end={L3} size={52} color={C.muted}>105 pairings</Label>
      <Label x={480} y={470} start={L3} size={52} color={C.muted}>105 pairings</Label>
      <Win from={L1} to={L3}>
        {range(4).map((b) => <TBox key={b} cx={BX(b)} cy={BY} w={300} h={b === 0 ? 200 : 130} start={L1} redAt={b === 0 ? redAt : INF} lockAt={b === 0 ? redAt + 2 : INF} />)}
        {range(8).map((i) => {
          const [x, y] = R8(i, Y);
          const m = mv[i];
          const by = i < 2 ? BY - 20 : BY;
          return <Tok key={i} id={i} kf={[[L1, x, y], [m[0], x, y], [m[0] + 16, slotX(m[1], m[2]), by]]} s={S} label={i < 2 ? NM[i] : undefined} start={L1} />;
        })}
        <Label x={1300} y={265} start={s('six', 2)} end={L3} size={52} color={C.muted}>the other 6</Label>
        {[['5', s('five', 2)], ['3', s('three', 2)], ['1', s('one', 2)]].map(([t, st], b) => (
          <Chip key={b} x={BX(b + 1)} y={520} center start={st as number} end={L3} color={GRN} soft size={56}>{t}</Chip>
        ))}
        <EqSplit x={1010} y={760} center size={66} end={L3} lastColor={RED} parts={[[T`5 \times\;`, s('five', 2)], [T`3 \times\;`, s('three', 2)], [T`1 =\;`, s('one', 2)], [rc('15'), s('fifteen', 2)]]} />
      </Win>
      <Chip x={1010} y={175} center start={s('fifteen', 3)} color={RED} size={60}>15 bad</Chip>
      <Win from={L4} to={INF}>
        <EqSplit x={960} y={585} center size={104} parts={[[T`105`, s('one hundred five', 4)], [T`-`, s('minus', 4)], [T`15`, s('fifteen', 4)], [T`=\;`, s('is', 4)], [<SlotN key="s" fill={L5} text="90" size={104} />, s('is', 4)]]} />
        <ChoiceRow x={60} y={750} w={1800} size={50} greenAt={end} />
      </Win>
      <Confetti x={1560} y={330} start={end} seed={5} />
      <Badge x={1560} y={330} value="90" start={end} />
      <Chime start={end} />
    </>
  );
};

// ----- solution 2: start with Ann -----
const ARC_ORDER = [2, 3, 4, 1, 5, 6, 7]; // Bo (id 1) in the middle
const ARC_POS = (k: number): [number, number] => {
  const th = ((-62 + (124 / 6) * k) * Math.PI) / 180;
  return [330 + 720 * Math.cos(th), 480 + 330 * Math.sin(th)];
};
const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7);
  const f = useCurrentFrame();
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const BXY = (b: number): [number, number] => [1580, 230 + b * 150];
  const endAt = lineEnd(scene, 4);
  const arrows = s('anyone', 1);
  const cutAt = s('bo', 1);
  const AX = 330, AY = 480;
  // leftovers into boxes: Ann + k0 (id 2) -> box 0; Bo + id3 -> box 1; ids 4,5 -> box 2; ids 6,7 -> box 3
  const dest: Record<number, [number, number]> = { 0: [0, 0], 2: [0, 1], 1: [1, 0], 3: [1, 1], 4: [2, 0], 5: [2, 1], 6: [3, 0], 7: [3, 1] };
  const mvT = (id: number) => (id === 0 || id === 2 ? s('once', 2, 0, 14 + (id === 2 ? 4 : 0)) : id === 1 || id === 3 ? s('six', 2, 0, 8 + (id === 3 ? 4 : 0)) : id === 4 || id === 5 ? s('pair', 2, 0, 0 + (id === 5 ? 4 : 0)) : s('freely', 2, 0, 0 + (id === 7 ? 4 : 0)));
  const slot = (id: number): [number, number] => {
    const [b, k] = dest[id];
    const [bx, by] = BXY(b);
    return [bx + (k === 0 ? -75 : 75), by];
  };
  const sizeAt = (id: number, base: number) => {
    const t = mvT(id);
    return base + (0.7 - base) * ease(f, t, 16);
  };
  return (
    <>
      <Win from={0} to={L5}>
        {range(4).map((b) => <TBox key={b} cx={BXY(b)[0]} cy={BXY(b)[1]} w={300} h={120} start={s('once', 2, 0, 8)} />)}
        {/* Ann */}
        <Tok id={0} kf={[[0, AX, AY], [mvT(0), AX, AY], [mvT(0) + 16, ...slot(0)]]} s={sizeAt(0, 1.5)} label="Ann" labelEnd={mvT(0)} glow={s('ann', 0)} />
        {ARC_ORDER.map((id, k) => {
          const [x, y] = ARC_POS(k);
          const t = mvT(id);
          const tgt: KF = id in dest ? [[0, x, y], [t, x, y], [t + 16, ...slot(id)]] : [[0, x, y]];
          return <Tok key={id} id={id} kf={tgt} s={id in dest ? sizeAt(id, 0.8) : 0.8} label={id === 1 ? 'Bo' : undefined} labelR labelEnd={id === 1 ? mvT(1) : INF} start={k * 3} />;
        })}
        {ARC_ORDER.map((id, k) => {
          const [x, y] = ARC_POS(k);
          const dx = x - AX, dy = y - AY;
          const d = Math.hypot(dx, dy);
          return <Arc key={id} x0={AX + (dx / d) * 105} y0={AY + (dy / d) * 105} x1={x - (dx / d) * 58} y1={y - (dy / d) * 58} start={arrows + k * 3} end={L2 + 14} redAt={id === 1 ? cutAt : INF} cut={id === 1} w={6} />;
        })}
        <Chip x={1450} y={250} center start={s('start', 0)} end={L2} color={VIO} soft size={52}>Start with the rule's player</Chip>
        <Label x={AX} y={655} start={s('herself', 1)} end={L2} size={48} color={C.muted}>not herself</Label>
        <Chip x={1450} y={470} center start={s('six', 1)} end={L2} color={GRN} size={64}>6 choices</Chip>
        {/* L2 */}
        <Chip x={700} y={240} center start={s('six', 2)} end={L3} color={VIO} soft size={56}>6 players left</Chip>
        <EqSplit x={700} y={360} center size={72} end={L3} parts={[[T`5 \times 3 \times 1 =\;`, s('freely', 2)], [T`15`, s('fifteen', 2)]]} lastColor={GRN} />
        <Chip x={700} y={520} center start={s('fifteen', 2)} end={L3} color={GRN} size={60}>15 ways</Chip>
        {/* L3-L4 */}
        <EqSplit x={720} y={380} center size={124} end={L5} parts={[[T`6`, s('six', 3)], [T`\times\;`, s('times', 3)], [T`15`, s('fifteen', 3)], [T`=\;`, s('each', 3)], [<SlotN key="s" fill={at(scene, 4)} text="90" size={124} />, s('is', 3)]]} />
      </Win>
      {/* L5-L6 columns */}
      {range(7).map((k) => {
        const x = 960 + (k - 3) * 230;
        const id = ARC_ORDER[0 === k ? 3 : k < 4 ? k - 1 : k]; // Bo first
        const colId = k === 0 ? 1 : [2, 3, 4, 5, 6, 7][k - 1];
        void id;
        return (
          <Col key={k} x={x} id={colId} start={s('any', 5, 0, k * 4)} numAt={s('fifteen', 5, 0, k * 3)} bo={k === 0} greyAt={s('any', 5)} redAt={k === 0 ? s('ruling', 6) : INF} outAt={k === 0 ? s('removes', 6) : INF} y={190} from={L5} to={L7} />
        );
      })}
      <EqSplit x={960} y={600} center size={100} lastColor={OK} end={L7} parts={[[T`7 \times\;`, s('seven', 6)], [T`15 =\;`, s('fifteen', 6)], [T`105`, s('one hundred five', 6)]]} />
      {/* L7 */}
      <Card x={300} y={230} w={1320} h={400} start={L7} color={VIO} />
      <Label x={960} y={270} start={L7 + 8} size={64} weight={900} color={VIO}>When to use it</Label>
      <Label x={960} y={380} w={1180} start={s('rule', 7)} size={60} weight={900}>The rule is about one person</Label>
      <Label x={960} y={490} w={1180} start={s('start', 7)} size={60} weight={900} color={GRN}>→ start with that person</Label>
      <Chime start={endAt} />
    </>
  );
};

/** One of Ann's possible partners: a token over a stack of 3 mini cards labelled 15. */
const Col: React.FC<{ x: number; y: number; id: number; start: number; numAt: number; bo?: boolean; greyAt?: number; redAt?: number; outAt?: number; from: number; to: number; sc?: number }> = ({
  x, y, id, start, numAt, bo = false, redAt = INF, outAt = INF, from, to, sc = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= to) return null;
  const red = f >= redAt;
  const out = ease(f, outAt, 20);
  const col = red ? RED : bo ? MET : GRN;
  const o = ease(f, start, 10) * (1 - ease(f, to - 8, 8)) * (1 - out);
  void from;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o, transform: `translateY(${-out * 60}px)` }}>
      <Tok id={id} kf={[[0, x, y + 10 * sc]]} s={0.7 * sc} label={bo ? 'Bo' : undefined} start={start} dim={bo && !red ? 0.5 : 1} />
      {range(3).map((i) => (
        <div key={i} style={{ position: 'absolute', left: x - 70 * sc + i * 12, top: y + (bo ? 124 : 70) * sc + i * 12 - (bo ? 0 : 0), width: 140 * sc, height: 48 * sc, boxSizing: 'border-box', borderRadius: 12, background: '#fff', border: `5px solid ${col}`, boxShadow: '0 2px 6px rgba(30,40,80,0.1)' }} />
      ))}
      <div style={{ position: 'absolute', left: x - 70 * sc, top: y + (bo ? 124 : 70) * sc + 84 * sc, width: 140 * sc, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, numAt, 8) }}>15</div>
    </div>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6), L7 = at(scene, 7), L4 = at(scene, 4);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const hdr = (val: string, st: number, e: number) => <Chip x={150} y={185} start={st} end={e} color={RED} size={60}>{val}</Chip>;
  const binX = 130, binY = 580, keepX = 1000;
  const f = useCurrentFrame();
  const cardTime = s('throw', 1);
  const NLX0 = 250, NLX1 = 1750;
  const px = (v: number) => NLX0 + ((v - 80) / 35) * (NLX1 - NLX0);
  const nl = s('fifteen', 7);
  return (
    <>
      <Card x={100} y={150} w={1720} h={680} start={0} />
      {hdr('A: 15', s('fifteen', 0), L2)}
      {hdr('E: 105', s('one hundred five', 2), L3)}
      {hdr('B: 75', s('seventy five', 3), L5)}
      {hdr('D: 96', s('ninety six', 5), INF)}
      {/* A */}
      <Label x={640} y={345} center={false} start={s('counts', 0)} end={L2} size={60}><span style={{ color: RED }}>15</span> = only the bad pairings</Label>
      <TBox cx={330} cy={440} w={360} h={220} start={s('where', 0)} end={L2} redAt={0} lockAt={s('where', 0, 0, 6)} />
      <Tok id={0} kf={[[0, 250, 415]]} s={0.95} label="Ann" start={s('where', 0)} end={L2} />
      <Tok id={1} kf={[[0, 410, 415]]} s={0.95} label="Bo" start={s('where', 0)} end={L2} />
      <Label x={640} y={455} center={false} start={s('ann', 0)} end={L2} size={52} color={RED}>Ann and Bo ARE partners</Label>
      <Win from={L1} to={L2}>
        <div style={{ position: 'absolute', left: binX, top: binY, width: 600, height: 215, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 26, background: 'rgba(239,67,67,0.05)' }} />
        <Label x={binX + 300} y={binY + 8} start={cardTime} size={52} color={RED}>throw away</Label>
        <div style={{ position: 'absolute', left: keepX, top: binY, width: 600, height: 215, boxSizing: 'border-box', border: `6px dashed ${GRN}`, borderRadius: 26, background: 'rgba(12,194,129,0.05)', opacity: ease(f, s('keep', 1, 0, -6), 10) }} />
        <Label x={keepX + 300} y={binY + 8} start={s('keep', 1)} size={52} color={GRN}>keep</Label>
        {range(15).map((i) => {
          const c = i % 5, r = Math.floor(i / 5);
          const tx = binX + 28 + c * 112, ty = binY + 80 + r * 44;
          return <Mv key={i} kf={[[cardTime + i * 2, 900, 470], [cardTime + i * 2 + 18, tx + 50, ty + 20]]} start={cardTime + i * 2} z={3}>
            <div style={{ width: 100, height: 36, borderRadius: 10, background: '#fff', border: `5px solid ${RED}` }} />
          </Mv>;
        })}
      </Win>
      {/* E */}
      <Pile cx={420} cy={600} s={1.4} start={s('one hundred five', 2)} end={L3} redAt={s('bad', 2)} reds={[1, 3, 5]} />
      <Label x={820} y={360} center={false} start={s('every', 2)} end={L3} size={60}><span style={{ color: RED }}>105</span> = every pairing</Label>
      <Label x={820} y={460} center={false} start={s('ignores', 2)} end={L3} size={60} color={RED}>the rule is ignored</Label>
      <Label x={820} y={560} center={false} start={s('bad', 2)} end={L3} size={56} color={RED}>bad ones too</Label>
      {/* B */}
      <EqSplit x={560} y={185} end={L5} size={64} parts={[[T`15`, s('fifteen', 3)], [T`\times 2 =\;`, s('twice', 3)], [T`30`, s('thirty', 3)]]} />
      <EqSplit x={150} y={310} end={L5} size={104} parts={[[T`105`, s('one hundred five', 3)], [T`- 30 =\;`, s('thirty', 3)], [T`75`, s('seventy five', 3)]]} />
      <Strike x={140} y={382} w={720} start={s("it's", 4)} end={L5} />
      <Label x={400} y={500} start={s('ann', 4)} end={L5} size={52} color={VIO}>Ann with Bo</Label>
      <Label x={1020} y={500} start={s('bo', 4, 0, 0, 1)} end={L5} size={52} color={VIO}>Bo with Ann</Label>
      <Label x={710} y={470} start={s("it's", 4)} end={L5} size={100} weight={900} color={GRN}>=</Label>
      <TBox cx={710} cy={720} w={340} h={130} start={s('counted', 4)} end={L5} />
      <Tok id={0} kf={[[0, 640, 720]]} s={0.8} start={s('counted', 4)} end={L5} />
      <Tok id={1} kf={[[0, 780, 720]]} s={0.8} start={s('counted', 4)} end={L5} />
      <Arc x0={400} y0={570} x1={640} y1={655} start={s('ann', 4)} end={L5} color={VIO} />
      <Arc x0={1020} y0={570} x1={780} y1={655} start={s('bo', 4, 0, 0, 1)} end={L5} color={VIO} />
      <Label x={1130} y={700} center={false} start={s('team', 4)} end={L5} size={56} color={GRN}>one team</Label>
      {/* D */}
      <Chip x={420} y={185} start={s('ninety', 5, 0, 0, 1)} color={OK} size={60}>90</Chip>
      <Label x={150} y={320} center={false} start={s('but', 5)} end={L6} size={60}>close to 90, but it can't be right</Label>
      {range(6).map((k) => (
        <Col key={k} x={960 + (k - 2.5) * 210} y={350} id={k + 2} start={s('each', 6, 0, k * 4)} numAt={s('fifteen', 6, 0, k * 3)} from={L6} to={L7} sc={0.9} />
      ))}
      <EqSplit x={960} y={610} center size={64} end={L7} parts={[[T`\text{answer} = (\text{Ann's partners}) \times\;`, s('so', 6)], [T`15`, s('multiple', 6, 0, 0)]]} />
      <Chip x={960} y={705} center start={s('multiple', 6, 0, 10)} end={L7} color={GRN} size={56}>a multiple of 15</Chip>
      {/* number line */}
      <Win from={L7} to={INF}>
        <NumLine x0={NLX0} x1={NLX1} y={520} start={L7} />
        <div style={{ position: 'absolute', left: px(90) - 20, top: 500, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s('ninety', 7))})` }} />
        <div style={{ position: 'absolute', left: px(105) - 20, top: 500, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${pop(f, s('one hundred five', 7))})` }} />
        <div style={{ position: 'absolute', left: px(96) - 22, top: 498, width: 44, height: 44, borderRadius: '50%', background: RED, transform: `scale(${pop(f, s('ninety six', 7))})` }} />
        <EqSplit x={px(90)} y={575} center size={60} parts={[[T`15 \times\;`, nl], [T`6 =\;`, s('six', 7)], [T`90`, s('ninety', 7)]]} lastColor={OK} />
        <EqSplit x={px(105)} y={575} center size={60} parts={[[T`15 \times\;`, s('fifteen', 7, 0, 0, 1)], [T`7 =\;`, s('seven', 7)], [T`105`, s('one hundred five', 7)]]} lastColor={OK} />
        <Label x={px(96)} y={400} start={s('ninety six', 7)} size={60} weight={900} color={RED}>96</Label>
        <Chip x={px(96)} y={700} center start={s('ninety six', 7, 0, 10)} color={RED} size={56}>not a multiple of 15</Chip>
      </Win>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};
const NumLine: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  return <div style={{ position: 'absolute', left: x0, top: y - 4, width: (x1 - x0) * p, height: 8, borderRadius: 4, background: MET }} />;
};

// ----- variant -----
const TenRow: React.FC<{ y: number; s: number; sp: number; cx?: number; start?: number; end?: number; step?: number; end2?: number; kfFor?: (i: number, x: number, y: number) => KF }> = ({ y, s, sp, cx = 960, start = 0, end = INF, step = 3, end2 = INF, kfFor }) => (
  <>
    {range(10).map((i) => {
      const x = cx + (i - 4.5) * sp;
      return <Tok key={i} id={i} kf={kfFor ? kfFor(i, x, y) : [[0, x, y]]} s={s} label={i === 0 ? 'Cora' : i === 1 ? 'Milo' : undefined} start={start + i * step} end={i < 2 ? Math.min(end, end2) : end} />;
    })}
  </>
);

const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const f = useCurrentFrame();
  const ten = wf(scene, 0, 'ten');
  const mk = (on: number, c: React.ReactNode) => <Mark on={on}>{c}</Mark>;
  return (
    <>
      <Chip x={960} y={215} center start={ten} end={L1} color={GRN} soft size={56}>10 players</Chip>
      <TenRow y={440} s={0.8} sp={160} start={ten} />
      <XMark cx={(960 - 4.5 * 160 + 960 - 3.5 * 160) / 2} cy={440} s={0.7} start={wf(scene, 1, 'refuse')} />
      {range(5).map((b) => <TBox key={b} cx={BX(b, 5, 330)} cy={660} w={290} h={120} start={wf(scene, 0, 'five') + b * 4} />)}
      <Chip x={960} y={735} center start={wf(scene, 0, 'five')} color={VIO} soft size={52}>5 pairs</Chip>
      <div style={{ position: 'absolute', left: 60, top: 140, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...(f < L1 ? { opacity: 0 } : fadeUp(f, L1, 8)) }}>
        {mk(wf(scene, 1, 'cora'), 'Cora and Milo refuse to be partners.')} {mk(wf(scene, 1, 'how'), 'How many ways')} can the 10 be split into pairs?
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 160, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      Cora and Milo refuse to be partners. How many ways can the 10 be split into pairs?
    </div>
    <TenRow y={520} s={0.55} sp={125} cx={640} step={0} />
    <XMark cx={640 + (-4.5 * 125 + -3.5 * 125) / 2} cy={520} s={0.5} start={0} />
    {range(5).map((b) => <TBox key={b} cx={BX(b, 5, 240) - 320} cy={730} w={220} h={100} start={0} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const s = (n: string, i: number, sk = 0, off = 0, nth = 0) => wf(scene, i, n, sk, off, nth);
  const end3 = lineEnd(scene, 3);
  const lock = s('lock', 1);
  const stripY = 150;
  const cx0 = 960, sp = 125;
  const kfFor = (i: number, x: number, y: number): KF => (i < 2 ? [[0, x, y], [lock, x, y], [lock + 16, 420 + (i === 0 ? -75 : 75), 450]] : [[0, x, y]]);
  const ax = 300, ay = 540;
  const arcP = (k: number): [number, number] => {
    const th = ((-60 + 15 * k) * Math.PI) / 180;
    return [ax + 640 * Math.cos(th), ay + 300 * Math.sin(th)];
  };
  return (
    <>
      <Win from={0} to={L4}>
        <TenRow y={stripY} s={0.55} sp={sp} cx={cx0} step={0} kfFor={kfFor} end2={L2} />
      </Win>
      <Win from={0} to={L1}>
        <EqSplit x={960} y={330} center size={96} lastColor={OK} parts={[[T`9 \times\;`, s('nine', 0)], [T`7 \times\;`, s('seven', 0)], [T`5 \times\;`, s('five', 0)], [T`3 \times\;`, s('three', 0)], [T`1 =\;`, s('one', 0)], [T`945`, s('nine', 0, 0, 0, 1)]]} />
      </Win>
      <Win from={L1} to={L2}>
        <TBox cx={420} cy={450} w={330} h={230} start={lock} redAt={lock} lockAt={lock + 14} />
        <Chip x={1140} y={330} center start={s('eight', 1)} color={VIO} soft size={56}>the other 8</Chip>
        <EqSplit x={1140} y={440} center size={72} lastColor={OK} parts={[[T`7 \times 5 \times 3 \times 1 =\;`, s('in', 1)], [T`105`, s('one hundred five', 1)]]} />
        <Chip x={1140} y={570} center start={s('ways', 1)} color={GRN} size={60}>105 ways</Chip>
      </Win>
      <Win from={L2} to={L4}>
        <EqSplit x={960} y={400} center size={112} parts={[[T`945`, s('nine', 2)], [T`-`, s('minus', 2)], [T`105`, s('one hundred five', 2)], [T`=\;`, s('is', 2)], [<SlotN key="s" fill={L3} text="840" size={112} />, s('is', 2)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Badge x={1620} y={420} value="840" start={L3} />
        <Label x={1620} y={565} start={L3} size={56} color={OK} weight={900}>ways</Label>
      </Win>
      <Confetti x={1620} y={420} start={end3} seed={9} />
      {/* L5: Cora's side */}
      <Win from={L4} to={INF}>
        <Tok id={0} kf={[[0, ax, ay]]} s={1.2} label="Cora" start={L4} />
        {range(9).map((k) => {
          const [x, y] = arcP(k);
          const id = [2, 3, 4, 5, 1, 6, 7, 8, 9][k];
          const dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy);
          return (
            <div key={k}>
              <Tok id={id} kf={[[0, x, y]]} s={0.65} label={id === 1 ? 'Milo' : undefined} labelR start={L4 + k * 2} />
              <Arc x0={ax + (dx / d) * 95} y0={ay + (dy / d) * 95} x1={x - (dx / d) * 50} y1={y - (dy / d) * 50} start={s('eight', 4) + k * 3} redAt={id === 1 ? s('eight', 4) : INF} cut={id === 1} w={5} />
            </div>
          );
        })}
        <EqSplit x={1450} y={470} center size={86} lastColor={OK} parts={[[T`8 \times\;`, s('eight', 4)], [T`105 =\;`, s('one hundred five', 4)], [T`840`, s('eight', 4, 0, 0, 1)]]} />
      </Win>
      <Chime start={end3} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const s = (n: string, i: number, sk = 0, off = 0) => wf(scene, i, n, sk, off);
  return (
    <>
      <Win from={0} to={L1}>
        <Pile cx={330} cy={520} s={1.3} redAt={s('break', 0)} />
        <Label x={1100} y={300} start={s('count', 0)} size={80} weight={900} color={GRN}>Count every pairing,</Label>
        <Label x={1100} y={420} start={s('then', 0)} size={64} weight={800}>then take away the ones</Label>
        <Label x={1100} y={510} start={s('break', 0)} size={64} weight={800} color={RED}>that break the rule</Label>
      </Win>
      <Win from={L1} to={at(scene, 2, 0.06)}>
        <Tok id={0} kf={[[0, 330, 480]]} s={1.5} label="Ann" start={L1} glow={s('start', 1)} />
        <Label x={1130} y={290} start={s('shortcut', 1)} size={80} weight={900} color={VIO}>Shortcut</Label>
        <Label x={1130} y={410} start={s('start', 1)} size={64} weight={800}>start with the player</Label>
        <Label x={1130} y={500} start={s('rule', 1)} size={64} weight={800} color={GRN}>the rule is about</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun teaming up!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-warmup': Warmup,
  'sol1-total': Total,
  'sol1-bad': Bad,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): eight players, Ann and Bo leaning apart, four empty team boxes. No answer, no choices.
export const Thumb: React.FC = () => {
  const row = (ids: number[], y: number, dx: number[]) =>
    ids.map((id, k) => (
      <div key={id} style={{ position: 'absolute', left: 30 + k * 150 + dx[k], top: y, width: 110, height: 110 }}>
        <svg width={110} height={110} viewBox="0 0 110 110">
          <defs><clipPath id={`th${id}`}><circle cx={55} cy={55} r={52} /></clipPath></defs>
          <circle cx={55} cy={55} r={52} fill={PCOL[id]} stroke="#fff" strokeWidth={4} />
          <g clipPath={`url(#th${id})`}><rect x={0} y={20} width={110} height={16} fill="#fff" opacity={0.92} /></g>
          <circle cx={38} cy={62} r={6} fill="#333" /><circle cx={72} cy={62} r={6} fill="#333" />
          <path d="M38 80 Q55 92 72 80" stroke="#333" strokeWidth={5} fill="none" strokeLinecap="round" />
        </svg>
      </div>
    ));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Not', <span key="u" style={{ color: RED }}>Partners!</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {row([0, 1, 2, 3], 40, [-30, 26, 6, 6])}
        {row([4, 5, 6, 7], 190, [0, 0, 0, 0])}
        <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: 30 + 55 + (30 - 30 + 150 + 26 - 30) / 2 - 45 + 0, top: 95 - 45 + 0, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.25))' }}>
          <circle r={40} fill="#fff" stroke={RED} strokeWidth={7} />
          <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        </svg>
        {range(4).map((b) => (
          <div key={b} style={{ position: 'absolute', left: 20 + b * 156, top: 380, width: 140, height: 90, boxSizing: 'border-box', borderRadius: 22, border: `6px solid ${GRN}`, background: 'rgba(12,194,129,0.08)' }} />
        ))}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
