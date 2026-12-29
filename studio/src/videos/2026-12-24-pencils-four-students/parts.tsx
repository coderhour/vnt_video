import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-pencils-four-students';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const PURPLE = '#7b61ff';
export const NAVY = '#1f2a44';
export const SC = ['#3c83f6', '#e0529c', '#f59e0b', '#0891b2']; // one colour per student
export const ORD = ['1st', '2nd', '3rd', '4th'];
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (nth occurrence; skip = word inside the phrase). */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of spoken words found in order within line i. */
export const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let ok = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; ok = true; break; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- generic bits
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 48, solid, end, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01 || f < start) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** One KaTeX expression that fades in (and optionally out). */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; glow?: number }> = ({ x, y, tex, start, end, size = 60, color, w, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Several KaTeX parts on one baseline, each fading in at its own frame. */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number }> = ({ x, y, parts, size = 64, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: 1 - ease(f, end, 8) }}>
      {parts.map(([t, s], i) => <div key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 8)) * 10}px)` }}><Tex tex={i ? `{}${t}` : t} size={size} /></div>)}
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; children: React.ReactNode }> = ({ x, y, w, size = 48, start, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------------------------------------------------------------- pencils, erasers, dividers, desks
/** Horizontal pencil (eraser left, tip right) centred at (cx, cy), width w. */
export const Pencil: React.FC<{ cx: number; cy: number; w: number; op?: number; s?: number; fill?: string }> = ({ cx, cy, w, op = 1, s = 1, fill = '#f5b800' }) => {
  const h = w * 0.3, x0 = cx - w / 2, tipX = cx + w * 0.3;
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
      <rect x={x0} y={cy - h / 2} width={w * 0.12} height={h} rx={h * 0.25} fill="#f48fb1" stroke="#b5476b" strokeWidth={2.5} />
      <rect x={x0 + w * 0.12} y={cy - h / 2} width={w * 0.07} height={h} fill="#b8bfcc" stroke="#7d8696" strokeWidth={2.5} />
      <rect x={x0 + w * 0.19} y={cy - h / 2} width={tipX - x0 - w * 0.19} height={h} fill={fill} stroke="#b97f00" strokeWidth={2.5} />
      <path d={`M ${tipX} ${cy - h / 2} L ${cx + w / 2} ${cy} L ${tipX} ${cy + h / 2} Z`} fill="#f3d9a4" stroke="#b97f00" strokeWidth={2.5} strokeLinejoin="round" />
      <path d={`M ${cx + w * 0.42} ${cy - h * 0.17} L ${cx + w / 2} ${cy} L ${cx + w * 0.42} ${cy + h * 0.17} Z`} fill={NAVY} />
    </g>
  );
};

/** Divider: a plain dark bar, taller than a pencil is wide, no tip. */
export const Bar: React.FC<{ cx: number; cy: number; h?: number; op?: number; s?: number; color?: string }> = ({ cx, cy, h = 130, op = 1, s = 1, color = NAVY }) => (
  <g opacity={op} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
    <rect x={cx - 9} y={cy - h / 2} width={18} height={h} rx={6} fill={color} />
  </g>
);

/** Pink eraser block. */
export const Eraser: React.FC<{ cx: number; cy: number; w: number; s?: number }> = ({ cx, cy, w, s = 1 }) => (
  <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
    <rect x={cx - w / 2} y={cy - w * 0.25} width={w} height={w * 0.5} rx={w * 0.1} fill="#f48fb1" stroke="#b5476b" strokeWidth={3} />
    <rect x={cx + w * 0.08} y={cy - w * 0.25} width={w * 0.32} height={w * 0.5} rx={w * 0.08} fill="#7d8696" stroke="#4d5566" strokeWidth={3} />
  </g>
);

/** A loose bundle of n pencils (3 per row), each popping in `stag` frames after the previous from `start`. */
export const Bundle: React.FC<{ cx: number; cy: number; w: number; n?: number; start?: number; stag?: number; gap?: number }> = ({ cx, cy, w, n = 6, start = 0, stag = 3, gap }) => {
  const f = useCurrentFrame();
  const g = gap ?? w * 0.42;
  return (
    <>
      {range(n).map((k) => {
        const s = pop(f, start + k * stag, 30);
        if (s <= 0.01 || f < start + k * stag) return null;
        const col = k % 3, row = Math.floor(k / 3);
        return <Pencil key={k} cx={cx + (col - 1) * (w + 14)} cy={cy + (row - 0.5) * g} w={w} s={s} />;
      })}
    </>
  );
};

/** A student's desk: tray (with optional big text `t`), a coloured face, "1st".."4th" below (48 px). */
export const Desk: React.FC<{ cx: number; ty: number; i: number; sc?: number; t?: string; dash?: boolean; hi?: boolean; op?: number; tray?: boolean; hl?: string; tsize?: number; label?: string }> = ({ cx, ty, i, sc = 1, t, dash, hi, op = 1, tray = true, hl, tsize = 72, label }) => {
  const cy = ty + 140 * sc, col = SC[i];
  return (
    <g opacity={op}>
      {hi && <rect x={cx - 112 * sc} y={ty - 10 * sc} width={224 * sc} height={182 * sc + 82} rx={26 * sc} fill={`${col}18`} stroke={col} strokeWidth={5} />}
      {tray && <rect x={cx - 100 * sc} y={ty} width={200 * sc} height={104 * sc} rx={18 * sc} fill={dash ? 'none' : '#fff'} stroke={hl ?? (dash ? C.red : C.line)} strokeWidth={dash || hl ? 6 : 4} strokeDasharray={dash ? `${14 * sc} ${10 * sc}` : undefined} />}
      {tray && t !== undefined && <text x={cx} y={ty + 74 * sc} textAnchor="middle" fontSize={tsize} fontWeight={900} fill={dash ? C.red : C.ink}>{t}</text>}
      <circle cx={cx} cy={cy} r={42 * sc} fill={col} stroke="#fff" strokeWidth={4} />
      <circle cx={cx - 14 * sc} cy={cy - 8 * sc} r={5 * sc} fill="#fff" />
      <circle cx={cx + 14 * sc} cy={cy - 8 * sc} r={5 * sc} fill="#fff" />
      <path d={`M ${cx - 16 * sc} ${cy + 10 * sc} Q ${cx} ${cy + 26 * sc} ${cx + 16 * sc} ${cy + 10 * sc}`} stroke="#fff" strokeWidth={4 * sc} fill="none" strokeLinecap="round" />
      <text x={cx} y={cy + 42 * sc + 50} textAnchor="middle" fontSize={48} fontWeight={900} fill={col}>{label ?? ORD[i]}</text>
    </g>
  );
};

/** Nine-spot style slot outline. */
export const Spot: React.FC<{ cx: number; cy: number; w: number; n?: number; op?: number; glow?: number; color?: string }> = ({ cx, cy, w, n, op = 1, glow = 0, color = C.line }) => (
  <g opacity={op}>
    {glow > 0 && <rect x={cx - w / 2 - 8} y={cy - w / 2 - 8} width={w + 16} height={w + 16} rx={22} fill={PURPLE} opacity={0.25 * glow} />}
    <rect x={cx - w / 2} y={cy - w / 2} width={w} height={w} rx={16} fill="#fff" stroke={glow > 0 ? PURPLE : color} strokeWidth={glow > 0 ? 6 : 4} />
    {n !== undefined && <text x={cx} y={cy + w * 0.17} textAnchor="middle" fontSize={Math.max(48, w * 0.45)} fontWeight={900} fill={C.muted}>{n}</text>}
  </g>
);

// ---------------------------------------------------------------- choice chips + question card
export const CHOICES = ['10', '56', '84', '126', '4096'];
export const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean; pulse?: number[] }> = ({ x, y, start, size = 56, gap = 26, green, greenT = NEVER, always, pulse = [] }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICES.map((t, i) => {
        const isG = green === i && g > 0;
        const pl = pulse[i] === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - pulse[i]) / 24)) * Math.PI);
        const col = isG ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : pl > 0.05 ? C.violetSoft : C.card, color: col, borderRadius: 20, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: pl > 0.05 ? `0 0 0 4px ${PURPLE}` : '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${(isG ? 1 + 0.06 * Math.sin(g * Math.PI) : 1) * (1 + 0.05 * pl)})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.7), fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size, fontWeight: 800 }}>{t}</span>
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[]; start?: number }> = ({ x, y, w, size, hl = [], start }) => {
  const f = useCurrentFrame();
  const o = start === undefined ? 1 : ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o }}>
      A teacher gives <Hl on={hl[0] ?? NEVER}>6 identical</Hl> pencils to <Hl on={hl[1] ?? NEVER}>4 students</Hl>. A student <Hl on={hl[2] ?? NEVER}>may get no pencils</Hl>. In how many ways can she give out all the pencils?
    </div>
  );
};
