import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-01-hopping-around-two';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
const col = (c: string, t: string) => `\\textcolor{${c}}{${t}}`;

// ---------------------------------------------------------------- generic pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 860, box, edge, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '14px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; scale?: number }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge, scale = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px) scale(${scale})`, transformOrigin: 'left top', ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = RED, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start)})`, transformOrigin: 'left top', background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px' }}>
      {children}
    </span>
  );
};

// ---------------------------------------------------------------- the KEY
const Key: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; size?: number; start?: number; press?: number[] }> = ({ x, y, w = 460, h = 240, tex, size = 84, start = -50, press = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const k = Math.max(0, ...press.map((p) => pulse(f, p, 12)));
  return (
    <div style={{ position: 'absolute', left: x, top: y + 10 * k, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `10px solid ${GRN}`, borderRadius: 44, boxShadow: `0 ${14 - 10 * k}px 0 ${GRN_D}, 0 ${26 - 10 * k}px 34px rgba(30,40,80,0.14)`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${1 - 0.03 * k})` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** A number chip centred on (x, y); travels from (x0,y0) to (x1,y1) between frames s and s+d. */
const Chip: React.FC<{ x0: number; y0: number; x1?: number; y1?: number; s: number; d?: number; e?: number; tex: string; size?: number; color?: string; bg?: string }> = ({ x0, y0, x1 = x0, y1 = y0, s, d = 24, e, tex, size = 80, color = INK, bg = '#fff' }) => {
  const f = useCurrentFrame();
  const o = vis(f, s, e, 8, 8);
  if (o <= 0) return null;
  const p = F(f, s, d);
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', background: bg, border: `6px solid ${color}`, borderRadius: 28, padding: '6px 30px', opacity: o, whiteSpace: 'nowrap', boxShadow: '0 4px 16px rgba(30,40,80,0.1)' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
const exp = (e: number, hi: boolean) => (hi ? col(VIO, String(e)) : String(e));
const sg = (s: string, hi: boolean) => (hi ? `\\mathbin{${col(RED, s)}}` : s);
const CH: { e: number; t: string; b: string }[] = [
  { e: 20, t: '-', b: '+' },
  { e: 21, t: '-', b: '+' },
  { e: 21, t: '+', b: '-' },
  { e: 20, t: '+', b: '-' },
  { e: 19, t: '+', b: '-' },
];
const chTex = (i: number, hiE = false, hiS = false) => {
  const c = CH[i];
  return `\\dfrac{2(3^{${exp(c.e, hiE)}}${sg(c.t, hiS)}1)}{3^{${exp(c.e, hiE)}}${sg(c.b, hiS)}1}`;
};

const QCard: React.FC<{ start?: number; marks?: number[]; w?: number }> = ({ start = 0, marks = [], w = 1068 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: 80, top: 110, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 38px', boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 700 }}>
      <div>
        {M(0, <Tex tex="a_1 = 1," size={56} />)}
        <span style={{ display: 'inline-block', width: 24 }} />
        {M(1, <Tex tex="a_{n+1} = \dfrac{a_n+4}{a_n+1}" size={56} />)}
      </div>
      <div style={{ marginTop: 4 }}>
        {M(2, <>What is <Tex tex="a_{20}" size={56} /> ?</>)}
      </div>
    </div>
  );
};

const Chs: React.FC<{ y?: number; start?: number; hiE?: number; hiS?: number; only?: number }> = ({ y = 440, start = 0, hiE = 1e9, hiS = 1e9, only }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width: 1110, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: o }}>
      {CH.map((_, i) => {
        if (only !== undefined && only !== i) return null;
        const he = f >= hiE;
        const hs = f >= hiS;
        return (
          <div key={i} style={{ background: '#fff', borderRadius: 18, padding: '6px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: '4px solid transparent', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 38, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={chTex(i, he, hs)} size={48} />
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- table
type Cell = { tex: string; tex2?: string; swap?: number; color?: string };
type Col = { w: number; head: string; head2?: string; headSwap?: number; headStart: number; cells: Cell[]; starts: number[] };
const Table: React.FC<{ x: number; y: number; cols: Col[]; rowH?: number; headH?: number; rows?: number }> = ({ x, y, cols, rowH = 92, headH = 78, rows = 4 }) => {
  const f = useCurrentFrame();
  const W = cols.reduce((a, c) => a + c.w, 0);
  const H = headH + rowH * rows;
  let cx = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, background: '#fff', borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.09)' }}>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} style={{ position: 'absolute', left: 0, right: 0, top: headH + r * rowH, height: 3, background: C.line }} />
      ))}
      {cols.map((c, i) => {
        const left = cx;
        cx += c.w;
        const hs = c.head2 && c.headSwap !== undefined && f >= c.headSwap;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: 0, width: c.w, height: headH, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: vis(f, c.headStart) }}>
              <Tex tex={hs ? c.head2! : c.head} size={46} color={C.muted} />
            </div>
            {c.cells.map((cell, r) => {
              const o = vis(f, c.starts[r]);
              if (o <= 0) return null;
              const sw = cell.tex2 && cell.swap !== undefined && f >= cell.swap;
              return (
                <div key={r} style={{ position: 'absolute', left, top: headH + r * rowH, width: c.w, height: rowH, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.9 + 0.1 * pop(f, c.starts[r])})` }}>
                  <Tex tex={sw ? cell.tex2! : cell.tex} size={50} color={cell.color ?? INK} />
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- number line (maths coordinates from the brief)
const NX = (v: number) => 200 + (v - 0.5) * 560;
const NY = 520;
const TERMS = [1, 5 / 2, 13 / 7, 41 / 20, 121 / 61];
const hop = (i: number) => {
  const x1 = NX(TERMS[i]);
  const x2 = NX(TERMS[i + 1]);
  const up = i % 2 === 0;
  const h = Math.min(0.35 * Math.abs(x2 - x1), 250);
  const cy = NY + (up ? -2 * h : 2 * h);
  return `M ${x1} ${NY} Q ${(x1 + x2) / 2} ${cy} ${x2} ${NY}`;
};
const NumLine: React.FC<{ dotAt: number[]; hopAt: number[]; lab?: boolean; tick?: number; w?: number }> = ({ dotAt, hopAt, lab = true, tick = -50, w = 9 }) => {
  const f = useCurrentFrame();
  const lp: [number, number][] = [
    [NX(TERMS[0]), 600],
    [NX(TERMS[1]) + 50, 450],
    [NX(TERMS[2]) - 90, 600],
    [NX(TERMS[3]) + 70, 440],
    [NX(TERMS[4]) - 10, 700],
  ];
  return (
    <>
      <line x1={NX(0.5)} y1={NY} x2={NX(3)} y2={NY} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {[1, 3].map((v) => (
        <g key={v}>
          <line x1={NX(v)} y1={NY - 14} x2={NX(v)} y2={NY + 14} stroke={INK} strokeWidth={5} />
          <text x={NX(v)} y={NY + 62} fontSize={48} fontWeight={800} fill={C.muted} textAnchor="middle" fontFamily={NUNITO}>{v}</text>
        </g>
      ))}
      <g opacity={vis(f, tick)}>
        <line x1={NX(2)} y1={NY - 90} x2={NX(2)} y2={NY + 90} stroke={OK} strokeWidth={14} strokeLinecap="round" />
        <text x={NX(2)} y={NY - 112} fontSize={80} fontWeight={900} fill={OK} textAnchor="middle" fontFamily={NUNITO}>2</text>
      </g>
      {hopAt.map((s, i) => {
        const p = F(f, s, 22);
        if (p <= 0) return null;
        return <path key={i} d={hop(i)} fill="none" stroke={i % 2 === 0 ? VIO : BLU} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
      })}
      {TERMS.map((v, i) => {
        const s = pop(f, dotAt[i]);
        if (s <= 0.01) return null;
        const even = i % 2 === 1;
        return (
          <g key={i}>
            <circle cx={NX(v)} cy={NY} r={17 * s} fill={even ? OK : RED} stroke="#fff" strokeWidth={4} />
            {lab && (
              <g opacity={F(f, dotAt[i] + 4, 10)}>
                <line x1={NX(v)} y1={NY + (lp[i][1] > NY ? 20 : -20)} x2={lp[i][0]} y2={lp[i][1] + (lp[i][1] > NY ? -34 : 34)} stroke={C.muted} strokeWidth={3} />
                <text x={lp[i][0]} y={lp[i][1]} fontSize={52} fontWeight={900} fill={even ? '#17a24a' : RED} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO}>{`a${'₁₂₃₄₅'[i]}`}</text>
              </g>
            )}
          </g>
        );
      })}
    </>
  );
};

// ================================================================= scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const press1 = 60;
  const l1 = L(1);
  const press = f < l1 ? (f >= press1 ? 1 : 0) : f >= L(1, 0.5) ? 19 : 1;
  const k = pulse(f, L(1, 0.5), 30);
  return (
    <>
      <Key x={760} y={270} w={470} h={250} tex="\dfrac{a+4}{a+1}" size={76} press={[press1]} />
      <Chip x0={300} y0={395} x1={700} s={22} d={34} e={58} tex="1" />
      <Chip x0={1290} y0={395} x1={1560} s={press1 + 8} d={30} e={l1 - 6} tex="\dfrac52" color={GRN_D} />
      <Chip x0={300} y0={395} s={l1 + 6} e={L(1, 0.5)} tex="1" />
      <Chip x0={1560} y0={395} s={L(1, 0.62)} tex="?" size={120} color={RED} />
      <Tx x={700} y={600} start={press1 + 6} w={560} size={52} weight={800} color={C.muted}>
        <div style={{ textAlign: 'center' }}>presses: <span style={{ color: INK }}>{press}</span></div>
      </Tx>
      <div style={{ position: 'absolute', left: 1330, top: 650, opacity: F(f, L(1, 0.45)), transform: `scale(${1 + 0.18 * k})`, transformOrigin: 'center', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 84, fontWeight: 900 }}>× 19</div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard start={-30} marks={[L(1, 0.3), L(2, 0.3), L(3, 0.3)]} />
      <Chs start={L(3, 0.55)} hiE={L(4, 0.3)} hiS={L(4, 0.62)} />
      <Key x={1290} y={150} w={520} h={250} tex="\dfrac{a+4}{a+1}" size={70} start={-30} />
      <Tx x={1290} y={430} start={L(2, 0.3)} w={520} size={50}><div style={{ textAlign: 'center' }}>next term = key(term)</div></Tx>
      <Tx x={1290} y={600} start={L(4, 0.3)} w={560} size={50} box><span style={{ color: VIO }}>exponents</span> and <span style={{ color: RED }}>± signs</span> differ</Tx>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const xs = [190, 560, 930, 1500];
  const labs = ['a_1', 'a_2', '\\cdots', 'a_{20}'];
  const yy = 650;
  const p = F(f, L(1, 0.3), 40);
  return (
    <>
      <QCard start={-30} marks={[-30, -30, -30]} w={1068} />
      <Key x={1290} y={150} w={520} h={250} tex="\dfrac{a+4}{a+1}" size={70} start={-30} press={[L(0, 0.5)]} />
      <Eq x={80} y={405} start={L(0, 0.3)} tex={'\\dfrac{1+4}{1+1} = \\dfrac{5}{2}'} size={56} box />
      <Tx x={520} y={450} start={L(0, 0.55)} w={600} size={50}>= a<sub>2</sub>: one press</Tx>
      <Stage>
        {xs.slice(0, 3).map((x, i) => (
          <g key={i} opacity={F(f, L(1, 0.05 + i * 0.1))}>
            <line x1={x + 100} y1={yy} x2={xs[i + 1] - 100} y2={yy} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${xs[i + 1] - 100},${yy} ${xs[i + 1] - 130},${yy - 18} ${xs[i + 1] - 130},${yy + 18}`} fill={INK} />
          </g>
        ))}
        <g opacity={p}>
          <path d={`M ${xs[0] + 40} ${yy + 80} Q ${xs[0] + 40} ${yy + 100} ${xs[0] + 60} ${yy + 100} L ${(xs[0] + xs[3]) / 2 - 20} ${yy + 100} L ${(xs[0] + xs[3]) / 2} ${yy + 120} L ${(xs[0] + xs[3]) / 2 + 20} ${yy + 100} L ${xs[3] - 60} ${yy + 100} Q ${xs[3] - 40} ${yy + 100} ${xs[3] - 40} ${yy + 80}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Stage>
      {xs.map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 90, top: yy - 62, width: 180, height: 124, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', borderRadius: 26, boxShadow: '0 4px 16px rgba(30,40,80,0.1)', border: `5px solid ${i === 3 ? GRN : C.line}`, opacity: F(f, L(1, i * 0.1)) }}>
          <Tex tex={labs[i]} size={64} />
        </div>
      ))}
      <Tx x={xs[0] + 150} y={yy + 125} start={L(1, 0.3)} w={xs[3] - xs[0] - 300} size={54} color={VIO}><div style={{ textAlign: 'center' }}>19 presses</div></Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard start={-30} marks={[-30, -30, -30]} w={1068} />
    <Chs start={-30} />
    <Countdown scene={scene} seconds={5} x={1530} y={560} tick={TICK} />
  </>
);

// ---- solution 1
const Sol1Table: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const ps = ['1', '5', '13', '41'];
  const qs = ['1', '2', '7', '20'];
  const rs = [L(3, 0.1), L(3, 0.34), L(3, 0.58), L(3, 0.8)];
  const cols: Col[] = [
    { w: 110, head: 'n', headStart: L(0, 0.4), cells: ['1', '2', '3', '4'].map((t) => ({ tex: t })), starts: rs },
    { w: 170, head: 'p', headStart: L(0, 0.4), cells: ps.map((t) => ({ tex: t, color: GRN_D })), starts: rs },
    { w: 170, head: 'q', headStart: L(0, 0.4), cells: qs.map((t) => ({ tex: t, color: VIO })), starts: rs },
  ];
  const hiTop = L(2, 0.25);
  const hiBot = L(2, 0.6);
  const f = useCurrentFrame();
  return (
    <>
      <Table x={80} y={130} cols={cols} />
      <Tx x={80} y={600} start={L(0, 0.2)} w={450} size={46} color={C.muted}><div style={{ textAlign: 'center' }}>top <span style={{ color: GRN_D }}>p</span> · bottom <span style={{ color: VIO }}>q</span></div></Tx>
      <Eq x={600} y={130} start={L(1, 0.15)} tex={'a_{\\text{next}} = \\dfrac{\\dfrac pq + 4}{\\dfrac pq + 1}'} size={56} />
      <Eq x={1160} y={130} start={L(1, 0.5)} tex={'= \\dfrac{\\left(\\dfrac pq + 4\\right)\\!\\cdot q}{\\left(\\dfrac pq + 1\\right)\\!\\cdot q}'} size={56} />
      <Pill x={1160} y={485} start={L(1, 0.5)} color={VIO} size={48}>× q top and bottom</Pill>
      <Eq x={600} y={500} start={L(1, 0.85)} tex={`= \\dfrac{${f >= hiTop ? col(GRN_D, 'p+4q') : 'p+4q'}}{${f >= hiBot ? col(VIO, 'p+q') : 'p+q'}}`} size={64} box />
      <Tx x={1100} y={590} start={hiTop} w={500} size={48} color={GRN_D}>← new top</Tx>
      <Tx x={1100} y={680} start={hiBot} w={500} size={48} color={VIO}>← new bottom</Tx>
    </>
  );
};

const Sol1Pattern: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ps = ['1', '5', '13', '41'];
  const qs = ['1', '2', '7', '20'];
  const s2 = ['1+2', '5+4', '13+14', '41+40'];
  const v2 = ['3', '9', '27', '81'];
  const s3 = ['1-2', '5-4', '13-14', '41-40'];
  const v3 = ['-1', '1', '-1', '1'];
  const r0 = [-30, -30, -30, -30];
  const cA = [L(0, 0.45), L(0, 0.58), L(0, 0.7), L(0, 0.82)];
  const cB = [L(2, 0.35), L(2, 0.5), L(2, 0.65), L(2, 0.8)];
  const cols: Col[] = [
    { w: 100, head: 'n', headStart: -30, cells: ['1', '2', '3', '4'].map((t) => ({ tex: t })), starts: r0 },
    { w: 140, head: 'p', headStart: -30, cells: ps.map((t) => ({ tex: t, color: GRN_D })), starts: r0 },
    { w: 140, head: 'q', headStart: -30, cells: qs.map((t) => ({ tex: t, color: VIO })), starts: r0 },
    { w: 340, head: 'p+2q', head2: '3^{n}', headSwap: L(1, 0.4), headStart: L(0, 0.3), cells: v2.map((v, i) => ({ tex: `${s2[i]}=${v}`, tex2: `${v}=3^{${i + 1}}`, swap: L(1, 0.3 + i * 0.12) })), starts: cA },
    { w: 360, head: 'p-2q', head2: '(-1)^{n}', headSwap: L(3, 0.4), headStart: L(2, 0.2), cells: v3.map((v, i) => ({ tex: `${s3[i]}=${v}`, tex2: `${v}=(-1)^{${i + 1}}`, swap: L(3, 0.3 + i * 0.15), color: i % 2 === 0 ? RED : '#17a24a' })), starts: cB },
  ];
  return (
    <>
      <Table x={80} y={120} cols={cols} />
      <Tx x={1290} y={170} start={L(1, 0.5)} end={L(2, 0.3)} w={560} size={52} box><div style={{ textAlign: 'center' }}>term <b>n</b> → <Tex tex="3^{n}" size={56} /></div></Tx>
      <Tx x={1290} y={170} start={L(3, 0.5)} w={560} size={48} box><div style={{ textAlign: 'center' }}>even: <span style={{ color: '#17a24a' }}>+1</span> · odd: <span style={{ color: RED }}>−1</span></div></Tx>
      <Eq x={80} y={600} start={L(4, 0.25)} tex={'(p+4q) + 2(p+q) = 3p + 6q = 3(p+2q)'} size={56} />
      <Eq x={80} y={715} start={L(5, 0.25)} tex={'(p+4q) - 2(p+q) = -p + 2q = -(p-2q)'} size={56} />
      <Pill x={1420} y={610} start={L(4, 0.6)} color={VIO}>× 3 each press</Pill>
      <Pill x={1420} y={725} start={L(5, 0.6)} color={BLU}>flips sign</Pill>
      <div style={{ display: f < 0 ? 'block' : 'none' }} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = endOf(scene, 5);
  const dOn = F(f, done - 12, 10);
  return (
    <>
      <Eq x={80} y={120} start={L(0, 0.2)} tex={'p + 2q = 3^{20}'} size={60} />
      <Eq x={80} y={215} start={L(0, 0.65)} tex={'p - 2q = 1'} size={60} />
      <Eq x={900} y={120} start={L(1, 0.3)} tex={'\\text{add: } 2p = 3^{20} + 1'} size={60} />
      <Eq x={900} y={215} start={L(2, 0.3)} tex={'\\text{subtract: } 4q = 3^{20} - 1'} size={60} />
      <Eq x={80} y={340} start={L(3, 0.15)} tex={'\\dfrac pq = \\dfrac{(3^{20}+1)/2}{(3^{20}-1)/4}'} size={60} />
      <Eq x={1200} y={400} start={L(3, 0.65)} tex={'\\tfrac12 \\div \\tfrac14 = 2'} size={64} box />
      <Eq x={80} y={590} start={L(4, 0.5)} tex={'a_{20} = \\dfrac{2(3^{20}+1)}{3^{20}-1}'} size={64} box edge={dOn > 0 ? OK : undefined} />
      {dOn > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 590, background: OK, color: '#fff', borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, opacity: dOn, transform: `scale(${0.9 + 0.1 * pop(f, done - 12)})`, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 44, fontWeight: 900 }}>D</span>
          <Tex tex={chTex(3)} size={48} color="#fff" />
          <span style={{ fontSize: 48, fontWeight: 900 }}>✓</span>
        </div>
      )}
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const Sol2Still: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Key x={80} y={120} w={420} h={210} tex="\dfrac{a+4}{a+1}" size={58} press={[L(1, 0.2), L(2, 0.2)]} />
      <Chip x0={640} y0={225} s={L(0, 0.5)} e={L(1, 0.05)} tex="a" size={70} />
      <Chip x0={880} y0={225} s={L(0, 0.7)} e={L(1, 0.05)} tex="a\,?" size={70} color={GRN_D} />
      <Chip x0={640} y0={225} s={L(1, 0.05)} e={L(2, 0.05)} tex="2" color={OK} size={70} />
      <Chip x0={880} y0={225} s={L(1, 0.4)} e={L(2, 0.05)} tex="2" color={OK} size={70} />
      <Chip x0={640} y0={225} s={L(2, 0.05)} tex="-2" color={VIO} size={70} />
      <Chip x0={880} y0={225} s={L(2, 0.4)} tex="-2" color={VIO} size={70} />
      <Eq x={80} y={350} start={L(1, 0.45)} tex={col(OK, '\\dfrac{2+4}{2+1} = \\dfrac63 = 2')} size={64} box edge={OK} />
      <Eq x={900} y={350} start={L(2, 0.45)} tex={col(VIO, '\\dfrac{-2+4}{-2+1} = \\dfrac{2}{-1} = -2')} size={64} box edge={VIO} />
      <Eq x={80} y={690} start={L(3, 0.3)} tex={'\\dfrac{a+4}{a+1} = a \\;\\Rightarrow\\; a + 4 = a^2 + a \\;\\Rightarrow\\; a^2 = 4'} size={56} />
      <Pill x={80} y={560} start={L(1, 0.7)} color={OK}>2 stays 2</Pill>
      <Pill x={900} y={560} start={L(2, 0.7)} color={VIO}>−2 stays −2</Pill>
    </>
  );
};

const Sol2Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lx = (v: number) => 1480 + 120 * v;
  const ly = 290;
  const a = 1;
  return (
    <>
      <Eq x={80} y={115} start={L(0, 0.2)} tex={'r = \\dfrac{a-2}{a+2}'} size={64} box />
      <Eq x={80} y={310} end={L(4, 0.1)} start={L(1, 0.25)} tex={'a_{\\text{next}} - 2 = \\dfrac{2-a}{a+1}'} size={56} />
      <Eq x={80} y={470} end={L(4, 0.1)} start={L(2, 0.25)} tex={'a_{\\text{next}} + 2 = \\dfrac{3(a+2)}{a+1}'} size={56} />
      <Eq x={880} y={420} start={L(3, 0.3)} tex={'r_{\\text{next}} = \\dfrac{2-a}{\\cancel{a+1}} \\div \\dfrac{3(a+2)}{\\cancel{a+1}}'} size={52} />
      <Eq x={880} y={580} start={L(3, 0.6)} tex={'= -\\dfrac13\\cdot\\dfrac{a-2}{a+2} = -\\dfrac13\\, r'} size={56} />
      <Eq x={80} y={330} start={L(4, 0.25)} tex={'r_1 = \\dfrac{1-2}{1+2} = -\\dfrac13'} size={56} />
      <Eq x={80} y={520} start={L(5, 0.25)} tex={`r_{20} = \\left(-\\dfrac13\\right)^{${f >= L(5, 0.6) ? col(VIO, '20') : '20'}} = \\dfrac{1}{3^{20}}`} size={56} />
      <Stage>
        <g opacity={vis(f, L(0, 0.35))}>
          <line x1={lx(-3)} y1={ly} x2={lx(3)} y2={ly} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {[-2, 2].map((v) => <line key={v} x1={lx(v)} y1={ly - 40} x2={lx(v)} y2={ly + 40} stroke={v === 2 ? OK : VIO} strokeWidth={12} strokeLinecap="round" />)}
          <circle cx={lx(a)} cy={ly} r={16} fill={RED} stroke="#fff" strokeWidth={4} />
          <text x={lx(2)} y={ly + 90} fontSize={52} fontWeight={900} fill={OK} textAnchor="middle" fontFamily={NUNITO}>2</text>
          <text x={lx(-2)} y={ly + 90} fontSize={52} fontWeight={900} fill={VIO} textAnchor="middle" fontFamily={NUNITO}>−2</text>
          <text x={lx(a)} y={ly + 90} fontSize={52} fontWeight={900} fill={RED} textAnchor="middle" fontFamily={NUNITO}>a</text>
          <line x1={lx(a)} y1={ly - 62} x2={lx(2)} y2={ly - 62} stroke={OK} strokeWidth={12} strokeLinecap="round" />
          <line x1={lx(-2)} y1={ly - 100} x2={lx(a)} y2={ly - 100} stroke={VIO} strokeWidth={12} strokeLinecap="round" />
        </g>
      </Stage>
      <Tx x={1320} y={122} start={L(0, 0.6)} w={300} size={48} color={VIO}>gap to −2</Tx>
      <Tx x={1640} y={150} start={L(0, 0.75)} w={240} size={48} color={'#17a24a'}>gap to 2</Tx>
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const done = endOf(scene, 3);
  const dOn = F(f, done - 12, 10);
  return (
    <>
      <Eq x={80} y={120} start={L(0, 0.2)} tex={'\\dfrac{a-2}{a+2} = \\dfrac{1}{3^{20}}'} size={60} />
      <Eq x={800} y={150} start={L(0, 0.65)} tex={'\\Rightarrow\\; 3^{20}(a-2) = a+2'} size={60} />
      <Eq x={80} y={320} start={L(1, 0.2)} tex={`${col(GRN_D, '3^{20}a - a')} = ${col(VIO, '2\\cdot3^{20} + 2')}`} size={60} />
      <Eq x={80} y={440} start={L(2, 0.25)} tex={'a\\,(3^{20}-1) = 2\\,(3^{20}+1)'} size={60} />
      <Eq x={80} y={570} start={L(3, 0.0)} tex={'a_{20} = \\dfrac{2(3^{20}+1)}{3^{20}-1}'} size={64} box edge={dOn > 0 ? OK : undefined} />
      {dOn > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 590, background: OK, color: '#fff', borderRadius: 18, padding: '8px 22px', display: 'flex', alignItems: 'center', gap: 12, opacity: dOn, transform: `scale(${0.9 + 0.1 * pop(f, done - 12)})`, whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 44, fontWeight: 900 }}>D</span>
          <Tex tex={chTex(3)} size={48} color="#fff" />
          <span style={{ fontSize: 48, fontWeight: 900 }}>✓</span>
        </div>
      )}
      <Pill x={860} y={760} start={L(4, 0.3)} color={VIO} size={46}>Rule = fraction → find still points</Pill>
      <Chime at={done} />
    </>
  );
};

// ---- traps
const TrapCard: React.FC<{ x: number; y: number; start: number; i: number; tag: string; tag2?: string; swap?: number }> = ({ x, y, start, i, tag, tag2, swap }) => {
  const f = useCurrentFrame();
  const o = vis(f, start);
  if (o <= 0) return null;
  const t = tag2 && swap !== undefined && f >= swap ? tag2 : tag;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 180, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, padding: '0 24px', display: 'flex', alignItems: 'center', gap: 16, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <span style={{ color: RED, fontSize: 60, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={chTex(i)} size={52} />
      <span style={{ flex: 1 }} />
      <span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 44, fontWeight: 900 }}>{t}</span>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sh = F(f, L(1, 0.0), 20);
  const sc = 1 - 0.46 * sh;
  const dots = [L(0, 0.08), L(0, 0.28), L(0, 0.43), L(0, 0.58), L(0, 0.72)];
  const hops = [L(0, 0.2), L(0, 0.36), L(0, 0.51), L(0, 0.66)];
  const lab = L(0, 0.8);
  return (
    <>
      <Stage>
        <g transform={`translate(${20 * sh}, ${-60 * sh + 0}) scale(${sc})`} style={{ transformOrigin: '0 0' }}>
          <NumLine dotAt={dots} hopAt={hops} tick={L(0, 0.02)} lab={sh < 0.5} />
          <g opacity={F(f, lab, 14) * (1 - sh)}>
            <text x={NX(0.5) + 20} y={780} fontSize={52} fontWeight={900} fill={RED} fontFamily={NUNITO}>odd: below 2</text>
            <text x={NX(3) - 20} y={780} fontSize={52} fontWeight={900} fill="#17a24a" textAnchor="end" fontFamily={NUNITO}>even: above 2</text>
          </g>
        </g>
      </Stage>
      <Tx x={1060} y={130} start={L(1, 0.2)} end={L(2, 0.0)} w={800} size={46} box edge={RED}>
        <Tex tex={'\\dfrac{3^{20}-1}{3^{20}+1} < 1 \\;\\Rightarrow\\; \\text{A} < 2'} size={50} />
        <div style={{ fontSize: 44, marginTop: 10 }}>but term 20 is even: above 2</div>
      </Tx>
      <Tx x={1060} y={130} start={L(2, 0.2)} end={L(3, 0.0)} w={800} size={48} box edge={RED}>
        B is <Tex tex="a_{21}" size={54} />: below 2 too.<br />20 presses, not 19.
      </Tx>
      <Tx x={1060} y={130} start={L(3, 0.25)} end={L(4, 0.0)} w={800} size={48} box edge={RED}>
        Right signs, but the <span style={{ color: VIO }}>power</span> is off by one.
      </Tx>
      <Tx x={1060} y={130} start={L(4, 0.2)} end={L(5, 0.0)} w={800} size={52} box edge={VIO}>
        <div><Tex tex={'\\text{term } n \\leftrightarrow 3^{n}'} size={54} /></div>
        <div><Tex tex={'a_{20} \\leftrightarrow 3^{20}'} size={54} color={VIO} /></div>
      </Tx>
      <Tx x={1060} y={130} start={L(5, 0.0)} w={800} size={48} box edge={RED}>
        E: <span style={{ color: VIO }}>19</span> = number of presses<br />C: <span style={{ color: VIO }}>21</span>, one too far
      </Tx>
      <TrapCard x={80} y={450} start={L(1, 0.3)} i={0} tag="< 2 ✗" />
      <TrapCard x={980} y={450} start={L(2, 0.3)} i={1} tag="term 21 ✗" />
      <TrapCard x={80} y={650} start={L(3, 0.35)} i={2} tag="power ✗" tag2="21: too far" swap={L(5, 0.6)} />
      <TrapCard x={980} y={650} start={L(3, 0.5)} i={4} tag="power ✗" tag2="19 = presses" swap={L(5, 0.3)} />
    </>
  );
};

// ---- variant
const VarKey: React.FC<{ start: number }> = ({ start }) => (
  <Key x={1300} y={130} w={520} h={250} tex="\dfrac{a+9}{a+1}" size={70} start={start} />
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Eq x={80} y={190} start={L(0, 0.35)} tex={'a_1 = 1,\\quad a_{n+1} = \\dfrac{a_n + 9}{a_n + 1}'} size={72} box />
      <VarKey start={L(0, 0.2)} />
      <Eq x={80} y={470} start={L(1, 0.2)} tex={'\\text{Find } a_{10}.'} size={80} box edge={GRN} />
      <Tx x={1300} y={430} start={L(0, 0.5)} w={520} size={50}><div style={{ textAlign: 'center' }}>same start, new key</div></Tx>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Eq x={80} y={190} start={-30} tex={'a_1 = 1,\\quad a_{n+1} = \\dfrac{a_n + 9}{a_n + 1}'} size={72} box />
    <Eq x={80} y={470} start={-30} tex={'\\text{Find } a_{10}.'} size={80} box edge={GRN} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = endOf(scene, 5);
  return (
    <>
      <Eq x={80} y={120} start={L(0, 0.3)} tex={'a^2 = 9 \\;\\Rightarrow\\; a = 3,\\ -3'} size={60} />
      <Eq x={80} y={250} start={L(1, 0.15)} tex={`r = \\dfrac{a-3}{a+3}\\ \\;\\to\\; r_{\\text{next}} = ${col(VIO, '-\\dfrac12')}\\, r`} size={58} />
      <Eq x={1000} y={110} start={L(1, 0.5)} end={L(4, 0.05)} tex={'a_{\\text{next}} - 3 = \\dfrac{-2(a-3)}{a+1}'} size={54} />
      <Eq x={1000} y={270} start={L(1, 0.7)} end={L(4, 0.05)} tex={'a_{\\text{next}} + 3 = \\dfrac{4(a+3)}{a+1}'} size={54} />
      <Eq x={80} y={450} start={L(2, 0.2)} tex={'r_1 = \\dfrac{1-3}{1+3} = \\dfrac{-2}{4} = -\\dfrac12'} size={56} />
      <Eq x={80} y={610} start={L(3, 0.2)} tex={'r_{10} = \\left(-\\dfrac12\\right)^{10} = \\dfrac{1}{2^{10}} = \\dfrac{1}{1024}'} size={56} />
      <Eq x={1060} y={290} start={L(4, 0.1)} tex={'1024(a-3) = a+3'} size={52} />
      <Eq x={1060} y={370} start={L(4, 0.2)} tex={'\\Rightarrow\\; 1023a = 3\\cdot1025'} size={52} />
      <Eq x={1060} y={480} start={L(4, 0.35)} tex={'a_{10} = \\dfrac{3\\cdot1025}{1023}'} size={60} />
      <Eq x={1060} y={660} start={L(5, 0.3)} tex={'= \\dfrac{1025}{341}'} size={72} box edge={OK} color={OK} />
      <Chime at={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={160} y={150} start={L(0, 0.2)} w={1600} size={60} box><div style={{ textAlign: 'center' }}>Find the numbers the rule leaves alone: <span style={{ color: OK }}>2</span> and <span style={{ color: VIO }}>−2</span></div></Tx>
      <Key x={200} y={400} w={420} h={210} tex="\dfrac{a+4}{a+1}" size={58} start={L(0, 0.4)} />
      <Eq x={760} y={380} start={L(1, 0.2)} tex={'\\dfrac{a-2}{a+2}'} size={80} box />
      <Tx x={1150} y={420} start={L(1, 0.45)} w={700} size={56} color={VIO}>× the same number every press</Tx>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': Sol1Table,
  'sol1-pattern': Sol1Pattern,
  'sol1-solve': Sol1Solve,
  'sol2-still': Sol2Still,
  'sol2-ratio': Sol2Ratio,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the key with ×19, and the hops closing in on a green 2 with a "?" landing. No answer, no choices.
export const Thumb: React.FC = () => {
  const x = (v: number) => 30 + (v - 0.5) * 230;
  const y = 430;
  const T = [1, 5 / 2, 13 / 7, 41 / 20, 121 / 61];
  const arc = (i: number) => {
    const a = x(T[i]);
    const b = x(T[i + 1]);
    const h = Math.min(0.4 * Math.abs(b - a), 95);
    const up = i % 2 === 0;
    return `M ${a} ${y} Q ${(a + b) / 2} ${y + (up ? -2 * h : 2 * h)} ${b} ${y}`;
  };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Where</span>, <span key="b">Does It</span>, <span key="c" style={{ color: RED }}>Land?</span>]}>
      <div style={{ position: 'relative', width: 600, height: 640 }}>
        <div style={{ position: 'absolute', left: 30, top: 10, width: 400, height: 220, boxSizing: 'border-box', background: '#fff', border: `10px solid ${GRN}`, borderRadius: 40, boxShadow: `0 12px 0 ${GRN_D}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex="\dfrac{a+4}{a+1}" size={64} />
        </div>
        <div style={{ position: 'absolute', left: 450, top: 70, background: VIO, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 76, fontWeight: 900 }}>×19</div>
        <svg viewBox="0 0 600 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <line x1={x(0.5)} y1={y} x2={x(3)} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <line x1={x(2)} y1={y - 70} x2={x(2)} y2={y + 70} stroke={OK} strokeWidth={14} strokeLinecap="round" />
          <text x={x(2)} y={y + 140} fontSize={84} fontWeight={900} fill={OK} textAnchor="middle" fontFamily={NUNITO}>2</text>
          {[0, 1, 2, 3].map((i) => <path key={i} d={arc(i)} fill="none" stroke={i % 2 === 0 ? VIO : BLU} strokeWidth={10} strokeLinecap="round" />)}
          {T.slice(0, 4).map((v, i) => <circle key={i} cx={x(v)} cy={y} r={14} fill={i % 2 === 1 ? OK : RED} stroke="#fff" strokeWidth={4} />)}
          <text x={x(2) + 6} y={y - 82} fontSize={110} fontWeight={900} fill={RED} textAnchor="middle" fontFamily={NUNITO}>?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};
