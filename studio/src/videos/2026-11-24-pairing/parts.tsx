import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-pairing';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// One colour per idea, the whole video.
export const BRK = '#7b61ff'; // pair brackets / accent
export const VAL = '#0cc281'; // value chips
export const AMB = '#f59e0b'; // the leftover
export const BLU = '#3b82f6';
export const RED = C.red;
export const OK = C.green;

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
/** pulse 0 -> 1 -> 0 */
export const pulse = (f: number, a: number, len = 40) => ease(f, a, 6) * (1 - ease(f, a + len, 14));

// ---------- spoken-word timing (words.json): a phrase that is not found THROWS ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of the spoken phrase in line i (word timing). `nth` = which occurrence, `skip` = start at the k-th word of the phrase, `off` = frames after. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i. */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- HTML helpers ----------
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 960, size = 64, color = C.ink, out, center = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, transform: `${center ? 'translateX(-50%) ' : ''}${s.transform}`, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** one equation row revealed in two steps on the same baseline (phantom keeps the width), centred on x */
export const EqSplit: React.FC<{ y: number; left: string; right: string; start: number; start2: number; x?: number; size?: number; out?: number; color?: string }> = ({ y, left, right, start, start2, x = 960, size = 64, out, color }) => (
  <>
    <Eq x={x} y={y} start={start} out={out} size={size} color={color} tex={`${left}\\phantom{${right}}`} />
    <Eq x={x} y={y} start={start2} out={out} size={size} color={color} tex={`\\phantom{${left}}${right}`} />
  </>
);

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

/** coloured pill; `outline` = white pill with a coloured border */
export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 48, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const tr = `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none', borderRadius: 999, padding: outline ? '3px 26px' : '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: tr, opacity: op }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 7 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const h = (q: number) => `${b[0] - 26 * Math.cos(ang + q)} ${b[1] - 26 * Math.sin(ang + q)}`;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${h(0.5)} L ${b[0]} ${b[1]} L ${h(-0.5)}`} />
    </g>
  );
};

/** a card with a coloured left edge, a label pill and children placed relative to it */
export const Card: React.FC<{ x: number; y: number; w: number; h: number; color: string; label?: string; o?: number; children?: React.ReactNode }> = ({ x, y, w, h, color, label, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: o, background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 16, background: color, borderRadius: '26px 0 0 26px' }} />
      {label && <div style={{ position: 'absolute', left: 36, top: 14, background: color, color: '#fff', borderRadius: 999, padding: '2px 24px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>}
      {children}
    </div>
  );

/** absolutely positioned child inside a Card */
export const At: React.FC<{ x: number; y: number; o?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, o = 1, w, center, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, whiteSpace: 'nowrap', textAlign: center ? 'center' : undefined, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );

/** red strike line across a box (absolute, relative to a positioned parent) */
export const Strike: React.FC<{ x: number; y: number; w: number; o: number }> = ({ x, y, w, o }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, width: w * o, height: 10, borderRadius: 5, background: RED }} />;

export const Chip: React.FC<{ x: number; y: number; text: string; size?: number; color?: string; fill?: string; ink?: string; o?: number; scale?: number; dashed?: boolean }> = ({ x, y, text, size = 56, color = C.line, fill = '#fff', ink = C.ink, o = 1, scale = 1, dashed }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, background: fill, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: size * 0.3, padding: `0 ${size * 0.2}px`, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 800, color: ink, whiteSpace: 'nowrap', boxShadow: dashed ? 'none' : '0 4px 12px rgba(30,40,80,0.08)' }}>{text}</div>
  );

export { NUNITO };

/** one equation row revealed in several steps on the same baseline; `parts` are KaTeX pieces, `starts` when each shows */
export const EqSeq: React.FC<{ y: number; parts: string[]; starts: number[]; x?: number; size?: number; out?: number; color?: string }> = ({ y, parts, starts, x = 960, size = 64, out, color }) => {
  return (
    <>
      {parts.map((p, i) => (
        <Eq key={i} x={x} y={y} start={starts[i]} out={out} size={size} color={color} tex={`${parts.slice(0, i).map((q) => `\\phantom{${q}}`).join('')}${p}${parts.slice(i + 1).map((q) => `\\phantom{${q}}`).join('')}`} />
      ))}
    </>
  );
};
