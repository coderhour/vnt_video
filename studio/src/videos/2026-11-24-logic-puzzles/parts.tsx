import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-logic-puzzles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const INF = 1e9;
export const VIO = C.violet;
export const RED = C.red;
export const GRN = C.green;

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = n-th word of the phrase, `off` = frames, `nth` = n-th occurrence). Throws if absent. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);
export const Thud: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={30} layout="none">
    <Audio src={TICK} volume={0.45} />
  </Sequence>
);

/** A group that fades in at `from` and out at `to`. */
export const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: Math.max(48, size), fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>{children}</div>
  );
};

/** coloured pill; `outline` = white pill with a coloured border */
export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 48, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none', borderRadius: 999, padding: outline ? '3px 26px' : '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`, opacity: op }}>{children}</div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; w?: number }> = ({ a, b, color, start, w = 8 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  const e: Pt = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (q: number) => `${e[0] - 28 * Math.cos(ang + q)} ${e[1] - 28 * Math.sin(ang + q)}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <g stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
        <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />
      </g>
    </svg>
  );
};

/** red X over a box (x, y, w, h) */
export const Strike: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  if (p <= 0) return null;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" opacity={0.85}>
        <line x1={x} y1={y} x2={x + w * p} y2={y + h * p} />
        <line x1={x + w} y1={y} x2={x + w - w * p} y2={y + h * p} />
      </g>
    </svg>
  );
};

export const Eq: React.FC<{ y: number; start: number; x?: number; end?: number; children: React.ReactNode }> = ({ y, start, x = 960, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = fadeUp(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, transform: `${s.transform} translateX(-50%)`, opacity: (s.opacity as number) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
export const nunito = NUNITO;
