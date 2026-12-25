import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ana-or-ben-team';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANA = '#0cc281';
const BEN = C.violet;
const GREY = '#9aa3b5';
const OK = C.green;
const RED = C.red;
const PCOL = (k: number) => (k === 0 ? ANA : k === 1 ? BEN : GREY);

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 44) => <Tex tex={s} size={size} />;

// ---------- pieces ----------
/** A friend: dim outline when OUT, filled and lifted when IN (`on` 0..1). `xo` draws a red cross over it. */
const Tile: React.FC<{ cx: number; cy: number; r?: number; k: number; on?: number; name?: string; o?: number; xo?: number }> = ({ cx, cy, r = 62, k, on = 0, name, o = 1, xo = 0 }) => {
  if (o <= 0) return null;
  const col = PCOL(k);
  const y = cy - 36 * on;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={r} fill={C.card} stroke={col} strokeWidth={6} strokeDasharray="10 8" opacity={0.5} />
      <circle cx={cx} cy={y} r={r} fill={col} opacity={on} />
      {name && <text x={cx} y={y} fill={on > 0.5 ? '#fff' : col} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{name}</text>}
      {xo > 0 && (
        <g opacity={xo}>
          <circle cx={cx + r * 0.85} cy={y - r * 0.85} r={28} fill={RED} />
          <g stroke="#fff" strokeWidth={8} strokeLinecap="round">
            <line x1={cx + r * 0.85 - 11} y1={y - r * 0.85 - 11} x2={cx + r * 0.85 + 11} y2={y - r * 0.85 + 11} />
            <line x1={cx + r * 0.85 + 11} y1={y - r * 0.85 - 11} x2={cx + r * 0.85 - 11} y2={y - r * 0.85 + 11} />
          </g>
        </g>
      )}
    </g>
  );
};

const rowX = (i: number, n: number, pitch = 200) => 960 + (i - (n - 1) / 2) * pitch;

const TileRow: React.FC<{ n?: number; cy: number; r?: number; pitch?: number; names?: string[]; on?: (i: number) => number; o?: (i: number) => number; xo?: (i: number) => number }> = ({ n = 8, cy, r = 62, pitch = 200, names = ['Ana', 'Ben'], on = () => 0, o = () => 1, xo = () => 0 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <Tile key={i} cx={rowX(i, n, pitch)} cy={cy} r={r} k={i < 2 ? i : 2} on={on(i)} name={names[i]} o={o(i)} xo={xo(i)} />
    ))}
  </>
);

/** A small team card (kinds: 0 Ana, 1 Ben, 2 grey) with a tick / cross below it. Drops and fades at `out`. */
const Mini: React.FC<{ x: number; y: number; m: number[]; lab?: string[]; mark?: 'V' | 'X'; ms?: number; start: number; out?: number; border?: string }> = ({ x, y, m, lab = ['A', 'B'], mark, ms = 0, start, out, border }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (out === undefined ? 1 : 1 - ease(f, out, 12));
  if (o <= 0) return null;
  const w = m.length * 120 + 40;
  const dy = out === undefined ? 0 : 110 * ease(f, out, 14);
  const mo = mark ? ease(f, ms, 8) : 0;
  return (
    <g transform={`translate(${x} ${y + dy})`} opacity={o}>
      <rect width={w} height={150} rx={30} fill={C.card} stroke={border ?? C.line} strokeWidth={border ? 7 : 4} />
      {m.map((k, i) => (
        <g key={i}>
          <circle cx={80 + i * 120} cy={75} r={46} fill={PCOL(k)} />
          {k < 2 && <text x={80 + i * 120} y={75} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central">{lab[k]}</text>}
        </g>
      ))}
      {mark === 'X' && (
        <g opacity={mo} stroke={RED} strokeWidth={12} strokeLinecap="round">
          <line x1={w / 2 - 28} y1={176} x2={w / 2 + 28} y2={232} />
          <line x1={w / 2 + 28} y1={176} x2={w / 2 - 28} y2={232} />
        </g>
      )}
      {mark === 'V' && <path d={`M ${w / 2 - 34} 206 L ${w / 2 - 8} 234 L ${w / 2 + 34} 176`} stroke={OK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={mo} />}
    </g>
  );
};

const Tick: React.FC<{ s?: number; color?: string }> = ({ s = 56, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 300, size = 80, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 300, y, w = 1320, start, out, border, children, size = 50 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

/** Big number that pops at `start` (and can swap to `to` at `swap`). */
const Num: React.FC<{ x: number; y: number; v: string; start: number; color?: string; size?: number; to?: string; swap?: number }> = ({ x, y, v, start, color = C.ink, size = 120, to, swap }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const sw = to !== undefined && swap !== undefined && f >= swap;
  return <div style={{ position: 'absolute', left: x - 200, top: y, width: 400, textAlign: 'center', fontSize: size, fontWeight: 900, color: sw ? OK : color, ...s }}>{sw ? to : v}</div>;
};

const Switch: React.FC<{ cx: number; cy: number; p: number; o?: number }> = ({ cx, cy, p, o = 1 }) => (
  <g opacity={o}>
    <rect x={cx - 55} y={cy - 27} width={110} height={54} rx={27} fill={GREY} opacity={0.4} />
    <rect x={cx - 55} y={cy - 27} width={110} height={54} rx={27} fill={ANA} opacity={p} />
    <circle cx={cx - 28 + 56 * p} cy={cy} r={21} fill="#fff" />
  </g>
);

const NumBox: React.FC<{ cx: number; cy: number; t: string; o: number }> = ({ cx, cy, t, o }) => (
  <g opacity={o}>
    <rect x={cx - 66} y={cy - 38} width={132} height={76} rx={22} fill={BEN} />
    <text x={cx} y={cy} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central">{t}</text>
  </g>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['128', '190', '191', '192', '247'];
const ChoiceRow: React.FC<{ y: number; start: number; x?: number; size?: number; pls?: number[] }> = ({ y, start, x = 380, size = 64, pls = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const p = pls[i] === undefined ? 0 : pulse(f, pls[i], pls[i] + 14);
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: p > 0.3 ? BEN : C.card, color: p > 0.3 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = 'A group of 8 friends includes Ana and Ben. A team of at least 2 friends is formed, and it must include Ana, Ben, or both.';

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = pulse(f, c(0, 0.12), c(0, 0.3)) + ease(f, c(0, 0.62), 10);
  const b = pulse(f, c(0, 0.34), c(0, 0.52)) + ease(f, c(0, 0.62), 10);
  const pl = pulse(f, c(0, 0.55), c(0, 0.85));
  return (
    <Stage>
      <TileRow cy={400} on={(i) => (i === 0 ? Math.min(1, a) : i === 1 ? Math.min(1, b) : 0)} />
      <g opacity={ease(f, c(0, 0.6), 10)}>
        <circle cx={960} cy={720} r={100 + 8 * pl} fill={BEN} />
        <text x={960} y={724} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle" dominantBaseline="central">?</text>
      </g>
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lit = (k: number) => ease(f, c(2, 0.55 + 0.1 * k), 10);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56}>
        A group of <Mark on={c(1, 0.4)}>8 friends</Mark> includes Ana and Ben. A team of <Mark on={c(2, 0.25)}>at least 2 friends</Mark> is formed, and it must include <Mark on={c(2, 0.55)}>Ana, Ben, or both</Mark>.
        {' '}<Mark on={c(3, 0.1)}>How many teams are possible?</Mark>
      </Card>
      <Stage>
        <TileRow cy={525} r={58} o={(i) => ease(f, c(1, 0.15 + 0.06 * i), 10)} on={(i) => (i === 0 ? lit(0) : i === 1 ? lit(1) : 0)} />
      </Stage>
      <Chip x={rowX(0, 8) - 60} y={615} start={c(2, 0.6)} color={ANA} size={46}>Ana</Chip>
      <Chip x={rowX(1, 8) - 50} y={615} start={c(2, 0.7)} color={BEN} size={46}>Ben</Chip>
      <Chip x={rowX(2, 8) - 60} y={615} start={c(2, 0.82)} color={C.ink} size={46}>both</Chip>
      <ChoiceRow x={380} y={725} start={c(3, 0.08)} size={62} pls={[c(3, 0.19), c(3, 0.36), c(3, 0.52), c(3, 0.67), c(3, 0.87)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const two = ease(f, c(0, 0.2), 10), all = ease(f, c(0, 0.62), 10);
  const row = (1 - ease(f, c(1, 0), 10));
  const sw = ease(f, c(2, 0.4), 22);
  return (
    <>
      <Stage>
        <TileRow cy={420} o={() => row} on={(i) => Math.max(i < 2 ? two : 0, all)} />
        {/* L2: five small teams */}
        <Mini x={150} y={300} m={[0, 2]} start={c(1, 0.1)} mark="V" ms={c(1, 0.2)} out={c(2, 0)} />
        <Mini x={510} y={300} m={[1, 2]} start={c(1, 0.2)} mark="V" ms={c(1, 0.4)} out={c(2, 0)} />
        <Mini x={870} y={300} m={[0, 1]} start={c(1, 0.3)} mark="V" ms={c(1, 0.6)} out={c(2, 0)} />
        <Mini x={1230} y={300} m={[2, 2]} start={c(1, 0.45)} mark="X" ms={c(1, 0.8)} out={c(2, 0)} />
        <Mini x={1590} y={300} m={[2, 2]} start={c(1, 0.5)} mark="X" ms={c(1, 0.85)} out={c(2, 0)} />
        {/* L3: swapping two friends */}
        <g opacity={ease(f, c(2, 0.05), 10)}>
          <Tile cx={720 + 480 * sw} cy={520} r={80} k={0} on={1} name="Ana" />
          <Tile cx={1200 - 480 * sw} cy={520} r={80} k={1} on={1} name="Ben" />
        </g>
      </Stage>
      <Chip x={740} y={680} start={c(2, 0.55)} color={OK} size={52}>same team <Tick s={44} color="#fff" /></Chip>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 100, textAlign: 'center', fontSize: 56, fontWeight: 800, ...fadeUp(f, 6) }}>How many teams are possible?</div>
      <ChoiceRow y={205} start={10} x={380} />
      <Countdown scene={scene} seconds={5} x={960} y={600} tick={TICK} />
    </>
  );
};

const SolAll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const NUMS = ['2', '4', '8', '16', '32', '64', '128', '256'];
  const CUE = [0, 0.08, 0.19, 0.27, 0.385, 0.5, 0.62, 0.77];
  const lit = (i: number) => ease(f, c(2, CUE[i]), 8) * (1 - ease(f, c(3, 0.05), 10));
  const tog = (i: number) => pulse(f, c(1, 0.2 + 0.08 * i), c(1, 0.28 + 0.08 * i));
  const on = (i: number) => Math.min(1, Math.max(lit(i), tog(i)));
  return (
    <>
      <Stage>
        <TileRow cy={300} o={() => ease(f, 4, 10)} on={on} />
        {Array.from({ length: 8 }, (_, i) => <Switch key={i} cx={rowX(i, 8)} cy={440} p={on(i)} o={ease(f, c(1, 0.05 + 0.04 * i), 8)} />)}
        {NUMS.map((t, i) => <NumBox key={i} cx={rowX(i, 8)} cy={560} t={t} o={ease(f, c(2, CUE[i]), 8)} />)}
      </Stage>
      <Chip x={620} y={670} start={c(3, 0.3)} color={BEN} size={50}>nobody in: the empty group</Chip>
    </>
  );
};

const SolNeither: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <TileRow cy={290} o={() => ease(f, 4, 10)} on={(i) => (i < 2 ? 0 : ease(f, c(0, 0.45), 10))} xo={(i) => (i < 2 ? ease(f, c(0, 0.2 + 0.12 * i), 8) : 0)} />
      </Stage>
      <Chip x={rowX(0, 8) - 70} y={430} start={c(0, 0.3)} color={RED} size={44}>locked OUT</Chip>
      <Eq y={510} start={c(1, 0.3)} tex={'2\\times2\\times2\\times2\\times2\\times2=64'} size={80} />
      <Eq y={650} start={c(2, 0.2)} tex={'256-64=192'} size={90} />
      <Chip x={1060} y={668} start={c(2, 0.6)} color={ANA} size={44}>Ana, Ben, or both</Chip>
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={120} start={c(0, 0.3)} size={54} border={BEN}>A team needs at least 2 friends</Card>
      <Stage>
        <Mini x={300} y={300} m={[0]} start={c(1, 0.1)} mark="X" ms={c(1, 0.35)} />
        <Mini x={520} y={300} m={[1]} start={c(1, 0.5)} mark="X" ms={c(1, 0.75)} />
        <Mini x={840} y={300} m={[1, 2]} start={c(2, 0.2)} mark="V" ms={c(2, 0.45)} />
      </Stage>
      <Chip x={560} y={600} start={c(2, 0.5)} color={OK} size={44}>Ben + a friend: big enough</Chip>
      <Eq x={1300} y={310} start={c(3, 0.45)} tex={'192-2'} size={100} />
      <Badge x={1500} y={720} value="190" start={c(4, 0.02)} />
      <Chime start={Math.max(0, c(4, 0.8))} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = [360, 960, 1560];
  const heads = ['both', 'Ana, no Ben', 'Ben, no Ana'];
  const pairs = [[1, 1], [1, 0], [0, 1]];
  return (
    <>
      {heads.map((h, j) => (
        <Chip key={j} x={X[j] - (j === 0 ? 70 : 130)} y={120} start={c(0, 0.15 + 0.22 * j)} color={j === 0 ? C.ink : j === 1 ? ANA : BEN} size={50}>{h}</Chip>
      ))}
      <Stage>
        {pairs.map((p, j) => (
          <g key={j} opacity={ease(f, c(0, 0.2 + 0.22 * j), 10)}>
            <Tile cx={X[j] - 80} cy={300} r={56} k={0} on={p[0]} name="Ana" />
            <Tile cx={X[j] + 80} cy={300} r={56} k={1} on={p[1]} name="Ben" />
          </g>
        ))}
        <Mini x={X[1] + 130} y={420} m={[0]} start={c(3, 0.15)} out={c(3, 0.55)} />
      </Stage>
      <Chip x={X[0] - 140} y={545} start={c(1, 0.45)} out={c(5, 0.2)} color={C.ink} size={36}>other 6: in or out</Chip>
      <Num x={X[0]} y={400} v="64" start={c(1, 0.7)} />
      <Num x={X[1]} y={400} v="64" start={c(2, 0.7)} to="63" swap={c(3, 0.6)} />
      <Num x={X[2]} y={400} v="63" start={c(4, 0.7)} color={OK} />
      <Eq x={380} y={580} start={c(5, 0.3)} tex={'64+63+63=190'} size={96} color={OK} />
      <Card x={300} y={730} w={1320} start={c(6, 0.35)} size={42} border={BEN}>few kinds, each quick to count</Card>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={760} start={c(0, 0.05)} out={c(1, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice D</b>: 192</Card>
      <Card x={120} y={130} w={760} start={c(1, 0.05)} out={c(2, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice C</b>: 191</Card>
      <Card x={120} y={130} w={760} start={c(2, 0.05)} out={c(5, 0)} border={RED} size={50}><b style={{ color: RED }}>Choice A</b>: 128</Card>
      <Card x={120} y={130} w={760} start={c(5, 0.05)} border={RED} size={50}><b style={{ color: RED }}>Choice E</b>: 247</Card>
      <Stage>
        {/* D: both lonely teams are still counted */}
        <Mini x={300} y={330} m={[0]} start={c(0, 0.35)} out={c(1, 0)} mark="X" ms={c(0, 0.6)} />
        <Mini x={520} y={330} m={[1]} start={c(0, 0.5)} out={c(1, 0)} mark="X" ms={c(0, 0.75)} />
        {/* C: only one removed */}
        <Mini x={300} y={330} m={[0]} start={c(1, 0.1)} out={c(2, 0)} border={GREY} />
        <Mini x={520} y={330} m={[1]} start={c(1, 0.3)} out={c(2, 0)} mark="X" ms={c(1, 0.55)} />
        {/* A: every group with Ana */}
        <TileRow cy={380} r={58} o={() => ease(f, c(2, 0.1), 10) * (1 - ease(f, c(4, 0), 10))} on={(i) => (i === 0 ? ease(f, c(2, 0.3), 10) : pulse(f, c(3, 0.08 + 0.1 * i), c(3, 0.16 + 0.1 * i)))} />
        <Mini x={300} y={330} m={[1, 2]} start={c(4, 0.15)} out={c(5, 0)} border={BEN} mark="X" ms={c(4, 0.35)} />
        <Mini x={760} y={330} m={[0]} start={c(4, 0.55)} out={c(5, 0)} mark="X" ms={c(4, 0.75)} />
        {/* E: a team with neither */}
        <Mini x={300} y={330} m={[2, 2]} start={c(5, 0.3)} out={c(6, 0)} border={RED} />
      </Stage>
      <Eq x={300} y={560} start={c(2, 0.5)} out={c(4, 0)} tex={'2^7=128'} size={90} />
      <Chip x={760} y={585} start={c(3, 0.3)} out={c(4, 0)} color={BEN} size={44}>7 others, in or out</Chip>
      <Chip x={300} y={600} start={c(4, 0.35)} out={c(5, 0)} color={RED} size={44}>missed</Chip>
      <Chip x={690} y={600} start={c(4, 0.75)} out={c(5, 0)} color={RED} size={44}>too small</Chip>
      <Chip x={620} y={370} start={c(5, 0.5)} out={c(6, 0)} color={RED} size={44}>no Ana, no Ben: counted anyway</Chip>
      <Eq x={380} y={540} start={c(6, 0.3)} tex={'256-1-8=247'} size={96} />
    </>
  );
};

const VTEXT = 'A group of 6 friends includes Gia and Raj. A team of at least 2 friends must include Gia, Raj, or both.';
const VN = ['Gia', 'Raj'];

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={56} border={BEN}>
        A group of <Mark on={c(0, 0.5)}>6 friends</Mark> includes Gia and Raj. A team of at least 2 friends must include <Mark on={c(1, 0.2)}>Gia, Raj, or both</Mark>. <Mark on={c(1, 0.75)}>How many teams are possible?</Mark>
      </Card>
      <Stage>
        <TileRow n={6} cy={560} names={VN} o={(i) => ease(f, c(0, 0.45 + 0.06 * i), 10)} on={(i) => (i < 2 ? ease(f, c(1, 0.25 + 0.1 * i), 10) : 0)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Card x={120} y={130} w={1680} start={4} size={46} border={BEN}>{VTEXT} How many teams are possible?</Card>
      <Countdown scene={scene} seconds={5} x={960} y={560} tick={TICK} />
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const gone = ease(f, c(1, 0.3), 12);
  return (
    <>
      <Stage>
        <TileRow n={6} cy={240} r={56} names={VN} on={(i) => (i < 2 ? 1 - gone : ease(f, c(0, 0.2 + 0.1 * i), 8))} xo={(i) => (i < 2 ? gone : 0)} />
        <Mini x={1000} y={500} m={[0]} lab={['G', 'R']} start={c(3, 0.15)} mark="X" ms={c(3, 0.4)} />
        <Mini x={1220} y={500} m={[1]} lab={['G', 'R']} start={c(3, 0.3)} mark="X" ms={c(3, 0.55)} />
      </Stage>
      <Eq x={300} y={370} start={c(0, 0.5)} tex={'2^6=64'} size={84} />
      <Eq x={900} y={370} start={c(1, 0.5)} tex={'2^4=16'} size={84} />
      <Eq x={300} y={520} start={c(2, 0.3)} tex={'64-16=48'} size={90} />
      <Eq x={300} y={670} start={c(3, 0.5)} tex={'48-2'} size={90} />
      <Badge x={1640} y={730} value="46" start={c(4, 0.02)} />
      <Chime start={Math.max(0, c(4, 0.7))} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <TileRow cy={620} on={(i) => (i < 2 ? ease(f, c(0, 0.2), 10) : 0)} o={() => ease(f, 6, 10)} />
        <Mini x={1140} y={290} m={[0]} start={c(1, 0.4)} mark="X" ms={c(1, 0.6)} />
        <Mini x={1360} y={290} m={[1]} start={c(1, 0.5)} mark="X" ms={c(1, 0.7)} />
      </Stage>
      <Eq x={200} y={190} start={c(0, 0.3)} tex={'\\text{all}-\\text{neither}'} size={90} color={ANA} />
      <Eq x={200} y={340} start={c(1, 0.2)} tex={'\\text{size}\\ge2'} size={84} color={BEN} />
      <SignOff start={at(scene, 2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-all': SolAll,
  'sol1-neither': SolNeither,
  'sol1-small': SolSmall,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Who Makes the Cut?", eight friends (Ana and Ben coloured) and a "?" badge. No numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Makes', <>the <span style={{ color: RED }}>Cut?</span></>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      {Array.from({ length: 8 }, (_, i) => {
        const cx = 90 + (i % 4) * 166, cy = 190 + Math.floor(i / 4) * 200;
        const k = i < 2 ? i : 2;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={74} fill={PCOL(k)} opacity={k === 2 ? 0.55 : 1} />
            {k < 2 && <text x={cx} y={cy} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" dominantBaseline="central">{k === 0 ? 'Ana' : 'Ben'}</text>}
          </g>
        );
      })}
      <circle cx={590} cy={540} r={80} fill={RED} />
      <text x={590} y={544} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={120} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
