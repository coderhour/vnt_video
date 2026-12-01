import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-11-30-mountain-order-a2-a5';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const VIO = C.violet;
const RED = C.red;
const OK = C.green;
const BLU = C.blue;
const AMB = C.amber;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
const BIGN = 1e7;

// ---------------------------------------------------------------- text pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, weight = 800, w = 880, box, edge, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: align, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '14px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = INK, box, edge, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 700 : x, ...(center && { width: 1400, display: 'flex', justifyContent: 'center' }), top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, pointerEvents: 'none' }}>
      <span style={{ display: 'inline-block', lineHeight: 1.3, ...(box && { background: '#fff', borderRadius: 22, padding: '6px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
        <Tex tex={tex} size={size} color={color} />
      </span>
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.6 + 0.4 * pop(f, start)})` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the mountain row (shared figure)
type Cfg = { x0: number; dx: number; y: number; s: number; u: number };
const BIG: Cfg = { x0: 360, dx: 200, y: 650, s: 140, u: 40 };
const V6: Cfg = { x0: 460, dx: 200, y: 650, s: 140, u: 40 };
const SM: Cfg = { x0: 110, dx: 120, y: 650, s: 96, u: 26 };
const QC: Cfg = { x0: 130, dx: 130, y: 690, s: 100, u: 24 };
const QCQ: Cfg = { ...QC, y: 725 };
const cxOf = (c: Cfg, i: number) => c.x0 + c.dx * i;
const EX = [1, 3, 6, 7, 5, 4, 2];
const EX6 = [1, 3, 4, 6, 5, 2];

type Ov = { stroke?: string; fill?: string; glow?: number; bar?: string };
const ALabel: React.FC<{ x: number; y: number; i: number; size: number; color: string; opacity: number }> = ({ x, y, i, size, color, opacity }) => (
  <text x={x} y={y} fontSize={size} fontWeight={800} fontStyle="italic" textAnchor="middle" dominantBaseline="central" fill={color} opacity={opacity}>
    a<tspan fontSize={size * 0.62} dy={size * 0.2} fontStyle="normal">{i + 1}</tspan>
  </text>
);

const MRow: React.FC<{
  cfg: Cfg; vals: (number | null)[]; t?: number[]; bars?: boolean; labels?: number; fade?: number;
  mark?: { at: number; idx: [number, number]; colors?: [string, string] }; outline?: number; ov?: Record<number, Ov>; slotFill?: Record<number, string>;
}> = ({ cfg, vals, t, bars = true, labels, fade = 1, mark, outline, ov = {}, slotFill = {} }) => {
  const f = useCurrentFrame();
  const base = cfg.y - cfg.s / 2 - 10;
  const mx = Math.max(...vals.map((v) => v ?? 0));
  const mk = mark ? F(f, mark.at, 12) : 0;
  const cols: [string, string] = mark?.colors ?? [VIO, GRN];
  const pts: [number, number][] = [];
  const ls = Math.max(48, cfg.s * 0.4);
  return (
    <g opacity={fade}>
      {vals.map((v, i) => {
        const x = cxOf(cfg, i);
        const p = v == null ? 0 : F(f, t?.[i] ?? -BIGN, 10);
        const mi = mark ? mark.idx.indexOf(i) : -1;
        const o = ov[i] ?? {};
        let stroke = o.stroke ?? INK;
        let sw = 4;
        let fill = o.fill ?? '#fff';
        if (p === 0) {
          stroke = '#b8bfd0';
          fill = slotFill[i] ?? 'rgba(255,255,255,0.55)';
        }
        if (mi >= 0 && mk > 0) {
          stroke = cols[mi];
          sw = 4 + 5 * mk;
          if (p > 0) fill = mi === 0 ? C.violetSoft : C.primarySoft;
        }
        const h = v == null ? 0 : cfg.u * v * p;
        if (v != null && p > 0) pts.push([x, base - h]);
        const barCol = o.bar ?? (mi >= 0 && mk > 0 ? cols[mi] : v === mx ? GRN : '#cdd3ea');
        return (
          <g key={i}>
            {bars && h > 0 && <rect x={x - cfg.s * 0.38} y={base - h} width={cfg.s * 0.76} height={h} rx={10} fill={barCol} opacity={mi >= 0 && mk > 0 ? 0.55 : 1} />}
            {o.glow ? <rect x={x - cfg.s / 2 - 8} y={cfg.y - cfg.s / 2 - 8} width={cfg.s + 16} height={cfg.s + 16} rx={26} fill="none" stroke={AMB} strokeWidth={8} opacity={o.glow} /> : null}
            <rect x={x - cfg.s / 2} y={cfg.y - cfg.s / 2} width={cfg.s} height={cfg.s} rx={18} fill={fill} stroke={stroke} strokeWidth={sw} strokeDasharray={p === 0 ? '12 9' : undefined} />
            {p > 0 && <text x={x} y={cfg.y + 3} fontSize={cfg.s * 0.58} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={mi >= 0 && mk > 0 ? cols[mi] : INK} opacity={p} transform={`translate(0 ${(1 - p) * -14})`}>{v}</text>}
            {labels !== undefined && <ALabel x={x} y={cfg.y + cfg.s / 2 + ls * 0.95} i={i} size={ls} color={mi >= 0 && mk > 0 ? cols[mi] : INK} opacity={F(f, labels + i * 5, 10)} />}
          </g>
        );
      })}
      {outline !== undefined && bars && pts.length > 1 && (
        <polyline points={pts.map((p) => p.join(',')).join(' ')} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - F(f, outline, 26)} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, outline, 4)} />
      )}
    </g>
  );
};

const Tile: React.FC<{ x: number; y: number; n: number | string; s?: number; color?: string; fill?: string; opacity?: number }> = ({ x, y, n, s = 70, color = INK, fill = '#fff', opacity = 1 }) => (
  <g opacity={opacity}>
    <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={color} strokeWidth={4} />
    <text x={x} y={y + 2} fontSize={s * 0.6} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={color}>{n}</text>
  </g>
);

/** A tile that flies from a to b between frames s and s+d (then is gone: the row pops the value in). */
const Fly: React.FC<{ a: [number, number]; b: [number, number]; start: number; d?: number; n: number; s?: number }> = ({ a, b, start, d = 16, n, s = 70 }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + d + 2) return null;
  const p = F(f, start, d);
  return <Tile x={a[0] + (b[0] - a[0]) * p} y={a[1] + (b[1] - a[1]) * p} n={n} s={s + (96 - s) * p * 0.0} color={VIO} fill="#fff" />;
};

const CArrow: React.FC<{ a: [number, number]; b: [number, number]; c: [number, number]; start: number; end?: number; color: string }> = ({ a, b, c, start, end, color }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 4, 10);
  if (o <= 0) return null;
  const p = F(f, start, 18);
  const ang = (Math.atan2(b[1] - c[1], b[0] - c[0]) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <path d={`M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" />
      {p > 0.92 && <polygon points="0,0 -30,-17 -30,17" fill={color} transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`} />}
    </g>
  );
};

const LRChip: React.FC<{ x: number; y: number; ch: string; start: number; end?: number; size?: number; ring?: string; ringAt?: number; dim?: boolean }> = ({ x, y, ch, start, end, size = 84, ring, ringAt = 0, dim }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 8, 10);
  if (o <= 0) return null;
  const col = ch === 'L' ? VIO : ch === 'R' ? BLU : '#9aa3b8';
  const rg = ring ? F(f, ringAt, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * (ch.length > 1 ? 0.36 : 0.56), fontWeight: 900, opacity: o * (dim ? 0.35 : 1), transform: `scale(${0.6 + 0.4 * pop(f, start)})`, boxShadow: rg > 0 ? `0 0 0 ${8 * rg}px ${ring}` : undefined, whiteSpace: 'nowrap' }}>
      {ch}
    </div>
  );
};

const MOVES = 'LRLRRL';
const chipX = (j: number) => 960 + (j - 2.5) * 130;

const Choice: React.FC<{ x: number; y: number; i: number; start: number; size?: number; edge?: string }> = ({ x, y, i, start, size = 52, edge }) => {
  const f = useCurrentFrame();
  const vals = ['24', '32', '44', '48', '52'];
  const p = F(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 330, boxSizing: 'border-box', background: '#fff', borderRadius: 20, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : '5px solid transparent', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <span style={{ color: C.muted, fontSize: size * 0.7, marginRight: 22 }}>{'ABCDE'[i]}</span>
      {vals[i]}
    </div>
  );
};

const Mini: React.FC<{ x: number; y: number; start: number; digits: string; label: string }> = ({ x, y, start, digits, label }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 12);
  const tk = F(f, start + 14, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ background: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 54, fontWeight: 800, letterSpacing: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{digits}</div>
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ opacity: tk, transform: `scale(${0.6 + 0.4 * tk})` }}>
          <circle cx={27} cy={27} r={27} fill={GRN} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ fontSize: 38, fontWeight: 700, color: C.muted, marginTop: 4, marginLeft: 8 }}>{label}</div>
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const JUMBLES = [[4, 1, 6, 2, 7, 3, 5], [2, 7, 1, 5, 3, 6, 4], [6, 3, 5, 1, 7, 2, 4], [3, 6, 2, 7, 4, 1, 5], [5, 2, 7, 3, 1, 6, 4], [1, 6, 3, 7, 2, 5, 4]];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const settle = L(1, 0.02);
  const vals = f < settle ? JUMBLES[Math.floor(f / 10) % JUMBLES.length] : EX;
  return (
    <>
      <Stage>
        <MRow cfg={BIG} vals={vals} outline={L(1, 0.3)} fade={1} />
      </Stage>
      <Eq x={640} y={140} start={4} tex={'7!=5040'} size={84} box edge={INK} center />
      <Pillx x={1180} y={158} start={L(1, 0.5)} color={VIO} size={56}>only 64</Pillx>
    </>
  );
};

const QCard: React.FC<{ start: number; marks: number[] }> = ({ start, marks }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 14);
  return (
    <div style={{ position: 'absolute', left: 50, top: 110, width: 1050, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '14px 26px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.25 }}>
        Arrange 1, 2, …, 7 in a row. It is <b style={{ color: VIO }}>unimodal</b> if it <Mark on={marks[0]}>rises to its biggest number, then falls</Mark>:
      </div>
      <div style={{ margin: '4px 0' }}><Tex tex={'a_1<a_2<\\cdots<a_k>a_{k+1}>\\cdots>a_7'} size={48} /></div>
      <div style={{ fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>
        How many unimodal rows have <Mark on={marks[1]}><Tex tex={'a_2<a_5'} size={48} /></Mark>?
      </div>
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <MRow cfg={QCQ} vals={EX} outline={-100} labels={L(3, 0.15)} mark={{ at: L(4, 0.35), idx: [1, 4] }} />
      </Stage>
      <QCard start={L(0, 0.05)} marks={[L(1, 0.3), L(4, 0.3)]} />
      <Mini x={1130} y={560} start={L(2, 0.1)} digits="1234567" label="only rising" />
      <Mini x={1130} y={700} start={L(2, 0.45)} digits="7654321" label="only falling" />
      {[0, 1, 2].map((i) => <Choice key={i} x={1130} y={130 + i * 84} i={i} start={L(5, 0.05 + 0.3 * i)} />)}
      {[3, 4].map((i) => <Choice key={i} x={1130} y={130 + i * 84} i={i} start={L(6, 0.05 + 0.4 * (i - 3))} />)}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <MRow cfg={BIG} vals={EX} labels={0} outline={-100} ov={{ 3: { glow: pulse(f, L(1, 0.15), 40) } }} mark={{ at: L(2, 0.1), idx: [1, 4] }} />
      </Stage>
      <Tx x={960} y={108} start={L(1, 0.15)} size={52} align="center" w={1500}>Climbs to <span style={{ color: GRN }}>7</span>, then only goes down</Tx>
      <Eq x={1590} y={150} start={L(2, 0.45)} tex={'a_2<a_5'} size={64} box edge={INK} center />
      <Tx x={1590} y={290} start={L(2, 0.55)} size={44} color={C.muted} w={400} align="center">2nd &lt; 5th</Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <MRow cfg={QC} vals={EX} labels={-100} mark={{ at: -100, idx: [1, 4] }} />
    </Stage>
    <Tx x={80} y={125} start={-30} size={46} w={1080} box edge={GRN}><span style={{ whiteSpace: 'nowrap' }}>How many unimodal rows have <Tex tex={'a_2<a_5'} size={50} />?</span></Tx>
    {range(5).map((i) => <ChSmall key={i} x={80 + i * 205} y={345} i={i} />)}
    <Countdown scene={scene} seconds={5} x={1480} y={590} tick={TICK} />
  </>
);

const ChSmall: React.FC<{ x: number; y: number; i: number }> = ({ x, y, i }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 190, boxSizing: 'border-box', background: '#fff', borderRadius: 18, padding: '4px 16px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
    <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>{['24', '32', '44', '48', '52'][i]}
  </div>
);

const Setup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const dropAt = L(0, 0.7);
  const bob = Math.sin(f / 9) * 8;
  const hy = f < dropAt ? 360 + bob : 360 + (BIG.y - 360) * F(f, dropAt, 12);
  const t = [L(1, 0.5), L(1, 0.57), L(1, 0.64), dropAt + 12, L(1, 0.71), L(1, 0.78), L(1, 0.85)];
  return (
    <>
      <Stage>
        <MRow cfg={BIG} vals={EX} t={t} />
        {f < dropAt + 14 && <Tile x={cxOf(BIG, 3)} y={hy} n={7} s={110} color={GRN} />}
      </Stage>
      <Tx x={360} y={125} start={L(1, 0.05)} size={44} w={700} align="center" color={VIO}>left of 7 <Tex tex={'\\{1,3,6\\}'} size={52} /></Tx>
      <Tx x={1260} y={125} start={L(1, 0.25)} size={44} w={700} align="center" color={BLU}>right of 7 <Tex tex={'\\{2,4,5\\}'} size={52} /></Tx>
      <Tx x={560} y={215} start={L(1, 0.55)} size={44} w={480} align="center" color={VIO}>goes up ↗</Tx>
      <Tx x={1360} y={215} start={L(1, 0.75)} size={44} w={480} align="center" color={BLU}>comes down ↘</Tx>
      <Tx x={960} y={770} start={L(0, 0.2)} end={L(1, 0.0)} size={44} w={1400} align="center" color={C.muted}>Where does the 7 go? Spot 1, 2, … or 7?</Tx>
    </>
  );
};

// ---- table of cases (right panel of Solution 1)
type Entry = { tex: string; at: number } | null;
const Table: React.FC<{ rows: Entry[]; act: [number, number, number][] }> = ({ rows, act }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 960, top: 118, width: 880, fontSize: 40, fontWeight: 800, color: C.muted, textAlign: 'center' }}>Where the 7 sits: spot <i>k</i></div>
      {rows.map((r, i) => {
        const k = i + 1;
        const a = act.find((x) => x[0] === k);
        const on = a ? F(f, a[1], 8) * (a[2] > 0 ? 1 - F(f, a[2], 8) : 1) : 0;
        const o = r ? F(f, r.at, 12) : 0;
        return (
          <div key={k} style={{ position: 'absolute', left: 960, top: 175 + i * 86, width: 880, height: 74, boxSizing: 'border-box', background: '#fff', borderRadius: 20, border: `5px solid ${on > 0.01 ? AMB : 'transparent'}`, boxShadow: '0 3px 12px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', padding: '0 34px', gap: 40 }}>
            <div style={{ width: 170, fontSize: 46, fontWeight: 800, color: INK, whiteSpace: 'nowrap' }}><Tex tex={`k=${k}`} size={50} /></div>
            <div style={{ position: 'relative', flex: 1, height: 70, display: 'flex', alignItems: 'center' }}>
              {!r || o < 1 ? <span style={{ fontSize: 46, fontWeight: 800, color: '#c4c9d8', position: 'absolute' }}>?</span> : null}
              {r && <span style={{ opacity: o, whiteSpace: 'nowrap', transform: `translateX(${(1 - o) * 16}px)` }}><Tex tex={r.tex} size={56} color={r.tex === '0' ? RED : INK} /></span>}
            </div>
          </div>
        );
      })}
    </>
  );
};

const Easy: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const seg = (i: number): [number, number] => [L(i), i + 1 < scene.lines.length ? L(i + 1) : scene.frames];
  const Ex: React.FC<{ i: number; vals: number[]; mark?: boolean; colors?: [string, string]; bracket?: number }> = ({ i, vals, mark = true, colors, bracket }) => (
    <Sequence from={seg(i)[0]} durationInFrames={seg(i)[1] - seg(i)[0]} layout="none">
      <MRow cfg={SM} vals={vals} labels={0} mark={mark ? { at: 8, idx: [1, 4], colors } : undefined} />
      {bracket ? <BracketSvg x1={cxOf(SM, 0) - 40} x2={cxOf(SM, bracket - 1) + 40} y={785} /> : null}
    </Sequence>
  );
  return (
    <>
      <Stage>
        <Ex i={0} vals={[7, 6, 5, 4, 3, 2, 1]} colors={[RED, RED]} />
        <Ex i={1} vals={[1, 7, 6, 5, 4, 3, 2]} colors={[RED, RED]} />
        <Ex i={2} vals={[1, 2, 3, 4, 7, 6, 5]} colors={[OK, OK]} />
        <Ex i={3} vals={[1, 2, 3, 4, 7, 6, 5]} colors={[OK, OK]} />
        <Ex i={4} vals={[1, 2, 3, 4, 5, 7, 6]} colors={[OK, OK]} bracket={6} />
        <Ex i={5} vals={[1, 2, 3, 4, 5, 6, 7]} colors={[OK, OK]} />
      </Stage>
      <Table
        rows={[{ tex: '0', at: L(0, 0.8) }, { tex: '0', at: L(1, 0.8) }, null, null, { tex: '\\text{C}(6,4)=15', at: L(3, 0.45) }, { tex: '\\text{C}(6,5)=6', at: L(5, 0.15) }, { tex: '\\text{C}(6,6)=1', at: L(5, 0.4) }]}
        act={[[1, L(0), L(1)], [2, L(1), L(2)], [5, L(2), L(4)], [6, L(4), 0], [7, L(4), 0]]}
      />
      <Tx x={80} y={125} start={L(0, 0.1)} end={L(1)} size={46} w={820}>7 first: the rest only fall</Tx>
      <Eq x={80} y={215} start={L(0, 0.55)} end={L(1)} tex={'a_2>a_5'} size={64} color={RED} />
      <Tx x={80} y={125} start={L(1, 0.1)} end={L(2)} size={46} w={820}>7 in spot 2</Tx>
      <Eq x={80} y={215} start={L(1, 0.4)} end={L(2)} tex={'a_2=7\\ \\text{(biggest)}'} size={60} color={RED} />
      <Tx x={80} y={125} start={L(2, 0.1)} end={L(4)} size={46} w={820}>7 in spot 5</Tx>
      <Eq x={80} y={215} start={L(2, 0.4)} end={L(3)} tex={'a_5=7\\ \\text{(biggest)}'} size={60} color={OK} />
      <Eq x={80} y={215} start={L(3, 0.3)} end={L(4)} tex={'\\binom{6}{4}=15'} size={72} color={INK} />
      <Tx x={80} y={125} start={L(4, 0.1)} end={L(5)} size={46} w={820}>7 in spot 6 (or 7)</Tx>
      <Tx x={80} y={215} start={L(4, 0.5)} end={L(5)} size={46} w={820} color={OK}>a₂ and a₅ both rise</Tx>
      <Tx x={80} y={125} start={L(5, 0.05)} size={46} w={820}>So a₂ &lt; a₅ every time</Tx>
      <Eq x={80} y={215} start={L(5, 0.7)} tex={'6+1=7'} size={72} color={OK} />
    </>
  );
};

const BracketSvg: React.FC<{ x1: number; x2: number; y: number }> = ({ x1, x2, y }) => {
  const f = useCurrentFrame();
  const p = F(f, 24, 16);
  return (
    <g opacity={p}>
      <path d={`M${x1} ${y - 14} L${x1} ${y} L${x2} ${y} L${x2} ${y - 14}`} fill="none" stroke={OK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <text x={(x1 + x2) / 2} y={y + 40} fontSize={40} fontWeight={800} textAnchor="middle" fill={OK}>rising side</text>
    </g>
  );
};

const Hard: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const seg = (i: number): [number, number] => [L(i), i + 1 < scene.lines.length ? L(i + 1) : scene.frames];
  const stash = (n: number): [number, number] => [cxOf(SM, n - 1), 335];
  const slot: Record<number, string> = { 0: C.violetSoft, 1: C.violetSoft, 3: 'rgba(60,131,246,0.12)', 4: 'rgba(60,131,246,0.12)', 5: 'rgba(60,131,246,0.12)', 6: 'rgba(60,131,246,0.12)' };
  const slot4: Record<number, string> = { 0: C.violetSoft, 1: C.violetSoft, 2: C.violetSoft, 4: 'rgba(60,131,246,0.12)', 5: 'rgba(60,131,246,0.12)', 6: 'rgba(60,131,246,0.12)' };
  const stashOn = vis(f, L(2, 0.0), L(4, 0.0), 10, 10);
  return (
    <>
      <Stage>
        {/* k = 3 */}
        <Sequence from={L(0)} durationInFrames={L(4) - L(0)} layout="none">
          <MRow cfg={SM} vals={[null, null, 7, 6, 5, null, null]} t={[0, 0, 0, L(2, 0.5) - L(0), L(2, 0.75) - L(0), 0, 0]} labels={L(1, 0.0) - L(0) - 100} mark={{ at: L(1, 0.1) - L(0), idx: [1, 4] }} slotFill={slot} />
        </Sequence>
        {/* k = 4 */}
        <Sequence from={seg(4)[0]} durationInFrames={seg(5)[1] - seg(4)[0] + (seg(6)[1] - seg(6)[0])} layout="none">
          <MRow cfg={SM} vals={[null, null, null, 7, null, null, null]} labels={-100} mark={{ at: L(4, 0.5) - L(4), idx: [1, 4], colors: [VIO, GRN] }} slotFill={slot4} />
        </Sequence>
        {/* the bad row */}
        <Sequence from={L(5, 0.45)} durationInFrames={L(7) - L(5, 0.45)} layout="none">
          <rect x={30} y={420} width={880} height={400} fill={C.bg} />
          <MRow cfg={SM} vals={[4, 5, 6, 7, 3, 2, 1]} labels={0} mark={{ at: 6, idx: [1, 4], colors: [RED, RED] }} />
        </Sequence>
        {/* stash of the unused numbers */}
        <g opacity={stashOn}>
          {[1, 2, 3, 4, 5, 6].map((n) => {
            const hi = f >= L(2, 0.3) && (n === 5 || n === 6) && f < L(3, 0);
            const dim = f >= L(2, 0.4) && (n === 5 || n === 6) && f < L(4, 0);
            const lft = f >= L(3, 0.1) && n <= 4;
            return <Tile key={n} x={stash(n)[0]} y={stash(n)[1]} n={n} s={72} color={hi ? VIO : lft ? VIO : INK} opacity={dim && f > L(2, 0.65) ? 0.15 : 1} />;
          })}
        </g>
        <Fly a={stash(6)} b={[cxOf(SM, 3), SM.y]} start={L(2, 0.4)} n={6} s={72} />
        <Fly a={stash(5)} b={[cxOf(SM, 4), SM.y]} start={L(2, 0.65)} n={5} s={72} />
      </Stage>
      <Table
        rows={[{ tex: '0', at: -50 }, { tex: '0', at: -50 }, { tex: '6', at: L(3, 0.8) }, { tex: '16', at: L(6, 0.85) }, { tex: '15', at: -50 }, { tex: '6', at: -50 }, { tex: '1', at: -50 }]}
        act={[[3, L(0), L(4)], [4, L(4), L(7)]]}
      />
      {/* k = 3 text */}
      <Tx x={80} y={125} start={L(0, 0.1)} end={L(4)} size={44} w={860}>7 in spot 3: 2 left, 4 right</Tx>
      <Tx x={80} y={185} start={L(1, 0.35)} end={L(3, 0.2)} size={42} w={860} color={VIO}>a₂ = the bigger left number</Tx>
      <Tx x={80} y={240} start={L(1, 0.6)} end={L(3, 0.2)} size={42} w={860} color={OK}>a₅ = 2nd biggest on the right</Tx>
      <Eq x={80} y={190} start={L(3, 0.25)} end={L(4)} tex={'\\binom{4}{2}=6'} size={64} />
      <Tx x={400} y={215} start={L(3, 0.4)} end={L(4)} size={40} w={520} color={C.muted}>pairs from 1, 2, 3, 4</Tx>
      {/* k = 4 text */}
      <Tx x={80} y={125} start={L(4, 0.1)} end={L(7)} size={44} w={860}>7 in spot 4: 3 left, 3 right</Tx>
      <Tx x={80} y={190} start={L(4, 0.55)} end={L(5, 0.0)} size={42} w={860} color={VIO}>a₂ = the middle left number</Tx>
      <Tx x={80} y={190} start={L(5, 0.05)} end={L(5, 0.45)} size={42} w={860} color={OK}>a₅ = the biggest right number</Tx>
      <Tx x={80} y={190} start={L(5, 0.55)} end={L(6, 0.1)} size={42} w={860} color={RED}>Fails if 6 and 5 are both left</Tx>
      <Eq x={80} y={175} start={L(6, 0.15)} end={L(7)} tex={'\\binom{6}{3}-4=20-4=16'} size={60} />
      <Tx x={80} y={295} start={L(6, 0.5)} end={L(7)} size={40} w={860} color={C.muted}>4 bad picks: 5, 6 and one of 1–4</Tx>
      {/* the sum */}
      <Eq x={80} y={250} start={L(7, 0.1)} tex={'6+16+15+7'} size={60} />
      <Tx x={80} y={470} start={L(7, 0.3)} size={40} w={860} color={C.muted}>the two 0s add nothing; the 7 is 6 + 1</Tx>
      <Eq x={80} y={340} start={L(7, 0.72)} tex={'=44'} size={96} color={OK} />
      <Pillx x={420} y={365} start={L(7, 0.88)} color={OK} size={64}>C) 44</Pillx>
      <Chime at={endOf(scene, 7) - 6} />
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const order = [0, 6, 1, 5, 4, 2];
  const mt = (j: number) => L(2, 0.34 + 0.105 * j);
  const t = range(7).map((s) => (s === 3 ? L(3, 0.03) : mt(order.indexOf(s))));
  const ghost = vis(f, L(1, 0.2), L(2, 0.34), 10, 6);
  const gR = vis(f, L(1, 0.2), L(1, 0.75), 10, 8);
  const fin = 1 - F(f, L(4, 0.0), 10);
  return (
    <>
      <Stage>
        <MRow cfg={BIG} vals={EX} t={t} outline={L(3, 0.45)} />
        {ghost > 0 && <Tile x={cxOf(BIG, 0)} y={BIG.y} n={1} s={110} color={VIO} opacity={0.45 * ghost} />}
        {gR > 0 && <Tile x={cxOf(BIG, 6)} y={BIG.y} n={1} s={110} color={BLU} opacity={0.45 * gR} />}
      </Stage>
      <Pillx x={70} y={BIG.y - 36} start={L(0, 0.55)} color={VIO}>L ▶</Pillx>
      <Pillx x={1700} y={BIG.y - 36} start={L(0, 0.7)} color={BLU}>◀ R</Pillx>
      <Tx x={960} y={125} start={L(0, 0.2)} end={L(1, 0.3)} size={46} w={1400} align="center" color={C.muted}>Smallest number first, one at a time</Tx>
      <Tx x={960} y={125} start={L(1, 0.3)} end={L(2, 0.3)} size={46} w={1400} align="center" color={C.muted}>The 1 goes at the far left or the far right</Tx>
      {range(6).map((j) => <LRChip key={j} x={chipX(j)} y={170} ch={f < L(4, 0) ? MOVES[j] : 'L/R'} start={mt(j)} />)}
      {range(6).map((j) => (
        <Tx key={j} x={chipX(j)} y={218} start={mt(j)} end={L(4)} size={32} w={80} align="center" color={C.muted} weight={700}>{j + 1}</Tx>
      ))}
      <div style={{ opacity: fin * 0 }} />
      <Eq x={1400} y={118} start={L(4, 0.55)} tex={'2^6=64'} size={72} box edge={VIO} />
      <Pillx x={1440} y={270} start={L(4, 0.8)} color={VIO} size={46}>only 64</Pillx>
    </>
  );
};

const Strings4 = range(16).map((n) => range(4).map((b) => ((n >> (3 - b)) & 1 ? 'R' : 'L')).join(''));
const Letters: React.FC<{ s: string; size?: number }> = ({ s, size = 56 }) => (
  <span style={{ fontSize: size, fontWeight: 900, letterSpacing: size * 0.12 }}>
    {s.split('').map((c, i) => <span key={i} style={{ color: c === 'L' ? VIO : BLU }}>{c}</span>)}
  </span>
);

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const row = 1 - F(f, L(3, 0.0), 10);
  const hi = (j: number) => (j === 2 ? VIO : undefined);
  const gx = (n: number) => 90 + (n % 4) * 235;
  const gy = (n: number) => 160 + Math.floor(n / 4) * 84;
  const noL = (s: string) => s === 'RRRR';
  const oneL = (s: string) => s.split('').filter((c) => c === 'L').length === 1;
  const cardP = F(f, L(7, 0.15), 14);
  return (
    <>
      <Stage>
        <MRow cfg={BIG} vals={EX} labels={-100} bars={false} fade={row} />
        <CArrow a={[chipX(2), 215]} b={[cxOf(BIG, 1), BIG.y - 80]} c={[chipX(2) - 120, 420]} start={L(0, 0.35)} end={L(2, 0.05)} color={VIO} />
        <CArrow a={[chipX(4), 215]} b={[cxOf(BIG, 4) + 34, BIG.y - 80]} c={[chipX(4) + 80, 420]} start={L(1, 0.65)} end={L(2, 0.05)} color={GRN} />
      </Stage>
      <div style={{ opacity: row, position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {range(6).map((j) => <LRChip key={j} x={chipX(j)} y={170} ch={MOVES[j]} start={-20} ring={hi(j) ?? (j === 4 && f >= L(1, 0.5) ? GRN : undefined)} ringAt={j === 2 ? L(0, 0.2) : L(1, 0.5)} />)}
      </div>
      <Tx x={cxOf(BIG, 1) - 220} y={300} start={L(0, 0.5)} end={L(2, 0.05)} size={44} w={440} align="center" color={VIO}>2nd L fills <i>a</i>₂</Tx>
      <Tx x={cxOf(BIG, 6) - 40} y={520} start={L(1, 0.25)} end={L(3)} size={40} w={150} align="center" color={BLU}>1st R</Tx>
      <Tx x={cxOf(BIG, 5) - 40} y={520} start={L(1, 0.45)} end={L(3)} size={40} w={150} align="center" color={BLU}>2nd R</Tx>
      <Tx x={cxOf(BIG, 4) - 40} y={520} start={L(1, 0.65)} end={L(3)} size={40} w={150} align="center" color={GRN}>3rd R</Tx>
      <Tx x={1430} y={300} start={L(1, 0.75)} end={L(2, 0.05)} size={44} w={440} align="center" color={GRN}>3rd R fills <i>a</i>₅</Tx>
      <Tx x={960} y={300} start={L(2, 0.1)} end={L(3)} size={44} w={900} align="center" color={C.muted}>earlier move → smaller number</Tx>
      <Tx x={960} y={370} start={L(2, 0.5)} end={L(3)} size={54} w={760} align="center" box edge={INK}>
        <span style={{ color: VIO }}>2nd L</span> before <span style={{ color: GRN }}>3rd R</span>
      </Tx>

      {/* first four moves */}
      <Tx x={960} y={120} start={L(3, 0.05)} end={L(5)} size={46} w={1400} align="center" color={C.muted}>the first four moves</Tx>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 400, opacity: vis(f, L(3, 0.05), L(5), 10, 8) }}>
        {range(4).map((j) => <LRChip key={j} x={960 + (j - 1.5) * 120} y={250} ch="?" start={L(3, 0.05)} size={96} />)}
      </div>
      <Tx x={150} y={400} start={L(3, 0.4)} end={L(4, 0.2)} size={44} w={800} color={OK}><Letters s="LLRR" /> <span style={{ color: OK }}>✓ 2 lefts</span></Tx>
      <Tx x={150} y={490} start={L(3, 0.6)} end={L(4, 0.2)} size={44} w={800} color={OK}><Letters s="LRLR" /> <span style={{ color: OK }}>✓ 2 lefts</span></Tx>
      <Tx x={150} y={400} start={L(4, 0.3)} end={L(5)} size={44} w={800} color={RED}><Letters s="RRRL" /> <span style={{ color: RED }}>✗</span></Tx>
      <Tx x={150} y={490} start={L(4, 0.5)} end={L(5)} size={44} w={800} color={RED}><Letters s="LRRR" /> <span style={{ color: RED }}>✗</span></Tx>
      <Tx x={150} y={600} start={L(4, 0.7)} end={L(5)} size={46} w={1300} color={RED}>3rd R lands first, so a₅ is smaller</Tx>
      <Tx x={150} y={600} start={L(3, 0.8)} end={L(4, 0.2)} size={46} w={1300} color={OK}>at most two R: the 3rd R never comes first</Tx>

      {/* the 4 x 4 grid */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: vis(f, L(5, 0.0), L(7, 0.0), 10, 8) }}>
        {Strings4.map((s, n) => {
          const strike = (noL(s) && F(f, L(5, 0.28), 8) > 0) || (oneL(s) && F(f, L(5, 0.5), 8) > 0);
          const keep = !noL(s) && !oneL(s) ? F(f, L(5, 0.8), 10) : 0;
          return (
            <div key={s} style={{ position: 'absolute', left: gx(n), top: gy(n), width: 215, height: 70, boxSizing: 'border-box', borderRadius: 16, background: strike ? 'rgba(239,67,67,0.12)' : '#fff', border: `4px solid ${strike ? RED : keep > 0.1 ? OK : 'transparent'}`, boxShadow: '0 3px 10px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ opacity: strike ? 0.45 : 1, textDecoration: strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 6 }}><Letters s={s} size={46} /></span>
            </div>
          );
        })}
      </div>
      <Tx x={90} y={520} start={L(5, 0.28)} end={L(7)} size={42} w={900} color={RED}>RRRR: no L (1 pattern)</Tx>
      <Tx x={90} y={580} start={L(5, 0.5)} end={L(7)} size={42} w={900} color={RED}>exactly one L: LRRR, RLRR, RRLR, RRRL (4)</Tx>
      <Eq x={1090} y={200} start={L(5, 0.3)} end={L(7)} tex={'16-1-4'} size={70} />
      <Eq x={1090} y={300} start={L(5, 0.8)} end={L(7)} tex={'=11'} size={96} color={OK} />
      <Eq x={90} y={660} start={L(6, 0.3)} end={L(7)} tex={'11\\times4=44'} size={84} />
      <Tx x={900} y={684} start={L(6, 0.4)} end={L(7)} size={40} w={900} color={C.muted}>4 = 2 × 2: moves 5 and 6, L or R each</Tx>

      {/* when to use which */}
      {cardP > 0 && (
        <>
          <div style={{ position: 'absolute', left: 100, top: 200, width: 810, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', border: `6px solid ${GRN}`, fontSize: 50, fontWeight: 800, opacity: cardP, transform: `translateY(${(1 - cardP) * 24}px)` }}>
            <div style={{ color: GRN, fontSize: 56, fontWeight: 900 }}>Peak cases</div>
            Few cases, careful sizes
          </div>
          <div style={{ position: 'absolute', left: 1010, top: 200, width: 810, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 34px', border: `6px solid ${VIO}`, fontSize: 50, fontWeight: 800, opacity: F(f, L(7, 0.45), 14), transform: `translateY(${(1 - F(f, L(7, 0.45), 14)) * 24}px)` }}>
            <div style={{ color: VIO, fontSize: 56, fontWeight: 900 }}>L/R moves</div>
            Spots deep inside the row
          </div>
        </>
      )}
    </>
  );
};

const TrapHead: React.FC<{ letter: string; val: string; tex: string; note: string; fix?: React.ReactNode; fixAt: number }> = ({ letter, val, tex, note, fix, fixAt }) => {
  const f = useCurrentFrame();
  const p = F(f, 4, 14);
  const q = F(f, fixAt, 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 130, opacity: p, display: 'flex', alignItems: 'center', gap: 24, transform: `translateY(${(1 - p) * 20}px)` }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 24, padding: '4px 30px', fontSize: 66, fontWeight: 900 }}>{letter}</div>
        <div style={{ fontSize: 74, fontWeight: 900, color: RED }}>{val}</div>
        <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>tempting, but wrong</div>
      </div>
      <div style={{ position: 'absolute', left: 100, top: 262, opacity: F(f, 14, 14), whiteSpace: 'nowrap' }}><Tex tex={tex} size={78} color={RED} /></div>
      <div style={{ position: 'absolute', left: 100, top: 378, width: 1500, fontSize: 44, fontWeight: 700, opacity: F(f, 24, 14), lineHeight: 1.25 }}>{note}</div>
      {fix && <div style={{ position: 'absolute', left: 0, top: 0, opacity: q, transform: `translateY(${(1 - q) * 24}px)` }}>{fix}</div>}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const seg = (j: number): [number, number, number] => {
    const a = L(2 * j);
    const b = 2 * j + 2 < scene.lines.length ? L(2 * j + 2) : scene.frames;
    return [a, b - a, L(2 * j + 1) - a];
  };
  const FixBox: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div style={{ position: 'absolute', left: 100, top: 500, width: 1650, height: 280, boxSizing: 'border-box', background: '#fff', borderRadius: 28, border: `6px solid ${OK}`, padding: '20px 36px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>{children}</div>
  );
  const [a0, d0, o0] = seg(0);
  const [a1, d1, o1] = seg(1);
  const [a2, d2, o2] = seg(2);
  const [a3, d3, o3] = seg(3);
  return (
    <>
      <Sequence from={a0} durationInFrames={d0} layout="none">
        <TrapHead letter="B" val="32" tex={'64\\div2=32'} note="It treats yes and no as a fifty-fifty split." fixAt={o0 + 4} fix={
          <FixBox>
            <div style={{ display: 'flex', width: 1570, height: 100, borderRadius: 18, overflow: 'hidden', marginTop: 8 }}>
              <div style={{ width: (1570 * 44) / 64, background: OK, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>44 yes</div>
              <div style={{ flex: 1, background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>20 no</div>
            </div>
            <div style={{ marginTop: 10, textAlign: 'center' }}><Tex tex={'64-44=20'} size={64} /></div>
          </FixBox>
        } />
      </Sequence>
      <Sequence from={a1} durationInFrames={d1} layout="none">
        <TrapHead letter="A" val="24" tex={'6\\times4=24'} note="It counts exactly two lefts in the first four moves: 6 patterns." fixAt={o1 + 4} fix={
          <FixBox>
            <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.5 }}>
              <span style={{ color: RED }}>exactly two L: 6</span>, plus <span style={{ color: OK }}>three L: 4</span>, plus <span style={{ color: OK }}>four L: 1</span>
            </div>
            <div style={{ marginTop: 6, textAlign: 'center' }}><Tex tex={'6+4+1=11'} size={80} color={OK} /></div>
          </FixBox>
        } />
      </Sequence>
      <Sequence from={a2} durationInFrames={d2} layout="none">
        <TrapHead letter="D" val="48" tex={'64-4\\times2^2=48'} note="It removes only the 4 patterns with one left (4 × 4 = 16)." fixAt={o2 + 4} fix={
          <FixBox>
            <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
              <div style={{ background: 'rgba(239,67,67,0.12)', border: `5px solid ${RED}`, borderRadius: 18, padding: '4px 28px' }}><Letters s="RRRR" size={62} /></div>
              <div style={{ fontSize: 46, fontWeight: 800, color: RED }}>no L: forgotten!</div>
            </div>
            <div style={{ marginTop: 10, textAlign: 'center' }}><Tex tex={'64-(1+4)\\times4=44'} size={72} color={OK} /></div>
          </FixBox>
        } />
      </Sequence>
      <Sequence from={a3} durationInFrames={d3} layout="none">
        <TrapHead letter="E" val="52" tex={'(32-1-5)\\times2=52'} note="It checks five moves: 26 patterns, times 2." fixAt={o3 + 4} fix={
          <FixBox>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, marginTop: 6 }}>
              {range(6).map((j) => (
                <div key={j} style={{ width: 96, height: 96, borderRadius: '50%', background: j < 4 ? (MOVES[j] === 'L' ? VIO : BLU) : '#c9cfdd', color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: j < 4 ? `0 0 0 8px ${OK}` : undefined, margin: '0 6px' }}>{j < 4 ? MOVES[j] : '·'}</div>
              ))}
            </div>
            <div style={{ marginTop: 14, textAlign: 'center', fontSize: 44, fontWeight: 800 }}>
              <span style={{ color: GRN }}>a₅</span> is the <span style={{ color: GRN }}>3rd R</span>: only the first 4 moves matter
            </div>
          </FixBox>
        } />
      </Sequence>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <MRow cfg={V6} vals={EX6} labels={L(0, 0.5)} mark={{ at: L(1, 0.35), idx: [1, 3] }} outline={-100} />
      </Stage>
      <Tx x={960} y={125} start={L(0, 0.1)} size={52} w={1500} align="center">Unimodal rows of the numbers <span style={{ color: GRN }}>1 to 6</span></Tx>
      <Tx x={960} y={215} start={L(1, 0.1)} size={52} w={1500} align="center">How many have <Mark on={L(1, 0.4)}><Tex tex={'a_2<a_4'} size={60} /></Mark> ?</Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <MRow cfg={QC} vals={EX6} labels={-100} mark={{ at: -100, idx: [1, 3] }} />
    </Stage>
    <Tx x={80} y={125} start={-30} size={46} w={1080} box edge={GRN}>Numbers 1 to 6: how many unimodal rows have <span style={{ whiteSpace: 'nowrap' }}><Tex tex={'a_2<a_4'} size={50} />?</span></Tx>
    <Countdown scene={scene} seconds={5} x={1480} y={590} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const mv = (j: number) => 960 + (j - 2.5) * 130;
  return (
    <>
      <Stage>
        <MRow cfg={V6} vals={EX6.map(() => null)} labels={-100} bars={false} mark={{ at: L(1, 0.3), idx: [1, 3] }} />
      </Stage>
      {range(5).map((j) => <LRChip key={j} x={mv(j)} y={170} ch="L/R" size={96} start={L(0, 0.15 + 0.12 * j)} />)}
      <div style={{ position: 'absolute', left: mv(5) - 48, top: 122, width: 96, height: 96, boxSizing: 'border-box' }} />
      <Tx x={mv(5) - 60} y={118} start={L(0, 0.7)} size={44} w={260} color={AMB}>6 last</Tx>
      <Tx x={cxOf(V6, 1)} y={510} start={L(1, 0.15)} end={L(3)} size={44} w={200} align="center" color={VIO}>2nd L</Tx>
      <Tx x={cxOf(V6, 5)} y={510} start={L(1, 0.45)} end={L(3)} size={44} w={200} align="center" color={BLU}>1st R</Tx>
      <Tx x={cxOf(V6, 4)} y={510} start={L(1, 0.6)} end={L(3)} size={44} w={200} align="center" color={BLU}>2nd R</Tx>
      <Tx x={cxOf(V6, 3)} y={510} start={L(1, 0.75)} end={L(3)} size={44} w={200} align="center" color={GRN}>3rd R</Tx>
      <Tx x={960} y={290} start={L(2, 0.1)} end={L(3, 0.0)} size={50} w={1500} align="center">At least two L in the first four moves:</Tx>
      <Eq x={960} y={365} start={L(2, 0.5)} end={L(3, 0.0)} tex={'16-1-4=11'} size={72} color={OK} center />
      <Eq x={665} y={330} start={L(3, 0.1)} tex={'11\\times2'} size={96} />
      <Eq x={990} y={330} start={L(3, 0.62)} tex={'=22'} size={96} color={OK} />
      <Pillx x={1350} y={352} start={L(3, 0.7)} color={OK} size={60}>22 mountains</Pillx>
      <Chime at={endOf(scene, 3) - 6} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tx x={960} y={170} start={L(0, 0.15)} size={56} w={1500} align="center" box edge={GRN}>Place 1, 2, 3, … at the <span style={{ color: VIO }}>left</span> or <span style={{ color: BLU }}>right</span> end</Tx>
      <Tx x={960} y={400} start={L(1, 0.15)} size={56} w={1500} align="center" box edge={VIO}>A mountain = a string of <span style={{ color: VIO }}>L</span> / <span style={{ color: BLU }}>R</span> moves</Tx>
      <Eq x={960} y={600} start={L(1, 0.6)} tex={'2^6=64'} size={96} box edge={AMB} center />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-setup': Setup,
  'sol1-easy': Easy,
  'sol1-hard': Hard,
  'sol2-build': Build,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 7-box mountain, a_2 and a_5 marked, a big "?" between them. No answer, no choices.
export const Thumb: React.FC = () => {
  const x = (i: number) => 90 + i * 100;
  const s = 84;
  const u = 28;
  const by = 400;
  const base = by - s / 2 - 8;
  const pts = EX.map((v, i) => `${x(i)},${base - u * v}`).join(' ');
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It's</span>, <span key="c"><span style={{ color: RED }}>32</span>?</span>]}>
      <svg viewBox="30 70 730 560" style={{ width: '100%', height: '100%' }}>
        {EX.map((v, i) => {
          const m = i === 1 ? VIO : i === 4 ? GRN : null;
          return (
            <g key={i}>
              <rect x={x(i) - s * 0.38} y={base - u * v} width={s * 0.76} height={u * v} rx={8} fill={m ?? (v === 7 ? GRN : '#cdd3ea')} opacity={m ? 0.7 : 1} />
              <rect x={x(i) - s / 2} y={by - s / 2} width={s} height={s} rx={16} fill={m ? (i === 1 ? C.violetSoft : C.primarySoft) : '#fff'} stroke={m ?? INK} strokeWidth={m ? 9 : 5} />
              <text x={x(i)} y={by + 3} fontSize={52} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={m ?? INK}>{v}</text>
            </g>
          );
        })}
        <polyline points={pts} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        <ALabel x={x(1)} y={by + s / 2 + 44} i={1} size={58} color={VIO} opacity={1} />
        <ALabel x={x(4)} y={by + s / 2 + 44} i={4} size={58} color={GRN} opacity={1} />
        <path d={`M${x(1)} ${by + s / 2 + 92} L${x(1)} ${by + s / 2 + 110} L${x(4)} ${by + s / 2 + 110} L${x(4)} ${by + s / 2 + 92}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${(x(1) + x(4)) / 2} ${by + s / 2 + 110})`}>
          <circle r={50} fill={RED} stroke="#fff" strokeWidth={6} />
          <text x={0} y={4} fontSize={76} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill="#fff">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
