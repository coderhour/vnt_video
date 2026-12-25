import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-first-digit-walks-back';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

/** Frame (scene-relative) a fraction t of the way through line i. */
const wd = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the voice finishes line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 4;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const F_ = gc('F');
const R_ = vc('R');

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; radius?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, radius = 999, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: radius, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? (w ? `-${w / 2}px` : '-50%') : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** "F = first digit, R = the rest", top-left under the chapter pill. */
const Legend: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Label x={60} y={116} center={false} start={start} end={end} size={48} weight={700} color={C.muted}>
    <span style={{ color: GRN, fontWeight: 900 }}>F</span> = first digit, <span style={{ color: VIO, fontWeight: 900 }}>R</span> = the two digits behind it
  </Label>
);

// ---------- the digit hop: the first tile (F) arcs over the others to the back ----------
const TW = 150, TH = 170, TG = 12;
const Hop: React.FC<{ cx: number; y: number; faces: string[]; scale?: number; start?: number; end?: number; faceAt?: number; hopAt?: number; arrowAt?: number; fAt?: number; rAt?: number; fLabel?: string }> = ({
  cx, y, faces, scale = 1, start = 0, end = INF, faceAt = 0, hopAt = INF, arrowAt = INF, fAt = INF, rAt = INF, fLabel = 'F',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = faces.length;
  const step = TW + TG;
  const Wd = n * TW + (n - 1) * TG;
  const p = ease(f, hopAt, 26);
  const slot = (i: number) => (i === 0 ? (n - 1) * p * step : (i - p) * step);
  const lx = (n - 1) * step + TW / 2;
  const arrowP = ease(f, arrowAt, 18);
  const rw = (n - 1) * TW + (n - 2) * TG;
  const fs = 56 / scale;
  return (
    <div style={{ position: 'absolute', left: cx - (Wd * scale) / 2, top: y, width: Wd, height: TH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={Wd} height={TH}>
        <g opacity={arrowP * (1 - 0.6 * ease(f, hopAt + 26, 10))}>
          <path d={`M ${TW / 2} -14 C ${TW / 2} -210 ${lx} -210 ${lx} -46`} fill="none" stroke={GRN} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrowP} />
          <polygon points={`${lx - 24},-52 ${lx + 24},-52 ${lx},-8`} fill={GRN} opacity={arrowP > 0.95 ? 1 : 0} />
        </g>
      </svg>
      {faces.map((t, i) => {
        const isF = i === 0;
        const col = isF ? GRN : VIO;
        const lift = isF ? -Math.sin(Math.PI * p) * 130 : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: slot(i), top: lift, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900,
            background: isF ? GT : VT, color: col, border: `6px solid ${col}`, zIndex: isF ? 2 : 1 }}>
            {f >= faceAt ? t : ''}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: slot(0), top: TH + 10, width: TW, height: 24, boxSizing: 'border-box', border: `7px solid ${GRN}`, borderTop: 'none', borderRadius: '0 0 16px 16px', opacity: ease(f, fAt, 10) }} />
      <div style={{ position: 'absolute', left: slot(0), top: TH + 42, width: TW, textAlign: 'center', fontSize: fs, fontWeight: 900, color: GRN, opacity: ease(f, fAt, 10) }}>{fLabel}</div>
      {n > 2 && (
        <>
          <div style={{ position: 'absolute', left: slot(1), top: TH + 10, width: rw, height: 24, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderTop: 'none', borderRadius: '0 0 16px 16px', opacity: ease(f, rAt, 10) }} />
          <div style={{ position: 'absolute', left: slot(1), top: TH + 42, width: rw, textAlign: 'center', fontSize: fs, fontWeight: 900, color: VIO, opacity: ease(f, rAt, 10) }}>R</div>
        </>
      )}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Moving the first digit of 472 to the end gives 724. For how many three-digit numbers does moving the first digit to the end give a number {mk(m1, 'exactly 135 larger')}?
    </div>
  );
};
const CHOICES = ['5', '6', '7', '8', '9'];
const LETTERS = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, gap = 20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LETTERS[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};


// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Hop cx={960} y={420} faces={['', '', '']} arrowAt={wd(scene, 0, 0.3)} hopAt={wd(scene, 0, 0.5)} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.18, 0.36, 0.52, 0.7, 0.86].map((t) => wd(scene, 3, t));
  return (
    <>
      <QCard y={140} w={1800} sz={48} m1={wd(scene, 2, 0.6)} />
      <Hop cx={960} y={530} scale={0.7} faces={['4', '7', '2']} start={wd(scene, 1, 0.3)} faceAt={wd(scene, 1, 0.3)} hopAt={wd(scene, 1, 0.78)} arrowAt={wd(scene, 1, 0.6)} />
      <ChoiceRow x={90} y={740} size={58} pulses={pulses} start={wd(scene, 3, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <EqSplit x={100} y={230} size={80} parts={[[T`724 - 472 = 252`, wd(scene, 0, 0.05)]]} />
    <Strike x={90} y={282} w={760} start={wd(scene, 0, 0.28)} />
    <Chip x={900} y={236} start={wd(scene, 0, 0.3)} color={RED} soft size={52}>too big a jump</Chip>
    <EqSplit x={100} y={470} size={96} parts={[[T`\text{new} - \text{old} = 135`, wd(scene, 0, 0.5)]]} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={640} size={52} gap={14} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const Split: SceneComponent = ({ scene }) => (
  <>
    <Legend start={wd(scene, 0, 0.5)} />
    <Hop cx={1280} y={250} scale={0.8} faces={['4', '7', '2']} fAt={wd(scene, 0, 0.55)} rAt={wd(scene, 0, 0.85)} hopAt={wd(scene, 3, 0.3)} arrowAt={wd(scene, 3, 0.1)} />
    <EqSplit x={100} y={400} parts={[[T`\text{old} =`, wd(scene, 2, 0.45)], [T`100${F_}`, wd(scene, 2, 0.5)], [T`+ ${R_}`, wd(scene, 2, 0.7)]]} />
    <EqSplit x={100} y={495} size={56} parts={[[T`472 =`, wd(scene, 2, 0.5)], [T`100 \times ${gc(4)}`, wd(scene, 2, 0.6)], [T`+ ${vc(72)}`, wd(scene, 2, 0.8)]]} />
    <EqSplit x={100} y={640} parts={[[T`\text{new} =`, wd(scene, 3, 0.55)], [T`10${R_}`, wd(scene, 3, 0.65)], [T`+ ${F_}`, wd(scene, 3, 0.85)]]} />
    <EqSplit x={100} y={735} size={56} parts={[[T`724 =`, wd(scene, 3, 0.55)], [T`10 \times ${vc(72)}`, wd(scene, 3, 0.65)], [T`+ ${gc(4)}`, wd(scene, 3, 0.85)]]} />
  </>
);

// ---------- solution 1: the equation ----------
const Equation: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const ahaAt = wd(scene, 3, 0.6);
  return (
    <>
      <Legend start={0} />
      <Win from={0} to={L4}>
        <EqSplit x={100} y={225} parts={[[T`10${R_} - ${R_} =`, wd(scene, 0, 0.45)], [T`9${R_}`, wd(scene, 0, 0.75)]]} />
        <EqSplit x={100} y={350} parts={[[T`${F_} - 100${F_} =`, wd(scene, 1, 0.3)], [T`-99${F_}`, wd(scene, 1, 0.7)]]} />
        <EqSplit x={100} y={475} parts={[[T`9${R_} - 99${F_} = 135`, wd(scene, 2, 0.35)]]} />
        <Chip x={1100} y={480} start={wd(scene, 2, 0.7)} color={AMB} size={60}>÷ 9</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqSplit x={100} y={225} size={72} parts={[[T`${R_} - 11${F_} = 15`, wd(scene, 3, 0.2)]]} />
        <div style={{ position: 'absolute', left: 80, top: 370, width: 800, height: 150, boxSizing: 'border-box', border: `7px solid ${VIO}`, borderRadius: 34, background: '#fff', boxShadow: '0 8px 28px rgba(123,97,255,0.2)', opacity: ease(f, ahaAt, 8), transform: `scale(${Math.min(1.08, pop(f, ahaAt))})`, transformOrigin: '0 50%' }} />
        <EqSplit x={120} y={395} size={90} parts={[[T`${R_} =`, ahaAt], [T`11${F_} + 15`, ahaAt + 6]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: the list ----------
const RY = (k: number) => 245 + k * 62;
const CX = [170, 430, 750, 1060];
const Cell: React.FC<{ col: number; y: number; start: number; color?: string; strike?: number; children: React.ReactNode }> = ({ col, y, start, color = C.ink, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: CX[col] - 150, top: y, width: 300, textAlign: 'center', fontSize: 52, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.08, pop(f, start))})` }}>
      {children}
      {strike !== undefined && f >= strike && <div style={{ position: 'absolute', left: 90, top: 30, width: 120 * ease(f, strike, 12), height: 9, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};
const List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const Rs = [26, 37, 48, 59, 70, 81, 92];
  const bk = ease(f, L6, 16);
  const rowStart = (k: number) => (k === 0 ? wd(scene, 0, 0.55) : wd(scene, 3, 0.2 + 0.11 * k));
  return (
    <>
      <Legend start={0} />
      <div style={{ opacity: ease(f, 0, 10) }}>
        {['F', 'R', 'number', 'moved'].map((h, i) => (
          <div key={i} style={{ position: 'absolute', left: CX[i] - 170, top: 180, width: 340, textAlign: 'center', fontSize: 48, fontWeight: 800, color: i === 0 ? GRN : i === 1 ? VIO : C.muted, whiteSpace: 'nowrap' }}>{h}</div>
        ))}
      </div>
      {Rs.map((r, k) => {
        const F = k + 1, num = 100 * F + r, mv = 10 * r + F;
        const s = rowStart(k);
        return (
          <div key={k}>
            <Cell col={0} y={RY(k)} start={s} color={GRN}>{F}</Cell>
            <Cell col={1} y={RY(k)} start={s} color={VIO}>{r}</Cell>
            <Cell col={2} y={RY(k)} start={k === 0 ? wd(scene, 1, 0.1) : s}>{num}</Cell>
            <Cell col={3} y={RY(k)} start={k === 0 ? wd(scene, 1, 0.55) : s} color={C.muted}>{mv}</Cell>
          </div>
        );
      })}
      <Label x={1290} y={RY(0) + 2} center={false} size={52} color={OK} start={wd(scene, 1, 0.75)} end={L6}>+135 ✓</Label>
      <Label x={1290} y={RY(1) + 2} center={false} size={52} color={GRN} start={wd(scene, 2, 0.3)} end={L6}>F +1</Label>
      <Label x={1290} y={RY(2) + 2} center={false} size={52} color={VIO} start={wd(scene, 2, 0.5)} end={L6}>R +11</Label>
      {/* L5: the next R has three digits */}
      <Cell col={0} y={RY(7)} start={wd(scene, 4, 0.1)} color={GRN}>8</Cell>
      <Cell col={1} y={RY(7)} start={wd(scene, 4, 0.1)} color={RED} strike={wd(scene, 4, 0.5)}>103</Cell>
      <Label x={1290} y={RY(7) + 2} center={false} size={52} color={RED} start={wd(scene, 4, 0.5)}>3 digits</Label>
      {/* L6: frame the seven rows */}
      <div style={{ position: 'absolute', left: 30, top: RY(0) - 6, width: 1190, height: Math.max(16, (RY(6) + 78 - RY(0)) * bk), boxSizing: 'border-box', border: `8px solid ${GRN}`, borderRadius: 24, opacity: bk > 0 ? 1 : 0 }} />
      <ChoiceRow x={300} y={790} size={48} gap={12} start={L7} greenAt={end} />
      <Confetti x={1620} y={420} start={end} seed={7} />
      <Badge x={1620} y={420} value="7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: columns, then hop ----------
const COLX = [380, 480, 580];
const Digit: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, start, color = C.ink, children, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 50, top: y, width: 100, textAlign: 'center', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.1, pop(f, start))})` }}>{children}</div>;
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5), L8 = at(scene, 7);
  const cAt = wd(scene, 1, 0.6), bAt = wd(scene, 2, 0.65), hAt = wd(scene, 3, 0.2);
  const hop = ['126', '237', '348', '459', '570', '681', '792'];
  return (
    <>
      <Win from={0} to={L6}>
        {/* the sum 1bc + 135 = bc1 */}
        <Digit x={COLX[0]} y={190} start={wd(scene, 0, 0.5)} color={GRN}>1</Digit>
        <Digit x={COLX[1]} y={190} start={wd(scene, 0, 0.5)} color={bAt <= f ? VIO : MET}>{f >= bAt ? '2' : 'b'}</Digit>
        <Digit x={COLX[2]} y={190} start={wd(scene, 0, 0.5)} color={f >= cAt ? VIO : MET}>{f >= cAt ? '6' : 'c'}</Digit>
        <Digit x={150} y={290} start={wd(scene, 0, 0.7)}>+</Digit>
        {['1', '3', '5'].map((d, i) => <Digit key={i} x={COLX[i]} y={290} start={wd(scene, 0, 0.7)}>{d}</Digit>)}
        <div style={{ position: 'absolute', left: 300, top: 400, width: 380, height: 8, background: C.ink, borderRadius: 4, opacity: ease(f, wd(scene, 0, 0.8), 8) }} />
        <Digit x={COLX[0]} y={415} start={wd(scene, 0, 0.8)} color={f >= bAt ? VIO : MET}>{f >= bAt ? '2' : 'b'}</Digit>
        <Digit x={COLX[1]} y={415} start={wd(scene, 0, 0.8)} color={f >= cAt ? VIO : MET}>{f >= cAt ? '6' : 'c'}</Digit>
        <Digit x={COLX[2]} y={415} start={wd(scene, 0, 0.8)} color={GRN}>1</Digit>
        <Digit x={COLX[1]} y={140} start={wd(scene, 2, 0.5)} size={52} color={AMB}>1</Digit>
        <Label x={760} y={200} center={false} size={56} color={GRN} start={wd(scene, 0, 0.6)}>F = 1</Label>
        <EqSplit x={800} y={290} parts={[[T`${vc('c')} + 5 = 11`, wd(scene, 1, 0.45)]]} />
        <Chip x={800} y={380} start={wd(scene, 1, 0.65)} color={VIO} soft size={56}>c = 6, carry 1</Chip>
        <EqSplit x={800} y={470} parts={[[T`2 + 3 + 1 = 6`, wd(scene, 2, 0.45)]]} />
        <Chip x={800} y={560} start={wd(scene, 2, 0.75)} color={VIO} soft size={56}>b = 2</Chip>
        <EqSplit x={800} y={650} parts={[[T`1 + 1 = 2`, hAt]]} />
        <Chip x={1280} y={655} start={wd(scene, 3, 0.55)} color={OK} size={64}>126</Chip>
        <Chip x={100} y={740} start={L5} color={VIO} soft size={52}>one number at most per first digit</Chip>
      </Win>
      <Win from={L6} to={L8}>
        <Chip x={100} y={210} start={wd(scene, 5, 0.3)} color={VIO} soft size={84}>126</Chip>
        <Chip x={460} y={215} start={wd(scene, 5, 0.45)} color={AMB} size={72}>+ 111</Chip>
        <Chip x={800} y={210} start={wd(scene, 5, 0.6)} color={VIO} soft size={84}>237</Chip>
        <Label x={100} y={370} center={false} size={56} color={GRN} start={wd(scene, 5, 0.5)}>F: first digit +1</Label>
        <Label x={100} y={450} center={false} size={56} color={VIO} start={wd(scene, 5, 0.75)}>R: the rest +11</Label>
        <EqSplit x={100} y={570} parts={[[T`10 \times 11 + 1 = 111`, wd(scene, 6, 0.4)]]} />
        <Chip x={100} y={690} start={wd(scene, 6, 0.75)} color={OK} size={56}>the gap stays 135</Chip>
      </Win>
      <Win from={L8} to={INF}>
        {hop.map((n, i) => (
          <Chip key={n} x={60 + i * 250} y={200} start={wd(scene, 7, 0.08 + 0.07 * i)} color={VIO} soft size={64}>{n}</Chip>
        ))}
        <Label x={100} y={320} center={false} size={52} color={GRN} start={wd(scene, 7, 0.45)}>F = 8: columns force 803</Label>
        <EqSplit x={100} y={390} size={60} parts={[[T`803 + 135 = 938`, wd(scene, 7, 0.55)], [rc('\\text{, but moved: } 038'), wd(scene, 7, 0.65)]]} />
        <Label x={100} y={520} center={false} size={52} color={GRN} start={wd(scene, 7, 0.75)}>F = 9: columns force 914</Label>
        <EqSplit x={100} y={590} size={60} parts={[[T`914 + 135 = 1049`, wd(scene, 7, 0.82)], [rc('\\text{, but moved: } 149'), wd(scene, 7, 0.9)]]} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const hdr = (txt: string, s: number, e: number) => <Chip x={150} y={190} start={s} end={e} color={RED} soft size={60}>{txt}</Chip>;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('Choice D: 8', 0, L2)}
      {hdr('Choice E: 9', L2, L3)}
      {hdr('Choice B: 6', L3, L5)}
      {hdr('Choice A: 5', L5, INF)}
      {/* D */}
      <EqSplit x={150} y={330} end={L2} parts={[[T`8:\ ${vc('R')} = 11 \times 8 + 15`, wd(scene, 0, 0.1)], [rc('= 103'), wd(scene, 0, 0.45)]]} />
      <Chip x={150} y={470} start={wd(scene, 0, 0.7)} end={L2} color={RED} soft size={56}>3 digits, too long</Chip>
      {/* E */}
      {Array.from({ length: 9 }, (_, i) => (
        <Chip key={i} x={150 + i * 150} y={340} start={wd(scene, 1, 0.12 + 0.07 * i)} end={L3} color={i >= 7 ? RED : GRN} soft={i >= 7} size={64}>{i + 1}</Chip>
      ))}
      <Label x={150} y={480} center={false} size={52} color={RED} start={wd(scene, 1, 0.85)} end={L3}>but only 1 to 7 fit</Label>
      {/* B */}
      <Chip x={150} y={340} start={wd(scene, 2, 0.4)} end={L4} color={VIO} soft size={72}>570</Chip>
      <Strike x={140} y={382} w={190} start={wd(scene, 2, 0.7)} end={L4} />
      <Label x={450} y={350} center={false} size={52} color={RED} start={wd(scene, 2, 0.7)} end={L4}>it has a 0</Label>
      <EqSplit x={150} y={330} parts={[[T`570 \to 705`, wd(scene, 3, 0.25)]]} end={L5} />
      <EqSplit x={150} y={450} end={L5} parts={[[T`705 - 570 = 135`, wd(scene, 3, 0.5)]]} />
      <Chip x={1100} y={460} start={wd(scene, 3, 0.8)} end={L5} color={OK} size={56}>it counts ✓</Chip>
      {/* A */}
      {['126', '237', '348', '459', '570'].map((n, i) => (
        <Chip key={n} x={150 + i * 205} y={340} start={wd(scene, 4, 0.1 + 0.12 * i)} color={VIO} soft size={56}>{n}</Chip>
      ))}
      <Label x={150} y={470} center={false} size={52} color={RED} start={wd(scene, 4, 0.7)}>stopped here</Label>
      {['681', '792'].map((n, i) => (
        <Chip key={n} x={150 + (5 + i) * 205} y={340} start={wd(scene, 5, 0.25 + 0.3 * i)} color={OK} size={56}>{n}</Chip>
      ))}
      <Label x={150} y={600} center={false} size={52} color={OK} start={L6 + 40}>681 and 792 work too</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Hop cx={700} y={380} scale={0.9} faces={['?', '?', '?']} faceAt={0} arrowAt={wd(scene, 0, 0.3)} hopAt={wd(scene, 0, 0.5)} />
    <Chip x={1500} y={400} center radius={44} start={wd(scene, 1, 0.3)} color={AMB} size={72}>exactly 207 larger</Chip>
    <Chip x={1500} y={600} center start={wd(scene, 1, 0.7)} color={GRN} size={64}>How many?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Hop cx={560} y={380} scale={0.8} faces={['?', '?', '?']} faceAt={0} />
    <Chip x={60} y={560} radius={40} start={0} color={AMB} size={64}>exactly 207 larger</Chip>
    <Chip x={60} y={720} start={0} color={GRN} size={56}>How many?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const Rs = [34, 45, 56, 67, 78, 89];
  return (
    <>
      <Legend start={0} />
      <EqSplit x={100} y={225} size={72} parts={[[T`9${R_} - 99${F_} = 207`, wd(scene, 0, 0.1)]]} />
      <EqSplit x={100} y={340} size={72} parts={[[T`${R_} = 11${F_} + 23`, wd(scene, 0, 0.7)]]} />
      {Rs.map((r, i) => (
        <div key={r}>
          <Chip x={100 + i * 290} y={500} start={wd(scene, 1, 0.3 + 0.1 * i)} color={VIO} soft size={64}>{r}</Chip>
          <Label x={100 + i * 290} y={610} center={false} size={52} color={C.muted} start={wd(scene, 1, 0.3 + 0.1 * i) + 8}>{100 * (i + 1) + r}</Label>
        </div>
      ))}
      <Chip x={100} y={710} start={wd(scene, 2, 0.35)} color={RED} soft size={56}>R = 100</Chip>
      <Strike x={90} y={750} w={290} start={wd(scene, 2, 0.5)} />
      <Label x={450} y={716} center={false} size={52} color={RED} start={wd(scene, 2, 0.5)}>3 digits, too long</Label>
      <Badge x={1600} y={300} value="6" start={end} />
      <Confetti x={1600} y={300} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Legend start={0} end={L2} />
      <EqSplit x={100} y={260} size={84} end={L2} parts={[[T`\text{old} =`, wd(scene, 0, 0.3)], [T`100${F_} + ${R_}`, wd(scene, 0, 0.45)]]} />
      <EqSplit x={100} y={420} size={84} end={L2} parts={[[T`\text{new} =`, wd(scene, 0, 0.6)], [T`10${R_} + ${F_}`, wd(scene, 0, 0.75)]]} />
      <EqSplit x={100} y={320} size={110} end={L3} parts={[[T`\text{gap} = 9${R_} - 99${F_}`, wd(scene, 1, 0.45)]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep shuffling those digits!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': Split,
  'sol1-equation': Equation,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 4 7 2 with the 4 hopping to the back. No answer, no number that works.
export const Thumb: React.FC = () => {
  const tile = (d: string, k: 'f' | 'r') => (
    <div key={d + k} style={{ width: 150, height: 170, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, background: k === 'f' ? GT : VT, color: k === 'f' ? GRN : VIO, border: `8px solid ${k === 'f' ? GRN : VIO}` }}>{d}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Front', 'Hops', <span key="u" style={{ color: VIO }}>Back?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 14 }}>{[tile('4', 'f'), tile('7', 'r'), tile('2', 'r')]}</div>
        <svg width={480} height={130} viewBox="0 0 480 130" style={{ marginTop: 6 }}>
          <path d="M 75 4 C 75 140 405 140 405 50" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <polygon points="373,50 437,50 405,8" fill={GRN} />
        </svg>
        <div style={{ marginTop: 20, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>
          <span>+ 135 ?</span>
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
