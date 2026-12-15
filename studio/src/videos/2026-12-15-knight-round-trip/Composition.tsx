import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-knight-round-trip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const GFILL = '12,194,129';
const PFILL = '123,97,255';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (`skip` = k-th word of the phrase, `nth` = n-th occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

// ---------- boards ----------
type P = [number, number];
type BD = { R: number; C: number; ox: number; oy: number; cell: number };
const px = (b: BD, c: number) => b.ox + b.cell * (c + 0.5);
const py = (b: BD, r: number) => b.oy + b.cell * (r + 0.5);
const BIG: BD = { R: 5, C: 5, ox: 700, oy: 100, cell: 120 };
const SMB: BD = { R: 5, C: 5, ox: 120, oy: 200, cell: 96 };
const TINY: BD = { R: 5, C: 5, ox: 100, oy: 580, cell: 48 };
const SOL: BD = { R: 5, C: 5, ox: 140, oy: 150, cell: 110 };
const MINI20: BD = { R: 5, C: 5, ox: 860, oy: 340, cell: 60 };
const MINI: BD = { R: 5, C: 5, ox: 1500, oy: 360, cell: 56 };
const V37: BD = { R: 3, C: 7, ox: 575, oy: 300, cell: 110 };
const V37A: BD = { R: 3, C: 7, ox: 100, oy: 250, cell: 110 };
const V37S: BD = { R: 3, C: 7, ox: 60, oy: 340, cell: 90 };

const HOOK: P[] = [[4,0],[3,2],[4,4],[2,3],[0,4],[1,2],[0,0],[2,1],[3,3],[1,4],[0,2],[1,0],[3,1],[4,3],[2,4],[0,3],[1,1],[3,0],[4,2],[3,4],[1,3],[0,1],[2,2],[4,1],[2,0]];
const LOOP: P[] = [[4,0],[2,1],[0,0],[1,2],[2,4],[4,3],[3,1],[1,0],[2,2],[0,3],[1,1],[3,0],[4,2],[3,4],[1,3],[0,1],[2,0],[4,1],[3,3],[1,4],[0,2],[2,3],[4,4],[3,2]];
const LOOP20: P[] = [[0,0],[1,2],[2,4],[3,2],[4,4],[2,3],[3,1],[4,3],[2,2],[0,3],[1,1],[3,0],[4,2],[3,4],[1,3],[0,1],[2,0],[4,1],[3,3],[2,1]];
const VLOOP: P[] = [[0,0],[1,2],[2,0],[0,1],[1,3],[2,5],[0,6],[1,4],[2,6],[0,5],[2,4],[1,6],[0,4],[2,3],[1,5],[0,3],[2,2],[1,0],[0,2],[2,1]];

const isGreen = (r: number, c: number) => (r + c) % 2 === 0;
const SVGP = { width: 1920, height: 1080, style: { position: 'absolute', left: 0, top: 0 } as React.CSSProperties };

/** The grid. `paint(r, c)` gives 0..1 (how painted) for the green/purple tint; `dim(r, c)` fades a cell's tint. */
const Grid: React.FC<{ b: BD; paint?: (r: number, c: number) => number; dim?: (r: number, c: number) => number; plain?: boolean; opacity?: number }> = ({ b, paint, dim, plain, opacity = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: b.R * b.C }, (_, i) => {
      const r = Math.floor(i / b.C);
      const c = i % b.C;
      const t = paint ? paint(r, c) : 0;
      const d = dim ? dim(r, c) : 1;
      return (
        <g key={i}>
          <rect x={b.ox + c * b.cell} y={b.oy + r * b.cell} width={b.cell} height={b.cell} fill={plain ? '#eef0f5' : '#fff'} />
          {t > 0 && <rect x={b.ox + c * b.cell} y={b.oy + r * b.cell} width={b.cell} height={b.cell} fill={`rgba(${isGreen(r, c) ? GFILL : PFILL},${0.3 * t * d})`} />}
        </g>
      );
    })}
    {Array.from({ length: b.R + 1 }, (_, r) => (
      <line key={`h${r}`} x1={b.ox} x2={b.ox + b.C * b.cell} y1={b.oy + r * b.cell} y2={b.oy + r * b.cell} stroke={plain ? '#aeb4c4' : C.ink} strokeWidth={3} />
    ))}
    {Array.from({ length: b.C + 1 }, (_, c) => (
      <line key={`v${c}`} x1={b.ox + c * b.cell} x2={b.ox + c * b.cell} y1={b.oy} y2={b.oy + b.R * b.cell} stroke={plain ? '#aeb4c4' : C.ink} strokeWidth={3} />
    ))}
  </g>
);

const KnightG: React.FC<{ x: number; y: number; h: number; o?: number }> = ({ x, y, h, o = 1 }) => (
  <text x={x} y={y} fontSize={h} textAnchor="middle" dominantBaseline="central" fill={C.ink} stroke="#fff" strokeWidth={h * 0.07} paintOrder="stroke" opacity={o} style={{ fontFamily: '"DejaVu Sans", "FreeSerif", serif' }}>
    ♞
  </text>
);

/** A path through cell centres, drawn hop by hop (`per` frames each), with the knight at its head. */
const Hops: React.FC<{ b: BD; pts: P[]; start: number; per: number; color?: string; w?: number; nums?: boolean; knight?: boolean; opacity?: number; dots?: boolean }> = ({
  b, pts, start, per, color = VIO, w = 8, nums = false, knight = true, opacity = 1, dots = true,
}) => {
  const f = useCurrentFrame();
  const n = pts.length - 1;
  const p = Math.min(n, Math.max(0, (f - start) / per));
  const k = Math.floor(p);
  const fr = p - k;
  const xy = (q: P): P => [px(b, q[1]), py(b, q[0])];
  const done = pts.slice(0, k + 1).map(xy);
  const head: P = k < n ? [xy(pts[k])[0] + (xy(pts[k + 1])[0] - xy(pts[k])[0]) * fr, xy(pts[k])[1] + (xy(pts[k + 1])[1] - xy(pts[k])[1]) * fr] : xy(pts[n]);
  const all = [...done, head];
  return (
    <g opacity={opacity}>
      {all.length > 1 && <polyline points={all.map((q) => q.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" />}
      {dots && done.map((q, i) => <circle key={i} cx={q[0]} cy={q[1]} r={w * 0.9} fill={color} />)}
      {nums &&
        pts.map((q, i) => {
          if (i > k || (i === 0 && f < start)) return null;
          return (
            <text key={i} x={b.ox + q[1] * b.cell + 8} y={b.oy + q[0] * b.cell + 8} fontSize={48} fontWeight={900} fill={C.ink} dominantBaseline="hanging" opacity={0.8} stroke="#fff" strokeWidth={8} paintOrder="stroke">
              {i + 1}
            </text>
          );
        })}
      {knight && <KnightG x={head[0]} y={head[1]} h={b.cell * 0.78} />}
    </g>
  );
};

/** Straight arrow between two cells (`stop` = how far along, 0..1). */
const Arrow: React.FC<{ b: BD; from: P; to: P; start: number; color?: string; w?: number; stop?: number; dashed?: boolean }> = ({ b, from, to, start, color = C.ink, w = 7, stop = 0.8, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x1 = px(b, from[1]);
  const y1 = py(b, from[0]);
  const dx = (px(b, to[1]) - x1) * stop;
  const dy = (py(b, to[0]) - y1) * stop;
  const p = ease(f, start, 10);
  const x2 = x1 + dx * p;
  const y2 = y1 + dy * p;
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  const hx = 26;
  return (
    <g>
      <line x1={x1} y1={y1} x2={x2 - ux * 8} y2={y2 - uy * 8} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dashed ? '16 12' : undefined} />
      {p > 0.8 && <polygon points={`${x2},${y2} ${x2 - ux * hx - uy * 14},${y2 - uy * hx + ux * 14} ${x2 - ux * hx + uy * 14},${y2 - uy * hx - ux * 14}`} fill={color} />}
    </g>
  );
};

const Ring: React.FC<{ b: BD; cellRC: P; start: number; end?: number; color?: string; dashed?: boolean; w?: number; inset?: number }> = ({ b, cellRC, start, end = INF, color = VIO, dashed = false, w = 8, inset = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <rect x={b.ox + cellRC[1] * b.cell + inset} y={b.oy + cellRC[0] * b.cell + inset} width={b.cell - 2 * inset} height={b.cell - 2 * inset} rx={14} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dashed ? '14 10' : undefined} opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))} />
  );
};

const CellText: React.FC<{ b: BD; cellRC: P; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ b, cellRC, start, end = INF, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <text x={px(b, cellRC[1])} y={py(b, cellRC[0])} fontSize={size} fontWeight={900} fill={color} textAnchor="middle" dominantBaseline="central" stroke="#fff" strokeWidth={8} paintOrder="stroke" opacity={ease(f, start, 8) * (1 - ease(f, end - 6, 6))}>
      {children}
    </text>
  );
};

// ---------- text blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). */
const Parts: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; gap?: number }> = ({ x, y, parts, size = 56, center = false, end = INF, gap = 14 }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', fontSize: size, fontWeight: 800, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          {t}
        </span>
      ))}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CHOICES = ['12', '16', '20', '24', '25'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; checkAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], checkAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const ok = i === 3 && f >= checkAt;
        const gp = ok ? Math.min(1.12, pop(f, checkAt)) : 1;
        return (
          <div key={i} style={{ background: ok ? OK : C.card, color: ok ? '#fff' : C.ink, border: `4px solid ${ok ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: ok ? '#fff' : C.muted, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {ok ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m2b?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      A knight moves on a {mk(m1, '5×5 board')}. It starts on some square, {mk(m2, 'never lands on a square twice')}, and finally {mk(m2b, 'returns to its starting square')}. What is the {mk(m3, 'largest number of different squares')} it can visit?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'tour');
  const pill = wf(scene, 0, 'never');
  return (
    <>
      <Label x={380} y={330} center size={64} weight={900} start={2}>Greta's knight</Label>
      <svg {...SVGP}>
        <Grid b={BIG} />
        <Hops b={BIG} pts={HOOK} start={t0} per={5} nums color={VIO} w={8} knight={f < t0 + 5 * (HOOK.length - 1)} />
      </svg>
      <Chip x={1000} y={742} center start={pill} color={VIO} size={52}>25 squares, no repeats</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const b: BD = { R: 5, C: 5, ox: BIG.ox + (SMB.ox - BIG.ox) * k, oy: BIG.oy + (SMB.oy - BIG.oy) * k, cell: BIG.cell + (SMB.cell - BIG.cell) * k };
  const pulses = ['twelve', 'sixteen', 'twenty', 'twenty-four', 'twenty-five'].map((w) => wf(scene, 4, w));
  const home = wf(scene, 2, 'then');
  const hx = px(SMB, 0);
  const hy = py(SMB, 4);
  const R = SMB.cell * 0.66;
  const a0 = (-70 * Math.PI) / 180;
  const a1 = (215 * Math.PI) / 180;
  const ex = hx + R * Math.cos(a1);
  const ey = hy + R * Math.sin(a1);
  const tx = -Math.sin(a1);
  const ty = Math.cos(a1);
  return (
    <>
      <svg {...SVGP}>
        <Grid b={b} />
        <Hops b={b} pts={HOOK} start={-1000} per={1} nums knight={false} opacity={1 - ease(f, 0, 20)} dots={false} />
        <KnightG x={px(b, 0)} y={py(b, 4)} h={b.cell * 0.78} />
        {f >= home && (
          <g opacity={ease(f, home, 10)}>
            <path d={`M ${hx + R * Math.cos(a0)} ${hy + R * Math.sin(a0)} A ${R} ${R} 0 1 1 ${ex} ${ey}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${ex + tx * 22},${ey + ty * 22} ${ex - ty * 14},${ey + tx * 14} ${ex + ty * 14},${ey - tx * 14}`} fill={VIO} />
          </g>
        )}
      </svg>
      <Label x={SMB.ox + 2.5 * SMB.cell} y={SMB.oy + 5 * SMB.cell + 20} center start={home} size={52} color={VIO}>home</Label>
      <QCard x={680} y={170} w={1200} m1={wf(scene, 1, 'five by five')} m2={wf(scene, 2, 'never lands')} m2b={home} m3={wf(scene, 3, 'largest number')} />
      <ChoiceRow x={680} y={548} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wf(scene, 0, 'two squares');
  const t2 = wf(scene, 0, 'one sideways');
  const L2 = at(scene, 1);
  const lp = wf(scene, 1, 'closed loop');
  const legs: P[] = [[2, 2], [2, 4], [3, 4]];
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SMB} />
        <Hops b={SMB} pts={legs} start={t1} per={t2 - t1 + 4} color={AMB} w={9} />
      </svg>
      <Label x={(px(SMB, 2) + px(SMB, 4)) / 2} y={py(SMB, 2) - 78} center start={t1 + 6} size={56} color={AMB} weight={900}>2</Label>
      <Label x={px(SMB, 4) + 56} y={(py(SMB, 2) + py(SMB, 3)) / 2 - 30} start={t2} size={56} color={AMB} weight={900}>1</Label>
      <QCard x={680} y={170} w={1200} />
      <ChoiceRow x={680} y={548} />
      {f >= L2 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, L2, 12) }}>
          <svg {...SVGP}>
            <rect x={700} y={660} width={230} height={150} rx={50} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="22 14" />
            <polygon points="830,634 876,660 830,686" fill={VIO} />
          </svg>
          <Label x={980} y={705} start={lp} size={56}>loop: count its squares</Label>
        </div>
      )}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} />
    <ChoiceRow x={60} y={462} />
    <svg {...SVGP}>
      <Grid b={TINY} />
      <KnightG x={px(TINY, 0)} y={py(TINY, 4)} h={TINY.cell * 0.78} />
    </svg>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: paint ----------
const Dot: React.FC<{ x: number; y: number; color: string; start: number; end?: number; r?: number }> = ({ x, y, color, start, end = INF, r = 40 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }} />;
};

const PaintScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const t0 = wf(scene, 0, 'paint');
  const paint = (r: number, c: number) => ease(f, t0 + (r + c) * 5 + c, 10);
  const CORN: P[] = [[0, 0], [0, 4], [4, 0], [4, 4]];
  const cornerAt = wf(scene, 1, 'corners');
  const TG: P[] = [[0, 1], [0, 3], [1, 0], [1, 4], [3, 0], [3, 4], [4, 1], [4, 3]];
  const a0 = wf(scene, 2, 'all eight');
  const stepSegs: P[] = [[2, 2], [2, 3], [2, 4], [3, 4]];
  const s2 = wf(scene, 3, 'is three');
  const s3 = wf(scene, 3, 'such');
  const s1 = wf(scene, 3, 'changes');
  const chips = [GFILL, PFILL, GFILL, PFILL];
  const chipAt = [wf(scene, 3, 'one square'), s1, s2, s3];
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SOL} paint={paint} />
        {CORN.map((q, i) => <Ring key={i} b={SOL} cellRC={q} start={cornerAt + i * 4} end={L3} color={GRN} w={10} />)}
        {f >= L3 && f < L4 && TG.map((q, i) => <Arrow key={i} b={SOL} from={[2, 2]} to={q} start={a0 + i * 4} color={C.ink} stop={0.72} />)}
        {TG.map((q, i) => <Ring key={`r${i}`} b={SOL} cellRC={q} start={a0 + i * 4 + 8} end={L4} color={VIO} w={9} />)}
        {f >= L4 && (
          <g>
            <Arrow b={SOL} from={stepSegs[0]} to={stepSegs[1]} start={s1} color={AMB} stop={0.7} w={9} />
            <Arrow b={SOL} from={stepSegs[1]} to={stepSegs[2]} start={s2 + 6} color={AMB} stop={0.7} w={9} />
            <Arrow b={SOL} from={stepSegs[2]} to={stepSegs[3]} start={s3} color={AMB} stop={0.7} w={9} />
          </g>
        )}
        <KnightG x={px(SOL, 2)} y={py(SOL, 2)} h={SOL.cell * 0.78} />
      </svg>
      {/* L1-L2: legend and counts */}
      <Win from={wf(scene, 0, 'green')} to={L3}>
        <Dot x={810} y={265} r={34} color={`rgba(${GFILL},1)`} start={wf(scene, 0, 'green')} />
        <Dot x={810} y={375} r={34} color={`rgba(${PFILL},1)`} start={wf(scene, 0, 'purple')} />
        <Parts x={870} y={232} size={60} parts={[[<span key="a" style={{ color: GRN }}>green</span>, wf(scene, 0, 'green')]]} />
        <Parts x={870} y={342} size={60} parts={[[<span key="a" style={{ color: VIO }}>purple</span>, wf(scene, 0, 'purple')]]} />
        <Parts x={1130} y={232} size={60} parts={[[<span key="a" style={{ color: GRN }}>13</span>, wf(scene, 1, 'thirteen')]]} />
        <Parts x={1130} y={342} size={60} parts={[[<span key="a" style={{ color: VIO }}>12</span>, wf(scene, 1, 'twelve')]]} />
        <Chip x={780} y={470} start={wf(scene, 1, 'four')} color={GRN} soft size={52}>4 corners are green</Chip>
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Chip x={780} y={260} start={wf(scene, 2, 'eight')} color={VIO} size={60}>8 hops → all purple</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        {chips.map((c, i) => (
          <div key={i}>
            <Dot x={830 + i * 150} y={290} r={44} color={`rgba(${c},1)`} start={chipAt[i]} />
            {i > 0 && <Label x={830 + i * 150 - 100} y={262} start={chipAt[i]} size={52} weight={900} color={AMB}>→</Label>}
          </div>
        ))}
        <Chip x={780} y={400} start={s2} color={AMB} size={56}>3 steps</Chip>
      </Win>
      {/* L5 */}
      <Win from={L5} to={INF}>
        <Chip x={780} y={260} start={wf(scene, 4, 'three')} color={AMB} size={60}>3 switches = odd</Chip>
        <Chip x={780} y={390} start={wf(scene, 4, 'every')} color={VIO} size={60}>every hop flips the color</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: pairs ----------
const SEQ = ['G', 'P', 'G', 'P', 'G', 'P'];
const PairsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const alt = wf(scene, 0, 'alternate');
  const fol = wf(scene, 0, 'followed');
  const X0 = 830;
  const D = 150;
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SOL} paint={() => 1} />
        <KnightG x={px(SOL, 2)} y={py(SOL, 2)} h={SOL.cell * 0.78} />
      </svg>
      <Win from={0} to={INF}>
        {SEQ.map((s, i) => (
          <div key={i}>
            <Dot x={X0 + i * D} y={290} r={46} color={s === 'G' ? `rgba(${GFILL},1)` : `rgba(${PFILL},1)`} start={alt + i * 10} />
            {i > 0 && f >= alt + i * 10 && <div style={{ position: 'absolute', left: X0 + i * D - D + 52, top: 262, width: D - 104, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.muted, opacity: ease(f, alt + i * 10, 8) }}>→</div>}
          </div>
        ))}
        <Label x={X0 + 6 * D - 60} y={256} start={alt + 60} size={60} weight={900} color={C.muted}>…</Label>
        {[0, 1, 2].map((k) => (
          <div key={k} style={{ position: 'absolute', left: X0 + 2 * k * D - 62, top: 214, width: D + 124, height: 152, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 76, opacity: ease(f, fol + k * 8, 10) }} />
        ))}
      </Win>
      <Win from={L2} to={INF}>
        <Parts x={780} y={470} size={56} parts={[[<span key="g" style={{ color: GRN }}>green</span>, wf(scene, 1, 'green')], [<span key="e">=</span>, wf(scene, 1, 'as many')], [<span key="p" style={{ color: VIO }}>purple</span>, wf(scene, 1, 'purple')]]} />
      </Win>
      <Win from={L3} to={INF}>
        <Parts x={780} y={590} size={56} parts={[[<Tex key="a" tex={T`${vc(T`\text{purple}`)} \le 12`} size={64} />, wf(scene, 2, 'twelve')]]} />
        <Parts x={780} y={700} size={56} parts={[[<Tex key="a" tex={T`${gc(T`\text{green}`)} \le 12`} size={64} />, wf(scene, 2, 'twelve', 0, 0, 1)]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: build ----------
const BuildScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const follow = wf(scene, 1, 'follow');
  const pathPts = LOOP.slice(0, 24);
  const closeAt = wf(scene, 2, 'last hop');
  const home = wf(scene, 2, 'home');
  const skip = wf(scene, 3, 'skipped');
  const chime = lineEnd(scene, 5);
  const ans = at(scene, 5);
  const SK: P = [0, 4];
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SOL} paint={() => 1} />
        <Hops b={SOL} pts={pathPts} start={follow} per={4} color={VIO} w={9} knight={f < closeAt} />
        {f >= closeAt && <Hops b={SOL} pts={[LOOP[23], LOOP[0]]} start={closeAt} per={14} color={OK} w={11} dots={false} />}
        <Ring b={SOL} cellRC={SK} start={skip} color={RED} dashed w={9} />
      </svg>
      <Chip x={780} y={190} start={wf(scene, 0, 'twelve')} end={L4} color={VIO} soft size={60}>All 12 purple?</Chip>
      <Chip x={px(SOL, 0) + 40} y={py(SOL, 4) + 78} start={home} color={OK} size={52}>home!</Chip>
      <Label x={px(SOL, 4) + 90} y={py(SOL, 0) - 34} start={skip} size={52} color={RED}>skipped: a green corner</Label>
      <Parts x={780} y={480} size={72} gap={22} parts={[[<span key="a" style={{ color: VIO }}>12</span>, wf(scene, 4, 'twelve')], [<span key="b">+</span>, wf(scene, 4, 'plus')], [<span key="c" style={{ color: GRN }}>12</span>, wf(scene, 4, 'twelve', 0, 0, 1)], [<span key="d">=</span>, ans], [<span key="e" style={{ color: OK }}>24</span>, ans]]} />
      <ChoiceRow x={740} y={720} checkAt={ans} />
      <Confetti x={1300} y={500} start={chime} seed={24} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2 ----------
const rowLab = (r: number) => 5 - r; // bottom = 1
const Sol2Scene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const lab0 = wf(scene, 0, 'rows');
  const CEN: P = [2, 2];
  const TG: [P, string, boolean][] = [[[0, 1], '+1', true], [[0, 3], '+3', false], [[1, 0], '−1', true], [[1, 4], '+3', false], [[3, 0], '−3', false], [[3, 4], '+1', true], [[4, 1], '−3', false], [[4, 3], '−1', true]];
  const one = wf(scene, 2, 'by one');
  const three = wf(scene, 2, 'three');
  const evenSeq = [wf(scene, 2, 'flips'), wf(scene, 2, 'odd', 0, 0, 1), wf(scene, 2, 'even', 0, 0, 1), wf(scene, 2, 'odd', 0, 0, 2)];
  const homeAt = wf(scene, 3, 'home');
  const ans = wf(scene, 5, 'twenty-four');
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SOL} plain />
        {f >= L2 && f < L3 && <Ring b={SOL} cellRC={[4, 0]} start={wf(scene, 1, 'bottom')} color={VIO} w={9} />}
        <CellText b={SOL} cellRC={[4, 0]} start={wf(scene, 1, 'two')} end={L3} color={VIO}>2</CellText>
        {f >= L3 && f < L4 && TG.map(([q], i) => <Arrow key={i} b={SOL} from={CEN} to={q} start={wf(scene, 2, 'changes') + i * 3} color={C.muted} stop={0.55} w={6} />)}
        {TG.map(([q, t, one1], i) => <CellText key={i} b={SOL} cellRC={q} start={one1 ? one : three} end={L4} color={one1 ? VIO : AMB}>{t}</CellText>)}
        {f >= L4 && f < L5 && (
          <g opacity={ease(f, homeAt, 10)}>
            <polygon points={`${px(SOL, 0) - 38},${py(SOL, 4) - 4} ${px(SOL, 0)},${py(SOL, 4) - 40} ${px(SOL, 0) + 38},${py(SOL, 4) - 4}`} fill={VIO} />
            <rect x={px(SOL, 0) - 26} y={py(SOL, 4) - 6} width={52} height={40} fill={VIO} />
          </g>
        )}
        <KnightG x={f >= L4 ? px(SOL, 0) : px(SOL, 2)} y={f >= L4 ? py(SOL, 4) : py(SOL, 2)} h={SOL.cell * 0.7} />
        {f >= ans && (
          <g opacity={ease(f, ans, 12)}>
            <Grid b={MINI} plain />
            <Hops b={MINI} pts={LOOP.concat([LOOP[0]])} start={ans} per={1} knight={false} dots={false} w={5} color={OK} />
          </g>
        )}
      </svg>
      {f >= lab0 && [1, 2, 3, 4, 5].map((k, i) => (
        <div key={k}>
          <Label x={SOL.ox - 30} y={py(SOL, 5 - k) - 30} center start={lab0 + i * 8} size={52} weight={900} color={C.muted}>{k}</Label>
          <Label x={px(SOL, k - 1)} y={SOL.oy + 5 * SOL.cell + 14} center start={lab0 + i * 8} size={52} weight={900} color={C.muted}>{k}</Label>
        </div>
      ))}
      <Win from={L2} to={L3}>
        <Parts x={800} y={250} size={64} parts={[[<Tex key="a" tex={T`1 + 1 =`} size={72} />, wf(scene, 1, 'one plus one')], [<Tex key="b" tex={T`2`} size={72} />, wf(scene, 1, 'two')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={800} y={220} start={wf(scene, 2, 'odd')} color={VIO} size={60}>odd</Chip>
        <Parts x={800} y={360} size={60} gap={18} parts={[[<span key="0" style={{ color: C.ink }}>even</span>, evenSeq[0]], [<span key="1" style={{ color: C.muted }}>→</span>, evenSeq[1] - 2], [<span key="2" style={{ color: VIO }}>odd</span>, evenSeq[1]], [<span key="3" style={{ color: C.muted }}>→</span>, evenSeq[2] - 2], [<span key="4">even</span>, evenSeq[2]], [<span key="5" style={{ color: C.muted }}>→</span>, evenSeq[3] - 2], [<span key="6" style={{ color: VIO }}>odd</span>, evenSeq[3]]]} />
      </Win>
      <Win from={L4} to={L5}>
        <Label x={800} y={230} start={wf(scene, 3, 'sum')} size={56} w={1000}>back home: same sum</Label>
        <Label x={800} y={330} start={wf(scene, 3, 'even')} size={56} w={1060} color={VIO}>→ even number of hops</Label>
      </Win>
      <Win from={L5} to={L6}>
        <Label x={800} y={230} start={wf(scene, 4, 'many')} size={56} w={1000}>loop: hops = squares</Label>
        <Label x={800} y={330} start={wf(scene, 4, 'even')} size={56} w={1060} color={VIO}>→ even number of squares</Label>
      </Win>
      <Win from={L6} to={L7}>
        <Parts x={800} y={210} size={100} gap={30} parts={[[<span key="a" style={{ color: RED, fontWeight: 900 }}>25</span>, wf(scene, 5, 'twenty-five')], [<span key="b" style={{ color: RED, fontSize: 56 }}>✗ odd</span>, wf(scene, 5, 'odd')]]} />
        <Parts x={800} y={400} size={100} gap={30} parts={[[<span key="a" style={{ color: OK, fontWeight: 900 }}>24</span>, ans], [<span key="b" style={{ color: OK, fontSize: 56 }}>✓ even</span>, ans + 6]]} />
      </Win>
      <Win from={L7} to={INF}>
        <Chip x={800} y={220} start={wf(scene, 6, 'when')} color={GRN} size={56}>When to use it</Chip>
        <Label x={800} y={350} start={wf(scene, 6, 'ceiling')} size={56} w={660}>fast ceiling: a knight loop never has an odd number of squares</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; active: number; head: string; gone?: number; children?: React.ReactNode }> = ({ y, start, active, head, gone = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  return (
    <div style={{ position: 'absolute', left: 760, top: y, width: 1100, height: 160, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (active ? 1 : 0.4) * (1 - ease(f, gone, 10)), display: 'flex', alignItems: 'center', gap: 30, padding: '0 36px' }}>
      <div style={{ fontSize: 96, fontWeight: 900, color: RED, lineHeight: 1 }}>{head}</div>
      <div style={{ fontSize: 52, fontWeight: 800, display: 'flex', flexDirection: 'column', gap: 6, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Ex: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = C.ink, children }) => {
  const f = useCurrentFrame();
  return <div style={{ color, opacity: ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 10)) * 10}px)` }}>{children}</div>;
};

const partner = (r: number, c: number): P => (c > 0 ? [r, c - 1] : [r, 1]);
const PURPLES: P[] = Array.from({ length: 25 }, (_, i): P => [Math.floor(i / 5), i % 5]).filter(([r, c]) => !isGreen(r, c));
const RING: P[] = Array.from({ length: 25 }, (_, i): P => [Math.floor(i / 5), i % 5]).filter(([r, c]) => r === 0 || r === 4 || c === 0 || c === 4);

const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const act = (k: number) => (k === 0 ? f < L(2) : k === 1 ? f >= L(2) && f < L(4) : k === 2 ? f >= L(4) && f < L(6) : f >= L(6));
  const tour0 = wf(scene, 0, 'twenty-five');
  const bad = wf(scene, 1, 'too far');
  const partnerAt = wf(scene, 3, 'partner');
  const l7 = L(6);
  const y3 = 660 - 510 * ease(f, l7, 14);
  const in20 = wf(scene, 6, 'settled');
  const in24 = wf(scene, 6, 'ours');
  return (
    <>
      <svg {...SVGP}>
        <Grid b={SOL} paint={() => 1} dim={(r, c) => (f >= L(2) && f < L(4) ? (isGreen(r, c) ? (f >= partnerAt && PURPLES.some(([pr, pc]) => { const q = partner(pr, pc); return q[0] === r && q[1] === c; }) ? 1 : 0.05) : 1) : 1)} />
        {f < L(2) && (
          <>
            <Hops b={SOL} pts={HOOK} start={tour0} per={3} color={VIO} w={8} />
            {f >= bad && (
              <g opacity={ease(f, bad, 10)}>
                <line x1={px(SOL, 0)} y1={py(SOL, 2)} x2={px(SOL, 0)} y2={py(SOL, 4)} stroke={RED} strokeWidth={9} strokeDasharray="16 12" />
                <text x={px(SOL, 0) + 40} y={py(SOL, 3)} fontSize={80} fontWeight={900} fill={RED} dominantBaseline="central" stroke="#fff" strokeWidth={10} paintOrder="stroke">✗</text>
              </g>
            )}
          </>
        )}
        {f >= L(2) && f < L(4) && (
          <>
            {PURPLES.map(([r, c], i) => <Ring key={i} b={SOL} cellRC={[r, c]} start={wf(scene, 2, 'purple') + i * 2} end={L(4)} color={VIO} w={7} />)}
            {PURPLES.map(([r, c], i) => {
              const q = partner(r, c);
              return f >= partnerAt + i * 3 ? <line key={`l${i}`} x1={px(SOL, c)} y1={py(SOL, r)} x2={px(SOL, q[1])} y2={py(SOL, q[0])} stroke={AMB} strokeWidth={10} strokeLinecap="round" opacity={ease(f, partnerAt + i * 3, 8)} /> : null;
            })}
          </>
        )}
        {f >= L(4) && f < L(6) && RING.map(([r, c], i) => <Ring key={i} b={SOL} cellRC={[r, c]} start={wf(scene, 4, 'sixteen', 0, 0, 1) + i * 2} end={L(6)} color={RED} w={7} inset={4} />)}
        {f >= L(4) && f < L(6) && (
          <>
            <Arrow b={SOL} from={[4, 0]} to={[2, 1]} start={wf(scene, 5, 'both')} color={AMB} stop={0.78} w={9} />
            <Arrow b={SOL} from={[4, 0]} to={[3, 2]} start={wf(scene, 5, 'both', 0, 8)} color={AMB} stop={0.78} w={9} />
            <KnightG x={px(SOL, 0)} y={py(SOL, 4)} h={SOL.cell * 0.7} />
          </>
        )}
        {f >= L(6) && (
          <>
            <Hops b={SOL} pts={LOOP.concat([LOOP[0]])} start={in24} per={2} color={OK} w={9} knight={false} dots={false} opacity={ease(f, in24, 6)} />
            <Grid b={MINI20} />
            <Hops b={MINI20} pts={LOOP20.concat([LOOP20[0]])} start={in20} per={3} color={RED} w={6} knight={false} dots={false} />
          </>
        )}
      </svg>
      <TrapCard y={150} start={0} active={act(0) ? 1 : 0} head="25" gone={l7}>
        <Ex start={wf(scene, 0, 'tempting')}>the tempting one</Ex>
        <Ex start={wf(scene, 1, 'too far')} color={RED}>{f >= L(1) ? 'ends too far from home' : ''}</Ex>
      </TrapCard>
      <TrapCard y={320} start={L(2)} active={act(1) ? 1 : 0} head="12" gone={l7}>
        <Ex start={wf(scene, 2, 'counted')}>only the purple squares</Ex>
        <Ex start={wf(scene, 3, 'twice')} color={RED}>{f >= L(3) ? 'but the loop is twice as long' : ''}</Ex>
      </TrapCard>
      <TrapCard y={490} start={L(4)} active={act(2) ? 1 : 0} head="16" gone={l7}>
        <Ex start={wf(scene, 4, 'outer')}>the outer ring</Ex>
        <Ex start={wf(scene, 5, 'leave')} color={RED}>{f >= L(5) ? 'both corner hops leave it ✗' : ''}</Ex>
      </TrapCard>
      <TrapCard y={y3} start={l7} active={act(3) ? 1 : 0} head="20">
        <Ex start={wf(scene, 6, 'settled')}>a smaller loop</Ex>
      </TrapCard>
      <Win from={wf(scene, 6, 'settled')} to={INF}>
        <Chip x={860} y={662} start={in20 + 40} color={RED} size={52} soft>20 squares</Chip>
        <Chip x={px(SOL, 2)} y={SOL.oy + 5 * SOL.cell + 24} center start={wf(scene, 6, 'twenty-four')} color={OK} size={60}>24 squares</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarScene: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <svg {...SVGP}>
      <Grid b={V37} />
      <KnightG x={px(V37, 0)} y={py(V37, 0)} h={V37.cell * 0.78} />
    </svg>
    <Chip x={V37.ox - 150} y={V37.oy + 1.5 * V37.cell - 36} center start={wf(scene, 0, 'three')} color={VIO} soft size={52}>3 tall</Chip>
    <Chip x={V37.ox + 3.5 * V37.cell} y={V37.oy - 100} center start={wf(scene, 0, 'seven')} color={VIO} soft size={52}>7 wide</Chip>
    <Label x={960} y={690} center start={wf(scene, 1, 'never')} size={52} w={1500}>never land twice · end back home · most squares?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <svg {...SVGP}>
      <Grid b={V37S} />
      <KnightG x={px(V37S, 0)} y={py(V37S, 0)} h={V37S.cell * 0.78} />
    </svg>
    <Label x={60} y={680} start={0} size={52} w={1150}>3×7 board: never land twice, end back home. Most squares?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const paintAt = wf(scene, 0, 'paint');
  const paint = (r: number, c: number) => ease(f, paintAt + (r + c) * 4, 10);
  const lp = wf(scene, 2, 'loop');
  const skip = wf(scene, 2, 'so');
  const chime = lineEnd(scene, 3);
  return (
    <>
      <svg {...SVGP}>
        <Grid b={V37A} paint={paint} />
        <KnightG x={px(V37A, 0)} y={py(V37A, 0)} h={V37A.cell * 0.78} />
        {f >= L3 && <Hops b={V37A} pts={VLOOP.concat([VLOOP[0]])} start={lp} per={4} color={VIO} w={9} />}
        <Ring b={V37A} cellRC={[1, 1]} start={skip} color={RED} dashed w={9} />
      </svg>
      <Parts x={960} y={250} size={60} parts={[[<span key="a" style={{ color: GRN }}>11 green</span>, wf(scene, 0, 'eleven')]]} />
      <Parts x={960} y={340} size={60} parts={[[<span key="a" style={{ color: VIO }}>10 purple</span>, wf(scene, 0, 'ten')]]} />
      <Parts x={960} y={440} size={60} parts={[[<Tex key="a" tex={T`${vc(T`\text{purple}`)} \le 10`} size={64} />, wf(scene, 1, 'ten')]]} />
      <Parts x={960} y={530} size={60} parts={[[<Tex key="a" tex={T`${gc(T`\text{green}`)} \le 10`} size={64} />, wf(scene, 1, 'each')]]} />
      <Parts x={960} y={640} size={84} gap={20} parts={[[<span key="a" style={{ color: VIO }}>10</span>, L4], [<span key="b">+</span>, L4], [<span key="c" style={{ color: GRN }}>10</span>, L4], [<span key="d">=</span>, L4], [<span key="e" style={{ color: OK }}>20</span>, L4]]} />
      <Confetti x={1620} y={640} start={chime} seed={20} />
      <Chime start={chime} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} center start={wf(scene, 0, 'every')} end={L2} size={64} weight={900} w={1500}>Every hop flips the color</Label>
      <Chip x={960} y={380} center start={wf(scene, 0, 'half')} end={L2} color={GRN} size={60}>a loop is half one color, half the other</Chip>
      <Label x={960} y={230} center start={wf(scene, 1, 'scarcer')} end={L3 + 400} size={64} weight={900} w={1500} color={GRN}>The scarcer color caps the loop</Label>
      <Chip x={960} y={380} center start={wf(scene, 1, 'build')} end={L3 + 400} color={VIO} soft size={60}>then build a loop that reaches the cap</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy looping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-paint': PaintScene,
  'sol1-pairs': PairsScene,
  'sol1-build': BuildScene,
  sol2: Sol2Scene,
  traps: TrapsScene,
  variant: VarScene,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail: the board with a partial loop ending in a dashed "?" hop. No count, no choices.
export const Thumb: React.FC = () => {
  const B: BD = { R: 5, C: 5, ox: 40, oy: 40, cell: 120 };
  const part = LOOP.slice(0, 9);
  const last = part[8];
  const nxt = LOOP[9];
  const xy = (q: P): P => [px(B, q[1]), py(B, q[0])];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Close', <span key="u" style={{ color: RED }}>the Loop?</span>]}>
      <svg width={680} height={680} viewBox="0 0 680 680">
        <g transform="translate(20,20)">
          <Grid b={B} paint={() => 1} />
          <polyline points={part.map((q) => xy(q).join(',')).join(' ')} fill="none" stroke={VIO} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
          {part.map((q, i) => <circle key={i} cx={xy(q)[0]} cy={xy(q)[1]} r={11} fill={VIO} />)}
          <line x1={xy(last)[0]} y1={xy(last)[1]} x2={xy(nxt)[0]} y2={xy(nxt)[1]} stroke={RED} strokeWidth={12} strokeDasharray="20 14" strokeLinecap="round" />
          <circle cx={xy(nxt)[0]} cy={xy(nxt)[1]} r={42} fill="#fff" stroke={RED} strokeWidth={8} />
          <text x={xy(nxt)[0]} y={xy(nxt)[1] + 2} fontSize={64} fontWeight={900} fill={RED} textAnchor="middle" dominantBaseline="central">?</text>
          <KnightG x={xy(LOOP[0])[0]} y={xy(LOOP[0])[1]} h={96} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
