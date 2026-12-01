import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-decagon-triangle-chain';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (screen px, y down) ----------
type V = { n: number; cx: number; cy: number; r: number };
const V10: V = { n: 10, cx: 520, cy: 470, r: 330 };
const V8: V = { n: 8, cx: 520, cy: 470, r: 330 };
const pt = (v: V, k: number): Pt => {
  const a = ((-90 + (360 / v.n) * k) * Math.PI) / 180;
  return [v.cx + v.r * Math.cos(a), v.cy + v.r * Math.sin(a)];
};
const cen = (v: V, t: number[]): Pt => {
  const p = t.map((k) => pt(v, k));
  return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
};
const isEdge = (v: V, a: number, b: number) => (a - b + v.n) % v.n === 1 || (b - a + v.n) % v.n === 1;
const sides = (t: number[]): [number, number][] => [[t[0], t[1]], [t[1], t[2]], [t[2], t[0]]];

const ZIG = [[9, 0, 1], [9, 1, 8], [1, 8, 2], [8, 2, 7], [2, 7, 3], [7, 3, 6], [3, 6, 4], [6, 4, 5]];
const MIR = ZIG.map((t) => t.map((k) => (10 - k) % 10));
const BAD = [[0, 1, 2], [0, 2, 3], [3, 4, 5], [3, 5, 6], [6, 7, 8], [6, 8, 9], [6, 9, 0], [0, 3, 6]];
const EX2 = [[9, 0, 1], [9, 1, 8], [1, 8, 2], [8, 2, 7], [2, 7, 3], [7, 3, 6], [3, 6, 5], [3, 5, 4]];
const OCT = [[7, 0, 1], [7, 1, 6], [1, 6, 2], [6, 2, 5], [2, 5, 3], [5, 3, 4]];
const isEar = (i: number, len: number) => i === 0 || i === len - 1;

const GOLD_F = 'rgba(245,159,10,0.5)';
const GREEN_F = 'rgba(12,194,129,0.26)';
const RED_F = 'rgba(239,67,67,0.45)';
const BLUE = C.blue; // short arc
const VIO = C.violet; // long arc / diagonals
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
type TriSt = { fill?: string; o?: number; edge?: number; diag?: number; dcol?: string; dop?: number };
const dflt = (len: number) => (i: number): TriSt => ({ fill: isEar(i, len) ? GOLD_F : GREEN_F, o: 1, edge: 1, diag: 1 });

const Tris: React.FC<{ v: V; tris: number[][]; st?: (i: number) => TriSt; dotO?: number; outlineO?: number }> = ({ v, tris, st, dotO = 1, outlineO = 1 }) => {
  const s = st ?? dflt(tris.length);
  const poly = `M ${Array.from({ length: v.n }, (_, k) => pt(v, k).join(' ')).join(' L ')} Z`;
  return (
    <g>
      <path d={poly} fill={C.card} opacity={outlineO} />
      {tris.map((t, i) => {
        const o = s(i).o ?? 0;
        if (o <= 0) return null;
        return <path key={`f${i}`} d={`M ${t.map((k) => pt(v, k).join(' ')).join(' L ')} Z`} fill={s(i).fill} opacity={o} />;
      })}
      <path d={poly} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" opacity={outlineO} />
      {tris.map((t, i) =>
        sides(t).map(([a, b], j) => {
          const [p, q] = [pt(v, a), pt(v, b)];
          const e = isEdge(v, a, b);
          const amt = e ? s(i).edge ?? 0 : s(i).diag ?? 0;
          if (amt <= 0) return null;
          return (
            <line key={`s${i}-${j}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={e ? C.primary : s(i).dcol ?? VIO} strokeWidth={e ? 14 : 8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={e ? 0 : 1 - amt} opacity={e ? amt : s(i).dop ?? 1} />
          );
        }),
      )}
      {Array.from({ length: v.n }, (_, k) => {
        const p = pt(v, k);
        return <circle key={`d${k}`} cx={p[0]} cy={p[1]} r={10} fill={C.ink} opacity={dotO} />;
      })}
    </g>
  );
};

const Chain: React.FC<{ v: V; tris: number[][]; p: number; w?: number; r?: number }> = ({ v, tris, p, w = 7, r = 12 }) => {
  const pts = tris.map((t) => cen(v, t));
  const m = pts.length - 1;
  const tt = p * m;
  return (
    <g>
      {pts.slice(0, -1).map((a, j) => {
        const fr = Math.max(0, Math.min(1, tt - j));
        if (fr <= 0) return null;
        const b = pts[j + 1];
        return <line key={j} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * fr} y2={a[1] + (b[1] - a[1]) * fr} stroke={C.ink} strokeWidth={w} strokeLinecap="round" />;
      })}
      {pts.map((a, i) => {
        if (tt < i - 1e-6 || p <= 0) return null;
        const end = i === 0 || i === m;
        return <circle key={i} cx={a[0]} cy={a[1]} r={end ? r + 5 : r} fill={end ? C.amber : C.ink} stroke={end ? C.ink : 'none'} strokeWidth={4} />;
      })}
    </g>
  );
};

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 12, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Ring: React.FC<{ p: Pt; color: string; o?: number; r?: number; w?: number }> = ({ p, color, o = 1, r = 26, w = 7 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 14, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke={C.card} strokeWidth={3} />);

const SvgMark: React.FC<{ p: Pt; ok: boolean; o?: number; s?: number }> = ({ p, ok, o = 1, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <circle r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M-12 1 L-3 10 L13 -8" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M-10 -10 L10 10 M10 -10 L-10 10" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </g>
  );

const outward = (v: V, a: number, b: number, d: number): Pt => {
  const [p, q] = [pt(v, a), pt(v, b)];
  const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const l = Math.hypot(m[0] - v.cx, m[1] - v.cy);
  return [m[0] + ((m[0] - v.cx) / l) * d, m[1] + ((m[1] - v.cy) / l) * d];
};

// ---------- panel helpers (HTML overlays) ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 960, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ y: number; start: number; x?: number; size?: number; color?: string; out?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ y, start, x = 960, size = 52, color = C.ink, out, w = 900, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} align={align} style={{ ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </Text>
  );
};

const Swatch: React.FC<{ y: number; start: number; color: string; border?: string; out?: number; x?: number; children: React.ReactNode }> = ({ y, start, color, border, out, x = 960, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <div style={{ width: 70, height: 56, borderRadius: 14, background: color, border: `5px solid ${border ?? color}` }} />
      {children}
    </div>
  );
};

const Chip: React.FC<{ label: string; bg?: string; fg?: string; o?: number; size?: number; w?: number }> = ({ label, bg = C.card, fg = C.ink, o = 1, size = 52, w }) => (
  <div style={{ opacity: o, background: bg, color: fg, borderRadius: 18, padding: '8px 22px', minWidth: w, textAlign: 'center', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)' }}>{label}</div>
);

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number }> = ({ x, y, ok, start, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const CH = ['160', '288', '320', '640', '1430'];

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (i: number): TriSt => {
    const s = 6 + 14 * i;
    return { fill: isEar(i, 8) ? GOLD_F : GREEN_F, o: ease(f, s + 6, 10), edge: ease(f, s + 8, 10), diag: ease(f, s, 10) };
  };
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} st={st} />
        <Chain v={V10} tris={ZIG} p={ease(f, at(scene, 0, 0.7), 40)} />
      </Stage>
      <Say y={290} start={at(scene, 0, 0.3)} x={1410} w={900} align="center" size={60} color={C.red}>
        Tempting answer: 1430
      </Say>
      <div style={{ position: 'absolute', left: 1410 - 270, top: 520, width: 540, textAlign: 'center' }}>
        <Pill x={0} y={0} color={C.red} style={{ ...fadeUp(f, at(scene, 0, 0.7)), position: 'relative', fontSize: 56, display: 'inline-block' }}>
          It's wrong!
        </Pill>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const st = (i: number): TriSt => ({ fill: isEar(i, 8) ? 'rgba(245,159,10,0.18)' : 'rgba(12,194,129,0.1)', o: 1, edge: 0, diag: 1, dcol: C.muted, dop: 0.5 });
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} st={st} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 150, width: 880, background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <div style={{ display: 'inline-block', background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 34, fontWeight: 800, marginBottom: 10, ...fadeUp(f, 4) }}>AMC 10-style</div>
        <div>
          A convex decagon (<Tex tex="10" size={46} /> sides) is cut into triangles by <Mark on={at(scene, 1, 0.3)}>diagonals that don't cross</Mark>. Every triangle must have <Mark on={at(scene, 2, 0.45)}>at least one side on the edge</Mark>. In how many ways can this be done?
        </div>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 660, display: 'flex', gap: 14, flexWrap: 'wrap', width: 900 }}>
        {CH.map((c, i) => (
          <div key={c} style={{ ...fadeUp(f, at(scene, 4, 0.2 + i * 0.12), 10), background: C.card, borderRadius: 18, padding: '10px 20px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, at(scene, 1, 0), 12); // 0 → zigzag, 1 → bad
  const sw2 = ease(f, at(scene, 2, 0), 12);
  const Vs: V = { n: 10, cx: 400, cy: 450, r: 250 };
  const Vm: V = { n: 10, cx: 1150, cy: 450, r: 250 };
  const flash = pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.55));
  const cc = cen(V10, BAD[7]);
  const bad = (i: number): TriSt => ({ fill: i === 7 ? RED_F : GREEN_F, o: 1, edge: i === 7 ? 0 : 1, diag: 1, dcol: i === 7 ? C.red : VIO });
  const redCorners = [0, 3, 6].map((k) => pt(V10, k));
  return (
    <>
      {sw2 < 1 && (
        <>
          <Stage>
            <g opacity={(1 - sw2) * (1 - sw)}>
              <Tris v={V10} tris={ZIG} />
              {ZIG.map((t, i) => (
                <SvgMark key={i} p={cen(V10, t)} ok o={ease(f, at(scene, 0, 0.1) + i * 9, 8)} s={0.9} />
              ))}
            </g>
            <g opacity={(1 - sw2) * sw}>
              <Tris v={V10} tris={BAD} st={bad} />
              {redCorners.map((p, i) => (
                <Ring key={i} p={p} color={C.red} o={ease(f, at(scene, 1, 0.35), 8)} r={22} />
              ))}
              <SvgMark p={cc} ok={false} o={ease(f, at(scene, 1, 0.5), 8)} s={1.1} />
              <path d={`M ${redCorners.map((p) => p.join(' ')).join(' L ')} Z`} fill="none" stroke={C.red} strokeWidth={9} opacity={flash} />
            </g>
          </Stage>
          <Say y={330} start={at(scene, 0, 0.2)} out={at(scene, 1, 0)} x={960} w={880} size={56}>
            Every triangle has an edge side
          </Say>
          <Say y={330} start={at(scene, 1, 0.45)} out={at(scene, 2, 0)} x={960} w={880} size={56} color={C.red}>
            Middle triangle: 0 sides on the edge
          </Say>
        </>
      )}
      {sw2 > 0 && (
        <>
          <div style={{ opacity: sw2 }}>
            <Stage>
              <Tris v={Vs} tris={ZIG} />
              <Tris v={Vm} tris={MIR} />
            </Stage>
            <Text x={775} y={122} w={900} size={52} weight={900} color={C.violet} align="center">
              same corners, mirror image
            </Text>
          </div>
          <Pill x={775 - 250} y={730} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.5)), fontSize: 52, width: 500, textAlign: 'center', boxSizing: 'border-box' }}>
            2 different ways
          </Pill>
        </>
      )}
    </>
  );
};

const Pause = (seconds: number, prompt: string, v: V, tris: number[][]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const st = (): TriSt => ({ fill: 'rgba(12,194,129,0.1)', o: 1, edge: 0, diag: 0 });
  return (
    <>
      <Stage>
        <Tris v={v} tris={tris} st={st} />
      </Stage>
      <Text x={1400} y={130} w={900} size={56} weight={800} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={seconds} x={1400} y={570} tick={TICK} />
    </>
  );
};

// ----- chain-count -----
const OWN: Record<number, number> = {}; // side k (k→k+1) → triangle number 1..8
ZIG.forEach((t, i) => sides(t).forEach(([a, b]) => { if (isEdge(V10, a, b)) OWN[Math.min(a, b) === 0 && Math.max(a, b) === 9 ? 9 : Math.min(a, b)] = i + 1; }));
const SPARE = [0, 5];

const ChainCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const plain = (i: number): TriSt => ({ fill: isEar(i, 8) ? GOLD_F : GREEN_F, o: ease(f, 4 + i * 3, 10), edge: 0, diag: ease(f, 4 + i * 3, 10) });
  const num = ease(f, at(scene, 2, 0.45), 14);
  const sideStart = (k: number) => at(scene, 3, 0.08) + ((k + 1) % 10) * 14; // order 9-0 first
  const l5 = at(scene, 5, 0);
  const blink = (k: number) => (SPARE.includes(k) ? 0.5 + 0.5 * Math.sin((f - at(scene, 4, 0.55)) * 0.35) : 0);
  const cnt = Math.min(10, Math.max(0, Math.floor((f - at(scene, 3, 0.08)) / 14) + 1));
  const earGlow = ease(f, l5, 10);
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} st={plain} />
        {ZIG.map((t, i) => (
          <Lbl key={i} p={cen(V10, t)} text={String(i + 1)} color={C.ink} o={num} />
        ))}
        {Array.from({ length: 10 }, (_, k) => {
          const a = pt(V10, k);
          const b = pt(V10, (k + 1) % 10);
          const on = ease(f, sideStart(k), 8);
          const spare = SPARE.includes(k);
          const dim = spare ? ease(f, at(scene, 4, 0.5), 10) : 0;
          const col = spare && dim > 0 ? C.amber : C.primary;
          return (
            <g key={k}>
              <Seg a={a} b={b} color={col} w={16} o={on * (spare ? 1 - dim * 0.5 + blink(k) * 0.5 * dim : 1)} />
              <Lbl p={outward(V10, k, (k + 1) % 10, 44)} text={String(OWN[k])} color={C.ink} size={48} o={ease(f, sideStart(k) + 4, 8)} />
            </g>
          );
        })}
        <Ring p={cen(V10, ZIG[0])} color={C.amber} o={earGlow} r={36} />
        <Ring p={cen(V10, ZIG[7])} color={C.amber} o={earGlow} r={36} />
      </Stage>
      <Eq y={210} start={at(scene, 0, 0.4)} out={at(scene, 2, 0.42)} tex={'\\text{triangles} = \\,?'} />
      <Eq y={210} start={at(scene, 2, 0.5)} color={C.green} tex={'\\text{triangles} = 8'} />
      <Eq y={310} start={at(scene, 1, 0.45)} size={52} tex={'\\text{angles: } 8 \\times 180^\\circ'} />
      <Eq y={400} start={at(scene, 2, 0.15)} size={52} tex={'\\text{each triangle: } 180^\\circ'} />
      <Eq y={510} start={at(scene, 3, 0.08)} size={52} tex={`\\text{edge sides: } ${cnt}`} out={undefined} />
      <Eq y={610} start={at(scene, 4, 0.1)} out={l5} size={52} tex={'8 \\text{ triangles} \\times 1 = 8 \\text{ sides}'} />
      <Eq y={710} start={at(scene, 4, 0.5)} out={l5} size={54} color={C.amber} tex={'10 - 8 = 2 \\text{ left over}'} />
      <Eq y={610} start={at(scene, 5, 0.1)} size={52} color={C.red} tex={'\\text{one triangle with 3 sides?}'} />
      <Mk x={1800} y={618} ok={false} start={at(scene, 5, 0.3)} />
      <Eq y={710} start={at(scene, 5, 0.5)} size={54} color={C.green} tex={'\\text{exactly 2 triangles have 2 sides}'} />
    </>
  );
};

// ----- chain-link -----
const ChainLink: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fillO = ease(f, at(scene, 0, 0.05), 12);
  const hi = ease(f, at(scene, 0, 0.5), 10) * (1 - ease(f, at(scene, 1, 0), 10));
  const st = (i: number): TriSt => ({
    fill: isEar(i, 8) ? GOLD_F : GREEN_F,
    o: fillO,
    edge: 1,
    diag: 1,
  });
  const linkP = ease(f, at(scene, 1, 0.05), 100);
  const chainP = ease(f, at(scene, 2, 0.05), 40);
  const mid = cen(V10, ZIG[3]);
  const ear = cen(V10, ZIG[0]);
  const cars = Array.from({ length: 8 }, (_, i) => i);
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} st={st} />
        {/* highlight one middle triangle: 1 edge side + 2 diagonals */}
        {hi > 0 && (
          <path d={`M ${ZIG[4].map((k) => pt(V10, k).join(' ')).join(' L ')} Z`} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" opacity={hi} />
        )}
        <Lbl p={[800, 118]} text="ear" color={C.amber} o={fillO} />
        <Lbl p={[360, 828]} text="ear" color={C.amber} o={fillO} />
        <Chain v={V10} tris={ZIG} p={f >= at(scene, 2, 0) ? chainP : linkP} />
        <Ring p={mid} color={C.blue} o={pulse(f, at(scene, 1, 0.25), at(scene, 1, 0.55))} r={44} />
        <Ring p={ear} color={C.blue} o={pulse(f, at(scene, 1, 0.65), at(scene, 1, 0.95))} r={44} />
      </Stage>
      <Swatch y={190} start={at(scene, 0, 0.1)} color={GOLD_F} border={C.amber}>ear</Swatch>
      <Swatch y={290} start={at(scene, 0, 0.45)} color={GREEN_F} border={C.primary}>middle triangle</Swatch>
      <Say y={370} start={at(scene, 0, 0.6)} size={46} color={C.muted}>1 edge side + 2 diagonals</Say>
      <Say y={490} start={at(scene, 1, 0.25)} color={C.blue}>middle: 2 neighbors</Say>
      <Say y={570} start={at(scene, 1, 0.65)} color={C.blue}>ear: 1 neighbor</Say>
      <div style={{ position: 'absolute', left: 960, top: 740, display: 'flex', alignItems: 'center', ...fadeUp(f, at(scene, 2, 0.35)) }}>
        {cars.map((i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{ width: 88, height: 70, borderRadius: 16, background: isEar(i, 8) ? GOLD_F : GREEN_F, border: `5px solid ${isEar(i, 8) ? C.amber : C.primary}` }} />
            {i < 7 && <div style={{ width: 18, height: 8, background: C.ink }} />}
          </div>
        ))}
      </div>
      <Pill x={960} y={640} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.5)), fontSize: 56 }}>
        one chain!
      </Pill>
    </>
  );
};

// ----- sol1-grow -----
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seq = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
  const wStart = at(scene, 1, 0.08);
  const step = (at(scene, 1, 0.78) - wStart) / 10;
  const idx = Math.max(0, Math.min(10, Math.floor((f - wStart) / step)));
  const walking = f >= wStart && f < at(scene, 1, 0.85);
  const marker = pt(V10, seq[idx]);
  const earO = ease(f, at(scene, 1, 0.82), 10);
  const count = Math.min(10, idx + 1);
  const d2 = ease(f, at(scene, 2, 0.1), 12);
  const leftO = pulse(f, at(scene, 3, 0.08), at(scene, 3, 0.48));
  const rightO = pulse(f, at(scene, 3, 0.5), at(scene, 3, 0.92));
  const redO = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.98)) * 0.9;
  // L5: grow the zigzag, turns L R L R L R
  const turnAt = (j: number) => at(scene, 5, 0.04 + j * 0.15);
  const grow = (i: number): TriSt => {
    if (i === 0) return { fill: GOLD_F, o: 1, edge: 1, diag: 1 };
    return { fill: GREEN_F, o: ease(f, turnAt(i - 1) + 4, 8), edge: ease(f, turnAt(i - 1) + 6, 8), diag: ease(f, turnAt(i - 1), 10) };
  };
  const earTri = [[9, 0, 1]];
  const TURNS = ['L', 'R', 'L', 'R', 'L', 'R'];
  const phase = f >= at(scene, 5, 0) ? 5 : f >= at(scene, 3, 0) ? 3 : f >= at(scene, 2, 0) ? 2 : 1;
  const st = (i: number): TriSt => {
    if (phase >= 5) return grow(i);
    return { fill: GOLD_F, o: earO, edge: earO, diag: earO };
  };
  const tris = phase >= 5 ? ZIG.slice(0, 7) : earTri;
  const cand = (t: number[], o: number, fill: string, dcol?: string) => (
    <g opacity={o}>
      <Tris v={V10} tris={[t]} st={() => ({ fill, o: 0.9, edge: 1, diag: 1, dcol })} dotO={0} outlineO={0} />
    </g>
  );
  const d91: [Pt, Pt] = [pt(V10, 9), pt(V10, 1)];
  return (
    <>
      <Stage>
        <Tris v={V10} tris={tris} st={st} />
        {phase >= 2 && phase < 5 && <Seg a={d91[0]} b={d91[1]} color={VIO} w={14} o={d2} />}
        {phase >= 2 && phase < 5 && <Seg a={d91[0]} b={d91[1]} color="#ffffff" w={3} o={pulse(f, at(scene, 2, 0.2), at(scene, 2, 0.9)) * 0.9} />}
        {cand([9, 1, 8], leftO, GREEN_F)}
        {cand([9, 1, 2], rightO, GREEN_F)}
        {cand([9, 1, 5], redO, RED_F, C.red)}
        {walking && (
          <g>
            <circle cx={marker[0]} cy={marker[1]} r={24} fill={C.amber} stroke={C.ink} strokeWidth={5} />
          </g>
        )}
      </Stage>
      <Say y={190} start={at(scene, 0, 0.1)} size={58} color={C.violet}>build from one end</Say>
      <Say y={290} start={wStart} out={at(scene, 2, 0)} size={52}>corner choices: {count}</Say>
      <Say y={290} start={at(scene, 2, 0.15)} out={at(scene, 3, 0)} size={50}>needs a triangle on the other side</Say>
      <Say y={290} start={at(scene, 3, 0.1)} out={at(scene, 3, 0.48)} size={56} color={C.primary}>left</Say>
      <Say y={290} start={at(scene, 3, 0.52)} out={at(scene, 4, 0)} size={56} color={C.primary}>right</Say>
      <Say y={290} start={at(scene, 4, 0.1)} out={at(scene, 5, 0)} size={52} color={C.red}>no side on the edge</Say>
      <Mk x={1500} y={296} ok={false} start={at(scene, 4, 0.3)} out={at(scene, 5, 0)} />
      <Say y={290} start={at(scene, 5, 0.0)} size={52}>turn each time</Say>
      <div style={{ position: 'absolute', left: 960, top: 400, display: 'flex', gap: 16 }}>
        {TURNS.map((t, j) => (
          <Chip key={j} label={t} bg={t === 'L' ? C.blue : C.violet} fg="#fff" w={90} size={60} o={ease(f, turnAt(j) + 4, 8)} />
        ))}
      </div>
    </>
  );
};

// ----- sol1-count -----
const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const last = ease(f, at(scene, 1, 0.1), 12);
  const st = (i: number): TriSt => (i === 7 ? { fill: GOLD_F, o: last, edge: last, diag: last } : { fill: isEar(i, 8) ? GOLD_F : GREEN_F, o: 1, edge: 1, diag: 1 });
  const arrows = ease(f, at(scene, 3, 0.1), 30);
  const back = ease(f, at(scene, 3, 0.55), 30);
  const a = cen(V10, ZIG[0]);
  const b = cen(V10, ZIG[7]);
  const ln = (t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const route = ZIG.map((t) => cen(V10, t));
  const at2 = (p: number): Pt => {
    const tt = p * (route.length - 1);
    const j = Math.min(route.length - 2, Math.floor(tt));
    const fr = tt - j;
    return [route[j][0] + (route[j + 1][0] - route[j][0]) * fr, route[j][1] + (route[j + 1][1] - route[j][1]) * fr];
  };
  void ln;
  const m1 = at2(arrows);
  const m2 = at2(1 - back);
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} st={st} />
        <Chain v={V10} tris={ZIG} p={ease(f, at(scene, 3, 0), 1)} />
        <Ring p={cen(V10, ZIG[7])} color={C.amber} o={pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9))} r={38} />
        {f >= at(scene, 3, 0.05) && <circle cx={m1[0]} cy={m1[1]} r={20} fill={C.violet} stroke={C.card} strokeWidth={4} opacity={1 - back} />}
        {f >= at(scene, 3, 0.5) && <circle cx={m2[0]} cy={m2[1]} r={20} fill={C.blue} stroke={C.card} strokeWidth={4} />}
        <Ring p={cen(V10, ZIG[0])} color={C.violet} o={ease(f, at(scene, 3, 0.05), 8)} r={34} />
        <Ring p={cen(V10, ZIG[7])} color={C.blue} o={ease(f, at(scene, 3, 0.5), 8)} r={34} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 180, display: 'flex', gap: 12 }}>
        {Array.from({ length: 6 }, (_, j) => (
          <Chip key={j} label="2" bg={j % 2 === 0 ? C.blue : C.violet} fg="#fff" w={78} size={56} o={ease(f, at(scene, 0, 0.1 + j * 0.06), 8)} />
        ))}
      </div>
      <Eq y={290} start={at(scene, 0, 0.5)} tex={'2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2 = 2^6 = 64'} size={52} />
      <Say y={420} start={at(scene, 1, 0.2)} size={52} color={C.amber}>last ear: forced</Say>
      <Eq y={510} start={at(scene, 2, 0.45)} tex={'10 \\times 64 = 640'} size={58} />
      <Say y={620} start={at(scene, 3, 0.15)} size={50} color={C.violet}>same chain, read from either end</Say>
      <Eq y={730} start={at(scene, 4, 0.3)} size={58} tex={'640 \\div 2 ='} />
      <Eq x={1330} y={730} start={at(scene, 4, 0.69)} size={62} color={C.green} tex={'320'} />
      <Answer x={1700} y={490} value="C" start={at(scene, 4, 0.97)} chime={CHIME} />
    </>
  );
};

// ----- sol2-arcs -----
const SHORT = [1, 2, 3];
const LONG = [9, 8, 7, 6, 5];
const Arcs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p0 = pt(V10, 0);
  const p1 = pt(V10, 1);
  const p4 = pt(V10, 4);
  const tips1 = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 2, 0), 8));
  const flash = pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.55)) * 0.5 + (ease(f, at(scene, 1, 0.55), 8) * (1 - ease(f, at(scene, 2, 0), 8)));
  const tips2 = ease(f, at(scene, 2, 0.05), 10);
  const arcsO = ease(f, at(scene, 2, 0.45), 12);
  const walk = (j: number) => at(scene, 3, 0.1 + j * 0.115);
  const phase3 = f >= at(scene, 3, 0);
  const st = (i: number): TriSt => {
    if (!phase3) return { fill: GOLD_F, o: 0, edge: 0, diag: 0 };
    if (i === 0) return { fill: GOLD_F, o: ease(f, at(scene, 3, 0.04), 10), edge: ease(f, at(scene, 3, 0.04), 10), diag: ease(f, at(scene, 3, 0.04), 10) };
    const s = walk(i - 1);
    return { fill: i === 7 ? GOLD_F : GREEN_F, o: ease(f, s + 6, 10), edge: ease(f, s + 8, 10), diag: ease(f, s, 10) };
  };
  const newCorner = [8, 2, 7, 3, 6, 5];
  const colOf = (k: number) => (SHORT.includes(k) ? BLUE : VIO);
  const held = ease(f, at(scene, 4, 0.1), 10);
  const steps = ['long', 'short', 'long', 'short', 'long', 'long'];
  const sl = ease(f, at(scene, 6, 0.1), 10);
  return (
    <>
      <Stage>
        <Tris v={V10} tris={EX2} st={st} />
        {/* adjacent tips and the shared edge */}
        <Seg a={p0} b={p1} color={C.red} w={18} o={flash * tips1} />
        <Dot p={p0} color={C.amber} r={20} o={tips1} />
        <Dot p={p1} color={C.amber} r={20} o={tips1} />
        {/* tips 0 and 4 */}
        <Dot p={p0} color={C.amber} r={20} o={tips2} />
        <Dot p={p4} color={C.amber} r={20} o={tips2} />
        {SHORT.map((k) => <Dot key={`s${k}`} p={pt(V10, k)} color={BLUE} r={17} o={arcsO} />)}
        {LONG.map((k) => <Dot key={`l${k}`} p={pt(V10, k)} color={VIO} r={17} o={arcsO} />)}
        {/* each new corner pops */}
        {newCorner.map((k, j) => (
          <Ring key={`n${j}`} p={pt(V10, k)} color={colOf(k)} o={pulse(f, walk(j) + 4, walk(j) + 28)} r={36} w={9} />
        ))}
        <Ring p={pt(V10, 1)} color={BLUE} o={held} r={34} w={9} />
        <Ring p={pt(V10, 9)} color={VIO} o={held} r={34} w={9} />
      </Stage>
      <Say y={190} start={at(scene, 0, 0.1)} size={58} color={C.violet}>choose both ears</Say>
      <Say y={300} start={at(scene, 1, 0.45)} out={at(scene, 2, 0)} size={52} color={C.red}>both need this edge</Say>
      <Mk x={1480} y={306} ok={false} start={at(scene, 1, 0.55)} out={at(scene, 2, 0)} />
      <Say y={300} start={at(scene, 2, 0.5)} out={at(scene, 5, 0)} size={52} color={BLUE}>short arc: 3 corners</Say>
      <Say y={390} start={at(scene, 2, 0.7)} out={at(scene, 5, 0)} size={52} color={VIO}>long arc: 5 corners</Say>
      <Say y={490} start={at(scene, 4, 0.15)} out={at(scene, 5, 0)} size={50}>the ear already holds both</Say>
      <Row2 y={300} start={at(scene, 5, 0.12)} color={BLUE} n={2} label="short arc: 2 new" />
      <Row2 y={390} start={at(scene, 5, 0.4)} color={VIO} n={4} label="long arc: 4 new" />
      <div style={{ position: 'absolute', left: 960, top: 510, display: 'flex', gap: 10 }}>
        {steps.map((s, j) => (
          <Chip key={j} label={s} bg={s === 'short' ? BLUE : VIO} fg="#fff" size={40} o={ease(f, at(scene, 5, 0.6 + j * 0.05), 8)} w={110} />
        ))}
      </div>
      {sl > 0 && (
        <div style={{ position: 'absolute', left: 960, top: 600, display: 'flex', gap: 10 }}>
          {steps.map((s, j) => (
            <div key={j} style={{ width: 128, height: 14, borderRadius: 7, background: s === 'short' ? BLUE : C.line, opacity: sl }} />
          ))}
        </div>
      )}
      <Say y={640} start={at(scene, 6, 0.1)} size={48} color={C.muted}>2 of 6 steps take the short arc</Say>
      <Eq y={745} start={at(scene, 6, 0.55)} size={58} tex={'\\text{6 choose 2} = 15'} color={C.green} />
    </>
  );
};

const Row2: React.FC<{ y: number; start: number; color: string; n: number; label: string }> = ({ y, start, color, n, label }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, color, whiteSpace: 'nowrap', ...s }}>
      <span>{label}</span>
      <span style={{ display: 'flex', gap: 10 }}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: color, display: 'inline-block' }} />
        ))}
      </span>
    </div>
  );
};

// ----- sol2-sum -----
const SumScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Vs: V = { n: 10, cx: 480, cy: 460, r: 300 };
  const rows = [
    { d: 2, ways: '\\text{6 choose 0} = 1', pairs: 10, total: 10, ws: at(scene, 1, 0.08), ps: at(scene, 3, 0.1), ts: at(scene, 5, 0.05) },
    { d: 3, ways: '\\text{6 choose 1} = 6', pairs: 10, total: 60, ws: at(scene, 1, 0.55), ps: at(scene, 3, 0.4), ts: at(scene, 5, 0.17) },
    { d: 4, ways: '\\text{6 choose 2} = 15', pairs: 10, total: 150, ws: at(scene, 1, 0.9), ps: at(scene, 3, 0.7), ts: at(scene, 5, 0.29) },
    { d: 5, ways: '\\text{6 choose 3} = 20', pairs: 5, total: 100, ws: at(scene, 2, 0.5), ps: at(scene, 4, 0.2), ts: at(scene, 5, 0.41) },
  ];
  const ry = (i: number) => 240 + i * 90;
  // tip pairs
  let tipA = -1;
  let dist = 0;
  const s0 = at(scene, 1, 0.1);
  if (f >= s0 && f < at(scene, 1, 0.5)) { tipA = 0; dist = 2; }
  else if (f >= at(scene, 1, 0.5) && f < at(scene, 2, 0)) { tipA = 0; dist = 3; }
  else if (f >= at(scene, 2, 0.2) && f < at(scene, 3, 0)) { tipA = 0; dist = 5; }
  else if (f >= at(scene, 3, 0.05) && f < at(scene, 3, 0.35)) { const j = Math.min(9, Math.floor((f - at(scene, 3, 0.05)) / ((at(scene, 3, 0.35) - at(scene, 3, 0.05)) / 10))); tipA = j; dist = 2; }
  else if (f >= at(scene, 3, 0.35) && f < at(scene, 3, 0.65)) { const j = Math.min(9, Math.floor((f - at(scene, 3, 0.35)) / ((at(scene, 3, 0.65) - at(scene, 3, 0.35)) / 10))); tipA = j; dist = 3; }
  else if (f >= at(scene, 3, 0.65) && f < at(scene, 4, 0)) { const j = Math.min(9, Math.floor((f - at(scene, 3, 0.65)) / ((at(scene, 3, 0.98) - at(scene, 3, 0.65)) / 10))); tipA = j; dist = 4; }
  else if (f >= at(scene, 4, 0.1) && f < at(scene, 5, 0)) { const j = Math.min(4, Math.floor((f - at(scene, 4, 0.1)) / ((at(scene, 4, 0.9) - at(scene, 4, 0.1)) / 5))); tipA = j; dist = 5; }
  const a = tipA >= 0 ? pt(Vs, tipA) : null;
  const b = tipA >= 0 ? pt(Vs, (tipA + dist) % 10) : null;
  const colX = [960, 1130, 1590, 1740];
  const hdr = ease(f, 4, 10);
  const sumP = ease(f, at(scene, 5, 0.5), 10);
  const eqO = ease(f, at(scene, 5, 0.78), 10);
  return (
    <>
      <Stage>
        <Tris v={Vs} tris={[]} />
        {a && b && (
          <g>
            <Seg a={a} b={b} color={C.amber} w={7} o={0.7} dash="4 12" />
            <Dot p={a} color={C.amber} r={22} />
            <Dot p={b} color={C.amber} r={22} />
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 0, top: 190, width: 1920, fontSize: 38, fontWeight: 800, color: C.muted, opacity: hdr }}>
        {['apart', 'ways', 'pairs', 'total'].map((h, i) => (
          <span key={h} style={{ position: 'absolute', left: colX[i] }}>{h}</span>
        ))}
      </div>
      {rows.map((r, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: colX[0] + 30, top: ry(i), fontSize: 58, fontWeight: 900, opacity: hdr }}>{r.d}</div>
          <Eq x={colX[1]} y={ry(i)} start={r.ws} size={48} tex={r.ways} />
          <Eq x={colX[2] + 20} y={ry(i)} start={r.ps} size={52} tex={String(r.pairs)} color={C.violet} />
          <Eq x={colX[3]} y={ry(i)} start={r.ts} size={52} tex={String(r.total)} color={C.green} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 960, top: 610, width: 880, height: 6, background: C.line, borderRadius: 3, opacity: sumP }} />
      <Eq y={635} start={at(scene, 5, 0.5)} size={56} tex={'10 + 60 + 150 + 100'} />
      <div style={{ position: 'absolute', left: 1560, top: 635, opacity: eqO }}>
        <Tex tex={'= 320'} size={60} color={C.green} />
      </div>
      <Pill x={960} y={95} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.35)), fontSize: 46 }}>
        short-arc steps = gap − 2
      </Pill>
      <Sequence from={at(scene, 5, 0.96)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Pill x={960} y={735} color={C.violet} style={{ ...fadeUp(f, at(scene, 6, 0.15)), fontSize: 44 }}>
        a check, no double counting
      </Pill>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cards = [
    { l: 'D', v: '640', tex: '10 \\times 64', note: 'forgot ÷ 2', i: 0 },
    { l: 'E', v: '1430', tex: '\\text{every cut}', note: 'ignores the rule', i: 1 },
    { l: 'A', v: '160', tex: '10 \\times 2^5 \\div 2', note: '5 turns, not 6', i: 2 },
    { l: 'B', v: '288', tex: '9 \\times 64 \\div 2', note: '9 tips, not 10', i: 3 },
  ];
  const cur = f >= at(scene, 3, 0) ? 3 : f >= at(scene, 2, 0) ? 2 : f >= at(scene, 1, 0) ? 1 : 0;
  const bad = (i: number): TriSt => ({ fill: i === 7 ? RED_F : GREEN_F, o: 1, edge: i === 7 ? 0 : 1, diag: 1, dcol: i === 7 ? C.red : VIO });
  const faint = (i: number): TriSt => ({ fill: isEar(i, 8) ? GOLD_F : GREEN_F, o: 1, edge: 1, diag: 1 });
  const redTri = ease(f, at(scene, 2, 0.1), 10) * (1 - ease(f, at(scene, 3, 0), 8));
  const xo = ease(f, at(scene, 3, 0.15), 10);
  return (
    <>
      <Stage>
        {cur === 1 ? <Tris v={V10} tris={BAD} st={bad} /> : <Tris v={V10} tris={ZIG} st={faint} />}
        {cur === 0 && (
          <g>
            <Ring p={cen(V10, ZIG[0])} color={C.red} o={ease(f, at(scene, 0, 0.5), 10)} r={36} />
            <Ring p={cen(V10, ZIG[7])} color={C.red} o={ease(f, at(scene, 0, 0.6), 10)} r={36} />
          </g>
        )}
        {cur === 2 && <path d={`M ${ZIG[6].map((k) => pt(V10, k).join(' ')).join(' L ')} Z`} fill="none" stroke={C.red} strokeWidth={10} opacity={redTri} />}
        {cur === 3 && (
          <g>
            <Ring p={pt(V10, 0)} color={C.red} o={xo} r={30} w={9} />
            <SvgMark p={[pt(V10, 0)[0] + 60, pt(V10, 0)[1] - 8]} ok={false} o={xo} s={0.9} />
          </g>
        )}
      </Stage>
      {cards.map((c, k) => {
        const col = k % 2;
        const row = Math.floor(k / 2);
        const s = at(scene, c.i, 0.12);
        return (
          <div key={c.l} style={{ position: 'absolute', left: 960 + col * 460, top: 200 + row * 290, width: 430, height: 262, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '16px 26px', boxShadow: '0 8px 30px rgba(239,67,67,0.14)', ...fadeUp(f, s) }}>
            <div style={{ fontSize: 56, fontWeight: 900, color: C.red }}>
              <span style={{ color: C.muted, fontSize: 38, marginRight: 12 }}>{c.l}</span>
              {c.v}
            </div>
            <div style={{ marginTop: 8 }}>
              <Tex tex={c.tex} size={50} />
            </div>
            <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 6 }}>{c.note}</div>
          </div>
        );
      })}
    </>
  );
};

// ----- variant -----
const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tris v={V8} tris={[]} />
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 230, width: 880, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 52, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        A convex <Mark on={at(scene, 0, 0.6)}>octagon</Mark> (<Tex tex="8" size={52} /> sides), cut into triangles. <Mark on={at(scene, 1, 0.3)}>Every triangle has a side on the edge.</Mark>
        <div style={{ marginTop: 14, color: C.violet, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.65)) }}>How many ways?</div>
      </div>
    </>
  );
};

// ----- variant-answer -----
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stp = (i: number): TriSt => {
    const s = 4 + i * 20;
    return { fill: isEar(i, 6) ? GOLD_F : GREEN_F, o: ease(f, s + 6, 10), edge: ease(f, s + 8, 10), diag: ease(f, s, 10) };
  };
  const pulseTips = ease(f, at(scene, 1, 0.1), 10);
  return (
    <>
      <Stage>
        <Tris v={V8} tris={OCT} st={stp} />
        <Chain v={V8} tris={OCT} p={ease(f, at(scene, 0, 0.6), 40)} />
        {Array.from({ length: 8 }, (_, k) => <Ring key={k} p={pt(V8, k)} color={C.amber} o={pulseTips * (1 - ease(f, at(scene, 1, 0.55), 10))} r={22} />)}
      </Stage>
      <Eq y={250} start={at(scene, 0, 0.4)} size={56} tex={'6 \\text{ triangles} = 2 \\text{ ears} + 4 \\text{ middle}'} />
      <Eq y={370} start={at(scene, 1, 0.1)} size={56} tex={'8 \\text{ tips}'} />
      <Eq y={460} start={at(scene, 1, 0.5)} size={56} tex={'2^4 = 16 \\text{ turn patterns}'} />
      <Eq y={580} start={at(scene, 2, 0.15)} size={60} tex={'8 \\times 16 = 128'} />
      <Eq y={680} start={at(scene, 2, 0.45)} size={60} tex={'128 \\div 2 ='} />
      <Eq x={1370} y={680} start={at(scene, 2, 0.86)} size={66} color={C.green} tex={'64'} />
      <Answer x={1660} y={730} value="64" start={at(scene, 2, 0.97)} chime={CHIME} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Tris v={V10} tris={ZIG} />
        <Chain v={V10} tris={ZIG} p={ease(f, at(scene, 0, 0.2), 50)} />
      </Stage>
      <Say y={190} start={at(scene, 0, 0.1)} size={56} color={C.violet}>Every triangle on the edge: one chain, two ears</Say>
      <Say y={400} start={at(scene, 1, 0.1)} size={50}>pick an end, then left or right each step, then divide by 2</Say>
      <Eq y={620} start={at(scene, 1, 0.45)} size={52} tex={'\\text{ends} \\times 2^{\\text{turns}} \\div 2'} />
      <Boxed x={936} y={596} w={760} h={110} start={at(scene, 1, 0.6)} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(5, 'How many ways?', V10, ZIG),
  'chain-count': ChainCount,
  'chain-link': ChainLink,
  'sol1-grow': Grow,
  'sol1-count': Count1,
  'sol2-arcs': Arcs,
  'sol2-sum': SumScene,
  traps: Traps,
  variant: VariantScene,
  try2: Pause(5, 'Octagon: how many ways?', V8, OCT),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the hook + the zigzag decagon with its chain; no numbers, no answer.
export const Thumb: React.FC = () => {
  const v: V = { n: 10, cx: 320, cy: 320, r: 290 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: C.violet }}>Chains?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Tris v={v} tris={ZIG} />
        <Chain v={v} tris={ZIG} p={1} w={10} r={14} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
