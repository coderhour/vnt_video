import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-exactly-five-end-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

/** Scene-relative frame of a spoken phrase in line i (position in the line text, so approximate); `off` frames added. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const l = s.lines[i];
  const t = l.text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = t.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round(l.frames * 0.92 * (idx / t.length)) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** A pill. `strike` = frame a red line crosses it (a wrong idea). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; strike?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, strike = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
      {f >= strike && <div style={{ position: 'absolute', left: 10, top: '50%', marginTop: -5, width: `${ease(f, strike, 12) * 94}%`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A round token with a number in it. */
const Tok: React.FC<{ x: number; y: number; n: string | number; start: number; color?: string; end?: number }> = ({ x, y, n, start, color = VIO, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 3px 10px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};

// ---------- zero beads (amber: the zeros at the END of a number) ----------
const Bead: React.FC<{ size: number; start: number; dashed?: boolean }> = ({ size, start, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start) return <span style={{ display: 'inline-block', width: size * 0.78 }} />;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: size * 0.78, height: size * 1.05, boxSizing: 'border-box', borderRadius: size * 0.2, fontSize: size * 0.8, fontWeight: 900, lineHeight: 1,
      background: dashed ? 'transparent' : 'rgba(245,159,10,0.2)', border: `${Math.max(4, size / 14)}px ${dashed ? 'dashed' : 'solid'} ${AMB}`, color: '#b3730a', transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{dashed ? '' : '0'}</span>
  );
};
/** Digits then trailing zeros: plain until `amberAt`, then amber beads one by one. The last `hlN` digits turn violet at `hl`. */
const Digs: React.FC<{ pre: string; zeros: number; size?: number; amberAt?: number; hl?: number; hlN?: number; step?: number; dim?: number }> = ({ pre, zeros, size = 64, amberAt = INF, hl = INF, hlN = 3, step = 6, dim = INF }) => {
  const f = useCurrentFrame();
  const h = f >= hl;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: size, fontWeight: 900, letterSpacing: 1, whiteSpace: 'nowrap' }}>
      <span style={{ color: f >= dim ? MET : C.ink }}>{h ? pre.slice(0, -hlN) : pre}</span>
      {h && <span style={{ color: VIO }}>{pre.slice(-hlN)}</span>}
      {f < amberAt ? <span>{'0'.repeat(zeros)}</span> : Array.from({ length: zeros }, (_, i) => <Bead key={i} size={size} start={amberAt + i * step} />)}
    </span>
  );
};
const Num: React.FC<{ x: number; y: number; start: number; pre: string; zeros: number; size?: number; amberAt?: number; hl?: number; hlN?: number }> = ({ x, y, start, ...p }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) }}><Digs {...p} /></div>;
};
/** n empty dashed beads: the slots to fill. */
const Slot: React.FC<{ x: number; y: number; n: number; start: number; size?: number; end?: number }> = ({ x, y, n, start, size = 80, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: 1 - ease(f, end - 7, 7) }}>
      {Array.from({ length: n }, (_, i) => <Bead key={i} size={size} start={start + i * 4} dashed />)}
    </div>
  );
};

// ---------- the staircase: zeros of n! as n grows ----------
type Seg = { a: number; b: number; z: number; at: number; red?: number };
const Chart: React.FC<{ x0: number; y0: number; w: number; h: number; nmin: number; nmax: number; zmin: number; zmax: number; segs: Seg[]; xt: number[]; yt: number[]; dash?: { z: number; at: number; color?: string; pulse?: number }[]; start?: number; end?: number }> = ({
  x0, y0, w, h, nmin, nmax, zmin, zmax, segs, xt, yt, dash = [], start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (n: number) => x0 + ((n - nmin) / (nmax - nmin + 1)) * w;
  const py = (z: number) => y0 - ((z - zmin) / (zmax - zmin)) * h;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={x0} y1={y0} x2={x0 + w} y2={y0} stroke={MET} strokeWidth={6} />
        <line x1={x0} y1={y0} x2={x0} y2={y0 - h - 20} stroke={MET} strokeWidth={6} />
        {xt.map((n) => <line key={n} x1={px(n)} y1={y0} x2={px(n)} y2={y0 + 12} stroke={MET} strokeWidth={5} />)}
        {dash.map((d, i) => {
          const p = d.pulse !== undefined ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - d.pulse) / 40))) : 0;
          return <line key={i} x1={x0} y1={py(d.z)} x2={x0 + w} y2={py(d.z)} stroke={d.color ?? RED} strokeWidth={6 + 8 * p} strokeDasharray="16 14" strokeLinecap="round" opacity={ease(f, d.at, 10)} />;
        })}
        {segs.map((s, i) => {
          const prev = segs[i - 1];
          const col = s.red !== undefined && f >= s.red ? RED : GRN;
          return (
            <g key={i} opacity={ease(f, s.at, 12)}>
              {prev && prev.z !== s.z && <line x1={px(s.a)} y1={py(prev.z)} x2={px(s.a)} y2={py(s.z)} stroke={col} strokeWidth={9} strokeLinecap="round" />}
              <line x1={px(s.a)} y1={py(s.z)} x2={px(s.b + 1)} y2={py(s.z)} stroke={col} strokeWidth={9} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', left: x0 + 14, top: y0 - h - 40, fontSize: 48, fontWeight: 800, color: MET }}>zeros</div>
      <div style={{ position: 'absolute', left: x0 + w + 10, top: y0 - 30, fontSize: 48, fontWeight: 800, color: MET }}>n</div>
      {xt.map((n) => <div key={n} style={{ position: 'absolute', left: px(n) - 60, top: y0 + 14, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 800, color: MET }}>{n}</div>)}
      {yt.map((z) => <div key={z} style={{ position: 'absolute', left: x0 - 110, top: py(z) - 30, width: 90, textAlign: 'right', fontSize: 48, fontWeight: 800, color: MET }}>{z}</div>)}
    </div>
  );
};
const zeros = (n: number) => Math.floor(n / 5) + Math.floor(n / 25) + Math.floor(n / 125);
/** Constant-height pieces of the staircase for n in [lo, hi]. */
const stairs = (lo: number, hi: number, at: (k: number) => number, redAt?: Record<number, number>): Seg[] => {
  const out: Seg[] = [];
  for (let n = lo; n <= hi; n++) {
    const last = out[out.length - 1];
    if (last && zeros(n) === last.z && !(n % 25 === 0)) last.b = n;
    else out.push({ a: n, b: n, z: zeros(n), at: at(out.length), red: redAt?.[n] });
  }
  return out;
};

// ---------- question card and the five choices ----------
const nf = T`n!`;
const QC: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; zeros?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, zeros: zn = 5, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {!variant && <>Here, <Tex tex={nf} size={sz} /> means {mk(m1, <Tex tex={T`1 \times 2 \times 3 \times \cdots \times n`} size={sz} />)}. </>}
      For how many positive integers <Tex tex="n" size={sz} /> does <Tex tex={nf} size={sz} /> end in {mk(m2, `exactly ${zn} zeros`)}?
    </div>
  );
};
const CHOICES = ['0', '1', '4', '5', '6'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const ex = wf(scene, 0, 'exactly');
  const rows: [string, string, number, number][] = [['5!', '12', 1, 0], ['10!', '36288', 2, 22], ['15!', '1307674368', 3, 44]];
  return (
    <>
      {rows.map(([lab, pre, z, d], i) => (
        <div key={lab}>
          <Eq x={150} y={140 + i * 150} start={d} tex={`${lab} =`} size={90} />
          <Num x={430} y={140 + i * 150} start={d + 8} pre={pre} zeros={z} size={80} amberAt={d + 22} />
        </div>
      ))}
      <Eq x={150} y={620} start={ex - 6} tex={T`n! =\ \cdots`} size={90} />
      <Slot x={560} y={645} n={5} start={ex} size={90} />
      <Chip x={1180} y={620} start={ex + 8} color={VIO} size={56}>exactly 5</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['zero', 'one', 'four', 'five', 'six'].map((w) => wf(scene, 4, w));
  const ex = wf(scene, 3, 'exactly five');
  return (
    <>
      <QC y={150} w={1800} sz={52} m1={wf(scene, 2, 'one times two')} m2={ex} />
      <ChoiceRow x={150} y={420} size={60} pulses={pulses} />
      <Eq x={150} y={760 - 40} start={ex} tex={T`n! =\ \cdots`} size={72} />
      <Slot x={500} y={735} n={5} start={ex + 4} size={70} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const e = wf(scene, 1, 'only the zeros');
  return (
    <>
      <QC y={120} w={1800} sz={46} />
      <ChoiceRow x={150} y={330} size={48} />
      <EqSplit x={150} y={450} size={90} parts={[[T`6! =`, wf(scene, 0, 'six factorial')], [<Digs key="d" pre="72" zeros={1} size={86} amberAt={wf(scene, 0, 'one zero')} />, wf(scene, 0, 'seven hundred')]]} />
      <Chip x={700} y={475} start={wf(scene, 0, 'one zero')} color={AMB} soft size={48}>1 zero at the end</Chip>
      <Label x={150} y={620} start={e} center={false} size={56} color={C.ink}>only at the very end</Label>
      <Slot x={150} y={690} n={5} start={wf(scene, 1, 'exactly five')} size={80} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QC y={150} w={1240} sz={48} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: fives ----------
const CH = { x0: 250, y0: 780, w: 1500, h: 420, nmin: 0, nmax: 29, zmin: 0, zmax: 6, xt: [0, 5, 10, 15, 20, 25, 30], yt: [0, 1, 2, 3, 4, 5, 6] };
const Fives: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const tw = Array.from({ length: 14 }, (_, i) => wf(scene, 1, 'twos') + i * 2);
  const fv = wf(scene, 1, 'the fives decide');
  const ph = ['five factorial', 'ten factorial', 'fifteen factorial', 'twenty factorial'];
  const segAt = ph.map((p) => wf(scene, 2, p));
  const segs: Seg[] = [{ a: 0, b: 4, z: 0, at: L3 - 2 }, ...[0, 1, 2, 3].map((i): Seg => ({ a: 5 * (i + 1), b: 5 * (i + 1) + 4, z: i + 1, at: segAt[i] }))];
  return (
    <>
      <Win from={0} to={L3}>
        <div style={{ position: 'absolute', left: 150, top: 140 }}><Bead size={80} start={wf(scene, 0, 'zero at')} /></div>
        <EqSplit x={290} y={140} size={72} parts={[[T`10 =`, wf(scene, 0, 'every ten')], [T`2 \times`, wf(scene, 0, 'a two')], [T`5`, wf(scene, 0, 'a five')]]} lastColor={GRN} />
        {tw.map((s, i) => <Tok key={i} x={150 + i * 78} y={290} n="2" start={s} color={VIO} />)}
        {[0, 1, 2].map((i) => <Tok key={i} x={150 + i * 78} y={385} n="5" start={fv + i * 3} color={GRN} />)}
        <Chip x={1280} y={335} start={fv} color={GRN} size={52}>fives decide</Chip>
        <Eq x={150} y={490} start={wf(scene, 1, 'count the fives')} tex={T`\text{zeros} = \text{number of } 5\text{s}`} size={64} />
      </Win>
      {[5, 10, 15, 20].map((n, i) => (
        <EqSplit key={n} x={150 + i * 420} y={130} size={56} parts={[[`${n}! \\to`, segAt[i]], [`${i + 1}`, segAt[i] + 6]]} />
      ))}
      <Chart {...CH} segs={segs} start={L3 - 4} />
      <Chip x={150} y={235} start={L4 + 4} end={L5} color={GRN} soft size={50}>no new 5 → same count</Chip>
      <Chip x={150} y={235} start={L5 + 4} color={VIO} soft size={50}>20 to 24: still 4</Chip>
    </>
  );
};

// ---------- solution 1: the jump ----------
const Jump: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const tok = [wf(scene, 0, 'five times five', 6), wf(scene, 0, 'five times five', 12)];
  const jump = wf(scene, 1, 'goes from four');
  const segs: Seg[] = [...[0, 1, 2, 3, 4].map((i): Seg => ({ a: 5 * i, b: 5 * i + 4, z: i, at: -100 })), { a: 25, b: 29, z: 6, at: jump }];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Win from={0} to={L6}>
        <EqSplit x={150} y={125} size={60} parts={[[T`25 =`, wf(scene, 0, 'twenty-five')], [T`5 \times`, wf(scene, 0, 'five times five')], [T`5`, wf(scene, 0, 'five times five', 14)]]} />
        <Tok x={160} y={215} n="5" start={tok[0]} color={GRN} />
        <Tok x={245} y={215} n="5" start={tok[1]} color={GRN} />
        <EqSplit x={800} y={125} size={60} parts={[[T`24! \to`, wf(scene, 1, 'four')], [T`4 \text{ zeros}`, wf(scene, 1, 'four', 6)]]} />
        <EqSplit x={800} y={215} size={60} parts={[[T`25! \to`, jump + 8], [T`6 \text{ zeros}`, wf(scene, 1, 'to six')]]} />
      </Win>
      <Chart {...CH} segs={segs} dash={[{ z: 5, at: wf(scene, 1, 'over five'), pulse: L5 }]} />
      <Chip x={300} y={480} start={L3 + 10} end={L4} color={GRN} soft size={50}>only goes UP ↑</Chip>
      <Label x={820} y={480} start={L4 + 8} end={L6} size={64} color={RED} weight={900}>too few</Label>
      <Label x={1560} y={272} start={wf(scene, 3, 'too many')} end={L6} size={64} color={RED} weight={900}>too many</Label>
      <Badge x={700} y={350} value="0" start={at(scene, 5, 0.04)} />
      <ChoiceRow x={150} y={125} size={52} start={L6} greenAt={at(scene, 5, 0.04)} />
      {f >= L6 && <Confetti x={900} y={300} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: watch the digits ----------
const f24 = (() => { let r = 1n; for (let i = 2n; i <= 24n; i++) r *= i; return r; })();
const body24 = f24.toString().replace(/0+$/, '');
const body25 = (f24 * 25n).toString().replace(/0+$/, '');
const Sol2: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const am1 = wf(scene, 1, 'four zeros');
  const hl = wf(scene, 1, 'nine');
  const am2 = wf(scene, 3, 'two new zeros');
  return (
    <>
      <EqSplit x={150} y={130} size={60} parts={[[T`24! =`, wf(scene, 0, 'twenty-four factorial')], [<Digs key="a" pre={body24} zeros={4} size={60} hl={hl} amberAt={am1} dim={wf(scene, 3, 'farther left')} />, wf(scene, 0, 'giant')]]} />
      <Chip x={150} y={215} start={wf(scene, 0, 'twenty-four digits')} color={VIO} soft size={48}>24 digits</Chip>
      <EqSplit x={150} y={310} size={60} parts={[[T`936 \times 25 =`, wf(scene, 2, 'nine hundred')], [<Digs key="b" pre="23,4" zeros={2} size={60} amberAt={am2} />, wf(scene, 2, 'twenty-three thousand')]]} />
      <Label x={450} y={215} start={wf(scene, 3, 'farther left')} center={false} size={48} color={C.muted}>↑ thousands: can't change the ending</Label>
      <EqSplit x={150} y={470} size={60} parts={[[T`4 + 2 =`, wf(scene, 4, 'four old')], [T`6`, wf(scene, 4, 'is six')]]} lastColor={GRN} />
      <Num x={150} y={560} start={L5} pre="" zeros={6} size={64} amberAt={wf(scene, 4, 'four old')} />
      <EqSplit x={150} y={680} size={60} parts={[[T`25! =`, L5 + 4], [<Digs key="c" pre={body25} zeros={6} size={60} amberAt={wf(scene, 4, 'is six')} />, L5 + 8]]} />
      <Chip x={1200} y={470} start={wf(scene, 4, 'five is skipped')} end={L6} color={RED} size={52}>5 skipped</Chip>
      <Chip x={1100} y={470} start={wf(scene, 5, 'see a jump')} color={VIO} size={52}>see the jump yourself</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = [at(scene, 0), at(scene, 2), at(scene, 3), at(scene, 4)];
  const PE = [at(scene, 2), at(scene, 3), at(scene, 4), scene.frames];
  const heads = ['D 5', 'E 6', 'C 4', 'B 1'];
  const hdrAt = [wf(scene, 0, 'five'), wf(scene, 2, 'six'), wf(scene, 3, 'four'), wf(scene, 4, 'one')];
  const cur = f >= P[3] ? 3 : f >= P[2] ? 2 : f >= P[1] ? 1 : 0;
  return (
    <>
      <Card x={100} y={160} w={1720} h={670} start={0} />
      {heads.map((v, i) => f >= hdrAt[i] && (
        <div key={v} style={{ opacity: i === cur ? 1 : 0.3 }}>
          <Chip x={150 + i * 230} y={185} start={hdrAt[i]} color={RED} size={60}>{v}</Chip>
        </div>
      ))}
      <Win from={0} to={PE[0]}>
        <Chip x={150} y={300} start={wf(scene, 0, 'number of zeros')} color={AMB} soft size={50}>5 = the zeros we want</Chip>
        <Chip x={150} y={410} start={wf(scene, 0, 'how many n')} color={VIO} soft size={50}>? = how many n</Chip>
        <Chip x={150} y={520} start={wf(scene, 1, 'just one five')} color={AMB} soft size={50} strike={wf(scene, 1, 'would all fit')}>25 gets just one 5</Chip>
        <EqSplit x={800} y={525} size={60} parts={[[T`25 \div 5 = 5`, wf(scene, 1, 'one five')]]} />
        {[25, 26, 27, 28, 29].map((n, i) => <Tok key={n} x={150 + i * 110} y={640} n={n} start={wf(scene, 1, 'twenty-five to twenty-nine') + i * 7} color={RED} />)}
      </Win>
      <Win from={P[1]} to={PE[1]}>
        <EqSplit x={150} y={320} size={64} parts={[[T`25! \to`, wf(scene, 2, 'twenty-five factorial')], [T`6 \text{ zeros}`, wf(scene, 2, 'has')]]} />
        <Chip x={150} y={440} start={wf(scene, 2, "isn't")} color={RED} soft size={50}>zeros, not a count of n</Chip>
      </Win>
      <Win from={P[2]} to={PE[2]}>
        <EqSplit x={150} y={320} size={64} parts={[[T`24! \to`, wf(scene, 3, 'twenty-four factorial')], [T`4 \text{ zeros}`, wf(scene, 3, 'twenty-four factorial', 14)]]} />
        <Chip x={150} y={440} start={wf(scene, 3, 'right before')} color={AMB} soft size={50}>just before the jump</Chip>
      </Win>
      <Win from={P[3]} to={PE[3]}>
        <Chip x={150} y={310} start={wf(scene, 4, 'only twenty-five')} color={AMB} soft size={50} strike={wf(scene, 4, 'six zeros')}>only 25! works</Chip>
        <EqSplit x={150} y={430} size={64} parts={[[T`25! \to`, wf(scene, 4, 'but it has')], [T`6 \text{ zeros}`, wf(scene, 4, 'six zeros')]]} lastColor={RED} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={960} y={170} center start={0} color={VIO} size={72}>Your turn!</Chip>
    <QC y={330} w={1800} sz={56} variant zeros={12} m2={wf(scene, 1, 'exactly twelve')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QC y={170} w={1240} sz={48} variant zeros={12} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const mult = Array.from({ length: 9 }, (_, i) => wf(scene, 0, 'nine multiples') + i * 6);
  const segs: Seg[] = [{ a: 48, b: 49, z: 10, at: wf(scene, 0, 'ten zeros') }, { a: 50, b: 54, z: 12, at: wf(scene, 1, 'to twelve') }, { a: 55, b: 56, z: 13, at: wf(scene, 2, 'fifty-five') }];
  const list = ['count them', 'fifty-one', 'fifty-two', 'fifty-three', 'fifty-four'].map((p, i) => wf(scene, 3, p, i === 0 ? 12 : 0));
  return (
    <>
      {mult.map((s, i) => <Tok key={i} x={150 + i * 85} y={135} n={5 * (i + 1)} start={s} color={GRN} />)}
      <Chip x={960} y={137} start={wf(scene, 0, 'one extra')} color={VIO} soft size={48}>+1 extra from 25</Chip>
      <EqSplit x={150} y={230} size={60} parts={[[T`9 + 1 =`, wf(scene, 0, 'one extra')], [T`10 \text{ zeros}`, wf(scene, 0, 'ten zeros')]]} />
      <EqSplit x={150} y={330} size={60} parts={[[T`50 = 2 \times 5 \times 5`, wf(scene, 1, 'fifty is')]]} />
      <EqSplit x={1000} y={330} size={60} parts={[[T`10 \to`, wf(scene, 1, 'from ten')], [T`12`, wf(scene, 1, 'to twelve')]]} lastColor={GRN} />
      <Chart x0={300} y0={780} w={700} h={300} nmin={48} nmax={56} zmin={9} zmax={13} segs={segs} xt={[50, 55]} yt={[10, 12, 13]} start={wf(scene, 0, 'ten zeros') - 10} />
      {list.map((s, i) => <Tok key={i} x={1100 + i * 120} y={600} n={50 + i} start={s} color={VIO} />)}
      <Badge x={1620} y={360} value="5" start={at(scene, 4, 0.04)} />
      <Confetti x={1620} y={360} start={end} seed={9} />
      <Chime start={end} />
      {L4 < 0 && L5 < 0 && null}
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const redAt = wf(scene, 1, 'every multiple');
  const segs = stairs(0, 79, (k) => at(scene, 0) + 10 + k * 5, { 25: redAt, 50: redAt + 8, 75: redAt + 16 });
  const sk = (k: number) => redAt + 8 * k + 6;
  return (
    <>
      <Chip x={150} y={140} start={wf(scene, 0, 'count the fives')} end={L2} color={GRN} soft size={56}>count the fives</Chip>
      <Chip x={150} y={140} start={redAt} end={L3 + 400} color={RED} soft size={56}>multiples of 25: the count jumps</Chip>
      <Chart x0={250} y0={770} w={1500} h={480} nmin={0} nmax={79} zmin={0} zmax={18} segs={segs} xt={[0, 25, 50, 75]} yt={[0, 6, 12, 18]}
        dash={[{ z: 5, at: sk(0) }, { z: 11, at: sk(1) }, { z: 17, at: sk(2) }]} />
      <Label x={900} y={690} start={sk(0)} center={false} size={48} color={RED}>dashed = skipped counts</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-fives': Fives,
  'sol1-jump': Jump,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): "n! = …" with five amber beads and "?". No staircase, no 24 or 25, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'ones', <span key="u" style={{ color: RED }}>fit?</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontSize: 110, fontWeight: 900 }}>n!</span>
        <span style={{ fontSize: 80, fontWeight: 900, color: MET }}>= …</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 98, height: 140, boxSizing: 'border-box', borderRadius: 22, background: 'rgba(245,159,10,0.2)', border: `7px solid ${AMB}`, color: '#b3730a', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>0</div>
        ))}
      </div>
      <span style={{ fontSize: 190, fontWeight: 900, color: VIO, lineHeight: 0.9 }}>?</span>
    </div>
  </ThumbFrame>
);

export type { Scene };
