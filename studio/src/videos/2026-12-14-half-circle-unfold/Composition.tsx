import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-half-circle-unfold';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const OK = C.green;
const AMB = '#f5a524';
const RED = C.red;
const BG = C.bg;
const INK = '#333333';
const GREY = '#9aa1b3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, fr] of raw) for (const p of w.split('-')) if (p) out.push([p, fr]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (from words.json, whisper-aligned). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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

// ---------- small building blocks ----------
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; align?: 'left' | 'center' | 'right'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = true, w, align = 'center', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 10}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Parts of one row on one baseline, each fading in when spoken (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = INK, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, ...style }}>{children}</svg>
);
const SHADOW = 'drop-shadow(0 6px 12px rgba(30,40,80,0.16))';

// ---------- the question card and choice row ----------
const CHOICES = ['3', '4', '5', '7', '8'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 0 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 150, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      A {mk(g(0), '24 by 10')} sheet of paper is {mk(g(1), 'folded in half three times')}, each time bringing {mk(g(2), 'the left edge onto the right edge')}, to make the strip {mk(g(3), '3 wide')} shown. {mk(g(4), 'The two loose side edges of the sheet end up on the right side of the strip.')} {mk(g(5), 'A half circle is cut from the middle of the right side.')} {mk(g(6), 'After unfolding, how many holes are completely inside the sheet?')}
    </div>
  );
};

// ---------- the folded strip (180 x 600 px = 3 x 10 units), one solid outline, one bite ----------
const Scissors: React.FC<{ x: number; y: number; s?: number; start?: number; open?: number }> = ({ x, y, s = 1, start = 0, open }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const th = open ?? 17 + 9 * Math.sin((f - start) / 5);
  const blade = (rot: number) => (
    <g transform={`rotate(${rot})`}>
      <line x1={-74} y1={0} x2={44} y2={0} stroke={VIO} strokeWidth={10} strokeLinecap="round" />
      <circle cx={68} cy={0} r={24} fill="none" stroke={VIO} strokeWidth={9} />
    </g>
  );
  return <g transform={`translate(${x} ${y}) scale(${s})`} opacity={ease(f, start, 8)}>{blade(th)}{blade(-th)}</g>;
};

const StripG: React.FC<{ x: number; y: number; s?: number; edge?: number; bite?: string; biteW?: number }> = ({ x, y, s = 1, edge = 0, bite = INK, biteW = 5 }) => {
  const d = `M0 0 H180 V240 A60 60 0 0 0 180 360 V600 H0 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{ filter: SHADOW }}>
        <path d={d} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
      <path d="M180 240 A60 60 0 0 0 180 360" fill={BG} stroke={bite} strokeWidth={biteW} />
      <path d="M180 240 A60 60 0 0 0 180 360 Z" fill={BG} />
      {edge > 0 && <line x1={180} y1={0} x2={180} y2={240} stroke={INK} strokeWidth={12 * edge} strokeLinecap="round" />}
      {edge > 0 && <line x1={180} y1={360} x2={180} y2={600} stroke={INK} strokeWidth={12 * edge} strokeLinecap="round" />}
    </g>
  );
};

// ---------- the open sheet, 60 px per unit, right edge fixed at x = 1680 ----------
const TOP = 200, BOT = 800, CY = 500, R = 60;
type Cut = { x: number; at?: number; stroke?: (f: number) => string; sw?: (f: number) => number };
const cutEl = (c: Cut, f: number, i: number) => {
  const r = c.at === undefined ? R : R * Math.min(1.1, pop(f, c.at));
  if (r <= 0.5) return null;
  return <circle key={i} cx={c.x} cy={CY} r={r} fill={BG} stroke={c.stroke ? c.stroke(f) : GREY} strokeWidth={c.sw ? c.sw(f) : 5} />;
};
const Piece: React.FC<{ id: string; x0: number; x1: number; cuts: Cut[]; f: number; tf?: string }> = ({ id, x0, x1, cuts, f, tf }) => (
  <g transform={tf}>
    <defs>
      <clipPath id={id}><rect x={x0} y={TOP} width={x1 - x0} height={BOT - TOP} /></clipPath>
    </defs>
    <rect x={x0 - 0.6} y={TOP} width={x1 - x0 + 1.2} height={BOT - TOP} fill="#fff" stroke="#d9dde8" strokeWidth={2} />
    <g clipPath={`url(#${id})`}>{cuts.map((c, i) => cutEl(c, f, i))}</g>
  </g>
);
/** Open sheet [x0, 1680] with a flap [fx0, x0] that grows out from under it (scaleX 0 to 1 around the crease at x0). */
const Sheet: React.FC<{ x0: number; cuts: Cut[]; fx0?: number; fcuts?: Cut[]; flapStart?: number; flapDur?: number; zoom?: number; creases?: { x: number; start: number; op?: number }[]; edges?: { x: number; start: number }[] }> = ({
  x0, cuts, fx0, fcuts = [], flapStart = 0, flapDur = 22, zoom = 1, creases = [], edges = [],
}) => {
  const f = useCurrentFrame();
  const sp = ease(f, flapStart, flapDur);
  const left = fx0 !== undefined && sp > 0.005 ? fx0 : x0;
  void left;
  return (
    <Svg>
      <g transform={`translate(960 500) scale(${zoom}) translate(-960 -500)`}>
        <g style={{ filter: SHADOW }}>
          {fx0 !== undefined && sp > 0.005 && <Piece id={`fl-${SLUG}-${x0}`} x0={fx0} x1={x0} cuts={fcuts} f={f} tf={`translate(${x0} 0) scale(${sp} 1) translate(${-x0} 0)`} />}
          <Piece id={`mn-${SLUG}-${x0}`} x0={x0} x1={1680} cuts={cuts} f={f} />
        </g>
        {creases.map((c, i) => f >= c.start && (
          <line key={i} x1={c.x} y1={TOP - 6} x2={c.x} y2={BOT + 6} stroke={VIO} strokeWidth={6} strokeDasharray="16 11" opacity={(c.op ?? 1) * ease(f, c.start, 10)} />
        ))}
        {edges.map((e, i) => f >= e.start && (
          <line key={i} x1={e.x} y1={TOP} x2={e.x} y2={BOT} stroke={INK} strokeWidth={14 * ease(f, e.start, 10)} strokeLinecap="round" />
        ))}
      </g>
    </Svg>
  );
};
const strokeAt = (start: number, color: string, base = GREY) => (f: number) => (f >= start ? color : base);
const widthAt = (start: number, w = 9) => (f: number) => 5 + (w - 5) * ease(f, start, 8);
const flash = (start: number, color: string, base = GREY) => (f: number) => (f >= start ? color : base);

/** A dimension line with end ticks above the sheet. */
const Dim: React.FC<{ x0: number; x1: number; y: number; start: number; end?: number }> = ({ x0, x1, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <Svg>
      <g opacity={o} stroke={INK} strokeWidth={5} strokeLinecap="round">
        <line x1={x0} y1={y} x2={x1} y2={y} />
        <line x1={x0} y1={y - 14} x2={x0} y2={y + 14} />
        <line x1={x1} y1={y - 14} x2={x1} y2={y + 14} />
      </g>
    </Svg>
  );
};
const NumDot: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; color?: string }> = ({ x, y, start, end = INF, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 36, top: y - 36, width: 72, height: 72, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>
      {children}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const call = wf(scene, 0, 'call');
  return (
    <>
      <Svg><StripG x={880} y={200} bite={VIO} biteW={5} /></Svg>
      <Svg><Scissors x={1170} y={500} s={1.1} start={wf(scene, 0, 'snipped')} /></Svg>
      <Chip x={700} y={230} start={4} color={VIO} size={52} center>Otis</Chip>
      <Chip x={1330} y={290} start={call} color={AMB} size={56} center>Call it first!</Chip>
    </>
  );
};

// ---------- question ----------
const STRIP_X = 1300;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['three', 'four', 'five', 'seven', 'eight'].map((w) => wf(scene, 5, w));
  const l3 = wf(scene, 2, 'left');
  const l4 = wf(scene, 3, 'loose');
  const l5 = wf(scene, 4, 'half');
  const sx = 880 + (STRIP_X - 880) * k;
  const sy = 200 - 50 * k;
  const pulse = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - l5) / 40))));
  const arrow = ease(f, l3, 14) * (1 - ease(f, l4 - 6, 8));
  return (
    <>
      <QCard w={1100} m={[wf(scene, 1, 'twenty four'), wf(scene, 1, 'three times'), wf(scene, 2, 'left'), wf(scene, 2, 'three wide'), wf(scene, 3, 'two'), wf(scene, 4, 'half'), wf(scene, 5, 'after')]} />
      <ChoiceRow x={60} y={690} pulses={pulses} />
      <Svg>
        <StripG x={sx} y={sy} edge={ease(f, l4, 14)} bite={pulse > 0.05 ? AMB : INK} biteW={5 + 5 * pulse} />
        <g opacity={arrow}>
          <line x1={sx + 170} y1={100} x2={sx + 10} y2={100} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <path d={`M${sx + 40} 74 L${sx + 8} 100 L${sx + 40} 126`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Svg>
      <Label x={sx + 90} y={762} start={wf(scene, 2, 'three wide')} size={52}>3</Label>
      <Label x={sx - 52} y={420} start={wf(scene, 1, 'ten')} size={52}>10</Label>
    </>
  );
};

// ---------- asked ----------
const GenCard: React.FC<{ cx: number; start: number; children: React.ReactNode }> = ({ cx, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Svg style={{ opacity: ease(f, start, 10) }}>
      <g style={{ filter: SHADOW }}><rect x={cx - 210} y={280} width={420} height={300} fill="#fff" stroke="#d9dde8" strokeWidth={2} /></g>
      {children}
    </Svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'hole');
  const b = wf(scene, 1, 'bite');
  const g = ease(f, wf(scene, 0, 'paper'), 14);
  return (
    <>
      <GenCard cx={480} start={a - 4}>
        <circle cx={480} cy={430} r={70} fill={BG} stroke={OK} strokeWidth={10} />
        <circle cx={480} cy={430} r={70 + 14 * g} fill="none" stroke={OK} strokeWidth={5} opacity={0.6 * (1 - g)} />
      </GenCard>
      <Label x={480} y={620} start={wf(scene, 0, 'paper')} size={52} color={OK}>hole: paper all around</Label>
      <GenCard cx={1440} start={b - 4}>
        <path d="M1650 370 A70 70 0 0 0 1650 510 Z" fill={BG} stroke="none" />
        <path d="M1650 370 A70 70 0 0 0 1650 510" fill="none" stroke={AMB} strokeWidth={10} />
      </GenCard>
      <Label x={1440} y={620} start={wf(scene, 1, 'notch')} size={52} color={AMB}>notch: not a hole</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1100} />
    <ChoiceRow x={60} y={690} />
    <Svg><StripG x={1210} y={250} s={0.5} /></Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = wf(scene, 1, 'twin');
  const p = ease(f, tw, 14);
  return (
    <>
      <Svg><StripG x={1500} y={200} /></Svg>
      <Label x={500} y={160} start={wf(scene, 0, 'newest')} size={52} color={VIO}>newest fold first</Label>
      <Svg>
        <g style={{ filter: SHADOW }}><rect x={300} y={280} width={400} height={300} fill="#fff" stroke="#d9dde8" strokeWidth={2} /></g>
        <path d="M300 370 A60 60 0 0 1 300 490 Z" fill={BG} />
        <path d="M300 370 A60 60 0 0 1 300 490" fill="none" stroke={INK} strokeWidth={6} />
        <line x1={500} y1={264} x2={500} y2={596} stroke={VIO} strokeWidth={7} strokeDasharray="16 11" />
        <g opacity={p}>
          <path d="M700 370 A60 60 0 0 0 700 490 Z" fill={BG} />
          <path d="M700 370 A60 60 0 0 0 700 490" fill="none" stroke={OK} strokeWidth={8} />
        </g>
        <path d="M300 370 A60 60 0 0 1 300 490" fill="none" stroke={OK} strokeWidth={8} opacity={p} />
      </Svg>
      <Label x={500} y={620} start={tw} size={52} color={OK}>mirror twin</Label>
    </>
  );
};

const Third: SceneComponent = ({ scene }) => {
  const sw = wf(scene, 1, 'mirror');
  const amb = wf(scene, 2, 'both');
  return (
    <>
      <Sheet
        x0={1500}
        cuts={[{ x: 1680, stroke: strokeAt(amb, AMB), sw: widthAt(amb) }]}
        fx0={1320}
        fcuts={[{ x: 1320, at: sw + 14, stroke: strokeAt(amb, AMB), sw: widthAt(amb) }]}
        flapStart={sw}
        creases={[{ x: 1500, start: wf(scene, 0, 'third') }]}
      />
      <Label x={1500} y={125} start={wf(scene, 0, 'third')} end={wf(scene, 1, 'mirror')} size={48} color={VIO}>fold 3 crease</Label>
      <Dim x0={1320} x1={1680} y={168} start={wf(scene, 1, 'six') - 6} end={amb} />
      <Label x={1500} y={105} start={wf(scene, 1, 'six')} end={amb} size={52}>6 wide</Label>
      <Label x={1320} y={125} start={amb + 4} size={48} color={AMB}>on an edge</Label>
      <Label x={1680} y={125} start={amb + 4} size={48} color={AMB}>on an edge</Label>
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const sw = wf(scene, 1, 'halves');
  const full = wf(scene, 1, 'close');
  const twin = wf(scene, 3, 'twin');
  const grn = strokeAt(full, OK);
  const gw = widthAt(full, 10);
  const wide = wf(scene, 3, 'twelve');
  return (
    <>
      <Sheet
        x0={1320}
        cuts={[{ x: 1320, stroke: grn, sw: gw }, { x: 1680 }]}
        fx0={960}
        fcuts={[{ x: 1320, stroke: grn, sw: gw }, { x: 960, at: twin, stroke: strokeAt(twin, AMB), sw: widthAt(twin) }]}
        flapStart={sw}
        creases={[{ x: 1500, start: 0, op: 0.4 }, { x: 1320, start: wf(scene, 0, 'second') }]}
      />
      <Label x={1320} y={125} start={wf(scene, 0, 'second')} end={sw} size={48} color={VIO}>fold 2 crease</Label>
      <NumDot x={1320} y={380} start={wf(scene, 2, 'first')}>1</NumDot>
      <Dim x0={960} x1={1680} y={168} start={wide - 6} />
      <Label x={1320} y={105} start={wide} size={52}>12 wide</Label>
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = at(scene, 1);
  const whole = wf(scene, 1, 'hole');
  const t600 = wf(scene, 2, 'mirror');
  const t240 = wf(scene, 3, 'twin');
  const notch1 = wf(scene, 3, 'right');
  const edge = wf(scene, 4, 'loose');
  const zoomAt = wf(scene, 5, 'whole');
  const zoom = 1 - 0.2 * ease(f, zoomAt, 30);
  const bright = wf(scene, 5, 'open');
  const fin = wf(scene, 6, 'three');
  const g1 = (s: number) => (f: number) => (f >= bright ? OK : f >= s ? OK : GREY);
  const gw = (s: number) => (f: number) => 5 + 5 * ease(f, s, 8) + 4 * ease(f, bright, 14);
  const amb = (s: number) => (f: number) => (f >= s ? AMB : GREY);
  const fade = 1 - ease(f, zoomAt - 14, 12);
  return (
    <>
      <Sheet
        x0={960}
        zoom={zoom}
        cuts={[
          { x: 960, stroke: g1(whole), sw: gw(whole) },
          { x: 1320, stroke: g1(0), sw: gw(0) },
          { x: 1680, stroke: amb(notch1), sw: widthAt(notch1) },
        ]}
        fx0={240}
        fcuts={[
          { x: 960, stroke: g1(whole), sw: gw(whole) },
          { x: 600, at: t600, stroke: g1(t600), sw: gw(t600) },
          { x: 240, at: t240, stroke: amb(t240), sw: widthAt(t240) },
        ]}
        flapStart={sw}
        creases={[{ x: 1500, start: 0, op: 0.35 }, { x: 1320, start: 0, op: 0.35 }, { x: 960, start: wf(scene, 0, 'first') }]}
        edges={[{ x: 240, start: edge }, { x: 1680, start: edge }]}
      />
      <div style={{ position: 'absolute', inset: 0, opacity: fade }}>
        <Label x={960} y={125} start={wf(scene, 0, 'first')} end={sw} size={48} color={VIO}>fold 1 crease</Label>
        <NumDot x={1320} y={380} start={0}>1</NumDot>
        <NumDot x={960} y={380} start={wf(scene, 1, 'two')}>2</NumDot>
        <NumDot x={600} y={380} start={wf(scene, 2, 'three')}>3</NumDot>
        <Label x={1795} y={470} start={notch1 + 10} size={48} color={AMB}>notch</Label>
        <Label x={150} y={470} start={t240 + 14} size={48} color={AMB}>notch</Label>
        <Label x={1680} y={125} start={edge + 4} size={48}>loose edge</Label>
        <Label x={240} y={125} start={edge + 4} size={48}>loose edge</Label>
      </div>
      <Chip x={1180} y={108} center start={fin} color={OK} size={92}>3 holes</Chip>
      <ChoiceRow x={540} y={776} start={fin} greenAt={wf(scene, 6, 'choice')} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- end view of the layer stack (Solution 2 and the traps) ----------
const LY = (k: number) => 66 * (3.5 - k);
const ypos = (n: number, j: number) => -66 * (8 / n) * (j - (n - 1) / 2);
const EVG: React.FC<{ cx: number; cy: number; s?: number; children: React.ReactNode }> = ({ cx, cy, s = 1, children }) => (
  <Svg><g transform={`translate(${cx} ${cy}) scale(${s})`}>{children}</g></Svg>
);
const Layers: React.FC<{ dbl?: number[]; start?: number; hot?: Record<number, string> }> = ({ dbl, start = 0, hot = {} }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let ys: number[];
  if (!dbl) ys = [0, 1, 2, 3, 4, 5, 6, 7].map((j) => ypos(8, j));
  else {
    const k = dbl.filter((t) => f >= t).length;
    if (k === 0) ys = [0];
    else {
      const p = ease(f, dbl[k - 1], 16);
      const nPrev = 2 ** (k - 1);
      const nNext = 2 ** k;
      ys = Array.from({ length: nNext }, (_, j) => ypos(nPrev, Math.floor(j / 2)) + (ypos(nNext, j) - ypos(nPrev, Math.floor(j / 2))) * p);
    }
  }
  return (
    <g opacity={ease(f, start, 8)}>
      {ys.map((y, j) => (
        <line key={j} x1={-200} y1={y} x2={200} y2={y} stroke={hot[j] ?? '#7d8597'} strokeWidth={10} strokeLinecap="round" />
      ))}
    </g>
  );
};
const Arc: React.FC<{ side: 'L' | 'R'; a: number; b: number; start: number; color: (f: number) => string; sw?: number; dur?: number; end?: number }> = ({ side, a, b, start, color, sw = 9, dur = 18, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x = side === 'R' ? 200 : -200;
  const ya = LY(a), yb = LY(b);
  const k = (1.333 * Math.abs(ya - yb)) / 2 * (side === 'R' ? 1 : -1);
  const p = ease(f, start, dur);
  return <path d={`M${x} ${ya} C${x + k} ${ya}, ${x + k} ${yb}, ${x} ${yb}`} fill="none" stroke={color(f)} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};
const Dot: React.FC<{ k: number; start: number; r?: number; color?: string; end?: number }> = ({ k, start, r = 14, color = '#7d8597', end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={200} cy={LY(k)} r={r * Math.min(1.1, pop(f, start))} fill={color} />;
};
const RIGHT_ARCS: [number, number][] = [[2, 3], [5, 6], [4, 7]];
const LEFT_ARCS: [number, number][] = [[3, 4], [2, 5], [1, 6], [0, 7]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = wf(scene, 0, 'double');
  const dbl = [d1, d1 + 24, d1 + 48];
  const eight = wf(scene, 0, 'eight');
  const dots0 = wf(scene, 1, 'every');
  const loose = wf(scene, 2, 'loose');
  const twoAt = wf(scene, 2, 'two');
  const joined = wf(scene, 3, 'joined');
  const arcT = [joined, joined + 20, joined + 40];
  const gAt = wf(scene, 4, 'three', 0);
  const green = (s: number) => (ff: number) => (ff >= s ? OK : VIO);
  const cx = 1000, cy = 500;
  return (
    <>
      <EVG cx={cx} cy={cy}>
        <Layers dbl={dbl} />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const s = dots0 + k * 7;
          const isLoose = k < 2;
          const shrink = ease(f, twoAt, 10);
          const r = isLoose ? 32 : 32 - 18 * shrink;
          return (
            <g key={k}>
              {f >= s && f < joined + 200 && (
                <g>
                  <circle cx={200} cy={LY(k)} r={r * Math.min(1.1, pop(f, s))} fill={isLoose && f >= loose ? INK : f >= twoAt && !isLoose ? '#b9bfcc' : VIO} />
                  {r > 28 && <text x={200} y={LY(k) + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" style={{ fontFamily: 'inherit' }}>{k + 1}</text>}
                </g>
              )}
            </g>
          );
        })}
        {RIGHT_ARCS.map(([a, b], i) => (
          <Arc key={i} side="R" a={a} b={b} start={arcT[i]} color={green(gAt + i * 10)} />
        ))}
        {RIGHT_ARCS.map(([a, b], i) => f >= gAt + i * 10 + 12 && (
          <circle key={`c${i}`} cx={200 + 1.333 * Math.abs(LY(a) - LY(b)) / 2 + 52} cy={(LY(a) + LY(b)) / 2} r={24} fill="none" stroke={OK} strokeWidth={8} opacity={ease(f, gAt + i * 10 + 12, 10)} />
        ))}
      </EVG>
      {/* the doubling ticks */}
      {dbl.map((t, i) => <Chip key={i} x={1400} y={300} center start={t} end={t + 26} color={AMB} size={56}>{'×2'}</Chip>)}
      <Chip x={380} y={300} center start={eight} color={VIO} size={56}>8 layers</Chip>
      <Label x={1480} y={250} start={wf(scene, 1, 'eight')} end={loose} size={52} color={VIO}>8 ends</Label>
      <Label x={1460} y={cy + 110} start={loose + 6} w={520} size={48} align="left" center={false}>{'loose edge:'}<br />{'1 layer'}</Label>
      <Label x={70} y={430} start={wf(scene, 3, 'six', 1)} size={52} color={INK} center={false} align="left">{'6 ends'}</Label>
      <EqSplit x={70} y={510} parts={[[T`6 \div 2`, wf(scene, 3, 'two')], [T`= 3\ \text{creases}`, wf(scene, 3, 'three')]]} size={60} />
      <EqSplit x={70} y={620} parts={[[T`3\ \text{creases}`, wf(scene, 4, 'three')], [T`\to\ 3\ \text{holes}`, wf(scene, 4, 'three', 1)]]} size={60} lastColor={OK} />
      <Chip x={960} y={745} center start={wf(scene, 5, 'lots')} color={VIO} size={48} soft>{'When to use it: lots of folds — no drawing'}</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const cx = 600, cy = 480, sc = 0.75;
  const rightCol = (ff: number) => (ff >= wf(scene, 2, 'only') ? OK : VIO);
  const leftStart = wf(scene, 2, 'counts');
  const greyAt = wf(scene, 3, 'other');
  const pairAt = wf(scene, 4, 'pairing');
  const noPartner = wf(scene, 4, 'loose');
  const leftCol = (ff: number) => (ff >= greyAt ? '#b9bfcc' : VIO);
  const looseAt = wf(scene, 0, 'two');
  const holes = wf(scene, 0, 'three');
  const e6 = wf(scene, 5, 'one');
  const hoop = wf(scene, 5, 'two');
  return (
    <>
      <EVG cx={cx} cy={cy} s={sc}>
        <Layers hot={f >= looseAt ? { 0: INK, 1: INK } : {}} />
        {RIGHT_ARCS.map(([a, b], i) => <Arc key={i} side="R" a={a} b={b} start={4 + i * 6} color={f >= holes && f < L[2] ? rightCol : rightCol} dur={10} />)}
        {LEFT_ARCS.map(([a, b], i) => <Arc key={`l${i}`} side="L" a={a} b={b} start={leftStart + i * 8} color={leftCol} dur={14} />)}
        {f >= noPartner && f < L[5] && [0, 1].map((k) => <circle key={`p${k}`} cx={200} cy={LY(k)} r={16 + 6 * Math.sin((f - noPartner) / 4)} fill="none" stroke={RED} strokeWidth={5} />)}
        {f >= hoop && <ellipse cx={226} cy={(LY(2) + LY(3)) / 2} rx={56} ry={58} fill="none" stroke={OK} strokeWidth={9} opacity={ease(f, hoop, 10)} />}
      </EVG>
      <Svg>{f < L[4] - 4 && <Scissors x={940} y={cy + 40} s={0.9} start={wf(scene, 3, 'scissors')} open={16} />}</Svg>
      {/* choice C */}
      <Panel x={1000} y={140} w={880} h={640} start={L[0]} end={L[2] - 4} />
      <Chip x={1040} y={170} start={wf(scene, 0, 'five') - 20} end={L[2] - 6} color={RED} size={52}>Choice C: 5</Chip>
      <Label x={1090} y={290} start={holes} end={L[2] - 6} size={76} center>3</Label>
      <Label x={1090} y={390} start={holes} end={L[2] - 6} size={48} color={C.muted} center>holes</Label>
      <Label x={1190} y={290} start={looseAt} end={L[2] - 6} size={76} center>+</Label>
      <Label x={1330} y={290} start={looseAt} end={L[2] - 6} size={76} center>2</Label>
      <Label x={1340} y={390} start={looseAt} end={L[2] - 6} size={48} color={C.muted} center>loose edges</Label>
      <Label x={1640} y={290} start={wf(scene, 0, 'adds') + 8} end={L[2] - 6} size={76} center>= 5</Label>
      {f >= wf(scene, 1, 'cut') && f < L[2] - 6 && (
        <div style={{ position: 'absolute', left: 1560, top: 338, width: 170 * ease(f, wf(scene, 1, 'cut'), 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
      )}
      {f >= L[1] && f < L[2] - 6 && <Svg style={{ opacity: ease(f, L[1], 10) }}><StripG x={1100} y={500} s={0.4} bite={AMB} biteW={22} /></Svg>}
      <Label x={1200} y={590} start={wf(scene, 1, 'notch')} end={L[2] - 6} size={56} color={AMB} center={false}>notch</Label>
      <Label x={1200} y={680} start={wf(scene, 1, 'single')} end={L[2] - 6} size={48} color={C.muted} center={false}>one layer</Label>
      {/* choice D */}
      <Panel x={1000} y={140} w={880} h={640} start={L[2]} end={L[4] - 4} />
      <Chip x={1040} y={170} start={L[2] + 2} end={L[4] - 6} color={RED} size={52}>Choice D: 7</Chip>
      <Eq x={1060} y={290} start={wf(scene, 2, 'counts') + 10} end={L[4] - 6} tex={T`7\ \text{creases}`} size={76} />
      <Label x={1060} y={430} start={wf(scene, 2, 'only')} end={L[4] - 6} size={52} color={OK} center={false}>only 3 on the right</Label>
      <Label x={1060} y={540} start={wf(scene, 3, 'four')} end={L[4] - 6} size={52} color={C.muted} center={false}>the other 4: left</Label>
      <Label x={1060} y={640} start={wf(scene, 3, 'scissors')} end={L[4] - 6} size={52} color={RED} center={false}>scissors never reach</Label>
      {/* choice B */}
      <Panel x={1000} y={140} w={880} h={640} start={L[4]} end={L[5] - 4} />
      <Chip x={1040} y={170} start={L[4] + 2} end={L[5] - 6} color={RED} size={52}>Choice B: 4</Chip>
      <Eq x={1060} y={300} start={pairAt} end={L[5] - 6} tex={T`8 \div 2 = 4`} size={76} />
      {f >= pairAt + 14 && f < L[5] - 6 && <div style={{ position: 'absolute', left: 1050, top: 346, width: 300 * ease(f, pairAt + 14, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
      <Label x={1060} y={450} start={noPartner} end={L[5] - 6} size={52} color={INK} center={false} w={780} align="left">2 loose ends: no partner</Label>
      {/* choice E */}
      <Panel x={1000} y={140} w={880} h={640} start={L[5]} />
      <Chip x={1040} y={170} start={L[5] + 2} color={RED} size={52}>Choice E: 8</Chip>
      <Eq x={1050} y={320} start={e6} tex={T`1\ \text{hole per layer} \to 8`} size={64} />
      {f >= wf(scene, 5, 'but') && <div style={{ position: 'absolute', left: 1050, top: 362, width: 760 * ease(f, wf(scene, 5, 'but'), 14), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />}
      <Label x={1060} y={480} start={hoop} size={52} color={OK} center={false} w={780} align="left">1 whole hole = 2 layers</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ marks?: number[]; p2: number; w?: number }> = ({ marks = [], p2, w = 1100 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.32, ...fadeUp(f, 0, 8) }}>
      A {mk(marks[0] ?? INF, '48 by 10')} sheet is folded in half {mk(marks[1] ?? INF, '4 times')} (left edge onto right edge each time).
      <span style={{ opacity: ease(f, p2, 10) }}> {mk(marks[2] ?? INF, 'The strip is 3 wide.')} A half circle is cut from the middle of its right side. How many holes are completely inside the sheet?</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const p2 = at(scene, 1);
  return (
    <>
      <VCard p2={p2} marks={[wf(scene, 0, 'forty eight'), wf(scene, 0, 'four'), wf(scene, 1, 'three')]} />
      <Svg><StripG x={1440} y={150} /></Svg>
      <Label x={1530} y={762} start={wf(scene, 1, 'three')} size={52}>3</Label>
      <Chip x={100} y={540} start={wf(scene, 0, 'four')} color={VIO} size={52}>FOUR folds</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard p2={0} />
    <Svg><StripG x={1210} y={250} s={0.5} /></Svg>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4);
  const end3 = lineEnd(scene, 3);
  const dotsAt = wf(scene, 0, 'sixteen', 1);
  const looseAt = wf(scene, 1, 'loose');
  const pairAt = wf(scene, 1, 'pair');
  const seven = wf(scene, 3, 'seven');
  const DX = (k: number) => 300 + k * 82;
  return (
    <>
      <Eq x={90} y={170} start={wf(scene, 0, 'four')} end={L4 - 4} tex={T`4\ \text{folds} \to 16\ \text{layers}`} size={64} />
      <Eq x={90} y={270} start={dotsAt} end={L4 - 4} tex={T`16\ \text{ends on the right}`} size={60} />
      <Eq x={90} y={370} start={wf(scene, 1, 'two')} end={L4 - 4} tex={T`16 - 2 = 14`} size={64} />
      <EqSplit x={90} y={470} parts={[[T`14 \div 2`, wf(scene, 1, 'two', 1)], [T`= 7`, seven]]} size={64} lastColor={OK} end={L4 - 4} />
      <Svg>
        <g opacity={1 - ease(f, L4 - 8, 8)}>
          {Array.from({ length: 16 }, (_, k) => {
            const s = dotsAt + k * 3;
            if (f < s) return null;
            const isLoose = k < 2 && f >= looseAt;
            return <circle key={k} cx={DX(k)} cy={690} r={22 * Math.min(1.1, pop(f, s))} fill={isLoose ? INK : f >= pairAt ? VIO : '#7d8597'} />;
          })}
          {Array.from({ length: 7 }, (_, i) => {
            const s = pairAt + i * 6;
            if (f < s) return null;
            const x1 = DX(2 + 2 * i), x2 = DX(3 + 2 * i);
            const col = f >= seven ? OK : VIO;
            return <path key={i} d={`M${x1} 690 C${x1} 600, ${x2} 600, ${x2} 690`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(f, s, 12)} />;
          })}
        </g>
      </Svg>
      <Label x={DX(0.5)} y={740} start={looseAt + 6} end={L4 - 4} size={48}>loose</Label>
      <Chip x={1480} y={290} center start={seven} end={L4 - 4} color={OK} size={92}>7 holes</Chip>
      <Chime start={end3} />
      <Eq x={90} y={190} start={wf(scene, 4, 'sixteen')} tex={T`16\ \text{layers} \to 15\ \text{creases}`} size={64} />
      <Eq x={90} y={300} start={wf(scene, 4, 'put')} tex={T`\text{last fold: } 8\ \text{on the left}`} size={64} />
      <EqSplit x={90} y={430} parts={[[T`15 - 8`, wf(scene, 5, 'fifteen')], [T`= 7`, wf(scene, 5, 'seven')]]} size={72} lastColor={OK} />
      <Label x={510} y={436} start={wf(scene, 5, 'again')} size={72} color={OK} center={false}>✓</Label>
    </>
  );
};

// ---------- recap ----------
const Mini: React.FC<{ x: number; y: number; kind: 'crease' | 'edge' | 'hole' | 'notch'; start: number }> = ({ x, y, kind, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Svg style={{ opacity: ease(f, start, 10) }}>
      <g transform={`translate(${x} ${y})`}>
        <g style={{ filter: SHADOW }}><rect x={0} y={0} width={220} height={260} fill="#fff" stroke="#d9dde8" strokeWidth={2} /></g>
        {kind === 'crease' && (<><path d="M0 100 A60 60 0 0 1 0 160 Z" fill={BG} /><line x1={0} y1={-10} x2={0} y2={270} stroke={VIO} strokeWidth={7} strokeDasharray="14 9" /></>)}
        {kind === 'edge' && (<><path d="M0 100 A60 60 0 0 1 0 160 Z" fill={BG} /><line x1={0} y1={0} x2={0} y2={260} stroke={INK} strokeWidth={10} strokeLinecap="round" /></>)}
        {kind === 'hole' && <circle cx={110} cy={130} r={60} fill={BG} stroke={OK} strokeWidth={10} />}
        {kind === 'notch' && (<><path d="M220 70 A60 60 0 0 0 220 190 Z" fill={BG} /><path d="M220 70 A60 60 0 0 0 220 190" fill="none" stroke={AMB} strokeWidth={10} /></>)}
      </g>
    </Svg>
  );
};
const Arrow: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <Label x={x} y={y} start={start} size={96} color={VIO} weight={900}>→</Label>;
};
const Recap: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'cut');
  const b = wf(scene, 0, 'loose');
  const so = wf(scene, 1, 'count');
  return (
    <>
      <Mini x={170} y={280} kind="crease" start={a} />
      <Arrow x={560} y={360} start={wf(scene, 0, 'opens')} />
      <Mini x={680} y={280} kind="hole" start={wf(scene, 0, 'whole')} />
      <Label x={560} y={600} start={wf(scene, 0, 'opens')} size={52} color={OK}>crease → hole</Label>
      <Mini x={1100} y={280} kind="edge" start={b} />
      <Arrow x={1490} y={360} start={wf(scene, 0, 'only')} />
      <Mini x={1550} y={280} kind="notch" start={wf(scene, 0, 'makes')} />
      <Label x={1440} y={600} start={wf(scene, 0, 'only')} size={52} color={AMB}>loose edge → notch</Label>
      <Chip x={960} y={170} center start={wf(scene, 1, 'three')} end={so} color={VIO} size={64}>fold ×3</Chip>
      <SignOff start={so} text="Happy hole hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-mirror': Mirror,
  'sol1-third': Third,
  'sol1-second': Second,
  'sol1-first': First,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the folded strip with its bite and scissors, a dashed "?" sheet behind.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count Before', <span key="u" style={{ color: RED }}>Opening</span>]}>
    <svg width={680} height={520} viewBox="0 0 680 520">
      <rect x={10} y={80} width={520} height={360} rx={6} fill="none" stroke="#9aa1b3" strokeWidth={8} strokeDasharray="22 16" />
      <text x={260} y={300} textAnchor="middle" fontSize={190} fontWeight={900} fill={VIO} style={{ fontFamily: 'inherit' }}>?</text>
      <g transform="translate(430 80)">
        <g style={{ filter: SHADOW }}>
          <path d="M0 0 H110 V150 A36 36 0 0 0 110 222 V360 H0 Z" fill="#fff" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        </g>
        <path d="M110 150 A36 36 0 0 0 110 222 Z" fill={BG} />
        <path d="M110 150 A36 36 0 0 0 110 222" fill="none" stroke={VIO} strokeWidth={9} />
      </g>
      <g transform="translate(600 266) scale(0.5)">
        <g transform="rotate(14)"><line x1={-74} y1={0} x2={44} y2={0} stroke={VIO} strokeWidth={14} strokeLinecap="round" /><circle cx={68} cy={0} r={24} fill="none" stroke={VIO} strokeWidth={12} /></g>
        <g transform="rotate(-14)"><line x1={-74} y1={0} x2={44} y2={0} stroke={VIO} strokeWidth={14} strokeLinecap="round" /><circle cx={68} cy={0} r={24} fill="none" stroke={VIO} strokeWidth={12} /></g>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
