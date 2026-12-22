import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check } from '../../lib/ui';

export const SLUG = '2026-12-22-shrinking-multiplier-100th';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const MUT = C.muted;
const cl = (hex: string, s: string) => T`{\textcolor{${hex}}{${s}}}`;

// ---------- building blocks ----------
const Ov: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
const fade = (f: number, start: number, end: number) => ease(f, start, 8) * (1 - ease(f, end - 7, 7));

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: fade(f, from, to) }}>{children}</div>;
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: fade(f, start, end) }}>{children}</div>
  );
};

type Stages = [number, string][];
/** One equation. `stages` swap the TeX in place (same spot, no fade) at the given frames. */
const E: React.FC<{ x: number; y: number; start?: number; end?: number; tex?: string; stages?: Stages; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, stages, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  const s0 = start ?? (stages ? stages[0][0] : 0);
  if (f < s0 || f >= end) return null;
  let cur = tex ?? '';
  if (stages) for (const [st, t] of stages) if (f >= st) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, s0, 12)) * 16}px)`, opacity: fade(f, s0, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, soft = false, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: fade(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string; width?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff', width = 6, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `${width}px solid ${color}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: fade(f, start, end) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number; volume?: number }> = ({ start, volume = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number; r?: number; color?: string }> = ({ x, y, value, start, r = 110, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: r * 0.8, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>{value}</div>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; w?: number }> = ({ x1, y1, x2, y2, start, end = INF, color = MUT, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hx = (a: number) => ex - 22 * Math.cos(ang + a), hy = (a: number) => ey - 22 * Math.sin(ang + a);
  return (
    <Ov>
      <g opacity={fade(f, start, end)} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
        <line x1={x1} y1={y1} x2={ex} y2={ey} />
        {p > 0.9 && <polyline points={`${hx(0.5)},${hy(0.5)} ${ex},${ey} ${hx(-0.5)},${hy(-0.5)}`} />}
      </g>
    </Ov>
  );
};

// ---------- maths strings ----------
const cp = (s: string) => cl(VIO, s);
const ca = (s: string) => cl(AMB, s);
const cr = (s: string) => cl(RED, s);
const cg = (s: string) => cl(OK, s);
const RULE = T`a_{n+1}=\dfrac{n+2}{n}\,a_n+1`;
const CH = ['14751', '14852', '15048', '15050', '15352'];

const NumCard: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; tex: string; size?: number; color?: string; dashed?: boolean; glow?: number }> = ({
  x, y, w = 200, h = 130, start, end = INF, tex, size = 80, color = MUT, dashed = false, glow = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = ease(f, glow, 14);
  const col = g > 0.5 ? OK : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', transform: `scale(${pop(f, start)})`, opacity: fade(f, start, end), background: g > 0.5 ? '#f2fff7' : '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} color={g > 0.5 ? OK : C.ink} />
    </div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; show: (i: number) => number; size?: number; hot?: number }> = ({ x, y, show, size = 54, hot = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, show(i), 10), display: 'flex', alignItems: 'center', background: i === hot ? '#f2fff7' : C.card, border: i === hot ? `5px solid ${OK}` : '5px solid transparent', borderRadius: 18, padding: '8px 24px', fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
          <span style={{ color: MUT, fontSize: size * 0.75, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const RuleCard: React.FC<{ x?: number; y?: number; start?: number; end?: number; size?: number }> = ({ x = 60, y = 112, start = 0, end = INF, size = 40 }) => (
  <>
    <Box x={x} y={y} w={size * 12.5} h={size * 3} start={start} end={end} color={VIO} width={4} />
    <E x={x + 24} y={y + 12} tex={RULE} start={start} end={end} size={size} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = (i: number, t = 0) => at(scene, i, t);
  const xs = [90, 440, 790, 1140, 1490];
  const chips = ['×3 +1', '×2 +1', '×5/3 +1', '×3/2 +1'];
  const sizes = [64, 54, 46, 38];
  return (
    <>
      {xs.map((x, i) => (
        <NumCard key={i} x={x} y={190} w={i === 0 ? 150 : 150} h={130} start={i === 0 ? 2 : S(0, 0.1 + i * 0.2)} tex={i === 0 ? '2' : '?'} color={i === 0 ? GRN : MUT} dashed={i > 0} />
      ))}
      {chips.map((c, i) => (
        <React.Fragment key={i}>
          <Arrow x1={xs[i] + 156} y1={255} x2={xs[i + 1] - 6} y2={255} start={S(0, 0.05 + i * 0.2)} />
          <Chip x={(xs[i] + 150 + xs[i + 1]) / 2} y={140 - (0)} start={S(0, 0.08 + i * 0.2)} color={VIO} soft size={sizes[i]} center>{c}</Chip>
        </React.Fragment>
      ))}
      <Label x={960} y={365} start={S(0, 0.75)} size={44} color={MUT} center>a shrinking multiplier, then add one</Label>
      {f >= S(1, 0.05) && (
        <Ov>
          <line x1={150} y1={540} x2={150 + 1620 * ease(f, S(1, 0.05), 16)} y2={540} stroke={RED} strokeWidth={8} strokeDasharray="22 16" strokeLinecap="round" />
        </Ov>
      )}
      <Chip x={960} y={470} start={S(1, 0.12)} color={RED} soft size={52} center>10000 ?</Chip>
      <Label x={1540} y={470} start={S(1, 0.35)} size={44} color={MUT} center>over or under?</Label>
      <Box x={560} y={590} w={800} h={190} start={S(1, 0.2)} color={VIO} width={8} />
      <E x={960} y={625} tex={T`a_{100}=\,?`} start={S(1, 0.25)} size={96} center color={VIO} />
    </>
  );
};

// ---------- question ----------
const QCard: React.FC<{ hl1?: number; hl2?: number; hl3?: number; term?: number; choices?: (i: number) => number; hot?: number }> = ({ hl1 = INF, hl2 = INF, hl3 = INF, term = INF, choices, hot }) => {
  const f = useCurrentFrame();
  const hi = (st: number, color: string) => ({ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${ease(f, st, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 10, padding: '2px 10px' } as React.CSSProperties);
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 110, width: 1800, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 12) }} />
      <div style={{ position: 'absolute', left: 110, top: 140, display: 'flex', flexDirection: 'column', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, 4, 12) }}>
        <div style={{ ...hi(hl1, C.violetSoft), alignSelf: 'flex-start' }}><Tex tex={T`a_1=2`} size={64} /></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 50 }}>
          <div style={hi(hl2, 'rgba(245,159,10,0.2)')}><Tex tex={T`a_{n+1}=\dfrac{n+2}{n}\,a_n+1`} size={64} /></div>
          <Tex tex={T`\text{for every }n\ge1`} size={52} color={MUT} />
        </div>
        <div style={{ ...hi(hl3, C.violetSoft), alignSelf: 'flex-start' }}><Tex tex={T`\text{What is }a_{100}\,?`} size={64} /></div>
      </div>
      <Label x={110} y={432} start={term} size={48} color={MUT}>{'aₙ'} = "term n", {'a₁'} = term 1, {'a₁₀₀'} = term 100</Label>
      {choices && <ChoiceRow x={90} y={650} show={choices} size={56} hot={hot} />}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <QCard hl1={S(0, 0.5)} hl2={S(1, 0.3)} hl3={S(2, 0.2)} term={S(1, 0.55)} choices={(i) => S(i < 2 ? 3 : 4, i === 0 ? 0.35 : i === 1 ? 0.7 : i === 2 ? 0.02 : i === 3 ? 0.4 : 0.75)} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fr = (n: number, d: number, v: string, st: number, color = VIO) => (
    <Box x={80 + (n - 1) * 590} y={440} w={540} h={170} start={st} color={color} width={5}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={v} size={56} />
      </div>
    </Box>
  );
  return (
    <>
      <RuleCard start={0} />
      <NumCard x={110} y={260} w={170} start={S(0, 0.15)} tex={T`a_n`} color={GRN} size={64} />
      <Arrow x1={290} y1={325} x2={430} y2={325} start={S(0, 0.3)} />
      <Chip x={540} y={290} start={S(0, 0.35)} color={VIO} size={50} center>× fraction</Chip>
      <Arrow x1={660} y1={325} x2={780} y2={325} start={S(0, 0.5)} />
      <Chip x={870} y={290} start={S(0, 0.55)} color={AMB} size={50} center>+ 1</Chip>
      <Arrow x1={960} y1={325} x2={1080} y2={325} start={S(0, 0.7)} />
      <NumCard x={1090} y={260} w={230} start={S(0, 0.75)} tex={T`a_{n+1}`} color={GRN} size={64} />
            {fr(1, 1, T`n=1:\ \dfrac{3}{1}=3`, S(1, 0.08))}
      {fr(2, 2, T`n=2:\ \dfrac{4}{2}=2`, S(1, 0.33))}
      {fr(3, 3, T`n=3:\ \dfrac{5}{3}`, S(1, 0.5))}
      <Box x={560} y={670} w={800} h={130} start={S(1, 0.78)} color={RED} width={6} />
      <E x={960} y={690} tex={T`\text{goal: }\ a_{100}`} start={S(1, 0.78)} size={64} center color={RED} />
      {f < 0 && null}
    </>
  );
};

// ---------- pause ----------
const Pause: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; children: React.ReactNode }> = ({ scene, children }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 110, width: 1300, height: 740, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
    {children}
    <Countdown scene={scene} seconds={5} x={1630} y={480} tick={TICK} />
  </>
);

const Pause1: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={100} y={140} tex={T`a_1=2`} start={-30} size={60} />
    <E x={100} y={230} tex={T`a_{n+1}=\dfrac{n+2}{n}\,a_n+1`} start={-30} size={60} />
    <E x={100} y={360} tex={T`a_{100}=\,?`} start={-30} size={64} color={VIO} />
    <div style={{ position: 'absolute', left: 90, top: 520, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', gap: 18 }}>{[0, 1, 2].map((i) => <ChipC key={i} i={i} />)}</div>
      <div style={{ display: 'flex', gap: 18 }}>{[3, 4].map((i) => <ChipC key={i} i={i} />)}</div>
    </div>
  </Pause>
);
const ChipC: React.FC<{ i: number }> = ({ i }) => (
  <div style={{ background: C.card, borderRadius: 18, padding: '6px 22px', fontWeight: 900, fontSize: 50, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
    <span style={{ color: MUT, fontSize: 38, marginRight: 10 }}>{'ABCDE'[i]}</span>{CH[i]}
  </div>
);

// ---------- solution 1: terms ----------
const CX = [220, 520, 820, 1120, 1420];
const Sol1Terms: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const vals = ['2', '7', '15', '26', '40'];
  const fracs = [T`\dfrac{3}{1}`, T`\dfrac{4}{2}`, T`\dfrac{5}{3}`, T`\dfrac{6}{4}`];
  const work: [string, string?, string?][] = [
    [T`\dfrac{3}{1}\times2+1=6+1=7`],
    [T`\dfrac{4}{2}\times7+1=2\times7+1=15`],
    [T`\dfrac{5}{3}\times15=25`, T`15\div3=5,\ \ 5\times5=25`, T`25+1=26`],
    [T`\dfrac{6}{4}\times26=39`, T`26\div2=13,\ \ 13\times3=39`, T`39+1=40`],
  ];
  const out = S(5, 0.05);
  return (
    <>
      <RuleCard start={0} />
      {vals.map((v, i) => (
        <NumCard key={i} x={CX[i]} y={390} start={i === 0 ? S(0, 0.3) : S(i, 0.78)} tex={v} color={GRN} glow={S(5, 0.1)} />
      ))}
      {fracs.map((fr, i) => (
        <React.Fragment key={i}>
          <Arrow x1={CX[i] + 205} y1={455} x2={CX[i + 1] - 6} y2={455} start={S(i + 1, 0.05)} />
          <E x={CX[i] + 252} y={262} tex={fr} start={S(i + 1, 0.08)} size={48} color={VIO} center />
        </React.Fragment>
      ))}
      {work.map((w, i) => {
        const a = S(i + 1, 0.2), b = i + 2 <= 5 ? S(i + 2, 0) - 2 : out;
        return (
          <Win key={i} from={a} to={Math.min(b, out)}>
            <E x={110} y={550} tex={w[0]} start={a} size={56} />
            {w[1] && <E x={110} y={685} tex={w[1]} start={S(i + 1, 0.45)} size={52} color={MUT} />}
            {w[2] && <E x={110} y={765} tex={w[2]} start={S(i + 1, 0.7)} size={56} color={OK} />}
            {i === 1 && <E x={110} y={680} tex={T`4\div2=2`} start={S(i + 1, 0.4)} size={52} color={MUT} />}
          </Win>
        );
      })}
    </>
  );
};

// ---------- solution 1: gaps ----------
const Sol1Gaps: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['2', '7', '15', '26', '40'];
  const gaps = ['5', '8', '11', '14'];
  const mids = [470, 770, 1070, 1370];
  return (
    <>
      <RuleCard start={0} />
      {vals.map((v, i) => <NumCard key={i} x={CX[i]} y={250} h={120} start={-30} tex={v} color={GRN} size={72} glow={-30} />)}
      {gaps.map((g, i) => (
        <React.Fragment key={i}>
          <Win from={S(0, 0.05 + i * 0.18)}>
            <Ov><path d={`M ${CX[i] + 100} 385 L ${CX[i] + 100} 410 L ${CX[i + 1] + 100} 410 L ${CX[i + 1] + 100} 385`} fill="none" stroke={MUT} strokeWidth={5} strokeLinecap="round" /></Ov>
          </Win>
          <Chip x={mids[i] + 50} y={430} start={S(0, 0.08 + i * 0.18)} color={AMB} size={54} center>{g}</Chip>
        </React.Fragment>
      ))}
      {[0, 1, 2].map((i) => (
        <Chip key={i} x={mids[i] + 200} y={515} start={S(1, 0.05 + i * 0.12)} color={VIO} size={46} center>+3</Chip>
      ))}
      <NumCard x={1700} y={250} w={170} h={120} start={S(1, 0.3)} end={S(2, 0.5)} tex="?" dashed color={MUT} size={64} />
      <NumCard x={1700} y={250} w={170} h={120} start={S(2, 0.5)} tex="57" color={GRN} size={64} glow={S(3, 0.5)} />
      <Chip x={1650} y={430} start={S(1, 0.45)} color={MUT} soft size={50} center>17 ?</Chip>
      <Chip x={1535} y={515} start={S(1, 0.3)} color={VIO} size={46} center>+3</Chip>
      <E x={110} y={590} tex={T`\dfrac{7}{5}\times40=56,\ \ 56+1=57`} start={S(2, 0.2)} size={56} />
      <E x={110} y={760} tex={T`40+17=57`} start={S(3, 0.1)} size={56} />
      <Check x={650} y={768} start={S(3, 0.4)}>pattern holds</Check>
      {f < -1 && null}
    </>
  );
};

// ---------- solution 1: add ----------
const Sol1Add: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const fence = (n: number, sx: number, p: number, w: number) => (
    <Ov>
      {Array.from({ length: n }, (_, i) => {
        const x = sx + i * w;
        const op = Math.min(1, Math.max(0, p * (n + 1) - i));
        return (
          <g key={i} opacity={op}>
            <rect x={x - 12} y={250} width={24} height={110} rx={8} fill={GRN} />
            {i < n - 1 && <line x1={x + 12} y1={285} x2={x + w - 12} y2={285} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, S(0, 0.4 + i * 0.1), 8)} />}
            {i < n - 1 && <line x1={x + 12} y1={335} x2={x + w - 12} y2={335} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, S(0, 0.4 + i * 0.1), 8)} />}
          </g>
        );
      })}
    </Ov>
  );
  const tr = S(3, 0);
  return (
    <>
      <E x={110} y={112} tex={T`2,\ 7,\ 15,\ 26,\ 40,\ \dots`} start={0} size={48} color={MUT} />
      {/* L0: fence */}
      <Win from={0} to={S(1, 0) + 6}>
        <div>{fence(5, 330, ease(f, 4, 30), 250)}</div>
        <Chip x={830} y={420} start={S(0, 0.2)} end={S(0, 0.6)} color={GRN} size={60} center>5 terms → 4 gaps</Chip>
        <Chip x={830} y={420} start={S(0, 0.6)} color={VIO} size={60} center>100 terms → 99 gaps</Chip>
        <Label x={1500} y={290} start={S(0, 0.2)} size={44} color={MUT}>posts = terms</Label>
        <Label x={1500} y={350} start={S(0, 0.3)} size={44} color={AMB}>rails = gaps</Label>
      </Win>
      {/* L1: gap k */}
      <Win from={S(1, 0)} to={S(2, 0) + 6}>
        <E x={960} y={170} tex={T`\text{gap }k=3k+2`} start={S(1, 0.5)} size={72} center color={VIO} />
        {[1, 2, 3].map((k, i) => (
          <Box key={k} x={110 + i * 570} y={330} w={540} h={150} start={S(1, 0.08 + i * 0.12)} color={AMB} width={5}>
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
              <Tex tex={T`k=${k}:\ 3\cdot${k}+2=${3 * k + 2}`} size={44} />
            </div>
          </Box>
        ))}
        <Label x={960} y={540} start={S(1, 0.6)} size={44} color={MUT} center>5, 8, 11, ... grow by 3 each time</Label>
      </Win>
      {/* L2: gap 99 */}
      <Win from={S(2, 0)} to={tr + 6}>
        <E x={960} y={260} tex={T`k=99:\ \ 3\cdot99+2=297+2=299`} start={S(2, 0.3)} size={72} center />
        <Chip x={960} y={450} start={S(2, 0.65)} color={AMB} size={60} center>last gap = 299</Chip>
      </Win>
      {/* L3+: ledger */}
      <E x={110} y={250} tex={T`5+8+11+\dots+296+299`} start={tr + 4} size={60} />
      {f >= tr + 4 && (
        <Ov>
          <path d={`M 160 235 Q 520 150 880 235`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 10" opacity={ease(f, S(3, 0.25), 14)} />
        </Ov>
      )}
      <E x={110} y={360} tex={T`5+299=304`} start={S(3, 0.35)} size={56} />
      <E x={110} y={450} tex={T`304\div2=152\quad\text{(average gap)}`} start={S(3, 0.7)} size={56} />
      <E x={110} y={560} tex={T`99\times152=15048`} start={S(4, 0.3)} size={60} />
      <E x={110} y={670} stages={[[S(5, 0.1), T`${ca('2')}+15048`], [S(5, 0.55), T`2+15048=15050`]]} size={64} />
      <Label x={800} y={685} start={S(5, 0.15)} size={40} color={AMB}>{'←'} the starting 2</Label>
      <Chip x={1380} y={640} start={S(6, 0.88)} color={OK} size={68}>D · 15050</Chip>
      <E x={1380} y={745} tex={T`15050>10000\ \checkmark`} start={S(6, 0.9)} size={48} color={OK} />
      <Chip x={110} y={775} start={S(7, 0.2)} color={AMB} soft size={42}>6 terms = a pattern, not a proof</Chip>
      <Chime start={S(6, 1) - 8} />
    </>
  );
};

// ---------- solution 2: guess ----------
const Sol2Guess: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const cols = [90, 230, 420, 640, 880];
  const rows = [
    ['1', '2', '2', '4', '4'], ['2', '7', '3.5', '14', '7'], ['3', '15', '5', '30', '10'], ['4', '26', '6.5', '52', '13'], ['5', '40', '8', '80', '16'],
  ];
  const heads = [T`n`, T`a_n`, T`a_n\div n`, T`2a_n`, T`2a_n\div n`];
  const colStart = [S(0, 0.15), S(0, 0.45), S(1, 0.3), S(2, 0.05), S(2, 0.55)];
  return (
    <>
      {heads.map((h, c) => <E key={c} x={cols[c]} y={125} tex={h} start={colStart[c]} size={56} center color={c === 4 ? VIO : C.ink} />)}
      {rows.map((r, i) => r.map((v, c) => (
        <E key={`${i}-${c}`} x={cols[c]} y={210 + i * 100} tex={v} start={colStart[c] + i * 3} size={60} center color={c === 4 ? VIO : c === 3 ? BLU : c === 2 ? MUT : C.ink} />
      )))}
      {[0, 1, 2, 3].map((i) => (
        <Chip key={i} x={1030} y={262 + i * 100} start={S(3, 0.05 + i * 0.1)} color={VIO} size={48} center>+3</Chip>
      ))}
      <E x={1130} y={330} tex={T`=3n+1`} start={S(3, 0.55)} size={72} color={VIO} />
      <E x={1130} y={480} tex={T`2a_n=n(3n+1)`} start={S(4, 0.1)} size={60} />
      <Box x={1110} y={580} w={720} h={200} start={S(4, 0.5)} color={OK} width={7} fill="#f2fff7" />
      <E x={1140} y={600} tex={T`a_n=\dfrac{n(3n+1)}{2}`} start={S(4, 0.5)} size={64} />
      <E x={1130} y={790} tex={T`n=1:\ \dfrac{1\cdot4}{2}=2\ \checkmark`} start={S(4, 0.85)} size={48} color={MUT} />
      {f < -1 && null}
    </>
  );
};

// ---------- solution 2: check ----------
const Dominoes: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const n = 8;
  return (
    <Win from={start} to={end}>
      <Ov>
        {Array.from({ length: n }, (_, i) => {
          const p = ease(f, start + 20 + ((end - start - 70) * i) / n, 16);
          const x = 200 + i * 190;
          return (
            <g key={i} transform={`rotate(${p * 70} ${x} 600)`}>
              <rect x={x - 28} y={420} width={56} height={180} rx={10} fill={i === 0 ? OK : VIO} opacity={0.9} />
            </g>
          );
        })}
      </Ov>
      <E x={150} y={235} tex={T`a_1=\dfrac{1\cdot4}{2}=2\ \checkmark`} start={start + 4} size={56} color={OK} />
      <E x={960} y={235} tex={T`\text{rule}\ \Rightarrow\ a_2\ \Rightarrow\ a_3\ \Rightarrow\ \dots`} start={start + 40} size={56} color={VIO} />
    </Win>
  );
};

const Sol2Check: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const out = S(6, 0) - 4;
  const cs = Math.round(ease(f, S(1, 0.55), 14) * 100) / 100;
  void cs;
  return (
    <>
      <Win from={0} to={out}>
        <E x={110} y={112} tex={T`\text{Put }a_n=n(3n+1)/2\text{ into the rule:}`} start={S(0, 0.3)} size={46} color={MUT} />
        <E x={110} y={190} stages={[
          [S(1, 0.15), T`\dfrac{n+2}{n}\cdot\dfrac{n(3n+1)}{2}+1`],
          [S(1, 0.55), T`\dfrac{n+2}{\cancel{n}}\cdot\dfrac{\cancel{n}(3n+1)}{2}+1`],
        ]} size={52} />
        <E x={110} y={330} tex={T`=\dfrac{(n+2)(3n+1)}{2}+1`} start={S(2, 0.2)} size={52} />
        <E x={110} y={470} tex={T`=\dfrac{3n^2+7n+2}{2}+\dfrac{2}{2}`} start={S(3, 0.2)} size={52} />
        <E x={110} y={610} tex={T`=\dfrac{3n^2+7n+4}{2}`} start={S(3, 0.65)} size={52} />
        <E x={1000} y={190} tex={T`=\dfrac{(n+1)(3n+4)}{2}`} start={S(4, 0.25)} size={52} />
        <E x={1000} y={330} tex={T`3n+4=3(n+1)+1`} start={S(5, 0.1)} size={52} color={VIO} />
        <E x={1000} y={450} tex={T`=\dfrac{(n+1)(3(n+1)+1)}{2}`} start={S(5, 0.4)} size={52} />
        <E x={1000} y={600} tex={T`=a_{n+1}`} start={S(5, 0.65)} size={60} color={OK} />
        <Check x={1330} y={612} start={S(5, 0.8)}>matches the rule</Check>
      </Win>
      <Dominoes start={out + 4} end={S(7, 0) - 2} />
      <Win from={S(7, 0)} to={INF}>
        <E x={110} y={140} tex={T`a_{100}=\dfrac{100\cdot301}{2}`} start={S(7, 0.3)} size={72} />
        <E x={110} y={330} tex={T`=50\cdot301=15050`} start={S(8, 0.25)} size={72} />
        <Chip x={1100} y={325} start={S(8, 0.88)} color={OK} size={68}>D · 15050</Chip>
        <Box x={260} y={470} w={1400} h={330} start={S(9, 0.15)} color={VIO} width={7} />
        <Label x={960} y={495} start={S(9, 0.15)} size={52} color={VIO} center weight={900}>When to pick this way</Label>
        <Label x={960} y={570} start={S(9, 0.4)} size={44} center w={1300}>the term is far away, or you want proof, not just a pattern</Label>
        <E x={960} y={720} tex={T`\text{guess}\ \to\ \text{check in the rule}`} start={S(9, 0.65)} size={56} center color={VIO} />
      </Win>
      <Chime start={S(8, 1) - 8} />
    </>
  );
};

// ---------- traps ----------
const TrapHead: React.FC<{ letter: string; value: string; start: number; end?: number }> = ({ letter, value, start, end }) => (
  <Chip x={960} y={200} start={start} end={end} color={RED} size={60} center>{letter} · {value}</Chip>
);

const Traps: React.FC<{ scene: Parameters<SceneComponent>[0]['scene'] }> = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const strip = (
    <div style={{ position: 'absolute', left: 190, top: 100, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ background: i === 3 ? '#f2fff7' : '#fff', border: `4px solid ${i === 3 ? OK : '#d8dbe3'}`, color: i === 3 ? OK : MUT, borderRadius: 14, padding: '0 16px', lineHeight: 1.25, fontWeight: 900, fontSize: 48, whiteSpace: 'nowrap' }}>{'ABCDE'[i]} {c}</div>
      ))}
    </div>
  );
  const card = (from: number, to: number, children: React.ReactNode) => (
    <Win from={from} to={to}>
      <Box x={160} y={170} w={1600} h={660} start={from} color={RED} width={7} />
      {children}
    </Win>
  );
  return (
    <>
      {strip}
      {card(0, S(1, 0) + 8, (
        <>
          <TrapHead letter="A" value="14751" start={4} />
          <E x={960} y={330} tex={T`a_{99}=2+\underbrace{5+8+\dots+296}_{98\text{ gaps}}`} start={S(0, 0.35)} size={64} center />
          <Chip x={960} y={600} start={S(0, 0.7)} color={RED} soft size={52} center>one gap too few</Chip>
        </>
      ))}
      {card(S(1, 0), S(4, 0) + 8, (
        <>
          <TrapHead letter="B" value="14852" start={S(1, 0.05)} />
          <E x={960} y={310} tex={T`\text{gap }k=3k+2\ \to\ \text{kept only }${cr('3k')}`} start={S(1, 0.5)} size={60} center />
          <E x={960} y={430} tex={T`3(1+2+\dots+99)=3\cdot4950=14850`} start={S(2, 0.2)} size={56} center />
          <E x={960} y={540} tex={T`14850+2=14852`} start={S(2, 0.7)} size={56} center color={RED} />
          <E x={960} y={650} tex={T`\text{missing: }99\times2=198`} start={S(3, 0.15)} size={56} center color={AMB} />
          <E x={960} y={740} tex={T`14852+198=15050`} start={S(3, 0.5)} size={52} center color={OK} />
        </>
      ))}
      {card(S(4, 0), S(5, 0) + 8, (
        <>
          <TrapHead letter="C" value="15048" start={S(4, 0.05)} />
          <E x={960} y={340} tex={T`5+8+\dots+299=15048`} start={S(4, 0.3)} size={64} center />
          <Chip x={960} y={560} start={S(4, 0.65)} color={RED} soft size={52} center>forgot a₁ = 2</Chip>
        </>
      ))}
      {card(S(5, 0), INF, (
        <>
          <TrapHead letter="E" value="15352" start={S(5, 0.05)} />
          <E x={960} y={320} tex={T`\text{gap }100=3\cdot100+2=302`} start={S(5, 0.3)} size={60} center />
          <E x={960} y={450} tex={T`a_{101}=15050+302=15352`} start={S(5, 0.55)} size={64} center />
          <Chip x={960} y={640} start={S(5, 0.8)} color={RED} soft size={52} center>one gap too many</Chip>
        </>
      ))}
    </>
  );
};

// ---------- variant ----------
const VariantCard: React.FC<{ start: (i: number) => number }> = ({ start }) => (
  <>
    <Box x={110} y={120} w={1700} h={720} start={0} color={VIO} width={7} />
    <Label x={960} y={145} start={4} size={60} color={VIO} center weight={900}>Your turn</Label>
    <E x={300} y={290} stages={[[start(0), T`a_1=2`], [start(0) + 18, T`a_1=${cp('3')}`]]} start={4} size={72} />
    <E x={300} y={420} tex={T`a_{n+1}=\dfrac{n+2}{n}\,a_n+1`} start={start(0) + 20} size={72} />
    <E x={300} y={580} tex={T`a_{30}=\,?`} start={start(1)} size={96} color={VIO} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  return <VariantCard start={(i) => S(i, 0.4) - (i === 0 ? 0 : 20)} />;
};
const Pause2: SceneComponent = ({ scene }) => (
  <Pause scene={scene}>
    <E x={100} y={150} tex={T`a_1=3`} start={-30} size={64} />
    <E x={100} y={260} tex={T`a_{n+1}=\dfrac{n+2}{n}\,a_n+1`} start={-30} size={64} />
    <E x={100} y={430} tex={T`a_{30}=\,?`} start={-30} size={96} color={VIO} />
  </Pause>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const vals = ['3', '10', '21', '36', '55'];
  const q = [3, 5, 7, 9, 11];
  return (
    <>
      {vals.map((v, i) => <NumCard key={i} x={300 + i * 310} y={115} w={200} h={110} start={S(0, 0.15 + i * 0.12)} tex={v} color={GRN} size={64} />)}
      {q.map((v, i) => (
        <E key={i} x={400 + i * 310} y={265} tex={`${v}`} start={S(1, 0.08 + i * 0.1)} size={64} color={VIO} center />
      ))}
      <Label x={40} y={272} start={S(1, 0.0)} size={48} color={MUT}>{'aₙ'} ÷ n</Label>
      {[0, 1, 2, 3].map((i) => <Chip key={i} x={555 + i * 310} y={348} start={S(1, 0.4 + i * 0.05)} color={VIO} size={48} center>+2</Chip>)}
      <E x={110} y={410} tex={T`\Rightarrow\ 2n+1,\quad a_n=n(2n+1)`} start={S(1, 0.7)} size={60} color={VIO} />
      <E x={110} y={520} tex={T`(n+2)(2n+1)+1=2n^2+5n+3=(n+1)(2n+3)`} start={S(2, 0.3)} size={52} />
      <E x={110} y={610} tex={T`2n+3=2(n+1)+1\ \checkmark`} start={S(2, 0.75)} size={52} color={VIO} />
      <E x={110} y={715} tex={T`a_{30}=30\cdot61=1830`} start={S(3, 0.3)} size={68} />
      {f >= S(3, 0.75) && <Badge x={1620} y={745} value="1830" start={S(3, 0.78)} r={100} />}
      <Chime start={S(3, 1) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const S = (i: number, t = 0) => at(scene, i, t);
  const icon = (x: number, st: number, color: string, tex: string, label: string, mark?: boolean) => (
    <>
      <Box x={x} y={230} w={500} h={380} start={st} color={color} width={7} />
      <E x={x + 250} y={290} tex={tex} start={st + 4} size={44} center />
      <Label x={x + 250} y={480} start={st + 8} size={46} color={color} center weight={900} w={440}>{label}</Label>
      {mark && <Check x={x + 410} y={290} start={st + 20}>{''}</Check>}
    </>
  );
  return (
    <>
      {icon(100, S(0, 0.15), GRN, T`2,\ 7,\ 15,\ 26,\ \dots`, 'list terms')}
      <Arrow x1={610} y1={420} x2={700} y2={420} start={S(0, 0.5)} />
      {icon(710, S(0, 0.55), VIO, T`+5,\ +8,\ +11,\ \dots`, 'find the gap pattern')}
      <Arrow x1={1220} y1={420} x2={1310} y2={420} start={S(1, 0.15)} />
      {icon(1320, S(1, 0.2), OK, T`a_n\to a_{n+1}`, 'prove it in the rule', true)}
      <SignOff start={S(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-terms': Sol1Terms,
  'sol1-gaps': Sol1Gaps,
  'sol1-add': Sol1Add,
  'sol2-guess': Sol2Guess,
  'sol2-check': Sol2Check,
  traps: Traps as SceneComponent,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the shrinking staircase 2 → 7 → 15 → 26 → … → a₁₀₀ = ?. No answer, no choices.
export const Thumb: React.FC = () => {
  const vals = ['2', '7', '15', '26'];
  const chips = ['×3', '×2', '×5/3', '×3/2'];
  const csz = [68, 56, 46, 38];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Past', <span key="u" style={{ color: RED }}>10000?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 620 }}>
        {vals.map((v, i) => (
          <React.Fragment key={i}>
            <div style={{ position: 'absolute', left: 30, top: i * 118, width: 140, height: 80, background: '#fff', border: `6px solid ${GRN}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>{v}</div>
            <div style={{ position: 'absolute', left: 90, top: i * 118 + 84, fontSize: 34, fontWeight: 900, color: MUT, lineHeight: 1 }}>↓</div>
            <div style={{ position: 'absolute', left: 190, top: i * 118 + 95 - csz[i] * 0.65, background: VIO, color: '#fff', borderRadius: 999, padding: '0 18px', fontSize: csz[i], fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.3 }}>{chips[i]} +1</div>
          </React.Fragment>
        ))}
        <div style={{ position: 'absolute', left: 80, top: 462, fontSize: 56, fontWeight: 900, color: MUT, lineHeight: 1 }}>⋮</div>
        <div style={{ position: 'absolute', left: 30, top: 515, width: 440, height: 100, background: '#fff', border: `8px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`a_{100}=\,?`} size={64} color={VIO} />
        </div>
      </div>
    </ThumbFrame>
  );
};
