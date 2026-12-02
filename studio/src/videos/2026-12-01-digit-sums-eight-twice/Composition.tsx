import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-01-digit-sums-eight-twice';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = '#0cc281';
const VIO = '#7b61ff';
const RED = '#ef4343';
const AMB = '#f59f0a';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const AMBS = 'rgba(245, 159, 10, 0.16)';
const CHOICES = ['11', '112', '124', '156', '1248'];
const M = '−';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- helpers ----------

const Show: React.FC<{ from: number; to?: number; dur?: number; up?: boolean; children: React.ReactNode }> = ({ from, to, dur = 10, up, children }) => {
  const f = useCurrentFrame();
  const pin = ease(f, from, dur);
  const p = pin * (to === undefined ? 1 : 1 - ease(f, to, dur));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: p, transform: up ? `translateY(${(1 - pin) * 20}px)` : undefined, pointerEvents: 'none' }}>
      {children}
    </div>
  );
};

const T: React.FC<{ x: number; y: number; tex: string; size?: number; center?: boolean }> = ({ x, y, tex, size = 64, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} />
  </div>
);

type K = 'n' | 'red' | 'grn' | 'dim' | 'amb';
type Cell = { v: string; k?: K; o?: number; s?: number; dashed?: boolean } | null;
const KC: Record<K, [string, string]> = {
  n: [VIO, C.violetSoft],
  red: [RED, SOFT],
  grn: [GREEN, C.primarySoft],
  dim: [C.muted, 'rgba(138, 145, 160, 0.14)'],
  amb: [AMB, AMBS],
};
const W = 130;
const H = 150;
const GAP = 16;
const OCX = 900;
const Y1 = 170;
const Y2 = 430;
const d = (s: string, k?: K): Cell[] => s.split('').map((v): Cell => ({ v, k }));
const q = (n: number): Cell[] => range(n).map(() => ({ v: '?', k: 'dim' as K }));
const xsOf = (n: number, cx = OCX, w = W, gap = GAP) => range(n).map((i) => cx - (n * w + (n - 1) * gap) / 2 + i * (w + gap));

const Box: React.FC<{ x: number; y: number; v: string; k?: K; w?: number; h?: number; o?: number; s?: number; dashed?: boolean; fs?: number }> = ({ x, y, v, k = 'n', w = W, h = H, o = 1, s = 1, dashed, fs }) => {
  const [col, soft] = KC[k];
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${col}`, background: dashed ? 'transparent' : soft, borderRadius: 22,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? Math.round(h * 0.58), fontWeight: 900, color: col, opacity: o, transform: s === 1 ? undefined : `scale(${s})`,
      }}
    >
      {v}
    </div>
  );
};

const Cells: React.FC<{ cells: Cell[]; y: number; cx?: number; w?: number; h?: number; gap?: number }> = ({ cells, y, cx = OCX, w = W, h = H, gap = GAP }) => {
  const xs = xsOf(cells.length, cx, w, gap);
  return (
    <>
      {cells.map((c, i) => (c ? <Box key={i} x={xs[i]} y={y} v={c.v} k={c.k ?? 'n'} w={w} h={h} o={c.o ?? 1} s={c.s ?? 1} dashed={c.dashed} /> : null))}
    </>
  );
};

const PlusArrow: React.FC<{ n: number; from: number; y1?: number; y2?: number; cx?: number }> = ({ n, from, y1 = Y1, y2 = Y2, cx = OCX }) => {
  const f = useCurrentFrame();
  const ax = xsOf(n, cx)[0] - 50;
  const o = ease(f, from, 10);
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <path d={`M ${ax} ${y1 + H + 16} V ${y2 - 36}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`${ax},${y2 - 12} ${ax - 20},${y2 - 44} ${ax + 20},${y2 - 44}`} fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: ax - 120, top: (y1 + H + y2) / 2 - 36, width: 90, textAlign: 'right', fontSize: 60, fontWeight: 900, color: VIO }}>+1</div>
    </div>
  );
};

const SumPill: React.FC<{ x?: number; y: number; text: string; from: number; to?: number; color?: string }> = ({ x = 1330, y, text, from, to, color = VIO }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
  </Show>
);
const P1 = Y1 + (H - 80) / 2;
const P2 = Y2 + (H - 80) / 2;

const Chip: React.FC<{ x: number; y: number; text: React.ReactNode; col: string; from: number; to?: number; fs?: number; w?: number }> = ({ x, y, text, col, from, to, fs = 64, w }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  const o = 1 - (to === undefined ? 0 : ease(f, to, 10));
  if (s <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', padding: '8px 30px', borderRadius: 30, border: `7px solid ${col}`, background: '#fff', color: col, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, transform: `scale(${s})`, opacity: o, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

const Under: React.FC<{ x: number; text: string; color: string; from: number; to?: number; y?: number }> = ({ x, text, color, from, to, y = Y2 + H + 14 }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: x - 90, top: y, width: 180, textAlign: 'center', fontSize: 62, fontWeight: 900, color }}>{text}</div>
  </Show>
);

const Carry: React.FC<{ x0: number; x1: number; from: number; to: number; dur?: number; y?: number }> = ({ x0, x1, from, to, dur = 22, y = Y2 }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, dur);
  const o = ease(f, from - 6, 6) * (1 - ease(f, to, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x0 + (x1 - x0) * p - 50, top: y - 92 - 34 * Math.sin(Math.PI * p), width: 100, height: 66, borderRadius: 33, background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, opacity: o, boxShadow: '0 6px 16px rgba(12,194,129,0.35)' }}>
      +1
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✕</div>
  );
};
const Tick: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 56 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✓</div>
  );
};

const QText: React.FC<{ hl1?: number; hl2?: number; hl3?: number }> = ({ hl1 = 99999, hl2 = 99999, hl3 = 99999 }) => (
  <>
    For how many positive integers <span style={{ whiteSpace: 'nowrap' }}><Tex tex="n < 10000" size={50} /></span> are both{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl1}><Tex tex="S(n)" size={50} /></Mark>
    </span>{' '}
    and{' '}
    <span style={{ whiteSpace: 'nowrap' }}>
      <Mark on={hl2}><Tex tex="S(n+1)" size={50} /></Mark>
    </span>{' '}
    <Mark on={hl3}>divisible by 8</Mark>?
  </>
);
const DEF = 'S(m) = \\text{sum of the digits of } m';
const ChoiceItems = CHOICES.map((c) => <span key={c} style={{ fontSize: 52 }}>{c}</span>);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wob = 1 + 0.05 * Math.sin(Math.PI * ease(f, at(scene, 1, 0.1), 14));
  const w = 100;
  const h = 120;
  return (
    <>
      <T x={560} y={120} tex="n" size={100} center />
      <T x={1400} y={120} tex="n + 1" size={100} center />
      <Cells cells={q(4)} y={270} cx={560} w={w} h={h} gap={12} />
      <Cells cells={q(4)} y={270} cx={1400} w={w} h={h} gap={12} />
      <Stage>
        <path d="M 800 330 H 1130" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points="1160,330 1124,308 1124,352" fill={VIO} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 244, width: 200, textAlign: 'center', fontSize: 52, fontWeight: 900, color: VIO }}>+1</div>
      <SumPill x={440} y={440} text="S = ?" from={at(scene, 0, 0.35)} />
      <SumPill x={1280} y={440} text="S = ?" from={at(scene, 0, 0.45)} />
      <Chip x={460} y={570} text="÷ 8 ?" col={VIO} from={at(scene, 0, 0.7)} fs={56} />
      <Chip x={1300} y={570} text="÷ 8 ?" col={VIO} from={at(scene, 0, 0.8)} fs={56} />
      <Show from={at(scene, 1, 0.05)} up>
        <div style={{ position: 'absolute', left: 960 - 330, top: 710, transform: `scale(${wob})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 50px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap' }}>Guess first!</div>
        <T x={960} y={820} tex="n < 10\,000" size={64} center />
      </Show>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={120} w={1700} size={54} weight={700}>
        <div style={fadeUp(f, 0, 8)}>
          <Tex tex={DEF} size={58} />
        </div>
      </Text>
      <Text x={110} y={260} w={1700} size={54} weight={700} style={fadeUp(f, 0, 8)}>
        <QText hl1={at(scene, 3, 0.45)} hl2={at(scene, 3, 0.7)} hl3={at(scene, 3, 0.85)} />
      </Text>
      <Choices x={300} y={640} start={(i) => 4 + 3 * i} items={ChoiceItems} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={110} w={1700} size={52} weight={700}>
        <QText hl1={at(scene, 0, 0.35)} hl2={at(scene, 1, 0.3)} hl3={at(scene, 0, 0.55)} />
      </Text>
      <Check x={300} y={380} start={at(scene, 0, 0.2)}>
        <Tex tex="S(n)" size={60} /> is a multiple of 8
      </Check>
      <Check x={300} y={500} start={at(scene, 1, 0.3)}>
        <Tex tex="S(n+1)" size={60} /> is a multiple of 8 too
      </Check>
      <div style={{ position: 'absolute', left: 300, top: 650, ...fadeUp(f, at(scene, 1, 0.7), 12) }}>
        <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>Goal: count the n below 10000</div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1340} size={52} weight={700} style={fadeUp(f, 4)}>
        <QText />
      </Text>
      <T x={90} y={470} tex={DEF} size={50} />
      <Choices x={90} y={640} start={() => 0} items={ChoiceItems} />
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const CarryScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const xs = xsOf(2);
  const tA = a(3, 0.02);
  const tB = a(4, 0);
  const ones = xs[1] + W / 2;
  const tens = xs[0] + W / 2;
  const l5 = a(5, 0.08);
  const eq = a(5, 0.45);
  // number line 0..16
  const nx = (v: number) => 380 + v * 75;
  const ny = 470;
  return (
    <>
      {/* 23 -> 24 */}
      <Show from={0} to={tA} dur={10}>
        <Cells cells={f < a(1, 0.05) ? q(2) : d('23')} y={Y1} />
        <Cells cells={f < a(1, 0.3) ? q(2) : d('24')} y={Y2} />
        <PlusArrow n={2} from={a(0, 0.5)} />
        <SumPill y={P1} text="S = 5" from={a(1, 0.5)} />
        <SumPill y={P2} text="S = 6" from={a(1, 0.65)} />
        <Chip x={1590} y={(Y1 + Y2 + H) / 2 - 62} text="+1" col={GREEN} from={a(1, 0.85)} fs={90} w={240} />
        <Show from={a(2, 0.1)} up>
          <div style={{ position: 'absolute', left: 1300, top: 640, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>usually +1</div>
        </Show>
      </Show>
      {/* number line: one apart can't both be multiples of 8 */}
      <Show from={tA + 8} to={tB} dur={10}>
        <Stage>
          <line x1={nx(0) - 20} y1={ny} x2={nx(16) + 20} y2={ny} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {range(17).map((v) => (
            <line key={v} x1={nx(v)} y1={ny - (v % 8 === 0 ? 30 : 16)} x2={nx(v)} y2={ny + (v % 8 === 0 ? 30 : 16)} stroke={C.ink} strokeWidth={v % 8 === 0 ? 8 : 4} />
          ))}
          {[0, 8, 16].map((v) => (
            <text key={v} x={nx(v)} y={ny + 110} fontSize={60} fontWeight={900} fill={GREEN} fontFamily={NUNITO} textAnchor="middle">{v}</text>
          ))}
          {[8, 16].map((v) => (
            <circle key={v} cx={nx(v)} cy={ny} r={22} fill={GREEN} opacity={ease(f, a(3, 0.1), 10)} />
          ))}
          <circle cx={nx(9)} cy={ny} r={22} fill={RED} opacity={ease(f, a(3, 0.45), 10)} />
        </Stage>
        <Show from={a(3, 0.45)} up>
          <T x={nx(9)} y={ny + 100} tex={cl(RED, '9')} size={60} center />
          <Text x={960} y={250} w={1500} size={62} weight={900} align="center">
            neighbours <span style={{ color: RED }}>can't</span> both be multiples of 8
          </Text>
        </Show>
        <Show from={a(3, 0.7)} up>
          <div style={{ position: 'absolute', left: 960 - 330, top: 640, width: 660, textAlign: 'center', background: VIO, color: '#fff', borderRadius: 999, padding: '6px 20px', fontSize: 58, fontWeight: 900 }}>we need a carry!</div>
        </Show>
      </Show>
      {/* 39 -> 40 */}
      <Show from={tB} dur={10}>
        <Cells cells={[{ v: '3' }, { v: '9', k: f >= a(5, 0) ? 'red' : 'n' }]} y={Y1} />
        <Cells cells={f < a(4, 0.35) ? q(2) : [{ v: '4', k: f >= l5 + 6 ? 'grn' : 'n' }, { v: '0', k: f >= a(5, 0) ? 'red' : 'n' }]} y={Y2} />
        <PlusArrow n={2} from={a(4, 0.1)} />
        <SumPill y={P1} text="S = 12" from={a(4, 0.45)} />
        <SumPill y={P2} text="S = 4" from={a(4, 0.7)} />
        <Under x={ones} text={`${M}9`} color={RED} from={a(5, 0.02)} />
        <Carry x0={ones} x1={tens} from={l5} to={a(5, 0.4)} />
        <Under x={tens} text="+1" color={GREEN} from={l5 + 12} />
        <Show from={eq} to={a(6, 0.2)} up>
          <T x={OCX} y={700} tex={`${cl(RED, `${M}9`)} + ${cl(GREEN, '1')} = ${cl(RED, `${M}8`)}`} size={90} center />
        </Show>
        <Show from={a(6, 0.05)} up>
          <div style={{ position: 'absolute', left: 1300, top: 565, background: '#fff', border: `6px solid ${GREEN}`, color: GREEN, borderRadius: 30, padding: '4px 30px', fontSize: 54, fontWeight: 900 }}>
            24 → 16 ✓
          </div>
        </Show>
        <Show from={a(6, 0.25)} up>
          <T x={OCX} y={700} tex={`S(n+1) = S(n) ${M} 8`} size={84} center />
        </Show>
      </Show>
    </>
  );
};

const CarryMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const x3 = xsOf(3);
  const tabIn = a(1, 0);
  const letIn = a(3, 0);
  const rows = [
    { j: 0, ch: '+1', at: a(1, 0.05) },
    { j: 1, ch: `${M}8`, at: a(1, 0.1) },
    { j: 2, ch: `${M}17`, at: a(1, 0.15) },
    { j: 3, ch: `${M}26`, at: a(1, 0.35) },
    { j: 4, ch: `${M}35`, at: a(1, 0.7) },
  ];
  const tl = [
    { v: 'a', k: 'n' as K }, { v: 'b', k: 'n' as K }, { v: 'c', k: (f >= a(4, 0.2) ? 'red' : 'n') as K }, { v: '9', k: 'grn' as K },
  ];
  return (
    <>
      {/* L0: 99 -> 100 */}
      <Show from={0} to={tabIn} dur={10}>
        <Cells cells={[null, ...d('99')]} y={Y1} />
        <Cells cells={f < a(0, 0.3) ? [] : [{ v: '1', k: f >= a(0, 0.85) ? 'grn' : 'n' }, ...d('00', 'red')]} y={Y2} />
        <PlusArrow n={3} from={0} />
        <Under x={x3[2] + W / 2} text={`${M}9`} color={RED} from={a(0, 0.35)} />
        <Under x={x3[1] + W / 2} text={`${M}9`} color={RED} from={a(0, 0.5)} />
        <Under x={x3[0] + W / 2} text="+1" color={GREEN} from={a(0, 0.85)} />
        <Show from={a(0, 0.9)} up>
          <T x={OCX} y={700} tex={`${cl(RED, `${M}9`)} ${M} 9 + ${cl(GREEN, '1')} = ${cl(RED, `${M}17`)}`} size={84} center />
        </Show>
      </Show>
      {/* L1-2: table */}
      <Show from={tabIn} to={letIn} dur={10}>
        <Text x={360} y={110} w={600} size={44} weight={800} color={C.muted}>nines at the end</Text>
        <Text x={1060} y={110} w={600} size={44} weight={800} color={C.muted}>S changes by</Text>
        {rows.map((r) => (
          <Show key={r.j} from={r.at} up>
            <div style={{ position: 'absolute', left: 340, top: 175 + r.j * 112, width: 1240, height: 94, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${r.j === 1 && f >= a(2, 0.35) ? GREEN : C.line}`, boxShadow: r.j === 1 && f >= a(2, 0.35) ? `0 0 0 6px ${C.primarySoft}` : undefined }}>
              <div style={{ position: 'absolute', left: 30, top: 6 }}><Tex tex={`j = ${r.j}`} size={58} /></div>
              <div style={{ position: 'absolute', left: 740, top: 6 }}><Tex tex={r.j === 1 ? cl(GREEN, r.ch) : r.ch} size={64} /></div>
            </div>
          </Show>
        ))}
        {rows.filter((r) => r.j !== 1).map((r) => (
          <Cross key={r.j} x={1500} y={193 + r.j * 112} from={a(2, 0.1 + 0.05 * r.j)} />
        ))}
        <Tick x={1500} y={193 + 112} from={a(2, 0.4)} />
        <Show from={a(2, 0.5)} up>
          <div style={{ position: 'absolute', left: 340, top: 760, background: VIO, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>exactly one 9 at the end</div>
        </Show>
      </Show>
      {/* L3-7: n = a b c 9 */}
      <Show from={letIn} dur={10}>
        <Cells cells={tl} y={120} cx={OCX} h={140} />
        <Show from={a(3, 0.3)}>
          <Text x={xsOf(4)[3] - 40} y={270} w={W + 80} size={40} weight={800} color={GREEN} align="center" style={{ left: xsOf(4)[3] - 40 }}>units</Text>
        </Show>
        <Show from={a(3, 0.4)} to={a(4, 0)} up>
          <T x={xsOf(4)[0] - 130} y={310} tex={`0039 = 39`} size={64} />
          <Text x={xsOf(4)[0] + 340} y={316} w={700} size={42} weight={700} color={C.muted}>leading zeros are allowed</Text>
        </Show>
        <Show from={a(4, 0.15)} up>
          <Chip x={xsOf(4)[2] - 40} y={285} text="≠ 9" col={RED} from={a(4, 0.15)} fs={48} />
        </Show>
        <Show from={a(5, 0.1)} up>
          <T x={300} y={380} tex={`a + b + c + ${cl(GREEN, '9')} = \\text{multiple of } 8`} size={64} />
        </Show>
        <Show from={a(6, 0.15)} up>
          <T x={300} y={490} tex={`a + b + c = \\text{multiple of } 8 ${M} 1`} size={64} />
        </Show>
        <Show from={a(7, 0.05)} up>
          <T x={300} y={600} tex="\text{at most } 9 + 9 + 8 = 26" size={64} />
        </Show>
        {[7, 15, 23].map((v, i) => (
          <Chip key={v} x={420 + i * 230} y={700} text={`${v}`} col={GREEN} from={a(7, 0.6 + 0.12 * i)} fs={66} w={190} />
        ))}
      </Show>
    </>
  );
};

/** A table of "c, a+b, ways" columns. */
const SumTable: React.FC<{ cs: number[]; ab: number[]; ways: (number | null)[]; dim?: number; title: string; t0: number; tw: number; wayAt: (i: number) => number; cx?: number }> = ({ cs, ab, ways, dim = 0, title, t0, tw, wayAt }) => {
  const n = cs.length;
  const sp = n > 8 ? 150 : 160;
  const bw = 118;
  const x0 = 960 + 120 - (n * sp) / 2 + (sp - bw) / 2;
  return (
    <>
      <Show from={t0} up>
        <T x={960} y={105} tex={title} size={64} center />
      </Show>
      <Show from={t0 + 4}>
        <Text x={20} y={228} w={400} size={46} weight={800} color={C.muted} align="center" style={{ left: x0 - 270, width: 240 }}>c</Text>
        <Text x={20} y={368} w={400} size={46} weight={800} color={C.muted} align="center" style={{ left: x0 - 270, width: 240 }}>a + b</Text>
        <Text x={20} y={508} w={400} size={46} weight={800} color={C.muted} align="center" style={{ left: x0 - 270, width: 240 }}>ways</Text>
      </Show>
      {cs.map((c, i) => {
        const dm = i < dim;
        return (
          <Show key={i} from={t0 + 6 + i * 2} up>
            <Box x={x0 + i * sp} y={200} w={bw} h={110} v={`${c}`} k={dm ? 'dim' : 'n'} fs={62} />
            <Box x={x0 + i * sp} y={340} w={bw} h={110} v={`${ab[i]}`} k={dm ? 'dim' : 'amb'} fs={62} o={dm ? 0.7 : 1} />
            {ways[i] !== null && f_ge(wayAt(i)) && null}
          </Show>
        );
      })}
      {ways.map((w, i) => (w === null ? null : <Way key={i} x={x0 + i * sp} v={w} from={wayAt(i)} w={bw} />))}
      {dim > 0 && (
        <Show from={tw} up>
          {range(dim).map((i) => (
            <Cross key={i} x={x0 + i * sp + bw / 2 - 28} y={525} from={tw} />
          ))}
        </Show>
      )}
    </>
  );
};
const f_ge = (_: number) => false;
const Way: React.FC<{ x: number; v: number; from: number; w: number }> = ({ x, v, from, w }) => (
  <Show from={from} up>
    <Box x={x} y={480} w={w} h={110} v={`${v}`} k="grn" fs={62} />
  </Show>
);

const Sol1: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const ws = [8, 7, 6, 5, 4, 3, 2, 1];
  return (
    <>
      <Show from={0} to={a(4, 0)} dur={10}>
        <Show from={a(0, 0.5)} up>
          <div style={{ position: 'absolute', left: 300, top: 135, background: VIO, color: '#fff', borderRadius: 30, padding: '8px 40px', fontSize: 56, fontWeight: 900 }}>
            ways two digits make a total <Tex tex="t" size={60} />
          </div>
        </Show>
        <Show from={a(2, 0.05)} up>
          <T x={300} y={260} tex={`t \\le 9:\\quad ${cl(GREEN, 't + 1')} \\text{ ways}`} size={68} />
          <T x={300} y={370} tex="t = 7:\ 0+7,\ 1+6,\ \dots,\ 7+0" size={58} />
        </Show>
        <Show from={a(2, 0.75)} up>
          <T x={1420} y={370} tex={`${cl(GREEN, '8')}`} size={66} />
        </Show>
        <Show from={a(3, 0.05)} up>
          <T x={300} y={500} tex={`t \\ge 9:\\quad ${cl(GREEN, '19 - t')} \\text{ ways}`} size={68} />
          <T x={300} y={610} tex="t = 15:\ 6+9,\ 7+8,\ 8+7,\ 9+6" size={58} />
        </Show>
        <Show from={a(3, 0.8)} up>
          <T x={1420} y={610} tex={`${cl(GREEN, '4')}`} size={66} />
        </Show>
      </Show>
      <Show from={a(4, 0)}>
        <SumTable title="a + b + c = 7" cs={range(8)} ab={range(8).map((i) => 7 - i)} ways={ws} t0={a(4, 0)} tw={0} wayAt={(i) => a(4, 0.3 + 0.07 * i)} />
        <Show from={a(5, 0.35)} up>
          <T x={960} y={680} tex={`8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = ${cl(GREEN, '36')}`} size={72} center />
        </Show>
      </Show>
    </>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const w15 = [4, 5, 6, 7, 8, 9, 10, 9, 8];
  const w23 = [null, null, null, null, null, 1, 2, 3, 4];
  const parts = [
    { s: 'sum 7', n: '36', at: a(3, 0.05) },
    { s: 'sum 15', n: '66', at: a(3, 0.18) },
    { s: 'sum 23', n: '10', at: a(3, 0.31) },
  ];
  return (
    <>
      <Show from={0} to={a(2, 0)} dur={10}>
        <SumTable title="a + b + c = 15" cs={range(9)} ab={range(9).map((i) => 15 - i)} ways={w15} t0={0} tw={0} wayAt={(i) => a(1, 0.04 + 0.07 * i)} />
        <Show from={a(1, 0.72)} up>
          <T x={960} y={680} tex={`4 + 5 + \\dots + 8 = ${cl(GREEN, '66')}`} size={72} center />
        </Show>
      </Show>
      <Show from={a(2, 0)} to={a(3, 0)} dur={10}>
        <SumTable title="a + b + c = 23" cs={range(9)} ab={range(9).map((i) => 23 - i)} ways={w23} dim={5} t0={a(2, 0)} tw={a(2, 0.05)} wayAt={(i) => a(2, 0.35 + 0.1 * (i - 5))} />
        <Show from={a(2, 0.8)} up>
          <T x={960} y={680} tex={`1 + 2 + 3 + 4 = ${cl(GREEN, '10')}`} size={72} center />
        </Show>
      </Show>
      <Show from={a(3, 0)}>
        {parts.map((p, i) => (
          <Show key={i} from={p.at} up>
            <div style={{ position: 'absolute', left: 330 + i * 450, top: 170, width: 380, height: 150, boxSizing: 'border-box', borderRadius: 26, background: C.card, border: `5px solid ${C.line}`, textAlign: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 10 }}>{p.s}</div>
              <div style={{ fontSize: 80, fontWeight: 900, color: GREEN, lineHeight: 1.0 }}>{p.n}</div>
            </div>
          </Show>
        ))}
        <Show from={a(3, 0.4)} up>
          <T x={OCX - 200} y={420} tex={f >= a(3, 0.88) ? `36 + 66 + 10 = ${cl(GREEN, '112')}` : '36 + 66 + 10 = \\ ?'} size={110} center />
        </Show>
        <Confetti x={1560} y={640} start={a(3, 0.96)} seed={7} />
        <Answer x={1560} y={660} value="B" start={a(3, 0.94)} chime={CHIME} />
      </Show>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cw = 120;
  const cg = 28;
  const xs = xsOf(9, OCX + 60, cw, cg);
  const rem = [0, 1, 2, 3, 4, 5, 6, 7, 0];
  const amb = (i: number) => rem[i] === 0;
  const one = f >= a(2, 0.1) && f < a(2, 0.5);
  const two = f >= a(2, 0.5);
  const hl = (i: number) => (one ? i === 5 : two ? i === 0 || i === 8 : false);
  return (
    <>
      {/* a b */}
      <Show from={0} to={a(1, 0)} dur={10}>
        <Cells cells={[{ v: 'a' }, { v: 'b' }]} y={170} cx={OCX} />
        <Show from={a(0, 0.35)} up>
          <Text x={OCX} y={345} w={800} size={46} weight={800} color={C.muted} align="center">each digit: 0 to 9</Text>
        </Show>
        <Show from={a(0, 0.6)} up>
          <T x={OCX} y={470} tex={`10 \\times 10 = ${cl(GREEN, '100')} \\text{ ways}`} size={96} center />
        </Show>
      </Show>
      {/* c row */}
      <Show from={a(1, 0)} to={a(3, 0)} dur={10}>
        <Text x={0} y={175} w={240} size={50} weight={900} color={VIO} align="center" style={{ left: xs[0] - 260 }}>c</Text>
        <Text x={0} y={330} w={240} size={40} weight={800} color={C.muted} align="center" style={{ left: xs[0] - 280, lineHeight: 1.1 }}>left over by 8</Text>
        {rem.map((r, i) => (
          <Show key={i} from={a(1, 0.05 + 0.05 * i)} up>
            <Box x={xs[i]} y={150} w={cw} h={120} v={`${i}`} k={hl(i) ? 'grn' : 'n'} fs={64} />
          </Show>
        ))}
        {rem.map((r, i) => (
          <Show key={i} from={a(1, 0.5 + 0.04 * i)} up>
            <Box x={xs[i]} y={300} w={cw} h={120} v={`${r}`} k={hl(i) ? 'grn' : amb(i) ? 'amb' : 'dim'} fs={64} />
          </Show>
        ))}
        <Show from={a(1, 0.85)} up>
          <Text x={OCX} y={440} w={1400} size={46} weight={800} color={AMB} align="center">the two 0s: c = 0 and c = 8</Text>
        </Show>
        <Show from={a(2, 0.1)} to={a(2, 0.5)} up>
          <Text x={OCX} y={560} w={1500} size={58} weight={900} color={GREEN} align="center">exactly one c fits</Text>
        </Show>
        <Show from={a(2, 0.5)} up>
          <Text x={OCX} y={560} w={1500} size={58} weight={900} color={GREEN} align="center">sometimes two fit: 0 and 8</Text>
        </Show>
      </Show>
      <Show from={a(3, 0)}>
        <Show from={a(3, 0.1)} up>
          <T x={OCX} y={110} tex={`a + b = 7 \\ \\text{or} \\ 15`} size={90} center />
        </Show>
        <Show from={a(4, 0.05)} up>
          <T x={330} y={270} tex="0+7,\ 1+6,\ \dots,\ 7+0 \ \rightarrow \ 8" size={60} />
        </Show>
        <Show from={a(4, 0.35)} up>
          <T x={330} y={380} tex="6+9,\ 7+8,\ 8+7,\ 9+6 \ \rightarrow \ 4" size={60} />
        </Show>
        <Show from={a(4, 0.7)} up>
          <T x={330} y={500} tex={`8 + 4 = ${cl(AMB, '12')} \\text{ bonus}`} size={66} />
        </Show>
        <Show from={a(5, 0.35)} up>
          <T x={330} y={640} tex={`100 + 12 = ${cl(GREEN, '112')}`} size={100} />
        </Show>
        <Show from={a(6, 0.25)} up>
          <div style={{ position: 'absolute', left: 1250, top: 665, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>best for long numbers</div>
        </Show>
      </Show>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; val: string; from: number; to?: number }> = ({ letter, val, from, to }) => (
  <Show from={from} to={to} up>
    <div style={{ position: 'absolute', left: 300, top: 110, display: 'flex', alignItems: 'center', gap: 22, background: SOFT, border: `6px solid ${RED}`, borderRadius: 28, padding: '8px 40px', fontSize: 80, fontWeight: 900, color: RED }}>
      <span style={{ fontSize: 56, color: C.muted }}>{letter}</span>
      {val}
      <span style={{ fontSize: 44, color: RED }}>trap</span>
    </div>
  </Show>
);

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const x3 = xsOf(3, 700);
  const eqY = 300;
  return (
    <>
      {/* E */}
      <TrapCard letter="E" val="1248" from={a(0, 0.02)} to={a(1, 0)} />
      <Show from={a(0, 0.3)} to={a(1, 0)} up>
        <T x={300} y={eqY} tex={`${cl(GREEN, 'S(n)\\ \\checkmark')} \\qquad ${cl(RED, 'S(n+1)\\ ?')}`} size={90} />
        <Text x={300} y={470} w={1400} size={50} weight={800} color={C.muted}>counts every n with S(n) divisible by 8</Text>
      </Show>
      {/* D */}
      <TrapCard letter="D" val="156" from={a(1, 0.02)} to={a(3, 0)} />
      <Show from={a(1, 0.3)} to={a(3, 0)} up>
        <T x={300} y={eqY} tex="1248 \div 8 = 156" size={90} />
      </Show>
      <Show from={a(2, 0.15)} to={a(3, 0)} up>
        <Text x={300} y={470} w={1400} size={56} weight={900} color={VIO}>not random: the carry decides</Text>
      </Show>
      {/* C */}
      <TrapCard letter="C" val="124" from={a(3, 0.02)} to={a(7, 0)} />
      <Show from={a(3, 0.3)} to={a(7, 0)} up>
        <T x={300} y={eqY} tex={`112 + ${cl(RED, '12')} = 124`} size={90} />
        <Text x={300} y={440} w={1400} size={46} weight={800} color={C.muted}>tens digit may be 9 too</Text>
      </Show>
      <Show from={a(4, 0.05)} to={a(7, 0)}>
        <Cells cells={d('699')} y={540} cx={560} w={110} h={130} />
        <Cells cells={[{ v: '7', k: 'red' }, ...d('00', 'red')]} y={540} cx={1360} w={110} h={130} />
        <Stage>
          <path d="M 790 605 H 1020" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
          <polygon points="1050,605 1014,583 1014,627" fill={VIO} />
        </Stage>
        <SumPill x={380} y={695} text="S = 24" from={a(4, 0.3)} />
        <SumPill x={1210} y={695} text="S = 7" from={a(4, 0.7)} />
        <Cross x={1590} y={565} from={a(5, 0.1)} size={80} />
      </Show>
      <Show from={a(6, 0.1)} to={a(7, 0)} up>
        <T x={300} y={830} tex={`a + b = 6 \\text{ or } 14 \\ \\Rightarrow\\ 7 + 5 = ${cl(RED, '12')}`} size={72} />
      </Show>
      <Show from={a(5, 0.25)} to={a(7, 0)} up>
        <Text x={1440} y={700} w={430} size={48} weight={900} color={RED}>drops too far</Text>
      </Show>
      {/* A */}
      <TrapCard letter="A" val="11" from={a(7, 0.02)} />
      <Show from={a(7, 0.3)} up>
        <T x={300} y={eqY} tex="n < 1000 \ \text{only}" size={90} />
        <Text x={300} y={470} w={1400} size={50} weight={800} color={RED}>misses every 4-digit n</Text>
      </Show>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Show from={at(scene, 0, 0.2)} up>
        <div style={{ position: 'absolute', left: 300, top: 150, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 60, fontWeight: 900 }}>
          <Tex tex="n < 1000" size={64} />
        </div>
      </Show>
      <Show from={at(scene, 1, 0.1)} up>
        <Text x={300} y={320} w={1500} size={64} weight={800}>
          How many <Tex tex="n" size={64} /> have <Tex tex="S(n)" size={64} /> and <Tex tex="S(n+1)" size={64} /> both{' '}
          <span style={{ color: GREEN }}>divisible by 4</span>?
        </Text>
      </Show>
      {f < 0 && null}
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 90, top: 150, background: VIO, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 56, fontWeight: 900 }}>
      <Tex tex="n < 1000" size={60} />
    </div>
    <Text x={90} y={320} w={1000} size={56} weight={800}>
      How many <Tex tex="n" size={60} /> have <Tex tex="S(n)" size={60} /> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex="S(n+1)" size={60} /></span> both <span style={{ color: GREEN }}>divisible by 4</span>?
    </Text>
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cw = 120;
  const xs = xsOf(9, OCX + 60, cw, 28);
  const rem4 = [0, 1, 2, 3, 0, 1, 2, 3, 0];
  const l3 = f >= a(4, 0.05);
  return (
    <>
      <Show from={0} to={a(1, 0)} dur={10}>
        <Text x={OCX} y={110} w={1400} size={50} weight={800} color={C.muted} align="center">which drops are multiples of 4?</Text>
        {[
          { v: `${M}8`, ok: true, t: 0.1 },
          { v: `${M}17`, ok: false, t: 0.45 },
          { v: `${M}26`, ok: false, t: 0.7 },
        ].map((r, i) => (
          <Show key={i} from={a(0, r.t)} up>
            <Chip x={330 + i * 460} y={290} text={r.v} col={r.ok ? GREEN : RED} from={a(0, r.t)} fs={96} w={380} />
            {r.ok ? <Tick x={330 + i * 460 + 300} y={250} from={a(0, r.t + 0.1)} size={70} /> : <Cross x={330 + i * 460 + 300} y={250} from={a(0, r.t + 0.1)} size={70} />}
          </Show>
        ))}
      </Show>
      <Show from={a(1, 0)} to={a(3, 0)} dur={10}>
        <Cells cells={[{ v: 'b' }, { v: 'c' }, { v: '9', k: 'grn' }]} y={110} cx={OCX} h={130} />
        <Chip x={xsOf(3)[1] + 110} y={260} text="≠ 9" col={RED} from={a(1, 0.2)} fs={44} />
        <Show from={a(1, 0.5)} up>
          <T x={OCX} y={390} tex="b + c + 9 = \text{multiple of } 4" size={70} center />
        </Show>
        <Show from={a(2, 0.3)} up>
          <T x={OCX} y={540} tex={`b + c + 1 = \\text{multiple of } 4`} size={70} center />
          <Text x={OCX} y={680} w={1400} size={50} weight={800} color={C.muted} align="center">9 = 8 + 1, and 8 is a multiple of 4</Text>
        </Show>
      </Show>
      <Show from={a(3, 0)} dur={10}>
        <Text x={0} y={190} w={240} size={44} weight={900} color={VIO} align="center" style={{ left: xs[0] - 260 }}>c</Text>
        <Text x={0} y={320} w={240} size={36} weight={800} color={C.muted} align="center" style={{ left: xs[0] - 280, lineHeight: 1.1 }}>left over by 4</Text>
        {rem4.map((r, i) => (
          <Show key={i} from={a(3, 0.05 + 0.05 * i)} up>
            <Box x={xs[i]} y={160} w={cw} h={100} v={`${i}`} k="n" fs={58} />
            <Box x={xs[i]} y={290} w={cw} h={100} v={`${r}`} k={r === 0 && f >= a(3, 0.6) ? 'amb' : 'dim'} fs={58} />
          </Show>
        ))}
        <Show from={a(3, 0.65)} up>
          <Text x={OCX} y={420} w={1500} size={50} weight={800} color={C.ink} align="center">two of each, but <span style={{ color: AMB }}>three 0s</span></Text>
        </Show>
      </Show>
      <Show from={a(4, 0.05)} up>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
        <T x={330} y={150} tex={`b = 3 \\text{ or } 7 \\ \\Rightarrow\\ c \\in \\{0, 4, 8\\}`} size={80} />
        <Show from={a(4, 0.55)} up>
          <T x={330} y={330} tex={f >= a(4, 0.9) ? `10 \\times 2 + 2 = ${cl(GREEN, '22')}` : '10 \\times 2 + 2 = \\ ?'} size={110} />
        </Show>
      </Show>
      {l3 && null}
      <Confetti x={1560} y={600} start={a(4, 0.96)} seed={11} />
      <Answer x={1560} y={620} value="22" start={a(4, 0.94)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cx = 960;
  const xs = xsOf(4, cx, 120, 16);
  const flip = f >= a(1, 0.2);
  return (
    <>
      <Cells cells={d('2679')} y={130} cx={cx} w={120} h={140} gap={16} />
      <Cells cells={[{ v: '2' }, { v: flip ? '6' : '6' }, { v: '8', k: flip ? 'grn' : 'n' }, { v: '0', k: flip ? 'red' : 'n' }]} y={350} cx={cx} w={120} h={140} gap={16} />
      <PlusArrow n={4} from={a(0, 0.2)} y1={130} y2={350} cx={cx} />
      <Show from={a(1, 0.2)} up>
        <Under x={xs[3] + 60} text={`${M}9`} color={RED} from={a(1, 0.2)} y={510} />
        <Under x={xs[2] + 60} text="+1" color={GREEN} from={a(1, 0.45)} y={510} />
      </Show>
      <Show from={a(0, 0.3)} up>
        <div style={{ position: 'absolute', left: 200, top: 600, width: 1600, boxSizing: 'border-box', padding: '14px 30px', borderRadius: 28, background: C.card, border: `5px solid ${GREEN}`, boxShadow: '0 8px 28px rgba(30,40,80,0.1)', textAlign: 'center', fontSize: 50, fontWeight: 900, lineHeight: 1.25 }}>
          Add 1: the digit sum goes up by 1, unless <span style={{ color: RED }}>nines</span> roll over
        </div>
      </Show>
      <Show from={a(1, 0.5)} up>
        <div style={{ position: 'absolute', left: 200, top: 730, width: 1600, boxSizing: 'border-box', padding: '10px 40px', borderRadius: 28, background: C.card, border: `5px solid ${VIO}`, textAlign: 'center', fontSize: 50, fontWeight: 900 }}>
          each end-<span style={{ color: RED }}>9</span> costs 9, the carry gives <span style={{ color: GREEN }}>1</span> back
        </div>
      </Show>
      <SignOff start={a(2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  carry: CarryScene,
  'carry-more': CarryMore,
  sol1: Sol1,
  'sol1-more': Sol1More,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 2679 + 1 = 2680, both digit sums shown. No answer.
export const Thumb: React.FC = () => {
  const box = (x: number, y: number, v: string, col: string, soft: string) => (
    <g>
      <rect x={x} y={y} width={125} height={160} rx={24} fill={soft} stroke={col} strokeWidth={8} />
      <text x={x + 62} y={y + 82} fontSize={110} fontWeight={900} fill={col} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{v}</text>
    </g>
  );
  const pill = (x: number, y: number, t: string) => (
    <g>
      <rect x={x} y={y} width={190} height={84} rx={42} fill={VIO} />
      <text x={x + 95} y={y + 44} fontSize={54} fontWeight={900} fill="#fff" fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">{t}</text>
    </g>
  );
  const xs = [20, 165, 310, 455];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Add One…', <span key="d" style={{ color: C.red }}>Still?</span>]}>
      <svg viewBox="0 0 600 700" style={{ width: '100%', height: '100%' }}>
        {'2679'.split('').map((v, i) => box(xs[i], 10, v, VIO, C.violetSoft))}
        {'2680'.split('').map((v, i) => box(xs[i], 400, v, i === 3 ? RED : i === 2 ? GREEN : VIO, i === 3 ? SOFT : i === 2 ? C.primarySoft : C.violetSoft))}
        {pill(20, 196, 'S = 24')}
        {pill(20, 590, 'S = 16')}
        <rect x={300} y={265} width={260} height={100} rx={32} fill="#fff" stroke={RED} strokeWidth={9} />
        <text x={430} y={316} fontSize={66} fontWeight={900} fill={RED} fontFamily={NUNITO} textAnchor="middle" dominantBaseline="central">÷ 8 ?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
