import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-product-900-lcm-180';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GRN = '#0cc281'; // g
export const VIO = '#7b61ff'; // x, y
export const RED = C.red;
export const OK = C.green;
export const MUT = '#8a91a0';
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const g = col(GRN, 'g');
export const x = col(VIO, 'x');
export const y = col(VIO, 'y');
export const T = '\\times';
export const D = '\\cdot';

type Words = Record<string, [string, number][] | number[][]>;
const WD = WORDS as unknown as Words;

export const mk = (scene: Scene) => {
  const segs = (i: number) => {
    const s = WD[`${scene.id}:${i}:segs`] as number[][] | undefined;
    if (!s || !s.length) throw new Error(`no segments for ${scene.id}:${i}`);
    return s;
  };
  return {
    L: (i: number, t = 0) => at(scene, i, t),
    /** frame (scene-relative) of the nth occurrence of `word` in line i (from the WAV). Throws when it isn't there. */
    w: (i: number, word: string, nth = 0): number => {
      const list = ((WD[`${scene.id}:${i}`] ?? []) as [string, number][]).filter((p) => p[0] === word.toLowerCase());
      const hit = list[nth];
      if (!hit) throw new Error(`word "${word}" #${nth} not found in ${scene.id}:${i}`);
      return scene.lines[i].from + hit[1];
    },
    /** frame just after the last voiced segment of line i (answer chimes) */
    se: (i: number): number => {
      const s = segs(i);
      return scene.lines[i].from + s[s.length - 1][1] + 2;
    },
  };
};

export const pulse = (f: number, a: number, b: number) => F(f, a, 8) * (1 - F(f, b, 10));

// ---------------------------------------------------------------- text and maths pieces
export const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x: px, y: py, start, end, size = 50, color = C.ink, weight = 800, w = 820, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const p = F(f, start, 14);
  const o = p * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? px - w / 2 : px, top: py, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - p) * 24}px)` }}>
      {children}
    </div>
  );
};

/** One maths row. `parts` = [tex, startFrame, glowFrame?][]: each piece fades in on its own word; a glow frame lights the piece green. */
export const Eq: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; parts?: [string, number, number?][]; size?: number; color?: string; box?: boolean; edge?: string; gap?: number }> = ({
  x: px, y: py, start = 0, end, tex, parts, size = 56, color = C.ink, box, edge, gap = 18,
}) => {
  const f = useCurrentFrame();
  const ps: [string, number, number?][] = parts ?? [[tex ?? '', start]];
  const first = Math.min(...ps.map((p) => p[1]));
  const p0 = F(f, first, 14);
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (p0 <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - p0) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      {ps.map(([t, s, gl], i) => {
        const k = gl === undefined ? 0 : F(f, gl, 10);
        return (
          <span key={i} style={{ opacity: F(f, s, 12), borderRadius: 14, padding: '0 8px', background: k > 0 ? `rgba(12,194,129,${0.22 * k})` : undefined, boxShadow: k > 0 ? `0 0 0 ${5 * k}px rgba(12,194,129,${0.7 * k})` : undefined }}>
            <Tex tex={t} size={size} color={color} />
          </span>
        );
      })}
    </div>
  );
};

/** Rounded chip with text or maths. */
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; color?: string; size?: number; border?: string; children: React.ReactNode }> = ({ x: px, y: py, start, end, bg = '#fff', color = C.ink, size = 50, border, children }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: bg, color, borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: border ? `5px solid ${border}` : undefined, display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

export const Cross: React.FC<{ size?: number; color?: string }> = ({ size = 48, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><circle cx={22} cy={22} r={22} fill={color} /><path d="M14 14 L30 30 M30 14 L14 30" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
);
export const Tick: React.FC<{ size?: number }> = ({ size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Verdict chip: red cross or green tick plus a word. */
export const Verdict: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number; children?: React.ReactNode }> = ({ x: px, y: py, start, end, ok, size = 48, children }) => (
  <Chip x={px} y={py} start={start} end={end} size={size} color={ok ? OK : RED} border={ok ? OK : RED}>
    {ok ? <Tick size={size} /> : <Cross size={size} />}
    {children}
  </Chip>
);

/** Answer badge (pill) with the chime; confetti is drawn before it by the caller. */
export const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x: px, y: py, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: px, top: py, background: OK, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', display: 'flex', alignItems: 'center', gap: 18 }}>
          {children}
        </div>
      )}
    </>
  );
};

export const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x: px, y: py, start, seed }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 60) return null;
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const colors = [C.primary, C.violet, C.blue, C.amber, C.red];
  return (
    <Stage>
      {range(34).map((i) => {
        const ang = rand() * Math.PI * 2;
        const v = 5 + rand() * 9;
        const qx = px + Math.cos(ang) * v * t;
        const qy = py + Math.sin(ang) * v * t * 0.8 + 0.3 * t * t;
        return <rect key={i} x={qx} y={qy} width={16} height={9} rx={3} fill={colors[i % colors.length]} opacity={1 - t / 60} transform={`rotate(${t * 9 + i * 40} ${qx} ${qy})`} />;
      })}
    </Stage>
  );
};

/** Detective "wanted" card: header strip + body (the "?" or a g·x label). */
export const Wanted: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; edge?: string; children: React.ReactNode }> = ({ x: px, y: py, w, h, start, end, edge = VIO, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (s <= 0.01 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, borderRadius: 28, background: '#fff', border: `6px solid ${edge}`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)', overflow: 'hidden', transform: `scale(${s})`, opacity: o, display: 'flex', flexDirection: 'column' }}>
      <div style={{ background: edge, color: '#fff', fontSize: 48, fontWeight: 900, textAlign: 'center', padding: '4px 0' }}>WANTED</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: edge, fontWeight: 900 }}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
/** Segments: [text, highlight index (-1 = none), reveal frame?]. */
export type Seg = [string, number, number?];
const SEGS_Q: Seg[] = [
  ['Two positive integers have ', -1],
  ['product 900', 0],
  [' and ', -1],
  ['least common multiple 180', 1],
  ['. Both are ', -1],
  ['less than 100', 2],
  ['. What is their ', -1],
  ['sum', 3],
  ['?', -1],
];

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[]; start?: number; end?: number; text?: Seg[] }> = ({ x: px, y: py, w, size, hi = [0, 0, 0, 0], start = -30, end, text = SEGS_Q }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, start, 8) * o }}>
      {text.map(([t, k, rs], i) => (
        <span key={i} style={{ opacity: rs === undefined ? 1 : F(f, rs, 8), backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(k >= 0 ? hi[k] ?? 0 : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>{t}</span>
      ))}
    </div>
  );
};

export const CH = ['45', '55', '65', '185', '225'];
/** Answer choices; `glow[i]` 0..1 lights chip i amber; `tick` = [index, start] draws that chip green with a ✓. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; glow?: number[]; start?: number; end?: number; gap?: number; tick?: [number, number] }> = ({ x: px, y: py, size = 56, glow = [0, 0, 0, 0, 0], start = -30, end, gap = 22, tick }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', gap, opacity: o * F(f, start, 8) }}>
      {CH.map((c, i) => {
        const gl = glow[i] ?? 0;
        const tk = tick && tick[0] === i ? F(f, tick[1], 10) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: tk > 0 ? `0 0 0 ${6 * tk}px ${OK}` : gl > 0 ? `0 0 0 ${6 * gl}px ${C.amber}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * Math.max(gl, tk)})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.9, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {tk > 0 && <span style={{ marginLeft: 12, opacity: tk }}><Tick size={size * 0.8} /></span>}
          </div>
        );
      })}
    </div>
  );
};

/** One split chip "a · b": `bad` frame greys it with a red strike, `good` frame lights it green. */
export const Split: React.FC<{ x: number; y: number; a: number; b: number; start: number; bad?: number; good?: number; size?: number }> = ({ x: px, y: py, a, b, start, bad, good, size = 52 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12);
  if (o <= 0) return null;
  const kb = bad === undefined ? 0 : F(f, bad, 10);
  const kg = good === undefined ? 0 : F(f, good, 10);
  return (
    <div style={{ position: 'absolute', left: px, top: py, opacity: o, background: kb > 0.5 ? '#ececf1' : '#fff', color: kb > 0.5 ? MUT : C.ink, borderRadius: 24, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', border: `5px solid ${kg > 0 ? OK : kb > 0.5 ? RED : 'transparent'}`, boxShadow: kg > 0 ? `0 0 0 ${8 * kg}px rgba(33,196,93,0.35)` : '0 4px 14px rgba(30,40,80,0.08)' }}>
      {a} · {b}
      {kb > 0 && <div style={{ position: 'absolute', left: 14, top: '50%', height: 6, borderRadius: 3, background: RED, width: `calc(${kb * 100}% - 28px)`, transform: 'translateY(-50%)' }} />}
    </div>
  );
};

/** Red trap card with a letter badge and the choice value; `struck` frame draws a red line through the value. */
export const TrapCard: React.FC<{ x: number; y: number; w: number; h: number; letter: string; val: string; start: number; valStart?: number; struck?: number; glow?: number; children?: React.ReactNode }> = ({ x: px, y: py, w, h, letter, val, start, valStart, struck, glow = 0, children }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 12);
  if (p <= 0) return null;
  const ks = struck === undefined ? 0 : F(f, struck, 12);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: h, background: '#fff', borderRadius: 28, border: `5px solid ${C.red}`, boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${C.amber}` : '0 6px 20px rgba(30,40,80,0.1)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 24, top: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 84, height: 84, borderRadius: 42, background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
        <div style={{ position: 'relative', fontSize: 64, fontWeight: 900, opacity: F(f, valStart ?? start, 10) }}>
          {val}
          {ks > 0 && <div style={{ position: 'absolute', left: -8, top: '52%', height: 7, borderRadius: 4, background: RED, width: `calc(${ks * 100}% + 16px)` }} />}
        </div>
      </div>
      {children}
    </div>
  );
};
