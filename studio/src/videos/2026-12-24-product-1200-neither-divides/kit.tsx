import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { at, type Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-product-1200-neither-divides';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GRN = '#0cc281'; // g
export const VIO = '#7b61ff'; // x, y
export const RED = C.red;
export const OK = C.green;
export const AMB = C.amber;
export const MUT = '#8a91a0';
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
export const x = col(VIO, 'x');
export const y = col(VIO, 'y');
export const XY = `${x}${y}`;
export const AMBER = '#f5a524'; // clue 3
export const CLUE = [VIO, GRN, AMBER];

type Words = Record<string, [string, number][] | number[][]>;
const WD = WORDS as unknown as Words;

export const mk = (scene: Scene) => {
  const segs = (i: number) => (WD[`${scene.id}:${i}:segs`] ?? []) as number[][];
  return {
    L: (i: number, t = 0) => at(scene, i, t),
    /** scene-relative frame where `word` is spoken in line i (nth occurrence; hyphenated words are split). Throws if not found. */
    w: (i: number, word: string, nth = 0): number => {
      const raw = (WD[`${scene.id}:${i}`] ?? []) as [string, number][];
      const list = raw.flatMap(([t, fr]) => t.split('-').map((p) => [p, fr] as [string, number])).filter((p) => p[0] === word.toLowerCase());
      const hit = list[nth];
      if (!hit) throw new Error(`word "${word}" #${nth} not in line ${i} of ${scene.id}`);
      return scene.lines[i].from + hit[1];
    },
    /** frame just after the last voiced segment of line i (answer chimes) */
    se: (i: number): number => {
      const s = segs(i);
      const e = s[s.length - 1];
      if (!e) throw new Error(`no segs for line ${i} of ${scene.id}`);
      return scene.lines[i].from + e[1] + 2;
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

/** One maths row. `parts` = [tex, startFrame][]: each piece fades in on its own word (pieces sit side by side). */
export const Eq: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; parts?: [string, number][]; size?: number; color?: string; box?: boolean; edge?: string; gap?: number }> = ({
  x: px, y: py, start = 0, end, tex, parts, size = 56, color = C.ink, box, edge, gap = 18,
}) => {
  const f = useCurrentFrame();
  const ps: [string, number][] = parts ?? [[tex ?? '', start]];
  const first = Math.min(...ps.map((p) => p[1]));
  const p0 = F(f, first, 14);
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (p0 <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: o, transform: `translateY(${(1 - p0) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      {ps.map(([t, s], i) => (
        <span key={i} style={{ opacity: F(f, s, 12) }}><Tex tex={t} size={size} color={color} /></span>
      ))}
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

export const Cross: React.FC<{ size?: number; color?: string }> = ({ size = 44, color = RED }) => (
  <svg width={size} height={size} viewBox="0 0 44 44"><circle cx={22} cy={22} r={22} fill={color} /><path d="M14 14 L30 30 M30 14 L14 30" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></svg>
);
export const Tick: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Verdict chip: red cross or green tick plus a word. */
export const Verdict: React.FC<{ x: number; y: number; start: number; end?: number; ok?: boolean; size?: number; children?: React.ReactNode }> = ({ x: px, y: py, start, end, ok, size = 42, children }) => (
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

// ---------------------------------------------------------------- question card + choices
const SEGS_Q: [string, number][] = [
  ['Two positive integers have ', -1],
  ['product 1200', 0],
  [' and ', -1],
  ['greatest common factor\u00a010', 1],
  ['. ', -1],
  ['Neither number divides the other.', 2],
  [' What is the larger number?', -1],
];

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[]; start?: number; end?: number; text?: [string, number][] }> = ({ x: px, y: py, w, size, hi = [0, 0, 0], start = -30, end, text = SEGS_Q }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, background: C.card, borderRadius: 28, padding: '20px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, start, 8) * o }}>
      {text.map(([t, k], i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(k >= 0 ? hi[k] ?? 0 : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', margin: '0 -4px' }}>{t}</span>
      ))}
    </div>
  );
};

export const VARIANT_Q: [string, number][] = [
  ['Two positive integers have ', -1],
  ['product 450', 0],
  [' and ', -1],
  ['greatest common factor\u00a05', 1],
  ['. ', -1],
  ['Neither number divides the other.', 2],
  [' What is the larger number?', -1],
];

export const CH = ['12', '30', '40', '60', '120'];
/** Answer choices; `glow[i]` 0..1 lights chip i amber; `green` = index drawn green; `red` = indices drawn red. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; glow?: number[]; start?: number; end?: number; gap?: number }> = ({ x: px, y: py, size = 56, glow = [0, 0, 0, 0, 0], start = -30, end, gap = 22 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', gap, opacity: o * F(f, start, 8) }}>
      {CH.map((c, i) => {
        const gl = glow[i] ?? 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: gl > 0 ? `0 0 0 ${6 * gl}px ${C.amber}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * gl})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Red trap header: letter badge + optional value. */
export const TrapHead: React.FC<{ x: number; y: number; letter: string; val?: string; valStart?: number; start: number; end?: number; glow?: number }> = ({ x: px, y: py, letter, val, valStart, start, end, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', alignItems: 'center', gap: 16, opacity: o, transform: `translateY(${(1 - F(f, start, 12)) * 20}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: C.red, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: glow > 0 ? `0 0 0 ${8 * glow}px ${C.amber}` : undefined }}>{letter}</div>
      {val !== undefined && (
        <div style={{ background: '#fff', borderRadius: 22, padding: '4px 26px', border: `4px solid ${C.red}`, fontSize: 56, fontWeight: 800, opacity: F(f, valStart ?? start, 10) }}>{val}</div>
      )}
    </div>
  );
};

export const Fonts = NUNITO;

// ---------------------------------------------------------------- clue stamps
export const CLUE_TXT = ['product 1200', 'greatest common factor 10', 'neither divides the other'];
/** Big clue stamp: numbered coloured circle + the clue. */
export const Stamp: React.FC<{ x: number; y: number; n: 0 | 1 | 2; start: number; end?: number; width?: number; size?: number }> = ({ x: px, y: py, n, start, end, width = 840, size = 50 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 12);
  const o = p * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, width, opacity: o, transform: `translateY(${(1 - p) * 20}px)`, background: '#fff', borderRadius: 999, border: `5px solid ${CLUE[n]}`, padding: '8px 36px 8px 10px', display: 'flex', alignItems: 'center', gap: 22, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <div style={{ width: 70, height: 70, borderRadius: 35, background: CLUE[n], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>{n + 1}</div>
      {CLUE_TXT[n]}
    </div>
  );
};

/** Three small clue boxes in a row; `at[i]` = frame the verdict for clue i appears (null = not yet), `ok[i]` its result. */
export const Boxes3: React.FC<{ x: number; y: number; start: number; end?: number; at: (number | null)[]; ok: boolean[] }> = ({ x: px, y: py, start, end, at: av, ok }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', gap: 22, opacity: o }}>
      {[0, 1, 2].map((i) => {
        const a = av[i];
        const v = a === null ? 0 : F(f, a, 8);
        const col = v > 0 ? (ok[i] ? OK : RED) : CLUE[i];
        return (
          <div key={i} style={{ width: 96, height: 96, borderRadius: 24, background: '#fff', border: `6px solid ${col}`, color: col, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            {i + 1}
            {v > 0 && <div style={{ position: 'absolute', right: -16, top: -18, transform: `scale(${v})` }}>{ok[i] ? <Tick size={48} /> : <Cross size={48} />}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** A row of labelled blocks (appear one by one); colour per block. */
export const Blocks: React.FC<{ x: number; y: number; items: [string, string][]; start: number; end?: number; step?: number; w?: number }> = ({ x: px, y: py, items, start, end, step = 8, w = 120 }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - F(f, end, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: px, top: py, display: 'flex', gap: 10, opacity: o }}>
      {items.map(([t, c], i) => {
        const s = pop(f, start + i * step);
        return (
          <div key={i} style={{ width: w, height: 80, borderRadius: 12, background: c, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, s)})`, opacity: s > 0.01 ? 1 : 0 }}>{t}</div>
        );
      })}
    </div>
  );
};

/** A pair chip ("2 × 6") that can be struck out (red, grey, line through) or approved (green border) at given frames. */
export const PairChip: React.FC<{ x: number; y: number; text: string; start: number; bad?: number; good?: number; w?: number }> = ({ x: px, y: py, text, start, bad, good, w = 300 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12);
  if (o <= 0) return null;
  const b = bad === undefined ? 0 : F(f, bad, 8);
  const gd = good === undefined ? 0 : F(f, good, 8);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: w, height: 84, opacity: o, background: b > 0.5 ? '#ececf1' : '#fff', color: b > 0.5 ? MUT : C.ink, borderRadius: 22, border: `5px solid ${gd > 0.5 ? OK : b > 0.5 ? RED : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>
      {text}
      {b > 0 && <div style={{ position: 'absolute', left: 10, top: 40, height: 6, width: (w - 20) * b, background: RED, borderRadius: 3, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};

/** Hidden-number card. */
export const Tile: React.FC<{ size: number; glow?: number }> = ({ size, glow = 0 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.2, border: `6px dashed ${VIO}`, background: '#fff', color: VIO, fontSize: size * 0.65, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: glow > 0 ? `0 0 0 ${10 * glow}px rgba(12,194,129,${0.5 * glow})` : undefined }}>?</div>
);
