import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-fifth-power-trade-rule';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GX = '#7b61ff'; // x
const GY = C.blue; // y
const GZ = C.amber; // z
const TOT = '#0cc281'; // totals
const RED = C.red;
const MUT = C.muted;
const VCOL: Record<string, string> = { x: GX, y: GY, z: GZ };

/** colour every bare x, y, z (not inside \text{} or a command name) with its own colour */
const X = (s: string) => s.replace(/\{array\}|\\text\{[^}]*\}|\\[a-zA-Z]+|[xyz]/g, (m) => (VCOL[m] ? `\\textcolor{${VCOL[m]}}{${m}}` : m));
const Tx: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 56, color }) => <Tex tex={X(tex)} size={size} color={color} />;

const win = (f: number, start: number, end = INF, dur = 8) => ease(f, start, dur) * (1 - ease(f, end - dur, dur));

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; y2?: number; moveAt?: number }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, y2, moveAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const yy = y2 === undefined ? y : y + (y2 - y) * ease(f, moveAt, 14);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tx tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; bg: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, bg, size = 44, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, background: bg, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; pulse?: number }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, pulse = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 20)));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${1 + 0.04 * pl})` }} />;
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; color?: string; size?: number }> = ({ x, y, start, end = INF, tex, color = TOT, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${color}`, borderRadius: 24, padding: '4px 26px', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tx tex={tex} size={size} />
    </div>
  );
};

const Fly: React.FC<{ from: [number, number]; to: [number, number]; start: number; dur?: number; tex: string; color?: string; size?: number }> = ({ from, to, start, dur = 22, tex, color = TOT, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + dur + 6) return null;
  const p = ease(f, start, dur);
  const o = interpolate(f, [start, start + 4, start + dur, start + dur + 6], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p - Math.sin(p * Math.PI) * 60, opacity: o, background: color, borderRadius: 18, padding: '0 18px', color: '#fff', whiteSpace: 'nowrap', transform: `scale(${1 - 0.2 * p})` }}>
      <Tex tex={tex} size={size} color="#fff" />
    </div>
  );
};

/** soft highlight / underline behind a piece of the question card */
const Hl: React.FC<{ start: number; end?: number; under?: boolean; children: React.ReactNode }> = ({ start, end = INF, under = false, children }) => {
  const f = useCurrentFrame();
  const w = win(f, start, end, 10);
  return (
    <span style={under ? { borderBottom: `7px solid rgba(12,194,129,${w})`, paddingBottom: 2 } : { background: `rgba(12,194,129,${0.28 * w})`, borderRadius: 14, padding: '2px 14px', margin: '0 -14px' }}>{children}</span>
  );
};

// ---------- question card + choices ----------
const CH = ['123', '141', '153', '171', '243'];
const QCard: React.FC<{ hl?: { s1: number; s2: number; s3: number; sg: number; e: number } }> = ({ hl }) => {
  const h = hl ?? { s1: INF, s2: INF, s3: INF, sg: INF, e: INF };
  return (
    <div style={{ position: 'absolute', left: 60, top: 100, width: 1000, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 40px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', fontSize: 44, fontWeight: 600, lineHeight: 1.3 }}>
      <div>Real numbers x, y and z satisfy</div>
      <div style={{ margin: '10px 0' }}><Hl start={h.s1} end={h.e}><Tx tex={T`x+y+z = 3`} size={60} /></Hl></div>
      <div style={{ margin: '10px 0' }}><Hl start={h.s2} end={h.e}><Tx tex={T`x^2+y^2+z^2 = 9`} size={60} /></Hl></div>
      <div style={{ margin: '10px 0' }}><Hl start={h.s3} end={h.e}><Tx tex={T`xyz = -2`} size={60} /></Hl></div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>What is <Hl start={h.sg} under><Tx tex={T`x^5+y^5+z^5`} size={60} /></Hl> ?</div>
    </div>
  );
};
const ChoiceCol: React.FC<{ x?: number; y?: number; pulse?: (i: number) => number }> = ({ x = 1110, y = 110, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      {CH.map((c, i) => {
        const pl = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 14))) : 0;
        return (
          <div key={i} style={{ marginBottom: 22, width: 300, boxSizing: 'border-box', background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * pl})`, transformOrigin: 'left center' }}>
            <span style={{ color: MUT, fontSize: 38, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- totals table ----------
type TRow = { lhs: string; val: string; at: number };
const ROW_H = 105;
const Totals: React.FC<{ x: number; y: number; rows: TRow[]; pulseRow?: number; pulseAt?: number }> = ({ x, y, rows, pulseRow = -1, pulseAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        const on = f >= r.at;
        const pl = i === pulseRow ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulseAt) / 18))) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * ROW_H, width: 760, height: 92, boxSizing: 'border-box', background: '#fff', border: `6px solid ${on ? TOT : C.line}`, borderRadius: 24, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.05 * pl})` }}>
            <div style={{ position: 'absolute', left: 24, top: 2, whiteSpace: 'nowrap' }}><Tx tex={r.lhs + ' ='} size={52} /></div>
            <div style={{ position: 'absolute', left: 520, top: 2, whiteSpace: 'nowrap', transform: `scale(${on && r.at > 0 ? pop(f, r.at) : 1})`, transformOrigin: 'left center' }}>
              {on ? <Tex tex={r.val} size={58} color={TOT} /> : <Tex tex="?" size={58} color={GZ} />}
            </div>
          </div>
        );
      })}
    </>
  );
};
const TRADE = T`t^3 = 3t^2 - 2`;
const RuleCard: React.FC<{ x: number; y: number; start: number; tex: string; pulse?: number; w?: number }> = ({ x, y, start, tex, pulse = INF, w = 760 }) => (
  <>
    <Card x={x} y={y} w={w} h={130} start={start} color={GX} fill="#fff" width={8} pulse={pulse} />
    <Label x={x + 24} y={y - 20} start={start} size={34} color="#fff" weight={900}><span style={{ background: GX, borderRadius: 999, padding: '2px 18px' }}>TRADE RULE</span></Label>
    <Eq x={x + 80} y={y + 28} start={start} tex={tex} size={68} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lk = ease(f, L(1, 0.7), 14);
  return (
    <>
      <Card x={100} y={140} w={1720} h={200} start={-20} color={GX} width={7} />
      <Card x={100} y={420} w={1720} h={200} start={-20} color={GY} width={7} />
      <Eq x={160} y={188} start={-20} tex={T`(x+y+z)^2`} size={76} />
      <Eq x={160} y={468} start={-20} tex={T`x^2+y^2+z^2`} size={76} />
      <Eq x={800} y={188} start={L(0, 0.3)} tex={T`=\ 3^2 =`} size={76} />
      <Eq x={1230} y={170} start={L(0, 0.6)} tex={T`9`} size={104} color={TOT} />
      <Eq x={800} y={468} start={L(1, 0.2)} tex={T`=`} size={76} />
      <Eq x={1230} y={450} start={L(1, 0.4)} tex={T`9`} size={104} color={TOT} />
      <Stage>
        <path d={`M 1400 230 C 1520 230, 1520 510, 1400 510`} fill="none" stroke={TOT} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lk} />
      </Stage>
      <Badge x={1560} y={345} start={L(1, 0.75)} bg={TOT} size={56}>same!</Badge>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard hl={{ s1: L(1, 0.4), s2: L(2, 0.0), s3: L(2, 0.5), sg: L(3, 0.2), e: L(4, 0) }} />
      <ChoiceCol pulse={(i) => [L(4, 0.1), L(4, 0.55), L(5, 0.1), L(5, 0.55), L(6, 0.1)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const tiles = [['x', GX], ['y', GY], ['z', GZ]];
  return (
    <>
      <Chip x={80} y={110} start={L(0, 0.25)} tex={T`\text{sum}\ \ x+y+z = 3`} color={GX} size={52} />
      <Chip x={680} y={110} start={L(0, 0.5)} tex={T`\text{squares}\ \ 9`} color={GY} size={52} />
      <Chip x={1220} y={110} start={L(0, 0.75)} tex={T`\text{product}\ \ -2`} color={GZ} size={52} />
      {tiles.map(([l, c], i) => (
        <div key={l} style={{ position: 'absolute', left: 100 + i * 190, top: 290, width: 150, height: 150, borderRadius: 30, background: c, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, L(1, 0.1 + i * 0.1))})` }}>
          {l}?
        </div>
      ))}
      <Card x={760} y={285} w={1000} h={160} start={L(1, 0.55)} color={TOT} width={8} />
      <Eq x={810} y={315} start={L(1, 0.55)} tex={T`x^5+y^5+z^5 = ?`} size={76} />
      <Eq x={100} y={540} start={L(2, 0.15)} tex={T`3^2 = 9`} size={72} />
      <Label x={450} y={545} start={L(2, 0.2)} size={72} color={TOT} weight={900}>✓</Label>
      <Eq x={100} y={660} start={L(2, 0.5)} tex={T`3^5 = 243`} size={72} />
      <Label x={560} y={665} start={L(2, 0.6)} size={72} color={GZ} weight={900}>?</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceCol />
    <Countdown scene={scene} seconds={5} x={1640} y={380} tick={TICK} />
  </>
);

// ---------- sol1-pairs ----------
const CELL = 140;
const GX0 = 270;
const GY0 = 300;
const VARS = ['x', 'y', 'z'];
const SolPairs: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const t0 = L(0, 0.3);
  const diag = ease(f, L(1, 0.2), 12);
  const pairStart = [L(1, 0.5), L(1, 0.65), L(1, 0.8)];
  const pairOf = (r: number, c: number) => (r + c === 1 ? 0 : r + c === 3 ? 1 : 2);
  return (
    <>
      {VARS.map((v, i) => (
        <div key={v}>
          <Eq x={GX0 + i * CELL + 40} y={GY0 - 100} start={t0} tex={v} size={60} />
          <Eq x={GX0 - 90} y={GY0 + i * CELL + 30} start={t0} tex={v} size={60} />
        </div>
      ))}
      {VARS.map((a, r) =>
        VARS.map((b, c) => {
          const isD = r === c;
          const k = pairOf(r, c);
          const lit = isD ? diag : ease(f, pairStart[k], 12);
          const col = isD ? TOT : GX;
          const tex = isD ? `${a}^2` : `${r < c ? a : b}${r < c ? b : a}`;
          return (
            <div key={`${r}${c}`} style={{ position: 'absolute', left: GX0 + c * CELL, top: GY0 + r * CELL, width: CELL - 8, height: CELL - 8, boxSizing: 'border-box', borderRadius: 18, border: `4px solid ${lit > 0.5 ? col : C.line}`, background: lit > 0 ? (isD ? `rgba(12,194,129,${0.22 * lit})` : `rgba(123,97,255,${0.18 * lit})`) : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t0, 10) }}>
              <Tx tex={tex} size={56} />
            </div>
          );
        }),
      )}
      <Eq x={880} y={130} start={L(0, 0.15)} tex={T`(x+y+z)^2 = 9`} size={60} />
      <Eq x={880} y={230} start={L(0, 0.5)} tex={T`x^2+y^2+z^2 = 9`} size={60} />
      <Label x={880} y={330} start={L(1, 0.2)} size={44} color={TOT}>three squares</Label>
      <Eq x={880} y={400} start={L(1, 0.4)} tex={T`(x+y+z)^2 = x^2+y^2+z^2`} size={50} />
      <Eq x={1010} y={470} start={L(1, 0.7)} tex={T`+\,2(xy+yz+zx)`} size={50} />
      <Eq x={880} y={570} start={L(2, 0.2)} tex={T`9 = 9 + 2(xy+yz+zx)`} size={58} />
      <Eq x={880} y={670} start={L(2, 0.55)} tex={T`xy+yz+zx = 0`} size={70} color={TOT} />
      <Badge x={GX0 - 80} y={GY0 + 3 * CELL + 14} start={L(2, 0.5)} bg={GX} size={44}>six cells together: total 0</Badge>
    </>
  );
};

// ---------- sol1-cubic ----------
const Strip: React.FC = () => (
  <>
    <Chip x={80} y={125} start={0} tex={T`x+y+z = 3`} color={GX} size={50} />
    <Chip x={600} y={125} start={0} tex={T`xy+yz+zx = 0`} color={GY} size={50} />
    <Chip x={1240} y={125} start={0} tex={T`xyz = -2`} color={GZ} size={50} />
  </>
);
const SolCubic: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Strip />
      <Label x={100} y={250} start={L(0, 0.25)} end={L(1, 0.0)} size={54} color={TOT}>one equation that x, y and z all fit</Label>
      <Eq x={100} y={250} start={L(1, 0.15)} end={L(4, 0.05)} tex={T`(t-x)(t-y)(t-z)`} size={60} />
      <Eq x={100} y={350} start={L(1, 0.55)} end={L(2, 0.05)} tex={T`t = x:\ \ (\textcolor{#0cc281}{x-x})(x-y)(x-z) = 0`} size={56} />
      <Eq x={100} y={350} start={L(2, 0.15)} end={L(2, 0.5)} tex={T`=\ t^3`} size={58} />
      <Eq x={100} y={350} start={L(2, 0.5)} end={L(2, 0.75)} tex={T`=\ t^3 - (x+y+z)\,t^2`} size={58} />
      <Eq x={100} y={350} start={L(2, 0.75)} end={L(4, 0.05)} tex={T`=\ t^3 - (x+y+z)\,t^2 + (xy+yz+zx)\,t - xyz`} size={58} />
      <Eq x={100} y={470} start={L(3, 0.2)} end={L(4, 0.05)} tex={T`=\ t^3 - 3t^2 + 0\cdot t - (-2)`} size={58} />
      <Eq x={100} y={580} start={L(3, 0.6)} tex={T`t^3 - 3t^2 + 2`} size={66} y2={250} moveAt={L(4, 0.05)} />
      <Fly from={[260, 150]} to={[430, 470]} start={L(3, 0.1)} tex="3" color={GX} />
      <Fly from={[960, 150]} to={[700, 470]} start={L(3, 0.2)} tex="0" color={GY} />
      <Fly from={[1480, 150]} to={[1000, 470]} start={L(3, 0.3)} tex="-2" color={GZ} />
      <Eq x={760} y={250} start={L(4, 0.1)} tex={T`= 0\quad\text{for } t = x,\ y,\ z`} size={58} />
      <Eq x={100} y={380} start={L(4, 0.45)} tex={T`t^3 = 3t^2 - 2`} size={66} />
      <RuleCard x={500} y={540} start={L(4, 0.7)} tex={TRADE} w={920} />
      <Label x={500} y={700} start={L(4, 0.8)} size={44} color={MUT}>the 2 crossed over the equals sign</Label>
    </>
  );
};

// ---------- sol1-trade ----------
const rows13 = (L: (i: number, t?: number) => number): TRow[] => [
  { lhs: T`x+y+z`, val: '3', at: 0 },
  { lhs: T`x^2+y^2+z^2`, val: '9', at: 0 },
  { lhs: T`x^3+y^3+z^3`, val: '21', at: L(2, 0.55) },
  { lhs: T`x^4+y^4+z^4`, val: '57', at: L(4, 0.85) },
  { lhs: T`x^5+y^5+z^5`, val: '153', at: INF },
];
const SolTrade: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ty = 320;
  return (
    <>
      <RuleCard x={90} y={150} start={0} tex={TRADE} pulse={L(0, 0.3)} />
      <Totals x={90} y={ty} rows={rows13(L)} pulseRow={2} pulseAt={L(2, 0.5)} />
      <Label x={920} y={160} start={L(0, 0.35)} end={L(1, 0.0)} size={50} color={GX} w={900}>swap t³ for 3t² − 2</Label>
      <Eq x={920} y={160} start={L(1, 0.1)} end={L(3, 0.05)} tex={T`\text{for each letter:}`} size={50} color={MUT} />
      <Eq x={920} y={240} start={L(1, 0.25)} end={L(3, 0.05)} tex={T`x^3 = 3x^2 - 2`} size={54} />
      <Eq x={920} y={320} start={L(1, 0.4)} end={L(3, 0.05)} tex={T`y^3 = 3y^2 - 2`} size={54} />
      <Eq x={920} y={400} start={L(1, 0.55)} end={L(3, 0.05)} tex={T`z^3 = 3z^2 - 2`} size={54} />
      <Eq x={920} y={500} start={L(1, 0.7)} end={L(3, 0.05)} tex={T`x^3+y^3+z^3 = 3\cdot 9 - 3\cdot 2`} size={52} />
      <Label x={1340} y={580} start={L(1, 0.85)} end={L(3, 0.05)} size={40} color={GZ}>three 2s, one for each letter</Label>
      <Eq x={920} y={640} start={L(2, 0.15)} end={L(3, 0.05)} tex={T`=\ 27 - 6 = 21`} size={66} color={TOT} />
      <Eq x={920} y={170} start={L(3, 0.15)} end={L(4, 0.05)} tex={T`\times\, t:\ \ t^4 = 3t^3 - \textcolor{#f59f0a}{2t}`} size={58} />
      <Label x={920} y={270} start={L(3, 0.55)} end={L(4, 0.05)} size={44} color={GZ} w={900}>the −2 becomes −2t</Label>
      <Eq x={920} y={170} start={L(4, 0.1)} tex={T`x^4+y^4+z^4 = 3\cdot 21 - 2\cdot 3`} size={54} />
      <Fly from={[640, ty + 2 * ROW_H + 20]} to={[1290, 180]} start={L(4, 0.25)} tex="21" />
      <Fly from={[640, ty + 20]} to={[1500, 180]} start={L(4, 0.4)} tex="3" color={GX} />
      <Eq x={920} y={290} start={L(4, 0.55)} tex={T`=\ 63 - 6 = 57`} size={66} color={TOT} />
    </>
  );
};

// ---------- sol1-fifth ----------
const SolFifth: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = rows13(L).map((r, i) => (i === 4 ? { ...r, at: L(3, 0.2) } : { ...r, at: 0 }));
  const ty = 320;
  return (
    <>
      <RuleCard x={90} y={150} start={-20} tex={TRADE} />
      <Totals x={90} y={ty} rows={rows} pulseRow={4} pulseAt={L(3, 0.2)} />
      <Eq x={920} y={160} start={L(0, 0.15)} tex={T`\times\, t:\ \ t^5 = 3t^4 - 2t^2`} size={60} />
      <Eq x={920} y={280} start={L(1, 0.2)} tex={T`x^5+y^5+z^5 = 3\cdot 57 - 2\cdot 9`} size={54} />
      <Fly from={[640, ty + 3 * ROW_H + 20]} to={[1400, 292]} start={L(1, 0.35)} tex="57" />
      <Fly from={[640, ty + 1 * ROW_H + 20]} to={[1620, 292]} start={L(1, 0.55)} tex="9" color={GY} />
      <Eq x={920} y={400} start={L(2, 0.2)} end={L(3, 0.1)} tex={T`=\ 171 - 18 = ?`} size={66} />
      <Eq x={920} y={400} start={L(3, 0.2)} tex={T`=\ 171 - 18 = 153`} size={66} color={TOT} />
      <Badge x={940} y={500} start={L(3, 0.55)} bg={TOT} size={72}>153 · C</Badge>
      <Confetti x={1300} y={560} start={L(3, 0.55)} seed={7} />
      <Chime start={L(3, 0.8)} />
    </>
  );
};

// ---------- sol2-find ----------
const NL = (v: number) => 200 + (v + 2) * 250;
const D = Math.sqrt(3);
const NumLine: React.FC<{ s: (i: number, t?: number) => number }> = ({ s }) => {
  const f = useCurrentFrame();
  const p = ease(f, s(3, 0.35), 40);
  const rx = NL(1 + D * p);
  const lx = NL(1 - D * p);
  const y0 = 430;
  const lbl = (cx: number, tex: string, start: number, end: number, top = 320) => (
    <div style={{ position: 'absolute', left: cx, top, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: win(f, start, end, 8) }}>
      <Tx tex={tex} size={52} />
    </div>
  );
  const sw = ease(f, s(4, 0.6), 10);
  return (
    <>
      <Stage>
        <g opacity={ease(f, s(3, 0.0), 10)}>
          <line x1={NL(-2)} y1={y0} x2={NL(4)} y2={y0} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
          {[-2, -1, 0, 1, 2, 3, 4].map((v) => (
            <g key={v}>
              <line x1={NL(v)} y1={y0 - 14} x2={NL(v)} y2={y0 + 14} stroke={C.ink} strokeWidth={5} />
              <text x={NL(v)} y={y0 + 68} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={48} fill={C.ink}>{v < 0 ? `−${-v}` : v}</text>
            </g>
          ))}
          <line x1={NL(1)} y1={y0 - 70} x2={NL(1)} y2={y0 + 14} stroke={GZ} strokeWidth={7} strokeDasharray="12 9" />
        </g>
        {p > 0 && (
          <g>
            <circle cx={rx} cy={y0} r={26} fill={GX} stroke="#fff" strokeWidth={5} />
            <circle cx={lx} cy={y0} r={26} fill={GY} stroke="#fff" strokeWidth={5} />
            <line x1={NL(1)} y1={y0 + 130} x2={rx} y2={y0 + 130} stroke={GX} strokeWidth={7} strokeLinecap="round" />
            <line x1={NL(1)} y1={y0 + 130} x2={lx} y2={y0 + 130} stroke={GY} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      {p > 0.6 && (
        <>
          <div style={{ position: 'absolute', left: (NL(1) + rx) / 2, top: y0 + 138, transform: 'translateX(-50%)' }}><Tx tex="d" size={52} /></div>
          <div style={{ position: 'absolute', left: (NL(1) + lx) / 2, top: y0 + 138, transform: 'translateX(-50%)' }}><Tx tex="d" size={52} /></div>
        </>
      )}
      {p > 0.9 && lbl(rx, T`1+d`, s(3, 0.8), s(4, 0.55))}
      {p > 0.9 && lbl(lx, T`1-d`, s(3, 0.8), s(4, 0.55))}
      {sw > 0 && lbl(rx, T`x = 1+\sqrt3`, s(4, 0.6), INF)}
      {sw > 0 && lbl(lx, T`y = 1-\sqrt3`, s(4, 0.6), INF)}
      {p > 0.9 && lbl(NL(1), T`\text{average } 1`, s(3, 0.6), INF, 230)}
    </>
  );
};
const SolFind: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={100} y={130} start={L(0, 0.2)} end={L(3, 0.0)} tex={T`t^3 - 3t^2 + 2 = 0`} size={64} />
      <Eq x={900} y={130} start={L(0, 0.6)} end={L(3, 0.0)} tex={T`t = 1\ ?`} size={64} color={GZ} />
      <Eq x={100} y={240} start={L(1, 0.1)} end={L(3, 0.0)} tex={T`1 - 3 + 2 = 0\ \checkmark`} size={60} />
      <Eq x={100} y={350} start={L(1, 0.4)} end={L(3, 0.0)} tex={T`(1-x)(1-y)(1-z) = 0`} size={60} />
      <Label x={1060} y={362} start={L(1, 0.5)} end={L(3, 0.0)} size={44} color={MUT}>one bracket is 0</Label>
      <Eq x={100} y={460} start={L(1, 0.75)} end={L(3, 0.0)} tex={T`z = 1`} size={68} />
      <Label x={420} y={475} start={L(1, 0.85)} end={L(3, 0.0)} size={44} color={MUT}>the order doesn't matter</Label>
      <Eq x={100} y={580} start={L(2, 0.1)} end={L(3, 0.0)} tex={T`x + y = 3 - 1 = 2`} size={60} />
      <Eq x={100} y={680} start={L(2, 0.5)} end={L(3, 0.0)} tex={T`xy\cdot 1 = -2\ \Rightarrow\ xy = -2`} size={60} />
      <Chip x={80} y={125} start={L(3, 0.0)} tex={T`z = 1`} color={GZ} size={50} />
      <Chip x={430} y={125} start={L(3, 0.05)} tex={T`x+y = 2`} color={GX} size={50} />
      <Chip x={870} y={125} start={L(3, 0.1)} tex={T`xy = -2`} color={GY} size={50} />
      <NumLine s={L} />
      <Eq x={100} y={660} start={L(4, 0.1)} end={L(5, 0.0)} tex={T`(1+d)(1-d) = 1 - d^2 = -2`} size={56} />
      <Eq x={100} y={740} start={L(4, 0.4)} end={L(5, 0.0)} tex={T`d^2 = 3,\ \ d = \sqrt3`} size={56} />
      <Label x={900} y={755} start={L(4, 0.75)} end={L(5, 0.0)} size={40} color={MUT}>(d = −√3 only swaps x and y)</Label>
      <Eq x={100} y={660} start={L(5, 0.15)} tex={T`x^2 = 4+2\sqrt3,\quad y^2 = 4-2\sqrt3`} size={54} />
      <Eq x={100} y={750} start={L(5, 0.5)} tex={T`(4+2\sqrt3)+(4-2\sqrt3)+1 = 8+1 = 9\ \checkmark`} size={54} />
    </>
  );
};

// ---------- sol2-fifth ----------
const PASCAL = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1], [1, 5, 10, 10, 5, 1]];
const Pascal: React.FC<{ cx: number; y: number; start: number; end: number }> = ({ cx, y, start, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: win(f, start, end, 10) }}>
      {PASCAL.map((row, r) =>
        row.map((v, c) => (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: cx + (c - (row.length - 1) / 2) * 96 - 40, top: y + r * 62, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 800, lineHeight: '56px', color: r === 5 ? '#fff' : C.ink, background: r === 5 ? GZ : 'transparent', borderRadius: 14 }}>{v}</div>
        )),
      )}
    </div>
  );
};
const arr = (sign: '+' | '-', strike: boolean) => {
  const s = (t: string) => (strike ? T`\textcolor{#ef4343}{\cancel{${t}}}` : t);
  const o = sign === '+' ? '+' : '-';
  return T`\begin{array}{ccccccccccccc} (1${o}d)^5 & = & 1 & ${o} & ${s('5d')} & + & 10d^2 & ${o} & ${s('10d^3')} & + & 5d^4 & ${o} & ${s('d^5')} \end{array}`;
};
const SolFifth2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Pascal cx={330} y={110} start={L(0, 0.05)} end={L(2, 0.0)} />
      <Eq x={680} y={190} start={L(0, 0.6)} end={L(2, 0.0)} tex={T`(1+d)^5\ \text{uses the bottom row}`} size={52} color={MUT} />
      <Eq x={60} y={520} start={L(0, 0.6)} end={L(1, 0.65)} tex={arr('+', false)} size={48} />
      <Eq x={60} y={520} start={L(1, 0.65)} end={L(4, 0.0)} tex={arr('+', true)} size={48} />
      <Eq x={60} y={610} start={L(1, 0.2)} end={L(1, 0.65)} tex={arr('-', false)} size={48} />
      <Eq x={60} y={610} start={L(1, 0.65)} end={L(4, 0.0)} tex={arr('-', true)} size={48} />
      <Eq x={100} y={120} start={L(2, 0.25)} end={L(5, 0.0)} tex={T`x^5+y^5 = 2(1 + 10d^2 + 5d^4)`} size={62} />
      <Eq x={100} y={225} start={L(3, 0.1)} end={L(5, 0.0)} tex={T`d^2 = 3,\ \ d^4 = 9`} size={58} />
      <Eq x={100} y={330} start={L(3, 0.5)} end={L(5, 0.0)} tex={T`1 + 10\cdot 3 + 5\cdot 9 = 1 + 30 + 45 = 76`} size={58} />
      <Eq x={100} y={470} start={L(4, 0.1)} end={L(5, 0.0)} tex={T`x^5+y^5 = 2\cdot 76 = 152`} size={62} />
      <Eq x={100} y={570} start={L(4, 0.45)} end={L(5, 0.0)} tex={T`z^5 = 1^5 = 1`} size={62} />
      <Eq x={100} y={680} start={L(4, 0.7)} end={L(5, 0.0)} tex={T`152 + 1 = 153\ \checkmark`} size={72} color={TOT} />
      <Chime start={L(4, 0.92)} volume={0.2} />
      <Card x={160} y={150} w={1600} h={170} start={L(5, 0.05)} color={TOT} width={8} />
      <Label x={210} y={185} start={L(5, 0.1)} size={54} w={1500}>A small whole number fits → find the numbers</Label>
      <Card x={160} y={400} w={1600} h={170} start={L(5, 0.55)} color={GX} width={8} />
      <Label x={210} y={435} start={L(5, 0.6)} size={54} w={1500}>Know sum, pairs, product → the trade rule</Label>
    </>
  );
};

// ---------- traps ----------
const Strike: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Badge x={x} y={y} start={start} bg={RED} size={50}>✗ wrong</Badge>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={40} y={100} w={1130} h={350} start={L(0, 0.02)} color={RED} />
      <Label x={76} y={116} start={L(0, 0.05)} size={50} color={RED} weight={900}>E  243</Label>
      <Eq x={76} y={200} start={L(0, 0.3)} tex={T`(x+y+z)^5 = 3^5 = 243`} size={54} />
      <Eq x={76} y={290} start={L(1, 0.15)} tex={T`\text{squares: } 9 = 9 + 2\cdot 0`} size={50} />
      <Eq x={76} y={365} start={L(1, 0.5)} tex={T`\text{fifth powers: } 243 \ne 153`} size={50} color={RED} />
      <Strike x={865} y={116} start={L(1, 0.9)} />

      <Card x={1210} y={100} w={670} h={350} start={L(2, 0.02)} color={RED} />
      <Label x={1246} y={116} start={L(2, 0.05)} size={50} color={RED} weight={900}>D  171</Label>
      <Eq x={1246} y={200} start={L(2, 0.25)} tex={T`3\cdot 57 = 171`} size={54} />
      <Eq x={1246} y={290} start={L(2, 0.5)} tex={T`\text{missing: } -\,2\cdot 9`} size={50} color={MUT} />
      <Strike x={1575} y={116} start={L(2, 0.9)} />

      <Card x={40} y={490} w={1130} h={350} start={L(3, 0.02)} color={RED} />
      <Label x={76} y={506} start={L(3, 0.05)} size={50} color={RED} weight={900}>A  123</Label>
      <Eq x={76} y={590} start={L(3, 0.25)} tex={T`2(1 + \textcolor{#ef4343}{5}\cdot 3 + 5\cdot 9) + 1`} size={54} />
      <Eq x={76} y={680} start={L(3, 0.5)} tex={T`=\ 2\cdot 61 + 1 = 123`} size={54} />
      <Eq x={76} y={760} start={L(3, 0.65)} tex={T`\text{Pascal says } 10\,d^2,\ \text{not } 5\,d^2`} size={46} color={MUT} />
      <Strike x={865} y={506} start={L(3, 0.9)} />

      <Card x={1210} y={490} w={670} h={350} start={L(4, 0.02)} color={RED} />
      <Label x={1246} y={506} start={L(4, 0.05)} size={50} color={RED} weight={900}>B  141</Label>
      <Eq x={1246} y={590} start={L(4, 0.25)} tex={T`3\cdot 53 - 18 = 141`} size={54} />
      <Eq x={1246} y={680} start={L(4, 0.5)} tex={T`\text{but } x^4+y^4+z^4 = 57`} size={50} color={RED} />
      <Strike x={1575} y={506} start={L(4, 0.9)} />
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s0: number; s1: number; pulse: number }> = ({ s0, s1, pulse }) => (
  <>
    <Card x={160} y={110} w={1000} h={560} start={-20} color={GX} width={8} />
    <Label x={210} y={135} start={-20} size={46} color={MUT}>A new puzzle</Label>
    <Eq x={210} y={210} start={s0} tex={T`x+y+z = 3`} size={68} />
    <Card x={190} y={310} w={900} h={120} start={pulse} end={pulse + 60} color={GZ} fill="rgba(245,159,10,0.12)" width={5} />
    <Eq x={210} y={330} start={s0 + 8} tex={T`x^2+y^2+z^2 = 7`} size={68} />
    <Eq x={210} y={450} start={s1} tex={T`xyz = -1`} size={68} />
    <Eq x={210} y={560} start={s1 + 20} tex={T`x^4+y^4+z^4 = ?`} size={72} color={TOT} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return <VCard s0={L(0, 0.1)} s1={L(1, 0.1)} pulse={L(0, 0.7)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s0={-20} s1={-20} pulse={INF} />
    <Countdown scene={scene} seconds={5} x={1560} y={380} tick={TICK} />
    <Eq x={210} y={730} start={-10} tex={T`xy+yz+zx = ?`} size={64} color={GY} />
  </>
);

const SolVariant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows: TRow[] = [
    { lhs: T`x+y+z`, val: '3', at: 0 },
    { lhs: T`x^2+y^2+z^2`, val: '7', at: 0 },
    { lhs: T`x^3+y^3+z^3`, val: '15', at: L(3, 0.8) },
    { lhs: T`x^4+y^4+z^4`, val: '35', at: L(6, 0.1) },
  ];
  const ty = 320;
  return (
    <>
      <RuleCard x={90} y={150} start={L(2, 0.2)} tex={T`t^3 = 3t^2 - t - 1`} />
      <Totals x={90} y={ty} rows={rows} pulseRow={3} pulseAt={L(6, 0.1)} />
      <Eq x={920} y={160} start={L(0, 0.15)} end={L(3, 0.05)} tex={T`9 = 7 + 2(xy+yz+zx)`} size={56} />
      <Eq x={920} y={260} start={L(0, 0.75)} end={L(3, 0.05)} tex={T`xy+yz+zx = 1`} size={64} color={TOT} />
      <Eq x={920} y={380} start={L(1, 0.2)} end={L(3, 0.05)} tex={T`t^3 - 3t^2 + 1\cdot t - (-1) = 0`} size={52} />
      <Eq x={920} y={480} start={L(1, 0.65)} end={L(3, 0.05)} tex={T`t^3 - 3t^2 + t + 1 = 0`} size={60} />
      <Eq x={920} y={160} start={L(3, 0.15)} tex={T`x^3+y^3+z^3 = 3\cdot 7 - 3 - 3\cdot 1`} size={52} />
      <Eq x={920} y={255} start={L(3, 0.55)} tex={T`=\ 21 - 3 - 3 = 15`} size={62} color={TOT} />
      <Label x={920} y={340} start={L(3, 0.4)} end={L(4, 0.05)} size={40} color={MUT}>3 = x + y + z · then three 1s</Label>
      <Eq x={920} y={360} start={L(4, 0.15)} end={L(5, 0.0)} tex={T`t^4 = 3t^3 - t^2 - t`} size={58} />
      <Eq x={920} y={360} start={L(5, 0.0)} tex={T`x^4+y^4+z^4 = 3\cdot 15 - 7 - 3`} size={52} />
      <Eq x={920} y={460} start={L(5, 0.45)} end={L(6, 0.05)} tex={T`=\ 45 - 7 - 3 = ?`} size={64} />
      <Eq x={920} y={460} start={L(6, 0.1)} tex={T`=\ 45 - 7 - 3 = 35`} size={64} color={TOT} />
      <Chime start={L(6, 0.75)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const chain = [T`t^5`, T`t^4`, T`t^3`, T`t^2`];
  const arrow = (a: number, b: number, y: number, st: number) => {
    const p = ease(f, st, 14);
    return (
      <Stage>
        <path d={`M ${a} ${y} C ${a + 120} ${y}, ${b - 120} ${y}, ${b - 12} ${y}`} stroke={GX} strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <polygon points={`${b},${y} ${b - 22},${y - 13} ${b - 22},${y + 13}`} fill={GX} opacity={p} />
      </Stage>
    );
  };
  return (
    <>
      <Chip x={100} y={130} start={L(0, 0.1)} tex={T`\text{sum}\ \ x+y+z`} color={GX} size={50} />
      <Chip x={100} y={250} start={L(0, 0.3)} tex={T`\text{pairs}\ \ xy+yz+zx`} color={GY} size={50} />
      <Chip x={100} y={370} start={L(0, 0.5)} tex={T`\text{product}\ \ xyz`} color={GZ} size={50} />
      {arrow(760, 900, 270, L(0, 0.6))}
      <Card x={920} y={130} w={940} h={300} start={L(0, 0.65)} color={GX} width={8} />
      <Eq x={970} y={160} start={L(0, 0.7)} tex={T`t^3 - (\text{sum})\,t^2`} size={58} />
      <Eq x={970} y={250} start={L(0, 0.8)} tex={T`+\,(\text{pairs})\,t - (\text{product})`} size={58} />
      <Eq x={970} y={340} start={L(0, 0.9)} tex={T`=\ 0`} size={58} />
      {chain.map((c, i) => <Eq key={i} x={200 + i * 400} y={560} start={L(1, 0.1 + i * 0.15)} tex={c} size={88} />)}
      {[0, 1, 2].map((i) => (
        <div key={i}>
          {arrow(340 + i * 400, 590 + i * 400 - 40, 600, L(1, 0.2 + i * 0.15))}
          <Label x={400 + i * 400} y={650} start={L(1, 0.25 + i * 0.15)} size={44} color={GX} center>trade</Label>
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': SolPairs,
  'sol1-cubic': SolCubic,
  'sol1-trade': SolTrade,
  'sol1-fifth': SolFifth,
  'sol2-find': SolFind,
  'sol2-fifth': SolFifth2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': SolVariant,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three clue cards and the goal box. No answer, no choices, no trade rule.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Squares', 'Make 9.', <span key="t" style={{ color: RED }}>Then?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22, alignItems: 'stretch', width: 640 }}>
      {[T`x+y+z = 3`, T`x^2+y^2+z^2 = 9`, T`xyz = -2`].map((t, i) => (
        <div key={i} style={{ background: '#fff', border: `6px solid ${[GX, GY, GZ][i]}`, borderRadius: 26, padding: '6px 0', textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
          <Tx tex={t} size={66} />
        </div>
      ))}
      <div style={{ background: 'rgba(12,194,129,0.16)', border: `8px solid ${TOT}`, borderRadius: 30, padding: '14px 0', textAlign: 'center' }}>
        <Tx tex={T`x^5+y^5+z^5=?`} size={64} />
      </div>
    </div>
  </ThumbFrame>
);
