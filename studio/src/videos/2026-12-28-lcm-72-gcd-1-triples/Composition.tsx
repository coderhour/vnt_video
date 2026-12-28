import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-lcm-72-gcd-1-triples';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 2s
const VIO = C.violet; // 3s
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

const colOf = (g: number) => [GRN, VIO][g];
type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when absent. */
const wf = (s: Scene, i: number, phrase: string) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; tail?: string; tailAt?: number }> = ({ x, y, tex, start, size = 72, color = C.ink, tail, tailAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
      {tail && <span style={{ opacity: ease(f, tailAt, 8) }}><Tex tex={tail} size={size} color={color} /></span>}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Pillx: React.FC<{ x: number; y: number; start: number; color: string; size?: number; soft?: boolean; pulse?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, soft = false, pulse = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = pulse ? 1 + 0.04 * Math.sin((f - start) / 5) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start) * k})`, opacity: ease(f, start, 6), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `5px solid ${color}` : 'none', borderRadius: 999, padding: '8px 32px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, size = 52, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={size + 8} height={size + 8} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

// ---------- question card ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CHOICES: [string, string][] = [['A', '110'], ['B', '162'], ['C', '216'], ['D', '288'], ['E', '703']];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; start?: number; good?: number; goodAt?: number }> = ({ cx, y, size, pulses = [], start = 0, good = -1, goodAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: ease(f, start, 6), transform: 'translateX(-50%)' }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        const g = i === good && f >= goodAt;
        const gp = g ? 1 + 0.08 * Math.sin(Math.min(1, (f - goodAt) / 20) * Math.PI) : 1;
        return (
          <div key={l} style={{ background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: g ? '#fff' : VIO, marginRight: 12 }}>{l}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Mk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (on === INF ? <>{children}</> : <Mark on={on}>{children}</Mark>);
const QTEXT = (sz: number, on0 = INF, on1 = INF, on2 = INF) => (
  <>
    How many <Mk on={on0}>ordered</Mk> triples <Tex tex="(a, b, c)" size={sz} /> of positive integers satisfy <Mk on={on1}><Tex tex={T`\gcd(a,b,c)=1`} size={sz} /></Mk> and <Mk on={on2}><Tex tex={T`\operatorname{lcm}(a,b,c)=72`} size={sz} /></Mk>?
  </>
);

// ---------- score tower ----------
type Geo = { xs: number[]; lx: number; base: number; dy: number };
const MAIN: Geo = { xs: [560, 960, 1360], lx: 330, base: 720, dy: 110 };
const SIDE: Geo = { xs: [400, 600, 800], lx: 230, base: 720, dy: 110 };
const ly = (g: Geo, lv: number) => g.base - g.dy * lv;

const Tower: React.FC<{ geo: Geo; n: number; g: number; start: number; topAt?: number; botAt?: number; top?: number; bot?: number; tags?: [string, string]; greyBelow?: number; labels?: boolean }> = ({ geo, n, g, start, topAt = INF, botAt = INF, top = n, bot = 0, tags, greyBelow = 0, labels = true }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = colOf(g);
  const x0 = geo.xs[0] - 110, x1 = geo.xs[2] + 110;
  return (
    <div style={{ opacity: ease(f, start, 10) }}>
      {Array.from({ length: n + 1 }, (_, lv) => {
        const y = ly(geo, lv);
        const lit = (lv === top && f >= topAt) || (lv === bot && f >= botAt);
        const grey = lv < greyBelow;
        return (
          <div key={lv}>
            <div style={{ position: 'absolute', left: x0, top: y - (lit ? 4 : 2), width: x1 - x0, height: lit ? 8 : 4, borderRadius: 4, background: lit ? col : grey ? '#d6dae4' : '#c9cfdd' }} />
            <div style={{ position: 'absolute', left: geo.lx - 40, top: y - 38, width: 80, textAlign: 'center', fontSize: 56, fontWeight: 900, color: grey ? '#b5bbca' : lit ? col : C.ink }}>{lv}</div>
            {geo.xs.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 8, top: y - 8, width: 16, height: 16, borderRadius: 8, background: lit ? col : '#dfe3ee' }} />)}
          </div>
        );
      })}
      {tags && (
        <>
          <div style={{ position: 'absolute', left: x1 + 20, top: ly(geo, top) - 33, fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, topAt, 8) }}>{tags[0]}</div>
          <div style={{ position: 'absolute', left: x1 + 20, top: ly(geo, bot) - 33, fontSize: 48, fontWeight: 900, color: col, whiteSpace: 'nowrap', opacity: ease(f, botAt, 8) }}>{tags[1]}</div>
        </>
      )}
      {labels && geo.xs.map((x, i) => <div key={i} style={{ position: 'absolute', left: x - 40, top: geo.base + 42, width: 80, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.ink }}>{'abc'[i]}</div>)}
    </div>
  );
};

/** A chip on a column; path = [[frame, level], ...] (first frame ignored); qUntil = it shows "?" (hovering) until then. */
const Chip: React.FC<{ geo: Geo; col: number; g: number; path: [number, number][]; appear: number; qUntil?: number; ring?: number; fade?: number }> = ({ geo, col, g, path, appear, qUntil = -1, ring = INF, fade = INF }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  let lv = path[0][1];
  path.forEach(([t, v], i) => {
    if (i === 0) return;
    const e = ease(f, t, 16);
    const o = path[i - 1][1];
    if (f >= t) lv = o + (v - o) * e;
  });
  const q = f < qUntil;
  const c = colOf(g);
  const S = 74;
  const x = geo.xs[col], y = ly(geo, lv);
  return (
    <>
      <div style={{ position: 'absolute', left: x - S / 2, top: y - S / 2 - (q ? 6 * Math.sin(f / 8) : 0), width: S, height: S, borderRadius: '50%', boxSizing: 'border-box', background: q ? '#fff' : c, border: q ? `5px dashed ${c}` : 'none', color: q ? c : '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, appear))})`, opacity: ease(f, appear, 6) * (1 - ease(f, fade, 8)), boxShadow: q ? 'none' : '0 3px 10px rgba(30,40,80,0.18)' }}>
        {q ? '?' : Math.round(lv)}
      </div>
      {f >= ring && <div style={{ position: 'absolute', left: x - S / 2 - 12, top: y - S / 2 - 12, width: S + 24, height: S + 24, borderRadius: '50%', border: `6px solid ${RED}`, boxSizing: 'border-box', opacity: ease(f, ring, 6) }} />}
    </>
  );
};

/** Row of the running list (left-aligned). */
const ListRow: React.FC<{ x: number; y: number; tex: string; start: number; color: string; size?: number; tail: string; tailAt: number }> = ({ x, y, tex, start, color, size = 60, tail, tailAt }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `translateX(${(1 - ease(f, start, 10)) * 30}px)`, fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
      <span style={{ opacity: ease(f, tailAt, 8) }}><Tex tex={tail} size={size} color={color} /></span>
    </div>
  );
};
/** The orders of one shape, 3 per row. */
const Orders: React.FC<{ list: string[]; start: number; color: string; per?: number }> = ({ list, start, color, per = 4 }) => (
  <>
    {list.map((o, i) => (
      <Eq key={i} x={1130 + (i % 3) * 270} y={600 + Math.floor(i / 3) * 92} tex={o} start={start + i * per} size={54} color={color} />
    ))}
  </>
);
const ord = (a: number[][]) => a.map((v) => `(${v.join(',')})`);
const perm = (v: number[]) => {
  const out = new Set<string>();
  const rec = (p: number[], rest: number[]) => { if (!rest.length) out.add(p.join(',')); rest.forEach((r, i) => rec([...p, r], rest.filter((_, j) => j !== i))); };
  rec([], v);
  return [...out].map((s) => s.split(',').map(Number));
};
const P_310 = ord([[3, 1, 0], [3, 0, 1], [1, 3, 0], [0, 3, 1], [1, 0, 3], [0, 1, 3]]);

const EmptySlot: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px dashed ${MET}`, borderRadius: 28, opacity: ease(f, start, 8) }} />;
};

// ---------- intro ----------
const BlankCards: React.FC<{ y?: number; start?: number }> = ({ y = 250, start = 0 }) => (
  <>
    {BX.map((x, i) => (
      <Win key={i} from={start}>
        <div style={{ position: 'absolute', left: x - 130, top: y, width: 260, height: 270, boxSizing: 'border-box', border: '6px solid #b8bfd0', borderRadius: 28, background: '#fff', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center' }}>
          <div style={{ fontSize: 60, fontWeight: 900, marginTop: 14, color: C.ink }}>{'abc'[i]}</div>
          <div style={{ fontSize: 120, fontWeight: 900, color: '#c9cfdd', lineHeight: 1 }}>?</div>
        </div>
      </Win>
    ))}
  </>
);
const BX = [560, 960, 1360];
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L1}>
        <BlankCards />
        <Eq x={640} y={590} tex={T`\operatorname{lcm} = 72`} start={2} size={92} />
        <Eq x={1340} y={590} tex={T`\gcd = 1`} start={4} size={92} />
      </Win>
      <Win from={L1}>
        <QCard x={60} y={170} w={1800} sz={58} start={L1}>{QTEXT(58)}</QCard>
        <Pillx x={600} y={450} start={wf(scene, 1, 'over')} color={VIO} size={56} pulse>OVER 200</Pillx>
        <Pillx x={1320} y={450} start={wf(scene, 1, 'fewer')} color={GRN} size={56} pulse>FEWER than 200</Pillx>
        <ChoiceRow cx={960} y={620} size={80} start={L1 + 20} />
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.25, 0.45, 0.65, 0.85].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard x={60} y={170} w={1800} sz={58} start={0}>{QTEXT(58, at(scene, 1, 0.5), at(scene, 2, 0.15), at(scene, 2, 0.6))}</QCard>
      <ChoiceRow cx={960} y={620} size={80} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const NumCard: React.FC<{ x: number; y: number; n: string; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y, width: 260, height: 180, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 28, background: '#fff', textAlign: 'center', fontSize: 110, fontWeight: 900, lineHeight: '168px', opacity: ease(f, start, 8), transform: `scale(${Math.min(1.04, pop(f, start))})` }}>{n}</div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        {['8', '9', '18'].map((n, i) => <NumCard key={n} x={BX[i]} y={230} n={n} start={L(0, 0.1 + 0.12 * i)} />)}
        <Eq x={960} y={530} tex={T`\operatorname{lcm}(8, 9, 18) = 72`} start={L(0, 0.5)} size={76} />
        <Tick x={1430} y={548} start={L(0, 0.75)} size={64}>{''}</Tick>
        <Win from={L(1)}>
          <div style={{ position: 'absolute', left: BX[1] - 100, top: 190, width: BX[2] - BX[1] + 200, height: 24, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderBottom: 'none', borderRadius: '18px 18px 0 0' }} />
          <Label x={1160} y={118} start={L(1, 0.05)} size={52} color={GRN} weight={900}>share a 9: fine</Label>
          <Label x={BX[0]} y={420} start={L(1, 0.35)} size={64} color={RED} weight={900}>no 9</Label>
          <Eq x={960} y={640} tex={T`\gcd(8, 9, 18) = 1`} start={L(1, 0.6)} size={76} />
          <Tick x={1430} y={658} start={L(1, 0.8)} size={64}>{''}</Tick>
        </Win>
      </Win>
      <Win from={L(2)}>
        <QCard x={60} y={170} w={1800} sz={58}>{QTEXT(58)}</QCard>
        <Eq x={960} y={425} tex={T`(8, 9, 18) \neq (9, 8, 18)`} start={L(2, 0.15)} size={84} />
        <Label x={960} y={555} start={L(2, 0.55)} size={60} color={VIO} weight={900}>ordered: both count</Label>
        <ChoiceRow cx={960} y={690} size={64} />
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={48}>{QTEXT(48)}</QCard>
    <ChoiceRow cx={680} y={560} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Split: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Eq x={960} y={150} tex={T`72 = \textcolor{#0cc281}{2^3} \times \textcolor{#7b61ff}{3^2}`} start={L(0, 0.35)} size={96} />
        <Win from={L(1)}>
          {['a', 'b', 'c'].map((v, i) => (
            <Eq key={v} x={960} y={330 + i * 130} tex={`${v} = \\textcolor{#0cc281}{2^{\\square}} \\times \\textcolor{#7b61ff}{3^{\\square}}`} start={L(1, 0.15 + 0.2 * i)} size={84} />
          ))}
        </Win>
      </Win>
      <Win from={L(2)}>
        <Eq x={960} y={130} tex={T`72 = \textcolor{#0cc281}{2^3} \times 3^2`} start={L(2, 0)} size={64} />
        <Tower geo={MAIN} n={3} g={0} start={L(2, 0.1)} topAt={L(3, 0.35)} botAt={L(4, 0.35)} tags={['TOP (LCM)', 'BOTTOM (GCD)']} />
        <Chip geo={MAIN} col={0} g={0} appear={L(2, 0.4)} path={[[0, 3]]} ring={L(3, 0.45)} />
        <Chip geo={MAIN} col={1} g={0} appear={L(2, 0.5)} path={[[0, 0]]} ring={L(4, 0.45)} />
        <Chip geo={MAIN} col={2} g={0} appear={L(2, 0.6)} path={[[0, 1]]} />
        <Label x={1640} y={540} start={L(2, 0.7)} size={48} color={C.muted} w={380}>score = how many 2s</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Label x={960} y={225} start={L(3, 0.3)} size={52} color={GRN} weight={900} w={1500}>LCM keeps the biggest → someone scores 3</Label>
      </Win>
      <Win from={L(4)}>
        <Label x={960} y={225} start={L(4, 0.3)} size={52} color={GRN} weight={900} w={1500}>GCD keeps the smallest → someone scores 0</Label>
      </Win>
    </>
  );
};

const TOWX = 560; // left-panel layout
const SolTwos: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rx = 1010;
  const rowY = (i: number) => 150 + i * 92;
  const Ch = (c: number, path: [number, number][], app: number, q = -1) => <Chip geo={SIDE} col={c} g={0} appear={app} path={path} qUntil={q} />;
  return (
    <>
      <Tower geo={SIDE} n={3} g={0} start={2} topAt={4} botAt={4} />
      <Label x={600} y={150} start={4} size={48} color={GRN} weight={900}>score = how many 2s</Label>
      {Ch(0, [[0, 3]], 6)}
      {Ch(1, [[0, 0]], 8)}
      <Chip geo={SIDE} col={2} g={0} appear={L(0, 0.5)} path={[[0, 3.9], [L(1, 0.2), 1], [L(3, 0.2), 2], [L(4, 0.2), 3], [L(5, 0.2), 0]]} qUntil={L(1, 0.2) + 6} />
      <ListRow x={rx} y={rowY(0)} start={wf(scene, 1, 'three')} color={GRN} tex={T`\{3,1,0\}`} tail={T`{} \to 3 \times 2 = 6`} tailAt={wf(scene, 2, 'six')} />
      <ListRow x={rx} y={rowY(1)} start={wf(scene, 3, 'three two')} color={GRN} tex={T`\{3,2,0\}`} tail={T`{} \to 6`} tailAt={wf(scene, 3, 'six')} />
      <ListRow x={rx} y={rowY(2)} start={wf(scene, 4, 'three three')} color={GRN} tex={T`\{3,3,0\}`} tail={T`{} \to 3`} tailAt={wf(scene, 4, 'three ways')} />
      <ListRow x={rx} y={rowY(3)} start={wf(scene, 5, 'three zero')} color={GRN} tex={T`\{3,0,0\}`} tail={T`{} \to 3`} tailAt={wf(scene, 5, 'three ways')} />
      <Win from={L(2)} to={L(3)}><Orders list={P_310} start={L(2, 0.1)} color={GRN} per={9} /></Win>
      <Win from={L(3)} to={L(4)}><Orders list={ord([[3, 2, 0], [3, 0, 2], [2, 3, 0], [0, 3, 2], [2, 0, 3], [0, 2, 3]])} start={L(3, 0.2)} color={GRN} per={5} /></Win>
      <Win from={L(4)} to={L(5)}><Orders list={ord([[3, 3, 0], [3, 0, 3], [0, 3, 3]])} start={L(4, 0.2)} color={GRN} per={8} /></Win>
      <Win from={L(5)} to={L(6)}><Orders list={ord([[3, 0, 0], [0, 3, 0], [0, 0, 3]])} start={L(5, 0.2)} color={GRN} per={8} /></Win>
      <Win from={L(6)}>
        <Eq x={1380} y={560} tex={T`6 + 6 + 3 + 3`} tail={T`{} = 18`} tailAt={wf(scene, 6, 'eighteen')} start={L(6)} size={84} />
        <Pillx x={1380} y={700} start={wf(scene, 6, 'eighteen') + 8} color={GRN} size={64}>2s: 18 ways</Pillx>
      </Win>
    </>
  );
};

const SolRest: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rx = 1010;
  const rowY = (i: number) => 150 + i * 92;
  return (
    <>
      <Win from={0}>
        <Tower geo={SIDE} n={2} g={1} start={2} topAt={L(0, 0.3)} botAt={L(0, 0.3)} />
        <Label x={600} y={150} start={4} size={48} color={VIO} weight={900}>score = how many 3s</Label>
        <Chip geo={SIDE} col={0} g={1} appear={5} path={[[0, 2]]} />
        <Chip geo={SIDE} col={1} g={1} appear={7} path={[[0, 0]]} />
        <Chip geo={SIDE} col={2} g={1} appear={L(0, 0.45)} path={[[0, 2.9], [wf(scene, 1, 'scores one'), 1], [wf(scene, 1, 'copies'), 2], [wf(scene, 1, 'three plus'), 0]]} qUntil={wf(scene, 1, 'scores one') + 6} />
        <ListRow x={rx} y={rowY(0)} start={wf(scene, 1, 'one')} color={VIO} tex={T`\{2,1,0\}`} tail={T`{} \to 6`} tailAt={wf(scene, 1, 'six')} />
        <ListRow x={rx} y={rowY(1)} start={wf(scene, 1, 'copies')} color={VIO} tex={T`\{2,2,0\}`} tail={T`{} \to 3`} tailAt={wf(scene, 1, 'three plus')} />
        <ListRow x={rx} y={rowY(2)} start={wf(scene, 1, 'three plus')} color={VIO} tex={T`\{2,0,0\}`} tail={T`{} \to 3`} tailAt={wf(scene, 1, 'three plus') + 25} />
        <Win from={L(2)}>
          <Eq x={1380} y={460} tex={T`6 + 3 + 3`} tail={T`{} = 12`} tailAt={wf(scene, 2, 'twelve')} start={L(2)} size={84} />
          <Pillx x={1380} y={600} start={wf(scene, 2, 'twelve') + 6} color={VIO} size={64}>3s: 12 ways</Pillx>
        </Win>
      </Win>
    </>
  );
};

const Table: React.FC<{ scene: Scene }> = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [600, 1000, 1400];
  const rows: [number[], number, string, number][] = [[[3, 0, 1], 0, '2s', 0.1], [[0, 2, 2], 1, '3s', 0.22]];
  const reads = [T`2^3 = 8`, T`3^2 = 9`, T`2 \times 3^2 = 18`];
  return (
    <>
      {xs.map((x, i) => <Label key={i} x={x} y={170} start={L(1, 0.05)} size={64} weight={900}>{'abc'[i]}</Label>)}
      {rows.map(([v, g, name, t]) => (
        <div key={name}>
          <Label x={330} y={254 + g * 120} start={L(1, t)} size={64} color={colOf(g)} weight={900}>{name}</Label>
          {v.map((n, i) => (
            <Label key={i} x={xs[i]} y={250 + g * 120} start={L(1, t + 0.03 * i)} size={72} color={colOf(g)} weight={900}>
              <span style={{ display: 'inline-block', width: 110, height: 90, lineHeight: '90px', borderRadius: 18, background: '#fff', border: `5px solid ${colOf(g)}` }}>{n}</span>
            </Label>
          ))}
        </div>
      ))}
      {reads.map((r, i) => <Eq key={i} x={xs[i]} y={610} tex={r} start={wf(scene, 1, ['eight', 'nine', 'eighteen'][i])} size={64} />)}
    </>
  );
};
const SolAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Pillx x={640} y={300} start={0} color={GRN} size={80}>2s: 18</Pillx>
        <Eq x={960} y={300} tex={T`\times`} start={wf(scene, 0, 'multiply')} size={110} />
        <Pillx x={1280} y={300} start={0} color={VIO} size={80}>3s: 12</Pillx>
      </Win>
      <Win from={L(1)} to={L(2)}><Table scene={scene} /></Win>
      <Win from={L(2)}>
        <Eq x={720} y={345} tex={T`18 \times 12 =`} start={L(2, 0.1)} size={130} />
        <EmptySlot x={1340} y={345} w={480} h={170} start={L(2, 0.15)} />
        <Win from={L(3)}>
          <Eq x={1340} y={345} tex={T`216`} start={L(3, 0.05)} size={130} color={OK} />
          <Confetti x={1340} y={430} start={L(3, 0.05)} seed={11} />
          <ChoiceRow cx={960} y={560} size={64} start={L(3, 0.2)} good={2} goodAt={L(3, 0.3)} />
          <Tick x={960} y={700} start={L(3, 0.5)} size={60}>more than 200</Tick>
        </Win>
        <Chime at={lineEnd(scene, 3)} />
      </Win>
    </>
  );
};

// ---------- solution 2 ----------
/** The overlap of the two circles (R 175, centers 300 apart). */
const LENS = "path('M25 0 A175 175 0 0 1 25 180 A175 175 0 0 1 25 0')";
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const no0 = wf(scene, 8, 'eight have no zero');
  const ones = wf(scene, 8, 'all ones');
  const tip = wf(scene, 10, 'when there'); // the results stay up until here
  const CY = 535, R = 175, CL = 330, CR = 630;
  const lensOn = f >= L(4);
  return (
    <>
      <Label x={960} y={126} start={L(0, 0.2)} size={64} weight={900} w={1700}>All patterns − bad patterns</Label>
      <Win from={L(1)} to={tip}>
        <div style={{ position: 'absolute', left: 100, top: 210, width: 780, height: 590, boxSizing: 'border-box', border: '6px solid #b8bfd0', borderRadius: 28, background: '#fff' }} />
        <Win from={L(7)}>
          <Label x={175} y={228} start={L(7, 0.2)} size={56} color={VIO} weight={900}>3s</Label>
          <Eq x={490} y={225} tex={T`3 \times 3 \times 3`} tail={T`{} = 27`} tailAt={wf(scene, 7, 'twenty-seven')} start={wf(scene, 7, 'three cubed')} size={60} />
          <Label x={490} y={298} start={wf(scene, 7, 'three possible')} size={48} color={C.muted}>scores 0, 1, 2</Label>
          <Win from={L(8)}>
            <div style={{ position: 'absolute', left: CL - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: 'rgba(123,97,255,0.20)', border: `5px solid ${VIO}`, boxSizing: 'border-box' }} />
            <Label x={290} y={475} start={L(8) + 2} size={52} weight={900}>no 2</Label>
            <Eq x={290} y={545} tex={T`2^3 = 8`} start={L(8) + 2} size={52} />
            <Label x={290} y={722} start={L(8, 0.2)} size={48} color={VIO}>only 0, 1</Label>
            <div style={{ position: 'absolute', left: CR - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: 'rgba(12,194,129,0.20)', border: `5px solid ${GRN}`, boxSizing: 'border-box', opacity: ease(f, no0, 8) }} />
            <Label x={670} y={475} start={no0} size={52} weight={900}>no 0</Label>
            <Eq x={670} y={545} tex={T`2^3 = 8`} start={no0} size={52} />
            <Label x={670} y={722} start={no0 + 20} size={48} color={GRN}>only 1, 2</Label>
            {f >= ones && <div style={{ position: 'absolute', left: CR - R, top: CY - 90, width: 2 * R - (CR - CL), height: 180, overflow: 'hidden', opacity: ease(f, ones, 8), clipPath: LENS, background: `rgba(239,67,67,${0.35 + 0.15 * Math.sin((f - ones) / 4)})` }} />}
          </Win>
        </Win>
        <Win to={L(7)}>
          <Label x={175} y={228} start={L(1)} size={56} color={GRN} weight={900}>2s</Label>
        <Eq x={490} y={225} tex={T`4 \times 4 \times 4`} tail={T`{} = 64`} tailAt={wf(scene, 1, 'sixty-four')} start={wf(scene, 1, 'four times')} size={60} />
        <Label x={490} y={298} start={wf(scene, 1, 'four possible')} size={48} color={C.muted}>scores 0, 1, 2, 3</Label>
        <Win from={L(2)}>
          <div style={{ position: 'absolute', left: CL - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: 'rgba(12,194,129,0.20)', border: `5px solid ${GRN}`, boxSizing: 'border-box' }} />
          <Label x={290} y={475} start={wf(scene, 2, 'no three')} size={52} weight={900}>no 3</Label>
          <Eq x={290} y={545} tex={T`3^3`} tail={T`{} = 27`} tailAt={wf(scene, 2, 'twenty-seven')} start={wf(scene, 2, 'three cubed')} size={52} />
          <Label x={290} y={722} start={wf(scene, 2, 'zero')} size={48} color={GRN}>only 0, 1, 2</Label>
        </Win>
        <Win from={L(3)}>
          <div style={{ position: 'absolute', left: CR - R, top: CY - R, width: 2 * R, height: 2 * R, borderRadius: '50%', background: 'rgba(123,97,255,0.20)', border: `5px solid ${VIO}`, boxSizing: 'border-box' }} />
          <Label x={670} y={475} start={wf(scene, 3, 'no zero')} size={52} weight={900}>no 0</Label>
          <Eq x={670} y={545} tex={T`3^3 = 27`} start={wf(scene, 3, 'twenty-seven')} size={52} />
          <Label x={670} y={722} start={wf(scene, 3, 'one two')} size={48} color={VIO}>only 1, 2, 3</Label>
        </Win>
        {lensOn && (
          <div style={{ position: 'absolute', left: CR - R, top: CY - 90, width: 2 * R - (CR - CL), height: 180, overflow: 'hidden', opacity: ease(f, L(4), 8), clipPath: LENS, background: `rgba(239,67,67,${0.35 + 0.15 * Math.sin((f - L(4)) / 4)})` }} />
        )}
        </Win>
      </Win>
      <Win from={L(4)} to={L(6)}>
        <Pillx x={1400} y={330} start={wf(scene, 4, 'thrown out')} color={RED} size={60} pulse>thrown out twice!</Pillx>
        <Win from={L(5)}>
          <Label x={1400} y={450} start={L(5, 0.1)} size={52} weight={900} w={800}>the lens: only 1, 2</Label>
          <Eq x={1400} y={560} tex={T`2^3`} tail={T`{} = 8`} tailAt={wf(scene, 5, 'eight')} start={wf(scene, 5, 'two cubed')} size={90} />
          <Pillx x={1400} y={700} start={wf(scene, 5, 'add eight')} color={OK} size={64}>+ 8</Pillx>
        </Win>
      </Win>
      <Win from={L(7)} to={L(9)}>
        <Win from={L(8)}>
          <Label x={1400} y={450} start={ones} size={52} weight={900} w={800}>the lens: only (1, 1, 1)</Label>
          <Pillx x={1400} y={600} start={wf(scene, 8, 'add one')} color={OK} size={64}>+ 1</Pillx>
        </Win>
      </Win>
      <Win from={L(6)} to={tip}>
        <Eq x={1320} y={250} tex={T`64 - 27 - 27 + 8`} tail={T`{} = 18`} tailAt={wf(scene, 6, 'eighteen')} start={L(6)} size={64} color={GRN} />
        <Tick x={1800} y={260} start={wf(scene, 6, 'matches')} size={52} color={GRN}>{''}</Tick>
        <Win from={L(9)}>
          <Eq x={1320} y={370} tex={T`27 - 8 - 8 + 1`} tail={T`{} = 12`} tailAt={wf(scene, 9, 'twelve')} start={L(9)} size={64} color={VIO} />
          <Tick x={1800} y={380} start={wf(scene, 9, 'twelve') + 10} size={52} color={VIO}>{''}</Tick>
          <Eq x={1320} y={520} tex={T`18 \times 12 = 216`} start={wf(scene, 9, 'same answer')} size={80} color={OK} />
          <Tick x={1320} y={650} start={wf(scene, 9, 'same answer')} size={52}>same answer!</Tick>
        </Win>
      </Win>
      <Win from={tip}>
        <Card x={260} y={270} w={1400} h={200} start={tip} color={GRN} />
        <Label x={960} y={335} start={tip + 8} size={64} weight={900} w={1250}>Pick this when there are more numbers.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ from: number; to?: number; head: string; children: React.ReactNode }> = ({ from, to = INF, head, children }) => (
  <Win from={from} to={to}>
    <Card x={160} y={165} w={1600} h={640} start={from} color={RED} />
    <Pillx x={500} y={190} start={from + 4} color={RED} size={64}>{head}</Pillx>
    {children}
  </Win>
);
const TripleChips: React.FC<{ x: number; y: number; v: number[]; ring: number; start: number }> = ({ x, y, v, ring, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ opacity: ease(f, start, 8) }}>
      {v.map((n, i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i - 1) * 130 - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: i === ring ? `8px solid ${RED}` : 'none', outline: i === ring ? `4px solid #fff` : 'none' }}>{n}</div>
      ))}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard from={0} to={L(2)} head="Choice E · 703">
        <Label x={960} y={340} start={wf(scene, 0, 'forgets')} size={64} color={RED} weight={900} w={1400}>forgets gcd = 1: nobody has to score 0</Label>
        <Win from={L(1)}>
          {[T`64 - 27 = 37`, T`27 - 8 = 19`].map((t, i) => <Eq key={i} x={[640, 1280][i]} y={460} tex={t} start={wf(scene, 1, ['thirty-seven', 'nineteen'][i])} size={64} />)}
          <Eq x={960} y={620} tex={T`37 \times 19 = 703`} start={wf(scene, 1, 'which')} size={100} />
        </Win>
      </TrapCard>
      <TrapCard from={L(2)} to={L(3)} head="Choice A · 110">
        {[T`64 - 27 - 27 = 10`, T`27 - 8 - 8 = 11`].map((t, i) => <Eq key={i} x={[640, 1280][i]} y={330} tex={t} start={L(2, 0.1 + 0.12 * i)} size={56} />)}
        <Label x={640} y={430} start={L(2, 0.5)} size={52} color={RED} weight={900}>no + 8</Label>
        <Label x={1280} y={430} start={L(2, 0.6)} size={52} color={RED} weight={900}>no + 1</Label>
        <Eq x={960} y={580} tex={T`10 \times 11 = 110`} start={L(2, 0.7)} size={100} />
      </TrapCard>
      <TrapCard from={L(3)} to={L(5)} head="Choice B · 162">
        <Eq x={960} y={300} tex={T`\{2,1,0\} \to 6`} start={L(3, 0.2)} size={72} color={VIO} />
        <Eq x={960} y={400} tex={T`\{2,2,0\} \to 3`} start={L(3, 0.4)} size={72} color={VIO} />
        <Eq x={960} y={500} tex={T`\{2,0,0\} \to 3`} start={L(3, 0.6)} size={72} color={RED} />
        <Win from={wf(scene, 3, 'missed')}>
          <div style={{ position: 'absolute', left: 690, top: 511, width: 540, height: 98, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: 24 }} />
          <Label x={1370} y={522} start={wf(scene, 3, 'missed')} size={56} color={RED} weight={900}>missed!</Label>
        </Win>
        <Win from={L(4)}>
          <Eq x={600} y={660} tex={T`6 + 3 = 9`} start={wf(scene, 4, 'nine ways')} size={72} />
          <Eq x={1300} y={660} tex={T`18 \times 9 = 162`} start={L(4, 0.5)} size={72} />
        </Win>
      </TrapCard>
      <TrapCard from={L(5)} head="Choice D · 288">
        {[['3: 3 spots', 480, 'place a three'], ['0: 2 spots', 960, 'a zero'], ['last: 4 scores', 1440, 'any score']].map(([t, x, w]) => <Pillx key={t} x={x as number} y={335} start={wf(scene, 5, w as string)} color={RED} soft size={52}>{t}</Pillx>)}
        <Win from={L(6)}>
          <Eq x={600} y={460} tex={T`3 \times 2 \times 4 = 24`} start={L(6, 0.1)} size={64} />
          <Eq x={1340} y={460} tex={T`24 \times 12 = 288`} start={L(6, 0.3)} size={64} />
          <TripleChips x={600} y={610} v={[3, 3, 0]} ring={0} start={L(6, 0.4)} />
          <TripleChips x={1340} y={610} v={[3, 3, 0]} ring={1} start={L(6, 0.55)} />
          <Label x={960} y={715} start={L(6, 0.7)} size={52} color={RED} weight={900} w={1400}>same pattern, counted twice</Label>
        </Win>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; mk?: number }> = ({ w, sz, mk = INF }) => (
  <QCard x={60} y={170} w={w} sz={sz}>
    How many ordered triples <Tex tex="(a, b, c)" size={sz} /> of positive integers have <Tex tex={T`\operatorname{lcm}(a,b,c)=72`} size={sz} /> and <Mark on={mk}><Tex tex={T`\gcd(a,b,c)=2`} size={sz} /></Mark>?
  </QCard>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1800} sz={58} mk={at(scene, 0, 0.5)} />
    <Pillx x={960} y={520} start={at(scene, 0, 0.7)} color={RED} size={72} pulse>{'gcd ≠ 1 this time'}</Pillx>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L1 = L(1), L2 = L(2), L3 = L(3);
  const rx = 1010;
  return (
    <>
      <Eq x={960} y={100} tex={T`72 = 2^3 \times 3^2`} start={L(0, 0.15)} size={68} />
      <Eq x={960} y={195} tex={T`2 = 2^1 \times 3^0`} start={wf(scene, 0, 'one two')} size={68} />
      <Win from={0} to={L1}>
        <Tower geo={MAIN} n={3} g={0} start={L(0, 0.3)} topAt={wf(scene, 0, 'to three')} botAt={wf(scene, 0, 'one to three')} bot={1} greyBelow={1} tags={['TOP (LCM)', 'BOTTOM (GCD)']} />
        <Cross x={MAIN.xs[1]} y={ly(MAIN, 0) + 2} start={wf(scene, 0, 'not from zero')} size={80} />
        <Chip geo={MAIN} col={0} g={0} appear={wf(scene, 0, 'to three')} path={[[0, 3]]} />
        <Chip geo={MAIN} col={1} g={0} appear={wf(scene, 0, 'one to three')} path={[[0, 1]]} />
      </Win>
      <Win from={L1} to={L2}>
        <Tower geo={SIDE} n={3} g={0} start={L1} topAt={L1 + 4} botAt={L1 + 4} bot={1} greyBelow={1} />
        <Chip geo={SIDE} col={0} g={0} appear={L1 + 6} path={[[0, 3]]} />
        <Chip geo={SIDE} col={1} g={0} appear={L1 + 8} path={[[0, 1]]} />
        <Chip geo={SIDE} col={2} g={0} appear={L1 + 10} path={[[0, 3.9], [wf(scene, 1, 'two'), 2], [wf(scene, 1, 'three plus') - 10, 3], [wf(scene, 1, 'three twelve') - 10, 1]]} qUntil={wf(scene, 1, 'two') + 6} />
        <ListRow x={rx} y={290} start={wf(scene, 1, 'two')} color={GRN} tex={T`\{3,2,1\}`} tail={T`{} \to 6`} tailAt={wf(scene, 1, 'six')} />
        <ListRow x={rx} y={378} start={wf(scene, 1, 'three plus') - 10} color={GRN} tex={T`\{3,3,1\}`} tail={T`{} \to 3`} tailAt={wf(scene, 1, 'three plus')} />
        <ListRow x={rx} y={466} start={wf(scene, 1, 'three twelve') - 10} color={GRN} tex={T`\{3,1,1\}`} tail={T`{} \to 3`} tailAt={wf(scene, 1, 'three twelve')} />
        <Win from={wf(scene, 1, 'three twelve')}>
          <Eq x={1380} y={560} tex={T`6 + 3 + 3`} tail={T`{} = 12`} tailAt={wf(scene, 1, 'twelve')} start={wf(scene, 1, 'three twelve')} size={84} />
          <Pillx x={1380} y={690} start={wf(scene, 1, 'twelve') + 6} color={GRN} size={64}>2s: 12 ways</Pillx>
        </Win>
      </Win>
      <Win from={L2} to={L3}>
        <Tower geo={SIDE} n={2} g={1} start={L2} topAt={L2 + 6} botAt={L2 + 6} />
        <Chip geo={SIDE} col={0} g={1} appear={L2 + 8} path={[[0, 2]]} />
        <Chip geo={SIDE} col={1} g={1} appear={L2 + 10} path={[[0, 0]]} />
        <Chip geo={SIDE} col={2} g={1} appear={L2 + 12} path={[[0, 2.9], [wf(scene, 2, 'from zero'), 1]]} qUntil={wf(scene, 2, 'from zero') + 6} />
        <Pillx x={1380} y={400} start={L2} color={GRN} size={64}>2s: 12 ways</Pillx>
        <Pillx x={1380} y={540} start={wf(scene, 2, 'twelve ways')} color={VIO} size={64}>3s: 12 ways</Pillx>
      </Win>
      <Win from={L3}>
        <Pillx x={640} y={320} start={L3} color={GRN} size={64}>2s: 12 ways</Pillx>
        <Pillx x={1280} y={320} start={L3} color={VIO} size={64}>3s: 12 ways</Pillx>
        <Eq x={720} y={530} tex={T`12 \times 12 =`} start={L3 + 2} size={130} />
        <EmptySlot x={1340} y={530} w={480} h={170} start={L3 + 4} />
        <Win from={L(4)}>
          <Eq x={1340} y={530} tex={T`144`} start={L(4)} size={130} color={OK} />
          <Confetti x={1340} y={615} start={L(4)} seed={9} />
        </Win>
        <Chime at={lineEnd(scene, 4)} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Tower geo={MAIN} n={3} g={0} start={4} topAt={L(0, 0.4)} botAt={L(0, 0.55)} tags={['TOP = LCM', 'BOTTOM = GCD']} />
        <Chip geo={MAIN} col={0} g={0} appear={L(0, 0.2)} path={[[0, 3]]} ring={L(1, 0.2)} />
        <Chip geo={MAIN} col={1} g={0} appear={L(0, 0.3)} path={[[0, 1]]} />
        <Chip geo={MAIN} col={2} g={0} appear={L(0, 0.4)} path={[[0, 0]]} ring={L(1, 0.4)} />
        <Win from={L(1)}>
          <Label x={960} y={150} start={L(1, 0.5)} size={60} weight={900} w={1700}>count each prime, then multiply</Label>
        </Win>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-twos': SolTwos,
  'sol1-rest': SolRest,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const bx = [110, 330, 550];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span key="u" style={{ color: VIO }}>200?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <div style={{ position: 'absolute', left: 330, top: 10, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontWeight: 900 }}>
          <Tex tex={T`\operatorname{lcm} = 72`} size={96} />
        </div>
        {bx.map((x, i) => (
          <div key={i} style={{ position: 'absolute', left: x - 92, top: 170, width: 184, height: 240, boxSizing: 'border-box', border: '6px solid #b8bfd0', borderRadius: 24, background: '#fff', textAlign: 'center' }}>
            <div style={{ fontSize: 56, fontWeight: 900, marginTop: 8 }}>{'abc'[i]}</div>
            <div style={{ fontSize: 110, fontWeight: 900, color: '#c9cfdd', lineHeight: 1 }}>?</div>
          </div>
        ))}
        <div style={{ position: 'absolute', left: 330, top: 450, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontWeight: 900 }}>
          <Tex tex={T`\gcd = 1`} size={96} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
