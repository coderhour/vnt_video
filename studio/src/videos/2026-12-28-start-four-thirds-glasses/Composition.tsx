import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-start-four-thirds-glasses';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const RED = C.red;
const SHADOW = '0 6px 20px rgba(30,40,80,0.10)';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; a phrase that is not found throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- the sequence ----------
const A: number[] = [4 / 3];
for (let i = 1; i < 14; i++) A.push(A[i - 1] ** 2 - A[i - 1] + 1);
const AMT = A.map((a) => 1 / a); // pours, in glasses
const TINT = ['#0cc281', '#6ee0b9', '#087f56', '#45d6a2', '#0aa56c', '#9aebd0', '#2fd39a', '#0cc281', '#6ee0b9', '#087f56', '#45d6a2', '#0aa56c', '#9aebd0', '#2fd39a'];
const SUMS = AMT.map((_, k) => AMT.slice(0, k + 1).reduce((x, y) => x + y, 0));

// ---------- primitives ----------
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const o = p * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateX(${center ? '-50%' : '0px'}) translateY(${(1 - p) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean }> = ({
  tex, x, y, start, end, size = 60, color = C.ink, center = false,
}) => (
  <Fade x={x} y={y} start={start} end={end} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

type Part = [string, number, string?];
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number }> = ({ x, y, parts, size = 56, center = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s, c], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={c ?? C.ink} />
        </span>
      ))}
    </div>
  );
};

/** A row of parts with an optional small label under each part. */
const LRow: React.FC<{ x: number; y: number; parts: [string, number, string?, number?, ('l' | 'r')?][]; size?: number; end?: number }> = ({ x, y, parts, size = 56, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'baseline', opacity: 1 - ease(f, end - 8, 8) }}>
      {parts.map(([t, s, lab, ls, al], i) => (
        <span key={i} style={{ position: 'relative', display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} />
          {lab && <span style={{ position: 'absolute', ...(al === 'r' ? { right: 24 } : al === 'l' ? { left: 24 } : { left: 0, right: 0, textAlign: 'center' as const }), top: '100%', fontSize: 48, fontWeight: 800, color: VIO, opacity: ease(f, ls ?? s, 10) }}>{lab}</span>}
        </span>
      ))}
    </div>
  );
};

const Glow: React.FC<{ x: number; y: number; w: number; h: number; on: number; off?: number }> = ({ x, y, w, h, on, off = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, on, 10) * (1 - ease(f, off - 8, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: C.violetSoft, opacity: o }} />;
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, size = 52, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end = INF, border }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, background: '#fff', boxShadow: SHADOW, border: border ? `5px solid ${border}` : 'none', opacity: o }} />;
};

const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={20} cy={20} r={19} fill={RED} />
      <path d="M12 12 L28 28 M28 12 L12 28" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The answer reveal: a green pill with a chime. */
const Badge: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; h?: number }> = ({ x, y, tex, start, size = 90, h = 190 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x, top: y, height: h, minWidth: h, padding: '0 50px', transform: `translate(-50%, -50%) scale(${s})`, borderRadius: h / 2, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => (
  <Fade x={x} y={y} start={start} end={end} center style={{ border: `5px solid ${color}`, borderRadius: 20, padding: '2px 22px', fontSize: 48, fontWeight: 900, background: '#fff', color: C.ink }}>{children}</Fade>
);

// ---------- figure A: the row of six glasses ----------
const GW = 140;
const GH = 300;
const GB = 820;
const GXS = (i: number) => 440 + 180 * i;
type PourSpec = { k: number; start: number; dur: number };
const amtsAt = (f: number, base: number, pours: PourSpec[]) =>
  AMT.map((a, k) => {
    if (k < base) return a;
    const p = pours.find((q) => q.k === k);
    return p ? a * ease(f, p.start, p.dur) : 0;
  });

const Glasses: React.FC<{
  base?: number; pours?: PourSpec[]; sc?: number; tx?: number; ty?: number; jug?: boolean; drips?: [number, number, number];
  glow3?: number; end?: number;
}> = ({ base = 0, pours = [], sc = 1, tx = 0, ty = 0, jug = false, drips, glow3, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const am = amtsAt(f, base, pours);
  const cum: number[] = [];
  am.reduce((acc, a, k) => { cum[k] = acc; return acc + a; }, 0);
  const total = cum[cum.length - 1] + am[am.length - 1];
  const topAt = (t: number) => { const gi = Math.min(5, Math.max(0, Math.ceil(t - 1e-6) - 1)); return { gi, y: GB - (t - gi) * GH }; };
  const act = pours.find((q) => f >= q.start && f < q.start + q.dur);
  const head = act ? topAt(cum[act.k] + am[act.k]) : null;
  const dr = drips && f >= drips[0] && f < drips[1] ? topAt(total) : null;
  const dg = drips ? drips[2] : 0;
  const jx = head ? GXS(head.gi) + GW / 2 : dr ? GXS(dg) + GW / 2 : 0;
  const glow = glow3 === undefined ? 0 : ease(f, glow3, 12);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `translate(${tx}px, ${ty}px) scale(${sc})` }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {glow > 0 && <rect x={GXS(2) - 18} y={GB - GH - 18} width={GW + 36} height={GH + 36} rx={22} fill={OK} fillOpacity={0.18 * glow} stroke={OK} strokeWidth={8} strokeOpacity={glow} />}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x={GXS(i)} y={GB - GH} width={GW} height={GH} fill="#fff" />
            {am.map((a, k) => {
              const lo = Math.max(cum[k], i);
              const hi = Math.min(cum[k] + a, i + 1);
              if (hi - lo < 0.0005) return null;
              return <rect key={k} x={GXS(i)} y={GB - (hi - i) * GH} width={GW} height={(hi - lo) * GH} fill={TINT[k]} />;
            })}
            <path d={`M ${GXS(i) - 6} ${GB - GH - 6} L ${GXS(i) - 6} ${GB + 6} L ${GXS(i) + GW + 6} ${GB + 6} L ${GXS(i) + GW + 6} ${GB - GH - 6}`} stroke={C.ink} strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinejoin="round" />
          </g>
        ))}
        {jug && (head || dr) && (
          <g>
            <g transform={`translate(${jx + 80}, 400) rotate(-28)`}>
              <rect x={-70} y={-50} width={140} height={100} rx={22} fill="#fff" stroke={VIO} strokeWidth={8} />
              <rect x={-52} y={-20} width={104} height={24} rx={10} fill={VIO} fillOpacity={0.25} />
            </g>
            {head && act && <rect x={jx - 7} y={442} width={14} height={Math.max(0, head.y - 442)} fill={TINT[act.k]} />}
            {dr && drips && [0, 1, 2].map((k) => {
              const t = ((f - drips[0]) + k * 12) % 36;
              return <ellipse key={k} cx={jx} cy={442 + (t / 36) * Math.max(0, dr.y - 462)} rx={8} ry={12} fill={TINT[2]} />;
            })}
          </g>
        )}
      </svg>
    </div>
  );
};

/** Zoom lens on the top of the third glass (x20 vertically around y = 525). */
const LENS = { x: 1700, y: 650, r: 120, k: 10, wy: 525 };
const Lens: React.FC<{ base: number; pours: PourSpec[]; start: number; end?: number }> = ({ base, pours, start, end = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  const am = amtsAt(f, base, pours);
  const tot = am.reduce((x, y) => x + y, 0);
  const top = GB - Math.min(1, Math.max(0, tot - 2)) * GH;
  const ly = (wy: number) => LENS.y + (wy - LENS.wy) * LENS.k;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={o}>
      <defs><clipPath id="lensclip"><circle cx={LENS.x} cy={LENS.y} r={LENS.r} /></clipPath></defs>
      <circle cx={GXS(2) + GW / 2} cy={GB - GH + 5} r={16} fill="none" stroke={VIO} strokeWidth={6} />
      <path d={`M ${GXS(2) + GW / 2 + 16} ${GB - GH + 8} L ${LENS.x - LENS.r} ${LENS.y - 40}`} stroke={VIO} strokeWidth={5} strokeDasharray="10 8" />
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="#fff" />
      <g clipPath="url(#lensclip)">
        <rect x={LENS.x - LENS.r} y={ly(top)} width={LENS.r * 2} height={LENS.r * 3} fill={TINT[Math.min(6, Math.max(2, pours.length ? 6 : 5))]} />
        <path d={`M ${LENS.x - LENS.r} ${ly(GB - GH)} L ${LENS.x + LENS.r} ${ly(GB - GH)}`} stroke={C.ink} strokeWidth={8} strokeDasharray="18 10" />
      </g>
      <circle cx={LENS.x} cy={LENS.y} r={LENS.r} fill="none" stroke={VIO} strokeWidth={10} />
    </svg>
  );
};

// ---------- figure B: the juice bar (400 px = 1 glass) ----------
const BX0 = 360;
const BXV = (v: number) => BX0 + 400 * v;
const BY = 634;
const BH = 50;
const flipOf = (a1: number, n: number) => { let a = a1; for (let i = 0; i < n; i++) a = a * a - a + 1; return 1 / (a - 1); };

const Bar: React.FC<{
  a1: number; start: number; pieces?: number[]; marks?: [number, string, number][]; labs?: [number, string, number][];
  lift?: number; labEnd?: number; drain?: [number, number]; q?: number; qEnd?: number; end?: number;
}> = ({ a1, start, pieces = [], marks = [], labs = [], lift, labEnd, drain, q, qEnd, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const fl = (n: number) => flipOf(a1, n);
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const full = BXV(fl(0));
  const nP = pieces.filter((p) => p < INF).length;
  const lf = lift === undefined ? 0 : ease(f, lift, 26);
  const tgt = full - lf * (full - BXV(fl(nP)));
  const dr = drain ? ease(f, drain[0], drain[1] - drain[0]) : 0;
  const ex = tgt - dr * (tgt - BX0);
  const ticks = [1, 2, 3].filter((g) => BXV(g) < full - 5);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs><clipPath id="barclip"><rect x={BX0} y={BY} width={Math.max(0, ex - BX0)} height={BH} /></clipPath></defs>
        <rect x={BX0} y={BY} width={full - BX0} height={BH} rx={10} fill="#fff" stroke={C.ink} strokeOpacity={0.5} strokeWidth={8} />
        <g clipPath="url(#barclip)">
          <rect x={BX0} y={BY} width={Math.max(0, full - BX0)} height={BH} fill="#d6f6ea" />
          {pieces.map((p, k) => {
            const pp = ease(f, p, 14);
            if (pp <= 0) return null;
            const xr = BXV(fl(k));
            const xl = BXV(fl(k + 1));
            return <rect key={k} x={xr - (xr - xl) * pp} y={BY - lf * 150} width={(xr - xl) * pp} height={BH} fill={TINT[k]} opacity={1 - lf} />;
          })}
        </g>
        {ticks.map((g) => <path key={g} d={`M ${BXV(g)} ${BY - 10} L ${BXV(g)} ${BY + BH + 10}`} stroke={C.ink} strokeOpacity={0.45} strokeWidth={6} strokeDasharray="4 8" />)}
        {marks.map(([k, , m]) => (f >= m ? <path key={k} d={`M ${BXV(fl(k))} ${BY + BH} L ${BXV(fl(k))} ${BY + BH + 12}`} stroke={C.ink} strokeWidth={6} opacity={ease(f, m, 8)} /> : null))}
      </svg>
      {marks.map(([k, tex, m]) => (
        <Fade key={k} x={BXV(fl(k))} y={BY + BH + 16} start={m} center><Tex tex={tex} size={56} /></Fade>
      ))}
      {labs.map(([k, tex, m]) => (
        <Fade key={k} x={(BXV(fl(k)) + BXV(fl(k + 1))) / 2} y={BY - 142} start={m} end={labEnd ?? lift} center><Tex tex={tex} size={56} color={C.ink} /></Fade>
      ))}
      {q !== undefined && (
        <Fade x={BX0 - 60} y={BY - 44} start={q} end={qEnd} center style={{ fontSize: 110, fontWeight: 900, color: VIO }}>?</Fade>
      )}
    </div>
  );
};

// ---------- the question card ----------
const RULE = T`a_{n+1}=a_n^2-a_n+1`;
const SUMQ = T`\dfrac{1}{a_1}+\dfrac{1}{a_2}+\dfrac{1}{a_3}+\cdots`;
const CH = [
  { k: 'A', tex: T`1` },
  { k: 'B', tex: T`2` },
  { k: 'C', tex: T`3` },
  { k: 'D', tex: T`4` },
  { k: 'E', tex: T`6` },
];

const QCard: React.FC<{ ox: number; oy: number; a1: string; st: [number, number, number]; hl?: ([number, number] | null)[]; q?: boolean }> = ({ ox, oy, a1, st, hl = [], q = false }) => {
  const ys = [oy - 24, oy + 152, oy + 240];
  const g = (i: number) => { const h = hl[i]; return h ? <Glow x={ox - 24} y={ys[i]} w={[320, 800, 1010][i]} h={[172, 84, 184][i]} on={h[0]} off={h[1]} /> : null; };
  return (
    <>
      <Card x={ox - 56} y={oy - 28} w={1090} h={466} start={Math.min(...st)} />
      {g(0)}{g(1)}{g(2)}
      <Eq tex={`a_1=${a1}`} x={ox} y={oy - 18} start={st[0]} size={64} />
      <Eq tex={RULE} x={ox} y={oy + 146} start={st[1]} size={64} />
      <Eq tex={q ? T`\dfrac{1}{a_1}+\dfrac{1}{a_2}+\dfrac{1}{a_3}+\cdots=\,?` : SUMQ} x={ox} y={oy + 246} start={st[2]} size={64} />
    </>
  );
};

const ChipRow: React.FC<{ x: number; y: number; act?: (i: number, f: number) => boolean; glowIdx?: number; glowAt?: number; crosses?: [number, number][]; start?: number; size?: number }> = ({ x, y, act, glowIdx, glowAt, crosses = [], start = 0, size = 54 }) => {
  const f = useCurrentFrame();
  const show = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: show, transform: `translateY(${(1 - show) * 20}px)` }}>
      {CH.map((c, i) => {
        const a = act ? act(i, f) : false;
        const b = glowAt !== undefined && i === glowIdx ? pop(f, glowAt) : 0;
        const cr = crosses.find(([ci]) => ci === i);
        const crossed = cr ? ease(f, cr[1], 12) : 0;
        return (
          <div key={c.k} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10, background: b > 0.2 ? 'rgba(33,196,93,0.2)' : a ? C.violetSoft : '#fff', border: `5px solid ${b > 0.2 ? OK : a ? VIO : 'transparent'}`, borderRadius: 22, padding: '10px 22px', boxShadow: SHADOW, opacity: 1 - 0.5 * crossed, transform: `scale(${1 + 0.12 * b})` }}>
            <span style={{ fontSize: Math.max(48, size - 6), fontWeight: 800, color: C.muted }}>{c.k}</span>
            <Tex tex={c.tex} size={size} />
            {crossed > 0 && <div style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${crossed}) rotate(-8deg)`, transformOrigin: 'left center' }} />}
          </div>
        );
      })}
    </div>
  );
};

const lerp = (f: number, a: number, b: number, from: number, to: number) => from + (to - from) * ease(f, a, b - a);
// the six glasses, small, beside the question card
const SMALL = { sc: 0.5, tx: 1040, ty: 70 };
// the six glasses, small, under the question card (pause scenes)
const LOW = { sc: 0.33, tx: -55, ty: 558 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = wf(scene, 0, 'three') - 2;
  const p2 = wf(scene, 0, 'nine') - 2;
  const sh = [203, 233] as const;
  const sc = lerp(f, sh[0], sh[1], 1, SMALL.sc);
  const tx = lerp(f, sh[0], sh[1], 0, SMALL.tx);
  const ty = lerp(f, sh[0], sh[1], 0, SMALL.ty);
  const cs = sh[0] + 14;
  return (
    <>
      <Glasses pours={[{ k: 0, start: p1, dur: 40 }, { k: 1, start: p2, dur: 44 }]} sc={sc} tx={tx} ty={ty} jug drips={[wf(scene, 0, 'then more'), sh[0] - 4, 1]} />
      <Fade x={440} y={125} start={wf(scene, 0, 'glass')} end={sh[0]} style={{ background: '#fff', border: `6px solid ${TINT[0]}`, borderRadius: 22, padding: '10px 24px' }}><Tex tex={T`\dfrac34`} size={64} /></Fade>
      <Fade x={680} y={125} start={wf(scene, 0, 'thirteen')} end={sh[0]} style={{ background: '#fff', border: `6px solid ${TINT[1]}`, borderRadius: 22, padding: '10px 24px' }}><Tex tex={T`\dfrac9{13}`} size={64} /></Fade>
      <Eq tex={T`+\,\cdots`} x={940} y={150} start={wf(scene, 0, 'forever') - 8} end={sh[0]} size={72} color={C.muted} />
      <QCard ox={130} oy={150} a1={T`\dfrac43`} st={[cs, cs + 5, cs + 10]} />
      <ChipRow x={110} y={625} start={cs + 16} />
    </>
  );
};

// ---------- question ----------
const sq = (s: Scene) => ['a', 'b', 'c', 'd', 'e'].map((w) => wf(s, 4, w));
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cs = sq(scene);
  const chipAct = (i: number, ff: number) => ff >= cs[i] && ff < (cs[i + 1] ?? L(4, 1));
  return (
    <>
      <Glasses {...SMALL} />
      <QCard ox={130} oy={150} a1={T`\dfrac43`} st={[0, 0, 0]} hl={[[wf(scene, 0, 'starts at'), L(1)], [wf(scene, 1, 'each next'), L(2)], [wf(scene, 2, 'add one'), L(3)]]} />
      <ChipRow x={110} y={625} start={0} act={chipAct} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = L(3);
  const RX = 840;
  return (
    <>
      <Card x={40} y={122} w={760} h={412} start={0} />
      <Eq tex={T`a_1=\dfrac43`} x={70} y={132} start={0} size={56} />
      <Eq tex={RULE} x={70} y={278} start={0} size={56} />
      <Eq tex={SUMQ} x={70} y={370} start={0} size={56} />
      <ChipRow x={40} y={552} />
      <Glasses sc={0.45} tx={-135} ty={450} />
      <Parts x={RX} y={115} size={56} end={rows} parts={[[T`\Big(\dfrac43\Big)^2`, wf(scene, 0, 'four over three')], [T`=\dfrac{16}{9}`, wf(scene, 0, 'sixteen over nine') - 6]]} />
      <Parts x={RX} y={280} size={56} end={rows} parts={[[T`a_2=\dfrac{16}{9}`, L(1)], [T`-\dfrac{12}{9}`, wf(scene, 1, 'four over three')], [T`+\dfrac99`, wf(scene, 1, 'add one')], [T`=\dfrac{13}{9}`, wf(scene, 1, 'thirteen over nine') - 6, OK]]} />
      <Parts x={RX} y={445} size={56} end={rows} parts={[[T`a_3=\dfrac{169}{81}-\dfrac{117}{81}+\dfrac{81}{81}`, wf(scene, 2, 'third term')]]} />
      <Parts x={RX} y={610} size={56} end={rows} parts={[[T`a_3=\dfrac{133}{81}`, wf(scene, 2, 'eighty-one') - 10, OK]]} />
      {[T`\dfrac43\ \to\ \dfrac34`, T`\dfrac{13}{9}\ \to\ \dfrac{9}{13}`, T`\dfrac{133}{81}\ \to\ \dfrac{81}{133}`].map((tex, i) => (
        <Eq key={i} tex={tex} x={RX} y={115 + i * 170} start={wf(scene, 3, 'turn') + i * 24} size={60} />
      ))}
      <Pill x={RX} y={640} start={wf(scene, 3, 'exact total')} color={C.primary} size={52}>the exact total of all the pours</Pill>
    </>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard ox={110} oy={150} a1={T`\dfrac43`} st={[0, 0, 0]} />
    <ChipRow x={90} y={605} />
    <Glasses {...LOW} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard ox={110} oy={150} a1={T`\dfrac75`} st={[0, 0, 0]} q />
    <Glasses {...LOW} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ---------- sol1-pour ----------
const Sol1Pour: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pours: PourSpec[] = [
    { k: 0, start: L(1), dur: 30 },
    { k: 1, start: wf(scene, 1, 'nine') - 4, dur: 44 },
    { k: 2, start: wf(scene, 2, 'eighty-one') + 6, dur: 56 },
    { k: 3, start: L(4, 0.15), dur: 22 },
    { k: 4, start: L(4, 0.3), dur: 22 },
    { k: 5, start: L(4, 0.45), dur: 22 },
  ];
  const t4 = pours[3].start + 22;
  const t5 = pours[4].start + 22;
  const t6 = Math.max(pours[5].start + 22, wf(scene, 4, 'six pours'));
  const f2 = (k: number) => SUMS[k].toFixed(2);
  const card = (i: number, tex: string, at0: number) => (
    <Fade key={i} x={60 + i * 610} y={400} start={at0} style={{ background: '#fff', borderRadius: 20, boxShadow: SHADOW, padding: '2px 22px' }}><Tex tex={tex} size={56} /></Fade>
  );
  return (
    <>
      <Glasses pours={pours} />
      <Parts x={60} y={125} size={60} parts={[
        [T`\dfrac34`, L(1, 0.05)], [T`+\dfrac{9}{13}`, wf(scene, 1, 'plus')],
        [T`=\dfrac{39}{52}+\dfrac{36}{52}`, wf(scene, 1, 'thirteen', 0, 12)], [T`=\dfrac{75}{52}\approx${f2(1)}`, wf(scene, 1, 'already', 0, -8), OK]]} />
      <Parts x={60} y={282} size={60} end={L(4, 0.2)} parts={[[T`\text{total}\approx${f2(2)}`, wf(scene, 2, 'that takes')]]} />
      <Parts x={60} y={282} size={60} parts={[[T`\text{total}\approx${f2(2)}`, L(4, 0.18)], [T`\to${f2(3)}`, t4], [T`\to${f2(4)}`, t5], [T`\to${f2(5)}`, t6]]} />
      {card(0, T`a_4\approx2.05\ \to\ 2`, wf(scene, 3, 'about two'))}
      {card(1, T`a_5\approx3.17\ \to\ 3`, wf(scene, 3, 'three', 0, -6, 1))}
      {card(2, T`a_6\approx7.85\ \to\ 8`, wf(scene, 3, 'eight') - 6)}
    </>
  );
};

// ---------- sol1-level ----------
const Sol1Level: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pours: PourSpec[] = [
    { k: 6, start: wf(scene, 0, 'barely'), dur: 16 },
    { k: 7, start: wf(scene, 1, 'even'), dur: 10 },
  ];
  const l5 = lineEnd(scene, 5);
  const c4 = wf(scene, 3, 'four');
  return (
    <>
      <Glasses base={6} pours={pours} glow3={l5} />
      <Lens base={6} pours={pours} start={wf(scene, 0, 'its pour')} end={L(2)} />
      <Parts x={60} y={125} size={60} end={L(2)} parts={[[T`a_7\approx55`, wf(scene, 0, 'fifty-five')], [T`\to\ \text{pour }\dfrac1{55}`, wf(scene, 0, 'pour')]]} />
      <Parts x={60} y={292} size={60} end={L(2)} parts={[[T`a_8\approx2952`, wf(scene, 1, 'thousand')], [T`\to\ \text{pour }\dfrac1{2952}`, wf(scene, 1, 'pours')]]} />
      <Parts x={60} y={140} size={60} end={wf(scene, 3, 'less than')} parts={[[T`a>3`, wf(scene, 2, 'three')], [T`\Rightarrow\ a^2>3a`, wf(scene, 2, 'next term')]]} />
      <Parts x={60} y={262} size={60} end={wf(scene, 3, 'less than')} parts={[[T`\text{next term}=a^2-a+1`, wf(scene, 2, 'next term')], [T`>2a+1>2a`, wf(scene, 2, 'more than')]]} />
      <Eq tex={T`\text{each later pour}<\dfrac12\cdot(\text{the one before})`} x={60} y={125} start={wf(scene, 3, 'less than')} end={L(5)} size={60} />
      <Eq tex={T`\text{so all the rest}<2\times\text{pour }7`} x={60} y={280} start={wf(scene, 3, "we can't")} end={L(5)} size={60} />
      <ChipRow x={90} y={386} start={wf(scene, 3, "we can't")} crosses={[[3, c4 - 4], [4, c4 + 4], [0, wf(scene, 4, 'past') + 8], [1, wf(scene, 4, 'two') + 4]]} glowIdx={2} glowAt={l5} />
      <Badge x={1650} y={230} tex={T`3`} start={l5} size={110} h={170} />
      <Pill x={60} y={262} start={wf(scene, 6, 'proof')} color={VIO} size={56}>Looks like 3 is not a proof</Pill>
    </>
  );
};

// ---------- sol2-peel ----------
const COLS = [90, 640, 1230];
const Sol2Peel: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const tEnd = L(4);
  const heads: [string, number, number][] = [['term', wf(scene, 0, 'every term'), COLS[0]], ['extra', wf(scene, 1, 'first extra'), COLS[1]], ['flip', wf(scene, 3, 'flip'), COLS[2]]];
  const rowY = [174, 322, 470];
  const terms = [T`\dfrac43`, T`\dfrac{13}{9}`, T`\dfrac{133}{81}`];
  const extras = [T`\dfrac13`, T`\dfrac49`, T`\dfrac{52}{81}`];
  const flips = [T`3`, T`\dfrac94`, T`\dfrac{81}{52}`];
  const tTerm = [wf(scene, 1, 'four over three'), wf(scene, 2, 'the next'), wf(scene, 2, 'the next', 0, 14)];
  const tExtra = [wf(scene, 1, 'is one over three'), wf(scene, 2, 'nine') + 4, wf(scene, 2, 'eighty-one') + 4];
  const tFlip = [wf(scene, 3, 'three') + 4, wf(scene, 3, 'four') + 2, wf(scene, 3, 'fifty-two') + 4];
  return (
    <>
      <Eq tex={T`a_{n+1}=a_n^2-a_n\,\boxed{\textcolor{#7b61ff}{+1}}`} x={90} y={130} start={0} end={wf(scene, 0, 'peel')} size={64} />
      <Glow x={60} y={116} w={730} h={136} on={wf(scene, 0, 'plus one')} off={wf(scene, 0, 'peel')} />
      {heads.map(([t, s, x]) => <Fade key={t} x={x} y={110} start={s} end={tEnd} style={{ fontSize: 52, fontWeight: 900, color: VIO }}>{t}</Fade>)}
      {[0, 1, 2].map((r) => (
        <div key={r}>
          <Eq tex={terms[r]} x={COLS[0]} y={rowY[r]} start={tTerm[r]} end={tEnd} size={56} />
          <Eq tex={T`\xrightarrow{\ -1\ }`} x={COLS[0] + 250} y={rowY[r] + 2} start={tTerm[r] + 24} end={tEnd} size={70} color={C.muted} />
          <Eq tex={extras[r]} x={COLS[1]} y={rowY[r]} start={tExtra[r]} end={tEnd} size={56} />
          <Eq tex={T`\xrightarrow{\ \text{flip}\ }`} x={COLS[1] + 190} y={rowY[r]} start={tFlip[r] - 8} end={tEnd} size={70} color={C.muted} />
          <Eq tex={flips[r]} x={COLS[2]} y={rowY[r] + (r ? 0 : 36)} start={tFlip[r]} end={tEnd} size={56} color={C.primary} />
        </div>
      ))}
      <Bar a1={A[0]} start={tFlip[0]} lift={wf(scene, 6, 'each pour')} labEnd={L(6)} pieces={[wf(scene, 4, 'drop'), wf(scene, 5, 'drop')]}
        marks={[[0, T`3`, tFlip[0]], [1, T`\dfrac94`, tFlip[1]], [2, T`\dfrac{81}{52}`, tFlip[2]]]}
        labs={[[0, T`\dfrac34`, wf(scene, 4, 'three over four')], [1, T`\dfrac9{13}`, wf(scene, 5, 'thirteen')]]} />
      <Fade x={420} y={745} start={wf(scene, 3, 'they go')} end={L(4)} style={{ fontSize: 52, fontWeight: 900, color: VIO }}>← they go down</Fade>
      <Parts x={90} y={120} size={56} parts={[[T`3-\dfrac94`, wf(scene, 4, 'nine over four')], [T`=\dfrac{12}{4}-\dfrac94`, wf(scene, 4, 'the drop')], [T`=\dfrac34`, wf(scene, 4, 'three over four'), TINT[2]]]} />
      <Parts x={90} y={272} size={56} parts={[[T`\dfrac94-\dfrac{81}{52}`, wf(scene, 5, 'next drop')], [T`=\dfrac{117}{52}-\dfrac{81}{52}=\dfrac{36}{52}`, wf(scene, 5, 'is nine') - 6], [T`=\dfrac9{13}`, wf(scene, 5, 'thirteen'), TINT[2]]]} />
      <Tag x={1410} y={406} start={wf(scene, 4, 'first pour')} end={L(6)} color={TINT[0]}>pour 1</Tag>
      <Tag x={1121} y={406} start={wf(scene, 5, 'second pour')} end={L(6)} color={TINT[1]}>pour 2</Tag>
      <Fade x={960} y={500} start={wf(scene, 6, 'three glasses')} end={wf(scene, 6, 'each pour')} center style={{ fontSize: 52, fontWeight: 900, color: C.ink }}>3 glasses of juice</Fade>
    </>
  );
};

// ---------- sol2-why ----------
const Sol2Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e5 = L(5);
  const l4 = (k: number) => [L(4), wf(scene, 4, 'the top'), wf(scene, 4, 'cancel'), wf(scene, 4, 'one over a')][k];
  const base4 = T`=\dfrac{a}{a(a-1)}-\dfrac{1}{a(a-1)}`;
  return (
    <>
      <Eq tex={T`\text{drop}\overset{?}{=}\text{pour}`} x={960} y={330} start={0} end={L(1)} size={80} center />
      <Eq tex={T`\text{extra}=a-1`} x={90} y={110} start={wf(scene, 0, 'its extra')} end={e5} size={56} />
      <LRow x={90} y={185} end={e5} parts={[[T`\text{next extra}=(a^2-a+1)`, wf(scene, 1, 'a squared')], [T`-1`, wf(scene, 1, 'extra')], [T`=a^2-a`, wf(scene, 1, 'a squared', 0, 0, 1)]]} />
      <LRow x={90} y={262} end={e5} parts={[[T`a^2-a=`, L(2)], [T`a`, L(2, 0.4), 'term', wf(scene, 2, 'term'), 'r'], [T`(a-1)`, L(2, 0.5), 'old extra', wf(scene, 2, 'old'), 'l']]} />
      <LRow x={90} y={425} end={e5} parts={[[T`\text{drop}=\dfrac1{a-1}`, wf(scene, 3, 'one over', 0, 0, 0)], [T`-\dfrac1{a(a-1)}`, wf(scene, 3, 'minus')]]} />
      <Eq tex={base4} x={90} y={590} start={l4(0)} end={l4(1) + 18} size={56} />
      <Eq tex={T`${base4}=\dfrac{a-1}{a(a-1)}`} x={90} y={590} start={l4(1)} end={l4(2) + 18} size={56} />
      <Eq tex={T`${base4}=\dfrac{\cancel{a-1}}{a\,\cancel{(a-1)}}`} x={90} y={590} start={l4(2)} end={l4(3) + 18} size={56} />
      <Eq tex={T`${base4}=\dfrac{\cancel{a-1}}{a\,\cancel{(a-1)}}=\dfrac1a`} x={90} y={590} start={l4(3)} end={e5} size={56} />
      <Eq tex={T`\text{drop}=\text{pour}`} x={960} y={250} start={wf(scene, 5, 'every')} end={L(6)} size={80} center color={OK} />
      <Parts x={90} y={115} size={56} end={L(7)} parts={[[T`\text{next term}-a=a^2-2a+1=(a-1)^2`, wf(scene, 6, 'go up')], [T`>0`, wf(scene, 6, 'up')]]} />
      <Parts x={90} y={265} size={56} end={L(7)} parts={[[T`\text{next extra}=a\cdot\text{old extra}\ \ge\ \dfrac43\cdot\text{old extra}`, wf(scene, 6, 'each extra')]]} />
      <Eq tex={T`\dfrac13<\dfrac49<\dfrac{52}{81}<\cdots\ \to\ \infty`} x={90} y={135} start={wf(scene, 7, 'grow')} end={L(9)} size={56} />
      <Eq tex={T`3>\dfrac94>\dfrac{81}{52}>\cdots\ \to\ 0`} x={90} y={290} start={wf(scene, 7, 'shrink')} end={L(9)} size={56} />
      <Bar a1={A[0]} start={L(5)} pieces={[0, 0, 0]} q={wf(scene, 5, 'run out')} qEnd={L(6)} drain={[wf(scene, 8, 'runs out'), wf(scene, 8, 'runs out', 0, 70)]} marks={[[0, T`3`, L(6)]]} />
      <Badge x={1450} y={250} tex={T`\text{exactly }3`} start={lineEnd(scene, 8)} size={84} h={150} />
      <Pill x={960} y={380} start={wf(scene, 9, 'when subtracting')} color={VIO} center size={52}>subtract 1, it factors? telescope!</Pill>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (k: string, c: string) => (
    <div style={{ width: 74, height: 74, borderRadius: 37, background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{k}</div>
  );
  const SX = 100;
  const act = (i: number, f: number) => (i === 0 && f >= L(0) && f < L(1)) || (i === 1 && f >= L(1) && f < L(2)) || (i === 3 && f >= L(2) && f < L(4)) || (i === 4 && f >= L(4));
  const CARD = { x: SX - 30, y: 130, w: 1100, h: 460 };
  const pours: PourSpec[] = [{ k: 0, start: L(1, 0.5), dur: 18 }, { k: 1, start: L(1, 0.6), dur: 18 }, { k: 2, start: L(1, 0.7), dur: 18 }, ...[3, 4, 5, 6, 7].map((k) => ({ k, start: L(2), dur: 18 }))];
  const hs = [AMT[0], AMT[1], AMT[2]].map((a) => a * 220);
  return (
    <>
      <Glasses pours={pours} sc={0.5} tx={1100} ty={150} />
      <Card {...CARD} start={L(0)} end={L(1)} border={RED} />
      <Fade x={SX} y={160} start={L(0, 0.05)} end={L(1)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('A', RED)} if the first term were 2</Fade>
      <Eq tex={T`\dfrac12+\dfrac13+\dfrac17+\dfrac1{43}+\cdots=1`} x={SX} y={252} start={L(0, 0.4)} end={L(1)} size={56} />
      <Eq tex={T`\text{ours: }a_1=\dfrac43<2`} x={SX} y={416} start={wf(scene, 0, 'ours')} end={L(1)} size={56} />
      <Card {...CARD} start={L(1)} end={L(2)} border={RED} />
      <Fade x={SX} y={160} start={L(1, 0.05)} end={L(2)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('B', RED)} three pours, rounded</Fade>
      <Eq tex={T`\dfrac34+\dfrac9{13}+\dfrac{81}{133}\approx2.05\approx2`} x={SX} y={290} start={wf(scene, 1, 'stopped')} end={L(2)} size={56} />
      <Card {...CARD} start={L(2)} end={L(4)} border={RED} />
      <Fade x={SX} y={160} start={L(2, 0.05)} end={L(4)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('D', RED)} the one added back</Fade>
      <Eq tex={T`3+1=4`} x={SX} y={290} start={wf(scene, 2, 'found')} end={L(3)} size={64} />
      <Eq tex={T`\text{each term: }a=(a-1)+1\ \checkmark`} x={SX} y={260} start={wf(scene, 3, 'peeled')} end={L(4)} size={56} color={OK} />
      <Eq tex={T`\text{the total: }3\ \textcolor{#ef4343}{\cancel{+\,1}}`} x={SX} y={400} start={wf(scene, 3, 'not off')} end={L(4)} size={56} />
      <Card {...CARD} start={L(4)} end={L(5)} border={RED} />
      <Fade x={SX} y={160} start={L(4, 0.05)} end={L(5)} style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800 }}>{hdr('E', RED)} eight pours of the first size</Fade>
      <Eq tex={T`8\times\dfrac34=6`} x={SX} y={290} start={wf(scene, 4, 'eight')} end={L(5)} size={64} />
      <Card {...CARD} start={L(5)} border={OK} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {hs.map((h, i) => <rect key={i} x={SX + 90 + i * 330} y={400 - h} width={150} height={h} fill={TINT[i]} opacity={ease(f, L(5, 0.2 + i * 0.15), 12)} />)}
      </svg>
      {[T`\dfrac34`, T`\dfrac9{13}`, T`\dfrac{81}{133}`].map((t, i) => <Eq key={i} tex={t} x={SX + 165 + i * 330} y={404} start={L(5, 0.2 + i * 0.15)} size={56} center />)}
      <Fade x={SX + 480} y={150} start={L(5, 0.1)} center style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>each pour is smaller</Fade>
      <ChipRow x={90} y={630} act={act} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard ox={130} oy={190} a1={T`\dfrac75`} st={[wf(scene, 0, 'seven'), wf(scene, 0, 'same'), L(1, 0.1)]} q />
      <Glasses {...LOW} />
    </>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const l3 = (p: string, s = 0, o = 0) => wf(scene, 3, p, s, o);
  return (
    <>
      <Parts x={90} y={120} size={56} parts={[[T`\dfrac75-1`, wf(scene, 0, 'seven')], [T`=\dfrac25`, wf(scene, 0, 'two over five')], [T`\to\ \text{flip:}`, wf(scene, 1, 'flip')], [T`\dfrac52`, wf(scene, 1, 'five over two')]]} />
      <Parts x={90} y={273} size={56} parts={[[T`\text{next extra}=\dfrac75\cdot\dfrac25`, wf(scene, 2, 'seven')], [T`=\dfrac{14}{25}`, wf(scene, 2, 'fourteen')]]} />
      <Parts x={90} y={426} size={56} parts={[[T`\dfrac52-\dfrac{25}{14}`, l3('five over two')], [T`=\dfrac{35}{14}-\dfrac{25}{14}`, l3('minus', 0, 40)], [T`=\dfrac{10}{14}=\dfrac57`, l3('is five', 0, -4)]]} />
      <Bar a1={7 / 5} start={wf(scene, 1, 'five over two', 0, 0, 0)} pieces={[wf(scene, 3, 'first pour', 0, -30)]}
        marks={[[0, T`\dfrac52`, wf(scene, 1, 'glasses')], [1, T`\dfrac{25}{14}`, l3('twenty-five')]]} labs={[[0, T`\dfrac57`, l3('first pour', 0, -26)]]} />
      <Fade x={BXV(2.5)} y={480} start={wf(scene, 1, 'juice')} end={L(2)} center style={{ fontSize: 48, fontWeight: 900, color: VIO }}>juice at the start</Fade>
      <Badge x={1650} y={260} tex={T`\dfrac52`} start={wf(scene, 4, 'five')} size={72} h={230} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const o = ease(f, wf(scene, 0, 'write'), 12);
  const lab = (t: string, s: number, c: string) => (
    <div style={{ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: 2, textAlign: 'center', fontSize: 48, fontWeight: 800, color: c, opacity: ease(f, s, 10) }}>{t}</div>
  );
  const row = (cancel: boolean) => {
    const x = (s: string) => (cancel ? T`\cancel{${s}}` : s);
    return T`\Big(3-${x(T`\dfrac94`)}\Big)+\Big(${x(T`\dfrac94`)}-${x(T`\dfrac{81}{52}`)}\Big)+\Big(${x(T`\dfrac{81}{52}`)}-\cdots\Big)+\cdots=3`;
  };
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 110, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 22, opacity: o, whiteSpace: 'nowrap' }}>
        <Tex tex={T`\dfrac1{a_n}=`} size={64} />
        <div style={{ position: 'relative' }}><Tex tex={T`\dfrac1{a_n-1}`} size={64} />{lab('this flip', wf(scene, 0, 'one flip'), VIO)}</div>
        <Tex tex={T`-`} size={64} />
        <div style={{ position: 'relative' }}><Tex tex={T`\dfrac1{a_{n+1}-1}`} size={64} />{lab('next flip', wf(scene, 0, 'next flip'), RED)}</div>
      </div>
      <Eq tex={row(false)} x={960} y={390} start={L(1, 0.02)} end={wf(scene, 1, 'cancels')} size={56} center />
      <Eq tex={row(true)} x={960} y={390} start={wf(scene, 1, 'cancels')} size={56} center />
      <Pill x={960} y={560} start={wf(scene, 1, 'telescoping')} color={VIO} center size={54}>telescoping sum</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pour': Sol1Pour,
  'sol1-level': Sol1Level,
  'sol2-peel': Sol2Peel,
  'sol2-why': Sol2Why,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six glasses, pours 1 and 2 only (3/4 and 9/13), a jug and "+ ⋯". No third pour, no answer.
export const Thumb: React.FC = () => {
  const u = 300;
  const base = 560;
  const gx = (i: number) => 25 + i * 100;
  const w = 76;
  const fills = [[0, 0.75], [0.75, 1.442]] as const; // [lo, hi] in glasses: pour 1 (3/4), pour 2 (9/13)
  const seg = (i: number, lo: number, hi: number, c: string) => {
    const a = Math.max(lo, i);
    const b = Math.min(hi, i + 1);
    return b > a ? <rect key={`${i}-${c}`} x={gx(i)} y={base - (b - i) * u} width={w} height={(b - a) * u} fill={c} /> : null;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span key="x" style={{ color: RED }}>Glasses?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 640 }}>
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={640} height={640} viewBox="0 0 640 640">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <g key={i}>
              <rect x={gx(i)} y={base - u} width={w} height={u} fill="#fff" />
              {fills.map(([lo, hi], j) => seg(i, lo, hi, TINT[j]))}
              <path d={`M ${gx(i) - 6} ${base - u - 6} L ${gx(i) - 6} ${base + 6} L ${gx(i) + w + 6} ${base + 6} L ${gx(i) + w + 6} ${base - u - 6}`} stroke={C.ink} strokeOpacity={0.55} strokeWidth={10} fill="none" strokeLinejoin="round" />
            </g>
          ))}
          <g transform="translate(345, 85) rotate(-28)">
            <rect x={-70} y={-45} width={140} height={90} rx={20} fill="#fff" stroke={VIO} strokeWidth={8} />
            <rect x={-52} y={-18} width={104} height={22} rx={10} fill={VIO} fillOpacity={0.25} />
          </g>
          {[0, 1, 2].map((k) => <ellipse key={k} cx={268} cy={158 + k * 28} rx={8} ry={12} fill={TINT[1]} />)}
        </svg>
        <div style={{ position: 'absolute', left: 8, top: 62, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac34`} size={60} /></div>
        <div style={{ position: 'absolute', left: 118, top: 62, whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac9{13}`} size={60} /></div>
        <div style={{ position: 'absolute', left: 440, top: 70, whiteSpace: 'nowrap' }}><Tex tex={T`+\cdots`} size={80} color={C.muted} /></div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
