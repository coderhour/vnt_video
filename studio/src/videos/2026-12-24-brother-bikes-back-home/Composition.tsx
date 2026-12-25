import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-brother-bikes-back-home';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;

// ---------- line timing (character position inside the spoken line) ----------
/** Scene-relative frame of a phrase in line i: its character position within the line's text. `skip` is unused. */
const wf = (s: Scene, i: number, phrase: string, _skip = 0, off = 0, nth = 0) => {
  const txt = s.lines[i].text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = txt.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + Math.round(((s.lines[i].frames - 14) * idx) / txt.length) + off;
};
/** Frame just after line i's last word (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;
const INKS = '#3d4a6b';
const SOIL = 'rgba(30, 40, 80, 0.10)';
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
type P2 = [number, number];
// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A centred label that appears at `start` (and leaves at `end`); `pulse` = frame of a short grow-and-back. */
const Tag: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, start = -100, end = INF, size = 52, color = C.ink, weight = 800, pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulse) / 24));
  const sc = (0.85 + 0.15 * ease(f, start, 10)) * (1 + 0.3 * pl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** The length of one side of `tri`, written beside it. */

type SP = [React.ReactNode, number, string?];
/** A row of parts on one baseline; each part fades in at its own frame. Strings are KaTeX; `alt` replaces the part from `swapAt`. */
const EqS: React.FC<{ x: number; y: number; parts: SP[]; size?: number; ns?: number; color?: string; end?: number; swapAt?: number; gap?: number; op?: number }> = ({
  x, y, parts, size = 60, ns = 52, color = C.ink, end = INF, swapAt = INF, gap = 8, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s, alt], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={alt !== undefined && f >= swapAt ? alt : t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** A single KaTeX row that appears at `start`. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => (
  <EqS x={x} y={y} parts={[[tex, start]]} size={size} color={color} end={end} />
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A wrapping note box (fixed width), for sentences. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, w, start, end = INF, color, size = 52, soft = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = -100, end = INF, color = RED }) => {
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


// ---------- people, road, time bar ----------
const X0 = 140; // home, px
const MI = 300; // px per mile (to-scale scenes)
const mx = (mi: number) => X0 + MI * mi;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Walker: React.FC<{ x: number; y: number; s?: number; walk?: boolean; dir?: 1 | -1 }> = ({ x, y, s = 1, walk = true, dir = 1 }) => {
  const f = useCurrentFrame();
  const sw = walk ? Math.sin(f / 3 + 1) * 14 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} stroke={GRN} strokeWidth={10} strokeLinecap="round" fill="none">
      <line x1={0} y1={-62} x2={0} y2={-26} />
      <line x1={0} y1={-26} x2={sw} y2={0} />
      <line x1={0} y1={-26} x2={-sw} y2={0} />
      <line x1={0} y1={-54} x2={-sw * 0.8} y2={-34} />
      <line x1={0} y1={-54} x2={sw * 0.8} y2={-34} />
      <circle cx={0} cy={-82} r={17} fill={GRN} stroke="none" />
    </g>
  );
};
const Biker: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1 }> = ({ x, y, s = 1, dir = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <circle cx={-38} cy={-26} r={26} stroke={INKS} strokeWidth={7} />
    <circle cx={38} cy={-26} r={26} stroke={INKS} strokeWidth={7} />
    <polyline points="-38,-26 -8,-62 26,-62 38,-26" stroke={VIO} strokeWidth={8} />
    <line x1={-8} y1={-62} x2={-14} y2={-78} stroke={VIO} strokeWidth={8} />
    <line x1={-12} y1={-80} x2={4} y2={-102} stroke={VIO} strokeWidth={11} />
    <line x1={4} y1={-100} x2={28} y2={-72} stroke={VIO} strokeWidth={8} />
    <circle cx={10} cy={-124} r={16} fill={VIO} stroke="none" />
  </g>
);
const Road: React.FC<{ y: number }> = ({ y }) => (
  <Svg>
    <line x1={90} y1={y + 6} x2={1780} y2={y + 6} stroke={INKS} strokeWidth={8} strokeLinecap="round" opacity={0.35} />
    <g transform={`translate(${X0} ${y + 28})`}>
      <rect x={-22} y={14} width={44} height={34} fill="#fff" stroke={INKS} strokeWidth={5} />
      <polygon points="-32,14 0,-12 32,14" fill={INKS} opacity={0.85} />
    </g>
  </Svg>
);

type Blk = { from: number; len: number; color: string; name?: string; nameAt?: number; fillAt?: number; txt?: string; txt2?: string; txt2At?: number; dashed?: string };
/** A time bar: blocks of `len` units (`ppm` px each) from `from`. A name + dashed outline shows at nameAt, the fill grows at fillAt. */
const TimeBar: React.FC<{ x: number; y: number; ppm: number; h?: number; blocks: Blk[]; end?: number }> = ({ x, y, ppm, h = 90, blocks, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {blocks.map((b, i) => {
        const nameAt = b.nameAt ?? (b.fillAt ?? 0) - 6;
        const fa = b.fillAt ?? INF;
        const g = ease(f, fa, 18);
        const w = b.len * ppm;
        const fade = 1 - ease(f, end - 7, 7);
        const t = b.txt2 !== undefined && f >= (b.txt2At ?? INF) ? b.txt2 : b.txt;
        return (
          <div key={i}>
            {f >= nameAt && (
              <div style={{ position: 'absolute', left: x + b.from * ppm, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${b.dashed ?? b.color}`, borderRadius: 14, opacity: ease(f, nameAt, 8) * fade }} />
            )}
            {b.name && f >= nameAt && (
              <div style={{ position: 'absolute', left: x + b.from * ppm, top: y - 62, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800, color: b.color, opacity: ease(f, nameAt, 8) * fade }}>{b.name}</div>
            )}
            {f >= fa && (
              <div style={{ position: 'absolute', left: x + b.from * ppm, top: y, width: w * g, height: h, borderRadius: 14, background: b.color, overflow: 'hidden', opacity: fade }}>
                <div style={{ width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 56, fontWeight: 900, opacity: ease(f, fa + 8, 8) }}>{t}</div>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

/** The schematic path (question / variant): not to scale, no ticks. */
const Sketch: React.FC<{ y: number; ivy?: [string, number]; later?: [string, number]; bro?: [string, number]; turn?: number; goal?: [string, number]; broAt?: number }> = ({ y, ivy, later, bro, turn = INF, goal, broAt = INF }) => {
  const f = useCurrentFrame();
  const fw = ease(f, turn, 24);
  return (
    <>
      <Road y={y} />
      <Svg>
        <Walker x={1000} y={y} />
        {f >= broAt && <Biker x={300} y={y} />}
        {f >= turn && (
          <g stroke={VIO} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="22 12" opacity={ease(f, turn, 10)}>
            <path d={`M 360 ${y + 40} L ${360 + 680 * fw} ${y + 40}`} />
            {fw > 0.98 && <path d={`M 1040 ${y + 40} C 1140 ${y + 40} 1140 ${y + 100} 1040 ${y + 100} L 260 ${y + 100}`} />}
            {fw > 0.98 && <polyline points={`${290},${y + 80} ${250},${y + 100} ${290},${y + 120}`} strokeDasharray="none" />}
          </g>
        )}
      </Svg>
      {ivy && <Tag x={1000} y={y - 140} start={ivy[1]} color={GRN} size={56} weight={900}>{ivy[0]}</Tag>}
      {later && <Tag x={620} y={y - 185} start={later[1]} color={VIO} size={52} weight={900}>{later[0]}</Tag>}
      {bro && <Tag x={620} y={y - 245} start={bro[1]} color={VIO} size={56} weight={900}>{bro[0]}</Tag>}
      {goal && <Chip x={1400} y={y - 120} center start={goal[1]} color={VIO} size={52}>{goal[0]}</Chip>}
    </>
  );
};

// ---------- the question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; appear?: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz = 48, appear = -100, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, appear, 8) }}>
      Ivy walks from home at {mk(m1, '4 miles per hour')}. Thirty minutes later her brother leaves home on a bike at 12 miles per hour on the same path. He catches up with her and then rides straight back home at the same speed. When he gets home, {mk(m2, 'how many minutes has Ivy been walking?')}
    </div>
  );
};
const CHOICES = ['45', '50', '60', '75', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{String.fromCharCode(65 + i)}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const iv = 200 + 380 * ease(f, 0, 110);
  const br = 140 + 330 * ease(f, 40, 80);
  return (
    <>
      <Road y={520} />
      <Svg>
        <Walker x={iv} y={520} s={1.6} />
        {f >= 40 && <Biker x={br} y={520} s={1.6} />}
      </Svg>
      <Chip x={900} y={300} center start={wf(scene, 0, 'zooms')} color={VIO} size={64}>a chase!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['forty-five', 'fifty', 'sixty', 'seventy-five', 'ninety'].map((w) => wf(scene, 5, w));
  return (
    <>
      <Sketch y={300}
        ivy={['4 mph', wf(scene, 1, 'four')]}
        later={['30 minutes later', wf(scene, 2, 'thirty')]}
        bro={['12 mph', wf(scene, 2, 'twelve')]}
        broAt={wf(scene, 2, 'thirty')}
        turn={wf(scene, 3, 'rides straight')}
        goal={['Ivy walked: ? min', wf(scene, 4, 'how many')]} />
      <QCard x={60} y={440} w={1800} appear={20} m1={wf(scene, 1, 'four')} m2={wf(scene, 4, 'how many')} />
      <ChoiceRow x={60} y={762} size={52} pulses={pulses} start={wf(scene, 5, 'is it') - 4} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ivx = X0 + 760 * ease(f, 20, 250);
  const stopAt = wf(scene, 1, 'stops');
  const bAt = wf(scene, 1, 'back home');
  return (
    <>
      <Road y={360} />
      <Svg>
        <Walker x={ivx} y={360} s={1.3} />
        {f >= bAt && <Biker x={X0 + 10} y={360} s={1.3} dir={-1} />}
      </Svg>
      <Chip x={X0 + 140} y={150} center start={wf(scene, 0, 'starts')} end={bAt} color={GRN} size={56}>START</Chip>
      <Chip x={X0 + 400} y={150} center start={bAt} color={RED} size={56}>STOP</Chip>
      <Card x={140} y={520} w={780} h={270} color={VIO} start={wf(scene, 0, 'clock')} />
      <Label x={190} y={545} start={wf(scene, 0, 'clock')} size={56} color={VIO}>Ivy's clock</Label>
      <Label x={190} y={635} start={wf(scene, 0, 'starts')} end={wf(scene, 0, 'starts') + 25} size={96}>0 min</Label>
      <Label x={190} y={635} start={wf(scene, 0, 'starts') + 25} size={96} color={VIO}>? min</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1230} />
    <ChoiceRow x={60} y={600} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const BAR_Y = 610;
const VAR_Y = 540;
const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = 270;
  const walkA = at(scene, 1, 0.1);
  const chaseA = wf(scene, 3, 'two over eight');
  const e1 = ease(f, walkA, 100);
  const e2 = ease(f, chaseA, 90);
  const ivx = mx(2 * e1 + e2);
  const bx = X0 + 900 * e2;
  const moving = (f > walkA && f < walkA + 100) || (f > chaseA && f < chaseA + 90);
  const e = (n: number) => at(scene, n);
  return (
    <>
      <Road y={RY} />
      <Svg>
        <Walker x={ivx} y={RY} walk={moving} />
        {f >= e(2) && <Biker x={bx} y={RY} />}
      </Svg>
      <Tag x={mx(2)} y={RY + 70} start={wf(scene, 1, 'two', 0, 0, 1)} size={52} color={GRN}>2 miles</Tag>
      <Tag x={mx(3)} y={RY + 70} start={wf(scene, 4, 'three miles')} size={52} color={VIO} pulse={wf(scene, 5, 'three miles')}>3 miles</Tag>
      <Eq x={140} y={385} start={wf(scene, 1, 'half of four')} end={e(2)} tex={T`\dfrac{1}{2} \times 4 = 2 \text{ miles}`} />
      <Eq x={140} y={385} start={wf(scene, 2, 'so he gains')} end={e(3)} tex={T`12 - 4 = 8 \text{ miles per hour}`} />
      <Eq x={140} y={385} start={wf(scene, 3, 'two over eight')} end={e(4)} tex={T`\dfrac{2}{8} = \dfrac{1}{4} \text{ h} = 15 \text{ min}`} />
      <Eq x={140} y={385} start={wf(scene, 4, 'one fourth of twelve')} end={e(5)} tex={T`\dfrac{1}{4} \times 12 = 3 \text{ miles}`} />
      <Eq x={140} y={385} start={wf(scene, 5, 'three fourths of four')} tex={T`\dfrac{3}{4} \times 4 = 3 \text{ miles}`} />
      <TimeBar x={140} y={BAR_Y} ppm={20} blocks={[
        { from: 0, len: 30, color: GRN, name: 'alone', nameAt: at(scene, 0, 0.55), fillAt: wf(scene, 1, 'thirty'), txt: '30' },
        { from: 30, len: 15, color: VIO, name: 'chase', nameAt: at(scene, 0, 0.7), fillAt: wf(scene, 3, 'fifteen minutes'), txt: '15' },
        { from: 45, len: 15, color: AMB, name: 'ride home', nameAt: at(scene, 0, 0.82) },
      ]} />
      <Svg>
        <path d={`M ${X0} ${BAR_Y + 118} L ${X0} ${BAR_Y + 132} L ${X0 + 900} ${BAR_Y + 132} L ${X0 + 900} ${BAR_Y + 118}`} stroke={INKS} strokeWidth={6} fill="none" opacity={ease(f, wf(scene, 5, 'forty-five'), 10)} />
      </Svg>
      <Tag x={X0 + 450} y={BAR_Y + 185} start={wf(scene, 5, 'forty-five')} size={64} color={INKS}>45 minutes: both at 3 miles</Tag>
    </>
  );
};

const SolBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const RY = 270;
  const a = at(scene, 0, 0.1);
  const e = ease(f, a, 150);
  const bx = lerp(mx(3), X0, e);
  const ivx = mx(3 + e);
  const end = lineEnd(scene, 2);
  return (
    <>
      <Road y={RY} />
      <Svg>
        <Walker x={ivx} y={RY} walk={f > a && f < a + 150} />
        <Biker x={bx} y={RY} dir={-1} />
      </Svg>
      <Tag x={mx(3)} y={RY + 70} size={52} color={VIO}>3 miles</Tag>
      <Eq x={140} y={385} start={wf(scene, 0, 'at the same')} end={at(scene, 1)} tex={T`\dfrac{3}{12} = \dfrac{1}{4} \text{ h} = 15 \text{ min}`} />
      <Eq x={140} y={385} start={at(scene, 1, 0.05)} tex={T`30 + 15 + 15 =`} />
      <Chip x={720} y={392} start={at(scene, 2, 0.05)} color={OK} size={64}>60 min</Chip>
      <TimeBar x={140} y={BAR_Y} ppm={20} blocks={[
        { from: 0, len: 30, color: GRN, name: 'alone', nameAt: -100, fillAt: -100, txt: '30' },
        { from: 30, len: 15, color: VIO, name: 'chase', nameAt: -100, fillAt: -100, txt: '15' },
        { from: 45, len: 15, color: AMB, name: 'ride home', nameAt: -100, fillAt: wf(scene, 0, 'fifteen minutes'), txt: '15' },
      ]} />
      <ChoiceRow x={60} y={770} size={52} start={at(scene, 2)} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PW = 340; // px per "part"
const PX = 380;
const Sol2: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const p = (k: number) => at(scene, 1, 0.35) + 22 * k;
  return (
    <>
      <Eq x={140} y={170} start={wf(scene, 0, 'twelve is')} tex={T`12 = 3 \times 4`} size={72} />
      <Label x={640} y={178} start={wf(scene, 0, 'three times as fast')} size={56} color={VIO}>he is 3 times as fast</Label>
      <Label x={140} y={400} start={wf(scene, 1, 'ivy needs')} size={52} color={GRN}>Ivy</Label>
      <Label x={140} y={620} start={wf(scene, 2, 'his ride')} size={52} color={VIO}>Bike</Label>
      <Label x={PX} y={312} start={wf(scene, 1, 'cut her')} size={48} color={GRN}>Ivy's time to the spot</Label>
      <TimeBar x={PX} y={380} ppm={1} blocks={[
        { from: 0, len: PW - 8, color: GRN, nameAt: p(0), fillAt: p(0), txt: 'part', txt2: '15', txt2At: wf(scene, 3, 'fifteen') },
        { from: PW, len: PW - 8, color: GRN, nameAt: p(1), fillAt: p(1), txt: 'part', txt2: '15', txt2At: wf(scene, 3, 'fifteen') },
        { from: 2 * PW, len: PW - 8, color: GRN, nameAt: p(2), fillAt: p(2), txt: 'part', txt2: '15', txt2At: wf(scene, 3, 'fifteen') },
        { from: 3 * PW, len: PW - 8, color: AMB, name: 'ride home', nameAt: wf(scene, 3, 'one more'), fillAt: wf(scene, 3, 'one more'), txt: 'part', txt2: '15', txt2At: wf(scene, 3, 'fifteen') + 40 },
      ]} />
      <TimeBar x={PX} y={600} ppm={1} blocks={[
        { from: 2 * PW, len: PW - 8, color: VIO, nameAt: wf(scene, 2, 'his ride'), fillAt: wf(scene, 2, 'his ride'), txt: 'part', txt2: '15', txt2At: wf(scene, 3, 'fifteen') },
      ]} />
      <Svg>
        <path d={`M ${PX} 470 L ${PX} 484 L ${PX + 2 * PW - 8} 484 L ${PX + 2 * PW - 8} 470`} stroke={AMB} strokeWidth={7} fill="none" opacity={ease(useCurrentFrame(), wf(scene, 2, 'thirty'), 10)} />
      </Svg>
      <Tag x={PX + PW - 4} y={530} start={wf(scene, 2, 'thirty')} size={56} color={AMB}>30 minutes</Tag>
      <Eq x={140} y={745} start={wf(scene, 4, 'that')} end={e(5)} tex={T`4 \times 15 = 60 \text{ minutes}`} size={68} />
      <Note x={140} y={735} w={1600} start={e(5)} color={VIO} size={52}>Use it when one speed is a whole number of times the other.</Note>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (n: number) => at(scene, n);
  const BY = 400;
  return (
    <>
      {/* 45: the clock stopped at the catch */}
      <Win to={e(1)}>
        <TimeBar x={140} y={BY} ppm={14} blocks={[
          { from: 0, len: 30, color: GRN, name: 'alone', nameAt: 8, fillAt: 14, txt: '30' },
          { from: 30, len: 15, color: VIO, name: 'chase', nameAt: 8, fillAt: 24, txt: '15' },
          { from: 45, len: 15, color: AMB, name: 'ride home', nameAt: wf(scene, 0, 'but') },
        ]} />
      </Win>
      <Svg>
        <line x1={140 + 45 * 14} y1={BY} x2={140 + 45 * 14} y2={BY + 120} stroke={RED} strokeWidth={8} strokeDasharray="14 10" opacity={ease(f, wf(scene, 0, 'catches'), 8) * (1 - ease(f, e(1) - 8, 8))} />
      </Svg>
      <Chip x={140} y={150} start={6} end={e(1)} color={RED} soft size={64}>45 ✗</Chip>
      <Label x={140} y={540} start={wf(scene, 0, 'catches')} end={e(1)} size={52} color={RED}>The clock keeps going after the catch</Label>
      <Note x={140} y={650} w={1500} start={wf(scene, 0, 'waits')} end={e(1)} color={VIO} size={52}>It stops when he is home.</Note>

      {/* 50: Ivy stands still */}
      <Chip x={140} y={150} start={e(1)} end={e(3)} color={RED} soft size={64}>50 ✗</Chip>
      <Win from={e(1)} to={e(3)}>
        <Road y={330} />
        <Svg>
          <Walker x={mx(2) + 300 * ease(f, wf(scene, 2, 'but ivy'), 60)} y={330} walk={f > wf(scene, 2, 'but ivy')} />
          <Biker x={lerp(X0, mx(2), ease(f, wf(scene, 1, 'stood'), 60))} y={330} />
        </Svg>
      </Win>
      <Chip x={1080} y={225} center start={wf(scene, 1, 'stood')} end={wf(scene, 2, 'but ivy')} color={AMB} soft size={52}>Ivy stands still</Chip>
      <Eq x={140} y={440} start={wf(scene, 2, 'two miles')} end={e(3)} tex={T`\dfrac{2}{12} = \dfrac{1}{6} \text{ h} = 10 \text{ min}`} />
      <Eq x={140} y={625} start={wf(scene, 2, 'thirty plus')} end={e(3)} tex={T`30 + 10 + 10 = 50`} />
      <Label x={140} y={750} start={wf(scene, 2, 'but ivy')} end={e(3)} size={56} color={RED}>But Ivy keeps walking!</Label>

      {/* 75: the ride home takes twice as long */}
      <Chip x={140} y={150} start={e(3)} end={e(5)} color={RED} soft size={64}>75 ✗</Chip>
      <Win from={e(3)} to={e(5)}>
        <TimeBar x={140} y={BY} ppm={14} blocks={[
          { from: 0, len: 30, color: GRN, name: 'alone', nameAt: -100, fillAt: -100, txt: '30' },
          { from: 30, len: 15, color: VIO, name: 'chase', nameAt: -100, fillAt: -100, txt: '15' },
          { from: 45, len: 30, color: AMB, name: 'ride home', nameAt: wf(scene, 3, 'thirty minutes') - 20, fillAt: wf(scene, 3, 'thirty minutes'), txt: '30' },
        ]} />
      </Win>
      <Eq x={140} y={540} start={wf(scene, 3, 'what')} end={e(5)} tex={T`30 + 15 + 30 = 75`} />
      <Strike x={140 + 45 * 14 + 150} y={BY + 38} w={140} start={wf(scene, 4, 'but')} end={e(5)} />
      <Note x={140} y={680} w={1500} start={wf(scene, 4, 'same distance')} end={e(5)} color={OK} size={52}>Same distance, same speed: 15 minutes</Note>

      {/* 90: the head start added twice */}
      <Chip x={140} y={150} start={e(5)} color={RED} soft size={64}>90 ✗</Chip>
      <Win from={e(5)}>
        <TimeBar x={140} y={BY} ppm={14} blocks={[
          { from: 0, len: 30, color: GRN, name: 'alone', nameAt: -100, fillAt: -100, txt: '30' },
          { from: 30, len: 15, color: VIO, nameAt: -100, fillAt: -100, txt: '15' },
          { from: 45, len: 15, color: AMB, nameAt: -100, fillAt: -100, txt: '15' },
          { from: 60, len: 30, color: RED, dashed: RED, nameAt: wf(scene, 5, 'thirty'), fillAt: wf(scene, 5, 'thirty'), txt: '+30' },
        ]} />
      </Win>
      <Eq x={140} y={540} start={wf(scene, 5, 'sixty plus')} tex={T`60 + 30 = 90`} />
      <Svg><rect x={134} y={BY - 8} width={30 * 14 + 12} height={106} rx={18} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, wf(scene, 6, 'first thirty'), 10)} /></Svg>
      <Note x={140} y={680} w={1500} start={wf(scene, 6, 'already')} color={AMB} size={52}>The 60 already has the head start inside.</Note>
    </>
  );
};

// ---------- variant ----------
const VarChips: React.FC<{ s: Scene; all?: boolean }> = ({ s, all }) => {
  const t = (i: number, w: string) => (all ? -100 : wf(s, i, w));
  return (
    <>
      <Chip x={140} y={150} start={t(0, 'four')} color={GRN} size={52}>Ivy: 4 mph</Chip>
      <Chip x={600} y={150} start={t(1, 'ten')} color={VIO} size={52}>Brother: 10 mph</Chip>
      <Chip x={140} y={270} start={t(0, 'fifteen')} color={VIO} size={52}>15 minutes later</Chip>
      <Chip x={140} y={390} start={all ? -100 : wf(s, 1, 'catches')} color={AMB} soft size={52}>He catches her, then rides home</Chip>
      <Chip x={140} y={510} start={all ? -100 : at(s, 2, 0.1)} color={INKS} soft size={52}>When he gets home, Ivy walked: ? min</Chip>
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarChips s={scene} />
      <Road y={740} />
      <Svg>
        <Walker x={1000} y={740} />
        {f >= wf(scene, 0, 'fifteen') && <Biker x={560} y={740} />}
      </Svg>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarChips s={scene} all />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const e = (n: number) => at(scene, n);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Eq x={140} y={230} start={wf(scene, 0, 'so ivy')} end={e(1)} tex={T`\dfrac{1}{4} \times 4 = 1 \text{ mile}`} size={68} />
      <EqS x={140} y={230} size={68} parts={[[T`10 - 4 = 6`, wf(scene, 1, 'ten minus')], [T`\dfrac{1}{6} \text{ h} = 10 \text{ min}`, wf(scene, 1, 'each mile')]]} gap={70} end={e(2)} />
      <Eq x={140} y={230} start={wf(scene, 2, 'fifteen plus')} tex={T`15 + 10 + 10 =`} size={68} />
      <Chip x={800} y={225} start={at(scene, 3, 0.05)} color={OK} size={72}>35 min</Chip>
      <TimeBar x={140} y={VAR_Y} ppm={20} blocks={[
        { from: 0, len: 15, color: GRN, name: 'alone', nameAt: at(scene, 0, 0.2), fillAt: wf(scene, 0, 'fifteen'), txt: '15' },
        { from: 15, len: 10, color: VIO, name: 'chase', nameAt: at(scene, 1, 0.3), fillAt: wf(scene, 1, 'each mile'), txt: '10' },
        { from: 25, len: 10, color: AMB, name: 'ride home', nameAt: wf(scene, 2, 'ten minutes out'), fillAt: wf(scene, 2, 'and ten'), txt: '10' },
      ]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Note x={140} y={150} w={1500} start={wf(scene, 0, 'find')} end={L3} color={GRN} size={60}>1 · Find the gap</Note>
      <Note x={140} y={310} w={1500} start={wf(scene, 0, 'divide')} end={L3} color={VIO} size={60}>2 · Divide by how fast it shrinks</Note>
      <Note x={140} y={470} w={1500} start={wf(scene, 0, 'then add')} end={L3} color={AMB} size={60}>3 · Add the ride back</Note>
      <Note x={140} y={650} w={1500} start={wf(scene, 1, 'whose clock')} end={L3} color={INKS} size={56}>Ivy's clock: starts at home, stops when he's home</Note>
      <SignOff start={at(scene, 2, 0.1)} text="Keep those wheels turning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-catch': SolCatch,
  'sol1-back': SolBack,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Ivy walking, her brother on the bike behind her. No miles, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Wait for', <span key="u" style={{ color: RED }}>Me!</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={10} y1={456} x2={650} y2={456} stroke={INKS} strokeWidth={10} strokeLinecap="round" opacity={0.35} />
        <Biker x={170} y={450} s={2.1} />
        <Walker x={500} y={450} s={2.2} walk={false} />
      </svg>
      <div style={{ position: 'absolute', left: 170, top: 90, transform: 'translate(-50%, -50%)', fontSize: 68, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>12 mph</div>
      <div style={{ position: 'absolute', left: 500, top: 90, transform: 'translate(-50%, -50%)', fontSize: 68, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>4 mph</div>
      <div style={{ position: 'absolute', left: 330, top: 520, transform: 'translate(-50%, -50%)', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap' }}>30 min later</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
