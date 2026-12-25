import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Arc, Box, Brace, CHIME, Chip, Lbl, Strip, Svg, TexAt, tc, tx, win, type Geo, type TileSpec } from './parts';

const L = at;

// ============================================================ sol1-loop
export const SolLoop: SceneComponent = ({ scene }) => {
  const g: Geo = { x: 110, y: 310, w: 150, gap: 20 };
  const nums = ['1', '2', '3', '7', '22', '155'];
  const l = (i: number, t = 0) => L(scene, i, t);
  const tiles: TileSpec[] = [
    { v: '1', k: 'rem', show: 0, spot: 1, fill: l(0, 0.05) },
    { v: '2', k: 'rem', show: 0, spot: 2, fill: l(0, 0.2) },
    { v: '3', k: 'rem', show: 0, spot: 3, fill: l(0, 0.8) },
    { v: '0', k: 'rem', show: 0, spot: 4, fill: l(1, 0.5), hit: l(1, 0.6) },
    { v: '1', k: 'rem', show: 0, spot: 5, fill: l(2, 0.3) },
    { v: '1', k: 'rem', show: 0, spot: 6, fill: l(2, 0.8) },
    { v: '2', k: 'rem', show: 0, spot: 7, fill: l(4, 0.5) },
    { v: '3', k: 'rem', show: 0, spot: 8, fill: l(6, 0.2) },
    { v: '0', k: 'rem', show: 0, spot: 9, fill: l(6, 0.45), hit: l(6, 0.55) },
    { v: '1', k: 'rem', show: 0, spot: 10, fill: l(6, 0.7) },
  ];
  const f = useCurrentFrame();
  const pulse = 1 + 0.12 * Math.max(0, 1 - Math.abs(f - l(3, 0.3)) / 10);
  const row = (tex: string, a: number, b: number, y = 540) => <TexAt key={tex} x={960} y={y} w={1500} size={68} start={a} end={b} tex={tex} />;
  const bx = (i: number, j: number) => ({ x: tx(g, i) - 12, w: tx(g, j) + g.w + 12 - (tx(g, i) - 12) });
  return (
    <>
      {/* the real numbers, grey, above the first six remainders */}
      {nums.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: tx(g, i), top: 168, width: g.w, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.ink, opacity: win(f, 0), transform: i === 4 ? `scale(${pulse})` : undefined }}>{n}</div>
      ))}
      <Lbl x={tx(g, 6) + 10} y={172} w={700} size={36} color={C.ink} start={l(0, 0.3)}>← the real numbers</Lbl>
      <Lbl x={110} y={790} w={1700} size={38} color={C.muted} start={l(0, 0.5)}>small grey number = which spot · purple tile = remainder by 7</Lbl>
      <Strip g={g} tiles={tiles} />
      <Svg>
        <Box {...bx(0, 1)} y={g.y - 8} h={126} start={l(5, 0.1)} end={l(7, 0.5)} color={C.violet} />
        <Box {...bx(5, 6)} y={g.y - 8} h={126} start={l(5, 0.4)} end={l(7, 0.5)} color={C.violet} />
        <Arc x1={tc(g, 0) + 75} y1={g.y + 134} x2={tc(g, 5) - 75} y2={g.y + 134} start={l(5, 0.65)} end={l(7, 0.5)} bulge={60} w={6} />
        <Brace x1={tx(g, 0)} x2={tx(g, 4) + g.w} y={g.y + 150} start={l(7, 0.35)} color={C.green} />
        <Brace x1={tx(g, 5)} x2={tx(g, 9) + g.w} y={g.y + 150} start={l(7, 0.5)} color={C.green} />
      </Svg>
      {row('1 \\times 2 + 1 = 3', l(0, 0.55), l(1, 0))}
      {row('2 \\times 3 + 1 = 7', l(1, 0.05), l(2, 0))}
      <TexAt x={960} y={650} w={1500} size={60} color={C.green} start={l(1, 0.3)} end={l(2, 0)} tex={'7 = 7 + 0 \\ \\to\\ \\text{remainder } 0'} />
      {row('3 \\times 0 + 1 = 1', l(2, 0.05), l(2, 0.55))}
      {row('0 \\times 1 + 1 = 1', l(2, 0.55), l(3, 0))}
      {row('22 = 21 + 1', l(3, 0.05), l(4, 0))}
      {row('1 \\times 1 + 1 = 2', l(4, 0.05), l(5, 0))}
      <Lbl x={tx(g, 0) - 10} y={g.y + 168} w={800} size={48} color={C.green} start={l(7, 0.45)}>loop of 5: 1, 2, 3, 0, 1</Lbl>
      <Lbl x={tx(g, 0) - 10} y={g.y + 232} w={400} size={48} color={C.green} start={l(7, 0.75)}>one zero</Lbl>
      <Lbl x={tx(g, 5) - 10} y={g.y + 168} w={800} size={48} color={C.green} start={l(7, 0.6)}>again: 1, 2, 3, 0, 1</Lbl>
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const TW = 78, GP = 6, PAD = 14;
  const bw = 5 * TW + 4 * GP + 2 * PAD;
  const bxs = [50, 50 + bw + 36, 1030];
  const labels = [['1', '2', '3', '0', '1'], ['1', '2', '3', '0', '1'], ['1', '2', '3', '0', '1']];
  const block = (bi: number, show: number) => {
    const o = ease(f, show, 14);
    return (
      <div key={bi} style={{ position: 'absolute', left: bxs[bi] - (1 - o) * 80, top: 330, width: bw, height: 124, boxSizing: 'border-box', padding: PAD, borderRadius: 28, background: '#fff', border: `5px solid ${C.violet}`, display: 'flex', gap: GP, opacity: o, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
        {labels[bi].map((v, i) => (
          <div key={i} style={{ width: TW, height: 94, borderRadius: 16, background: v === '0' ? C.primary : C.violetSoft, color: v === '0' ? '#fff' : C.ink, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        ))}
      </div>
    );
  };
  const lone = ease(f, l(0, 0.7), 12);
  return (
    <>
      {block(0, l(0, 0.05))}
      {block(1, l(0, 0.25))}
      <Lbl x={bxs[1] + bw + 6} y={350} w={100} size={64} color={C.muted} start={l(0, 0.4)}>…</Lbl>
      {block(2, l(0, 0.5))}
      <div style={{ position: 'absolute', left: 1030 + bw + 30, top: 340, width: 104, height: 104, borderRadius: 22, background: ease(f, l(2, 0.1), 10) > 0 ? C.violetSoft : 'transparent', border: `5px dashed ${ease(f, l(2, 0.1), 10) > 0 ? C.violet : C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: lone }}>
        {ease(f, l(2, 0.1), 10) > 0 ? '1' : ''}
      </div>
      <Lbl x={bxs[0] + bw / 2} y={470} w={bw} align="center" size={38} color={C.muted} start={l(0, 0.1)}>spots 1–5</Lbl>
      <Lbl x={bxs[1] + bw / 2} y={470} w={bw} align="center" size={38} color={C.muted} start={l(0, 0.3)}>spots 6–10</Lbl>
      <Lbl x={bxs[2] + bw / 2} y={470} w={bw} align="center" size={38} color={C.muted} start={l(1, 0.3)}>spots 2021–2025</Lbl>
      <Lbl x={bxs[2] + bw / 2} y={510} w={bw} align="center" size={42} color={C.violet} start={l(1, 0.3)}>block 405</Lbl>
      <Lbl x={1554} y={470} w={300} align="center" size={38} color={C.muted} start={l(1, 0.65)}>spot 2026</Lbl>
      <Lbl x={1554} y={510} w={300} align="center" size={42} color={C.red} start={l(1, 0.65)}>left over</Lbl>
      <Chip x={1554 - 110} y={575} start={l(2, 0.45)} end={l(3, 0)} color={C.red} size={44}>not a hit</Chip>
      <TexAt x={150} y={600} w={900} align="left" size={68} start={l(1, 0.1)} end={l(3, 0)} tex={'5 \\times 405 = 2025'} />
      <TexAt x={150} y={700} w={900} align="left" size={68} start={l(1, 0.5)} end={l(3, 0)} tex={'2026 - 2025 = 1 \\text{ left over}'} />
      <TexAt x={150} y={620} w={1100} align="left" size={68} color={C.green} start={l(3, 0.05)} tex={'405 \\text{ blocks} \\times 1 \\text{ hit}'} />
      <TexAt x={150} y={710} w={1100} align="left" size={68} color={C.green} start={l(3, 0.55)} tex={'= 405'} />
      <Answer x={1600} y={700} value="D" start={l(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2-reset
export const SolReset: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: Geo = { x: 140, y: 320, w: 190, gap: 26 };
  const l = (i: number, t = 0) => L(scene, i, t);
  const fade = 1 - ease(f, l(4, 0.4), 14) * 0.85;
  const tiles: TileSpec[] = [
    { v: '?', k: 'rem', show: l(0, 0.2), box: C.muted, dim: fade },
    { v: '0', k: 'rem', show: l(0, 0.05), hit: l(0, 0.1) },
    { v: '1', k: 'rem', show: l(0, 0.4), fill: l(1, 0.8), spot: '+1' },
    { v: '1', k: 'rem', show: l(0, 0.4), fill: l(2, 0.8), spot: '+2' },
    { v: '2', k: 'rem', show: l(0, 0.4), fill: l(3, 0.3), spot: '+3' },
    { v: '3', k: 'rem', show: l(0, 0.4), fill: l(3, 0.6), spot: '+4' },
    { v: '0', k: 'rem', show: l(0, 0.4), fill: l(3, 0.85), hit: l(3, 0.9), spot: '+5' },
  ];
  return (
    <>
      <Strip g={g} tiles={tiles} />
      <Svg>
        <Arc x1={tc(g, 1)} y1={g.y - 70} x2={tc(g, 6)} y2={g.y - 70} start={l(4, 0.4)} bulge={-60} w={9} color={C.green} arrow />
      </Svg>
      <Lbl x={tc(g, 3.5)} y={g.y - 200} w={440} align="center" size={56} color={C.green} start={l(4, 0.6)}>+5 spots</Lbl>
      <TexAt x={960} y={540} w={1500} size={68} start={l(1, 0.1)} end={l(2, 0)} tex={'? \\times 0 + 1 = 1'} />
      <TexAt x={960} y={540} w={1500} size={68} start={l(2, 0.1)} end={l(3, 0)} tex={'0 \\times 1 + 1 = 1'} />
      <TexAt x={960} y={510} w={1500} size={64} start={l(3, 0.05)} tex={'1 \\times 1 + 1 = 2'} />
      <TexAt x={960} y={600} w={1500} size={64} start={l(3, 0.35)} tex={'1 \\times 2 + 1 = 3'} />
      <TexAt x={960} y={690} w={1500} size={64} color={C.green} start={l(3, 0.6)} tex={'2 \\times 3 + 1 = 7 \\ \\to\\ \\text{remainder } 0'} />
      <Lbl x={tc(g, 1)} y={g.y + 135} w={200} align="center" size={36} color={C.muted} start={l(0, 0.05)}>a hit</Lbl>
      <Lbl x={tc(g, 0) - 20} y={g.y + 135} w={g.w + 60} align="center" size={36} color={C.muted} start={l(0, 0.25)} end={l(4, 0.4)}>any remainder</Lbl>
    </>
  );
};

// ============================================================ sol2-count
export const SolCount2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const Y = 480;
  const X = (s: number) => (s <= 16 ? 110 + 70 * (s - 1) : 1290 + 120 * (s - 2022));
  const dots = [4, 9, 14, 2024];
  return (
    <>
      <Svg>
        <line x1={90} y1={Y} x2={1210} y2={Y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <line x1={1290} y1={Y} x2={1850} y2={Y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <path d={`M1218 ${Y + 22} L1236 ${Y - 22} M1250 ${Y + 22} L1268 ${Y - 22}`} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {dots.map((s, i) => (
          <circle key={s} cx={X(s)} cy={Y} r={20} fill={C.primary} stroke="#fff" strokeWidth={4} opacity={win(f, i < 3 ? l(0, 0.1 + 0.2 * i) : l(2, 0.55))} />
        ))}
        {[2025, 2026].map((s, i) => <circle key={s} cx={X(s)} cy={Y} r={15} fill={C.line} stroke={C.muted} strokeWidth={4} opacity={win(f, l(2, 0.75 + 0.1 * i))} />)}
        {[0, 1].map((i) => <Arc key={i} x1={X(dots[i])} y1={Y - 24} x2={X(dots[i + 1])} y2={Y - 24} start={l(0, 0.3 + 0.2 * i)} bulge={-45} w={6} color={C.green} />)}
        <Arc x1={X(14)} y1={Y - 24} x2={X(14) + 120} y2={Y - 24} start={l(0, 0.7)} bulge={-45} w={6} color={C.green} />
        <Arc x1={X(2024)} y1={Y - 22} x2={X(2026)} y2={Y - 22} start={l(2, 0.78)} bulge={-30} w={5} color={C.muted} />
      </Svg>
      {[4, 9, 14, 2024].map((s, i) => <Lbl key={s} x={X(s)} y={Y + 36} w={140} align="center" size={42} color={C.green} start={i < 3 ? l(0, 0.1 + 0.2 * i) : l(2, 0.55)}>{s}</Lbl>)}
      {[2025, 2026].map((s, i) => <Lbl key={s} x={X(s)} y={Y + 36} w={140} align="center" size={38} color={C.muted} start={l(2, 0.75 + 0.1 * i)}>{s}</Lbl>)}
      <Lbl x={X(4) + 175} y={Y - 140} w={120} align="center" size={46} color={C.green} start={l(0, 0.3)}>+5</Lbl>
      <Lbl x={X(9) + 175} y={Y - 140} w={120} align="center" size={46} color={C.green} start={l(0, 0.5)}>+5</Lbl>
      <Lbl x={X(14) + 60} y={Y - 140} w={120} align="center" size={46} color={C.green} start={l(0, 0.7)}>+5</Lbl>
      <Lbl x={1215} y={Y - 80} w={60} align="center" size={56} color={C.muted} start={l(0, 0.8)}>…</Lbl>
      <Chip x={X(4) - 90} y={Y - 270} start={l(3, 0.05)} color={C.green} solid size={44}>first hit</Chip>
      <TexAt x={150} y={620} w={1000} align="left" size={68} start={l(1, 0.15)} end={l(2, 0)} tex={'2026 - 4 = 2022'} />
      <TexAt x={150} y={610} w={1000} align="left" size={64} start={l(2, 0.05)} end={l(3, 0)} tex={'5 \\times 404 = 2020'} />
      <TexAt x={150} y={700} w={1000} align="left" size={64} start={l(2, 0.35)} end={l(3, 0)} tex={'2022 - 2020 = 2'} />
      <TexAt x={150} y={620} w={1000} align="left" size={72} color={C.green} start={l(3, 0.3)} tex={'404 + 1 = 405'} />
      <Answer x={1700} y={720} value="D" start={l(3, 1)} chime={CHIME} />
      <Chip x={150} y={720} start={l(4, 0.5)} color={C.violet} size={46}>know the first hit and the jump size? use this one</Chip>
    </>
  );
};
