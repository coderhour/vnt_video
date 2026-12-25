import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-cannon-starts-with-n';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const RT = 'rgba(239, 67, 67, 0.12)';
const GT = 'rgba(12, 194, 129, 0.22)';
const DARKG = '#0a9b68';

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number; lastColor?: string }> = ({ x, y, parts, size = 76, end = INF, lastColor }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: 'translateX(-50%)', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, soft = false, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8 }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 52, color = C.ink, weight = 800, strike = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textDecoration: f >= strike ? 'line-through' : 'none', textDecorationThickness: 8, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const BigBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 130, width: 300, height: 260, borderRadius: 130, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 110 : 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};

// ---------- letter tiles ----------
const TS = 120;
type Kind = 'n' | 'p' | 'r' | 'g';
const KC: Record<Kind, [string, string, string]> = { n: ['#fff', '#333', C.ink], p: [VT, VIO, VIO], r: [RT, RED, RED], g: [GT, DARKG, DARKG] };
const TileBox: React.FC<{ ch: string; kind: Kind; size: number; glow?: boolean }> = ({ ch, kind, size, glow = false }) => {
  const [bg, bd, fg] = KC[kind];
  return (
    <div style={{ width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.7), fontWeight: 900, background: bg, color: fg, border: `${size > 80 ? 5 : 4}px solid ${bd}`, boxShadow: glow ? `0 0 24px ${RED}` : '0 3px 10px rgba(30,40,80,0.12)' }}>{ch}</div>
  );
};
type KF = number[]; // [frame, x, y, scale]
const posAt = (kf: KF[], f: number, arc: number) => {
  let i = 0;
  while (i < kf.length - 1 && f >= kf[i + 1][0]) i++;
  const a = kf[i];
  if (i >= kf.length - 1) return { x: a[1], y: a[2], s: a[3] };
  const b = kf[i + 1];
  const p = ease(f, a[0], Math.max(1, b[0] - a[0]));
  const moved = a[1] !== b[1] || a[2] !== b[2];
  return { x: a[1] + (b[1] - a[1]) * p, y: a[2] + (b[2] - a[2]) * p - (moved ? arc * Math.sin(Math.PI * p) : 0), s: a[3] + (b[3] - a[3]) * p };
};
/** A tile on keyframes [frame, x, y, scale] (x, y = centre). `kinds` switches colour from a frame, `flash` glows red. */
const Tl: React.FC<{ ch: string; kind?: Kind; kf: KF[]; end?: number; arc?: number; kinds?: [number, Kind][]; flash?: number[]; q?: number }> = ({ ch, kind = 'n', kf, end = INF, arc = 0, kinds, flash = [], q = INF }) => {
  const f = useCurrentFrame();
  if (f < kf[0][0] || f >= end) return null;
  const { x, y, s } = posAt(kf, f, arc);
  const k = kinds ? ([...kinds].reverse().find(([t]) => f >= t)?.[1] ?? kind) : kind;
  const size = TS * s;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: ease(f, kf[0][0], 6) * (1 - ease(f, end - 7, 7)) }}>
      <TileBox ch={ch} kind={k} size={size} glow={flash.some((t) => f >= t && f < t + 26)} />
      {f >= q && <div style={{ position: 'absolute', left: size / 2 - 30, top: -size * 0.62, width: 60, textAlign: 'center', fontSize: 72, fontWeight: 900, color: VIO, transform: `scale(${pop(f, q)})` }}>?</div>}
    </div>
  );
};

const WORD = 'CANNON';
const kd = (ch: string): Kind => (ch === 'N' ? 'p' : 'n');
const PITCH = 150;
const rx = (j: number, s: number, cx = 960, n = 6) => cx + (j - (n - 1) / 2) * PITCH * s;

// ---------- six spots ----------
const SP = (j: number) => 960 + (j - 2.5) * 160; // spot j (0-based) centre x
type SpotSt = Record<number, { bg?: string; g?: string; gc?: string }>;
const SpotStrip: React.FC<{ cy: number; start?: number; end?: number; numsAt?: number; st?: (f: number) => SpotSt }> = ({ cy, start = 0, end = INF, numsAt = INF, st }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = st ? st(f) : {};
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: 6 }, (_, i) => {
        const c = s[i] || {};
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: SP(i) - 65, top: cy - 65, width: 130, height: 130, boxSizing: 'border-box', borderRadius: 18, background: c.bg || '#fff', border: '4px solid #b9bfd0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: c.gc || '#8a91a0' }}>{c.g || ''}</div>
            {f >= numsAt && <div style={{ position: 'absolute', left: SP(i) - 40, top: cy + 68, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, numsAt, 10) }}>{i + 1}</div>}
          </div>
        );
      })}
    </div>
  );
};
/** An N tile that sits on spot seq[k][1] (1-based) from frame seq[k][0]; hops spot to spot. */
const Hop: React.FC<{ seq: [number, number][]; cy: number; end?: number; kinds?: [number, Kind][]; flash?: number[] }> = ({ seq, cy, end = INF, kinds, flash }) => {
  const f = useCurrentFrame();
  if (f < seq[0][0] || f >= end) return null;
  let k = 0;
  while (k < seq.length - 1 && f >= seq[k + 1][0]) k++;
  const t = f - seq[k][0];
  const dy = k === 0 ? -90 * (1 - ease(f, seq[0][0], 12)) : -30 * Math.sin(Math.PI * Math.min(1, t / 9));
  return <Tl ch="N" kind="p" kinds={kinds} flash={flash} end={end} kf={[[seq[0][0], SP(seq[k][1] - 1), cy + dy, 0.9]]} />;
};

// ---------- gap arrows ----------
const Arrow: React.FC<{ x: number; top: number; start: number; end?: number; color?: string; ring?: boolean; alpha?: (f: number) => number }> = ({ x, top, start, end = INF, color = GRN, ring = false, alpha }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (alpha ? alpha(f) : 1);
  return (
    <div style={{ position: 'absolute', left: x - 40, top, width: 80, height: 100, opacity: o, transform: `translateY(${(1 - Math.min(1, pop(f, start))) * -30}px)` }}>
      <svg width={80} height={100} viewBox="0 0 80 100"><path d="M28 0 H52 V52 H72 L40 98 L8 52 H28 Z" fill={color} /></svg>
      {ring && <div style={{ position: 'absolute', left: -16, top: -14, width: 112, height: 128, borderRadius: 999, border: `5px dashed ${color}`, boxSizing: 'border-box' }} />}
    </div>
  );
};

// ---------- question card + choices ----------
const CH = ['6', '12', '18', '24', '36'];
const QCard: React.FC<{ y: number; w: number; sz: number; m1?: number; m2?: number; x?: number }> = ({ y, w, sz, m1 = INF, m2 = INF, x = 60 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many arrangements of the letters in the word CANNON {mk(m1, 'start with N')}, and have {mk(m2, "no two N's next to each other")}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 18, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : '#d7dbe6'}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            ({'ABCDE'[i]}) {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const hop = at(scene, 0, 0.3);
  const q = at(scene, 0, 0.6);
  return (
    <>
      {WORD.split('').map((ch, i) => {
        const home: KF = [0, rx(i, 1), 480, 1];
        if (i === 2) return <Tl key={i} ch={ch} kind="p" arc={90} kf={[home, [hop, home[1], 480, 1], [hop + 30, rx(0, 1), 300, 1]]} />;
        if (i === 3 || i === 5) return <Tl key={i} ch={ch} kind="p" kf={[home]} q={q} />;
        return <Tl key={i} ch={ch} kind="n" kf={[home]} />;
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => at(scene, 3, t));
  return (
    <>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 1), 480, 1], [26, rx(i, 0.6), 150, 0.6]]} />
      ))}
      <QCard y={260} w={1800} sz={54} m1={at(scene, 2, 0.4)} m2={at(scene, 2, 0.6)} />
      <ChoiceRow x={60} y={560} w={1800} size={56} pulses={pulses} start={at(scene, 3)} />
    </>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '12px 24px', textAlign: 'center', fontSize: 52, fontWeight: 800, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})` }}>{children}</div>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const f = useCurrentFrame();
  const x3 = [560, 700, 840], x1 = [1080, 1220, 1360];
  const xs = (i: number) => rx(i, 0.8, 960);
  const redAt = at(scene, 2, 0.35), pairAt = at(scene, 2, 0.6);
  return (
    <>
      {x3.map((x, k) => <Tl key={k} ch="N" kind="p" kf={[[at(scene, 0, 0.1 + 0.08 * k), x, 220, 0.85]]} end={L2} />)}
      {['C', 'A', 'O'].map((ch, k) => <Tl key={ch} ch={ch} kf={[[at(scene, 0, 0.5 + 0.08 * k), x1[k], 220, 0.85]]} end={L2} />)}
      <Label x={700} y={310} start={at(scene, 0, 0.3)} end={L2} size={52} color={VIO}>3 N's, all alike</Label>
      <Card x={600} y={440} w={620} start={L1}>1. An N comes first</Card>
      <Card x={1320} y={440} w={700} start={at(scene, 1, 0.5)}>2. No N touches an N</Card>
      {WORD.split('').map((ch, i) => (
        <Tl key={i} ch={ch} kind={i === 0 && f >= redAt ? 'r' : i === 3 || i === 2 ? (f >= pairAt ? 'r' : 'n') : 'n'} kf={[[L2, xs(i), 700, 0.8]]} />
      ))}
      {f >= redAt && <div style={{ position: 'absolute', left: xs(0) - 45, top: 530, width: 90, textAlign: 'center', fontSize: 90, fontWeight: 900, color: RED, transform: `scale(${pop(f, redAt)})` }}>✗</div>}
      {f >= pairAt && <div style={{ position: 'absolute', left: xs(2.5) - 45, top: 530, width: 90, textAlign: 'center', fontSize: 90, fontWeight: 900, color: RED, transform: `scale(${pop(f, pairAt)})` }}>✗</div>}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={250} y={460} w={860} size={48} />
    {WORD.split('').map((ch, i) => <Tl key={i} ch={ch} kind={kd(ch)} kf={[[0, rx(i, 0.7, 660), 730, 0.7]]} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Spots: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3);
  const spotsAt = at(scene, 1, 0.1), lock = at(scene, 1, 0.65), grey = at(scene, 2, 0.35), glow = at(scene, 2, 0.6);
  const st = (f: number): SpotSt => {
    const s: SpotSt = {};
    if (f >= lock) s[0] = { bg: GT };
    if (f >= grey) s[1] = { bg: '#dfe2ea', g: '✗', gc: RED };
    if (f >= glow) [2, 3, 4, 5].forEach((j) => { s[j] = { bg: GT }; });
    return s;
  };
  return (
    <>
      {[800, 960, 1120].map((x, k) => <Tl key={k} ch="N" kind="p" kf={[[at(scene, 0, 0.1 + 0.1 * k), x, 230, 0.9]]} end={spotsAt} />)}
      <Card x={600} y={400} w={620} start={at(scene, 0, 0.3)} end={spotsAt}>1. An N comes first</Card>
      <Card x={1320} y={400} w={700} start={at(scene, 0, 0.5)} end={spotsAt}>2. No N touches an N</Card>
      <SpotStrip cy={330} start={spotsAt} numsAt={spotsAt + 10} st={st} />
      <Hop seq={[[lock, 1]]} cy={330} kinds={[[0, 'n']]} />
      <Label x={960} y={540} start={L3} size={60} color={VIO} weight={900}>Pairs that don't touch</Label>
      <Panel2 start={L3} />
    </>
  );
};
const Panel2: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: 560, top: 630, width: 800, height: 120, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 28, background: 'rgba(123,97,255,0.05)', opacity: ease(f, start, 10) }} />;
};

const PairList: React.FC<{ start: number; rows: [string, number][]; strikes?: Record<number, number>; y0?: number; end?: number }> = ({ start, rows, strikes = {}, y0 = 520, end = INF }) => (
  <>
    <Label x={960} y={y0 - 90} start={start} end={end} size={52} color={VIO} weight={900}>Pairs that don't touch</Label>
    {rows.map(([t, s], k) => (
      <Label key={k} x={960} y={y0 + k * 85} start={s} end={end} size={64} strike={strikes[k] ?? INF}>{t}</Label>
    ))}
  </>
);

const Pairs: SceneComponent = ({ scene }) => {
  const [L2, L3] = [1, 2].map((i) => at(scene, i));
  const cy = 260;
  const flash = at(scene, 2, 0.3);
  return (
    <>
      <SpotStrip cy={cy} numsAt={0} st={() => ({ 0: { bg: GT } })} />
      <Hop seq={[[0, 1]]} cy={cy} kinds={[[0, 'n']]} />
      {/* middle N */}
      <Hop seq={[[at(scene, 0, 0.12), 3]]} cy={cy} end={L2} />
      <Hop seq={[[at(scene, 0, 0.55), 5], [at(scene, 0, 0.7), 6]]} cy={cy} end={L2} />
      <Hop seq={[[at(scene, 1, 0.05), 4]]} cy={cy} end={L3} />
      <Hop seq={[[at(scene, 1, 0.25), 6]]} cy={cy} end={L3} />
      <Hop seq={[[at(scene, 2, 0.05), 5]]} cy={cy} flash={[flash]} kinds={[[flash, 'r']]} />
      <Hop seq={[[at(scene, 2, 0.1), 6]]} cy={cy} flash={[flash]} kinds={[[flash, 'r']]} />
      <PairList start={0} y0={520} rows={[['3 and 5', at(scene, 0, 0.6)], ['3 and 6', at(scene, 0, 0.8)], ['4 and 6', at(scene, 1, 0.5)]]} />
      <Chip x={1500} y={600} start={at(scene, 2, 0.8)} color={VIO} soft size={56}>3 pairs</Chip>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const cy = 250;
  const row = ['N', 'C', 'N', 'A', 'N', 'O'];
  return (
    <>
      <SpotStrip cy={cy} st={() => ({})} />
      {[0, 2, 4].map((j) => <Hop key={j} seq={[[0, j + 1]]} cy={cy} kinds={j === 0 ? [[0, 'n']] : undefined} />)}
      {[1, 3, 5].map((j, k) => (
        <Tl key={j} ch={row[j]} kf={[[at(scene, 0, 0.3 + 0.2 * k), SP(j), cy - 100, 0.9], [at(scene, 0, 0.45 + 0.2 * k), SP(j), cy, 0.9]]} />
      ))}
      <Eq x={960} y={470} size={80} end={L3} parts={[[T`3`, at(scene, 1, 0.2)], [T`{}\times 2`, at(scene, 1, 0.45)], [T`{}\times 1`, at(scene, 1, 0.65)], [T`= 6`, at(scene, 1, 0.85)]]} lastColor={OK} />
      <Eq x={960} y={470} size={80} end={L4} parts={[[T`3 \times 6 =`, L3 + 6]]} />
      <Eq x={960} y={470} size={80} lastColor={OK} parts={[[T`3 \times 6 =`, L4], [T`18`, L4 + 8]]} />
      <BigBadge x={1560} y={540} value="18" start={L4 + 8} />
      <Confetti x={1560} y={540} start={L4 + 8} seed={18} />
      <ChoiceRow x={60} y={700} w={1800} size={52} greenAt={L4 + 14} start={L4} />
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Gaps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6, L7] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const XC = [800, 960, 1120];
  const GX = [640, 880, 1040, 1280];
  const TY = 410, AT = 215;
  const cycle = [0.2, 0.42, 0.64].map((t) => at(scene, 4, t));
  const dark = (fr: number) => { let d = -1; cycle.forEach((t, k) => { if (fr >= t) d = k; }); return fr >= at(scene, 4, 0.85) ? -1 : d; };
  const lit = (g: number) => (fr: number) => (g === 0 ? 1 : dark(fr) === g - 1 ? 0.2 : 1);
  const bounce = at(scene, 2, 0.45);
  const f = useCurrentFrame();
  return (
    <>
      {['C', 'A', 'O'].map((ch, k) => <Tl key={ch} ch={ch} kf={[[0, XC[k], TY, 0.9]]} />)}
      <Chip x={760} y={560} start={at(scene, 0, 0.7)} end={L7} color={VIO} soft size={52}>6 rows</Chip>
      {GX.map((gx, g) => (
        <Arrow key={g} x={gx} top={AT} start={at(scene, 1, 0.45 + 0.1 * g)} end={L4} ring={g === 0 || g === 3} color={g === 0 || g === 3 ? DARKG : GRN} alpha={lit(g)} />
      ))}
      <Chip x={1560} y={300} start={at(scene, 1, 0.9)} end={L5} color={GRN} soft size={52}>4 places</Chip>
      <Chip x={1560} y={300} start={L5} end={L6} color={GRN} soft size={52}>3 places left</Chip>
      {/* two N's try one arrow and bounce */}
      <Tl ch="N" kind="p" arc={40} end={L4} kf={[[at(scene, 2, 0.2), 780, 60, 0.7], [bounce, 830, 60, 0.7], [bounce + 20, 700, 70, 0.7]]} kinds={[[bounce, 'r']]} />
      <Tl ch="N" kind="p" arc={40} end={L4} kf={[[at(scene, 2, 0.3), 980, 60, 0.7], [bounce, 930, 60, 0.7], [bounce + 20, 1060, 70, 0.7]]} kinds={[[bounce, 'r']]} />
      {f >= bounce && f < L4 && <div style={{ position: 'absolute', left: 830, top: 108, width: 100, textAlign: 'center', fontSize: 80, fontWeight: 900, color: RED, transform: `scale(${pop(f, bounce)})` }}>✗</div>}
      {/* front arrow locks with an N */}
      <Tl ch="N" kind="p" arc={50} kf={[[L4, 640, 120, 0.9], [L4 + 24, 640, TY, 0.9]]} kinds={[[L4 + 24, 'n']]} />
      {GX.slice(1).map((gx, g) => (
        <Arrow key={g} x={gx} top={AT} start={L4} color={GRN} alpha={lit(g + 1)} end={L6} />
      ))}
      <Arrow x={640} top={AT} start={L4} end={L4 + 1} />
      <Chip x={1160} y={560} start={at(scene, 4, 0.65)} end={L7} color={OK} soft size={56}>3 ways</Chip>
      <Eq x={960} y={675} size={84} end={L7} parts={[[T`6 \times 3 =`, at(scene, 5, 0.5)], [T`18`, at(scene, 5, 0.85)]]} lastColor={OK} />
      <Card x={960} y={620} w={1100} start={L7} end={INF}>Many spots? Use the gaps.</Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const P = [['3, 4', 1], ['3, 5', 0], ['3, 6', 0], ['4, 5', 1], ['4, 6', 0], ['5, 6', 1]] as const;
  const badAt = at(scene, 1, 0.55);
  const f = useCurrentFrame();
  const GX = [640, 880, 1040, 1280];
  return (
    <>
      <Chip x={960} y={120} start={at(scene, 0)} end={L3} color={RED} size={56}>(E) 36</Chip>
      <Chip x={960} y={120} start={L3} end={L5} color={RED} size={56}>(D) 24</Chip>
      <Chip x={960} y={120} start={L5} end={L6} color={RED} size={56}>(B) 12</Chip>
      <Chip x={960} y={120} start={L6} color={RED} size={56}>(A) 6</Chip>
      <SpotStrip cy={330} start={0} end={L2} numsAt={0} st={() => ({ 0: { bg: VT, g: 'N', gc: VIO }, 2: { bg: GT }, 3: { bg: GT }, 4: { bg: GT }, 5: { bg: GT } })} />
      {/* E: six pairs */}
      <Win from={at(scene, 0, 0.5)} to={L3}>
        {P.map(([t, bad], k) => {
          const x = 960 + (k - 2.5) * 200;
          const red = bad && f >= badAt;
          return (
            <div key={k} style={{ position: 'absolute', left: x - 85, top: 290, width: 170, textAlign: 'center', whiteSpace: 'nowrap', background: red ? RT : '#fff', color: red ? RED : C.ink, border: `4px solid ${red ? RED : '#d7dbe6'}`, borderRadius: 24, fontSize: 52, fontWeight: 800, padding: '4px 0', opacity: ease(f, at(scene, 1, 0.05 + 0.07 * k), 8) }}>{t}</div>
          );
        })}
      </Win>
      <Eq x={960} y={450} size={84} end={L3} parts={[[T`6 \times 6 =`, at(scene, 1, 0.1)], [T`36`, at(scene, 1, 0.8)]]} />
      {/* D: front arrow unlocked */}
      <Win from={L3} to={L5}>
        {GX.map((gx, g) => <Arrow key={g} x={gx} top={260} start={L3} color={g === 0 ? '#e0a100' : GRN} ring={g === 0} />)}
      </Win>
      {['C', 'A', 'O'].map((ch, k) => <Tl key={ch} ch={ch} kf={[[L3, [800, 960, 1120][k], 430, 0.9]]} end={L5} />)}
      <Label x={640} y={500} start={at(scene, 2, 0.5)} end={L5} size={48} color="#b07d00">free to skip</Label>
      <Eq x={960} y={600} size={84} end={L5} parts={[[T`4 \times 6 =`, L4 + 4], [T`24`, at(scene, 3, 0.8)]]} />
      {/* B and A: the pair list */}
      <PairList start={L5} y0={340} rows={[['3 and 5', L5 + 4], ['3 and 6', L5 + 10], ['4 and 6', L5 + 16]]} strikes={{ 1: L6 + 10, 2: at(scene, 4, 0.4) }} />
      <Eq x={960} y={600} size={84} end={L6} parts={[[T`2 \times 6 =`, at(scene, 4, 0.45)], [T`12`, at(scene, 4, 0.85)]]} />
      <Eq x={960} y={600} size={84} parts={[[T`1 \times 6 =`, at(scene, 5, 0.4)], [T`6`, at(scene, 5, 0.85)]]} />
    </>
  );
};

// ---------- variant ----------
const BEL = 'BELIEVE';
const VQ = (y: number, w: number, sz: number, x = 60): React.ReactNode => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4 }}>
    How many arrangements of the letters in the word BELIEVE start with E, and have no two E's next to each other?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    {BEL.split('').map((ch, i) => <Tl key={i} ch={ch} kind={ch === 'E' ? 'p' : 'n'} kf={[[at(scene, 0, 0.1 + 0.05 * i), rx(i, 0.95, 960, 7), 300, 0.95]]} />)}
    <Win from={at(scene, 1)}>{VQ(470, 1800, 54)}</Win>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    {VQ(150, 1240, 48)}
    {BEL.split('').map((ch, i) => <Tl key={i} ch={ch} kind={ch === 'E' ? 'p' : 'n'} kf={[[0, rx(i, 0.7, 660, 7), 520, 0.7]]} />)}
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const [L2, L3, L4, L5] = [1, 2, 3, 4].map((i) => at(scene, i));
  const XC = [705, 875, 1045, 1215];
  const GX = [535, 790, 960, 1130, 1300];
  const TY = 400;
  return (
    <>
      {'BLIV'.split('').map((ch, k) => <Tl key={ch} ch={ch} kf={[[at(scene, 0, 0.05 + 0.05 * k), XC[k], TY, 0.9]]} />)}
      <Eq x={960} y={560} size={76} end={L4} parts={[[T`4 \times 3`, at(scene, 0, 0.45)], [T`{}\times 2`, at(scene, 0, 0.6)], [T`{}\times 1 = 24`, at(scene, 0, 0.8)]]} />
      {GX.map((gx, g) => <Arrow key={g} x={gx} top={215} start={at(scene, 1, 0.25 + 0.06 * g)} end={g === 0 ? at(scene, 1, 0.75) + 24 : L5 + 30} ring={g === 0 || g === 4} color={g === 0 || g === 4 ? DARKG : GRN} />)}
      <Tl ch="E" kind="p" arc={50} kf={[[at(scene, 1, 0.75), 535, 120, 0.9], [at(scene, 1, 0.75) + 24, 535, TY, 0.9]]} />
      <Chip x={1620} y={575} start={at(scene, 1, 0.2)} end={L3} color={VIO} soft size={50}>5 places</Chip>
      <Chip x={1620} y={575} start={L3} end={L4} color={VIO} soft size={50}>2 E's in 4 places</Chip>
      <Eq x={960} y={665} size={76} end={L4} parts={[[T`4 \times 3 = 12`, at(scene, 2, 0.7)]]} />
      <Eq x={960} y={560} size={76} end={L5} parts={[[T`12 \div 2 = 6`, L4 + 6]]} />
      <Eq x={960} y={670} size={80} lastColor={OK} parts={[[T`24 \times 6 =`, at(scene, 3, 0.75)], [T`144`, L5 + 6]]} />
      <BigBadge x={1600} y={560} value="144" start={L5 + 6} />
      <Confetti x={1600} y={560} start={L5 + 6} seed={144} />
      <Chime start={at(scene, 4, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Tl ch="N" kind="g" kf={[[0, 960, 330, 1.1]]} end={L3} />
      <Label x={960} y={450} start={at(scene, 0, 0.3)} end={L3} size={64} weight={900} color={DARKG}>Fix the first letter</Label>
      <Tl ch="N" kind="p" kf={[[L2, 660, 640, 0.9]]} end={L3} />
      <Tl ch="C" kf={[[L2 + 8, 960, 640, 0.9]]} end={L3} />
      <Tl ch="N" kind="p" kf={[[L2, 1260, 640, 0.9]]} end={L3} />
      <Label x={960} y={740} start={L2 + 10} end={L3} size={56} color={VIO} weight={900}>Keep the twins apart</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Catch you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-spots': Spots,
  'sol1-pairs': Pairs,
  'sol1-total': Total,
  sol2: Gaps,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): an N at the front, two purple N's with "?" floating over C A O.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Where Do', 'They', <span key="h" style={{ color: C.red }}>Hide?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {['C', 'A', 'O'].map((ch, k) => (
        <div key={ch} style={{ position: 'absolute', left: 180 + k * 150, top: 380 }}><TileBox ch={ch} kind="n" size={136} /></div>
      ))}
      <div style={{ position: 'absolute', left: 20, top: 380 }}><TileBox ch="N" kind="n" size={136} /></div>
      {[255, 405].map((x, k) => (
        <div key={k} style={{ position: 'absolute', left: x, top: 150 }}>
          <TileBox ch="N" kind="p" size={136} />
          <div style={{ position: 'absolute', left: 38, top: -92, fontSize: 90, fontWeight: 900, color: VIO }}>?</div>
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
