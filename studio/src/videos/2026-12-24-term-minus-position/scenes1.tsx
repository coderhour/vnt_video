import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer, Mark } from '../../lib/ui';
import { AM, BL, Card, ChoiceRow, CHIME, col, INK, L, mx, PillW, Sfx, Svg, Tile, TICK, VI, W, X, GR, RD } from './parts';

export const RULE = 'x_{n+1}=n+\\dfrac{1}{n-x_n}';
export const SUM30 = 'x_1+x_2+\\cdots+x_{30}';

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = (a: number, b: number) => 1 + 0.05 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a))));
  const t0 = L(scene, 0, 0.0);
  const t1 = L(scene, 0, 0.5);
  const t2 = L(scene, 1, 0);
  const q = ease(f, t2, 10);
  return (
    <>
      <Card x={120} y={190} w={780} h={470} a={2} style={{ transform: `scale(${pulse(t0 + 10, t0 + 60)})` }} border={BL}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ whiteSpace: 'nowrap' }}><Tex tex="1+2+3+\cdots+30" size={62} color={BL} /></div>
        </div>
      </Card>
      <Card x={1020} y={190} w={780} h={470} a={2} style={{ transform: `scale(${pulse(t1, t1 + 50)})` }} border={VI}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 50, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex={SUM30} size={72} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 170, textAlign: 'center', whiteSpace: 'nowrap' }}><Tex tex={RULE} size={64} color={VI} /></div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 345, textAlign: 'center' }}><Tex tex="x_1=2" size={64} /></div>
      </Card>
      <div style={{ position: 'absolute', left: 960 - 62, top: 425 - 62, width: 124, height: 124, borderRadius: '50%', background: INK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, 8, 10) }}>VS</div>
      {q > 0 && (
        <div style={{ position: 'absolute', left: 960 - 60, top: 190 - (1 - q) * 120 + 0, width: 120, textAlign: 'center', fontSize: 120, fontWeight: 900, color: AM, opacity: q }}>?</div>
      )}
    </>
  );
};

// ============================================================ question
export const QCard: React.FC<{ scene: Scene; live?: boolean }> = ({ scene, live = true }) => {
  const f = useCurrentFrame();
  const m = (i: number, t: number) => (live ? L(scene, i, t) : -99);
  const lab = (s: string) => <span style={{ display: 'inline-block', width: 150, fontSize: 40, fontWeight: 800, color: C.muted }}>{s}</span>;
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 100, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, live ? 4 : -99) }}>
        <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0' }}>{lab('Start')}<Mark on={m(0, 0.5)}><Tex tex="x_1=2" size={60} /></Mark></div>
        <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0' }}>{lab('Rule')}<span style={{ display: 'inline-block', verticalAlign: 'middle', padding: '10px 10px', borderRadius: 14, backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, m(1, 0.55), 18) * 100}% 100%`, backgroundRepeat: 'no-repeat' }}><Tex tex={RULE} size={60} /></span></div>
        <div style={{ fontSize: 52, fontWeight: 700, padding: '8px 0' }}>{lab('Find')}<Mark on={m(2, 0.45)}><Tex tex={SUM30} size={60} /></Mark></div>
      </div>
      <ChoiceRow x={80} y={640} start={(i) => (live ? [L(scene, 3, 0.1), L(scene, 3, 0.4), L(scene, 3, 0.7), L(scene, 4, 0.05), L(scene, 4, 0.5)][i] : -99)} />
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard scene={scene} />
      <Card x={1330} y={130} w={520} h={290} a={L(scene, 1, 0.75)}>
        <div style={{ padding: '26px 30px', fontSize: 44, fontWeight: 800 }}>
          <div style={{ color: C.muted, fontSize: 38 }}>the name we use</div>
          <div style={{ marginTop: 6 }}><Tex tex="\text{term } n = x_n" size={58} /></div>
          <div style={{ marginTop: 14 }}><Tex tex="\text{term } 4 = x_4" size={58} /></div>
        </div>
      </Card>
      {f < 0 && <Svg>{null}</Svg>}
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const inA = L(scene, 0, 0);
  const step1 = L(scene, 0, 0.35);
  const step2 = L(scene, 0, 0.65);
  const step3 = L(scene, 1, 0.1);
  const out = L(scene, 1, 0.55);
  const tiles = L(scene, 2, 0.05);
  const cx = (k: number) => 135 + 110 * k + 50;
  const chipIn = ease(f, inA + 4, 40);
  const outP = ease(f, out, 30);
  const mach = 1 - 0.0;
  return (
    <>
      <div style={{ position: 'absolute', left: 520, top: 130, width: 880, height: 360, boxSizing: 'border-box', borderRadius: 36, background: C.card, border: `8px solid ${C.line}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', opacity: mach * ease(f, 0, 12) }} />
      <W x={540} y={78} a={4} size={36} color={C.muted}>the machine</W>
      {/* input chip travels in, output chip travels out */}
      <div style={{ position: 'absolute', left: 150 + chipIn * 330 - (1 - chipIn) * 0, top: 240, width: 170, height: 90, borderRadius: 24, background: C.card, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, inA, 8) * (1 - ease(f, step1, 8)) }}>
        <Tex tex="x_n" size={64} />
      </div>
      <X x={960} y={225} tex="n-x_n" size={78} a={step1} b={step2} center />
      <X x={960} y={215} tex={col(VI, '\\dfrac{1}{n-x_n}')} size={72} a={step2} b={step3} center />
      <X x={960} y={215} tex={`${col(VI, '\\dfrac{1}{n-x_n}')}${col(BL, '+n')}`} size={72} a={step3} center />
      <W x={960} y={410} a={step1} b={step2} size={40} color={INK} center>n minus the term</W>
      <W x={960} y={410} a={step2} b={step3} size={40} color={VI} center>flip it</W>
      <W x={960} y={410} a={step3} size={40} color={BL} center>add n</W>
      {f >= out && (
        <div style={{ position: 'absolute', left: 1400 + outP * 150, top: 240, width: 180, height: 90, borderRadius: 24, background: C.card, border: `5px solid ${INK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, out, 8) }}>
          <Tex tex="x_{n+1}" size={60} />
        </div>
      )}
      {/* 30 empty tiles in two rows of 15, then sum = ? */}
      {range(30).map((k) => (
        <Tile key={k} cx={cx(k % 15)} cy={k < 15 ? 570 : 670} w={100} h={90} a={tiles + k * 3} />
      ))}
      <W x={960} y={735} a={tiles + 40} size={80} color={INK} center><Tex tex="\text{sum}=\;?" size={80} /></W>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} live={false} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ============================================================ sol1-terms
type R = { l: number; t: number; tex: string; y: number; hold?: boolean; size?: number };
const ROWS: R[] = [
  { l: 0, t: 0.05, tex: col(BL, 'n=1'), y: 150, size: 72 },
  { l: 0, t: 0.4, tex: 'x_1=2', y: 270, size: 72 },
  { l: 1, t: 0.05, tex: 'n-x_1=1-2=-1', y: 170 },
  { l: 1, t: 0.5, tex: `${col(VI, '\\dfrac{1}{-1}=-1')}`, y: 290 },
  { l: 2, t: 0.1, tex: `x_2=${col(BL, '1')}+(-1)=0`, y: 190 },
  { l: 3, t: 0.0, tex: col(BL, 'n=2'), y: 130 },
  { l: 3, t: 0.12, tex: '2-0=2', y: 240 },
  { l: 3, t: 0.5, tex: `x_3=${col(BL, '2')}+${col(VI, '\\dfrac12')}=2\\dfrac12`, y: 350 },
  { l: 4, t: 0.0, tex: `${col(BL, 'n=3')},\\;3-2\\dfrac12=\\dfrac12`, y: 150 },
  { l: 4, t: 0.45, tex: col(VI, '1\\div\\dfrac12=2'), y: 325 },
  { l: 4, t: 0.75, tex: `x_4=${col(BL, '3')}+2=5`, y: 510 },
  { l: 5, t: 0.0, tex: `${col(BL, 'n=4')},\\;4-5=-1`, y: 150, hold: true },
  { l: 5, t: 0.15, tex: `x_5=${col(BL, '4')}+(-1)=3`, y: 260, hold: true },
  { l: 5, t: 0.5, tex: `${col(BL, 'n=5')},\\;5-3=2`, y: 380, hold: true },
  { l: 5, t: 0.7, tex: `x_6=${col(BL, '5')}+\\dfrac12=5\\dfrac12`, y: 490, hold: true },
];
export const TERM_VALS = ['2', '0', '2\\dfrac12', '5', '3', '5\\dfrac12'];

export const SolTerms: SceneComponent = ({ scene }) => {
  const fill = [L(scene, 0, 0.55), L(scene, 2, 0.8), L(scene, 3, 0.92), L(scene, 4, 0.92), L(scene, 5, 0.35), L(scene, 5, 0.85)];
  return (
    <>
      {ROWS.map((r, i) => (
        <X key={i} x={170} y={r.y} tex={r.tex} size={r.size ?? 64} a={L(scene, r.l, r.t)} b={r.hold ? undefined : L(scene, r.l + 1, 0)} />
      ))}
      {range(6).map((k) => (
        <Tile key={k} cx={285 + 280 * k} cy={755} label={`x_${k + 1}`} tex={k < 6 && fill[k] >= 0 ? TERM_VALS[k] : undefined} a={fill[k]} />
      ))}
    </>
  );
};

// ============================================================ sol1-rows
const GX = [480, 760, 1040];
const GY = [260, 420, 580];
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const Arrow: React.FC<{ x: number; y1: number; y2: number; a: number; label: string; color?: string; op?: number }> = ({ x, y1, y2, a, label, color = INK, op = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a, 12);
  if (p <= 0) return null;
  return (
    <g opacity={p * op}>
      <line x1={x} y1={y1} x2={x} y2={lerp(y1, y2 - 10, p)} stroke={color} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${x},${y2} ${x - 14},${y2 - 22} ${x + 14},${y2 - 22}`} fill={color} />
      <text x={x + 26} y={(y1 + y2) / 2 + 17} fontSize={48} fontWeight={900} fill={color}>{label}</text>
    </g>
  );
};

export const SolRows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const trav = range(6).map((k) => L(scene, 0, 0.25 + 0.11 * k));
  const third = [L(scene, 4, 0.05), L(scene, 4, 0.15), L(scene, 4, 0.25)];
  const R3 = ['8', '6', '8\\dfrac12'];
  return (
    <>
      {range(3).map((r) => (
        <W key={r} x={210} y={GY[r] - 26} a={trav[r === 0 ? 0 : 3]} size={40} color={C.muted}>row {r + 1}</W>
      ))}
      {range(6).map((k) => {
        const p = ease(f, trav[k], 26);
        const gx = GX[k % 3];
        const gy = GY[Math.floor(k / 3)];
        return <Tile key={k} cx={lerp(285 + 280 * k, gx, p)} cy={lerp(755, gy, p)} w={lerp(250, 200, p)} h={lerp(120, 110, p)} tex={TERM_VALS[k]} a={-99} size={68} />;
      })}
      {range(3).map((k) => <Tile key={`r3${k}`} cx={GX[k]} cy={GY[2]} w={200} h={110} tex={R3[k]} a={third[k]} size={68} />)}
      <Svg>
        {range(3).map((k) => <Arrow key={k} x={GX[k] - 30} y1={GY[0] + 58} y2={GY[1] - 58} a={L(scene, 1, 0.15 + 0.25 * k)} label="+3" />)}
        {range(3).map((k) => <Arrow key={`b${k}`} x={GX[k] - 30} y1={GY[1] + 58} y2={GY[2] - 58} a={L(scene, 4, 0.35 + 0.15 * k)} label="+3" />)}
      </Svg>
      {range(3).map((k) => <W key={k} x={GX[k] - 12} y={650} a={L(scene, 4, 0.6)} size={72} color={C.muted}>⋮</W>)}
      {/* right panel */}
      <Card x={1240} y={110} w={660} h={650} a={L(scene, 2, 0)} />
      <X x={1270} y={150} tex="x_1=2\to x_4=5" size={48} a={L(scene, 2, 0.15)} b={L(scene, 3, 0)} />
      <PillW x={1730} y={152} a={L(scene, 2, 0.3)} b={L(scene, 3, 0)} color={INK}>+3</PillW>
      <X x={1270} y={260} tex={col(BL, 'n=1\\to n=4')} size={48} a={L(scene, 2, 0.55)} b={L(scene, 3, 0)} />
      <PillW x={1730} y={262} a={L(scene, 2, 0.7)} b={L(scene, 3, 0)} color={BL}>+3</PillW>
      <X x={1280} y={150} tex="1-x_1=-1" size={54} a={L(scene, 3, 0.05)} />
      <X x={1280} y={230} tex="4-x_4=-1" size={54} a={L(scene, 3, 0.2)} />
      <PillW x={1730} y={192} a={L(scene, 3, 0.3)} color={GR} size={40}>same</PillW>
      <X x={1280} y={340} tex={col(VI, '1\\div(-1)=-1')} size={54} a={L(scene, 3, 0.4)} />
      <X x={1280} y={420} tex={col(VI, '1\\div(-1)=-1')} size={54} a={L(scene, 3, 0.5)} />
      <PillW x={1730} y={382} a={L(scene, 3, 0.55)} color={GR} size={40}>same</PillW>
      <X x={1280} y={540} tex={`x_2=${col(BL, '1')}+(-1)`} size={54} a={L(scene, 3, 0.68)} />
      <X x={1280} y={620} tex={`x_5=${col(BL, '4')}+(-1)`} size={54} a={L(scene, 3, 0.78)} />
      <X x={1700} y={525} tex={col(BL, '1\\to4')} size={46} a={L(scene, 3, 0.85)} />
      <PillW x={1730} y={600} a={L(scene, 3, 0.9)} color={BL} size={40}>+3</PillW>
    </>
  );
};

// ============================================================ sol1-add
const stairX = 360;
export const SolAdd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gridOut = L(scene, 3, 0);
  const g = 1 - ease(f, gridOut, 12);
  const R3 = ['8', '6', '8\\dfrac12'];
  const tot = ['4½', '13½', '22½'];
  const totA = [L(scene, 0, 0.5), L(scene, 1, 0.2), L(scene, 1, 0.5)];
  const eq1 = L(scene, 2, 0.5);
  const rowA = (k: number) => L(scene, 3, 0.04 + 0.085 * k);
  const ans = L(scene, 5, 0.92);
  return (
    <>
      <div style={{ opacity: g }}>
        {range(3).map((r) => <W key={r} x={210} y={GY[r] - 26} a={0} size={40} color={C.muted}>row {r + 1}</W>)}
        {range(6).map((k) => <Tile key={k} cx={GX[k % 3]} cy={GY[Math.floor(k / 3)]} w={200} h={110} tex={TERM_VALS[k]} a={-99} size={68} />)}
        {range(3).map((k) => <Tile key={`r${k}`} cx={GX[k]} cy={GY[2]} w={200} h={110} tex={R3[k]} a={-99} size={68} />)}
        {range(3).map((r) => <W key={r} x={1180} y={GY[r] - 44} size={72} weight={800} color={BL} a={totA[r]}>= {tot[r]}</W>)}
        <Svg>
          <Arrow x={1250} y1={GY[0] + 52} y2={GY[1] - 56} a={L(scene, 1, 0.7)} label="+9" color={AM} />
          <Arrow x={1250} y1={GY[1] + 52} y2={GY[2] - 56} a={L(scene, 1, 0.85)} label="+9" color={AM} />
          {(() => {
            const p = ease(f, L(scene, 2, 0.05), 16);
            return p > 0 ? <path d={`M1590 ${GY[0] - 50} Q1630 ${GY[0] - 50} 1630 ${GY[0] + 10} L1630 ${(GY[0] + GY[2]) / 2 - 20} Q1630 ${(GY[0] + GY[2]) / 2} 1660 ${(GY[0] + GY[2]) / 2} Q1630 ${(GY[0] + GY[2]) / 2} 1630 ${(GY[0] + GY[2]) / 2 + 20} L1630 ${GY[2] + 40} Q1630 ${GY[2] + 100} 1590 ${GY[2] + 100}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={p} /> : null;
          })()}
        </Svg>
        {range(3).map((k) => <W key={`d${k}`} x={GX[k]} y={628} a={L(scene, 2, 0.1)} size={50} color={C.muted} center>⋮</W>)}
        <W x={1390} y={GY[0] + 58} a={L(scene, 1, 0.75)} size={44} color={C.muted}>3 + 3 + 3</W>
        <W x={1680} y={GY[1] - 30} a={L(scene, 2, 0.1)} size={52} color={INK}>10 rows</W>
        <W x={330} y={725} a={eq1} b={gridOut} size={68} weight={800}>10 × 4½ = 45</W>
        <W x={850} y={745} a={eq1 + 6} b={gridOut} size={42} color={C.muted}>ten 4½’s</W>
      </div>
      {/* staircase */}
      {range(10).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 150, top: 130 + 58 * k, height: 54, display: 'flex', alignItems: 'center', gap: 10, opacity: ease(f, rowA(k), 10), transform: `translateX(${(1 - ease(f, rowA(k), 10)) * -30}px)` }}>
          <div style={{ width: 70, fontSize: 44, fontWeight: 800, color: C.muted, textAlign: 'right', marginRight: 14 }}>{k + 1}</div>
          <div style={{ width: 130, height: 54, boxSizing: 'border-box', background: C.card, border: `4px solid ${C.line}`, borderRadius: 12, fontSize: 48, fontWeight: 900, lineHeight: '46px', textAlign: 'center' }}>4½</div>
          {range(k).map((j) => (
            <div key={j} style={{ width: 76, height: 54, background: AM, borderRadius: 12, color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: '54px', textAlign: 'center' }}>9</div>
          ))}
        </div>
      ))}
      <W x={1300} y={110} a={L(scene, 3, 0.1)} size={58} weight={800}>10 × 4½ = 45</W>
      <W x={1300} y={185} a={L(scene, 3, 0.12)} size={42} color={C.muted}>ten 4½’s</W>
      <X x={1300} y={260} tex={col(AM, '0+1+\\cdots+9=45')} size={50} a={L(scene, 4, 0.08)} />
      <X x={1300} y={365} tex={col(AM, '45\\times9=405')} size={56} a={L(scene, 4, 0.55)} />
      <W x={1300} y={450} a={L(scene, 4, 0.6)} size={42} color={C.muted}>45 nines</W>
      <X x={1300} y={520} tex={col(GR, '45+405=450')} size={64} a={L(scene, 5, 0.45)} />
      <Answer x={1620} y={750} value="C" start={ans} chime={CHIME} />
    </>
  );
};
void [Sfx, RD, mx, Tex];
