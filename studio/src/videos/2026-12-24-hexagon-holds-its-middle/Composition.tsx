import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hexagon-holds-its-middle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const AMB = '#d98300';
const INK = C.ink;
const GREY = '#9aa3b5';
const CEN = '#ff5a1f'; // the center dot

// ---------- word cues ----------
const toks = (t: string) => t.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (words.json); `skip` = which word of it, `nth` = which occurrence. Throws if missing. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => toks(w).map((p): [string, number] => [p, f]));
  const ph = toks(phrase);
  let seen = 0;
  for (let k = 0; k + ph.length <= ws.length; k++) {
    if (ph.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** The value of the last step that has started: a hard cut from one to the next, never an empty frame between. */
const step = <V,>(f: number, steps: [number, V][]): V => {
  let v = steps[0][1];
  for (const [s, x] of steps) if (f >= s) v = x;
  return v;
};

// ---------- regular polygon ----------
type Pt = [number, number];
const A0: Record<number, number> = { 6: 0, 7: 90, 8: 22.5 };
const dir = (n: number, i: number): Pt => { const a = ((A0[n] + (360 * i) / n) * Math.PI) / 180; return [Math.cos(a), -Math.sin(a)]; };
/** A point `k` steps round the outline from corner 0 (whole k = a corner, in between = on that side). */
const along = (n: number, k: number): Pt => { const i = Math.floor(k), t = k - i, p = dir(n, i), q = dir(n, i + 1); return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };

type Path = { from: number; steps: number; color: string; dash?: boolean };
type Lab = [number, string, string]; // steps from corner 0, text, color
const Fig: React.FC<{
  n?: number; cx: number; cy: number; r: number; tri?: number[] | null; triCol?: string; lit?: number[]; litCol?: string; glow?: number | null;
  lines?: [number, number, string, number?][]; paths?: Path[]; labs?: Lab[]; ticks?: boolean; pulse?: number; walker?: number; q?: number[]; ghost?: number[] | null; center?: boolean;
}> = ({ n = 6, cx, cy, r, tri, triCol = VIO, lit = [], litCol = VIO, glow = null, lines = [], paths = [], labs = [], ticks, pulse = INF, walker, q = [], ghost, center = true }) => {
  const f = useCurrentFrame();
  const k = Math.min(1, r / 200);
  const X = (p: Pt, m = 1): Pt => [cx + r * m * p[0], cy + r * m * p[1]];
  const pts = (ix: number[]) => ix.map((i) => X(dir(n, i)).join(',')).join(' ');
  const on = new Set([...lit, ...(tri ?? [])].map((i) => i % n));
  const pv = (f - pulse) / 40;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <polygon points={pts(Array.from({ length: n }, (_, i) => i))} fill="#fff" stroke={INK} strokeWidth={Math.max(4, 6 * k)} strokeLinejoin="round" />
      {ghost && <polygon points={pts(ghost)} fill="none" stroke={GREY} strokeWidth={6 * k} strokeDasharray="14 12" strokeLinejoin="round" />}
      {tri && <polygon points={pts(tri)} fill={triCol} fillOpacity={0.24} stroke={triCol} strokeWidth={Math.max(5, 9 * k)} strokeLinejoin="round" />}
      {paths.filter((p) => p.steps > 0).map((p, j) => {
        const ks = [p.from]; for (let m = Math.floor(p.from) + 1; m < p.from + p.steps; m++) ks.push(m); ks.push(p.from + p.steps);
        return <polyline key={j} points={ks.map((m) => X(along(n, m)).join(',')).join(' ')} fill="none" stroke={p.color} strokeWidth={14 * k} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={p.dash ? '6 22' : undefined} />;
      })}
      {lines.map(([a, b, col, prog = 1], j) => { const p = X(dir(n, a)), e = X(dir(n, b)); return prog > 0 && <line key={j} x1={p[0]} y1={p[1]} x2={p[0] + (e[0] - p[0]) * prog} y2={p[1] + (e[1] - p[1]) * prog} stroke={col} strokeWidth={13 * k} strokeLinecap="round" />; })}
      {ticks && tri && tri.map((a, j) => {
        const p = X(dir(n, a)), e = X(dir(n, tri[(j + 1) % 3])), l = Math.hypot(e[0] - p[0], e[1] - p[1]), ux = (e[1] - p[1]) / l, uy = -(e[0] - p[0]) / l, mx = (p[0] + e[0]) / 2, my = (p[1] + e[1]) / 2;
        return <line key={j} x1={mx - ux * 22} y1={my - uy * 22} x2={mx + ux * 22} y2={my + uy * 22} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
      })}
      {Array.from({ length: n }, (_, i) => {
        const p = X(dir(n, i)), g = glow === i, h = on.has(i);
        return <circle key={i} cx={p[0]} cy={p[1]} r={(g ? 25 : h ? 19 : 12) * Math.max(0.55, k)} fill={g ? C.amber : h ? litCol : GREY} stroke="#fff" strokeWidth={4 * k} />;
      })}
      {walker !== undefined && <circle cx={X(along(n, walker))[0]} cy={X(along(n, walker))[1]} r={26} fill={C.amber} stroke={INK} strokeWidth={5} />}
      {center && <circle cx={cx} cy={cy} r={16 * Math.max(0.6, k)} fill={CEN} stroke="#fff" strokeWidth={4 * k} />}
      {pv >= 0 && pv < 1 && <circle cx={cx} cy={cy} r={18 + 50 * pv} fill="none" stroke={CEN} strokeWidth={8} opacity={1 - pv} />}
      {labs.map(([s, t, col], j) => { const a = ((A0[n] + (360 * s) / n) * Math.PI) / 180; return <text key={j} x={cx + (r + 50) * Math.cos(a)} y={cy - (r + 50) * Math.sin(a)} fontSize={58} fontWeight={900} fill={col} textAnchor="middle" dominantBaseline="central">{t}</text>; })}
      {q.map((i) => <text key={i} x={X(dir(n, i), 1.24)[0]} y={X(dir(n, i), 1.24)[1] + 4} fontSize={88} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>)}
    </svg>
  );
};

// ---------- text blocks ----------
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -99, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a - 1, 8) * (1 - ease(f, b - 7, 7)) }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; w?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a = -99, b = INF, size = 52, color = INK, w, center, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, a, 10)) * 12}px)`, opacity: ease(f, a - 1, 8) * (1 - ease(f, b - 7, 7)), fontSize: size, fontWeight: 800, lineHeight: 1.2, color }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, a = -99, b = INF, color, soft, size = 52, center, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, a - 1)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: 1 - ease(f, b - 7, 7), whiteSpace: 'nowrap', lineHeight: 1.2,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
/** KaTeX parts on one baseline; each part shows when it is spoken and its space is kept from the start. */
const Eq: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; b?: number; center?: boolean }> = ({ x, y, parts, size = 68, b = INF, center }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= b) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: 1 - ease(f, b - 7, 7) }}>
      {parts.map(([t, s, col], i) => <span key={i} style={{ opacity: ease(f, s - 1, 7), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)`, fontWeight: 800 }}><Tex tex={t} size={size} color={col ?? INK} /></span>)}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; color?: string }> = ({ x, y, w, h, color = C.line }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
);
const Chime: React.FC<{ s: Scene; i: number }> = ({ s, i }) => (
  <Sequence from={s.lines[i].from + s.lines[i].frames - 4} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** The answer's place: a dashed empty box that turns into the green answer. */
const Slot: React.FC<{ x: number; y: number; a: number; done: number; tex: string }> = ({ x, y, a, done, tex }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  const d = f >= done;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 190, boxSizing: 'border-box', borderRadius: 30, border: `6px ${d ? 'solid' : 'dashed'} ${d ? OK : GREY}`, background: d ? OK : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, a, 8), transform: `scale(${d ? 0.8 + 0.2 * pop(f, done) : 1})` }}>
      {d && <Tex tex={tex} size={62} color="#fff" />}
    </div>
  );
};

// ---------- question and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number }> = ({ x, y, w, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, -4, 8) }}>
      <span style={{ background: f >= m1 && f < m2 ? C.violetSoft : undefined }}>Three of the six corners</span> of a regular hexagon are chosen at random and joined to form a triangle. What is the probability that the center of the hexagon is{' '}
      <span style={{ background: f >= m2 && m2 < INF ? C.primarySoft : undefined }}>strictly inside</span> the triangle (not on its edge)?
    </div>
  );
};
const FR = [[1, 20], [1, 10], [1, 5], [1, 2], [7, 10]].map(([a, b]) => T`\dfrac{${a}}{${b}}`);
const ChoiceRow: React.FC<{ x: number; y: number; w: number; gap: number; h?: number; pulses?: number[]; hot?: number; greenAt?: number }> = ({ x, y, w, gap, h = 148, pulses = [], hot = -1, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {FR.map((t, i) => {
        const d = (f - (pulses[i] ?? INF)) / 26;
        const p = d > 0 && d < 1 ? Math.sin(Math.PI * d) : 0;
        const g = i === 1 && f >= greenAt, h1 = hot === i;
        const col = g ? OK : h1 ? RED : p > 0.01 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + gap), top: y, width: w, height: h, boxSizing: 'border-box', background: g ? OK : h1 ? '#fdecec' : '#fff', border: `5px solid ${col}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.08 * p})` }}>
            <span style={{ fontSize: 50, fontWeight: 900, color: g ? '#fff' : h1 ? RED : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={48} color={g ? '#fff' : INK} />
            {g && <span style={{ position: 'absolute', right: -14, top: -34, width: 64, height: 64, borderRadius: '50%', background: '#fff', border: `5px solid ${OK}`, color: OK, fontSize: 48, lineHeight: '64px', textAlign: 'center', fontWeight: 900, transform: `scale(${pop(f, greenAt)})` }}>✓</span>}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'three corners');
  const lit = [0, 1, 3].filter((_, i) => f >= a + i * 8);
  return (
    <>
      <Fig cx={960} cy={480} r={350} lit={lit} pulse={wf(scene, 0, 'catch the center', 2)} />
      <Chip x={330} y={440} center color={OK} soft size={64} a={wf(scene, 0, 'does it')}>caught?</Chip>
      <Chip x={1590} y={440} center color={RED} soft size={64} a={wf(scene, 0, 'catch')}>missed?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 1, 'the six', 1), ch = wf(scene, 1, 'chosen');
  const lit = f < ch ? (f >= six && f < six + 34 ? [0, 1, 2, 3, 4, 5] : []) : [0, 1, 3].filter((_, i) => f >= ch + i * 6);
  const j = wf(scene, 2, 'joined'), t = ease(f, j, 24);
  const P: Pt[] = [[590, 490], [740, 490], [640, 350]];
  const off: Pt[] = [[0, 40], [36, -26], [-36, -26]];
  return (
    <>
      <Fig cx={300} cy={350} r={230} lit={lit} pulse={wf(scene, 3, 'center')} />
      {f >= j - 10 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, j - 10, 8) }} width={1920} height={1080}>
          <polygon points={P.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.2 * ease(f, j + 24, 8)} />
          {P.map((p, i) => { const e = P[(i + 1) % 3], o = off[i].map((v) => v * (1 - t)); return <line key={i} x1={p[0] + o[0]} y1={p[1] + o[1]} x2={e[0] + o[0]} y2={e[1] + o[1]} stroke={VIO} strokeWidth={10} strokeLinecap="round" />; })}
        </svg>
      )}
      <Chip x={300} y={572} center color={CEN} size={50} a={wf(scene, 3, 'strictly')}>strictly inside</Chip>
      <QCard x={800} y={130} w={1060} m1={wf(scene, 1, 'three')} m2={wf(scene, 3, 'strictly')} />
      <ChoiceRow x={100} y={675} w={320} gap={30} pulses={[wf(scene, 4, 'one over twenty'), wf(scene, 4, 'one over ten'), wf(scene, 4, 'one over five'), wf(scene, 4, 'one over two'), wf(scene, 4, 'seven')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'triangle goes'), b = wf(scene, 1, 'side');
  const tri = (cx: number) => `${cx - 105},828 ${cx + 105},828 ${cx},662`;
  return (
    <>
      <QCard x={60} y={125} w={1240} />
      <Fig cx={1600} cy={305} r={200} />
      <ChoiceRow x={100} y={497} w={320} gap={30} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={ease(f, a, 8)}>
          <polygon points={tri(320)} fill={OK} fillOpacity={0.2} stroke={OK} strokeWidth={9} strokeLinejoin="round" />
          <circle cx={320} cy={770} r={14} fill={CEN} stroke="#fff" strokeWidth={4} />
        </g>
        <g opacity={ease(f, b, 8)}>
          <polygon points={tri(1140)} fill={GREY} fillOpacity={0.2} stroke={GREY} strokeWidth={9} strokeLinejoin="round" />
          <line x1={1035} y1={828} x2={1140} y2={662} stroke={RED} strokeWidth={11} strokeLinecap="round" />
          <circle cx={1087} cy={745} r={14} fill={CEN} stroke="#fff" strokeWidth={4} />
        </g>
      </svg>
      <Tx x={470} y={718} a={wf(scene, 0, 'all the way')} color="#128a3f">all the way around ✓</Tx>
      <Tx x={1290} y={718} a={wf(scene, 1, 'that')} color={RED}>on a side: no ✗</Tx>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig cx={245} cy={370} r={185} />
    <QCard x={460} y={130} w={880} />
    <ChoiceRow x={60} y={665} w={240} gap={20} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: how many triangles ----------
const PCOL = [VIO, BLU, C.amber];
const ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = [wf(scene, 1, 'six choices'), wf(scene, 1, 'five'), wf(scene, 1, 'four')];
  const sh = wf(scene, 2, 'shows');
  const m = wf(scene, 1, 'multiplied');
  const cs = [0, 1, 3];
  return (
    <>
      <Fig cx={440} cy={470} r={300} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {cs.map((c, i) => { const p = dir(6, c); return <circle key={i} cx={440 + 300 * p[0]} cy={470 + 300 * p[1]} r={30 * Math.min(1.1, pop(f, s[i]))} fill={PCOL[i]} stroke="#fff" strokeWidth={5} />; })}
      </svg>
      <Chip x={1360} y={130} center color={VIO} soft a={wf(scene, 0, 'first')}>How many triangles?</Chip>
      {[6, 5, 4].map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: 1085 + i * 190, top: 235, width: 170, height: 140, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `6px solid ${PCOL[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: INK, opacity: ease(f, wf(scene, 1, 'in order'), 8) }}>
          <span style={{ opacity: ease(f, s[i], 6) }}>{v}</span>
        </div>
      ))}
      <Eq x={1360} y={400} center parts={[[T`6 \times 5 \times 4 =`, m], ['120', wf(scene, 1, 'one hundred')]]} size={72} />
      {ORD.map((o, k) => (
        <div key={k} style={{ position: 'absolute', left: 1010 + (k % 3) * 250, top: 515 + Math.floor(k / 3) * 88, width: 200, height: 72, boxSizing: 'border-box', borderRadius: 40, background: '#fff', border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'space-evenly', opacity: ease(f, sh + k * 6, 6) }}>
          {o.map((c) => <div key={c} style={{ width: 40, height: 40, borderRadius: '50%', background: PCOL[c] }} />)}
        </div>
      ))}
      <Eq x={1360} y={715} center parts={[['120', wf(scene, 2, 'one hundred')], [T`\div\,6`, wf(scene, 2, 'over six', 1)], [T`=`, wf(scene, 2, 'is twenty')], [T`20\text{ triangles}`, wf(scene, 2, 'is twenty', 1), VIO]]} size={72} />
    </>
  );
};

// ---------- solution 1: the three bins ----------
const Bin: React.FC<{ y: number; label: string; color: string; icons: [number[], number][]; count: string; countAt: number; hot?: boolean; a: number }> = ({ y, label, color, icons, count, countAt, hot, a }) => {
  const f = useCurrentFrame();
  if (f < a) return null;
  return (
    <div style={{ opacity: ease(f, a - 1, 8) }}>
      <Card x={860} y={y} w={1000} h={142} color={hot ? color : C.line} />
      <Tx x={900} y={y + 38} size={56} color={color}>{label}</Tx>
      {icons.map(([t, s], i) => f >= s && <div key={i} style={{ opacity: ease(f, s, 8) }}><Fig cx={1330 + i * 160} cy={y + 71} r={58} tri={t} triCol={color} litCol={color} /></div>)}
      {f >= countAt && <div style={{ position: 'absolute', left: 1650, top: y + 18, width: 180, textAlign: 'center', fontSize: 86, lineHeight: '106px', fontWeight: 900, color, transform: `scale(${0.7 + 0.3 * Math.min(1.1, pop(f, countAt))})` }}>{count}</div>}
    </div>
  );
};
const MID3 = (m: number) => [(m + 5) % 6, m % 6, (m + 1) % 6];
const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const opp = w(0, 'two opposite', 1), fan = w(2, 'other'), two = w(2, 'no triangle');
  const row = w(3, 'three corners'), turn = w(4, 'one for'), t1 = w(5, 'two triangles'), t2 = w(5, 'skip'), these = w(6, 'these');
  type St = { tri?: number[]; lit?: number[]; lines?: [number, number, string, number?][]; col?: string; glow?: number };
  const D = (a: number, prog = 1): [number, number, string, number] => [a, a + 3, BLU, prog];
  const st = step<St>(f, [
    [0, {}],
    [opp, { lit: f >= opp + 10 ? [0, 3] : [0] }],
    [L[1], { lit: [0, 3], lines: [D(0, ease(f, w(1, 'line'), 30))] }],
    [w(1, 'so'), { tri: [0, 3, 1], lines: [D(0)] }],
    [L[2], { lit: [0, 3], lines: [D(0)] }],
    [L[2] + 19, { lit: [1, 4], lines: [D(1)] }],
    [L[2] + 38, { lit: [2, 5], lines: [D(2)] }],
    ...[1, 2, 4, 5].map((k, i): [number, St] => [fan + i * 19, { tri: [0, 3, k], lines: [D(0)], glow: k }]),
    [two, { lit: [0, 1, 3, 4], lines: [D(0), D(1, ease(f, two, 16))] }],
    [L[3], {}],
    [row, { lit: [1, 2, 3].filter((_, i) => f >= row + i * 12) }],
    [w(3, 'row'), { tri: [1, 2, 3] }],
    [w(3, 'longest'), { tri: [1, 2, 3], lines: [[1, 3, RED, ease(f, w(3, 'longest'), 14)]] }],
    ...[3, 4, 5, 0, 1].map((m, i): [number, St] => [turn + i * 18, { tri: MID3(m), glow: m, lines: [[(m + 5) % 6, (m + 1) % 6, RED]] }]),
    [t1, { tri: [0, 2, 4] }],
    [t2, { tri: [1, 3, 5] }],
    [these, { tri: [0, 2, 4] }],
  ]);
  const kind = f < L[3] ? BLU : f < t1 ? RED : OK;
  const past = w(4, 'past'), arrow = ease(f, past, 14) * (f < turn ? 1 : 0);
  const pulse = step(f, [[0, w(1, 'the center')], [L[4] - 1, w(4, 'the center')], [L[6], w(6, 'center sits')]]);
  const L8 = L[8];
  return (
    <>
      <Confetti x={1545} y={690} start={L8} seed={6} />
      <Fig cx={430} cy={440} r={300} tri={st.tri} triCol={kind} lit={st.lit} litCol={kind} lines={st.lines} glow={st.glow ?? null} ticks={f >= w(6, 'sides')} pulse={pulse} />
      {arrow > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={arrow}>
          {(() => { const p = dir(6, 2); const ax = 430 + 150 * p[0], ay = 440 + 150 * p[1], k = 1 - 0.76 * arrow; const ex = 430 + 150 * p[0] * k, ey = 440 + 150 * p[1] * k; const h = (a: number): Pt => [ex + 34 * Math.cos(a), ey + 34 * Math.sin(a)]; const base = Math.atan2(p[1], p[0]); const [h1, h2] = [h(base + 0.5), h(base - 0.5)]; return <path d={`M${ax},${ay} L${ex},${ey} M${h1[0]},${h1[1]} L${ex},${ey} L${h2[0]},${h2[1]}`} stroke={CEN} strokeWidth={9} fill="none" strokeLinecap="round" />; })()}
        </svg>
      )}
      <Tx x={430} y={745} center color={BLU} a={fan} b={two}>each pair: 4 triangles</Tx>
      <Tx x={430} y={745} center color={RED} a={w(2, 'two such')} b={L[3]}>2 pairs need 4 corners ✗</Tx>
      {f < L8 && <>
        <Bin a={w(0, 'sort')} y={130} label="on a side" color={BLU} icons={[[[0, 3, 1], w(1, 'on a side')]]} count="12" countAt={w(2, 'twelve')} hot={f >= w(0, 'first') && f < L[3]} />
        <Bin a={w(0, 'sort') + 4} y={286} label="outside" color={RED} icons={[[[1, 2, 3], w(4, 'outside')]]} count="6" countAt={w(4, 'six')} hot={f >= w(3, 'second') && f < L[5]} />
        <Bin a={w(0, 'sort') + 8} y={442} label="inside" color="#128a3f" icons={[[[0, 2, 4], w(6, 'sits')], [[1, 3, 5], w(6, 'middle')]]} count="2" countAt={w(6, 'these two', 1)} hot={f >= t1} />
      </>}
      <Eq x={1360} y={650} center b={L[3] + 10} parts={[[T`3\text{ pairs}`, w(2, 'three')], [T`\times\,4\text{ corners}`, w(2, 'times four')], ['=', w(2, 'twelve')], ['12', w(2, 'twelve'), BLU]]} size={72} />
      <Eq x={1360} y={615} center b={L[7]} parts={[['12', w(5, 'twelve')], [T`+\,6`, w(5, 'plus six')], ['=', w(5, 'is eighteen')], ['18', w(5, 'eighteen')]]} size={76} />
      <Eq x={1360} y={720} center b={L[7]} parts={[[T`20 - 18 =`, w(5, 'so just')], ['2', w(5, 'two triangles'), '#128a3f']]} size={76} />
      <Eq x={900} y={628} parts={[[T`\dfrac{2}{20}`, w(7, 'twenty')], ['=', w(7, 'divide')], [T`\dfrac{2 \div 2}{20 \div 2}`, w(7, 'both by')], ['=', w(7, 'probability')]]} size={64} />
      <Slot x={1450} y={615} a={w(7, 'probability')} done={L8} tex={T`\dfrac{1}{10}`} />
      {f >= L8 && <>
        <Tx x={1360} y={190} center size={56}>chance the center is inside:</Tx>
        <ChoiceRow x={868} y={320} w={184} gap={16} greenAt={w(9, 'choice b', 1)} />
      </>}
      <Chime s={scene} i={8} />
    </>
  );
};

// ---------- solution 2: steps round the hexagon ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const go = w(0, 'go around'), k = Math.min(6, Math.max(0, (f - go) / 16));
  const seg = (from: number, steps: number, color: string): Path => ({ from, steps: Math.min(steps, Math.max(0, k - from)), color });
  const p3 = [w(4, 'two plus'), w(4, 'two plus', 0, 1), w(4, 'plus two', 1, 1)];
  type St = Partial<React.ComponentProps<typeof Fig>>;
  const lap: St = {
    lit: [0, 1, 3], litCol: INK, walker: f >= go - 12 && f < L[1] ? k : undefined, paths: [seg(0, 1, VIO), seg(1, 2, AMB), seg(3, 3, BLU)],
    labs: ([[0.5, '1', VIO], [2, '2', AMB], [4.5, '3', BLU]] as Lab[]).filter((_, i) => k >= [1, 3, 6][i]),
  };
  const st = step<St>(f, [
    [0, lap],
    [L[2], { lit: [0, 1, 3], litCol: INK, paths: [{ from: 3, steps: 3, color: BLU }], labs: [[4.5, '3', BLU]] }],
    [w(2, 'opposite'), { lit: [0, 1, 3], litCol: INK, paths: [{ from: 3, steps: 3, color: BLU }], labs: [[4.5, '3', BLU]], lines: [[0, 3, BLU, ease(f, w(2, 'opposite'), 16)]] }],
    [w(2, 'so the'), { tri: [0, 1, 3], triCol: BLU, litCol: BLU, paths: [{ from: 3, steps: 3, color: BLU }], labs: [[4.5, '3', BLU]], lines: [[0, 3, BLU]], pulse: w(2, 'the center') }],
    [L[3], { lit: [1, 2, 3], litCol: RED, paths: [{ from: 3, steps: 4 * ease(f, L[3], 24), color: RED }], labs: [[5, '> 3', RED]] }],
    [w(3, 'bunched'), { tri: [1, 2, 3], triCol: RED, litCol: RED, paths: [{ from: 3, steps: 4, color: RED }], labs: [[5, '> 3', RED]], pulse: w(3, 'the center') }],
    [L[4], { lit: [0], litCol: INK }],
    [w(4, 'one or'), { lit: [0, 1], litCol: INK, paths: [{ from: 0, steps: 1, color: VIO }], labs: [[0.5, '1', VIO]] }],
    [w(4, 'or two', 1), { lit: [0, 2], litCol: INK, paths: [{ from: 0, steps: 2, color: VIO }], labs: [[1, '2', VIO]] }],
    [p3[0], { lit: [0, 2, 4].filter((_, i) => i === 0 || f >= p3[i - 1]), litCol: OK, paths: [0, 1, 2].filter((i) => f >= p3[i]).map((i) => ({ from: 2 * i, steps: 2, color: [VIO, AMB, BLU][i] })), labs: ([[1, '2', VIO], [3, '2', AMB], [5, '2', BLU]] as Lab[]).filter((_, i) => f >= p3[i]) }],
    [L[5], { tri: [0, 2, 4], triCol: OK, litCol: OK, labs: [[1, '2', INK], [3, '2', INK], [5, '2', INK]] }],
    [w(5, 'two triangles'), { tri: [1, 3, 5], triCol: OK, litCol: OK, labs: [[2, '2', INK], [4, '2', INK], [6, '2', INK]] }],
    [w(6, 'shape'), { n: 8 }],
  ]);
  return (
    <>
      <Fig cx={450} cy={460} r={260} {...st} />
      <Chip x={880} y={150} color={VIO} soft b={w(1, 'three gaps')}>count the steps</Chip>
      <div style={{ opacity: 1 - ease(f, w(6, 'when the') - 10, 10) }}>
      <Eq x={880} y={150} parts={[[T`\text{gap} + \text{gap} + \text{gap} =`, w(1, 'three gaps')], ['6', w(1, 'to six', 1), VIO]]} size={72} />
      <Tx x={880} y={272} size={56} a={w(2, 'gap of three')}>gap of 3:</Tx>
      <Tx x={1390} y={272} size={56} color={BLU} a={w(2, 'on a side')}>on a side ✗</Tx>
      <Tx x={880} y={362} size={56} a={w(3, 'gap of more')}>gap more than 3:</Tx>
      <Tx x={1390} y={362} size={56} color={RED} a={w(3, 'outside')}>outside ✗</Tx>
      <Tx x={880} y={452} size={56} a={w(4, 'every gap')}>so every gap:</Tx>
      <Tx x={1390} y={452} size={56} color="#128a3f" a={w(4, 'one or')}>1 or 2</Tx>
      <Eq x={880} y={537} parts={[['2', p3[0]], [T`+\,2`, p3[1]], [T`+\,2`, p3[2]], ['= 6', p3[2] + 4, '#128a3f']]} size={76} />
      <Chip x={880} y={655} color={OK} size={54} a={w(5, 'two triangles')}>2 triangles</Chip>
      <Tx x={1262} y={662} size={56} a={w(5, 'out of')}>out of 20</Tx>
      <Tx x={1530} y={662} size={56} color="#128a3f" a={w(5, 'same')}>same ✓</Tx>
      </div>
      <Chip x={880} y={380} color={VIO} size={50} a={w(6, 'when the')}>pick it for shapes with more corners</Chip>
      <Tx x={912} y={490} size={56} a={w(6, 'lots')}>lots of triangles</Tx>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const S = [0, 1, 2, 3].map((i) => (i ? at(scene, i) + 8 : 0)); // picture and chip switch together
  const cur = step(f, S.map((s, i): [number, number] => [s, i]));
  const X = 800;
  const guess = w(2, 'that inside', 1), nIn = w(2, 'not inside'), four = w(3, 'four'), left = w(3, 'two are'), gone = w(3, 'left');
  return (
    <>
      <ChoiceRow x={100} y={120} w={320} gap={30} hot={[4, 0, 3, 2][cur]} />
      <Card x={100} y={285} w={1720} h={548} color={RED} />
      {cur === 0 && (
        <>
          <Fig cx={440} cy={558} r={245} tri={[0, 3, 1]} triCol={RED} litCol={RED} lines={f >= w(0, 'center on') ? [[0, 3, BLU]] : []} pulse={w(0, 'center on')} />
          <Eq x={X} y={325} parts={[[T`\dfrac{7}{10}`, w(0, 'seven')], ['=', w(0, 'is fourteen')], [T`\dfrac{14}{20}`, w(0, 'fourteen')]]} size={62} />
          <Eq x={X} y={515} parts={[['14 = 2', w(0, 'it adds')], [T`+\,12`, w(0, 'twelve'), RED]]} size={76} />
          <Tx x={X} y={625} size={56} color={BLU} a={w(0, 'center on')}>the 12: center on a side</Tx>
          <Tx x={X} y={715} size={56} color={RED} a={w(0, 'on a side', 2)}>not inside ✗</Tx>
        </>
      )}
      {cur === 1 && (
        <>
          <Fig cx={440} cy={558} r={245} tri={f >= w(1, 'but') ? [1, 3, 5] : [0, 2, 4]} ghost={f >= w(1, 'but') ? [0, 2, 4] : null} triCol={f >= w(1, 'but') ? OK : VIO} litCol={f >= w(1, 'but') ? OK : VIO} />
          <Eq x={X} y={320} parts={[[T`\dfrac{1}{20}`, w(1, 'one over')]]} size={72} />
          <Tx x={X} y={525} size={60} color={RED} a={w(1, 'just one')}>only 1 triangle found ✗</Tx>
          <Tx x={X} y={635} size={60} color="#128a3f" a={w(1, 'but')}>turn it: another one!</Tx>
        </>
      )}
      {cur === 2 && (
        <>
          <Fig cx={340} cy={500} r={170} tri={f >= guess ? [0, 2, 4] : null} triCol={OK} litCol={OK} />
          <Fig cx={900} cy={500} r={170} tri={f >= nIn ? [0, 3, 1] : null} triCol={RED} litCol={RED} />
          <Tx x={340} y={700} center size={56} color="#128a3f" a={guess}>inside</Tx>
          <Tx x={900} y={700} center size={56} color={RED} a={nIn}>not inside</Tx>
          <Tx x={620} y={450} center size={84} color={RED} a={nIn + 8}>= ?</Tx>
          <Eq x={1200} y={320} parts={[[T`\dfrac{1}{2}`, w(2, 'one over')]]} size={72} />
          <Tx x={1200} y={540} size={60} color={RED} a={w(2, 'guessed')}>only a guess ✗</Tx>
        </>
      )}
      {cur === 3 && (
        <>
          <Eq x={160} y={315} parts={[[T`\dfrac{1}{5}`, w(3, 'one over')], ['=', w(3, 'would')], [T`\dfrac{4}{20}`, four]]} size={58} />
          <Tx x={620} y={355} size={60} a={four}>needs 4 triangles</Tx>
          {[0, 1, 2, 3].map((i) => {
            const cx = 310 + i * 433;
            return (
              <div key={i}>
                <Fig cx={cx} cy={652} r={160} center={i < 2} tri={i < 2 && f >= left ? [i, i + 2, i + 4] : null} triCol={OK} litCol={OK} />
                {i < 2 ? null : <Tx x={cx} y={592} center size={100} color={GREY} b={gone}>?</Tx>}
                {i > 1 && <Tx x={cx} y={592} center size={100} color={RED} a={gone - 7}>✗</Tx>}
              </div>
            );
          })}
          <Tx x={1240} y={355} size={60} color={RED} a={w(3, 'only two', 1)}>only 2 left ✗</Tx>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; m?: number }> = ({ x, y, w, size, m = -99 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.34, ...fadeUp(f, -4, 8) }}>
      Three of the seven corners of a regular <b style={{ color: VIO }}>heptagon</b> are chosen at random and joined to form a triangle.{' '}
      <span style={{ opacity: ease(f, m, 10) }}>What is the probability that the center is strictly inside the triangle?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = wf(scene, 0, 'seven corners'), t = wf(scene, 0, 'three corners');
  const lit = f >= t ? [0, 1, 3].filter((_, i) => f >= t + i * 8) : f >= s ? [0, 1, 2, 3, 4, 5, 6].filter((i) => f >= s + i * 4) : [];
  return (
    <>
      <Fig n={7} cx={440} cy={480} r={310} lit={lit} pulse={wf(scene, 1, 'center')} />
      <Chip x={860} y={140} color={C.primary} size={56}>Your turn!</Chip>
      <VCard x={860} y={250} w={1000} size={54} m={at(scene, 1)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig n={7} cx={270} cy={440} r={210} />
    <VCard x={540} y={170} w={800} size={48} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines.map((_, i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, nth = 0) => wf(scene, i, p, sk, nth);
  const pick = [w(0, 'seven times'), w(0, 'six'), w(0, 'five')];
  const half = w(1, 'half of'), three = w(2, 'is three', 1), other = w(2, 'other'), two = w(2, 'two or');
  const a = [w(3, 'three three'), w(3, 'three and'), w(3, 'and one', 1)];
  const b = [w(3, 'three two'), w(3, 'two and'), w(3, 'and two', 1)];
  const glow = w(3, 'meet');
  const turn = w(4, 'corners give'), k = Math.min(6, Math.max(0, Math.floor((f - turn) / 18)));
  const each = w(4, 'seven triangles');
  const L6 = L[6];
  const hop = Math.min(3, Math.max(0, (f - two) / 7));
  type St = Partial<React.ComponentProps<typeof Fig>>;
  const st = step<St>(f, [
    [0, { lit: [0, 1, 3].filter((_, i) => f >= pick[i]) }],
    [L[1], { lit: [0], paths: [{ from: 0, steps: 3.5 * ease(f, half, 50), color: VIO }] }],
    [w(1, 'so the'), { lit: [0], paths: [{ from: 0, steps: 3.5, color: VIO }], pulse: w(1, 'the center') }],
    [L[2], { lit: [0, 2, 4, 6].filter((_, i) => hop >= i), paths: [0, 1, 2].map((i) => ({ from: 2 * i, steps: 2 * Math.min(1, Math.max(0, hop - i)), color: [VIO, AMB, BLU][i] })), labs: ([[1, '2', VIO], [3, '2', AMB], [5, '2', BLU]] as Lab[]).filter((_, i) => hop >= i + 1) }],
    [w(2, 'at least'), { lit: f >= three ? [0, 3] : [0], paths: [{ from: 0, steps: 3 * ease(f, w(2, 'at least'), 36), color: VIO }, ...(f >= other ? [{ from: 3.12, steps: 3.76 * ease(f, other, 24), color: AMB, dash: true }] : [])], labs: [...(f >= three ? [[1.5, '3', VIO] as Lab] : [])] }],
  ]);
  const small = f >= L[3];
  const kind = (cx: number, base: number[], g: number, labs: Lab[], s: number[], r: number) => (
    <Fig n={7} cx={cx} cy={390} r={155} tri={f >= s[0] ? base.map((i) => (i + r) % 7) : null} triCol={OK} litCol={OK} glow={f >= glow ? (g + r) % 7 : null} labs={f < turn ? labs.filter((_, i) => f >= s[i]) : []} />
  );
  const G = '#128a3f';
  return (
    <>
      <Confetti x={1605} y={470} start={L6} seed={11} />
      {!small && <Fig n={7} cx={440} cy={470} r={275} {...st} />}
      {small && (
        <>
          {kind(262, [0, 3, 6], 3, [[1.5, '3', VIO], [4.5, '3', VIO], [6.5, '1', INK]], a, k)}
          {kind(665, [0, 3, 5], 5, [[1.5, '3', INK], [4, '2', VIO], [6, '2', VIO]], b, k)}
          <Chip x={262} y={605} center color={VIO} soft a={each}>7 of these</Chip>
          <Chip x={665} y={605} center color={VIO} soft a={w(4, 'each kind')}>7 of these</Chip>
          <Eq x={457} y={720} center parts={[['7 + 7 =', w(4, 'fourteen')], ['14', w(4, 'fourteen'), G]]} size={76} />
        </>
      )}
      <Win b={L[1]}>
        <Eq x={900} y={270} parts={[['7', pick[0]], [T`\times\,6`, w(0, 'times six')], [T`\times\,5`, w(0, 'times five')], ['=', w(0, 'is two')], ['210', w(0, 'two hundred')]]} size={76} />
      </Win>
      <Win b={L[1] + 40}>
        <Eq x={900} y={410} parts={[['210', w(0, 'divide')], [T`\div\,6`, w(0, 'by six', 1)], ['=', w(0, 'thirty-five')], [T`35\text{ triangles}`, w(0, 'thirty-five'), VIO]]} size={76} />
      </Win>
      <Win a={L[1] + 40} b={L[5]}>
        <Chip x={920} y={130} color={VIO} soft>35 triangles in all</Chip>
      </Win>
      <Win b={L[2]}>
        <Eq x={920} y={270} parts={[[T`7 \div 2 =`, half], [T`3\dfrac{1}{2}\text{ steps}`, w(1, 'three and'), VIO]]} size={68} />
      </Win>
      <Chip x={920} y={465 - 240 * ease(f, L[2], 12)} color={OK} size={54} a={w(1, 'three or')} b={L[5]}>inside: every gap is 3 or less</Chip>
      <Win b={L[5]}>
        <Eq x={920} y={330} parts={[[T`2 + 2 + 2 =`, two], ['6', w(2, 'only six', 1)]]} size={72} />
        <Tx x={1460} y={338} size={56} color={RED} a={w(2, 'only six', 1)}>too small ✗</Tx>
        <Eq x={920} y={430} parts={[['7 = 3', three], [T`+\,\text{two gaps}`, other]]} size={72} />
        <Tx x={1590} y={438} size={56} color={AMB} a={w(2, 'to four', 1)}>(4 left)</Tx>
        <Eq x={920} y={550} parts={[['3', a[0], VIO], [T`+\,3`, wf(scene, 3, 'three three', 1), VIO], [T`+\,1`, a[2]]]} size={76} />
        <Eq x={920} y={650} parts={[['3', b[0]], [T`+\,2`, b[1], VIO], [T`+\,2`, b[2], VIO]]} size={76} />
        <Tx x={1300} y={600} size={56} color={VIO} a={w(3, 'two equal')}>2 equal gaps</Tx>
      </Win>
      <Eq x={900} y={385} parts={[[T`\dfrac{14}{35}`, w(5, 'thirty-five')], ['=', w(5, 'divide')], [T`\dfrac{14 \div 7}{35 \div 7}`, w(5, 'seven')], ['=', w(5, 'probability')]]} size={68} />
      <Slot x={1510} y={375} a={w(5, 'probability')} done={L6} tex={T`\dfrac{2}{5}`} />
      <Chime s={scene} i={6} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const items: [number[], string, string, number][] = [[[0, 3, 1], 'on a side', BLU, wf(scene, 0, 'sort')], [[1, 2, 3], 'outside', RED, wf(scene, 0, 'where')], [[0, 2, 4], 'inside', '#128a3f', wf(scene, 0, 'center')]];
  return (
    <>
      <Tx x={960} y={130} center size={64} a={wf(scene, 0, 'count every')}>count every triangle, then sort</Tx>
      {items.map(([t, l, col, s], i) => (
        <div key={l}>
          <Fig cx={380 + i * 580} cy={390} r={175} tri={f >= s ? t : null} triCol={col} litCol={col} />
          <Tx x={380 + i * 580} y={565} center size={60} color={col} a={s}>{l}</Tx>
        </div>
      ))}
      <Chip x={960} y={700} center color={OK} size={60} a={wf(scene, 1, 'every gap')}>inside: every gap &lt; half a lap</Chip>
      <SignOff start={at(scene, 2)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, 'sol1-total': Total, 'sol1-sort': Sort, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the hexagon, its center dot and three corners marked "?"; nothing joined, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Caught', 'or', <span key="m" style={{ color: RED }}>Missed?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620, overflow: 'visible' }}>
      <Fig cx={330} cy={310} r={245} lit={[0, 1, 3]} q={[0, 1, 3]} />
    </div>
  </ThumbFrame>
);
