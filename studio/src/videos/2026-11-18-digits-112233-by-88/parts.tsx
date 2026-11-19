import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-digits-112233-by-88';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GRN = '#0cc281';
export const VIO = '#7b61ff';
export const AMB = '#f59f0a';
export const BLU = '#3c83f6';
export const ORG = '#ff8a3d'; // odd places
export const EVN = '#3c83f6'; // even places
export const GREY = '#9aa3ad';
export const ERR = C.red;
export const OK = C.green;

// digit tile colours: 1 white / grey outline, 2 purple, 3 green, 5 amber
const FILL: Record<number, string> = { 1: '#ffffff', 2: VIO, 3: GRN, 5: AMB };
const EDGE: Record<number, string> = { 1: '#b9c0cc', 2: '#5b43e0', 3: '#07a06a', 5: '#d98300' };
const TXT: Record<number, string> = { 1: C.ink, 2: '#fff', 3: '#fff', 5: '#fff' };
// "pretend different" colours (no red: red means trap)
export const PRETEND = ['#3c83f6', '#ff8a3d', '#7b61ff', '#e0529c', '#0cc281', '#f59f0a'];

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Absolutely placed fading box; (x, y) is its centre with `c`, else its left-middle. */
export const Fx: React.FC<{ x: number; y: number; c?: boolean; start?: number; end?: number; dy?: number; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, start = -99, end, dy = 14, gap = 22, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translate(-50%,-50%)' : 'translateY(-50%)'} translateY(${(1 - o) * dy}px)`, ...style }}>{children}</div>
  );
};

export const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={tex} size={size} color={color} />;
export const W: React.FC<{ size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ size = 44, color = C.ink, weight = 800, children }) => (
  <span style={{ fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap' }}>{children}</span>
);

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; pad?: string; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, c, pad = '6px 28px', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: pad, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Red line struck over a box of known width. */
export const StrikeLine: React.FC<{ x: number; y: number; w: number; at: number; color?: string }> = ({ x, y, w, at, color = ERR }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y - 3, width: w * p, height: 7, background: color, borderRadius: 4, opacity: 0.92 }} />;
};

// ---------- digit tiles ----------
export const TILE = 118;

/** A digit tile centred on (cx, cy). `pretend` puts a per-tile colour (and subscript) on top, from `pre`, until `merge`. */
export const Tile: React.FC<{
  d: number; cx: number; cy: number; size?: number; start?: number; end?: number; o?: number; scale?: number; glow?: string; dim?: boolean;
  pretend?: number; sub?: string; pre?: number; merge?: number; ghost?: boolean; rot?: number;
}> = ({ d, cx, cy, size = TILE, start, end, o = 1, scale = 1, glow, dim, pretend, sub, pre, merge, ghost, rot = 0 }) => {
  const f = useCurrentFrame();
  const a = (start === undefined ? 1 : ease(f, start, 10)) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * o;
  if (a < 0.002) return null;
  const pq = pretend === undefined ? 0 : (pre === undefined ? 1 : ease(f, pre, 12)) * (merge === undefined ? 1 : 1 - ease(f, merge, 14));
  const box = (fill: string, edge: string, txt: string, op: number, withSub: boolean) => (
    <div style={{ position: 'absolute', inset: 0, opacity: op, borderRadius: size * 0.2, background: fill, border: `${Math.max(4, size * 0.04)}px solid ${edge}`, boxSizing: 'border-box', color: txt, fontSize: size * 0.72, fontWeight: 900, textAlign: 'center', lineHeight: `${size - 8}px` }}>
      {d}
      {withSub && sub && <span style={{ fontSize: size * 0.32, fontWeight: 800, position: 'relative', top: size * 0.12 }}>{sub}</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, transform: `scale(${scale}) rotate(${rot}deg)`, opacity: a * (dim ? 0.4 : 1), borderRadius: size * 0.2, boxShadow: glow ? `0 0 0 8px ${glow}, 0 6px 18px rgba(30,40,80,0.12)` : '0 5px 14px rgba(30,40,80,0.12)', outline: ghost ? `4px dashed ${GREY}` : undefined }}>
      {box(FILL[d], EDGE[d], TXT[d], 1, false)}
      {pretend !== undefined && pq > 0.002 && box(PRETEND[pretend], PRETEND[pretend], '#fff', pq, true)}
    </div>
  );
};

/** Piece of a row that keeps its space while hidden. */
export const Pc: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * 10}px)`, whiteSpace: 'nowrap' }}>{children}</span>;
};

/** Tex pieces of an equation, each fading in at its own frame. */
export const Eq: React.FC<{ parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ parts, size = 56, color, end }) => (
  <>
    {parts.map(([tex, s], i) => (
      <Pc key={i} start={s} end={end}>
        <Tex tex={tex} size={size} color={color} />
      </Pc>
    ))}
  </>
);

/** A red bar growing across its children from `at`. */
export const Struck: React.FC<{ at: number; color?: string; children: React.ReactNode }> = ({ at, color = ERR, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 22 }}>
      {children}
      <span style={{ position: 'absolute', left: -14, right: -14, top: '50%', height: 8, marginTop: -4, background: color, borderRadius: 4, opacity: 0.9, transform: `scaleX(${p})`, transformOrigin: 'left' }} />
    </span>
  );
};

/** Shows the last entry whose `at` has passed (fades in). */
export const Seq: React.FC<{ items: { at: number; node: React.ReactNode }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  let cur: { at: number; node: React.ReactNode } | null = null;
  for (const it of items) if (f >= it.at) cur = it;
  if (!cur) return null;
  return <div style={{ opacity: ease(f, cur.at, 10) }}>{cur.node}</div>;
};

// ---------- the six place slots ----------
export const SX0 = 155; // centre of slot 0
export const SDX = 154;
export const slotX = (k: number) => SX0 + k * SDX;
export const SLOT_Y = 330;
export const SW = 130;

/** Six slots with ordinal labels; odd/even bands under them (shown from `bands`). */
export const Slots: React.FC<{ start?: number; bands?: number; end?: number; y?: number; labels?: boolean; bandLegend?: number }> = ({ start = -99, bands, end, y = SLOT_Y, labels = true, bandLegend }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const b = bands === undefined ? 0 : ease(f, bands, 14);
  const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th'];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {ORD.map((s, k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: slotX(k) - SW / 2, top: y - SW / 2, width: SW, height: SW, borderRadius: 26, border: `5px dashed ${C.line}`, background: 'rgba(255,255,255,0.55)', boxSizing: 'border-box' }} />
          <div style={{ position: 'absolute', left: slotX(k) - SW / 2, top: y + SW / 2 + 8, width: SW * b, height: 12, borderRadius: 6, background: k % 2 === 0 ? ORG : EVN, marginLeft: (SW - SW * b) / 2 }} />
          {labels && <div style={{ position: 'absolute', left: slotX(k) - 60, top: y + SW / 2 + 24, width: 120, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted }}>{s}</div>}
        </div>
      ))}
      {bandLegend !== undefined && (
        <div style={{ position: 'absolute', left: SX0 - SW / 2, top: y + SW / 2 + 74, display: 'flex', gap: 24, opacity: ease(f, bandLegend, 12) }}>
          <div style={{ background: ORG, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 38, fontWeight: 800 }}>odd places</div>
          <div style={{ background: EVN, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 38, fontWeight: 800 }}>even places</div>
        </div>
      )}
    </div>
  );
};

/** Position helper: a tile moving from (x0, y0) to (x1, y1) between frames a and b. */
export const mv = (f: number, a: number, b: number, x0: number, y0: number, x1: number, y1: number, arc = 0) => {
  const p = ease(f, a, Math.max(1, b - a));
  return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * arc };
};

/** Sum box (odd / even places) shown top-right. */
export const SumBox: React.FC<{ x: number; y: number; w?: number; h?: number; kind: 'odd' | 'even'; start: number; end?: number; lit?: number; children?: React.ReactNode }> = ({ x, y, w = 380, h = 200, kind, start, end, lit, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const col = kind === 'odd' ? ORG : EVN;
  const on = lit !== undefined && f >= lit;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `7px solid ${col}`, boxShadow: on ? `0 0 0 10px ${col}44` : '0 6px 22px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 10, textAlign: 'center', fontSize: 38, fontWeight: 800, color: col }}>{kind === 'odd' ? 'odd places' : 'even places'}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 66, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>{children}</div>
    </div>
  );
};

/** Curly brace under a span with a centred label. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; label?: React.ReactNode; start: number; end?: number; color?: string; size?: number; dy?: number }> = ({ x1, x2, y, label, start, end, color = VIO, size = 46, dy = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const m = (x1 + x2) / 2;
  const r = 16;
  const d = `M ${x1} ${y} q 0 ${r} ${r} ${r} H ${m - r} q ${r} 0 ${r} ${r} q 0 -${r} ${r} -${r} H ${x2 - r} q ${r} 0 ${r} -${r}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}>
        <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
      </svg>
      {label !== undefined && <div style={{ position: 'absolute', left: m, top: y + dy - size * 0.5, transform: 'translateX(-50%)', fontSize: size, fontWeight: 900, color, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>}
    </>
  );
};

/** Question prompt card (bank text). */
export const QCard: React.FC<{ markAt?: number; y?: number; start?: number; five?: boolean }> = ({ markAt = 1e9, y = 150, start = -99, five }) => {
  const f = useCurrentFrame();
  const p = ease(f, markAt, 18);
  return (
    <Card x={110} y={y} w={1700} start={start} style={{ padding: '22px 40px', textAlign: 'center', fontSize: 52, fontWeight: 600, lineHeight: 1.3 }}>
      A six-digit number uses the digits 1, 1, 2, 2, {five ? '5, 5' : '3, 3'}, each exactly twice. How many such numbers are{' '}
      <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>divisible by 88</span>?
    </Card>
  );
};

export const CHOICES = ['2', '4', '6', '8', '12'];
export const ChoiceRow: React.FC<{ cx: number; y: number; size?: number; start?: number; pulse?: number[]; lit?: number; litAt?: number }> = ({ cx, y, size = 56, start = -99, pulse = [], lit, litAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 24 }}>
      {CHOICES.map((v, i) => {
        const on = lit === i && f >= litAt;
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 22;
        return (
          <div key={i} style={{ ...fadeUp(f, start, 10) }}>
            <div style={{ background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : undefined, transform: `scale(${on || pl ? 1.08 : 1})`, whiteSpace: 'nowrap' }}>
              <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {v}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** A six-digit number card. */
export const NumCard: React.FC<{ x: number; y: number; n: string; start: number; end?: number; color?: string; fill?: string; size?: number; w?: number; dim?: boolean; extra?: React.ReactNode }> = ({ x, y, n, start, end, color = GRN, fill = '#e9f9f1', size = 64, w = 300, dim, extra }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: size * 1.55, boxSizing: 'border-box', borderRadius: 22, background: fill, border: `6px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: size, fontWeight: 900, letterSpacing: 3, color: C.ink, opacity: o * (dim ? 0.35 : 1), transform: `scale(${0.9 + 0.1 * o})`, whiteSpace: 'nowrap' }}>
      {n}
      {extra}
    </div>
  );
};

/** Three-digit ending card in the right-hand list. */
export const EndCard: React.FC<{ x: number; y: number; n: string; start: number; w?: number; size?: number; state?: 'ok' | 'bad' | 'none'; stateAt?: number; tex?: string; note?: string; dim?: number; dimTo?: number; undim?: number }> = ({ x, y, n, start, w = 400, size = 52, state = 'none', stateAt = 0, tex, note, dim, dimTo = 0.3, undim }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o < 0.002) return null;
  const s = state === 'none' ? 0 : ease(f, stateAt, 12);
  const col = state === 'ok' ? OK : state === 'bad' ? ERR : '#cfd5e3';
  const dm = (dim === undefined ? 1 : 1 - ease(f, dim, 12) * (1 - dimTo)) + (undim === undefined ? 0 : ease(f, undim, 12) * (1 - dimTo) * (dim === undefined ? 0 : 1));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `6px solid ${s > 0.3 ? col : '#cfd5e3'}`, display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px', opacity: o * dm, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: size, fontWeight: 900, color: C.ink, letterSpacing: 2 }}>{n}</span>
      {tex && <span style={{ opacity: s }}><Tex tex={tex} size={size * 0.85} /></span>}
      {note && <span style={{ fontSize: 38, fontWeight: 800, color: ERR, opacity: s }}>{note}</span>}
      {state !== 'none' && <div style={{ marginLeft: 'auto', opacity: s }}><MarkIcon ok={state === 'ok'} size={50} start={stateAt} /></div>}
    </div>
  );
};

export const popS = (f: number, start: number, fps = 30) => pop(f, start, fps);

/** A tile that waits at `from`, hops to `to` at `at`, and (optionally) hops to `to2` at `swapAt`. */
export const MT: React.FC<{ d: number; from: [number, number]; to: [number, number]; at: number; to2?: [number, number]; swapAt?: number; start?: number; end?: number; size?: number; arc?: number }> = ({ d, from, to, at, to2, swapAt, start, end, size = TILE, arc = 110 }) => {
  const f = useCurrentFrame();
  let pos = { x: from[0], y: from[1] };
  if (swapAt !== undefined && to2 && f >= swapAt) pos = mv(f, swapAt, swapAt + 20, to[0], to[1], to2[0], to2[1], arc * 0.8);
  else if (f >= at) pos = mv(f, at, at + 18, from[0], from[1], to[0], to[1], arc);
  return <Tile d={d} cx={pos.x} cy={pos.y} size={size} start={start} end={end} />;
};
