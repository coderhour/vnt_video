import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-24-more-red-than-blue';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const RED = '#ef4343';
export const BLUE = '#3b82f6';
export const PURPLE = '#7b61ff';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- word timing (words.json)
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!ws) throw new Error(`no words for ${s.id}:${i}`);
  return ws.flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of a spoken phrase in line i (`skip` = which word of the phrase, `off` frames added, `nth` = nth match). Throws if absent. */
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
/** Frame just after the last spoken word of line i (chimes). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
export const lineStart = (s: Scene, i: number, t = 0) => s.lines[i].from + Math.round(s.lines[i].frames * t);

// ---------------------------------------------------------------- generic bits
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 52, solid, end, center, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: Math.max(48, size), fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, tex, start, end, size = 60, color, w }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** An equation that grows part by part: each KaTeX part shows at its frame; the unsaid rest is a \phantom so nothing shifts. */
export const TexSeq: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; color?: string; w?: number }> = ({ x, y, parts, end, size = 64, color, w }) => {
  const f = useCurrentFrame();
  const o = win(f, parts[0][1], end);
  if (o <= 0) return null;
  let j = 0;
  parts.forEach(([, t], k) => { if (f >= t) j = k; });
  const shown = parts.slice(0, j + 1).map((p) => p[0]).join(' ');
  const rest = parts.slice(j + 1).map((p) => p[0]).join(' ');
  const tex = rest ? `${shown} \\phantom{${rest}}` : shown;
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: Math.max(48, size), fontWeight: 700, lineHeight: 1.4, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- marbles
const MC: Record<string, string> = { R: RED, B: BLUE, Q: '#d3d8e4' };
const MS: Record<string, string> = { R: '#a3262b', B: '#1d4ed8', Q: '#9aa3b8' };

/** c: R / B / Q (gray "?"). `fs` = label size (48 or more) or none for a plain marble. */
export const Marble: React.FC<{ cx: number; cy: number; r: number; c: string; op?: number; glow?: boolean; label?: string; fs?: number; ring?: string }> = ({ cx, cy, r, c, op = 1, glow, label, fs, ring }) => (
  <g opacity={op}>
    {glow && <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke={C.amber} strokeWidth={7} />}
    {ring && <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke={ring} strokeWidth={7} />}
    <circle cx={cx} cy={cy} r={r} fill={MC[c]} stroke={MS[c]} strokeWidth={Math.max(3, r * 0.1)} />
    <circle cx={cx - r * 0.55} cy={cy - r * 0.55} r={r * 0.13} fill="rgba(255,255,255,0.55)" />
    {label && fs && <text x={cx} y={cy + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={c === 'Q' ? '#5b6477' : '#fff'}>{label}</text>}
  </g>
);

/** The bag: marbles on a 3 x 3 grid (first n of the grid). Coordinates in a 430,450-centred frame; marble r = 36. */
export const BAGP: [number, number][] = [[352, 436], [436, 428], [514, 442], [346, 516], [432, 522], [520, 512], [354, 596], [440, 590], [516, 600]];
export const COLS9 = 'RBRBBRBBR'; // 4 red, 5 blue
export const COLS8 = 'RBBRBRBB'; // 3 red, 5 blue
export const bagAbs = (i: number, cx: number, cy: number, sc: number): [number, number] => [cx + (BAGP[i][0] - 430) * sc, cy + (BAGP[i][1] - 450) * sc];
export type MState = { op?: number; glow?: boolean; label?: string; hide?: boolean; ring?: string };
export const Bag: React.FC<{ cx: number; cy: number; sc: number; cols?: string; st?: (i: number) => MState; op?: number; fs?: number }> = ({ cx, cy, sc, cols = COLS9, st, op = 1, fs = 52 }) => (
  <g opacity={op} transform={`translate(${cx} ${cy}) scale(${sc}) translate(-430 -450)`}>
    <path d="M352 236 C350 280 300 290 262 340 C215 400 205 560 232 620 C255 668 330 676 430 676 C530 676 605 668 628 620 C655 560 645 400 598 340 C560 290 510 280 508 236 Z" fill="#ead9b5" stroke="#b8996a" strokeWidth={6} />
    <path d="M340 236 L520 236" stroke="#b8996a" strokeWidth={6} />
    <rect x={338} y={226} width={184} height={28} rx={14} fill="#b88a5a" />
    {cols.split('').map((c, i) => {
      const s = st ? st(i) : {};
      if (s.hide) return null;
      return <Marble key={i} cx={BAGP[i][0]} cy={BAGP[i][1]} r={36} c={c} op={s.op ?? 1} glow={s.glow} ring={s.ring} label={s.label ?? c} fs={fs} />;
    })}
  </g>
);

/** Marble flying (arc) from `from` to `to` from frame t0 (nothing before t0 unless `before`, nothing after landing). */
export const Fly: React.FC<{ from: [number, number]; to: [number, number]; t0: number; c: string; dur?: number; r0?: number; r1?: number }> = ({ from, to, t0, c, dur = 16, r0 = 30, r1 = 40 }) => {
  const f = useCurrentFrame();
  if (f >= t0 + dur || f < t0) return null;
  const p = ease(f, t0, dur);
  return <Marble cx={lerp(from[0], to[0], p)} cy={lerp(from[1], to[1], p) - 70 * Math.sin(p * Math.PI)} r={lerp(r0, r1, p)} c={c} label={c === 'Q' ? '?' : c} fs={lerp(r0, r1, p) * 1.25} />;
};

export const slotXY = (j: number, cx: number, cy: number, gap: number, n = 4): [number, number] => [cx + (j - (n - 1) / 2) * gap, cy];

/** Tray of n round slots; `hand` chars R/B/Q or ' ' (empty). t[j] = frame marble j pops in. `dim[j]` = opacity of marble j. `letters`: R/B inside (r >= 38). */
export const Tray: React.FC<{ cx: number; cy: number; gap?: number; r?: number; hand: string; t?: number[]; op?: number; ring?: boolean; dim?: number[]; letters?: boolean; marks?: Record<number, string> }> = ({ cx, cy, gap = 110, r = 38, hand, t, op = 1, ring = true, dim, letters = true, marks }) => {
  const f = useCurrentFrame();
  const n = hand.length;
  return (
    <g opacity={op}>
      {ring && <rect x={cx - (n * gap) / 2 - 8} y={cy - r - 22} width={n * gap + 16} height={2 * r + 44} rx={30} fill="#fff" stroke={C.line} strokeWidth={5} />}
      {range(n).map((j) => {
        const [x, y] = slotXY(j, cx, cy, gap, n);
        const ch = hand[j];
        const s = !t ? 1 : pop(f, t[j] ?? 0, 30);
        return (
          <g key={j}>
            <circle cx={x} cy={y} r={r + 8} fill="#f1f3f9" stroke={C.line} strokeWidth={4} />
            {ch !== ' ' && s > 0.01 && (
              <g transform={`translate(${x} ${y}) scale(${Math.min(s, 1.15)}) translate(${-x} ${-y})`}>
                <Marble cx={x} cy={y} r={r} c={ch} op={dim?.[j] ?? 1} label={ch === 'Q' ? '?' : letters ? ch : undefined} fs={letters || ch === 'Q' ? 48 : undefined} ring={marks?.[j]} />
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------- choices
const CTEX = ['\\dfrac{1}{126}', '\\dfrac{5}{42}', '\\dfrac{1}{6}', '\\dfrac{10}{21}', '\\dfrac{1}{2}'];
const FLAT = ['1/126', '5/42', '1/6', '10/21', '1/2'];
/** The five choices. `pulse(i)` = frame choice i is read (it lights up); green = index of the right one once greenT is reached. */
export const Choices: React.FC<{ x: number; y: number; start: number; size?: number; gap?: number; green?: number; greenT?: number; flat?: boolean; pulse?: (i: number) => number }> = ({ x, y, start, size = 56, gap = 26, green, greenT = NEVER, flat, pulse }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {CTEX.map((t, i) => {
        const isG = green === i && g > 0;
        const pl = pulse ? Math.sin(Math.min(1, Math.max(0, (f - pulse(i)) / 26)) * Math.PI) : 0;
        const col = isG ? '#fff' : C.ink;
        return (
          <div key={i} style={{ background: isG ? C.green : pl > 0.05 ? C.primarySoft : C.card, color: col, borderRadius: 20, padding: flat ? '8px 22px' : '18px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.07 * (isG ? Math.sin(g * Math.PI) : pl)})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.7), fontWeight: 800 }}>{'ABCDE'[i]}</span>
            {flat ? <span style={{ fontSize: Math.max(48, size), fontWeight: 800 }}>{FLAT[i]}</span> : <Tex tex={t} size={Math.max(56, size)} color={col} />}
          </div>
        );
      })}
    </div>
  );
};

export const QText: React.FC<{ hl?: number[] }> = ({ hl = [] }) => (
  <>
    A bag has 4 red and 5 blue marbles. Four marbles are drawn at random <Hl on={hl[0] ?? NEVER}>without replacement</Hl>. What is the probability that <Hl on={hl[1] ?? NEVER}>more of them are red than blue</Hl>?
  </>
);
export const VText: React.FC = () => <>A bag has 3 red and 5 blue marbles. Three marbles are drawn at random without replacement. What is the probability that more of them are red than blue?</>;

/** red > blue ? chip */
export const Cmp: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={PURPLE} solid size={56}>red &gt; blue ?</Chip>
);

// ---------------------------------------------------------------- the groups table (reds : blues -> groups)
export type TRow = { lab: string; tL: number; val: string; tV: number; hot?: [number, number] | null; color?: string };
export const TableG: React.FC<{ x: number; y: number; rows: TRow[]; tH: number; rh?: number; end?: number }> = ({ x, y, rows, tH, rh = 84, end }) => {
  const f = useCurrentFrame();
  const ho = ease(f, tH, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (ho <= 0) return null;
  const cell = (w: number, h: number, bg: string, bd: string, o: number, children: React.ReactNode, key: string) => (
    <div key={key} style={{ width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `4px solid ${bd}`, borderRadius: 16, opacity: o, whiteSpace: 'nowrap', fontWeight: 900 }}>{children}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ display: 'flex', gap: 10, opacity: ho, height: 70 }}>
        {cell(420, 70, '#fff', C.line, 1, <span style={{ fontSize: 48 }}>reds : blues</span>, 'h0')}
        {cell(300, 70, '#fff', C.line, 1, <span style={{ fontSize: 48 }}>groups</span>, 'h1')}
      </div>
      {rows.map((r, i) => {
        const lo = ease(f, r.tL, 10) * ho, vo = ease(f, r.tV, 10);
        const hot = r.hot ? Math.sin(Math.min(1, Math.max(0, (f - r.hot[0]) / (r.hot[1] - r.hot[0]))) * Math.PI) : 0;
        const col = r.color ?? PURPLE;
        return (
          <div key={i} style={{ display: 'flex', gap: 10, height: rh, marginTop: 10, transform: `scale(${1 + 0.04 * hot})`, transformOrigin: '0 50%' }}>
            {cell(420, rh - 8, hot > 0.05 ? `${col}22` : '#fff', col, lo, <span style={{ fontSize: 56, color: col }}>{r.lab}</span>, 'a')}
            {cell(300, rh - 8, '#fff', col, vo, <span style={{ fontSize: 56 }}>{r.val}</span>, 'b')}
          </div>
        );
      })}
    </div>
  );
};

export { Audio, Sequence, ease, fadeUp, pop, range, C, Tex };
