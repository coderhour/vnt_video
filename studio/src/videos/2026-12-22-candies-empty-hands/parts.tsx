import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-candies-empty-hands';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
/** Frame (scene-relative) of 0-based line i, a fraction t into it (same numbering as the brief). */
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

// remainder colours (same on both axes): 0 green, 1 purple, 2 amber
export const RC = ['#0cc281', '#7b61ff', '#f59e0b'];
export const RED = C.red;
export const NAVY = '#1e3a8a';
export const BLUE = '#3c83f6'; // case 1: same box
export const PINK = '#e0529c'; // case 2: rows / columns
export const TEAL = '#0891b2'; // spread-out patterns
export const tc = (r: number, s: string) => `{\\color{${RC[r % 3]}}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------------------------------------------------------------- generic bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 700, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; solid?: boolean; end?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, solid, end, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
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

/** One KaTeX expression that fades in (and optionally out). `box` outlines it. */
export const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, w, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: w ? x - w / 2 : x, top: y, width: w, display: 'flex', justifyContent: w ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.06 * g})`, ...(box ? { border: `5px solid ${box}`, background: `${box}22`, borderRadius: 16, padding: '0 16px', width: w ? w : undefined } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Highlighted phrase inside a question card. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: 800 }}>
      {children}
    </span>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; size?: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, w, size = 48, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '14px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.3, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...(color ? { border: `5px solid ${color}` } : {}) }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- candies / kids / stars and bars
export const PURPLE = '#7b61ff';
export const ORANGE = '#f97316';
export const GREY = '#8a91a0';
export const KIDC = ['#3c83f6', '#e0529c', '#f59e0b', '#0891b2'];
export const NAMES = ['Ben', 'Kai', 'Leo', 'Zoe'];
export const ROWC = [GREY, C.primary, PURPLE, ORANGE]; // table row colours: 0,1,2,3 empty
export const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

/** Round candy icon ("star" in stars and bars). */
export const Candy: React.FC<{ cx: number; cy: number; r: number; op?: number }> = ({ cx, cy, r, op = 1 }) => (
  <g opacity={op}>
    <circle cx={cx} cy={cy} r={r} fill="#f5b800" stroke="#b97f00" strokeWidth={Math.max(2, r * 0.14)} />
    <path d={`M ${cx - r * 0.55} ${cy - r * 0.05} A ${r * 0.55} ${r * 0.55} 0 0 1 ${cx - r * 0.05} ${cy - r * 0.55}`} stroke="#fff" strokeWidth={Math.max(2, r * 0.2)} fill="none" strokeLinecap="round" opacity={0.85} />
  </g>
);

/** Position of tray slot j (candy icons, 5 per row) for a kid centred at cx with tray top ty. */
export const slotPos = (cx: number, ty: number, j: number, sc = 1): [number, number] => [cx - 80 * sc + (j % 5) * 40 * sc, ty + 32 * sc + Math.floor(j / 5) * 44 * sc];

/** One kid: tray with n candies (dashed + "0" when `dash`), coloured circle and name. */
export const Kid: React.FC<{ cx: number; ty: number; i: number; n: number; sc?: number; dash?: boolean; hi?: boolean; op?: number; name?: boolean; hl?: string; tray?: boolean }> = ({ cx, ty, i, n, sc = 1, dash, hi, op = 1, name = true, hl, tray = true }) => {
  const cy = ty + 162 * sc;
  const col = KIDC[i];
  return (
    <g opacity={op}>
      {hi && <rect x={cx - 112 * sc} y={ty - 10 * sc} width={224 * sc} height={290 * sc} rx={26 * sc} fill={`${col}18`} stroke={col} strokeWidth={5} />}
      {tray && <rect x={cx - 100 * sc} y={ty} width={200 * sc} height={104 * sc} rx={18 * sc} fill={dash ? 'none' : '#fff'} stroke={hl ?? (dash ? C.red : C.line)} strokeWidth={dash ? 5 : hl ? 6 : 4} strokeDasharray={dash ? `${14 * sc} ${10 * sc}` : undefined} />}
      {tray && dash && <text x={cx} y={ty + 74 * sc} textAnchor="middle" fontSize={64 * sc} fontWeight={900} fill={C.red}>0</text>}
      {tray && !dash && range(Math.min(n, 10)).map((j) => { const [x, y] = slotPos(cx, ty, j, sc); return <Candy key={j} cx={x} cy={y} r={15 * sc} />; })}
      <circle cx={cx} cy={cy} r={44 * sc} fill={col} stroke="#fff" strokeWidth={4} />
      <circle cx={cx - 14 * sc} cy={cy - 8 * sc} r={5 * sc} fill="#fff" />
      <circle cx={cx + 14 * sc} cy={cy - 8 * sc} r={5 * sc} fill="#fff" />
      <path d={`M ${cx - 16 * sc} ${cy + 10 * sc} Q ${cx} ${cy + 26 * sc} ${cx + 16 * sc} ${cy + 10 * sc}`} stroke="#fff" strokeWidth={4 * sc} fill="none" strokeLinecap="round" />
      {name && <text x={cx} y={cy + 44 * sc + 44 * sc} textAnchor="middle" fontSize={42 * sc} fontWeight={900} fill={col}>{NAMES[i]}</text>}
    </g>
  );
};

/** Candy flying (arc) from `from` to `to` over `dur` frames from t0; draws nothing before t0 (unless `before`) or after landing. */
export const Fly: React.FC<{ from: [number, number]; to: [number, number]; t0: number; dur?: number; r?: number; before?: boolean }> = ({ from, to, t0, dur = 16, r = 30, before }) => {
  const f = useCurrentFrame();
  if (f >= t0 + dur || (f < t0 && !before)) return null;
  const p = ease(f, t0, dur);
  return <Candy cx={lerp(from[0], to[0], p)} cy={lerp(from[1], to[1], p) - 70 * Math.sin(p * Math.PI)} r={lerp(r, r * 0.5, p)} />;
};

/** Stars-and-bars row: items string of '*' and '|'. Each item pops in `stag` frames after the previous. */
export const SBRow: React.FC<{ x0: number; y: number; sp: number; items: string; start: number; stag?: number; end?: number; glow?: number; r?: number }> = ({ x0, y, sp, items, start, stag = 2, end, glow }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 8);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : ease(f, glow, 12);
  return (
    <Svg>
      <g opacity={o}>
        {items.split('').map((ch, k) => {
          const s = pop(f, start + k * stag, 30);
          if (s <= 0.01) return null;
          const cx = x0 + sp * k + sp / 2;
          return ch === '*' ? (
            <g key={k} transform={`translate(${cx} ${y}) scale(${s}) translate(${-cx} ${-y})`}><Candy cx={cx} cy={y} r={sp * 0.34} /></g>
          ) : (
            <g key={k} transform={`translate(${cx} ${y}) scale(${s}) translate(${-cx} ${-y})`}>
              {g > 0 && <rect x={cx - sp * 0.2} y={y - sp * 0.58} width={sp * 0.4} height={sp * 1.16} rx={sp * 0.12} fill={PURPLE} opacity={0.25 * g} />}
              <rect x={cx - sp * 0.09} y={y - sp * 0.46} width={sp * 0.18} height={sp * 0.92} rx={sp * 0.08} fill={PURPLE} />
            </g>
          );
        })}
      </g>
    </Svg>
  );
};

// ---------------------------------------------------------------- choice chips + question card
export const CHOICE_TEX = ['\\dfrac{3}{13}', '\\dfrac{101}{143}', '\\dfrac{10}{13}', '\\dfrac{12}{13}', '\\dfrac{12}{11}'];
export const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean }> = ({ x, y, start, size = 56, gap = 26, green, greenT = NEVER, always }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHOICE_TEX.map((t, i) => {
        const isG = green === i && g > 0;
        const col = isG ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: isG ? C.green : C.card, color: col, borderRadius: 20, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${isG ? 1 + 0.06 * Math.sin(g * Math.PI) : 1})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={size} color={col} />
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Ten <Hl on={hl[0] ?? NEVER}>identical</Hl> candies are shared among four children, and some may get none. One of the possible ways is chosen at random, with every way equally likely. What is the <Hl on={hl[1] ?? NEVER}>expected number</Hl> of children who get <Hl on={hl[2] ?? NEVER}>no candies</Hl>?
  </div>
);

export const Pinned: React.FC<{ start: number; glow?: number; color?: string }> = ({ start, glow, color = PURPLE }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 40)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: 1500, top: 92, width: 360, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${g > 0 ? C.green : color}`, borderRadius: 20, padding: '2px 14px', fontSize: 56, fontWeight: 900, color: g > 0 ? C.green : color, opacity: o, transform: `scale(${(0.9 + 0.1 * o) * (1 + 0.06 * g)})`, boxShadow: `0 0 ${30 * g}px ${C.green}`, whiteSpace: 'nowrap' }}>
      286 ways
    </div>
  );
};

// ---------------------------------------------------------------- the table of ways
export type TRow = { lab: string; color: string; ways: string; tL: number; tV: number; ex?: string; ex2?: string; tE?: number; tE2?: number; glow?: number };
export const COLW = [230, 220, 360];
export const TableT: React.FC<{ x: number; y: number; rows: TRow[]; tH: number; tX?: number }> = ({ x, y, rows, tH, tX = NEVER }) => {
  const f = useCurrentFrame();
  const hh = 78, rh = 88;
  const xo = ease(f, tX, 12);
  const ho = ease(f, tH, 10);
  const cell = (w: number, h: number, bg: string, bd: string, o: number, children: React.ReactNode, key: string) => (
    <div key={key} style={{ width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `4px solid ${bd}`, borderRadius: 16, opacity: o, whiteSpace: 'nowrap', fontWeight: 900 }}>{children}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ display: 'flex', gap: 10, opacity: ho, height: hh }}>
        {cell(COLW[0], hh, '#fff', C.line, 1, <span style={{ fontSize: 38 }}># empty kids</span>, 'h0')}
        {cell(COLW[1], hh, '#fff', C.line, 1, <span style={{ fontSize: 44 }}>ways</span>, 'h1')}
        {xo > 0 && cell(COLW[2], hh, '#fff', C.line, xo, <span style={{ fontSize: 38 }}>empty kids counted</span>, 'h2')}
      </div>
      {rows.map((r, i) => {
        const lo = ease(f, r.tL, 10), vo = ease(f, r.tV, 10);
        const eo = r.tE === undefined ? 0 : ease(f, r.tE, 10) * xo;
        const g = r.glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - r.glow) / 36)) * Math.PI);
        const sw = r.tE2 !== undefined && f >= r.tE2;
        return (
          <div key={i} style={{ display: 'flex', gap: 10, height: rh, marginTop: 10 - 0, transform: `scale(${1 + 0.04 * g})`, transformOrigin: 'left center' }}>
            {cell(COLW[0], rh - 8, `${r.color}22`, r.color, lo, <span style={{ fontSize: 56, color: r.color }}>{r.lab}</span>, 'a')}
            {cell(COLW[1], rh - 8, '#fff', r.color, vo, <Tex tex={r.ways} size={52} />, 'b')}
            {r.tE !== undefined && cell(COLW[2], rh - 8, '#fff', r.color, eo, <Tex tex={sw ? (r.ex2 ?? r.ex ?? '') : (r.ex ?? '')} size={52} color={sw ? r.color : undefined} />, 'c')}
          </div>
        );
      })}
    </div>
  );
};

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
