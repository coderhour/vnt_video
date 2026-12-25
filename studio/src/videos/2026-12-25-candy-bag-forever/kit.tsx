import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-candy-bag-forever';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const ANN = C.violet;
export const BEN = '#0cc281';
export const CARA = '#e08a00';
export const BAG = '#a98467';
export const RED = C.red;
export const OK = C.green;
export const GOLD = '#f5a70a';
export const NEVER = 1e6;
export const COLS = [ANN, BEN, CARA];
export type Pt = [number, number];

export const P = (cx: number, cy: number, a: number, r: number): Pt => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)];
export const lin = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);
export const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1120, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number; bg?: string }> = ({ x = 860, y, w = 1000, start, out, border, children, size = 36, bg = C.card }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Cross: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={RED} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
export const Tick: React.FC<{ s?: number; o?: number }> = ({ s = 56, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={OK} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>{children}</svg>
);

export const Txt: React.FC<{ p: Pt; t: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, t, color = C.ink, size = 44, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central">{t}</text>;

/** Horizontal bar (to scale) with its name on the left. */
export const Bar: React.FC<{ x?: number; y: number; w: number; h?: number; color: string; name?: string; o?: number; w2?: number }> = ({ x = 260, y, w, h = 80, color, name, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={Math.max(w, 0)} height={h} rx={14} fill={color} />
      {name && <Txt p={[x - 20, y + h / 2]} t={name} color={color} size={46} anchor="end" />}
    </g>
  );

/** Horizontal bracket with end ticks and a label under it. */
export const Brk: React.FC<{ x1: number; x2: number; y: number; label?: React.ReactNode; color?: string; dash?: boolean; o?: number; hi?: number; size?: number }> = ({ x1, x2, y, label, color = C.ink, dash, o = 1, hi = 0, size = 52 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <path d={`M ${x1} ${y - 16} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 16}`} fill="none" stroke={hi > 0 ? GOLD : color} strokeWidth={6 + 4 * hi} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash ? '14 12' : undefined} />
      {label && <foreignObject x={(x1 + x2) / 2 - 150} y={y + 6} width={300} height={90}><div style={{ display: 'flex', justifyContent: 'center', color: hi > 0 ? GOLD : color, fontWeight: 900 }}>{label}</div></foreignObject>}
    </g>
  );

export const Guide: React.FC<{ x: number; y1: number; y2: number; o?: number }> = ({ x, y1, y2, o = 1 }) =>
  o <= 0 ? null : <line x1={x} y1={y1} x2={x} y2={y2} stroke={C.muted} strokeWidth={4} strokeDasharray="4 10" opacity={o * 0.8} strokeLinecap="round" />;

/** A neutral answer-choice row; marks[i] = [frame, 'red' | 'green'] changes that chip's colour from that frame. */
export const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; marks?: Record<number, [number, 'red' | 'green']>; size?: number }> = ({ x, y, start, marks = {}, size = 48 }) => {
  const f = useCurrentFrame();
  const vals = ['360', '450', '610', '650', '730'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {vals.map((v, i) => {
        const m = marks[i];
        const on = m && f >= m[0] ? m[1] : null;
        const bg = on === 'red' ? RED : on === 'green' ? OK : C.card;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: bg, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '12px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

/** The question text; marks = frames at which each phrase is highlighted. */
export const QBody: React.FC<{ m?: Record<string, number>; jug?: boolean }> = ({ m = {}, jug }) => {
  const H = (k: string, t: React.ReactNode) => <Mark2 on={m[k] ?? NEVER}>{t}</Mark2>;
  if (jug)
    return (
      <>
        {H('names', 'Dan, Eva and Finn')} pass a jug of juice in a circle, {H('forever', 'forever')}. Dan goes first. Each time, a person drinks {H('frac', 'the same fraction')} of the juice in the jug, then passes it on. In the end, {H('gaps', 'Dan has drunk 250 mL more than Finn, and Eva has drunk 100 mL more than Finn')}. {H('goal', 'How many mL of juice were in the jug at the start?')}
      </>
    );
  return (
    <>
      {H('names', 'Ann, Ben and Cara')} sit in a circle and pass a bag of candy. {H('start', 'Ann starts with the bag')}. Each time a person gets the bag, they take out {H('frac', 'the same fraction')} of the candy that is in it, then pass the bag on: Ann to Ben, Ben to Cara and Cara to Ann. This goes on {H('forever', 'forever')}. In the end, {H('gaps', 'Ann has 90 grams more than Cara, and Ben has 40 grams more than Cara')}. {H('goal', 'How many grams of candy were in the bag at the start?')}
    </>
  );
};
const Mark2: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>
      {children}
    </span>
  );
};

// ---------------- the circle of three friends ----------------
export type TagDef = { text: string; start: number; sub?: string };
const R = 250;
const PR = 64;
const PILE: [number, number, number, number][] = [[120, -390, 36, 0], [330, 40, 0, 40], [-330, 40, 0, 40]];

const BagShape: React.FC<{ jug?: boolean }> = ({ jug }) =>
  jug ? (
    <g>
      <path d="M-28 -64 L28 -64 L40 58 Q0 72 -40 58 Z" fill="#f59e0b" stroke="#c97a00" strokeWidth={5} strokeLinejoin="round" />
      <path d="M34 -44 Q82 -40 76 0 Q70 30 38 30" fill="none" stroke="#c97a00" strokeWidth={9} strokeLinecap="round" />
      <rect x={-36} y={-78} width={72} height={16} rx={8} fill="#c97a00" />
    </g>
  ) : (
    <g>
      <path d="M-44 -22 Q-62 44 -38 60 Q0 76 38 60 Q62 44 44 -22 Q22 -38 0 -32 Q-22 -38 -44 -22Z" fill={BAG} stroke="#7e5f46" strokeWidth={5} strokeLinejoin="round" />
      <path d="M-16 -34 L-30 -58 L0 -44 L30 -58 L16 -34Z" fill="#7e5f46" />
    </g>
  );

const bagState = (f: number, start: number, per: number) => {
  const g = f - start;
  if (g < 0) return { k: 0, ang: -90, rad: 125, sc: 1, started: false, g };
  const k = Math.floor(g / per);
  const within = g - k * per;
  const e = ease(f, start + k * per + 0.4 * per, Math.round(0.6 * per));
  const sc = Math.pow(0.8, k + lin(within, 0.05 * per, 0.35 * per));
  return { k, ang: -90 + 120 * (k + e), rad: 125 + 125 * Math.sin(Math.PI * e), sc, started: true, g };
};

export const Fig: React.FC<{ f: number; cx: number; cy: number; names: [string, string, string]; jug?: boolean; start?: number; per?: number; tags?: [TagDef | null, TagDef | null]; label?: string; maxK?: number; bagPos?: Pt; bagScale?: number; labelSize?: number }> = ({ f, cx, cy, names, jug, start = NEVER, per = 60, tags, label, maxK = 100, bagPos, bagScale = 1, labelSize = 36 }) => {
  const B = bagState(f, start, per);
  const k = Math.min(B.k, maxK);
  const arcs = [0, 1, 2].map((i) => {
    const a = -90 + 120 * i;
    const p0 = P(cx, cy, a + 19, R), p1 = P(cx, cy, a + 120 - 19, R);
    const t: Pt = [-Math.sin(((a + 101) * Math.PI) / 180), Math.cos(((a + 101) * Math.PI) / 180)];
    const n: Pt = [-t[1], t[0]];
    const h1: Pt = [p1[0] - t[0] * 30 + n[0] * 16, p1[1] - t[1] * 30 + n[1] * 16];
    const h2: Pt = [p1[0] - t[0] * 30 - n[0] * 16, p1[1] - t[1] * 30 - n[1] * 16];
    return { p0, p1, h1, h2 };
  });
  const bp = bagPos ?? P(cx, cy, B.ang, B.rad);
  // scoops: stop j goes to person j%3, slot floor(j/3)
  const scoops = [];
  for (let j = 0; j <= Math.min(k, maxK) && B.started; j++) {
    const who = j % 3, slot = Math.floor(j / 3);
    if (slot > 3) continue;
    const r = Math.max(10, 26 * Math.pow(0.8, j));
    const dest: Pt = [cx + PILE[who][0] + PILE[who][2] * slot, cy + PILE[who][1] + PILE[who][3] * slot];
    const from = P(cx, cy, -90 + 120 * j, 125);
    const fly = ease(f, start + j * per + 3, 14);
    const pos: Pt = [from[0] + (dest[0] - from[0]) * fly, from[1] + (dest[1] - from[1]) * fly - 60 * Math.sin(Math.PI * fly)];
    scoops.push(<circle key={j} cx={pos[0]} cy={pos[1]} r={r} fill={COLS[who]} stroke="#fff" strokeWidth={4} />);
  }
  const tagPos: Pt[] = [[cx - 215, cy - 318], [cx + 217, cy + 252]];
  return (
    <>
      <Svg>
        {arcs.map((a, i) => (
          <g key={i}>
            <path d={`M ${a.p0[0]} ${a.p0[1]} A ${R} ${R} 0 0 1 ${a.p1[0]} ${a.p1[1]}`} fill="none" stroke="#c9cfdc" strokeWidth={10} strokeLinecap="round" />
            <path d={`M ${a.p1[0]} ${a.p1[1]} L ${a.h1[0]} ${a.h1[1]} L ${a.h2[0]} ${a.h2[1]} Z`} fill="#c9cfdc" stroke="#c9cfdc" strokeWidth={4} strokeLinejoin="round" />
          </g>
        ))}
        {[0, 1, 2].map((i) => {
          const p = P(cx, cy, -90 + 120 * i, R);
          return (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={PR} fill={COLS[i]} />
              <Txt p={[p[0], p[1]]} t={names[i]} color="#fff" size={36} />
            </g>
          );
        })}
        {scoops}
        <g transform={`translate(${bp[0]} ${bp[1]}) scale(${(bagPos ? 1 : B.sc) * bagScale})`}><BagShape jug={jug} /></g>
        {label && k === 0 && <Txt p={[bp[0], bp[1] + 12 * bagScale]} t={label} color="#fff" size={labelSize} />}
      </Svg>
      {tags?.map((t, i) =>
        t ? (
          <div key={i} style={{ position: 'absolute', left: tagPos[i][0] - 130, top: tagPos[i][1] - 40, width: 260, textAlign: 'center', ...fadeUp(f, t.start, 10) }}>
            <div style={{ display: 'inline-block', background: COLS[i], color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 44, fontWeight: 900 }}>{t.text}</div>
            {t.sub && <div style={{ fontSize: 30, fontWeight: 800, color: C.muted, marginTop: 2 }}>{t.sub}</div>}
          </div>
        ) : null,
      )}
    </>
  );
};
