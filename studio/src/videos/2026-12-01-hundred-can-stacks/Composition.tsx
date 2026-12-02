import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-hundred-can-stacks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MUT = C.muted;
const CAN = '#cfd8e3';
const RIM = '#8d9ab3';

// ---------- small helpers ----------
const At: React.FC<{ x: number; y: number; s: number; center?: boolean; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, s, center, w, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, ...style }}>
      <div style={fadeUp(f, s)}>{children}</div>
    </div>
  );
};
const Lab: React.FC<{ x: number; y: number; s: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, s, size = 48, color = C.ink, center, weight = 800, children }) => (
  <At x={x} y={y} s={s} center={center}>
    <span style={{ fontSize: size, fontWeight: weight, color }}>{children}</span>
  </At>
);
const TexAt: React.FC<{ x: number; y: number; s: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, s, tex, size = 60, color = C.ink, center }) => (
  <At x={x} y={y} s={s} center={center}>
    <Tex tex={tex} size={size} color={color} />
  </At>
);
const Win: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ opacity: 1 - ease(f, to - 8, 8) }}>{children}</div>;
};
const Chip: React.FC<{ x: number; y: number; s: number; color?: string; soft?: boolean; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, s, color = GRN, soft, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `${center ? 'translateX(-50%) ' : ''}scale(${p})`, transformOrigin: 'left center', whiteSpace: 'nowrap', background: soft ? `${color}22` : color, color: soft ? color : '#fff', border: soft ? `3px solid ${color}` : undefined, borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};
/** A circle with a number in it, centred on (x, y). `strike` draws a red cross-out from that frame. */
const Dot: React.FC<{ x: number; y: number; d?: number; size?: number; text: React.ReactNode; s: number; color?: string; ring?: string; fillc?: string; strike?: number; dim?: number }> = ({ x, y, d = 96, size = 48, text, s, color = VIO, ring, fillc, strike, dim = 1 }) => {
  const f = useCurrentFrame();
  const p = pop(f, s);
  if (p <= 0) return null;
  const st = strike !== undefined ? ease(f, strike, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: fillc ?? `${color}1f`, border: `4px solid ${ring ?? color}`, color: ring ?? color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${p})`, opacity: dim }}>
      {text}
      {st > 0 && <div style={{ position: 'absolute', left: -6, top: d / 2 - 3, width: (d + 12) * st, height: 6, background: RED, borderRadius: 3, transform: 'rotate(-35deg)', transformOrigin: 'left center' }} />}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; color?: string }> = ({ x, y, w, h, s = 0, color }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `4px solid ${color}` : undefined, ...fadeUp(f, s, 10) }} />;
};
const lerp = (p: number, a: number, b: number) => a + (b - a) * p;

// ---------- can stacks ----------
/** Rows of cans. `align` centre = a stack, left = a staircase. `colorOf(row, col)` overrides the can fill. */
const Stack: React.FC<{ rows: number[]; cx: number; top: number; d: number; start: number; per?: number; align?: 'centre' | 'left'; colorOf?: (r: number, c: number) => string | undefined; rimOf?: (r: number, c: number) => string | undefined; dim?: number }> = ({ rows, cx, top, d, start, per = 8, align = 'centre', colorOf, rimOf, dim = 1 }) => {
  const f = useCurrentFrame();
  const widest = Math.max(...rows);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dim }} viewBox="0 0 1920 1080">
      {rows.map((n, r) => {
        const p = ease(f, start + r * per, 8);
        if (p <= 0) return null;
        const x0 = align === 'centre' ? cx - (n * d) / 2 : cx - (widest * d) / 2;
        return (
          <g key={r} opacity={p} transform={`translate(0 ${(1 - p) * -22})`}>
            {range(n).map((c) => (
              <circle key={c} cx={x0 + c * d + d / 2} cy={top + r * d + d / 2} r={d / 2 - 2} fill={colorOf?.(r, c) ?? CAN} stroke={rimOf?.(r, c) ?? RIM} strokeWidth={Math.max(2, d / 16)} />
            ))}
          </g>
        );
      })}
    </svg>
  );
};
const STACK = [9, 10, 11, 12, 13, 14, 15, 16];

// ---------- tally card ----------
type TallyVals = Record<number, [string, number] | undefined>;
const Tally: React.FC<{ x: number; y: number; k?: number; s?: number; vals: TallyVals }> = ({ x, y, k = 1, s = 0, vals }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420 * k, background: C.card, borderRadius: 24 * k, padding: `${14 * k}px ${30 * k}px`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s, 10) }}>
      <div style={{ fontSize: 34 * k, fontWeight: 800, color: MUT, marginBottom: 4 * k }}>sequences by length</div>
      {[4, 5, 8, 10].map((n) => {
        const v = vals[n];
        const shown = v && f >= v[1];
        const p = v ? pop(f, v[1]) : 0;
        return (
          <div key={n} style={{ display: 'flex', fontSize: 46 * k, fontWeight: 900, lineHeight: 1.25 }}>
            <span style={{ width: 210 * k, color: C.ink }}>n = {n}:</span>
            <span style={{ color: shown ? OK : MUT, display: 'inline-block', transform: shown ? `scale(${lerp(Math.min(p, 1), 0.6, 1)})` : undefined }}>{shown ? v![0] : '?'}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question text (shared) ----------
const QText: React.FC<{ size: number; s1: number; s2: number }> = ({ size, s1, s2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.35 }}>
      <span style={{ opacity: ease(f, s1, 10) }}>How many arithmetic sequences of three or more positive integers, </span>
      <span style={{ opacity: ease(f, s2, 10) }}>with a common difference that is a positive integer, have a sum of <Tex tex="100" size={size} />?</span>
    </div>
  );
};
const CHOICE_ITEMS = [18, 19, 20, 22, 27];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = scene.lines[0];
  const per = Math.max(5, Math.floor((l0.frames * 0.8) / 8));
  const have = STACK.reduce((a, n, r) => a + (f >= r * per + 4 ? n : 0), 0);
  const d = 46;
  const top = 250;
  return (
    <>
      <Stack rows={STACK} cx={820} top={top} d={d} start={0} per={per} />
      {STACK.slice(1).map((_, r) => (
        <Lab key={r} x={820 + (STACK[r + 1] * d) / 2 + 30} y={top + (r + 1) * d - 4} s={r * per + 10} size={48} color={VIO}>+1</Lab>
      ))}
      <At x={1330} y={300} s={0}>
        <div style={{ background: C.card, borderRadius: 24, padding: '12px 34px', fontSize: 62, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
          cans: <span style={{ color: have >= 100 ? OK : C.ink }}>{have}</span>
        </div>
      </At>
      <At x={960} y={690} s={at(scene, 1, 0.05)} center>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 64, fontWeight: 900 }}>how many stacks?</div>
      </At>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sl = ease(f, 0, 22);
  const d = lerp(sl, 46, 26);
  const cx = lerp(sl, 820, 360);
  const top = lerp(sl, 250, 330);
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stack rows={STACK} cx={cx} top={top} d={d} start={-100} />
      <Card x={640} y={130} w={1220} h={290} s={at(scene, 0, 0)} />
      <div style={{ position: 'absolute', left: 680, top: 150, width: 1140, ...fadeUp(f, at(scene, 0, 0), 10) }}>
        <QText size={50} s1={c(0, 0)} s2={c(0, 0)} />
      </div>
      <Choices x={640} y={470} start={(i) => [c(3, 0.05), c(3, 0.38), c(3, 0.7), c(4, 0.05), c(4, 0.55)][i]} items={CHOICE_ITEMS} />
    </>
  );
};

// ---------- asked ----------
const HL: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const notes: [string, number, string][] = [
    [T`n \ge 3`, c(0, 0.2), 'terms'],
    [T`\text{every term} \ge 1`, c(0, 0.65), 'positive integers'],
    [T`\text{step } d \ge 1`, c(1, 0.3), 'whole step'],
    [T`\text{sum} = 100`, c(1, 0.8), 'total'],
  ];
  return (
    <>
      <Card x={100} y={150} w={1720} h={250} />
      <div style={{ position: 'absolute', left: 150, top: 175, width: 1620, fontSize: 52, fontWeight: 700, lineHeight: 1.5 }}>
        A list of <HL on={c(0, 0.15)}>three or more</HL> <HL on={c(0, 0.6)}>positive integers</HL> that go up by a <HL on={c(1, 0.25)}>common difference that is a positive integer</HL>, with a <HL on={c(1, 0.75)}>sum of 100</HL>.
      </div>
      {notes.map(([tex, s], k) => (
        <At key={k} x={150 + (k % 2) * 860} y={560 + Math.floor(k / 2) * 120} s={s}>
          <div style={{ background: C.card, borderRadius: 22, padding: '8px 36px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', border: `3px solid ${k === 3 ? VIO : GRN}` }}>
            <Tex tex={tex} size={58} />
          </div>
        </At>
      ))}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={150} w={1240} h={420} />
    <div style={{ position: 'absolute', left: 100, top: 170, width: 1160 }}>
      <QText size={46} s1={0} s2={0} />
    </div>
    <Choices x={100} y={440} start={() => 0} items={CHOICE_ITEMS} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-pairs ----------
const PX = [630, 850, 1070, 1290];
const Pairs: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = c(3, 0);
  const arc = (a: number, b: number, y: number, lift: number, s: number, dir: number) => {
    const p = ease(f, s, 20);
    return (
      <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
        <path d={`M${PX[a]} ${y} Q${(PX[a] + PX[b]) / 2} ${y + dir * lift} ${PX[b]} ${y}`} fill="none" stroke={OK} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      </svg>
    );
  };
  return (
    <>
      {[7, 10, 13, 16].map((v, k) => <Dot key={k} x={PX[k]} y={290} d={110} size={56} text={v} s={c(0, 0.45 + k * 0.1)} />)}
      {arc(0, 3, 232, 150, c(1, 0.15), -1)}
      {arc(1, 2, 348, 90, c(1, 0.6), 1)}
      <Lab x={960} y={72} s={c(1, 0.4)} center size={60} color={OK} weight={900}>23</Lab>
      <Lab x={960} y={394} s={c(1, 0.85)} center size={60} color={OK} weight={900}>23</Lab>
      {[16, 13, 10, 7].map((v, k) => <Dot key={k} x={PX[k]} y={540} d={110} size={56} text={v} s={c(2, 0.15 + k * 0.1)} color={RIM} />)}
      {PX.map((x, k) => <Lab key={k} x={x} y={608} s={c(2, 0.6 + k * 0.07)} center size={52} color={OK} weight={900}>23</Lab>)}
      <Win from={0} to={L3}>
        <TexAt x={960} y={690} s={c(2, 0.8)} center size={60} tex={T`4 \times 23 = 92 = 2 \times (7+10+13+16)`} />
      </Win>
      <Win from={L3} to={INF}>
        <TexAt x={960} y={690} s={L3 + 4} center size={56} tex={T`n \times (\text{first}+\text{last}) = 2 \times \text{sum}`} />
        <TexAt x={960} y={765} s={c(3, 0.6)} center size={58} color={OK} tex={T`n \times (\text{first}+\text{last}) = 200`} />
      </Win>
    </>
  );
};

// ---------- sol1-lengths ----------
const Lengths: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const ok = [4, 5, 8, 10];
  return (
    <>
      <TexAt x={160} y={140} s={c(0, 0.2)} size={62} tex={T`1+2+\dots+n`} />
      <Lab x={760} y={150} s={c(0, 0.4)} size={44} color={MUT}>smallest sum: start 1, step 1</Lab>
      <TexAt x={160} y={250} s={c(1, 0.05)} size={58} color={OK} tex={T`1+2+\dots+13=91`} />
      <Lab x={1010} y={258} s={c(1, 0.25)} size={52} color={OK}>✓ under 100</Lab>
      <TexAt x={160} y={350} s={c(1, 0.5)} size={58} color={RED} tex={T`1+2+\dots+14=105`} />
      <Lab x={1010} y={358} s={c(1, 0.7)} size={52} color={RED}>✗ over 100</Lab>
      <TexAt x={160} y={460} s={c(2, 0.2)} size={62} tex={T`3 \le n \le 13`} />
      <TexAt x={860} y={460} s={c(2, 0.6)} size={62} tex={T`n \text{ divides } 200`} />
      <TexAt x={160} y={560} s={c(3, 0.0)} size={58} tex={T`200 = 2\cdot2\cdot2\cdot5\cdot5`} />
      {range(11).map((k) => {
        const n = k + 3;
        const good = ok.includes(n);
        const t = c(3, 0.45);
        const lit = f >= t + k * 2;
        return <Dot key={n} x={290 + k * 134} y={720} d={92} size={50} text={n} s={c(3, 0.3) + k} color={good && lit ? OK : MUT} dim={good || !lit ? 1 : 0.4} fillc={good && lit ? `${OK}33` : '#eef0f5'} />;
      })}
    </>
  );
};

// ---------- count5 ----------
const Count5: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', c(3, 0.55)] }} />
      <TexAt x={100} y={140} s={c(0, 0.1)} size={58} tex={T`5 \times (\text{first}+\text{last}) = 200`} />
      <TexAt x={100} y={235} s={c(0, 0.6)} size={58} color={VIO} tex={T`\text{first}+\text{last} = 40`} />
      {[18, 19, 20, 21, 22].map((v, k) => <Dot key={k} x={200 + k * 150} y={400} d={104} size={50} text={v} s={c(1, 0.2 + k * 0.06)} color={v === 20 ? OK : VIO} fillc={v === 20 ? `${OK}33` : undefined} />)}
      <Lab x={1000} y={370} s={c(1, 0.6)} size={48} color={MUT}>step 1</Lab>
      <Lab x={660} y={246} s={c(1, 0.05)} size={44} color={OK}>middle: 20</Lab>
      {[2, 11, 20, 29, 38].map((v, k) => <Dot key={k} x={200 + k * 150} y={540} d={104} size={50} text={v} s={c(2, 0.15 + k * 0.07)} color={v === 20 ? OK : VIO} fillc={v === 20 ? `${OK}33` : undefined} />)}
      <Lab x={1000} y={510} s={c(2, 0.4)} size={48} color={MUT}>step 9</Lab>
      {[0, 10, 20, 30, 40].map((v, k) => <Dot key={k} x={200 + k * 150} y={680} d={104} size={50} text={v} s={c(2, 0.62 + k * 0.04)} color={v === 0 ? RED : MUT} dim={v === 0 ? 1 : 0.55} strike={v === 0 ? c(2, 0.8) : undefined} />)}
      <Lab x={1000} y={650} s={c(2, 0.62)} size={48} color={RED}>step 10: starts at 0 ✗</Lab>
      <At x={960} y={235} s={c(3, 0.15)}>
        <div style={{ background: OK, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 46, fontWeight: 900 }}>steps 1 to 9: 9</div>
      </At>
    </>
  );
};

// ---------- count4 ----------
const Count4: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const L2 = c(2, 0);
  const nx = (v: number) => 850 + (v - 25) * 130;
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', c(3, 0.55)] }} />
      <TexAt x={100} y={140} s={c(0, 0.1)} size={58} tex={T`\text{first}+\text{last} = 50`} />
      <TexAt x={100} y={235} s={c(0, 0.55)} size={58} color={VIO} tex={T`\text{middle pair} = 50`} />
      <Win from={c(1, 0)} to={L2}>
        <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} viewBox="0 0 1920 1080">
          <line x1={nx(22.3)} y1={520} x2={nx(27.7)} y2={520} stroke={RIM} strokeWidth={6} strokeLinecap="round" />
          {[22, 23, 24, 25, 26, 27, 28].map((v) => <line key={v} x1={nx(v)} y1={508} x2={nx(v)} y2={532} stroke={RIM} strokeWidth={5} />)}
        </svg>
        {[22, 23, 24, 25, 26, 27, 28].map((v) => <Lab key={v} x={nx(v)} y={545} s={c(1, 0.05)} center size={v === 25 ? 56 : 44} color={v === 25 ? OK : MUT} weight={v === 25 ? 900 : 700}>{v}</Lab>)}
        <Dot x={nx(24)} y={440} d={92} size={48} text={24} s={c(1, 0.4)} />
        <Dot x={nx(26)} y={440} d={92} size={48} text={26} s={c(1, 0.4)} />
        <Lab x={nx(23.2)} y={340} s={c(1, 0.5)} center size={48} color={VIO}>½ step</Lab>
        <Lab x={nx(26.8)} y={340} s={c(1, 0.5)} center size={48} color={VIO}>½ step</Lab>
        <Lab x={960} y={640} s={c(1, 0.7)} center size={52} color={OK}>whole numbers → the step is even</Lab>
      </Win>
      <Win from={L2} to={INF}>
        {[1, 17, 33, 49].map((v, k) => <Dot key={k} x={300 + k * 180} y={470} d={110} size={54} text={v} s={c(2, 0.3 + k * 0.1)} />)}
        <Lab x={1060} y={440} s={c(2, 0.5)} size={48} color={MUT}>step 16</Lab>
        <TexAt x={300} y={555} s={c(2, 0.8)} size={52} color={RED} tex={T`\text{step } 18:\; 2\cdot\text{first} = 50 - 54 < 0 \;\times`} />
      </Win>
      <TexAt x={100} y={640} s={c(3, 0.1)} size={62} color={OK} tex={T`d = 2, 4, \dots, 16`} />
      <TexAt x={760} y={640} s={c(3, 0.6)} size={62} color={OK} tex={T`\to\; 8`} />
    </>
  );
};

// ---------- count8 ----------
const Count8: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', -1], 8: ['2', c(3, 0.8)] }} />
      <TexAt x={100} y={130} s={c(0, 0.1)} size={58} tex={T`\text{first}+\text{last} = 25`} />
      <TexAt x={100} y={220} s={c(1, 0.1)} size={58} tex={T`2\cdot\text{first} + 7\cdot d = 25`} />
      <TexAt x={100} y={310} s={c(1, 0.65)} size={52} color={VIO} tex={T`25 \text{ is odd} \to d \text{ is odd}`} />
      {[9, 10, 11, 12, 13, 14, 15, 16].map((v, k) => <Dot key={k} x={190 + k * 108} y={470} d={92} size={46} text={v} s={c(2, 0.1 + k * 0.04)} />)}
      <Lab x={1090} y={440} s={c(2, 0.15)} size={48} color={MUT}>step 1</Lab>
      {[2, 5, 8, 11, 14, 17, 20, 23].map((v, k) => <Dot key={k} x={190 + k * 108} y={590} d={92} size={46} text={v} s={c(2, 0.5 + k * 0.04)} />)}
      <Lab x={1090} y={560} s={c(2, 0.55)} size={48} color={MUT}>step 3</Lab>
      <TexAt x={100} y={680} s={c(3, 0.2)} size={56} color={RED} tex={T`\text{step } 5:\; 2\cdot\text{first} = 25 - 35 = -10 \;\times`} />
    </>
  );
};

// ---------- count10 ----------
const Count10: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Tally x={1380} y={130} k={1.1} vals={{ 5: ['9', -1], 4: ['8', -1], 8: ['2', -1], 10: ['1', c(1, 0.75)] }} />
      <TexAt x={100} y={130} s={c(0, 0.1)} size={58} tex={T`\text{first}+\text{last} = 20`} />
      <TexAt x={100} y={220} s={c(0, 0.45)} size={58} tex={T`2\cdot\text{first} + 9\cdot d = 20`} />
      <TexAt x={100} y={310} s={c(0, 0.8)} size={52} color={VIO} tex={T`20 \text{ is even} \to d \text{ is even}`} />
      {[1, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((v, k) => <Dot key={k} x={170 + k * 112} y={500} d={92} size={46} text={v} s={c(1, 0.05 + k * 0.04)} />)}
      <Lab x={1310} y={470} s={c(1, 0.2)} size={44} color={MUT}>step 2</Lab>
      <TexAt x={100} y={620} s={c(1, 0.5)} size={56} color={RED} tex={T`\text{step } 4:\; 2\cdot\text{first} = 20 - 36 < 0 \;\times`} />
    </>
  );
};

// ---------- sol1-total ----------
const Total: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Tally x={140} y={170} k={1.3} vals={{ 4: ['8', c(0, 0.2)], 5: ['9', c(0, 0.4)], 8: ['2', c(0, 0.6)], 10: ['1', c(0, 0.8)] }} />
      <TexAt x={900} y={250} s={c(0, 0.25)} size={84} tex={T`8 + 9 + 2 + 1`} />
      <TexAt x={900} y={380} s={c(1, 0.3)} size={110} color={OK} tex={T`= 20`} />
      <Answer x={1400} y={650} value="20" start={c(1, 0.93)} chime={CHIME} />
      <Chip x={1400} y={770} s={c(1, 0.93)} color={VIO} size={56} center>Choice C</Chip>
    </>
  );
};

// ---------- sol2-blocks ----------
const BLK = [22, 24, 26, 28];
const Blocks: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const colorize = f >= c(1, 0.1);
  const d = 52;
  const colorOf = (r: number, col: number) => {
    if (!colorize) return undefined;
    if (col < 22) return '#b5ecd5';
    return Math.floor((col - 22) / 2) % 2 === 0 ? '#b9acff' : '#d9d1ff';
  };
  const rimOf = (r: number, col: number) => (colorize ? (col < 22 ? GRN : VIO) : undefined);
  return (
    <>
      <Stack rows={BLK} cx={800} top={230} d={d} start={c(0, 0.15)} per={14} align="left" colorOf={colorOf} rimOf={rimOf} />
      <Lab x={644} y={152} s={c(1, 0.15)} center size={46} color={GRN}>top row: 22 cans</Lab>
      <Lab x={1372} y={152} s={c(1, 0.45)} center size={46} color={VIO}>steps: 2 cans each</Lab>
      {[0, 1, 2, 3].map((r) => (
        <Lab key={r} x={1545} y={232 + r * d} s={c(2, 0.3 + r * 0.12)} size={48} color={VIO}>{r} {r === 1 ? 'step' : 'steps'}</Lab>
      ))}
      <Lab x={400} y={470} s={c(2, 0.05)} size={46} color={GRN}>4 top rows</Lab>
      <Lab x={1190} y={470} s={c(2, 0.82)} size={46} color={VIO}>0+1+2+3 = 6 steps</Lab>
      <TexAt x={960} y={575} s={c(3, 0.15)} center size={66} tex={T`4\cdot\text{top} + 6\cdot\text{step} = 100`} />
      <TexAt x={960} y={690} s={c(3, 0.6)} center size={62} color={OK} tex={T`4\cdot22 + 6\cdot2 = 88 + 12 = 100`} />
    </>
  );
};

// ---------- sol2-table ----------
const TRI = (n: number) => (n * (n - 1)) / 2;
const REASON: Record<number, string> = { 3: '÷3', 6: '÷3', 7: '÷7', 9: '÷9', 11: '÷11', 12: '÷6', 13: '÷13' };
const GOOD = [4, 5, 8, 10];
const Table: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L3 = c(3, 0);
  const L4 = c(4, 0);
  const verdictAt = (n: number) => {
    if (n === 6) return c(0, 0.45);
    if (n === 7) return c(1, 0.45);
    if (GOOD.includes(n)) return c(2, 0.65);
    return c(2, 0.15 + ([3, 9, 11, 12, 13].indexOf(n)) * 0.03);
  };
  const dim = ease(f, L3 + 4, 10) * 0.93 * (1 - ease(f, L4 + 4, 10) * 0.0);
  const hot = (n: number) => (n === 6 && f >= c(0, 0.1) && f < c(1, 0)) || (n === 7 && f >= c(1, 0.1) && f < c(2, 0));
  const rowEl = (n: number, col: number, idx: number) => {
    const x = col === 0 ? 60 : 990;
    const y = 140 + idx * 104;
    const v = verdictAt(n);
    const good = GOOD.includes(n);
    const shown = f >= v;
    const glow = good && f >= v;
    return (
      <div key={n} style={{ position: 'absolute', left: x, top: y, width: 870, height: 90, borderRadius: 20, background: glow ? `${OK}22` : hot(n) ? `${C.amber}33` : C.card, border: `3px solid ${glow ? OK : hot(n) ? C.amber : C.line}`, display: 'flex', alignItems: 'center', padding: '0 24px', whiteSpace: 'nowrap', ...fadeUp(f, 4 + idx * 2, 10) }}>
        <span style={{ width: 190, fontSize: 48, fontWeight: 900 }}>n = {n}</span>
        <Tex tex={T`${n}\cdot\text{top}+${TRI(n)}\cdot\text{step}`} size={46} />
        <span style={{ marginLeft: 'auto', fontSize: 44, fontWeight: 900, color: good ? OK : RED, opacity: shown ? 1 : 0 }}>
          {good ? '✓' : `✗ ${REASON[n]}`}
        </span>
      </div>
    );
  };
  return (
    <>
      <div style={{ opacity: 1 - dim }}>
        {range(6).map((i) => rowEl(i + 3, 0, i))}
        {range(5).map((i) => rowEl(i + 9, 1, i))}
      </div>
      <Win from={L3} to={L4 + 8}>
        <Card x={260} y={170} w={1400} h={520} s={L3 + 4} color={OK} />
        <TexAt x={960} y={220} s={c(3, 0.15)} center size={60} tex={T`5\,\text{top} + 10\,\text{step} = 100`} />
        <TexAt x={960} y={340} s={c(3, 0.45)} center size={60} tex={T`\text{top} + 2\,\text{step} = 20`} />
        <TexAt x={960} y={470} s={c(3, 0.75)} center size={72} color={OK} tex={T`\text{step} = 1, 2, \dots, 9 \;\to\; 9`} />
      </Win>
      <Win from={L4} to={INF}>
        <Card x={260} y={170} w={1400} h={470} s={L4 + 4} color={VIO} />
        <Lab x={960} y={200} s={c(4, 0.1)} center size={50} color={VIO} weight={900}>Pairing: finds first + last fast</Lab>
        <TexAt x={960} y={290} s={c(4, 0.2)} center size={56} tex={T`n\times(\text{first}+\text{last}) = 2\times\text{sum}`} />
        <Lab x={960} y={420} s={c(4, 0.45)} center size={50} color={GRN} weight={900}>Blocks: spot bad lengths by factors</Lab>
        <TexAt x={960} y={510} s={c(4, 0.55)} center size={56} tex={T`n\,\text{top} + T\,\text{step} = 100`} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const MiniTally: React.FC<{ s: number; grey: number | null }> = ({ s, grey }) => (
  <>
    {[[4, 8], [5, 9], [8, 2], [10, 1]].map(([n, v], k) => (
      <At key={n} x={170 + k * 410} y={440} s={s + k * 3}>
        <div style={{ width: 360, background: C.card, borderRadius: 22, padding: '10px 30px', border: `3px solid ${grey === n ? RED : C.line}`, fontSize: 52, fontWeight: 900, opacity: grey === n ? 0.5 : 1, textDecoration: grey === n ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 6 }}>
          n = {n}: <span style={{ color: grey === n ? RED : OK }}>{v}</span>
        </div>
      </At>
    ))}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const L = [c(0, 0), c(2, 0), c(3, 0), c(4, 0)];
  const head = (letter: string, v: number, s: number) => (
    <Chip x={100} y={140} s={s} color={RED} size={60}>{`Choice ${letter}: ${v}`}</Chip>
  );
  return (
    <>
      <Win from={0} to={L[0 + 1]}>
        {head('E', 27, 4)}
        <TexAt x={100} y={270} s={c(0, 0.35)} size={76} color={RED} tex={T`20 + 7 = 27`} />
        <Chip x={760} y={282} s={c(0, 0.55)} color={VIO} soft size={52}>step = 0 allowed</Chip>
        {[20, 20, 20, 20, 20].map((v, k) => <Dot key={k} x={160 + k * 140} y={510} d={100} size={50} text={v} s={c(1, 0.1 + k * 0.08)} color={MUT} />)}
        <Lab x={880} y={480} s={c(1, 0.55)} size={44} color={MUT}>+ 6 more flat lists</Lab>
        <Lab x={100} y={640} s={c(1, 0.8)} size={52} color={RED}>✗ the step must be at least 1</Lab>
      </Win>
      <Win from={L[1]} to={L[2]}>
        {head('A', 18, L[1] + 2)}
        <TexAt x={100} y={270} s={c(2, 0.2)} size={76} color={RED} tex={T`20 - 2 = 18`} />
        <MiniTally s={c(2, 0.3)} grey={f >= c(2, 0.55) ? 8 : null} />
        <Lab x={100} y={600} s={c(2, 0.6)} size={48} color={RED}>forgot the two 8-term lists</Lab>
      </Win>
      <Win from={L[2]} to={L[3]}>
        {head('B', 19, L[2] + 2)}
        <TexAt x={100} y={270} s={c(3, 0.2)} size={76} color={RED} tex={T`20 - 1 = 19`} />
        <MiniTally s={c(3, 0.3)} grey={f >= c(3, 0.55) ? 10 : null} />
        {[1, 3, 5, 7, 9, 11, 13, 15, 17, 19].map((v, k) => <Dot key={k} x={170 + k * 112} y={680} d={84} size={42} text={v} s={c(3, 0.6 + k * 0.02)} color={MUT} />)}
      </Win>
      <Win from={L[3]} to={INF}>
        {head('D', 22, L[3] + 2)}
        <TexAt x={100} y={270} s={c(4, 0.2)} size={72} color={RED} tex={T`8 + 11 + 2 + 1 = 22`} />
        <TexAt x={100} y={370} s={c(4, 0.5)} size={52} color={VIO} tex={T`\text{n = 5: steps } 0 \text{ to } 10 = 11`} />
        {[20, 20, 20, 20, 20].map((v, k) => <Dot key={k} x={160 + k * 140} y={530} d={96} size={46} text={v} s={c(5, 0.1 + k * 0.05)} color={MUT} strike={c(5, 0.55)} />)}
        <Lab x={880} y={500} s={c(5, 0.1)} size={44} color={RED}>step 0: flat ✗</Lab>
        {[0, 10, 20, 30, 40].map((v, k) => <Dot key={k} x={160 + k * 140} y={680} d={96} size={46} text={v} s={c(5, 0.35 + k * 0.05)} color={MUT} strike={c(5, 0.8)} />)}
        <Lab x={880} y={650} s={c(5, 0.35)} size={44} color={RED}>step 10: starts at 0 ✗</Lab>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ s?: number }> = ({ s = 0 }) => (
  <>
    <Chip x={100} y={150} s={s} color={GRN} size={58}>Your turn!</Chip>
    <Card x={100} y={270} w={1240} h={330} s={s + 4} />
    <At x={150} y={300} s={s + 6} w={1140}>
      <div style={{ whiteSpace: 'normal', fontSize: 56, fontWeight: 700, lineHeight: 1.4 }}>
        Same rules, but now the sum is <span style={{ color: VIO, fontWeight: 900 }}><Tex tex="50" size={64} /></span>. How many sequences?
      </div>
    </At>
  </>
);
const Variant: SceneComponent = () => <VCard />;
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard s={-30} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  const L2 = c(2, 0), L3 = c(3, 0), L4 = c(4, 0);
  return (
    <>
      <TexAt x={100} y={130} s={c(0, 0.2)} size={58} tex={T`n\times(\text{first}+\text{last}) = 100`} />
      <TexAt x={100} y={215} s={c(1, 0.05)} size={52} color={RED} tex={T`1+2+\dots+10 = 55 \;\times`} />
      <TexAt x={960} y={215} s={c(1, 0.3)} size={52} tex={T`n \le 9`} />
      {range(7).map((k) => {
        const n = k + 3;
        const g = n === 4 || n === 5;
        return <Dot key={n} x={250 + k * 140} y={365} d={92} size={50} text={n} s={c(1, 0.4) + k * 2} color={g && ease(0, 0, 1) === 0 ? OK : OK} dim={1} fillc={g ? `${OK}33` : '#eef0f5'} ring={g ? OK : MUT} />;
      })}
      <Win from={L2} to={L3}>
        <Lab x={100} y={450} s={c(2, 0.1)} size={48} color={VIO}>5 terms</Lab>
        <TexAt x={100} y={520} s={c(2, 0.2)} size={54} tex={T`\text{middle} = 10,\; d = 1, 2, 3, 4`} />
        <TexAt x={100} y={600} s={c(2, 0.55)} size={54} tex={T`\text{first terms: } 8, 6, 4, 2`} />
      </Win>
      <Win from={L3} to={INF}>
        <Lab x={100} y={450} s={c(3, 0.05)} size={48} color={VIO}>4 terms</Lab>
        <TexAt x={100} y={520} s={c(3, 0.15)} size={54} tex={T`\text{middle pair} = 25,\; d = 1, 3, 5, 7`} />
        <TexAt x={100} y={600} s={c(3, 0.5)} size={54} tex={T`\text{first terms: } 11, 8, 5, 2`} />
        {[2, 9, 16, 23].map((v, k) => <Dot key={k} x={1360 + k * 115} y={590} d={92} size={46} text={v} s={c(3, 0.75) + k * 3} />)}
        <Lab x={1360} y={500} s={c(3, 0.75)} size={48} color={MUT}>d = 7</Lab>
      </Win>
      <Chip x={100} y={715} s={c(2, 0.85)} color={VIO} soft size={46}>5 terms: 4</Chip>
      <Chip x={560} y={715} s={c(3, 0.9)} color={VIO} soft size={46}>4 terms: 4</Chip>
      <Chip x={1040} y={705} s={L4 + 6} color={OK} size={60}>4 + 4 = 8</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Card x={200} y={170} w={1520} h={470} s={0} color={VIO} />
      <Lab x={960} y={210} s={c(0, 0.15)} center size={56} color={VIO} weight={900}>Pair the ends</Lab>
      <TexAt x={960} y={320} s={c(0, 0.45)} center size={72} tex={T`n\times(\text{first}+\text{last}) = 2\times\text{sum}`} />
      <Lab x={960} y={480} s={c(1, 0.1)} center size={56} color={GRN} weight={900}>find the lengths that fit</Lab>
      <Lab x={960} y={565} s={c(1, 0.55)} center size={56} color={GRN} weight={900}>then count the steps for each</Lab>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-lengths': Lengths,
  count5: Count5,
  count4: Count4,
  count8: Count8,
  count10: Count10,
  'sol1-total': Total,
  'sol2-blocks': Blocks,
  'sol2-table': Table,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 8-row can stack with a red "?". No count, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count', 'Every', <span key="s" style={{ color: RED }}>Stack</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg style={{ position: 'absolute', left: 0, top: 120 }} width={660} height={420} viewBox="0 0 660 420">
        {STACK.map((n, r) => range(n).map((col) => <circle key={`${r}-${col}`} cx={330 - (n * 40) / 2 + col * 40 + 20} cy={r * 40 + 20 + 40} r={18} fill={CAN} stroke={RIM} strokeWidth={3} />))}
      </svg>
      <div style={{ position: 'absolute', left: 230, top: -20, fontSize: 200, fontWeight: 900, color: RED, lineHeight: 1 }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void INF;
