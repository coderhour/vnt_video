import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-28-six-blocked-points-grid-paths';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const VIO = C.violet;
export const RED = C.red;
export const OK = C.green;
export const MUTED = C.muted;
export const BLU = C.blue;
export const GRN = C.primary;
export const GREY = '#9aa5b1';
export const SLATE = '#64748b';

export type Pt = [number, number];

// ---------- timing (spoken-word times, words.json) ----------
type Words = Record<string, [string, number][] | [number, number][]>;
const WS = (scene: Scene, i: number): [string, number][] =>
  ((WORDS as unknown as Words)[`${scene.id}:${i}`] as [string, number][]).flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (phrase: string) => phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Frames (scene-relative) of successive phrases in line i, each searched after the previous one; a missing phrase throws. `off` shifts every frame. */
export const cues = (scene: Scene, i: number, phrases: string[], off = 0): number[] => {
  const ws = WS(scene, i);
  let from = 0;
  return phrases.map((p0) => {
    const [p, sk] = p0.split('|'); // "phrase|2" = the frame of the 3rd word of the phrase
    const t = toks(p);
    for (let k = from; k + t.length <= ws.length; k++) {
      if (t.every((w, j) => ws[k + j][0] === w)) {
        from = k + 1;
        return scene.lines[i].from + ws[k + Number(sk ?? 0)][1] + off;
      }
    }
    throw new Error(`phrase "${p0}" not in line ${i} of ${scene.id}`);
  });
};
export const cue = (scene: Scene, i: number, phrase: string, off = 0) => cues(scene, i, [phrase], off)[0];
export const spread = (scene: Scene, i: number, n: number, a = 0.06, b = 0.55): number[] =>
  Array.from({ length: n }, (_, k) => at(scene, i, a + ((b - a) * k) / Math.max(1, n)));
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (scene: Scene, i: number) => {
  const ws = WS(scene, i);
  return Math.min(scene.lines[i].from + scene.lines[i].frames - 4, scene.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Frame (scene-relative) where voiced segment k of line i starts (the word after a pause). */
export const segStart = (scene: Scene, i: number, k: number) => {
  const sg = (WORDS as unknown as Words)[`${scene.id}:${i}:segs`] as [number, number][];
  return scene.lines[i].from + sg[Math.min(k, sg.length - 1)][0];
};

// ---------- HTML pieces ----------
export const FB: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; align?: 'left' | 'center'; wrap?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, w, align = 'left', wrap, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end - 10, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: wrap ? 'normal' : 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ x, y, tex, start, end, size = 58, color }) => (
  <FB x={x} y={y} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
export const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; wrap?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, w, align, wrap, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align={align} wrap={wrap}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </FB>
);
/** Rounded chip. */
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; strike?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, solid = false, size = 52, strike, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end - 10, 0, 10) : 1);
  if (o <= 0.001) return null;
  const sk = strike !== undefined ? ease(f, strike, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o * (1 - sk * 0.45), ...style }}>
      <div style={{ position: 'relative', transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : C.card, border: `5px solid ${sk > 0 ? RED : color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
        {children}
        {sk > 0 && <div style={{ position: 'absolute', left: -8, top: '50%', height: 7, width: `calc(${sk * 100}% + 16px)`, marginTop: -3, background: RED, borderRadius: 4 }} />}
      </div>
    </div>
  );
};
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <FB x={x} y={y} start={start} end={end}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
    </svg>
  </FB>
);
export const Tick: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <FB x={x} y={y} start={start} end={end}>
    <svg width={64} height={64} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </FB>
);
export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
export const pulse = (f: number, start: number, dur = 22) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 1 : 1 + 0.07 * Math.sin(p * Math.PI);
};
/** 0..1..0 bump around frame `start` (for flashes). */
export const bump = (f: number, start: number, dur = 24) => {
  const p = (f - start) / dur;
  return p < 0 || p > 1 ? 0 : Math.sin(p * Math.PI);
};

/** A card with a coloured left border (statements, rules). */
export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = GRN, size = 54, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} wrap>
    <div style={{ boxSizing: 'border-box', width: w, background: C.card, borderRadius: 26, padding: '22px 40px', borderLeft: `14px solid ${color}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: size, fontWeight: 900, color, lineHeight: 1.3 }}>{children}</div>
  </FB>
);

// ---------- the question card ----------
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 48, start = -30, m = [] }) => {
  const f = useCurrentFrame();
  const M = (i: number, children: React.ReactNode) => <Mark on={m[i] ?? -9999}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      A path goes {M(0, 'from (0, 0) to (5, 5)')}, one unit right or up each step. It {M(1, 'never goes below the line y\u00a0=\u00a0x\u00a0\u2212\u00a02')}, but it {M(2, 'may touch the line')}. {M(3, 'How many such paths are there?')}
    </div>
  );
};
export const CHOICES = ['42', '45', '207', '210', '252'];
export const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulseAt?: number; size?: number; wrapW?: number; ok?: number }> = ({ x, y, start = -20, pulseAt, size = 48, wrapW, ok }) => {
  const f = useCurrentFrame();
  const g = ok !== undefined ? ease(f, ok, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: wrapW, display: 'flex', flexWrap: wrapW ? 'wrap' : undefined, gap: 20, transform: pulseAt !== undefined ? `scale(${pulse(f, pulseAt)})` : undefined, transformOrigin: 'left center', ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const win = i === 2 && g > 0;
        return (
          <div key={i} style={{ background: win ? OK : C.card, color: win ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: win ? `scale(${1 + 0.1 * g})` : undefined }}>
            <span style={{ color: win ? '#fff' : MUTED, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Row of R / U step letters (HTML). `n` letters visible; `ups` = indices drawn as U (default: last `5`). */
export const Steps: React.FC<{ x: number; y: number; word: string; show: number[]; size?: number; hi?: number[]; hiAt?: number }> = ({ x, y, word, show, size = 72, hi = [], hiAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: size * 0.22, fontSize: size, fontWeight: 900, lineHeight: 1.1 }}>
      {word.split('').map((ch, i) => {
        const o = ease(f, show[i] ?? 9999, 8);
        const h = hi.includes(i) ? ease(f, hiAt, 10) : 0;
        return (
          <span key={i} style={{ opacity: o, transform: `scale(${0.6 + 0.4 * o})`, width: size * 0.8, textAlign: 'center', color: ch === 'R' ? BLU : C.amber, borderRadius: 14, background: h > 0 ? `rgba(12,194,129,${0.28 * h})` : undefined, boxShadow: h > 0 ? `0 0 0 ${4 * h}px ${GRN}` : undefined }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

export { NUNITO };
