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

export const SLUG = '2026-12-21-divisor-sum-twice';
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
const NEU = '#e8eaf1';
const VT = 'rgba(123, 97, 255, 0.16)';

// ---------- word timing (words.json: frame of each spoken word relative to its line) ----------
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken `word` (lowercase token) in line i, plus `off`. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX (size px); nodes are text at 0.78 size (48 px at size 62). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', display: 'flex', alignItems: 'center', gap: 14, lineHeight: 1.2,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 30 : 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

/** A card that fades in at `start`, and dims to 0.38 outside [vs, ve). */
const CardBox: React.FC<{ x: number; y: number; w: number; h: number; start: number; vs: number; ve: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, vs, ve, color = RED, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const inside = Math.max(0, Math.min(1, ease(f, vs, 8) - ease(f, ve, 8)));
  const o = ease(f, start, 8) * (0.38 + 0.62 * inside);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      {children}
    </div>
  );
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

/** Small boxed number (a list entry). */
const NumTile: React.FC<{ x: number; y: number; start: number; v: string; color?: string; fill?: string; w?: number }> = ({ x, y, start, v, color = C.ink, fill = '#fff', w = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 70, boxSizing: 'border-box', borderRadius: 16, background: fill, border: `4px solid ${color}`, color, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};

// ---------- the chain  n -> S(n) -> S(S(n)) ----------
const GP = 330;
const Chain: React.FC<{
  left: number; top: number; scale?: number; tw?: number; fs?: number; vals: [string, string, string]; ats: [number, number, number];
  labels?: [number, number]; labOp?: number; martin?: number; dbl?: number; tagOp?: number; under?: [string, string, string]; midColor?: string; unders?: [number, number, number];
}> = ({ left, top, scale = 1, tw = 170, fs = 120, vals, ats, labels, labOp = 1, martin, dbl, tagOp = 1, under, midColor, unders = [0, 0, 0] }) => {
  const f = useCurrentFrame();
  const th = 170;
  return (
    <div style={{ position: 'absolute', left, top, width: 3 * tw + 2 * GP, height: th, transformOrigin: '0 0', transform: `scale(${scale})` }}>
      {[0, 1, 2].map((i) => {
        const x = i * (tw + GP);
        const on = f >= ats[i];
        const colour = i === 1 && midColor ? midColor : null;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: x, top: 0, width: tw, height: th, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap',
              background: on ? (colour ? VT : '#fff') : '#eef0f6', color: on ? (colour ?? C.ink) : '#c3c8d6', border: `6px solid ${on ? (colour ?? '#cfd4e2') : '#dde0ea'}`, boxShadow: '0 6px 20px rgba(30,40,80,0.08)', transform: on ? `scale(${Math.min(1.08, 0.9 + 0.1 * pop(f, ats[i]))})` : 'none' }}>
              {on ? vals[i] : '?'}
            </div>
            {under && (
              <div style={{ position: 'absolute', left: x - 40, top: th + 12, width: tw + 80, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MET, opacity: ease(f, unders[i], 8) }}>{under[i]}</div>
            )}
          </div>
        );
      })}
      {labels && [0, 1].map((i) => {
        const x = i * (tw + GP) + tw;
        const o = ease(f, labels[i], 8);
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 0, width: GP, height: th, opacity: o }}>
            <svg width={GP} height={th} viewBox={`0 0 ${GP} ${th}`}>
              <path d={`M 30 ${th / 2 - 20} H ${GP - 40}`} stroke={MET} strokeWidth={8} strokeLinecap="round" />
              <path d={`M ${GP - 62} ${th / 2 - 46} L ${GP - 30} ${th / 2 - 20} L ${GP - 62} ${th / 2 + 6}`} stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{ position: 'absolute', left: 0, top: th / 2 + 12, width: GP, textAlign: 'center', fontSize: 52, fontWeight: 800, color: MET, whiteSpace: 'nowrap', opacity: labOp }}>add divisors</div>
          </div>
        );
      })}
      {martin !== undefined && f >= martin && (
        <div style={{ position: 'absolute', left: 0, top: -92, transform: `scale(${pop(f, martin)})`, transformOrigin: '0 100%', background: VT, border: `4px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, opacity: tagOp }}>Martin</div>
      )}
      {dbl !== undefined && f >= dbl && (
        <div style={{ position: 'absolute', left: 2 * (tw + GP), top: -92, transform: `scale(${pop(f, dbl)})`, transformOrigin: '0 100%', background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, opacity: tagOp }}>double!</div>
      )}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['1', '2', '3', '4', '5'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const Sn: React.FC<{ sz: number; t?: string }> = ({ sz, t = 'S(n)' }) => <Tex tex={t} size={sz} />;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Let <Sn sz={sz} /> be {mk(m1, 'the sum of all the positive divisors of n')}. For how many numbers n {mk(m2, 'from 1 to 25')} is {mk(m3, <Sn sz={sz} t="S(S(n)) = 2n" />)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table (two panels) ----------
const RH = 50, TOP = 178, HY = 122;
const PN = [
  { x: 40, w: [190, 80, 120, 200, 190], tag: 830 },
  { x: 1010, w: [150, 80, 120, 200, 130], tag: 1698 },
];
const cx = (p: number, c: number) => PN[p].x + PN[p].w.slice(0, c).reduce((a, b) => a + b, 0);
const rowY = (slot: number) => TOP + slot * RH;
const ORDER = ['sol1-start', 'sol1-primes', 'sol1-powers', 'sol1-rest'];
const sceneIdx = (id: string) => (id === 'variant-answer' ? 99 : ORDER.indexOf(id));
const DASH = '#c5cad6';

type Kind = 'win' | 'ne' | 'past' | 'sx' | 'gt' | 'rest';
type RowDef = { n: number; scene: string; p: 0 | 1; slot: number; s?: number; ss?: number; d?: string; d2?: string; kind: Kind; sPrime?: boolean };
const ROWS: RowDef[] = [
  { n: 1, scene: 'sol1-start', p: 0, slot: 0, s: 1, ss: 1, d: '≠ 2', kind: 'ne' },
  { n: 2, scene: 'sol1-start', p: 0, slot: 1, s: 3, ss: 4, d: '= 4 ✓', kind: 'win', sPrime: true },
  { n: 3, scene: 'sol1-primes', p: 0, slot: 2, s: 4, ss: 7, d: '≠ 6', kind: 'ne' },
  { n: 5, scene: 'sol1-primes', p: 0, slot: 3, s: 6, ss: 12, d: '≠ 10', kind: 'ne' },
  { n: 7, scene: 'sol1-primes', p: 0, slot: 4, s: 8, ss: 15, d: '≠ 14', kind: 'ne' },
  { n: 13, scene: 'sol1-primes', p: 0, slot: 5, s: 14, ss: 24, d: '≠ 26', kind: 'ne' },
  { n: 11, scene: 'sol1-primes', p: 0, slot: 6, ss: 28, kind: 'past' },
  { n: 17, scene: 'sol1-primes', p: 0, slot: 7, ss: 39, kind: 'past' },
  { n: 19, scene: 'sol1-primes', p: 0, slot: 8, ss: 42, kind: 'past' },
  { n: 23, scene: 'sol1-primes', p: 0, slot: 9, ss: 60, kind: 'past' },
  { n: 4, scene: 'sol1-powers', p: 0, slot: 10, s: 7, ss: 8, d: '= 8 ✓', kind: 'win', sPrime: true },
  { n: 8, scene: 'sol1-powers', p: 0, slot: 11, s: 15, ss: 24, d: '≠ 16', kind: 'ne' },
  { n: 16, scene: 'sol1-powers', p: 0, slot: 12, s: 31, ss: 32, d: '= 32 ✓', kind: 'win', sPrime: true },
  { n: 9, scene: 'sol1-rest', p: 1, slot: 0, s: 13, ss: 14, d: '≠ 18', kind: 'ne', sPrime: true },
  { n: 25, scene: 'sol1-rest', p: 1, slot: 1, s: 31, ss: 32, d: '≠ 50', kind: 'ne' },
  { n: 6, scene: 'sol1-rest', p: 1, slot: 2, s: 12, ss: 28, d: '12', d2: '> 12', kind: 'gt' },
  { n: 12, scene: 'sol1-rest', p: 1, slot: 3, s: 28, kind: 'sx' },
  { n: 18, scene: 'sol1-rest', p: 1, slot: 4, s: 39, kind: 'sx' },
  { n: 20, scene: 'sol1-rest', p: 1, slot: 5, s: 42, kind: 'sx' },
  { n: 24, scene: 'sol1-rest', p: 1, slot: 6, s: 60, kind: 'sx' },
  { n: 10, scene: 'sol1-rest', p: 1, slot: 7, ss: 39, d: '> 2n', kind: 'rest' },
  { n: 14, scene: 'sol1-rest', p: 1, slot: 8, ss: 60, d: '> 2n', kind: 'rest' },
  { n: 15, scene: 'sol1-rest', p: 1, slot: 9, ss: 60, d: '> 2n', kind: 'rest' },
  { n: 21, scene: 'sol1-rest', p: 1, slot: 10, ss: 63, d: '> 2n', kind: 'rest' },
  { n: 22, scene: 'sol1-rest', p: 1, slot: 11, ss: 91, d: '> 2n', kind: 'rest' },
];
const GROUPS = [
  { id: 'g1', scene: 'sol1-start', p: 0, a: 0, b: 0, lines: ['start'], color: MET },
  { id: 'gp', scene: 'sol1-primes', p: 0, a: 1, b: 9, lines: ['primes'], color: VIO },
  { id: 'g2', scene: 'sol1-powers', p: 0, a: 10, b: 12, lines: ['powers', 'of 2'], color: AMB },
  { id: 'g9', scene: 'sol1-rest', p: 1, a: 0, b: 1, lines: ['9, 25'], color: GRN },
  { id: 'gs', scene: 'sol1-rest', p: 1, a: 2, b: 6, lines: ['S(n)', '≥ 2n'], color: VIO },
  { id: 'gr', scene: 'sol1-rest', p: 1, a: 7, b: 11, lines: ['the', 'rest'], color: AMB },
];
const TAGS = [
  { id: 'p2', n: 2, scene: 'sol1-start', text: 'prime', color: VIO, keep: true },
  { id: 'p4', n: 4, scene: 'sol1-powers', text: 'prime', color: VIO, keep: true },
  { id: 'np8', n: 8, scene: 'sol1-powers', text: 'not prime', color: MET, keep: false },
  { id: 'p16', n: 16, scene: 'sol1-powers', text: 'prime', color: VIO, keep: true },
  { id: 'p9', n: 9, scene: 'sol1-rest', text: 'prime', color: VIO, keep: true },
];
const BRACKETS = [
  { id: 'wp', scene: 'sol1-primes', p: 0, a: 6, b: 9 },
  { id: 'wr', scene: 'sol1-rest', p: 1, a: 7, b: 11 },
];
type TM = Record<number, { n?: number; s?: number; ss?: number; d?: number; d2?: number }>;
type Variant = { at: number; wins: Record<number, number>; dimFrom: number };

const Table: React.FC<{
  cur: string; tm?: TM; labels?: Record<string, number>; tags?: Record<string, number>; tagEnd?: Record<string, number>; brackets?: Record<string, number>;
  hdr?: [number, number, number, number]; hdr1?: number; hl?: { n: number; from: number; to: number; color: string }[]; glow?: { n: number; at: number }[]; dimOthers?: { from: number; keep: number[] };
  scale?: number; variant?: Variant; x?: number; y?: number;
}> = ({ cur, tm = {}, labels = {}, tags = {}, tagEnd = {}, brackets = {}, hdr, hdr1, hl = [], glow = [], dimOthers, scale = 1, variant, x = 40, y = HY }) => {
  const f = useCurrentFrame();
  const ci = sceneIdx(cur);
  const hd = hdr ?? [-999, -999, -999, -999];
  const h1 = hdr1 ?? (ci >= 3 ? -999 : INF);
  const textStyle: React.CSSProperties = { position: 'absolute', fontSize: 48, fontWeight: 800, lineHeight: `${RH}px`, height: RH, whiteSpace: 'nowrap', textAlign: 'center' };
  const vOp = variant ? 1 - ease(f, variant.at, 10) : 1;
  return (
    <div style={{ position: 'absolute', inset: 0, transformOrigin: `${x}px ${y}px`, transform: `translate(0px, 0px) scale(${scale})` }}>
      {/* headers */}
      {[0, 1].map((p) => {
        const t = p === 0 ? hd : [h1, h1, h1, h1];
        const heads = ['n', 'S(n)', 'S(S(n))', '2n'];
        return (
          <div key={p}>
            {heads.map((h, c) => {
              const shown = f >= t[c];
              if (!shown) return null;
              const isD = c === 3;
              const txt = isD && variant && f >= variant.at ? '2n + 1' : h;
              return (
                <div key={c} style={{ ...textStyle, left: cx(p, c + 1), top: HY, width: PN[p].w[c + 1], color: MET, opacity: ease(f, t[c], 8), overflow: 'visible' }}>{txt}</div>
              );
            })}
            {f >= t[0] && <div style={{ position: 'absolute', left: PN[p].x + PN[p].w[0], top: HY + RH + 2, width: PN[p].w.slice(1).reduce((a, b) => a + b, 0) * ease(f, t[0], 14), height: 5, borderRadius: 3, background: '#d5d9e6' }} />}
          </div>
        );
      })}
      {/* group labels */}
      {GROUPS.map((g) => {
        const gi = sceneIdx(g.scene);
        const t = gi < ci ? -999 : gi === ci ? labels[g.id] ?? INF : INF;
        if (f < t) return null;
        const o = ease(f, t, 10);
        return (
          <div key={g.id} style={{ position: 'absolute', left: PN[g.p].x, top: rowY(g.a), width: PN[g.p].w[0] - 6, height: (g.b - g.a + 1) * RH, display: 'flex', alignItems: 'center', opacity: o }}>
            <div style={{ position: 'absolute', left: 0, top: 4, width: 8, bottom: 4, borderRadius: 4, background: g.color }} />
            <div style={{ marginLeft: 20, fontSize: 48, fontWeight: 800, lineHeight: '48px', color: g.color, whiteSpace: 'nowrap' }}>
              {g.lines.map((l, i) => <div key={i}>{l}</div>)}
            </div>
          </div>
        );
      })}
      {/* rows */}
      {ROWS.map((r) => {
        const done = sceneIdx(r.scene) < ci;
        const m = tm[r.n] ?? {};
        const tn = m.n ?? (done ? -999 : INF);
        if (f < tn) return null;
        const g = (k: 's' | 'ss' | 'd' | 'd2') => m[k] ?? (done ? -999 : INF);
        const ts = g('s'), tss = g('ss'), td = g('d'), td2 = g('d2');
        const y0 = rowY(r.slot);
        const p = r.p;
        const win = r.kind === 'win';
        const base = win && f >= td ? OK : C.ink;
        const tagT = TAGS.find((t) => t.n === r.n);
        const tagOn = r.sPrime && tagT && (tags[tagT.id] !== undefined ? f >= tags[tagT.id] : sceneIdx(tagT.scene) < ci);
        const cell = (c: number, txt: string, color: string, t: number, extra?: React.CSSProperties) => f >= t && (
          <div style={{ ...textStyle, left: cx(p, c), top: y0, width: PN[p].w[c], color, opacity: ease(f, t, 8), transform: `scale(${0.85 + 0.15 * pop(f, t)})`, ...extra }}>{txt}</div>
        );
        const dash = (c: number, extra?: React.CSSProperties) => cell(c, '–', DASH, tn, extra);
        let dTxt = r.d ?? '';
        let dCol = r.kind === 'win' ? OK : RED;
        if (r.d2 && f >= td2) dTxt = r.d2;
        else if (r.d2) dCol = C.ink;
        const dimV = variant && f >= variant.dimFrom && !(r.n in variant.wins);
        const dimK = dimOthers && f >= dimOthers.from && !dimOthers.keep.includes(r.n);
        const wo = variant ? variant.wins[r.n] : undefined;
        const rowBg = (win && f >= td && !variant) || (wo !== undefined && f >= wo) ? 'rgba(33,196,93,0.13)' : dimV ? 'rgba(239,67,67,0.10)' : 'transparent';
        const merged = r.kind === 'sx' && f >= td;
        return (
          <div key={r.n} style={{ opacity: dimK ? 0.35 : dimV && r.kind !== 'sx' ? 0.55 : 1 }}>
            <div style={{ position: 'absolute', left: PN[p].x + PN[p].w[0] - 8, top: y0 + 2, width: PN[p].w.slice(1).reduce((a, b) => a + b, 0) + 8, height: RH - 4, borderRadius: 14, background: rowBg }} />
            {cell(1, String(r.n), base, tn)}
            {r.s !== undefined && cell(2, String(r.s), tagOn ? VIO : C.ink, ts)}
            {(r.kind === 'past' || r.kind === 'rest' || r.kind === 'sx') && (r.kind === 'sx' ? null : dash(2))}
            {r.kind === 'sx' && f < ts && dash(2)}
            {r.kind === 'sx' && !merged && dash(3)}
            {r.kind === 'sx' && merged && cell(3, 'S(n) > 2n', RED, td, { width: PN[p].w[3] + PN[p].w[4], opacity: ease(f, td, 8) * (variant ? Math.min(1, vOp + ease(f, variant.dimFrom, 10)) : 1) })}
            {r.ss !== undefined && cell(3, String(r.ss), base, tss)}
            {r.kind === 'past' && dash(4, { opacity: ease(f, tn, 8) * vOp })}
            {r.kind !== 'sx' && r.kind !== 'past' && r.d && cell(4, dTxt, dCol, td, { opacity: ease(f, td, 8) * vOp, transform: `scale(${0.85 + 0.15 * pop(f, td)})` })}
            {wo !== undefined && f >= wo && cell(4, r.n === 3 ? '= 7 ✓' : '= 15 ✓', OK, wo, { width: 190 })}
          </div>
        );
      })}
      {/* highlights */}
      {hl.map((h, i) => {
        const r = ROWS.find((q) => q.n === h.n);
        if (!r || f < h.from || f >= h.to) return null;
        const o = ease(f, h.from, 8) * (1 - ease(f, h.to - 8, 8));
        return <div key={i} style={{ position: 'absolute', left: PN[r.p].x + PN[r.p].w[0] - 12, top: rowY(r.slot), width: PN[r.p].w.slice(1).reduce((a, b) => a + b, 0) + 16, height: RH, borderRadius: 16, border: `5px solid ${h.color}`, boxSizing: 'border-box', background: 'rgba(245,159,10,0.12)', opacity: o }} />;
      })}
      {glow.map((h, i) => {
        const r = ROWS.find((q) => q.n === h.n);
        if (!r || f < h.at) return null;
        const o = ease(f, h.at, 8);
        return <div key={i} style={{ position: 'absolute', left: PN[r.p].x + PN[r.p].w[0] - 12, top: rowY(r.slot), width: PN[r.p].w.slice(1).reduce((a, b) => a + b, 0) + 16, height: RH, borderRadius: 16, border: `5px solid ${OK}`, boxSizing: 'border-box', boxShadow: `0 0 ${14 + 8 * Math.sin(f / 5)}px ${OK}`, opacity: o }} />;
      })}
      {/* tags in the tag zone */}
      {TAGS.map((tg) => {
        const r = ROWS.find((q) => q.n === tg.n)!;
        const ti = sceneIdx(tg.scene);
        const t = ti < ci ? (tg.keep ? -999 : INF) : ti === ci ? tags[tg.id] ?? INF : INF;
        const te = tagEnd[tg.id] ?? INF;
        if (f < t || f >= te) return null;
        return (
          <div key={tg.id} style={{ position: 'absolute', left: PN[r.p].tag, top: rowY(r.slot) + 2, height: RH - 4, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 16px', borderRadius: 999, fontSize: 48, fontWeight: 800, lineHeight: '44px', whiteSpace: 'nowrap',
            background: tg.color === MET ? '#eceef4' : VT, color: tg.color, border: `3px solid ${tg.color}`, opacity: ease(f, t, 8) * (1 - ease(f, te - 7, 7)) * vOp, transform: `scale(${0.85 + 0.15 * pop(f, t)})`, transformOrigin: '0 50%' }}>{tg.text}</div>
        );
      })}
      {BRACKETS.map((b) => {
        const bi = sceneIdx(b.scene);
        const t = bi < ci ? -999 : bi === ci ? brackets[b.id] ?? INF : INF;
        if (f < t) return null;
        const hh = (b.b - b.a + 1) * RH;
        return (
          <div key={b.id} style={{ position: 'absolute', left: PN[b.p].tag, top: rowY(b.a), height: hh, display: 'flex', alignItems: 'center', opacity: ease(f, t, 10) * vOp }}>
            <div style={{ width: 8, height: hh - 8, borderRadius: 4, background: RED, marginRight: 10 }} />
            <div style={{ fontSize: 48, fontWeight: 800, lineHeight: '48px', color: RED, whiteSpace: 'nowrap' }}>
              <div>way</div><div>past</div><div>double</div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = wd(scene, 0, 'divisors', 0, 6), b = wd(scene, 0, 'divisors', 1, 6);
  return (
    <Chain left={200} top={370} scale={1.3} vals={['2', '3', '4']} ats={[0, a, b]} labels={[wd(scene, 0, 'add'), wd(scene, 0, 'then')]}
      martin={wd(scene, 0, 'martin')} dbl={wd(scene, 0, 'exactly', 0, 8)} />
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 14);
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Chain left={200 - 140 * k} top={370 - 245 * k} scale={1.3 - 0.88 * k} vals={['2', '3', '4']} ats={[0, 0, 0]} labels={[0, 0]} labOp={1 - k} dbl={0} tagOp={1 - ease(f, 0, 8)} martin={0} />
      <QCard y={222} w={1800} sz={50} start={13} m1={wd(scene, 1, 'sum')} m2={wd(scene, 2, 'from')} m3={wd(scene, 2, 's')} />
      <ChoiceRow x={60} y={410} size={54} start={14} pulses={pulses} />
      <Chip x={60} y={535} start={wd(scene, 1, 'sum')} color={GRN} soft size={52}><Tex tex={T`S(n) = \text{sum of all divisors of } n`} size={56} color={GRN} /></Chip>
      <Chip x={60} y={650} start={wd(scene, 2, 'equal')} color={VIO} soft size={52}>goal: <Tex tex={T`S(S(n)) = 2n`} size={56} color={VIO} /></Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const t2 = wd(scene, 1, 'two');
  const t3 = wd(scene, 1, 'three');
  const t4 = wd(scene, 1, 'four');
  return (
    <>
      <QCard y={125} w={1800} sz={48} start={-20} />
      <ChoiceRow x={60} y={318} size={48} start={-20} />
      <Label x={60} y={425} start={0} center={false} size={50} color={MET}>What we know</Label>
      <EqSplit x={60} y={500} parts={[[W('Step 1: add the divisors of n'), wd(scene, 0, 'add')]]} />
      <EqSplit x={60} y={585} parts={[[W('Step 2: add the divisors of that total'), wd(scene, 0, 'then')]]} />
      <EqSplit x={60} y={680} parts={[[W('Goal:'), wd(scene, 1, 'final')], [T`S(S(n)) = 2n`, wd(scene, 1, 'double')]]} />
      <Chain left={1010} top={470} scale={0.4} vals={['2', '3', '4']} ats={[t2, t3, t4]} labels={[t3, t4]} labOp={0} />
      <Chip x={1010} y={398} start={t4 + 4} color={OK} size={54}>4 = 2 × 2</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={125} w={1800} sz={48} start={-20} />
    <ChoiceRow x={60} y={318} size={48} start={-20} />
    <Chain left={1010} top={470} scale={0.4} vals={['2', '3', '4']} ats={[0, 0, 0]} labels={[0, 0]} labOp={0} />
    <Chip x={1010} y={398} start={0} color={OK} size={54}>4 = 2 × 2</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);

// ---------- fact card (primes) ----------
const FactCard: React.FC<{ a: number; b: number; c: number; d: number; e: number; end?: number }> = ({ a, b, c, d, e, end = INF }) => {
  const f = useCurrentFrame();
  if (f < a || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 1040, top: 130, width: 830, height: 230, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, a, 8) * (1 - ease(f, end - 7, 7)) }}>
      <EqSplit x={30} y={24} parts={[[W('prime p: divisors'), a], [W('1'), b], [W('and p'), c]]} color={VIO} />
      <EqSplit x={30} y={118} parts={[[T`S(p) =`, d], [T`p + 1`, e]]} color={C.ink} lastColor={GRN} />
    </div>
  );
};

// ---------- solution 1 ----------
const Start: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const tm: TM = {
    1: { n: t(2, 'one'), s: t(2, 'one', 2), ss: t(2, 'one', 3), d: t(2, 'two') },
    2: { n: t(3, 'two'), s: t(3, 'three'), ss: t(3, 'four'), d: t(3, 'double') },
  };
  return (
    <>
      <Table cur="sol1-start" tm={tm} hdr={[t(0, 'n'), t(0, 's'), t(0, 's', 1), t(0, 'double')]}
        labels={{ g1: tm[1].n! }} tags={{ p2: t(3, 'prime') }} />
      <FactCard a={t(1, "prime's")} b={t(1, 'one', 0)} c={t(1, 'and')} d={t(1, 'sum')} e={t(1, 'plus')} />
      <Chip x={1040} y={400} start={t(3, 'double')} color={OK} size={54}>4 = 2 × 2</Chip>
    </>
  );
};

const Primes: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const tm: TM = {
    3: { n: t(0, 'three'), s: t(0, 'four'), ss: t(0, 'seven'), d: t(1, 'six') },
    5: { n: t(0, 'five'), s: t(0, 'six'), ss: t(0, 'twelve'), d: t(1, 'ten') },
    7: { n: t(0, 'seven', 1), s: t(0, 'eight'), ss: t(0, 'fifteen'), d: t(1, 'fourteen') },
    13: { n: t(2, 'thirteen'), s: t(2, 'fourteen'), ss: t(2, 'twenty-four'), d: t(2, 'twenty-six') },
    11: { n: t(3, 'eleven'), ss: t(3, 'twenty-eight') },
    17: { n: t(3, 'seventeen'), ss: t(3, 'thirty-nine') },
    19: { n: t(3, 'nineteen'), ss: t(3, 'forty-two') },
    23: { n: t(3, 'twenty-three'), ss: t(3, 'sixty') },
  };
  return (
    <>
      <Table cur="sol1-primes" tm={tm} labels={{ gp: t(0, 'primes') }} brackets={{ wp: t(3, 'way') }}
        hl={[{ n: 7, from: t(1, 'came'), to: t(1, 'count', 0, 20), color: AMB }]} />
      <FactCard a={-999} b={-999} c={-999} d={-999} e={-999} end={scene.frames - 10} />
    </>
  );
};

const Powers: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const tm: TM = {
    4: { n: t(0, "four's"), s: t(0, 'seven'), ss: t(0, 'eight'), d: t(0, 'double') },
    8: { n: t(1, "eight's"), s: t(1, 'fifteen'), ss: t(1, 'twenty-four'), d: t(1, 'sixteen') },
    16: { n: t(2, "sixteen's"), s: t(2, 'thirty-one'), ss: t(2, 'thirty-two'), d: t(2, 'double') },
  };
  return (
    <Table cur="sol1-powers" tm={tm} labels={{ g2: t(0, 'powers') }}
      tags={{ p4: t(0, 'prime'), np8: t(1, 'not'), p16: t(2, 'prime') }} tagEnd={{ np8: at(scene, 2) + 30 }} />
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const end = lineEnd(scene, 7);
  const f = useCurrentFrame();
  const tm: TM = {
    9: { n: t(0, 'nine'), s: t(0, 'thirteen'), ss: t(0, 'fourteen'), d: t(0, 'eighteen') },
    25: { n: t(1, 'twenty-five'), s: t(1, 'thirty-one'), ss: t(1, 'thirty-two'), d: t(1, 'fifty') },
    6: { n: t(2, "six's"), s: t(2, 'twelve'), d: t(2, 'six', 0, 0), ss: t(2, 'twenty-eight'), d2: t(2, 'climb') },
    12: { n: t(3, 'twelve'), s: t(3, 'twenty-eight'), d: t(3, 'twenty-eight', 0, 10) },
    18: { n: t(3, 'eighteen'), s: t(3, 'thirty-nine'), d: t(3, 'thirty-nine', 0, 10) },
    20: { n: t(3, 'twenty'), s: t(3, 'forty-two'), d: t(3, 'forty-two', 0, 10) },
    24: { n: t(3, 'twenty-four'), s: t(3, 'sixty'), d: t(3, 'sixty', 0, 10) },
    10: { n: t(4, 'ten'), ss: t(5, 'thirty-nine'), d: t(5, 'thirty-nine', 0, 8) },
    14: { n: t(4, 'fourteen'), ss: t(5, 'sixty', 0), d: t(5, 'sixty', 0, 8) },
    15: { n: t(4, 'fifteen'), ss: t(5, 'sixty', 1), d: t(5, 'sixty', 1, 8) },
    21: { n: t(4, 'twenty-one'), ss: t(5, 'sixty-three'), d: t(5, 'sixty-three', 0, 8) },
    22: { n: t(4, 'twenty-two'), ss: t(5, 'ninety-one'), d: t(5, 'ninety-one', 0, 8) },
  };
  // the "S(n) >= 2n" group rows 12..24 show S(n) first; the tag is the S(n) > 2n cell (d)
  const overlay = ease(f, t(7, 'three'), 8);
  return (
    <>
      <Table cur="sol1-rest" tm={tm} hdr1={0}
        labels={{ g9: t(0, 'nine'), gs: t(2, "six's"), gr: t(4, 'leaves') }}
        tags={{ p9: t(0, 'prime') }} brackets={{ wr: t(5, 'way') }}
        glow={[{ n: 2, at: t(6, 'two') }, { n: 4, at: t(6, 'four') }, { n: 16, at: t(6, 'sixteen') }]}
        dimOthers={{ from: t(6, 'winners'), keep: [2, 4, 16] }} />
      <Chip x={1010} y={545} start={t(2, 'next')} end={at(scene, 3) + 100} color={VIO} soft size={50} w={860}>
        <div>
          <div>S(m) is always more than m</div>
          <div>(for m &gt; 1) ↑ only climbs</div>
        </div>
      </Chip>
      {f >= t(7, 'three') && (
        <div style={{ position: 'absolute', inset: 0, background: `rgba(246,247,251,${0.9 * overlay})` }} />
      )}
      {f >= t(7, 'three') && (
        <>
          <div style={{ position: 'absolute', left: 960 - 520, top: 230, width: 1040, height: 420, boxSizing: 'border-box', background: '#fff', borderRadius: 40, boxShadow: '0 16px 50px rgba(30,40,80,0.15)', opacity: overlay, transform: `scale(${pop(f, t(7, 'three'))})`, transformOrigin: '50% 50%' }} />
          <div style={{ position: 'absolute', left: 960, top: 262, transform: `translateX(-50%) scale(${pop(f, t(7, 'three'))})`, fontSize: 150, fontWeight: 900, color: OK, whiteSpace: 'nowrap' }}>3 numbers</div>
          <ChoiceRow x={960 - 440} y={500} size={64} start={t(7, 'three')} greenAt={t(7, 'c')} />
          <Confetti x={960} y={330} start={end} seed={21} />
          <Chime start={end} />
        </>
      )}
    </>
  );
};

// ---------- solution 2 ----------
const BU = 70;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L3 = at(scene, 2);
  const bx = 1010;
  const by = 150;
  const bt = [t(2, 'one'), t(2, 'two', 1), t(2, 'four')];
  const cols = [t(3, 'for'), t(3, 'two'), t(3, 'four'), t(3, 'eight'), t(3, 'sixteen')];
  const svals = [t(3, 'three'), t(3, 'seven'), t(3, 'fifteen'), t(3, 'thirty-one')];
  const n8 = t(4, 'eight');
  const DX = 250;
  const TX = (i: number) => 400 + DX * i;
  const tv = [3, 7, 15, 31];
  const RN = 400, RS = 520;
  return (
    <>
      {/* L1: the chain */}
      <Win from={0} to={L3}>
        <Chain left={180} top={150} tw={300} fs={62} vals={['n', 'prime p', 'p + 1']} ats={[0, t(0, 'prime'), t(0, 'adds')]}
          labels={[t(0, 'prime'), t(0, 'adds')]} midColor={VIO} under={['', 'S(n)', 'S(S(n))']} unders={[0, t(0, 'prime'), t(0, 'adds')]} />
      </Win>
      {/* L2: the two rows (stay a moment into L3) */}
      <Win from={0} to={L3 + 85}>
        <EqSplit x={960} y={450} center parts={[[T`S(n)`, t(1, 's')], [T`+ 1`, t(1, 'plus')], [T`= 2n`, t(1, 'equal')]]} />
        <EqSplit x={960} y={570} center parts={[[T`S(n)`, t(1, 's', 1)], [T`=`, t(1, 'must')], [T`2n`, t(1, 'two', 1)], [T`- 1`, t(1, 'minus')]]} lastColor={GRN} />
      </Win>
      {/* L3: blocks, in a band at the top that stays */}
      <Win from={L3} to={INF}>
        <EqSplit x={60} y={140} parts={[[T`1 + 2 + 4`, t(2, 'one')], [T`= 7`, t(2, 'seven')]]} />
        <EqSplit x={60} y={235} parts={[[T`7 = 2 \times 4`, t(2, 'double')], [T`- 1`, t(2, 'four', 1)]]} />
        {[[1, 0], [2, 1], [4, 3]].map(([w, off], k) => (
          <div key={k} style={{ position: 'absolute', left: bx + off * BU, top: by, width: w * BU, height: 80, boxSizing: 'border-box', background: [GRN, VIO, AMB][k], borderRadius: 12, border: '3px solid #fff', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: ease(f, bt[k], 6), transform: `scale(${pop(f, bt[k])})` }}>{w}</div>
        ))}
        {f >= t(2, 'less') && (
          <div style={{ position: 'absolute', left: bx + 7 * BU, top: by, width: BU, height: 80, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 12, background: 'rgba(239,67,67,0.10)', opacity: ease(f, t(2, 'less'), 8) }} />
        )}
        {f >= t(2, 'double') && (
          <div style={{ position: 'absolute', left: bx, top: by + 94, width: 8 * BU * ease(f, t(2, 'double'), 12), height: 12, borderRadius: 6, background: MET }} />
        )}
        <Label x={bx} y={by + 112} start={t(2, 'double')} center={false} size={52} color={MET}>double 4</Label>
        <Label x={bx + 7.5 * BU} y={by + 112} start={t(2, 'less')} size={52} color={RED}>1 short</Label>
      </Win>
      {/* L4-L5: small table */}
      <Win from={at(scene, 3) - 14} to={INF}>
        <Label x={100} y={RN + 6} start={cols[0]} center={false} size={56} color={MET}>n</Label>
        <Label x={100} y={RS + 6} start={t(3, 's')} center={false} size={56} color={MET}>S(n)</Label>
        {[2, 4, 8, 16].map((v, i) => (
          <NumTile key={v} x={TX(i) - 55} y={RN} start={cols[i + 1]} v={String(v)} w={140} color={v === 8 && f >= n8 + 12 ? RED : C.ink} />
        ))}
        {tv.map((v, i) => (
          <NumTile key={v} x={TX(i) - 55} y={RS} start={svals[i]} v={String(v)} w={140} color={i === 2 && f >= t(4, "isn't") ? RED : f >= t(4, 'fifteen') ? VIO : C.ink} fill={i === 2 && f >= t(4, "isn't") ? 'rgba(239,67,67,0.10)' : f >= t(4, 'fifteen') ? VT : '#fff'} />
        ))}
        {[0, 1, 3].map((i) => (
          <Label key={i} x={TX(i) + 15} y={RS + 85} start={t(4, 'fifteen')} size={50} color={VIO}>prime</Label>
        ))}
        <Label x={TX(2) + 15} y={RS + 85} start={t(4, "isn't")} size={50} color={RED}>not prime</Label>
        <Strike x={TX(2) - 62} y={RN + 36} w={152} start={t(4, 'fails')} />
        <Label x={TX(2) + 15} y={RS + 150} start={t(4, 'fails')} size={50} color={RED}>8 fails</Label>
        <Chip x={960} y={742} center start={t(4, 'use')} color={GRN} soft size={50}>find winners fast; the table proves nothing else works</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const L = (i: number) => at(scene, i);
  const CY = [135, 355, 575];
  return (
    <>
      {/* B */}
      <CardBox x={50} y={CY[0]} w={880} h={200} start={0} vs={0} ve={L(1)}>
        <Chip x={74} y={CY[0] + 22} start={t(0, 'two')} color={RED} size={54}>B · 2</Chip>
        <EqSplit x={290} y={CY[0] + 22} parts={[[W('missed'), t(0, 'misses')], [T`16`, t(0, 'sixteen')]]} color={RED} />
        <EqSplit x={74} y={CY[0] + 112} parts={[[W('biggest power of 2'), t(0, 'biggest')], [T`\le 25`, t(0, 'twenty-five')]]} />
      </CardBox>
      {/* D */}
      <CardBox x={50} y={CY[1]} w={880} h={200} start={L(3)} vs={L(3)} ve={L(4)}>
        <Chip x={74} y={CY[1] + 22} start={t(3, 'four')} color={RED} size={54}>D · 4</Chip>
        {[[2, t(3, 'two')], [4, t(3, 'works')], [8, t(3, 'eight')], [16, t(3, 'included')]].map(([v, st], i) => (
          <NumTile key={v} x={300 + i * 135} y={CY[1] + 22} start={st} v={String(v)} w={115} />
        ))}
        <Strike x={300 + 2 * 135 - 6} y={CY[1] + 52} w={128} start={t(3, 'eight', 0, 14)} />
        <EqSplit x={74} y={CY[1] + 112} parts={[[W('assumed all four work'), t(3, 'assumed')]]} />
      </CardBox>
      {/* A */}
      <CardBox x={50} y={CY[2]} w={880} h={200} start={L(4)} vs={L(4)} ve={INF}>
        <Chip x={74} y={CY[2] + 22} start={t(4, 'one')} color={RED} size={54}>A · 1</Chip>
        <EqSplit x={290} y={CY[2] + 28} parts={[[W('primes only'), t(4, 'primes')]]} color={RED} />
        {[2, 3, 5, 7].map((v, i) => (
          <NumTile key={v} x={74 + i * 135} y={CY[2] + 112} start={t(4, 'primes')} v={String(v)} w={115} color={i === 0 ? C.ink : '#b8bdcc'} />
        ))}
        <NumTile x={614} y={CY[2] + 112} start={t(4, 'primes')} v="…" w={80} color="#b8bdcc" />
        <NumTile x={74} y={CY[2] + 112} start={t(4, 'two')} v="2" w={115} color={OK} fill="rgba(33,196,93,0.15)" />
        <Label x={730} y={CY[2] + 118} start={t(4, 'wins')} center={false} size={52} color={OK}>2 wins</Label>
      </CardBox>
      {/* E */}
      <CardBox x={960} y={135} w={910} h={700} start={L(1)} vs={L(1)} ve={L(3) + 45}>
        <Chip x={990} y={160} start={t(1, 'five')} color={RED} size={54}>E · 5</Chip>
        <Label x={1000} y={260} start={t(1, 'prime')} center={false} size={50}>S(n) is prime for each:</Label>
        {[['2', 'two'], ['4', 'four'], ['9', 'nine'], ['16', 'sixteen'], ['25', 'twenty-five']].map(([v, w], i) => (
          <NumTile key={v} x={1000 + i * 160} y={340} start={t(1, w)} v={v} w={140} />
        ))}
        <EqSplit x={1000} y={470} parts={[[W('prime sum: next step is +1'), t(2, 'adds')]]} />
        <EqSplit x={1000} y={570} parts={[[T`S(S(9)) =`, t(2, 'nine')], [T`14`, t(2, 'fourteen')]]} />
        <EqSplit x={1000} y={660} parts={[[T`S(S(25)) =`, t(2, 'twenty-five')], [T`32`, t(2, 'thirty-two')]]} />
        <Chip x={1000} y={750} start={t(2, 'fourteen')} color={RED} size={50}>not double</Chip>
      </CardBox>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      Same <Sn sz={sz} />, n {mk(m1, 'from 1 to 25')}. For how many n is {mk(m2, <Sn sz={sz} t="S(S(n)) = 2n + 1" />)}?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={160} y={330} w={1600} sz={66} m1={wd(scene, 0, 'one')} m2={wd(scene, 1, 'equal')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard x={60} y={260} w={1240} sz={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  const end = lineEnd(scene, 5);
  const hdrAt = t(0, 'now');
  const w3 = t(1, 'plus', 0, 4), w7 = t(1, 'plus', 1, 4);
  const dimAt = t(2, 'every');
  const cardAt = at(scene, 3);
  const co = ease(f, cardAt, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, 0, 12) }}>
        <Table cur="variant-answer" variant={{ at: hdrAt, wins: { 3: w3, 7: w7 }, dimFrom: dimAt }} />
      </div>
      {[[2, w3, '2·3+1'], [4, w7, '2·7+1']].map(([slot, st, txt]) => f >= (st as number) && (
        <div key={String(txt)} style={{ position: 'absolute', left: PN[0].tag, top: rowY(slot as number), height: RH, lineHeight: `${RH}px`, fontSize: 48, fontWeight: 800, color: OK, whiteSpace: 'nowrap', opacity: ease(f, st as number, 8) }}>{txt}</div>
      ))}
      {f >= cardAt && (
        <div style={{ position: 'absolute', left: 1010, top: 330, width: 870, height: 470, boxSizing: 'border-box', background: '#fff', borderRadius: 32, boxShadow: '0 10px 36px rgba(30,40,80,0.12)', opacity: co, transform: `translateX(${(1 - co) * 60}px)` }} />
      )}
      <Chip x={1040} y={360} start={t(3, 'three')} color={VIO} soft size={50} w={810}>3 and 7: each one below a power of 2</Chip>
      {f >= end && <Confetti x={1445} y={600} start={end} seed={9} />}
      {f >= t(5, 'two') && (
        <div style={{ position: 'absolute', left: 1075, top: 570, width: 740, height: 190, boxSizing: 'border-box', borderRadius: 40, background: OK, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t(5, 'two'))})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>2 numbers</div>
      )}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, w: string, nth = 0, off = 0) => wd(scene, i, w, nth, off);
  return (
    <>
      <Label x={960} y={160} start={t(0, 'go')} size={74} weight={900}>Go one step at a time</Label>
      <EqSplit x={960} y={270} center parts={[[W('prime p'), t(0, "prime's")], [T`S(p) =`, t(0, 'sum')], [T`p + 1`, t(0, 'plus')]]} lastColor={GRN} />
      <Label x={960} y={430} start={t(1, 'when')} size={74} weight={900} color={VIO}>When S(n) is prime</Label>
      <EqSplit x={960} y={540} center parts={[[T`S(n) =`, t(1, 'be')], [T`2n - 1`, t(1, 'two')]]} lastColor={VIO} />
      <Chip x={960} y={680} center start={t(1, 'powers')} color={VIO} soft size={62}>powers of 2 fit</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy adding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': Start,
  'sol1-primes': Primes,
  'sol1-powers': Powers,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the chain 2 -> ? -> 4 with a "x 2" swoosh and grey "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Else', <span key="u" style={{ color: OK }}>Doubles?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {[['2', 0], ['?', 1], ['4', 2]].map(([v, i]) => (
        <div key={String(v)} style={{ position: 'absolute', left: 10 + Number(i) * 215, top: 190, width: 180, height: 200, boxSizing: 'border-box', borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 140, fontWeight: 900, background: v === '?' ? VT : '#fff', color: v === '?' ? VIO : C.ink, border: `8px solid ${v === '?' ? VIO : '#cfd4e2'}`, boxShadow: '0 8px 20px rgba(30,40,80,0.12)' }}>{v}</div>
      ))}
      {[0, 1].map((i) => (
        <svg key={i} style={{ position: 'absolute', left: 190 + i * 215, top: 270, overflow: 'visible' }} width={35} height={40} viewBox="0 0 35 40">
          <path d="M 2 20 H 30 M 18 6 L 32 20 L 18 34" stroke={MET} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={660} height={200} viewBox="0 0 660 200">
        <path d="M 100 170 C 200 20 460 20 560 170" stroke={OK} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d="M 535 120 L 562 176 L 505 170" stroke={OK} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ position: 'absolute', left: 330 - 80, top: 36, width: 160, textAlign: 'center', background: OK, color: '#fff', borderRadius: 999, fontSize: 68, fontWeight: 900, padding: '0 10px' }}>× 2</div>
      <div style={{ position: 'absolute', left: 0, top: 440, width: 660, display: 'flex', gap: 10, justifyContent: 'center' }}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} style={{ width: 80, height: 80, borderRadius: 18, background: NEU, color: '#b4b9c8', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - i * 0.13 }}>?</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
