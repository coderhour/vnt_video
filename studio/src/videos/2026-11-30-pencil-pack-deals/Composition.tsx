import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-11-30-pencil-pack-deals';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const PRE = -100; // already on screen
const GREY = '#9aa3b5'; // single pencils (10c)
const V = C.violet; // 7-pack (and the 6-pack in the variant)
const G = C.primary; // 13-pack (and the 10-pack in the variant)
const RED = C.red; // beaten / traps only
const OK = C.green; // safe / correct
const AMB = C.amber;
const REDSOFT = 'rgba(239, 67, 67, 0.13)';

// ---------- building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), ...style }}>
      {children}
    </div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each appearing at its own frame. Centred on x unless `left`. */
const Eq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; left?: boolean; end?: number; color?: string }> = ({ x, y, parts, size = 64, left = false, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${left ? '0' : '-50%'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 44, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>
      {children}
    </div>
  );
};

/** Curved arrow between two points on a row; `up` bends it above, else below. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; up?: boolean; color: string; start: number; end?: number; dur?: number; width?: number }> = ({
  x1, x2, y, h, up = true, color, start, end = INF, dur = 16, width = 8,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? -1 : 1;
  const len = Math.abs(x2 - x1) * 1.3 + h * 2;
  const p = ease(f, start, dur);
  const dir = x2 > x1 ? 1 : -1;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + s * 2 * h} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
      {p > 0.9 && <polygon points={`${x2},${y + s * 4} ${x2 - dir * 30},${y + s * 4 - s * 26 + s * 6} ${x2 - dir * 8},${y + s * 4 - s * 36}`} fill={color} />}
    </svg>
  );
};

// ---------- pencils ----------
const Pencil: React.FC<{ x: number; h: number; w: number; color: string }> = ({ x, h, w, color }) => {
  const tip = w * 1.1;
  return (
    <g>
      <rect x={x} y={tip} width={w} height={h - tip} rx={w * 0.12} fill={color} />
      <rect x={x + w * 0.62} y={tip} width={w * 0.14} height={h - tip} fill="rgba(255,255,255,0.35)" />
      <polygon points={`${x},${tip} ${x + w},${tip} ${x + w / 2},0`} fill="#f2cf9c" />
      <polygon points={`${x + w * 0.3},${tip * 0.42} ${x + w * 0.7},${tip * 0.42} ${x + w / 2},0`} fill="#444" />
    </g>
  );
};

/** n pencils side by side (a pack gets a strap). */
const Bundle: React.FC<{ n: number; color: string; pw?: number; h?: number; strap?: boolean }> = ({ n, color, pw = 18, h = 130, strap = n > 1 }) => {
  const W = n * pw + 6;
  return (
    <svg width={W} height={h + 4} viewBox={`0 0 ${W} ${h + 4}`} style={{ display: 'block', overflow: 'visible' }}>
      {range(n).map((i) => <Pencil key={i} x={3 + i * pw} w={pw - 3} h={h} color={color} />)}
      {strap && <rect x={0} y={h * 0.58} width={W} height={h * 0.13} rx={h * 0.05} fill="#fff" stroke={color} strokeWidth={4} />}
    </svg>
  );
};

type TagSpec = { label: string; price: string; color: string; n: number; pw: number };
const TAGS_MAIN: TagSpec[] = [
  { label: '1 pencil', price: '10¢', color: GREY, n: 1, pw: 36 },
  { label: '7-pack', price: '55¢', color: V, n: 7, pw: 20 },
  { label: '13-pack', price: '90¢', color: G, n: 13, pw: 12 },
];
const TAGS_VAR: TagSpec[] = [
  { label: '1 pencil', price: '10¢', color: GREY, n: 1, pw: 36 },
  { label: '6-pack', price: '45¢', color: V, n: 6, pw: 24 },
  { label: '10-pack', price: '70¢', color: G, n: 10, pw: 16 },
];

/** Shop tag (470 x 190). `cx` = centre x, `y` = top. */
const Tag: React.FC<{ cx: number; y: number; start: number; spec: TagSpec; scale?: number }> = ({ cx, y, start, spec, scale = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 235, top: y, width: 470, height: 190, boxSizing: 'border-box', transformOrigin: 'center top', transform: `translateX(${(1 - p) * 160}px) scale(${scale})`, opacity: p, background: '#fff', borderRadius: 28, border: `6px solid ${spec.color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', padding: '0 22px', gap: 22 }}>
      <div style={{ width: 170, display: 'flex', justifyContent: 'center' }}>
        <Bundle n={spec.n} color={spec.color} pw={spec.pw} h={130} />
      </div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{spec.label}</div>
        <div style={{ fontSize: 84, fontWeight: 900, color: spec.color, lineHeight: 1.05 }}>{spec.price}</div>
      </div>
    </div>
  );
};

// ---------- choice chips ----------
const CH = ['5', '8', '12', '13', '15'];
const Chips: React.FC<{ cx: number; y: number; starts: number[]; green?: number; size?: number }> = ({ cx, y, starts, green = INF, size = 54 }) => {
  const f = useCurrentFrame();
  const W = 176, H = 84, GAP = 22;
  return (
    <>
      {CH.map((c, i) => {
        const s = starts[i];
        if (f < s) return null;
        const isD = i === 3 && f >= green;
        const sc = isD ? 1 + 0.2 * Math.max(0, Math.sin(Math.min(1, (f - green) / 16) * Math.PI)) : pop(f, s);
        return (
          <div key={c} style={{ position: 'absolute', left: cx + (i - 2) * (W + GAP) - W / 2, top: y, width: W, height: H, boxSizing: 'border-box', borderRadius: 20, background: isD ? OK : '#fff', color: isD ? '#fff' : C.ink, border: `4px solid ${isD ? OK : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: size, fontWeight: 900, transform: `scale(${sc})`, opacity: ease(f, s, 6), boxShadow: isD ? '0 10px 28px rgba(33,196,93,0.4)' : '0 4px 14px rgba(30,40,80,0.10)' }}>
            <span style={{ fontSize: 38, color: isD ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};
const PRESENT = [PRE, PRE, PRE, PRE, PRE];

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- price data ----------
const TABLE = [0, 10, 20, 30, 40, 50, 60, 55, 65, 75, 85, 95, 105]; // cheapest price of r pencils, r = 0..12
const price1 = (n: number) => 90 * Math.floor(n / 13) + TABLE[n % 13];
const segs1 = (n: number): [number, string][] => {
  const b = Math.floor(n / 13), r = n % 13, a = r >= 7 ? 1 : 0, s = r - 7 * a;
  const o: [number, string][] = [];
  if (b) o.push([13 * b, G]);
  if (a) o.push([7, V]);
  if (s) o.push([s, GREY]);
  return o;
};
const VT = [0, 10, 20, 30, 40, 50, 45, 55, 65, 75]; // variant leftovers 0..9
const segsV = (r: number): [number, string][] => (r >= 6 ? [[6, V], ...(r > 6 ? ([[r - 6, GREY]] as [number, string][]) : [])] : r ? [[r, GREY]] : []);

type CellSpec = {
  label: string; price: string; segs: [number, string][]; t: number; tp?: number; tb?: number;
  red?: number; safe?: number; green?: number; glow?: [number, number]; dim?: number;
};
const CW = 112, CH_ = 140;
/** A strip of price cells, centred on cx; bars under the cells show what is bought. */
const Strip: React.FC<{ cx: number; y: number; step: number; unit: number; cells: CellSpec[]; w?: number }> = ({ cx, y, step, unit, cells, w = CW }) => {
  const f = useCurrentFrame();
  const x0 = cx - ((cells.length - 1) * step) / 2;
  return (
    <>
      {cells.map((c, i) => {
        if (f < c.t) return null;
        const x = x0 + i * step;
        const red = c.red !== undefined && f >= c.red;
        const safe = c.safe !== undefined && f >= c.safe;
        const green = c.green !== undefined && f >= c.green;
        const glow = c.glow && f >= c.glow[0] && f < c.glow[1];
        const border = red ? RED : glow ? AMB : safe || green ? OK : C.ink;
        const bg = red ? '#fde4e4' : glow ? '#fff3d6' : safe || green ? '#e4f8ea' : '#fff';
        const tp = c.tp ?? c.t;
        const tb = c.tb ?? c.t;
        const rp = red ? 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (f - (c.red as number)) / 14) * Math.PI)) : 1;
        return (
          <div key={i} style={{ opacity: c.dim ?? 1 }}>
            <div style={{ position: 'absolute', left: x - w / 2, top: y - CH_ / 2, width: w, height: CH_, boxSizing: 'border-box', borderRadius: 22, background: bg, border: `5px solid ${border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, c.t) * rp})`, opacity: ease(f, c.t, 6), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
              <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1 }}>{c.label}</div>
              <div style={{ fontSize: c.price.length >= 3 ? 48 : 54, fontWeight: 900, lineHeight: 1.15, color: red ? RED : C.ink, opacity: ease(f, tp, 8) }}>{c.price}</div>
            </div>
            {f >= tb && (
              <div style={{ position: 'absolute', left: x - w / 2 + 8, top: y + CH_ / 2 + 10, display: 'flex', gap: 3, opacity: ease(f, tb, 8) }}>
                {c.segs.map(([n, col], k) => (
                  <div key={k} style={{ width: n * unit - 3, height: 16, borderRadius: 6, background: col }} />
                ))}
              </div>
            )}
            {safe && (
              <svg style={{ position: 'absolute', left: x + w / 2 - 30, top: y - CH_ / 2 - 24, opacity: ease(f, c.safe as number, 8) }} width={54} height={54} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={25} fill={OK} stroke="#fff" strokeWidth={4} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};
const xs = (cx: number, step: number, n: number, i: number) => cx - ((n - 1) * step) / 2 + i * step;

/** Row 1: n = 1..13. t(i) gives each cell's frames. */
const row1 = (o: (i: number) => Partial<CellSpec>): CellSpec[] =>
  range(13).map((i) => ({ label: String(i + 1), price: String(price1(i + 1)), segs: segs1(i + 1), t: PRE, ...o(i) }));
const row2 = (o: (i: number) => Partial<CellSpec>): CellSpec[] =>
  range(13).map((i) => ({ label: String(i + 14), price: String(price1(i + 14)), segs: segs1(i + 14), t: PRE, ...o(i) }));
const STEP = 118;
const U1 = 7.2;
const U2 = 3.6;
const X13 = (i: number) => xs(960, STEP, 13, i);
const Heading: React.FC<{ start?: number; children: React.ReactNode }> = ({ start = PRE, children }) => (
  <Label x={120} y={124} start={start} size={44} color={C.muted} center={false}>{children}</Label>
);
const Legend: React.FC<{ start?: number }> = ({ start = PRE }) => {
  const f = useCurrentFrame();
  const items: [string, string, string][] = [[GREY, '1 pencil', '10'], [V, '7-pack', '55'], [G, '13-pack', '90']];
  return (
    <div style={{ position: 'absolute', right: 70, top: 118, display: 'flex', gap: 26, opacity: ease(f, start, 10) }}>
      {items.map(([c, l, p]) => (
        <div key={l} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 40, fontWeight: 800, color: C.ink }}>
          <div style={{ width: 34, height: 18, borderRadius: 6, background: c }} />
          {l} {p}¢
        </div>
      ))}
    </div>
  );
};

// ---------- number grid ----------
type CellStyle = { bg?: string; bd?: string; col?: string; op?: number; sc?: number };
const Grid: React.FC<{
  N: number; cols: number; cx: number; top: number; px: number; py: number; cw: number; ch: number; appear: number; spread?: number;
  style?: (n: number, f: number) => CellStyle | undefined; ghosts?: { n: number; at: number; strike?: number }[];
}> = ({ N, cols, cx, top, px, py, cw, ch, appear, spread = 20, style, ghosts = [] }) => {
  const f = useCurrentFrame();
  const x0 = cx - ((cols - 1) * px) / 2;
  const pos = (n: number) => ({ x: x0 + ((n - 1) % cols) * px, y: top + Math.floor((n - 1) / cols) * py });
  return (
    <>
      {range(N).map((i) => {
        const n = i + 1;
        const a = ease(f, appear + (i / N) * spread, 8);
        if (a <= 0) return null;
        const s = style?.(n, f) ?? {};
        const { x, y } = pos(n);
        return (
          <div key={n} style={{ position: 'absolute', left: x - cw / 2, top: y - ch / 2, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 16, background: s.bg ?? '#fff', border: `4px solid ${s.bd ?? C.line}`, color: s.col ?? C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: a * (s.op ?? 1), transform: `scale(${s.sc ?? 1})` }}>
            {n}
          </div>
        );
      })}
      {ghosts.map((g) => {
        if (f < g.at) return null;
        const { x, y } = pos(g.n);
        const p = ease(f, g.at, 10);
        const q = ease(f, g.strike ?? g.at + 10, 10);
        return (
          <div key={g.n} style={{ position: 'absolute', left: x - cw / 2, top: y - ch / 2, width: cw, height: ch, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${C.muted}`, color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: p }}>
            {g.n}
            <div style={{ position: 'absolute', left: -6, top: ch / 2 - 4, width: (cw + 12) * q, height: 8, borderRadius: 4, background: RED }} />
          </div>
        );
      })}
    </>
  );
};
const LIT: CellStyle = { bg: '#fde4e4', bd: RED, col: RED };
const GX = 960, GTOP = 246, GPX = 112, GPY = 86, GCW = 100, GCH = 76;
const gx = (c: number) => GX + (c - 7) * GPX; // x of column c (1-based) in the 13-column grid
const gy = (row: number) => GTOP + row * GPY; // y of row (0-based)
const colOf = (n: number) => ((n - 1) % 13) + 1;
const col6 = [6, 19, 32, 45, 58], col11 = [11, 24, 37, 50], col12 = [12, 25, 38, 51];

const Bands: React.FC<{ cols: number[]; start: number; end?: number; rows?: number }> = ({ cols, start, end = INF, rows = 5 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <>
      {cols.map((c) => (
        <div key={c} style={{ position: 'absolute', left: gx(c) - GPX / 2 + 2, top: GTOP - GCH / 2 - 10, width: GPX - 4, height: (rows - 1) * GPY + GCH + 20, borderRadius: 20, background: REDSOFT, opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }} />
      ))}
    </>
  );
};

// ================= scenes =================
const Basket: React.FC<{ x: number; n: number; color: string; label: string; priceTxt: string; priceColor: string; mark?: number }> = ({ x, n, color, label, priceTxt, priceColor, mark }) => {
  const f = useCurrentFrame();
  const sw = mark !== undefined ? ease(f, mark, 20) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: 700, height: 500, boxSizing: 'border-box', background: '#fff', borderRadius: 36, border: `7px solid ${color}`, boxShadow: '0 10px 30px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.ink }}>{label}</div>
      <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
        <Bundle n={n} color={color} pw={n === 6 ? 44 : 40} h={210} strap={n === 7} />
      </div>
      <div style={{ position: 'relative', fontSize: 130, fontWeight: 900, lineHeight: 1, color: priceColor, padding: '0 22px' }}>
        <div style={{ position: 'absolute', inset: '8px 0 -6px 0', borderRadius: 18, background: 'rgba(33,196,93,0.28)', transformOrigin: 'left', transform: `scaleX(${sw})` }} />
        <span style={{ position: 'relative' }}>{priceTxt}</span>
      </div>
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 0, 0.82);
  return (
    <>
      <Basket x={150} n={6} color={GREY} label="6 pencils" priceTxt="60¢" priceColor={C.ink} />
      <Basket x={1070} n={7} color={V} label="7 pencils" priceTxt="55¢" priceColor={OK} mark={at(scene, 0, 0.8)} />
      <Pill x={1420} y={96} start={at(scene, 0, 0.8) + 6} color={OK} size={48}>cheaper!</Pill>
      {f >= L2 && (
        <>
          <div style={{ position: 'absolute', left: 960 - 90, top: 330, width: 180, height: 180, borderRadius: '50%', background: V, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, L2 + 2)})`, boxShadow: '0 12px 34px rgba(123,97,255,0.4)' }}>?</div>
          <Label x={960} y={705} start={L2 + 14} size={64} color={V} weight={900}>how often?</Label>
        </>
      )}
    </>
  );
};

const QRow: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', whiteSpace: 'nowrap', ...fadeUp(f, start, 12) }}>{children}</div>;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardIn = ease(f, L(0), 14);
  return (
    <>
      <Tag cx={460} y={130} start={L(0, 0.05)} spec={TAGS_MAIN[0]} />
      <Tag cx={960} y={130} start={L(0, 0.12)} spec={TAGS_MAIN[1]} />
      <Tag cx={1460} y={130} start={L(0, 0.19)} spec={TAGS_MAIN[2]} />
      {f >= L(0) && (
        <div style={{ position: 'absolute', left: 210, top: 360, width: 1500, height: 290, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `5px solid ${C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: cardIn }} />
      )}
      <QRow y={378} start={L(0, 0.1)}><Tex tex={T`\text{For how many } n,\; 1 \le n \le 60,`} size={54} /></QRow>
      <QRow y={470} start={L(0, 0.16)}>
        <Tex tex={T`\text{can you get }\textcolor{#0cc281}{\text{MORE}}\text{ than } n \text{ pencils for less money}`} size={52} />
      </QRow>
      <QRow y={550} start={L(0, 0.22)}><Tex tex={T`\text{than the cheapest way to buy exactly } n\text{?}`} size={52} /></QRow>
      <Chips cx={960} y={690} starts={[0.12, 0.3, 0.47, 0.64, 0.82].map((t) => L(5, t))} />
    </>
  );
};

const StepCard: React.FC<{ y: number; start: number; n: number; color: string; children: React.ReactNode }> = ({ y, start, n, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 220, top: y, width: 1480, height: 150, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${color}`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 36px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', ...fadeUp(f, start, 14) }}>
      <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>Step {n}</div>
      <div style={{ fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mk = ease(f, L(1, 0.35), 18);
  return (
    <>
      {TAGS_MAIN.map((s, i) => <Tag key={i} cx={500 + i * 460} y={118} start={PRE} spec={s} scale={0.75} />)}
      <StepCard y={330} start={L(0, 0.05)} n={1} color={V}>cheapest price for <b>exactly n</b> pencils</StepCard>
      <StepCard y={540} start={L(1, 0.05)} n={2} color={G}>
        does a bigger amount cost{' '}
        <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${mk * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: 900 }}>less</span>?
      </StepCard>
      <Label x={960} y={725} start={L(1, 0.6)} size={56} color={OK} weight={900}>If yes, n counts.</Label>
    </>
  );
};

const PauseBase: React.FC<{ scene: Scene; tags: TagSpec[]; head: string; chips?: boolean }> = ({ scene, tags, head, chips }) => (
  <>
    <Label x={110} y={125} start={PRE} size={52} center={false} style={{ whiteSpace: 'normal', width: 1040 }}>{head}</Label>
    {tags.map((s, i) => <Tag key={i} cx={345 + i * 300} y={290} start={PRE} spec={s} scale={0.62} />)}
    {chips && <Chips cx={610} y={470} starts={PRESENT} size={48} />}
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseBase scene={scene} tags={TAGS_MAIN} head="How many n from 1 to 60 have a bigger buy that costs less?" chips />;
const Pause2: SceneComponent = ({ scene }) => <PauseBase scene={scene} tags={TAGS_VAR} head="New packs: how many n from 1 to 45 have a bigger buy that costs less?" />;

// ---- Solution 1 ----
const SolTable: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const T1 = L(1, 0.4);
  const cells = row1((i) => {
    const n = i + 1;
    const box = L(0, 0.05) + i * 2;
    if (n <= 5) return { t: box, tp: L(1, 0.35 + i * 0.1), tb: L(1, 0.15 + i * 0.1) };
    if (n === 6) return { t: box, tb: L(2, 0.3), tp: L(2, 0.5), red: L(3, 0.72) };
    if (n === 7) return { t: box, tb: L(3, 0.3), tp: L(3, 0.38) };
    if (n <= 10) return { t: box, tb: L(4, 0.2 + (n - 8) * 0.25), tp: L(5, 0.25 + (n - 8) * 0.25) };
    if (n === 11) return { t: box, tb: L(6, 0.3), tp: L(6, 0.35), red: L(8, 0.45) };
    if (n === 12) return { t: box, tb: L(6, 0.75), tp: L(6, 0.78), red: L(8, 0.62) };
    return { t: box, tb: L(7, 0.45), tp: L(7, 0.5) };
  });
  void T1;
  return (
    <>
      <Heading start={L(0, 0.02)}>Cheapest price (¢) for exactly n</Heading>
      <Legend start={L(0, 0.02)} />
      <Strip cx={960} y={440} step={STEP} unit={U1} cells={cells} />
      <Arc x1={X13(6)} x2={X13(5)} y={440 - CH_ / 2 - 6} h={46} color={RED} start={L(3, 0.5)} />
      <Label x={(X13(5) + X13(6)) / 2} y={440 - CH_ / 2 - 150} start={L(3, 0.55)} size={50} color={RED} weight={900}>55 &lt; 60</Label>
      <Arc x1={X13(12)} x2={X13(10)} y={440 - CH_ / 2 - 6} h={92} color={RED} start={L(8, 0.1)} />
      <Arc x1={X13(12)} x2={X13(11)} y={440 - CH_ / 2 - 6} h={46} color={RED} start={L(8, 0.2)} />
      <Label x={X13(10) - 40} y={440 - CH_ / 2 - 200} start={L(8, 0.3)} size={50} color={RED} weight={900}>90 &lt; 95</Label>
      <Label x={X13(11) + 110} y={440 - CH_ / 2 - 150} start={L(8, 0.4)} size={50} color={RED} weight={900}>90 &lt; 105</Label>
    </>
  );
};

const SolSafe: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cells = row1((i) => {
    const n = i + 1;
    const red = n === 6 || n === 11 || n === 12 ? { red: PRE } : {};
    if (n === 5) return { safe: L(0, 0.55), glow: [L(0, 0.05), L(0, 0.55)] as [number, number] };
    if (n === 7) return { glow: [L(0, 0.25), L(1, 0.0)] as [number, number] };
    if (n === 10) return { safe: L(1, 0.5), glow: [L(1, 0.05), L(1, 0.5)] as [number, number] };
    if (n === 13) return { glow: [L(1, 0.2), L(2, 0)] as [number, number] };
    return red;
  });
  return (
    <>
      <Heading>Cheapest price (¢) for exactly n</Heading>
      <Legend />
      <Strip cx={960} y={440} step={STEP} unit={U1} cells={cells} />
      <Label x={X13(4)} y={225} start={L(0, 0.3)} size={52} color={OK} weight={900}>50 &lt; 55</Label>
      <Label x={X13(9)} y={225} start={L(1, 0.25)} size={52} color={OK} weight={900}>85 &lt; 90</Label>
      <Label x={960} y={650} start={L(1, 0.7)} size={54} color={C.ink}>Only <span style={{ color: RED }}>6, 11, 12</span> are beaten.</Label>
    </>
  );
};

const SolRepeat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c1 = row1((i) => ((i === 5 || i === 10 || i === 11) ? { red: PRE } : {}));
  const c2 = row2((i) => {
    const t = i === 0 ? L(0, 0.05) : L(2, 0.3 + i * 0.045);
    const red = i === 5 || i === 10 || i === 11 ? { red: L(3, 0.55 + (i === 5 ? 0 : i === 10 ? 0.12 : 0.24)) } : {};
    return { t: i === 0 ? t : L(2, 0.05 + i * 0.01), tp: t, tb: t, ...red };
  });
  const Y1 = 330, Y2 = 600;
  return (
    <>
      <Strip cx={960} y={Y1} step={STEP} unit={U1} cells={c1} />
      <Strip cx={960} y={Y2} step={STEP} unit={U2} cells={c2} />
      {f >= L(2, 0.05) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, L(2, 0.05), 12) }}>
          <line x1={1768} y1={Y1 - 20} x2={1768} y2={Y2 - 60} stroke={G} strokeWidth={10} strokeLinecap="round" />
          <polygon points={`1768,${Y2 - 20} 1742,${Y2 - 62} 1794,${Y2 - 62}`} fill={G} />
        </svg>
      )}
      <Label x={1852} y={Y1 + 90} start={L(2, 0.05)} size={58} color={G} weight={900}>+90</Label>
      <Label x={193} y={Y2 + 120} start={L(1, 0.25)} size={50} center={false} color={C.muted}>
        <span style={{ position: 'relative' }}>7 + 7 = 110¢<span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 7, background: RED, borderRadius: 4, opacity: ease(f, L(1, 0.5), 10) }} /></span>
        <span style={{ color: RED, marginLeft: 14, opacity: ease(f, L(1, 0.5), 10) }}>✗</span>
      </Label>
      <Label x={193} y={Y2 + 120} start={L(0, 0.4)} end={L(1, 0.2)} size={46} center={false} color={G}>13-pack + 1 single = 100¢</Label>
      <Label x={960} y={Y1 - 125} start={PRE} size={40} color={C.muted}>n = 1 to 13</Label>
      <Label x={960} y={Y2 - 125} start={L(0, 0.05)} size={40} color={C.muted}>n = 14 to 26</Label>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chimeAt = L(4, 0.96);
  const lit = (n: number, list: number[], a: number, b: number): number | undefined => {
    const k = list.indexOf(n);
    return k < 0 ? undefined : L(a, b + k * 0.12);
  };
  const style = (n: number, ff: number): CellStyle | undefined => {
    const s6 = lit(n, col6, 2, 0.3), s11 = lit(n, col11, 3, 0.5), s12 = lit(n, col12, 3, 0.58);
    const s = [s6, s11, s12].find((v) => v !== undefined);
    if (s !== undefined && ff >= s) return { ...LIT, sc: 1 + 0.12 * Math.max(0, Math.sin(Math.min(1, (ff - s) / 12) * Math.PI)) };
    return undefined;
  };
  return (
    <>
      <Chips cx={960} y={104} starts={PRESENT} green={chimeAt} size={48} />
      <Bands cols={[6, 11, 12]} start={L(1, 0.55)} />
      <Grid N={60} cols={13} cx={GX} top={GTOP} px={GPX} py={GPY} cw={GCW} ch={GCH} appear={L(0, 0.05)} spread={60} style={style} ghosts={[{ n: 63, at: L(3, 0.08) }, { n: 64, at: L(3, 0.2) }]} />
      <Label x={gx(13)} y={gy(4) - 22} start={L(3, 0.3)} size={40} color={RED} weight={900}>&gt; 60</Label>
      <Label x={gx(6)} y={gy(4) + 46} start={L(2, 0.85)} size={64} color={RED} weight={900}>5</Label>
      <Label x={gx(11)} y={gy(4) + 46} start={L(3, 0.7)} size={64} color={RED} weight={900}>4</Label>
      <Label x={gx(12)} y={gy(4) + 46} start={L(3, 0.85)} size={64} color={RED} weight={900}>4</Label>
      <Eq x={960} y={gy(4) + 120} parts={[[T`5`, L(4, 0.1)], [T`+\,4`, L(4, 0.22)], [T`+\,4`, L(4, 0.34)], [T`=\,13`, L(4, 0.45)]]} size={76} color={C.ink} />
      <Chime start={chimeAt} />
      <Confetti x={960} y={380} start={chimeAt} seed={7} />
    </>
  );
};

// ---- Solution 2 ----
type Swap = { cap: string; l: React.ReactNode; lp: string; rcap: string; r: React.ReactNode; rp: string };
const SwapRow: React.FC<{ y: number; lt: number; rt: number; sp: Swap }> = ({ y, lt, rt, sp }) => {
  const f = useCurrentFrame();
  const card = (x: number, start: number, color: string, cap: string, bundle: React.ReactNode, p: string, mark: string, mt: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 780, height: 160, boxSizing: 'border-box', borderRadius: 26, background: '#fff', border: `6px solid ${color}`, boxShadow: '0 8px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', padding: '0 24px', gap: 18, ...fadeUp(f, start, 12), opacity: ease(f, start, 12) }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', marginBottom: 6 }}>{cap}</div>
        <div style={{ display: 'flex', gap: 14, alignItems: 'flex-end' }}>{bundle}</div>
      </div>
      <div style={{ fontSize: 78, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{p}</div>
      <div style={{ fontSize: 66, fontWeight: 900, color, width: 60, transform: `scale(${pop(f, mt)})` }}>{f >= mt ? mark : ''}</div>
    </div>
  );
  return (
    <>
      {card(110, lt, RED, sp.cap, sp.l, sp.lp, '✗', rt + 30)}
      {f >= rt - 4 && <div style={{ position: 'absolute', left: 890, top: y + 30, width: 140, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.ink, opacity: ease(f, rt - 4, 10) }}>→</div>}
      {card(1030, rt, OK, sp.rcap, sp.r, sp.rp, '✓', rt + 30)}
    </>
  );
};
const B7 = <Bundle n={7} color={V} pw={14} h={90} />;
const B13 = <Bundle n={13} color={G} pw={12} h={90} />;
const S1 = (n: number) => <Bundle n={n} color={GREY} pw={18} h={90} strap={false} />;

const Swaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const rule = ease(f, L(5, 0.35), 14);
  return (
    <>
      <Label x={960} y={116} start={L(0, 0.1)} size={50} color={C.muted}>A swap buys the same pencils for less.</Label>
      <SwapRow y={190} lt={L(1, 0.02)} rt={L(1, 0.5)} sp={{ cap: '13 singles', l: S1(13), lp: '130¢', rcap: 'one 13-pack', r: B13, rp: '90¢' }} />
      <SwapRow y={372} lt={L(2, 0.02)} rt={L(3, 0.02)} sp={{ cap: 'two 7-packs: 14 pencils', l: <>{B7}{B7}</>, lp: '110¢', rcap: '13-pack + 1 single: 14', r: <>{B13}{S1(1)}</>, rp: '100¢' }} />
      <SwapRow y={554} lt={L(4, 0.02)} rt={L(4, 0.55)} sp={{ cap: '7-pack + 6 singles: 13', l: <>{B7}{S1(6)}</>, lp: '115¢', rcap: 'one 13-pack: 13', r: B13, rp: '90¢' }} />
      {f >= L(5, 0.35) && (
        <div style={{ position: 'absolute', left: 150, top: 736, width: 1620, height: 100, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${V}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: rule, transform: `scale(${0.96 + 0.04 * rule})` }}>
          <span style={{ color: V }}>≤ one 7-pack</span>
          <span style={{ margin: '0 22px', color: C.muted }}>;</span>
          <span style={{ color: G }}>&lt; 13 pencils outside the 13-packs</span>
        </div>
      )}
    </>
  );
};

const Leftover: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const Y = 478;
  const cells = row1((i) => {
    const n = i + 1;
    const red = n === 6 ? { red: L(1, 0.2) } : n === 11 ? { red: L(1, 0.5) } : n === 12 ? { red: L(1, 0.62) } : {};
    const grn = n !== 6 && n < 11 ? { green: L(2, 0.2 + (n > 6 ? n - 2 : n - 1) * 0.05) } : {};
    return { ...red, ...grn };
  });
  const top = Y - CH_ / 2 - 6;
  return (
    <>
      <Eq x={960} y={118} parts={[[T`n = 13q + r \qquad`, L(0, 0.15)], [T`\text{price} = 90q + \text{price}(r)`, L(0, 0.5)]]} size={56} />
      <Strip cx={960} y={Y} step={STEP} unit={U1} cells={cells} />
      <Arc x1={X13(5)} x2={X13(6)} y={top} h={46} color={RED} start={L(1, 0.25)} />
      <Label x={(X13(5) + X13(6)) / 2} y={top - 150} start={L(1, 0.3)} size={46} color={RED} weight={900}>loses to 7</Label>
      <Arc x1={X13(10)} x2={X13(12)} y={top} h={92} color={RED} start={L(1, 0.55)} />
      <Arc x1={X13(11)} x2={X13(12)} y={top} h={46} color={RED} start={L(1, 0.65)} />
      <Label x={X13(11)} y={top - 190} start={L(1, 0.75)} size={46} color={RED} weight={900}>one more 13-pack</Label>
      <Label x={X13(2)} y={Y + 108} start={L(2, 0.3)} size={50} color={OK} weight={900}>the others: ≤ 85¢</Label>
      <Eq x={960} y={628} parts={[[T`\underset{r=6}{5}`, L(3, 0.4)], [T`+\,\underset{r=11}{4}`, L(3, 0.58)], [T`+\,\underset{r=12}{4}`, L(3, 0.72)], [T`=\,13`, L(3, 0.88)]]} size={58} />
      <Pill x={960} y={770} start={L(4, 0.35)} color={V} size={46}>1 to 1000? No giant table needed.</Pill>
    </>
  );
};

// ---- Traps ----
const TrapCard: React.FC<{ start: number; end?: number; letter: string; value: string; why: string }> = ({ start, end = INF, letter, value, why }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 960 - 700, top: 104, width: 1400, height: 90, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <span style={{ background: RED, color: '#fff', borderRadius: 14, padding: '0 20px' }}>{letter}  {value}</span>
      <span style={{ color: C.ink, fontWeight: 800 }}>{why}</span>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const flash = (a: number) => Math.max(0, Math.sin(Math.min(1, (f - a) / 36) * Math.PI * 3)) * (f >= a ? 1 : 0);
  const style = (n: number, ff: number): CellStyle | undefined => {
    const c = colOf(n);
    const bad = c === 6 || c === 11 || c === 12;
    if (!bad) return undefined;
    // A (lines 0-1): column 6 lit, 11 and 12 grey, then flash on line 1
    if (ff < L(2)) {
      if (c === 6) return LIT;
      if (ff >= L(1, 0.1)) {
        const fl = flash(L(1, 0.1));
        return { bg: fl > 0.5 ? '#fff3d6' : '#fff', bd: AMB, col: AMB };
      }
      return { op: 0.4 };
    }
    // B (line 2): 11 and 12 lit, 6 grey
    if (ff < L(3)) return c === 6 ? { op: 0.35 } : LIT;
    // C (line 3): rows 1-4 only, 58 missed
    if (ff < L(4)) {
      if (n === 58) return { bg: flash(L(3, 0.45)) > 0.5 ? '#fff3d6' : '#fff', bd: AMB, col: AMB };
      return n <= 52 ? LIT : { op: 0.5 };
    }
    // E (lines 4-5): every column gets 5
    return LIT;
  };
  return (
    <>
      <TrapCard start={L(0)} end={L(2)} letter="A" value="5" why="only 7 beats 6" />
      <TrapCard start={L(2)} end={L(3)} letter="B" value="8" why="forgot that 7 beats 6" />
      <TrapCard start={L(3)} end={L(4)} letter="C" value="12" why="stopped at 52" />
      <TrapCard start={L(4)} letter="E" value="15" why="5 in every column" />
      <Bands cols={[6, 11, 12]} start={PRE} />
      <Grid N={60} cols={13} cx={GX} top={GTOP + 10} px={GPX} py={GPY} cw={GCW} ch={GCH} appear={PRE} style={style} ghosts={[{ n: 63, at: L(4, 0.5), strike: L(5, 0.45) }, { n: 64, at: L(4, 0.55), strike: L(5, 0.5) }]} />
      <Label x={gx(13)} y={gy(4) - 12} start={L(5, 0.5)} size={40} color={RED} weight={900}>&gt; 60</Label>
      <Eq x={960} y={gy(4) + 110} parts={[[T`\textcolor{#ef4343}{5}`, L(0, 0.3)]]} end={L(2)} size={80} />
      <Eq x={960} y={gy(4) + 110} parts={[[T`\textcolor{#ef4343}{4+4=8}`, L(2, 0.5)]]} end={L(3)} size={80} />
      <Eq x={960} y={gy(4) + 110} parts={[[T`\textcolor{#ef4343}{3\times4=12}`, L(3, 0.6)]]} end={L(4)} size={80} />
      <Eq x={960} y={gy(4) + 110} parts={[[T`\textcolor{#ef4343}{5+5+5=15}`, L(4, 0.5)]]} size={80} />
      <Label x={gx(6)} y={gy(4) + 50} start={L(3, 0.45)} end={L(4)} size={44} color={AMB} weight={900}>58 missed!</Label>
    </>
  );
};

// ---- Variant ----
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tag cx={460} y={130} start={L(0, 0.25)} spec={TAGS_VAR[0]} />
      <Tag cx={960} y={130} start={L(0, 0.5)} spec={TAGS_VAR[1]} />
      <Tag cx={1460} y={130} start={L(0, 0.75)} spec={TAGS_VAR[2]} />
      <div style={{ position: 'absolute', left: 210, top: 410, width: 1500, height: 220, boxSizing: 'border-box', background: '#fff', borderRadius: 30, border: `5px solid ${C.line}`, boxShadow: '0 8px 24px rgba(30,40,80,0.08)', opacity: ease(useCurrentFrame(), L(1), 12) }} />
      <QRow y={430} start={L(1, 0.05)}><Tex tex={T`\text{For how many } n,\; 1 \le n \le 45,`} size={54} /></QRow>
      <QRow y={525} start={L(1, 0.45)}><Tex tex={T`\text{can you get more than } n \text{ pencils for less money?}`} size={52} /></QRow>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const chimeAt = L(5, 0.4);
  const stripOut = 1 - ease(f, L(3, 0.0), 10);
  const Y = 420, VS = 134, n = 11;
  const cells: CellSpec[] = range(10).map((r) => ({
    label: String(r), price: String(VT[r]), segs: segsV(r), t: L(0, 0.05 + r * 0.05), tb: L(0, 0.05 + r * 0.05),
    ...(r === 5 ? { red: L(1, 0.55) } : r === 9 ? { red: L(2, 0.55) } : {}),
  }));
  cells.push({ label: 'pack', price: '70', segs: [[10, G]], t: L(0, 0.6), tb: L(0, 0.6), dim: 1 });
  const x = (i: number) => xs(960, VS, n, i);
  const top = Y - CH_ / 2 - 6;
  const style = (k: number, ff: number): CellStyle | undefined => {
    const c = ((k - 1) % 10) + 1;
    const s5 = c === 5 ? L(3, 0.35 + ((k - 5) / 10) * 0.1) : undefined;
    const s9 = c === 9 ? L(4, 0.3 + ((k - 9) / 10) * 0.1) : undefined;
    const s = s5 ?? s9;
    if (s !== undefined && ff >= s) {
      const pulse = k === 45 ? 1 + 0.2 * Math.max(0, Math.sin(Math.min(1, Math.max(0, ff - L(5, 0.55)) / 24) * Math.PI)) : 1;
      return { ...LIT, sc: pulse * (1 + 0.1 * Math.max(0, Math.sin(Math.min(1, (ff - s) / 12) * Math.PI))) };
    }
    return undefined;
  };
  const VGX = 960, VPX = 134, VTOP = 200;
  const vx = (c: number) => VGX + (c - 5.5) * VPX;
  const vy = (row: number) => VTOP + row * GPY;
  return (
    <>
      <div style={{ opacity: stripOut }}>
        <Strip cx={960} y={Y} step={VS} unit={11} cells={cells} w={118} />
        <Arc x1={x(5)} x2={x(6)} y={top} h={46} color={RED} start={L(1, 0.25)} />
        <Label x={(x(5) + x(6)) / 2} y={top - 150} start={L(1, 0.3)} size={50} color={RED} weight={900}>50 &gt; 45</Label>
        <Arc x1={x(9)} x2={x(10)} y={top} h={46} color={RED} start={L(2, 0.25)} />
        <Label x={(x(9) + x(10)) / 2 + 20} y={top - 150} start={L(2, 0.3)} size={50} color={RED} weight={900}>75 &gt; 70</Label>
        <Label x={x(0) - 30} y={Y + 108} start={L(0, 0.7)} size={42} color={C.muted} center={false}>leftover r pencils</Label>
        <Label x={960} y={146} start={L(0, 0.02)} size={44} color={C.muted}>price (¢) of r pencils: 6-pack 45¢, 10-pack 70¢</Label>
      </div>
      {f >= L(3, 0.0) && (
        <>
          <Grid N={45} cols={10} cx={VGX} top={VTOP} px={VPX} py={GPY} cw={104} ch={GCH} appear={L(3, 0.0)} spread={30} style={style} ghosts={[{ n: 49, at: L(4, 0.55) }]} />
          <Label x={vx(5)} y={vy(4) + 46} start={L(3, 0.8)} size={64} color={RED} weight={900}>5</Label>
          <Label x={vx(9)} y={vy(4) + 46} start={L(4, 0.8)} size={64} color={RED} weight={900}>4</Label>
          <Label x={vx(10)} y={vy(4) - 8} start={L(4, 0.6)} size={40} color={RED} weight={900} center={false}>&gt; 45</Label>
          <Eq x={960} y={vy(4) + 116} parts={[[T`5`, L(5, 0.15)], [T`+\,4`, L(5, 0.3)], [T`=\,9`, L(5, 0.33)]]} size={76} />
        </>
      )}
      <Chime start={chimeAt} />
      <Confetti x={960} y={420} start={chimeAt} seed={11} />
    </>
  );
};

const RecapCard: React.FC<{ y: number; start: number; n: number; color: string; children: React.ReactNode }> = ({ y, start, n, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 200, top: y, width: 1520, height: 150, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `6px solid ${color}`, display: 'flex', alignItems: 'center', gap: 32, padding: '0 36px', boxShadow: '0 8px 24px rgba(30,40,80,0.10)', ...fadeUp(f, start, 14) }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: color, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{n}</div>
      <div style={{ fontSize: 54, fontWeight: 800, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <RecapCard y={130} start={L(0, 0.05)} n={1} color={G}>Find the <span style={{ color: G }}>best deal</span> first.</RecapCard>
      <RecapCard y={290} start={L(0, 0.5)} n={2} color={V}>Study only the <span style={{ color: V }}>leftover</span>.</RecapCard>
      <RecapCard y={450} start={L(1, 0.05)} n={3} color={OK}>Bigger amount cheaper? <span style={{ color: OK }}>It counts.</span></RecapCard>
      <RecapCard y={610} start={L(1, 0.6)} n={4} color={AMB}>Count to the end of the range.</RecapCard>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': SolTable,
  'sol1-safe': SolSafe,
  'sol1-repeat': SolRepeat,
  'sol1-count': Count,
  'sol2-swaps': Swaps,
  'sol2-leftover': Leftover,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two baskets, 6 pencils 60¢ vs 7 pencils 55¢. No 13, no choices.
const ThumbBasket: React.FC<{ n: number; color: string; label: string; price: string; pc: string }> = ({ n, color, label, price, pc }) => (
  <div style={{ width: 600, height: 290, boxSizing: 'border-box', background: '#fff', borderRadius: 32, border: `8px solid ${color}`, boxShadow: '0 10px 30px rgba(30,40,80,0.14)', display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px' }}>
    <Bundle n={n} color={color} pw={n === 6 ? 30 : 27} h={190} strap={n === 7} />
    <div style={{ whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, lineHeight: 1.1 }}>{label}</div>
      <div style={{ fontSize: 112, fontWeight: 900, color: pc, lineHeight: 1.05 }}>{price}</div>
    </div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Buy <span style={{ color: G }}>MORE,</span></span>, <span key="b">Pay <span style={{ color: RED }}>Less?</span></span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 26, alignItems: 'center' }}>
      <ThumbBasket n={6} color={GREY} label="6 pencils" price="60¢" pc={C.ink} />
      <ThumbBasket n={7} color={V} label="7 pencils" price="55¢" pc={OK} />
    </div>
  </ThumbFrame>
);

export type { Scene };
