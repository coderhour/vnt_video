import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-binomial-trailing-zeros';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const F5 = C.primary; // fives = green
const F2 = C.violet; // twos = purple
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const GREY = '#aab2c5';
const BIN = T`\dbinom{4048}{2024}`;

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; bw?: number }> = ({ x, y, w, h, start, end = INF, color = C.line, fill = '#fff', dashed = false, bw = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${bw}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, boxShadow: dashed ? undefined : '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Mk: React.FC<{ x: number; y: number; start: number; size?: number; bad?: boolean }> = ({ x, y, start, size = 56, bad = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${Math.min(1.1, pop(f, start))})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={bad ? RED : OK} />
      {bad ? <path d="M17 17 L37 37 M37 17 L17 37" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" /> : <path d="M14 28 L24 38 L41 17" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

/** A diagonal red strike over a box area. */
const Strike: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; dur?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, dur = 12, color = RED, w = 14 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080}>
      <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round prime chip: "5" (green) or "2" (purple). */
const Dot: React.FC<{ x: number; y: number; start: number; end?: number; p: 5 | 2; size?: number; grey?: boolean; greyAt?: number; fs?: number }> = ({ x, y, start, end = INF, p, size = 84, grey = false, greyAt = INF, fs }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = grey || f >= greyAt;
  const c = g ? GREY : p === 5 ? F5 : F2;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? size * 0.6, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 12px rgba(30,40,80,0.14)' }}>{p}</div>
  );
};

const Amber: React.FC<{ x: number; y: number; w: number; h: number; start: number; r?: number }> = ({ x, y, w, h, start, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const pl = 0.5 + 0.5 * Math.sin((f - start) / 6);
  return <div style={{ position: 'absolute', left: x - 8, top: y - 8, width: w + 16, height: h + 16, boxSizing: 'border-box', border: `7px solid ${AMB}`, borderRadius: r, opacity: ease(f, start, 8), boxShadow: `0 0 ${12 + 22 * pl}px ${AMB}` }} />;
};

// ---------- ladders ----------
const RH = 76; // rung height
const RP = 88; // rung pitch
type RungProps = { x: number; y: number; w?: number; div: string; val: string; t0: number; t1: number; amber?: boolean; grey?: boolean; dashed?: boolean; end?: number };
const Rung: React.FC<RungProps> = ({ x, y, w = 540, div, val, t0, t1, amber = false, grey = false, dashed = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const col = amber ? AMB : grey ? GREY : F5;
  const showVal = f >= t1;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y + (1 - ease(f, t0, 10)) * 14, width: w, height: RH, boxSizing: 'border-box', background: dashed ? 'transparent' : '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${col}`, borderRadius: 22, display: 'flex', alignItems: 'center', opacity: ease(f, t0, 8) * (1 - ease(f, end - 7, 7)), boxShadow: dashed ? undefined : '0 4px 14px rgba(30,40,80,0.07)' }}>
        <div style={{ width: 210, paddingLeft: 22, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{`÷ ${div}`}</div>
        <div style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>→</div>
        <div style={{ flex: 1, textAlign: 'right', paddingRight: 28, fontSize: 64, fontWeight: 900, color: grey ? GREY : amber ? '#b97800' : dashed ? AMB : F5, opacity: showVal ? ease(f, t1, 8) : 0, transform: `scale(${showVal ? Math.min(1.08, pop(f, t1)) : 1})` }}>{val}</div>
      </div>
    </>
  );
};
const DIVS = ['5', '25', '125', '625', '3125'];
const TOPV = ['809', '161', '32', '6', '1'];
const BOTV = ['404', '80', '16', '3', '0'];

// ---------- shared question card ----------
const QCard: React.FC<{ x: number; y: number; n?: string; k?: string; start?: number; size?: number }> = ({ x, y, n = '4048', k = '2024', start = 0, size = 56 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 18, fontSize: size, fontWeight: 800, ...fadeUp(f, start) }}>
      <span>How many zeros does</span>
      <Tex tex={`\\dbinom{${n}}{${k}}`} size={size * 1.4} />
      <span>end with?</span>
    </div>
  );
};
const CH = ['2', '3', '4', '5', '7'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; active?: (i: number) => [number, number] }> = ({ x, y, start, active }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 28 }}>
      {CH.map((c, i) => {
        const [a, b] = active ? active(i) : [INF, INF];
        const on = ease(f, a, 6) * (1 - ease(f, b, 6));
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 22, padding: '14px 34px', fontSize: 64, fontWeight: 800, border: `5px solid ${on > 0.5 ? C.blue : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** binom = ... [box]. The "?" box turns into "000" at ansAt. One box only. */
const BinomLine: React.FC<{ x: number; y: number; size?: number; start?: number; ansAt?: number }> = ({ x, y, size = 110, start = 0, ansAt = INF }) => {
  const f = useCurrentFrame();
  const done = f >= ansAt;
  const bh = size * 1.0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20, ...fadeUp(f, start) }}>
      <Tex tex={T`${BIN} = \ldots`} size={size} />
      <div style={{ width: size * 1.9, height: bh, boxSizing: 'border-box', borderRadius: 24, border: `${done ? 8 : 6}px ${done ? 'solid' : 'dashed'} ${done ? OK : GREY}`, background: done ? 'rgba(33,196,93,0.14)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.72, fontWeight: 900, color: done ? OK : GREY, transform: done ? `scale(${1 + 0.2 * Math.max(0, 1 - (f - ansAt) / 12)})` : undefined }}>
        {done ? '000' : '?'}
      </div>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const strike = 62;
  const pl = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <>
      <BinomLine x={80} y={160} size={110} />
      <div style={{ position: 'absolute', left: 140, top: 520, width: 620, height: 200, boxSizing: 'border-box', background: '#fff', border: `8px solid ${RED}`, borderRadius: 40, transform: `rotate(-3deg) scale(${pop(f, 8)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: RED, boxShadow: '0 10px 30px rgba(239,67,67,0.22)' }}>
        2 zeros?
      </div>
      <Strike x1={110} y1={710} x2={790} y2={530} start={strike} />
      <Label x={450} y={760} start={strike + 14} size={64} weight={900} color={RED} center>It's wrong!</Label>
      <Label x={450} y={760} start={0} end={strike + 14} size={56} weight={800} color={C.muted} center>The tempting answer</Label>
      {/* teaser list: blurred rungs, no readable numbers */}
      <Win from={L1} to={INF}>
        {[0, 1, 2, 3, 4].map((i) => {
          const last = i === 4;
          return (
            <div key={i} style={{ position: 'absolute', left: 1200, top: 150 + i * 120, width: 560, height: 92, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${last ? AMB : GREY}`, boxShadow: last ? `0 0 ${14 + 24 * pl}px ${AMB}` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 26px', gap: 22, opacity: ease(f, L1 + i * 6, 10) }}>
              <div style={{ width: 150, height: 34, borderRadius: 17, background: GREY, filter: 'blur(9px)', opacity: 0.7 }} />
              <div style={{ flex: 1, height: 42, borderRadius: 21, background: last ? AMB : F5, filter: 'blur(11px)', opacity: 0.75 }} />
            </div>
          );
        })}
      </Win>
    </>
  );
};

// ---------- question ----------
const QuestionScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const chStart = (i: number) => L(1) + 8 + i * 52;
  return (
    <>
      <QCard x={60} y={150} size={60} />
      <ChoiceRow x={60} y={430} start={(i) => chStart(i)} active={(i) => [chStart(i), chStart(i) + 50]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const N = 36, K = 16, X0 = 100, P = 48;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={80} y={150} start={0} tex={T`${BIN} = \text{the ways to pick}`} size={72} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${X0} 420 v -18 H ${X0 + N * P - 14} v 18`} fill="none" stroke={C.muted} strokeWidth={6} opacity={ease(f, 20, 10)} />
          <path d={`M ${X0} 540 v 18 H ${X0 + K * P - 14} v -18`} fill="none" stroke={C.blue} strokeWidth={6} opacity={ease(f, L(0) + 80, 10)} />
        </svg>
        <Label x={X0 + (N * P - 14) / 2} y={330} start={20} size={52} color={C.muted} center>4048 things</Label>
        {Array.from({ length: N }).map((_, i) => {
          const picked = i < K && f >= L(0) + 70 + i * 3;
          return <div key={i} style={{ position: 'absolute', left: X0 + i * P, top: 448, width: 34, height: 34, borderRadius: '50%', background: picked ? C.blue : '#fff', border: `4px solid ${picked ? C.blue : GREY}`, opacity: ease(f, 14 + i * 1.5, 8) }} />;
        })}
        <Label x={X0 + (K * P - 14) / 2} y={575} start={L(0) + 80} size={52} color={C.blue} center>pick 2024</Label>
        <Label x={X0} y={680} start={L(0) + 110} size={44} color={C.muted}>(schematic, not to scale)</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={170} start={L(1)} tex={T`${BIN} = \dfrac{4048!}{(2024!)^2}`} size={110} center />
        <Pill x={620} y={520} start={L(1) + 70} color={F5} size={52} center>top: 4048!</Pill>
        <Pill x={1260} y={520} start={L(1) + 130} color={F2} size={52} center>bottom: 2024!, twice</Pill>
      </Win>
      <Win from={L(2)} to={INF}>
        <Eq x={960} y={150} start={L(2)} tex={T`\ldots 0 \;=\; \ldots \times 10`} size={96} center />
        <Eq x={960} y={330} start={L(2) + 40} tex={T`10 = 2 \times 5`} size={96} center />
        <Dot x={760} y={500} start={L(2) + 70} p={2} size={120} />
        <Label x={960} y={525} start={L(2) + 78} size={80} weight={900} color={C.muted} center>×</Label>
        <Dot x={1100} y={500} start={L(2) + 86} p={5} size={120} />
        <Label x={960} y={660} start={L(2) + 100} size={52} color={C.muted} center>one zero = one pair of 2 and 5</Label>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={300} size={56} />
    <ChoiceRow x={60} y={560} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------- solution 1: idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const nF = 4, nT = 9;
  const pairAt = (i: number) => L(1) + 14 + i * 22;
  const fx = (i: number) => 290 + (i % 4) * 100, fy = (i: number) => 250 + Math.floor(i / 4) * 100;
  return (
    <>
      <Box x={150} y={150} w={520} h={320} start={0} color={F5} />
      <Label x={410} y={165} start={0} size={52} weight={900} color={F5} center>fives</Label>
      <Box x={1000} y={150} w={780} h={320} start={6} color={F2} />
      <Label x={1390} y={165} start={6} size={52} weight={900} color={F2} center>twos</Label>
      {Array.from({ length: nF }).map((_, i) => <Dot key={i} x={fx(i) - 100} y={fy(i)} p={5} start={L(0) + 20 + i * 10} greyAt={pairAt(i) + 20} />)}
      {Array.from({ length: nT }).map((_, i) => <Dot key={i} x={1040 + (i % 5) * 140} y={250 + Math.floor(i / 5) * 100} p={2} start={L(0) + 28 + i * 8} greyAt={i < nF ? INF : L(1) + 130} />)}
      {Array.from({ length: nF }).map((_, i) => <Pill key={i} x={200 + i * 340} y={545} start={pairAt(i)} color={OK} soft size={56} center={false}>10</Pill>)}
      <Label x={1130} y={490} start={L(1) + 130} size={48} weight={800} color={C.muted}>left over: no partner</Label>
      <Win from={L(2)} to={INF}>
        <Pill x={960} y={690} start={L(2) + 4} color={F5} size={48} center>in a big factorial: 2s &gt; 5s ✓</Pill>
        <Label x={1730} y={170} start={L(2) + 110} size={64} weight={900} color={AMB} center>?</Label>
        <Pill x={960} y={770} start={L(2) + 90} color={AMB} size={48} center>but we divide: check both</Pill>
      </Win>
    </>
  );
};

// ---------- solution 1: top ladder ----------
const Top5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const Y0 = 200;
  const tD = [L(1) + 12, L(2) + 10, L(3) + 10, L(3) + 100, L(4) + 14];
  const tV = [L(1) + 150, L(2) + 96, L(3) + 56, L(3) + 160, L(4) + 90];
  return (
    <>
      <Label x={110} y={125} start={0} size={52} weight={900} color={F5}>fives in 4048!</Label>
      {DIVS.map((d, i) => (
        <div key={d}>
          <Box x={110} y={Y0 + i * RP} w={540} h={RH} start={0} color={GREY} dashed bw={4} end={tD[i]} />
          <Rung x={110} y={Y0 + i * RP} div={d} val={TOPV[i]} t0={tD[i]} t1={tV[i]} amber={i === 4} />
        </div>
      ))}
      <Amber x={110} y={Y0 + 4 * RP} w={540} h={RH} start={tV[4]} r={26} />
      <Eq x={760} y={200} start={L(1) + 30} end={L(2)} tex={T`4048 \div 5 = 809.6 \to 809`} size={64} />
      <Label x={760} y={290} start={L(1) + 90} end={L(2)} size={48} color={C.muted}>rounded down</Label>
      <Pill x={760} y={Y0 + RP + 6} start={L(2) + 30} color={F5} soft size={48}>second five</Pill>
      <Label x={760} y={Y0 + 4 * RP + 8} start={L(4) + 50} size={56} weight={900} color="#b97800">the tiny number!</Label>
      <Eq x={110} y={Y0 + 5 * RP + 18} start={L(5)} tex={T`809 + 161 + 32 + 6 + 1 = 1009`} size={60} />
      <Pill x={1160} y={Y0 + 5 * RP + 14} start={L(5) + 40} color={F5} size={56}>1009 fives</Pill>
    </>
  );
};

// ---------- solution 1: bottom ladder ----------
const Bottom5: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const Y0 = 200;
  const XB = 700;
  const tD = (i: number) => 8 + i * 12;
  const tV = [70, 112, 152, 196, L(1) + 60];
  return (
    <>
      <Label x={70} y={125} start={0} size={48} weight={900} color={F5}>fives in 4048!</Label>
      {DIVS.map((d, i) => <Rung key={d} x={70} y={Y0 + i * RP} w={540} div={d} val={TOPV[i]} t0={0} t1={0} amber={i === 4} />)}
      <Eq x={70} y={Y0 + 5 * RP + 14} start={0} tex={T`= 1009`} size={64} />
      <Label x={XB} y={125} start={0} size={48} weight={900} color={F5}>fives in 2024!</Label>
      {DIVS.map((d, i) => <Rung key={d} x={XB} y={Y0 + i * RP} w={540} div={d} val={BOTV[i]} t0={tD(i)} t1={tV[i]} grey={i === 4} />)}
      <Label x={1010} y={Y0 + 5 * RP + 18} start={L(1) + 70} size={48} weight={800} color={C.muted}>3125 &gt; 2024</Label>
      <Eq x={XB} y={Y0 + 5 * RP + 14} start={L(2) + 20} tex={T`= 503`} size={64} />
      <Eq x={1330} y={190} start={L(2) + 60} tex={T`503 \times 2 = 1006`} size={64} />
      <Label x={1330} y={275} start={L(2) + 90} size={48} color={C.muted}>2024! is there twice</Label>
      <Eq x={1330} y={380} start={L(3) + 10} tex={T`1009 - 1006 = 3`} size={64} />
      {[0, 1, 2].map((i) => <Dot key={i} x={1330 + i * 110} y={480} p={5} size={92} start={L(3) + 70 + i * 14} />)}
    </>
  );
};

// ---------- solution 1: twos ----------
const Twos: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const CH1 = [2024, 1012, 506, 253, 126, 63, 31, 15, 7, 3, 1];
  const bx = (i: number) => 60 + i * 165;
  const tB = (i: number) => (i < 3 ? L(1) + 12 + i * 40 : L(1) + 150 + (i - 3) * 14);
  const BoxN: React.FC<{ i: number; y: number; t: number; v: number; c: string }> = ({ i, y, t, v, c }) => {
    if (f < t) return null;
    return (
      <div style={{ position: 'absolute', left: bx(i), top: y + (1 - ease(f, t, 10)) * 18, width: 142, height: 80, boxSizing: 'border-box', background: '#fff', border: `5px solid ${c}`, borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: v >= 1000 ? 46 : 52, fontWeight: 900, color: c, opacity: ease(f, t, 8) }}>{v}</div>
    );
  };
  return (
    <>
      <Pill x={900} y={40} start={0} color={F5} size={44}>fives: 3</Pill>
      <Win from={0} to={L(5)}>
        <Label x={60} y={140} start={L(0) + 6} size={52} weight={900} color={F2}>twos: each rung is half the last, rounded down</Label>
        <Label x={60} y={225} start={L(1)} size={48} color={C.muted}>4048!</Label>
        {CH1.map((v, i) => <BoxN key={i} i={i} y={285} t={tB(i)} v={v} c={F2} />)}
        {CH1.slice(1).map((v, i) => i < 10 && <BoxN key={'b' + i} i={i + 1} y={490} t={L(2) + 40 + i * 5} v={v} c={F2} />)}
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <path d={`M ${bx(1)} 392 v 16 H ${bx(10) + 142} v -16`} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, L(2) + 4, 10)} />
        </svg>
        <Label x={(bx(1) + bx(10) + 142) / 2} y={410} start={L(2) + 10} size={48} weight={900} color="#b97800" center>= the ladder for 2024!</Label>
        <Label x={60} y={505} start={L(2) + 30} size={44} color={C.muted}>2024!</Label>
        <Eq x={60} y={625} start={L(3) + 6} tex={T`1012 + 506 + \cdots + 1 = 2017`} size={58} />
        <Eq x={1000} y={625} start={L(4) + 60} tex={T`\text{bottom} = 2 \times 2017 = 4034`} size={58} />
        <Eq x={60} y={715} start={L(3) + 90} end={L(4)} tex={T`\text{top} = 2024 + 2017`} size={58} />
        <Eq x={60} y={715} start={L(4)} tex={T`\text{top} = 2024 + 2017 = 4041`} size={58} />
      </Win>
      <Win from={L(5)} to={INF}>
        <Eq x={960} y={170} start={L(5) + 4} tex={T`4041 - 4034 = 7`} size={110} center />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Dot key={i} x={420 + i * 160} y={400} p={2} size={110} start={L(5) + 60 + i * 12} />)}
        <Pill x={960} y={600} start={L(5) + 150} color={F2} size={60} center>twos: 7</Pill>
      </Win>
    </>
  );
};

// ---------- solution 1: answer ----------
const AnswerScene: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end1 = L(1) + scene.lines[1].frames - 6;
  const cx = (i: number) => 330 + i * 150;
  return (
    <>
      {[0, 1, 2].map((i) => <Dot key={'f' + i} x={cx(i)} y={130} p={5} size={100} start={8 + i * 6} />)}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => <Dot key={'t' + i} x={cx(i)} y={250} p={2} size={100} start={14 + i * 6} greyAt={i >= 3 ? L(0) + 100 : INF} />)}
      {[0, 1, 2].map((i) => <Label key={'l' + i} x={cx(i) + 50} y={190} start={L(0) + 40 + i * 14} size={56} weight={900} color={C.muted} center>|</Label>)}
      {[0, 1, 2].map((i) => <Pill key={'p' + i} x={cx(i) + 50} y={380} start={L(0) + 54 + i * 14} color={OK} soft size={56} center>10</Pill>)}
      <Label x={cx(5)} y={380} start={L(0) + 110} size={48} weight={800} color={C.muted} center>4 twos left alone</Label>
      <BinomLine x={100} y={500} size={96} ansAt={L(1) + 60} />
      <Win from={end1} to={INF}>
        <div style={{ position: 'absolute', left: 1420, top: 520, width: 360, height: 190, boxSizing: 'border-box', borderRadius: 50, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>3 (B)</div>
      </Win>
      <Chime start={end1} />
    </>
  );
};

// ---------- solution 2: rows ----------
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const RES = ['1', '1', '0', '0', '1'];
  const Y0 = 210, P = 100;
  const resT = [L(1) + 84, L(1) + 130, L(1) + 170, L(1) + 205, L(1) + 245];
  return (
    <>
      <Label x={330} y={120} start={0} size={48} weight={900} color={F5} center>top: 4048!</Label>
      <Label x={640} y={120} start={0} size={48} weight={900} color={F5} center>bottom: 2024!</Label>
      <Label x={1130} y={120} start={L(0) + 70} size={48} weight={900} color={C.ink} center>top − 2 × bottom</Label>
      {DIVS.map((d, i) => (
        <div key={d}>
          <Label x={70} y={Y0 + i * P + 8} start={6 + i * 6} size={48} color={C.muted}>{`÷ ${d}`}</Label>
          <Label x={330} y={Y0 + i * P} start={10 + i * 6} size={64} weight={900} color={F5} center>{TOPV[i]}</Label>
          <Label x={640} y={Y0 + i * P} start={16 + i * 6} size={64} weight={900} color={F5} center>{BOTV[i]}</Label>
          {RES[i] === '1' && f >= resT[i] && <div style={{ position: 'absolute', left: 1040, top: Y0 + i * P - 6, width: 180, height: 84, borderRadius: 24, background: 'rgba(12,194,129,0.14)', opacity: ease(f, L(2) + 6, 12) * (i === 4 ? 0 : 1) }} />}
          <Label x={1130} y={Y0 + i * P} start={resT[i]} size={72} weight={900} color={i === 4 ? '#b97800' : RES[i] === '1' ? F5 : C.muted} center>{RES[i]}</Label>
        </div>
      ))}
      <Eq x={800} y={Y0 + 4} start={L(1)} end={L(1) + 84 + 150} tex={T`809 - 2 \times 404 =`} size={52} color={C.muted} />
      <Amber x={1040} y={Y0 + 4 * P - 6} w={180} h={84} start={resT[4] + 12} r={26} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <path d={`M 1270 ${Y0} h 24 V ${Y0 + 4 * P + 76} h -24`} fill="none" stroke={F5} strokeWidth={6} opacity={ease(f, L(2) + 4, 10)} />
      </svg>
      <Label x={1330} y={Y0 + 150} start={L(2) + 14} size={56} weight={900} color={F5} w={500}>each rung: 0 or 1</Label>
    </>
  );
};

// ---------- solution 2: base 5 ----------
const Base5: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const X0 = 100, CP = 112, CW = 98;
  const cx = (c: number) => X0 + c * CP; // c = 0 front carry col, 1..5 digits
  const YC = 215, YA = 290, YB = 390, YR = 500;
  const A = [undefined, '3', '1', '0', '4', '4'];
  const R = ['1', '1', '2', '1', '4', '3'];
  // reveal frame of result col c (and its carry into col c-1)
  const tR: Record<number, number> = { 5: L(2) + 70, 4: L(3) + 60, 3: L(4) + 40, 2: L(4) + 110, 1: L(5) + 40, 0: L(5) + 80 };
  const Cell: React.FC<{ c: number; y: number; ch: string; t: number; col?: string; sz?: number }> = ({ c, y, ch, t, col = C.ink, sz = 64 }) => {
    if (f < t) return null;
    return <div style={{ position: 'absolute', left: cx(c), top: y + (1 - ease(f, t, 10)) * 12, width: CW, height: 84, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: `4px solid ${col === C.ink ? C.line : col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 900, color: col, opacity: ease(f, t, 8) }}>{ch}</div>;
  };
  const carry = (c: number, t: number) => f >= t && <div key={c} style={{ position: 'absolute', left: cx(c) + 24, top: YC + (1 - ease(f, t, 10)) * -14, width: 52, height: 52, borderRadius: '50%', background: F5, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, t)})` }}>1</div>;
  const mini: [string, string, string][] = [['÷ 5', '1', F5], ['÷ 25', '1', F5], ['÷ 125', '0', GREY], ['÷ 625', '0', GREY], ['÷ 3125', '1', F5]];
  // which grid column's carry-out matches which rung
  const link: Record<number, number> = { 5: 0, 4: 1, 1: 4 };
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={80} y={140} start={0} tex={T`2024 = 3\cdot 625 + 1\cdot 125 + 0\cdot 25 + 4\cdot 5 + 4`} size={60} />
        <Eq x={80} y={290} start={L(0) + 110} tex={T`2024 = 31044_5`} size={96} />
        <Label x={80} y={440} start={L(0) + 130} size={48} color={C.muted}>base 5: place values 625, 125, 25, 5, 1</Label>
      </Win>
      <Win from={L(1)} to={INF}>
        <Eq x={cx(0)} y={118} start={L(1)} tex={T`2024 = 31044_5`} size={48} color={C.muted} />
        {[1, 2, 3, 4, 5].map((c) => <Cell key={'a' + c} c={c} y={YA} ch={A[c]!} t={L(1) + c * 4} col={F5} />)}
        <Label x={cx(0) + 20} y={YB + 8} start={L(1) + 14} size={64} weight={900} color={C.muted}>+</Label>
        {[1, 2, 3, 4, 5].map((c) => <Cell key={'b' + c} c={c} y={YB} ch={A[c]!} t={L(1) + 20 + c * 4} col={F5} />)}
        <div style={{ position: 'absolute', left: cx(0), top: YB + 100, width: 6 * CP - 14, height: 6, borderRadius: 3, background: C.ink, opacity: ease(f, L(1) + 40, 10) }} />
        {[5, 4, 3, 2, 1, 0].map((c) => <Cell key={'r' + c} c={c} y={YR} ch={R[c]} t={tR[c]} col={c === 0 ? F5 : C.ink} />)}
        {carry(4, tR[5] + 14)}
        {carry(3, tR[4] + 14)}
        {carry(0, tR[1] + 14)}
        <Label x={cx(3) + 40} y={YR + 118} start={tR[3] + 30} end={L(5)} size={44} color={C.muted}>no carry (cols 3, 4)</Label>
        <Pill x={cx(0)} y={YR + 110} start={tR[0] + 40} end={L(6)} color={F5} size={56}>carries: 3</Pill>
        {/* L6: link carries to rungs */}
        <Win from={L(6)} to={L(7)}>
          <Label x={1000} y={130} start={L(6)} size={48} weight={900} color={C.ink}>the ones on the ladder</Label>
          {mini.map(([d, v, col], i) => {
            const linked = [0, 1, 4].includes(i);
            return (
              <div key={i}>
                <Box x={1000} y={200 + i * 92} w={520} h={78} start={L(6) + i * 5} color={linked ? F5 : C.line} bw={5} />
                <Label x={1030} y={212 + i * 92} start={L(6) + i * 5 + 4} size={48} color={C.muted}>{d}</Label>
                <Label x={1450} y={206 + i * 92} start={L(6) + i * 5 + 4} size={60} weight={900} color={col} center>{v}</Label>
              </div>
            );
          })}
          {[5, 4, 1].map((c, k) => (
            <svg key={c} style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <path d={`M ${cx(c) + CW / 2} ${YR + 90} V ${YR + 190 + k * 30} H 980 V ${240 + link[c] * 92} H 1000`} fill="none" stroke={F5} strokeWidth={5} strokeDasharray="12 8" opacity={ease(f, L(6) + 60 + k * 30, 14)} />
            </svg>
          ))}
          <Label x={1000} y={680} start={L(6) + 120} size={52} weight={900} color={F5}>each carry = one five</Label>
        </Win>
        {/* L7-8 */}
        <div style={{ position: 'absolute', left: cx(4) - 8, top: YA - 10, width: 2 * CP + 4, height: 104, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 22, opacity: ease(f, L(7) + 6, 10) }} />
        <Pill x={cx(4) - 10} y={YA - 80} start={L(7) + 20} color={AMB} size={44}>÷ 25</Pill>
        <Eq x={1000} y={200} start={L(7) + 30} tex={T`44_5 = 24`} size={84} />
        <Eq x={1000} y={330} start={L(8)} tex={T`2 \times 24 = 48 \ge 25`} size={84} />
        <Label x={1000} y={470} start={L(8) + 60} size={56} weight={900} color={F5} w={820}>spills past 25: a carry, and the ÷ 25 rung gives 1</Label>
      </Win>
    </>
  );
};

// ---------- solution 2: twos ----------
const Twos2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const D = '11111101000';
  const px = (i: number) => 330 + i * 120;
  return (
    <>
      <Win from={0} to={L(2)}>
        <Eq x={80} y={150} start={0} tex={T`2024 = 11111101000_2`} size={72} />
        {D.split('').map((ch, i) => {
          const one = ch === '1';
          return (
            <div key={i} style={{ position: 'absolute', left: px(i), top: 360, width: 106, height: 110, boxSizing: 'border-box', borderRadius: 22, background: one ? 'rgba(123,97,255,0.16)' : '#fff', border: `5px solid ${one ? F2 : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: one ? F2 : GREY, opacity: ease(f, L(0) + 50 + i * 6, 10) }}>{ch}</div>
          );
        })}
        <Pill x={960} y={530} start={L(0) + 130} color={F2} size={56} center>7 ones</Pill>
        {D.split('').map((ch, i) => ch === '1' && (
          <div key={'c' + i} style={{ position: 'absolute', left: px(i) + 10, top: 300, fontSize: 64, fontWeight: 900, color: F2, opacity: ease(f, L(1) + 10 + i * 8, 8) }}>↰</div>
        ))}
        <Label x={960} y={650} start={L(1) + 110} size={60} weight={900} color={F2} center>7 carries = 7 twos ✓</Label>
      </Win>
      <Win from={L(2)} to={INF}>
        <Box x={170} y={160} w={700} h={300} start={L(2)} color={C.muted} />
        <Label x={520} y={190} start={L(2) + 6} size={64} weight={900} color={C.ink} center>2 ladders</Label>
        <Label x={520} y={300} start={L(2) + 20} size={48} color={C.muted} center w={600}>many rungs, big sums</Label>
        <Box x={1050} y={160} w={700} h={300} start={L(2) + 30} color={F5} />
        <Label x={1400} y={190} start={L(2) + 36} size={64} weight={900} color={F5} center>1 addition</Label>
        <Label x={1400} y={300} start={L(2) + 50} size={48} color={C.muted} center w={600}>count the carries</Label>
        <Pill x={960} y={540} start={L(2) + 90} color={AMB} size={52} center>pick it when the numbers are huge</Pill>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ start: number; end?: number; letter: string; val: string }> = ({ start, end, letter, val }) => (
  <Pill x={480} y={40} start={start} end={end} color={RED} size={48}>{`Choice ${letter}: ${val}`}</Pill>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  return (
    <>
      {/* A */}
      <Win from={0} to={L(2)}>
        <TrapHead start={0} letter="A" val="2" />
        {DIVS.map((d, i) => <Rung key={d} x={80} y={170 + i * RP} w={540} div={d} val={i === 4 ? '1' : TOPV[i]} t0={8 + i * 8} t1={14 + i * 8} dashed={i === 4} amber={i === 4} grey={false} />)}
        <Label x={660} y={170 + 4 * RP + 10} start={L(0) + 70} size={48} weight={800} color="#b97800">stopped at 625</Label>
        <Eq x={80} y={650} start={L(0) + 30} tex={T`809 + 161 + 32 + 6 = 1008`} size={60} />
        <Eq x={80} y={740} start={L(0) + 90} tex={T`1008 - 1006 = 2`} size={60} color={RED} />
        <Win from={L(1)} to={INF}>
          <Label x={1160} y={150} start={L(1) + 6} size={48} weight={900} color={C.muted}>in base 5: three carries</Label>
          {[0, 1, 2].map((i) => (
            <div key={i}>
              <div style={{ position: 'absolute', left: 1230 + i * 190, top: 240, width: 110, height: 110, borderRadius: '50%', background: F5, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `scale(${pop(f, L(1) + 20 + i * 12)})`, opacity: i === 0 && f > L(1) + 110 ? 0.35 : 1 }}>1</div>
            </div>
          ))}
          <Strike x1={1220} y1={230} x2={1340} y2={360} start={L(1) + 110} />
          <Label x={1420} y={400} start={L(1) + 130} size={56} weight={900} color={RED} center>the front carry is lost</Label>
          <Label x={1420} y={480} start={L(1) + 150} size={56} weight={900} color={RED} center>only 2 carries</Label>
        </Win>
      </Win>
      {/* E */}
      <Win from={L(2)} to={L(4)}>
        <TrapHead start={L(2)} letter="E" val="7" />
        {[0, 1, 2].map((i) => <Dot key={'f' + i} x={420 + i * 150} y={170} p={5} size={100} start={L(2) + 20 + i * 8} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Dot key={'t' + i} x={420 + i * 150} y={310} p={2} size={100} start={L(2) + 30 + i * 8} greyAt={i >= 3 ? L(3) + 20 : INF} />)}
        <Label x={200} y={190} start={L(2) + 14} size={52} weight={900} color={F5} center>5s</Label>
        <Label x={200} y={330} start={L(2) + 20} size={52} weight={900} color={F2} center>2s</Label>
        {[0, 1, 2].map((i) => <Pill key={'p' + i} x={470 + i * 150} y={450} start={L(2) + 110 + i * 10} color={OK} soft size={52} center>10</Pill>)}
        <Label x={1020} y={430} start={L(3) + 30} size={56} weight={900} color={RED} center>no partner</Label>
        <Label x={960} y={600} start={L(2) + 60} size={52} color={C.muted} center>every zero needs a 2 AND a 5</Label>
      </Win>
      {/* D */}
      <Win from={L(4)} to={L(5)}>
        <TrapHead start={L(4)} letter="D" val="5" />
        {DIVS.map((d, i) => (
          <div key={d}>
            <Pill x={190} y={170 + i * RP + 6} start={L(4) + 30 + i * 16} color={F5} size={44} center>{i + 1}</Pill>
            <Rung x={260} y={170 + i * RP} w={540} div={d} val="1 five" t0={L(4) + 20 + i * 16} t1={L(4) + 26 + i * 16} grey />
          </div>
        ))}
        <Label x={880} y={300} start={L(4) + 110} size={56} weight={900} color={RED}>one per rung → 5?</Label>
        <Strike x1={860} y1={336} x2={1360} y2={336} start={L(4) + 130} w={9} />
        <Label x={880} y={450} start={L(4) + 150} size={52} color={C.muted} w={900}>but the rungs hold 809, 161, 32, 6, 1 fives</Label>
      </Win>
      {/* C and D */}
      <Win from={L(5)} to={INF}>
        <Pill x={480} y={40} start={L(5)} color={RED} size={48}>Choices C and D</Pill>
        <Label x={960} y={190} start={L(5) + 6} size={72} weight={900} center>need at least 4 fives</Label>
        {[0, 1, 2, 3].map((i) => <Dot key={i} x={560 + i * 210} y={340} p={5} size={130} start={L(5) + 30 + i * 8} />)}
        <Label x={960} y={540} start={L(5) + 70} size={72} weight={900} color={F5} center>we found exactly 3</Label>
        {[0, 1, 2].map((i) => <Dot key={'h' + i} x={560 + i * 210} y={650} p={5} size={110} start={L(5) + 80 + i * 8} />)}
        <div style={{ position: 'absolute', left: 560 + 3 * 210 + 10, top: 650, width: 110, height: 110, boxSizing: 'border-box', border: `6px dashed ${RED}`, borderRadius: '50%', opacity: ease(f, L(5) + 110, 10) }} />
        <Mk x={1280} y={668} start={L(5) + 110} size={76} bad />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = () => (
  <>
    <QCard x={60} y={220} n="128" k="64" size={64} />
    <Pill x={60} y={540} start={20} color={F2} size={52}>same idea, new numbers</Pill>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={300} n="128" k="64" size={56} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const end3 = L(3) + scene.lines[3].frames - 6;
  return (
    <>
      <Label x={60} y={120} start={0} size={52} weight={900} color={F2}>twos</Label>
      <Label x={1000} y={120} start={L(2)} size={52} weight={900} color={F5}>fives</Label>
      <Eq x={60} y={200} start={L(0) + 6} tex={T`128!: 64+32+\cdots+1 = 127`} size={54} color={F2} />
      <Eq x={60} y={290} start={L(1) + 6} tex={T`64!: 32+16+\cdots+1 = 63`} size={54} color={F2} />
      <Eq x={60} y={380} start={L(1) + 90} tex={T`127 - 2 \times 63 = 127 - 126 = 1`} size={54} color={F2} />
      <Eq x={1000} y={200} start={L(2) + 6} tex={T`128!: 25+5+1 = 31`} size={54} color={F5} />
      <Eq x={1000} y={290} start={L(2) + 50} tex={T`64!: 12+2 = 14`} size={54} color={F5} />
      <Eq x={1000} y={380} start={L(2) + 100} tex={T`31 - 2 \times 14 = 31 - 28 = 3`} size={54} color={F5} />
      <Dot x={300} y={500} p={2} size={100} start={L(3) + 10} />
      {[0, 1, 2].map((i) => <Dot key={i} x={460 + i * 140} y={500} p={5} size={100} start={L(3) + 14 + i * 8} greyAt={i >= 1 ? L(3) + 70 : INF} />)}
      <Pill x={430} y={620} start={L(3) + 50} color={OK} soft size={56} center>10</Pill>
      <Label x={600} y={640} start={L(3) + 80} size={48} weight={800} color={C.muted}>2 fives left alone</Label>
      <Pill x={60} y={760} start={L(3) + 30} color={AMB} size={52}>the twos run out first</Pill>
      <Win from={end3} to={INF}>
        <div style={{ position: 'absolute', left: 1420, top: 690, width: 400, height: 150, boxSizing: 'border-box', borderRadius: 44, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>1 zero</div>
      </Win>
      <Chime start={end3} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Win from={0} to={L(2) + 10}>
        <Eq x={960} y={180} start={6} tex={T`\text{zeros} = \min(\#\text{2s},\ \#\text{5s})`} size={92} center />
        <Dot x={760} y={380} p={2} size={110} start={30} />
        <Dot x={1050} y={380} p={5} size={110} start={44} />
        <Win from={L(1)} to={INF}>
          <Label x={960} y={560} start={L(1)} size={60} weight={900} color={C.muted} center>for each prime:</Label>
          <Eq x={960} y={650} start={L(1) + 14} tex={T`\text{top ladder} - 2 \times \text{bottom ladder}`} size={80} center />
        </Win>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Pause,
  'sol1-idea': Idea,
  'sol1-top5': Top5,
  'sol1-bottom5': Bottom5,
  'sol1-twos': Twos,
  'sol1-answer': AnswerScene,
  'sol2-rows': Rows,
  'sol2-base5': Base5,
  'sol2-twos': Twos2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the binomial with ONE unknown box. No ladders, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>2?</span>]}>
    <div style={{ position: 'relative', width: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ width: 540, boxSizing: 'border-box', background: '#fff', border: `8px solid ${F5}`, borderRadius: 40, padding: '14px 16px', display: 'flex', justifyContent: 'center', boxShadow: '0 8px 28px rgba(30,40,80,0.12)' }}>
        <Tex tex={BIN} size={130} />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
        <Tex tex={T`= \ldots`} size={80} />
        <div style={{ width: 170, height: 120, boxSizing: 'border-box', border: `8px dashed ${GREY}`, borderRadius: 28, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: GREY }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
