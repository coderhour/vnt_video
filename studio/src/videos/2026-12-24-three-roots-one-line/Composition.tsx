import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, mulberry32, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-three-roots-one-line';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const PU = C.violet; // root 1
const GR = C.primary; // root 2
const BL = C.blue; // root 3
const GOLD = C.amber; // straight line / whole path
const RED = C.red;
const COLS = [PU, GR, BL];

const R1 = T`\sqrt{x^2+1}`;
const R2 = T`\sqrt{(y-x)^2+4}`;
const R3 = T`\sqrt{(6-y)^2+9}`;
const ROOTS = [R1, R2, R3];
const V1 = T`\sqrt{x^2+9}`;
const V2 = T`\sqrt{(12-x)^2+36}`;

const Tag: React.FC<{ n: 1 | 2 | 3; s?: number }> = ({ n, s = 64 }) => (
  <span style={{ display: 'inline-flex', width: s, height: s, borderRadius: '50%', background: COLS[n - 1], color: '#fff', fontSize: s * 0.62, fontWeight: 900, alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{n}</span>
);
const R: React.FC<{ x: number; y: number; start: number; end?: number; dim?: number; gap?: number; children: React.ReactNode }> = ({ x, y, start, end, dim = 0, gap = 18, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : fadeTo(f, end, dim));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 22}px)` }}>{children}</div>
  );
};
/** Same, but with an explicit opacity (for cross-fades). */
const Lay: React.FC<{ x: number; y: number; o: number; gap?: number; children: React.ReactNode }> = ({ x, y, o, gap = 18, children }) =>
  o <= 0.001 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', opacity: o }}>{children}</div>
  );
const Note: React.FC<{ from: number; to?: number; y: number; x: number; w?: number; size?: number; color?: string; children: React.ReactNode }> = ({ from, to, y, x, w = 880, size = 50, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>{children}</div>;
};
const Hl: React.FC<{ x: number; y: number; w: number; h: number; from: number; to?: number; color: string }> = ({ x, y, w, h, from, to, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: color, opacity: o }} />;
};
const Box: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, w, start, color = PU, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 28, padding: '16px 30px', textAlign: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string }> = ({ x, y, w, h, start, end, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 30, opacity: o, boxShadow: '0 10px 30px rgba(30,40,80,0.08)' }} />;
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ x, y, start, end, color, children }) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  const p = pop(f, start);
  if (p <= 0 || o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${p})`, transformOrigin: 'left center' }}>{children}</div>;
};
const AnsChip: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center', boxShadow: '0 14px 36px rgba(33,196,93,0.35)' }}>{text}</div>
      )}
    </>
  );
};
const Sparkle: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 40) return null;
  const rnd = mulberry32(77);
  return (
    <Stage>
      {Array.from({ length: 7 }, (_, i) => {
        const a = rnd() * Math.PI * 2;
        const d = 40 + rnd() * 90;
        const s = Math.sin((t / 40) * Math.PI);
        const px = x + Math.cos(a) * d * (0.4 + t / 40);
        const py = y + Math.sin(a) * d * (0.4 + t / 40) - 10;
        const r = (10 + rnd() * 14) * s;
        return <path key={i} d={`M ${px} ${py - r} L ${px + r * 0.3} ${py - r * 0.3} L ${px + r} ${py} L ${px + r * 0.3} ${py + r * 0.3} L ${px} ${py + r} L ${px - r * 0.3} ${py + r * 0.3} L ${px - r} ${py} L ${px - r * 0.3} ${py - r * 0.3} Z`} fill={C.amber} opacity={s} />;
      })}
    </Stage>
  );
};
const Op: React.FC<{ children: React.ReactNode; size?: number }> = ({ children, size = 60 }) => <span style={{ fontSize: size, fontWeight: 800 }}>{children}</span>;
/** Tex centred on (x, y). */
const TA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; from?: number; to?: number }> = ({ x, y, tex, size = 52, color, from = 0, to }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to === undefined ? 1 : 1 - ease(f, to, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap', opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- the three roots, stacked ----------
const SumStack: React.FC<{ x: number; y: number; size: number; start?: number; hl?: (number | null)[] }> = ({ x, y, size, start = -14 }) => {
  const g = size * 1.85;
  return (
    <>
      {ROOTS.map((r, i) => (
        <R key={i} x={x} y={y + g * i} start={start + i * 3} gap={22}>
          <Tag n={(i + 1) as 1 | 2 | 3} s={size - 6} />
          <Tex tex={r} size={size} color={COLS[i]} />
        </R>
      ))}
      {[0, 1].map((i) => (
        <R key={`p${i}`} x={x + (size - 6) / 2 - size * 0.2} y={y + g * i + size * 1.3} start={start + 6} gap={0}>
          <Op size={size * 0.62}>+</Op>
        </R>
      ))}
    </>
  );
};
const stackY = (y: number, size: number, i: number) => y + size * 1.85 * i;

const CHOICES = [T`4\sqrt3`, T`5\sqrt2`, T`6\sqrt2`, T`3\sqrt{10}`, T`6\sqrt3`];
const ChoicesRow: React.FC<{ x: number; y: number; size?: number; start: (i: number) => number }> = ({ x, y, size = 54, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 900 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};

// ---------- coordinate planes (maths coordinates, y up, equal scales) ----------
type Geo = { K: number; OX: number; OY: number; W: { x: number; y: number; w: number; h: number }; tx: number; ty: number };
const G1: Geo = { K: 100, OX: 140, OY: 785, W: { x: 70, y: 115, w: 770, h: 740 }, tx: 6, ty: 6 };
const G2: Geo = { K: 68, OX: 118, OY: 775, W: { x: 70, y: 115, w: 931, h: 707 }, tx: 12, ty: 9 };
const pm = (g: Geo, x: number, y: number): Pt => [g.OX + g.K * x, g.OY - g.K * y];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; prog?: number }> = ({ a, b, color, w = 8, o = 1, dash, prog = 1 }) => {
  if (o <= 0 || prog <= 0) return null;
  const e = lerp(a, b, prog);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 13, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const PlaneBase: React.FC<{ g: Geo; o?: number; children?: React.ReactNode }> = ({ g, o = 1, children }) => {
  const { W, OX, OY, K } = g;
  const xs = Array.from({ length: g.tx }, (_, i) => i + 1);
  const ys = Array.from({ length: g.ty }, (_, i) => i + 1);
  return (
    <g opacity={o}>
      <defs>
        <clipPath id="plc">
          <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={24} />
        </clipPath>
      </defs>
      <rect x={W.x} y={W.y} width={W.w} height={W.h} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
      <g clipPath="url(#plc)">
        {xs.map((x) => (
          <line key={`x${x}`} x1={OX + K * x} y1={W.y} x2={OX + K * x} y2={W.y + W.h} stroke={C.line} strokeWidth={2} />
        ))}
        {ys.map((y) => (
          <line key={`y${y}`} x1={W.x} y1={OY - K * y} x2={W.x + W.w} y2={OY - K * y} stroke={C.line} strokeWidth={2} />
        ))}
        <line x1={W.x} y1={OY} x2={W.x + W.w} y2={OY} stroke={C.muted} strokeWidth={4} />
        <line x1={OX} y1={W.y} x2={OX} y2={W.y + W.h} stroke={C.muted} strokeWidth={4} />
        {children}
      </g>
      {xs.map((x) => (
        <text key={`tx${x}`} x={OX + K * x} y={OY + 30} fontSize={28} fontWeight={800} fill={C.muted} fontFamily={NUNITO} textAnchor="middle">{x}</text>
      ))}
      {ys.map((y) => (
        <text key={`ty${y}`} x={OX - 14} y={OY - K * y} fontSize={28} fontWeight={800} fill={C.muted} fontFamily={NUNITO} textAnchor="end" dominantBaseline="central">{y}</text>
      ))}
    </g>
  );
};

type PieceProps = {
  g: Geo;
  J: Pt[]; // O, P, Q, T in maths coordinates
  prog?: number[];
  legs?: number | number[]; // opacity of the leg triangles
  dash?: boolean;
  legLbl?: number | number[];
  legTxt?: string[][];
  glow?: number;
  jl?: (string | null)[]; // labels at P, Q, T
  jo?: number;
  w?: number;
  pin?: number;
};
const pk = (v: number | number[], i: number) => (Array.isArray(v) ? v[i] : v);
const Pieces: React.FC<PieceProps> = ({ g, J, prog = [1, 1, 1], legs = 0, dash = false, legLbl = 0, legTxt, glow = 0, jl = [null, null, null], jo = 1, w = 11, pin = 0 }) => {
  const Jp = J.map((p) => pm(g, p[0], p[1]));
  return (
    <>
      {glow > 0 && Jp.slice(0, 3).map((a, i) => <Seg key={`g${i}`} a={a} b={Jp[i + 1]} color={GOLD} w={w + 22} o={0.4 * glow} />)}
      {Jp.slice(0, 3).map((S, i) => {
        const E = Jp[i + 1];
        const K: Pt = [E[0], S[1]];
        const sz = 16;
        return (
          <g key={i}>
            {pk(legs, i) > 0 && (
              <>
                <Seg a={S} b={K} color={COLS[i]} w={5} o={0.55 * pk(legs, i)} dash={dash ? '12 10' : undefined} />
                <Seg a={K} b={E} color={COLS[i]} w={5} o={0.55 * pk(legs, i)} dash={dash ? '12 10' : undefined} />
                {!dash && <path d={`M ${K[0] - sz} ${K[1]} L ${K[0] - sz} ${K[1] - sz} L ${K[0]} ${K[1] - sz}`} fill="none" stroke={COLS[i]} strokeWidth={4} opacity={0.55 * pk(legs, i)} />}
              </>
            )}
            <Seg a={S} b={E} color={COLS[i]} w={w} prog={prog[i]} />
            {pk(legLbl, i) > 0 && legTxt && (
              <>
                <Lbl p={[(S[0] + K[0]) / 2 + (i === 1 ? 28 : 0), S[1] + 38]} text={legTxt[i][0]} color={COLS[i]} o={pk(legLbl, i)} />
                <Lbl p={[K[0] + (i === 0 ? -16 : 16), (K[1] + E[1]) / 2]} text={legTxt[i][1]} color={COLS[i]} o={pk(legLbl, i)} anchor={i === 0 ? 'end' : 'start'} />
              </>
            )}
          </g>
        );
      })}
      {pin > 0 && [Jp[0], Jp[3]].map((p, i) => <circle key={`pin${i}`} cx={p[0]} cy={p[1]} r={27} fill="none" stroke={C.ink} strokeWidth={6} opacity={pin} />)}
      <Dot p={Jp[0]} color={C.ink} o={jo} />
      <Dot p={Jp[1]} color={C.ink} o={prog[0] >= 1 ? jo : 0} />
      <Dot p={Jp[2]} color={C.ink} o={prog[1] >= 1 ? jo : 0} />
      <Dot p={Jp[3]} color={C.ink} o={prog[2] >= 1 ? jo : 0} />
      {jl[0] && <Lbl p={[Jp[1][0] - 16, Jp[1][1] - 36]} text={jl[0]} anchor="end" />}
      {jl[1] && <Lbl p={[Jp[2][0] - 16, Jp[2][1] - 36]} text={jl[1]} anchor="end" />}
      {jl[2] && <Lbl p={pin > 0 ? [Jp[3][0] - 40, Jp[3][1] - 14] : [Jp[3][0] + 30, Jp[3][1] - 40]} text={jl[2]} anchor="end" />}
    </>
  );
};

const O: Pt = [0, 0];
const TT: Pt = [6, 6];
const GEN: Pt[] = [O, [3, 1], [4, 3], TT];
const LEGT = [['x', '1'], ['y − x', '2'], ['6 − y', '3']];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const wig = (k: number) => (f > l(1, 0) ? Math.sin((f - l(1, 0)) * 0.9 + k) * 2 * (1 - ease(f, l(1, 0) + 24, 8)) : 0);
  const card = (x: number, y: number, start: number, a: string, k: number) => {
    const p = pop(f, start);
    return (
      p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, width: 740, height: 250, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, boxShadow: '0 10px 30px rgba(30,40,80,0.10)', transform: `scale(${p}) rotate(${wig(k)}deg)`, transformOrigin: 'left center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Tex tex={a} size={72} />
          <Op size={60}>total = ?</Op>
        </div>
      )
    );
  };
  return (
    <>
      <SumStack x={110} y={130} size={78} />
      {card(1010, 130, l(0, 0.12), T`x=0,\ y=0`, 0)}
      {card(1010, 460, l(0, 0.4), T`x=2,\ y=4`, 2)}
      <Badge x={1010} y={770} start={l(1, 0.05)} color={C.violet}>
        Guess!
      </Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 70;
  const hl = [
    [1, 2],
    [2, 3],
    [3, 4],
  ];
  return (
    <>
      {hl.map(([a, b], i) => (
        <Hl key={i} x={90} y={stackY(120, S, i) - 14} w={900} h={S * 1.35 + 20} from={l(a, 0.05)} to={l(b, 0)} color={i === 0 ? C.violetSoft : i === 1 ? C.primarySoft : 'rgba(60,131,246,0.16)'} />
      ))}
      <SumStack x={130} y={120} size={S} />
      <R x={1080} y={150} start={l(0, 0.1)} gap={18}>
        <Op size={54}>smallest possible value of</Op>
      </R>
      <R x={1080} y={250} start={l(0, 0.2)} gap={14}>
        <Tag n={1} s={62} />
        <Op size={56}>+</Op>
        <Tag n={2} s={62} />
        <Op size={56}>+</Op>
        <Tag n={3} s={62} />
      </R>
      <R x={1080} y={350} start={l(0, 0.3)}>
        <Op size={54}>over all real x and y</Op>
      </R>
      <Hl x={1060} y={135} w={780} h={92} from={l(4, 0.15)} color={C.violetSoft} />
      <ChoicesRow x={130} y={650} start={(i) => (i < 3 ? l(5, 0.1 + i * 0.28) : l(6, 0.1 + (i - 3) * 0.4))} />
    </>
  );
};

const GuessCard: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; head: string; tex: string[]; tag?: { from: number; text: string } }> = ({ x, y, w, h, start, color, head, tex, tag }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={w} h={h} start={start - 4} color={color} />
      <R x={x + 30} y={y + 18} start={start} gap={14}>
        <Tex tex={head} size={56} />
      </R>
      {tex.map((t, i) => (
        <R key={i} x={x + 30} y={y + 118 + i * 100} start={start + 14 + i * 14}>
          <Tex tex={t} size={56} color={i === tex.length - 1 ? C.ink : C.ink} />
        </R>
      ))}
      {tag && <Badge x={x + w - 360} y={y + 24} start={tag.from} color={C.green}>{tag.text}</Badge>}
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <SumStack x={90} y={120} size={58} />
      <GuessCard x={760} y={110} w={1060} h={330} start={l(1, 0.1)} color={C.violet} head={T`x=0,\ y=0`} tex={[T`\sqrt1+\sqrt4+\sqrt{45}`, T`=1+2+\sqrt{45}\approx 9.71`]} />
      <GuessCard x={760} y={470} w={1060} h={330} start={l(2, 0.1)} color={C.green} head={T`x=2,\ y=4`} tex={[T`\sqrt5+\sqrt8+\sqrt{13}`, T`\approx 8.67`]} tag={{ from: l(2, 0.6), text: 'smaller!' }} />
      <Badge x={90} y={620} start={l(3, 0.3)} color={C.violet}>
        lowest of ALL = ?
      </Badge>
    </>
  );
};

const Try: (a: string, b: string, c?: string) => SceneComponent = (a, b, c) => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {c ? <SumStack x={110} y={120} size={64} start={0} /> : (
        <>
          <R x={130} y={160} start={0} gap={22}><Tag n={1} s={74} /><Tex tex={a} size={80} color={PU} /></R>
          <R x={130} y={360} start={4} gap={22}><Tag n={2} s={74} /><Tex tex={b} size={80} color={GR} /></R>
          <R x={150} y={265} start={4} gap={0}><Op size={60}>+</Op></R>
        </>
      )}
      <Note from={6} x={130} y={c ? 560 : 560} size={52}>
        <span style={fadeUp(f, 6)}>Smallest value of the sum?</span>
      </Note>
      {c && <ChoicesRow x={130} y={680} size={50} start={() => 8} />}
      <Countdown scene={scene} seconds={5} x={1480} y={400} tick={TICK} />
    </>
  );
};

// triangle with legs (w, h) in units of u px, right angle at bottom-right
const Tri: React.FC<{ x0: number; yb: number; w: number; h: number; u: number; color: string; start: number; hyp: string; legs: [string, string]; note: string; hypPos: Pt }> = ({ x0, yb, w, h, u, color, start, hyp, legs, note, hypPos }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  const A: Pt = [x0, yb];
  const B: Pt = [x0 + w * u, yb];
  const Cc: Pt = [B[0], yb - h * u];
  const k = ease(f, start, 18);
  return (
    <>
      <Stage>
        <g opacity={o}>
          <Seg a={A} b={B} color={C.muted} w={6} />
          <Seg a={B} b={Cc} color={C.muted} w={6} />
          <path d={`M ${B[0] - 18} ${B[1]} L ${B[0] - 18} ${B[1] - 18} L ${B[0]} ${B[1] - 18}`} fill="none" stroke={C.muted} strokeWidth={4} />
          <Seg a={A} b={Cc} color={color} w={12} prog={k} />
        </g>
      </Stage>
      <TA x={(A[0] + B[0]) / 2} y={yb + 46} tex={legs[0]} size={50} color={C.ink} from={start + 8} />
      <TA x={B[0] + 36} y={(B[1] + Cc[1]) / 2} tex={legs[1]} size={50} color={C.ink} from={start + 8} />
      <TA x={hypPos[0]} y={hypPos[1]} tex={hyp} size={52} color={color} from={start + 12} />
      <TA x={(A[0] + B[0]) / 2} y={yb + 120} tex={note} size={46} color={C.muted} from={start + 40} />
    </>
  );
};

const SolTriangle: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 52;
  const u = 110;
  const yb = 620;
  return (
    <>
      <Hl x={1130} y={stackY(120, S, 0) - 12} w={720} h={S * 1.4 + 20} from={l(0, 0.1)} to={l(1, 0)} color={C.violetSoft} />
      <Hl x={1130} y={stackY(120, S, 1) - 12} w={720} h={S * 1.4 + 20} from={l(2, 0.05)} to={l(2, 0.5)} color={C.primarySoft} />
      <Hl x={1130} y={stackY(120, S, 2) - 12} w={720} h={S * 1.4 + 20} from={l(2, 0.5)} color="rgba(60,131,246,0.16)" />
      <SumStack x={1160} y={120} size={S} start={0} />
      <R x={1160} y={470} start={l(0, 0.4)}>
        <Tex tex={T`\text{legs }a,\,b\ \to\ \sqrt{a^2+b^2}`} size={52} />
      </R>
      <Tri x0={100} yb={yb} w={3} h={1} u={u} color={PU} start={l(1, 0.1)} hyp={R1} legs={['x', '1']} note={T`1=1^2`} hypPos={[280, 450]} />
      <Tri x0={560} yb={yb} w={1} h={2} u={u} color={GR} start={l(2, 0.1)} hyp={R2} legs={[T`y-x`, '2']} note={T`4=2^2`} hypPos={[610, 330]} />
      <Tri x0={820} yb={yb} w={2} h={3} u={u} color={BL} start={l(2, 0.55)} hyp={R3} legs={[T`6-y`, '3']} note={T`9=3^2`} hypPos={[880, 205]} />
      <Note from={l(2, 0.82)} x={1160} y={580} w={680} size={44} color={C.muted}>
        a negative leg just means: go left
      </Note>
    </>
  );
};

const PlaneScene: React.FC<{ children: React.ReactNode; panel?: React.ReactNode }> = ({ children, panel }) => (
  <>
    <Stage>
      <PlaneBase g={G1}>{null}</PlaneBase>
      {children}
    </Stage>
    {panel}
  </>
);

const SolChain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const pr = [ease(f, l(1, 0.05), 40), ease(f, l(2, 0.05), 40), ease(f, l(3, 0.05), 40)];
  const legs = [ease(f, l(1, 0.05), 20), ease(f, l(2, 0.05), 20), ease(f, l(3, 0.05), 20)];
  const fl = 1 - ease(f, l(4, 0.05), 16);
  const glow = ease(f, l(4, 0.3), 20);
  const d = ease(f, l(4, 0.05), 16) > 0;
  const jl = [f >= l(1, 0.6) ? '(x, 1)' : null, f >= l(2, 0.6) ? '(y, 3)' : null, f >= l(3, 0.6) ? '(6, 6)' : null];
  const Jp = GEN.map((p) => pm(G1, p[0], p[1]));
  return (
    <>
      <Stage>
        <PlaneBase g={G1}>{null}</PlaneBase>
        <Pieces g={G1} J={GEN} prog={pr} legs={legs} dash={d} legLbl={legs.map((v) => v * fl)} legTxt={LEGT} glow={glow} jl={jl} w={11} />
        {f >= l(0, 0.5) && f < l(1, 0.1) && <Dot p={Jp[0]} color={C.ink} />}
      </Stage>
      <R x={930} y={150} start={l(2, 0.45)}>
        <Tex tex={T`\text{across: }x+(y-x)=y`} size={56} />
      </R>
      <R x={930} y={250} start={l(2, 0.65)}>
        <Tex tex={T`\text{up: }1+2=3`} size={56} />
      </R>
      <R x={930} y={380} start={l(3, 0.45)}>
        <Tex tex={T`\text{across: }y+(6-y)=6`} size={56} />
      </R>
      <R x={930} y={480} start={l(3, 0.65)}>
        <Tex tex={T`\text{up: }3+3=6`} size={56} />
      </R>
      <Box x={930} y={620} start={l(4, 0.2)} color={GOLD}>
        total = length of this path
      </Box>
      <Note from={l(1, 0.3)} x={930} y={760} w={900} size={40} color={C.muted}>
        x and y can be any numbers
      </Note>
    </>
  );
};

const PICKS: [number, number][] = [
  [3, 4],
  [4, 2],
  [0, 5],
  [3, 4],
];
const smooth = (t: number) => t * t * (3 - 2 * t);

const SolStraight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t0 = l(0, 0.1);
  const t1 = l(0, 0.97);
  const u = Math.max(0, Math.min(3, ((f - t0) / (t1 - t0)) * 3));
  const s = Math.min(2, Math.floor(u));
  const q = smooth(u - s);
  const px = PICKS[s][0] + (PICKS[s + 1][0] - PICKS[s][0]) * q;
  const qx = PICKS[s][1] + (PICKS[s + 1][1] - PICKS[s][1]) * q;
  const J: Pt[] = [O, [px, 1], [qx, 3], TT];
  const dg = ease(f, l(1, 0.1), 30);
  const tri = ease(f, l(2, 0.1), 16);
  const [a, b] = [pm(G1, 0, 0), pm(G1, 6, 6)];
  const c = pm(G1, 6, 0);
  const rail = ease(f, 6, 12);
  return (
    <>
      <Stage>
        <PlaneBase g={G1}>{null}</PlaneBase>
        <Seg a={pm(G1, -0.7, 1)} b={pm(G1, 7, 1)} color={C.muted} w={5} dash="14 12" o={rail} />
        <Seg a={pm(G1, -0.7, 3)} b={pm(G1, 7, 3)} color={C.muted} w={5} dash="14 12" o={rail} />
        <Lbl p={pm(G1, 6.85, 1.5)} text="height 1" color={C.muted} size={36} anchor="end" o={rail * (1 - tri)} />
        <Lbl p={pm(G1, 6.85, 3.5)} text="height 3" color={C.muted} size={36} anchor="end" o={rail * (1 - tri)} />
        {tri > 0 && (
          <>
            <Seg a={a} b={c} color={C.muted} w={7} prog={tri} />
            <Seg a={c} b={b} color={C.muted} w={7} prog={tri} />
          </>
        )}
        <Seg a={a} b={b} color={GOLD} w={9} dash="22 14" prog={dg} />
        <Pieces g={G1} J={J} jl={f < l(1, 0) ? ['(x, 1)', '(y, 3)', '(6, 6)'] : [null, null, '(6, 6)']} pin={ease(f, 4, 14)} />
        <Lbl p={pm(G1, 3.5, -0.38)} text="6" color={C.ink} o={tri} />
        <Lbl p={pm(G1, 6.3, 4.6)} text="6" color={C.ink} o={tri} />
      </Stage>
      <Note from={l(0, 0.1)} x={930} y={130} w={920} size={46}>
        x and y change → the joints slide, the ends stay pinned
      </Note>
      <R x={930} y={290} start={l(1, 0.4)}>
        <Tex tex={T`\text{bent path}\ \ge\ \text{straight line}`} size={54} />
      </R>
      <R x={930} y={400} start={l(2, 0.3)}>
        <Tex tex={T`\text{legs }6\text{ and }6`} size={54} />
      </R>
      <R x={930} y={510} start={l(3, 0.15)}>
        <Tex tex={T`\sqrt{6^2+6^2}=\sqrt{36+36}=\sqrt{72}`} size={54} />
      </R>
      <R x={930} y={620} start={l(4, 0.15)}>
        <Tex tex={T`\sqrt{72}=\sqrt{36\cdot2}=6\sqrt2`} size={54} />
      </R>
      <Box x={930} y={740} start={l(4, 0.6)} color={GOLD}>
        <Tex tex={T`\text{total}\ \ge\ 6\sqrt2`} size={52} />
      </Box>
    </>
  );
};

const SolReach: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const px = 3 - 2 * ease(f, l(1, 0.12), 22);
  const qx = 4 - 1 * ease(f, l(1, 0.55), 22);
  const J: Pt[] = [O, [px, 1], [qx, 3], TT];
  const donePu = f >= l(1, 0.12) + 22;
  const doneQ = f >= l(1, 0.55) + 22;
  const straight = doneQ;
  const steps = [0, 1, 2, 3, 4, 5];
  const aha = ease(f, l(1, 0.55) + 22, 14) * (1 - ease(f, l(1, 0.55) + 60, 20));
  return (
    <>
      <Stage>
        <PlaneBase g={G1}>{null}</PlaneBase>
        <Seg a={pm(G1, -0.7, 1)} b={pm(G1, 7, 1)} color={C.muted} w={4} dash="14 12" o={0.6} />
        <Seg a={pm(G1, -0.7, 3)} b={pm(G1, 7, 3)} color={C.muted} w={4} dash="14 12" o={0.6} />
        {steps.map((k) => {
          const st = l(0, 0.3 + k * 0.1);
          const o = ease(f, st, 8);
          return (
            <path key={k} d={`M ${pm(G1, k, k)[0]} ${pm(G1, k, k)[1]} L ${pm(G1, k + 1, k)[0]} ${pm(G1, k + 1, k)[1]} L ${pm(G1, k + 1, k + 1)[0]} ${pm(G1, k + 1, k + 1)[1]}`} fill="none" stroke={GOLD} strokeWidth={6} opacity={o * 0.9} strokeLinejoin="round" />
          );
        })}
        <Pieces g={G1} J={J} jl={[donePu ? '(1, 1)' : '(x, 1)', doneQ ? '(3, 3)' : '(y, 3)', '(6, 6)']} glow={aha} pin={1} />
        {straight && <Sparkle x={pm(G1, 3, 3)[0]} y={pm(G1, 3, 3)[1]} start={l(1, 0.55) + 22} />}
      </Stage>
      <Badge x={930} y={130} start={l(0, 0.15)} end={l(1, 0.1)} color={GOLD}>
        = possible?
      </Badge>
      <R x={930} y={140} start={l(1, 0.35)}>
        <Tex tex={T`x=1`} size={64} color={PU} />
      </R>
      <R x={1230} y={140} start={l(1, 0.8)}>
        <Tex tex={T`y=3`} size={64} color={GR} />
      </R>
      <R x={930} y={270} start={l(2, 0.1)}>
        <Tex tex={T`\sqrt{1+1}=\sqrt2`} size={56} color={PU} />
      </R>
      <R x={930} y={380} start={l(2, 0.4)}>
        <Tex tex={T`\sqrt{4+4}=\sqrt8=2\sqrt2`} size={56} color={GR} />
      </R>
      <R x={930} y={490} start={l(2, 0.7)}>
        <Tex tex={T`\sqrt{9+9}=\sqrt{18}=3\sqrt2`} size={56} color={BL} />
      </R>
      <R x={930} y={610} start={l(3, 0.2)}>
        <Tex tex={T`\sqrt2+2\sqrt2+3\sqrt2=6\sqrt2`} size={56} />
      </R>
      <AnsChip x={930} y={730} start={l(3, 1)} text="6√2 · C" />
      <Confetti x={1150} y={780} start={l(3, 1)} seed={5} />
    </>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={ease(useCurrentFrame(), l(0, 0.3), 14)}>
          <Seg a={[110, 330]} b={[330, 330]} color={C.muted} w={7} />
          <Seg a={[330, 330]} b={[330, 150]} color={C.muted} w={7} />
          <Seg a={[110, 330]} b={[330, 150]} color={C.ink} w={11} />
          <path d="M 310 330 L 310 310 L 330 310" fill="none" stroke={C.muted} strokeWidth={4} />
        </g>
      </Stage>
      <TA x={220} y={385} tex="a" size={52} from={l(0, 0.5)} />
      <TA x={375} y={240} tex="b" size={52} from={l(0, 0.5)} />
      <R x={480} y={120} start={l(1, 0.05)}>
        <Tex tex={T`(a-b)^2\ \ge\ 0`} size={60} />
      </R>
      <R x={480} y={220} start={l(1, 0.4)}>
        <Tex tex={T`a^2-2ab+b^2\ \ge\ 0`} size={60} />
      </R>
      <R x={480} y={320} start={l(1, 0.7)}>
        <Tex tex={T`a^2+b^2\ \ge\ 2ab`} size={60} color={C.green} />
      </R>
      <R x={480} y={430} start={l(2, 0.3)}>
        <Tex tex={T`2(a^2+b^2)\ \ge\ a^2+2ab+b^2=(a+b)^2`} size={58} />
      </R>
      <R x={480} y={530} start={l(3, 0.15)}>
        <Tex tex={T`\sqrt2\cdot\sqrt{a^2+b^2}\ \ge\ a+b`} size={58} />
      </R>
      <Card x={470} y={620} w={900} h={200} start={l(3, 0.5)} color={C.green} />
      <R x={510} y={642} start={l(3, 0.6)}>
        <Tex tex={T`\sqrt{a^2+b^2}\ \ge\ \dfrac{a+b}{\sqrt2}`} size={54} />
      </R>
      <Note from={l(3, 0.8)} x={1420} y={680} w={440} size={42} color={C.muted}>
        still true if a is negative
      </Note>
    </>
  );
};

const SolAdd: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const rows = [T`\sqrt{x^2+1}\ge\dfrac{x+1}{\sqrt2}`, T`\sqrt{(y-x)^2+4}\ge\dfrac{y-x+2}{\sqrt2}`, T`\sqrt{(6-y)^2+9}\ge\dfrac{6-y+3}{\sqrt2}`];
  const gone = 1 - ease(f, l(4, 0), 8);
  return (
    <>
      {rows.map((r, i) => (
        <R key={i} x={110} y={130 + i * 150} start={l(0, 0.35 + i * 0.2)} gap={18}>
          <Tag n={(i + 1) as 1 | 2 | 3} s={56} />
          <Tex tex={r} size={52} color={COLS[i]} />
        </R>
      ))}
      <R x={1030} y={125} start={l(1, 0.1)}>
        <Tex tex={T`\dfrac{\cancel{x}+1+\cancel{y}-\cancel{x}+2+6-\cancel{y}+3}{\sqrt2}`} size={50} />
      </R>
      <R x={1030} y={270} start={l(1, 0.55)}>
        <Tex tex={T`=\dfrac{6+1+2+3}{\sqrt2}=\dfrac{12}{\sqrt2}`} size={52} />
      </R>
      <R x={1030} y={415} start={l(2, 0.3)}>
        <Tex tex={T`=\dfrac{12\sqrt2}{2}=6\sqrt2`} size={52} />
      </R>
      <Box x={1030} y={565} start={l(2, 0.7)} color={C.green}>
        <Tex tex={T`\text{total}\ \ge\ 6\sqrt2`} size={52} />
      </Box>
      <div style={{ opacity: gone }}>
        <R x={110} y={690} start={l(3, 0.3)} gap={16}>
          <Tex tex={T`x=1,\quad y-x=2\Rightarrow y=3,\quad 6-y=3\ \checkmark`} size={54} />
        </R>
      </div>
      <Card x={110} y={692} w={1700} h={148} start={l(4, 0.1)} color={C.green} />
      <R x={150} y={694} start={l(4, 0.2)}>
        <Tex tex={T`6\text{ across}=6\text{ up}\ \checkmark\ \text{matching legs work}`} size={52} color={C.green} />
      </R>
      <R x={150} y={758} start={l(4, 0.55)}>
        <Tex tex={T`\text{not equal}\ \to\ \text{draw the path}`} size={52} />
      </R>
    </>
  );
};

const LADDER = ['48', '50', '72', '90', '108'];
const LX = (i: number) => 110 + 350 * i;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = (a: number) => ease(f, a, 10);
  const strikes = [l(2, 0.92), l(1, 0.92), 0, l(5, 0.92), l(4, 0.92)];
  const wrong = (a: number, b: number) => ({ x: 100, y: 110, w: 1720, h: 450, start: a, end: b, color: RED });
  return (
    <>
      {/* ladder, there from the first frame */}
      {LADDER.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: LX(i), top: 650, width: 320, height: 110, boxSizing: 'border-box', background: C.card, border: `6px solid ${i === 2 ? C.green : C.line}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 52, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
          <Tex tex={`\\sqrt{${n}}`} size={56} />
          {strikes[i] > 0 && k(strikes[i]) > 0.15 && <div style={{ position: 'absolute', left: 14, right: 14, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${k(strikes[i])})`, transformOrigin: 'left' }} />}
        </div>
      ))}
      <div style={{ position: 'absolute', left: 794, top: 635, width: 0, height: 140, borderLeft: `6px dashed ${GOLD}`, opacity: k(l(3, 0.2)) }} />
      <TA x={794} y={600} tex={T`\text{straight line }\sqrt{72}`} size={44} color={GOLD} from={l(3, 0.2)} />
      {/* B */}
      <Card {...wrong(0, l(2, 0))} />
      <Badge x={140} y={130} start={2} end={l(2, 0)} color={RED}>
        Choice B
      </Badge>
      <R x={150} y={235} start={l(0, 0.45)} end={l(2, 0)} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`36+(1^2+2^2+3^2)=36+1+4+9=50`} size={56} color={RED} />
      </R>
      <R x={150} y={345} start={l(1, 0.3)} end={l(2, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`(1+2+3)^2=6^2=36`} size={56} color={C.green} />
      </R>
      <R x={150} y={445} start={l(1, 0.65)} end={l(2, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`36+36=72`} size={56} color={C.green} />
      </R>
      {/* A */}
      <Card {...wrong(l(2, 0), l(3, 0))} />
      <Badge x={140} y={130} start={l(2, 0.05)} end={l(3, 0)} color={RED}>
        Choice A
      </Badge>
      <R x={150} y={245} start={l(2, 0.3)} end={l(3, 0)} gap={18}>
        <Op size={56}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`6^2+6\times2=36+12=48`} size={56} color={RED} />
      </R>
      <R x={150} y={365} start={l(2, 0.65)} end={l(3, 0)} gap={18}>
        <Op size={56}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`6^2+6^2=72`} size={56} color={C.green} />
      </R>
      {/* A and B too short */}
      <Card x={100} y={110} w={1720} h={450} start={l(3, 0)} end={l(4, 0)} color={GOLD} />
      <R x={150} y={200} start={l(3, 0.1)} end={l(4, 0)}>
        <Tex tex={T`\sqrt{48}\ <\ \sqrt{50}\ <\ \sqrt{72}=\text{straight line}`} size={58} />
      </R>
      <Note from={l(3, 0.45)} to={l(4, 0)} x={150} y={340} w={1500} size={52} color={RED}>
        Both are shorter than the straight line: too short!
      </Note>
      {/* E */}
      <Card {...wrong(l(4, 0), l(5, 0))} />
      <Badge x={140} y={130} start={l(4, 0.05)} end={l(5, 0)} color={RED}>
        Choice E
      </Badge>
      <R x={150} y={245} start={l(4, 0.15)} end={l(5, 0)} gap={18}>
        <Op size={52}><span style={{ color: RED }}>✗</span></Op>
        <Tex tex={T`6\sqrt3=\sqrt{108}:\ \text{“3 roots, so }\sqrt3\text{”}`} size={52} color={RED} />
      </R>
      <R x={150} y={370} start={l(4, 0.55)} end={l(5, 0)} gap={18}>
        <Op size={52}><span style={{ color: C.green }}>✓</span></Op>
        <Tex tex={T`\sqrt{6^2+6^2}=\sqrt{36\cdot2}`} size={52} color={C.green} />
      </R>
      <Stage>
        <g opacity={k(l(4, 0.5)) * (1 - k(l(5, 0)))}>
          <Seg a={[1300, 450]} b={[1640, 450]} color={C.muted} w={7} />
          <Seg a={[1640, 450]} b={[1640, 150]} color={C.muted} w={7} />
          <Seg a={[1300, 450]} b={[1640, 150]} color={GOLD} w={11} />
          <path d="M 1620 450 L 1620 430 L 1640 430" fill="none" stroke={C.muted} strokeWidth={4} />
          <Lbl p={[1470, 495]} text="6" size={50} />
          <Lbl p={[1690, 300]} text="6" size={50} />
        </g>
      </Stage>
      {/* D */}
      <Card {...wrong(l(5, 0), 100000)} />
      <Badge x={140} y={130} start={l(5, 0.05)} color={RED}>
        Choice D
      </Badge>
      <R x={150} y={245} start={l(5, 0.2)} gap={18}>
        <Tex tex={T`\sqrt{90}>\sqrt{81}=9`} size={56} color={RED} />
      </R>
      <R x={150} y={365} start={l(5, 0.5)} gap={18}>
        <Tex tex={T`x=2,\ y=4:\ \text{total}\approx8.67<9`} size={56} color={C.green} />
      </R>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Hl x={90} y={125} w={1100} h={150} from={l(1, 0.05)} to={l(2, 0)} color={C.violetSoft} />
      <Hl x={90} y={325} w={1500} h={150} from={l(2, 0.05)} color={C.primarySoft} />
      <R x={130} y={150} start={l(0, 0.3)} gap={22}><Tag n={1} s={74} /><Tex tex={V1} size={80} color={PU} /></R>
      <R x={130} y={350} start={l(0, 0.4)} gap={22}><Tag n={2} s={74} /><Tex tex={V2} size={80} color={GR} /></R>
      <R x={150} y={260} start={l(0, 0.4)} gap={0}><Op size={60}>+</Op></R>
      <R x={130} y={560} start={l(0, 0.55)} gap={18}>
        <Op size={56}>smallest sum =</Op>
        <Op size={56}>?</Op>
      </R>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G2;
  const jx = 7 - 3 * smooth(Math.max(0, Math.min(1, (f - l(3, 0.28)) / 36)));
  const J: Pt[] = [O, [jx, 3], [12, 9], [12, 9]];
  const P = pm(g, jx, 3);
  const T2 = pm(g, 12, 9);
  const O2 = pm(g, 0, 0);
  const dg = ease(f, l(2, 0.05), 24);
  const c = pm(g, 12, 0);
  const landed = f >= l(3, 0.28) + 36;
  const stepsO = ease(f, l(3, 0.05), 14);
  return (
    <>
      <Stage>
        <PlaneBase g={g}>{null}</PlaneBase>
        <Seg a={pm(g, -0.7, 3)} b={pm(g, 13, 3)} color={C.muted} w={4} dash="14 12" o={ease(f, l(3, 0.05), 12)} />
        {/* legs of the two small triangles */}
        {f < l(2, 0.05) && (
          <>
            <Seg a={O2} b={pm(g, jx, 0)} color={PU} w={5} o={0.55} />
            <Seg a={pm(g, jx, 0)} b={P} color={PU} w={5} o={0.55} />
            <Seg a={P} b={pm(g, 12, 3)} color={GR} w={5} o={0.55} />
            <Seg a={pm(g, 12, 3)} b={T2} color={GR} w={5} o={0.55} />
          </>
        )}
        <Seg a={O2} b={P} color={PU} w={11} />
        <Seg a={P} b={T2} color={GR} w={11} />
        {f >= l(2, 0.05) && (
          <>
            <Seg a={O2} b={c} color={C.muted} w={7} prog={dg} />
            <Seg a={c} b={T2} color={C.muted} w={7} prog={dg} />
          </>
        )}
        <Seg a={O2} b={T2} color={GOLD} w={9} dash="22 14" prog={dg} />
        {[1, 2, 3].map((k) => (
          <path key={k} d={`M ${pm(g, 4 * (k - 1), 3 * (k - 1))[0]} ${pm(g, 4 * (k - 1), 3 * (k - 1))[1]} L ${pm(g, 4 * k, 3 * (k - 1))[0]} ${pm(g, 4 * k, 3 * (k - 1))[1]} L ${pm(g, 4 * k, 3 * k)[0]} ${pm(g, 4 * k, 3 * k)[1]}`} fill="none" stroke={GOLD} strokeWidth={5} opacity={stepsO * (k === 1 ? 1 : 0.7)} strokeLinejoin="round" />
        ))}
        <Dot p={O2} color={C.ink} />
        <Dot p={P} color={C.ink} />
        <Dot p={T2} color={C.ink} />
        <Lbl p={[P[0] - 14, P[1] - 38]} text={landed ? '(4, 3)' : '(x, 3)'} anchor="end" />
        <Lbl p={[T2[0] - 26, T2[1] + 2]} text="(12, 9)" anchor="end" />
        <Lbl p={pm(g, 6, 0.5)} text="12" o={dg} />
        <Lbl p={pm(g, 12.45, 4.5)} text="9" o={dg} />
      </Stage>
      <R x={1060} y={130} start={l(0, 0.55)}>
        <Tex tex={T`\text{up: }3+6=9`} size={56} />
      </R>
      <R x={1060} y={240} start={l(1, 0.3)}>
        <Tex tex={T`\text{across: }x+(12-x)=12`} size={54} />
      </R>
      <R x={1060} y={370} start={l(2, 0.3)}>
        <Tex tex={T`\sqrt{144+81}=\sqrt{225}`} size={56} />
      </R>
      <R x={1060} y={470} start={l(2, 0.8)}>
        <Tex tex={T`=15`} size={64} color={C.green} />
      </R>
      <R x={1500} y={150} start={l(3, 0.7)}>
        <Tex tex={T`x=4`} size={64} color={PU} />
      </R>
      <R x={1060} y={570} start={l(4, 0.1)}>
        <Tex tex={T`\sqrt{4^2+3^2}=\sqrt{25}=5`} size={52} color={PU} />
      </R>
      <R x={1060} y={660} start={l(4, 0.35)}>
        <Tex tex={T`\sqrt{8^2+6^2}=\sqrt{100}=10`} size={52} color={GR} />
      </R>
      <AnsChip x={1060} y={750} start={l(4, 1)} text="5 + 10 = 15" />
    </>
  );
};

const MiniPath: React.FC<{ x: number; y: number; w: number; h: number; s: number }> = ({ x, y, w, h, s }) => {
  const bent: Pt[] = [[0, 0], [3, 1], [4, 3], [6, 6]];
  const pts = bent.map(([a, b], i) => [a + (i * 2 - a) * s, b + (i * 2 - b) * s] as Pt);
  const p = pts.map(([a, b]) => [x + (a / 6) * w, y + h - (b / 6) * h] as Pt);
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Seg key={i} a={p[i]} b={p[i + 1]} color={s > 0.9 ? GOLD : COLS[i]} w={12} />
      ))}
      {p.map((q, i) => <Dot key={i} p={q} color={C.ink} r={11} />)}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const s = ease(f, l(1, 0.15), 40);
  return (
    <>
      <Card x={110} y={130} w={1700} h={320} start={l(0, 0.1)} color={PU} />
      <R x={150} y={170} start={l(0, 0.2)} gap={20}>
        <Tex tex={T`\sqrt{\square^2+\triangle^2}+\sqrt{\square^2+\triangle^2}+\cdots`} size={56} />
      </R>
      <R x={150} y={310} start={l(0, 0.5)} gap={20}>
        <Tex tex={T`\to\ \text{one path}`} size={64} color={C.green} />
      </R>
      <Stage>
        <g opacity={ease(f, l(0, 0.3), 14)}>
          <MiniPath x={1330} y={170} w={400} h={240} s={s} />
        </g>
      </Stage>
      <Card x={110} y={500} w={1700} h={250} start={l(1, 0.1)} color={GOLD} />
      <R x={150} y={530} start={l(1, 0.25)} gap={20}>
        <Tex tex={T`\text{straight}=\text{shortest}\ \checkmark`} size={64} />
      </R>
      <Note from={l(1, 0.6)} x={150} y={650} w={1600} size={50} color={C.muted}>
        Then check: can the joints land on the line?
      </Note>
      <SignOff start={l(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try(R1, R2, R3),
  'sol1-triangle': SolTriangle,
  'sol1-chain': SolChain,
  'sol1-straight': SolStraight,
  'sol1-reach': SolReach,
  'sol2-rule': SolRule,
  'sol2-add': SolAdd,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try(V1, V2),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the three roots stacked + a bent path with x = y = 0; no answer, no choices.
export const Thumb: React.FC = () => {
  const g: Geo = { K: 46, OX: 30, OY: 312, W: { x: 0, y: 0, w: 340, h: 340 }, tx: 6, ty: 6 };
  const J: Pt[] = [[0, 0], [0, 1], [0, 3], [6, 6]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>How Low</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Can It Go?</span>]}>
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {ROOTS.map((r, i) => (
          <div key={i} style={{ position: 'absolute', left: 0, top: 10 + i * 100, display: 'flex', alignItems: 'center', gap: 14 }}>
            <Tag n={(i + 1) as 1 | 2 | 3} s={52} />
            <Tex tex={r} size={52} color={COLS[i]} />
          </div>
        ))}
        {[0, 1].map((i) => (
          <div key={`p${i}`} style={{ position: 'absolute', left: 0, top: 64 + i * 100, width: 52, textAlign: 'center', lineHeight: '46px' }}><Op size={44}>+</Op></div>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 470, background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 22px', fontSize: 40, fontWeight: 900 }}>smallest?</div>
        <svg viewBox="0 0 340 340" style={{ position: 'absolute', left: 300, top: 300, width: 340, height: 340 }}>
          <rect x={0} y={0} width={340} height={340} rx={22} fill={C.card} stroke={C.line} strokeWidth={4} />
          <Pieces g={g} J={J} w={14} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
