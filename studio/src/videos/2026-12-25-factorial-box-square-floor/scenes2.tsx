import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { Answer } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Bx, BoxRow, Chip, Chs, Eqn, Lbl, Mk, NEVER, Op, PUR, Show, Tag, TexAt, TokAt, Tok, CHIME } from './parts';
import { Badge } from './scenes1';

const L = at;

// ============================================================ sol1-big
export const SolBig: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const colX = (i: number) => 700 + i * 170;
  const ty = 300;
  return (
    <>
      <Badge start={0} />
      {/* 6! and its 2s */}
      <Show start={0} end={l(3)}>
        <Lbl x={540} y={140} size={72} w={200} align="right">6! =</Lbl>
        {[1, 2, 3, 4, 5, 6].map((n) => <Lbl key={n} x={colX(n - 1)} y={140} size={72} w={100} align="center">{n}</Lbl>)}
        {[1, 2, 3, 4, 5].map((n) => <Lbl key={n} x={colX(n - 1) + 85} y={140} size={60} color={C.muted} w={60} align="center">×</Lbl>)}
      </Show>
      {/* tokens under 2, 4, 6 */}
      <TokAt x={colX(1)} y={ty} start={l(0, 0.35)} out={l(1, 0.3)} to={[960, ty]} m0={l(1, 0.1)} />
      <TokAt x={colX(3) - 45} y={ty} start={l(0, 0.55)} out={l(1, 0.3)} to={[960, ty]} m0={l(1, 0.1)} />
      <TokAt x={colX(3) + 45} y={ty} start={l(0, 0.62)} out={l(1, 0.3)} to={[960, ty]} m0={l(1, 0.1)} />
      <TokAt x={colX(5)} y={ty} start={l(0, 0.8)} to={[1260, ty]} m0={l(1, 0.1)} out={l(3)} />
      <Lbl x={960} y={380} size={56} color={C.muted} w={800} align="center" start={l(0, 0.85)} end={l(1)}>four 2s</Lbl>
      <Bx x={910} y={ty - 50} s={100} n="8" start={l(1, 0.3)} end={l(3)} />
      <Lbl x={1260} y={ty + 50} size={48} color={PUR} w={300} align="center" start={l(1, 0.35)} end={l(3)}>one left</Lbl>
      <Eqn x={960} y={450} size={72} start={l(1, 0.5)} end={l(3)}>
        <span>6! = 720 = 8 × 90</span>
      </Eqn>
      <Chip x={1360} y={540} center color={C.amber} size={52} start={l(1, 0.7)} end={l(3)}>even</Chip>
      <Eqn x={960} y={600} size={64} start={l(2, 0.2)} end={l(3)}>
        <span>7! = 6! × 7</span><Tag>8 × even</Tag>
      </Eqn>
      <Eqn x={960} y={690} size={64} start={l(2, 0.5)} end={l(3)}>
        <span>8! = 6! × 7 × 8</span><Tag>8 × even</Tag>
      </Eqn>
      <Lbl x={960} y={770} size={64} color={C.muted} w={300} align="center" start={l(2, 0.75)} end={l(3)}>…</Lbl>
      {/* the sum */}
      <TexAt x={760} y={130} size={68} start={l(3, 0.0)} end={l(5)} tex={'y! + 2024'} />
      <TexAt x={760} y={230} size={68} start={l(3, 0.2)} end={l(5)} tex={'= 8 \\times \\text{even} + 8 \\times 253'} />
      <TexAt x={760} y={330} size={68} start={l(3, 0.45)} end={l(5)} tex={'= 8 \\times (\\text{even} + \\text{odd})'} />
      <TexAt x={760} y={430} size={68} start={l(3, 0.7)} end={l(5)} tex={'= 8 \\times \\text{odd}'} />
      <TexAt x={960} y={560} size={60} color={C.muted} start={l(3, 0.8)} end={l(5)} tex={'720 + 2024 = 2744 = 8 \\times 343'} />
      {/* three 2s: two pair, one alone */}
      <TokAt x={700} y={730} start={l(4, 0.1)} out={l(5)} />
      <TokAt x={790} y={730} start={l(4, 0.2)} out={l(5)} />
      <TokAt x={1000} y={730} start={l(4, 0.4)} c={C.red} out={l(5)} />
      <Lbl x={745} y={640} size={48} color={PUR} w={200} align="center" start={l(4, 0.3)} end={l(5)}>a pair</Lbl>
      <Lbl x={1000} y={640} size={48} color={C.red} w={260} align="center" start={l(4, 0.5)} end={l(5)}>alone</Lbl>
      <Lbl x={1100} y={700} size={60} color={C.red} w={560} start={l(4, 0.6)} end={l(5)}>never a square</Lbl>
      {/* box row */}
      <BoxRow x={150} y={420} s={120} gap={30} labels={[1, 2, 3, 4, 5, 6, 7, 8]} start={l(5)} step={3} crosses={{ 5: l(5, 0.5), 6: l(5, 0.6), 7: l(5, 0.7) }} />
      <Lbl x={1360} y={440} size={96} color={C.muted} w={160} start={l(5, 0.75)}>…</Lbl>
      <Chip x={960} y={640} center color={C.green} solid size={56} start={l(5, 0.8)}>boxes 1 to 5 are left</Chip>
    </>
  );
};

// ============================================================ sol1-check
const ROWS = [
  { y: 1, f: 1, t: 2025, ok: true },
  { y: 2, f: 2, t: 2026, ok: false },
  { y: 3, f: 6, t: 2030, ok: false },
  { y: 4, f: 24, t: 2048, ok: false },
  { y: 5, f: 120, t: 2144, ok: false },
];
const NX = (n: number) => 200 + (n - 2015) * 7.5; // number line: 7.5 px per unit
const AXY = 650;
export const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const ry = (i: number) => 190 + i * 68;
  const sq = (n: 45 | 46 | 47, label: string, start: number) => {
    const v = { 45: 2025, 46: 2116, 47: 2209 }[n];
    return (
    <>
      <div style={{ position: 'absolute', left: NX(v) - 3, top: 600, width: 6, height: 100, background: PUR, opacity: ease(f, start, 10) }} />
      <Lbl x={NX(v)} y={535} size={50} color={PUR} w={420} align="center" start={start}>{label}</Lbl>
    </>
    );
  };
  const dot = (t: number, start: number, lvl: number, col: string) => (
    <>
      <div style={{ position: 'absolute', left: NX(t) - 12, top: AXY - 12, width: 24, height: 24, borderRadius: '50%', background: col, border: '3px solid #fff', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 12)) * -50}px)` }} />
      <Lbl x={NX(t)} y={lvl ? 765 : 700} size={48} color={col === C.green ? C.green : C.amber} w={140} align="center" start={start + 6}>{t}</Lbl>
    </>
  );
  return (
    <>
      <Lbl x={140} y={115} size={44} color={C.muted} w={120} start={0}>y</Lbl>
      <Lbl x={270} y={115} size={44} color={C.muted} w={200} start={0}>y!</Lbl>
      <Lbl x={500} y={115} size={44} color={C.muted} w={340} start={0}>y! + 2024</Lbl>
      {ROWS.map((r, i) => (
        <div key={i}>
          <Lbl x={140} y={ry(i)} size={52} w={100} start={l(0, 0.1 + 0.12 * i)}>{r.y}</Lbl>
          <Lbl x={270} y={ry(i)} size={52} w={200} start={l(0, 0.1 + 0.12 * i)}>{r.f}</Lbl>
          <Lbl x={500} y={ry(i)} size={52} w={300} start={l(1, 0.1 + 0.12 * i)}>{r.t}</Lbl>
          <Mk x={800} y={ry(i) + 2} ok={r.ok} size={52} start={i === 0 ? l(3, 0.05) : i < 4 ? l(3, 0.35 + 0.15 * i) : l(4, 0.6)} />
        </div>
      ))}
      {/* number line */}
      <div style={{ position: 'absolute', left: 150, top: AXY - 3, width: 1650, height: 6, background: C.muted, borderRadius: 3, opacity: ease(f, l(2, 0.05), 10) }} />
      {sq(45, '45² = 2025', l(2, 0.35))}
      {sq(46, '46² = 2116', l(2, 0.65))}
      {sq(47, '47² = 2209', l(4, 0.25))}
      <div style={{ position: 'absolute', left: NX(2025) - 12, top: AXY - 12, width: 24, height: 24, borderRadius: '50%', background: C.green, border: '3px solid #fff', opacity: ease(f, l(3, 0.1), 8) }} />
      {dot(2026, l(3, 0.4), 0, C.amber)}
      {dot(2030, l(3, 0.55), 1, C.amber)}
      {dot(2048, l(3, 0.7), 0, C.amber)}
      {dot(2144, l(4, 0.55), 0, C.amber)}
      <Chs x={1000} y={110} size={46} start={0} green={[1, l(5, 0.8)]} />
      <TexAt x={1230} y={290} size={72} start={l(5, 0.1)} tex={'(x,y)=(45,1)'} />
      <Answer x={1680} y={360} value="B" start={l(5, 0.9)} chime={CHIME} />
    </>
  );
};
