import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-tenth-power-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.green;
const RED = C.red;
const AMB = C.amber;
const MUT = '#8d9ab3';
const tc = (col: string, s: string) => T`\textcolor{${col}}{${s}}`;

// ---------- building blocks ----------
/** Absolutely positioned, fades up at `start`, fades out before `end`. */
const Item: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; bump?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, center = false, bump = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 12);
  const sc = bump ? pop(f, start) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (1 - ease(f, end - 8, 8)), transform: `${center ? 'translateX(-50%) ' : ''}translateY(${(1 - p) * 18}px) scale(${sc})`, transformOrigin: center ? '50% 50%' : '0 50%' }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ tex, size = 56, color, ...r }) => (
  <Item {...r}>
    <Tex tex={tex} size={size} color={color} />
  </Item>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ size = 42, color = C.ink, weight = 800, children, ...r }) => (
  <Item {...r}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </Item>
);

const Ok: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={GRN} />
    <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const No: React.FC<{ s?: number }> = ({ s = 54 }) => (
  <svg width={s} height={s} viewBox="0 0 54 54" style={{ display: 'block' }}>
    <circle cx={27} cy={27} r={27} fill={RED} />
    <path d="M18 18 L36 36 M36 18 L18 36" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
  </svg>
);
const Mk: React.FC<{ x: number; y: number; start: number; end?: number; ok: boolean; s?: number }> = ({ ok, s = 54, ...r }) => (
  <Item {...r} bump>
    {ok ? <Ok s={s} /> : <No s={s} />}
  </Item>
);

/** A rounded box (card / chip) with contents, absolutely positioned. */
const Box: React.FC<{ x: number; y: number; w?: number; h?: number; start: number; end?: number; color?: string; fill?: string; dashed?: boolean; center?: boolean; bump?: boolean; pad?: string; children?: React.ReactNode }> = ({
  w, h, color = C.line, fill = '#fff', dashed = false, pad = '10px 26px', children, ...r
}) => (
  <Item {...r}>
    <div style={{ width: w, height: h, boxSizing: 'border-box', background: fill, border: `${dashed ? 5 : 5}px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 24, padding: pad, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
  </Item>
);

const TopPill: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = VIO, children }) => (
  <Item x={820} y={44} start={start}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 36, fontWeight: 900 }}>{children}</div>
  </Item>
);

const PIN_FORM = T`\text{product}=n^{d/2}`;
const PinForm: React.FC<{ start?: number }> = ({ start = -100 }) => (
  <Box x={60} y={128} start={start} color={VIO} pad="4px 26px">
    <Tex tex={PIN_FORM} size={60} />
  </Box>
);
const Pin20: React.FC<{ start?: number }> = ({ start = -100 }) => (
  <Box x={1010} y={128} start={start} color={GRN} pad="4px 26px">
    <Tex tex={T`20\mid e\cdot d\ \text{for every prime}`} size={52} />
  </Box>
);

const Num: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; size?: number; color?: string; fill?: string; dashed?: boolean; tex: string; texColor?: string }> = ({
  w, h = 100, size = 60, tex, texColor, ...r
}) => (
  <Box {...r} w={w} h={h} pad="0">
    <Tex tex={tex} size={size} color={texColor} />
  </Box>
);

/** Arc between two x positions at baseline y, bulging up (or down), drawn on from `start`. */
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; start: number; end?: number; color?: string; up?: boolean }> = ({ x1, x2, y, depth, start, end = INF, color = VIO, up = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = up ? -1 : 1;
  const d = `M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + s * 2 * depth} ${x2} ${y}`;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: 1 - ease(f, end - 8, 8) }}>
      <path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - ease(f, start, 18)} />
    </svg>
  );
};

const Sfx: React.FC<{ at: number; src: string; vol?: number }> = ({ at: a, src, vol = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={src} volume={vol} />
  </Sequence>
);

// ---------- the full question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m?: [number, number, number, number] }> = ({ x, y, w, size, m = [INF, INF, INF, INF] }) => (
  <Item x={x} y={y} start={0}>
    <div style={{ width: w, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      What is the <Mark on={m[2]}>sum</Mark> of all positive integers <Mark on={m[0]}>n ≤ 500</Mark> for which the <Mark on={m[1]}>product of all positive divisors</Mark> of n is the{' '}
      <Mark on={m[1] + 40}>10th power</Mark> of an integer?
    </div>
  </Item>
);
const CHOICES = ['674', '1008', '1009', '1105', '1106'];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const strike = ease(f, at(s, 0, 0.45), 22);
  const W = 560;
  return (
    <>
      <Lbl x={960} y={140} start={0} center size={42} weight={700}>
        <span style={{ display: 'inline-block', width: 1700, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.3 }}>n ≤ 500 · the product of ALL divisors of n is a perfect 10th power · sum of all n?</span>
      </Lbl>
      <Item x={960 - W / 2} y={270} start={0}>
        <div style={{ position: 'relative', width: W, height: 220, background: '#fff', border: `6px solid ${C.line}`, borderRadius: 32, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.10)' }}>
          1008
          <div style={{ position: 'absolute', left: 20, top: 100, height: 20, width: (W - 40) * strike, background: RED, borderRadius: 10, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />
        </div>
      </Item>
      <Lbl x={960} y={510} start={at(s, 0, 0.8)} center size={42} color={RED}>
        tempting, but wrong
      </Lbl>
      <Box x={120} y={600} w={780} h={150} start={at(s, 1, 0.0)} color={GRN} fill="#f1fbf5" pad="0 20px">
        <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
          <div style={{ fontSize: 36, fontWeight: 800, color: MUT }}>the obvious rule</div>
          <div style={{ fontSize: 54, fontWeight: 900, color: GRN }}>d is a multiple of 20</div>
        </div>
      </Box>
      {[0, 1, 2].map((i) => {
        const st = at(s, 1, 0.3 + i * 0.14);
        const p = ease(f, st, 16);
        return (
          <div key={i} style={{ position: 'absolute', left: 1030 + i * 250 + (1 - p) * 500, top: 600, width: 200, height: 150, opacity: p, boxSizing: 'border-box', border: `6px dashed ${VIO}`, borderRadius: 28, background: '#fff', color: VIO, fontSize: 110, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            ?
          </div>
        );
      })}
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={160} y={150} w={1600} size={56} m={[at(s, 0, 0.5), at(s, 1, 0.3), at(s, 2, 0.4), 0]} />
    <Choices x={300} y={560} start={(i) => (i < 3 ? at(s, 3, 0.35 + i * 0.22) : at(s, 4, 0.0 + (i - 3) * 0.45))} items={CHOICES} />
  </>
);

const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <Lbl x={960} y={150} start={0} center size={42} weight={700}>
      <span style={{ display: 'inline-block', width: 1600, whiteSpace: 'normal', textAlign: 'center', lineHeight: 1.3 }}>n ≤ 500 · product of all positive divisors of n · a perfect 10th power · sum of all n</span>
    </Lbl>
    <Box x={960} y={330} start={at(s, 1, 0.45)} center color={VIO}>
      <Tex tex={T`2^{10}=1024`} size={72} />
      <span style={{ fontSize: 46, fontWeight: 800, color: VIO }}>a 10th power</span>
      <Ok s={56} />
    </Box>
    <Box x={300} y={560} start={at(s, 2, 0.15)} color={GRN} fill="#f1fbf5">
      <span style={{ fontSize: 50, fontWeight: 800 }}>
        add the <Mark on={at(s, 2, 0.3)}>n&apos;s</Mark>
      </span>
      <Ok />
    </Box>
    <Box x={1000} y={560} start={at(s, 2, 0.5)} color={RED} fill="#fff5f5">
      <span style={{ fontSize: 50, fontWeight: 800, color: MUT }}>add the products</span>
      <No />
    </Box>
  </>
);

const Pause1: SceneComponent = ({ scene: s }) => (
  <>
    <QCard x={80} y={150} w={1180} size={46} />
    <Choices x={80} y={560} start={() => 0} items={CHOICES} />
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const SolPair: SceneComponent = ({ scene: s }) => {
  const a2 = at(s, 2, 0);
  const a3 = at(s, 3, 0);
  // 12: chips centred at 560..1360, baseline y 520
  const c12 = [560, 720, 880, 1040, 1200, 1360];
  const d12 = ['1', '2', '3', '4', '6', '12'];
  const c16 = [640, 800, 960, 1120, 1280];
  const d16 = ['1', '2', '4', '8', '16'];
  return (
    <>
      <TopPill start={0}>Pair up the divisors</TopPill>
      {/* divisors of 12 */}
      {d12.map((t, i) => (
        <Num key={t} x={c12[i] - 60} y={520} w={120} start={at(s, 0, 0.25 + i * 0.03)} end={a2} tex={t} />
      ))}
      {[[0, 5, 250, 0.5], [1, 4, 170, 0.68], [2, 3, 90, 0.86]].map(([i, j, depth, t], k) => (
        <Arc key={k} x1={c12[i]} x2={c12[j]} y={520} depth={depth} start={at(s, 0, t)} end={a2} />
      ))}
      {[250, 170, 90].map((depth, k) => (
        <Eq key={k} x={960} y={520 - depth - 66} center start={at(s, 1, 0.05 + k * 0.13)} end={a2} tex="=12" size={50} color={VIO} />
      ))}
      <Eq x={960} y={660} center start={at(s, 1, 0.55)} end={a2} tex={T`1\cdot2\cdot3\cdot4\cdot6\cdot12=12\cdot12\cdot12=12^3=1728`} size={58} />
      {/* general rule */}
      <Eq x={300} y={240} start={at(s, 2, 0.05)} end={a3} tex={T`d=\text{number of divisors}`} size={60} />
      <Eq x={300} y={350} start={at(s, 2, 0.35)} end={a3} tex={T`\dfrac{d}{2}\ \text{pairs, each pair multiplies to } n`} size={60} />
      <Eq x={300} y={540} start={at(s, 2, 0.6)} end={a3} tex={T`\underbrace{n\cdot n\cdots n}_{d/2\text{ times}}=n^{d/2}`} size={60} />
      <PinForm start={at(s, 2, 0.75)} />
      {/* divisors of 16 */}
      {d16.map((t, i) => (
        <Num key={t} x={c16[i] - 60} y={540} w={120} start={at(s, 3, 0.1 + i * 0.04)} tex={t} />
      ))}
      <Box x={c16[2] - 85} y={525} w={170} h={130} start={at(s, 3, 0.8)} color={RED} dashed fill="transparent" />
      <Arc x1={c16[0]} x2={c16[4]} y={540} depth={200} start={at(s, 3, 0.38)} />
      <Arc x1={c16[1]} x2={c16[3]} y={540} depth={110} start={at(s, 3, 0.6)} />
      <Eq x={960} y={540 - 200 - 66} center start={at(s, 3, 0.5)} tex="=16" size={50} color={VIO} />
      <Eq x={960} y={540 - 110 - 66} center start={at(s, 3, 0.68)} tex="=16" size={50} color={VIO} />
      <Lbl x={960} y={672} start={at(s, 3, 0.55)} end={at(s, 3, 0.7)} center size={42} color={RED}>
        no partner
      </Lbl>
      <Eq x={960} y={668} center start={at(s, 3, 0.7)} end={at(s, 4, 0)} tex={T`4=\sqrt{16}\ \to\ \text{half a pair}`} size={46} color={RED} />
      <Eq x={960} y={730} center start={at(s, 4, 0.1)} tex={T`1\cdot2\cdot4\cdot8\cdot16=1024=16^{5/2}=2^{10}`} size={60} />
      <Mk x={c16[4] + 30} y={470} start={at(s, 4, 0.7)} ok />
    </>
  );
};

const SolRule: SceneComponent = ({ scene: s }) => {
  const a3 = at(s, 3, 0);
  const P = (x: string) => tc(VIO, x);
  const E = (x: string) => tc(GRN, x);
  return (
    <>
      <PinForm />
      <Pin20 start={at(s, 2, 0.75)} />
      <Eq x={960} y={250} center start={at(s, 0, 0.3)} tex={T`n=\cdots\,${P('p')}^{${E('e')}}\cdots`} size={90} />
      <Eq x={960} y={380} center start={at(s, 1, 0.1)} tex={T`\text{exponent of }${P('p')}\text{ in the product}=${E('e')}\cdot\dfrac{d}{2}`} size={60} />
      <Eq x={300} y={525} start={at(s, 2, 0.15)} end={a3} tex={T`${E('e')}\cdot\dfrac{d}{2}=\text{a multiple of }10`} size={58} />
      <Eq x={300} y={700} start={at(s, 2, 0.45)} end={a3} tex={T`\Rightarrow\ ${E('e')}\cdot d=\text{a multiple of }20`} size={58} />
      <Box x={960} y={640} center start={at(s, 3, 0.25)} color={GRN} fill="#f1fbf5" pad="14px 40px">
        <Tex tex={T`16=2^4:\ e=4,\ d=5\ \Rightarrow\ 4\times5=20`} size={56} />
        <Ok s={56} />
      </Box>
    </>
  );
};

const SolFive: SceneComponent = ({ scene: s }) => {
  const a5 = at(s, 5, 0);
  const L = 100;
  const R = 1000;
  return (
    <>
      <PinForm />
      <Pin20 />
      <TopPill start={0}>Where does the 5 come from?</TopPill>
      <Eq x={960} y={246} center start={at(s, 0, 0.2)} end={a5} tex={T`20=4\times${tc(AMB, '5')}`} size={62} />
      {/* left branch */}
      <Box x={L} y={340} w={800} h={490} start={at(s, 0, 0.55)} end={a5} color={RED} fill="transparent" />
      <Eq x={L + 40} y={352} start={at(s, 0, 0.6)} end={a5} tex={T`5\nmid d`} size={60} />
      <Eq x={L + 40} y={425} start={at(s, 1, 0.1)} end={a5} tex={T`5\mid\text{every }e\ \Rightarrow\ e\ge5`} size={50} />
      <Num x={L + 40} y={510} w={330} h={90} start={at(s, 1, 0.45)} end={a5} tex={T`2^5=32`} size={54} />
      <Num x={L + 410} y={510} w={350} h={90} start={at(s, 1, 0.6)} end={a5} tex={T`3^5=243`} size={54} />
      <Eq x={L + 205} y={610} center start={at(s, 2, 0.1)} end={a5} tex="d=6" size={52} />
      <Eq x={L + 585} y={610} center start={at(s, 2, 0.1)} end={a5} tex="d=6" size={52} />
      <Eq x={L + 40} y={695} start={at(s, 2, 0.45)} end={a5} tex={T`5\times6=30`} size={56} color={RED} />
      <Lbl x={L + 40} y={772} start={at(s, 2, 0.55)} end={a5} size={42} color={RED}>
        not a multiple of 20
      </Lbl>
      <Mk x={L + 335} y={495} start={at(s, 2, 0.7)} end={a5} ok={false} s={50} />
      <Mk x={L + 725} y={495} start={at(s, 2, 0.75)} end={a5} ok={false} s={50} />
      {/* right branch */}
      <Box x={R} y={340} w={820} h={490} start={at(s, 0, 0.6)} end={a5} color={GRN} fill="transparent" />
      <Eq x={R + 40} y={352} start={at(s, 0, 0.65)} end={a5} tex={T`5\mid d`} size={60} />
      <Eq x={R + 40} y={425} start={at(s, 3, 0.1)} end={a5} tex={T`d=(e_1+1)(e_2+1)\cdots`} size={50} />
      <Eq x={R + 40} y={500} start={at(s, 3, 0.3)} end={a5} tex={T`\text{some }e+1\text{ is }5\text{ or }10`} size={50} />
      <Eq x={R + 40} y={575} start={at(s, 3, 0.5)} end={a5} tex={T`e=4`} size={56} color={GRN} />
      <Mk x={R + 230} y={588} start={at(s, 3, 0.52)} end={a5} ok s={44} />
      <Eq x={R + 40} y={650} start={at(s, 3, 0.7)} end={a5} tex={T`e=9:\ 2^9=512>500`} size={52} color={RED} />
      <Mk x={R + 700} y={660} start={at(s, 3, 0.8)} end={a5} ok={false} s={44} />
      <Num x={R + 30} y={735} w={220} h={80} start={at(s, 4, 0.4)} end={a5} color={GRN} tex={T`2^4=16`} size={50} />
      <Num x={R + 270} y={735} w={220} h={80} start={at(s, 4, 0.5)} end={a5} color={GRN} tex={T`3^4=81`} size={50} />
      <Num x={R + 510} y={735} w={270} h={80} start={at(s, 4, 0.7)} end={a5} color={C.line} fill="#eef0f5" tex={T`5^4=625`} size={50} texColor={MUT} />
      {/* n = 1 */}
      <Box x={960} y={330} center start={at(s, 5, 0.35)} color={GRN} fill="#f1fbf5" pad="22px 40px">
        <Tex tex={T`n=1:\ \text{divisors }\{1\},\ \text{product }1=1^{10}`} size={60} />
        <Ok s={60} />
      </Box>
    </>
  );
};

const SolCases: SceneComponent = ({ scene: s }) => {
  const a3 = at(s, 3, 0);
  const X0 = 200;
  const X1 = 520;
  const X2 = 1290;
  const XM = 1600;
  const rows = [
    { y: 380, shape: T`m=1`, ex: T`16,\ 81`, fd: null as string | null, ok: true, st: at(s, 3, 0.25) },
    { y: 445, shape: T`m=q`, ex: T`16\cdot3=48`, fd: T`1\times2=2`, ok: false, st: at(s, 4, 0.1) },
    { y: 510, shape: T`m=q^2`, ex: T`16\cdot9=144`, fd: T`2\times3=6`, ok: false, st: at(s, 4, 0.55) },
    { y: 575, shape: T`m=qr`, ex: T`16\cdot15=240,\ 16\cdot21=336`, fd: T`1\times4=4`, ok: true, st: at(s, 5, 0.15) },
    { y: 640, shape: T`m=q^3`, ex: T`16\cdot27=432`, fd: T`3\times4=12`, ok: true, st: at(s, 6, 0.15) },
  ];
  return (
    <>
      <PinForm />
      <Pin20 />
      <Eq x={60} y={250} start={at(s, 0, 0.3)} end={a3} tex={T`n=p^4\cdot m,\ \ d=5\cdot d(m)`} size={52} />
      <Eq x={60} y={335} start={at(s, 1, 0.3)} end={a3} tex={T`p:\ 4\cdot5\cdot d(m)=20\cdot d(m)`} size={52} />
      <Mk x={800} y={350} start={at(s, 1, 0.6)} end={a3} ok s={46} />
      <Eq x={60} y={420} start={at(s, 2, 0.1)} end={a3} tex={T`\text{prime }q\text{ in }m\text{, exponent }f:`} size={52} />
      <Eq x={60} y={490} start={at(s, 2, 0.3)} end={a3} tex={T`f\cdot5\cdot\dfrac{d(m)}{2}=\text{multiple of }10`} size={52} />
      <Eq x={60} y={640} start={at(s, 2, 0.65)} end={a3} tex={T`\Rightarrow\ f\cdot d(m)=\text{multiple of }4`} size={52} />
      {/* compact reminder, then the table */}
      <Eq x={60} y={240} start={a3} tex={T`n=p^4\cdot m,\ d=5\,d(m)`} size={50} />
      <Eq x={900} y={240} start={a3} tex={T`f\cdot d(m)=\text{multiple of }4`} size={50} />
      <Lbl x={X0} y={326} start={a3} size={36} color={MUT}>shape of m</Lbl>
      <Lbl x={X1} y={326} start={a3} size={36} color={MUT}>example n</Lbl>
      <Lbl x={X2} y={326} start={a3} size={36} color={MUT}>f × d(m)</Lbl>
      {rows.map((r, i) => (
        <div key={i}>
          <Eq x={X0} y={r.y} start={r.st} tex={r.shape} size={50} />
          <Eq x={X1} y={r.y} start={r.st} tex={r.ex} size={50} />
          {r.fd && <Eq x={X2} y={r.y} start={r.st + 6} tex={r.fd} size={50} />}
          <Mk x={r.fd ? XM : X2} y={r.y + 8} start={r.st + 22} ok={r.ok} s={44} />
        </div>
      ))}
      {/* footer */}
      <Eq x={60} y={712} start={at(s, 7, 0.05)} tex={T`p=2:\ m\text{ odd},\ m\le31`} size={50} />
      <Item x={700} y={720} start={at(s, 7, 0.25)}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center', fontSize: 38, fontWeight: 800 }}>
          {[
            ['1', GRN],
            ['3, 5, 7, 11, 13, 17, 19, 23, 29, 31', RED],
            ['9, 25', RED],
            ['15, 21', GRN],
            ['27', GRN],
          ].map(([t, col], i) => (
            <span key={i} style={{ border: `4px solid ${col}`, color: col, background: '#fff', borderRadius: 16, padding: '2px 14px' }}>{t}</span>
          ))}
        </div>
      </Item>
      <Eq x={60} y={778} start={at(s, 7, 0.6)} tex={T`p=3:\ m\le6,\ 3\nmid m\ \Rightarrow\ m=2,4,5\ \to\ 162,\ 324,\ 405`} size={50} />
      <Mk x={1500} y={792} start={at(s, 7, 0.85)} ok={false} s={44} />
    </>
  );
};

const SURV = ['1', '16', '81', '240', '336', '432'];
const Answer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const bs = at(s, 1, 1.0);
  const widths = [90, 120, 120, 150, 150, 150];
  const gap = 36;
  const total = widths.reduce((a, b) => a + b, 0) + gap * 5;
  let x = 960 - total / 2;
  return (
    <>
      {SURV.map((t, i) => {
        const left = x;
        x += widths[i] + gap;
        return <Num key={t} x={left} y={230} w={widths[i]} h={110} start={at(s, 0, 0.18 + i * 0.12)} color={GRN} fill="#f1fbf5" tex={t} size={64} />;
      })}
      <Eq x={960} y={420} center start={at(s, 1, 0.1)} tex={T`1+16+81+240+336+432=${tc(GRN, '1106')}`} size={66} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 960, top: 590, transform: `translateX(-50%) scale(${pop(f, bs)})`, background: GRN, color: '#fff', borderRadius: 40, padding: '10px 70px', fontSize: 130, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          E&nbsp;&nbsp;1106
        </div>
      )}
      <Sfx at={bs} src={CHIME} />
      <Confetti x={960} y={650} start={bs} seed={7} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => (
  <>
    <Item x={820} y={44} start={0} end={at(s, 7, 0)}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 36, fontWeight: 900 }}>Shortcut: 20 divisors</div>
    </Item>
    <Item x={820} y={44} start={at(s, 7, 0)}>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: 34, fontWeight: 900 }}>Fast, but remember the exceptions</div>
    </Item>
    <Eq x={60} y={170} start={at(s, 0, 0.3)} tex={T`20\mid d\ \Rightarrow\ 10\mid\dfrac{d}{2}`} size={60} />
    <Eq x={960} y={172} start={at(s, 1, 0.2)} tex={T`n^{d/2}=\left(n^{d/20}\right)^{10}`} size={60} />
    <Lbl x={1560} y={256} start={at(s, 1, 0.5)} size={40} color={GRN} center>
      for any n
    </Lbl>
    <Eq x={60} y={325} start={at(s, 2, 0.3)} tex={T`(e_1+1)(e_2+1)\cdots=20=5\times2\times2`} size={56} />
    <Box x={60} y={430} start={at(s, 3, 0.3)} color={GRN} fill="#f1fbf5" pad="8px 24px">
      <Tex tex={T`2^4\cdot3\cdot5=240`} size={52} />
    </Box>
    <Box x={600} y={430} start={at(s, 3, 0.7)} color={GRN} fill="#f1fbf5" pad="8px 24px">
      <Tex tex={T`2^4\cdot3\cdot7=336`} size={52} />
    </Box>
    <Box x={1140} y={430} start={at(s, 4, 0.12)} color={RED} fill="#fff5f5" pad="8px 24px">
      <Tex tex={T`2^4\cdot3\cdot11=528`} size={52} />
      <No s={46} />
    </Box>
    <Box x={60} y={540} start={at(s, 4, 0.55)} color={GRN} fill="#f1fbf5" pad="8px 24px">
      <Tex tex={T`5\times4:\ 2^4\cdot3^3=432`} size={52} />
      <Ok s={46} />
    </Box>
    <Eq x={920} y={548} start={at(s, 5, 0.1)} tex={T`648,\ 810,\ 1536,\ 2^{19}\ \text{all}>500`} size={50} color={MUT} />
    <Eq x={920} y={618} start={at(s, 5, 0.5)} tex={T`40\text{ divisors: smallest is }1680`} size={50} color={MUT} />
    <Box x={60} y={705} start={at(s, 6, 0.3)} color={AMB} fill="#fff9ec" pad="8px 30px">
      <Tex tex={T`d\text{ not a multiple of }20:\ 1\ (d=1),\ 16,\ 81\ (d=5)`} size={52} />
    </Box>
  </>
);

const TrapCard: React.FC<{ y: number; start: number; letter: string; sum: string; miss: string }> = ({ y, start, letter, sum, miss }) => (
  <Box x={110} y={y} w={1700} h={120} start={start} color={RED} fill="#fff5f5" pad="0 30px">
    <div style={{ width: 70, height: 70, flex: 'none', borderRadius: '50%', background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <div style={{ width: 990, flex: 'none' }}>
      <Tex tex={sum} size={52} />
    </div>
    <div style={{ flex: 1, textAlign: 'left' }}>
      <Tex tex={miss} size={48} color={MUT} />
    </div>
  </Box>
);
const Traps: SceneComponent = ({ scene: s }) => (
  <>
    <TrapCard y={150} start={at(s, 0, 0.15)} letter="B" sum={T`1008=240+336+432`} miss={T`\text{misses }1,\ 16,\ 81`} />
    <TrapCard y={295} start={at(s, 1, 0.15)} letter="C" sum={T`1009=1+240+336+432`} miss={T`\text{misses }16,\ 81`} />
    <TrapCard y={440} start={at(s, 2, 0.15)} letter="D" sum={T`1105=16+81+240+336+432`} miss={T`\text{misses }1=1^{10}`} />
    <TrapCard y={585} start={at(s, 3, 0.15)} letter="A" sum={T`674=1+16+81+240+336`} miss={T`\text{misses }432=2^4\cdot3^3`} />
  </>
);

const VCard: React.FC<{ y?: number; mark?: number }> = ({ y = 250, mark = INF }) => (
  <Item x={160} y={y} start={0}>
    <div style={{ width: 1600, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '30px 44px', fontSize: 58, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
      What is the <Mark on={mark}>sum</Mark> of all positive integers n ≤ 75 for which the product of all positive divisors of n is a perfect 6th power?
    </div>
  </Item>
);
const Variant: SceneComponent = ({ scene: s }) => <VCard mark={at(s, 1, 0.2)} />;
const Pause2: SceneComponent = ({ scene: s }) => (
  <>
    <Item x={80} y={200} start={0}>
      <div style={{ width: 1080, whiteSpace: 'normal', background: '#fff', borderRadius: 28, padding: '26px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>
        What is the sum of all positive integers n ≤ 75 for which the product of all positive divisors of n is a perfect 6th power?
      </div>
    </Item>
    <Countdown scene={s} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const bs = at(s, 4, 1.0);
  return (
    <>
      <Eq x={80} y={140} start={at(s, 0, 0.2)} tex={T`e\cdot\dfrac{d}{2}=\text{a multiple of }6`} size={56} />
      <Eq x={80} y={285} start={at(s, 0, 0.6)} tex={T`\Rightarrow\ e\cdot d=\text{a multiple of }12`} size={56} />
      <Eq x={80} y={390} start={at(s, 1, 0.3)} tex={T`d=12:\ 60=2^2\cdot3\cdot5,\ \ 72=2^3\cdot3^2`} size={52} />
      <Mk x={1110} y={398} start={at(s, 1, 0.75)} ok s={46} />
      <Eq x={80} y={480} start={at(s, 2, 0.15)} tex={T`\text{exceptions: }1,\ \ 8=2^3,\ \ 27=3^3\ (3\times4=12)`} size={52} />
      <Mk x={1330} y={488} start={at(s, 2, 0.75)} ok s={46} />
      <Box x={80} y={580} start={at(s, 3, 0.2)} color={RED} fill="#fff5f5" pad="6px 28px">
        <Tex tex={T`64=2^6,\ d=7,\ 6\times7=42`} size={52} />
        <No s={46} />
      </Box>
      <Eq x={80} y={710} start={at(s, 4, 0.3)} tex={T`1+8+27+60+72=168`} size={64} />
      {f >= bs && (
        <div style={{ position: 'absolute', left: 1130, top: 695, transform: `scale(${pop(f, bs)})`, transformOrigin: '0 50%', background: GRN, color: '#fff', borderRadius: 30, padding: '4px 50px', fontSize: 90, fontWeight: 900 }}>168</div>
      )}
      <Sfx at={bs} src={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Box x={960} y={180} center start={at(s, 0, 0.2)} color={VIO} pad="20px 60px">
      <Tex tex={T`\text{product of divisors}=n^{d/2}`} size={80} />
    </Box>
    <Box x={960} y={400} center start={at(s, 1, 0.2)} color={GRN} fill="#f1fbf5" pad="20px 50px">
      <Tex tex={T`10\text{th power}\iff20\mid e\cdot d\ \text{for every prime}`} size={58} />
    </Box>
    <Box x={460} y={620} center start={at(s, 2, 0.15)} color={AMB} fill="#fff9ec" pad="14px 44px">
      <Tex tex={T`n=1`} size={64} />
    </Box>
    <Box x={1200} y={620} center start={at(s, 2, 0.45)} color={AMB} fill="#fff9ec" pad="14px 44px">
      <Tex tex={T`p^4\ (16,\ 81)`} size={64} />
    </Box>
    <SignOff start={at(s, 3, 0.1)} text="Try the variant again!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pair': SolPair,
  'sol1-rule': SolRule,
  'sol1-five': SolFive,
  'sol1-cases': SolCases,
  answer: Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): divisors of 16 with pair arcs, "= ?^10". No answer, no choices.
export const Thumb: React.FC = () => {
  const xs = [28, 160, 292, 424, 556]; // chip left edges (96 wide)
  const ds = ['1', '2', '4', '8', '16'];
  const cx = (i: number) => xs[i] + 48;
  const arc = (a: number, b: number, depth: number) => `M ${cx(a)} 190 Q ${(cx(a) + cx(b)) / 2} ${190 + 2 * depth} ${cx(b)} 190`;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="r" style={{ color: RED }}>1008?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 600 }}>
        {ds.map((t, i) => (
          <div key={t} style={{ position: 'absolute', left: xs[i], top: 80, width: 96, height: 110, boxSizing: 'border-box', background: '#fff', border: `6px ${i === 2 ? 'dashed' : 'solid'} ${i === 2 ? RED : VIO}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</div>
        ))}
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ position: 'absolute', left: xs[i] + 96, top: 100, width: 36, textAlign: 'center', fontSize: 40, fontWeight: 900, color: MUT }}>×</div>
        ))}
        <svg width={680} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={arc(0, 4, 130)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <path d={arc(1, 3, 66)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        </svg>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 150, fontWeight: 900, color: VIO }}>
          <Tex tex={T`=\ ?^{10}`} size={150} />
        </div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
