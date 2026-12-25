import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-city-walk-random-turns';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const BLUE = '#3b82f6'; // right step
export const ORG = '#f59e0b'; // up step
export const PUR = '#7b61ff'; // turn
export const GRN = '#0cc281';
export const OK = '#21c45d';
export const RED = '#ef4343'; // trap cards only
export const GREY = '#9aa1b2';
export const INK = C.ink;
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------------------------------------------------------------- map geometry (y points up in the maths, down on screen)
export type M = { ox: number; oy: number; b: number };
export const BIG: M = { ox: 180, oy: 700, b: 100 };
export const X = (m: M, x: number) => m.ox + m.b * x;
export const Y = (m: M, y: number) => m.oy - m.b * y;
export const lerpM = (a: M, b: M, k: number): M => ({ ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k), b: lerp(a.b, b.b, k) });
export type Pt = [number, number];
export const pathPts = (w: string): Pt[] => {
  let x = 0, y = 0;
  const p: Pt[] = [[0, 0]];
  for (const c of w) { if (c === 'R') x++; else y++; p.push([x, y]); }
  return p;
};
export const turnPts = (w: string): Pt[] => {
  const p = pathPts(w);
  return w.split('').flatMap((c, i) => (i > 0 && c !== w[i - 1] ? [p[i]] : []));
};
export const P3 = 'RRRUURRRUU';
export const P1 = 'RRRRRRUUUU';
export const P8 = 'RURURURURR';
export const P4 = 'URRURRRUUR';

export const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, ...style }} width={1920} height={1080}>{children}</svg>
);

export const StreetMap: React.FC<{ m: M; cols: number; rows: number; op?: number }> = ({ m, cols, rows, op = 1 }) => (
  <g opacity={op}>
    {range(rows + 1).map((j) => <line key={`h${j}`} x1={X(m, 0)} y1={Y(m, j)} x2={X(m, cols)} y2={Y(m, j)} stroke="#d6dbea" strokeWidth={Math.min(m.b * 0.17, 17)} strokeLinecap="round" />)}
    {range(cols + 1).map((i) => <line key={`v${i}`} x1={X(m, i)} y1={Y(m, 0)} x2={X(m, i)} y2={Y(m, rows)} stroke="#d6dbea" strokeWidth={Math.min(m.b * 0.17, 17)} strokeLinecap="round" />)}
  </g>
);

/** A home pin at map node (x, y). */
export const House: React.FC<{ m: M; x: number; y: number; color: string; start?: number }> = ({ m, x, y, color, start = -99 }) => {
  const f = useCurrentFrame();
  const s = Math.min(1.2, pop(f, start)) * Math.min(1, Math.max(0.42, m.b / 120));
  if (f < start) return null;
  return (
    <g transform={`translate(${X(m, x)} ${Y(m, y)}) scale(${s})`}>
      <path d="M-30 -2 L0 -34 L30 -2 Z" fill={color} stroke="#fff" strokeWidth={5} strokeLinejoin="round" />
      <rect x={-21} y={-4} width={42} height={32} rx={4} fill={color} stroke="#fff" strokeWidth={5} />
      <rect x={-6} y={8} width={12} height={20} rx={2} fill="#fff" />
    </g>
  );
};

/** A path drawn step by step from (0,0). `rings` = frame of the first turn ring (null = none), `gap` frames between rings. */
export const PathDraw: React.FC<{ m: M; word: string; start: number; per?: number; rings?: number | null; gap?: number; end?: number; op?: number; w?: number; color?: string; ringColor?: string }> = ({
  m, word, start: start0, per = 12, rings = null, gap = 14, end, op = 1, w = 0.12, color, ringColor = PUR,
}) => {
  const f = useCurrentFrame();
  const p = pathPts(word);
  const start = start0 < 0 ? -9999 : start0; // already drawn
  const o = (end === undefined ? 1 : 1 - ease(f, end, 8)) * op;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {word.split('').map((c, k) => {
        const q = Math.min(1, Math.max(0, (f - start - k * per) / per));
        if (q <= 0) return null;
        const [x0, y0] = p[k], [x1, y1] = p[k + 1];
        return <line key={k} x1={X(m, x0)} y1={Y(m, y0)} x2={X(m, x0 + (x1 - x0) * q)} y2={Y(m, y0 + (y1 - y0) * q)} stroke={color ?? (c === 'R' ? BLUE : ORG)} strokeWidth={m.b * w} strokeLinecap="round" />;
      })}
      {rings !== null && turnPts(word).map(([x, y], t) => {
        const s = rings + t * gap;
        if (f < s) return null;
        return <circle key={`r${t}`} cx={X(m, x)} cy={Y(m, y)} r={m.b * 0.25 * Math.min(1.15, pop(f, s))} fill="#fff" fillOpacity={0.55} stroke={ringColor} strokeWidth={m.b * 0.07} />;
      })}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers (y = vertical centre)
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children, style,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 12}px))`, whiteSpace: 'nowrap', lineHeight: 1.2, ...style }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(-50%) scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Pillbox: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = PUR, size = 42, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', textAlign: 'center', background: color, color: '#fff', borderRadius: 40, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

/** A KaTeX row at vertical centre y; `box` outlines it; `center` centres it on x. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; center?: boolean; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, box, center, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, calc(-50% + ${(1 - o) * 14}px)) scale(${1 + 0.05 * g})`, transformOrigin: '50% 50%', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '18px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>{children}</span>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Check: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', gap: 22, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <svg width={54} height={54} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.primary} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- cards (120 x 160, centres x = 240 + 160 i, y = 420)
export const SX = (i: number) => 240 + 160 * i;
export const CY = 420;
export const CKX = (i: number) => 320 + 160 * i; // checkpoint i (0-based) between cards i and i+1
export const CKY = 560;

export const CardBox: React.FC<{ cx: number; cy?: number; ch: 'R' | 'U' | '?'; s?: number; op?: number; num?: number; word?: boolean; ring?: string; start?: number }> = ({ cx, cy = CY, ch, s = 1, op = 1, num, word, ring, start = -99 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * op;
  if (o <= 0) return null;
  const col = ch === 'R' ? BLUE : ch === 'U' ? ORG : GREY;
  return (
    <div style={{ position: 'absolute', left: cx - 60 * s, top: cy - 80 * s - (1 - ease(f, start, 10)) * 20, width: 120 * s, height: 160 * s, boxSizing: 'border-box', borderRadius: 18 * s, background: ch === '?' ? '#dfe3ef' : '#fff', border: `${6 * s}px solid ${ring ?? col}`, boxShadow: ring ? `0 0 0 ${6 * s}px ${PUR}33` : '0 4px 14px rgba(30,40,80,0.10)', opacity: o, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: col, fontWeight: 900, lineHeight: 1 }}>
      <div style={{ fontSize: (ch === '?' ? 70 : 84) * s }}>{ch === 'R' ? '→' : ch === 'U' ? '↑' : '?'}</div>
      {word && ch !== '?' && <div style={{ fontSize: 30 * s, marginTop: 4 * s }}>{ch === 'R' ? 'right' : 'up'}</div>}
      {num !== undefined && <div style={{ fontSize: 40 * s, marginTop: 2 * s, color: INK }}>{num}</div>}
    </div>
  );
};

/** A numbered checkpoint circle. */
export const Chk: React.FC<{ cx: number; cy: number; n?: number; start?: number; r?: number; ring?: boolean; fill?: string; label?: string; op?: number; scale?: number }> = ({ cx, cy, n, start = -99, r = 26, ring, fill, label, op = 1, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = Math.min(1.2, pop(f, start)) * scale;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`} opacity={op}>
      {ring && <circle r={r + 12} fill="none" stroke={PUR} strokeWidth={6} />}
      <circle r={r} fill={fill ?? '#fff'} stroke={PUR} strokeWidth={5} />
      {(n !== undefined || label) && <text textAnchor="middle" dominantBaseline="central" y={2} fontSize={r * 1.3} fontWeight={900} fill={fill ? '#fff' : INK}>{label ?? n}</text>}
    </g>
  );
};

/** Plain question card with highlights timed to lines 0-3 of its scene. */
export const QCard: React.FC<{ scene: Scene; hl?: boolean; x: number; y: number; w: number; size: number }> = ({ scene, hl = true, x, y, w, size }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : NEVER);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      A path from <Hl on={h(0, 0.45)}>(0,0) to (6,4)</Hl> is chosen <Hl on={h(0, 0.8)}>at random</Hl>. Each step moves <Hl on={h(1, 0.3)}>1 unit right or 1 unit up</Hl>.
      {' '}All such paths are <Hl on={h(1, 0.75)}>equally likely</Hl>. <Hl on={h(2, 0.2)}>A turn is a place where an up step follows a right step or a right step follows an up step.</Hl>
      {' '}What is the <Hl on={h(3, 0.15)}>expected number of turns</Hl>?
    </div>
  );
};

export const CHOICES = [T`\dfrac{12}{5}`, T`\dfrac{108}{25}`, T`\dfrac{24}{5}`, T`\dfrac{16}{3}`, T`\dfrac{48}{5}`];
export const ChipRow: React.FC<{ x: number; y: number; w: number; size?: number; cols?: number; start: (i: number) => number; green?: number; greenT?: number }> = ({ x, y, w, size = 52, cols = 5, start, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CHOICES.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 20), top: y + Math.floor(i / cols) * 162, width: w, height: 150, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </>
  );
};

/** Row of beads. */
export const BEADS = 'RBRRRBBR';
export const BeadRow: React.FC<{ x0: number; dx: number; y: number; r: number; hidden?: boolean; drop?: (i: number) => number; faceUp?: Record<number, string>; ringGap?: { i: number; start: number } }> = ({ x0, dx, y, r, hidden, drop, faceUp, ringGap }) => {
  const f = useCurrentFrame();
  return (
    <>
      <line x1={x0 - r * 1.1} y1={y} x2={x0 + dx * 7 + r * 1.1} y2={y} stroke="#cfd5e4" strokeWidth={8} strokeLinecap="round" />
      {BEADS.split('').map((c, i) => {
        const st = drop ? drop(i) : -99;
        const k = ease(f, st, 12);
        if (k <= 0) return null;
        const face = faceUp?.[i] ?? (hidden ? '?' : c);
        const col = face === 'R' ? RED : face === 'B' ? BLUE : '#c4cadb';
        return <circle key={i} cx={x0 + dx * i} cy={y - (1 - k) * 120} r={r} fill={col} stroke="#fff" strokeWidth={6} opacity={k} />;
      })}
      {ringGap && f >= ringGap.start && <circle cx={x0 + dx * ringGap.i + dx / 2} cy={y} r={r * 0.62 * Math.min(1.15, pop(f, ringGap.start))} fill="#fff" fillOpacity={0.6} stroke={PUR} strokeWidth={7} />}
    </>
  );
};
