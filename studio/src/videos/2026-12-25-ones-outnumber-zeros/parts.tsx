import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ones-outnumber-zeros';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GRN = '#0cc281'; // digit 1
export const PUR = '#7b61ff'; // digit 0
export const RD = C.red;
export const GREY = '#b9bfcc';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

// ---------------------------------------------------------------- fade boxes
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>;
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}><Tex tex={tex} size={size} color={color} /></Ab>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>;
};
/** Green tick or red cross badge. */
export const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; size?: number }> = ({ x, y, start, end, ok, size = 56 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const col = ok ? C.green : RD;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      <circle cx={27} cy={27} r={27} fill={col} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------------------------------------------------------------- digit tiles
export type Mode = 'plain' | 'free' | 'lock' | 'red' | 'dim';
const digitColor = (d: string) => (d === '1' ? GRN : d === '0' ? PUR : GREY);
const Lock: React.FC = () => (
  <svg width={38} height={44} viewBox="0 0 38 44" style={{ position: 'absolute', right: -12, top: -18 }}>
    <path d="M9 20 V13 a10 10 0 0 1 20 0 V20" stroke="#7a8190" strokeWidth={5} fill="none" strokeLinecap="round" />
    <rect x={3} y={19} width={32} height={22} rx={6} fill="#7a8190" />
  </svg>
);
/** One digit tile. `d2`+`flip` turns it over to d2 at frame `flip` (and back at `back`). */
export const T: React.FC<{ x: number; y: number; d: string; start: number; end?: number; s?: number; mode?: Mode; fs?: number; d2?: string; flip?: number; back?: number; glow?: number }> = ({ x, y, d, start, end, s = 110, mode = 'plain', fs, d2, flip, back, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  let show = d;
  let sx = 1;
  const turn = (t: number, from: string, to: string) => {
    const p = f - t;
    if (p >= 0 && p < 6) { show = from; sx = 1 - p / 6; } else if (p >= 6 && p < 12) { show = to; sx = (p - 6) / 6; } else if (p >= 12) show = to;
  };
  if (flip !== undefined && d2 !== undefined) turn(flip, d, d2);
  if (back !== undefined && d2 !== undefined) turn(back, d2, d);
  const col = mode === 'red' ? RD : digitColor(show);
  const border = mode === 'free' ? `5px dashed ${GREY}` : mode === 'red' ? `5px solid ${RD}` : `5px solid ${digitColor(show)}`;
  const g = glow === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - glow) / 26)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', background: '#fff', border, borderRadius: s * 0.2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? s * 0.62, fontWeight: 900, color: col, opacity: o * (mode === 'dim' ? 0.4 : 1), transform: `scaleX(${sx}) translateY(${(1 - o) * 10}px)`, boxShadow: g > 0 ? `0 0 0 ${10 * g}px rgba(12,194,129,0.35)` : '0 3px 10px rgba(30,40,80,0.07)' }}>
      {show}
      {mode === 'lock' && <Lock />}
    </div>
  );
};
/** A row of tiles. `modes(i)`: how tile i looks; `starts(i)`: when it appears (default `start`). */
export const TR: React.FC<{ x: number; y: number; ds: string; start: number; end?: number; pitch?: number; s?: number; modes?: (i: number) => Mode; starts?: (i: number) => number; fs?: number }> = ({ x, y, ds, start, end, pitch = 130, s = 110, modes, starts, fs }) => (
  <>
    {range(ds.length).map((i) => (
      <T key={i} x={x + i * pitch} y={y} d={ds[i]} start={starts ? starts(i) : start} end={end} s={s} mode={modes ? modes(i) : 'plain'} fs={fs} />
    ))}
  </>
);
/** First tile locked, the others dashed free places. */
export const lockFree = (i: number): Mode => (i === 0 ? 'lock' : 'free');

/** Example row: tiles, "= value", optional tick/cross. */
export const Ex: React.FC<{ x: number; y: number; ds: string; start: number; end?: number; val?: string; res?: 'ok' | 'no'; tag?: string; modes?: (i: number) => Mode }> = ({ x, y, ds, start, end, val, res, tag, modes }) => {
  const n = ds.length;
  const lx = x + n * 112 + 4;
  return (
    <>
      <TR x={x} y={y} ds={ds} pitch={112} s={100} start={start} end={end} modes={modes} />
      {val && <Lbl x={lx} y={y + 22} start={start} end={end} size={52}>{val}</Lbl>}
      {res && <Mk x={lx + (val ? (val.length > 3 ? 140 : 112) : 6)} y={y + 22} start={start + 6} end={end} ok={res === 'ok'} />}
      {tag && <Lbl x={x} y={y + 108} start={start + 6} end={end} size={40} color={C.muted}>{tag}</Lbl>}
    </>
  );
};
/** "1s: a  0s: b" with a tick, tie or cross. */
export const Tally: React.FC<{ x: number; y: number; start: number; end?: number; a: number; b: number; res?: 'ok' | 'tie' | 'no'; pre?: string; size?: number }> = ({ x, y, start, end, a, b, res, pre, size = 48 }) => (
  <>
    <Lbl x={x} y={y} start={start} end={end} size={size}>{pre && <span style={{ color: C.muted, fontWeight: 700 }}>{pre} </span>}<span style={{ color: GRN }}>1s: {a}</span>{'   '}<span style={{ color: PUR }}>0s: {b}</span></Lbl>
    {res && <Mk x={x + (pre ? pre.length * 22 : 0) + 265} y={y - 2} start={start + 8} end={end} ok={res === 'ok'} />}
    {res === 'tie' && <Lbl x={x + (pre ? pre.length * 22 : 0) + 335} y={y + 4} start={start + 8} end={end} size={42} color={C.muted}>tie</Lbl>}
  </>
);

// ---------------------------------------------------------------- balance scale (ang > 0: the left side, the 1s, goes down)
export const Scale: React.FC<{ cx: number; cy: number; ang: number; nl: number; nr: number; sc?: number; R?: number; ts?: number; drop?: number; pw?: number }> = ({ cx, cy, ang, nl, nr, sc = 1, R = 360, ts = 72, drop = 330, pw = 250 }) => {
  const th = (ang * Math.PI) / 180;
  const l = { x: -R * Math.cos(th), y: R * Math.sin(th) };
  const r = { x: R * Math.cos(th), y: -R * Math.sin(th) };
  const pan = (e: { x: number; y: number }, n: number, d: string) => {
    const py = e.y + drop;
    return (
      <g>
        <line x1={e.x} y1={e.y} x2={e.x - pw / 2} y2={py} stroke="#9aa1b1" strokeWidth={5} />
        <line x1={e.x} y1={e.y} x2={e.x + pw / 2} y2={py} stroke="#9aa1b1" strokeWidth={5} />
        <rect x={e.x - pw / 2} y={py} width={pw} height={18} rx={9} fill="#7a8190" />
        {range(n).map((i) => (
          <g key={i}>
            <rect x={e.x - ts / 2} y={py - ts * (i + 1) - 2} width={ts} height={ts} rx={ts * 0.2} fill="#fff" stroke={digitColor(d)} strokeWidth={5} />
            <text x={e.x} y={py - ts * (i + 0.5) - 2} fontSize={ts * 0.62} fontWeight={900} fill={digitColor(d)} textAnchor="middle" dominantBaseline="central">{d}</text>
          </g>
        ))}
      </g>
    );
  };
  return (
    <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
      <rect x={-90} y={drop + 60} width={180} height={22} rx={11} fill="#7a8190" />
      <line x1={0} y1={0} x2={0} y2={drop + 60} stroke="#7a8190" strokeWidth={14} strokeLinecap="round" />
      <line x1={l.x} y1={l.y} x2={r.x} y2={r.y} stroke="#4a5163" strokeWidth={16} strokeLinecap="round" />
      <circle cx={0} cy={0} r={20} fill="#4a5163" />
      {pan(l, nl, '1')}
      {pan(r, nr, '0')}
    </g>
  );
};

// ---------------------------------------------------------------- choices
export const CH = ['93', '128', '141', '142', '163'];
export const Ch: React.FC<{ x: number; y: number; hi?: Record<number, { t: number; ok: boolean }>; start?: (i: number) => number }> = ({ x, y, hi = {}, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const h = hi[i];
        const p = h ? ease(f, h.t, 10) : 0;
        const col = h?.ok ? C.green : RD;
        const o = ease(f, start ? start(i) : ON, 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px)`, background: p > 0 ? (h.ok ? 'rgba(33,196,93,0.16)' : 'rgba(239,67,67,0.12)') : C.card, border: `5px solid ${p > 0 ? col : 'transparent'}`, borderRadius: 18, padding: '7px 26px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- length table
const ZMAX = (k: number) => Math.ceil(k / 2) - 1;
const binom = (n: number, r: number): number => (r === 0 || r === n ? 1 : binom(n - 1, r - 1) + binom(n - 1, r));
export const WAYS = range(8).map((i) => range(ZMAX(i + 1) + 1).reduce((s, z) => s + binom(i, z), 0));
export type TT = { frame: number; row: (k: number) => number; cell: (k: number, z: number) => number; way: (k: number) => number; hl?: (k: number) => number };
/** Rows 1..upto are already complete (visible from frame 0); the rest appear at the given frames. */
export const mkT = (upto: number, c: { frame?: number; row?: Record<number, number>; cell?: Record<string, number>; way?: Record<number, number>; hl?: (k: number) => number } = {}): TT => ({
  frame: c.frame ?? ON,
  row: (k) => (k <= upto ? ON : c.row?.[k] ?? NEVER),
  cell: (k, z) => (k <= upto ? ON : c.cell?.[`${k},${z}`] ?? NEVER),
  way: (k) => (k <= upto ? ON : c.way?.[k] ?? NEVER),
  hl: c.hl,
});
const CXS = [1195, 1325, 1455, 1585];
const WX = 1760;
const RY = (k: number) => 168 + (k - 1) * 80;
export const Table: React.FC<{ t: TT }> = ({ t }) => (
  <>
    <Card x={1010} y={92} w={860} h={730} start={t.frame} style={{ padding: 0 }} />
    {['0 zeros', '1 zero', '2 zeros', '3 zeros'].map((h, i) => <Lbl key={h} x={CXS[i]} y={112} start={t.frame} align="center" size={32} color={C.muted}>{h}</Lbl>)}
    <Lbl x={1080} y={112} start={t.frame} align="center" size={32} color={C.muted}>digits</Lbl>
    <Lbl x={WX} y={112} start={t.frame} align="center" size={32} color={C.muted}>ways</Lbl>
    {range(8).map((i) => {
      const k = i + 1;
      return (
        <div key={k}>
          <Lbl x={1080} y={RY(k)} start={t.row(k)} align="center" size={46} color={C.muted}>{k}</Lbl>
          {range(4).map((z) =>
            z <= ZMAX(k) ? (
              <Lbl key={z} x={CXS[z]} y={RY(k)} start={t.cell(k, z)} align="center" size={50}>{binom(k - 1, z)}</Lbl>
            ) : (
              <Lbl key={z} x={CXS[z]} y={RY(k)} start={t.row(k)} align="center" size={46} color={GREY}>–</Lbl>
            ),
          )}
          {t.hl && <Card x={WX - 60} y={RY(k) - 8} w={120} h={70} start={t.hl(k)} bg="rgba(12,194,129,0.22)" style={{ padding: 0, borderRadius: 18, boxShadow: 'none' }} />}
          <Lbl x={WX} y={RY(k)} start={t.way(k)} align="center" size={52} color={C.green} weight={900}>{WAYS[i]}</Lbl>
        </div>
      );
    })}
  </>
);

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={Math.max(0, at)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
