import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-triple-trouble-sixty';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- tiles ----------
type Kind = 'idle' | 'green' | 'out' | 'dim' | 'red' | 'hide';
const KS: Record<Exclude<Kind, 'hide'>, { fill: string; stroke: string; text: string; dash?: string }> = {
  idle: { fill: '#f1f3f5', stroke: '#dfe3e8', text: C.ink },
  green: { fill: C.primary, stroke: C.primary, text: '#fff' },
  out: { fill: '#ffffff', stroke: '#b9bfca', text: '#b0b6c2', dash: '8 7' },
  dim: { fill: '#e9ebef', stroke: '#e9ebef', text: '#bcc1cb' },
  red: { fill: '#fdecec', stroke: C.red, text: C.red },
};
const kindAt = (f: number, ev: [number, Kind][], base: Kind = 'idle'): Kind => {
  let k = base;
  for (const [t, kk] of ev) if (f >= t) k = kk;
  return k;
};

const T: React.FC<{ x: number; y: number; s: number; n: number | string; kind?: Kind; o?: number; fs?: number }> = ({ x, y, s, n, kind = 'idle', o = 1, fs }) => {
  if (kind === 'hide' || o <= 0) return null;
  const k = KS[kind];
  const i = s * 0.28;
  return (
    <g opacity={o}>
      <rect x={x} y={y} width={s} height={s} rx={s * 0.16} fill={k.fill} stroke={k.stroke} strokeWidth={kind === 'red' ? 6 : 3} strokeDasharray={k.dash} />
      {kind === 'out' && s >= 20 && (
        <path d={`M${x + i} ${y + i} L${x + s - i} ${y + s - i} M${x + s - i} ${y + i} L${x + i} ${y + s - i}`} stroke="#e3b4b4" strokeWidth={Math.max(2, s * 0.05)} strokeLinecap="round" />
      )}
      {n !== '' && (
        <text x={x + s / 2} y={y + s / 2 + 1} fill={k.text} fontFamily={NUNITO} fontWeight={900} fontSize={fs ?? Math.round(s * 0.44)} textAnchor="middle" dominantBaseline="central" opacity={kind === 'out' ? 0.75 : 1}>
          {n}
        </text>
      )}
    </g>
  );
};

const bpos = (ox: number, oy: number, s: number, g: number, cols = 12) => (n: number): Pt => [ox + ((n - 1) % cols) * (s + g), oy + Math.floor((n - 1) / cols) * (s + g)];
const bctr = (ox: number, oy: number, s: number, g: number, cols = 12) => (n: number): Pt => {
  const p = bpos(ox, oy, s, g, cols)(n);
  return [p[0] + s / 2, p[1] + s / 2];
};

const Board: React.FC<{ N?: number; cols?: number; ox: number; oy: number; s: number; g: number; kind: (n: number) => Kind; o?: number; fs?: number }> = ({ N = 60, cols = 12, ox, oy, s, g, kind, o = 1, fs }) => {
  const p = bpos(ox, oy, s, g, cols);
  return (
    <g opacity={o}>
      {range(N).map((i) => {
        const [x, y] = p(i + 1);
        return <T key={i} x={x} y={y} s={s} n={fs === 0 ? '' : i + 1} kind={kind(i + 1)} fs={fs} />;
      })}
    </g>
  );
};

// ---------- arcs and arrows ----------
const ctrl = (a: Pt, b: Pt, bulge: number): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  return [(a[0] + b[0]) / 2 - (dy / L) * bulge, (a[1] + b[1]) / 2 + (dx / L) * bulge];
};

const Arc: React.FC<{ a: Pt; b: Pt; bulge?: number; color?: string; w?: number; o?: number; p?: number; label?: string; ls?: number; ldy?: number; head?: boolean }> = ({
  a, b, bulge = 0, color = C.red, w = 7, o = 1, p = 1, label, ls = 38, ldy = 0, head = false,
}) => {
  if (o <= 0 || p <= 0) return null;
  const c = ctrl(a, b, bulge);
  const m: Pt = [0.25 * a[0] + 0.5 * c[0] + 0.25 * b[0], 0.25 * a[1] + 0.5 * c[1] + 0.25 * b[1]];
  const ang = Math.atan2(b[1] - c[1], b[0] - c[0]);
  const hl = 20 + w;
  const h1: Pt = [b[0] - hl * Math.cos(ang - 0.45), b[1] - hl * Math.sin(ang - 0.45)];
  const h2: Pt = [b[0] - hl * Math.cos(ang + 0.45), b[1] - hl * Math.sin(ang + 0.45)];
  return (
    <g opacity={o}>
      <path d={`M${a[0]} ${a[1]} Q${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {head && p > 0.9 && <path d={`M${h1[0]} ${h1[1]} L${b[0]} ${b[1]} L${h2[0]} ${h2[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />}
      {label && p > 0.5 && (
        <text x={m[0]} y={m[1] + ldy} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={ls} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
          {label}
        </text>
      )}
    </g>
  );
};

// ---------- chains ----------
type ChainP = { x: number; y: number; s: number; g: number; nums: number[]; show: number[]; kinds?: (n: number) => Kind; lbl?: number; fs?: number };
const Chain: React.FC<ChainP> = ({ x, y, s, g, nums, show, kinds, lbl, fs }) => {
  const f = useCurrentFrame();
  return (
    <>
      {nums.map((n, i) => {
        const o = ease(f, show[i], 8);
        return o <= 0 ? null : <T key={n} x={x + i * (s + g)} y={y + (1 - o) * 14} s={s} n={n} kind={kinds ? kinds(n) : 'idle'} o={o} fs={fs} />;
      })}
      {nums.slice(1).map((n, i) => (
        <Arc key={n} a={[x + i * (s + g) + s + 8, y + s / 2]} b={[x + (i + 1) * (s + g) - 8, y + s / 2]} color={C.violet} w={lbl ? 8 : 5} head p={ease(f, show[i + 1], 8)} label={lbl ? '×3' : undefined} ls={lbl} ldy={-30} />
      ))}
    </>
  );
};

const boxOf = (cx: number, cy: number, s: number, g: number, i0: number, i1: number) => ({ x: cx + i0 * (s + g) - 9, y: cy - 9, w: (i1 - i0) * (s + g) + s + 18, h: s + 18 });
const BoxR: React.FC<{ x: number; y: number; w: number; h: number; color?: string; o?: number }> = ({ x, y, w, h, color = C.violet, o = 1 }) =>
  o <= 0 ? null : <rect x={x} y={y} width={w} height={h} rx={22} fill={color === C.red ? 'rgba(239,67,67,0.10)' : C.violetSoft} stroke={color} strokeWidth={6} opacity={o} />;

// ---------- html helpers ----------
const R: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; w?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, size = 48, color = C.ink, weight = 800, w, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : fadeTo(f, out);
  const st = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, ...st, opacity: (st.opacity as number) * o }}>
      {children}
    </div>
  );
};
const TR: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; out?: number }> = ({ x, y, start, tex, size = 58, color, out }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  const o = out === undefined ? 1 : fadeTo(f, out);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...st, opacity: (st.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Pl: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 46, out, children }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  const o = out === undefined ? 1 : fadeTo(f, out);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, ...st, opacity: (st.opacity as number) * o }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; border?: string; out?: number; children: React.ReactNode }> = ({ x, y, w, start, border = C.violet, out, children }) => {
  const f = useCurrentFrame();
  const st = fadeUp(f, start);
  const o = out === undefined ? 1 : fadeTo(f, out);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${border}`, borderRadius: 26, padding: '18px 26px', fontSize: 46, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...st, opacity: (st.opacity as number) * o }}>
      {children}
    </div>
  );
};
const CH = ['21', '40', '44', '45', '46'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: (i: number) => number; tick?: number; size?: number }> = ({ x, y, start, hl, tick, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {CH.map((c, i) => {
        const h = hl ? hl(i) : 0;
        const d = tick !== undefined && i === 3 ? ease(f, tick, 8) : 0;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), position: 'relative', background: d > 0 ? C.green : C.card, color: d > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: h > 0 ? `0 0 0 ${6 * h}px ${C.primary}` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: d > 0 ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {d > 0 && <span style={{ marginLeft: 12 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const nonMult = (n: number) => n % 3 !== 0;

// ============================================================ scenes

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w0 = at(scene, 0, 0.4);
  const kind = (n: number): Kind => {
    const col = (n - 1) % 12;
    if (f < w0 + col * 4) return 'idle';
    return nonMult(n) ? 'green' : 'dim';
  };
  const pill = (start: number, bg: string, txt: React.ReactNode) => (
    <div style={{ ...fadeUp(f, start), background: bg, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>{txt}</div>
  );
  return (
    <>
      <Stage>
        <Board ox={353} oy={170} s={92} g={10} kind={kind} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 715, display: 'flex', justifyContent: 'center', gap: 26 }}>
        {pill(at(scene, 0, 0.62), C.primary, '40 numbers')}
        {pill(at(scene, 0, 0.82), C.green, <>none is 3 × another ✓</>)}
        {pill(at(scene, 0, 0.9), C.violet, '+ more?')}
      </div>
    </>
  );
};

const PROMPT_X = 840;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = 50;
  return (
    <>
      <Stage>
        <Board ox={100} oy={150} s={s} g={6} kind={() => 'idle'} fs={24} />
      </Stage>
      <div style={{ position: 'absolute', left: PROMPT_X, top: 130, width: 1020, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        What is the <Mark on={at(scene, 2, 0.35)}>fewest</Mark> numbers you must choose from{' '}
        <Mark on={at(scene, 1, 0.5)}><Tex tex="1, 2, 3, \ldots, 60" size={46} /></Mark> <Mark on={at(scene, 2, 0.55)}>to be sure</Mark> that one chosen number is{' '}
        <Mark on={at(scene, 2, 0.75)}>exactly <Tex tex="3" size={46} /> times another</Mark>?
      </div>
      <Chips x={100} y={560} start={(i) => 6 + i * 4} hl={(i) => pulse(f, at(scene, 3, 0.12 + i * 0.17), at(scene, 3, 0.12 + i * 0.17 + 0.14))} size={52} />
    </>
  );
};

const AB = { ox: 80, oy: 150, s: 60, g: 8 };
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Board {...AB} kind={(n) => ([5, 15].includes(n) && f >= at(scene, 0, 0.1)) || ([20, 60].includes(n) && f >= at(scene, 0, 0.5)) ? 'red' : 'idle'} fs={34} />
      </Stage>
      <R x={960} y={150} start={4} size={48} color={C.muted}>What we know</R>
      <R x={960} y={222} start={at(scene, 0, 0.2)} size={62} weight={900}>5 &amp; 15, &nbsp; 20 &amp; 60</R>
      <Pl x={1500} y={232} start={at(scene, 0, 0.55)} color={C.red}>×3</Pl>
      <R x={960} y={380} start={at(scene, 1, 0.12)} size={48} w={900}>to be sure = no matter which numbers are picked</R>
      <Pl x={960} y={540} start={at(scene, 1, 0.5)} color={C.violet} size={44}>every possible pick</Pl>
    </>
  );
};

const makePause = (seconds: number, text: React.ReactNode, board?: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {board}
      <div style={{ position: 'absolute', left: 100, top: 160, width: 1000, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 48, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>{text}</div>
      <Countdown scene={scene} seconds={seconds} x={1480} y={470} tick={TICK} />
    </>
  );
};

// ---------- solution 1: chains ----------
const MB = { ox: 1330, oy: 140, s: 36, g: 4 };
const Chains: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 110;
  const G = 100;
  const x0 = 80;
  const l2 = (t: number) => at(scene, 1, t);
  const l3 = (t: number) => at(scene, 2, t);
  const l4 = (t: number) => at(scene, 3, t);
  const slot15: Pt = [x0 + (S + G), 550];
  const fl0: Pt = [860, 500];
  const fp = ease(f, l4(0.5), 18);
  const fo = ease(f, l4(0.02), 8) * (1 - ease(f, l4(0.6), 6));
  const startsGlow = pulse(f, at(scene, 4, 0.4), at(scene, 4, 0.8));
  const mini = (n: number): Kind => {
    if (f < at(scene, 4, 0.3)) return 'idle';
    return nonMult(n) ? 'green' : 'dim';
  };
  const c1 = (n: number) => bctr(x0, 250, S, G)(n);
  void c1;
  return (
    <>
      <Pl x={80} y={135} start={4} color={C.violet} size={40}>Tripling chains</Pl>
      <Stage>
        <Chain x={x0} y={250} s={S} g={G} nums={[1, 3, 9, 27]} show={[l2(0.08), l2(0.22), l2(0.36), l2(0.5)]} lbl={36} />
        {/* 81 crossed out */}
        <g opacity={ease(f, l2(0.72), 10)}>
          <Arc a={[x0 + 3 * (S + G) + S + 8, 250 + S / 2]} b={[x0 + 4 * (S + G) - 8, 250 + S / 2]} color={C.muted} w={5} head p={1} />
          <T x={x0 + 4 * (S + G)} y={250} s={S} n={81} kind="out" />
          <path d={`M${x0 + 4 * (S + G) + 20} ${250 + 20} L${x0 + 4 * (S + G) + S - 20} ${250 + S - 20} M${x0 + 4 * (S + G) + S - 20} ${250 + 20} L${x0 + 4 * (S + G) + 20} ${250 + S - 20}`} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
        </g>
        <Chain x={x0} y={400} s={S} g={G} nums={[2, 6, 18, 54]} show={[l3(0.1), l3(0.3), l3(0.5), l3(0.7)]} lbl={36} />
        {/* floating 15 */}
        <g opacity={fo}>
          <g transform={`translate(${(slot15[0] - fl0[0]) * fp} ${(slot15[1] - fl0[1]) * fp})`}>
            <T x={fl0[0]} y={fl0[1]} s={S} n={15} kind="idle" />
          </g>
        </g>
        <Chain x={x0} y={550} s={S} g={G} nums={[5, 15, 45]} show={[l4(0.44), l4(0.6), l4(0.82)]} lbl={36} />
        <Board {...MB} kind={mini} fs={0} o={ease(f, at(scene, 4, 0.1), 10)} />
        <rect x={MB.ox - 8} y={MB.oy - 8} width={12 * 40 + 12} height={5 * 40 + 12} rx={14} fill="none" stroke={C.primary} strokeWidth={6} opacity={startsGlow} />
        {/* triple pair arc on 9 and 27 */}
        <Arc a={[x0 + 2 * (S + G) + S / 2, 250 - 4]} b={[x0 + 3 * (S + G) + S / 2, 250 - 4]} bulge={-70} color={C.red} w={8} label="×3" ls={36} p={ease(f, at(scene, 5, 0.12), 14)} />
      </Stage>
      <R x={440} y={145} start={at(scene, 5, 0.2)} size={42} color={C.red} weight={900}>triple pair = neighbors</R>
      <div style={{ position: 'absolute', left: x0 + 4 * (S + G) + S + 14, top: 262, fontSize: 40, fontWeight: 900, color: C.red, whiteSpace: 'nowrap', opacity: ease(f, l2(0.75), 10) }}>81 &gt; 60</div>
      <R x={slot15[0] + 10} y={fl0[1] - 52} start={l4(0.05)} size={40} color={C.red} weight={900} out={l4(0.5)}>start?</R>
      <div style={{ position: 'absolute', left: fl0[0] + S / 2 - 20, top: fl0[1] + 20, fontSize: 70, fontWeight: 900, color: C.red, opacity: fo * ease(f, l4(0.15), 8) * (1 - ease(f, l4(0.5), 6)) }}>✕</div>
      <R x={1330} y={370} start={at(scene, 4, 0.35)} size={62} weight={900}>60<span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>numbers</span></R>
      <R x={1330} y={450} start={at(scene, 4, 0.5)} size={62} weight={900}>− 20<span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>multiples of 3</span></R>
      <R x={1330} y={530} start={at(scene, 4, 0.7)} size={62} weight={900} color={C.green}>= 40<span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>chains</span></R>
      <R x={1330} y={680} start={at(scene, 5, 0.55)} size={46} w={540} color={C.violet}>each number: one chain</R>
    </>
  );
};

// ---------- solution 1: bands ----------
const BS = 76;
const BGp = 52;
type CD = { x: number; y: number; nums: number[] };
const BA: CD = { x: 300, y: 170, nums: [1, 3, 9, 27] };
const BB: CD = { x: 800, y: 170, nums: [2, 6, 18, 54] };
const BC: CD = { x: 300, y: 285, nums: [4, 12, 36] };
const BD: CD = { x: 682, y: 285, nums: [5, 15, 45] };
const BE: CD = { x: 300, y: 400, nums: [7, 21] };
const BF: CD = { x: 640, y: 400, nums: [20, 60] };
const BG1: CD = { x: 300, y: 600, nums: [22] };
const bandLabel = (f: number, start: number, y: number, txt: string) => (
  <div style={{ position: 'absolute', left: 80, top: y + 8, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 20px', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{txt}</div>
);
const showFor = (n: number, base: number, d = 10) => range(n).map((i) => base + i * d);
const bandChain = (c: CD, base: number, kinds?: (n: number) => Kind, d = 10) => (
  <Chain key={c.nums[0]} x={c.x} y={c.y} s={BS} g={BGp} nums={c.nums} show={showFor(c.nums.length, base, d)} kinds={kinds} fs={48} />
);
const tally = (y: number, start: number, txt: string, color = C.violet) => (
  <R key={y} x={1330} y={y + 10} start={start} size={52} weight={900} color={color}>{txt}</R>
);

const Sort: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      {bandLabel(f, l(0, 0.05), BA.y, 'length 4')}
      {bandLabel(f, l(1, 0.05), BC.y, 'length 3')}
      {bandLabel(f, l(2, 0.05), BE.y, 'length 2')}
      {bandLabel(f, l(3, 0.05), BG1.y, 'length 1')}
      <Stage>
        {bandChain(BA, l(0, 0.35), undefined, 12)}
        {bandChain(BB, l(0, 0.55), undefined, 12)}
        {bandChain(BC, l(1, 0.3), undefined, 12)}
        {bandChain(BD, l(1, 0.55), undefined, 12)}
        {bandChain(BE, l(2, 0.1))}
        {bandChain(BF, l(2, 0.3))}
        {bandChain(BG1, l(3, 0.1))}
      </Stage>
      <R x={545} y={BE.y + 6} start={l(2, 0.22)} size={52} weight={900} color={C.muted}>…</R>
      <R x={300} y={BE.y + BS + 14} start={l(2, 0.5)} size={48} color={C.violet}>7, 8, 10, 11, 13, 14, 16, 17, 19, 20</R>
      <R x={BG1.x + BS + 24} y={BG1.y + 12} start={l(3, 0.12)} size={42} color={C.red} weight={900}>×3 &gt; 60</R>
      <R x={640} y={BG1.y + 6} start={l(3, 0.25)} size={52} weight={900} color={C.muted}>…</R>
      {tally(BA.y, l(0, 0.8), '2 chains')}
      {tally(BC.y, l(1, 0.85), '2 chains')}
      {tally(BE.y, l(2, 0.75), '10 chains')}
      {tally(BG1.y, l(3, 0.72), '26 chains', C.green)}
      <TR x={300} y={700} start={l(3, 0.2)} tex={'2 + 2 + 10 = 14'} size={56} />
      <TR x={880} y={700} start={l(3, 0.62)} tex={'40 - 14 = 26'} size={56} />
    </>
  );
};

const Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const ev: Record<number, [number, Kind][]> = {
    1: [[l(0, 0.12), 'red'], [l(0, 0.42), 'green']],
    3: [[l(0, 0.12), 'red'], [l(0, 0.42), 'out']],
    9: [[l(0, 0.55), 'green']],
    27: [[l(0, 0.7), 'out']],
    2: [[l(1, 0.1), 'green']],
    6: [[l(1, 0.2), 'out']],
    18: [[l(1, 0.3), 'green']],
    54: [[l(1, 0.4), 'out']],
    4: [[l(1, 0.5), 'green']],
    12: [[l(1, 0.58), 'out']],
    36: [[l(1, 0.66), 'green']],
    5: [[l(1, 0.74), 'green']],
    15: [[l(1, 0.82), 'out']],
    45: [[l(1, 0.9), 'green']],
    7: [[l(2, 0.15), 'green']],
    21: [[l(2, 0.25), 'out']],
    20: [[l(2, 0.4), 'green']],
    60: [[l(2, 0.5), 'out']],
    22: [[l(2, 0.65), 'green']],
  };
  const kinds = (n: number): Kind => kindAt(f, ev[n] ?? []);
  const ch = (c: CD) => <Chain key={c.nums[0]} x={c.x} y={c.y} s={BS} g={BGp} nums={c.nums} show={[0, 0, 0, 0]} kinds={kinds} fs={48} />;
  const cA = bctr(BA.x, BA.y, BS, BGp);
  void cA;
  return (
    <>
      {bandLabel(f, 0, BA.y, 'length 4')}
      {bandLabel(f, 0, BC.y, 'length 3')}
      {bandLabel(f, 0, BE.y, 'length 2')}
      {bandLabel(f, 0, BG1.y, 'length 1')}
      <Stage>
        {[BA, BB, BC, BD, BE, BF, BG1].map(ch)}
        <Arc a={[BA.x + BS / 2, BA.y - 4]} b={[BA.x + BS + BGp + BS / 2, BA.y - 4]} bulge={-34} color={C.red} w={7} label="clash" ls={32} ldy={-6} o={pulse(f, l(0, 0.12), l(0, 0.42))} />
      </Stage>
      <R x={545} y={BE.y + 6} start={0} size={52} weight={900} color={C.muted}>…</R>
      <R x={300} y={BE.y + BS + 14} start={0} size={48} color={C.violet}>7, 8, 10, 11, 13, 14, 16, 17, 19, 20</R>
      <R x={BG1.x + BS + 24} y={BG1.y + 12} start={0} size={42} color={C.red} weight={900}>×3 &gt; 60</R>
      <R x={640} y={BG1.y + 6} start={0} size={52} weight={900} color={C.muted}>…</R>
      {tally(BA.y, l(1, 0.5), '2 × 2', C.green)}
      {tally(BC.y, l(1, 0.95), '2 × 2', C.green)}
      {tally(BE.y, l(2, 0.5), '10', C.green)}
      {tally(BG1.y, l(2, 0.8), '26', C.green)}
      <TR x={300} y={700} start={l(3, 0.4)} tex={'2 \\times 2 + 2 \\times 2 + 10 + 26 = '} size={56} />
      <TR x={300 + 790} y={694} start={l(3, 0.62)} tex={'\\mathbf{44}'} size={66} color={C.green} />
      <Pl x={1230} y={706} start={l(3, 0.78)} color={C.green} size={42}>no triple pair!</Pl>
    </>
  );
};

const BOXES: { c: CD; i0: number; i1: number; t: [number, number] }[] = [
  { c: BA, i0: 0, i1: 1, t: [1, 0.15] },
  { c: BA, i0: 2, i1: 3, t: [1, 0.35] },
  { c: BB, i0: 0, i1: 1, t: [1, 0.55] },
  { c: BB, i0: 2, i1: 3, t: [1, 0.75] },
  { c: BC, i0: 0, i1: 1, t: [2, 0.1] },
  { c: BC, i0: 2, i1: 2, t: [2, 0.25] },
  { c: BD, i0: 0, i1: 1, t: [2, 0.4] },
  { c: BD, i0: 2, i1: 2, t: [2, 0.55] },
  { c: BE, i0: 0, i1: 1, t: [2, 0.7] },
  { c: BF, i0: 0, i1: 1, t: [2, 0.8] },
  { c: BG1, i0: 0, i1: 0, t: [2, 0.9] },
];

const Boxes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const ch = (c: CD) => <Chain key={c.nums[0]} x={c.x} y={c.y} s={BS} g={BGp} nums={c.nums} show={[0, 0, 0, 0]} fs={48} />;
  const redA = pulse(f, l(3, 0.55), l(3, 0.95));
  const redB = ease(f, l(5, 0.88), 6);
  const gone = l(7, 0);
  const out = (o: number) => fadeTo(f, gone, 0, 8) * o;
  void out;
  const cnt = Math.min(11, Math.max(0, Math.floor((f - l(5, 0.05)) / ((l(5, 0.75) - l(5, 0.05)) / 11)) + 1));
  void cnt;
  return (
    <>
      {bandLabel(f, 0, BA.y, 'length 4')}
      {bandLabel(f, 0, BC.y, 'length 3')}
      {bandLabel(f, 0, BE.y, 'length 2')}
      {bandLabel(f, 0, BG1.y, 'length 1')}
      <Stage>
        {[BA, BB, BC, BD, BE, BF, BG1].map(ch)}
        {BOXES.map((b, k) => {
          const bx = boxOf(b.c.x, b.c.y, BS, BGp, b.i0, b.i1);
          const red = k === 1 ? Math.max(redB, 0) : k === 0 ? redA : 0;
          return <BoxR key={k} {...bx} color={red > 0.5 ? C.red : C.violet} o={ease(f, l(b.t[0], b.t[1]), 10)} />;
        })}
        <Arc a={[BA.x + BS / 2, BA.y - 12]} b={[BA.x + BS + BGp + BS / 2, BA.y - 12]} bulge={-34} color={C.red} w={7} label="×3" ls={32} ldy={-6} o={redA} />
        {/* pigeonhole tokens */}
        {BOXES.map((b, k) => {
          const bx = boxOf(b.c.x, b.c.y, BS, BGp, b.i0, b.i1);
          const t0 = l(5, 0.05 + k * 0.065);
          const p = ease(f, t0, 8);
          if (p <= 0) return null;
          return <circle key={k} cx={bx.x + bx.w / 2} cy={bx.y - 6 - (1 - p) * 60} r={15} fill={C.primary} opacity={p} />;
        })}
        {(() => {
          const bx = boxOf(BA.x, BA.y, BS, BGp, 2, 3);
          const p = ease(f, l(5, 0.85), 8);
          if (p <= 0) return null;
          return (
            <>
              <circle cx={bx.x + bx.w / 2 + 40} cy={bx.y - 6 - (1 - p) * 60} r={15} fill={C.primary} opacity={p} />
              <Arc a={[BA.x + 2 * (BS + BGp) + BS / 2, BA.y - 20]} b={[BA.x + 3 * (BS + BGp) + BS / 2, BA.y - 20]} bulge={-34} color={C.red} w={7} label="×3" ls={32} ldy={-6} o={redB} />
            </>
          );
        })()}
      </Stage>
      <R x={545} y={BE.y + 6} start={0} size={52} weight={900} color={C.muted}>…</R>
      <R x={300} y={BE.y + BS + 14} start={0} size={48} color={C.violet}>7, 8, 10, 11, 13, 14, 16, 17, 19, 20</R>
      <R x={BG1.x + BS + 24} y={BG1.y + 12} start={0} size={42} color={C.red} weight={900}>×3 &gt; 60</R>
      <R x={640} y={BG1.y + 6} start={0} size={52} weight={900} color={C.muted}>…</R>
      <Pl x={1330} y={170} start={l(0, 0.1)} color={C.amber} out={l(3, 0)}>45?</Pl>
      <Pl x={1470} y={170} start={l(0, 0.55)} color={C.violet} out={l(3, 0)}>boxes</Pl>
      <Card x={1330} y={160} w={530} start={l(3, 0.15)} out={l(7, 0)}>
        <div style={{ color: C.violet }}>box = a triple pair or one number</div>
        <div style={{ marginTop: 10 }}>safe set: at most 1 per box</div>
      </Card>
      <TR x={1330} y={470} start={l(4, 0.15)} tex={'4 \\times 2 = 8'} size={56} out={l(7, 0)} />
      <TR x={1330} y={550} start={l(4, 0.6)} tex={'8 + 10 + 26 = 44'} size={56} out={l(7, 0)} />
      <R x={1330} y={615} start={l(4, 0.75)} size={44} color={C.violet} out={l(7, 0)}>boxes</R>
      <Pl x={1330} y={685} start={l(5, 0.0)} color={C.amber} size={40} out={l(7, 0)}>45 picks</Pl>
      <Pl x={1580} y={685} start={l(5, 0.1)} color={C.violet} size={40} out={l(7, 0)}>44 boxes</Pl>
      <TR x={1330} y={760} start={l(6, 0.15)} tex={'44 + 1 = {?}'} size={62} out={l(7, 0)} />
      <div style={{ position: 'absolute', left: 300, top: 752, ...fadeUp(f, l(7, 0.1)) }}>
        <Chips x={0} y={0} start={() => l(7, 0.1)} tick={l(7, 0.45)} size={46} />
      </div>
      <Answer x={1600} y={430} value="45" start={l(7, 0.72)} chime={CHIME} />
      <Confetti x={1600} y={430} start={l(7, 0.74)} seed={11} />
    </>
  );
};

// ---------- solution 2 ----------
const B1 = { ox: 80, oy: 150, s: 92, g: 10 };
const PAIRS: [number, number][] = [...range(14).map((i): [number, number] => [7 + i, 21 + 3 * i]), [1, 3], [2, 6]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const c = bctr(B1.ox, B1.oy, B1.s, B1.g);
  const ev = (n: number): [number, Kind][] => {
    if (n >= 21) return [[l(1, 0.12) + Math.round((n - 21) * 1.4), 'green']];
    if (n >= 7) return [[l(2, 0.2) + (n - 7) * 3, 'out']];
    if (n >= 3 && n <= 6) return [[l(3, 0.45) + (n - 3) * 6, 'green']];
    if (n === 1) return [[l(5, 0.3), 'out']];
    if (n === 2) return [[l(5, 0.45), 'out']];
    return [];
  };
  const kind = (n: number): Kind => kindAt(f, ev(n));
  const faintOut = fadeTo(f, l(6, 0), 0, 10);
  const l3Out = fadeTo(f, l(3, 0), 0, 10);
  const bracket = ease(f, l(3, 0.05), 14) * fadeTo(f, l(6, 0), 0, 10);
  const x0 = B1.ox;
  const x5 = c(6)[0] + B1.s / 2;
  const by = B1.oy - 14;
  const gone = l(6, 0);
  return (
    <>
      <Stage>
        <Board {...B1} kind={kind} />
        {/* L1 arrow down */}
        <g opacity={ease(f, l(0, 0.3), 12)}>
          <Arc a={[1316, B1.oy + 6]} b={[1316, B1.oy + 480]} color={C.violet} w={10} head p={ease(f, l(0, 0.3), 24)} />
        </g>
        {/* L3 arrows 7→21 ... */}
        {range(14).map((i) => {
          const n = 7 + i;
          const key = n === 7 || n === 20;
          const p = ease(f, key ? l(2, n === 7 ? 0.3 : 0.45) : l(2, 0.6) + i * 2, 14);
          return <Arc key={n} a={c(n)} b={c(3 * n)} bulge={n % 2 ? 30 : -30} color={C.violet} w={key ? 7 : 3} o={(key ? 1 : 0.28) * l3Out} p={p} head={key} />;
        })}
        {/* L4 bracket */}
        <g opacity={bracket}>
          <path d={`M${x0} ${by + 10} L${x0} ${by} L${x5} ${by} L${x5} ${by + 10}`} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* L5 arrows 3→9, 6→18 */}
        <Arc a={c(3)} b={c(9)} bulge={-30} color={C.violet} w={7} head p={ease(f, l(4, 0.2), 14)} o={faintOut} />
        <Arc a={c(6)} b={c(18)} bulge={-40} color={C.violet} w={7} head p={ease(f, l(4, 0.45), 14)} o={faintOut} />
        {/* L6 arrows 1→3, 2→6 */}
        <Arc a={c(1)} b={c(3)} bulge={-130} color={C.violet} w={7} head p={ease(f, l(5, 0.3), 12)} o={faintOut} />
        <Arc a={c(2)} b={c(6)} bulge={-190} color={C.violet} w={7} head p={ease(f, l(5, 0.45), 12)} o={faintOut} />
        {/* L7 pair marks */}
        {PAIRS.map(([a, b], k) => {
          const t = k === 0 ? l(6, 0.12) : l(6, 0.3) + k * 5;
          const o = ease(f, t, 10);
          if (o <= 0) return null;
          const pa = bpos(B1.ox, B1.oy, B1.s, B1.g)(a);
          const pb = bpos(B1.ox, B1.oy, B1.s, B1.g)(b);
          return (
            <g key={a} opacity={o}>
              <Arc a={c(a)} b={c(b)} bulge={k % 2 ? 24 : -24} color={C.violet} w={4} o={0.55} />
              {[pa, pb].map((p, j) => (
                <rect key={j} x={p[0] - 4} y={p[1] - 4} width={B1.s + 8} height={B1.s + 8} rx={20} fill="none" stroke={C.violet} strokeWidth={6} />
              ))}
            </g>
          );
        })}
      </Stage>
      <R x={700} y={95} start={l(3, 0.05)} size={42} color={C.violet} weight={900} out={gone}>tiny copy</R>
      <Pl x={1340} y={160} start={l(0, 0.4)} out={l(6, 0)} color={C.violet} size={42}>work from the top</Pl>
      <Pl x={1340} y={250} start={l(1, 0.55)} color={C.green} size={50} out={gone}>40</Pl>
      <Pl x={1470} y={250} start={l(3, 0.9)} color={C.green} size={50} out={gone}>+4</Pl>
      <R x={1330} y={345} start={l(1, 0.5)} size={42} w={560} out={gone}>21–60: triples &gt; 60</R>
      <R x={1330} y={410} start={l(2, 0.5)} size={42} w={560} color={C.muted} out={gone}>7–20: knocked out</R>
      <R x={1330} y={475} start={l(4, 0.5)} size={42} w={560} color={C.violet} out={gone}>triples 9–18 already out</R>
      <TR x={1370} y={545} start={l(5, 0.7)} tex={'40 + 4 = 44'} size={62} out={gone} />
      <TR x={1340} y={150} start={l(6, 0.7)} tex={'14 + 2 = 16'} size={56} color={C.violet} />
      <R x={1340} y={235} start={l(7, 0.3)} size={56} out={undefined}><span style={{ color: C.violet }}>16 pairs</span></R>
      <R x={1340} y={305} start={l(7, 0.5)} size={56}><span style={{ color: C.violet }}>+ 28 singles</span></R>
      <TR x={1340} y={375} start={l(7, 0.7)} tex={'= 44 \\text{ boxes}'} size={58} color={C.green} />
      <TR x={1340} y={455} start={l(7, 0.45)} tex={'16 \\times 2 + 28 = 60'} size={48} color={C.muted} />
      <Pl x={1340} y={535} start={l(7, 0.85)} color={C.red} size={44}>45 picks → a pair</Pl>
      <Card x={1320} y={620} w={560} start={l(8, 0.5)}>
        <span style={{ color: C.violet }}>pick this when:</span> long range, big numbers free
      </Card>
    </>
  );
};

// ---------- traps ----------
const SAFE44: Set<number> = (() => {
  const s = new Set<number>();
  for (let m = 1; m <= 60; m++) {
    if (m % 3 === 0) continue;
    let x = m;
    let i = 0;
    while (x <= 60) {
      if (i % 2 === 0) s.add(x);
      x *= 3;
      i++;
    }
  }
  return s;
})();

const TrapCard: React.FC<{ x: number; start: number; head: React.ReactNode; kind: (n: number) => Kind; children: React.ReactNode }> = ({ x, start, head, kind, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 140, width: 430, height: 640, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '18px 18px', ...fadeUp(f, start), boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: C.red, marginBottom: 14 }}>{head}</div>
      <svg width={394} height={160} viewBox="0 0 394 160">
        <Board ox={0} oy={4} s={28} g={4} kind={kind} fs={0} />
      </svg>
      <div style={{ marginTop: 14, fontSize: 44, fontWeight: 800, lineHeight: 1.25 }}>{children}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const xs = [55, 515, 975, 1435];
  const kC = (n: number): Kind => (SAFE44.has(n) ? 'green' : 'idle');
  const kB = (n: number): Kind => (nonMult(n) ? 'green' : 'dim');
  const kA = (n: number): Kind => (f >= l(5, 0.3) ? (n >= 40 ? 'green' : 'dim') : n <= 20 && f >= l(4, 0.25) ? 'red' : 'idle');
  const kE = (): Kind => 'idle';
  return (
    <>
      <TrapCard x={xs[0]} start={l(0, 0.05)} head="C · 44" kind={kC}>
        <div style={{ opacity: ease(f, l(0, 0.5), 10) }}>biggest safe set, still dodges</div>
        <div style={{ color: C.green, marginTop: 14, opacity: ease(f, l(1, 0.55), 10) }}>+ 1 → 45</div>
      </TrapCard>
      <TrapCard x={xs[1]} start={l(2, 0.05)} head="B · 40" kind={kB}>
        <div style={{ opacity: ease(f, l(2, 0.5), 10) }}>40 safe together</div>
        <div style={{ color: C.muted, marginTop: 14, fontSize: 40, opacity: ease(f, l(3, 0.5), 10) }}>no triple pair</div>
      </TrapCard>
      <TrapCard x={xs[2]} start={l(4, 0.05)} head="A · 21" kind={kA}>
        <div style={{ opacity: ease(f, l(4, 0.3), 10), fontSize: 40 }}>1–20 have triples</div>
        <div style={{ marginTop: 6, opacity: ease(f, l(4, 0.65), 10) }}>20 + 1 = 21</div>
        <div style={{ marginTop: 6, color: C.green, opacity: ease(f, l(5, 0.4), 10) }}>40–60: 21 numbers</div>
        <div style={{ fontSize: 40, color: C.muted, opacity: ease(f, l(5, 0.6), 10) }}>triples &gt; 60</div>
      </TrapCard>
      <TrapCard x={xs[3]} start={l(6, 0.05)} head="E · 46" kind={kE}>
        <div style={{ opacity: ease(f, l(6, 0.3), 10) }}>46 works, but 45 already does</div>
        <div style={{ color: C.red, marginTop: 14, opacity: ease(f, l(6, 0.7), 10) }}>not the fewest</div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VB = { ox: 960, oy: 190, s: 80, g: 8, cols: 10 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 170, width: 800, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Choose numbers from <Mark on={at(scene, 0, 0.5)}>1 to 40</Mark>. What is the fewest to be sure one is <Mark on={at(scene, 1, 0.5)}>exactly 2 times another</Mark>?
      </div>
      <Pl x={80} y={560} start={at(scene, 0, 0.65)} color={C.violet} size={50}>×2 instead of ×3</Pl>
      <Stage>
        <Board N={40} {...VB} kind={() => 'idle'} />
      </Stage>
    </>
  );
};

const VA = { ox: 80, oy: 150, s: 88, g: 10, cols: 10 };
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  const c = bctr(VA.ox, VA.oy, VA.s, VA.g, 10);
  const pp = bpos(VA.ox, VA.oy, VA.s, VA.g, 10);
  const ev = (n: number): [number, Kind][] => {
    if (n >= 21) return [[l(0, 0.25) + (n - 21) * 3, 'green']];
    if (n >= 11) return [[l(1, 0.12) + (n - 11) * 3, 'out']];
    if (n >= 6) return [[l(1, 0.65) + (n - 6) * 4, 'green']];
    if (n >= 3) return [[l(2, 0.1) + (n - 3) * 5, 'out']];
    if (n === 2) return [[l(2, 0.5), 'green']];
    return [[l(2, 0.75), 'out']];
  };
  const pairs: [number, number][] = [...range(10).map((i): [number, number] => [11 + i, 22 + 2 * i]), [3, 6], [4, 8], [5, 10], [1, 2]];
  const gone = l(6, 0);
  const faint = fadeTo(f, l(4, 0), 0, 10);
  return (
    <>
      <Stage>
        <Board N={40} {...VA} kind={(n) => kindAt(f, ev(n))} />
        <Arc a={c(11)} b={c(22)} bulge={-26} color={C.violet} w={7} head p={ease(f, l(1, 0.3), 12)} o={faint} />
        <Arc a={c(20)} b={c(40)} bulge={-30} color={C.violet} w={7} head p={ease(f, l(1, 0.45), 12)} o={faint} />
        <Arc a={c(3)} b={c(6)} bulge={-26} color={C.violet} w={7} head p={ease(f, l(2, 0.2), 12)} o={faint} />
        <Arc a={c(5)} b={c(10)} bulge={-26} color={C.violet} w={7} head p={ease(f, l(2, 0.32), 12)} o={faint} />
        <Arc a={c(1)} b={c(2)} bulge={-24} color={C.violet} w={7} head p={ease(f, l(2, 0.85), 12)} o={faint} />
        {pairs.map(([a, b], k) => {
          const o = ease(f, l(4, 0.1) + k * 6, 10);
          if (o <= 0) return null;
          return (
            <g key={a} opacity={o}>
              <Arc a={c(a)} b={c(b)} bulge={k % 2 ? 22 : -22} color={C.violet} w={4} o={0.55} />
              {[a, b].map((n) => (
                <rect key={n} x={pp(n)[0] - 4} y={pp(n)[1] - 4} width={VA.s + 8} height={VA.s + 8} rx={20} fill="none" stroke={C.violet} strokeWidth={6} />
              ))}
            </g>
          );
        })}
      </Stage>
      <Pl x={1130} y={160} start={l(0, 0.5)} color={C.green} size={50} out={gone}>20</Pl>
      <Pl x={1250} y={160} start={l(1, 0.85)} color={C.green} size={50} out={gone}>+5</Pl>
      <Pl x={1380} y={160} start={l(2, 0.9)} color={C.green} size={50} out={gone}>+1</Pl>
      <TR x={1130} y={265} start={l(3, 0.45)} tex={'20 + 5 + 1 = 26'} size={62} out={gone} />
      <TR x={1130} y={380} start={l(4, 0.45)} tex={'14 \\text{ pairs} + 12 \\text{ singles}'} size={50} out={gone} />
      <TR x={1130} y={455} start={l(4, 0.7)} tex={'= 26 \\text{ boxes}'} size={56} color={C.green} out={gone} />
      <TR x={1130} y={600} start={l(5, 0.3)} tex={'26 + 1 = {?}'} size={66} out={gone} />
      <Answer x={1500} y={440} value="27" start={l(6, 0.8)} chime={CHIME} />
      <Confetti x={1500} y={440} start={l(6, 0.82)} seed={5} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Chain x={520} y={190} s={130} g={120} nums={[1, 3, 9, 27]} show={[6, 14, 22, 30]} lbl={40} kinds={(n) => (n === 1 || n === 9 ? 'green' : 'idle')} />
      </Stage>
      <Card x={260} y={400} w={1400} start={l(0, 0.45)} border={C.primary}>
        <div style={{ fontSize: 54, textAlign: 'center' }}>link into <span style={{ color: C.violet }}>×3 chains</span>, take every other one</div>
      </Card>
      <R x={260} y={610} start={l(1, 0.3)} size={56} w={1400} color={C.green}>
        <div style={{ textAlign: 'center' }}>biggest safe set + 1 = a triple pair is certain</div>
      </R>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={l(2, 0.3)} seed={3} />
      <div style={{ display: 'none' }}>{f}</div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <>Fewest numbers from 1 to 60, to be sure one is exactly 3 times another?</>),
  'sol1-chains': Chains,
  'sol1-sort': Sort,
  'sol1-pick': Pick,
  'sol1-boxes': Boxes,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, <>1 to 40: fewest numbers to be sure one is exactly 2 times another?</>),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the tripling chain over a faint 1–60 board, no picks, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span style={{ color: C.red }}>44?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Board ox={30} oy={190} s={48} g={4} kind={() => 'idle'} fs={22} o={0.4} />
      {[1, 3, 9, 27].map((n, i) => (
        <g key={n}>
          <T x={260} y={4 + i * 172} s={120} n={n} fs={64} />
          {i < 3 && <Arc a={[320, 4 + i * 172 + 120 + 8]} b={[320, 4 + (i + 1) * 172 - 8]} color={C.violet} w={10} head />}
          {i < 3 && <text x={352} y={4 + i * 172 + 146} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={40} dominantBaseline="central">×3</text>}
        </g>
      ))}
    </svg>
  </ThumbFrame>
);

export type { Scene };
