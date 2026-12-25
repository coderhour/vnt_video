import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-same-line-surprise';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = C.violet; // line 1: x + ky = a
const BLU = C.blue; // line 2: kx + dy = c
const GRN = '#0cc281';
const OK = C.green;
const RED = C.red;
const GOLD = C.amber; // (2 - k) and k highlights
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - 170} y={p[1] - 70} width={340} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; rot?: number; o?: number }> = ({ p, text, bg, size = 34, rot = 0, o = 1 }) => {
  if (o <= 0) return null;
  const lines = text.split('\n');
  const w = Math.max(...lines.map((s) => s.length)) * size * 0.56 + 36;
  const h = lines.length * size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      {lines.map((s, i) => (
        <text key={i} x={0} y={(i - (lines.length - 1) / 2) * size * 1.15} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{s}</text>
      ))}
    </g>
  );
};

const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 52, color = C.ink, out }) => {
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

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 920, y, w = 940, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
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

/** A red-outlined chip with a strike line that grows from `strike`. */
const StrikeChip: React.FC<{ x: number; y: number; start: number; strike: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, strike, children, size = 90, color = C.red }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const p = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `7px solid ${color}`, background: C.card, color, borderRadius: 28, padding: '6px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...s }}>
      {children}
      <div style={{ position: 'absolute', left: -10, top: '50%', height: 10, width: `calc(${p * 100}% + 20px)`, marginTop: -5, background: color, borderRadius: 5, transform: 'rotate(-4deg)', transformOrigin: 'left center' }} />
    </div>
  );
};

const T = (s: string, size = 44) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Cross: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; o?: number; color?: string }> = ({ s = 56, o = 1, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ opacity: o, flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);
const MarkCard: React.FC<{ x: number; y: number; start: number; mark: 'X' | 'V'; mstart?: number; children: React.ReactNode; size?: number; w?: number; out?: number; pad?: number }> = ({ x, y, start, mark, mstart, children, size = 64, w, out, pad = 6 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const m = mstart === undefined ? 1 : ease(f, mstart, 10);
  const col2 = mark === 'X' ? RED : OK;
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', border: `7px solid ${col2}`, background: C.card, color: C.ink, borderRadius: 28, padding: `${pad}px 30px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, transform: s.transform, opacity: o }}>
      <span>{children}</span>
      {mark === 'X' ? <Cross s={size * 0.9} o={m} /> : <Tick s={size * 0.9} o={m} />}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

/** One number chip. kind: good (green), miss (red), grey (struck out), plain (purple). */
const NChip: React.FC<{ x: number; y: number; t: string; kind?: 'good' | 'miss' | 'grey' | 'plain'; start: number; out?: number; size?: number; ring?: number; sc?: number; mw?: number }> = ({ x, y, t, kind = 'good', start, out, size = 54, ring = 0, sc = 1, mw = 92 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start, 10);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  const bg = kind === 'good' ? OK : kind === 'miss' ? RED : kind === 'plain' ? PUR : '#c9cdd8';
  return (
    <div style={{ position: 'absolute', left: x, top: y, minWidth: mw, boxSizing: 'border-box', textAlign: 'center', background: bg, color: '#fff', borderRadius: 20, padding: '4px 14px', fontSize: size, fontWeight: 900, outline: ring > 0 ? `${8 * ring}px solid ${PUR}` : undefined, transform: `${s.transform} scale(${sc})`, opacity: o, textDecoration: kind === 'grey' ? 'line-through' : undefined }}>
      {t}
    </div>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
const gk = (s: string) => `{\\color{${GOLD}}${s}}`;
const G2 = gk('(2-k)');
const G3 = gk('(3-k)');
const sm = (p: number) => p * p * (3 - 2 * p);
const lerp2 = (a: number, b: number, p: number) => a + (b - a) * p;

// ---------- the figure: ax + ky = a (purple) and kx + dy = c (blue), y UP, 110 px per unit, origin (150, 700) ----------
type Cfg = { a: number; d: number; c: number; xmin: number; kc: number };
const MAIN: Cfg = { a: 3, d: 4, c: 6, xmin: 1, kc: 2 };
const VAR: Cfg = { a: 4, d: 9, c: 12, xmin: 2, kc: 3 };
const FX = (x: number) => 150 + 110 * x;
const FY = (y: number) => 700 - 110 * y;
const WX0 = -1, WX1 = 7, WY0 = -0.9, WY1 = 4.2;

/** The line A x + B y = Cc clipped to the window (math coordinates). */
const clip = (A: number, B: number, Cc: number): [Pt, Pt] | null => {
  const pts: Pt[] = [];
  const add = (x: number, y: number) => {
    if (x >= WX0 - 1e-9 && x <= WX1 + 1e-9 && y >= WY0 - 1e-9 && y <= WY1 + 1e-9) pts.push([x, y]);
  };
  if (Math.abs(B) > 1e-9) { add(WX0, (Cc - A * WX0) / B); add(WX1, (Cc - A * WX1) / B); }
  if (Math.abs(A) > 1e-9) { add((Cc - B * WY0) / A, WY0); add((Cc - B * WY1) / A, WY1); }
  if (pts.length < 2) return null;
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return [pts[0], pts[pts.length - 1]];
};
const cross = (k: number, g: Cfg): Pt | null => {
  const det = g.d - k * k;
  return Math.abs(det) < 1e-6 ? null : [(g.a * g.d - k * g.c) / det, (g.c - k * g.a) / det];
};
const goodPt = (p: Pt, g: Cfg) => p[0] > g.xmin + 1e-9 && p[1] > 1e-9;

/** k(f): dwell at each stop's k, ease to the next one during the 9 frames before its frame. `dip` = 1 while passing the merge value kc. */
const kSched = (f: number, stops: [number, number][], g: Cfg, dur = 9) => {
  let k = stops[0][1], moving = false, dip = 0, since = stops[0][0];
  for (let i = 1; i < stops.length; i++) {
    const [t, kt] = stops[i];
    const prev = stops[i - 1][1];
    const p = interpolate(f, [t - dur, t], [0, 1], clamp);
    if (f >= t - dur) {
      k = lerp2(prev, kt, sm(p));
      moving = p < 1;
      dip = moving && (prev - g.kc) * (kt - g.kc) < 0 ? Math.sin(Math.PI * p) : 0;
    }
    if (f >= t) since = t;
  }
  return { k, moving: moving || f < stops[0][0], dip, since };
};

const Fig: React.FC<{ g?: Cfg; k?: number; lo?: number; region?: number; dot?: number; o?: number; dip?: number; box?: [number, number, number]; xlabel?: boolean; children?: React.ReactNode }> = ({
  g = MAIN, k = 1, lo = 1, region = 0, dot = 0, o = 1, dip = 0, box = [40, 238, 1], children,
}) => {
  if (o <= 0) return null;
  const s = box[2];
  const l1 = clip(1, k, g.a), l2 = clip(k, g.d, g.c);
  const merged = Math.abs(k - g.kc) < 0.02;
  const P = (p: Pt): Pt => [FX(p[0]), FY(p[1])];
  const x = cross(k, g);
  const ln = (seg: [Pt, Pt] | null, color: string, w: number, extra?: React.SVGProps<SVGLineElement>) => {
    if (!seg) return null;
    const [a, b] = [P(seg[0]), P(seg[1])];
    return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" {...extra} />;
  };
  const ro = region;
  return (
    <g opacity={o} transform={`translate(${box[0] - 40 * s} ${box[1] - 238 * s}) scale(${s})`}>
      <rect x={40} y={238} width={880} height={561} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
      <rect x={FX(g.xmin)} y={238} width={920 - FX(g.xmin)} height={FY(0) - 238} fill={GRN} opacity={0.15 * ro} />
      <line x1={40} y1={FY(0)} x2={920} y2={FY(0)} stroke={C.muted} strokeWidth={3} />
      <line x1={FX(0)} y1={238} x2={FX(0)} y2={799} stroke={C.muted} strokeWidth={3} />
      <text x={FX(g.xmin)} y={FY(0) + 44} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.muted} fontFamily={NUNITO}>{g.xmin}</text>
      <line x1={FX(g.xmin)} y1={238} x2={FX(g.xmin)} y2={FY(0)} stroke={GRN} strokeWidth={6} strokeDasharray="16 12" opacity={ro} />
      <line x1={FX(g.xmin)} y1={FY(0)} x2={920} y2={FY(0)} stroke={GRN} strokeWidth={6} strokeDasharray="16 12" opacity={ro} />
      <g opacity={lo * (1 - 0.85 * dip)}>
        {merged ? (
          <>
            {ln(l1, PUR, 13, { strokeDasharray: '30 30' })}
            {ln(l2, BLU, 13, { strokeDasharray: '30 30', strokeDashoffset: 30 })}
          </>
        ) : (
          <>
            {ln(l1, PUR, 9)}
            {ln(l2, BLU, 9)}
          </>
        )}
      </g>
      <circle cx={FX(g.a)} cy={FY(0)} r={9} fill={C.muted} />
      <circle cx={FX(0)} cy={FY(g.c / g.d)} r={9} fill={C.muted} />
      {x && dot > 0 && !merged && <circle cx={FX(x[0])} cy={FY(x[1])} r={17 * dot} fill={goodPt(x, g) ? GRN : RED} stroke="#fff" strokeWidth={4} />}
      {children}
    </g>
  );
};

const EqRow: React.FC<{ y: number; x?: number; tex: string; start: number; out?: number; size?: number; color?: string }> = ({ y, x = 120, tex, start, out, size = 56, color }) => (
  <Eq x={x} y={y} tex={tex} start={start} out={out} size={size} color={color} />
);

const CH = ['4', '5', '6', '7', '9'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; lit?: (i: number) => number; bad?: (i: number) => number; green?: boolean }> = ({ y, start, x = 120, size = 60, lit, bad, green }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const on = lit ? ease(f, lit(i), 8) : 0;
        const g = green && i === 1;
        const b = bad && !g ? ease(f, bad(i), 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 5, 10), position: 'relative', outline: b > 0 ? `${6 * b}px solid ${RED}` : undefined, background: g ? OK : on > 0 ? C.violetSoft : C.card, color: g ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {b > 0 && <div style={{ position: 'absolute', right: -16, top: -24 }}><Cross s={48} o={b} /></div>}
          </div>
        );
      })}
    </div>
  );
};

/** A row of number chips; '' draws an empty dashed slot. kind(i) may change with the frame. */
const Strip: React.FC<{ items: string[]; x: number; y: number; pitch?: number; start: (i: number) => number; kind?: (i: number) => 'good' | 'miss' | 'grey' | 'plain'; out?: number; size?: number; mw?: number }> = ({ items, x, y, pitch = 108, start, kind, out, size = 54, mw = 92 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((t, i) =>
        t === '' ? (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: mw, height: size * 1.4, boxSizing: 'border-box', border: `6px dashed ${C.muted}`, borderRadius: 20, opacity: ease(f, start(i), 10) * (out === undefined ? 1 : 1 - ease(f, out, 8)) }} />
        ) : (
          <NChip key={i} x={x + i * pitch} y={y} t={t} kind={kind ? kind(i) : 'good'} start={start(i)} out={out} size={size} mw={mw} />
        ),
      )}
    </>
  );
};

const Park: React.FC<{ x: number; y: number; w: number; h: number; start: number; label?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, label, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${PUR}`, borderRadius: 28, background: C.card, padding: '14px 24px', fontSize: 44, fontWeight: 800, color: PUR, ...fadeUp(f, start) }}>
      {label}
      {children}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dy = interpolate(f, [c(1, 0.08), c(1, 0.3)], [-220, 0], clamp);
  const dOn = ease(f, c(1, 0.05), 4);
  const slide = interpolate(f, [c(1, 0.5), c(1, 0.9)], [0, 900], clamp);
  return (
    <>
      <EqRow x={1000} y={150} tex="x+ky=3" start={4} size={84} />
      <EqRow x={1000} y={290} tex="kx+4y=6" start={10} size={84} />
      <div style={{ position: 'absolute', left: 1000, top: 440, opacity: 1 - ease(f, c(1, 0.05), 8) }}>
        <StrikeChip x={0} y={0} start={c(0, 0.15)} strike={c(0, 0.7)} size={130}>4</StrikeChip>
      </div>
      <div style={{ position: 'absolute', left: 1600, top: 120 + dy + 100 * ease(f, c(1, 0.3), 6), fontSize: 170, fontWeight: 900, color: RED, opacity: dOn * (1 - ease(f, c(1, 0.8), 10) * 0.7) }}>÷</div>
      <div style={{ position: 'absolute', left: 1000 + slide, top: 470, width: 220, height: 170, borderRadius: 28, background: C.card, border: `7px solid ${PUR}`, color: PUR, fontSize: 130, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, c(1, 0.4), 8) }}>?</div>
      <Stage>
        <Fig k={1} dot={1} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={125} w={1740} start={4} size={49}>
        For how many <Mark on={c(1, 0.08)}>integers k</Mark> does the system <Mark on={c(0, 0.4)}>{T('x+ky=3', 52)}</Mark>, <Mark on={c(0, 0.75)}>{T('kx+4y=6', 52)}</Mark> have{' '}
        <Mark on={c(1, 0.3)}>at least one solution</Mark> with <Mark on={c(1, 0.6)}>{T('x>1', 52)}</Mark> and <Mark on={c(1, 0.82)}>{T('y>0', 52)}</Mark>?
      </Card>
      <ChoiceRow x={120} y={470} start={c(2, 0)} size={68} lit={(i) => c(2, 0.12 + 0.15 * i)} />
      <Stage>
        <Fig k={1} dot={1} box={[1000, 440, 0.55]} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sc = kSched(f, [[0, 1], [c(1, 0.12), 1], [c(1, 0.4), 0], [c(1, 0.7), -1]], MAIN);
  const num = ['…', '−3', '−2', '−1', '0', '1', '2', '3', '…'];
  const ang = -60 * sc.k;
  const dial = ease(f, c(1, 0.05), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 980, top: 90, fontSize: 44, fontWeight: 800, color: C.muted, ...fadeUp(f, c(0, 0.1)) }}>integers</div>
      {num.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 980 + i * 100, top: 150, width: 90, textAlign: 'center', fontSize: 60, fontWeight: 900, color: t === '…' ? C.muted : C.ink, ...fadeUp(f, c(0, 0.1 + 0.05 * i)) }}>{t}</div>
      ))}
      <EqRow x={980} y={300} tex={`x+${gk('k')}y=3`} start={c(0, 0.45)} size={72} />
      <EqRow x={980} y={420} tex={`${gk('k')}x+4y=6`} start={c(0, 0.55)} size={72} />
      <Chip x={1480} y={730} start={c(2, 0.55)} color={PUR} size={50}>count the k's</Chip>
      <Stage>
        <Fig k={sc.k} dot={sc.moving ? 0 : 1} lo={1} dip={sc.dip} region={ease(f, c(2, 0.1), 14)}>
          <Tag p={[FX(4), FY(3.8)]} text="x > 1" bg={GRN} size={44} o={ease(f, c(2, 0.3), 8)} />
          <Tag p={[FX(6), FY(0.4)]} text="y > 0" bg={GRN} size={44} o={ease(f, c(2, 0.6), 8)} />
        </Fig>
        <g opacity={dial} transform="translate(1250 725)">
          <circle r={115} fill={C.card} stroke={C.line} strokeWidth={10} />
          <g transform={`rotate(${ang})`}>
            <line x1={0} y1={0} x2={0} y2={-92} stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
          </g>
          <circle r={14} fill={GOLD} />
        </g>
        <text x={1250} y={598} fontSize={60} fontWeight={900} fill={GOLD} textAnchor="middle" fontFamily={NUNITO} opacity={dial}>k</text>
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 980, top: 100, fontSize: 52, fontWeight: 800, ...fadeUp(f, 6) }}>How many integers k?</div>
            <ChoiceRow x={980} y={190} start={12} size={52} />
      <Countdown scene={scene} seconds={5} x={1390} y={570} tick={TICK} />
      <Stage>
        <Fig k={1} dot={0} region={1} />
      </Stage>
    </>
  );
};

const SolSub: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const stk = ease(f, c(5, 0.35), 46) * (1 - ease(f, c(6, 0.05), 6));
  return (
    <>
      <EqRow x={720} y={60} tex="x+ky=3" start={4} size={46} />
      <EqRow x={1080} y={60} tex="kx+4y=6" start={4} size={46} />
      <EqRow y={170} tex={`x+ky=3\\;\\to\\;x=3-ky`} start={c(0, 0.35)} />
      <EqRow y={270} tex={`k({\\color{${PUR}}3-ky})+4y=6`} start={c(1, 0.4)} />
      <EqRow y={370} tex="3k-k^2y+4y=6" start={c(2, 0.45)} />
      <EqRow y={470} tex="4y-k^2y=6-3k" start={c(3, 0.2)} />
      <EqRow y={570} tex="(4-k^2)y=6-3k" start={c(3, 0.6)} />
      <div style={{ position: 'absolute', left: 120, top: 690 }}>
        <Eq x={0} y={0} tex={`${G2}(2+k)y=3${G2}`} start={c(4, 0.3)} size={64} />
      </div>
      <Card x={1110} y={570} w={740} start={c(4, 0.65)} size={42} border={GOLD}>{T('4-k^2=2^2-k^2', 50)}<br />difference of squares</Card>
      <MarkCard x={1000} y={170} start={c(6, 0.12)} mark="X" w={620} size={58}>÷ {T(`${G2}`, 58)}</MarkCard>
      <MarkCard x={1000} y={290} start={c(6, 0.4)} mark="X" w={780} size={58}>{T(`k=2\\;\\to\\;2-2=0`, 58)}</MarkCard>
      <MarkCard x={1000} y={410} start={c(6, 0.7)} mark="X" mstart={c(6, 0.85)} w={460} size={64}>÷ 0</MarkCard>
      <Stage>
        {stk > 0 && [[125, 352], [782, 1006]].map(([a, b]) => (
          <line key={a} x1={a} y1={742} x2={lerp2(a, b, stk)} y2={742} stroke={C.ink} strokeWidth={9} strokeDasharray="2 16" strokeLinecap="round" opacity={0.8} />
        ))}
      </Stage>
    </>
  );
};

const SolRange: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o4 = c(4, 0);
  const NX0 = 400;
  const mvp = ease(f, c(7, 0.62), 22);
  const grey = f >= c(7, 0.55);
  const ks = ['−1', '0', '1', '2', '3'];
  return (
    <>
      <Park x={1300} y={105} w={560} h={100} start={c(0, 0.1)} label="k = 2: check later" />
      <EqRow y={150} tex={`\\cancel{${G2}}(2+k)y=3\\cancel{${G2}}`} start={c(0, 0.4)} out={o4} />
      <Chip x={1000} y={170} start={c(0, 0.6)} color={PUR} out={o4} size={46}>k ≠ 2</Chip>
      <EqRow y={260} tex="(2+k)y=3" start={c(0, 0.8)} out={o4} />
      <EqRow y={360} tex="k=-2:\;0\cdot y=3\;\Rightarrow\;0=3" start={c(1, 0.3)} out={c(3, 0)} />
      <Chip x={1060} y={375} start={c(1, 0.65)} color={RED} out={c(3, 0)} size={44}>no solution</Chip>
      <EqRow y={470} tex="y=\dfrac{3}{k+2}" start={c(2, 0.45)} out={o4} />
      <EqRow x={1000} y={270} tex="x=3-\dfrac{3k}{k+2}" start={c(3, 0.2)} out={o4} size={46} />
      <EqRow x={1000} y={430} tex="=\dfrac{3(k+2)-3k}{k+2}" start={c(3, 0.5)} out={o4} size={46} />
      <EqRow x={1000} y={590} tex="=\dfrac{6}{k+2}" start={c(3, 0.8)} out={o4} size={46} />
      <EqRow y={150} tex="\dfrac{3}{k+2}>0\;\Rightarrow\;k+2>0" start={c(4, 0.25)} size={56} />
      <Card x={1000} y={340} w={860} start={c(4, 0.55)} size={42}>3 is positive, so the bottom must be too</Card>
      <EqRow y={350} tex="\dfrac{6}{k+2}>1\;\Rightarrow\;k+2<6" start={c(5, 0.3)} size={56} />
      <MarkCard x={1000} y={480} start={c(5, 0.62)} mark="V" w={420} pad={14} size={50}>{T('\\dfrac{6}{5}>1', 50)}</MarkCard>
      <MarkCard x={1440} y={480} start={c(5, 0.82)} mark="X" w={420} pad={14} size={50}>{T('\\dfrac{6}{6}=1', 50)}</MarkCard>
      <EqRow y={600} tex="k+2:" start={c(6, 0.05)} size={52} />
      <Strip items={['1', '2', '3', '4', '5']} x={NX0} y={600} start={(i) => c(6, 0.15 + 0.13 * i)} kind={() => 'plain'} />
      <EqRow y={740} tex="k:" start={c(7, 0.1)} size={52} />
      {ks.map((t, i) =>
        i === 3 ? (
          <NChip key={i} x={lerp2(NX0 + 3 * 108, 1750, mvp)} y={lerp2(740, 112, mvp)} t={t} kind={grey ? 'grey' : 'good'} start={c(7, 0.2 + 0.07 * i)} />
        ) : (
          <NChip key={i} x={NX0 + i * 108} y={740} t={t} kind="good" start={c(7, 0.2 + 0.07 * i)} />
        ),
      )}
      <Chip x={1000} y={745} start={c(7, 0.35)} color={C.muted} size={40}>subtract 2</Chip>
      <Chip x={1300} y={218} start={c(7, 0.85)} color={GRN} size={46}>4 so far</Chip>
    </>
  );
};

const SolSpecial: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sc = kSched(f, [[0, 3], [c(1, 0.6), 2]], MAIN);
  const dotP = pop(f, c(2, 0.3));
  const glow = pulse(f, c(3, 0.2), c(3, 0.95));
  return (
    <>
      <Park x={980} y={105} w={880} h={290} start={c(0, 0.05)} label="k = 2" />
      <EqRow x={1030} y={175} tex="x+2y=3" start={c(0, 0.45)} size={60} />
      <EqRow x={1030} y={285} tex="2x+4y=6" start={c(0, 0.7)} size={60} />
      <Chip x={1500} y={225} start={c(1, 0.2)} color={PUR} size={48}>× 2 ↓</Chip>
      <EqRow x={1000} y={420} tex="2+2\cdot\dfrac12=3" start={c(2, 0.6)} size={56} />
      <EqRow x={1000} y={620} tex="2>1" start={c(3, 0.2)} size={56} />
      <div style={{ position: 'absolute', left: 1185, top: 625, ...fadeUp(f, c(3, 0.3)) }}><Tick s={64} /></div>
      <EqRow x={1300} y={590} tex="\dfrac12>0" start={c(3, 0.5)} size={56} />
      <div style={{ position: 'absolute', left: 1500, top: 625, ...fadeUp(f, c(3, 0.6)) }}><Tick s={64} /></div>
      <EqRow x={1000} y={760} tex="4+1=5" start={c(4, 0.25)} size={64} />
      <Chip x={1400} y={750} start={c(4, 0.5)} color={OK} size={68}>5 · B</Chip>
      <Confetti x={1500} y={745} start={c(4, 0.55)} seed={7} />
      <Chime start={Math.max(0, c(4, 1))} />
      <Stage>
        <Fig k={sc.k} dot={0} region={1} dip={0}>
          {f >= c(2, 0.25) && (
            <g>
              <circle cx={FX(2)} cy={FY(0.5)} r={18 * dotP} fill={GRN} stroke="#fff" strokeWidth={4} />
              <Lbl p={[FX(2) + 150, FY(0.5) - 50]} text="(2, 1/2)" color={GRN} size={48} o={ease(f, c(2, 0.35), 8)} />
            </g>
          )}
          <line x1={FX(1)} y1={FY(1)} x2={FX(3)} y2={FY(0)} stroke={GRN} strokeWidth={22} strokeLinecap="round" opacity={0.5 * glow} />
        </Fig>
      </Stage>
    </>
  );
};

const SolProduct: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const six = f >= c(1, 0.3) ? gk('6') : '6';
  return (
    <>
      <EqRow y={130} tex="x+ky=3" start={c(0, 0.3)} />
      <Chip x={480} y={140} start={c(0, 0.55)} color={PUR} size={44}>× 2</Chip>
      <EqRow x={700} y={130} tex={`2x+2ky=${six}`} start={c(0, 0.7)} />
      <EqRow y={230} tex={`kx+4y=${six}`} start={c(1, 0.1)} />
      <EqRow y={330} tex="2x+2ky=kx+4y" start={c(1, 0.65)} />
      <EqRow y={430} tex="2x-kx+2ky-4y=0" start={c(2, 0.25)} />
      <EqRow y={530} tex={`(2-k)x-2${G2}y=0`.replace('(2-k)x', `${G2}x`)} start={c(2, 0.55)} />
      <Card x={1000} y={600} w={860} start={c(2, 0.7)} size={42}>{T(`2ky-4y=-2${G2}y`, 50)}</Card>
      <EqRow y={650} tex={`${G2}(x-2y)=0`} start={c(3, 0.45)} size={68} />
      <Card x={1000} y={230} w={860} start={c(4, 0.3)} size={50} border={PUR}>{T('A\\cdot B=0\\;\\to\\;A=0\\text{ or }B=0', 50)}</Card>
      <MarkCard x={1000} y={375} start={c(5, 0.25)} mark="V" w={860} size={44}>{T(`${G2}=0\\;\\to\\;k=2`, 46)} same line</MarkCard>
      <MarkCard x={1000} y={485} start={c(5, 0.55)} mark="V" w={860} size={50}>{T('x-2y=0\\;\\to\\;x=2y', 50)}</MarkCard>
    </>
  );
};

const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const stops: [number, number][] = [[c(0, 0.3), -1], [c(0, 0.45), 0], [c(0, 0.6), 1], [c(0, 0.74), 3], [c(0, 0.88), 4]];
  const sc = kSched(f, stops, MAIN);
  const cur = stops.filter((s) => f >= s[0]).pop();
  const x2 = c(3, 0);
  const flash = pulse(f, c(2, 0.6), c(2, 0.9));
  const kk = (i: number) => c(3, 0.15 + 0.1 * i);
  return (
    <>
      <EqRow x={980} y={170} tex="x+ky=3\;\to\;2y+ky=3" start={c(1, 0.3)} out={x2} size={52} />
      <EqRow x={980} y={270} tex="(k+2)y=3" start={c(1, 0.65)} out={x2} size={52} />
      <EqRow x={980} y={360} tex="x>1\;\to\;2y>1\;\to\;y>\dfrac12" start={c(2, 0.2)} out={x2} size={52} />
      <EqRow x={980} y={500} tex="k+2=\dfrac{3}{y}" start={c(2, 0.5)} out={x2} size={52} />
      <EqRow x={980} y={650} tex="0<k+2<6" start={c(2, 0.75)} out={x2} size={56} />
      <Card x={1450} y={540} w={410} start={c(2, 0.85)} out={x2} size={40}>{T('3\\div\\tfrac12=6', 44)}</Card>
      <EqRow x={980} y={190} tex="k+2:" start={kk(0) - 6} size={50} />
      <Strip items={['1', '2', '3', '4', '5']} x={1200} y={190} pitch={100} size={48} mw={80} start={(i) => kk(i)} kind={() => 'plain'} />
      <EqRow x={980} y={320} tex="k:" start={kk(0) + 8} size={50} />
      <Strip items={['−1', '0', '1', '2', '3']} x={1200} y={320} pitch={100} size={48} mw={80} start={(i) => kk(i) + 10} />
      <Chip x={1430} y={410} start={c(3, 0.75)} color={GRN} size={38}>same line ✓</Chip>
      <Chip x={1710} y={322} start={c(3, 0.85)} color={OK} size={48}>5 ✓</Chip>
      <Card x={980} y={510} w={880} start={c(4, 0.15)} size={42} border={GOLD}>match the right sides ({T('3\\times2=6', 46)}) → both groups share {T(G2, 46)}</Card>
      <Stage>
        <Fig k={sc.k} lo={ease(f, stops[0][0] - 12, 8)} dip={sc.dip} region={1}>
          <Seg a={[FX(0), FY(0)]} b={[FX(6), FY(3)]} color={C.muted} w={7} dash="18 12" o={ease(f, c(0, 0.05), 10)} />
          <Lbl p={[FX(5.3), FY(3.45)]} text="x = 2y" color={C.muted} size={48} o={ease(f, c(0, 0.1), 10)} />
          {stops.map(([t, k], i) => {
            const p = cross(k, MAIN)!;
            const isCur = cur && cur[0] === t && !sc.moving;
            if (f < t) return null;
            if (i === stops.length - 1 || sc.since !== t) {
              /* past stops stay as small dots */
            }
            const col = goodPt(p, MAIN) ? GRN : RED;
            return (
              <g key={i} opacity={sc.moving || !isCur ? 0.55 : 1}>
                <circle cx={FX(p[0])} cy={FY(p[1])} r={isCur ? 17 : 11} fill={col} stroke="#fff" strokeWidth={3} />
                {isCur && <Lbl p={[FX(p[0]) + 5, FY(p[1]) - 52]} text={`k=${k < 0 ? '−' : ''}${Math.abs(k)}`} color={col} size={44} />}
              </g>
            );
          })}
          <circle cx={FX(1)} cy={FY(0.5)} r={20 + 30 * flash} fill="none" stroke={RED} strokeWidth={7} opacity={flash} />
        </Fig>
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sc = kSched(f, [[0, 1], [c(1, 0.35), 4], [c(2, 0.25), -2]], MAIN);
  const figO = 1 - ease(f, c(3, 0), 10);
  const X0 = 980;
  const r = (i: number, j: number) => c(i, 0.15 + 0.07 * j);
  const red5 = f >= c(4, 0.65);
  const e = Array.from({ length: 11 }, (_, j) => String(j - 5).replace('-', '−'));
  const e2 = Array.from({ length: 11 }, (_, j) => String(j - 7).replace('-', '−'));
  const dead = (j: number) => j === 5 || j === 9;
  return (
    <>
      <ChoiceRow x={760} y={90} start={0} size={52} green bad={(i) => c([0, 0, 1, 2, 3][i], 0.1)} />
      {/* A */}
      <Strip items={['−1', '0', '1', '', '3']} x={X0} y={250} start={(j) => r(0, j)} out={c(1, 0)} />
      <EqRow x={1530} y={250} tex="=4" start={c(0, 0.6)} out={c(1, 0)} size={64} />
      <Chip x={X0 + 3 * 108 - 12} y={335} start={c(0, 0.75)} out={c(1, 0)} color={GOLD} size={40}>k = 2</Chip>
      {/* C */}
      <Strip items={['−1', '0', '1', '2', '3', '4']} x={X0} y={250} pitch={100} size={50} mw={88} start={(j) => r(1, j)} kind={(j) => (j === 5 ? 'miss' : 'good')} out={c(2, 0)} />
      <EqRow x={1630} y={250} tex="=6" start={c(1, 0.6)} out={c(2, 0)} size={60} />
      <EqRow x={X0} y={400} tex="x=\dfrac{6}{4+2}=1" start={c(1, 0.65)} out={c(2, 0)} size={56} />
      {/* D */}
      <Strip items={['−2', '−1', '0', '1', '2', '3', '4']} x={X0} y={250} pitch={96} size={48} mw={84} start={(j) => r(2, j)} kind={(j) => (j === 0 || j === 6 ? 'miss' : 'good')} out={c(3, 0)} />
      <EqRow x={1670} y={250} tex="=7" start={c(2, 0.6)} out={c(3, 0)} size={56} />
      <EqRow x={X0} y={400} tex="x-2y=3" start={c(2, 0.45)} out={c(3, 0)} size={56} />
      <EqRow x={X0} y={500} tex="-2x+4y=6" start={c(2, 0.65)} out={c(3, 0)} size={56} />
      {/* E */}
      <EqRow x={120} y={215} tex="k+2:" start={c(3, 0.05)} out={c(5, 0)} size={54} />
      <Strip items={e} x={330} y={210} pitch={135} size={54} mw={110} start={(j) => c(3, 0.1 + 0.05 * j)} kind={(j) => (red5 && j < 5 ? 'miss' : 'plain')} out={c(5, 0)} />
      <EqRow x={120} y={345} tex="k:" start={c(4, 0.1)} out={c(5, 0)} size={54} />
      <Strip items={e2} x={330} y={340} pitch={135} size={54} mw={110} start={(j) => c(4, 0.12 + 0.03 * j)} kind={(j) => (dead(j) ? 'grey' : 'plain')} out={c(5, 0)} />
      <Chip x={330} y={480} start={c(4, 0.45)} color={C.muted} out={c(5, 0)} size={44}>11 − 2 = 9</Chip>
      <EqRow x={330} y={600} tex="y=\dfrac{3}{k+2}<0" start={c(4, 0.7)} out={c(5, 0)} size={52} />
      {/* last warning */}
      <Strip items={['−1', '0', '1', '2', '3']} x={X0} y={250} start={(j) => c(5, 0.1 + 0.07 * j)} />
      <div style={{ position: 'absolute', left: X0 + 3 * 108 + 20, top: 175, fontSize: 80, fontWeight: 900, color: GOLD, ...fadeUp(f, c(5, 0.5)) }}>?</div>
      <Chip x={X0} y={380} start={c(5, 0.7)} color={GOLD} size={48}>lucky</Chip>
      <Stage>
        <Fig k={sc.k} dot={sc.moving ? 0 : pop(f, sc.since)} dip={sc.dip} region={1} o={figO}>
          {sc.k < -1.99 && !sc.moving && <Tag p={[FX(4.5), FY(3.6)]} text="parallel" bg={RED} size={42} />}
        </Fig>
      </Stage>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={960} y={110} w={900} start={4} size={48}>
        For how many integers k does the system <Mark on={c(0, 0.45)}>{T('x+ky=4', 52)}</Mark>, <Mark on={c(0, 0.8)}>{T('kx+9y=12', 52)}</Mark> have at least one solution with{' '}
        <Mark on={c(1, 0.3)}>{T('x>2', 52)}</Mark> and <Mark on={c(1, 0.65)}>{T('y>0', 52)}</Mark>?
      </Card>
      <Stage>
        <Fig g={VAR} k={0} lo={0} dot={0} region={1} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={960} y={100} w={900} start={4} size={42}>
        For how many integers k does {T('x+ky=4', 46)}, {T('kx+9y=12', 46)} have a solution with {T('x>2', 46)} and {T('y>0', 46)}?
      </Card>
      <Countdown scene={scene} seconds={5} x={1410} y={600} tick={TICK} />
      <Stage>
        <Fig g={VAR} k={0} lo={0} dot={0} region={ease(f, 2, 10)} />
      </Stage>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const stops: [number, number][] = [[c(3, 0.2), -1], [c(3, 0.35), 0], [c(3, 0.5), 1], [c(3, 0.65), 2], [c(4, 0.55), 3]];
  const sc = kSched(f, stops, VAR);
  const twelve = f >= c(0, 0.7) ? gk('12') : '12';
  const o3 = c(3, 0), o4 = c(4, 0);
  const lo = ease(f, stops[0][0] - 12, 8);
  const kt = ['−2', '−1', '0', '1', '2'];
  return (
    <>
      <EqRow x={980} y={110} tex={`x+ky=4\\;\\xrightarrow{\\times3}\\;3x+3ky=${twelve}`} start={c(0, 0.35)} out={o3} size={50} />
      <EqRow x={980} y={200} tex={`kx+9y=${twelve}`} start={c(0, 0.6)} out={o3} size={50} />
      <EqRow x={980} y={290} tex="3x+3ky=kx+9y" start={c(1, 0.3)} out={o3} size={50} />
      <EqRow x={980} y={380} tex={`${G3}x-3${G3}y=0`.replace('(3-k)x', `${G3}x`)} start={c(1, 0.55)} out={o3} size={50} />
      <EqRow x={980} y={470} tex={`${G3}(x-3y)=0`} start={c(1, 0.8)} out={o3} size={56} />
      <EqRow x={980} y={570} tex="x=3y:\;3y+ky=4\to(k+3)y=4" start={c(2, 0.2)} out={o3} size={46} />
      <EqRow x={980} y={660} tex="y=\dfrac{4}{k+3},\;x=3y=\dfrac{12}{k+3}" start={c(2, 0.6)} out={o3} size={46} />
      <EqRow x={980} y={110} tex="\dfrac{12}{k+3}>2\;\Rightarrow\;0<k+3<6" start={c(3, 0.1)} out={o4} size={50} />
      <EqRow x={980} y={280} tex="k+3:" start={c(3, 0.25)} out={o4} size={48} />
      <Strip items={['1', '2', '3', '4', '5']} x={1200} y={285} pitch={100} size={46} mw={80} start={(j) => c(3, 0.3 + 0.05 * j)} kind={() => 'plain'} out={o4} />
      <EqRow x={980} y={400} tex="k:" start={c(3, 0.55)} out={o4} size={48} />
      <Strip items={kt} x={1200} y={405} pitch={100} size={46} mw={80} start={(j) => c(3, 0.6 + 0.05 * j)} out={o4} />
      <Chip x={1200} y={500} start={c(3, 0.85)} out={o4} color={OK} size={46}>5 values</Chip>
      <Card x={1200} y={590} w={600} start={c(3, 0.8)} out={o4} size={40}>{T('k=-3:\\;0=4', 46)} <Cross s={46} /></Card>
      <EqRow x={980} y={130} tex="x+3y=4" start={c(4, 0.2)} out={c(5, 0)} size={56} />
      <EqRow x={980} y={230} tex="3x+9y=12\;\xrightarrow{\div3}\;x+3y=4" start={c(4, 0.35)} out={c(5, 0)} size={50} />
      <EqRow x={980} y={140} tex="\dfrac52+3\cdot\dfrac12=4" start={c(5, 0.35)} size={52} />
      <EqRow x={980} y={320} tex="\dfrac52>2" start={c(5, 0.55)} size={52} />
      <div style={{ position: 'absolute', left: 1180, top: 352, ...fadeUp(f, c(5, 0.62)) }}><Tick s={60} /></div>
      <EqRow x={1300} y={320} tex="\dfrac12>0" start={c(5, 0.7)} size={52} />
      <div style={{ position: 'absolute', left: 1490, top: 352, ...fadeUp(f, c(5, 0.77)) }}><Tick s={60} /></div>
      <EqRow x={980} y={500} tex="5+1=6" start={c(6, 0.25)} size={64} />
      <Chip x={1400} y={495} start={c(6, 0.5)} color={OK} size={72}>6</Chip>
      <Confetti x={1500} y={520} start={c(6, 0.55)} seed={11} />
      <Chime start={Math.max(0, c(6, 1))} />
      <Card x={980} y={620} w={880} start={c(6, 0.9)} size={40}>formula at {T('k=3', 46)}: {T('x=\\dfrac{12}{6}=2', 46)}, not {T('>2', 46)}</Card>
      <Stage>
        <Fig g={VAR} k={sc.k} lo={lo} dot={sc.moving ? 0 : pop(f, sc.since)} dip={sc.dip} region={1}>
          <circle cx={FX(2.5)} cy={FY(0.5)} r={18 * pop(f, c(5, 0.15))} fill={GRN} stroke="#fff" strokeWidth={4} />
          <Lbl p={[FX(2.5) + 170, FY(0.5) - 50]} text="(5/2, 1/2)" color={GRN} o={ease(f, c(5, 0.2), 8)} />
        </Fig>
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sc = kSched(f, [[c(1, 0.05), 1], [c(1, 0.4), 2]], MAIN);
  const glow = pulse(f, c(1, 0.6), c(1, 0.98)) * 0.4 + 0.5 * ease(f, c(1, 0.6), 12);
  return (
    <>
      <EqRow x={940} y={250} tex={`${G2}(2+k)y=3${G2}`} start={c(0, 0.3)} size={60} />
      <Card x={1060} y={430} w={600} start={c(0, 0.6)} size={56} border={RED}>{T(`${G2}=0\\;?`, 60)}</Card>
      <Stage>
        <Fig k={sc.k} dot={0} region={1} o={ease(f, c(1, 0), 10)}>
          <line x1={FX(1)} y1={FY(1)} x2={FX(3)} y2={FY(0)} stroke={GRN} strokeWidth={22} strokeLinecap="round" opacity={glow} />
        </Fig>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-sub': SolSub,
  'sol1-range': SolRange,
  'sol1-special': SolSpecial,
  'sol2-product': SolProduct,
  'sol2-slide': SolSlide,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the two equations with every k in gold, above the two lines at the k = 1 position. No answer, no k value.
export const Thumb: React.FC = () => {
  const u = (x: number) => 60 + 85 * x, v = (y: number) => 600 - 95 * y;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="f" style={{ color: RED }}>Fit?</span>]}>
      <svg width={620} height={640} viewBox="0 0 620 640">
        <text x={310} y={78} fontSize={72} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={NUNITO}>x + <tspan fill={GOLD}>k</tspan>y = 3</text>
        <text x={310} y={166} fontSize={72} fontWeight={900} textAnchor="middle" fill={C.ink} fontFamily={NUNITO}><tspan fill={GOLD}>k</tspan>x + 4y = 6</text>
        <rect x={10} y={210} width={600} height={420} rx={28} fill="#fff" stroke={C.line} strokeWidth={4} />
        <line x1={u(-0.1)} y1={v(3.1)} x2={u(3.1)} y2={v(-0.1)} stroke={PUR} strokeWidth={16} strokeLinecap="round" />
        <line x1={u(-0.1)} y1={v(1.525)} x2={u(6.1)} y2={v(-0.025)} stroke={BLU} strokeWidth={16} strokeLinecap="round" />
        <circle cx={u(2)} cy={v(1)} r={22} fill={GRN} stroke="#fff" strokeWidth={5} />
      </svg>
    </ThumbFrame>
  );
};
