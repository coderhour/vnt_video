import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-line-grazes-inner-circle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const RINGC = '#8fb8a6';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); `skip` picks a word inside the phrase. */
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'baseline', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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

/** A label centred on a point; optional pale pill so figure lines don't cross the text. */
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; pill?: boolean; align?: 'center' | 'left' | 'right'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 900, pill = false, align = 'center', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${tx}, -50%)`, whiteSpace: 'nowrap', lineHeight: 1.2, textAlign: align, fontSize: Math.max(48, size), fontWeight: weight, color,
      opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), background: pill ? 'rgba(246,247,251,0.94)' : undefined, padding: pill ? '0 12px' : undefined, borderRadius: pill ? 14 : undefined }}>
      {children}
    </div>
  );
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

// ---------- figure primitives ----------
type Geo = { ox: number; oy: number; k: number };
type Dim = { R: number; r: number; h: number };
const mkDim = (R: number, r: number): Dim => ({ R, r, h: Math.sqrt(R * R - r * r) });
const D0 = mkDim(340, 150); // the question's ring: figure units, chord y = r above the centre
type U = [number, number];
const px = (g: Geo, x: number, y: number): U => [g.ox + x * g.k, g.oy - y * g.k]; // y up
const pls = (f: number, ps: number[] = [], dur = 26) => Math.max(0, ...ps.map((p) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / dur)))));

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{children}</svg>
);

/** Two circles; the ring between them shades from `shade` (a full disk instead when `disk` is set). */
const RingSvg: React.FC<{ g: Geo; d?: Dim; rr?: number; shade?: number; pulse?: number[]; disk?: number }> = ({ g, d = D0, rr, shade = INF, pulse = [], disk = INF }) => {
  const f = useCurrentFrame();
  const R = d.R * g.k, r = (rr ?? d.r) * g.k;
  const p = pls(f, pulse);
  const arc = (c: number) => `M${g.ox - c},${g.oy} a${c},${c} 0 1,0 ${2 * c},0 a${c},${c} 0 1,0 ${-2 * c},0 Z`;
  return (
    <>
      <path d={`${arc(R)} ${arc(r)}`} fillRule="evenodd" fill={RINGC} fillOpacity={(0.5 + 0.3 * p) * ease(f, shade, 14)} />
      <circle cx={g.ox} cy={g.oy} r={R} fill={VIO} fillOpacity={0.2 * ease(f, disk, 14)} stroke={INK} strokeWidth={5} />
      <circle cx={g.ox} cy={g.oy} r={r} fill="none" stroke={INK} strokeWidth={5} />
    </>
  );
};

const Ln: React.FC<{ a: U; b: U; start?: number; end?: number; color?: string; w?: number; dash?: string; dur?: number; pulse?: number[]; op?: number }> = ({
  a, b, start = -99, end = INF, color = INK, w: sw = 6, dash, dur = 14, pulse, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const pl = pls(f, pulse);
  return (
    <>
      {pl > 0.02 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={sw + 16} strokeLinecap="round" opacity={0.5 * pl} />}
      <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" opacity={op * (1 - ease(f, end - 7, 7))} />
    </>
  );
};

const Dt: React.FC<{ p: U; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = -99, end = INF, color = INK, r = 9 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.max(0, pop(f, start))} fill={color} stroke="#fff" strokeWidth={2} opacity={1 - ease(f, end - 7, 7)} />;
};
/** A ring that swells and fades on `ps` (point flashes). */
const Flash: React.FC<{ p: U; ps: number[]; color?: string; r?: number }> = ({ p, ps, color = AMB, r = 16 }) => {
  const f = useCurrentFrame();
  const pl = pls(f, ps, 30);
  if (pl < 0.02) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * (1 + 1.2 * pl)} fill="none" stroke={color} strokeWidth={7} opacity={pl} />;
};
const Tri: React.FC<{ pts: U[]; start?: number; fill: string; fillOp?: number; pulse?: number[]; sx?: number; ox?: number; end?: number }> = ({ pts, start = -99, fill, fillOp = 0.22, pulse, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pls(f, pulse);
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} fillOpacity={(fillOp + 0.3 * pl) * ease(f, start, 10)} opacity={1 - ease(f, end - 7, 7)} />;
};
/** Right-angle mark at v, arms going in screen directions d1, d2 (unit vectors). */
const Ra: React.FC<{ v: U; d1: U; d2: U; start?: number; s?: number }> = ({ v, d1, d2, start = -99, s = 26 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const a: U = [v[0] + d1[0] * s, v[1] + d1[1] * s];
  const b: U = [v[0] + (d1[0] + d2[0]) * s, v[1] + (d1[1] + d2[1]) * s];
  const c: U = [v[0] + d2[0] * s, v[1] + d2[1] * s];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, start, 8)} />;
};
/** A short tick across a horizontal segment at p. */
const Tk: React.FC<{ p: U; start?: number }> = ({ p, start = -99 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <line x1={p[0]} y1={p[1] - 16} x2={p[0]} y2={p[1] + 16} stroke={AMB} strokeWidth={7} strokeLinecap="round" opacity={ease(f, start, 8)} />;
};

// ---------- question card and choice row ----------
const CHOICES = ['4π', '8π', '16π', '32π', '64π'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; width: number; sz?: number; start?: number; m?: { same?: number; chord?: number; touch?: number; ring?: number } }> = ({ x = 60, y = 150, width, sz = 48, start = 0, m = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Two circles have {mk(m.same ?? INF, 'the same center')}. {mk(m.chord ?? INF, <>A chord of the large circle has length <Tex tex="16" size={sz} /></>)} and {mk(m.touch ?? INF, 'touches the small circle at one point')}. What is the area of {mk(m.ring ?? INF, 'the shaded ring')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap',
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 10 }}>{LET[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The problem figure: ring, chord (slides to graze when `slide` is set), label 16 from `lab`, touching point flashes. */
const Fig: React.FC<{ g: Geo; shade?: number; ringPulse?: number[]; lab?: number; chordPulse?: number[]; touch?: number[]; chordY?: number }> = ({ g, shade = INF, ringPulse, lab = INF, chordPulse, touch, chordY }) => {
  const y = chordY ?? D0.r;
  const x = Math.sqrt(D0.R * D0.R - y * y);
  return (
    <>
      <Svg>
        <RingSvg g={g} shade={shade} pulse={ringPulse} />
        <Ln a={px(g, -x, y)} b={px(g, x, y)} color={AMB} w={9} dur={1} pulse={chordPulse} />
        <Flash p={px(g, 0, D0.r)} ps={touch ?? []} />
      </Svg>
      <Tx x={px(g, 0, 245)[0]} y={px(g, 0, 245)[1]} start={lab} size={60} color={AMB} pill>16</Tx>
    </>
  );
};

// ---------- intro ----------
const GB: Geo = { ox: 960, oy: 500, k: 1 };
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gz = wf(scene, 0, 'grazes');
  const y = 285 - 135 * ease(f, 4, Math.max(20, gz + 6 - 4));
  const ring = wf(scene, 0, 'ring');
  return (
    <>
      <Fig g={GB} shade={ring} chordY={y} touch={[gz + 8]} />
      <Tx x={960} y={745} start={ring + 6} size={150} color={VIO}>?</Tx>
    </>
  );
};

// ---------- question ----------
const GQ: Geo = { ox: 1500, oy: 520, k: 0.78 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = ease(f, 0, 26);
  const g: Geo = { ox: GB.ox + (GQ.ox - GB.ox) * e, oy: GB.oy + (GQ.oy - GB.oy) * e, k: 1 - (1 - GQ.k) * e };
  const c0 = scene.lines[1].from;
  const tp = wf(scene, 2, 'touches');
  const sr = wf(scene, 2, 'shaded');
  return (
    <>
      <Fig g={g} shade={-99} lab={wf(scene, 1, 'sixteen')} touch={[tp, tp + 40]} ringPulse={[sr]} />
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, 0, 14) }}>
        <Tx x={960} y={745} start={-99} size={150} color={VIO}>?</Tx>
      </div>
      <QCard width={1130} start={c0 - 8} m={{ same: wf(scene, 1, 'same center'), chord: wf(scene, 1, 'chord'), touch: tp, ring: sr }} />
      <ChoiceRow x={60} y={600} start={c0 - 4} pulses={[wf(scene, 3, 'four pi'), wf(scene, 3, 'eight pi'), wf(scene, 3, 'sixteen pi'), wf(scene, 3, 'thirty two pi'), wf(scene, 3, 'sixty four pi')]} />
    </>
  );
};

// ---------- asked ----------
const GA: Geo = { ox: 1560, oy: 660, k: 0.46 };
const Icon: React.FC<{ x: number; y: number; start: number; kind: 'ring' | 'big' | 'small'; label: string }> = ({ x, y, start, kind, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 8);
  const R = 80, r = 38;
  const arc = (c: number) => `M${x - c},${y} a${c},${c} 0 1,0 ${2 * c},0 a${c},${c} 0 1,0 ${-2 * c},0 Z`;
  return (
    <>
      <Svg>
        {kind === 'ring' && <path d={`${arc(R)} ${arc(r)}`} fillRule="evenodd" fill={RINGC} fillOpacity={0.7 * o} stroke={INK} strokeWidth={4} strokeOpacity={o} />}
        {kind === 'big' && <circle cx={x} cy={y} r={R} fill={VIO} fillOpacity={0.25 * o} stroke={INK} strokeWidth={4} strokeOpacity={o} />}
        {kind === 'small' && <circle cx={x} cy={y} r={r} fill={GRN} fillOpacity={0.3 * o} stroke={INK} strokeWidth={4} strokeOpacity={o} />}
      </Svg>
      <Tx x={x} y={y + 125} start={start} size={48} color={C.muted} weight={800}>{label}</Tx>
    </>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const ch = wf(scene, 0, 'chord');
  const tc = wf(scene, 0, 'touches');
  const sx = wf(scene, 1, 'sixteen');
  return (
    <>
      <Fig g={GA} shade={-99} lab={-99} chordPulse={[ch, ch + 40]} touch={[tc]} ringPulse={[wf(scene, 1, 'ring')]} />
      <QCard width={1800} start={-99} />
      <ChoiceRow x={60} y={410} start={-99} />
      <Icon x={170} y={620} start={wf(scene, 1, 'ring')} kind="ring" label="ring" />
      <Tx x={335} y={620} start={wf(scene, 1, 'is')} size={72} weight={900}>=</Tx>
      <Icon x={500} y={620} start={wf(scene, 1, 'big')} kind="big" label="big disk" />
      <Tx x={665} y={620} start={wf(scene, 1, 'minus')} size={72} weight={900}>−</Tx>
      <Icon x={830} y={620} start={wf(scene, 1, 'small')} kind="small" label="small disk" />
      <Chip x={1000} y={560} start={sx} color={AMB} soft size={52}>given: 16</Chip>
    </>
  );
};

const GP: Geo = { ox: 235, oy: 655, k: 0.5 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Fig g={GP} shade={-99} lab={-99} />
    <QCard width={1240} start={-99} y={150} />
    <ChoiceRow x={435} y={610} start={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the solution figure ----------
const GS: Geo = { ox: 520, oy: 480, k: 0.9 };
type ST = {
  shade?: number; rT?: number; raT?: number; labr?: number; pR?: number; labR?: number; triR?: number; pL?: number; triL?: number;
  flip?: number; tick?: number; lab8?: number; q?: number; ringPulse?: number[]; triPulse?: number[]; legPulse?: number[]; halfAt?: number;
};
const SolFig: React.FC<{ s: ST; children?: React.ReactNode }> = ({ s, children }) => {
  const f = useCurrentFrame();
  const g = GS;
  const I = INF;
  const O = px(g, 0, 0), Tp = px(g, 0, D0.r), PR = px(g, D0.h, D0.r), PL = px(g, -D0.h, D0.r);
  const sx = 1 - 2 * ease(f, s.flip ?? I, 36);
  const ghost: U[] = [O, Tp, PR].map((p): U => [O[0] + (p[0] - O[0]) * sx, p[1]]);
  const mid = px(g, D0.h / 2, D0.r / 2);
  const qm = f >= (s.q ?? I);
  return (
    <>
      <Svg>
        <RingSvg g={g} shade={s.shade ?? -99} pulse={s.ringPulse} />
        <Tri pts={[O, Tp, PR]} start={s.triR ?? I} fill={GRN} pulse={s.triPulse} />
        <Tri pts={[O, Tp, PL]} start={s.triL ?? I} fill={GRN} />
        {s.flip !== undefined && f >= s.flip && f < (s.halfAt ?? I) + 6 && <polygon points={ghost.map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.35 * (1 - ease(f, (s.halfAt ?? I), 6))} stroke={AMB} strokeWidth={5} opacity={ease(f, s.flip, 6) * (1 - ease(f, (s.halfAt ?? I), 6))} />}
        <Ln a={PL} b={PR} color={AMB} w={9} dur={1} pulse={s.legPulse} />
        <Ln a={O} b={Tp} start={s.rT ?? I} color={GRN} w={8} />
        <Ln a={O} b={PR} start={s.pR ?? I} color={VIO} w={8} />
        <Ln a={O} b={PL} start={s.pL ?? I} color={VIO} w={8} />
        <Ra v={Tp} d1={[0, 1]} d2={[1, 0]} start={s.raT ?? I} />
        <Tk p={px(g, -D0.h / 2, D0.r)} start={s.tick ?? I} />
        <Tk p={px(g, D0.h / 2, D0.r)} start={s.tick ?? I} />
        <Dt p={O} r={10} />
        <Dt p={Tp} r={9} color={GRN} />
        {children}
      </Svg>
      <Tx x={px(g, 0, 245)[0]} y={px(g, 0, 245)[1]} start={-99} size={60} color={AMB} pill>16</Tx>
      <Tx x={O[0] - 50} y={O[1] - 80} start={s.labr ?? I} size={60} color={qm ? C.muted : GRN}>{qm ? '?' : <Tex tex="r" size={60} color={GRN} />}</Tx>
      <Tx x={mid[0] + 45} y={mid[1] + 46} start={s.labR ?? I} size={60} color={qm ? C.muted : VIO}>{qm ? '?' : <Tex tex="R" size={60} color={VIO} />}</Tx>
      <Tx x={px(g, -D0.h / 2, 0)[0]} y={px(g, 0, D0.r)[1] - 52} start={s.lab8 ?? I} size={60} color={AMB} pill>8</Tx>
      <Tx x={px(g, D0.h / 2, 0)[0]} y={px(g, 0, D0.r)[1] - 52} start={s.lab8 ?? I} size={60} color={AMB} pill>8</Tx>
    </>
  );
};

// ---------- sol1-touch ----------
const SolTouch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = wf(scene, 1, 'rest');
  const s3 = wf(scene, 2, 'shortest');
  const h = D0.h * 0.85;
  const dx = h * (ease(f, s2, 44) - ease(f, s3, 40));
  const Dp = px(GS, dx, D0.r);
  const O = px(GS, 0, 0);
  const s: ST = { rT: wf(scene, 0, 'small radius'), raT: wf(scene, 0, 'right angle'), labr: wf(scene, 0, 'small radius', 1), pR: wf(scene, 3, 'big radius'), labR: wf(scene, 3, 'big radius', 1), triR: wf(scene, 3, 'triangle') - 8, triPulse: [wf(scene, 3, 'triangle')] };
  return (
    <>
      <SolFig s={s}>
        <Ln a={O} b={Dp} start={s2} end={s3 + 46} color={AMB} w={6} dash="12 9" dur={1} />
        <Dt p={Dp} start={s2 - 4} end={s3 + 46} color={AMB} r={13} />
      </SolFig>
      <Chip x={940} y={230} start={wf(scene, 1, 'farther')} color={AMB} soft size={50}>other points: farther</Chip>
      <Chip x={940} y={340} start={s3} color={VIO} soft size={50}>shortest way = right angle</Chip>
    </>
  );
};

// ---------- sol1-half ----------
const SolHalf: SceneComponent = ({ scene }) => {
  const half = wf(scene, 1, 'half');
  const s: ST = { rT: -99, raT: -99, labr: -99, pR: -99, labR: -99, triR: -99,
    pL: wf(scene, 0, 'other end'), triL: wf(scene, 0, 'second') - 8,
    flip: wf(scene, 1, 'match'), halfAt: half, tick: half, lab8: wf(scene, 2, 'eight'), legPulse: [wf(scene, 2, 'eight')] };
  return (
    <>
      <SolFig s={s} />
      <EqSplit x={940} y={230} parts={[[T`16 \div 2`, wf(scene, 2, 'half')], [T`= 8`, wf(scene, 2, 'eight')]]} />
    </>
  );
};

// ---------- sol1-ring ----------
const SolRing: SceneComponent = ({ scene }) => {
  const s: ST = { rT: -99, raT: -99, labr: -99, pR: -99, labR: -99, triR: -99, pL: -99, triL: -99, tick: -99, lab8: -99, ringPulse: [wf(scene, 2, 'ring')] };
  const rx = 940;
  return (
    <>
      <SolFig s={s} />
      <EqSplit x={rx} y={200} parts={[[T`\textcolor{#0cc281}{r^2}`, wf(scene, 0, 'small radius squared')], [T`{}+ 8^2`, wf(scene, 0, 'plus')], [T`{}= \textcolor{#7b61ff}{R^2}`, wf(scene, 0, 'big radius squared')]]} />
      <EqSplit x={rx} y={300} parts={[[T`\textcolor{#7b61ff}{R^2}`, wf(scene, 1, 'big radius squared')], [T`{}- \textcolor{#0cc281}{r^2}`, wf(scene, 1, 'minus')], [T`{}= 8^2`, wf(scene, 1, 'eight squared')]]} />
      <EqSplit x={rx} y={420} parts={[[T`\text{ring} =`, wf(scene, 2, 'area')], [T`\pi \textcolor{#7b61ff}{R^2}`, wf(scene, 2, 'pi')], [T`{}- \pi \textcolor{#0cc281}{r^2}`, wf(scene, 2, 'radius squared', 1)]]} />
      <EqSplit x={rx} y={510} parts={[[T`{}= \pi (\textcolor{#7b61ff}{R^2} - \textcolor{#0cc281}{r^2})`, wf(scene, 2, 'exactly')]]} />
    </>
  );
};

// ---------- answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const s: ST = { rT: -99, raT: -99, labr: -99, pR: -99, labR: -99, triR: -99, pL: -99, triL: -99, tick: -99, lab8: -99, q: wf(scene, 3, 'either'), ringPulse: [wf(scene, 1, 'sixty'), wf(scene, 1, 'sixty') + 40] };
  const rx = 940;
  const e = lineEnd(scene, 1);
  return (
    <>
      <SolFig s={s} />
      <EqSplit x={rx} y={200} parts={[[T`\text{ring} = \pi (R^2 - r^2)`, -99]]} />
      <EqSplit x={rx} y={290} parts={[[T`{}= \pi \times 8^2`, wf(scene, 0, 'eight')]]} />
      <Confetti x={1650} y={480} start={wf(scene, 1, 'sixty')} seed={4} />
      <Badge x={1650} y={480} value="64π" start={wf(scene, 1, 'sixty')} />
      <ChoiceRow x={900} y={700} start={-99} greenAt={wf(scene, 2, 'choice')} />
      <Chime start={e} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = scene.lines[1].from, L2 = scene.lines[2].from;
  const u = 18;
  const minis = [2, 5, 9];
  const s0 = wf(scene, 1, 'shrink');
  const rr = 9 * (1 - ease(f, s0, Math.max(25, L2 - s0)));
  const g: Geo = { ox: 520, oy: 480, k: 22 };
  const d = mkDim(Math.sqrt(rr * rr + 64), rr);
  const O = px(g, 0, 0);
  const figOp = ease(f, L1, 10);
  const full = wf(scene, 3, 'full');
  const RX = 940;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, L1, 10) }}>
        <Svg>
          {minis.map((r, i) => {
            const mg: Geo = { ox: 330 + 630 * i, oy: 470, k: u };
            const dm = mkDim(Math.sqrt(r * r + 64), r);
            return (
              <g key={i} opacity={ease(f, i * 8, 10)}>
                <RingSvg g={mg} d={dm} shade={-99} />
                <Ln a={px(mg, -8, r)} b={px(mg, 8, r)} color={AMB} w={8} dur={1} />
              </g>
            );
          })}
        </Svg>
        <Tx x={960} y={770} start={wf(scene, 0, 'same area')} size={56} color={VIO}>same chord, same ring area</Tx>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: figOp }}>
        <Svg>
          <RingSvg g={g} d={d} shade={-99} disk={full} />
          <Ln a={px(g, -8, rr)} b={px(g, 8, rr)} color={AMB} w={9} dur={1} />
          <Ln a={O} b={px(g, 8, 0)} start={wf(scene, 2, 'big radius')} color={VIO} w={8} />
          <Dt p={O} r={10} />
        </Svg>
        <Tx x={px(g, 8, rr)[0] + 62} y={px(g, 8, rr)[1]} start={wf(scene, 1, 'sixteen')} size={60} color={AMB} pill>16</Tx>
        <Tx x={O[0] + 88} y={O[1] - 50} start={wf(scene, 2, 'eight')} size={60} color={VIO} pill>8</Tx>
      </div>
      <Chip x={RX} y={220} start={wf(scene, 2, 'diameter')} color={AMB} soft size={52}>chord = diameter</Chip>
      <EqSplit x={RX} y={340} parts={[[T`\pi \times 8^2`, wf(scene, 3, 'pi')], [T`{}= 64\pi`, wf(scene, 3, 'sixty')]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: RX, top: 520, width: 940, boxSizing: 'border-box', background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '12px 32px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, wf(scene, 4, 'when'), 10), transform: `translateY(${(1 - ease(f, wf(scene, 4, 'when'), 12)) * 14}px)` }}>
        <span style={{ color: GRN, fontWeight: 900 }}>When to use it: </span>
        <span style={{ opacity: ease(f, wf(scene, 4, 'length'), 10) }}>a length seems missing, and you want a quick check.</span>
      </div>
    </>
  );
};

// ---------- traps ----------
const CW = 900, CH = 320;
const TCard: React.FC<{ x: number; y: number; from: number; letter: string; value: string; children: React.ReactNode }> = ({ x, y, from, letter, value, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) }}>
      <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 320, top: y + 16, background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>{letter} &nbsp;{value}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const Ls = (i: number) => scene.lines[i].from;
  const cards = { C: { x: 40, y: 140 }, B: { x: 980, y: 140 }, D: { x: 40, y: 480 }, A: { x: 980, y: 480 } };
  const gm = (c: { x: number; y: number }): Geo => ({ ox: c.x + 165, oy: c.y + 175, k: 0.36 });
  const rx = (c: { x: number }) => c.x + 320;
  const ry = (c: { y: number }, n: number) => c.y + 96 + n * 72;
  const mini = (g: Geo) => (
    <>
      <RingSvg g={g} shade={-99} />
      <Ln a={px(g, -D0.h, D0.r)} b={px(g, D0.h, D0.r)} color={AMB} w={6} dur={1} />
    </>
  );
  const gC = gm(cards.C), gB = gm(cards.B), gD = gm(cards.D), gA = gm(cards.A);
  const strike = wf(scene, 3, 'by only four', 2);
  return (
    <>
      <TCard {...cards.C} from={-99} letter="C" value="16π">
        <Svg>{mini(gC)}<Ln a={px(gC, -D0.h, D0.r)} b={px(gC, D0.h, D0.r)} start={wf(scene, 0, 'length')} color={RED} w={8} /></Svg>
        <EqSplit x={rx(cards.C)} y={ry(cards.C, 0)} parts={[[T`16 \to 16\pi`, wf(scene, 0, 'sixteen pi')]]} />
        <EqSplit x={rx(cards.C)} y={ry(cards.C, 1)} color={RED} parts={[[W('no halving'), wf(scene, 0, 'halving')]]} />
        <EqSplit x={rx(cards.C)} y={ry(cards.C, 2)} color={RED} parts={[[W('no squaring'), wf(scene, 0, 'squaring')]]} />
      </TCard>
      <TCard {...cards.B} from={Ls(1)} letter="B" value="8π">
        <Svg>{mini(gB)}<Ln a={px(gB, 0, D0.r)} b={px(gB, D0.h, D0.r)} start={wf(scene, 1, 'halved')} color={RED} w={8} /></Svg>
        <EqSplit x={rx(cards.B)} y={ry(cards.B, 0)} parts={[[T`16 \div 2 = 8`, wf(scene, 1, 'halved')]]} />
        <EqSplit x={rx(cards.B)} y={ry(cards.B, 1)} color={RED} parts={[[W('forgot to square'), wf(scene, 1, 'forgot')]]} />
      </TCard>
      <TCard {...cards.D} from={Ls(2)} letter="D" value="32π">
        <Svg>{mini(gD)}<Tri pts={[px(gD, 0, 0), px(gD, 0, D0.r), px(gD, D0.h, D0.r)]} start={wf(scene, 2, "triangle's")} fill={RED} fillOp={0.25} /></Svg>
        <EqSplit x={rx(cards.D)} y={ry(cards.D, 0)} parts={[[T`8 \times 8 \div 2 = 32`, wf(scene, 2, 'half')]]} />
        <EqSplit x={rx(cards.D)} y={ry(cards.D, 1)} color={RED} parts={[[W("a triangle's area"), wf(scene, 2, "triangle's")]]} />
      </TCard>
      <TCard {...cards.A} from={Ls(3)} letter="A" value="4π">
        <Svg>{mini(gA)}</Svg>
        <EqSplit x={rx(cards.A)} y={ry(cards.A, 0)} color={RED} parts={[[T`R^2 - r^2 = 4`, wf(scene, 3, 'differ')]]} />
        <Win from={strike}>
          <div style={{ position: 'absolute', left: rx(cards.A) - 6, top: ry(cards.A, 0) + 34, width: 360, height: 9, background: RED, borderRadius: 5, transform: 'rotate(-4deg)' }} />
        </Win>
        <EqSplit x={rx(cards.A)} y={ry(cards.A, 1)} size={56} color={OK} parts={[[T`R^2 - r^2 = 8^2`, wf(scene, 4, 'eight squared')], [T`= 64`, wf(scene, 4, 'sixty')]]} />
      </TCard>
    </>
  );
};

// ---------- variant ----------
const D1 = mkDim(330, 220);
const G1: Geo = { ox: 1420, oy: 480, k: 1 };
const Fig1: React.FC<{ g: Geo; shade?: number; ring?: number; chordAt?: number; q?: number; qEnd?: number; sz?: number }> = ({ g, shade = -99, ring = -99, chordAt = -99, q = INF, qEnd = INF, sz }) => (
  <>
    <Svg>
      <RingSvg g={g} d={D1} shade={shade} />
      <Ln a={px(g, -D1.h, D1.r)} b={px(g, D1.h, D1.r)} start={chordAt} color={AMB} w={9} dur={12} />
    </Svg>
    <Tx x={px(g, 0, -275)[0]} y={px(g, 0, -275)[1]} start={ring} size={sz ?? 64} color={VIO} pill>36π</Tx>
    <Tx x={px(g, 0, 275)[0]} y={px(g, 0, 275)[1]} start={q} end={qEnd} size={sz ?? 72} color={AMB} pill>?</Tx>
  </>
);
const VCard: React.FC<{ width: number; x?: number; y?: number; start?: number; second?: number }> = ({ width, x = 60, y = 300, start = 0, second = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 10) }}>
      Two circles have the same center. The ring has area <Tex tex={T`36\pi`} size={48} />.
      <span style={{ opacity: ease(f, second, 10) }}> A chord of the large circle just touches the small circle. How long is the chord?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Fig1 g={G1} shade={wf(scene, 0, 'ring')} ring={wf(scene, 0, 'thirty')} chordAt={wf(scene, 1, 'chord')} q={wf(scene, 1, 'long')} />
    <Chip x={60} y={165} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard width={1000} y={270} start={wf(scene, 0, 'two')} second={wf(scene, 1, 'chord')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Fig1 g={{ ox: 700, oy: 625, k: 0.64 }} q={-99} sz={48} />
    <VCard width={1240} y={150} start={-99} second={-99} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const GV: Geo = { ox: 520, oy: 480, k: 0.85 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const RX = 940;
  const tw = wf(scene, 2, 'twelve');
  const six = wf(scene, 1, 'half the chord is six', 4);
  const half = D1.h / 2;
  return (
    <>
      <Fig1 g={GV} q={-99} qEnd={tw} />
      <Tx x={px(GV, 0, 275)[0]} y={px(GV, 0, 275)[1]} start={tw} size={72} color={OK} pill>12</Tx>
      <Svg>
        <Tk p={px(GV, -half, D1.r)} start={six} />
        <Tk p={px(GV, half, D1.r)} start={six} />
      </Svg>
      <Tx x={px(GV, -half, 0)[0] + 10} y={px(GV, 0, D1.r)[1] + 72} start={six} size={60} color={AMB}>6</Tx>
      <Tx x={px(GV, half, 0)[0] - 10} y={px(GV, 0, D1.r)[1] + 72} start={six} size={60} color={AMB}>6</Tx>
      <EqSplit x={RX} y={170} parts={[[T`\text{ring} = \pi \times (\text{half chord})^2`, wf(scene, 0, 'pi')]]} />
      <EqSplit x={RX} y={260} parts={[[T`(\text{half chord})^2 = 36`, wf(scene, 0, 'thirty')]]} />
      <EqSplit x={RX} y={360} parts={[[T`6 \times 6`, wf(scene, 1, 'six')], [T`{}= 36`, wf(scene, 1, 'thirty')]]} />
      <EqSplit x={RX} y={450} parts={[[T`\text{half chord} = 6`, six]]} />
      <EqSplit x={RX} y={640} parts={[[T`6 \times 2 = 12`, wf(scene, 3, 'double')]]} lastColor={OK} />
      <Confetti x={1700} y={400} start={tw} seed={9} />
      <Badge x={1700} y={400} value="12" start={tw} />
      <Chime start={lineEnd(scene, 2)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s: ST = { rT: -99, raT: -99, labr: -99, pR: -99, labR: -99, triR: -99, pL: -99, triL: -99, tick: -99, ringPulse: [wf(scene, 0, 'pi')] };
  return (
    <>
      <SolFig s={s} />
      <EqSplit x={940} y={240} parts={[[T`\text{ring} = \pi \times (\text{half chord})^2`, wf(scene, 0, 'half')]]} />
      <EqSplit x={940} y={360} parts={[[T`\text{ring } 36\pi \to \text{chord } 12`, wf(scene, 1, 'backwards')]]} />
      <SignOff start={wf(scene, 1, 'see', 0, -4)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-touch': SolTouch,
  'sol1-half': SolHalf,
  'sol1-ring': SolRing,
  answer: Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ring, the chord with 16, a glowing touching point and "?". No radius, no answer.
export const Thumb: React.FC = () => {
  const ox = 330, oy = 285, k = 0.76;
  const R = 340 * k, r = 150 * k, h = Math.sqrt(340 * 340 - 150 * 150) * k;
  const arc = (c: number) => `M${ox - c},${oy} a${c},${c} 0 1,0 ${2 * c},0 a${c},${c} 0 1,0 ${-2 * c},0 Z`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['It Just', <span key="o" style={{ color: RED }}>Touches</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`${arc(R)} ${arc(r)}`} fillRule="evenodd" fill={RINGC} fillOpacity={0.65} />
          <circle cx={ox} cy={oy} r={R} fill="none" stroke={INK} strokeWidth={8} />
          <circle cx={ox} cy={oy} r={r} fill="none" stroke={INK} strokeWidth={8} />
          <line x1={ox - h} y1={oy - r} x2={ox + h} y2={oy - r} stroke={AMB} strokeWidth={12} strokeLinecap="round" />
          <circle cx={ox} cy={oy - r} r={30} fill={AMB} fillOpacity={0.3} />
          <circle cx={ox} cy={oy - r} r={13} fill={AMB} />
        </svg>
        <div style={{ position: 'absolute', left: ox - 100, top: oy - 340 * k + 14, width: 200, textAlign: 'center', fontSize: 84, fontWeight: 900, color: AMB, lineHeight: 1.1 }}>16</div>
        <div style={{ position: 'absolute', left: ox - 100, top: oy + 160 * k, width: 200, textAlign: 'center', fontSize: 130, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>?</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
