import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-every-block-three-colors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const PURPLE = '#7b61ff'; // blocks and "double"
export const MIXG = '#0cc281'; // "mix"
export const PAINT: Record<string, string> = { R: '#ef4343', W: '#ffffff', B: '#3b82f6' };
export const V1 = ['RW', 'BB', 'WR', 'BW'];
export const V2 = ['RW', 'BR', 'WB', 'RW'];
export const V3 = ['RR', 'WB', 'RW', 'BR'];
export const V4 = ['RR', 'WB', 'RR', 'BW'];
export const V5 = ['RR', 'WB', 'RW', 'BB'];
export const V6 = ['RW', 'WB', 'BR', 'WW'];
export const tx = (s: string) => `{\\color{#7b61ff}${s}}`;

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

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 48, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; end?: number }> = ({ x, y, ok, start, size = 56, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, glow }) => {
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

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, h, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- paint grid
/** One square: c = R / W / B painted, ' ' blank grey, '?' grey with a question mark. */
const Sq: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => {
  const paint = PAINT[c];
  const sw = Math.min(4, s / 14);
  return (
    <g>
      <rect x={x} y={y} width={s} height={s} fill={paint ?? '#e5e7eb'} stroke="#333" strokeWidth={sw} />
      {paint && <text x={x + s / 2} y={y + s / 2 + s * 0.14} textAnchor="middle" fontSize={s * 0.4} fontWeight={900} fill={c === 'W' ? '#555' : '#fff'}>{c}</text>}
      {c === '?' && <text x={x + s / 2} y={y + s / 2 + s * 0.17} textAnchor="middle" fontSize={s * 0.5} fontWeight={900} fill={PURPLE}>?</text>}
    </g>
  );
};

/** cols: two chars per column (top, bottom). colOp(k) = opacity of column k. */
export const Grid: React.FC<{ x: number; y: number; s?: number; cols: string[]; op?: number; colOp?: (k: number) => number; dashed?: number[] }> = ({ x, y, s = 180, cols, op = 1, colOp, dashed = [] }) => (
  <g opacity={op}>
    {cols.map((c, k) => (
      <g key={k} opacity={colOp ? colOp(k) : 1}>
        <Sq x={x + k * s} y={y} s={s} c={c[0]} />
        <Sq x={x + k * s} y={y + s} s={s} c={c[1]} />
        {dashed.includes(k) && <rect x={x + k * s + 3} y={y + 3} width={s - 6} height={2 * s - 6} fill="none" stroke={PURPLE} strokeWidth={5} strokeDasharray="14 10" />}
      </g>
    ))}
  </g>
);

/** Purple block outline. */
export const Blk: React.FC<{ x: number; y: number; w: number; h: number; op?: number; color?: string; dash?: boolean; sw?: number }> = ({ x, y, w, h, op = 1, color = PURPLE, dash, sw = 8 }) =>
  op <= 0 ? null : <rect x={x - 5} y={y - 5} width={w + 10} height={h + 10} rx={8} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={dash ? '16 12' : undefined} opacity={op} />;

/** A column tile, 1 column wide. */
export const Tile: React.FC<{ x: number; y: number; s?: number; c: string; op?: number }> = ({ x, y, s = 80, c, op = 1 }) => <Grid x={x} y={y} s={s} cols={[c]} op={op} />;

// ---------------------------------------------------------------- double / mix arrows
export const Tag: React.FC<{ x: number; y: number; kind: 'double' | 'mix'; start: number; end?: number; size?: number; children?: React.ReactNode }> = ({ x, y, kind, start, end, size = 48, children }) => (
  <Chip x={x} y={y} start={start} end={end} size={size} solid color={kind === 'double' ? PURPLE : MIXG}>{children ?? kind}</Chip>
);

/** One rule row: [from] -> [to] ×n. */
export const RuleRow: React.FC<{ x: number; y: number; from: 'double' | 'mix'; to: 'double' | 'mix'; lab: string; start: number }> = ({ x, y, from, to, lab, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const col = (k: string) => (k === 'double' ? PURPLE : MIXG);
  const pill = (k: 'double' | 'mix') => <span style={{ background: col(k), color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 48, fontWeight: 900 }}>{k}</span>;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {pill(from)}
      <svg width={90} height={40} viewBox="0 0 90 40"><path d="M4 20 H80 M62 6 L80 20 L62 34" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {pill(to)}
      <span style={{ fontSize: 64, fontWeight: 900, color: C.ink, marginLeft: 8 }}>{lab}</span>
    </div>
  );
};

/** The small state diagram. Local box 620 × 330. t.* = frame each arrow appears, hot.* = [from, to] pulse window. */
export const RuleDiagram: React.FC<{ x: number; y: number; t: { d2m: number; m2d: number; mm: number; dd?: number }; hot?: { d2m?: [number, number]; m2d?: [number, number]; mm?: [number, number] } }> = ({ x, y, t, hot = {} }) => {
  const f = useCurrentFrame();
  const h = (w?: [number, number]) => (w ? win(f, w[0], w[1]) : 0);
  const sw = (w?: [number, number]) => 7 + 5 * h(w);
  const arrow = (d: string, head: string, color: string, o: number, w?: [number, number]) => (
    <g opacity={o} stroke={color} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} strokeWidth={sw(w)} />
      <path d={head} strokeWidth={sw(w)} />
    </g>
  );
  const lab = (px: number, py: number, s: string, color: string, o: number, strike = false) => (
    <text x={px} y={py} textAnchor="middle" fontSize={56} fontWeight={900} fill={color} opacity={o} textDecoration={strike ? 'line-through' : undefined}>{s}</text>
  );
  const oD2M = ease(f, t.d2m, 10), oM2D = ease(f, t.m2d, 10), oMM = ease(f, t.mm, 10), oDD = t.dd === undefined ? 0 : ease(f, t.dd, 10);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={55} y={168} width={190} height={84} rx={42} fill={PURPLE} />
      <text x={150} y={225} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">double</text>
      <rect x={375} y={168} width={190} height={84} rx={42} fill={MIXG} />
      <text x={470} y={225} textAnchor="middle" fontSize={46} fontWeight={900} fill="#fff">mix</text>
      {arrow('M248 192 H370', 'M352 178 L370 192 L352 206', C.ink, oD2M, hot.d2m)}
      {lab(310, 150, '×2', C.ink, oD2M)}
      {arrow('M372 232 H250', 'M268 218 L250 232 L268 246', C.ink, oM2D, hot.m2d)}
      {lab(310, 298, '×1', C.ink, oM2D)}
      {arrow('M430 164 C400 70, 540 70, 510 164', 'M497 148 L510 164 L526 150', C.ink, oMM, hot.mm)}
      {lab(470, 62, '×4', C.ink, oMM)}
      {arrow('M110 164 C80 70, 220 70, 190 164', 'M177 148 L190 164 L206 150', C.muted, oDD * 0.8)}
      {lab(150, 62, '×0', C.muted, oDD * 0.8)}
      {oDD > 0 && <path d="M70 100 L230 150" stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={oDD} />}
    </g>
  );
};

// ---------------------------------------------------------------- the table of paintings
export type Cell = { v: string; t: number; g?: [number, number] };
export type TRow = { lab: string; d?: Cell; m?: Cell; work?: string; wT?: number; tL?: number };
export const TX = 690, TY = 200, CW = [200, 170, 170], RP = 112, RH = 80;
export const cellX = (c: number) => TX + CW.slice(0, c).reduce((a, b) => a + b + 10, 0);
export const rowY = (r: number) => TY + 100 + r * RP;
export const Tbl: React.FC<{ rows: TRow[]; tH: number; caption?: number; workSize?: number }> = ({ rows, tH, caption, workSize = 46 }) => {
  const f = useCurrentFrame();
  const ho = ease(f, tH, 10);
  if (ho <= 0) return null;
  const box = (x: number, y: number, w: number, bd: string, bg: string, o: number, child: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: RH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `4px solid ${bd}`, borderRadius: 16, opacity: o, whiteSpace: 'nowrap', fontWeight: 900 }}>{child}</div>
  );
  const cell = (c: Cell | undefined, col: number, r: number, bd: string) => {
    const vo = c ? ease(f, c.t, 10) : 0;
    const g = c?.g ? win(f, c.g[0], c.g[1]) : 0;
    return box(cellX(col), rowY(r), CW[col], g > 0 ? bd : C.line, g > 0 ? `${bd}33` : '#fff', 1, <span style={{ fontSize: 56, opacity: vo }}><Tex tex={c?.v ?? ''} size={56} /></span>);
  };
  return (
    <>
      <div style={{ opacity: ho }}>
        {box(cellX(0), TY, CW[0], C.line, '#fff', 1, <span style={{ fontSize: 40 }}>column</span>)}
        {box(cellX(1), TY, CW[1], PURPLE, '#fff', 1, <span style={{ fontSize: 40, color: PURPLE }}>doubles</span>)}
        {box(cellX(2), TY, CW[2], MIXG, '#fff', 1, <span style={{ fontSize: 40, color: MIXG }}>mixes</span>)}
      </div>
      {caption !== undefined && <div style={{ position: 'absolute', left: TX, top: TY - 66, whiteSpace: 'nowrap', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, caption, 10) }}>paintings so far, by last column</div>}
      {rows.map((r, i) => (
        <div key={i} style={{ opacity: ease(f, r.tL ?? tH, 10) }}>
          {box(cellX(0), rowY(i), CW[0], C.line, '#fff', 1, <span style={{ fontSize: 56 }}>{r.lab}</span>)}
          {cell(r.d, 1, i, PURPLE)}
          {cell(r.m, 2, i, MIXG)}
          {r.work && <div style={{ position: 'absolute', left: cellX(2) + CW[2] + 24, top: rowY(i) + 8, opacity: ease(f, r.wT ?? NEVER, 10), whiteSpace: 'nowrap' }}><Tex tex={r.work} size={workSize} /></div>}
        </div>
      ))}
    </>
  );
};

/** D / M slot row. */
export const Slots: React.FC<{ x: number; y: number; pat: string; start: number; s?: number }> = ({ x, y, pat, start, s = 100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {pat.split('').map((c, k) => {
        const col = c === 'D' ? PURPLE : MIXG;
        return <div key={k} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${col}`, background: `${col}22`, color: col, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{c}</div>;
      })}
    </div>
  );
};

/** The multiplier key + start numbers + running tally (right column of the sol2 scenes). */
export const Key: React.FC<{ rows: number[]; startAt: number }> = ({ rows, startAt }) => {
  const f = useCurrentFrame();
  const item = (k: 'double' | 'mix', k2: 'double' | 'mix', n: string, i: number) => (
    <div key={i} style={{ fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, rows[i], 10), height: 62 }}>
      <span style={{ color: k === 'double' ? PURPLE : MIXG }}>{k}</span> → <span style={{ color: k2 === 'double' ? PURPLE : MIXG }}>{k2}</span> <span style={{ fontWeight: 900 }}>{n}</span>
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: 1440, top: 130, width: 440 }}>
      {item('mix', 'mix', '×4', 0)}
      {item('mix', 'double', '×1', 1)}
      {item('double', 'mix', '×2', 2)}
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 14, opacity: ease(f, startAt, 10), lineHeight: 1.25 }}>
        start:<br /><span style={{ color: PURPLE }}>3 doubles</span>, <span style={{ color: MIXG }}>6 mixes</span>
      </div>
    </div>
  );
};

export const Tally: React.FC<{ items: [string, number, number][] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1440, top: 520 }}>
      {items.map(([t, n, at0], i) => (
        <div key={i} style={{ fontSize: 48, fontWeight: 900, height: 66, whiteSpace: 'nowrap', opacity: ease(f, at0, 10), color: C.ink }}>{t}: <span style={{ color: C.primary }}>{n}</span></div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Each of the 8 squares of a 2 × 4 grid (2 rows and 4 columns) is painted <Hl on={hl[0] ?? NEVER}>red, white, or blue</Hl>. In how many ways can the grid be painted so that <Hl on={hl[1] ?? NEVER}>every 2 × 2 block of four squares contains all three colors</Hl>?
  </div>
);

const CH = ['384', '576', '588', '720', '984'];
export const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 56, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26 }}>
      {CH.map((t, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : C.card, color: isG ? '#fff' : C.ink, borderRadius: 20, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, transform: `scale(${isG ? 1 + 0.06 * Math.sin(g * Math.PI) : 1})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.7 }}>{'ABCDE'[i]}</span>{t}
          </div>
        );
      })}
    </div>
  );
};
