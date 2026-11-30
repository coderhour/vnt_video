import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-star-tip-twenty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const INK = C.ink;
const GREY = '#cfd4e2';

// ---------- word timing (words.json: frame of each spoken word, relative to its line) ----------
type Words = Record<string, [string, number][]>;
const NORM: Words = {};
for (const [k, v] of Object.entries(WORDS as unknown as Words)) {
  if (k.endsWith(':segs')) continue;
  NORM[k] = v.flatMap(([w, fr]) =>
    w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean).map((t) => [t, fr] as [string, number]),
  );
}
const WS = (s: Scene, i: number) => NORM[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const W = (t: string) => <span>{t}</span>;
const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;
const KT = T`\textcolor{#7b61ff}{k}`;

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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.86), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const NumDot: React.FC<{ x: number; y: number; start: number; color: string; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, color, fill = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 76, height: 76, boxSizing: 'border-box', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, background: fill ? color : '#fff', color: fill ? '#fff' : color, border: `5px solid ${color}`, opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))})` }}>
      {children}
    </div>
  );
};

const Big: React.FC<{ x: number; y: number; start: number; value: string; sub?: string }> = ({ x, y, start, value, sub }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 260, top: y - 150, width: 520, textAlign: 'center', transform: `scale(${s})` }}>
      <div style={{ display: 'inline-block', background: OK, color: '#fff', borderRadius: 60, padding: '10px 56px', fontSize: 150, fontWeight: 900, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      {sub && <div style={{ fontSize: 96, fontWeight: 900, color: OK, marginTop: 10 }}>{sub}</div>}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry ----------
const FC: [number, number] = [520, 500];
const FR = 280;
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (n: number, i: number, cx = FC[0], cy = FC[1], R = FR): [number, number] => {
  const t = rad(-90 + (360 / n) * i);
  return [cx + R * Math.cos(t), cy + R * Math.sin(t)];
};
const cyc = (n: number, k: number, s = 0) => {
  const o = [s];
  let x = (s + k) % n;
  while (x !== s) { o.push(x); x = (x + k) % n; }
  return o;
};
const Svg: React.FC<{ children: React.ReactNode; w?: number; h?: number }> = ({ children, w = 1920, h = 1080 }) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

type Ch = { a: number; b: number; at: number; dur?: number; color?: string; sw?: number };
const mk = (n: number, k: number, s: number, t0: number, dt: number, dur: number, color: string, sw = 6): Ch[] => {
  const o = cyc(n, k, s);
  return o.map((a, j) => ({ a, b: o[(j + 1) % o.length], at: t0 + j * dt, dur, color, sw }));
};

/** n evenly spaced points on a circle with chords drawn on at their own frames. */
const Star: React.FC<{ n: number; cx?: number; cy?: number; R?: number; chords?: Ch[]; dotsAt?: number; dotStep?: number; dotR?: number; labels?: [number, number][]; lsz?: number; hot?: number[]; hotAt?: number; end?: number; ring?: boolean; ringColor?: string }> = ({
  n, cx = FC[0], cy = FC[1], R = FR, chords = [], dotsAt = INF, dotStep = 0, dotR = 12, labels = [], lsz = 48, hot = [], hotAt = INF, end = INF, ring = true, ringColor = GREY,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const P = (i: number) => pt(n, i, cx, cy, R);
  return (
    <Svg>
      <g opacity={1 - ease(f, end - 7, 7)}>
        {ring && <circle cx={cx} cy={cy} r={R} fill="none" stroke={ringColor} strokeWidth={4} />}
        {chords.map((c, j) => {
          const p = Math.max(0, Math.min(1, (f - c.at) / (c.dur ?? 12)));
          if (p <= 0) return null;
          const [x1, y1] = P(c.a);
          const [x2, y2] = P(c.b);
          return <line key={j} x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={c.color ?? GRN} strokeWidth={c.sw ?? 6} strokeLinecap="round" />;
        })}
        {Array.from({ length: n }, (_, i) => {
          const s = dotsAt + i * dotStep;
          if (f < s) return null;
          const [x, y] = P(i);
          const h = hot.includes(i) && f >= hotAt;
          return <circle key={i} cx={x} cy={y} r={(h ? dotR * 1.5 : dotR) * Math.min(1, pop(f, s))} fill={h ? AMB : '#fff'} stroke={h ? AMB : INK} strokeWidth={dotR > 8 ? 4 : 2} />;
        })}
        {labels.map(([i, s]) => {
          if (f < s) return null;
          const [x, y] = pt(n, i, cx, cy, R + 40);
          return <text key={i} x={x} y={y} fontSize={lsz} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central" opacity={ease(f, s, 8)}>{i}</text>;
        })}
      </g>
    </Svg>
  );
};

/** Angle marker at point i of an n-star between the chords to points j1 and j2. */
const Wedge: React.FC<{ n: number; i: number; j1: number; j2: number; at: number; label?: string; labelAt?: number; r?: number; lsz?: number; cx?: number; cy?: number; R?: number; end?: number }> = ({
  n, i, j1, j2, at: s, label, labelAt = s, r = 80, lsz = 52, cx = FC[0], cy = FC[1], R = FR, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < s || f >= end) return null;
  const [px, py] = pt(n, i, cx, cy, R);
  const [x1, y1] = pt(n, j1, cx, cy, R);
  const [x2, y2] = pt(n, j2, cx, cy, R);
  const a1 = Math.atan2(y1 - py, x1 - px);
  const a2 = Math.atan2(y2 - py, x2 - px);
  const sweep = ((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI > 0 ? 1 : 0;
  const A = [px + r * Math.cos(a1), py + r * Math.sin(a1)];
  const B = [px + r * Math.cos(a2), py + r * Math.sin(a2)];
  const am = a1 + (((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) / 2;
  return (
    <Svg>
      <g opacity={ease(f, s, 8) * (1 - ease(f, end - 7, 7))}>
        <path d={`M ${px} ${py} L ${A[0]} ${A[1]} A ${r} ${r} 0 0 ${sweep} ${B[0]} ${B[1]} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={5} />
        {label && f >= labelAt && (
          <text x={px + (r + 24) * Math.cos(am) + 40} y={py + (r + 24) * Math.sin(am) + 10} fontSize={lsz} fontWeight={900} fill="#d98200" opacity={ease(f, labelAt, 8)}>{label}</text>
        )}
      </g>
    </Svg>
  );
};

/** The zoomed tip: faint circle, top point P, two chords to the far ends. The tip angle is `t` degrees. */
const TipFig: React.FC<{ cx: number; cy: number; R: number; t: number; start?: number; end?: number; label?: string; labelAt?: number; arcAt?: number; arcDash?: boolean; endsAt?: number; sparkAt?: number; lsz?: number; w?: number; h?: number }> = ({
  cx, cy, R, t, start = 0, end = INF, label, labelAt = INF, arcAt = INF, arcDash = false, endsAt = INF, sparkAt = INF, lsz = 56, w = 1920, h = 1080,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const P0 = [cx, cy - R];
  const Ea = [cx + R * Math.cos(rad(90 + t)), cy + R * Math.sin(rad(90 + t))];
  const Eb = [cx + R * Math.cos(rad(90 - t)), cy + R * Math.sin(rad(90 - t))];
  const r = Math.max(64, R * 0.36);
  const da = Math.atan2(Ea[1] - P0[1], Ea[0] - P0[0]);
  const db = Math.atan2(Eb[1] - P0[1], Eb[0] - P0[0]);
  const ma = [P0[0] + r * Math.cos(da), P0[1] + r * Math.sin(da)];
  const mb = [P0[0] + r * Math.cos(db), P0[1] + r * Math.sin(db)];
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const sp = ease(f, sparkAt, 10) * (0.8 + 0.2 * Math.sin(f / 4));
  return (
    <Svg w={w} h={h}>
      <g opacity={o}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={GREY} strokeWidth={4} />
        <line x1={P0[0]} y1={P0[1]} x2={Ea[0]} y2={Ea[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <line x1={P0[0]} y1={P0[1]} x2={Eb[0]} y2={Eb[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${P0[0]} ${P0[1]} L ${ma[0]} ${ma[1]} A ${r} ${r} 0 0 0 ${mb[0]} ${mb[1]} Z`} fill={`rgba(245,159,10,${0.25 + 0.2 * pulse})`} stroke={AMB} strokeWidth={5 + 3 * pulse} />
        {f >= arcAt && (
          <path d={`M ${Ea[0]} ${Ea[1]} A ${R} ${R} 0 0 0 ${Eb[0]} ${Eb[1]}`} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" strokeDasharray={arcDash ? '18 14' : undefined} opacity={ease(f, arcAt, 10)} />
        )}
        <circle cx={P0[0]} cy={P0[1]} r={13} fill={INK} />
        {f >= endsAt && [Ea, Eb].map((E, i) => <circle key={i} cx={E[0]} cy={E[1]} r={14 * Math.min(1, pop(f, endsAt))} fill="#fff" stroke={INK} strokeWidth={5} />)}
        {f >= labelAt && label && (
          <text x={P0[0] + 44 + r * 0.25} y={P0[1] + r * 0.95} fontSize={lsz} fontWeight={900} fill="#d98200" opacity={ease(f, labelAt, 8)}>{label}</text>
        )}
        {sparkAt < INF && f >= sparkAt && (
          <path transform={`translate(${P0[0] - 86} ${P0[1] - 20}) scale(${sp})`} d="M 0 -34 L 8 -8 L 34 0 L 8 8 L 0 34 L -8 8 L -34 0 L -8 -8 Z" fill={AMB} />
        )}
      </g>
    </Svg>
  );
};

// ---------- question card + choices ----------
const CHOICES = ['9', '12', '18', '20', '36'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; at?: number; ms?: number[] }> = ({ x = 60, y = 130, w, sz = 48, at: s = 0, ms = [INF, INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  const m = (i: number, children: React.ReactNode) => (ms[i] >= INF ? <span>{children}</span> : <Mark on={ms[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, s, 8) }}>
      Some points are {m(0, 'evenly spaced on a circle')}. A star is drawn by joining each point to the {m(1, <><V>k</V>-th point after it</>)}, going around the circle, so that {m(2, 'one unbroken path')} passes through every point. The angle at each tip of the star is {m(3, <>20°</>)}. What is the {m(4, 'fewest number of points')} there can be?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 54, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const CARD_Y = 130;
const CH_Y = 470;

// ---------- intro ----------
const SHRINK = 200; // intro frame where the tip figure shrinks away and the question card comes in
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, SHRINK, 28);
  const q = wf(scene, 0, 'twenty');
  const pts = wf(scene, 0, 'points');
  return (
    <>
      <TipFig cx={540 + 1020 * k} cy={520 + 160 * k} R={280 - 130 * k} t={20} sparkAt={wf(scene, 0, 'needle sharp')} label="20°" labelAt={q} />
      <Chip x={1180} y={470} center start={pts} end={SHRINK + 6} color={VIO} size={72}>? points</Chip>
      <QCard w={1800} y={CARD_Y} at={SHRINK + 5} />
      <ChoiceRow x={120} y={CH_Y} start={SHRINK + 12} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'nine'), wf(scene, 4, 'twelve'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'thirty six')];
  return (
    <>
      <TipFig cx={1560} cy={680} R={150} t={20} start={-20} label="20°" labelAt={-10} />
      <QCard w={1800} y={CARD_Y} at={-50} ms={[wf(scene, 1, 'evenly'), wf(scene, 2, 'k'), wf(scene, 2, 'one unbroken'), wf(scene, 3, 'twenty'), wf(scene, 3, 'fewest')]} />
      <ChoiceRow x={120} y={CH_Y} start={-50} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SC: [number, number, number] = [330, 720, 125];
const Asked: SceneComponent = ({ scene }) => {
  const t0 = [wf(scene, 0, 'jump two'), wf(scene, 0, 'jump two', 0, 0, 1)];
  const chords: Ch[] = mk(5, 2, 0, 0, 0, 18, GRN).map((c, j) => ({ ...c, at: [t0[0], t0[1], t0[1] + 28, t0[1] + 56, t0[1] + 84][j] }));
  return (
    <>
      <QCard w={1800} y={CARD_Y} at={-50} />
      <ChoiceRow x={120} y={CH_Y} start={-50} />
      <Star n={5} cx={SC[0]} cy={SC[1]} R={SC[2]} chords={chords} dotsAt={wf(scene, 0, 'five points')} dotR={12} />
      <EqSplit x={560} y={720} size={56} parts={[[W('5 points,'), wf(scene, 0, 'five points')], [W('step 2'), wf(scene, 0, 'step of two')]]} />
      <Chip x={1100} y={540} start={wf(scene, 1, 'fewest')} color={GRN} soft size={50}>fewest points</Chip>
      <Chip x={1100} y={640} start={wf(scene, 1, 'twenty degree')} color={AMB} soft size={50}>tips = 20°</Chip>
      <Chip x={1100} y={740} start={wf(scene, 1, 'one unbroken')} color={VIO} soft size={50}>one unbroken path</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} y={CARD_Y} at={-50} />
    <ChoiceRow x={60} y={620} start={-50} size={50} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: half the far arc ----------
const Arc1: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const far = wf(scene, 1, 'far side');
  const tipLab = wf(scene, 3, 'twenty degree');
  void L2;
  return (
    <>
      <TipFig cx={FC[0]} cy={FC[1]} R={FR} t={20} start={-30} label="20°" labelAt={tipLab} endsAt={wf(scene, 0, 'points')} arcAt={far} />
      {/* L1 */}
      <Label x={40} y={FC[1] + 262} start={wf(scene, 0, 'before')} end={L3} size={48} color={VIO} w={360}>
        <div style={{ textAlign: 'right' }}><V>k</V> steps before</div>
      </Label>
      <Label x={FC[0] + 124} y={FC[1] + 262} start={wf(scene, 0, 'after')} end={L3} size={48} color={VIO}><V>k</V> steps after</Label>
      {/* L3: the rule */}
      <Chip x={1000} y={170} start={wf(scene, 2, 'inscribed')} color={VIO} size={52}>inscribed angle rule</Chip>
      <Label x={1000} y={265} start={wf(scene, 2, 'angle', 0, 0, 1)} size={56}>angle on the circle</Label>
      <Label x={1000} y={340} start={wf(scene, 2, 'half')} size={56} color={GRN}>= half the arc it opens onto</Label>
      {/* L4 */}
      <EqSplit x={1000} y={430} parts={[[T`\text{tip} = 20^\circ`, tipLab]]} />
      <EqSplit x={1000} y={510} parts={[[T`\text{far arc} = 2 \times 20^\circ =`, wf(scene, 3, 'opens')], [T`40^\circ`, wf(scene, 3, 'forty')]]} />
      <Label x={640} y={FC[1] + 262} start={wf(scene, 3, 'forty')} end={wf(scene, 4, 'far arc is')} color={GRN} size={56}>40°</Label>
      {/* L5 */}
      <EqSplit x={1000} y={600} parts={[[T`\dfrac{40}{360} =`, wf(scene, 4, 'forty')], [T`\dfrac{1}{9}`, wf(scene, 4, 'one over nine')]]} />
      <Label x={640} y={FC[1] + 262} start={wf(scene, 4, 'far arc is')} color={GRN} size={56}>1/9 of the circle</Label>
    </>
  );
};

// ---------- solution 1: count ----------
const SEQ9 = [0, 4, 8, 3, 7, 2, 6, 1, 5, 0];
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L8 = at(scene, 7);
  const nine = sq(scene, 5, 'zero four eight three seven two six one five');
  const back = wf(scene, 5, 'back to zero');
  const backEnd = wf(scene, 5, 'back to zero', 2);
  const arr = [nine[1], nine[2], nine[3], nine[4], nine[5], nine[6], nine[7], nine[8], backEnd];
  const chords: Ch[] = SEQ9.slice(0, 9).map((a, j) => {
    const e = arr[j];
    const s = j === 8 ? back : Math.max(L6, e - 14);
    return { a, b: SEQ9[j + 1], at: s, dur: e - s, color: GRN, sw: 6 };
  });
  const visited = f < nine[0] ? 0 : Math.min(9, 1 + arr.filter((a) => f >= a).length);
  const labels: [number, number][] = [[0, wf(scene, 4, 'top')], ...SEQ9.slice(1, 9).map((p, j) => [p, arr[j]] as [number, number])];
  const g3 = wf(scene, 2, 'points');
  const farOn = f >= g3;
  const sideA = wf(scene, 3, 'four on each');
  const arcPath = (i0: number, i1: number, R: number) => {
    const [x0, y0] = pt(9, i0, FC[0], FC[1], R);
    const [x1, y1] = pt(9, i1, FC[0], FC[1], R);
    return `M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`;
  };
  return (
    <>
      {/* base: the tip and the far arc until the 9 points appear */}
      <TipFig cx={FC[0]} cy={FC[1]} R={FR} t={20} start={-30} end={g3 + 6} label="20°" labelAt={-10} arcAt={-10} arcDash endsAt={-10} />
      <Label x={640} y={FC[1] + 262} start={0} end={g3} size={56} color={VIO}>? steps</Label>
      {/* L1 */}
      <Win from={0} to={L3}>
        <EqSplit x={1000} y={200} parts={[[T`\text{far arc} = \dfrac{1}{9}\ \text{of all the steps}`, wf(scene, 0, 'one over nine')]]} size={56} />
        <Chip x={1000} y={360} start={wf(scene, 0, 'groups')} color={GRN} size={56}>points come in 9s</Chip>
      </Win>
      {/* L2 */}
      <Win from={L2} to={L3}>
        {(['9', '18', '27', '36', '…'] as const).map((v, i) => {
          const s = [wf(scene, 1, 'nine'), wf(scene, 1, 'eighteen'), wf(scene, 1, 'twenty seven'), wf(scene, 1, 'thirty six'), wf(scene, 1, 'and so on')][i];
          return <Chip key={v} x={1000 + i * 160} y={460} start={s} color={i === 0 ? GRN : VIO} soft size={64}>{v}</Chip>;
        })}
        <Label x={1000} y={580} start={wf(scene, 1, 'smallest')} size={52} color={GRN}>smallest try</Label>
      </Win>
      {/* the 9-point star from L3 */}
      <Star n={9} dotsAt={g3} dotStep={3} chords={chords} labels={labels} dotR={13} />
      {farOn && f < L5 && (
        <Svg>
          <path d={arcPath(4, 5, FR).replace('A', 'A').replace(' 0 0 1 ', ' 0 0 1 ')} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={ease(f, wf(scene, 2, 'exactly'), 8)} />
        </Svg>
      )}
      {f >= sideA && f < L5 && (
        <Svg>
          <path d={arcPath(0, 4, FR + 28)} fill="none" stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={ease(f, sideA, 10)} />
          <path d={arcPath(5, 9, FR + 28)} fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" opacity={ease(f, sideA + 6, 10)} />
        </Svg>
      )}
      {/* L3 */}
      <Win from={L3} to={L4}>
        <EqSplit x={1000} y={230} parts={[[W('each step'), wf(scene, 2, 'each step')], [T`40^\circ`, wf(scene, 2, 'forty')]]} size={60} />
        <Label x={1000} y={340} start={wf(scene, 2, 'exactly')} size={52} color={GRN}>far arc = exactly one step</Label>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L6}>
        <EqSplit x={1000} y={230} parts={[[T`9 - 1 =`, wf(scene, 3, 'nine')], [T`8\ \text{steps}`, wf(scene, 3, 'eight')]]} size={60} />
        <EqSplit x={1000} y={330} parts={[[T`8 = 4`, wf(scene, 3, 'four on')], [T`+\ 4`, wf(scene, 3, 'each side')]]} size={60} />
        <EqSplit x={1000} y={440} parts={[[T`\text{step size } ${KT} =`, wf(scene, 3, 'step size')], [T`4`, wf(scene, 3, 'is four', 1)]]} size={60} lastColor={GRN} />
      </Win>
      <Label x={FC[0] + FR + 62} y={FC[1] - 30} start={sideA} end={L5} size={52} color={VIO}>4</Label>
      <Label x={FC[0] - FR - 98} y={FC[1] - 30} start={sideA + 6} end={L5} size={52} color={AMB}>4</Label>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <Chip x={1000} y={560} start={wf(scene, 4, 'jump four')} color={VIO} size={56}>jump 4 each time</Chip>
        <Label x={FC[0] + 56} y={FC[1] - FR - 20} start={wf(scene, 4, 'top')} size={48} color={GRN}>start</Label>
      </Win>
      {/* L6 */}
      <Win from={L6} to={L8}>
        <EqSplit x={1000} y={260} parts={[[W('visited:'), nine[0]], [T`${Math.max(1, visited)} \text{ of } 9`, nine[0]]]} size={60} />
        <Chip x={1000} y={400} start={wf(scene, 5, 'every point')} color={GRN} soft size={56}>every point ✓</Chip>
        <Chip x={1000} y={520} start={wf(scene, 5, 'one unbroken')} color={GRN} size={56}>one unbroken path</Chip>
      </Win>
      {/* L8 */}
      <Big x={1440} y={400} start={wf(scene, 7, 'nine', 0, 2)} value="9" sub="points" />
      <ChoiceRow x={900} y={680} start={wf(scene, 7, 'nine', 0, 2)} greenAt={wf(scene, 7, 'nine', 0, 2)} size={48} />
      <Chime start={lineEnd(scene, 7)} />
    </>
  );
};

// ---------- solution 2: the pencil ----------
const Pencil: React.FC<{ x: number; y: number; ang: number }> = ({ x, y, ang }) => (
  <g transform={`translate(${x} ${y}) rotate(${(ang * 180) / Math.PI + 180}) scale(0.6)`}>
    <polygon points="0,0 34,-14 34,14" fill="#f2c9a0" stroke={INK} strokeWidth={3} />
    <polygon points="0,0 12,-5 12,5" fill={INK} />
    <rect x={34} y={-14} width={90} height={28} fill={AMB} stroke={INK} strokeWidth={3} />
    <rect x={124} y={-14} width={20} height={28} fill="#e8eaf1" stroke={INK} strokeWidth={3} />
    <rect x={144} y={-14} width={22} height={28} rx={8} fill={RED} stroke={INK} strokeWidth={3} />
  </g>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const t1 = wf(scene, 0, 'trace');
  const t3a = wf(scene, 2, 'lap');
  const t3b = wf(scene, 2, 'full turn') + 6;
  const t6a = wf(scene, 5, 'forty');
  const t6b = wf(scene, 5, 'full turns') + 6;
  const keys = [t1, L2 - 10, t3a, t3b, t6a - 1, t6a, t6b];
  const u = f <= keys[0] ? 0 : ((): number => {
    for (let i = 0; i < keys.length - 1; i++) {
      if (f < keys[i + 1]) {
        const o = [0, 1, 1, 9, 9, 0, 9];
        return o[i] + (o[i + 1] - o[i]) * ((f - keys[i]) / (keys[i + 1] - keys[i]));
      }
    }
    return 9;
  })();
  const P = (i: number) => pt(9, i);
  const j = Math.min(8, Math.floor(u));
  const fr = u - j;
  const a = P(SEQ9[j]);
  const b = P(SEQ9[j + 1]);
  const px = a[0] + (b[0] - a[0]) * fr;
  const py = a[1] + (b[1] - a[1]) * fr;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  // the turn at point 4 (L2)
  const V4 = P(4);
  const din = Math.atan2(P(4)[1] - P(0)[1], P(4)[0] - P(0)[0]);
  const dout = Math.atan2(P(8)[1] - P(4)[1], P(8)[0] - P(4)[0]);
  const dl = ((dout - din + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
  const tr = 70;
  const turnS = [V4[0] + tr * Math.cos(din), V4[1] + tr * Math.sin(din)];
  const turnE = [V4[0] + tr * Math.cos(din + dl * ease(f, wf(scene, 1, 'swings'), 20)), V4[1] + tr * Math.sin(din + dl * ease(f, wf(scene, 1, 'swings'), 20))];
  // faint dot orbiting inside (L3)
  const orb = rad(-90 + 160 * u);
  const laps = [2.25, 4.5, 6.75, 9];
  const inL6 = f >= t6a - 1 && f < L7 + 20;
  const inL3 = f >= L3 && f < L4;
  const rowW = 1000;
  return (
    <>
      <Star n={9} dotsAt={-10} chords={Array.from({ length: 9 }, (_, i) => ({ a: SEQ9[i], b: SEQ9[i + 1], at: -10, dur: 1, color: '#dfe3ee', sw: 6 }))} dotR={11} />
      <Svg>
        {Array.from({ length: 9 }, (_, i) => {
          const p = Math.max(0, Math.min(1, u - i));
          if (p <= 0) return null;
          const q = P(SEQ9[i]);
          const e = P(SEQ9[i + 1]);
          return <line key={i} x1={q[0]} y1={q[1]} x2={q[0] + (e[0] - q[0]) * p} y2={q[1] + (e[1] - q[1]) * p} stroke={GRN} strokeWidth={8} strokeLinecap="round" />;
        })}
        {f >= L2 && f < L3 + 20 && <path d={`M ${turnS[0]} ${turnS[1]} A ${tr} ${tr} 0 0 ${dl > 0 ? 1 : 0} ${turnE[0]} ${turnE[1]}`} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" />}
        {inL3 && <circle cx={FC[0] + 0.5 * FR * Math.cos(orb)} cy={FC[1] + 0.5 * FR * Math.sin(orb)} r={16} fill={VIO} opacity={0.45 * ease(f, t3a, 10)} />}
        {f >= t1 && f < L7 && <Pencil x={px} y={py} ang={ang} />}
      </Svg>
      {/* L2 */}
      <Win from={L2} to={L4}>
        <EqSplit x={rowW} y={240} parts={[[T`180^\circ`, wf(scene, 1, 'hundred')], [T`- 20^\circ =`, wf(scene, 1, 'minus')], [T`160^\circ`, wf(scene, 1, 'sixty')]]} size={64} lastColor={AMB} />
      </Win>
      {/* L3 */}
      <Win from={L3} to={L4}>
        <Label x={rowW} y={400} start={wf(scene, 2, 'lap')} size={52} w={860}>laps around the center: <V>k</V></Label>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Star n={5} cx={1500} cy={330} R={110} dotR={10} dotsAt={wf(scene, 3, 'five point')} chords={mk(5, 2, 0, wf(scene, 3, 'five point'), 6, 10, GRN, 5)} />
        <Wedge n={5} i={0} j1={2} j2={3} at={wf(scene, 3, 'thirty six')} r={46} cx={1500} cy={330} R={110} />
        <Label x={1640} y={190} start={wf(scene, 3, 'thirty six')} size={56} color="#d98200">36°</Label>
        <EqSplit x={rowW} y={500} parts={[[T`180^\circ - 36^\circ =`, wf(scene, 3, 'thirty six')], [T`144^\circ`, wf(scene, 3, 'forty four')]]} size={56} />
        <EqSplit x={rowW} y={590} parts={[[T`5 \times 144^\circ =`, wf(scene, 3, 'five', 0, 0, 1)], [T`720^\circ`, wf(scene, 3, 'twenty')]]} size={56} />
        <Chip x={rowW} y={690} start={wf(scene, 3, 'two laps')} color={GRN} size={52}>2 full turns · 2 laps</Chip>
      </Win>
      {/* L5 */}
      <Win from={L5} to={L6}>
        <EqSplit x={rowW} y={240} parts={[[T`\text{points} \times`, wf(scene, 4, 'points')], [T`160^\circ`, wf(scene, 4, 'sixty')], [T`= \text{whole turns}`, wf(scene, 4, 'whole')]]} size={56} />
        <EqSplit x={rowW} y={330} parts={[[T`160^\circ =`, wf(scene, 4, 'sixty', 0, 0, 1)], [T`\dfrac{4}{9}\ \text{turn}`, wf(scene, 4, 'four ninths')]]} size={56} />
        {Array.from({ length: 8 }, (_, i) => (
          <NumDot key={i} x={rowW + i * 92} y={520} start={wf(scene, 4, 'four ninths') + i * 3} color="#9aa3b5">{String(i + 1)}</NumDot>
        ))}
        <NumDot x={rowW + 8 * 92} y={520} start={wf(scene, 4, 'nine')} color={OK} fill>9</NumDot>
      </Win>
      {/* L6 */}
      <Win from={L6} to={L7}>
        <EqSplit x={rowW} y={220} parts={[[T`9 \times 160^\circ =`, nineAt(scene)], [T`1440^\circ`, wf(scene, 5, 'forty')]]} size={56} />
        <EqSplit x={rowW} y={310} parts={[[T`= 4 \times 360^\circ`, wf(scene, 5, 'exactly four', 1)]]} size={56} />
        <Chip x={rowW} y={420} start={wf(scene, 5, 'exactly four', 1)} color={GRN} size={52}>4 full turns · 4 laps</Chip>
        <Svg>
          {laps.map((lp, i) => (
            <circle key={i} cx={rowW + 40 + i * 90} cy={560} r={30} fill={inL6 && u >= lp - 0.001 ? GRN : '#fff'} stroke={GRN} strokeWidth={6} />
          ))}
        </Svg>
        <Chip x={rowW} y={620} start={wf(scene, 5, 'nine points')} color={VIO} soft size={52}>9 points, step 4</Chip>
      </Win>
      {/* L7 */}
      <Win from={L7} to={INF}>
        <Chip x={rowW} y={240} start={wf(scene, 6, 'when')} color={VIO} size={56}>When to use it</Chip>
        <Label x={rowW} y={360} start={wf(scene, 6, 'turns are')} size={54} w={860}>turns easy to add,</Label>
        <Label x={rowW} y={440} start={wf(scene, 6, 'but the')} size={54} w={860} color={GRN}>arcs hard to see</Label>
      </Win>
    </>
  );
};
const nineAt = (scene: Scene) => wf(scene, 5, 'nine times');

// ---------- traps ----------
const TrapHead: React.FC<{ items: { v: string; from: number; to: number; at: number }[] }> = ({ items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        if (f < it.at) return null;
        const active = f >= it.from && f < it.to;
        return (
          <div key={i} style={{ position: 'absolute', left: 1000 + i * 190, top: 130, width: 160, textAlign: 'center', borderRadius: 24, padding: '6px 0', fontSize: 64, fontWeight: 900, background: active ? RED : '#fff', color: active ? '#fff' : RED, border: `5px solid ${RED}`, opacity: (active ? 1 : 0.4) * ease(f, it.at, 8), transform: `scale(${pop(f, it.at)})` }}>
            {it.v}
          </div>
        );
      })}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const evens = mk(18, 8, 0, w(1, 'land'), 10, 12, '#0cc281', 6);
  const odds = mk(18, 8, 1, w(1, 'two separate'), 2, 12, VIO, 6);
  const sixteen = (j: number) => mk(36, 16, j, w(4, 'four separate') + j * 14, 1, 14, [GRN, VIO, AMB, BLU][j], 3);
  const stars36 = [0, 1, 2, 3].flatMap(sixteen);
  const tipChords = (n: number, k: number, t: number): Ch[] => [{ a: 0, b: k, at: t, dur: 12, color: INK, sw: 6 }, { a: 0, b: n - k, at: t, dur: 12, color: INK, sw: 6 }];
  return (
    <>
      <TrapHead items={[
        { v: '18', from: 0, to: L(3), at: w(0, 'eighteen') },
        { v: '36', from: L(3), to: L(5), at: w(3, 'thirty six') },
        { v: '12', from: L(5), to: L(6), at: w(5, 'twelve') },
        { v: '20', from: L(6), to: INF, at: w(6, 'twenty') },
      ]} />
      {/* 18 */}
      <Win from={0} to={L(3)}>
        <Star n={18} dotsAt={w(0, 'eighteen points')} dotR={9} chords={[...tipChords(18, 8, w(0, 'step of eight')).map((c) => ({ ...c, color: '#0cc281' })), ...evens, ...odds]} />
        <Wedge n={18} i={0} j1={8} j2={10} at={w(0, 'twenty degrees')} label="20°" r={80} />
      </Win>
      <Win from={0} to={L(2)}>
        <EqSplit x={1000} y={240} parts={[[W('18 points,'), w(0, 'eighteen points')], [W('step 8'), w(0, 'step of eight', 2)]]} size={56} />
        <Chip x={1000} y={350} start={w(1, 'even')} color={RED} soft size={50}>jumps land on even points</Chip>
        <Chip x={1000} y={460} start={w(1, 'nine of them')} color={VIO} soft size={50}>9 jumps, then it closes</Chip>
        <Label x={1000} y={580} start={w(1, 'two separate')} size={64} color={RED} weight={900}>2 separate stars</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={1000} y={260} parts={[[T`18 =`, w(2, 'eighteen')], [T`360 \div 20`, w(2, 'three hundred')]]} size={60} />
        <Label x={1000} y={480} start={w(2, 'dividing')} size={52} color={RED}>uses the tip as the turn</Label>
      </Win>
      {/* 36 */}
      <Win from={L(3)} to={L(5)}>
        <Star n={36} dotsAt={w(3, 'thirty six')} dotR={6} hot={Array.from({ length: 9 }, (_, i) => i * 4)} hotAt={w(3, 'every fourth')} chords={[...tipChords(36, 16, w(3, 'step of sixteen')), ...stars36]} />
        <Wedge n={36} i={0} j1={16} j2={20} at={w(3, 'twenty degree')} end={w(4, 'four separate')} label="20°" r={80} />
        <EqSplit x={1000} y={240} parts={[[W('36 points,'), w(3, 'thirty six')], [W('step 16'), w(3, 'sixteen')]]} size={56} />
        <Label x={1000} y={350} start={w(3, 'every fourth')} size={52} color={AMB}>hits only every 4th point</Label>
        <Label x={1000} y={470} start={w(4, 'four separate')} size={64} color={RED} weight={900}>4 separate stars</Label>
        <Label x={1000} y={570} start={w(4, 'nine point')} size={52} color={VIO}>9 points each</Label>
      </Win>
      {/* 12 */}
      <Win from={L(5)} to={L(6)}>
        <Star n={12} dotsAt={w(5, 'twelve points')} dotR={11} chords={mk(12, 5, 0, w(5, 'one path'), 5, 10, GRN, 6)} />
        <Wedge n={12} i={0} j1={5} j2={7} at={w(5, 'thirty degrees')} label="30°" r={80} />
        <EqSplit x={1000} y={240} parts={[[W('12 points,'), w(5, 'twelve points')], [W('step 5'), w(5, 'step of five', 2)]]} size={56} />
        <EqSplit x={1000} y={360} parts={[[T`30^\circ`, w(5, 'thirty')], [T`\neq 20^\circ`, w(5, 'thirty degrees', 1)]]} size={64} lastColor={RED} />
      </Win>
      {/* 20 */}
      <Win from={L(6)} to={INF}>
        <Star n={20} dotsAt={w(6, 'twenty')} dotR={10} chords={mk(20, 9, 0, w(7, 'closest'), 3, 8, GRN, 5)} />
      </Win>
      <Win from={L(6)} to={L(7)}>
        <EqSplit x={1000} y={260} parts={[[T`20^\circ \to 20 \text{ points?}`, w(6, 'twenty')]]} size={60} />
        <Strike x={990} y={296} w={620} start={w(6, 'number of points')} />
      </Win>
      <Win from={L(7)} to={INF}>
        <Wedge n={20} i={0} j1={9} j2={11} at={w(7, 'eighteen')} label="18°" r={80} />
        <EqSplit x={1000} y={240} parts={[[W('20 points,'), w(7, 'twenty points')], [W('closest step 9'), w(7, 'nine')]]} size={56} />
        <EqSplit x={1000} y={360} parts={[[T`18^\circ`, w(7, 'eighteen')], [T`\neq 20^\circ`, w(7, 'eighteen degrees', 1)]]} size={64} lastColor={RED} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const VarText: React.FC<{ cues: number[]; twelve: number }> = ({ cues, twelve }) => {
  const f = useCurrentFrame();
  const row = (y: number, s: number, c: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 60, top: y, whiteSpace: 'nowrap', fontSize: 54, fontWeight: 800, opacity: ease(f, s, 10), transform: `translateY(${(1 - ease(f, s, 12)) * 14}px)` }}>{c}</div>
  );
  return (
    <>
      {row(250, cues[0], 'Points evenly spaced on a circle,')}
      {row(340, cues[1], 'one unbroken path.')}
      {row(430, cues[2], <>Each tip is <span style={{ opacity: ease(f, twelve, 8), color: '#d98200', fontWeight: 900 }}>12°</span>.</>)}
      {row(520, cues[3], 'Fewest number of points?')}
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarText cues={[wf(scene, 0, 'same kind'), wf(scene, 0, 'one unbroken'), wf(scene, 0, 'each'), wf(scene, 1, 'fewest')]} twelve={wf(scene, 0, 'twelve')} />
    <TipFig cx={1400} cy={540} R={250} t={12} label="12°" labelAt={wf(scene, 0, 'twelve')} start={-20} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={-30} color={GRN} size={56}>Your turn!</Chip>
    <VarText cues={[-30, -30, -30, -30]} twelve={-30} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const p15 = w(2, 'fifteen points');
  const seq = cyc(15, 7, 0);
  const t0 = L4 + 12;
  const chords = mk(15, 7, 0, t0, 7, 8, GRN, 6);
  const visited = Math.min(15, 1 + Math.floor(Math.max(0, f - t0) / 7));
  const end = lineEnd(scene, 5);
  void seq;
  return (
    <>
      {/* L1-L2: the tip and the far arc */}
      <TipFig cx={FC[0]} cy={FC[1]} R={FR} t={12} start={-30} end={p15 + 4} label="12°" labelAt={-10} arcAt={w(0, 'far arc')} />
      <Label x={640} y={FC[1] + 262} start={w(0, 'twenty four')} end={p15} size={56} color={GRN}>24°</Label>
      <EqSplit x={1000} y={170} parts={[[T`\text{far arc} = 2 \times 12^\circ =`, w(0, 'twelve degree')], [T`24^\circ`, w(0, 'twenty four')]]} size={56} />
      <Win from={L2} to={L6}>
        <EqSplit x={1000} y={270} parts={[[T`\dfrac{24}{360} =`, w(1, 'twenty four')], [T`\dfrac{1}{15}`, w(1, 'over fifteen', 1)]]} size={60} />
        <Chip x={1000} y={440} start={w(1, 'groups')} color={GRN} size={56}>points come in 15s</Chip>
      </Win>
      {/* L3: the 15 points */}
      <Star n={15} dotsAt={p15} dotStep={2} dotR={12} chords={chords} />
      {f >= p15 && f < L4 && (
        <Svg>
          <path d={`M ${pt(15, 7)[0]} ${pt(15, 7)[1]} A ${FR} ${FR} 0 0 0 ${pt(15, 8)[0]} ${pt(15, 8)[1]}`} fill="none" stroke={GRN} strokeWidth={16} strokeLinecap="round" opacity={ease(f, w(2, 'one step'), 8)} />
        </Svg>
      )}
      <Win from={L3} to={L4}>
        <EqSplit x={1000} y={560} parts={[[T`15 - 1 =`, w(2, 'fourteen', 0, -8)], [T`14 =`, w(2, 'fourteen')], [T`7 + 7`, w(2, 'seven')]]} size={56} />
        <Chip x={1000} y={660} start={w(2, 'seven', 0, 0, 1)} color={VIO} size={56}>step 7</Chip>
      </Win>
      {/* L4 */}
      <Win from={L4} to={L6}>
        <EqSplit x={1000} y={560} parts={[[W('visited:'), t0], [T`${visited} \text{ of } 15`, t0]]} size={56} />
        <Chip x={1000} y={660} start={w(3, 'one unbroken')} color={GRN} size={56}>one unbroken path ✓</Chip>
      </Win>
      <Big x={1440} y={470} start={w(5, 'fifteen', 0, 2)} value="15" sub="points" />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={190} center start={wf(scene, 0, 'tip angle')} end={L2} size={72} weight={900}>Tip angle = half the far arc</Label>
      <Label x={960} y={320} center start={wf(scene, 0, 'turn that')} end={L2} size={60} color={C.muted}>turn the arc into</Label>
      <Chip x={960} y={450} center start={wf(scene, 0, 'fraction')} end={L2} color={GRN} size={62}>a fraction of the circle</Chip>
      <Label x={960} y={190} center start={wf(scene, 1, 'check')} end={L3 + 400} size={72} weight={900} color={GRN}>Check the one-path rule</Label>
      <Label x={960} y={320} center start={wf(scene, 1, 'because')} end={L3 + 400} size={60}>some steps split the points</Label>
      <Chip x={960} y={450} center start={wf(scene, 1, 'separate')} end={L3 + 400} color={VIO} soft size={62}>into separate stars</Chip>
      <Win from={wf(scene, 1, 'separate')} to={L3 + 400}>
        <Star n={18} cx={1560} cy={660} R={120} dotR={6} dotsAt={wf(scene, 1, 'separate')} chords={[...mk(18, 8, 0, wf(scene, 1, 'separate'), 2, 8, '#0cc281', 4), ...mk(18, 8, 1, wf(scene, 1, 'separate') + 20, 2, 8, VIO, 4)]} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep shining!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-arc': Arc1,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the zoomed tip, a bold 20° and a few "?" dots. No star, no count, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Needle-', 'Sharp.', <span key="u" style={{ color: RED }}>How Many?</span>]}>
    <div style={{ position: 'relative', width: 680, height: 640 }}>
      <TipFig cx={340} cy={370} R={230} t={20} start={-20} label="20°" labelAt={-10} lsz={110} w={680} h={640} />
      <Svg w={680} h={640}>
        {[84, 122, 240, 285, 330].map((d, i) => {
          const a = rad(-90 + d);
          const x = 340 + 230 * Math.cos(a);
          const y = 370 + 230 * Math.sin(a);
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={36} fill="#fff" stroke={VIO} strokeWidth={6} />
              <text x={x} y={y + 2} fontSize={56} fontWeight={900} fill={VIO} textAnchor="middle" dominantBaseline="central">?</text>
            </g>
          );
        })}
      </Svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
