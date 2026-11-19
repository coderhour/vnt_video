import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-mean-median-up-2';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet;
const GRN = C.primary;
const ERR = C.red;
const OK = C.green;
const AMB = C.amber;
const SEG = ['#9aa3b2', '#b9c0cc', GRN, C.blue, AMB]; // bar segments a..e

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Show/hide window (frames within the scene). */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 56, color = C.ink, weight = 800, center, right, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : right ? '-100%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** One KaTeX row; `boxed` puts a border round it. */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; center?: boolean; boxed?: string }> = ({ x, y, tex, start, end, size = 64, color = C.ink, center, boxed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <div style={boxed ? { border: `6px solid ${boxed}`, borderRadius: 22, padding: '6px 28px', background: C.card } : undefined}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ at: number; volume?: number }> = ({ at: t, volume = 0.3 }) => (
  <Sequence from={t} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const UpArrow: React.FC<{ color?: string; size?: number }> = ({ color = '#fff', size = 40 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ marginRight: 8 }}>
    <path d="M20 35 V8 M8 19 L20 7 L32 19" stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Badge: React.FC<{ x: number; y: number; start: number; color: string; up?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, color, up, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {up && <UpArrow size={size - 6} />}
      {children}
    </div>
  );
};

// ---------- slot boxes ----------
type K = 'n' | 'p' | 'g' | 'r' | 'a' | 'ok';
const KS: Record<K, { b: string; bg: string; fg: string }> = {
  n: { b: '#c9ced6', bg: C.card, fg: C.ink },
  p: { b: VIO, bg: '#ece8ff', fg: VIO },
  g: { b: GRN, bg: C.card, fg: C.ink },
  r: { b: ERR, bg: '#fde4e4', fg: ERR },
  a: { b: AMB, bg: '#fdf0d6', fg: C.ink },
  ok: { b: OK, bg: '#dcf7e8', fg: '#139a45' },
};

const Box: React.FC<{ x: number; y: number; s?: number; v?: React.ReactNode; va?: number; k?: K; o?: number; sz?: number; glow?: number; bump?: number }> = ({ x, y, s = 1, v, va = -99, k = 'n', o = 1, sz, glow = 0, bump }) => {
  const f = useCurrentFrame();
  const c = KS[k];
  const t = bump === undefined ? 99 : f - bump;
  const sc = t < 0 ? 1 : 1 + 0.16 * Math.max(0, 1 - t / 12);
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: 170 * s, height: 150 * s, boxSizing: 'border-box', border: `${k === 'n' ? 5 : 7}px solid ${c.b}`, background: c.bg, borderRadius: 26 * s,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz ?? 68 * s, fontWeight: 900, color: c.fg, whiteSpace: 'nowrap', opacity: o, transform: `scale(${sc})`,
        boxShadow: glow > 0 ? `0 0 ${34 * glow}px ${10 * glow}px rgba(12,194,129,0.5)` : '0 4px 14px rgba(30,40,80,0.06)',
      }}
    >
      <span style={{ opacity: ease(f, va, 8) }}>{v}</span>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; s?: number; start?: number; end?: number; children: React.ReactNode }> = ({ x, y, s = 1, start = -99, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  return <div style={{ position: 'absolute', left: x, top: y + 150 * s + 8, width: 170 * s, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: o }}>{children}</div>;
};

const MedTag: React.FC<{ x: number; y: number; s?: number; start?: number }> = ({ x, y, s = 1, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 20, top: y - 60, width: 170 * s + 40, display: 'flex', justifyContent: 'center', opacity: ease(f, start, 10) }}>
      <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 40, fontWeight: 800 }}>median</div>
    </div>
  );
};

type Item = { v?: React.ReactNode; va?: number; k?: K; o?: number; sz?: number; glow?: number; bump?: number };
/** A row of slot boxes at x0 + 200 s i. `med` = index of the median box (green outline + tag). `letters` under each box. */
const SlotRow: React.FC<{ x0?: number; y: number; s?: number; items: Item[]; med?: number; letters?: string; lstart?: number; sz?: number; medStart?: number }> = ({ x0 = 335, y, s = 1, items, med, letters, lstart = -99, sz, medStart }) => (
  <>
    {items.map((it, i) => {
      const x = x0 + 200 * s * i;
      return (
        <div key={i}>
          <Box x={x} y={y} s={s} sz={it.sz ?? sz} {...it} k={it.k ?? (i === med ? 'g' : 'n')} />
          {letters && <Lbl x={x} y={y} s={s} start={lstart}>{letters[i]}</Lbl>}
        </div>
      );
    })}
    {med !== undefined && <MedTag x={x0 + 200 * s * med} y={y} s={s} start={medStart} />}
  </>
);

const Bracket: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label?: React.ReactNode }> = ({ x1, x2, y, start, end, color = GRN, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.002) return null;
  return (
    <div style={{ opacity: o }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <path d={`M${x1} ${y} V${y + 22} H${x2} V${y}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y + 30, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color }}>{label}</div>}
    </div>
  );
};

// ---------- budget bar ----------
const Bar: React.FC<{ x: number; y: number; unit: number; cap?: number; segs: { v: number; a: number; color?: string }[]; capLabel?: boolean; h?: number }> = ({ x, y, unit, cap = 50, segs, capLabel = true, h = 64 }) => {
  const f = useCurrentFrame();
  const W = cap * unit;
  let cur = 0;
  const parts: React.ReactNode[] = [];
  segs.forEach((sg, i) => {
    const w = sg.v * unit * ease(f, sg.a, 12);
    const col = sg.color ?? SEG[i % 5];
    const s0 = cur;
    const e0 = cur + w;
    const inside = Math.max(0, Math.min(e0, W) - s0);
    const outside = Math.max(0, e0 - Math.max(s0, W));
    if (inside > 0) parts.push(<div key={`i${i}`} style={{ position: 'absolute', left: s0, top: 0, width: inside, height: h, background: col, borderRight: inside > 6 ? '3px solid #fff' : undefined, boxSizing: 'border-box' }} />);
    if (outside > 0) parts.push(<div key={`o${i}`} style={{ position: 'absolute', left: Math.max(s0, W), top: 0, width: outside, height: h, background: ERR, borderRight: '3px solid #fff', boxSizing: 'border-box' }} />);
    cur = e0;
  });
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: h }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 14, background: '#e9ecf1', border: '3px solid #cfd4de', boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: 14, overflow: 'visible' }}>{parts}</div>
      <div style={{ position: 'absolute', left: W - 2, top: -16, width: 5, height: h + 32, background: C.ink, borderRadius: 3 }} />
      {capLabel && <div style={{ position: 'absolute', left: W, top: -78, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900 }}>{cap}</div>}
    </div>
  );
};

// ---------- chips (answer choices) ----------
const CH = ['12', '13', '14', '16', '18'];
type Lit = { i: number; a: number; b?: number; color?: string };
const Chips: React.FC<{ x: number; y: number; size?: number; starts: number[]; lit?: Lit[]; marks?: { i: number; at: number; ok: boolean }[] }> = ({ x, y, size = 48, starts, lit = [], marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const l = lit.find((q) => q.i === i && f >= q.a && (q.b === undefined || f < q.b));
        const m = marks.find((q) => q.i === i && f >= q.at);
        const col = m ? (m.ok ? OK : ERR) : l ? (l.color ?? AMB) : undefined;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, starts[i], 10), background: m?.ok ? '#dcf7e8' : C.card, borderRadius: 18, padding: '10px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${col ?? 'transparent'}` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {m && <MarkIcon ok={m.ok} size={44} x={-14} y={-24} start={m.at} />}
          </div>
        );
      })}
    </div>
  );
};

const Q1 = <>A list of five positive whole numbers has mean 10. A sixth whole number is added, and both the mean and the median go up by exactly 2. What is the greatest possible median of the original five numbers?</>;
const Q2 = <>Five positive whole numbers have mean 12. A sixth whole number is added, and the mean and the median both go up by exactly 3. What is the greatest possible median of the original five?</>;
const qs = (n: number) => Array.from({ length: n }, (): Item => ({ v: '?', va: -99 }));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const p = ease(f, L * 0.42, 14);
  const t = Math.round(L * 0.72);
  return (
    <Bg>
      <SlotRow y={400} items={qs(5)} med={2} sz={76} />
      <Box x={1335} y={400 - (1 - p) * 260} k="p" v="?" va={-99} sz={76} o={p} />
      <Badge x={335} y={250} start={2} color={C.blue}>mean{f >= t ? ' +2' : ''}</Badge>
      <Badge x={1180} y={250} start={2} color={GRN}>median{f >= t ? ' +2' : ''}</Badge>
      <Vis a={t}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d="M1420 380 C1420 330 1330 330 1330 290" fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeDasharray="2 14" />
        </svg>
      </Vis>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = ease(f, at(scene, 1, 0.3), 14);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
        A list of <Mark on={at(scene, 0, 0.5)}>five positive whole numbers</Mark> has <Mark on={at(scene, 0, 0.78)}>mean 10</Mark>. A <Mark on={at(scene, 1, 0.12)}>sixth whole number</Mark> is added, and both the mean and the median{' '}
        <Mark on={at(scene, 1, 0.55)}>go up by exactly 2</Mark>. What is the <Mark on={at(scene, 2, 0.05)}>greatest possible median</Mark> of the original five numbers?
      </Card>
      <Chips x={960} y={470} size={52} starts={[0.45, 0.55, 0.65, 0.75, 0.85].map((t) => at(scene, 2, t))} />
      <SlotRow x0={690} y={640} s={0.55} items={qs(5)} med={2} sz={44} />
      <Box x={690 + 1100 * 0.55} y={640 - (1 - six) * 40} s={0.55} k="p" v="?" va={-99} sz={44} o={six} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = (0.5 + 0.5 * Math.sin(f / 6)) * ease(f, at(scene, 0, 0.7), 10);
  return (
    <Bg>
      <SlotRow x0={130} y={380} s={0.6} items={qs(5).map((q, i) => (i === 2 ? { ...q, glow } : q))} med={2} sz={52} />
      <Card x={860} y={190} w={960} start={at(scene, 0, 0.08)} style={{ fontSize: 56, fontWeight: 800 }}>
        each number <Tex tex="\ge 1" size={60} />
      </Card>
      <Card x={860} y={340} w={960} start={at(scene, 0, 0.4)} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
        add one number:<br /><span style={{ color: C.blue }}>mean +2</span>, <span style={{ color: GRN }}>median +2</span>
      </Card>
      <Tag x={860} y={560} start={at(scene, 0, 0.72)} color={GRN} size={52}>make the median as big as possible</Tag>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q1}</Card>
    <Chips x={640} y={560} size={44} starts={[4, 4, 4, 4, 4]} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q2}</Card>
    <SlotRow x0={130} y={540} s={0.6} items={qs(5)} med={2} sz={52} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-totals ----------
const SolTotals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const p = pop(f, a(3, 0.5));
  return (
    <Bg>
      <Tag x={130} y={160} start={a(0, 0.45)} color={GRN} size={48}>Means → totals</Tag>
      <Eq x={200} y={265} tex="5 \times 10 = 50" start={a(1, 0.45)} size={72} />
      <Eq x={200} y={365} tex="10 + 2 = 12" start={a(2, 0.2)} size={72} />
      <Eq x={200} y={465} tex="6 \times 12 = 72" start={a(2, 0.7)} size={72} />
      <Eq x={200} y={565} tex="72 - 50 = 22" start={a(3, 0.45)} size={72} color={VIO} />
      {f >= a(3, 0.5) && (
        <div style={{ transform: `scale(${p})`, transformOrigin: '1385px 340px' }}>
          <Box x={1300} y={265} k="p" v="22" sz={76} />
        </div>
      )}
      <Bar x={260} y={730} unit={28} segs={[]} />
    </Bg>
  );
};

// ---------- sol1-place ----------
const SolPlace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const Y = 250;
  const x0 = 335 - 100 * ease(f, a(1, 0.12), 14);
  const t3 = a(2, 0.28);
  const t4 = a(3, 0.1);
  const t5 = a(4, 0.1);
  const trk = (start: number, keys: [number, number][]) => {
    let prev = start;
    let pos = start;
    for (const [fr, idx] of keys) {
      if (f < fr) break;
      pos = prev + (idx - prev) * ease(f, fr, 14);
      prev = idx;
    }
    return pos;
  };
  const X = (i: number) => x0 + 200 * i;
  const pos = [0, 1, trk(2, [[t3, 3], [t4, 2]]), trk(3, [[t3, 4], [t5, 3]]), trk(4, [[t3, 5]]), trk(5, [[t3, 2], [t4, 3], [t5, 4]])];
  const lift = ease(f, a(3, 0.72), 10) * 70 - ease(f, t5, 10) * 70;
  const nO = ease(f, a(1, 0.12), 12) * (f >= t3 && f < t5 ? 0.6 : 1) * (1 - 0.45 * (ease(f, a(3, 0.72), 10) - ease(f, t5, 10)));
  const letters = 'abcde';
  return (
    <Bg>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i}>
          <Box x={X(pos[i])} y={Y} k={i === 2 ? 'g' : 'n'} />
          <Lbl x={X(pos[i])} y={Y}>{letters[i]}</Lbl>
        </div>
      ))}
      <MedTag x={X(pos[2])} y={Y} />
      <Box x={X(pos[5])} y={Y - lift} k="p" v="22" sz={68} o={nO} />
      {/* L2 / L5 bracket under the 3rd and 4th slots */}
      <Bracket x1={X(2) + 5} x2={X(3) + 165} y={Y + 215} start={a(1, 0.3)} end={a(2, 0.2)} label="halfway" />
      <Bracket x1={X(2) + 5} x2={X(3) + 165} y={Y + 215} start={a(4, 0.35)} label={<span>3rd = c, 4th = d</span>} />
      {/* L3 */}
      {[3, 4, 5].map((i) => (
        <Tag key={i} x={X(i) + 85} y={Y + 215} start={a(2, 0.4 + 0.08 * (i - 3))} end={t4} color={ERR} size={44} center>≥ 22</Tag>
      ))}
      <Say x={960} y={Y + 335} center start={a(2, 0.65)} end={t4} size={56} color={ERR}>all three ≥ 22: past 50 ✗</Say>
      {/* L4 */}
      <Tag x={X(3) + 190} y={Y - 90} start={a(3, 0.35)} end={t5} color={AMB} size={44}>trap: later</Tag>
      <Say x={X(3) - 70} y={Y - 90} start={a(3, 0.3)} end={a(3, 0.72)} size={60} color={VIO}>?</Say>
      {/* L5 */}
      <Tag x={X(4) + 85} y={Y - 80} start={a(4, 0.2)} color={VIO} size={46} center>after d</Tag>
    </Bg>
  );
};

// ---------- sol1-gap ----------
const SolGap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <SlotRow y={190} items={[{}, {}, { v: 'c', va: -99 }, { v: 'c + 4', va: a(1, 0.8), sz: 56 }, {}]} med={2} letters="abcde" />
      <Eq x={300} y={440} tex="\text{new median} = (c + d) \div 2" start={a(0, 0.12)} size={60} />
      <Eq x={300} y={525} tex="\text{new median} = c + 2" start={a(0, 0.62)} size={60} />
      <Eq x={300} y={620} tex="c + d = 2c + 4" start={a(1, 0.1)} size={60} />
      <Eq x={300} y={705} tex="d = c + 4" start={a(1, 0.55)} size={60} boxed={OK} />
    </Bg>
  );
};

// ---------- sol1-budget ----------
const SolBudget: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = (s: number, e: number) => Math.max(0, Math.min(ease(f, s, 6), 1 - ease(f, e, 6)));
  const sx = 335;
  const items: Item[] = [
    { v: '1', va: a(1, 0.55), glow: g(a(3, 0.15), a(3, 0.3)) },
    { v: '1', va: a(1, 0.75), glow: g(a(3, 0.3), a(3, 0.45)) },
    { v: 'c', va: a(0, 0.3), sz: 64, glow: g(a(3, 0.45), a(3, 0.6)) },
    { v: 'c + 4', va: a(2, 0.15), sz: 52, glow: g(a(3, 0.6), a(3, 0.75)) },
    { v: '≥ c + 4', va: a(2, 0.55), sz: 40, glow: g(a(3, 0.75), a(3, 0.92)) },
  ];
  return (
    <Bg>
      <SlotRow y={190} items={items} med={2} letters="abcde" />
      <Bar x={260} y={520} unit={28} segs={[{ v: 1, a: a(1, 0.55) }, { v: 1, a: a(1, 0.75) }, { v: 48, a: a(3, 0.5), color: AMB }]} />
      <Say x={988} y={527} center start={a(3, 0.62)} size={44} color={C.ink}>c + (c + 4) + (c + 4) = 3c + 8</Say>
      <Tag x={260} y={430} start={a(0, 0.5)} end={a(2, 0)} color={VIO} size={44}>spend little on a, b, d, e</Tag>
      <Say x={700} y={420} start={a(2, 0.6)} size={46} color={C.muted}>e can't be smaller than d</Say>
      <Eq x={960} y={640} center tex="1 + 1 + c + (c + 4) + (c + 4) = 3c + 10" start={a(3, 0.2)} end={a(4, 0)} size={62} />
      <Eq x={960} y={640} center tex="3c + 10 \le 50" start={a(4, 0.1)} end={a(5, 0)} size={68} />
      <Eq x={960} y={735} center tex="3c \le 40" start={a(4, 0.6)} end={a(5, 0)} size={68} />
      <Eq x={620} y={640} center tex="40 \div 3 = 13\dfrac{1}{3}" start={a(5, 0.15)} size={68} />
      <Eq x={1330} y={650} center tex="c \le 13" start={a(5, 0.62)} size={72} boxed={OK} color="#139a45" />
    </Bg>
  );
};

// ---------- sol1-check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const e = 17 + ease(f, a(1, 0.55), 10);
  const t3 = a(2, 0.05);
  const x0 = 335 - 100 * ease(f, t3, 14);
  const win = a(3, 0.05);
  const items: Item[] = [
    { v: '1', va: a(0, 0.3) },
    { v: '1', va: a(0, 0.4) },
    { v: '13', va: a(0, 0.52), k: f >= a(3, 0.15) ? 'ok' : undefined, bump: a(3, 0.15), glow: f >= a(3, 0.15) ? 1 : 0 },
    { v: '17', va: a(0, 0.64) },
    { v: f >= a(1, 0.55) ? '18' : '17', va: a(0, 0.76), bump: a(1, 0.55) },
  ];
  return (
    <Bg>
      <SlotRow x0={x0} y={190} items={[...items, { v: '22', va: t3, k: 'p', o: ease(f, t3, 12) }]} med={2} />
      <Vis b={t3}>
        <Bar x={260} y={520} unit={28} segs={[{ v: 1, a: a(0, 0.33) }, { v: 1, a: a(0, 0.43) }, { v: 13, a: a(0, 0.55) }, { v: 17, a: a(0, 0.67) }, { v: e, a: a(0, 0.79) }]} />
        <Say x={960} y={620} center start={a(0, 0.9)} end={a(1, 0.5)} size={60}>total 49</Say>
        <Say x={1660} y={606} right start={a(1, 0.05)} end={a(1, 0.5)} size={48} color={AMB}>1 left</Say>
        <Say x={960} y={620} center start={a(1, 0.7)} size={60} color={OK}>total 50</Say>
        <MarkIcon ok x={1090} y={622} start={a(1, 0.85)} size={54} />
      </Vis>
      <Bracket x1={x0 + 400 + 5} x2={x0 + 600 + 165} y={190 + 215} start={a(2, 0.35)} end={win} />
      <Eq x={960} y={500} center tex="(13 + 17) \div 2 = 15" start={a(2, 0.5)} end={win} size={72} />
      <Card x={560} y={640} w={800} start={a(2, 0.78)} color={OK} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', opacity: ease(f, a(2, 0.78), 14) * (1 - ease(f, win, 8)) }}>
        median 13 → 15 (<span style={{ color: GRN }}>+2</span>)
      </Card>
      <Vis a={win}>
        <Chips x={960} y={520} size={56} starts={[-99, -99, -99, -99, -99]} marks={[{ i: 1, at: a(3, 0.8), ok: true }]} lit={[{ i: 1, a: a(3, 0.3), color: OK }]} />
      </Vis>
      <Chime at={a(3, 0.82)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const U = 20;
  const lists: [number, number, number, number, number][] = [[1, 1, 14, 18, 18], [1, 1, 13, 17, 17]];
  const sums = [52, 49];
  const lines = [2, 4];
  const arrow = ease(f, a(0, 0.35), 40);
  const demo = ease(f, a(1, 0.6), 16);
  return (
    <Bg>
      <Chips x={1150} y={170} size={52} starts={[-99, -99, -99, -99, -99]} lit={[{ i: 2, a: a(0, 0.35), b: a(1) }]} marks={[{ i: 2, at: a(2, 0.85), ok: false }, { i: 3, at: a(3, 0.5), ok: false }, { i: 4, at: a(3, 0.75), ok: false }, { i: 1, at: a(4, 0.8), ok: true }]} />
      <Vis b={a(5)}>
        <Vis a={a(0, 0.3)} b={a(1)}>
          <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d={`M1150 390 V${390 - 110 * arrow}`} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
            <path d={`M1126 ${390 - 110 * arrow + 28} L1150 ${390 - 110 * arrow} L1174 ${390 - 110 * arrow + 28}`} stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <Tag x={1150} y={410} start={a(0, 0.5)} color={VIO} size={52} center>start in the middle</Tag>
        </Vis>
        <Vis a={a(1, 0.05)} b={a(1, 0.55)}>
          <SlotRow y={330} items={[{ v: '1' }, { v: '1' }, { v: 'c' }, { v: 'c + 4', sz: 52 }, { v: 'c + 4', sz: 52 }]} med={2} />
        </Vis>
        <Vis a={a(1, 0.55)} b={a(2)}>
          <Tag x={960} y={300} start={a(1, 0.6)} color={VIO} size={50} center>bigger c → bigger parts</Tag>
          <Bar x={560} y={520} unit={16} segs={[{ v: 10, a: 0 }, { v: 20 + 12 * demo, a: 0, color: AMB }, { v: 15, a: 0 }]} />
          <Say x={960} y={640} center start={a(1, 0.8)} size={56} color={ERR}>the total only grows</Say>
        </Vis>
        {lists.map((l, k) => {
          const L = lines[k];
          const s0 = a(L, 0.02);
          const e0 = k === 1 ? a(5) : a(L + 1);
          const over = sums[k] - 50;
          const w = k === 1 ? ease(f, a(L, 0.7), 10) : 1;
          return (
            <Vis key={k} a={s0} b={e0}>
              <SlotRow y={330} items={l.map((v, i) => ({ v: String(v), va: a(L, 0.18 + 0.1 * i) }))} med={2} />
              <Bar x={335} y={560} unit={U} segs={l.map((v, i) => ({ v, a: a(L, 0.2 + 0.1 * i) }))} />
              <Say x={960} y={670} center start={a(L, 0.78)} size={64}>total {sums[k]}</Say>
              {k === 0 && <Say x={335 + 50 * U + 14} y={640} start={a(L, 0.82)} size={48} color={ERR}>over by {over}</Say>}
              {k === 1 && <div style={{ opacity: w }}><MarkIcon ok x={1350} y={636} start={a(L, 0.82)} size={54} /></div>}
            </Vis>
          );
        })}
        <Vis a={a(3, 0.05)} b={a(4)}>
          <Tag x={960} y={420} start={a(3, 0.2)} color={ERR} size={56} center>even more over 50 ✗</Tag>
        </Vis>
      </Vis>
      <Vis a={a(5, 0.15)}>
        <Card x={260} y={380} w={1400} start={a(5, 0.2)} color={OK} style={{ textAlign: 'center', fontSize: 62, fontWeight: 800, padding: '36px 30px' }}>
          Few choices, quick tests → test the choices
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const six = (v: Item[]) => <SlotRow x0={235} y={300} items={v} med={2} />;
  return (
    <Bg>
      <Chips
        x={1150}
        y={140}
        size={48}
        starts={[-99, -99, -99, -99, -99]}
        lit={[{ i: 4, a: a(0), b: a(1, 0.7) }, { i: 3, a: a(2), b: a(3, 0.8) }, { i: 2, a: a(4), b: a(4, 0.85) }, { i: 0, a: a(5), b: a(5, 0.8) }]}
        marks={[{ i: 4, at: a(1, 0.75), ok: false }, { i: 3, at: a(3, 0.85), ok: false }, { i: 2, at: a(4, 0.88), ok: false }, { i: 0, at: a(5, 0.85), ok: false }]}
      />
      {/* L0-L1: choice E, eighteen */}
      <Vis a={a(0, 0.05)} b={a(2)}>
        {six([
          { v: '1' }, { v: '1' }, { v: '18' },
          { v: '22', k: 'p' },
          { v: f >= a(1, 0.12) ? '22' : 'd', sz: 68 }, { v: f >= a(1, 0.12) ? '22' : 'e', sz: 68 },
        ])}
        <Bracket x1={235 + 400 + 5} x2={235 + 600 + 165} y={300 + 215} start={a(0, 0.5)} end={a(1, 0)} />
        <Eq x={960} y={540} center tex="(18 + 22) \div 2 = 20" start={a(0, 0.62)} end={a(1, 0)} size={68} />
        <Tag x={960} y={650} start={a(0, 0.85)} end={a(1, 0)} color={OK} size={50} center>up by 2 ✓</Tag>
        {[4, 5].map((i) => (
          <Tag key={i} x={235 + 200 * i + 85} y={300 + 215} start={a(1, 0.15 + 0.08 * (i - 4))} color={ERR} size={44} center>≥ 22</Tag>
        ))}
        <Eq x={960} y={610} center tex="1 + 1 + 18 + 22 + 22 = 64 > 50" start={a(1, 0.4)} size={64} color={ERR} />
      </Vis>
      {/* L2-L3: choice D, sixteen */}
      <Vis a={a(2, 0.05)} b={a(4)}>
        <Vis b={a(3, 0.45)}>
          <SlotRow y={300} items={['1', '1', '16', '16', '16'].map((v, i) => ({ v, va: a(2, 0.42 + 0.07 * i) }))} med={2} />
          <Tag x={960} y={540} start={a(2, 0.15)} end={a(2, 0.85)} color={AMB} size={50} center>median rule ignored</Tag>
        </Vis>
        <Vis a={a(3, 0.45)}>
          {six([{ v: '1' }, { v: '1' }, { v: '16' }, { v: '16' }, { v: '16' }, { v: '22', k: 'p', o: ease(f, a(3, 0.5), 12) }])}
          <Bracket x1={235 + 400 + 5} x2={235 + 600 + 165} y={300 + 215} start={a(3, 0.55)} />
        </Vis>
        <Eq x={960} y={540} center tex="1 + 1 + 16 + 16 + 16 = 50" start={a(2, 0.88)} end={a(3, 0.45)} size={64} />
        <Eq x={960} y={640} center tex="\text{median } 16 \to 16" start={a(3, 0.62)} size={64} />
        <Tag x={1480} y={640} start={a(3, 0.72)} color={ERR} size={46}>no change</Tag>
      </Vis>
      {/* L4: choice C, fourteen */}
      <Vis a={a(4, 0.05)} b={a(5)}>
        <SlotRow y={300} items={['0', '0', '14', '18', '18'].map((v, i) => ({ v, va: a(4, 0.25 + 0.08 * i), k: i < 2 && f >= a(4, 0.55) ? 'r' : undefined }))} med={2} />
        <Tag x={560} y={520} start={a(4, 0.6)} color={ERR} size={48} center>0 is not positive</Tag>
      </Vis>
      {/* L5: choice A, twelve */}
      <Vis a={a(5, 0.05)} b={a(6)}>
        <SlotRow y={300} items={[{ v: '1' }, { v: '2' }, { v: 'c', sz: 64 }, { v: 'd', sz: 64 }, { v: 'e', sz: 64 }]} med={2} />
        <Tag x={960} y={520} start={a(5, 0.2)} end={a(5, 0.62)} color={AMB} size={50} center>all different?</Tag>
        <Tag x={960} y={520} start={a(5, 0.65)} color={ERR} size={50} center>not required</Tag>
      </Vis>
      {/* L6 */}
      <Vis a={a(6, 0.05)}>
        <SlotRow y={300} items={[{ v: '1' }, { v: '2' }, { v: 'c', sz: 64 }, { v: 'c + 4', sz: 52 }, { v: 'c + 5', sz: 52 }]} med={2} />
        <Eq x={960} y={495} center tex="1 + 2 + c + (c + 4) + (c + 5) = 3c + 12" start={a(6, 0.4)} size={58} />
        <Eq x={960} y={580} center tex="3c + 12 \le 50" start={a(6, 0.62)} size={64} />
        <Eq x={960} y={678} center tex="c \le 12" start={a(6, 0.85)} size={68} boxed={ERR} color={ERR} />
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, at(scene, 1, 0.3), 14);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
        Five positive whole numbers have <Mark on={at(scene, 0, 0.5)}>mean 12</Mark>. A sixth whole number is added, and the mean and the median both go up by <Mark on={at(scene, 1, 0.5)}>exactly 3</Mark>. What is the greatest possible median of the original five?
      </Card>
      <SlotRow y={560} items={qs(5)} med={2} sz={76} />
      <Box x={1335} y={560 - (1 - p) * 120} k="p" v="?" va={-99} sz={76} o={p} />
      <Badge x={335} y={440} start={at(scene, 0, 0.5)} color={C.blue}>mean 12</Badge>
      <Badge x={1180} y={440} start={at(scene, 0, 0.7)} color={GRN}>median ?</Badge>
      <Tag x={915} y={426} center start={at(scene, 1, 0.55)} color={VIO} size={36}>mean +3, median +3</Tag>
    </Bg>
  );
};

// ---------- variant-answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const p = pop(f, a(1, 0.55));
  const T = a(5, 0.85);
  const c15 = f >= T;
  return (
    <Bg>
      <Vis a={-1} b={a(2)}>
        <Eq x={200} y={230} tex="5 \times 12 = 60" start={a(0, 0.3)} size={72} />
        <Eq x={200} y={330} tex="12 + 3 = 15" start={a(0, 0.55)} size={72} />
        <Eq x={200} y={430} tex="6 \times 15 = 90" start={a(0, 0.8)} size={72} />
        <Eq x={200} y={530} tex="90 - 60 = 30" start={a(1, 0.3)} size={72} color={VIO} />
        <Vis a={a(1, 0.5)}>
          <SlotRow x0={1040} y={330} s={0.6} items={['a', 'b', 'c', 'd'].map((v) => ({ v, sz: 52 }))} med={2} />
          <div style={{ transform: `scale(${p})` }}>
            <Box x={1040 + 120 * 4} y={330} s={0.6} k="p" v="30" sz={52} />
          </div>
          <Box x={1040 + 120 * 5} y={330} s={0.6} v="e" sz={52} />
          <Tag x={1040 + 120 * 4 + 51} y={460} start={a(1, 0.8)} color={VIO} size={44} center>after d</Tag>
        </Vis>
      </Vis>
      <Vis a={a(2, 0.05)}>
        <SlotRow
          y={190}
          items={[
            { v: '1', va: c15 ? -99 : a(3, 0.5) },
            { v: '1', va: a(3, 0.6) },
            c15 ? { v: '15', k: 'ok', bump: T, glow: 1 } : { v: 'c', va: a(2, 0.3), sz: 64 },
            { v: f >= a(5, 0.45) ? '21' : 'c + 6', va: a(2, 0.7), sz: f >= a(5, 0.45) ? 68 : 52 },
            { v: f >= a(5, 0.6) ? '22' : 'c + 6', va: a(3, 0.5), sz: f >= a(5, 0.6) ? 68 : 52 },
          ]}
          med={2}
          letters="abcde"
        />
      </Vis>
      <Vis a={a(2, 0.05)} b={a(3)}>
        <Eq x={960} y={470} center tex="(c + d) \div 2 = c + 3" start={a(2, 0.15)} size={66} />
        <Eq x={960} y={575} center tex="d = c + 6" start={a(2, 0.65)} size={68} boxed={OK} />
      </Vis>
      <Vis a={a(3, 0.05)} b={a(4)}>
        <Eq x={960} y={480} center tex="1 + 1 + c + (c + 6) + (c + 6) = 3c + 14" start={a(3, 0.5)} size={62} />
      </Vis>
      <Vis a={a(4, 0.05)} b={a(5)}>
        <Eq x={960} y={470} center tex="3c + 14 \le 60" start={a(4, 0.1)} size={66} />
        <Eq x={960} y={560} center tex="3c \le 46" start={a(4, 0.4)} size={66} />
        <Eq x={960} y={650} center tex="46 \div 3 = 15\dfrac{1}{3}" start={a(4, 0.72)} size={66} />
      </Vis>
      <Vis a={a(5, 0.05)}>
        <Eq x={960} y={470} center tex="c \le 15" start={a(5, 0.1)} size={70} boxed={OK} color="#139a45" />
        <Eq x={960} y={600} center tex="1 + 1 + 15 + 21 + 22 = 60" start={a(5, 0.45)} size={66} />
        <MarkIcon ok x={1470} y={612} start={a(5, 0.75)} size={54} />
      </Vis>
      <Chime at={T} />
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; mini: React.ReactNode; children: React.ReactNode }> = ({ y, start, mini, children }) => (
  <Card x={130} y={y} w={1660} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '26px 36px', fontSize: 52, fontWeight: 800, lineHeight: 1.25 }}>
    <div style={{ flex: '0 0 440px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>{mini}</div>
    <div>{children}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow y={170} start={at(scene, 0, 0.1)} mini={<Tex tex="72 - 50 = 22" size={60} color={VIO} />}>
      Means → totals: the new number pops out.
    </RecapRow>
    <RecapRow y={450} start={at(scene, 1, 0.1)} mini={<><Tex tex="d = c + 4" size={60} /><Tex tex="a = b = 1" size={60} /></>}>
      The new median links the middle numbers. Keep the rest as small as allowed.
    </RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-totals': SolTotals,
  'sol1-place': SolPlace,
  'sol1-gap': SolGap,
  'sol1-budget': SolBudget,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={['Mean AND', 'median', <span key="x" style={{ color: VIO }}>+2?</span>]}
  >
    <svg viewBox="0 0 680 620" style={{ width: '100%', height: '100%' }}>
      <g>
        <rect x={0} y={20} width={290} height={96} rx={48} fill={C.blue} />
        <path d="M50 94 V44 M30 64 L50 42 L70 64" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={88} y={84} fontSize={46} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">mean +2</text>
        <rect x={306} y={20} width={374} height={96} rx={48} fill={GRN} />
        <path d="M356 94 V44 M336 64 L356 42 L376 64" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={394} y={84} fontSize={46} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">median +2</text>
      </g>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={14 + i * 128} y={230} width={112} height={128} rx={22} fill="#fff" stroke={i === 2 ? GRN : '#c9ced6'} strokeWidth={i === 2 ? 9 : 5} />
          <text x={14 + i * 128 + 56} y={316} fontSize={80} fontWeight={900} fill={C.ink} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
        </g>
      ))}
      <rect x={270 - 28} y={168} width={168} height={46} rx={23} fill={GRN} />
      <text x={326} y={203} fontSize={34} fontWeight={800} fill="#fff" textAnchor="middle" fontFamily="Nunito, sans-serif">median</text>
      <rect x={470} y={450} width={112} height={128} rx={22} fill="#ece8ff" stroke={VIO} strokeWidth={9} />
      <text x={526} y={536} fontSize={80} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily="Nunito, sans-serif">?</text>
      <path d="M455 520 C380 520 380 450 400 390" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="2 18" />
      <path d="M380 408 L402 376 L424 410" stroke={VIO} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </ThumbFrame>
);
