import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Choices, Confetti, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-twelve-k-over-2024';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const PUR = '#7b61ff';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const AMB = C.amber;
const BLU = C.blue;
const INK = C.ink;
const NEVER = 1e9;
const r = String.raw;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);
const cl = (c: string, s: string) => r`\textcolor{${c}}{${s}}`;

/** the sum from the question; brackets, fraction and limits can each be coloured */
const sumTex = (br = PUR, fr = INK, lim = INK) =>
  r`\displaystyle\sum_{\textcolor{${lim}}{k=1}}^{\textcolor{${lim}}{2023}}\color{${br}}\left\lfloor\textcolor{${fr}}{\dfrac{12k}{2024}}\color{${br}}\right\rfloor`;
const FL = (inner: string, c = PUR) => r`\color{${c}}\left\lfloor\textcolor{${INK}}{${inner}}\color{${c}}\right\rfloor`;

// ---------- primitives ----------
const A: React.FC<{ s?: number; o?: number; dy?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, w = 980, size = 64, color = INK, s = 0, o, weight = 800, align = 'left', children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align={align} size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);
const M: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; s?: number; o?: number; w?: number; align?: 'left' | 'center' }> = ({ x, y, tex, size = 64, color = INK, s = 0, o, w = 980, align = 'left' }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', color }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </A>
);
const Chip: React.FC<{ x: number; y: number; color: string; size?: number; s?: number; o?: number; w?: number; children: React.ReactNode }> = ({ x, y, color, size = 52, s = 0, o, w, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, color: '#fff', borderRadius: 32, padding: '10px 32px', fontSize: size, fontWeight: 900, boxSizing: 'border-box', lineHeight: 1.2, whiteSpace: 'nowrap', textAlign: 'center' }}>{children}</div>
  </A>
);
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);
const Cross: React.FC<{ x: number; y: number; d?: number; s: number; o?: number }> = ({ x, y, d = 80, s, o }) => {
  const f = useCurrentFrame();
  const k = Math.min(pop(f, s), 1.1);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${k})` }}>
        <circle cx={27} cy={27} r={27} fill={RED} />
        <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
      </svg>
    </A>
  );
};
const Tick: React.FC<{ x: number; y: number; d?: number; s: number; o?: number }> = ({ x, y, d = 80, s, o }) => {
  const f = useCurrentFrame();
  const k = Math.min(pop(f, s), 1.1);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${k})` }}>
        <circle cx={27} cy={27} r={27} fill={OK} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </A>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** full-stage svg layer that fades in at s (and out at o) */
const Sv: React.FC<{ s?: number; o?: number; children: React.ReactNode }> = ({ s = 0, o, children }) => (
  <A s={s} o={o}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
  </A>
);
/** an arc over two points on the line y, drawn on from s */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; col: string; s: number; o?: number; w?: number }> = ({ x1, x2, y, h, col, s, o, w = 9 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 18);
  return (
    <Sv s={s} o={o}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
    </Sv>
  );
};
const Tile: React.FC<{ x: number; y: number; w: number; h: number; label: string; col?: string; size?: number; s: number; o?: number; fill?: string }> = ({ x, y, w, h, label, col = C.line, size = 52, s, o, fill = C.card }) => (
  <A s={s} o={o} dy={10}>
    <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `5px solid ${col}`, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900 }}>{label}</div>
  </A>
);

// ---------- pill pair used by the intro and the guess check ----------
const Pills: React.FC<{ y: number; s: number; tick?: number; o?: number }> = ({ y, s, tick, o }) => {
  const f = useCurrentFrame();
  const dim = tick === undefined ? 0 : ease(f, tick, 10);
  return (
    <>
      <Chip x={160} y={y} color={PUR} size={50} s={s} o={o} w={720}>lost: more than 1000?</Chip>
      <A s={s} o={o}><div style={{ opacity: 1 - 0.6 * dim }}>
        <div style={{ position: 'absolute', left: 980, top: y, width: 720, background: AMB, color: '#fff', borderRadius: 32, padding: '10px 32px', fontSize: 50, fontWeight: 900, boxSizing: 'border-box', lineHeight: 1.2, whiteSpace: 'nowrap', textAlign: 'center' }}>lost: less than 1000?</div>
      </div></A>
      {tick !== undefined && <Tick x={160} y={y + 34} d={70} s={tick} o={o} />}
    </>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <M x={960} y={90} w={1500} align="center" tex={sumTex()} size={92} s={-30} />
      <M x={960} y={455} w={1800} align="center" tex={r`${FL(r`\dfrac{12\cdot1}{2024}`)}+${FL(r`\dfrac{12\cdot2}{2024}`)}+\cdots+${FL(r`\dfrac{12\cdot2023}{2024}`)}`} size={52} s={t(0, 0.35)} />
      <Chip x={960 - 200} y={630} color={BLU} size={50} s={t(0, 0.6)} w={400}>2023 fractions</Chip>
      <Pills y={740} s={t(1, 0.45)} />
    </>
  );
};

// ============================== question ==============================
const QCard: React.FC<{ fr?: string; br?: string; lim?: string; q?: React.ReactNode }> = ({ fr, br, lim, q }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 36, width: 1720, textAlign: 'center', fontSize: 56, fontWeight: 700 }}>What is the value of</div>
    <div style={{ position: 'absolute', left: 0, top: 118, width: 1720, textAlign: 'center' }}><Tex tex={sumTex(br, fr, lim)} size={84} /></div>
    {q}
    <div style={{ position: 'absolute', left: 0, top: 440, width: 1720, textAlign: 'center', fontSize: 50, fontWeight: 700, color: C.muted }}>
      (Here <Tex tex={r`\lfloor y\rfloor`} size={56} color={C.muted} /> is the greatest integer less than or equal to <Tex tex="y" size={52} color={C.muted} />.)
    </div>
  </>
);
const CH = ['11122', '11127', '11128', '11129', '11133'];
const ChoicesRow: React.FC<{ y: number; x?: number }> = ({ y, x = 160 }) => (
  <Choices x={x} y={y} start={() => -30} items={CH.map((c) => <Tex key={c} tex={c} size={48} />)} />
);
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const fr = f >= t(0, 0.12) ? GRN : INK;
  const br = f >= t(0, 0.6) ? PUR : INK;
  const lim = f >= t(1, 0.4) && f < t(2, 0) ? AMB : INK;
  return (
    <>
      <Card x={100} y={90} w={1720} h={540} s={-30}>
        <QCard fr={fr} br={br} lim={lim} />
      </Card>
      <M x={1640} y={700} tex={r`=\ ?`} size={90} color={BLU} s={t(2, 0.2)} w={240} />
      <ChoicesRow y={700} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X0 = 300, U = 400, LY = 640;
  const f = useCurrentFrame();
  const slide = ease(f, t(1, 0.5), 22);
  const dx = X0 + U * (2400 / 2024);
  const px = X0 + U * (1 + (2400 / 2024 - 1) * (1 - slide));
  return (
    <>
      <M x={160} y={110} tex={r`\color{${PUR}}\left\lfloor y\right\rfloor`} size={170} s={t(0, 0.1)} w={500} />
      <Tx x={620} y={150} size={58} w={1200} s={t(0, 0.3)}>floor of <span style={{ color: PUR }}>y</span> = the greatest whole number ≤ y</Tx>
      <Sv s={t(1, 0)}>
        <line x1={X0} y1={LY} x2={X0 + 3 * U + 60} y2={LY} stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={X0 + i * U} y1={LY - 18} x2={X0 + i * U} y2={LY + 18} stroke={INK} strokeWidth={6} />)}
        {[0, 1, 2, 3].map((i) => <text key={`t${i}`} x={X0 + i * U} y={LY + 80} fontSize={52} fontWeight={800} textAnchor="middle" fill={INK}>{i}</text>)}
        <circle cx={px} cy={LY} r={20} fill={slide > 0.99 ? PUR : AMB} />
      </Sv>
      <M x={dx} y={420} tex={r`\dfrac{2400}{2024}\approx1.19`} size={56} color={AMB} s={t(1, 0.15)} o={t(1, 0.62)} w={620} align="center" />
      <M x={X0 + 780} y={400} tex={r`\left\lfloor\dfrac{2400}{2024}\right\rfloor=1`} size={64} color={PUR} s={t(1, 0.75)} w={760} />
    </>
  );
};

// ============================== try1 ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={90} w={1220} h={400} s={-30}>
      <div style={{ position: 'absolute', left: 0, top: 50, width: 1220, textAlign: 'center' }}><Tex tex={sumTex()} size={84} /></div>
    </Card>
    <ChoicesRow x={80} y={560} />
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </>
);

// ============================== sol1-pair ==============================
const TX = [220, 460, 700, 940, 1180, 1420, 1660];
const Pair: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const labs = ['1', '2', '3', '⋯', '2021', '2022', '2023'];
  return (
    <>
      {labs.map((l, i) => (
        <Tile key={i} x={TX[i]} y={320} w={i === 3 ? 100 : 200} h={96} label={l} size={52} s={-30} col={i === 3 ? 'transparent' : C.line} fill={i === 3 ? 'transparent' : C.card} />
      ))}
      <Arc x1={TX[0]} x2={TX[6]} y={310} h={120} col={GRN} s={t(0, 0.2)} />
      <Arc x1={TX[1]} x2={TX[5]} y={310} h={70} col={BLU} s={t(0, 0.6)} />
      <M x={140} y={470} tex="1+2023=2024" size={56} s={t(1, 0.15)} w={500} />
      <M x={680} y={470} tex="2+2022=2024" size={56} s={t(1, 0.35)} w={500} />
      <M x={1220} y={470} tex={r`k+(2024-k)=2024`} size={56} color={GRN} s={t(1, 0.6)} w={640} />
      <M x={140} y={640} tex={r`\dfrac{12k}{2024}+\dfrac{12(2024-k)}{2024}=\dfrac{12\cdot2024}{2024}=12`} size={64} s={t(2, 0.3)} w={1700} />
    </>
  );
};

// ============================== sol1-bits ==============================
const BASE = 760, UN = 40, W1 = 300, W2 = 700, BW = 220;
const Stack: React.FC<{ x: number; n: number; s: number; col?: string }> = ({ x, n, s, col = PUR }) => {
  const f = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const p = ease(f, s + i * 3, 8);
        return p > 0 ? <rect key={i} x={x} y={BASE - (i + 1) * UN + (1 - p) * -30 + 2} width={BW} height={UN - 4} rx={6} fill={col} fillOpacity={0.85 * p} /> : null;
      })}
    </svg>
  );
};
const Bits: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const slide = ease(f, t(2, 0.15), 30);
  const fall = ease(f, t(3, 0.1), 18);
  const FX = 1250;
  const lY0 = BASE - UN - 7.6, rY0 = BASE - 10 * UN - 32.4;
  const lx = W1 + (FX - W1) * slide, ly = lY0 + (BASE - UN - lY0) * slide;
  const rx = W2 + (FX - W2) * slide, ry = rY0 + (BASE - 32.4 - rY0) * slide;
  const op = ease(f, t(1, 0.6), 10) * (1 - fall);
  const dy = fall * 70;
  return (
    <>
      <M x={W1 + BW / 2} y={150} tex={r`\dfrac{2400}{2024}`} size={56} align="center" w={400} s={t(0, 0.5)} />
      <M x={W2 + BW / 2} y={150} tex={r`\dfrac{21888}{2024}`} size={56} align="center" w={400} s={t(0, 0.7)} />
      <Tx x={W1 + BW / 2} y={775} w={300} align="center" size={50} s={t(0, 0.15)}>k = 200</Tx>
      <Tx x={W2 + BW / 2} y={775} w={300} align="center" size={50} s={t(0, 0.35)}>k = 1824</Tx>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={120} y1={BASE} x2={1120} y2={BASE} stroke={C.line} strokeWidth={5} />
      </svg>
      <Stack x={W1} n={1} s={t(1, 0.15)} />
      <Stack x={W2} n={10} s={t(1, 0.2)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={lx} y={ly + dy} width={BW} height={7.6} rx={3} fill={AMB} opacity={op} />
        <rect x={rx} y={ry + dy} width={BW} height={32.4} rx={5} fill={AMB} opacity={op} />
      </svg>
      <M x={W1 + 20} y={615} tex={r`\approx1.19`} size={52} color={AMB} s={t(1, 0.7)} o={t(2, 0.2)} w={300} />
      <M x={W2 + BW + 20} y={340} tex={r`\approx10.81`} size={52} color={AMB} s={t(1, 0.8)} o={t(2, 0.2)} w={300} />
      <Tx x={1210} y={170} size={56} s={t(2, 0.3)} color={AMB}>bit + bit = 1</Tx>
      <M x={1210} y={265} tex={r`1+10+\text{bits}=12`} size={52} s={t(2, 0.6)} w={640} />
      <Tx x={FX + BW + 30} y={725} size={56} color={AMB} s={t(3, 0.1)} w={300}>lost: 1</Tx>
      <M x={1210} y={370} tex={r`\text{floors: }1+10=11`} size={52} s={t(3, 0.45)} w={680} />
      <M x={1210} y={450} tex={r`11=12-1`} size={52} s={t(3, 0.65)} w={680} />
      <Card x={1190} y={562} w={680} h={156} s={t(4, 0.2)} color={PUR}>
        <div style={{ padding: '14px 24px', fontSize: 48, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>pair with leftover bits: floors add up to <span style={{ color: PUR }}>11</span></div>
      </Card>
    </>
  );
};

// ============================== sol1-whole ==============================
const NX0 = 160, NS = 1600 / 2024, NY = 640;
const nx = (k: number) => NX0 + k * NS;
const Whole: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const o = t(4, 0);
  return (
    <>
      <A s={t(0, 0.2)} o={o}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {[0, 1, 2].map((i) => <rect key={i} x={160} y={BASE - (i + 1) * UN + 2} width={BW} height={UN - 4} rx={6} fill={PUR} fillOpacity={0.85} />)}
        </svg>
      </A>
      <Tx x={160} y={560} size={52} w={420} s={t(0, 0.4)} o={o} color={GRN}>nothing lost</Tx>
      <M x={620} y={140} tex={r`\dfrac{12k}{2024}=\dfrac{3k}{506}`} size={72} s={t(1, 0.1)} o={o} w={800} />
      <Chip x={1330} y={170} color={AMB} size={50} s={t(1, 0.45)} o={o}>÷ 4 top and bottom</Chip>
      <M x={620} y={375} tex={r`506=2\cdot11\cdot23`} size={64} s={t(2, 0.2)} o={o} w={700} />
      <Chip x={1180} y={385} color={AMB} size={52} s={t(2, 0.6)} o={o}>no 3</Chip>
      <M x={620} y={525} tex={r`\dfrac{3k}{506}\text{ whole}\ \Rightarrow\ k=506\times\text{something}`} size={60} s={t(3, 0.25)} o={o} w={1250} />
      {/* number line */}
      <Sv s={t(4, 0)}>
        <line x1={nx(0)} y1={NY} x2={nx(2024)} y2={NY} stroke={INK} strokeWidth={6} />
        <line x1={nx(0)} y1={NY - 18} x2={nx(0)} y2={NY + 18} stroke={INK} strokeWidth={6} />
        <circle cx={nx(2024)} cy={NY} r={16} fill={C.bg} stroke={INK} strokeWidth={6} />
        <text x={nx(0)} y={NY + 80} fontSize={48} fontWeight={800} textAnchor="middle" fill={INK}>0</text>
        <text x={nx(2024)} y={NY + 80} fontSize={48} fontWeight={800} textAnchor="middle" fill={INK}>2024</text>
      </Sv>
      {[506, 1012, 1518].map((k, i) => (
        <A key={k} s={t(4, 0.35 + i * 0.12)} dy={0}>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
            <circle cx={nx(k)} cy={NY} r={i === 1 ? 24 : 20} fill={GRN} />
            <text x={nx(k)} y={NY + 80} fontSize={52} fontWeight={900} textAnchor="middle" fill={GRN}>{k}</text>
          </svg>
        </A>
      ))}
      <Tx x={nx(2024) - 330} y={NY + 105} w={500} size={48} s={t(4, 0.7)} color={C.muted} align="left">not in the sum</Tx>
      <Arc x1={nx(506)} x2={nx(1518)} y={NY - 24} h={110} col={GRN} s={t(5, 0.1)} />
      <M x={160} y={150} tex={r`\dfrac{3\cdot506}{506}=3\qquad\dfrac{3\cdot1518}{506}=9`} size={56} s={t(5, 0.3)} w={1300} />
      <M x={160} y={320} tex={r`3+9=12`} size={64} color={GRN} s={t(5, 0.75)} w={500} />
      <M x={1000} y={300} tex={r`\dfrac{3\cdot1012}{506}=6`} size={56} s={t(6, 0.25)} w={600} />
      <Chip x={nx(1012) - 250} y={NY + 105} color={AMB} size={48} s={t(6, 0.45)} w={500}>middle, no partner</Chip>
    </>
  );
};

// ============================== sol1-count ==============================
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <M x={160} y={140} tex={r`2023-1=2022\text{ terms}`} size={60} s={t(0, 0.1)} w={900} />
      <M x={160} y={260} tex={r`2022\div2=1011\text{ pairs}`} size={60} s={t(0, 0.55)} w={900} />
      <M x={160} y={400} tex={r`1\text{ pair}\times12=12`} size={60} s={t(1, 0.2)} w={900} />
      <M x={160} y={520} tex={r`1010\text{ pairs}\times11=11110`} size={60} s={t(1, 0.55)} w={1000} />
      <M x={160} y={650} tex={r`11110+12+6`} size={72} s={t(2, 0.2)} o={t(3, 0.45)} w={800} />
      <Chip x={750} y={665} color={AMB} size={48} s={t(2, 0.6)} o={t(3, 0.4)}>6 = middle</Chip>
      <M x={160} y={650} tex={r`11110+12+6=\textcolor{${OK}}{11128}`} size={72} s={t(3, 0.45)} o={NEVER} w={1100} />
      <Answer x={1560} y={400} value="C" start={t(3, 1)} chime={CHIME} />
      <Confetti x={1560} y={400} start={t(3, 1)} seed={11128} />
    </>
  );
};

// ============================== sol1-guess ==============================
const Guess: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Pills y={150} s={-30} tick={t(1, 0.55)} />
      <M x={160} y={330} tex={r`1010\text{ pairs}\times1\text{ lost}`} size={64} s={t(0, 0.3)} w={1000} />
      <M x={160} y={470} tex={r`\text{lost: }1010>1000`} size={72} color={PUR} s={t(1, 0.3)} w={1000} />
      <M x={160} y={650} tex={r`\text{before rounding }12138,\quad\text{after }11128`} size={56} s={t(1, 0.7)} w={1500} />
    </>
  );
};

// ============================== stairs figure ==============================
const FX0 = 160, FU = 0.55, FB = 780, FH = 48;
const fx = (k: number) => FX0 + FU * k;
const STARTS = [169, 338, 506, 675, 844, 1012, 1181, 1350, 1518, 1687, 1856];
const XR = fx(2024);
const stairPath = () => {
  let d = `M ${fx(0)} ${FB}`;
  for (let v = 0; v <= 11; v++) {
    const a = v === 0 ? 0 : STARTS[v - 1];
    const b = v === 11 ? 2024 : STARTS[v];
    d += ` L ${fx(a)} ${FB - v * FH} L ${fx(b)} ${FB - v * FH}`;
  }
  return d + ` L ${fx(2024)} ${FB} Z`;
};
type FigP = { samp?: number; fill?: number; cuts?: number; glow?: number; hi?: [number, number][]; brackets?: [number, number, number][]; axis?: number };
/** layer index i (1..11); hi = [layer, frame] marks a bar with its start; brackets = [first layer, last layer, frame] */
const Fig: React.FC<FigP> = ({ samp = NEVER, fill = -100, cuts = NEVER, glow = NEVER, hi = [], brackets = [], axis = -100 }) => {
  const f = useCurrentFrame();
  const fp = ease(f, fill, 70);
  const cp = ease(f, cuts, 12);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs><clipPath id="stc"><rect x={fx(0) - 4} y={150} width={(XR - fx(0) + 8) * fp} height={700} /></clipPath></defs>
      <line x1={fx(0)} y1={FB} x2={XR + 40} y2={FB} stroke={C.muted} strokeWidth={4} />
      <line x1={fx(0)} y1={FB} x2={fx(0)} y2={FB - 12 * FH - 20} stroke={C.muted} strokeWidth={4} />
      <path d={stairPath()} fill={PUR} fillOpacity={0.34 - 0.22 * cp} clipPath="url(#stc)" />
      <line x1={fx(0)} y1={FB} x2={XR} y2={FB - 12 * FH} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={0.8} />
      {STARTS.map((s, i) => {
        const v = i + 1;
        const o = ease(f, cuts + i * 4, 8);
        return o > 0 ? <rect key={v} x={fx(s)} y={FB - v * FH + 4} width={XR - fx(s)} height={FH - 8} rx={6} fill={v % 2 ? PUR : BLU} fillOpacity={0.55 * o} /> : null;
      })}
      {[[200, 1], [700, 4], [1824, 10]].map(([k, h], i) => {
        const o = ease(f, samp + i * 12, 10);
        return o > 0 ? (
          <g key={k} opacity={o}>
            <rect x={fx(k) - 6} y={FB - h * FH} width={12} height={h * FH} fill={AMB} />
            <text x={fx(k)} y={FB - h * FH - 22} fontSize={56} fontWeight={900} textAnchor="middle" fill={AMB}>{h}</text>
          </g>
        ) : null;
      })}
      {ease(f, axis, 10) > 0 && (
        <g opacity={ease(f, axis, 10)}>
          <text x={fx(0) - 28} y={FB + 16} fontSize={52} fontWeight={800} textAnchor="end" fill={INK}>0</text>
          <text x={fx(0) - 28} y={FB - 11 * FH + 16} fontSize={52} fontWeight={800} textAnchor="end" fill={INK}>11</text>
        </g>
      )}
      {glow < NEVER && <rect x={fx(169)} y={FB - FH + 4} width={XR - fx(169)} height={FH - 8} rx={6} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, glow, 10) * (0.7 + 0.3 * Math.sin(f / 5))} />}
      {hi.map(([v, s]) => {
        const o = ease(f, s, 10);
        const st = STARTS[v - 1];
        return (
          <g key={v} opacity={o}>
            <rect x={fx(st)} y={FB - v * FH + 4} width={XR - fx(st)} height={FH - 8} rx={6} fill="none" stroke={AMB} strokeWidth={8} />
            <text x={fx(st) - 14} y={FB - v * FH + 38} fontSize={50} fontWeight={900} textAnchor="end" fill={AMB}>{st}</text>
          </g>
        );
      })}
      {brackets.map(([a, b, s], i) => {
        const o = ease(f, s, 10);
        return o > 0 ? <path key={i} d={`M ${XR + 16} ${FB - (a - 1) * FH - 6} L ${XR + 30} ${FB - (a - 1) * FH - 6} L ${XR + 30} ${FB - b * FH + 6} L ${XR + 16} ${FB - b * FH + 6}`} fill="none" stroke={AMB} strokeWidth={7} opacity={o} /> : null;
      })}
    </svg>
  );
};
const PX2 = 1350;
const Stairs: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Fig samp={t(0, 0.45)} fill={t(1, 0.15)} cuts={t(2, 0.35)} glow={t(3, 0.55)} axis={t(1, 0.5)} />
      <Tx x={PX2} y={170} size={58} w={520} s={t(0, 0.55)} o={t(3, 0)} color={AMB}>height = floor</Tx>
      <M x={PX2} y={160} tex={r`\dfrac{12k}{2024}=1`} size={56} s={t(3, 0.3)} w={520} />
      <M x={PX2} y={360} tex={r`k=\dfrac{2024}{12}=168\tfrac23`} size={56} s={t(3, 0.4)} w={540} />
      <Chip x={PX2} y={560} color={PUR} size={50} s={t(3, 0.7)}>first whole k: 169</Chip>
    </>
  );
};
const Starts: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const rows = [r`169,\ 338,\ 506`, r`675,\ 844,\ 1012`, r`1181,\ 1350,\ 1518`, r`1687,\ 1856`];
  const o1 = t(2, 0);
  return (
    <>
      <Fig fill={-100} cuts={-100} axis={-100} hi={[[2, t(0, 0.2)], [3, t(0, 0.55)]]} glow={t(2, 0.2)}
        brackets={[[1, 3, t(1, 0.15)], [4, 6, t(1, 0.35)], [7, 9, t(1, 0.55)], [10, 11, t(1, 0.75)]]} />
      <M x={PX2} y={170} tex={r`337\tfrac13\to338`} size={56} s={t(0, 0.2)} o={t(1, 0)} w={540} />
      <M x={PX2} y={300} tex={r`506\to506`} size={56} s={t(0, 0.55)} o={t(1, 0)} w={540} />
      {rows.map((tx, i) => (
        <M key={i} x={PX2} y={150 + i * 112} tex={tx} size={52} s={t(1, 0.15 + i * 0.2)} o={o1} w={500} />
      ))}
      <Chip x={PX2} y={600} color={AMB} size={48} s={t(1, 0.4)} o={o1}>+506 each row</Chip>
      <M x={PX2} y={700} tex={r`\text{next: }2024\text{ (outside)}`} size={50} color={C.muted} s={t(1, 0.8)} o={o1} w={520} />
      <M x={PX2} y={170} tex={r`2024-169=1855`} size={52} s={t(2, 0.15)} o={t(4, 0)} w={540} />
      <M x={PX2} y={290} tex={r`k=169\text{ to }2023`} size={52} s={t(2, 0.45)} o={t(4, 0)} w={540} />
      <M x={PX2} y={490} tex={r`11\cdot2024=22264`} size={52} s={t(3, 0.45)} o={t(6, 0)} w={540} />
      <Tx x={PX2} y={145} size={48} w={540} color={AMB} s={t(4, 0.1)} o={t(6, 0)}>row sums:</Tx>
      <M x={PX2} y={215} tex="1013+2531" size={52} s={t(4, 0.1)} o={t(6, 0)} w={540} />
      <M x={PX2} y={285} tex="+\,4049+3543" size={52} s={t(4, 0.25)} o={t(6, 0)} w={540} />
      <M x={PX2} y={365} tex={r`\text{starts sum: }11136`} size={52} s={t(4, 0.45)} o={t(6, 0)} w={560} />
      <M x={PX2} y={620} tex={r`22264-11136`} size={52} s={t(5, 0.2)} o={t(6, 0)} w={540} />
      <M x={PX2} y={700} tex={r`=\textcolor{${OK}}{11128}`} size={60} s={t(5, 0.5)} o={t(6, 0)} w={540} />
      <Tick x={1760} y={740} d={70} s={t(5, 0.75)} o={t(6, 0)} />
      <Card x={PX2 - 20} y={160} w={560} h={190} s={t(6, 0.2)} color={GRN}>
        <div style={{ padding: '14px 22px', fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>partners add up nicely <span style={{ color: GRN }}>→ pair</span></div>
      </Card>
      <Card x={PX2 - 20} y={400} w={560} h={190} s={t(6, 0.6)} color={BLU}>
        <div style={{ padding: '14px 22px', fontSize: 48, fontWeight: 800, lineHeight: 1.25 }}>they don't <span style={{ color: BLU }}>→ slice</span></div>
      </Card>
    </>
  );
};

// ============================== traps ==============================
const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; tex: string; notes: React.ReactNode; s: number; cross: number; extra?: React.ReactNode }> = ({ x, y, letter, value, tex, notes, s, cross, extra }) => (
  <>
    <Card x={x} y={y} w={860} h={320} s={s}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 56, fontWeight: 900 }}><span style={{ color: C.muted, fontSize: 44, marginRight: 12 }}>{letter}</span>{value}</div>
      <div style={{ position: 'absolute', left: 30, top: 84 }}><Tex tex={tex} size={52} /></div>
      <div style={{ position: 'absolute', left: 30, top: 164, fontSize: 48, fontWeight: 800, color: AMB, whiteSpace: 'nowrap' }}>{notes}</div>
      {extra}
    </Card>
    <Cross x={x + 790} y={y + 55} d={80} s={cross} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const aD = ease(f, t(3, 0.4), 16);
  return (
    <>
      <M x={960} y={95} align="center" w={1500} tex={r`1010\times11+12+6=11128`} size={50} color={C.muted} s={-30} />
      <TrapCard x={90} y={170} letter="A" value="11122" tex={r`11110+12=11122`} notes="middle 6 missing" s={t(0, 0.05)} cross={t(0, 0.85)} />
      <TrapCard x={970} y={170} letter="B" value="11127" tex={r`1011\cdot11+6=11127`} notes="506 and 1518 make 12" s={t(1, 0.05)} cross={t(1, 0.85)} />
      <TrapCard x={90} y={510} letter="D" value="11129" tex={r`11121+1+1+6=11129`} notes={<>+1 for 506 &nbsp; +1 for 1518</>} s={t(2, 0.05)} cross={t(3, 0.9)}
        extra={<>
          <svg width={860} height={300} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
            <path d="M 120 236 Q 330 290 570 236" fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - aD} />
          </svg>
          <div style={{ position: 'absolute', left: 30, top: 256, fontSize: 48, fontWeight: 800, color: GRN, opacity: aD, whiteSpace: 'nowrap' }}>one pair → only one +1</div>
        </>} />
      <TrapCard x={970} y={510} letter="E" value="11133" tex={r`1011\cdot11+12=11133`} notes="middle is 6, not 12" s={t(4, 0.05)} cross={t(4, 0.9)} />
    </>
  );
};

// ============================== variant ==============================
const VSum = r`\displaystyle\sum_{k=1}^{19}\color{${PUR}}\left\lfloor\textcolor{${INK}}{\dfrac{15k}{20}}\color{${PUR}}\right\rfloor`;
const Variant: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Card x={200} y={170} w={1520} h={520} s={-30}>
        <div style={{ position: 'absolute', left: 0, top: 36, width: 1520, textAlign: 'center', fontSize: 56, fontWeight: 700 }}>What is the value of</div>
        <div style={{ position: 'absolute', left: 0, top: 130, width: 1520, textAlign: 'center' }}><Tex tex={VSum + r`=\ ?`} size={100} /></div>
      </Card>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={80} y={90} w={1220} h={440} s={-30}>
      <div style={{ position: 'absolute', left: 0, top: 90, width: 1220, textAlign: 'center' }}><Tex tex={VSum + r`=\ ?`} size={84} /></div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1580} y={520} tick={TICK} />
  </>
);

// ============================== variant-a ==============================
const VX = (k: number) => 240 + (k - 1) * 80;
const VY = 640;
const VA: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const green = [4, 8, 12, 16];
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 19 }, (_, i) => i + 1).map((k) => {
        const g = green.includes(k) && f >= t(1, 0.6);
        const mid = k === 10 && f >= t(3, 0.1);
        return <Tile key={k} x={VX(k)} y={VY} w={74} h={74} label={String(k)} size={48} s={-30} col={g ? GRN : mid ? AMB : C.line} fill={g ? 'rgba(12,194,129,0.18)' : mid ? 'rgba(245,159,10,0.2)' : C.card} />;
      })}
      <M x={500} y={105} tex={r`\dfrac{15k}{20}+\dfrac{15(20-k)}{20}=15`} size={56} s={t(0, 0.2)} w={1100} />
      <Chip x={240} y={270} color={PUR} size={48} s={t(0, 0.7)}>with leftover bits: floors add to 14</Chip>
      <M x={240} y={372} tex={r`\dfrac{15k}{20}=\dfrac{3k}{4}`} size={56} s={t(1, 0.3)} w={600} />
      <Arc x1={VX(4)} x2={VX(16)} y={VY - 8} h={200} col={GRN} s={t(2, 0.15)} />
      <Arc x1={VX(8)} x2={VX(12)} y={VY - 8} h={60} col={BLU} s={t(2, 0.55)} />
      <M x={VX(10)} y={VY - 290} tex={r`3+12=15`} size={48} color={GRN} s={t(2, 0.3)} align="center" w={360} />
      <M x={VX(10)} y={VY - 180} tex={r`6+9=15`} size={48} color={BLU} s={t(2, 0.7)} align="center" w={360} />
      <M x={960} y={735} tex={r`18\div2=9\text{ pairs}`} size={56} s={t(2, 0.8)} o={t(3, 0.05)} align="center" w={900} />
      <M x={960} y={735} tex={r`\dfrac{150}{20}=7\tfrac12\ \to\ 7`} size={56} color={AMB} s={t(3, 0.4)} o={t(4, 0.05)} align="center" w={900} />
      <M x={960} y={735} tex={r`7\times14+2\times15+7=98+30+7`} size={56} s={t(4, 0.4)} o={t(5, 0.45)} align="center" w={1300} />
      <M x={960} y={735} tex={r`7\times14+2\times15+7=98+30+7=\textcolor{${OK}}{135}`} size={56} s={t(5, 0.5)} align="center" w={1500} />
      <Answer x={1560} y={250} value="135" start={t(5, 1)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <M x={960} y={130} tex={r`\text{fractions add to }N\text{, with leftover bits}\ \Rightarrow\ \text{floors add to }N-1`} size={56} s={t(0, 0.2)} align="center" w={1800} />
      <M x={960} y={235} tex={r`\text{both whole}\ \Rightarrow\ \text{floors add to }N`} size={56} s={t(1, 0.2)} align="center" w={1500} />
      <Chip x={960 - 330} y={345} color={AMB} size={56} s={t(1, 0.5)} w={660}>check the middle term</Chip>
      <Sv s={t(1, 0.5)}>
        <line x1={420} y1={740} x2={1500} y2={740} stroke={INK} strokeWidth={6} />
        <circle cx={960} cy={740} r={24} fill={GRN} />
      </Sv>
      <Arc x1={520} x2={1400} y={720} h={170} col={GRN} s={t(1, 0.6)} />
      <Arc x1={700} x2={1220} y={720} h={90} col={BLU} s={t(1, 0.75)} />
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pair': Pair,
  'sol1-bits': Bits,
  'sol1-whole': Whole,
  'sol1-count': Count,
  'sol1-guess': Guess,
  'sol2-stairs': Stairs,
  'sol2-starts': Starts,
  traps: Traps,
  'variant-q': Variant,
  try2: Try2,
  'variant-a': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['How much', <span key="a">is <span style={{ color: RED }}>lost?</span></span>]}>
    <div style={{ textAlign: 'center' }}>
      <Tex tex={sumTex()} size={118} />
      <div><Tex tex={r`=\ ?`} size={130} color={BLU} /></div>
    </div>
  </ThumbFrame>
);
