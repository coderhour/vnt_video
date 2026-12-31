import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-answer-choices';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (skip = word within the phrase, off = frames, nth = n-th occurrence). A phrase not found THROWS. */
export const wordsOf = (s: Scene) => {
  const wf = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
  return wf;
};

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- HTML helpers ----------
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; bg?: boolean }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out, bg }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** one equation row revealed in two steps on the same baseline: `left` at `start`, `right` at `start2` (phantom keeps the width) */
export const EqSplit: React.FC<{ y: number; left: string; right: string; start: number; start2: number; x?: number; size?: number; out?: number }> = ({ y, left, right, start, start2, x = 940, size = 56, out }) => (
  <>
    <Eq x={x} y={y} start={start} out={out} size={size} tex={`${left}\\phantom{${right}}`} />
    <Eq x={x} y={y} start={start2} out={out} size={size} tex={`\\phantom{${left}}${right}`} />
  </>
);

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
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
export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 42, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  const tr = `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`;
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none',
        borderRadius: 999, padding: outline ? '5px 26px' : '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: tr, opacity: op,
      }}
    >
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
