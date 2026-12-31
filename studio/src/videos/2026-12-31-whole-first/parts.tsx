import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import type { Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-whole-first';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Colours with one meaning each: orange = only in the first total, blue = only in the second, violet = the shared piece.
export const ORA = '#f59e0b';
export const BLU = '#3b82f6';
export const VIO = C.violet;
export const SLA = '#5b6478';
export const RED = C.red;
export const OK = C.green;
export const ACC = C.primary;


export const F = (f: number, a: number, d = 12) => ease(f, a, d);
/** fade in at a, out at b */
export const win = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Helpers bound to one scene. wf = scene frame of a spoken phrase in line i (skip = word within phrase, nth = n-th occurrence); sq = frames of words in order; end = just after the last word. A phrase not found THROWS. */
export const wordsOf = (s: Scene) => {
  const wf = (i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
  const sq = (i: number, words: string) => {
    const ws = WS(s, i);
    let cur = 0;
    return toks(words).map((w) => {
      let k = cur;
      while (k < ws.length && ws[k][0] !== w) k++;
      if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
      cur = k + 1;
      return s.lines[i].from + ws[k][1];
    });
  };
  const end = (i: number) => {
    const ws = WS(s, i);
    return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
  };
  return { wf, sq, end };
};

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- text helpers ----------
export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 52, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; out?: number; color: string; size?: number; outline?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, out, color, size = 50, outline, center, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: outline ? '#fff' : color, color: outline ? color : '#fff', border: outline ? `5px solid ${color}` : 'none', borderRadius: 999, padding: outline ? '3px 26px' : '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s, transform: `${s.transform ?? ''}${center ? ' translateX(-50%)' : ''}`, opacity: op }}>
      {children}
    </div>
  );
};

/** KaTeX row, fades in at start, optionally out */
export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; center?: boolean }> = ({ y, tex, start, x = 960, size = 64, color = C.ink, out, center = true }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, transform: `${s.transform}${center ? ' translateX(-50%)' : ''}`, opacity: op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 60 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ p, text, color = C.ink, size = 50, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central">{text}</text>
  );

/** Question card */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; o?: number; children: React.ReactNode }> = ({ x = 100, y = 140, w = 1200, size = 50, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, padding: '22px 40px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );

/** Red-labelled trap card background */
export const TrapCard: React.FC<{ label: string; o: number; y?: number; h?: number; color?: string }> = ({ label, o, y = 120, h = 720, color = RED }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 100, top: y, width: 1720, height: h, opacity: o, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, background: color, borderRadius: '30px 0 0 30px' }} />
      <div style={{ position: 'absolute', left: 50, top: 18, background: color, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );

/** 0 → 1 → 0 bump of d frames from t */
export const pulse = (f: number, t: number, d = 36) => (f < t || f > t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

/** A sum that appears token by token, each on its spoken word. The space is reserved, so nothing shifts. */
export type RunItem = [tex: string, start: number, color?: string];
export const Run: React.FC<{ x: number; y: number; size?: number; items: RunItem[]; out?: number; center?: boolean }> = ({ x, y, size = 70, items, out, center }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, display: 'flex', alignItems: 'baseline', gap: size * 0.26, whiteSpace: 'nowrap', opacity: o }}>
      {items.map(([t, s, c], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 18}px)` }}><Tex tex={t} size={size} color={c ?? C.ink} /></span>
      ))}
    </div>
  );
};

/** Horizontal bar made of pieces: the video's signature picture */
export type Seg = { w: number; c: string; label?: React.ReactNode; o?: number; ring?: number; ink?: string; dash?: boolean };
export const Bar: React.FC<{ x: number; y: number; h?: number; gap?: number; o?: number; segs: Seg[]; size?: number }> = ({ x, y, h = 76, gap = 6, o = 1, segs, size = 50 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {segs.map((s, i) => (
        <div key={i} style={{ flex: 'none', width: s.w, height: h, boxSizing: 'border-box', borderRadius: 14, background: s.dash ? 'transparent' : s.c, border: s.dash ? `5px dashed ${s.c}` : undefined, opacity: s.o ?? 1, color: s.ink ?? '#fff', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: `0 0 0 ${7 * (s.ring ?? 0)}px ${C.ink}` }}>{s.label}</div>
      ))}
    </div>
  );

// ---------- Figure F: quarter circle (centre A, radius 12) and right triangle (legs 12 and h), always to scale ----------
export const H6 = 6 * Math.PI;
/** u = px per unit. P = where the slanted side B–C meets the arc again: |B + t(C − B)| = 12 gives t = 288 / (144 + h²). Needs h ≥ 12. */
export const figGeo = (ax: number, ay: number, u: number, h = H6) => {
  const t = 288 / (144 + h * h);
  const px = (x: number, y: number): Pt => [ax + x * u, ay - y * u];
  return { R: 12 * u, A: px(0, 0), B: px(12, 0), D: px(0, 12), C: px(0, h), P: px(12 - 12 * t, h * t) };
};
type FigP = {
  ax: number; ay: number; u: number; h?: number;
  or?: number; pu?: number; bl?: number; // region opacity
  rOr?: number; rPu?: number; rBl?: number; // region outline (pulse)
  q?: number; t?: number; qo?: number; to?: number; // outline draw progress and opacity
  la?: number; bot?: number; rad?: number; sq?: number; hl?: string; hlo?: number; hlc?: string; size?: number; full?: number; arc?: number;
};
/** Draw inside a <Stage> (or any svg) */
export const Fig: React.FC<FigP> = ({ ax, ay, u, h = H6, or = 0, pu = 0, bl = 0, rOr = 0, rPu = 0, rBl = 0, q = 1, t = 1, qo = 1, to = 1, la = 0, bot = 0, rad = 0, sq = 0, hl, hlo = 1, hlc = C.ink, size = 56, full = 0, arc = 0 }) => {
  const g = figGeo(ax, ay, u, h);
  const s = (p: Pt) => `${p[0]} ${p[1]}`;
  const A = (to2: Pt, sw: 0 | 1) => `A ${g.R} ${g.R} 0 0 ${sw} ${s(to2)}`;
  const purple = `M ${s(g.A)} L ${s(g.B)} L ${s(g.P)} ${A(g.D, 0)} Z`;
  const orange = `M ${s(g.B)} L ${s(g.P)} ${A(g.B, 1)} Z`;
  const blue = `M ${s(g.D)} L ${s(g.C)} L ${s(g.P)} ${A(g.D, 0)} Z`;
  const line = { fill: 'none', stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  const draw = (p: number) => ({ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p });
  const hasBlue = h > 12.001;
  const m = u * 1.1;
  const r30: Pt = [ax + g.R * Math.cos(Math.PI / 4), ay - g.R * Math.sin(Math.PI / 4)];
  return (
    <g>
      {full > 0 && <circle cx={ax} cy={ay} r={g.R} fill={`${ORA}14`} stroke={SLA} strokeWidth={6} strokeDasharray="16 14" opacity={full} />}
      {pu > 0 && <path d={purple} fill={VIO} opacity={pu} />}
      {or > 0 && <path d={orange} fill={ORA} opacity={or} />}
      {bl > 0 && hasBlue && <path d={blue} fill={BLU} opacity={bl} />}
      {q > 0 && qo > 0 && <path d={`M ${s(g.A)} L ${s(g.B)} ${A(g.D, 0)} Z`} {...line} opacity={qo} {...draw(q)} />}
      {t > 0 && to > 0 && <path d={`M ${s(g.A)} L ${s(g.B)} L ${s(g.C)} Z`} {...line} opacity={to} {...draw(t)} />}
      {sq > 0 && <path d={`M ${ax + m} ${ay} V ${ay - m} H ${ax}`} {...line} strokeWidth={5} opacity={sq} />}
      {([[purple, rPu], [orange, rOr], [blue, hasBlue ? rBl : 0]] as [string, number][]).map(([d, o], i) => (o > 0 ? <path key={i} d={d} {...line} strokeWidth={14} opacity={o} /> : null))}
      {arc > 0 && <path d={`M ${s(g.B)} ${A(g.D, 0)}`} {...line} stroke={RED} strokeWidth={16} opacity={arc} />}
      {rad > 0 && (
        <g opacity={rad}>
          <line x1={ax} y1={ay} x2={r30[0]} y2={r30[1]} stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" />
          <Lbl p={[(ax + r30[0]) / 2 + 42, (ay + r30[1]) / 2 + 26]} text="12" size={size} />
        </g>
      )}
      <Lbl p={[ax - 34, ay + 26]} text="A" size={size} o={la} />
      <Lbl p={[ax + g.R / 2, ay + 42]} text="12" size={size} o={bot} />
      {hl && <Lbl p={[ax - 26, (g.A[1] + g.C[1]) / 2]} text={hl} size={hl === '?' ? size * 1.5 : size} o={hlo} color={hlc} anchor="end" />}
    </g>
  );
};

/** "orange = blue" chip */
export const OBChip: React.FC<{ x: number; y: number; start: number; out?: number; size?: number }> = ({ x, y, start, out, size = 64 }) => (
  <Tag x={x} y={y} start={start} out={out} color={C.ink} size={size} outline><span style={{ color: ORA }}>orange</span> = <span style={{ color: BLU }}>blue</span></Tag>
);

// ---------- the triangle with a number in each corner ----------
export const TRI = { a: [500, 215] as Pt, b: [240, 665] as Pt, c: [760, 665] as Pt };
export const Corner: React.FC<{ p: Pt; o?: number; ring?: string; sc?: number; children: React.ReactNode }> = ({ p, o = 1, ring = SLA, sc = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: p[0] - 62, top: p[1] - 62, width: 124, height: 124, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `7px solid ${ring}`, opacity: o, transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: C.ink, boxShadow: '0 6px 16px rgba(30,40,80,0.14)' }}>{children}</div>
  );
/** side numbers, outside the midpoints: 7 on a–b, 9 on b–c, 12 on a–c */
export const SIDES: { n: number; e: [Pt, Pt]; at: Pt }[] = [
  { n: 7, e: [TRI.a, TRI.b], at: [292, 410] },
  { n: 9, e: [TRI.b, TRI.c], at: [500, 730] },
  { n: 12, e: [TRI.a, TRI.c], at: [716, 410] },
];

// ---------- four boxes on a scale (weights 6, 7, 9, 11: Z is the heaviest) ----------
export const BOX = [{ n: 'W', w: 96, h: 92 }, { n: 'X', w: 122, h: 84 }, { n: 'Y', w: 106, h: 124 }, { n: 'Z', w: 146, h: 138 }];
export const BoxI: React.FC<{ k: number; cx: number; by: number; sc?: number; o?: number; ring?: string; fill?: string; label?: React.ReactNode; size?: number }> = ({ k, cx, by, sc = 1, o = 1, ring = SLA, fill = '#fff', label = '?', size = 60 }) => {
  const b = BOX[k];
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: cx - (b.w * sc) / 2, top: by - b.h * sc, width: b.w * sc, height: b.h * sc, boxSizing: 'border-box', background: fill, border: `6px solid ${ring}`, borderRadius: 12, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.ink }}>{label}</div>
  );
};
/** Platform with the four boxes; lift[k] = 1 means box k is off the scale (up and grey) */
export const Platform: React.FC<{ cx: number; y: number; lift: number[]; read?: React.ReactNode; o?: number; show?: number[]; ringZ?: string; tag?: number; zLab?: string }> = ({ cx, y, lift, read = '?', o = 1, show = [1, 1, 1, 1], ringZ, tag = 0, zLab }) =>
  o <= 0 ? null : (
    <div style={{ opacity: o }}>
      {range(4).map((k) => (
        <BoxI key={k} k={k} cx={cx + (k - 1.5) * 185} by={y - 70 * lift[k]} o={show[k] * (1 - 0.55 * lift[k] * (ringZ && k === 3 ? 0 : 1))} ring={k === 3 && ringZ ? ringZ : undefined} label={k === 3 ? zLab : undefined} />
      ))}
      {tag > 0 && <div style={{ position: 'absolute', left: cx + 385, top: y - 170, fontSize: 50, fontWeight: 900, color: C.ink, opacity: tag }}>heaviest</div>}
      <div style={{ position: 'absolute', left: cx - 385, top: y, width: 770, height: 24, borderRadius: 12, background: SLA }} />
      <div style={{ position: 'absolute', left: cx - 130, top: y + 24, width: 260, height: 92, borderRadius: '0 0 24px 24px', background: SLA, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: '#fff', borderRadius: 14, padding: '0 20px', minWidth: 150, textAlign: 'center', fontSize: 54, fontWeight: 900, lineHeight: 1.25, whiteSpace: 'nowrap' }}>{read} lb</div>
      </div>
    </div>
  );
/** each box sits out in turn, `step` frames each, from t0 */
export const takeTurns = (f: number, t0: number, step: number, rounds = 1) =>
  range(4).map((k) => range(rounds).reduce((m, r) => Math.max(m, win(f, t0 + (r * 4 + k) * step, t0 + (r * 4 + k + 1) * step - 5, 8)), 0));

/** vertical list of the five choices with a reason per wrong choice */
export const CheckRows: React.FC<{ rows: [string, React.ReactNode][]; right: string; reason: Record<string, { t: number; at: number; node: React.ReactNode }>; y?: number; dy?: number }> = ({ rows, right, reason, y = 145, dy = 132 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map(([L, v], i) => {
        const r = reason[L];
        const red = r ? ease(f, r.t, 8) : 0;
        const green = L === right;
        return (
          <div key={L} style={{ position: 'absolute', left: 100, top: y + i * dy, ...fadeUp(f, i * 3, 10), display: 'flex', alignItems: 'center', gap: 34, whiteSpace: 'nowrap' }}>
            <div style={{ width: 250, boxSizing: 'border-box', background: green ? OK : red > 0.5 ? '#fde8e8' : C.card, color: green ? '#fff' : red > 0.5 ? RED : C.ink, border: `5px solid ${red > 0.5 ? RED : 'transparent'}`, borderRadius: 18, padding: '2px 22px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
              <span style={{ opacity: 0.6, fontSize: 48, marginRight: 14 }}>{L}</span>{v}
            </div>
            {r && <div style={{ position: 'relative', display: 'flex', alignItems: 'baseline', gap: 34, fontSize: 52, fontWeight: 800, color: C.ink, opacity: ease(f, r.at, 8) }}>{r.node}</div>}
          </div>
        );
      })}
    </>
  );
};
/** inline node that appears on its word */
export const On: React.FC<{ t: number; children: React.ReactNode; color?: string }> = ({ t, children, color }) => {
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, t, 8), color }}>{children}</span>;
};
/** a red line drawn through its child from t */
export const Strike: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, t, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      {p > 0 && <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -5, width: `calc(${p * 100}% + ${16 * p}px)`, height: 10, borderRadius: 5, background: RED }} />}
    </span>
  );
};
