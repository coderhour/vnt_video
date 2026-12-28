import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage, StageSize } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-noon-to-midnight-angles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN_C = C.primary;
const HOUR_C = C.violet;
const OK = C.green;
const RED = C.red;
const INK = C.ink;
const HALF5 = T`5\dfrac{1}{2}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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

const W = (t: string) => <span>{t}</span>;
type Part = [string | React.ReactNode, number];
/** Several parts on one line (y = top of a plain row; a tall fraction overflows evenly up and down), each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: size * 1.25, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; right?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, right = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${right ? '-100%' : center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);


// ---------- the clock (t = minutes after noon drives both hands) ----------
const polar = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};
/** t runs from t0 to each [frame, value], taking `dur` frames. */
const tw = (f: number, t0: number, keys: [number, number, number?][]) => {
  let v = t0, prev = t0;
  for (const [fr, val, dur = 30] of keys) {
    v += ease(f, fr, dur) * (val - prev);
    prev = val;
  }
  return v;
};
/** The smaller wedge at t: start angle and sweep, clockwise. */
const small = (t: number) => {
  const h = (t / 2) % 360, d = (5.5 * t) % 360;
  return d <= 180 ? { from: h, sweep: d } : { from: (6 * t) % 360, sweep: 360 - d };
};
type Wedge = { from: number; sweep: number; color: string; op?: number; label?: string };
type Rim = { m: number; at: number; color: string; label?: string };
const Clock: React.FC<{ cx: number; cy: number; R: number; t: number; wedge?: Wedge | null; arcs?: number; rim?: Rim[] }> = ({ cx, cy, R, t, wedge, arcs, rim = [] }) => {
  const f = useCurrentFrame();
  const hp = polar(cx, cy, R * 0.5, t / 2), mp = polar(cx, cy, Math.min(R * 0.76, R - 78), 6 * t);
  const arc = (r: number, from: number, sweep: number) => {
    const a = polar(cx, cy, r, from), b = polar(cx, cy, r, from + sweep);
    return `${a[0]} ${a[1]} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${b[0]} ${b[1]}`;
  };
  const wr = R * 0.44;
  const lp = wedge ? polar(cx, cy, R + 82, wedge.from + wedge.sweep / 2) : [0, 0];
  const s = small(t);
  return (
    <Stage>
      <circle cx={cx} cy={cy} r={R} fill={C.card} stroke={INK} strokeWidth={8} />
      {range(60).map((i) => {
        const a = polar(cx, cy, R - (i % 5 === 0 ? 18 : 11), i * 6), b = polar(cx, cy, R - 2, i * 6);
        return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i % 5 === 0 ? INK : C.muted} strokeWidth={i % 5 === 0 ? 5 : 2.5} />;
      })}
      {range(12).map((i) => {
        if (R < 215 && i % 3 !== 2) return null; // a small face shows only 3, 6, 9, 12, still at 48 px
        const p = polar(cx, cy, R - 50, (i + 1) * 30);
        return <text key={i} x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={800} fontSize={Math.max(48, Math.round(R * 0.18))} fill={INK} textAnchor="middle" dominantBaseline="central">{i + 1}</text>;
      })}
      {wedge && wedge.sweep > 0.2 && (
        <g opacity={wedge.op ?? 1}>
          {wedge.sweep >= 359.5
            ? <circle cx={cx} cy={cy} r={wr} fill={wedge.color} fillOpacity={0.3} stroke={wedge.color} strokeWidth={5} />
            : <path d={`M ${cx} ${cy} L ${arc(wr, wedge.from, wedge.sweep)} Z`} fill={wedge.color} fillOpacity={0.3} stroke={wedge.color} strokeWidth={5} strokeLinejoin="round" />}
          {wedge.label && <text x={lp[0]} y={lp[1]} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={wedge.color} textAnchor="middle" dominantBaseline="central">{wedge.label}</text>}
        </g>
      )}
      {arcs !== undefined && f >= arcs && (
        <g opacity={ease(f, arcs, 10)} fill="none" strokeLinecap="round">
          <path d={`M ${arc(R * 0.4, s.from + s.sweep + 6, 348 - s.sweep)}`} stroke={C.muted} strokeWidth={7} strokeDasharray="4 16" />
          <path d={`M ${arc(R * 0.4, s.from, s.sweep)}`} stroke={C.amber} strokeWidth={16} />
        </g>
      )}
      <line x1={cx} y1={cy} x2={hp[0]} y2={hp[1]} stroke={HOUR_C} strokeWidth={R * 0.075} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={mp[0]} y2={mp[1]} stroke={MIN_C} strokeWidth={R * 0.042} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={R * 0.055} fill={INK} />
      {rim.map(({ m, at: a, color, label }) => {
        if (f < a) return null;
        const p = polar(cx, cy, R, m * 6), q = polar(cx, cy, R + 66, m * 6);
        return (
          <g key={m} opacity={ease(f, a, 8)}>
            <circle cx={p[0]} cy={p[1]} r={20} fill={color} stroke="#fff" strokeWidth={5} />
            {label && <text x={q[0]} y={q[1]} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={color} textAnchor="middle" dominantBaseline="central">{label}</text>}
          </g>
        );
      })}
    </Stage>
  );
};

/** Noon to midnight as one line: filled dot at noon, open dot at midnight, and a dot every `step` minutes from `dots` on. */
const Day: React.FC<{ y: number; start?: number; mid?: number; step?: number; dots?: number; span?: number }> = ({ y, start = -99, mid = start, step = 0, dots = INF, span = 40 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const x0 = 400, x1 = 1440, X = (m: number) => x0 + ((x1 - x0) * m) / 720;
  const n = step ? 720 / step : 0;
  return (
    <>
      <Stage>
        <line x1={x0} y1={y} x2={x0 + (x1 - x0) * ease(f, start, Math.max(12, mid - start))} y2={y} stroke="#b9c0cf" strokeWidth={8} />
        {range(n).map((k) => {
          const a = dots + (k * span) / n;
          return f >= a && <circle key={k} cx={X(k * step)} cy={y} r={8 * Math.min(1.2, pop(f, Math.round(a)))} fill={OK} />;
        })}
        <circle cx={x0} cy={y} r={16} fill={f >= dots ? OK : INK} />
        {f >= mid && <circle cx={x1} cy={y} r={15} fill={C.bg} stroke={INK} strokeWidth={7} opacity={ease(f, mid, 8)} />}
      </Stage>
      <Label x={375} y={y - 30} start={start} right>12:00 noon</Label>
      <Label x={1470} y={y - 30} start={mid} center={false}>12:00 midnight</Label>
    </>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const mk = (i: number, c: React.ReactNode) => (m[i] === undefined ? <span>{c}</span> : <Mark on={m[i]}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.3 }}>
      From 12:00 noon {mk(0, 'up to but not including')} 12:00 midnight, there are {mk(1, '720 times')} that are an exact number of minutes (12:00, 12:01, and so on). At how many of these times is the {mk(2, 'smaller angle')} between the hour hand and the minute hand a {mk(3, 'multiple of 10°')}? (Count 0° as a multiple of 10°.)
    </div>
  );
};
const VAL = ['12', '24', '36', '72', '144'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, pulses = [], greenAt = INF, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap' }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.violet }}>{'ABCDE'[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** The shared countdown, a bit smaller so it fits under a full-width question card. */
const Ring: React.FC<{ scene: Scene; x: number; y: number }> = ({ scene, x, y }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: `${x}px ${y}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = tw(f, 0, range(7).map((k): [number, number, number] => [16 + k * 22, k + 1, 8]));
  return (
    <>
      <Clock cx={540} cy={490} R={300} t={t} />
      {['ten', 'twenty', 'thirty'].map((w, i) => <Chip key={w} x={1080 + i * 270} y={300} center start={wf(scene, 0, w)} color={C.violet} size={80}>{(i + 1) * 10}°</Chip>)}
      <Label x={1350} y={510} start={wf(scene, 0, 'how often')} size={130} weight={900} color={RED}>how often?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={320} cy={365} R={225} t={0} />
    <QCard x={610} y={120} w={1250} m={[wf(scene, 1, 'but'), wf(scene, 2, 'seven'), wf(scene, 3, 'smaller'), wf(scene, 3, 'multiple')]} />
    <Day y={665} start={wf(scene, 1, 'noon')} mid={wf(scene, 1, 'midnight')} />
    <Chip x={920} y={624} center start={wf(scene, 2, 'seven')} color={C.violet}>720 times</Chip>
    <ChoiceRow x={475} y={738} pulses={['twelve', 'twenty', 'thirty', 'seventy', 'one'].map((w) => wf(scene, 4, w))} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const yes = wf(scene, 0, 'yes');
  const row: [string, number][] = [['0°', wf(scene, 0, 'zero')], ['10°', wf(scene, 0, 'zero ten', 1)], ['20°', wf(scene, 0, 'twenty')], ['…', wf(scene, 0, 'all the way')], ['180°', wf(scene, 0, 'one hundred')]];
  const L2 = at(scene, 1);
  return (
    <>
      <Clock cx={320} cy={365} R={225} t={tw(f, 0, [[L2, 7, 24]])} arcs={wf(scene, 1, 'short')} />
      <QCard x={610} y={120} w={1250} m={[INF, INF, L2, 0]} />
      {row.map(([s, a], i) => (
        <Chip key={i} x={500 + i * 230} y={624} center start={a} end={L2} color={i === 0 && f >= yes ? OK : C.violet} soft={!(i === 0 && f >= yes)} size={52}>{s}{i === 0 && f >= yes ? ' ✓' : ''}</Chip>
      ))}
      <Chip x={960} y={624} center start={wf(scene, 1, 'short')} color={C.amber} size={52}>smaller angle = the short way around</Chip>
      <ChoiceRow x={475} y={738} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={120} w={1800} />
    <Clock cx={265} cy={630} R={190} t={0} />
    <ChoiceRow x={500} y={590} gap={14} />
    <Ring scene={scene} x={1660} y={640} />
  </>
);

const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'makes'), b = wf(scene, 2, 'moves'), L3 = at(scene, 2);
  const t = tw(f, 0, [[a, 60, 66], [b, 120, 60]]);
  const wedge: Wedge | null = f < L3
    ? { from: 0, sweep: 6 * t, color: MIN_C, op: ease(f, a, 6) }
    : { from: 30, sweep: Math.max(0, t / 2 - 30), color: HOUR_C, label: f >= wf(scene, 2, 'thirty') ? '30°' : undefined };
  const X = 900;
  return (
    <>
      <Clock cx={450} cy={490} R={290} t={t} wedge={wedge} />
      <EqSplit x={X} y={155} size={76} color={MIN_C} parts={[[T`360^\circ`, wf(scene, 0, 'three')], [T`\div\, 60`, wf(scene, 0, 'in sixty')], [T`= 6^\circ`, wf(scene, 1, 'six')], [W('per minute'), wf(scene, 1, 'every')]]} />
      <EqSplit x={X} y={337} size={68} color={HOUR_C} parts={[[T`30^\circ`, wf(scene, 2, 'thirty')], [T`\div\, 60`, wf(scene, 2, 'in sixty')], [T`= \dfrac{1}{2}{}^{\circ}`, wf(scene, 2, 'half')], [W('per minute'), wf(scene, 2, 'a minute')]]} />
      <Label x={X} y={505} center={false} start={wf(scene, 3, 'gains')} size={56}>The minute hand gains</Label>
      <EqSplit x={X} y={640} size={72} parts={[[T`6`, wf(scene, 3, 'six')], [T`-\;\dfrac{1}{2}`, wf(scene, 3, 'minus')], [T`= 5\dfrac{1}{2}{}^{\circ}`, wf(scene, 3, 'five')], [W('per minute'), wf(scene, 3, 'per')]]} />
    </>
  );
};

const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const go = wf(scene, 1, 'forty'), t190 = wf(scene, 2, 'one hundred ninety'), t170 = wf(scene, 3, 'one hundred seventy');
  const t = tw(f, 0, [[go, 100, 62]]);
  const wedge: Wedge | null = f < t190 ? null
    : f < t170 ? { from: 50, sweep: 190, color: RED, label: '190°', op: ease(f, t190, 10) }
    : { ...small(100), color: OK, label: '170°', op: ease(f, t170, 8) };
  const X = 960;
  return (
    <>
      <Clock cx={480} cy={455} R={265} t={t} wedge={wedge} />
      <Label x={480} y={760} start={wf(scene, 0, 'start')} end={go} size={60}>12:00, together</Label>
      <Label x={480} y={760} start={go + 60} size={60}>1:40</Label>
      <EqSplit x={X} y={170} size={72} parts={[[W('gain ='), wf(scene, 0, 'gained')], [T`${HALF5}\,t`, wf(scene, 0, 'five')]]} lastColor={C.violet} />
      <EqSplit x={X} y={360} size={64} parts={[[T`${HALF5} \times 100`, wf(scene, 1, 'one hundred')], [T`= 550`, wf(scene, 1, 'five')]]} />
      <EqSplit x={X} y={530} size={66} color={RED} parts={[[T`550 - 360`, wf(scene, 2, 'three')], [T`= 190`, t190], [T`> 180`, wf(scene, 2, 'more')]]} />
      <EqSplit x={X} y={660} size={66} color={OK} parts={[[T`360`, wf(scene, 3, 'three')], [T`-\; 190`, wf(scene, 3, 'minus')], [T`= 170^\circ`, t170]]} />
    </>
  );
};

const Turns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = wf(scene, 0, 'took'), g2 = wf(scene, 0, 'subtracted');
  const glow = (a: number, tex: string) => (
    <span style={{ background: `rgba(245,159,10,${0.35 * ease(f, a, 10)})`, borderRadius: 14, padding: '12px 12px 2px' }}><Tex tex={tex} size={72} /></span>
  );
  const X = 900;
  return (
    <>
      <Clock cx={430} cy={455} R={265} t={100} wedge={{ ...small(100), color: OK, label: '170°' }} />
      <Label x={430} y={760} start={-20} size={60}>1:40</Label>
      <EqSplit x={X} y={140} parts={[[T`550`, -20], [glow(g1, T`-\,360`), -20], [T`= 190`, -20]]} size={72} />
      <EqSplit x={X} y={250} parts={[[glow(g2, T`360\,-`), -20], [T`190 = 170`, -20]]} size={72} />
      <Chip x={X} y={385} start={at(scene, 1)} color={C.amber} size={56}>360 ends in 0 ✓</Chip>
      <Label x={X} y={490} center={false} start={wf(scene, 1, 'neither')} size={54} w={960}>So neither step can make or break a multiple of 10.</Label>
      <Card x={X - 20} y={643} w={960} h={190} start={wf(scene, 2, 'five') - 6} color={C.violet} />
      <EqSplit x={X + 20} y={701} size={60} color={C.violet} parts={[[T`${HALF5}\,t`, wf(scene, 2, 'five')], [W('a multiple of 10?'), wf(scene, 2, 'a multiple')]]} />
    </>
  );
};

/** "A is a multiple of n" row; `off` = the frame where the 11 is greyed out. */
const Mult: React.FC<{ y: number; tex: string; n: number; a: number; b: number; color?: string; size?: number }> = ({ y, tex, n, a, b, color = INK, size = 72 }) => (
  <EqSplit x={330} y={y} size={size} color={color} parts={[[tex, a], [W(`is a multiple of ${n}`), b]]} />
);
const Eleven: React.FC<{ y: number; n: number; a: number; b: number; off: number }> = ({ y, n, a, b, off }) => {
  const f = useCurrentFrame();
  const el = <span style={{ opacity: 1 - 0.75 * ease(f, off, 12) }}><Tex tex="11" size={72} /></span>;
  return <EqSplit x={330} y={y} size={72} parts={[[<span key="e">{el}<Tex tex="t" size={72} /></span>, a], [W(`is a multiple of ${n}`), b]]} />;
};

const Count: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 4);
  return (
    <>
      <Mult y={160} size={60} tex={T`${HALF5}\,t`} n={10} a={-20} b={-20} color={C.muted} />
      <Chip x={90} y={225} start={at(scene, 0)} color={C.violet} size={52}>× 2</Chip>
      <Eleven y={292} n={20} a={wf(scene, 0, 'eleven')} b={wf(scene, 0, 'be a multiple', 1)} off={wf(scene, 1, "can't")} />
      <Mult y={388} tex="t" n={20} a={wf(scene, 1, 't')} b={wf(scene, 1, 'be a multiple', 1)} color={C.violet} />
      <EqSplit x={1430} y={250} center size={68} end={at(scene, 2)} parts={[[T`20 = 2 \times 2 \times 5`, wf(scene, 1, 'twenty')]]} />
      <Label x={1430} y={350} start={wf(scene, 1, 'no factor')} end={at(scene, 2)} size={56} color={C.violet}>no 11 inside</Label>
      <Day y={515} start={at(scene, 2)} step={20} dots={wf(scene, 2, 'right')} />
      <Label x={920} y={545} start={wf(scene, 2, 'every')} size={54} color={OK}>every 20 minutes</Label>
      <EqSplit x={330} y={625} size={80} parts={[[T`720`, wf(scene, 3, 'seven')], [T`\div\, 20`, wf(scene, 3, 'divided')], [T`=`, wf(scene, 3, 'is')], [T`36`, L5]]} lastColor={OK} />
      <Badge x={1580} y={285} value="36" start={L5} />
      <Confetti x={1580} y={285} start={L5} seed={5} />
      <ChoiceRow x={475} y={745} greenAt={L5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(9).map((i) => at(scene, i));
  const CX = [230, 510, 800];
  const cell = (c: number, y: number, s: React.ReactNode, a: number, color = INK, end = INF) => <Label key={`${c}-${y}`} x={CX[c]} y={y} start={a} end={end} size={58} weight={900} color={color}>{s}</Label>;
  const d = wf(scene, 4, 'last digit');
  const rows: [number, number, number, number][] = [
    [2, 11, 232, wf(scene, 1, 'two')], [4, 22, 320, wf(scene, 4, 'twenty')], [6, 33, 408, wf(scene, 4, 'thirty')], [8, 44, 496, wf(scene, 4, 'forty')],
  ];
  const w110 = wf(scene, 5, 'one hundred');
  const RX = 1420;
  const t3 = [wf(scene, 6, 'the hour'), wf(scene, 6, 'twenty'), wf(scene, 6, 'forty')];
  return (
    <>
      <Win to={L[8]}>
        <Card x={60} y={125} w={910} h={690} start={-10} color={C.line} />
        {['minutes', 'gain', 'last digit'].map((h, i) => <Label key={h} x={CX[i]} y={148} start={i * 6} size={50} color={C.muted}>{h}</Label>)}
        {rows.map(([m, g, y, a], i) => [
          cell(0, y, m, a), cell(1, y, `${g}°`, i === 0 ? wf(scene, 1, 'eleven') : a),
          cell(2, y, g % 10, d + i * 9, C.violet),
        ])}
        {cell(0, 350, '3', wf(scene, 2, 'three'), RED, L[4])}
        <EqSplit x={CX[1]} y={350} center size={56} color={RED} end={L[4]} parts={[[T`16\dfrac{1}{2}{}^{\circ}`, wf(scene, 2, 'sixteen')]]} />
        {cell(2, 350, '✗', wf(scene, 2, 'a half', 0, 0, 1), RED, L[4])}
        {f >= wf(scene, 3, 'only even') && f < L[4] && <div style={{ position: 'absolute', left: 120, top: 381, width: 790 * ease(f, wf(scene, 3, 'only even'), 14), height: 8, borderRadius: 4, background: RED, opacity: 1 - ease(f, L[4] - 7, 7) }} />}
        {range(3).map((i) => <Label key={i} x={CX[i]} y={588} start={wf(scene, 5, 'ten steps')} size={58} color={C.muted}>⋮</Label>)}
        {cell(0, 690, '20', wf(scene, 5, 'twenty'))}
        {cell(1, 690, '110°', w110)}
        {cell(2, 690, '0 ✓', wf(scene, 5, 'zero'), OK)}
      </Win>
      {/* right half: one idea per line of voice */}
      <Label x={RX} y={330} start={wf(scene, 0, 'full')} end={L[1]} size={64}>full turns don't matter</Label>
      <Label x={RX} y={460} start={wf(scene, 0, 'last digit')} end={L[1]} size={54} color={OK}>ends in 0 = multiple of 10</Label>
      <EqSplit x={RX} y={270} center size={64} end={L[3]} parts={[[T`${HALF5} \times 2`, wf(scene, 1, 'five')], [T`= 11`, wf(scene, 1, 'eleven')]]} />
      <Label x={RX} y={150} start={wf(scene, 1, 'even')} end={L[3]} size={54} color={OK}>even minutes: whole</Label>
      <Label x={RX} y={460} start={wf(scene, 2, 'odd')} end={L[3]} size={54} color={RED}>odd minutes: a half left</Label>
      <EqSplit x={RX} y={580} center size={64} end={L[3]} parts={[[T`${HALF5} \times 3`, wf(scene, 2, 'five')], [T`= 16\dfrac{1}{2}`, wf(scene, 2, 'sixteen')]]} />
      <Label x={RX} y={250} start={wf(scene, 3, 'only even')} end={L[6]} size={64} color={OK}>only even minutes</Label>
      <EqSplit x={RX} y={365} center size={72} end={L[6]} parts={[[W('+2 minutes'), wf(scene, 3, 'every two')], [T`\to\; +11^\circ`, wf(scene, 3, 'eleven')]]} />
      <Chip x={RX} y={500} center start={wf(scene, 4, 'climbs')} end={L[6]} color={C.violet} size={56}>last digit: +1 each time</Chip>
      <EqSplit x={RX} y={640} center size={64} end={L[6]} color={OK} parts={[[W('10 steps'), wf(scene, 5, 'ten steps', 0, 0, 1)], [W('× 2 min'), wf(scene, 5, 'two')], [W('= 20 min'), wf(scene, 5, 'twenty')]]} />
      <Win from={L[6]}>
        <Clock cx={RX} cy={420} R={215} t={tw(f, 0, [[t3[1] - 6, 20, 18], [t3[2] - 6, 40, 18]])} rim={[{ m: 0, at: t3[0], color: OK, label: ':00' }, { m: 20, at: t3[1], color: OK, label: ':20' }, { m: 40, at: t3[2], color: OK, label: ':40' }]} />
      </Win>
      <EqSplit x={RX} y={725} center size={72} parts={[[W('12 hours'), wf(scene, 7, 'twelve')], [W('× 3'), wf(scene, 7, 'three')], [W('= 36'), wf(scene, 7, 'thirty')]]} lastColor={OK} />
      <Card x={100} y={290} w={860} h={340} start={L[8]} color={C.violet} />
      <Label x={530} y={330} start={wf(scene, 8, 'when a')} size={64} color={C.violet} weight={900}>A pattern repeats?</Label>
      <Label x={530} y={470} start={wf(scene, 8, 'count')} size={64} weight={900}>Count its laps!</Label>
    </>
  );
};

/** One trap: letter and value, the wrong idea (struck once a real time breaks it), and that time on a true clock. */
const Trap: React.FC<{ scene: Scene; i: number; to: number; letter: string; value: string; first: string; idea: string; ideaAt: number; tex: string; t: number; tAt: number; angle: string; aAt: number; ok?: boolean; badAt?: number; rim?: Rim[] }> = ({
  scene, i, to, letter, value, first, idea, ideaAt, tex, t, tAt, angle, aAt, ok = false, badAt, rim,
}) => {
  const f = useCurrentFrame();
  const col = ok ? OK : RED;
  const hit = badAt ?? aAt + 14;
  const time = `12:${String(t).padStart(2, '0')}`;
  return (
    <Win from={at(scene, i)} to={to}>
      <Card x={80} y={125} w={1760} h={700} start={at(scene, i) - 10} />
      <Chip x={140} y={165} start={at(scene, i)} color={RED} size={60}>{letter}</Chip>
      <Chip x={270} y={165} start={wf(scene, i, first)} color={RED} size={60}>{value}</Chip>
      <Label x={140} y={305} center={false} start={ideaAt} size={64}>
        <span style={{ backgroundImage: `linear-gradient(${RED}, ${RED})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 58%', backgroundSize: `${100 * ease(f, hit, 14)}% 8px` }}>{idea}</span>
      </Label>
      <EqSplit x={140} y={395} size={64} color={C.muted} parts={[[tex, ideaAt + 12]]} />
      <EqSplit x={140} y={520} size={72} color={col} parts={[[W(time), tAt], [T`\to`, aAt], [angle, aAt]]} />
      <Label x={140} y={695} center={false} start={hit} size={56} color={col}>{ok ? 'a multiple of 10 too ✓' : 'not a multiple of 10 ✗'}</Label>
      <Clock cx={1430} cy={475} R={245} t={tw(f, 0, [[tAt - 8, t, 34]])} wedge={f >= aAt ? { ...small(t), color: col, op: ease(f, aAt, 10) } : null} rim={rim} />
    </Win>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const past = [wf(scene, 3, 'ten past'), wf(scene, 3, 'half past'), wf(scene, 3, 'ten to')];
  return (
    <>
      <Trap scene={scene} i={0} to={at(scene, 1)} letter="A" value="12" first="twelve" idea="only the whole hours" ideaAt={wf(scene, 0, 'only')} tex={T`720 \div 60`} t={20} tAt={wf(scene, 0, 'at twelve', 1)} angle={T`110^\circ`} aAt={wf(scene, 0, 'one hundred')} ok />
      <Trap scene={scene} i={1} to={at(scene, 2)} letter="B" value="24" first="twenty" idea="every 30th minute" ideaAt={wf(scene, 1, 'every')} tex={T`720 \div 30`} t={30} tAt={wf(scene, 1, 'half')} angle={T`165^\circ`} aAt={wf(scene, 1, 'one hundred')} />
      <Trap scene={scene} i={2} to={at(scene, 4)} letter="D" value="72" first="seventy" idea="every 10th minute" ideaAt={wf(scene, 2, 'every')} tex={T`720 \div 10`} t={10} tAt={wf(scene, 2, 'ten')} angle={T`55^\circ`} aAt={wf(scene, 2, 'fifty')} badAt={at(scene, 3)}
        rim={[10, 30, 50].map((m, k) => ({ m, at: past[k], color: RED, label: `:${m}` }))} />
      <Trap scene={scene} i={4} to={INF} letter="E" value="144" first="one" idea="every 5th minute" ideaAt={wf(scene, 4, 'every')} tex={T`720 \div 5`} t={5} tAt={wf(scene, 4, 'five')} angle={T`27\dfrac{1}{2}{}^{\circ}`} aAt={wf(scene, 4, 'twenty')} badAt={wf(scene, 4, 'half') + 8} />
    </>
  );
};

const VCard: React.FC<{ x: number; w: number; t1: number; t2: number; t3: number }> = ({ x, w, t1, t2, t3 }) => (
  <>
    <Card x={x} y={245} w={w} h={510} start={-20} color={C.line} />
    <Label x={x + 50} y={280} center={false} start={t1} size={60} weight={900}>Same 720 times</Label>
    <Label x={x + 50} y={385} center={false} start={t2} size={60} w={w - 90} weight={700}>At how many is the smaller angle a multiple of{'\u00a0'}8°?</Label>
    <Label x={x + 50} y={650} center={false} start={t3} size={54} color={C.violet}>(0° counts)</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={MIN_C} size={56}>Your turn!</Chip>
    <Clock cx={420} cy={530} R={275} t={0} />
    <VCard x={800} w={1040} t1={wf(scene, 0, 'same')} t2={at(scene, 1)} t3={wf(scene, 1, 'zero')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={-20} color={MIN_C} size={56}>Your turn!</Chip>
    <Clock cx={270} cy={500} R={215} t={0} />
    <VCard x={530} w={850} t1={-20} t2={-20} t3={-20} />
    <Ring scene={scene} x={1640} y={500} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const t = tw(f, 0, [[wf(scene, 0, 'full'), 60, 66]]);
  return (
    <>
      <Win from={-20} to={L5}>
        <Clock cx={1520} cy={430} R={225} t={t} wedge={{ from: 0, sweep: 6 * t, color: C.amber, op: ease(f, wf(scene, 0, 'full'), 6) }} />
      </Win>
      <EqSplit x={330} y={128} size={66} color={C.amber} parts={[[T`360 \div 8`, wf(scene, 0, 'three')], [W('nothing left over ✓'), wf(scene, 0, 'nothing')]]} />
      <Mult y={249} size={60} tex={T`${HALF5}\,t`} n={8} a={wf(scene, 1, 'five')} b={wf(scene, 1, 'be a multiple', 1)} />
      <Chip x={90} y={305} start={at(scene, 2)} color={C.violet} size={52}>× 2</Chip>
      <Eleven y={374} n={16} a={wf(scene, 2, 'eleven')} b={wf(scene, 2, 'be a multiple', 1)} off={wf(scene, 2, "can't")} />
      <Mult y={468} tex="t" n={16} a={wf(scene, 2, 't is')} b={wf(scene, 2, 'is a multiple', 1)} color={C.violet} />
      <EqSplit x={330} y={580} size={84} parts={[[T`720`, wf(scene, 3, 'seven')], [T`\div\, 16`, wf(scene, 3, 'divided')], [T`=`, wf(scene, 3, 'is')], [T`45`, L5]]} lastColor={OK} />
      <Badge x={1580} y={400} value="45" start={L5} />
      <Confetti x={1580} y={400} start={L5} seed={8} />
      <Day y={765} start={L5} step={16} dots={L5 + 6} span={24} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const seen = wf(scene, 2, 'twenty');
  return (
    <>
      <Win to={L3}>
        <Label x={960} y={118} start={-20} size={56} color={C.muted}>The big idea</Label>
        <EqSplit x={960} y={190} center size={110} parts={[[W('gain ='), wf(scene, 0, 'gain')], [W('rate'), wf(scene, 0, 'rate')], [W('× time'), wf(scene, 0, 'times the')]]} lastColor={C.violet} />
        <Label x={960} y={350} start={wf(scene, 0, 'which')} size={72} color={OK}>Which times fit?</Label>
        <EqSplit x={960} y={540} center size={84} color={C.amber} parts={[[W('360° fits the pattern ✓'), wf(scene, 1, 'full')]]} />
        <Label x={960} y={660} start={wf(scene, 1, 'forget')} size={72}>Forget the extra turns!</Label>
      </Win>
      <Win from={L3} to={wf(scene, 2, 'see you')}>
        <Clock cx={960} cy={460} R={290} t={tw(f, 0, [[seen, 20, 30]])} wedge={f >= wf(scene, 2, 'hour') ? { ...small(20), color: OK, label: '110°', op: ease(f, wf(scene, 2, 'hour'), 8) } : null} />
        <Label x={420} y={420} start={seen + 24} size={96} weight={900}>12:20</Label>
      </Win>
      <SignOff start={wf(scene, 2, 'see you')} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause, speeds: Speeds, formula: Formula, turns: Turns, count: Count,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a clock at 12:07 and the angles to hunt for. No marked minutes, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Minutes', <span key="f" style={{ color: RED }}>Fit?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <StageSize.Provider value={[640, 640]}><Clock cx={320} cy={255} R={245} t={7} /></StageSize.Provider>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center', fontSize: 84, fontWeight: 900, color: C.violet }}>10°, 20°, 30°…</div>
    </div>
  </ThumbFrame>
);
