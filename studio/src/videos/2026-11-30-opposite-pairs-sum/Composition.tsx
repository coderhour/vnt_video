import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-opposite-pairs-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const VIO = C.violet;
const GRN = C.primary;
const OK = C.green;
const RED = C.red;
const GOLD = '#f5b301';
const GOLD_D = '#c98a00';
const SHADOW = '0 6px 20px rgba(30,40,80,0.10)';
const SUM = T`\displaystyle\sum_{k=-20}^{20}`;
const FRAC = T`\dfrac{k^2}{1+2^k}`;

// ---------- primitives ----------
const Fade: React.FC<{ x: number; y: number; start: number; end?: number; center?: boolean; dx?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end = INF, center = false, dx = 0, style, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10);
  const o = p * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateX(${center ? '-50%' : '0px'}) translate(${(1 - p) * dx}px, ${(1 - p) * 18}px)`, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ tex: string; x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; style?: React.CSSProperties }> = ({
  tex, x, y, start, end, size = 56, color = C.ink, center = false, style,
}) => (
  <Fade x={x} y={y} start={start} end={end} center={center} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Fade>
);

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, center = false, children }) => (
  <Fade x={x} y={y} start={start} end={end} center={center}>
    <span style={{ fontSize: Math.max(48, size), fontWeight: 800, color }}>{children}</span>
  </Fade>
);

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, size = 52, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; border?: string }> = ({ x, y, w, h, start, end = INF, border }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 28, background: '#fff', boxShadow: SHADOW, border: border ? `5px solid ${border}` : 'none', opacity: o }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, start, 6) }}>
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; tex: string; start: number; chime?: number; size?: number; r?: number }> = ({ x, y, tex, start, chime, size = 80, r = 130 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={chime ?? start} />
      {f >= start && (
        <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; width?: number; dash?: boolean }> = ({ x1, y1, x2, y2, start, end = INF, color = C.muted, width = 8, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex = x1 + (x2 - x1) * p;
  const ey = y1 + (y2 - y1) * p;
  const h = 26;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 8, 8) }} width={1920} height={1080}>
      <path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" strokeDasharray={dash ? '4 18' : undefined} />
      <path d={`M ${ex - h * Math.cos(ang - 0.5)} ${ey - h * Math.sin(ang - 0.5)} L ${ex} ${ey} L ${ex - h * Math.cos(ang + 0.5)} ${ey - h * Math.sin(ang + 0.5)}`} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
};

/** The big sum, split so the fraction and the limits can be highlighted on their own. */
const SumRow: React.FC<{ x: number; y: number; size: number; hiFrac?: number; hiFracEnd?: number; hiLim?: number; start?: number; tex?: [string, string] }> = ({ x, y, size, hiFrac = INF, hiFracEnd = INF, hiLim = INF, start = 0, tex = [SUM, FRAC] }) => {
  const f = useCurrentFrame();
  const a = ease(f, hiLim, 12);
  const b = ease(f, hiFrac, 12) * (1 - ease(f, hiFracEnd, 12));
  const box = (p: number): React.CSSProperties => ({ background: `rgba(12,194,129,${0.2 * p})`, borderRadius: 20, padding: '4px 14px', boxShadow: p > 0 ? `0 0 0 ${4 * p}px rgba(12,194,129,${0.55 * p})` : 'none' });
  return (
    <Fade x={x} y={y} start={start} center>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={box(a)}><Tex tex={tex[0]} size={size} /></span>
        <span style={box(b)}><Tex tex={tex[1]} size={size} /></span>
      </div>
    </Fade>
  );
};

/** Figure A: a pot of coins split 1 part | 8 parts. `fs` = font size of labels. */
const CoinSplit: React.FC<{ x: number; y: number; sp: number; r: number; popAt: (i: number) => number; divAt: number; labAt: number; fracAt?: number; fs?: number; fracSize?: number; end?: number; labels?: [React.ReactNode, React.ReactNode] }> = ({
  x, y, sp, r, popAt, divAt, labAt, fracAt, fs = 48, fracSize = 56, end = INF, labels = ['1 part', '8 parts'] }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = 1 - ease(f, end - 8, 8);
  const dp = ease(f, divAt, 16);
  const divX = x + sp / 2 + (1 - dp) * sp * 4;
  const bY = y + r + 14;
  const lp = ease(f, labAt, 12);
  const x2a = x + sp - r;
  const x2b = x + 8 * sp + r;
  return (
    <div style={{ opacity: o }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(9).map((i) => {
          const p = Math.min(1.12, pop(f, popAt(i)));
          if (f < popAt(i)) return null;
          return (
            <g key={i} transform={`translate(${x + i * sp} ${y}) scale(${p})`}>
              <circle r={r} fill={GOLD} stroke={GOLD_D} strokeWidth={Math.max(3, r / 9)} />
              <circle r={r * 0.62} fill="none" stroke={GOLD_D} strokeWidth={Math.max(2, r / 14)} opacity={0.7} />
            </g>
          );
        })}
        {dp > 0 && <line x1={divX} y1={y - r - 18} x2={divX} y2={y + r + 18} stroke={C.ink} strokeWidth={Math.max(4, r / 8)} strokeDasharray="10 8" strokeLinecap="round" />}
        <g opacity={lp}>
          <path d={`M ${x - r} ${bY} L ${x - r} ${bY + 14} L ${x + r} ${bY + 14} L ${x + r} ${bY}`} stroke={GRN} strokeWidth={Math.max(5, r / 7)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d={`M ${x2a} ${bY} L ${x2a} ${bY + 14} L ${x2b} ${bY + 14} L ${x2b} ${bY}`} stroke={VIO} strokeWidth={Math.max(5, r / 7)} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: x, top: bY + 24, transform: 'translateX(-50%)', fontSize: fs, fontWeight: 900, color: GRN, opacity: lp, whiteSpace: 'nowrap' }}>{labels[0]}</div>
      <div style={{ position: 'absolute', left: (x2a + x2b) / 2, top: bY + 24, transform: 'translateX(-50%)', fontSize: fs, fontWeight: 900, color: VIO, opacity: lp, whiteSpace: 'nowrap' }}>{labels[1]}</div>
      {fracAt !== undefined && (
        <>
          <div style={{ position: 'absolute', left: x, top: bY + 24 + fs * 1.5, transform: 'translateX(-50%)', opacity: ease(f, fracAt, 12), whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{9}{1+8}=1`} size={fracSize} /></div>
          <div style={{ position: 'absolute', left: (x2a + x2b) / 2, top: bY + 24 + fs * 1.5, transform: 'translateX(-50%)', opacity: ease(f, fracAt + 6, 12), whiteSpace: 'nowrap' }}><Tex tex={T`\dfrac{9}{1+\dfrac18}=8`} size={fracSize} /></div>
        </>
      )}
    </div>
  );
};

const Chips: React.FC<{ x: number; y: number; lit: (i: number) => number; start?: number }> = ({ x, y, lit, start = 0 }) => {
  const f = useCurrentFrame();
  const items = ['210', '420', '1,435', '2,470', '2,870'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 22, opacity: ease(f, start, 10) }}>
      {items.map((c, i) => {
        const p = ease(f, lit(i), 10);
        return (
          <div key={i} style={{ background: p > 0.5 ? '#fff' : 'rgba(255,255,255,0.6)', border: `4px solid ${p > 0.5 ? GRN : C.line}`, opacity: 0.45 + 0.55 * p, transform: `scale(${1 + 0.05 * p})`, borderRadius: 18, padding: '10px 24px', fontSize: 48, fontWeight: 800, boxShadow: p > 0.5 ? SHADOW : 'none', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const ResultChip: React.FC<{ cx: number; top: number; tex: string; start: number; end?: number; pulse?: number; size?: number; plain?: boolean }> = ({ cx, top, tex, start, end = INF, pulse = INF, size = 52, plain = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = f >= pulse && f < pulse + 24 ? 1 + 0.1 * Math.sin(((f - pulse) / 24) * Math.PI) : 1;
  return (
    <div style={{ position: 'absolute', left: cx, top, transform: `translateX(-50%) scale(${Math.min(1.08, p) * pl})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 8, 8)), background: plain ? 'transparent' : '#fff', border: plain ? 'none' : `5px solid ${OK}`, borderRadius: 24, padding: '6px 26px', boxShadow: plain ? 'none' : '0 6px 18px rgba(33,196,93,0.22)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Q: React.FC<{ y: number; size: number; start?: number }> = ({ y, size, start = 0 }) => <SumRow x={960} y={y} size={size} start={start} />;

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Q y={150} size={96} />
      <Pill x={960} y={600} start={L(0, 0.45)} end={L(0, 0.8)} color={RED} center size={72}>1,435 ?</Pill>
      <Pill x={960} y={600} start={L(0, 0.8)} color={RED} center size={72} soft>1,435 ✗ wrong!</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Lbl x={960} y={130} start={0} center color={C.muted}>What is the value of</Lbl>
      <SumRow x={960} y={215} size={88} hiFrac={L(1, 0.1)} hiFracEnd={L(2, 0.05)} hiLim={L(2, 0.1)} />
      <Fade x={960} y={760} start={L(2, 0.15)} end={L(3, 0)} center>
        <span style={{ fontSize: 48, fontWeight: 800, color: GRN }}>k = <Tex tex={T`-20,-19,\dots,19,20`} size={52} /></span>
      </Fade>
      <Chips x={960} y={640} lit={(i) => (i < 3 ? L(3, 0.1 + i * 0.28) : L(4, 0.05 + (i - 3) * 0.45))} start={L(0, 0.6)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Q y={100} size={64} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {range(41).map((i) => {
          const s = L(0, 0.02 + i * 0.011);
          if (f < s) return null;
          const col = i < 20 ? VIO : i === 20 ? C.amber : GRN;
          return <circle key={i} cx={360 + i * 30} cy={500} r={11 * Math.min(1.15, pop(f, s))} fill={col} />;
        })}
      </svg>
      <Pill x={960} y={380} start={L(0, 0.1)} color={GRN} center>41 fractions</Pill>
      <Lbl x={660} y={525} start={L(0, 0.45)} color={VIO} center>20 negative</Lbl>
      <Lbl x={960} y={525} start={L(0, 0.45)} color={C.amber} center>0</Lbl>
      <Lbl x={1260} y={525} start={L(0, 0.45)} color={GRN} center>20 positive</Lbl>
      <Eq tex={T`2^{20}=1{,}048{,}576`} x={960} y={620} start={L(0, 0.55)} size={80} center />
      <Pill x={960} y={755} start={L(1, 0.35)} color={VIO} center>exact total</Pill>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Q y={100} size={56} />
    <Chips x={960} y={330} lit={() => 0} />
    <Countdown scene={scene} seconds={5} x={960} y={690} tick={TICK} />
  </>
);

const RX = [200, 420, 640];
const Sol1Small: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const LX = 290, RXc = 870, CX = 1530;
  const pulse = L(8, 0.55);
  return (
    <>
      <Pill x={LX} y={88} start={L(0, 0.3)} color={GRN} center>k</Pill>
      <Pill x={RXc} y={88} start={L(0, 0.5)} color={VIO} center>−k</Pill>
      {/* row 1 */}
      <Eq tex={T`\dfrac{1^2}{1+2}=\dfrac13`} x={LX} y={RX[0]} start={L(1, 0.35)} center />
      <Eq tex={T`2^{-1}=\dfrac12`} x={CX} y={RX[0] + 20} start={L(2, 0.4)} end={L(4, 0.45)} size={56} color={VIO} center />
      <Eq tex={T`\dfrac{1}{1+\dfrac12}=\dfrac23`} x={RXc} y={RX[0]} start={L(3, 0.1)} size={48} center />
      <ResultChip cx={CX} top={RX[0] + 20} tex={T`\dfrac13+\dfrac23=1=1^2`} start={L(4, 0.45)} pulse={pulse} />
      {/* row 2 */}
      <Eq tex={T`\dfrac{4}{1+4}=\dfrac45`} x={LX} y={RX[1]} start={L(5, 0.05)} center />
      <Eq tex={T`2^{-2}=\dfrac14`} x={CX} y={RX[1] + 20} start={L(5, 0.3)} end={L(6, 0.35)} size={56} color={VIO} center />
      <Eq tex={T`\dfrac{4}{1+\dfrac14}=\dfrac{16}{5}`} x={RXc} y={RX[1]} start={L(5, 0.4)} size={48} center />
      <ResultChip cx={CX} top={RX[1] + 20} tex={T`\dfrac{20}{5}=4=2^2`} start={L(6, 0.35)} pulse={pulse} />
      {/* row 3 */}
      <Eq tex={T`\dfrac{9}{1+8}=1`} x={LX} y={RX[2]} start={L(7, 0.05)} center />
      <Eq tex={T`\dfrac{9}{1+\dfrac18}=8`} x={RXc} y={RX[2]} start={L(7, 0.4)} size={48} center />
      <CoinSplit x={1140} y={775} sp={44} r={16} popAt={(i) => L(7, 0.55 + i * 0.03)} divAt={L(7, 0.85)} labAt={L(7, 0.9)} fs={48} labels={['1 coin', '8 coins']} />
      <ResultChip cx={CX} top={RX[2]} tex={T`1+8=9=3^2`} start={L(8, 0.3)} pulse={pulse} />
    </>
  );
};

const Sol1Why: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const e3 = L(3, 0);
  return (
    <>
      <Pill x={80} y={150} start={L(0, 0.05)} end={e3} color={VIO} soft>the −k term</Pill>
      <Eq tex={T`\dfrac{k^2}{1+2^{-k}}\cdot\color{#7b61ff}{\dfrac{2^k}{2^k}}`} x={1060} y={125} start={L(0, 0.3)} end={e3} size={50} center />
      <Eq tex={T`(1+2^{-k})\cdot2^k=\color{#7b61ff}{2^k+1}`} x={880} y={305} start={L(1, 0.15)} end={e3} size={50} center />
      <Pill x={1330} y={300} start={L(1, 0.55)} end={e3} color={VIO} soft><span>partner: </span><Tex tex={T`\color{#7b61ff}{1+2^k}`} size={50} /></Pill>
      <Eq tex={T`\text{top: }k^2\cdot2^k\ \Rightarrow\ \dfrac{k^2\,2^k}{1+2^k}`} x={960} y={400} start={L(2, 0.15)} end={e3} size={50} center />
      <Eq tex={T`\dfrac{k^2}{1+2^k}+\dfrac{k^2\,2^k}{1+2^k}=\dfrac{k^2\color{#7b61ff}{(1+2^k)}}{\color{#7b61ff}{1+2^k}}`} x={960} y={160} start={L(3, 0.1)} size={58} center />
      <Eq tex={T`=\dfrac{k^2\,\cancel{(1+2^k)}}{\cancel{1+2^k}}=\boxed{k^2}`} x={960} y={400} start={L(4, 0.15)} size={64} center />
      <Pill x={960} y={650} start={L(4, 0.5)} color={OK} center>every pair adds to k²</Pill>
    </>
  );
};

const Sol1Add: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cx = 250;
  const ladder: [string, number][] = [[T`1^2`, 265], [T`2^2`, 380], [T`3^2`, 495], [T`\vdots`, 600], [T`20^2`, 700]];
  return (
    <>
      {ladder.map(([t, y], i) => (
        i === 3 ? (
          <Fade key={i} x={cx} y={y + 10} start={4 + i * 3} center>
            <svg width={20} height={80} viewBox="0 0 20 80">{[12, 40, 68].map((cy) => <circle key={cy} cx={10} cy={cy} r={8} fill={C.ink} />)}</svg>
          </Fade>
        ) : (
          <ResultChip key={i} cx={cx} top={y} tex={t} start={4 + i * 3} size={56} />
        )
      ))}
      <Eq tex={T`\dfrac{0^2}{1+2^0}=\dfrac{0}{2}=0`} x={1210} y={135} start={L(0, 0.3)} center />
      <Arrow x1={400} y1={490} x2={620} y2={400} start={L(1, 0.2)} color={GRN} width={7} />
      <Eq tex={T`1^2+2^2+3^2+\cdots+20^2`} x={1250} y={310} start={L(1, 0.35)} size={60} center />
      <Card x={640} y={395} w={1220} h={185} start={L(2, 0.15)} border={VIO} />
      <Eq tex={T`1^2+2^2+\cdots+n^2=\dfrac{n(n+1)(2n+1)}{6}`} x={1250} y={410} start={L(2, 0.25)} size={56} center />
      <Eq tex={T`1+4+9=14`} x={620} y={660} start={L(3, 0.3)} end={L(5, 0)} />
      <Eq tex={T`\dfrac{3\cdot4\cdot7}{6}=\dfrac{84}{6}=14`} x={1110} y={625} start={L(4, 0.15)} end={L(5, 0)} />
      <Tick x={1840} y={685} size={64} start={L(4, 0.7)} end={L(5, 0)} />
      <Eq tex={T`\dfrac{20\cdot21\cdot41}{6}`} x={1250} y={625} start={L(5, 0.15)} end={L(6, 0)} center />
      <Eq tex={T`\dfrac{20\cdot21\cdot41}{2\cdot3}=10\cdot7\cdot41`} x={1100} y={625} start={L(6, 0.15)} center />
      <Eq tex={T`20\div2=10,\quad21\div3=7`} x={1100} y={765} start={L(6, 0.4)} end={L(7, 0)} size={48} color={C.muted} />
      <Eq tex={T`=70\cdot41=2870`} x={1100} y={775} start={L(8, 0.05)} size={64} center />
      <Pill x={1500} y={600} start={L(8, 0.05)} color={OK}>E</Pill>
      <Badge x={1730} y={770} r={115} size={74} tex="2870" start={L(8, 0.05)} chime={L(8, 0.95)} />
    </>
  );
};

const TILE_W = 230, TILE_GAP = 30, TILE_X0 = 65;
const tx = (j: number) => TILE_X0 + j * (TILE_W + TILE_GAP);
const FWD = ['−20', '−19', '⋯', '0', '⋯', '19', '20'];
const BWD = ['20', '19', '⋯', '0', '⋯', '−19', '−20'];

const Tiles: React.FC<{ start: number; end?: number; cols?: number; totals?: number }> = ({ start, end = INF, cols = INF, totals = INF }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end - 8, 8));
  if (o <= 0) return null;
  const tile = (y: number, v: string, col: string) => (
    <div style={{ position: 'absolute', left: 0, top: y, width: TILE_W, height: 110, borderRadius: 22, background: v === '⋯' ? 'transparent' : '#fff', border: v === '⋯' ? 'none' : `4px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: v === '⋯' ? C.muted : C.ink, boxShadow: v === '⋯' ? 'none' : SHADOW, whiteSpace: 'nowrap' }}>
      {v === '⋯' ? '⋯' : `k = ${v}`}
    </div>
  );
  const tot = ['(-20)^2', '(-19)^2', '\\cdots', '0^2', '\\cdots', '19^2', '20^2'];
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: tx(2), top: 122, width: TILE_W, textAlign: 'center', fontSize: 48, fontWeight: 800, color: GRN }}>forward</div>
      <div style={{ position: 'absolute', left: tx(2), top: 318, width: TILE_W, textAlign: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>backward</div>
      {range(7).map((j) => (
        <div key={j} style={{ position: 'absolute', left: tx(j), top: 0 }}>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>{tile(185, FWD[j], GRN)}</div>
          <div style={{ position: 'absolute', left: 0, top: 0 }}>{tile(375, BWD[j], VIO)}</div>
          {j !== 2 && j !== 4 && (
            <div style={{ position: 'absolute', left: -12, top: 172, width: TILE_W + 24, height: 330, borderRadius: 30, border: `5px solid ${C.ink}`, opacity: 0.35 * ease(f, cols + j * 3, 10) }} />
          )}
          <div style={{ position: 'absolute', left: 0, top: 520, width: TILE_W, textAlign: 'center', opacity: ease(f, totals + j * 3, 10) }}>
            <span style={{ border: `4px solid ${OK}`, borderRadius: 20, background: '#fff', padding: '4px 18px', display: 'inline-block' }}><Tex tex={tot[j]} size={48} /></span>
          </div>
        </div>
      ))}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const barX = 990, barW = 840, barY = 190, cut = barW / 9;
  const bp = ease(f, L(2, 0.35), 16);
  return (
    <>
      {/* L1-L2: forward / backward rows, columns */}
      <Tiles start={L(0, 0.35)} end={L(2, 0)} cols={L(1, 0.15)} />
      {/* L3-L5: one column zoomed */}
      <Card x={70} y={135} w={820} h={170} start={L(2, 0.1)} end={L(5, 0)} border={GRN} />
      <Pill x={90} y={150} start={L(2, 0.15)} end={L(5, 0)} color={GRN}>k</Pill>
      <Eq tex={T`k^2\cdot\dfrac{1}{1+2^k}`} x={540} y={150} start={L(2, 0.2)} end={L(5, 0)} center />
      <Card x={70} y={330} w={820} h={170} start={L(3, 0.1)} end={L(5, 0)} border={VIO} />
      <Pill x={90} y={345} start={L(3, 0.15)} end={L(5, 0)} color={VIO}>−k</Pill>
      <Eq tex={T`k^2\cdot\dfrac{2^k}{1+2^k}`} x={540} y={345} start={L(3, 0.2)} end={L(5, 0)} center />
      <Eq tex={T`\times\dfrac{2^k}{2^k}`} x={1740} y={440} start={L(3, 0.5)} end={L(5, 0)} size={48} color={VIO} center />
      {f >= L(2, 0.35) && f < L(5, 0) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <rect x={barX} y={barY} width={cut} height={90} rx={10} fill={GRN} opacity={bp} />
          <rect x={barX + cut} y={barY} width={(barW - cut) * bp} height={90} rx={10} fill={VIO} opacity={0.9} />
          <rect x={barX} y={barY} width={barW * bp} height={90} rx={12} fill="none" stroke={C.ink} strokeOpacity={0.5} strokeWidth={5} />
        </svg>
      )}
      <Eq tex={T`k^2`} x={barX + barW / 2} y={110} start={L(2, 0.4)} end={L(5, 0)} size={56} center />
      <Lbl x={barX + cut / 2 + 40} y={292} start={L(2, 0.6)} end={L(5, 0)} color={GRN} center>1 part</Lbl>
      <Fade x={barX + cut + (barW - cut) / 2} y={292} start={L(3, 0.4)} end={L(5, 0)} center>
        <span style={{ fontSize: 48, fontWeight: 800, color: VIO }}><Tex tex={T`2^k`} size={52} /> parts</span>
      </Fade>
      <Fade x={barX + barW / 2} y={360} start={L(4, 0.2)} end={L(5, 0)} center>
        <span style={{ fontSize: 48, fontWeight: 800 }}><Tex tex={T`1+2^k`} size={52} /> parts out of <Tex tex={T`1+2^k`} size={52} /></span>
      </Fade>
      <Eq tex={T`\dfrac{1}{1+2^k}+\dfrac{2^k}{1+2^k}=1\ \Rightarrow\ \text{column}=k^2`} x={960} y={560} start={L(4, 0.3)} end={L(5, 0)} size={48} center />
      <Eq tex={T`k=0:\ \dfrac02+\dfrac02=0=0^2`} x={960} y={715} start={L(4, 0.65)} end={L(5, 0)} size={50} center />
      <Tick x={1620} y={755} start={L(4, 0.8)} end={L(5, 0)} />
      {/* L6-L8: all squares twice */}
      <Tiles start={L(5, 0.05)} end={L(8, 0)} cols={0} totals={L(5, 0.2)} />
      <Eq tex={T`2\times\text{sum}=(-20)^2+\cdots+(-1)^2+0^2+1^2+\cdots+20^2`} x={960} y={635} start={L(5, 0.45)} end={L(8, 0)} size={50} center />
      <Eq tex={T`(-k)^2=k^2\ \Rightarrow\ 2\times\text{sum}=2\,(1^2+\cdots+20^2)`} x={960} y={730} start={L(6, 0.25)} end={L(7, 0)} size={52} center />
      <Eq tex={T`2\times\text{sum}=2\times2870`} x={960} y={730} start={L(7, 0.25)} end={L(8, 0)} size={64} center />
      {/* L9-L10 */}
      <Fade x={960} y={150} start={L(8, 0.1)} center>
        <div style={{ background: OK, color: '#fff', borderRadius: 40, padding: '14px 70px', fontSize: 96, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>sum = 2870</div>
      </Fade>
      <Chime start={L(8, 0.88)} />
      <Card x={300} y={400} w={1320} h={330} start={L(9, 0.05)} border={VIO} />
      <Lbl x={960} y={425} start={L(9, 0.15)} center color={VIO}>Pick this one when…</Lbl>
      <Eq tex={T`k=-20,\dots,20\ \ \longleftrightarrow\ \ k=20,\dots,-20`} x={960} y={520} start={L(9, 0.3)} size={56} center />
      <Lbl x={960} y={640} start={L(9, 0.5)} center>the sum reads the same backward</Lbl>
    </>
  );
};

type TrapCard = { x: number; y: number; h: number; letter: string; val: string; tag: string; at: number };
const TCard: React.FC<TrapCard & { children: React.ReactNode }> = ({ x, y, h, letter, val, tag, at: s, children }) => (
  <>
    <Card x={x} y={y} w={880} h={h} start={s} border={RED} />
    <Pill x={x + 24} y={y + 18} start={s + 2} color={RED}>{letter} {val}</Pill>
    <Lbl x={x + 290} y={y + 24} start={s + 6} color={RED}>{tag}</Lbl>
    {children}
  </>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X1 = 50, X2 = 990;
  return (
    <>
      <TCard x={X1} y={125} h={270} letter="A" val="210" tag="k, not k²" at={L(0, 0.05)}>
        <Eq tex={T`1+2+3+\cdots+20=210`} x={X1 + 440} y={125 + 115} start={L(0, 0.35)} size={52} center />
      </TCard>
      <TCard x={X2} y={125} h={270} letter="B" val="420" tag="|k| over both signs" at={L(1, 0.05)}>
        <Eq tex={T`2\times(1+2+\cdots+20)=420`} x={X2 + 440} y={125 + 105} start={L(1, 0.3)} size={52} center />
        <Eq tex={T`20+\cdots+1+0+1+\cdots+20`} x={X2 + 440} y={125 + 185} start={L(1, 0.55)} size={48} color={C.muted} center />
      </TCard>
      <TCard x={X1} y={420} h={440} letter="C" val="1,435" tag="half of each pair" at={L(2, 0.05)}>
        <Eq tex={T`\dfrac12\cdot2870=1435`} x={X1 + 440} y={420 + 110} start={L(2, 0.5)} end={L(3, 0)} size={56} center />
        <CoinSplit x={X1 + 264} y={420 + 140} sp={44} r={16} popAt={(i) => L(3, 0.05 + i * 0.03)} divAt={L(3, 0.3)} labAt={L(3, 0.35)} fs={48} labels={['1', '8']} />
        <Eq tex={T`1+8=9=3^2\ \ne\ \cancel{\dfrac92}`} x={X1 + 440} y={420 + 245} start={L(3, 0.45)} size={56} center />
      </TCard>
      <TCard x={X2} y={420} h={400} letter="D" val="2,470" tag="misses 20²" at={L(4, 0.05)}>
        <Eq tex={T`1^2+\cdots+19^2=2470`} x={X2 + 440} y={420 + 110} start={L(4, 0.3)} size={52} center />
        <Eq tex={T`2870-2470=400=20^2`} x={X2 + 440} y={420 + 215} start={L(4, 0.6)} size={52} center />
        <Lbl x={X2 + 440} y={420 + 310} start={L(4, 0.75)} color={RED} center>the missing piece</Lbl>
      </TCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ks = range(11).map((i) => i - 5);
  return (
    <>
      <Lbl x={960} y={115} start={0} center color={C.muted}>Your turn!</Lbl>
      <SumRow x={960} y={170} size={76} tex={[T`\displaystyle\sum_{k=-5}^{5}`, T`\dfrac{k^2+2}{1+3^k}`]} start={L(0, 0.2)} />
      {ks.map((k, i) => {
        const mid = k === 0;
        const p = mid ? ease(f, L(1, 0.4), 12) : 0;
        return (
          <Fade key={k} x={200 + i * 150} y={560} start={L(0, 0.7)} center>
            <div style={{ width: 120, height: 90, borderRadius: 20, background: '#fff', border: `4px solid ${mid && p > 0.5 ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, boxShadow: mid && p > 0.5 ? `0 0 0 8px ${C.violetSoft}` : 'none', transform: `scale(${1 + 0.12 * p})` }}>
              {k < 0 ? `−${-k}` : k}
            </div>
          </Fade>
        );
      })}
      <Lbl x={200} y={655} start={L(0, 0.7)} center color={C.muted}>k</Lbl>
      <Pill x={200 + 5 * 150} y={680} start={L(1, 0.4)} color={VIO} center>middle term?</Pill>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <SumRow x={960} y={100} size={62} tex={[T`\displaystyle\sum_{k=-5}^{5}`, T`\dfrac{k^2+2}{1+3^k}`]} />
    <Countdown scene={scene} seconds={5} x={960} y={690} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq tex={T`\dfrac{k^2+2}{1+3^k}+\dfrac{k^2+2}{1+3^{-k}}=k^2+2`} x={120} y={150} start={L(0, 0.3)} size={56} />
      <Eq tex={T`(1^2+\cdots+5^2)+5\cdot2=55+10=65`} x={120} y={350} start={L(1, 0.25)} size={56} />
      <Eq tex={T`1+4+9+16+25=55`} x={120} y={440} start={L(1, 0.5)} size={52} color={C.muted} />
      <Eq tex={T`\dfrac{0+2}{1+3^0}=\dfrac{2}{1+1}=1`} x={120} y={560} start={L(2, 0.3)} size={56} />
      <Pill x={800} y={580} start={L(2, 0.7)} color={RED}>not 0!</Pill>
      <Badge x={1560} y={640} tex="66" start={L(4, 0.05)} chime={L(4, 0.9)} size={110} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={160} y={125} w={1600} h={250} start={L(0, 0.15)} border={GRN} />
      <Eq tex={T`\dfrac{k^2}{1+2^k}+\dfrac{k^2}{1+2^{-k}}=k^2`} x={960} y={150} start={L(0, 0.25)} size={76} center />
      <CoinSplit x={560} y={500} sp={100} r={34} popAt={(i) => L(1, 0.05 + i * 0.04)} divAt={L(1, 0.4)} labAt={L(1, 0.5)} labels={['1 part', <span key="p">2<sup style={{ fontSize: '0.7em' }}>k</sup> parts</span>]} />
      <Eq tex={T`1\text{ part}+2^k\text{ parts}=\text{the whole pot}`} x={960} y={700} start={L(1, 0.6)} size={52} center />
      <Pill x={1640} y={420} start={L(1, 0.75)} color={C.amber} center size={48}>+ middle term</Pill>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': Sol1Small,
  'sol1-why': Sol1Why,
  'sol1-add': Sol1Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the sum, big, with curved arrows linking a k tile and a −k tile. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (x: number, label: string, col: string) => (
    <div style={{ position: 'absolute', left: x, top: 440, width: 190, height: 100, borderRadius: 24, background: '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, boxShadow: SHADOW }}>{label}</div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="x" style={{ color: RED }}>1435?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 620 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 640, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
          <Tex tex={T`\displaystyle\sum_{k=-20}^{20}\dfrac{k^2}{1+2^k}`} size={112} />
        </div>
        {tile(100, 'k', GRN)}
        {tile(350, '−k', VIO)}
        <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={640} height={620} viewBox="0 0 640 620" fill="none">
          <defs>
            <marker id="ahg" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill={GRN} /></marker>
            <marker id="ahv" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 Z" fill={VIO} /></marker>
          </defs>
          <path d="M 200 552 Q 320 625 440 552" stroke={GRN} strokeWidth={10} strokeLinecap="round" markerEnd="url(#ahg)" />
          <path d="M 445 575 Q 320 690 195 575" stroke={VIO} strokeWidth={10} strokeLinecap="round" markerEnd="url(#ahv)" />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
