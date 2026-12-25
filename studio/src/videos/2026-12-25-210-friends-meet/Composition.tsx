import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Choices, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-210-friends-meet';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const PUR = C.violet; // behind / left team
const GRN = C.primary; // ahead / right team
const RED = C.red;
const NEU = '#8d9ab3';
const INK = C.ink;
const SUM = T`|x-1|+2|x-2|+3|x-3|+\cdots+20|x-20|`;

// ---------- the street ----------
const X = (k: number) => 160 + 84 * (k - 1);
const XV = (k: number) => 285 + 150 * (k - 1);
const GY = 740;
const dotY = (j: number) => 728 - 24 * (j - 1);

const track = (f: number, keys: [number, number][]) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) {
      const [a, va] = keys[i - 1];
      const [b, vb] = keys[i];
      return va + (vb - va) * ease(f, a, Math.max(1, b - a));
    }
  }
  return keys[keys.length - 1][1];
};

const Street: React.FC<{
  n?: number;
  xf?: (k: number) => number;
  col: (k: number, j: number) => string;
  op?: (k: number, j: number) => number;
  house?: (k: number) => number;
  o?: number;
}> = ({ n = 20, xf = X, col, op, house, o = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g opacity={o}>
      <line x1={xf(1) - 60} x2={xf(n) + 60} y1={GY} y2={GY} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
      {range(n).map((i) => {
        const k = i + 1;
        const h = house ? house(k) : 1;
        return (
          <g key={k} opacity={h}>
            {range(k).map((j) => (
              <circle key={j} cx={xf(k)} cy={dotY(j + 1)} r={10} fill={col(k, j + 1)} opacity={op ? op(k, j + 1) : 1} />
            ))}
            <text x={xf(k)} y={GY + 62} fontSize={48} fontWeight={800} textAnchor="middle" fill="#5a6070">{k}</text>
          </g>
        );
      })}
    </g>
  </svg>
);

/** Flag on the ground line at x. `label` on the pennant, `h` pole height. */
const Flag: React.FC<{ x: number; h?: number; label?: string; color?: string; o?: number; d?: 1 | -1 }> = ({ x, h = 170, label, color = INK, o = 1, d = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080" opacity={o}>
    <line x1={x} x2={x} y1={GY} y2={GY - h} stroke={color} strokeWidth={7} strokeLinecap="round" />
    {label ? <rect x={d > 0 ? x : x - 64} y={GY - h} width={64} height={64} rx={6} fill={color} /> : <polygon points={`${x},${GY - h} ${x + 84 * d},${GY - h + 32} ${x},${GY - h + 64}`} fill={color} />}
    {label && <text x={x + 32 * d} y={GY - h + 49} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">{label}</text>}
  </svg>
);

const Box: React.FC<{ x: number; y: number; s: number; e?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, e = 1e7, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (1 - ease(f, e, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', fontWeight: 800, fontSize: 48, lineHeight: 1.25, ...style }}>
      {children}
    </div>
  );
};

/** Text centred on x. */
const Num: React.FC<{ x: number; y: number; s: number; e?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, s, e, color = INK, size = 48, children }) => (
  <Box x={x - 80} y={y - size * 0.62} s={s} e={e} style={{ width: 160, textAlign: 'center', color, fontSize: size, fontWeight: 900 }}>{children}</Box>
);

const Tag: React.FC<{ x: number; y: number; s: number; e?: number; color: string; children: React.ReactNode }> = ({ x, y, s, e, color, children }) => (
  <Box x={x} y={y} s={s} e={e} style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 28px', fontWeight: 900 }}>{children}</Box>
);

const Hl: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 8) * (1 - ease(f, b, 8));
  return <span style={{ display: 'inline-block', background: `rgba(123,97,255,${0.2 * o})`, borderRadius: 14, padding: '0 8px', transform: `scale(${1 + 0.04 * o})` }}>{children}</span>;
};

const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; s: number; color: string; w?: number }> = ({ x1, x2, y, h, s, color, w = 6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  if (p <= 0) return null;
  return <path d={`M${x1},${y} Q${(x1 + x2) / 2},${y - 2 * h} ${x2},${y}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />;
};

const Over: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 260, top: y - 80, width: 520, height: 160, borderRadius: 80, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>
      )}
    </>
  );
};

// ---------- question cards ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; mark?: number; children?: React.ReactNode }> = ({ x, y, w, size, mark = 1e6, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.35 }}>
    <div>What is the <Mark on={mark}>smallest value</Mark> of</div>
    <div style={{ margin: '8px 0' }}>{children ?? <Tex tex={SUM} size={size + 12} />}</div>
  </div>
);
const CHOICES = ['840', '868', '1000', '1050', '1100'];
const ChoiceRow: React.FC<{ x: number; y: number }> = ({ x, y }) => <Choices x={x} y={y} start={(i) => 8 + i * 4} items={CHOICES} />;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mid = at(scene, 0, 0.3);
  const crowd = at(scene, 0, 0.62);
  const p1 = at(scene, 1, 0);
  const pulse = 1 + 0.05 * Math.max(0, Math.sin(((f - p1) / 12) * Math.PI)) * (f > p1 ? 1 : 0);
  return (
    <>
      <Street col={() => NEU} />
      <Flag x={958} h={270} label="?" o={ease(f, mid, 10)} />
      <Num x={958} y={395} s={mid} color={INK} size={48}>mid-street?</Num>
      <Over>
        <g opacity={ease(f, crowd, 12)}>
          <path d={`M${X(11) - 30},262 L${X(11) - 30},215 L${X(20) + 30},215 L${X(20) + 30},238`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Over>
      <Num x={1400} y={165} s={crowd} color={PUR} size={52}>nearer the crowd?</Num>
      <Tag x={120} y={150} s={p1} color={C.amber}><span style={{ display: 'inline-block', transform: `scale(${pulse})` }}>Guess now!</span></Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={110} w={1800} size={56} mark={at(scene, 0, 0.35)}>
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 6, whiteSpace: 'nowrap' }}>
        <Hl a={at(scene, 1, 0.1)} b={at(scene, 1, 0.9)}><Tex tex={T`|x-1|+2|x-2|`} size={68} /></Hl>
        <Tex tex={T`{}+3|x-3|+\cdots+`} size={68} />
        <Hl a={at(scene, 2, 0.5)} b={at(scene, 2, 1)}><Tex tex={T`20|x-20|`} size={68} /></Hl>
      </span>
      <div style={{ marginTop: 6 }}>
        over <Mark on={at(scene, 0, 0.7)}>all real numbers</Mark> <Tex tex="x" size={60} />?
      </div>
    </QCard>
    <ChoiceRow x={160} y={520} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const nl = 1 - ease(f, L1 - 6, 12);
  const NX = (v: number) => 360 + 170 * v;
  const walk = ((f - at(scene, 0, 0.55)) % 60) / 60;
  const wp = f > at(scene, 0, 0.55) ? ease(walk * 60, 0, 50) : 0;
  const flagX = track(f, [[L2, X(4) + 42], [L2 + 40, X(6) + 42], [L2 + 80, X(4) + 42]]);
  const fillStep = 7;
  return (
    <>
      <Box x={120} y={125} s={0}><Tex tex={SUM} size={52} /></Box>
      <Over>
        <g opacity={nl}>
          <line x1={NX(0)} x2={NX(6.5)} y1={400} y2={400} stroke={INK} strokeWidth={6} />
          {range(7).map((v) => <line key={v} x1={NX(v)} x2={NX(v)} y1={386} y2={414} stroke={INK} strokeWidth={5} />)}
          <circle cx={NX(2)} cy={400} r={14} fill={PUR} />
          <circle cx={NX(5.2)} cy={400} r={14} fill={RED} />
          <text x={NX(2)} y={455} fontSize={48} fontWeight={900} textAnchor="middle" fill={PUR}>2</text>
          <text x={NX(5.2)} y={455} fontSize={48} fontWeight={900} textAnchor="middle" fill={RED}>x</text>
          <g opacity={ease(f, at(scene, 0, 0.12), 14)}>
            <line x1={NX(5.2) - 6} x2={NX(2) + 12} y1={340} y2={340} stroke={RED} strokeWidth={7} />
            <polygon points={`${NX(2) + 4},340 ${NX(2) + 30},322 ${NX(2) + 30},358`} fill={RED} />
          </g>
          {f > at(scene, 0, 0.55) && [0, 1].map((i) => <circle key={i} cx={NX(2) + (NX(5.2) - NX(2)) * Math.min(1, wp)} cy={510 + i * 40} r={14} fill={i ? PUR : '#a99bff'} />)}
        </g>
      </Over>
      <Box x={420} y={225} s={at(scene, 0, 0.12)} e={L1 - 6}><Tex tex={T`|x-2|=\text{distance}`} size={56} /></Box>
      <Box x={420} y={585} s={at(scene, 0, 0.5)} e={L1 - 6}><Tex tex={T`2|x-2|`} size={64} /> <span style={{ color: PUR }}>two friends walk</span></Box>
      <Street col={() => NEU} house={(k) => ease(f, L1 + 4 + k * fillStep, 8)} />
      <Flag x={flagX} h={150} label="x" o={ease(f, L2, 10)} />
      <Tag x={120} y={213} s={L2} color={PUR}>x: anywhere</Tag>
      <Tag x={120} y={301} s={at(scene, 2, 0.5)} color={C.amber}>smallest total walk</Tag>
    </>
  );
};

const QPause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1260} size={48}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={SUM} size={48} /></span><div style={{ marginTop: 8 }}>over all real numbers <Tex tex="x" size={52} />?</div></QCard>
    <ChoiceRow x={60} y={560} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: step ----------
const Step1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i, 0));
  const hide = ease(f, L1, 10) * (1 - ease(f, L2, 12));
  const flagX = track(f, [[L2, X(1)], [at(scene, 2, 0.55), X(1)], [at(scene, 2, 0.9), X(2)], [L5, X(2)], [L5 + 20, X(4) + 42]]);
  const cut = f >= L5 ? 4 : f >= L3 ? 1 : 0;
  const col = (k: number) => (cut === 0 ? NEU : k <= cut ? PUR : GRN);
  const arcK = (k: number) => at(scene, 1, 0.05 + 0.065 * k);
  return (
    <>
      <Street col={col} o={1 - hide} />
      <Box x={120} y={110} s={0} e={L2}><Tex tex={T`1+2+3+\cdots+20`} size={64} /></Box>
      <Over>
        <g opacity={hide}>
        {range(10).map((i) => <Arc key={i} x1={X(i + 1)} x2={X(20 - i)} y={430} h={0.075 * (X(20 - i) - X(i + 1))} s={arcK(i + 1)} color={i % 2 ? GRN : PUR} />)}
        </g>
        {range(20).map((i) => <text key={i} x={X(i + 1)} y={480} fontSize={48} fontWeight={800} textAnchor="middle" fill={INK} opacity={ease(f, L1, 8) * (1 - ease(f, L2, 8))}>{i + 1}</text>)}
      </Over>
      <Box x={420} y={560} s={at(scene, 1, 0.75)} e={L2}><Tex tex={T`10\times21=210\ \text{friends}`} size={72} /></Box>
      <Flag x={flagX} h={150} o={ease(f, L2, 10)} />
      <Box x={120} y={150} s={L3} e={L5} style={{ color: PUR }}>1 friend: +1 each</Box>
      <Box x={120} y={215} s={at(scene, 3, 0.45)} e={L5} style={{ color: GRN }}>209 friends: −1 each</Box>
      <Box x={120} y={300} s={L4} e={L5} style={{ color: INK }}><Tex tex={T`1-209=-208`} size={72} /> <span style={{ color: GRN }}>↓</span></Box>
      <Box x={120} y={150} s={L5 + 8} style={{ color: PUR }}>behind: walk more</Box>
      <Box x={1180} y={150} s={L5 + 18} style={{ color: GRN }}>ahead: walk less</Box>
    </>
  );
};

// ---------- solution 1: balance ----------
const COUNTS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66, 78, 91];
const Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L4, L5, L6] = [1, 4, 5, 6].map((i) => at(scene, i, 0));
  const land = (k: number) => (k <= 7 ? at(scene, 2, 0.04 + (k - 1) * 0.135) : at(scene, 3, 0.08 + (k - 8) * 0.15));
  const keys: [number, number][] = [[at(scene, 2, 0), X(1)]];
  COUNTS.forEach((_, i) => keys.push([land(i + 1) - 10, i ? X(i) + 42 : X(1)], [land(i + 1), X(i + 1) + 42]));
  keys.push([at(scene, 4, 0.45), X(13) + 42], [at(scene, 4, 0.7), X(14) + 42]);
  keys.push([at(scene, 5, 0.15), X(14) + 42], [at(scene, 5, 0.4), X(15)], [at(scene, 5, 0.6), X(15)], [at(scene, 5, 0.8), X(16)], [L6, X(16)], [L6 + 30, X(14)]);
  const flagX = track(f, keys);
  const counted = (k: number) => (k <= 13 ? f >= land(k) : k === 14 && f >= at(scene, 4, 0.55));
  const lastDone = f >= L4;
  const past15 = f >= at(scene, 5, 0.62) && f < L6;
  const col = (k: number) => (counted(k) || (k === 15 && past15) ? PUR : lastDone ? GRN : NEU);
  const band = ease(f, L5 + 4, 14) * (1 - ease(f, L6, 10));
  return (
    <>
      <Street col={col} />
      <Over>
        <rect x={X(14)} y={412} width={X(15) - X(14)} height={328} fill={C.amber} opacity={0.3 * band} rx={10} />
        {/* balance scale */}
        <g opacity={ease(f, L1, 12) * (1 - ease(f, L5, 10))}>
          <polygon points="340,300 310,330 370,330" fill={INK} />
          <line x1={340} y1={300} x2={340} y2={215} stroke={INK} strokeWidth={6} />
          <line x1={170} y1={215} x2={510} y2={215} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M120,262 A50,34 0 0 0 220,262 Z" fill={PUR} />
          <path d="M460,262 A50,34 0 0 0 560,262 Z" fill={GRN} />
          <line x1={170} y1={215} x2={140} y2={262} stroke={INK} strokeWidth={4} />
          <line x1={170} y1={215} x2={200} y2={262} stroke={INK} strokeWidth={4} />
          <line x1={510} y1={215} x2={480} y2={262} stroke={INK} strokeWidth={4} />
          <line x1={510} y1={215} x2={540} y2={262} stroke={INK} strokeWidth={4} />
        </g>
      </Over>
      <Box x={120} y={114} s={0} e={L5}><span style={{ color: PUR }}>behind</span> &lt; <span style={{ color: GRN }}>ahead</span> → step right</Box>
      <Box x={620} y={190} s={at(scene, 1, 0.35)} e={L5}><Tex tex={T`210\div2=105`} size={64} /></Box>
      {COUNTS.map((c, i) => <Num key={i} x={X(i + 1)} y={380} s={land(i + 1) + 4} color={PUR}>{c}</Num>)}
      <Num x={X(14)} y={380} s={at(scene, 4, 0.55)} color={PUR}>105</Num>
      <Box x={1150} y={140} s={at(scene, 4, 0.6)} e={L5} style={{ color: INK }}>105 behind, 105 ahead</Box>
      <Box x={880} y={130} s={L5 + 6} e={L6} style={{ color: C.amber }}><Tex tex={T`\text{flat: }+105-105=0`} size={56} /></Box>
      <Box x={880} y={200} s={at(scene, 5, 0.62)} e={L6} style={{ color: RED }}><Tex tex={T`120\ \text{behind},\ 90\ \text{ahead}:+30`} size={52} /></Box>
      <Flag x={flagX} h={150} />
      <Box x={1150} y={140} s={L6 + 14} style={{ color: GRN }}>flag stops at house 14</Box>
    </>
  );
};

// ---------- solution 1: total ----------
const LEFT = [13, 24, 33, 40, 45, 48, 49, 48, 45, 40, 33, 24, 13];
const RIGHT = [15, 32, 51, 72, 95, 120];
const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i, 0));
  const dim = ease(f, L4, 14);
  return (
    <>
      <Street col={(k) => (k <= 14 ? PUR : GRN)} o={1 - 0.8 * dim} />
      <div style={{ opacity: 1 - dim }}>
        <Box x={120} y={126} s={0} style={{ background: C.card, borderRadius: 20, padding: '4px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>friends × distance</Box>
        {LEFT.map((v, i) => <Num key={i} x={X(i + 1)} y={360} s={at(scene, 1, 0.04 + i * 0.065)} color={PUR}>{v}</Num>)}
        <Num x={X(14)} y={360} s={at(scene, 1, 0.9)} color={INK}>0</Num>
        <Box x={120} y={235} s={L2} style={{ color: PUR }}><Tex tex={T`13+24+\cdots+13=455`} size={56} /></Box>
        {RIGHT.map((v, i) => <Num key={i} x={X(15 + i)} y={215} s={at(scene, 3, 0.03 + i * 0.1)} color={GRN}>{v}</Num>)}
        <Box x={1130} y={105} s={at(scene, 3, 0.7)} style={{ color: GRN }}><Tex tex={T`15+\cdots+120=385`} size={56} /></Box>
      </div>
      <Flag x={X(14)} h={150} />
      <Box x={400} y={200} s={L4} style={{ color: INK }}><Tex tex={T`455+385`} size={96} /><span style={{ opacity: ease(f, at(scene, 4, 0.45), 8) }}><Tex tex={T`{}=840`} size={96} /></span></Box>
      <Badge x={960} y={450} start={at(scene, 4, 0.88)}>A  840</Badge>
    </>
  );
};

// ---------- solution 2: pair ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i, 0));
  const cut = ease(f, at(scene, 0, 0.5), 14);
  const lift = ease(f, L2 + 20, 24) * (1 - ease(f, L4, 10));
  const col = (k: number) => (f < at(scene, 0, 0.5) ? NEU : k <= 14 ? PUR : GRN);
  const op = (k: number, j: number) => (lift > 0.1 && ((k === 3 && j === 3) || (k === 17 && j === 17)) ? 0.25 : 1);
  const s3 = L3;
  const flagX = track(f, [[s3, X(8)], [s3 + 50, X(14)], [s3 + 100, X(6)], [s3 + 140, X(11)], [s3 + 170, X(11)], [s3 + 205, X(18)], [L4, X(18)], [L4 + 25, X(14)]]);
  const inside = f < s3 + 190;
  const fl = Math.max(X(3), Math.min(X(18), flagX));
  const barO = ease(f, s3, 10) * (1 - ease(f, L4, 10));
  const grn2 = f >= s3 + 200;
  const px = (k: number) => X(k);
  return (
    <>
      <Street col={col} op={op} />
      <Over>
        <line x1={1294} x2={1294} y1={215} y2={745} stroke={INK} strokeWidth={6} strokeDasharray="14 12" opacity={cut} />
        {/* lifted pair */}
        <g opacity={lift}>
          <circle cx={px(3)} cy={dotY(3) + (200 - dotY(3)) * lift} r={12} fill={PUR} />
          <circle cx={px(17)} cy={dotY(17) + (200 - dotY(17)) * lift} r={12} fill={GRN} />
          {lift > 0.95 && <path d={`M${px(3)},200 Q${(px(3) + px(17)) / 2},100 ${px(17)},200`} stroke={INK} strokeWidth={5} fill="none" strokeDasharray="2 10" strokeLinecap="round" />}
        </g>
        {/* walk bars */}
        <g opacity={barO}>
          <line x1={px(3)} x2={fl} y1={250} y2={250} stroke={PUR} strokeWidth={16} strokeLinecap="round" />
          <line x1={px(17)} x2={fl} y1={282} y2={282} stroke={GRN} strokeWidth={16} strokeLinecap="round" />
          <line x1={fl} x2={fl} y1={250} y2={GY - 150} stroke={INK} strokeWidth={3} strokeDasharray="6 8" />
        </g>
        {/* arcs, all cover the flag at 14 */}
        <line x1={X(14)} x2={X(14)} y1={250} y2={GY} stroke={INK} strokeWidth={3} strokeDasharray="6 8" opacity={ease(f, L4 + 4, 10)} />
        {[[1, 20, 140], [3, 17, 100], [8, 15, 70], [14, 16, 40]].map(([a, b, h], i) => (
          <g key={i}>
            <Arc x1={X(a)} x2={X(b)} y={250} h={h} s={at(scene, 4, 0.06 + i * 0.17)} color={i === 3 ? RED : INK} />
            <circle cx={X(a)} cy={250} r={11} fill={a <= 14 ? PUR : GRN} opacity={ease(f, at(scene, 4, 0.06 + i * 0.17), 8)} />
            <circle cx={X(b)} cy={250} r={11} fill={GRN} opacity={ease(f, at(scene, 4, 0.06 + i * 0.17), 8)} />
          </g>
        ))}
      </Over>
      <Flag x={flagX} h={150} o={ease(f, s3, 8)} />
      <Box x={120} y={130} s={L1 + 10} e={L2} style={{ color: PUR }}>houses 1–14: 105</Box>
      <Box x={1330} y={130} s={at(scene, 1, 0.45)} e={L2} style={{ color: GRN }}>houses 15–20: 105</Box>
      <Box x={120} y={320} s={s3 + 10} e={L4} style={{ color: INK }}><Tex tex={T`\text{gap}=17-3=14`} size={56} /></Box>
      {!inside && <Box x={120} y={390} s={s3 + 205} e={L4} style={{ color: RED }}><Tex tex={T`15+1=16>14`} size={56} /></Box>}
      {grn2 && null}
      <Box x={120} y={330} s={at(scene, 4, 0.78)} style={{ color: RED }}><Tex tex={T`14\to16:\ 0+2=2`} size={56} /> <span style={{ fontSize: 44 }}>still the gap</span></Box>
    </>
  );
};

// ---------- solution 2: gaps ----------
const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i, 0));
  const panel = 1 - ease(f, L5 - 8, 14);
  const street = ease(f, L5, 14);
  const flagX = track(f, [[L5 + 40, X(14)]]);
  return (
    <>
      <Street col={(k) => (k <= 14 ? PUR : GRN)} o={street} />
      <div style={{ opacity: panel }}>
        <Box x={160} y={125} s={0}><Tex tex={T`\text{total}=(\text{right houses})-(\text{left houses})`} size={52} /></Box>
        <Box x={160} y={212} s={at(scene, 0, 0.5)}><span style={{ background: C.amber, color: '#fff', borderRadius: 999, padding: '2px 26px' }}>105 pairs: every friend used once</span></Box>
        <Box x={160} y={292} s={L1 + 20} e={L2} style={{ color: GRN }}><Tex tex={T`15\times15=15^2`} size={56} /></Box>
        <Box x={160} y={292} s={L2 + 8}><Tex tex={T`15^2+16^2+17^2+18^2+19^2+20^2`} size={56} /></Box>
        <Box x={160} y={365} s={at(scene, 2, 0.35)} e={L3}><Tex tex={T`225+256+289+324+361+400`} size={56} /></Box>
        <Box x={1205} y={track(f, [[L3, 360], [L3 + 16, 287]])} s={at(scene, 2, 0.75)} style={{ color: GRN }}><Tex tex={T`=1855`} size={64} /></Box>
        <Box x={160} y={390} s={L3 + 10} style={{ color: PUR }}><Tex tex={T`1^2+2^2+\cdots+14^2=\dfrac{14\cdot15\cdot29}{6}`} size={56} /></Box>
        <Box x={160} y={550} s={at(scene, 3, 0.45)} style={{ background: C.card, borderRadius: 18, padding: '8px 22px 14px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}><Tex tex={T`1^2+\cdots+n^2=\dfrac{n(n+1)(2n+1)}{6}`} size={50} /></Box>
        <Box x={1180} y={427} s={at(scene, 3, 0.75)} e={L4} style={{ color: C.amber }}><Tex tex={T`29=2\cdot14+1`} size={52} /></Box>
        <Box x={1205} y={418} s={L4 + 10} style={{ color: PUR }}><Tex tex={T`=1015`} size={64} /></Box>
        <Box x={160} y={720} s={at(scene, 4, 0.5)}><Tex tex={T`1855-1015=840`} size={72} /></Box>
        {/* column of house 15 */}
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: (1 - ease(f, L2, 10)) * ease(f, L1, 10) }} width={1920} height={1080}>
          {range(15).map((j) => <circle key={j} cx={1250} cy={730 - j * 38} r={13} fill={GRN} opacity={ease(f, L1 + 6 + j * 2, 6)} />)}
          <path d="M1290,730 L1310,730 L1310,192 L1290,192" stroke={INK} strokeWidth={6} fill="none" />
        </svg>
        <Box x={1340} y={420} s={L1 + 30} e={L2} style={{ color: GRN, fontSize: 52 }}>each adds 15</Box>
      </div>
      <Box x={1000} y={210} s={L5 + 10} e={L6}><Tex tex={T`\text{middle of the street: }10.5`} size={52} /></Box>
      <Flag x={958} h={270} label="?" o={ease(f, L5, 8) * (1 - ease(f, L5 + 30, 14))} />
      <Flag x={flagX} h={170} o={ease(f, L5 + 40, 10)} />
      <Box x={120} y={130} s={L6} style={{ background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 20px rgba(30,40,80,0.1)', fontSize: 52 }}><span style={{ color: PUR }}>two equal teams</span> → pair them, add the gaps</Box>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i, 0));
  const fl = (x: number, h: number, label: string, s: number, d: 1 | -1 = 1) => <Flag x={x} h={h} label={label} color={RED} o={ease(f, s, 10)} d={d} />;
  const mk = ease(f, L1 + 10, 12) * (1 - ease(f, L2, 10));
  return (
    <>
      <Street col={() => NEU} />
      <Over>
        <g opacity={mk}>
          {[10, 11].map((k) => <circle key={k} cx={X(k)} cy={GY + 44} r={40} fill="none" stroke={RED} strokeWidth={6} />)}
          <circle cx={X(14)} cy={dotY(14)} r={18} fill="none" stroke={C.amber} strokeWidth={6} />
          <circle cx={X(15)} cy={dotY(1)} r={18} fill="none" stroke={C.amber} strokeWidth={6} />
        </g>
      </Over>
      {fl(958, 450, 'D', 0)}
      {fl(X(11), 360, 'C', L2)}
      {fl(X(10), 360, 'E', at(scene, 2, 0.5), -1)}
      {fl(X(13), 330, 'B', L4)}
      <Box x={120} y={130} s={6} style={{ color: RED }}>D  1050</Box>
      <Box x={120} y={185} s={L2} style={{ color: RED }}>C  1000</Box>
      <Box x={120} y={240} s={at(scene, 2, 0.5)} style={{ color: RED }}>E  1100</Box>
      <Box x={120} y={295} s={L4} style={{ color: RED }}>B  868</Box>
      <Box x={120} y={350} s={L1 + 10} e={L2} style={{ color: RED }}>middle houses: 10 and 11</Box>
      <Box x={120} y={405} s={at(scene, 1, 0.5)} e={L2} style={{ color: C.amber }}>middle friends: 105th, 106th</Box>
      <Box x={120} y={300} s={L3 + 6} e={L4} style={{ color: INK }}>leaving 11: <span style={{ color: PUR }}>66 behind</span>, <span style={{ color: GRN }}>144 ahead</span> →</Box>
      <Box x={120} y={350} s={L5 + 6} style={{ color: INK }}><span style={{ color: PUR }}>91 behind</span>, <span style={{ color: GRN }}>119 ahead</span></Box>
      <Box x={120} y={410} s={at(scene, 5, 0.45)} style={{ color: INK }}><Tex tex={T`119-91=28`} size={52} /></Box>
      <Box x={120} y={475} s={at(scene, 5, 0.7)} style={{ color: INK }}><Tex tex={T`868-28=840`} size={52} /></Box>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ y: number }> = ({ y }) => (
  <div style={{ position: 'absolute', left: 120, top: y, background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700 }}>
    <Tex tex={T`|x-1|+2|x-2|+3|x-3|+\cdots+10|x-10|`} size={64} />
    <div>smallest value?</div>
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const cx = 600 + 190 * Math.sin((f - L1) / 14) ** 2 + 60 * Math.sin((f - L1) / 31);
  return (
    <>
      <Street n={10} xf={XV} col={() => NEU} />
      <VQ y={100} />
      <Over>
        <line x1={cx} x2={cx} y1={400} y2={745} stroke={INK} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, L1, 12)} />
      </Over>
      <Tag x={cx - 70} y={330} s={L1} color={C.amber}>half?</Tag>
    </>
  );
};
const QPause2: SceneComponent = ({ scene }) => (
  <>
    <VQ y={110} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i, 0));
  const flagX = track(f, [[L1 - 10, XV(6)], [at(scene, 1, 0.7), XV(6)], [at(scene, 1, 0.9), XV(7)]]);
  const cut = f >= L3 ? 6 : f >= L1 ? 6 : 0;
  const col = (k: number) => (f < L3 ? NEU : k <= 6 ? PUR : k === 7 ? NEU : GRN);
  const L = [6, 10, 12, 12, 10, 6];
  const Rr = [8, 18, 30];
  void cut;
  return (
    <>
      <Street n={10} xf={XV} col={col} />
      <Box x={120} y={100} s={0} e={L1}><Tex tex={T`1+2+\cdots+10=55`} size={64} /> <span style={{ color: RED }}>odd</span></Box>
      <Box x={120} y={110} s={L1 + 8} e={L2}><span style={{ color: PUR }}>leaving 6: 21 behind</span>, <span style={{ color: GRN }}>34 ahead</span></Box>
      <Box x={120} y={180} s={at(scene, 1, 0.55)} e={L2}><Tex tex={T`21-34=-13`} size={60} /> → step right</Box>
      <Box x={120} y={110} s={L2 + 8} e={L3}><span style={{ color: PUR }}>leaving 7: 28 behind</span>, <span style={{ color: GRN }}>27 ahead</span></Box>
      <Box x={120} y={180} s={at(scene, 2, 0.55)} e={L3}><Tex tex={T`28-27=+1`} size={60} /> → stop on 7</Box>
      <Flag x={flagX} h={150} o={ease(f, L1 - 10, 10)} />
      {L.map((v, i) => <Num key={i} x={XV(i + 1)} y={445} s={at(scene, 3, 0.05 + i * 0.13)} color={PUR}>{v}</Num>)}
      <Box x={285} y={310} s={at(scene, 3, 0.85)} style={{ color: PUR }}><Tex tex={T`=56`} size={64} /></Box>
      {Rr.map((v, i) => <Num key={i} x={XV(8 + i)} y={445} s={at(scene, 4, 0.1 + i * 0.22)} color={GRN}>{v}</Num>)}
      <Box x={1300} y={310} s={at(scene, 4, 0.8)} style={{ color: GRN }}><Tex tex={T`=56`} size={64} /></Box>
      <Box x={560} y={105} s={L5} style={{ fontSize: 96 }}><Tex tex={T`56+56`} size={96} /><span style={{ opacity: ease(f, at(scene, 5, 0.55), 8) }}><Tex tex={T`{}=112`} size={96} /></span></Box>
      <Sequence from={at(scene, 5, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const fill = ease(f, at(scene, 1, 0.1), 50);
  return (
    <>
      <Street col={(k) => (f >= L1 + 40 && k <= 14 ? PUR : f >= L1 ? GRN : NEU)} />
      <Box x={120} y={130} s={at(scene, 0, 0.3)} e={L1}><span style={{ color: PUR }}>count friends</span>, not houses</Box>
      <Over>
        <g opacity={ease(f, L1, 12)}>
          <rect x={160} y={130} width={1200} height={44} rx={22} fill={C.line} />
          <rect x={160} y={130} width={600 * fill} height={44} rx={22} fill={PUR} />
          <line x1={760} x2={760} y1={110} y2={196} stroke={INK} strokeWidth={6} />
        </g>
      </Over>
      <Box x={790} y={185} s={at(scene, 1, 0.55)} style={{ color: INK }}>stop at half</Box>
      <Flag x={X(14)} h={170} o={ease(f, at(scene, 1, 0.7), 14)} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: QPause,
  'sol1-step': Step1,
  'sol1-balance': Balance,
  'sol1-total': Total,
  'sol2-pairs': Pairs,
  'sol2-gaps': Gaps,
  traps: Traps,
  variant: Variant,
  try2: QPause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the staircase of friends and a "?" flag mid-street. No numbers, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Go', <span key="u" style={{ color: RED }}>Halfway?</span>]}>
    <svg width={660} height={560} viewBox="0 0 660 560">
      <line x1={10} x2={650} y1={500} y2={500} stroke={C.line} strokeWidth={10} strokeLinecap="round" />
      {range(8).map((i) =>
        range(i + 1).map((j) => <circle key={`${i}-${j}`} cx={50 + i * 80} cy={474 - j * 52} r={24} fill={C.blue} />),
      )}
      <line x1={330} x2={330} y1={500} y2={150} stroke={INK} strokeWidth={12} strokeLinecap="round" />
      <polygon points="330,150 450,190 330,230" fill={INK} />
      <text x={358} y={206} fontSize={56} fontWeight={900} fill="#fff">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
