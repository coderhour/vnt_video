import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-22-colors-in-four-marbles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const NEVER = 1e9;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const PURPLE = '#7b61ff';
export const ORANGE = '#f97316';
export const TEAL = '#0891b2';
export const ROWC = [TEAL, PURPLE, ORANGE]; // table rows: 1, 2, 3 colors
export const tG = (s: string) => `{\\color{#21c45d}${s}}`;
export const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
export const tR = (s: string) => `{\\color{#ef4343}${s}}`;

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

export const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- marbles
export const MC: Record<string, string> = { R: '#e5484d', W: '#f4f4f5', B: '#3b82f6' };
const MS: Record<string, string> = { R: '#a3262b', W: '#9ca3af', B: '#1d4ed8' };
export const NAME: Record<string, string> = { R: 'red', W: 'white', B: 'blue' };

export const Marble: React.FC<{ cx: number; cy: number; r: number; c: string; op?: number; label?: string; glow?: boolean; lsize?: number }> = ({ cx, cy, r, c, op = 1, label, glow, lsize }) => (
  <g opacity={op}>
    {glow && <circle cx={cx} cy={cy} r={r + 9} fill="none" stroke={C.amber} strokeWidth={7} />}
    <circle cx={cx} cy={cy} r={r} fill={MC[c]} stroke={MS[c]} strokeWidth={Math.max(3, r * 0.1)} />
    <circle cx={cx - r * 0.34} cy={cy - r * 0.38} r={r * 0.24} fill={c === 'W' ? '#fff' : 'rgba(255,255,255,0.55)'} />
    {label && <text x={cx + r * 0.1} y={cy + r * 0.42} textAnchor="middle" fontSize={lsize ?? r * 0.9} fontWeight={900} fill={c === 'W' ? '#4b5563' : '#fff'}>{label}</text>}
  </g>
);

/** Bag: 12 marbles (4 each), fixed seeded-looking spots. Coordinates are in a 430,450-centred frame. */
export const BAGC = 'RWBBRWWBRBWR';
export const BAGP: [number, number][] = [[322, 402], [436, 396], [538, 410], [340, 478], [428, 472], [528, 484], [326, 552], [440, 548], [534, 556], [336, 626], [424, 622], [528, 630]];
export const BAG9C = 'RWBBRWWBR';
export const BAG9P: [number, number][] = [[352, 436], [436, 428], [514, 442], [346, 516], [432, 522], [520, 512], [354, 596], [440, 590], [516, 600]];
export const LABELS = (() => { const n: Record<string, number> = {}; return BAGC.split('').map((c) => `${c}${(n[c] = (n[c] ?? 0) + 1)}`); })();
export const bagAbs = (i: number, cx: number, cy: number, sc: number, nine = false): [number, number] => {
  const p = (nine ? BAG9P : BAGP)[i];
  return [cx + (p[0] - 430) * sc, cy + (p[1] - 450) * sc];
};
export type MState = { op?: number; glow?: boolean; label?: string; hide?: boolean };
export const Bag: React.FC<{ cx: number; cy: number; sc: number; nine?: boolean; st?: (i: number) => MState; op?: number }> = ({ cx, cy, sc, nine, st, op = 1 }) => {
  const cols = nine ? BAG9C : BAGC;
  const pos = nine ? BAG9P : BAGP;
  return (
    <g opacity={op} transform={`translate(${cx} ${cy}) scale(${sc}) translate(-430 -450)`}>
      <path d="M352 236 C350 280 300 290 262 340 C215 400 205 560 232 620 C255 668 330 676 430 676 C530 676 605 668 628 620 C655 560 645 400 598 340 C560 290 510 280 508 236 Z" fill="#ead9b5" stroke="#b8996a" strokeWidth={6} />
      <path d="M340 236 L520 236" stroke="#b8996a" strokeWidth={6} />
      <rect x={338} y={226} width={184} height={28} rx={14} fill="#b88a5a" />
      {pos.map((p, i) => {
        const s = st ? st(i) : {};
        if (s.hide) return null;
        return <Marble key={i} cx={p[0]} cy={p[1]} r={30} c={cols[i]} op={s.op ?? 1} glow={s.glow} label={s.label} lsize={26} />;
      })}
    </g>
  );
};

/** Marble flying (arc) from `from` to `to`; draws nothing before t0 (unless `before`) or after landing. */
export const Fly: React.FC<{ from: [number, number]; to: [number, number]; t0: number; c: string; dur?: number; r0?: number; r1?: number; before?: boolean }> = ({ from, to, t0, c, dur = 16, r0 = 30, r1 = 40, before }) => {
  const f = useCurrentFrame();
  if (f >= t0 + dur || (f < t0 && !before)) return null;
  const p = ease(f, t0, dur);
  return <Marble cx={lerp(from[0], to[0], p)} cy={lerp(from[1], to[1], p) - 70 * Math.sin(p * Math.PI)} r={lerp(r0, r1, p)} c={c} />;
};

export const TRAY_X = 1300, TRAY_Y = 300, TRAY_GAP = 110;
export const slotXY = (j: number, cx = TRAY_X, cy = TRAY_Y, gap = TRAY_GAP): [number, number] => [cx + (j - 1.5) * gap, cy];

/** Tray of 4 round slots; `hand` is 4 chars (R/W/B or ' ' empty); `t[j]` = frame marble j appears (pops); `dashed` slots drawn dashed red. */
export const Tray: React.FC<{ cx?: number; cy?: number; gap?: number; r?: number; hand: string; t?: number[]; op?: number; ring?: boolean }> = ({ cx = TRAY_X, cy = TRAY_Y, gap = TRAY_GAP, r = 38, hand, t, op = 1, ring = true }) => {
  const f = useCurrentFrame();
  return (
    <g opacity={op}>
      {ring && <rect x={cx - 2 * gap + 8} y={cy - r - 22} width={4 * gap - 16} height={2 * r + 44} rx={30} fill="#fff" stroke={C.line} strokeWidth={5} />}
      {range(4).map((j) => {
        const [x, y] = slotXY(j, cx, cy, gap);
        const ch = hand[j];
        const s = !t ? 1 : pop(f, t[j] ?? 0, 30);
        return (
          <g key={j}>
            <circle cx={x} cy={y} r={r + 8} fill="#f1f3f9" stroke={C.line} strokeWidth={4} />
            {ch && ch !== ' ' && s > 0.01 && <g transform={`translate(${x} ${y}) scale(${Math.min(s, 1.15)}) translate(${-x} ${-y})`}><Marble cx={x} cy={y} r={r} c={ch} /></g>}
          </g>
        );
      })}
    </g>
  );
};

/** A small row of marbles (a sample hand). */
export const MiniHand: React.FC<{ x: number; y: number; hand: string; r?: number; sp?: number; op?: number }> = ({ x, y, hand, r = 26, sp = 62, op = 1 }) => (
  <g opacity={op}>{hand.split('').map((c, k) => <Marble key={k} cx={x + k * sp + r} cy={y} r={r} c={c} />)}</g>
);

/** Indicator badge ("red?" + 1 / 0). val null = dashed, empty. */
export const Badge: React.FC<{ x: number; y: number; c: string; val: number | null; op?: number; scale?: number; dashed?: boolean }> = ({ x, y, c, val, op = 1, scale = 1, dashed }) => {
  const on = val === 1;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}>
      <rect x={x - 150} y={y - 50} width={300} height={100} rx={26} fill={on ? 'rgba(33,196,93,0.10)' : '#fff'} stroke={dashed ? C.red : on ? C.green : C.line} strokeWidth={dashed ? 6 : 5} strokeDasharray={dashed ? '14 10' : undefined} />
      <circle cx={x - 112} cy={y} r={18} fill={MC[c]} stroke={MS[c]} strokeWidth={3} />
      <text x={x - 84} y={y + 15} fontSize={44} fontWeight={900} fill={C.ink}>{NAME[c]}?</text>
      {val !== null && <circle cx={x + 110} cy={y} r={30} fill={on ? C.green : '#cbd0db'} />}
      {val !== null && <text x={x + 110} y={y + 20} textAnchor="middle" fontSize={56} fontWeight={900} fill="#fff">{val}</text>}
    </g>
  );
};

// ---------------------------------------------------------------- choices + question card
export const CHOICE_TEX = ['\\dfrac{65}{27}', '\\dfrac{5}{2}', '\\dfrac{85}{33}', '\\dfrac{8}{3}', '\\dfrac{11}{4}'];
const FLAT = ['65/27', '5/2', '85/33', '8/3', '11/4'];
export const Choices5: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; gap?: number; green?: number; greenT?: number; always?: boolean; flat?: boolean }> = ({ x, y, start, size = 56, gap = 26, green, greenT = NEVER, always, flat }) => {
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
            {flat ? <span style={{ fontSize: size, fontWeight: 800 }}>{FLAT[i]}</span> : <Tex tex={t} size={size} color={col} />}
          </div>
        );
      })}
    </div>
  );
};

export const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A bag has 4 red, 4 white and 4 blue marbles. Four marbles are drawn at random <Hl on={hl[0] ?? NEVER}>without replacement</Hl>. What is the <Hl on={hl[1] ?? NEVER}>expected number of different colors</Hl> among them?
  </div>
);

export const Pinned: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1490, top: 92, width: 370, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${PURPLE}`, borderRadius: 20, padding: '2px 14px', fontSize: 56, fontWeight: 900, color: PURPLE, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, whiteSpace: 'nowrap' }}>
      495 hands
    </div>
  );
};

// ---------------------------------------------------------------- the table of hands
export type TRow = { lab: string; color: string; ways: string; tL: number; tV: number; ex?: string; ex2?: string; tE?: number; tE2?: number };
export const COLW = [200, 190, 340];
export const TableM: React.FC<{ x: number; y: number; rows: TRow[]; tH: number; tX?: number }> = ({ x, y, rows, tH, tX = NEVER }) => {
  const f = useCurrentFrame();
  const hh = 78, rh = 88;
  const xo = ease(f, tX, 12);
  const ho = ease(f, tH, 10);
  if (ho <= 0) return null;
  const cell = (w: number, h: number, bg: string, bd: string, o: number, children: React.ReactNode, key: string) => (
    <div key={key} style={{ width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: bg, border: `4px solid ${bd}`, borderRadius: 16, opacity: o, whiteSpace: 'nowrap', fontWeight: 900 }}>{children}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ display: 'flex', gap: 10, opacity: ho, height: hh }}>
        {cell(COLW[0], hh, '#fff', C.line, 1, <span style={{ fontSize: 40 }}># colors</span>, 'h0')}
        {cell(COLW[1], hh, '#fff', C.line, 1, <span style={{ fontSize: 44 }}>hands</span>, 'h1')}
        {xo > 0 && cell(COLW[2], hh, '#fff', C.line, xo, <span style={{ fontSize: 36 }}>colors × hands</span>, 'h2')}
      </div>
      {rows.map((r, i) => {
        const lo = ease(f, r.tL, 10) * ho, vo = ease(f, r.tV, 10);
        const eo = r.tE === undefined ? 0 : ease(f, r.tE, 10) * xo;
        const sw = r.tE2 !== undefined && f >= r.tE2;
        return (
          <div key={i} style={{ display: 'flex', gap: 10, height: rh, marginTop: 10 }}>
            {cell(COLW[0], rh - 8, `${r.color}22`, r.color, lo, <span style={{ fontSize: 56, color: r.color }}>{r.lab}</span>, 'a')}
            {cell(COLW[1], rh - 8, '#fff', r.color, vo, <Tex tex={r.ways} size={52} />, 'b')}
            {r.tE !== undefined && cell(COLW[2], rh - 8, '#fff', r.color, eo, <Tex tex={sw ? (r.ex2 ?? r.ex ?? '') : (r.ex ?? '')} size={52} color={sw ? r.color : undefined} />, 'c')}
          </div>
        );
      })}
    </div>
  );
};
