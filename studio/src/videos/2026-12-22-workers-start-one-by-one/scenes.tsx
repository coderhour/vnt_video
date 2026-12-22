import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMBER, BH, GREEN, HBrace, JobLine, MiniStair, OKG, PURPLE, RED, Stair, VBrace, X1, rowY, x0 } from './fig';
import { Card, Chip, Hl, L, Lbl, Mk, NEVER, Reveal, Svg, TICK, TexRow, tG, tR, win } from './parts';

const tGn = (s: string) => `{\\color{#0cc281}${s}}`;
const tP = (s: string) => `{\\color{#7b61ff}${s}}`;
const staged = (f: number, a: number, step = 14, dur = 26) => [0, 1, 2, 3, 4].map((k) => ease(f, a + k * step, dur));

const CHOICES = ['6', '8', '9', '10', '12'];
const Pills: React.FC<{ x: number; y: number; start: (i: number) => number; always?: boolean }> = ({ x, y, start, always }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...(always ? {} : fadeUp(f, start(i), 10)), background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 40, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size: number; hl?: number[] }> = ({ x, y, w, size, hl = [] }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    A team of identical workers would finish a job in <Hl on={hl[0] ?? NEVER}>4 hours if they all started together</Hl>. Instead they start <Hl on={hl[1] ?? NEVER}>one at a time, with equal time gaps</Hl> between starts, and each keeps working <Hl on={hl[2] ?? NEVER}>until the job is done</Hl>. The last worker starts before the job is done, and the first worker works exactly <Hl on={hl[3] ?? NEVER}>3 times as long</Hl> as the last worker. <Hl on={hl[4] ?? NEVER}>For how many hours does the first worker work?</Hl>
  </div>
);

const NBrace: React.FC<{ start: number; end?: number; q?: boolean }> = ({ start, end, q }) => (
  <>
    <VBrace x={350} a={220} b={740} start={start} end={end} />
    <Lbl x={330} y={452} w={300} align="right" size={48} start={start} end={end}>n workers</Lbl>
    {q && <Chip x={60} y={530} start={start + 10} end={end} color={C.muted} size={44}>how many?</Chip>}
  </>
);

/** Boxed "job = 4n worker-hours", top right. */
const JobBox: React.FC<{ start: number }> = ({ start }) => (
  <Card x={1340} y={92} w={540} size={44} start={start} color={GREEN}>job = 4n worker-hours</Card>
);

const TBraces: React.FC<{ a: number; b?: number; o?: number }> = ({ a, b }) => (
  <>
    <HBrace a={x0(0)} b={X1} y={195} color={GREEN} start={a} end={b} />
    <Lbl x={850} y={120} w={200} align="center" size={64} color={GREEN} start={a + 8} end={b}>T</Lbl>
    <HBrace a={x0(4)} b={X1} y={765} down color={PURPLE} start={a + 4} end={b} />
    <Lbl x={1150} y={775} w={240} align="center" size={56} color={PURPLE} start={a + 12} end={b}>T/3</Lbl>
  </>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.55);
  const p = ease(f, a, 14);
  return (
    <>
      <Stair />
      <JobLine start={-999} />
      <Chip x={1380} y={230} start={L(scene, 0, 0.35)} color={RED} solid size={84}>12 h ?</Chip>
      <TexRow x={1345} y={420} tex={`4\\text{ h}\\times3=12\\text{ h}`} size={60} start={L(scene, 1, 0.1)} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={1335} y1={455} x2={1335 + 540 * p} y2={500 - 90 * p} stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={p} />
      </svg>
      <Lbl x={1345} y={560} size={52} color={RED} start={L(scene, 1, 0.65)} w={540}>a mistake hides here</Lbl>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const hl = [L(scene, 1, 0.45), L(scene, 2, 0.3), L(scene, 3, 0.2), L(scene, 4, 0.5), L(scene, 5, 0.1)];
  const ch = [L(scene, 6, 0.12), L(scene, 6, 0.3), L(scene, 6, 0.5), L(scene, 6, 0.68), L(scene, 6, 0.86)];
  return (
    <>
      <QCard x={80} y={110} w={1760} size={50} hl={hl} />
      <Pills x={200} y={700} start={(i) => ch[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 1, 0.1)) / 60)) * Math.PI);
  return (
    <>
      <Stair glow={g} />
      <JobLine start={-999} pulse={L(scene, 1, 0.1)} />
      <NBrace start={L(scene, 0, 0.1)} q />
      <HBrace a={400} b={550} y={312} color={C.muted} start={L(scene, 0, 0.5)} down />
      <Lbl x={400} y={334} w={200} size={44} color={C.muted} start={L(scene, 0, 0.6)}>gap ?</Lbl>
      <TBraces a={L(scene, 2, 0.15)} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={110} w={1200} size={42} />
    <Pills x={110} y={700} start={() => 0} always />
    <Countdown scene={scene} seconds={5} x={1570} y={420} tick={TICK} />
  </>
);

// ============================================================ sol1-hours
export const Hours: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = L(scene, 3, 0.05);
  const blk = ease(f, L(scene, 1, 0.3), 16) * (1 - ease(f, l3, 14));
  const one = ease(f, L(scene, 0, 0.2), 14) * (1 - ease(f, L(scene, 1, 0), 10));
  const rows = [0, 1, 2, 4];
  const grow = staged(f, l3 + 4, 16, 30);
  return (
    <>
      <Svg o={one}>
        <rect x={400} y={rowY(0)} width={150} height={BH} rx={10} fill={AMBER} />
        <circle cx={400} cy={rowY(0) + BH / 2} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} />
      </Svg>
      <TexRow x={680} y={225} tex={`1\\text{ worker}\\times1\\text{ h}=1\\text{ worker-hour}`} size={52} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} />
      <Svg o={blk}>
        {rows.map((k) => <rect key={k} x={400} y={rowY(k)} width={600} height={BH} rx={14} fill="#c9ced8" />)}
        {rows.map((k) => <circle key={'d' + k} cx={400} cy={rowY(k) + BH / 2} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} />)}
        {[0, 1, 2].map((i) => <circle key={'v' + i} cx={700} cy={rowY(3) + 14 + i * 26} r={7} fill={C.muted} />)}
      </Svg>
      {blk > 0.02 && <HBrace a={400} b={1000} y={195} color={C.ink} start={L(scene, 1, 0.3)} end={l3 + 6} />}
      <Lbl x={700} y={125} w={200} align="center" size={56} start={L(scene, 1, 0.35)} end={l3 + 6}>4 h</Lbl>
      <NBrace start={L(scene, 1, 0.2)} />
      <TexRow x={1060} y={250} tex={`n\\times4=4n`} size={72} start={L(scene, 1, 0.65)} end={l3 + 6} />
      <JobBox start={L(scene, 2, 0.35)} />
      <Stair grow={grow} />
      <JobLine start={l3 + 2} />
      <Lbl x={1345} y={230} w={540} size={52} color={GREEN} start={L(scene, 4, 0.75)}>a staircase!</Lbl>
      {[0, 1].map((k) => (
        <HBrace key={k} a={x0(k)} b={x0(k + 1)} y={rowY(k) + 92} color={AMBER} start={L(scene, 4, 0.15 + k * 0.25)} down />
      ))}
      <Lbl x={400} y={rowY(0) + 112} w={150} size={44} color={AMBER} start={L(scene, 4, 0.2)}>gap</Lbl>
      <Lbl x={550} y={rowY(1) + 112} w={150} size={44} color={AMBER} start={L(scene, 4, 0.45)}>gap</Lbl>
      <TBraces a={L(scene, 5, 0.25)} />
    </>
  );
};

// ============================================================ sol1-flip
export const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.15);
  const rot = ease(f, a + 10, 44);
  const slide = ease(f, a + 64, 40);
  const cp = ease(f, a, 12);
  const l3 = L(scene, 3, 0);
  const sh = ease(f, l3, 14);
  return (
    <>
      <Stair dim={0.25 * sh} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g opacity={0.88 * cp * (1 - 0.35 * sh)} transform={`translate(${-300 * slide} 0) rotate(${180 * rot} 850 480)`}>
          {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={x0(k)} y={rowY(k)} width={X1 - x0(k)} height={BH} rx={14} fill={PURPLE} />)}
        </g>
        <rect x={100} y={206} width={1200} height={548} rx={20} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={ease(f, a + 100, 14)} />
        <rect x={x0(0) - 6} y={rowY(0) - 6} width={X1 - x0(0) + 12} height={BH + 12} rx={18} fill="none" stroke={AMBER} strokeWidth={8} opacity={ease(f, L(scene, 1, 0.05), 10) * (1 - ease(f, L(scene, 2, 0), 10))} />
        <rect x={x0(1) - 6} y={rowY(1) - 6} width={X1 - x0(1) + 12} height={BH + 12} rx={18} fill="none" stroke={AMBER} strokeWidth={8} opacity={ease(f, L(scene, 1, 0.05), 10) * (1 - ease(f, L(scene, 2, 0), 10))} />
      </svg>
      <JobLine start={-999} label={false} />
      <JobBox start={-999} />
      <Lbl x={600} y={338} w={140} size={46} color="#fff" start={L(scene, 1, 0.3)} end={L(scene, 2, 0)}>−gap</Lbl>
      <Lbl x={340} y={338} w={140} size={46} color="#fff" start={L(scene, 1, 0.55)} end={L(scene, 2, 0)}>+gap</Lbl>
      <HBrace a={100} b={X1} y={188} color={C.ink} start={L(scene, 2, 0.05)} />
      <Lbl x={700} y={112} w={600} align="center" size={56} start={L(scene, 2, 0.1)}>T + T/3</Lbl>
      <TexRow x={1345} y={200} tex={`T+\\dfrac{T}{3}=\\dfrac{4T}{3}`} size={52} start={L(scene, 2, 0.55)} />
      <TexRow x={1345} y={340} tex={`\\text{staircase}`} size={48} start={L(scene, 3, 0.1)} />
      <TexRow x={1345} y={400} tex={`=\\dfrac12\\cdot n\\cdot\\dfrac{4T}{3}`} size={52} start={L(scene, 3, 0.22)} />
      <TexRow x={1345} y={550} tex={`=n\\cdot\\dfrac{2T}{3}`} size={56} start={L(scene, 3, 0.5)} box={GREEN} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = L(scene, 2, 0.55);
  const ax = ease(f, l2, 16);
  const l4 = L(scene, 4, 0.35);
  const hi = ease(f, l4, 14);
  return (
    <>
      <Stair />
      <JobLine start={-999} label={false} />
      <JobBox start={-999} />
      <TexRow x={1375} y={215} tex={`n\\cdot\\dfrac{2T}{3}=4n`} size={46} start={L(scene, 0, 0.4)} />
      <TexRow x={1375} y={360} tex={`\\cancel{n}\\cdot\\dfrac{2T}{3}=4\\cancel{n}`} size={46} start={L(scene, 1, 0.3)} />
      <TexRow x={1375} y={505} tex={`\\dfrac{2T}{3}=4`} size={46} start={L(scene, 1, 0.75)} />
      <TexRow x={1375} y={650} tex={tG(`T=6`)} size={72} start={L(scene, 2, 0.5)} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ax }} width={1920} height={1080}>
        <line x1={400} y1={780} x2={X1} y2={780} stroke={C.ink} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((h) => <line key={h} x1={400 + 150 * h} y1={780} x2={400 + 150 * h} y2={796} stroke={C.ink} strokeWidth={6} />)}
        <rect x={x0(2) - 6} y={rowY(2) - 6} width={X1 - x0(2) + 12} height={BH + 12} rx={18} fill="none" stroke={AMBER} strokeWidth={9} opacity={hi} />
      </svg>
      {[0, 1, 2, 3, 4, 5, 6].map((h) => <Lbl key={h} x={400 + 150 * h} y={800} w={80} align="center" size={42} color={C.muted} start={l2 + h * 4}>{h}</Lbl>)}
      <Reveal x={1345} y={750} w={540} tex={`6\\text{ hours}=\\text{A}`} start={L(scene, 3, 0.1)} chimeAt={L(scene, 3, 0.85)} size={64} />
      <TexRow x={40} y={410} tex={`\\text{average}=\\dfrac{2T}{3}=4\\text{ h}`} size={50} start={l4} />
    </>
  );
};

// ============================================================ sol2-two
export const Two: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b = ease(f, L(scene, 1, 0.2), 20);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <rect x={x0(0)} y={rowY(0)} width={900 * b} height={BH} rx={14} fill={GREEN} />
        <rect x={1000} y={rowY(1)} width={300 * b} height={BH} rx={14} fill={GREEN} />
        <circle cx={x0(0)} cy={rowY(0) + BH / 2} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={b} />
        <circle cx={1000} cy={rowY(1) + BH / 2} r={20} fill="#fff" stroke={C.ink} strokeWidth={6} opacity={b} />
      </svg>
      <JobLine y2={470} start={-999} />
      <Card x={60} y={470} w={880} size={50} start={L(scene, 0, 0.3)} color={AMBER}>team size not given: the answer can't depend on it</Card>
      <Chip x={1380} y={180} start={L(scene, 1, 0.3)} color={C.violet} solid size={64}>n = 2</Chip>
      <TexRow x={1345} y={270} tex={`2\\times4=8`} size={60} start={L(scene, 2, 0.4)} />
      <Lbl x={1345} y={350} w={540} size={44} color={C.muted} start={L(scene, 2, 0.5)}>worker-hours</Lbl>
      <Lbl x={435} y={rowY(0) + 12} w={120} size={52} color="#fff" start={L(scene, 3, 0.2)}>T</Lbl>
      <Lbl x={1030} y={rowY(1) + 12} w={200} size={52} color="#fff" start={L(scene, 3, 0.6)}>T/3</Lbl>
      <TexRow x={1345} y={430} tex={`T+\\dfrac{T}{3}=8`} size={56} start={L(scene, 4, 0.2)} />
      <TexRow x={1345} y={560} tex={`\\dfrac{4T}{3}=8`} size={56} start={L(scene, 4, 0.7)} />
      <TexRow x={1345} y={710} tex={tG(`T=6`)} size={72} start={L(scene, 5, 0.1)} />
      <Chip x={1660} y={725} start={L(scene, 5, 0.5)} color={OKG} size={44}>same!</Chip>
    </>
  );
};

// ============================================================ sol2-check
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = staged(f, L(scene, 0, 0.3), 10, 24);
  const ax = ease(f, L(scene, 0, 0.1), 14);
  const txt = ['6', '5', '4', '3', '2'];
  return (
    <>
      <Stair grow={grow} />
      <JobLine start={-999} label={false} />
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ax }} width={1920} height={1080}>
        <line x1={400} y1={780} x2={X1} y2={780} stroke={C.ink} strokeWidth={6} />
        {[0, 1, 2, 3, 4, 5, 6].map((h) => <line key={h} x1={400 + 150 * h} y1={780} x2={400 + 150 * h} y2={796} stroke={C.ink} strokeWidth={6} />)}
      </svg>
      {[0, 1, 2, 3, 4, 5, 6].map((h) => <Lbl key={h} x={400 + 150 * h} y={800} w={80} align="center" size={42} color={C.muted} start={L(scene, 0, 0.1)}>{h}</Lbl>)}
      {txt.map((t, k) => (
        <Lbl key={k} x={x0(k) + (X1 - x0(k)) / 2} y={rowY(k) + 14} w={160} align="center" size={52} color="#fff" start={L(scene, 1, 0.1 + k * 0.17)}>{t} h</Lbl>
      ))}
      <TexRow x={1335} y={210} tex={`6+5+4+3+2=20`} size={48} start={L(scene, 2, 0.15)} />
      <TexRow x={1335} y={310} tex={`5\\times4=20`} size={48} start={L(scene, 2, 0.4)} />
      <Mk x={1640} y={316} ok start={L(scene, 2, 0.5)} size={52} />
      <TexRow x={1335} y={430} tex={`6=3\\times2`} size={48} start={L(scene, 2, 0.75)} />
      <Mk x={1600} y={436} ok start={L(scene, 2, 0.85)} size={52} />
      <Card x={1345} y={570} w={540} size={46} start={L(scene, 3, 0.4)} color={AMBER}>Number missing? Pick an easy one.</Card>
    </>
  );
};

// ============================================================ traps
const COLS = { c: 80, a: 210, b: 430, d: 860 };
const Cell: React.FC<{ x: number; y: number; w: number; start: number; color?: string; size?: number; tex?: string; children?: React.ReactNode }> = ({ x, y, w, start, color = C.ink, size = 56, tex, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, color, fontSize: size, fontWeight: 800 }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};
const TRow: React.FC<{ y: number; label: string; v: [string, string, string]; color: string; s: [number, number, number, number]; box?: boolean }> = ({ y, label, v, color, s, box }) => {
  const f = useCurrentFrame();
  return (
    <>
      {box && <div style={{ position: 'absolute', left: 60, top: y, width: 1130, height: 104, background: `${color}18`, border: `4px solid ${color}`, borderRadius: 20, opacity: ease(f, s[0], 10) }} />}
      <Cell x={COLS.c} y={y} w={110} start={s[0]} color={color} size={52}>{label}</Cell>
      <Cell x={COLS.a} y={y} w={190} start={s[1]} color={color} tex={v[0]} />
      <Cell x={COLS.b} y={y} w={380} start={s[2]} color={color} tex={v[1]} />
      <Cell x={COLS.d} y={y} w={300} start={s[3]} color={color} tex={v[2]} />
    </>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y0 = 215, dy = 112;
  const yE = y0 + dy, yB = y0 + 2 * dy, yC = y0 + 3 * dy, yD = y0 + 4 * dy;
  const l3 = L(scene, 3, 0.3);
  const shrink = ease(f, L(scene, 3, 0.5), 40);
  const ms = ease(f, l3, 12) * (1 - ease(f, L(scene, 4, 0.05), 10));
  return (
    <>
      <Lbl x={COLS.c} y={118} w={130} size={34} color={C.muted} start={0}>choice</Lbl>
      <Lbl x={COLS.a + 95} y={118} w={190} size={42} color={C.muted} start={0} align="center">first</Lbl>
      <Lbl x={COLS.b + 190} y={118} w={380} size={42} color={C.muted} start={0} align="center">last = first ÷ 3</Lbl>
      <Lbl x={COLS.d + 150} y={118} w={300} size={42} color={C.muted} start={0} align="center">average</Lbl>
      <Chip x={1250} y={110} start={L(scene, 0, 0.3)} color={C.violet} solid size={46}>average must be 4 h</Chip>
      <TRow y={y0} label="A" v={['6', '2', '4']} color={OKG} s={[L(scene, 0, 0.5), L(scene, 0, 0.55), L(scene, 0, 0.65), L(scene, 0, 0.75)]} box />
      <Mk x={1130} y={y0 + 24} ok start={L(scene, 0, 0.85)} size={52} />
      <TRow y={yE} label="E" v={['12', '4', '8']} color={RED} s={[L(scene, 1, 0.2), L(scene, 1, 0.3), L(scene, 2, 0.15), L(scene, 2, 0.5)]} />
      <TexRow x={1250} y={yE + 10} tex={`=4\\times3`} size={56} start={L(scene, 1, 0.35)} end={L(scene, 2, 0.3)} color={RED} />
      <Lbl x={1250} y={yE + 24} w={600} size={50} color={RED} start={L(scene, 2, 0.6)}>2× the job!</Lbl>
      <TRow y={yB} label="B" v={['8', '8/3', '16/3']} color={RED} s={[L(scene, 3, 0.2), L(scene, 3, 0.25), L(scene, 4, 0.2), L(scene, 4, 0.6)]} />
      <Lbl x={1250} y={yB + 24} w={600} size={50} color={RED} start={L(scene, 4, 0.75)}>too big</Lbl>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ms }} width={1920} height={1080}>
        {[0, 1, 2, 3, 4].map((k) => {
          const len = k === 4 ? 100 * (1 - shrink) : 400 - 100 * k;
          return <rect key={k} x={1800 - len} y={yB + 14 + k * 46} width={len} height={32} rx={9} fill={GREEN} />;
        })}
        <line x1={1800} y1={yB - 6} x2={1800} y2={yB + 214} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
      </svg>
      <Lbl x={1830} y={yB + 222} w={560} size={44} color={C.muted} start={l3} end={L(scene, 4, 0.05)} align="right">if last = 0 h</Lbl>
      <TexRow x={1560} y={yB + 272} tex={`\\dfrac{8}{2}=4`} size={52} start={L(scene, 3, 0.8)} end={L(scene, 4, 0.05)} />
      <TRow y={yC} label="C" v={['9', '3', '6']} color={RED} s={[L(scene, 5, 0.1), L(scene, 5, 0.15), L(scene, 5, 0.3), L(scene, 5, 0.5)]} />
      <Lbl x={1250} y={yC + 24} w={600} size={50} color={RED} start={L(scene, 5, 0.65)}>too big</Lbl>
      <TRow y={yD} label="D" v={['10', '10/3', '20/3']} color={RED} s={[L(scene, 6, 0.1), L(scene, 6, 0.15), L(scene, 6, 0.3), L(scene, 6, 0.5)]} />
      <Lbl x={1250} y={yD + 24} w={600} size={50} color={RED} start={L(scene, 6, 0.65)}>too big</Lbl>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ w: number; size: number; x?: number; y?: number }> = ({ w, size, x = 80, y = 100 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    All together: <b>6 hours</b>. They start one at a time, with equal gaps. The first works <b>5×</b> as long as the last. First worker: <b style={{ color: RED }}>? hours</b>
  </div>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1000} size={56} />
    <MiniStair xr={1780} y={160} len0={500} step={100} start={L(scene, 1, 0.1)} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1000} size={52} />
    <Countdown scene={scene} seconds={5} x={1570} y={420} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <TexRow x={100} y={120} tex={`\\text{average}=6\\text{ h}`} size={64} start={L(scene, 0, 0.3)} />
    <TexRow x={100} y={240} tex={`\\dfrac{T+T/5}{2}=\\dfrac{3T}{5}`} size={56} start={L(scene, 1, 0.5)} />
    <TexRow x={100} y={420} tex={`\\dfrac{3T}{5}=6\\ \\Rightarrow\\ ${tG('T=10')}`} size={56} start={L(scene, 2, 0.4)} />
    <TexRow x={100} y={590} tex={`10+2=12=2\\times6`} size={56} start={L(scene, 3, 0.35)} />
    <Mk x={780} y={596} ok start={L(scene, 3, 0.7)} size={56} />
    <MiniStair xr={1780} y={160} len0={500} step={100} start={L(scene, 0, 0.1)} />
    <Lbl x={1265} y={158} w={100} size={44} color={GREEN} start={L(scene, 1, 0.1)} align="right">T</Lbl>
    <Lbl x={1660} y={398} w={200} size={44} color={GREEN} start={L(scene, 1, 0.3)} align="right">T/5</Lbl>
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <MiniStair xr={620} y={150} len0={500} step={100} start={L(scene, 0, 0.1)} />
    <Chip x={720} y={150} start={L(scene, 0, 0.3)} color={GREEN} size={52}>even starts → staircase</Chip>
    <TexRow x={720} y={300} tex={`\\text{average}=\\dfrac{\\text{longest}+\\text{shortest}}{2}`} size={56} start={L(scene, 1, 0.3)} />
    <Card x={720} y={470} w={1100} size={52} start={L(scene, 2, 0.25)} color={GREEN}>average = the all-together time, so the team size cancels</Card>
    <SignOff start={at(scene, 3, 0.1)} text="Keep exploring!" />
  </>
);
void win; void tR; void tGn; void tP;
