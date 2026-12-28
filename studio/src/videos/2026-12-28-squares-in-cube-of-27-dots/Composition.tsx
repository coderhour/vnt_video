import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-squares-in-cube-of-27-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const INK = C.ink;
const BLU = C.blue;
const AMB = C.amber;
const MUT = C.muted;
const OK = C.green;
const T = String.raw;
const INF = 1e9;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (the nth match, `skip` = which word of the phrase). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), optionally after a phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    cur = -1;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- 3D figure: one projection everywhere ----------
type V3 = [number, number, number];
const P3 = (p: V3): [number, number] => [160 + 170 * p[0] + 75 * p[1], 800 - 45 * p[1] - 170 * p[2]];
const S2 = (p: V3) => P3(p).join(',');

const useO = (t: number, out?: number, dur = 10) => {
  const f = useCurrentFrame();
  return ease(f, t, dur) * (out === undefined ? 1 : fadeTo(f, out, 0, dur));
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {children}
  </svg>
);
/** An svg layer that fades in at t and (optionally) out at `out`. */
const G: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const o = useO(t, out);
  return o <= 0 ? null : (
    <Svg>
      <g opacity={o}>{children}</g>
    </Svg>
  );
};

/** The 27 dots. `hole` = frame the center dot blinks red and leaves an empty ring; `scale` shrinks it into the bottom-left corner. */
const Cube: React.FC<{ dim?: number; hole?: number; scale?: number }> = ({ dim = 1, hole, scale = 1 }) => {
  const f = useCurrentFrame();
  const dots: V3[] = [];
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) dots.push([x, y, z]);
  const lines: [V3, V3][] = [];
  for (const [x, y, z] of dots) {
    if (x < 2) lines.push([[x, y, z], [x + 1, y, z]]);
    if (y < 2) lines.push([[x, y, z], [x, y + 1, z]]);
    if (z < 2) lines.push([[x, y, z], [x, y, z + 1]]);
  }
  const E: V3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]];
  const top = (p: V3): V3 => [p[0], p[1], 2];
  const edges: [V3, V3][] = [];
  for (let i = 0; i < 4; i++) edges.push([E[i], E[(i + 1) % 4]], [top(E[i]), top(E[(i + 1) % 4])], [E[i], top(E[i])]);
  const cen = P3([1, 1, 1]);
  const gone = hole !== undefined && f >= hole;
  const blink = hole !== undefined && f >= hole && f < hole + 30;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${scale})`, transformOrigin: '0px 860px' }}>
      <Svg>
        <g opacity={dim}>
          {lines.map(([a, b], i) => (
            <line key={i} x1={P3(a)[0]} y1={P3(a)[1]} x2={P3(b)[0]} y2={P3(b)[1]} stroke="#e4e4e4" strokeWidth={2.5} />
          ))}
          {edges.map(([a, b], i) => (
            <line key={i} x1={P3(a)[0]} y1={P3(a)[1]} x2={P3(b)[0]} y2={P3(b)[1]} stroke="#bbb" strokeWidth={3.5} />
          ))}
          {dots.map((p, i) => {
            const isC = p[0] === 1 && p[1] === 1 && p[2] === 1;
            if (isC && gone) return blink ? <circle key={i} cx={cen[0]} cy={cen[1]} r={11 + 12 * Math.sin(Math.PI * ((f - (hole ?? 0)) / 30))} fill={RED} /> : <circle key={i} cx={cen[0]} cy={cen[1]} r={15} fill="#fff" stroke="#e5484d" strokeWidth={5} strokeDasharray="7 5" />;
            return <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={11} fill="#333" opacity={0.82 - 0.17 * p[1]} />;
          })}
        </g>
      </Svg>
    </div>
  );
};

/** Right-angle mark drawn in 3D (projected): at corner c between neighbours a and b. */
const raPath = (a: [number, number], c: [number, number], b: [number, number], s = 36) => {
  const da = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1;
  const db = Math.hypot(b[0] - c[0], b[1] - c[1]) || 1;
  const p1: [number, number] = [c[0] + ((a[0] - c[0]) / da) * s, c[1] + ((a[1] - c[1]) / da) * s];
  const p3: [number, number] = [c[0] + ((b[0] - c[0]) / db) * s, c[1] + ((b[1] - c[1]) / db) * s];
  const p2: [number, number] = [p1[0] + p3[0] - c[0], p1[1] + p3[1] - c[1]];
  return `M${p1} L${p2} L${p3}`;
};

const Poly3: React.FC<{ p: V3[]; t?: number; out?: number; color?: string; fill?: number; w?: number; dash?: string; mark?: number; markT?: number; sides?: number[]; sideColor?: string }> = ({
  p, t = 0, out, color = VIO, fill = 0.2, w = 7, dash, mark, markT, sides = [], sideColor = GRN,
}) => {
  const sc = p.map(P3);
  return (
    <>
      <G t={t} out={out}>
        <polygon points={p.map(S2).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
        {sides.map((i) => (
          <line key={i} x1={sc[i][0]} y1={sc[i][1]} x2={sc[(i + 1) % 4][0]} y2={sc[(i + 1) % 4][1]} stroke={sideColor} strokeWidth={w + 4} strokeLinecap="round" />
        ))}
      </G>
      {mark !== undefined && (
        <G t={markT ?? t} out={out}>
          <path d={raPath(sc[(mark + 3) % 4], sc[mark], sc[(mark + 1) % 4])} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </G>
      )}
    </>
  );
};

const Seg3: React.FC<{ a: V3; b: V3; t?: number; out?: number; color?: string; w?: number; dash?: string; arrow?: boolean }> = ({ a, b, t = 0, out, color = GRN, w = 8, dash, arrow }) => {
  const [x1, y1] = P3(a);
  const [x2, y2] = P3(b);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  return (
    <G t={t} out={out}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {arrow && <path d={`M${x2},${y2} l${-30 * Math.cos(ang - 0.5)},${-30 * Math.sin(ang - 0.5)} M${x2},${y2} l${-30 * Math.cos(ang + 0.5)},${-30 * Math.sin(ang + 0.5)}`} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none" />}
    </G>
  );
};

/** A whole layer of the block, tinted. axis 0/1/2 = x/y/z, k = 0..2. */
const Plane3: React.FC<{ axis: 0 | 1 | 2; k: number; t?: number; out?: number; color?: string; fill?: number }> = ({ axis, k, t = 0, out, color = GRN, fill = 0.22 }) => {
  const corner = (a: number, b: number): V3 => {
    const o = [0, 1, 2].filter((i) => i !== axis);
    const v: V3 = [0, 0, 0];
    v[axis] = k;
    v[o[0]] = a * 2;
    v[o[1]] = b * 2;
    return v;
  };
  const ps = [corner(0, 0), corner(1, 0), corner(1, 1), corner(0, 1)];
  return (
    <G t={t} out={out}>
      <polygon points={ps.map(S2).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={4} strokeLinejoin="round" />
    </G>
  );
};

const Ring3: React.FC<{ pts: V3[]; t?: number; out?: number; color?: string; r?: number }> = ({ pts, t = 0, out, color = VIO, r = 19 }) => (
  <G t={t} out={out}>
    {pts.map((p, i) => (
      <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={r} fill="none" stroke={color} strokeWidth={5} />
    ))}
  </G>
);

const Cross: React.FC<{ x: number; y: number; t: number; out?: number; size?: number }> = ({ x, y, t, out, size = 60 }) => (
  <G t={t} out={out}>
    <path d={`M${x - size},${y - size} L${x + size},${y + size} M${x + size},${y - size} L${x - size},${y + size}`} stroke={RED} strokeWidth={14} strokeLinecap="round" />
  </G>
);

// ---------- one flat layer seen straight on (3 x 3 dots) ----------
type Ins = { ox: number; oy: number; s: number; flip?: boolean };
const INF_: Ins = { ox: 1180, oy: 260, s: 130, flip: true };
const ip = (I: Ins, a: number, b: number): [number, number] => [I.ox + I.s * a, I.oy + I.s * (I.flip ? 2 - b : b)];

const IDots: React.FC<{ I?: Ins; gap?: [number, number]; t?: number; out?: number }> = ({ I = INF_, gap, t = 0, out }) => (
  <G t={t} out={out}>
    {[0, 1, 2].flatMap((a) =>
      [0, 1, 2].map((b) => (
        <g key={`${a}-${b}`}>
          {a < 2 && <line x1={ip(I, a, b)[0]} y1={ip(I, a, b)[1]} x2={ip(I, a + 1, b)[0]} y2={ip(I, a + 1, b)[1]} stroke="#e4e4e4" strokeWidth={3} />}
          {b < 2 && <line x1={ip(I, a, b)[0]} y1={ip(I, a, b)[1]} x2={ip(I, a, b + 1)[0]} y2={ip(I, a, b + 1)[1]} stroke="#e4e4e4" strokeWidth={3} />}
        </g>
      )),
    )}
    {[0, 1, 2].flatMap((a) =>
      [0, 1, 2].map((b) =>
        gap && gap[0] === a && gap[1] === b ? (
          <circle key={`d${a}-${b}`} cx={ip(I, a, b)[0]} cy={ip(I, a, b)[1]} r={15} fill="#fff" stroke="#e5484d" strokeWidth={5} strokeDasharray="7 5" />
        ) : (
          <circle key={`d${a}-${b}`} cx={ip(I, a, b)[0]} cy={ip(I, a, b)[1]} r={12} fill="#333" opacity={0.75} />
        ),
      ),
    )}
  </G>
);
const ISeg: React.FC<{ I?: Ins; a: [number, number]; b: [number, number]; t?: number; out?: number; color?: string; w?: number; dash?: string }> = ({ I = INF_, a, b, t = 0, out, color = VIO, w = 9, dash }) => (
  <G t={t} out={out}>
    <line x1={ip(I, a[0], a[1])[0]} y1={ip(I, a[0], a[1])[1]} x2={ip(I, b[0], b[1])[0]} y2={ip(I, b[0], b[1])[1]} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
  </G>
);
const IPoly: React.FC<{ I?: Ins; p: [number, number][]; t?: number; out?: number; color?: string; fill?: number; w?: number; dash?: string }> = ({ I = INF_, p, t = 0, out, color = VIO, fill = 0.2, w = 7, dash }) => (
  <G t={t} out={out}>
    <polygon points={p.map(([a, b]) => ip(I, a, b).join(',')).join(' ')} fill={color} fillOpacity={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} />
  </G>
);
const IRing: React.FC<{ I?: Ins; pts: [number, number][]; t: number; out?: number; color?: string }> = ({ I = INF_, pts, t, out, color = VIO }) => (
  <G t={t} out={out}>
    {pts.map(([a, b], i) => <circle key={i} cx={ip(I, a, b)[0]} cy={ip(I, a, b)[1]} r={24} fill="none" stroke={color} strokeWidth={6} />)}
  </G>
);
const IRight: React.FC<{ I?: Ins; a: [number, number]; c: [number, number]; b: [number, number]; t: number; out?: number }> = ({ I = INF_, a, c, b, t, out }) => (
  <G t={t} out={out}>
    <path d={raPath(ip(I, a[0], a[1]), ip(I, c[0], c[1]), ip(I, b[0], b[1]), 32)} fill="none" stroke={INK} strokeWidth={5} />
  </G>
);

// ---------- text helpers ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 14}px)`, pointerEvents: 'none' }}>{children}</div>
  );
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; t?: number; out?: number; center?: boolean }> = ({ x, y, tex, size = 60, color = INK, t = 0, out, center }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  </H>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, w, center, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: Math.max(48, size), fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; t?: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, t = 0, out, border, size = 48, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '16px 32px', fontSize: Math.max(48, size), fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Pill: React.FC<{ x: number; y: number; t: number; out?: number; color: string; soft?: boolean; children: React.ReactNode }> = ({ x, y, t, out, color, soft, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: 50, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  </H>
);
const InlinePill: React.FC<{ color: string; children: React.ReactNode }> = ({ color, children }) => (
  <span style={{ display: 'inline-block', background: color, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 48, fontWeight: 900, marginTop: 8 }}>{children}</span>
);
/** Highlighted run of text from frame t on. */
const Hl: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  return <span style={{ background: f >= t ? 'rgba(123,97,255,0.22)' : 'transparent', borderRadius: 10, padding: '0 6px' }}>{children}</span>;
};
const Chime: React.FC<{ frame: number }> = ({ frame }) => (
  <Sequence from={frame} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));
const win = (i: number, t0: number, d: number): { t: number; out: number } => ({ t: t0 + i * d, out: t0 + (i + 1) * d - 2 });

/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
type Part = [string, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

// ---------- choices + question card ----------
const CH = ['36', '45', '54', '63', '72'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; hi?: Record<number, number>; glow?: [number, number] }> = ({ x, y, start = 0, hi = {}, glow }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {CH.map((c, i) => {
        const gl = glow && glow[0] === i ? ease(f, glow[1], 14) : 0;
        const h = hi[i] !== undefined ? pulse(f, hi[i], 50) : 0;
        return (
          <div key={i} style={{ position: 'relative', width: 172, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start, 10), background: gl > 0 ? `rgba(33,196,93,${0.18 + 0.4 * gl})` : h > 0 ? `rgba(123,97,255,${0.16 * h})` : C.card, border: gl > 0 ? `5px solid ${OK}` : h > 0 ? `5px solid ${VIO}` : '5px solid transparent', borderRadius: 22, padding: '8px 0', fontSize: 50, fontWeight: 800, boxShadow: gl > 0 ? `0 0 ${34 * gl}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: MUT, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Ul: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const on = f >= from && f < to;
  return <span style={{ textDecoration: on ? 'underline' : 'none', textDecorationColor: VIO, textDecorationThickness: 6, textUnderlineOffset: 9 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w?: number; u1?: [number, number]; u2?: [number, number] }> = ({ x = 980, y = 130, w = 900, u1 = [INF, INF], u2 = [INF, INF] }) => (
  <Card x={x} y={y} w={w} t={0} size={48}>
    <div>
      The 27 points <Tex tex={T`(x,y,z)`} size={56} /> with each of <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`x,\ y,\ z`} size={56} /></span> equal to 0, 1 or 2 are marked.{' '}
      <Ul from={u1[0]} to={u1[1]}>How many squares have all four vertices among the marked points?</Ul>{' '}
      <Ul from={u2[0]} to={u2[1]}>The sides of a square do not have to be parallel to an axis.</Ul>
    </div>
  </Card>
);
const VCard: React.FC<{ x?: number; y?: number; w?: number; t?: number }> = ({ x = 980, y = 300, w = 900, t = 0 }) => (
  <Card x={x} y={y} w={w} t={t} size={48}>
    The center dot <Tex tex={T`(1,1,1)`} size={56} /> is taken away. How many squares have all four vertices among the 26 marked points left?
  </Card>
);
const QY = 130;
const CY = 610; // choice row under the question card

/** x, y, z legend in the empty top-left corner; each arrow shows when its letter is said. */
const Axes: React.FC<{ tx: number; ty: number; tz: number; out?: number }> = ({ tx, ty, tz, out }) => (
  <>
    <G t={tx} out={out}><path d="M130,310 L330,310 M310,296 L330,310 L310,324" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" /></G>
    <G t={ty} out={out}><path d="M130,310 L240,244 M218,244 L240,244 L232,266" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" /></G>
    <G t={tz} out={out}><path d="M130,310 L130,180 M116,202 L130,180 L144,202" stroke={INK} strokeWidth={6} strokeLinecap="round" fill="none" /></G>
    <Tag x={346} y={274} t={tx} out={out} size={54}>x</Tag>
    <Tag x={254} y={196} t={ty} out={out} size={54}>y</Tag>
    <Tag x={150} y={132} t={tz} out={out} size={54}>z</Tag>
  </>
);

// ---------- the squares on the cube ----------
const SMALL: V3[] = [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]];
const BIG: V3[] = [[0, 0, 0], [2, 0, 0], [2, 0, 2], [0, 0, 2]];
const TILT: V3[] = [[1, 0, 0], [2, 0, 1], [1, 0, 2], [0, 0, 1]];
const TRY: V3[] = [[0, 0, 0], [1, 1, 0], [2, 1, 1], [1, 0, 1]];
const ALL27: V3[] = [];
for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 3; z++) ALL27.push([x, y, z]);

const Icon: React.FC<{ k: 0 | 1 | 2; w?: number; color?: string; op?: number }> = ({ k, w = 150, color, op = 1 }) => (
  <svg width={w} height={(w * 90) / 150} viewBox="0 0 150 90" style={{ opacity: op, flex: 'none' }}>
    {k === 0 && <rect x={55} y={25} width={40} height={40} fill={color ?? GRN} fillOpacity={0.25} stroke={color ?? GRN} strokeWidth={6} />}
    {k === 1 && <rect x={35} y={5} width={80} height={80} fill={color ?? VIO} fillOpacity={0.22} stroke={color ?? VIO} strokeWidth={6} />}
    {k === 2 && <polygon points="75,5 115,45 75,85 35,45" fill={color ?? VIO} fillOpacity={0.22} stroke={color ?? VIO} strokeWidth={6} strokeLinejoin="round" />}
  </svg>
);

// ================= scenes =================
const Intro: SceneComponent = ({ scene: s }) => {
  const tq = wf(s, 0, 'how many');
  const ts = wf(s, 1, 'stand');
  const end = endOf(s, 1);
  return (
    <>
      <Cube />
      <Tag x={720} y={250} t={tq} out={at(s, 1, 0)} size={80}>How many squares?</Tag>
      <Poly3 p={TILT} t={ts} out={end} />
      <G t={ts} out={end}>
        <path d="M330,872 L330,826 M312,846 L330,824 L348,846" stroke={RED} strokeWidth={9} strokeLinecap="round" fill="none" />
      </G>
      <Tag x={720} y={250} t={wf(s, 1, 'careful')} out={end} size={72} color={VIO}>Careful: tilted!</Tag>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const [tx, ty, tz] = sq(s, 0, 'x y z');
  const hi = {
    0: wf(s, 3, 'choice a'), 1: wf(s, 3, 'choice b'), 2: wf(s, 3, 'choice c'),
    3: wf(s, 4, 'choice d'), 4: wf(s, 4, 'choice e'),
  };
  return (
    <>
      <Cube />
      <QCard y={QY} u1={[wf(s, 1, 'all four'), at(s, 2, 0)]} u2={[at(s, 2, 0), at(s, 3, 0)]} />
      <ChoiceRow x={980} y={CY} start={8} hi={hi} />
      <Axes tx={tx} ty={ty} tz={tz} out={at(s, 1, 0)} />
      <Tag x={380} y={180} t={wf(s, 0, 'each coordinate')} out={at(s, 1, 0)} size={48} color={MUT}>each 0, 1 or 2</Tag>
      <Ring3 pts={ALL27} t={wf(s, 0, 'dots')} out={at(s, 1, 0)} color={BLU} r={20} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Cube />
    <QCard y={QY} />
    <ChoiceRow x={980} y={CY} />
    <Tx x={980} y={705} tex={T`3\times3\times3`} size={64} t={wf(s, 0, 'three by three')} />
    <Ring3 pts={SMALL} t={wf(s, 1, 'form a square')} out={at(s, 1, 0.95)} color={GRN} r={20} />
    <Tag x={980} y={790} t={wf(s, 1, 'even tilted')} size={52} color={VIO}>tilted ones count too</Tag>
  </>
);

const Try1: SceneComponent = ({ scene: s }) => (
  <>
    <Cube scale={0.6} />
    <QCard x={440} y={QY} />
    <ChoiceRow x={440} y={CY} />
    <Countdown scene={s} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Layer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const spots: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const sm = ([a, b]: [number, number]): [number, number][] => [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]];
  const t0 = wf(s, 1, 'slide');
  const d = Math.max(1, Math.round((wf(s, 1, 'four') - t0) / 3));
  const k = Math.max(0, Math.min(3, Math.floor((f - t0) / d)));
  const L2 = at(s, 2, 0);
  const L3 = at(s, 3, 0);
  const L6 = at(s, 6, 0);
  const tLayer = wf(s, 0, 'single flat');
  const tFour = wf(s, 4, 'all four');
  const [e4, e1a, e1b, e6] = sq(s, 7, 'four one one six');
  const tilt = (t: number, out?: number, w = 9) => <IPoly p={[[1, 0], [2, 1], [1, 2], [0, 1]]} t={t} out={out} fill={0.2} w={w} />;
  return (
    <>
      <Cube />
      {/* L0 the front wall lights up and is copied to the inset */}
      <Plane3 axis={1} k={0} t={tLayer} out={wf(s, 1, 'small')} />
      <IDots t={tLayer} />
      <Tag x={1180} y={160} t={tLayer} out={L2} size={52} color={MUT}>one flat layer</Tag>
      {/* L1 small squares */}
      {f >= t0 && spots.slice(0, k).map((sp, i) => <IPoly key={i} p={sm(sp)} color={GRN} fill={0.14} w={3} out={L2} />)}
      <IPoly p={sm(spots[k])} t={t0} out={L2} color={GRN} fill={0.28} w={9} />
      <Tag x={1500} y={290} t={wf(s, 1, 'side one')} out={L2} size={56} color={GRN}>side 1</Tag>
      <Tag x={1500} y={380} t={t0} out={L2} size={84} color={GRN}>×{k + 1}</Tag>
      {/* L2 big square */}
      <IPoly p={[[0, 0], [2, 0], [2, 2], [0, 2]]} t={wf(s, 2, 'big')} out={L6} color={VIO} fill={0.1} w={7} />
      <Tag x={1500} y={290} t={wf(s, 2, 'side two')} out={L3} size={56} color={VIO}>side 2</Tag>
      <Tag x={1500} y={380} t={wf(s, 2, 'big')} out={L3} size={84} color={VIO}>×1</Tag>
      {/* L3 the tilted one */}
      <IRing pts={[[1, 0], [2, 1], [1, 2], [0, 1]]} t={wf(s, 3, 'sneaky')} out={wf(s, 3, 'join')} />
      <Ring3 pts={TILT} t={wf(s, 3, 'sneaky')} out={wf(s, 3, 'join')} />
      {tilt(wf(s, 3, 'join'), L6)}
      <Poly3 p={TILT} t={wf(s, 3, 'join')} mark={0} markT={wf(s, 5, 'right angle')} />
      <Tag x={1500} y={290} t={wf(s, 3, 'join')} out={L6} size={56} color={VIO}>tilted</Tag>
      {/* L4 each side is the diagonal of a small square */}
      {spots.map((sp, i) => <IPoly key={i} p={sm(sp)} t={wf(s, 4, 'diagonal')} out={at(s, 5, 0)} color={GRN} fill={0.08} w={3} />)}
      {([[1, 0], [2, 1], [1, 2], [0, 1]] as [number, number][]).map((p, i, A) => (
        <ISeg key={i} a={p} b={A[(i + 1) % 4]} t={tFour} out={at(s, 5, 0)} color={GRN} w={12} />
      ))}
      <Tag x={1500} y={380} t={tFour} out={at(s, 5, 0)} size={52} color={GRN}>sides equal</Tag>
      {/* L5 45 + 45 */}
      <ISeg a={[1, 0]} b={[1, 1]} t={wf(s, 5, 'corner')} out={L6} color={BLU} w={7} dash="12 9" />
      <IRight a={[0, 1]} c={[1, 0]} b={[2, 1]} t={wf(s, 5, 'right angle')} out={L6} />
      <EqSplit x={1180} y={590} end={L6} parts={[
        ['45^\\circ', wf(s, 5, 'forty')], ['+', wf(s, 5, 'plus')], ['45^\\circ', wf(s, 5, 'forty five', 0, 1)], ['=90^\\circ', wf(s, 5, 'right angle')],
      ]} />
      {/* L6 a knight-move side needs 3 steps of room */}
      <ISeg a={[0, 0]} b={[1, 2]} t={wf(s, 6, 'tilt')} out={at(s, 7, 0)} color={RED} w={12} />
      <IPoly p={[[0, 0], [1, 2], [3, 1], [2, -1]]} t={wf(s, 6, 'three')} out={at(s, 7, 0)} color={RED} fill={0.05} w={6} dash="14 10" />
      <IPoly p={[[0, -1], [3, -1], [3, 2], [0, 2]]} t={wf(s, 6, 'three')} out={at(s, 7, 0)} color={MUT} fill={0} w={4} dash="6 8" />
      <Tag x={1500} y={190} t={wf(s, 6, 'three')} out={at(s, 7, 0)} size={56} color={RED}>3 steps</Tag>
      <Cross x={ip(INF_, 3, 1)[0]} y={ip(INF_, 3, 1)[1]} t={wf(s, 6, 'only have')} out={at(s, 7, 0)} size={30} />
      {/* L7 total per layer */}
      {spots.map((sp, i) => <IPoly key={i} p={sm(sp)} t={e4} color={GRN} fill={0.1} w={3} />)}
      <IPoly p={[[0, 0], [2, 0], [2, 2], [0, 2]]} t={e1a} color={VIO} fill={0.06} w={5} />
      {tilt(e1b, undefined, 8)}
      <EqSplit x={980} y={640} parts={[['4', e4], ['+1', e1a], ['+1', e1b], ['=6', e6]]} size={72} />
      <Tag x={980} y={740} t={e6} size={64} color={GRN}>6 per layer</Tag>
    </>
  );
};

const Layers: SceneComponent = ({ scene: s }) => {
  const [t3a, t3b] = sq(s, 1, 'three three');
  const t9 = wf(s, 2, 'nine');
  const start = at(s, 1, 0.05);
  const d = Math.max(4, Math.round((lineEnd(s, 1) - start) / 9));
  const axes = [2, 1, 0] as const;
  return (
    <>
      <Cube />
      <Card x={1440} y={290} w={440} t={at(s, 0, 0.3)} size={56}>6 per layer</Card>
      {Array.from({ length: 9 }).map((_, i) => {
        const w = win(i, start, d);
        return <Plane3 key={i} axis={axes[Math.floor(i / 3)]} k={i % 3} t={w.t} out={w.out} color={[GRN, BLU, AMB][Math.floor(i / 3)]} fill={0.28} />;
      })}
      <EqSplit x={980} y={150} parts={[['3', t3a], ['\\times3', t3b], ['=9', t9]]} size={80} />
      <Card x={980} y={290} w={420} t={wf(s, 2, 'nine layers')} size={56}>9 layers</Card>
      <Plane3 axis={1} k={0} t={wf(s, 2, 'because')} />
      <Poly3 p={SMALL} t={wf(s, 2, 'because')} />
      <Tag x={980} y={450} t={wf(s, 2, 'single flat')} size={64} color={VIO}>only 1 layer</Tag>
    </>
  );
};

const Outside: SceneComponent = ({ scene: s }) => {
  const L2 = at(s, 2, 0);
  const L3 = at(s, 3, 0);
  const a1: V3 = [1, 1, 0];
  const a2: V3 = [1, 0, 1];
  const o: V3 = [0, 0, 0];
  const tE = wf(s, 1, 'each one');
  const tShared = wf(s, 3, 'shared');
  const [pl, pf, pu] = [wf(s, 1, 'left'), wf(s, 1, 'front'), wf(s, 1, 'up')];
  const tBr = wf(s, 2, 'because');
  return (
    <>
      <Cube />
      <Poly3 p={TRY} t={wf(s, 0, 'slant')} color={RED} fill={0.06} w={6} dash="14 10" />
      <Tag x={720} y={250} t={wf(s, 0, 'slant')} out={at(s, 1, 0)} size={72} color={RED}>a try: ?</Tag>
      {/* L1 two sides from one corner */}
      <Seg3 a={o} b={a1} t={wf(s, 1, 'two sides')} color={BLU} w={10} arrow />
      <Seg3 a={o} b={a2} t={wf(s, 1, 'two sides')} color={AMB} w={10} arrow />
      {[[tE, L2], [L3 + 10, INF]].map(([t, out]) => (
        <div key={t}>
          <Tag x={980} y={150} t={t} out={out} size={50} color={BLU}>side 1: <Hl t={wf(s, 3, 'each moves')}>right 1</Hl>, back 1</Tag>
          <Tag x={980} y={225} t={t} out={out} size={50} color={AMB}>side 2: <Hl t={wf(s, 3, 'each moves')}>right 1</Hl>, up 1</Tag>
        </div>
      ))}
      <Pill x={980} y={360} t={pl} color={BLU}>left-right</Pill>
      <Pill x={980} y={450} t={pf} color={VIO}>front-back</Pill>
      <Pill x={980} y={540} t={pu} color={GRN}>up-down</Pill>
      {/* L2 the block is only 2 wide */}
      <Card x={980} y={150} w={900} t={wf(s, 2, 'in each direction')} out={L3} size={56}>side 1 + side 2 ≤ 2 steps</Card>
      <G t={tBr}>
        <path d="M310,352 L310,335 L650,335 L650,352" stroke={MUT} strokeWidth={6} fill="none" strokeLinecap="round" />
      </G>
      <Tag x={480} y={268} t={tBr} size={54} color={MUT} center>2 steps wide</Tag>
      {/* L3 shared */}
      <Seg3 a={o} b={[1, 0, 0]} t={tShared} color={VIO} w={16} />
      <Pill x={1380} y={360} t={tShared} color={OK}>shared</Pill>
    </>
  );
};

const Balance: React.FC<{ tb: number; tl: number; tr: number; out?: number }> = ({ tb, tl, tr, out }) => (
  <>
    <G t={tb} out={out}>
      <line x1={1070} y1={330} x2={1650} y2={330} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <polygon points="1360,296 1336,330 1384,330" fill={INK} />
      <line x1={1070} y1={330} x2={1070} y2={430} stroke={MUT} strokeWidth={5} />
      <line x1={1650} y1={330} x2={1650} y2={430} stroke={MUT} strokeWidth={5} />
    </G>
    <Card x={900} y={430} w={340} t={tl} out={out} size={56}><div style={{ textAlign: 'center' }}><Tex tex={T`\text{diagonal}^2`} size={56} /></div></Card>
    <Card x={1430} y={430} w={440} t={tr} out={out} size={56}><div style={{ textAlign: 'center' }}><Tex tex={T`\text{side}^2+\text{side}^2`} size={56} /></div></Card>
    <Tag x={1335} y={440} t={tr} out={out} size={80} center>=</Tag>
  </>
);

const Shared: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i, 0);
  const mid = P3([1, 0.5, 0.5]);
  const rowTag = (y: number, t: number, out: number, tex: string, color = INK) => <Tx x={980} y={y} tex={tex} size={60} t={t} out={out} color={color} />;
  const [tl, tr] = [wf(s, 0, 'diagonal'), wf(s, 0, 'two sides')];
  return (
    <>
      <Cube />
      <Poly3 p={TRY} color={RED} fill={0.05} w={6} dash="14 10" out={L(5)} />
      <Seg3 a={[0, 0, 0]} b={[2, 1, 1]} t={tl} out={L(5)} color={VIO} w={9} />
      <Balance tb={wf(s, 0, 'pythagoras')} tl={tl} tr={tr} out={L(5)} />
      {/* L1 a direction used by one side */}
      <Tag x={980} y={560} t={wf(s, 1, 'only one')} out={L(2)} size={50} color={MUT}>used by one side</Tag>
      {rowTag(630, wf(s, 1, 'adds'), L(2), T`\text{back: }1=1`)}
      {rowTag(710, wf(s, 1, 'both'), L(2), T`\text{up: }1=1`)}
      {/* L2-L3 a shared direction */}
      <Tag x={980} y={560} t={wf(s, 2, 'shared')} out={L(4)} size={56} color={VIO}>shared</Tag>
      {rowTag(640, wf(s, 2, 'sides give'), L(4), T`\text{sides: }1^2+1^2=2`)}
      {rowTag(720, wf(s, 3, 'diagonal'), L(4), T`(1+1)^2=4\text{ or }(1-1)^2=0`)}
      {/* L4 pairs */}
      {rowTag(560, wf(s, 4, 'each four'), L(5), T`\text{one shared: }4\text{ or }0\neq2`, RED)}
      {rowTag(640, wf(s, 4, 'a zero'), L(5), T`\text{two shared: }4+0=2+2`, OK)}
      {rowTag(720, wf(s, 4, 'come in pairs'), L(5), T`\text{three: }4\text{s and }0\text{s}\neq6`, RED)}
      <Tx x={700} y={330} tex={T`6\neq4`} size={64} t={wf(s, 4, 'balance')} out={L(5)} color={RED} />
      <Cross x={mid[0]} y={mid[1]} t={wf(s, 4, 'balance')} out={L(5)} size={50} />
      {/* L5 the tilted front-wall square */}
      <Poly3 p={TILT} t={wf(s, 5, 'two are shared')} mark={0} sides={[0, 3]} />
      <Pill x={980} y={160} t={wf(s, 5, 'two are shared')} out={L(6)} color={BLU}>left-right</Pill>
      <Pill x={1380} y={160} t={wf(s, 5, 'two are shared')} out={L(6)} color={OK}>shared</Pill>
      <Pill x={980} y={260} t={wf(s, 5, 'two are shared')} out={L(6)} color={GRN}>up-down</Pill>
      <Pill x={1380} y={260} t={wf(s, 5, 'two are shared')} out={L(6)} color={OK}>shared</Pill>
      <Pill x={980} y={360} t={wf(s, 5, 'last direction')} out={L(6)} color={VIO}>front-back</Pill>
      <Pill x={1380} y={360} t={wf(s, 5, 'only one')} out={L(6)} color={MUT} soft>empty</Pill>
      {/* L6 neither moves */}
      <Tx x={980} y={190} tex={T`\text{front-back: }0\text{ and }0`} size={64} t={wf(s, 6, 'neither')} />
      <Plane3 axis={1} k={0} t={wf(s, 6, 'flat')} />
      <Tag x={980} y={300} t={wf(s, 6, 'flat')} size={80} color={GRN}>flat</Tag>
    </>
  );
};

const Tri: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <svg width={110} height={90} viewBox="0 0 110 90" style={{ flex: 'none' }}>
    <polygon points={`6,${84} ${6 + a * 38},84 ${6 + a * 38},${84 - b * 38}`} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />
  </svg>
);

const None: SceneComponent = ({ scene: s }) => {
  const L1 = at(s, 1, 0);
  const L2 = at(s, 2, 0);
  const rows: [number, number, string, string][] = [
    [1, 1, 'root two', T`\sqrt{1^2+1^2}=\sqrt2`],
    [1, 2, 'root five', T`\sqrt{1^2+2^2}=\sqrt5`],
    [2, 2, 'root eight', T`\sqrt{2^2+2^2}=\sqrt8`],
  ];
  return (
    <>
      <Cube />
      <Seg3 a={[0, 0, 0]} b={[1, 0, 0]} t={wf(s, 0, 'two sides')} out={L2} color={BLU} w={10} arrow />
      <Seg3 a={[0, 0, 0]} b={[0, 1, 1]} t={wf(s, 0, 'two sides')} out={L2} color={AMB} w={10} arrow />
      {/* L0 three directions dealt to two sides */}
      <Card x={980} y={140} w={360} t={wf(s, 0, 'two sides')} out={L1}>
        <div style={{ color: BLU }}>side 1</div>
        <InlinePill color={BLU}>left-right</InlinePill>
      </Card>
      <Card x={1380} y={140} w={500} t={wf(s, 0, 'two sides')} out={L1}>
        <div style={{ color: AMB }}>side 2</div>
        <div><InlinePill color={VIO}>front-back</InlinePill></div>
        <div><InlinePill color={GRN}>up-down</InlinePill></div>
      </Card>
      <Tag x={980} y={380} t={wf(s, 0, 'so one')} out={L1} size={50} color={VIO}>1 direction</Tag>
      <Tag x={1380} y={500} t={wf(s, 0, 'split')} out={L1} size={50} color={VIO}>at most 2 directions</Tag>
      <Tx x={980} y={640} tex={T`\text{length }1\text{ or }2`} size={60} t={wf(s, 0, 'length one')} out={L1} />
      {/* L1 slanted sides */}
      {rows.map(([a, b, ph, tex], i) => (
        <H key={i} t={wf(s, 1, ph)} out={L2}>
          <div style={{ position: 'absolute', left: 980, top: 150 + 120 * i, display: 'flex', alignItems: 'center', gap: 20 }}>
            <Tri a={a} b={b} />
            <Tex tex={tex} size={60} />
          </div>
        </H>
      ))}
      {rows.map((_, i) => <Cross key={i} x={1790} y={195 + 120 * i} t={wf(s, 1, 'none of')} out={L2} size={28} />)}
      <Tag x={980} y={540} t={wf(s, 1, 'none of')} out={L2} size={56} color={RED}>none equals 1 or 2</Tag>
      {/* L2 so both sides are straight */}
      <Poly3 p={BIG} t={wf(s, 2, 'both sides')} mark={0} sides={[0, 3]} />
      <Card x={980} y={260} w={880} t={wf(s, 2, 'that square')} border={OK} size={56}>
        every square is in a layer <span style={{ color: OK }}>✓</span>
      </Card>
    </>
  );
};

const Total: SceneComponent = ({ scene: s }) => {
  const [tn, tx, tf] = sq(s, 0, 'nine six fifty');
  const tc = wf(s, 0, 'is c', 1);
  return (
    <>
      <Cube dim={0.5} />
      <H t={tf}>
        <div style={{ position: 'absolute', left: 1010, top: 160, width: 800, height: 150, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 28, background: C.card }} />
      </H>
      <EqSplit x={1410} y={166} center size={96} lastColor={OK} parts={[['9', tn], ['\\times6', tx], ['=54', tf]]} />
      <ChoiceRow x={980} y={420} glow={[2, tc]} />
      <Tag x={1430} y={530} t={tc} size={72} color={OK} center>✓ C</Tag>
      <Chime frame={lineEnd(s, 0)} />
    </>
  );
};

const Sizes: SceneComponent = ({ scene: s }) => {
  const [p1, n1, v1] = sq(s, 1, 'four nine thirty');
  const o2 = wf(s, 2, 'one big');
  const n2 = wf(s, 2, 'nine big');
  const o3 = wf(s, 2, 'one tilted');
  const n3 = wf(s, 2, 'nine tilted');
  const [a, b, c, e] = sq(s, 3, 'thirty nine nine fifty');
  const row = (y: number, k: 0 | 1 | 2, t: number) => (
    <H t={t}>
      <div style={{ position: 'absolute', left: 980, top: y, width: 170, display: 'flex', justifyContent: 'center' }}><Icon k={k} /></div>
    </H>
  );
  return (
    <>
      <Cube />
      <Poly3 p={SMALL} color={GRN} t={wf(s, 1, 'small')} out={o2} />
      <Poly3 p={BIG} t={o2} out={o3} />
      <Poly3 p={TILT} t={o3} mark={0} />
      {row(165, 0, wf(s, 0, 'sorting'))}
      <EqSplit x={1190} y={170} parts={[['4', p1], ['\\times9', n1], ['=36', v1]]} size={72} />
      {row(305, 1, wf(s, 0, 'sorting'))}
      <EqSplit x={1190} y={310} parts={[['1', o2], ['\\times9', n2], ['=9', n2]]} size={72} />
      {row(445, 2, wf(s, 0, 'sorting'))}
      <EqSplit x={1190} y={450} parts={[['1', o3], ['\\times9', n3], ['=9', n3]]} size={72} />
      <EqSplit x={980} y={620} parts={[['36', a], ['+9', b], ['+9', c], ['=54', e]]} size={80} lastColor={OK} />
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const trap = (y: number, i: number, pill: string, color: string, body: React.ReactNode) => (
    <H t={wf(s, i, 'choice')}>
      <div style={{ position: 'absolute', left: 980, top: y, width: 900, height: 130, boxSizing: 'border-box', background: C.card, border: `5px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', gap: 22, padding: '0 22px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap' }}>
        <span style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 50, fontWeight: 900 }}>{pill}</span>
        {body}
      </div>
    </H>
  );
  return (
    <>
      <Cube />
      {trap(130, 0, 'A 36', RED, <><Tex tex={T`4\times9`} size={56} /><span>small ones only</span></>)}
      {trap(280, 1, 'B 45', RED, <><Tex tex={T`36+9`} size={56} /><span>no tilted</span><Icon k={2} w={100} color={MUT} op={0.7} /></>)}
      {trap(430, 2, 'D 63', RED, <><Tex tex={T`54+9`} size={56} /><Icon k={2} w={100} /><Icon k={2} w={100} /><span>twice</span></>)}
      {trap(580, 3, 'E 72', RED, <><span style={{ textDecoration: 'line-through', textDecorationColor: RED, textDecorationThickness: 6 }}>8 per layer</span><span style={{ color: OK }}>6 per layer</span></>)}
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <Cube hole={wf(s, 0, 'center')} />
    <Tag x={980} y={150} t={wf(s, 0, 'twenty six')} size={84} color={VIO}>26 dots</Tag>
    <VCard t={at(s, 1, 0)} />
  </>
);
const Try2: SceneComponent = ({ scene: s }) => (
  <>
    <Cube scale={0.6} hole={-100} />
    <Tag x={440} y={QY} t={0} size={72} color={VIO}>26 dots</Tag>
    <VCard x={440} y={250} />
    <Countdown scene={s} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i, 0);
  const VI: Ins = { ox: 1180, oy: 360, s: 130, flip: true };
  const [m0, m1, m2] = [0, 1, 2].map((i) => wf(s, 1, 'cross') + i * 22);
  const planes: [0 | 1 | 2, number, string][] = [[2, 0, GRN], [2, 2, GRN], [1, 0, BLU], [1, 2, BLU], [0, 0, AMB], [0, 2, AMB]];
  const d = Math.max(4, Math.round((wf(s, 0, 'six times') - wf(s, 0, 'outside')) / 6));
  const [q0, q1, q2] = sq(s, 0, 'six six thirty', 'their dots');
  const [r3, r2, r6] = sq(s, 4, 'three two six');
  const [u36, , u6, u42] = sq(s, 5, 'thirty plus six forty');
  const sm: [number, number][] = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const sq1 = ([a, b]: [number, number]): [number, number][] => [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]];
  return (
    <>
      <Cube hole={-100} />
      {/* L0 six outside layers */}
      {planes.map(([ax, k, col], i) => {
        const w = win(i, wf(s, 0, 'outside'), d);
        return <Plane3 key={i} axis={ax} k={k} t={w.t} out={w.out} color={col} fill={0.3} />;
      })}
      <EqSplit x={980} y={150} parts={[['6', q0], ['\\times6', q1], ['=36', q2]]} size={72} />
      {/* L1 the three middle layers pass through the ring */}
      <Plane3 axis={2} k={1} t={m0} out={m1} color={RED} fill={0.25} />
      <Plane3 axis={1} k={1} t={m1} out={m2} color={RED} fill={0.25} />
      <Plane3 axis={0} k={1} t={m2} out={L(2)} color={RED} fill={0.25} />
      <Tag x={980} y={240} t={wf(s, 1, 'other three')} out={L(5)} size={52} color={RED}>3 middle layers</Tag>
      <Ring3 pts={[[1, 1, 1]]} t={wf(s, 1, 'lost')} out={L(5)} color={RED} r={24} />
      {/* L2 a middle layer: the four small squares lose their corner */}
      <IDots I={VI} gap={[1, 1]} t={L(2)} out={L(5)} />
      {sm.map((p, i) => <IPoly key={i} I={VI} p={sq1(p)} t={wf(s, 2, 'all four')} out={wf(s, 2, 'gone')} color={GRN} fill={0.16} w={5} />)}
      <IRing I={VI} pts={[[1, 1]]} t={wf(s, 2, 'used')} out={L(5)} color={RED} />
      {/* L3 big and tilted stay */}
      <IPoly I={VI} p={[[0, 0], [2, 0], [2, 2], [0, 2]]} t={wf(s, 3, 'big one')} out={L(5)} color={VIO} fill={0.1} w={7} />
      <IPoly I={VI} p={[[1, 0], [2, 1], [1, 2], [0, 1]]} t={wf(s, 3, 'tilted one')} out={L(5)} color={VIO} fill={0.2} w={7} />
      <Poly3 p={[[0, 0, 1], [2, 0, 1], [2, 2, 1], [0, 2, 1]]} t={wf(s, 3, 'big one')} out={L(5)} color={VIO} fill={0.08} w={5} />
      <Poly3 p={[[1, 0, 1], [2, 1, 1], [1, 2, 1], [0, 1, 1]]} t={wf(s, 3, 'tilted one')} out={L(5)} color={VIO} fill={0.2} w={6} />
      <Tag x={1180} y={640} t={wf(s, 3, 'stay')} out={L(5)} size={56} color={GRN}>they stay</Tag>
      {/* L4-L5 */}
      <EqSplit x={980} y={740} parts={[['3', r3], ['\\times2', r2], ['=6', r6]]} size={72} />
      <H t={u42}>
        <div style={{ position: 'absolute', left: 980, top: 330, width: 880, height: 150, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 28, background: C.card }} />
      </H>
      <EqSplit x={1420} y={340} center size={90} lastColor={OK} parts={[['36', u36], ['+6', u6], ['=42', u42]]} />
      <Chime frame={lineEnd(s, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const L1 = at(s, 1, 0);
  return (
    <>
      <Cube />
      <Pill x={980} y={150} t={wf(s, 0, 'one layer')} out={L1} color={GRN}>one layer</Pill>
      <Pill x={980} y={260} t={wf(s, 0, 'count the layers')} out={L1} color={BLU}>count layers</Pill>
      <Pill x={980} y={370} t={wf(s, 0, 'check that')} out={L1} color={VIO}>check outside</Pill>
      <IDots t={at(s, 1, 0.1)} />
      <IPoly p={[[1, 0], [2, 1], [1, 2], [0, 1]]} t={wf(s, 1, 'tilted one')} fill={0.2} w={9} />
      <Poly3 p={TILT} t={wf(s, 1, 'tilted one')} mark={0} />
      <Card x={980} y={560} w={880} t={wf(s, 1, 'look for')} border={VIO} size={56}>
        In every layer, look for the <span style={{ color: VIO }}>tilted</span> one
      </Card>
      <SignOff start={at(s, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  layer: Layer,
  layers: Layers,
  outside: Outside,
  shared: Shared,
  none: None,
  total: Total,
  sizes: Sizes,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big dot cube with one small square on the front wall. No tilted square, no count, no answer.
const ThumbCube: React.FC = () => {
  const E: V3[] = [[0, 0, 0], [2, 0, 0], [2, 2, 0], [0, 2, 0]];
  const up = (r: V3): V3 => [r[0], r[1], 2];
  return (
    <svg width={660} height={590} viewBox="120 340 560 500">
      {E.flatMap((p, i) => {
        const q = E[(i + 1) % 4];
        return [[p, q], [up(p), up(q)], [p, up(p)]].map(([m, n], j) => (
          <line key={`${i}${j}`} x1={P3(m)[0]} y1={P3(m)[1]} x2={P3(n)[0]} y2={P3(n)[1]} stroke="#bbb" strokeWidth={4} />
        ));
      })}
      <polygon points={SMALL.map(S2).join(' ')} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={10} strokeLinejoin="round" />
      {ALL27.map((p, i) => (
        <circle key={i} cx={P3(p)[0]} cy={P3(p)[1]} r={13} fill="#333" opacity={0.85 - 0.17 * p[1]} />
      ))}
    </svg>
  );
};
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Spot', 'Them', <span key="t" style={{ color: RED }}>All</span>]}>
    <ThumbCube />
  </ThumbFrame>
);
