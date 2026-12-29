import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-missing-eighties-bar';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // below 80
const VIO = '#7b61ff'; // the 80s
const OK = C.green;
const RED = C.red;
const BAR = '#cfd5e3';
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word/phrase in line i (word timing from words.json). nth = n-th occurrence. Throws when absent. */
const wd = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Piecewise-linear value over scene frames (times forced strictly increasing). */
const kfv = (f: number, kf: [number, number][]) => {
  const xs: number[] = [];
  kf.forEach(([t], i) => xs.push(i === 0 ? t : Math.max(t, xs[i - 1] + 1)));
  return interpolate(f, xs, kf.map((k) => k[1]), clamp);
};
/** A value that jumps to each keyframe's value (short ease); `target` is the value last set. */
const stepV = (f: number, kf: [number, number][], d = 8) => {
  let cur = 0, prev = 0, t0 = -1e6;
  for (const [t, v] of kf) if (f >= t) { prev = cur; cur = v; t0 = t; }
  return { h: prev + (cur - prev) * ease(f, t0, d), target: cur };
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const Parts: React.FC<{ parts: Part[]; size?: number; color?: string; lastColor?: string }> = ({ parts, size = 56, color = C.ink, lastColor }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <Parts parts={parts} size={size} color={color} lastColor={lastColor} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to` (full-frame layer). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
/** Inline content that fades in at `from` and out at `to` (inside a pan). */
const Show: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const XMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- the histogram (bank figure redrawn to scale: x = score groups, y = students) ----------
type Geo = { ox: number; oy: number; u: number; pitch: number; bw: number; ymax: number; step: number; title?: boolean };
const G_BIG: Geo = { ox: 180, oy: 770, u: 44, pitch: 150, bw: 110, ymax: 12, step: 2, title: true };
const G_Q: Geo = { ...G_BIG, pitch: 110, bw: 84 };
const G_INTRO: Geo = { ...G_BIG, ox: 330, pitch: 220, bw: 160 };
const G_SMALL: Geo = { ox: 130, oy: 720, u: 26, pitch: 100, bw: 76, ymax: 12, step: 4 };
const V_BIG: Geo = { ox: 180, oy: 770, u: 29, pitch: 150, bw: 110, ymax: 18, step: 2, title: true };
const V_SMALL: Geo = { ox: 130, oy: 720, u: 20, pitch: 100, bw: 76, ymax: 18, step: 6 };
const colX = (g: Geo, i: number) => g.ox + g.pitch * i + (g.pitch - g.bw) / 2;
const colC = (g: Geo, i: number) => g.ox + g.pitch * (i + 0.5);
const KNOWN = [0, 1, 2, 4]; // columns of the four bars we can see
const NAMES = ['50s', '60s', '70s', '80s', '90s'];
const MAIN = [2, 5, 8, 3];
const VAR = [4, 5, 9, 2];

type Ghost = { h: number; col: string; fill?: number; dash?: boolean; label?: number | null; o?: number };
const Chart: React.FC<{ g: Geo; vals: number[]; labels?: number[]; tint?: number; q?: number; qPulse?: number; ghosts?: Ghost[]; o?: number }> = ({
  g, vals, labels = [1, 1, 1, 1], tint = 0, q = 1, qPulse = 0, ghosts = [], o = 1,
}) => {
  const rows = Array.from({ length: g.ymax }, (_, k) => k + 1);
  const top = g.oy - g.ymax * g.u;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g opacity={o}>
        {rows.map((c) => <line key={c} x1={g.ox} x2={g.ox + 5 * g.pitch} y1={g.oy - c * g.u} y2={g.oy - c * g.u} stroke={C.line} strokeWidth={2} />)}
        <line x1={g.ox} x2={g.ox} y1={g.oy} y2={top - 8} stroke={C.muted} strokeWidth={4} />
        <line x1={g.ox} x2={g.ox + 5 * g.pitch} y1={g.oy} y2={g.oy} stroke={C.muted} strokeWidth={4} />
        {[0, ...rows].filter((c) => c % g.step === 0).map((c) => (
          <text key={c} x={g.ox - 16} y={g.oy - c * g.u + 17} textAnchor="end" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>{c}</text>
        ))}
        {g.title && (
          <text transform={`translate(${g.ox - 112} ${(g.oy + top) / 2}) rotate(-90)`} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.muted}>Students</text>
        )}
        {NAMES.map((n, i) => (
          <text key={n} x={colC(g, i)} y={g.oy + 60} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{n}</text>
        ))}
        {vals.map((v, k) => {
          const i = KNOWN[k];
          const below = k < 3;
          return (
            <g key={k}>
              <rect x={colX(g, i)} y={g.oy - v * g.u} width={g.bw} height={v * g.u} rx={4} fill={BAR} />
              {below && tint > 0 && <rect x={colX(g, i)} y={g.oy - v * g.u} width={g.bw} height={v * g.u} rx={4} fill={GRN} opacity={0.9 * tint} />}
              <text x={colC(g, i)} y={g.oy - v * g.u - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} opacity={labels[k]}>{v}</text>
            </g>
          );
        })}
        {q > 0.01 && (
          <text x={colC(g, 3)} y={g.oy - 18} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={Math.max(72, g.u * 2) * (1 + 0.3 * qPulse)} fill={VIO} opacity={q}>?</text>
        )}
        {ghosts.map((gh, i) => (gh.o ?? 1) > 0.01 && gh.h > 0.01 ? (
          <g key={i} opacity={gh.o ?? 1}>
            <rect x={colX(g, 3)} y={g.oy - gh.h * g.u} width={g.bw} height={gh.h * g.u} rx={4} fill={gh.col} fillOpacity={gh.fill ?? 0.9} stroke={gh.col} strokeWidth={5} strokeDasharray={gh.dash ? '16 12' : undefined} />
            {gh.label !== null && gh.label !== undefined && (
              <text x={colC(g, 3)} y={g.oy - gh.h * g.u - 14} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={gh.col}>{gh.label}</text>
            )}
          </g>
        ) : null)}
      </g>
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'The histogram shows test scores in a class')}, but {mk(m2, 'the bar for scores in the 80s is missing')}. {mk(m3, 'The 80s group has more students than any other group')}, and {mk(m4, 'more than half of all the students scored below 80')}. How many different numbers of students could be in the 80s group?
    </div>
  );
};
const PCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36 }}>
    The 80s bar is missing. The 80s group has more students than any other group, and more than half the class scored below 80. How many different numbers of students could be in the 80s group?
  </div>
);
const CHOICES = ['1', '2', '3', '4', '5'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.85, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const RX = 990; // right panel x for the solution scenes

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const pulse = (Math.sin(f / 9) + 1) / 2;
  return (
    <>
      <Label x={960} y={140} start={0} size={60} weight={900} color={VIO}>Test scores in a class</Label>
      <Chart g={G_INTRO} vals={MAIN} labels={[0, 0, 0, 0]} qPulse={pulse} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (a: number) => ease(f, a, 6) * (1 - ease(f, a + 8, 14));
  const qp = Math.max(pulse(wd(scene, 2, 'missing')), pulse(wd(scene, 2, 'eighties', 1)));
  const pulses = [wd(scene, 4, 'one'), wd(scene, 4, 'two'), wd(scene, 4, 'three'), wd(scene, 4, 'four'), wd(scene, 4, 'five')];
  const L3 = at(scene, 3, 0);
  const half = wd(scene, 3, 'half');
  const x0 = colX(G_Q, 0), x1 = colX(G_Q, 2) + G_Q.bw;
  return (
    <>
      <Chart g={G_Q} vals={MAIN} labels={[0, 0, 0, 0]} qPulse={qp} />
      <QCard x={780} y={150} w={1080} m1={wd(scene, 1, 'histogram')} m2={wd(scene, 2, 'missing')} m3={wd(scene, 2, 'more')} m4={half} />
      <ChoiceRow x={780} y={680} size={56} pulses={pulses} />
      <Chip x={200} y={150} start={wd(scene, 2, 'more')} end={L3} color={VIO} soft size={48}>more than any other</Chip>
      <Win from={half} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${x0},${236} L${x0},${222} L${x1},${222} L${x1},${236}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <Label x={(x0 + x1) / 2} y={150} start={half} size={52} weight={900} color={GRN}>below 80</Label>
      </Win>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['two', 'five', 'eight', 'three'].map((w) => ease(f, wd(scene, 0, w), 10));
  return (
    <>
      <Chart g={G_Q} vals={MAIN} labels={labels} />
      <QCard x={780} y={150} w={1080} />
      <ChoiceRow x={780} y={680} size={56} />
      <Chip x={180} y={150} start={wd(scene, 1, 'count')} color={GRN} size={52}>count the heights</Chip>
    </>
  );
};

// ---------- pause 1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Chart g={G_SMALL} vals={MAIN} />
    <PCard x={660} y={150} w={740} />
    <ChoiceRow x={660} y={670} size={52} />
    <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
  </>
);

// ---------- solution 1: the floor ----------
const Floor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const tie = w(2, 'tie'), nine = w(2, 'nine');
  const gv = f < nine ? 8 : 8 + ease(f, nine, 10);
  const ghost: Ghost = { h: gv, col: VIO, fill: f < nine ? 0.25 : 0.9, dash: f < nine, label: f >= nine + 6 ? 9 : null, o: ease(f, tie, 10) };
  const g = G_BIG;
  const lineY = g.oy - 8 * g.u;
  const lp = ease(f, w(1, 'seventies'), 16);
  const rangeAt = w(0, 'limit');
  const boxes = [{ x: RX, label: 'least', lx: RX + 150 }, { x: RX + 520, label: 'most', lx: RX + 670 }];
  return (
    <>
      <Chart g={g} vals={MAIN} tint={1} q={f < tie ? 1 : 0} ghosts={[ghost]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {lp > 0 && (
          <line x1={colX(g, 2) + g.bw} y1={lineY} x2={colX(g, 2) + g.bw + (colX(g, 3) + g.bw - colX(g, 2) - g.bw) * lp} y2={lineY} stroke={VIO} strokeWidth={6} strokeDasharray="16 10" />
        )}
      </svg>
      {boxes.map((b, i) => (
        <div key={i} style={{ opacity: ease(f, rangeAt, 10) }}>
          <Label x={b.lx} y={165} start={-5} size={52} weight={900} color={i === 0 ? VIO : C.muted}>{b.label}</Label>
          <div style={{ position: 'absolute', left: b.x, top: 235, width: 300, height: 120, boxSizing: 'border-box', borderRadius: 24, border: `5px dashed ${i === 0 ? VIO : C.muted}`, background: i === 0 && f >= nine ? '#fff' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, color: VIO }}>
            {i === 0 && f >= nine + 4 ? '9' : ''}
          </div>
        </div>
      ))}
      <Label x={RX + 410} y={250} start={rangeAt} size={72} weight={900} color={C.muted}>…</Label>
      <EqSplit x={RX} y={430} parts={[[T`\text{tallest} = `, w(1, 'tallest')], [T`8`, w(1, 'eight')]]} />
      <Eq x={RX} y={540} start={w(2, 'beat')} tex={T`\text{80s} > 8`} />
      <Chip x={colC(g, 3)} y={lineY - 150} center start={tie} end={nine} color={RED} size={52}>tie</Chip>
      {f < nine && <XMark x={colC(g, 3)} y={g.oy - 4 * g.u} start={w(2, 'isn\'t')} size={100} />}
      <Eq x={RX} y={650} start={nine} tex={T`\text{at least } 9`} size={80} color={VIO} />
    </>
  );
};

// ---------- solution 1: the ceiling ----------
const Ceiling: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L6 = at(scene, 6, 0);
  const g = G_BIG;
  const dx = colX(g, 3) - (g.pitch - g.bw) / 2;
  const e0 = w(5, 'eleven', 1);
  const gh = stepV(f, [[-1e6, 0], [e0, 11], [w(6, 'nine', 0), 9], [w(6, 'eleven', 0), 11], [w(6, 'nine', 1), 9], [w(6, 'ten'), 10], [w(6, 'eleven', 1), 11]], 8);
  const ghost: Ghost = { h: gh.h, col: VIO, fill: f < L6 ? 0.45 : 0.9, dash: f < L6, label: gh.target, o: ease(f, e0, 8) };
  const tickAt = [w(6, 'nine', 1), w(6, 'ten'), w(6, 'eleven', 1)];
  const end = lineEnd(scene, 7);
  return (
    <>
      <Chart g={g} vals={MAIN} tint={1} q={f < e0 ? 1 : 0} ghosts={[ghost]} />
      <Win from={w(0, 'below')} to={INF}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={dx} x2={dx} y1={g.oy + 6} y2={g.oy - g.ymax * g.u - 8} stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
        </svg>
        <Label x={g.ox + 1.5 * g.pitch} y={150} start={w(0, 'below')} size={52} weight={900} color={GRN}>below 80</Label>
      </Win>
      <Win from={0} to={L6 - 2}>
        <EqSplit x={RX} y={160} parts={[[T`2`, w(1, 'two')], [T`+\;5`, w(1, 'five')], [T`+\;8`, w(1, 'eight')], [T`= 15`, w(1, 'fifteen')]]} lastColor={GRN} />
        <EqSplit x={RX} y={265} parts={[[T`15`, w(2, 'fifteen')], [T`= \text{half of}`, w(2, 'half')], [T`30`, w(2, 'thirty', 0)]]} />
        <Eq x={RX} y={370} start={w(2, 'fewer')} end={w(3, 'twenty-nine')} tex={T`\text{class} < 30`} />
        <Eq x={RX} y={370} start={w(3, 'twenty-nine')} tex={T`\text{class} \le 29`} />
        <EqSplit x={RX} y={480} parts={[[T`18`, w(4, 'eighteen')], [T`= 15`, w(4, 'fifteen')], [T`+\;3`, w(4, 'three')]]} />
        <EqSplit x={RX} y={590} parts={[[T`29`, w(5, 'twenty-nine')], [T`-\;18`, w(5, 'eighteen')], [T`= 11`, w(5, 'eleven', 0)]]} />
        <Chip x={RX} y={700} start={e0} color={VIO} soft size={56}>bar: at most 11</Chip>
      </Win>
      <EqSplit x={RX} y={170} parts={[[T`9`, w(6, 'nine', 0)], [T`\le \text{size} \le`, w(6, 'and')], [T`11`, w(6, 'eleven', 0)]]} color={VIO} />
      {[9, 10, 11].map((n, i) => (
        <Chip key={n} x={[990, 1214, 1482][i]} y={330} start={tickAt[i]} color={GRN} size={72}>{n} ✓</Chip>
      ))}
      <ChoiceRow x={RX} y={580} size={64} start={at(scene, 7, 0)} greenAt={w(7, 'three')} />
      <Confetti x={1640} y={230} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: two teams ----------
const PAN_W = 460, PAN_H = 230;
const Pans: React.FC<{ tilt: number; left: React.ReactNode; right: React.ReactNode; start: number }> = ({ tilt, left, right, start }) => {
  const f = useCurrentFrame();
  const cx = 960, cy = 250, L = 460;
  const r = (tilt * Math.PI) / 180;
  const ex = L * Math.cos(r), ey = L * Math.sin(r);
  const lx = cx - ex, ly = cy - ey, rx = cx + ex, ry = cy + ey;
  const o = ease(f, start, 12);
  const pan = (x: number, y: number, title: string, col: string, content: React.ReactNode) => (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        {[-150, 150].map((d) => <line key={d} x1={x + d} y1={y + d * Math.tan(r)} x2={x + d} y2={y + 50} stroke={C.muted} strokeWidth={5} />)}
      </svg>
      <div style={{ position: 'absolute', left: x - PAN_W / 2, top: y + 50, width: PAN_W, height: PAN_H, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 28, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 14, textAlign: 'center', fontSize: 52, fontWeight: 900, color: col, whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 90, height: 130 }}>{content}</div>
      </div>
    </>
  );
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={cx - (L + 170) * Math.cos(r)} y1={cy - (L + 170) * Math.sin(r)} x2={cx + (L + 170) * Math.cos(r)} y2={cy + (L + 170) * Math.sin(r)} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
        <polygon points={`${cx},${cy} ${cx - 40},${cy + 120} ${cx + 40},${cy + 120}`} fill={MET} />
        <circle cx={cx} cy={cy} r={20} fill={C.ink} />
      </svg>
      {pan(lx, ly, 'below 80', GRN, left)}
      {pan(rx, ry, '80 or above', VIO, right)}
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const lvl = w(5, 'fifteen', 1);
  const tilt = kfv(f, [[0, 0], [w(1, 'bigger'), 0], [w(1, 'bigger') + 24, -7], [lvl, -7], [lvl + 24, 0]]);
  const end = lineEnd(scene, 6);
  const nums = [9, 10, 11];
  const at6 = [w(6, 'nine'), w(6, 'ten'), w(6, 'eleven')];
  return (
    <>
      <Win from={0} to={L(6) - 2}>
        <Pans
          tilt={tilt}
          start={w(0, 'two')}
          left={
            <Show from={w(2, 'fifteen')}>
              <Tex tex={T`15`} size={84} color={GRN} />
            </Show>
          }
          right={
            <>
              <Show from={w(2, 'missing')} to={w(4, 'eleven')}>
                <Parts parts={[[T`?`, w(2, 'missing')], [T`+\;3`, w(2, 'three')]]} size={76} color={VIO} />
              </Show>
              <Show from={w(4, 'eleven')} to={w(5, 'twelve')}>
                <Parts parts={[[T`11 + 3`, w(4, 'eleven')], [T`= 14`, w(4, 'fourteen')]]} size={64} />
              </Show>
              <Show from={w(5, 'twelve')}>
                <Parts parts={[[T`12 + 3`, w(5, 'twelve')], [T`= 15`, lvl]]} size={64} />
              </Show>
            </>
          }
        />
        <EqSplit x={960} y={650} center parts={[[T`\text{bar}`, w(3, 'missing')], [T`+\;3`, w(3, 'three')], [T`\le 14`, w(3, 'fourteen')]]} size={60} end={w(4, 'fourteen')} />
        <EqSplit x={960} y={740} center parts={[[T`\text{bar} \le 11`, w(3, 'eleven')]]} size={60} end={w(4, 'fourteen')} />
        <Chip x={960} y={650} center start={w(4, 'fourteen')} end={w(5, 'twelve')} color={OK} size={56}>15 &gt; 14 ✓ it works</Chip>
        <Chip x={960} y={650} center start={w(5, 'exactly')} color={RED} soft size={56}>exactly half, not more ✗</Chip>
      </Win>
      {nums.map((n, i) => (
        <Chip key={n} x={[570, 814, 1104][i]} y={230} start={at6[i]} color={GRN} size={80}>{n} ✓</Chip>
      ))}
      <ChoiceRow x={560} y={470} size={64} start={L(6)} greenAt={w(6, 'three')} />
      <Confetti x={1500} y={540} start={end} seed={7} />
      <Chime start={end} />
      <Win from={w(7, 'when')}>
        <div style={{ position: 'absolute', left: 140, top: 660, width: 1640, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 30, padding: '14px 36px', textAlign: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          <span style={{ color: VIO, fontWeight: 900 }}>When to use it:</span> a clue says &ldquo;more than half&rdquo;<br />→ compare the two sides
        </div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const BX = [510, 700, 890, 1080, 1270]; // boxes 8..12
const BY = 380, BS = 140;
const TrapCard: React.FC<{ x: number; start: number; full: [number, number]; children: React.ReactNode }> = ({ x, start, full, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= full[0] && f < full[1];
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: 340, height: 86, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: RED, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (on ? 1 : 0.35), boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};
const inWin = (f: number, ws: [number, number][]) => ws.some(([a, b]) => f >= a && f < b);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const L = (i: number) => at(scene, i, 0);
  const e3 = w(3, 'eight'), t3 = w(3, 'twelve');
  const spread = (k: number) => e3 + ((t3 - e3) * k) / 4;
  const LIT: Record<number, [number, number][]> = {
    8: [[w(0, 'eight'), L(2)], [e3, L(4)]],
    9: [[spread(1), L(4)], [w(4, 'nine', 0), L(5)], [w(5, 'nine'), INF]],
    10: [[spread(2), L(4)], [w(5, 'ten'), INF]],
    11: [[spread(3), L(4)], [w(4, 'eleven'), L(5)], [w(5, 'eleven'), INF]],
    12: [[w(2, 'twelve'), L(3)], [t3, L(4)]],
  };
  const CROSS: Record<number, [number, number][]> = { 8: [[w(1, 'out'), L(2)]], 12: [[w(2, 'half'), L(3)]] };
  const itself = w(4, 'itself');
  const TICK_AT: Record<number, number> = { 9: itself, 10: itself + 6, 11: itself + 12 };
  const mid = (n: number) => BX[n - 8] + BS / 2;
  return (
    <>
      <TrapCard x={86} start={L(0)} full={[L(0), L(2)]}>4 · a tie</TrapCard>
      <TrapCard x={446} start={L(2)} full={[L(2), L(3)]}>4 · 12 in</TrapCard>
      <TrapCard x={806} start={L(3)} full={[L(3), L(4)]}>5 · both</TrapCard>
      <TrapCard x={1166} start={L(4)} full={[L(4), L(5)]}>2 · 11 − 9</TrapCard>
      <TrapCard x={1526} start={L(5)} full={[L(5), INF]}>1 · stopped</TrapCard>
      {[8, 9, 10, 11, 12].map((n) => {
        const lit = inWin(f, LIT[n]);
        const crossed = inWin(f, CROSS[n] ?? []);
        const tick = TICK_AT[n] !== undefined && f >= TICK_AT[n] && f < L(5);
        const x = BX[n - 8];
        return (
          <div key={n}>
            <div style={{ position: 'absolute', left: x, top: BY, width: BS, height: BS, boxSizing: 'border-box', borderRadius: 26, background: lit ? VIO : '#fff', color: lit ? '#fff' : C.ink, border: `6px solid ${crossed ? RED : lit ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{n}</div>
            {crossed && <XMark x={x + BS - 10} y={BY + 10} start={0} size={72} />}
            {tick && (
              <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x + BS - 40, top: BY - 28, transform: `scale(${pop(f, TICK_AT[n])})` }}>
                <circle cx={27} cy={27} r={27} fill={OK} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
      <Label x={mid(8)} y={BY + BS + 18} start={w(0, 'tie')} end={L(2)} size={52} weight={900} color={RED}>tie</Label>
      <Label x={mid(12)} y={BY + BS + 18} start={w(2, 'exactly')} end={L(3)} size={52} weight={900} color={RED}>exactly half</Label>
      <Win from={w(4, 'distance')} to={L(5)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${mid(9)},${BY - 28} L${mid(9)},${BY - 44} L${mid(11)},${BY - 44} L${mid(11)},${BY - 28}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <Label x={mid(10)} y={BY - 108} start={w(4, 'distance')} size={52} weight={900} color={VIO}>distance</Label>
      </Win>
      <EqSplit x={960} y={640} center end={L(5)} parts={[[T`2`, w(4, 'two')], [T`= 11`, w(4, 'eleven')], [T`-\;9`, w(4, 'nine', 0)]]} size={72} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['four', 'five', 'nine', 'two'].map((x) => ease(f, wd(scene, 0, x), 10));
  return (
    <>
      <Chart g={V_BIG} vals={VAR} labels={labels} />
      <Chip x={RX} y={200} start={wd(scene, 1, 'biggest')} color={VIO} soft size={52}>80s: more than any other</Chip>
      <Chip x={RX} y={330} start={wd(scene, 1, 'half')} color={GRN} soft size={52}>more than half below 80</Chip>
      <Chip x={RX} y={480} start={wd(scene, 2, 'many')} color={GRN} size={52}>how many sizes?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chart g={V_SMALL} vals={VAR} />
    <PCard x={660} y={150} w={740} />
    <Countdown scene={scene} seconds={5} x={1640} y={400} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, n = 0) => wd(scene, i, p, n);
  const g = V_BIG;
  const names = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'];
  const at3 = names.map((n) => w(3, n));
  const gh = stepV(f, [[-1e6, 0], [w(0, 'ten'), 10], [w(2, 'fifteen'), 15], ...at3.map((t, i) => [t, 10 + i] as [number, number])], 8);
  const ghost: Ghost = { h: gh.h, col: VIO, fill: f < at(scene, 3, 0) ? 0.45 : 0.9, dash: f < at(scene, 3, 0), label: gh.target, o: ease(f, w(0, 'ten'), 8) };
  const end = lineEnd(scene, 4);
  return (
    <>
      <Chart g={g} vals={VAR} tint={1} q={f < w(0, 'ten') ? 1 : 0} ghosts={[ghost]} />
      <Eq x={RX} y={170} start={w(0, 'ten')} tex={T`\text{at least } 10`} color={VIO} />
      <EqSplit x={RX} y={265} parts={[[T`4`, w(1, 'four')], [T`+\;5`, w(1, 'five')], [T`+\;9`, w(1, 'nine')], [T`= 18`, w(1, 'eighteen')]]} lastColor={GRN} />
      <EqSplit x={RX} y={370} parts={[[T`\text{other team}`, w(2, 'other')], [T`\le 17`, w(2, 'seventeen')]]} />
      <EqSplit x={RX} y={475} parts={[[T`17`, w(2, 'take')], [T`-\;2`, w(2, 'two')], [T`= 15`, w(2, 'fifteen')]]} lastColor={VIO} />
      {at3.map((t, i) => (
        <Chip key={i} x={RX + i * 135} y={620} start={t} color={GRN} size={60}>{10 + i}</Chip>
      ))}
      <Confetti x={1700} y={330} start={end} seed={9} />
      <Badge x={1700} y={330} value="6" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2, 0);
  const X0 = 420, X1 = 1500, Y = 430;
  const pb = ease(f, wd(scene, 0, 'least'), 20);
  const dotsFrom = wd(scene, 1, 'every');
  const dotsTo = wd(scene, 1, 'most');
  const both = wd(scene, 1, 'both');
  return (
    <>
      <Win from={0} to={L2}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M${X0},${Y - 40} L${X0},${Y} L${X0 + (X1 - X0) * pb},${Y} L${X0 + (X1 - X0) * pb},${Y - 40}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
          {Array.from({ length: 7 }, (_, i) => {
            const t = dotsFrom + ((dotsTo - dotsFrom) * i) / 6;
            const p = pop(f, t);
            const end = i === 0 || i === 6;
            const ring = end ? ease(f, both, 10) : 0;
            return f >= t ? (
              <g key={i}>
                <circle cx={X0 + ((X1 - X0) * i) / 6} cy={Y + 70} r={22 * p} fill={end ? VIO : GRN} />
                {ring > 0 && <circle cx={X0 + ((X1 - X0) * i) / 6} cy={Y + 70} r={40} fill="none" stroke={VIO} strokeWidth={7} opacity={ring} />}
              </g>
            ) : null;
          })}
        </svg>
        <Chip x={X0} y={Y - 150} center start={wd(scene, 0, 'least')} color={VIO} size={56}>least</Chip>
        <Chip x={X1} y={Y - 150} center start={wd(scene, 0, 'most')} color={VIO} size={56}>most</Chip>
        <Label x={960} y={Y + 140} start={dotsFrom} size={60} weight={900} color={C.ink}>every whole number, both ends</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-floor': Floor,
  'sol1-ceiling': Ceiling,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the histogram with the 80s bar missing and a big "?". No limits, no answer.
export const Thumb: React.FC = () => {
  const u = 33, base = 470, bw = 96, pitch = 128;
  const bars = [2, 5, 8, null, 3];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who’s', 'in the', <span key="u" style={{ color: RED }}>80s?</span>]}>
      <svg viewBox="0 0 640 620" style={{ width: '100%', height: '100%' }}>
        <line x1={0} y1={base} x2={640} y2={base} stroke={C.muted} strokeWidth={6} />
        <line x1={0} y1={base} x2={0} y2={60} stroke={C.muted} strokeWidth={6} />
        {bars.map((v, i) => (
          <g key={i}>
            {v !== null && <rect x={14 + i * pitch} y={base - v * u} width={bw} height={v * u} rx={8} fill={BAR} />}
            <text x={14 + i * pitch + bw / 2} y={base + 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{NAMES[i]}</text>
          </g>
        ))}
        <text x={14 + 3 * pitch + bw / 2} y={base - 30} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={230} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
