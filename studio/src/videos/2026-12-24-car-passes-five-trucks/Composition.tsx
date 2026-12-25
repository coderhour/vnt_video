import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-car-passes-five-trucks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const TRK = '#6f86b0';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 72, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the road (side view, driving right) ----------
type Geo = { n: number; w: number; g: number; carW: number };
const G1: Geo = { n: 5, w: 180, g: 90, carW: 90 }; // 9 px = 1 m
const G2: Geo = { n: 4, w: 210, g: 140, carW: 70 }; // 14 px = 1 m
const X0 = 330;
const XE = 1590;
const tx = (G: Geo, i: number) => X0 + i * (G.w + G.g);
const gapC = (G: Geo, i: number) => tx(G, i) + G.w + G.g / 2;

/** Scales a figure down (pause scenes leave room for the countdown ring). */
const Fig: React.FC<{ s?: number; children: React.ReactNode }> = ({ s = 1, children }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${s})` }}>{children}</div>
);

const Trucks: React.FC<{ G?: Geo; ty: number; cols?: (i: number) => string }> = ({ G = G1, ty, cols = () => TRK }) => (
  <>
    {range(G.n).map((i) => (
      <div key={i} style={{ position: 'absolute', left: tx(G, i), top: ty, width: G.w, height: 80, borderRadius: 14, background: cols(i), boxShadow: '0 4px 10px rgba(30,40,80,0.15)' }}>
        <div style={{ position: 'absolute', right: 12, top: 10, width: 44, height: 28, borderRadius: 6, background: 'rgba(255,255,255,0.55)' }} />
        {[24, G.w - 40].map((l) => <div key={l} style={{ position: 'absolute', left: l, bottom: -12, width: 28, height: 28, borderRadius: '50%', background: '#3b4256' }} />)}
      </div>
    ))}
  </>
);

const CarBox: React.FC<{ front: number; y: number; w?: number; ghost?: boolean }> = ({ front, y, w = 90, ghost = false }) => (
  <div style={{ position: 'absolute', left: front - w, top: y, width: w, height: 60, boxSizing: 'border-box', borderRadius: 16, background: ghost ? 'rgba(239,67,67,0.12)' : RED, border: ghost ? `5px dashed ${RED}` : 'none', boxShadow: ghost ? 'none' : '0 4px 10px rgba(30,40,80,0.2)' }}>
    {!ghost && <div style={{ position: 'absolute', right: 8, top: 8, width: Math.min(34, w / 2.4), height: 20, borderRadius: 5, background: 'rgba(255,255,255,0.6)' }} />}
    {!ghost && [10, w - 34].map((l) => <div key={l} style={{ position: 'absolute', left: l, bottom: -10, width: 24, height: 24, borderRadius: '50%', background: '#3b4256' }} />)}
  </div>
);

const Dash: React.FC<{ x: number; y0: number; y1: number; start: number; end?: number; color?: string }> = ({ x, y0, y1, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - 3, top: y0, height: (y1 - y0) * ease(f, start, 14), borderLeft: `6px dashed ${color}`, opacity: 0.85 }} />;
};

const Bracket: React.FC<{ x0: number; x1: number; y: number; start: number; color?: string; dur?: number }> = ({ x0, x1, y, start, color = C.ink, dur = 20 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = (x1 - x0) * ease(f, start, dur);
  return (
    <>
      <div style={{ position: 'absolute', left: x0, top: y, width: w, height: 8, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x0 - 4, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color }} />
      <div style={{ position: 'absolute', left: x0 + w - 4, top: y - 14, width: 8, height: 36, borderRadius: 4, background: color, opacity: w > 4 ? 1 : 0 }} />
    </>
  );
};

const Stopwatch: React.FC<{ x: number; y: number; size?: number; start?: number; spin?: boolean }> = ({ x, y, size = 170, start = 0, spin = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>
      <div style={{ position: 'absolute', left: size / 2 - 22, top: -26, width: 44, height: 26, borderRadius: 6, background: VIO }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#fff', border: `12px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, color: VIO, boxShadow: '0 6px 20px rgba(30,40,80,0.12)' }}>
        ?
        {spin && <div style={{ position: 'absolute', left: size / 2 - 5 - 12, top: 10, width: 6, height: size / 2 - 22, borderRadius: 3, background: AMB, transformOrigin: '50% 100%', transform: `rotate(${f * 6}deg)` }} />}
      </div>
    </div>
  );
};

// ---------- question card and choices ----------
const QCARD = 'A line of 5 trucks drives at 54 kilometers per hour. Each truck is 20 meters long, and there is a 10 meter gap between neighboring trucks. A car 10 meters long drives behind the line at 90 kilometers per hour in the same direction. How many seconds does the car take to pass the whole line, from when its front is level with the back of the last truck until its back is level with the front of the first truck?';
const VCARD = 'A line of 4 trucks drives at 50 kilometers per hour. Each truck is 15 meters long, with a 10 meter gap between neighboring trucks. A car 5 meters long drives behind the line at 68 kilometers per hour in the same direction. How many seconds does the car take to pass the whole line, measured the same way?';
const QCard: React.FC<{ text?: string; x?: number; y?: number; w: number; sz: number; start?: number }> = ({ text = QCARD, x = 60, y = 125, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>{text}</div>
  );
};
const CHOICES = ['10', '11', '14', '15', '16'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; greenAt?: number; start?: number }> = ({ x, y, size, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? Math.min(1.12, pop(f, greenAt)) : 1})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const front = ((f * 14) % 2300) - 100;
  return (
    <>
      <Trucks ty={330} />
      <CarBox front={front} y={445} />
      <Stopwatch x={960} y={690} start={at(scene, 0, 0.4)} spin />
    </>
  );
};

// ---------- question ----------
const TYQ = 470;
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={34} start={L(1, 0.1)} />
      <Trucks ty={TYQ} />
      <Label x={1000} y={392} start={L(1, 0.5)} color={MET}>→ 54 km/h</Label>
      <Label x={385} y={TYQ + 10} size={44} color="#fff" start={L(2, 0.25)}>20 m</Label>
      <Label x={gapC(G1, 0)} y={392} start={L(2, 0.65)} color={AMB}>10 m</Label>
      <Win from={L(3)}>
        <CarBox front={X0} y={TYQ + 110} />
        <Label x={150} y={TYQ + 185} center={false} color={RED} start={L(3, 0.3)}>10 m · 90 km/h →</Label>
      </Win>
      <Dash x={X0} y0={440} y1={TYQ + 190} start={L(4, 0.1)} />
      <Chip x={X0} y={370} center start={L(4, 0.1)} color={OK} size={44}>START</Chip>
      <Win from={L(5)}><CarBox front={XE + 90} y={TYQ + 110} ghost /></Win>
      <Dash x={XE} y0={440} y1={TYQ + 190} start={L(5, 0.1)} />
      <Chip x={XE} y={370} center start={L(5, 0.1)} color={RED} size={44}>STOP</Chip>
      <ChoiceRow x={60} y={750} size={52} start={L(6, 0.05)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Trucks ty={330} />
      <CarBox front={X0} y={445} />
      <Dash x={X0} y0={270} y1={540} start={L(0, 0.3)} />
      <Label x={X0} y={200} start={L(0, 0.3)} end={L(1)}>level</Label>
      <Win from={L(1)}>
        <Dash x={XE} y0={270} y1={540} start={L(1, 0.1)} />
        <Chip x={X0} y={190} center start={L(1, 0.1)} color={OK} size={44}>START</Chip>
        <Chip x={XE} y={190} center start={L(1, 0.1)} color={RED} size={44}>STOP</Chip>
        <Stopwatch x={960} y={680} start={L(1, 0.4)} spin />
      </Win>
    </>
  );
};

// ---------- pause scenes (figure at 0.65 to leave room for the countdown ring) ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={34} />
    <Fig s={0.65}>
      <Trucks ty={862} />
      <CarBox front={X0} y={972} />
    </Fig>
    <ChoiceRow x={60} y={715} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard text={VCARD} w={1240} sz={36} />
    <Fig s={0.65}>
      <Trucks G={G2} ty={820} />
      <CarBox front={X0} y={930} w={70} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TY = 300;
const SolLine: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Trucks ty={TY} />
      {range(5).map((i) => <Label key={i} x={tx(G1, i) + 90} y={TY + 10} color="#fff" start={L(0, 0.35 + 0.07 * i)}>20</Label>)}
      <EqSplit x={X0} y={520} parts={[[T`5 \times 20`, L(0, 0.45)], [T`= 100`, L(0, 0.85)]]} />
      {range(4).map((i) => (
        <Label key={i} x={gapC(G1, i)} y={TY + 10} color={AMB} size={52} start={L(1, 0.5 + 0.1 * i)}>{i + 1}</Label>
      ))}
      <EqSplit x={X0} y={620} parts={[[T`4 \times 10`, L(2, 0.1)], [T`= 40`, L(2, 0.4)]]} />
      <Bracket x0={X0} x1={XE} y={410} start={L(2, 0.55)} color={GRN} />
      <Label x={960} y={440} size={72} weight={900} color={GRN} start={L(2, 0.7)}>140 m</Label>
    </>
  );
};

const CY = 410;
const SolCar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const s1 = L(1, 0.15), s2 = L(2, 0.1);
  const front = X0 + (XE - X0) * ease(f, s1, 70) + 90 * ease(f, s2, 30);
  const flagX = front;
  return (
    <>
      <Chip x={960} y={170} center start={0} color={VIO} soft size={46}>relative view: the trucks stand still</Chip>
      <Trucks ty={TY} />
      <Dash x={X0} y0={270} y1={CY + 80} start={0} color={MET} />
      <CarBox front={front} y={CY} />
      <div style={{ position: 'absolute', left: flagX - 4, top: CY - 56, width: 8, height: 60, background: C.ink, opacity: ease(f, L(0, 0.3), 8), borderRadius: 4 }} />
      <div style={{ position: 'absolute', left: flagX + 4, top: CY - 56, width: 0, height: 0, borderTop: '18px solid transparent', borderBottom: '18px solid transparent', borderLeft: `40px solid ${AMB}`, opacity: ease(f, L(0, 0.3), 8) }} />
      <Label x={X0} y={CY + 80} start={L(0, 0.4)} end={L(1)} color={AMB}>front</Label>
      <Bracket x0={X0} x1={XE} y={CY + 100} start={s1} color={GRN} dur={70} />
      <Label x={960} y={CY + 130} size={60} weight={900} color={GRN} start={L(1, 0.5)}>140 m gained</Label>
      <Bracket x0={XE} x1={XE + 90} y={CY + 100} start={s2} color={VIO} dur={30} />
      <Label x={XE + 45} y={CY + 130} size={56} weight={900} color={VIO} start={L(2, 0.2)}>+10</Label>
      <EqSplit x={X0} y={640} parts={[[T`140 + 10`, L(2, 0.4)], [T`= 150 \text{ m}`, L(2, 0.75)]]} />
    </>
  );
};

const SolSpeed: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <EqSplit x={960} y={200} center size={92} parts={[[T`90 - 54`, L(0, 0.2)], [T`= 36 \text{ km/h}`, L(0, 0.6)]]} />
      <EqSplit x={960} y={380} center size={76} parts={[[T`36{,}000 \text{ m in } 3{,}600 \text{ s}`, L(1, 0.4)]]} />
      <EqSplit x={960} y={550} center size={96} color={VIO} parts={[[T`= 10 \text{ m/s}`, L(2, 0.4)]]} />
      <Chip x={960} y={740} center start={L(2, 0.55)} color={VIO} soft size={54}>gains 10 meters every second</Chip>
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  return (
    <>
      <EqSplit x={720} y={260} center size={120} parts={[[T`150 \div 10`, L(0, 0.35)], [T`= 15`, L(1, 0.12)]]} lastColor={GRN} />
      <ChoiceRow x={190} y={640} size={60} start={L(1)} greenAt={end} />
      {f >= L(1) && <Confetti x={1500} y={330} start={end} seed={5} />}
      <Badge x={1500} y={330} value="15" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: time each piece ----------
const TY2 = 280, CY2 = 390, RY = 540;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const seg = (a: number, b: number, color: string, start: number, k: string) => (
    <div key={k} style={{ position: 'absolute', left: a, top: RY + 20, width: (b - a) * ease(f, start, 14), height: 16, borderRadius: 8, background: color }} />
  );
  return (
    <>
      <Trucks ty={TY2} />
      {f >= L(3) && <CarBox front={XE + 90} y={CY2} />}
      <Win from={L(0, 0.3)}>
        {range(16).map((k) => <div key={k} style={{ position: 'absolute', left: X0 + 90 * k - 2, top: RY - 16, width: 4, height: 32, borderRadius: 2, background: MET, opacity: ease(f, L(0, 0.3) + k * 2, 6) }} />)}
      </Win>
      <Label x={960} y={RY - 80} size={48} color={C.muted} start={L(0, 0.45)} end={L(1)}>every tick = 1 second</Label>
      {range(5).map((i) => seg(tx(G1, i), tx(G1, i) + 180, TRK, L(1, 0.2 + 0.1 * i), `t${i}`))}
      {range(5).map((i) => <Label key={i} x={tx(G1, i) + 90} y={TY2 - 80} size={52} color={TRK} start={L(1, 0.2 + 0.1 * i)}>2 s</Label>)}
      {range(4).map((i) => seg(tx(G1, i) + 180, tx(G1, i) + 270, AMB, L(2, 0.2 + 0.12 * i), `g${i}`))}
      {range(4).map((i) => <Label key={i} x={gapC(G1, i)} y={TY2 - 80} size={52} color={AMB} start={L(2, 0.2 + 0.12 * i)}>1 s</Label>)}
      {seg(XE, XE + 90, RED, L(3, 0.2), 'c')}
      <Label x={XE + 45} y={CY2 - 80} size={52} color={RED} start={L(3, 0.2)}>1 s</Label>
      <EqSplit x={X0} y={620} size={60} end={L(4)} parts={[[T`5 \times 2`, L(1, 0.5)], [T`= 10 \text{ s}`, L(1, 0.85)]]} />
      <EqSplit x={X0} y={700} size={60} end={L(4)} parts={[[T`4 \times 1`, L(2, 0.5)], [T`= 4 \text{ s}`, L(2, 0.85)]]} />
      <EqSplit x={X0} y={780} size={60} end={L(4)} parts={[[T`\text{car: } 1 \text{ s}`, L(3, 0.5)]]} />
      <EqSplit x={960} y={575} center size={112} parts={[[T`10 + 4 + 1`, L(4, 0.1)], [T`= 15`, L(4, 0.5)]]} lastColor={GRN} />
      <Chip x={960} y={725} center start={L(5, 0.55)} color={VIO} soft size={54}>whole seconds per piece</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const TT = 330;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('14', L(0, 0.1), L(1))}
      {hdr('16', L(1, 0.05), L(2))}
      {hdr('11', L(2, 0.05), L(3))}
      {hdr('10', L(3, 0.05), INF)}
      <Trucks ty={TT} cols={(i) => (i >= 0 ? '#8fa1c4' : TRK)} />
      {/* 14: the car's front is level, its back is not */}
      <Win from={L(0, 0.4)} to={L(1)}>
        <CarBox front={XE} y={TT + 110} />
        <Dash x={XE} y0={300} y1={TT + 190} start={L(0, 0.4)} color={RED} />
        <Label x={XE - 90} y={TT + 185} size={48} color={RED} start={L(0, 0.55)}>back still here</Label>
        <EqSplit x={150} y={640} color={RED} parts={[[T`140 \div 10 = 14`, L(0, 0.6)]]} />
      </Win>
      {/* 16: five gaps */}
      <Win from={L(1, 0.3)} to={L(2)}>
        <div style={{ position: 'absolute', left: X0 - 90, top: TT, width: 90, height: 80, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 14 }} />
        <Label x={X0 - 45} y={TT + 90} size={48} color={RED} start={L(1, 0.4)}>5th gap?</Label>
        <EqSplit x={150} y={640} color={RED} parts={[[T`(100 + 50 + 10) \div 10 = 16`, L(1, 0.6)]]} />
      </Win>
      {/* 11: no gaps */}
      <Win from={L(2, 0.3)} to={L(3)}>
        {range(4).map((i) => <div key={i} style={{ position: 'absolute', left: tx(G1, i) + 180, top: TT, width: 90, height: 80, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 14 }} />)}
        <Label x={960} y={TT - 70} size={48} color={RED} start={L(2, 0.4)}>gaps skipped</Label>
        <EqSplit x={150} y={640} color={RED} parts={[[T`(100 + 10) \div 10 = 11`, L(2, 0.6)]]} />
      </Win>
      {/* 10: trucks alone */}
      <Win from={L(3, 0.3)}>
        {range(5).map((i) => <Bracket key={i} x0={tx(G1, i)} x1={tx(G1, i) + G1.w} y={TT + 110} start={L(3, 0.35)} color={RED} />)}
        <Label x={960} y={TT - 70} size={48} color={RED} start={L(3, 0.4)}>trucks only</Label>
        <EqSplit x={150} y={640} color={RED} parts={[[T`100 \div 10 = 10`, L(3, 0.6)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const TYV = 495;
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard text={VCARD} w={1800} sz={38} start={L(0, 0.05)} />
      <Trucks G={G2} ty={TYV} />
      <Label x={1000} y={TYV - 78} start={L(0, 0.55)} color={MET}>→ 50 km/h</Label>
      <Label x={tx(G2, 0) + 90} y={TYV + 10} color="#fff" start={L(1, 0.25)}>15 m</Label>
      <Label x={gapC(G2, 0)} y={TYV - 78} start={L(1, 0.65)} color={AMB}>10 m</Label>
      <Win from={L(2)}>
        <CarBox front={X0} y={TYV + 110} w={70} />
        <Label x={150} y={TYV + 185} center={false} color={RED} start={L(2, 0.3)}>5 m · 68 km/h →</Label>
      </Win>
      <Win from={L(3)}>
        <Dash x={X0} y0={TYV - 30} y1={TYV + 190} start={L(3, 0.2)} />
        <Dash x={XE} y0={TYV - 30} y1={TYV + 190} start={L(3, 0.35)} />
        <Chip x={X0} y={TYV - 100} center start={L(3, 0.2)} color={OK} size={44}>START</Chip>
        <Chip x={XE} y={TYV - 100} center start={L(3, 0.35)} color={RED} size={44}>STOP</Chip>
      </Win>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  return (
    <>
      <Trucks G={G2} ty={190} />
      <Win from={L(1)}>
        <CarBox front={X0} y={310} w={70} />
        <Label x={X0 - 35} y={380} size={48} color={RED} start={L(1, 0.4)}>5 m</Label>
      </Win>
      <Win from={0} to={L(1)}>
        <EqSplit x={960} y={430} center size={68} parts={[[T`4 \times 15 = 60`, L(0, 0.25)]]} />
        <EqSplit x={960} y={530} center size={68} parts={[[T`3 \times 10 = 30`, L(0, 0.5)]]} />
        <EqSplit x={960} y={630} center size={68} parts={[[T`60 + 30 = 90`, L(0, 0.82)]]} />
      </Win>
      <Win from={L(1)} to={L(2)}>
        <EqSplit x={960} y={500} center size={92} parts={[[T`90 + 5`, L(1, 0.15)], [T`= 95 \text{ m}`, L(1, 0.55)]]} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <EqSplit x={960} y={500} center size={92} parts={[[T`68 - 50`, L(2, 0.15)], [T`= 18 \text{ km/h}`, L(2, 0.55)]]} />
      </Win>
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={960} y={500} center size={64} parts={[[T`18{,}000 \text{ m in } 3{,}600 \text{ s}`, L(3, 0.15)], [T`= 5 \text{ m/s}`, L(3, 0.75)]]} />
      </Win>
      <Win from={L(4)}>
        <EqSplit x={760} y={470} center size={120} parts={[[T`95 \div 5`, L(4, 0.25)], [T`= 19`, L(5, 0.12)]]} lastColor={GRN} />
      </Win>
      {f >= L(5) && <Confetti x={1560} y={560} start={end} seed={9} />}
      <Badge x={1560} y={560} value="19" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(2) + 30}>
        <Trucks ty={TY} />
        <CarBox front={XE + 90} y={CY + 30} />
        <Bracket x0={X0} x1={XE} y={540} start={L(0, 0.3)} color={GRN} />
        <Label x={960} y={570} size={60} weight={900} color={GRN} start={L(0, 0.35)}>the line</Label>
        <Bracket x0={XE} x1={XE + 90} y={540} start={L(0, 0.6)} color={RED} />
        <Label x={XE + 45} y={570} size={60} weight={900} color={RED} start={L(0, 0.65)}>+ car</Label>
        <Chip x={960} y={700} center start={L(1, 0.4)} color={VIO} soft size={56}>difference of speeds, in m/s</Chip>
      </Win>
      <SignOff start={L(2, 0.6)} text="See you down the road!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-line': SolLine,
  'sol1-car': SolCar,
  'sol1-speed': SolSpeed,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trucks, the red car with motion lines, a stopwatch with "?". No seconds, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Time the', <span key="u" style={{ color: RED }}>Overtake</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <div style={{ position: 'absolute', left: 4, top: 190, display: 'flex', gap: 14 }}>
        {range(5).map((i) => (
          <div key={i} style={{ position: 'relative', width: 104, height: 70, borderRadius: 12, background: TRK, boxShadow: '0 4px 10px rgba(30,40,80,0.2)' }}>
            <div style={{ position: 'absolute', right: 8, top: 8, width: 30, height: 22, borderRadius: 5, background: 'rgba(255,255,255,0.55)' }} />
            {[14, 66].map((l) => <div key={l} style={{ position: 'absolute', left: l, bottom: -12, width: 24, height: 24, borderRadius: '50%', background: '#3b4256' }} />)}
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 150, top: 330, width: 100, height: 70, borderRadius: 20, background: RED, boxShadow: '0 6px 14px rgba(30,40,80,0.25)' }}>
        <div style={{ position: 'absolute', right: 12, top: 10, width: 36, height: 24, borderRadius: 6, background: 'rgba(255,255,255,0.6)' }} />
        {[10, 60].map((l) => <div key={l} style={{ position: 'absolute', left: l, bottom: -12, width: 26, height: 26, borderRadius: '50%', background: '#3b4256' }} />)}
      </div>
      {[345, 375, 405].map((y, i) => <div key={y} style={{ position: 'absolute', left: 20 + i * 14, top: y, width: 110 - i * 20, height: 12, borderRadius: 6, background: MET, opacity: 0.7 }} />)}
      <div style={{ position: 'absolute', left: 430, top: 300, width: 170, height: 170, borderRadius: '50%', background: '#fff', border: `14px solid ${VIO}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: VIO, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>?</div>
      <div style={{ position: 'absolute', left: 497, top: 270, width: 36, height: 28, borderRadius: 6, background: VIO }} />
    </div>
  </ThumbFrame>
);

export type { Scene };
