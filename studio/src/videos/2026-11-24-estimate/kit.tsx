import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-estimate';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OVER = '#f59e0b'; // rounded up ▲
export const UNDER = '#3b82f6'; // rounded down ▼
export const FRIEND = '#0cc281'; // friendly numbers
export const PC = '#7b61ff'; // P
export const QC = '#f59e0b'; // Q
export const RC = '#3b82f6'; // R
export const BAD = '#ef4343';
export const GOOD = '#21c45d';
export const INF = 1e9;
export { Tex };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p.toLowerCase(), f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` words into it, `nth` = which occurrence). Throws if absent. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
export const ls = (s: Scene, i: number, t = 0) => s.lines[i].from + Math.round(s.lines[i].frames * t);

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

const vis = (f: number, a: number, b = INF) => ease(f, a, 8) * (1 - ease(f, b - 7, 7));

// ---------- text pieces ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame; all keep their final place. Strings are KaTeX. */
export const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  if (f < Math.min(...parts.map((p) => p[1])) || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, textAlign: center ? 'center' : 'left', opacity: o, fontSize: Math.max(48, size), fontWeight: weight, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2 }}>
      {children}
    </div>
  );
};

export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '6px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; start?: number; children: React.ReactNode }> = ({ x = 120, y = 140, w = 1680, size = 52, start = 0, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '22px 40px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', ...fadeUp(f, start, 12) }}>{children}</div>
  );
};

// ---------- the round snap ----------
/** An ugly number that shakes once, then becomes its friendly number (≈ slides in, ▲ rounded up / ▼ rounded down). Left-anchored at x. */
export const Snap: React.FC<{ x: number; y: number; ugly: React.ReactNode; friendly: React.ReactNode; at: number; dir: 1 | -1; size?: number; show?: number; end?: number; h?: number }> = ({ x, y, ugly, friendly, at, dir, size = 72, show = 0, end = INF, h }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 10) * (1 - ease(f, end - 7, 7));
  if (o <= 0) return null;
  const shake = f >= at && f < at + 10 ? Math.sin((f - at) * 2.4) * 10 : 0;
  const a = ease(f, at + 8, 8);
  const p = f >= at + 8 ? pop(f, at + 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: h, display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <span style={{ display: 'inline-block', transform: `translateX(${shake}px)`, color: f >= at + 8 ? C.muted : C.ink }}>{ugly}</span>
      <span style={{ opacity: a, color: C.muted, transform: `translateX(${(1 - a) * -20}px)` }}>≈</span>
      <span style={{ opacity: a, color: FRIEND, transform: `scale(${0.6 + 0.4 * p})`, display: 'inline-flex', alignItems: 'center', gap: 8 }}>
        {friendly}
        <span style={{ fontSize: 52, color: dir > 0 ? OVER : UNDER }}>{dir > 0 ? '▲' : '▼'}</span>
      </span>
    </div>
  );
};

/** In-place round: the ugly number shakes and turns into its friendly one, with a ▲/▼ badge. */
export const Morph: React.FC<{ ugly: React.ReactNode; friendly: React.ReactNode; at: number; dir: 1 | -1 }> = ({ ugly, friendly, at, dir }) => {
  const f = useCurrentFrame();
  const shake = f >= at && f < at + 8 ? Math.sin((f - at) * 2.4) * 8 : 0;
  if (f < at + 9) return <span style={{ display: 'inline-block', transform: `translateX(${shake}px)` }}>{ugly}</span>;
  const p = pop(f, at + 9);
  return (
    <span style={{ position: 'relative', display: 'inline-block', color: FRIEND, transform: `scale(${0.7 + 0.3 * p})` }}>
      {friendly}
      <span style={{ position: 'absolute', left: '100%', marginLeft: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 52, color: dir > 0 ? OVER : UNDER }}>{dir > 0 ? '▲' : '▼'}</span>
    </span>
  );
};

// ---------- answer choices: five fixed columns ----------
export const CX = [280, 640, 1000, 1360, 1720];
export type Cho = { t: string; start?: number; red?: number; green?: number; dim?: boolean; note?: React.ReactNode; noteAt?: number };
export const Choices: React.FC<{ y: number; items: Cho[]; size?: number }> = ({ y, items, size = 60 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((c, i) => {
        const o = ease(f, c.start ?? 0, 10);
        const red = c.dim ? 1 : c.red === undefined ? 0 : ease(f, c.red, 8);
        const strike = c.dim ? 1 : c.red === undefined ? 0 : ease(f, c.red, 12);
        const fade = c.dim ? 0.38 : c.red === undefined ? 1 : 1 - 0.62 * ease(f, c.red + 14, 10);
        const gp = c.green === undefined || f < c.green ? 0 : pop(f, c.green);
        const g = c.green !== undefined && f >= c.green;
        const bg = g ? C.green : red > 0.5 ? '#fde8e8' : C.card;
        const fg = g ? '#fff' : red > 0.5 ? BAD : C.ink;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: CX[i], top: y, transform: `translate(-50%, ${(1 - o) * 14}px) scale(${g ? 1 + 0.1 * gp : 1})`, opacity: o * fade, background: bg, color: fg, border: `5px solid ${red > 0.5 ? BAD : g ? C.green : 'transparent'}`, borderRadius: 18, padding: '2px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: g ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {c.t}
              {strike > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 9, marginTop: -4, borderRadius: 5, background: BAD, width: `calc(${strike} * (100% + 16px))` }} />}
            </div>
            {c.note && (
              <div style={{ position: 'absolute', left: CX[i] - 175, top: y + size * 1.55, width: 350, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: 1.1, color: BAD, ...fadeUp(f, c.noteAt ?? c.red ?? 0, 10) }}>{c.note}</div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- number line with the five choices as ticks ----------
export const NumLine: React.FC<{ xs: number[]; y: number; x0: number; x1: number; lo?: number; hi?: number; o?: number; pin?: { x: number; label: string; at: number } }> = ({ xs, y, x0, x1, lo, hi, o = 1, pin }) => {
  const f = useCurrentFrame();
  const pp = pin ? ease(f, pin.at, 10) : 0;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      {lo !== undefined && hi !== undefined && (
        <g>
          <rect x={lo} y={y - 52} width={Math.max(0, hi - lo)} height={64} rx={14} fill={C.green} opacity={0.22} />
          <rect x={lo - 4} y={y - 56} width={8} height={72} rx={4} fill={C.green} />
          <rect x={hi - 4} y={y - 56} width={8} height={72} rx={4} fill={C.green} />
        </g>
      )}
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#9aa3b5" strokeWidth={6} strokeLinecap="round" />
      {xs.map((x, i) => (
        <g key={i}>
          <line x1={x} y1={y - 18} x2={x} y2={y + 18} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <text x={x} y={y + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.ink}>{'ABCDE'[i]}</text>
        </g>
      ))}
      {pin && pp > 0 && (
        <g opacity={pp}>
          <path d={`M ${pin.x} ${y - 6} l -16 -30 h 32 z`} fill={C.green} />
          <text x={pin.x + 22} y={y - 16} fontFamily={NUNITO} fontWeight={900} fontSize={48} fill={C.ink}>{pin.label}</text>
        </g>
      )}
    </svg>
  );
};

// ---------- steps ----------
export const STEPS = ['Look at the gaps between choices', 'Round to friendly numbers', 'Work out the easy version', 'Over or under? Cross out.'];
export const StepsStrip: React.FC<{ starts: number[]; y?: number }> = ({ starts, y = 112 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', right: 60, top: y, display: 'flex', gap: 14, ...fadeUp(f, 0, 10) }}>
      {STEPS.map((_, i) => {
        const on = f >= starts[i];
        return (
          <div key={i} style={{ width: 84, height: 84, borderRadius: '50%', background: on ? C.primary : '#fff', color: on ? '#fff' : C.muted, border: `5px solid ${on ? C.primary : C.line}`, boxSizing: 'border-box', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
        );
      })}
    </div>
  );
};

// ---------- fraction tiles ----------
export const tile = (n: number | string, d: number | string, col: string) => `\\textcolor{${col}}{\\dfrac{${n}}{${d}}}`;
export const Tile: React.FC<{ x: number; y: number; n: number | string; d: number | string; color: string; size?: number; o?: number; dy?: number }> = ({ x, y, n, d, color, size = 76, o = 1, dy = 0 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y + dy, transform: 'translateX(-50%)', opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={`\\dfrac{${n}}{${d}}`} size={size} color={color} />
    </div>
  );
