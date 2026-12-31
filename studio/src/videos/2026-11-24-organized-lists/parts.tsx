import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-11-24-organized-lists';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const VIO = C.violet;

/** Scene-relative frame where `phrase` is spoken in line i (words.json); `nth` = which match, `skip` = words into it. Throws if not spoken. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0, skip = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  const hits = ws.map((_, k) => k).filter((k) => toks.every((t, j) => ws[k + j]?.[0] === t));
  if (hits[nth] === undefined) throw new Error(`phrase "${phrase}" (match ${nth}) not in line ${i} of ${s.id}`);
  return s.lines[i].from + ws[hits[nth] + skip][1];
};

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

/** Pieces of one line of maths, each fading in at its own frame (the total only when it is said). */
export const Pieces: React.FC<{ items: [React.ReactNode, number][]; size: number; color?: string }> = ({ items, size, color = C.ink }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ fontSize: size, fontWeight: 900, color, whiteSpace: 'pre' }}>
      {items.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}>{t}</span>
      ))}
    </span>
  );
};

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
