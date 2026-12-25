import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, mulberry32, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-largest-minus-smallest';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // largest
const PUR = C.violet; // smallest
const RED = C.red;
const OK = C.green;
const AMB = '#f59e0b';
const GREY = '#cfd6dc';
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const tx = (k: number) => 240 + 160 * (k - 1);
const stepX = (j: number) => 320 + 160 * (j - 1);
const TY = 300;

// ---------------------------------------------------------------- helpers
const Tc: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; o?: number }> = ({ x, y, tex, size = 64, color = C.ink, o = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
const Tt: React.FC<{ x: number; y: number; size?: number; color?: string; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, size = 52, color = C.ink, o = 1, weight = 800, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color }}>{children}</div>
  );
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = G, size = 54, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 50, width: w, minHeight: 100, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${pop(f, start)})`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------------------------------------------------------------- tiles
type Kind = 'plain' | 'lit' | 'G' | 'P' | 'S' | 'out' | 'free' | 'gt' | 'pt' | 'in';
type KS = Kind | [Kind, number];
const Tile: React.FC<{ label: number | string; x: number; y: number; ks: KS; size?: number; f: number }> = ({ label, x, y, ks, size = 96, f }) => {
  const [kind, t] = Array.isArray(ks) ? ks : ([ks, -9999] as [Kind, number]);
  const bump = 1 + 0.14 * Math.sin(ease(f, t, 12) * Math.PI);
  const h = size / 2;
  const id = `clip-${label}-${x}-${y}`;
  let fill: string = '#fff', stroke: string = C.line, txt: string = C.ink, dash: string | undefined, op = 1, sw = 5;
  if (kind === 'lit') { fill = '#e9ecf5'; stroke = C.ink; }
  if (kind === 'G') { fill = G; stroke = G; txt = '#fff'; }
  if (kind === 'P') { fill = PUR; stroke = PUR; txt = '#fff'; }
  if (kind === 'gt') { fill = 'rgba(12,194,129,0.18)'; stroke = G; }
  if (kind === 'pt') { fill = 'rgba(123,97,255,0.16)'; stroke = PUR; }
  if (kind === 'in') { fill = 'rgba(12,194,129,0.2)'; stroke = G; }
  if (kind === 'free') { stroke = '#9aa3b2'; dash = '14 9'; }
  if (kind === 'out') { fill = GREY; stroke = GREY; op = 0.5; txt = '#6b7280'; }
  return (
    <g transform={`translate(${x} ${y}) scale(${bump})`} opacity={op}>
      {kind === 'S' ? (
        <>
          <defs><clipPath id={id}><rect x={-h} y={-h} width={size} height={size} rx={size * 0.14} /></clipPath></defs>
          <g clipPath={`url(#${id})`}>
            <rect x={-h} y={-h} width={h} height={size} fill={PUR} />
            <rect x={0} y={-h} width={h} height={size} fill={G} />
          </g>
        </>
      ) : (
        <rect x={-h} y={-h} width={size} height={size} rx={size * 0.14} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={dash} />
      )}
      <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.54} fontWeight={900} fill={kind === 'S' ? '#fff' : txt}>{label}</text>
      {kind === 'out' && <text x={h - 14} y={-h + 18} textAnchor="middle" dominantBaseline="central" fontSize={26} fontWeight={900} fill="#6b7280">✕</text>}
    </g>
  );
};
const Row: React.FC<{ y?: number; n?: number; xs?: (k: number) => number; ks?: (k: number) => KS; size?: number; o?: number }> = ({ y = TY, n = 10, xs = tx, ks = () => 'plain', size = 96, o = 1 }) => {
  const f = useCurrentFrame();
  return <g opacity={o}>{range(n).map((j) => <Tile key={j} label={j + 1} x={xs(j + 1)} y={y} ks={ks(j + 1)} size={size} f={f} />)}</g>;
};
/** step arc from tile-centre x1 to x2 above the row (dir -1) */
const Arc: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; lift?: number; sw?: number; o?: number }> = ({ x1, x2, y, start, color = AMB, lift = 44, sw = 8, o = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0 || o <= 0) return null;
  const xm = (x1 + x2) / 2, yc = y - lift * 2;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} Q ${xm} ${yc} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <polygon points={`${x2},${y + 2} ${x2 - 20},${y - 12} ${x2 - 4},${y - 22}`} fill={color} opacity={ease(f, start + 8, 6)} />
    </g>
  );
};

// ---------------------------------------------------------------- question card
const CHS = ['2036', '7168', '7181', '7191', '9217'];
const QCard: React.FC<{ scene: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 80, y = 130, w = 1760, size = 52 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.42, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    For each <Mark on={hl ? L(scene, 0, 0.3) : -99}>non-empty subset</Mark> of <Tex tex="\{1, 2, \dots, 10\}" size={size} />, subtract its <Mark on={hl ? L(scene, 1, 0.3) : -99}>smallest</Mark> element from its <Mark on={hl ? L(scene, 1, 0.6) : -99}>largest</Mark> element. What is the <Mark on={hl ? L(scene, 2, 0.3) : -99}>sum of all these differences</Mark>?
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; at: (i: number) => number; w?: number; size?: number; gap?: number }> = ({ x, y, at: a, w = 320, size = 56, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CHS.map((c, i) => {
        const o = ease(f, a(i), 10);
        return (
          <div key={i} style={{ width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: C.card, border: `5px solid ${C.line}`, borderRadius: 22, padding: '10px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            <span style={{ color: C.muted, fontSize: 40 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

// ============================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = L(scene, 0, 0.62);
  const a = 1 - ease(f, sw, 8);
  const b = ease(f, sw + 6, 8);
  const ks = (k: number): KS => {
    if (f < sw + 4) return k === 2 ? ['P', 14] : k === 9 ? ['G', 26] : k === 5 ? ['lit', 20] : 'plain';
    return k === 3 ? ['P', sw + 6] : k === 7 ? ['G', sw + 10] : 'plain';
  };
  return (
    <>
      <Stage><Row ks={ks} /></Stage>
      <Tc x={960} y={165} tex="9 - 2" size={84} o={a * ease(f, 24, 8)} />
      <Tc x={960} y={165} tex="7 - 3" size={84} o={b} />
      <Chip x={960} y={560} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={PUR} size={64}>1023 differences</Chip>
      <Chip x={960} y={560} start={L(scene, 1, 0.1)} color={G} size={64}>5 products</Chip>
    </>
  );
};

// ============================================================ question
const Question: SceneComponent = ({ scene }) => {
  const pill = range(5).map((i) => L(scene, 2, 0.3 + 0.15 * i));
  return (
    <>
      <QCard scene={scene} />
      <ChoiceRow x={80} y={470} at={(i) => pill[i]} />
      <Stage><Row y={700} /></Stage>
    </>
  );
};

// ============================================================ asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const ks = (k: number): KS => {
    if (f < t1) return k === 2 ? ['P', 6] : k === 9 ? ['G', 12] : k === 5 ? ['lit', 9] : 'plain';
    if (f < t2) return k === 4 ? ['S', t1 + 4] : 'plain';
    const t = L(scene, 2, 0.12 + 0.065 * (k - 1));
    if (f < t) return 'free';
    return k % 3 === 1 || k === 5 ? ['out', t] : ['in', t];
  };
  return (
    <>
      <Stage><Row ks={ks} /></Stage>
      <Tc x={960} y={520} tex="9 - 2 = 7" size={80} o={win(f, L(scene, 0, 0.55), t1)} />
      <Tc x={960} y={520} tex="4 - 4 = 0" size={80} o={win(f, t1 + 12, t2 - 4)} />
      <Tc x={960} y={520} tex="2 \times 2 \times \cdots \times 2 = 2^{10} = 1024" size={70} o={ease(f, L(scene, 2, 0.45), 10) * (1 - ease(f, t3, 10))} />
      <Tc x={960} y={520} tex="2 \times 2 \times \cdots \times 2 = 2^{10} = 1024" size={70} o={ease(f, t3, 10) * 0.9} />
      {f >= t3 && (
        <>
          <Card x={420} y={700} w={260} start={t3 + 4} color={C.muted} size={64}>{'{ }'}</Card>
          <Tc x={1180} y={700} tex="1024 - 1 = 1023" size={80} o={ease(f, L(scene, 3, 0.3), 10)} />
        </>
      )}
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard scene={scene} hl={false} w={1150} size={40} />
    <ChoiceRow x={80} y={520} at={() => -99} w={218} size={48} gap={12} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-split
const COLX = [250, 780, 1220, 1660];
const ROWS: [string, number, number][] = [['\\{2,5,9\\}', 9, 2], ['\\{3,7\\}', 7, 3], ['\\{4\\}', 4, 4]];
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ry = [250, 350, 450];
  const hd = ease(f, 0, 10);
  return (
    <>
      <Stage><rect x={90} y={178} width={1740} height={4} fill={C.line} opacity={hd} /></Stage>
      {['group', 'largest', 'smallest', 'difference'].map((h, i) => <Tt key={h} x={COLX[i]} y={140} size={46} color={[C.muted, G, PUR, C.ink][i]} o={hd}>{h}</Tt>)}
      {ROWS.map(([g, big, small], r) => (
        <div key={r}>
          <Tc x={COLX[0]} y={ry[r]} tex={g} size={56} o={ease(f, L(scene, 0, 0.1 + 0.12 * r), 8)} />
          <Tc x={COLX[3]} y={ry[r]} tex={`${big - small}`} size={56} o={ease(f, L(scene, 0, 0.3 + 0.12 * r), 8)} />
          <Tc x={COLX[1]} y={ry[r]} tex={`${big}`} size={56} color={G} o={ease(f, L(scene, 1, 0.1 + 0.15 * r), 8)} />
          <Tc x={COLX[2]} y={ry[r]} tex={`${small}`} size={56} color={PUR} o={ease(f, L(scene, 2, 0.05 + 0.12 * r), 8)} />
        </div>
      ))}
      <Tc x={COLX[3]} y={570} tex="7 + 4 + 0 = 11" size={48} o={ease(f, L(scene, 0, 0.7), 10)} />
      <Tc x={COLX[1]} y={570} tex="9 + 7 + 4 = 20" size={48} color={G} o={ease(f, L(scene, 1, 0.6), 10)} />
      <Tc x={COLX[2]} y={570} tex="2 + 3 + 4 = 9" size={48} color={PUR} o={ease(f, L(scene, 2, 0.35), 10)} />
      <Tc x={960} y={660} tex="20 - 9 = 11" size={64} o={ease(f, L(scene, 2, 0.7), 10)} />
      <Stage>
        {(() => {
          const p = ease(f, L(scene, 2, 0.8), 14);
          return p > 0 ? <path d={`M ${COLX[3]} 612 C ${COLX[3]} 640 1400 650 1210 660`} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} /> : null;
        })()}
      </Stage>
      <Card x={960} y={770} w={1500} start={L(scene, 3, 0.2)} color={PUR} size={50}>
        <span><span style={{ color: G }}>(all largest)</span> − <span style={{ color: PUR }}>(all smallest)</span></span>
      </Card>
    </>
  );
};

// ============================================================ sol1-largest / sol1-smallest
const CELL = [470, 580];
const Tally: React.FC<{ scene: Scene; big: boolean }> = ({ scene, big }) => {
  const f = useCurrentFrame();
  const col = big ? G : PUR;
  const cnt = (k: number) => (big ? 2 ** (k - 1) : 2 ** (10 - k));
  const prod = (k: number) => k * cnt(k);
  const main = 7;
  // when each count cell appears
  const cT: Record<number, number> = {};
  const pT: Record<number, number> = {};
  let hops: number[] = [];
  if (big) {
    cT[7] = L(scene, 2, 0.55);
    [1, 2, 3].forEach((k, i) => (cT[k] = L(scene, 3, 0.12 + 0.28 * i)));
    hops = [4, 5, 6, 8, 9, 10];
    hops.forEach((k, i) => (cT[k] = L(scene, 4, 0.08 + 0.14 * i)));
    pT[7] = L(scene, 2, 0.8);
    [1, 2, 3, 4, 5, 6, 8, 9, 10].forEach((k, i) => (pT[k] = L(scene, 5, 0.04 + 0.1 * i)));
  } else {
    cT[7] = L(scene, 1, 0.8);
    [10, 9, 8].forEach((k, i) => (cT[k] = L(scene, 2, 0.1 + 0.25 * i)));
    hops = [6, 5, 4, 3, 2, 1];
    hops.forEach((k, i) => (cT[k] = L(scene, 3, 0.1 + 0.14 * i)));
    range(10).forEach((j) => (pT[j + 1] = L(scene, 4, 0.04 + 0.055 * j)));
  }
  const outs = big ? [8, 9, 10] : [1, 2, 3, 4, 5, 6];
  const frees = big ? [1, 2, 3, 4, 5, 6] : [8, 9, 10];
  const outT = (k: number) => L(scene, 0, big ? 0.6 + 0.15 * (k - 8) : 0.5 + 0.08 * (k - 1));
  const freeT = L(scene, 1, 0.0);
  const ks = (k: number): KS => {
    if (k === main) return [big ? 'G' : 'P', 6];
    if (outs.includes(k)) return f >= outT(k) ? ['out', outT(k)] : 'plain';
    if (frees.includes(k)) return f >= freeT ? ['free', freeT] : 'plain';
    return 'plain';
  };
  const fadeEq = 1 - ease(f, big ? L(scene, 3, 0.3) : L(scene, 2, 0.1), 10);
  const sumL = big ? L(scene, 6, 0.55) : L(scene, 4, 0.7);
  const eq = big ? '1 + 4 + 12 + \\cdots + 5120 = 9217' : '512 + 512 + 384 + \\cdots + 10 = 2036';
  return (
    <>
      <Stage><Row ks={ks} /></Stage>
      <Chip x={tx(main)} y={190} start={L(scene, 0, 0.1)} color={col} size={44}>{big ? 'largest' : 'smallest'}</Chip>
      <Tt x={85} y={CELL[0]} size={38} color={C.muted} o={ease(f, L(scene, 1, 0.3), 10)}>count</Tt>
      <Tt x={85} y={CELL[1]} size={38} color={C.muted} o={ease(f, L(scene, 1, 0.3), 10)}>product</Tt>
      {/* x2 under the free tiles */}
      {frees.map((k, i) => <Tt key={k} x={tx(k)} y={400} size={48} color={col} o={ease(f, L(scene, 1, 0.25 + 0.06 * i), 8) * (big ? fadeEq : 1) * (big ? 1 : 1 - ease(f, L(scene, 2, 0.1), 10))}>×2</Tt>)}
      {/* equations */}
      {big ? (
        <>
          <Tc x={960} y={700} tex="2^6" size={72} color={col} o={ease(f, L(scene, 1, 0.55), 10) * (1 - ease(f, L(scene, 2, 0.05), 6))} />
          <Tc x={600} y={700} tex="2^6 = 64" size={64} color={col} o={ease(f, L(scene, 2, 0.1), 10) * fadeEq} />
          <Tc x={1320} y={700} tex="7 \times 64 = 448" size={64} color={col} o={ease(f, L(scene, 2, 0.4), 10) * fadeEq} />
          <Tc x={tx(2)} y={700} tex="\{2\},\ \{1, 2\}" size={52} o={ease(f, L(scene, 3, 0.4), 10) * (1 - ease(f, L(scene, 4, 0), 10))} />
        </>
      ) : (
        <Tc x={960} y={700} tex="2 \times 2 \times 2 = 8" size={72} color={col} o={ease(f, L(scene, 1, 0.55), 10) * fadeEq} />
      )}
      {/* count + product cells */}
      {range(10).map((j) => {
        const k = j + 1;
        const co = cT[k] !== undefined ? ease(f, cT[k], 8) : 0;
        const po = pT[k] !== undefined ? ease(f, pT[k], 8) : 0;
        return (
          <div key={k}>
            <Tt x={tx(k)} y={CELL[0]} size={52} color={col} o={co} weight={900}>{cnt(k)}</Tt>
            <Tt x={tx(k)} y={CELL[1]} size={52} color={C.ink} o={po} weight={900}>{prod(k)}</Tt>
          </div>
        );
      })}
      {hops.map((k) => {
        const prev = big ? k - 1 : k + 1;
        return <Tt key={k} x={(tx(k) + tx(prev)) / 2} y={425} size={40} color={AMB} o={ease(f, cT[k] - 4, 8) * (1 - ease(f, big ? L(scene, 5, 0) : L(scene, 4, 0), 10))}>×2</Tt>;
      })}
      <Tc x={960} y={700} tex={eq} size={60} color={col} o={ease(f, sumL, 10) * (big ? 1 : 1)} />
      <Chip x={960} y={790} start={sumL + 6} color={col} size={48}>{big ? 'sum of the largest' : 'sum of the smallest'}</Chip>
    </>
  );
};
const SolLargest: SceneComponent = ({ scene }) => <Tally scene={scene} big />;
const SolSmallest: SceneComponent = ({ scene }) => <Tally scene={scene} big={false} />;

// ============================================================ sol1-answer
const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <Tc x={960} y={330} tex="\color{#0cc281}{9217} - \color{#7b61ff}{2036}" size={120} o={ease(f, L(scene, 0, 0.5), 10)} />
      <Tc x={960} y={500} tex="= 7181" size={120} color={OK} o={ease(f, t1, 10)} />
      {f >= t1 + 20 && (
        <>
          <div style={{ position: 'absolute', left: 960, top: 690, transform: `translate(-50%,-50%) scale(${pop(f, t1 + 20)})`, background: OK, color: '#fff', borderRadius: 40, padding: '14px 48px', fontSize: 80, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>C &nbsp;7181</div>
          <Sequence from={L(scene, 1, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
        </>
      )}
    </>
  );
};

// ============================================================ sol2-steps
const SolSteps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.12), t1e = L(scene, 1, 0.8);
  const wp = ease(f, t1, t1e - t1);
  const wx = lerp(tx(2), tx(9), wp);
  const walked = (j: number) => f >= t1 + ((tx(j + 1) - tx(2)) / (tx(9) - tx(2))) * (t1e - t1) - 4 && j >= 2 && j <= 8;
  const cnt = Math.min(7, Math.max(0, Math.floor(((wx - tx(2)) / 160) + 0.999)));
  const ks = (k: number): KS => (f < L(scene, 1, 0) ? 'plain' : k === 2 ? ['P', L(scene, 1, 0.02)] : k === 9 ? ['G', L(scene, 1, 0.05)] : k === 5 ? ['lit', L(scene, 1, 0.04)] : 'plain');
  return (
    <>
      <Stage>
        <Row ks={ks} />
        {range(9).map((i) => <Arc key={i} x1={tx(i + 1)} x2={tx(i + 2)} y={248} start={L(scene, 0, 0.5 + 0.045 * i)} color={C.muted} lift={34} sw={6} />)}
        {range(9).map((i) => walked(i + 1) && <Arc key={'w' + i} x1={tx(i + 1)} x2={tx(i + 2)} y={248} start={t1 - 99 + 0} color={AMB} lift={34} sw={9} />)}
        {f >= t1 && f < L(scene, 2, 0) && <circle cx={wx} cy={196} r={16} fill={AMB} />}
      </Stage>
      <Chip x={960} y={520} start={L(scene, 0, 0.7)} color={C.muted} size={56}>9 steps</Chip>
      <Tt x={620} y={650} size={64} color={AMB} o={ease(f, t1, 8) * (1 - ease(f, L(scene, 2, 0), 10))}>{cnt} step{cnt === 1 ? '' : 's'}</Tt>
      <Tc x={1300} y={650} tex="9 - 2 = 7" size={72} o={ease(f, L(scene, 1, 0.8), 10) * (1 - ease(f, L(scene, 2, 0), 10))} />
      <Card x={960} y={660} w={1200} start={L(scene, 2, 0.15)} color={C.muted} size={54}>steps in each group</Card>
      <Card x={960} y={660} w={1200} start={L(scene, 2, 0.58)} color={G} size={54}>groups across each step</Card>
    </>
  );
};

// ============================================================ sol2-cross
const SolCross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = (k: number): KS => {
    const t = L(scene, 0, 0.2);
    if (f < t) return 'plain';
    if (k === 2) return ['P', t + 20];
    if (k === 5 || k === 9) return ['G', t + 20];
    return k <= 3 ? ['pt', t] : ['gt', t];
  };
  const cp = ease(f, L(scene, 0, 0.05), 14);
  const lt = f >= L(scene, 2, 0.85) ? '2^7 - 1 = 128 - 1 = 127' : '2^7 - 1 = 128 - 1';
  return (
    <>
      <Stage>
        <Row ks={ks} />
        <line x1={640} y1={190} x2={640} y2={190 + 400 * cp} stroke={C.ink} strokeWidth={7} strokeDasharray="16 12" />
      </Stage>
      <Tt x={640} y={160} size={44} color={C.muted} o={cp}>step 3 → 4</Tt>
      <Tc x={400} y={470} tex="2" size={64} color={PUR} o={ease(f, L(scene, 0, 0.6), 10)} />
      <Tc x={1280} y={470} tex="5, 9" size={64} color={G} o={ease(f, L(scene, 0, 0.6), 10)} />
      <Tc x={340} y={580} tex="2^3 - 1 = 8 - 1 = 7" size={48} color={PUR} o={ease(f, L(scene, 1, 0.55), 10)} />
      <Tc x={1280} y={580} tex={lt} size={56} color={G} o={ease(f, L(scene, 2, 0.4), 10)} />
      <Tc x={960} y={710} tex="7 \times 127 = 889" size={80} o={ease(f, L(scene, 3, 0.4), 10)} />
      <Chip x={960} y={800} start={L(scene, 3, 0.7)} color={AMB} size={46}>groups cross 3 → 4</Chip>
    </>
  );
};

// ============================================================ sol2-total
const PRODS = [511, 765, 889, 945, 961, 945, 889, 765, 511];
const CNTS = ['1 | 9', '2 | 8', '3 | 7', '4 | 6', '5 | 5'];
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // landing time for the product under step j (1..9)
  const pT: Record<number, number> = {
    1: L(scene, 0, 0.75), 2: L(scene, 1, 0.12), 3: L(scene, 1, 0.45), 4: L(scene, 1, 0.78), 5: L(scene, 2, 0.8),
    6: L(scene, 3, 0.3), 7: L(scene, 3, 0.45), 8: L(scene, 3, 0.6), 9: L(scene, 3, 0.75),
  };
  const cutTimes: [number, number][] = [[L(scene, 0, 0.05), 1], [L(scene, 1, 0.05), 2], [L(scene, 1, 0.4), 3], [L(scene, 1, 0.72), 4], [L(scene, 2, 0.3), 5]];
  let cj = 1, ct = cutTimes[0][0];
  cutTimes.forEach(([t, j]) => { if (f >= t) { cj = j; ct = t; } });
  const prevJ = cj === 1 ? 1 : cj - 1;
  const cx = lerp(stepX(prevJ), stepX(cj), cj === 1 ? 1 : ease(f, ct, 14));
  const cutO = ease(f, cutTimes[0][0], 8) * (1 - ease(f, L(scene, 3, 0), 10));
  const ks = (k: number): KS => (f < cutTimes[0][0] ? 'plain' : k <= cj ? 'pt' : 'gt');
  const eqs: [number, number, number, string][] = [
    [L(scene, 0, 0.3), L(scene, 1, 0), 0, '1 \\times 511 = 511'],
    [L(scene, 1, 0.08), L(scene, 1, 0.4), 0, '3 \\times 255 = 765'],
    [L(scene, 1, 0.4), L(scene, 1, 0.72), 0, '7 \\times 127 = 889'],
    [L(scene, 1, 0.72), L(scene, 2, 0), 0, '15 \\times 63 = 945'],
    [L(scene, 2, 0.15), L(scene, 3, 0), 0, '31 \\times 31 = 961'],
  ];
  return (
    <>
      <Stage>
        <Row ks={ks} />
        {range(9).map((i) => <Arc key={i} x1={tx(i + 1)} x2={tx(i + 2)} y={248} start={-99} color={C.muted} lift={30} sw={5} />)}
        <line x1={cx} y1={200} x2={cx} y2={400} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={cutO} />
      </Stage>
      {range(9).map((i) => {
        const j = i + 1;
        const o = ease(f, pT[j], 10);
        return (
          <div key={j}>
            <Tt x={stepX(j)} y={445} size={48} color={j >= 6 ? AMB : OK} o={o} weight={900}>{PRODS[i]}</Tt>
            {j <= 5 && <Tt x={stepX(j)} y={520} size={48} color={C.muted} o={ease(f, pT[j] + 6, 10)}>{CNTS[i]}</Tt>}
          </div>
        );
      })}
      {eqs.map(([a, b, , tex], i) => <Tc key={i} x={960} y={650} tex={tex} size={76} o={win(f, a, b)} />)}
      <Tc x={960} y={745} tex="2^9 - 1 = 511" size={48} color={C.muted} o={win(f, L(scene, 0, 0.45), L(scene, 1, 0.05))} />
      <Chip x={960} y={650} start={L(scene, 3, 0.8)} end={L(scene, 4, 0)} color={G} size={60}>5 products</Chip>
      <Tc x={960} y={650} tex="511 + 765 + 889 + 945 = 3110" size={60} o={win(f, L(scene, 4, 0.1), L(scene, 5, 0.05))} />
      <Tc x={960} y={745} tex="2 \times 3110 = 6220" size={64} o={win(f, L(scene, 4, 0.55), L(scene, 5, 0.05))} />
      {f >= L(scene, 5, 0.1) && (
        <>
          <Tc x={960} y={650} tex="6220 + 961 \phantom{{}= 7181}" size={84} color={OK} o={ease(f, L(scene, 5, 0.1), 10)} />
          <Tc x={960} y={650} tex="\phantom{6220 + 961} {}= 7181" size={84} color={OK} o={ease(f, L(scene, 5, 0.6), 10)} />
          <Sequence from={L(scene, 5, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
        </>
      )}
      <Card x={960} y={790} w={1560} start={L(scene, 6, 0.1)} color={PUR} size={48}>adding distances → count who crosses each step</Card>
    </>
  );
};

// ============================================================ traps
const TrapHead: React.FC<{ letter: string; y: number; o: number; note?: string }> = ({ letter, y, o, note }) => (
  <div style={{ position: 'absolute', left: 960, top: y, transform: 'translate(-50%,-50%)', opacity: o, display: 'flex', alignItems: 'center', gap: 22 }}>
    <span style={{ background: RED, color: '#fff', borderRadius: 18, width: 84, height: 84, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900 }}>{letter}</span>
    {note && <span style={{ fontSize: 54, fontWeight: 800, color: RED, whiteSpace: 'nowrap' }}>{note}</span>}
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = (i: number, t = 0.1) => ease(f, L(scene, i, t), 10);
  const w = (i: number, t = 0.1) => win(f, L(scene, i, t), L(scene, i + 1, 0));
  return (
    <>
      <TrapHead letter="E" y={200} o={w(0)} note="largest only" />
      <Tc x={960} y={400} tex="9217" size={130} color={RED} o={w(0, 0.2)} />
      <TrapHead letter="A" y={200} o={w(1)} note="smallest only" />
      <Tc x={960} y={400} tex="2036" size={130} color={RED} o={w(1, 0.2)} />
      <TrapHead letter="B" y={200} o={win(f, L(scene, 2, 0.1), L(scene, 4, 0))} />
      <Tc x={960} y={340} tex="9 \times 1024 - 2 \times 1024" size={64} o={win(f, L(scene, 2, 0.35), L(scene, 4, 0))} />
      <Tc x={960} y={430} tex="= 9216 - 2048 = 7168" size={64} color={RED} o={win(f, L(scene, 2, 0.7), L(scene, 4, 0))} />
      <Tc x={600} y={560} tex="9217 = 9216 + 1" size={60} color={G} o={win(f, L(scene, 3, 0.1), L(scene, 4, 0))} />
      <Tc x={1300} y={560} tex="2036 = 2048 - 12" size={60} color={PUR} o={win(f, L(scene, 3, 0.35), L(scene, 4, 0))} />
      <Tc x={960} y={680} tex="7168 + 13 = 7181" size={72} o={win(f, L(scene, 3, 0.65), L(scene, 4, 0))} />
      <TrapHead letter="D" y={200} o={win(f, L(scene, 4, 0.05))} />
      <Tc x={960} y={340} tex="7191 = 7181 + 10" size={80} color={RED} o={win(f, L(scene, 4, 0.2))} />
      <Tc x={960} y={470} tex="9217 - 2026 = 7191" size={72} o={win(f, L(scene, 4, 0.55))} />
      <Tt x={960} y={565} size={44} color={C.muted} o={win(f, L(scene, 4, 0.7))}>smallest list is missing the group {'{10}'}</Tt>
      <Stage>
        {f >= L(scene, 5, 0) && <g opacity={e(5, 0.05)}><Tile label={10} x={780} y={700} ks={['S', L(scene, 5, 0.15)]} size={130} f={f} /></g>}
      </Stage>
      <Tc x={1180} y={700} tex="10 - 10 = 0" size={80} o={e(5, 0.35)} />
    </>
  );
};

// ============================================================ variant
const VXS = (k: number) => 560 + 160 * (k - 1);
const VText = 'For each non-empty subset of {1, 2, 3, 4, 5, 6}: largest − smallest. Sum of all the differences?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={960} y={210} w={1700} start={0} color={PUR} size={52}>{VText}</Card>
    <Stage><Row n={6} xs={VXS} y={520} /></Stage>
    <Chip x={960} y={700} start={L(scene, 1, 0.3)} color={G} size={52}>sum of all the differences?</Chip>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={640} y={220} w={1100} start={-99} color={PUR} size={42}>{VText}</Card>
    <Stage><Row n={6} xs={(k) => 160 + 150 * (k - 1)} y={520} size={86} /></Stage>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ variant-answer
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const vsx = (j: number) => 640 + 160 * (j - 1);
  const pv = [31, 45, 49, 45, 31];
  const lands = [L(scene, 0, 0.7), L(scene, 1, 0.3), L(scene, 1, 0.85), L(scene, 2, 0.22), L(scene, 2, 0.34)];
  const cutTimes = [L(scene, 0, 0.45), L(scene, 1, 0.05), L(scene, 1, 0.55)];
  const cj = f >= cutTimes[2] ? 3 : f >= cutTimes[1] ? 2 : 1;
  const cx = cj === 1 ? vsx(1) : lerp(vsx(cj - 1), vsx(cj), ease(f, cutTimes[cj - 1], 14));
  const cutO = win(f, cutTimes[0], L(scene, 2, 0));
  const ks = (k: number): KS => (f < cutTimes[0] || f >= L(scene, 2, 0) ? 'plain' : k <= cj ? 'pt' : 'gt');
  const two = (l: string, r: string) => `\\color{${PUR}}{${l}} \\qquad \\color{${G}}{${r}}`;
  return (
    <>
      <Stage>
        <Row n={6} xs={VXS} ks={ks} />
        {range(5).map((i) => <Arc key={i} x1={VXS(i + 1)} x2={VXS(i + 2)} y={248} start={L(scene, 0, 0.05 + 0.06 * i)} color={C.muted} lift={34} />)}
        <line x1={cx} y1={200} x2={cx} y2={400} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={cutO} />
      </Stage>
      {['1 | 5', '2 | 4', '3 | 3'].map((s, i) => <Tt key={s} x={vsx(i + 1)} y={520} size={48} color={C.muted} o={ease(f, cutTimes[i] + 6, 10)}>{s}</Tt>)}
      <Tc x={960} y={735} tex={two('2^1 - 1 = 1', '2^5 - 1 = 31')} size={52} o={win(f, L(scene, 0, 0.55), L(scene, 1, 0))} />
      <Tc x={960} y={735} tex={two('2^2 - 1 = 3', '2^4 - 1 = 15')} size={52} o={win(f, L(scene, 1, 0.1), L(scene, 1, 0.5))} />
      <Tc x={960} y={735} tex={two('2^3 - 1 = 7', '2^3 - 1 = 7')} size={52} o={win(f, L(scene, 1, 0.6), L(scene, 2, 0))} />
      {range(5).map((i) => <Tt key={i} x={vsx(i + 1)} y={445} size={52} color={OK} weight={900} o={ease(f, lands[i], 10)}>{pv[i]}</Tt>)}
      <Tc x={960} y={635} tex="1 \times 31 = 31" size={76} o={win(f, L(scene, 0, 0.4), L(scene, 1, 0))} />
      <Tc x={960} y={635} tex="3 \times 15 = 45" size={76} o={win(f, L(scene, 1, 0.05), L(scene, 1, 0.5))} />
      <Tc x={960} y={635} tex="7 \times 7 = 49" size={76} o={win(f, L(scene, 1, 0.55), L(scene, 2, 0))} />
      <Tc x={960} y={680} tex="31 + 45 + 49 + 45 + 31 \phantom{{}= 201}" size={72} color={OK} o={ease(f, L(scene, 2, 0.55), 10)} />
      <Tc x={960} y={680} tex="\phantom{31 + 45 + 49 + 45 + 31} {}= 201" size={72} color={OK} o={ease(f, L(scene, 2, 0.82), 10)} />
      {f >= L(scene, 2, 0.6) && <Sequence from={L(scene, 2, 1)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
    </>
  );
};

// ============================================================ recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(7);
  const pile = ['{2, 5, 9}', '{3, 7}', '{4}', '{1, 10}', '{6, 8}', '{1, 4, 6}', '{5, 9, 10}', '{2, 3}', '{7}', '{1, 3, 8}', '{4, 9}', '{2, 6, 10}'].map((s, i) => ({ s, x: 140 + (i % 4) * 440 + rnd() * 60, y: 200 + Math.floor(i / 4) * 190 + rnd() * 40, r: (rnd() - 0.5) * 14 }));
  const pileO = ease(f, 0, 10) * (1 - ease(f, L(scene, 1, 0.05), 12));
  const cutX = 960;
  const off = 1 - ease(f, L(scene, 3, 0), 10);
  const cntOff = 1 - ease(f, L(scene, 2, 0), 10);
  return (
    <>
      {pileO > 0 && pile.map((p, i) => (
        <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, opacity: pileO, transform: `rotate(${p.r}deg)`, background: C.card, border: `4px solid ${C.line}`, borderRadius: 16, padding: '8px 22px', fontSize: 50, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{p.s}</div>
      ))}
      <Stage>
        <Row o={ease(f, L(scene, 1, 0.1), 10)} ks={() => 'plain'} />
        {range(9).map((i) => <Arc key={i} x1={tx(i + 1)} x2={tx(i + 2)} y={248} start={L(scene, 2, 0.15 + 0.05 * i)} color={AMB} lift={34} sw={6} o={off} />)}
        <line x1={cutX} y1={200} x2={cutX} y2={400} stroke={C.ink} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, L(scene, 2, 0.35), 10) * off} />
      </Stage>
      {range(10).map((j) => <Tt key={j} x={tx(j + 1)} y={440} size={48} color={G} weight={900} o={ease(f, L(scene, 1, 0.3 + 0.03 * j), 8) * cntOff}>{2 ** j}</Tt>)}
      <Tt x={960} y={505} size={48} color={G} o={ease(f, L(scene, 1, 0.3), 8) * cntOff}>as the largest</Tt>
      {range(10).map((j) => <Tt key={j} x={tx(j + 1)} y={610} size={48} color={PUR} weight={900} o={ease(f, L(scene, 1, 0.6 + 0.025 * j), 8) * cntOff}>{2 ** (9 - j)}</Tt>)}
      <Tt x={960} y={675} size={48} color={PUR} o={ease(f, L(scene, 1, 0.6), 8) * cntOff}>as the smallest</Tt>
      {range(9).map((i) => <Tt key={i} x={stepX(i + 1)} y={445} size={48} color={OK} weight={900} o={ease(f, L(scene, 2, 0.35 + 0.05 * i), 8) * off}>{PRODS[i]}</Tt>)}
      <SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />
    </>
  );
};

// ============================================================ sheet
const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-split': SolSplit, 'sol1-largest': SolLargest, 'sol1-smallest': SolSmallest,
  'sol1-answer': SolAnswer, 'sol2-steps': SolSteps, 'sol2-cross': SolCross, 'sol2-total': SolTotal, traps: Traps, variant: Variant, try2: Try2,
  'variant-answer': VariantAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ============================================================ thumb
export const Thumb: React.FC = () => {
  const rows: { y: number; ks: number[]; o: number }[] = [
    { y: 70, ks: [2, 5, 9], o: 1 }, { y: 205, ks: [3, 7], o: 1 }, { y: 340, ks: [1, 4, 6, 10], o: 1 },
  ];
  const f = 0;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ fontSize: 90, whiteSpace: 'nowrap' }}>List Every</span>, <span key="b" style={{ color: RED }}>Subset?</span>]}>
      <svg width={640} height={560} viewBox="0 0 640 560">
        {rows.map((r) => {
          const mn = Math.min(...r.ks), mx = Math.max(...r.ks);
          return (
            <g key={r.y}>
              <text x={20} y={r.y} textAnchor="middle" dominantBaseline="central" fontSize={80} fontWeight={800} fill={C.muted}>{'{'}</text>
              {r.ks.map((k, i) => <Tile key={k} label={k} x={105 + i * 120} y={r.y} size={104} f={f} ks={k === mn ? 'P' : k === mx ? 'G' : 'lit'} />)}
              <text x={105 + (r.ks.length - 1) * 120 + 78} y={r.y} textAnchor="middle" dominantBaseline="central" fontSize={80} fontWeight={800} fill={C.muted}>{'}'}</text>
            </g>
          );
        })}
        <g opacity={0.35}>
          <text x={20} y={462} textAnchor="middle" dominantBaseline="central" fontSize={80} fontWeight={800} fill={C.muted}>{'{'}</text>
          <Tile label={8} x={105} y={462} size={104} f={f} ks="lit" />
          <Tile label={9} x={225} y={462} size={104} f={f} ks="lit" />
          <text x={303} y={462} textAnchor="middle" dominantBaseline="central" fontSize={80} fontWeight={800} fill={C.muted}>{'}'}</text>
        </g>
        <text x={165} y={530} textAnchor="middle" dominantBaseline="central" fontSize={70} fontWeight={900} fill={C.muted}>…</text>
      </svg>
    </ThumbFrame>
  );
};
