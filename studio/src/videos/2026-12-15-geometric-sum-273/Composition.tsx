import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-12-15-geometric-sum-273';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const K = C.primary; // k
const P = C.violet; // p
const Q = C.amber; // q
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

// ---------- small helpers ----------

/** Absolutely positioned block that fades up at `start` and out at `out`. */
const Pos: React.FC<{ x: number; y: number; w?: number; center?: boolean; start: number; out?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, center, start, out, style, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, tex, start, out, size = 64, color = C.ink, w, center }) => (
  <Pos x={x} y={y} w={w} center={center} start={start} out={out}>
    <Tex tex={tex} size={size} color={color} />
  </Pos>
);

/** A row `pre [boxed mid] post` of KaTeX pieces; the box (+ label under it) appears at boxStart. */
const SumRow: React.FC<{ x: number; y: number; pre: string; mid: string; post: string; start: number; boxStart: number; label: string; size?: number; out?: number }> = ({ x, y, pre, mid, post, start, boxStart, label, size = 80, out }) => {
  const f = useCurrentFrame();
  const b = ease(f, boxStart, 12);
  return (
    <Pos x={x} y={y} start={start} out={out}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Tex tex={pre} size={size} />
        <div style={{ position: 'relative', border: `6px solid rgba(12,194,129,${b})`, borderRadius: 20, padding: '4px 18px', margin: '0 6px' }}>
          <Tex tex={mid} size={size} />
          <div style={{ position: 'absolute', top: '100%', left: 0, marginTop: 14, opacity: b, background: K, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: 44, fontWeight: 900 }}>{label}</div>
        </div>
        <Tex tex={post} size={size} />
      </div>
    </Pos>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; out?: number; color?: string; bg?: string; size?: number; grey?: number; minW?: number; children: React.ReactNode }> = ({ x, y, start, out, color = C.ink, bg = C.card, size = 48, grey = 0, minW, children }) => {
  const g = grey;
  return (
    <Pos x={x} y={y} start={start} out={out}>
      <div style={{ background: bg, borderRadius: 20, padding: '8px 26px', fontSize: size, fontWeight: 900, color: g ? C.muted : color, opacity: 1 - 0.55 * g, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'inline-block', minWidth: minW, textAlign: 'center', boxSizing: 'border-box' }}>{children}</div>
    </Pos>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, out, border, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 32, border: border ? `8px solid ${border}` : undefined, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>
      {children}
    </div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; out?: number; ok?: boolean; s?: number }> = ({ x, y, start, out, ok = true, s = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - s / 2, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? K : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

// ---------- coin stacks ----------

const GOLD_SIDE = '#e8a91d';
const GOLD_TOP = '#fcd34d';
const GOLD_EDGE = '#b9790a';

const CoinStack: React.FC<{ cx: number; floor: number; n: number; pitch: number; rx: number; ry: number; o?: number }> = ({ cx, floor, n, pitch, rx, ry, o = 1 }) => (
  <g opacity={o}>
    <ellipse cx={cx} cy={floor} rx={rx} ry={ry} fill={GOLD_SIDE} stroke={GOLD_EDGE} strokeWidth={2} />
    {range(n).map((i) => {
      const yTop = floor - (i + 1) * pitch;
      return (
        <g key={i}>
          <rect x={cx - rx} y={yTop} width={rx * 2} height={pitch} fill={GOLD_SIDE} />
          <line x1={cx - rx} y1={yTop} x2={cx - rx} y2={yTop + pitch} stroke={GOLD_EDGE} strokeWidth={2} />
          <line x1={cx + rx} y1={yTop} x2={cx + rx} y2={yTop + pitch} stroke={GOLD_EDGE} strokeWidth={2} />
          <ellipse cx={cx} cy={yTop} rx={rx} ry={ry} fill={i === n - 1 ? GOLD_TOP : GOLD_SIDE} stroke={GOLD_EDGE} strokeWidth={2} />
        </g>
      );
    })}
  </g>
);

const ArrowDefs: React.FC<{ id: string; color: string }> = ({ id, color }) => (
  <defs>
    <marker id={id} markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="strokeWidth">
      <path d="M0 0 L8 4 L0 8 Z" fill={color} />
    </marker>
  </defs>
);

const SvgLabel: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const floor = 690;
  const xs = [380, 800, 1220];
  const arr = ease(f, at(scene, 0, 0.45), 14);
  const badge = ease(f, at(scene, 1, 0.05), 14);
  return (
    <>
      <Stage>
        <ArrowDefs id="ia" color={P} />
        <line x1={180} y1={floor + 22} x2={1420} y2={floor + 22} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
        <CoinStack cx={xs[0]} floor={floor} n={5} pitch={16} rx={90} ry={20} />
        <CoinStack cx={xs[1]} floor={floor} n={10} pitch={16} rx={90} ry={20} />
        <CoinStack cx={xs[2]} floor={floor} n={20} pitch={16} rx={90} ry={20} />
        {xs.map((x) => (
          <SvgLabel key={x} x={x} y={floor + 100} text="?" size={90} color={P} />
        ))}
        <path d="M 440 560 Q 560 440 730 520" fill="none" stroke={P} strokeWidth={8} strokeLinecap="round" markerEnd="url(#ia)" opacity={arr} />
        <path d="M 860 520 Q 1000 330 1150 380" fill="none" stroke={P} strokeWidth={8} strokeLinecap="round" markerEnd="url(#ia)" opacity={arr} />
        <SvgLabel x={590} y={440} text="× same" size={48} color={P} o={arr} />
        <SvgLabel x={990} y={320} text="× same" size={48} color={P} o={arr} />
      </Stage>
      <div style={{ position: 'absolute', left: 1480, top: 330, width: 380, textAlign: 'center', fontSize: 130, fontWeight: 900, color: C.ink, opacity: badge, transform: `scale(${0.8 + 0.2 * badge})`, whiteSpace: 'nowrap' }}>= 273</div>
      <Pill x={1440} y={520} color={K} style={{ opacity: ease(f, at(scene, 1, 0.45), 12), fontSize: 48, whiteSpace: 'nowrap' }}>
        How many ways?
      </Pill>
    </>
  );
};

const CH = ['4', '5', '7', '8', '9'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, background: C.card, borderRadius: 32, padding: '36px 56px', fontSize: 50, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        How many <Mark on={at(scene, 0, 0.5)}>increasing geometric sequences</Mark> <Tex tex="a,\ b,\ c" size={52} /> of <Mark on={at(scene, 0, 0.85)}>positive whole numbers</Mark> have <Tex tex="a + b + c = 273" size={52} />?
        <div style={{ marginTop: 14, fontSize: 48 }}>
          <Mark on={at(scene, 2, 0.1)}>The ratio need not be a whole number.</Mark>
        </div>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 540, display: 'flex', gap: 24 }}>
        {CH.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, at(scene, 1, 0.1 + i * 0.12), 10), background: C.card, borderRadius: 20, padding: '14px 40px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r = cl(P, 'r');
  const pu = ease(f, at(scene, 0, 0.35), 10) * (1 - ease(f, at(scene, 0, 0.8), 10));
  return (
    <>
      <Eq x={960} y={220} w={1600} center start={4} size={110} tex={`a\\ \\xrightarrow{\\times ${r}}\\ b\\ \\xrightarrow{\\times ${r}}\\ c`} />
      <Pos x={960} y={470} w={1000} center start={at(scene, 0, 0.5)} style={{ fontSize: 52, fontWeight: 800, color: P }}>
        <span style={{ opacity: 0.6 + 0.4 * pu }}>the same ratio each step</span>
      </Pos>
      <Chip x={420} y={600} start={at(scene, 1, 0.1)} color={P} size={64}>
        <Tex tex="r > 1" size={64} />
      </Chip>
      <Chip x={820} y={600} start={at(scene, 1, 0.5)} color={K} size={64}>
        <Tex tex="a,\ b,\ c" size={64} /> whole
      </Chip>
    </>
  );
};

const makePause = (prompt: React.ReactNode, items: string[]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={100} y={230} w={1150} size={56} weight={800} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <div style={{ position: 'absolute', left: 100, top: 520, display: 'flex', gap: 20, flexWrap: 'wrap', width: 1000 }}>
        {items.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, 14 + i * 4, 10), background: C.card, borderRadius: 20, padding: '12px 30px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
      <Countdown scene={scene} seconds={5} x={1480} y={480} tick={TICK} />
    </>
  );
};

const WholeSetup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0.0);
  const swap = ease(f, at(scene, 2, 0.5), 14);
  return (
    <>
      <Pos x={160} y={170} start={at(scene, 0, 0.3)} style={{ fontSize: 56, fontWeight: 900, color: P }}>
        <span style={{ background: C.violetSoft, borderRadius: 999, padding: '8px 28px' }}>whole-number ratio <Tex tex="r" size={60} color={P} /></span>
      </Pos>
      <Eq x={160} y={290} start={at(scene, 0, 0.75)} size={100} tex="a,\ \ ar,\ \ ar^2" />
      <Pos x={160} y={460} start={l2} out={at(scene, 2, 0.5)}>
        <div style={{ position: 'relative' }}>
          <div style={{ opacity: 1 - swap }}>
            <Tex tex="a + ar + ar^2" size={90} />
          </div>
        </div>
      </Pos>
      <SumRow x={160} y={460} start={at(scene, 2, 0.5)} pre="a\,(" mid="1 + r + r^2" post=") = 273" boxStart={at(scene, 3, 0.45)} label="divides 273" size={90} />
    </>
  );
};

const STRIP = range(15).map((i) => ({ r: i + 2, v: 1 + (i + 2) + (i + 2) ** 2 }));
const DIV = new Set([7, 13, 21, 91, 273]);
const SX0 = 310;
const SCW = 104;

const WholeList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tbl = at(scene, 5, 0.0);
  const l3 = at(scene, 3, 0.0);
  const l2 = at(scene, 2, 0.05);
  const glow = ease(f, l2, 10);
  const sc = at(scene, 1, 0.0);
  const rows = [
    ['2', '39, 78, 156'],
    ['3', '21, 63, 189'],
    ['4', '13, 52, 208'],
    ['9', '3, 27, 243'],
    ['16', '1, 16, 256'],
  ];
  const dim = ease(f, l3, 12);
  return (
    <>
      <Eq x={160} y={150} start={0} out={tbl} size={72} tex="273 = 3 \times 7 \times 13" />
      <Pos x={60} y={260} start={sc} out={tbl} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>ratio r</Pos>
      <Eq x={60} y={318} start={sc} out={tbl} size={48} tex="1 + r + r^2" />
      {STRIP.map((s, i) => {
        const st = at(scene, 1, 0.04 + 0.85 * (i / 14));
        const isDiv = DIV.has(s.v);
        const cx = SX0 + i * SCW + SCW / 2;
        const o = ease(f, st, 8) * (1 - ease(f, tbl, 10));
        const col = isDiv ? (dim > 0.5 ? K : C.ink) : dim > 0.5 ? C.muted : C.ink;
        const fade = isDiv ? 1 : 1 - 0.55 * dim;
        return (
          <div key={s.r}>
            <div style={{ position: 'absolute', left: cx - 52, top: 255, width: 104, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: o }}>{s.r}</div>
            {s.v === 273 && glow > 0 && <div style={{ position: 'absolute', left: cx - 58, top: 304, width: 116, height: 84, borderRadius: 20, background: C.primarySoft, border: `5px solid ${K}`, opacity: glow * (1 - ease(f, tbl, 10)) }} />}
            <div style={{ position: 'absolute', left: cx - 52, top: 318, width: 104, textAlign: 'center', fontSize: 48, fontWeight: 900, color: col, opacity: o * fade, whiteSpace: 'nowrap' }}>{s.v}</div>
            {isDiv && <Tick x={cx} y={400} start={at(scene, 3, 0.45 + 0.1 * [7, 13, 21, 91, 273].indexOf(s.v))} out={tbl} s={48} />}
          </div>
        );
      })}
      <Pos x={SX0 + 14 * SCW + SCW / 2 - 110} y={400} start={at(scene, 2, 0.4)} out={l3} style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 44, fontWeight: 900 }}>
        stop
      </Pos>
      {[2, 3, 4, 9, 16].map((r, i) => (
        <Chip key={r} x={330 + i * 250} y={580} start={at(scene, 4, 0.1 + 0.14 * i)} out={tbl} color={K} size={56}>
          <Tex tex={`r = ${r}`} size={56} />
        </Chip>
      ))}
      {rows.map(([r, s], i) => (
        <Pos key={r} x={300} y={170 + i * 92} start={at(scene, 5, 0.05 + 0.1 * i)}>
          <Tex tex={`r = ${r}:\\quad ${s.replace(/, /g, ',\\ \\ ')}`} size={64} />
        </Pos>
      ))}
      <Pos x={1320} y={310} start={at(scene, 5, 0.5)}>
        <span style={{ background: K, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 64, fontWeight: 900 }}>5 so far</span>
      </Pos>
    </>
  );
};

const FracForm: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = ['28', '70', '175'];
  const cx = [330, 830, 1330];
  const a1 = at(scene, 1, 0.1);
  const kk = cl(K, 'k');
  const pp = cl(P, 'p');
  const qq = cl(Q, 'q');
  const l4 = at(scene, 4, 0.2);
  const hi = ease(f, l4, 10);
  return (
    <>
      {nums.map((n, i) => (
        <Pos key={n} x={cx[i]} y={150} w={220} center start={at(scene, 0, 0.1 + 0.2 * i)}>
          <div style={{ background: C.card, borderRadius: 24, fontSize: 84, fontWeight: 900, padding: '0 10px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', lineHeight: 1.3 }}>{n}</div>
        </Pos>
      ))}
      {[0, 1].map((i) => (
        <Pos key={i} x={(cx[i] + cx[i + 1]) / 2} y={52} w={280} center start={a1 + i * 6}>
          <Tex tex="\times \dfrac{5}{2}" size={56} color={P} />
        </Pos>
      ))}
      <Stage>
        <ArrowDefs id="fa" color={P} />
        {[0, 1].map((i) => (
          <path key={i} d={`M ${cx[i] + 125} 215 L ${cx[i + 1] - 132} 215`} stroke={P} strokeWidth={8} strokeLinecap="round" markerEnd="url(#fa)" opacity={ease(f, a1 + i * 6, 12)} />
        ))}
      </Stage>
      <Pos x={1530} y={158} start={a1 + 18} style={{ fontSize: 100, fontWeight: 900, color: K }}>= 273</Pos>
      <Eq x={160} y={290} start={at(scene, 2, 0.2)} size={64} tex={`r = \\dfrac{${pp}}{${qq}}`} />
      <Pos x={500} y={330} start={at(scene, 2, 0.5)} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>in lowest terms</Pos>
      <Eq x={160} y={440} start={at(scene, 3, 0.1)} size={64} tex={`a,\\ \\ a\\dfrac{${pp}}{${qq}},\\ \\ a\\dfrac{${pp}^2}{${hi > 0.5 ? cl(C.red, 'q^2') : qq + '^2'}}`} />
      <Pos x={1010} y={480} start={l4} style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '6px 28px', fontSize: 46, fontWeight: 900 }}>
        <Tex tex="q^2" size={50} color="#fff" /> divides <Tex tex="a" size={50} color="#fff" />
      </Pos>
      <Eq x={160} y={625} start={at(scene, 5, 0.25)} size={66} tex={`a = ${kk}${qq}^2`} />
      <Eq x={640} y={625} start={at(scene, 6, 0.15)} size={66} tex={`${kk}${qq}^2,\\ \\ ${kk}${pp}${qq},\\ \\ ${kk}${pp}^2`} />
      <Eq x={160} y={745} start={at(scene, 7, 0.1)} size={56} tex={`${cl(K, '7')}\\cdot${cl(Q, '2')}^2 = 28,\\ \\ ${cl(K, '7')}\\cdot${cl(P, '5')}\\cdot${cl(Q, '2')} = 70,\\ \\ ${cl(K, '7')}\\cdot${cl(P, '5')}^2 = 175`} />
    </>
  );
};

const DIVS = [1, 3, 7, 13, 21, 39, 91, 273];

const FracSum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = at(scene, 4, 0.0);
  return (
    <>
      <SumRow x={160} y={150} start={at(scene, 0, 0.3)} pre="k\,(" mid="p^2 + pq + q^2" post=") = 273" boxStart={at(scene, 1, 0.3)} label="a divisor of 273" size={80} />
      <Pos x={160} y={420} start={at(scene, 2, 0.1)} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>divisors of 273</Pos>
      {DIVS.map((d, i) => {
        const st = i < 5 ? at(scene, 2, 0.35 + 0.12 * i) : at(scene, 3, 0.1 + 0.2 * (i - 5));
        const grey = i < 2 ? ease(f, l4 + 20, 12) : 0;
        return (
          <Chip key={d} x={160 + i * 215} y={500} start={st} color={P} size={60} grey={grey}>
            {d}
          </Chip>
        );
      })}
      <Eq x={160} y={660} start={at(scene, 4, 0.3)} size={76} tex="2^2 + 2\cdot 1 + 1^2 = 7" />
      <Pos x={1040} y={680} start={at(scene, 4, 0.7)} style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>1 and 3 are too small</Pos>
    </>
  );
};

// ---------- the hunt ----------

const GX0 = 250;
const GCW = 107;
const GY0 = 205;
const GRH = 70;
const gx = (p: number) => GX0 + (p - 2) * GCW + GCW / 2;
const gy = (q: number) => GY0 + (q - 1) * GRH + GRH / 2;
const val = (p: number, q: number) => p * p + p * q + q * q;
type Cell = { p: number; q: number; v: number; co: boolean };
const CELLS: Cell[] = [];
for (let q = 1; q <= 9; q++) for (let p = Math.max(q + 1, 2); p <= 16; p++) if (val(p, q) <= 273) CELLS.push({ p, q, v: val(p, q), co: gcd(p, q) === 1 });
const lastP = (q: number) => Math.max(...CELLS.filter((c) => c.q === q).map((c) => c.p));

const Hunt: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = (p: number, q: number, color: string, st: number, key: string, w = 6) => (
    <ellipse key={key} cx={gx(p)} cy={gy(q)} rx={51} ry={31} fill="none" stroke={color} strokeWidth={w} opacity={ease(f, st, 10)} />
  );
  const stop = ease(f, at(scene, 1, 0.45), 12);
  // staircase just after the last cell of each row
  let d = '';
  for (let q = 1; q <= 9; q++) {
    const xr = gx(lastP(q)) + GCW / 2;
    const top = GY0 + (q - 1) * GRH;
    d += `${q === 1 ? 'M' : 'L'} ${xr} ${top} L ${xr} ${top + GRH} `;
  }
  const l3 = at(scene, 3, 0.0);
  const l2 = at(scene, 2, 0.0);
  const twin = (a: [number, number], b: [number, number], st: number, ctrl: [number, number]) => (
    <g opacity={ease(f, st, 12)}>
      <path d={`M ${gx(a[0])} ${gy(a[1]) + 30} Q ${ctrl[0]} ${ctrl[1]} ${gx(b[0])} ${gy(b[1]) - 30}`} fill="none" stroke={P} strokeWidth={5} strokeDasharray="14 10" strokeLinecap="round" opacity={0.7} />
    </g>
  );
  return (
    <>
      <Stage>
        {/* headers */}
        <SvgLabel x={195} y={170} text="q ╲ p" size={44} color={C.muted} o={ease(f, 0, 8)} />
        {range(15).map((i) => (
          <SvgLabel key={i} x={gx(i + 2)} y={170} text={String(i + 2)} size={48} color={P} o={ease(f, 2 + i, 8)} />
        ))}
        {range(9).map((i) => (
          <SvgLabel key={i} x={195} y={gy(i + 1)} text={String(i + 1)} size={48} color={Q} o={ease(f, 2 + i * 3, 8)} />
        ))}
        {CELLS.map((c) => {
          const st = at(scene, 0, 0.04 + 0.78 * ((c.q - 1) / 8)) + (c.p - c.q) * 1.2;
          const o = ease(f, st, 8);
          return c.co ? <SvgLabel key={`${c.p}-${c.q}`} x={gx(c.p)} y={gy(c.q)} text={String(c.v)} size={48} color={C.ink} o={o} weight={800} /> : <SvgLabel key={`${c.p}-${c.q}`} x={gx(c.p)} y={gy(c.q)} text="–" size={48} color={C.line} o={o} weight={800} />;
        })}
        {/* L1 stop mark */}
        <path d={d} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="12 10" strokeLinecap="round" opacity={stop} />
        <SvgLabel x={gx(13)} y={gy(6)} text="> 273" size={44} color={C.red} o={stop} />
        {/* L2 the dash at (4,2) */}
        {ring(4, 2, Q, l2 + 4, 'dash', 7)}
        {/* L4 green rings */}
        {[2, 3, 4, 9, 16].map((p, i) => ring(p, 1, K, at(scene, 4, 0.1 + 0.12 * i), `g${p}`))}
        {/* L5 L6 purple rings */}
        {ring(5, 2, P, at(scene, 5, 0.2), 'p39')}
        {ring(6, 5, P, at(scene, 5, 0.55), 'p91')}
        {ring(11, 8, P, at(scene, 6, 0.3), 'p273')}
        {/* L7 twins */}
        {twin([9, 1], [6, 5], at(scene, 7, 0.1), [gx(6) + 60, gy(1) + 120])}
        {twin([16, 1], [11, 8], at(scene, 7, 0.4), [gx(16) - 60, gy(8) - 110])}
        <SvgLabel x={gx(5) + 8} y={gy(6)} text="twins" size={44} color={P} o={ease(f, at(scene, 7, 0.2), 10)} />
        <SvgLabel x={gx(14)} y={gy(8)} text="twins" size={44} color={P} o={ease(f, at(scene, 7, 0.5), 10)} />
      </Stage>
      <Pos x={270} y={490} start={l2 + 6} out={l3} style={{ background: Q, color: '#fff', borderRadius: 999, padding: '4px 36px' }}>
        <Tex tex="\dfrac{4}{2} = 2" size={54} color="#fff" />
      </Pos>
      <Pos x={270} y={650} start={l2 + 14} out={l3} style={{ fontSize: 44, fontWeight: 800, color: Q }}>same as ratio 2</Pos>
      <Card x={270} y={610} w={600} h={240} start={l3} border={C.red}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, padding: '28px 24px 12px' }}>
          <span style={{ fontSize: 48, fontWeight: 900, color: Q }}>q = 10</span>
          <Tex tex="\tfrac{11}{10} \to 331" size={52} />
        </div>
        <div style={{ paddingLeft: 24, fontSize: 46, fontWeight: 900, color: C.red }}>331 &gt; 273: too big</div>
      </Card>
    </>
  );
};

// ---------- answer ----------

const SEQ_WHOLE: [string, string][] = [
  ['2', '39,\\ 78,\\ 156'],
  ['3', '21,\\ 63,\\ 189'],
  ['4', '13,\\ 52,\\ 208'],
  ['9', '3,\\ 27,\\ 243'],
  ['16', '1,\\ 16,\\ 256'],
];
const SEQ_FRAC: [string, string][] = [
  ['\\dfrac{5}{2}', '28,\\ 70,\\ 175'],
  ['\\dfrac{6}{5}', '75,\\ 90,\\ 108'],
  ['\\dfrac{11}{8}', '64,\\ 88,\\ 121'],
];

const AnswerScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3, 0);
  const end = at(scene, 3, 1);
  return (
    <>
      <Eq x={160} y={150} start={at(scene, 0, 0.2)} out={l3} size={72} tex="k = 273 \div (p^2 + pq + q^2)" />
      <Eq x={160} y={310} start={at(scene, 1, 0.1)} out={l3} size={72} tex={`\\dfrac{6}{5}:\\ \\ k = 3 \\ \\to\\ 75,\\ 90,\\ 108`} />
      <Eq x={160} y={500} start={at(scene, 2, 0.1)} out={l3} size={72} tex={`\\dfrac{11}{8}:\\ \\ k = 1 \\ \\to\\ 64,\\ 88,\\ 121`} />
      <Pos x={140} y={150} start={l3 + 4} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>whole ratios</Pos>
      {SEQ_WHOLE.map(([r, s], i) => (
        <Pos key={r} x={140} y={215 + i * 100} start={l3 + 8 + i * 5}>
          <Tex tex={`\\times ${r}:\\ \\ ${s}`} size={60} />
        </Pos>
      ))}
      <Pos x={1010} y={132} start={l3 + 40} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>fraction ratios</Pos>
      {SEQ_FRAC.map(([r, s], i) => (
        <Pos key={r} x={1010} y={200 + i * 145} start={l3 + 44 + i * 6}>
          <Tex tex={`\\times ${r}:\\ \\ ${s}`} size={52} />
        </Pos>
      ))}
      <Pos x={1010} y={670} start={l3 + 70} style={{ fontSize: 84, fontWeight: 900, color: K }}>
        5 + 3<span style={{ opacity: ease(f, end, 8) }}> = 8</span>
      </Pos>
      <Pos x={1450} y={665} start={end - 4} style={{ background: P, color: '#fff', borderRadius: 999, width: 90, height: 90, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900 }}>D</Pos>
      <Answer x={1700} y={735} value="8" start={end} chime={CHIME} />
      <Confetti x={1700} y={710} start={end + 4} seed={11} />
    </>
  );
};

// ---------- traps ----------

const RATIOS: { tex: string; kind: 'w' | 'f' }[] = [
  { tex: '2', kind: 'w' },
  { tex: '3', kind: 'w' },
  { tex: '4', kind: 'w' },
  { tex: '9', kind: 'w' },
  { tex: '16', kind: 'w' },
  { tex: '\\dfrac{5}{2}', kind: 'f' },
  { tex: '\\dfrac{6}{5}', kind: 'f' },
  { tex: '\\dfrac{11}{8}', kind: 'f' },
];

const RatioRow: React.FC<{ y: number; start: number; out: number; state: ('ok' | 'grey' | 'miss')[] }> = ({ y, start, out, state }) => (
  <>
    {RATIOS.map((r, i) => {
      const s = state[i];
      return (
        <Pos key={i} x={235 + i * 210} y={y} w={190} center start={start + i * 3} out={out}>
          <div
            style={{
              background: s === 'ok' ? C.primarySoft : s === 'miss' ? 'rgba(239,67,67,0.12)' : C.card,
              border: `5px ${s === 'miss' ? 'dashed' : 'solid'} ${s === 'ok' ? K : s === 'miss' ? C.red : C.line}`,
              borderRadius: 22,
              padding: '6px 0',
              opacity: s === 'grey' ? 0.4 : 1,
            }}
          >
            <Tex tex={r.tex} size={60} color={s === 'miss' ? C.red : C.ink} />
          </div>
        </Pos>
      );
    })}
  </>
);

const TrapHead: React.FC<{ start: number; out: number; letter: string; n: string; text: string }> = ({ start, out, letter, n, text }) => (
  <Pos x={140} y={160} start={start} out={out} style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
    <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 62, fontWeight: 900 }}>
      {letter}: {n}
    </span>
    <span style={{ fontSize: 52, fontWeight: 800, color: C.red }}>{text}</span>
  </Pos>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cnt: [number, string][] = [
    [0, '0'],
    [0, '0'],
    [1, '1'],
    [1, '1'],
    [1, '1'],
    [1, '1'],
    [2, '2'],
    [2, '2'],
  ];
  return (
    <>
      {/* B */}
      <TrapHead start={L(0, 0.05)} out={L(1, 0)} letter="B" n="5" text="whole-number ratios only" />
      <RatioRow y={320} start={L(0, 0.2)} out={L(1, 0)} state={['ok', 'ok', 'ok', 'ok', 'ok', 'grey', 'grey', 'grey']} />
      <Pos x={140} y={520} start={L(0, 0.6)} out={L(1, 0)} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>5 sequences. The three fraction ratios are missing.</Pos>
      {/* A */}
      <TrapHead start={L(1, 0.05)} out={L(2, 0)} letter="A" n="4" text="also missed 1, 16, 256" />
      <RatioRow y={320} start={L(1, 0.2)} out={L(2, 0)} state={['ok', 'ok', 'ok', 'ok', 'miss', 'grey', 'grey', 'grey']} />
      <Eq x={700} y={520} start={L(1, 0.6)} out={L(2, 0)} size={64} color={C.red} tex="1,\ 16,\ 256" />
      {/* C */}
      <TrapHead start={L(2, 0.05)} out={L(3, 0)} letter="C" n="7" text="missed one of the twins" />
      <RatioRow y={320} start={L(2, 0.2)} out={L(3, 0)} state={['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'miss']} />
      <Pos x={140} y={520} start={L(2, 0.6)} out={L(3, 0)} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>7 of the 8 sequences. One is missing.</Pos>
      {/* E */}
      <TrapHead start={L(3, 0.05)} out={L(4, 0)} letter="E" n="9" text="counts one that does not increase" />
      <Eq x={960} y={330} w={1700} center start={L(3, 0.25)} out={L(4, 0)} size={84} tex="91 \xrightarrow{\times 1} 91 \xrightarrow{\times 1} 91" />
      <Eq x={960} y={490} w={1700} center start={L(3, 0.4)} out={L(4, 0)} size={84} tex="91 + 91 + 91 = 273" />
      <Stage>
        <line x1={300} y1={400} x2={1620} y2={400} stroke={C.red} strokeWidth={9} strokeLinecap="round" opacity={ease(f, L(3, 0.6), 12) * (1 - ease(f, L(4, 0), 10))} />
      </Stage>
      <Pos x={960} y={640} w={900} center start={L(3, 0.65)} out={L(4, 0)}>
        <span style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 58, fontWeight: 900 }}>not increasing</span>
      </Pos>
      {/* divisors */}
      <Pos x={140} y={160} start={L(4, 0.05)} style={{ fontSize: 56, fontWeight: 900, color: P }}>8 divisors of 273</Pos>
      <Pos x={140} y={420} start={L(5, 0.05)} style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>sequences from each:</Pos>
      {DIVS.map((d, i) => (
        <div key={d}>
          <Chip x={140 + i * 215} y={270} start={L(4, 0.2 + 0.07 * i)} color={P} size={60} minW={170}>
            {d}
          </Chip>
          <Pos x={225 + i * 215} y={480} w={170} center start={L(5, 0.15 + 0.07 * i)} style={{ fontSize: 76, fontWeight: 900, color: cnt[i][0] === 0 ? C.red : cnt[i][0] === 2 ? K : C.ink }}>
            {cnt[i][1]}
          </Pos>
        </div>
      ))}
      <Pos x={140} y={600} start={L(5, 0.4)} style={{ fontSize: 46, fontWeight: 800, color: C.muted }}>ratio 1 never increases</Pos>
    </>
  );
};

// ---------- variant ----------

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void scene;
  return (
    <div style={{ position: 'absolute', left: 160, top: 260, width: 1600, background: C.card, borderRadius: 32, padding: '48px 60px', fontSize: 58, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Increasing geometric <Tex tex="a,\ b,\ c" size={60} /> of positive whole numbers with <Tex tex="a + b + c = 133" size={62} />. How many?
    </div>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const end = at(scene, 4, 1);
  const ch = [1, 7, 19, 133];
  return (
    <>
      <Eq x={160} y={150} start={at(scene, 0, 0.1)} size={72} tex="133 = 7 \times 19" />
      {ch.map((d, i) => (
        <Chip key={d} x={700 + i * 190} y={150} start={at(scene, 0, 0.5 + 0.1 * i)} color={P} size={56}>
          {d}
        </Chip>
      ))}
      <Eq x={160} y={255} start={at(scene, 1, 0.1)} size={56} tex="2:\ \ k = 19 \ \to\ 19,\ 38,\ 76" />
      <Eq x={160} y={335} start={at(scene, 2, 0.1)} size={56} tex="\dfrac{3}{2}:\ \ 9 + 6 + 4 = 19,\ \ k = 7 \ \to\ 28,\ 42,\ 63" />
      <Eq x={160} y={520} start={at(scene, 3, 0.1)} size={56} tex="11:\ \ 121 + 11 + 1 = 133" />
      <Eq x={160} y={620} start={at(scene, 3, 0.5)} size={56} tex="\dfrac{9}{4}:\ \ 81 + 36 + 16 = 133" />
      <Eq x={1000} y={520} start={at(scene, 4, 0.1)} size={56} tex="\to\ 1,\ 11,\ 121" />
      <Eq x={1000} y={660} start={at(scene, 4, 0.4)} size={56} tex="\to\ 16,\ 36,\ 81" />
      <Answer x={1700} y={680} value="4" start={end} chime={CHIME} />
      <Confetti x={1700} y={660} start={end + 4} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Pos x={960} y={170} w={1600} center start={at(scene, 0, 0.3)} style={{ fontSize: 54, fontWeight: 900, color: P }}>
        If the ratio might be a fraction
      </Pos>
      <Card x={220} y={260} w={1480} h={190} start={at(scene, 0, 0.45)} border={K} />
      <Eq x={960} y={285} w={1480} center start={at(scene, 0, 0.5)} size={100} tex={`${cl(K, 'k')}${cl(Q, 'q')}^2,\\ \\ ${cl(K, 'k')}${cl(P, 'p')}${cl(Q, 'q')},\\ \\ ${cl(K, 'k')}${cl(P, 'p')}^2`} />
      <Pos x={960} y={520} w={1700} center start={at(scene, 1, 0.2)} style={{ fontSize: 60, fontWeight: 800 }}>
        <Tex tex="p^2 + pq + q^2" size={72} /> divides the sum
      </Pos>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(<>How many sequences have <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a + b + c = 273" size={58} />?</span></>, CH),
  'whole-setup': WholeSetup,
  'whole-list': WholeList,
  'frac-form': FracForm,
  'frac-sum': FracSum,
  hunt: Hunt,
  answer: AnswerScene,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(<>Now <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a + b + c = 133" size={58} />.</span> How many sequences?</>, []),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three growing coin stacks, "× r" arrows, "= 273"; the trap in red, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>5?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <defs>
        <marker id="ta" markerWidth="30" markerHeight="30" refX="24" refY="15" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M2 3 L26 15 L2 27 Z" fill={P} />
        </marker>
      </defs>
      <line x1={20} y1={500} x2={660} y2={500} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
      <CoinStack cx={110} floor={480} n={4} pitch={18} rx={62} ry={15} />
      <CoinStack cx={300} floor={480} n={8} pitch={18} rx={62} ry={15} />
      <CoinStack cx={490} floor={480} n={16} pitch={18} rx={62} ry={15} />
      {[110, 300, 490].map((x) => (
        <SvgLabel key={x} x={x} y={560} text="?" size={80} color={P} />
      ))}
      <path d="M 135 380 Q 205 300 270 350" fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" markerEnd="url(#ta)" />
      <path d="M 325 310 Q 400 190 460 240" fill="none" stroke={P} strokeWidth={9} strokeLinecap="round" markerEnd="url(#ta)" />
      <SvgLabel x={205} y={285} text="× r" size={52} color={P} />
      <SvgLabel x={395} y={175} text="× r" size={52} color={P} />
      <rect x={340} y={30} width={300} height={100} rx={50} fill={K} />
      <text x={490} y={82} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={72} textAnchor="middle" dominantBaseline="central">= 273</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
