import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { NUNITO } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-digit-sum-cut-in-half';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = '#7b61ff';
const AMB = '#f59e0b';
const GRN = '#0cc281';
const RED = '#ef4343';
const OK = '#21c45d';
const SOFT = 'rgba(239, 67, 67, 0.12)';
const AMBS = 'rgba(245, 158, 11, 0.18)';
const CHOICES = ['2', '26', '28', '30', '32'];
const M = '−';
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- helpers ----------

const Show: React.FC<{ from: number; to?: number; up?: boolean; children: React.ReactNode }> = ({ from, to, up, children }) => {
  const f = useCurrentFrame();
  const pin = ease(f, from, 10);
  const p = pin * (to === undefined ? 1 : 1 - ease(f, to, 10));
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

/** Piecewise eased value: keyframes [frame, value]; each value is reached over 14 frames from its frame. */
const tw = (f: number, k: [number, number][]) => {
  let v = k[0][1];
  for (let i = 1; i < k.length; i++) v += (k[i][1] - k[i - 1][1]) * ease(f, k[i][0], 14);
  return v;
};

// ---------- tiles ----------

type K = 'n' | 'a' | 'g' | 'r' | 'd' | 'o';
const KC: Record<K, [string, string]> = {
  n: [VIO, C.violetSoft],
  a: [AMB, AMBS],
  g: [GRN, C.primarySoft],
  r: [RED, SOFT],
  d: [C.muted, 'rgba(138, 145, 160, 0.14)'],
  o: [OK, 'rgba(33, 196, 93, 0.16)'],
};

const Tile: React.FC<{ cx: number; y: number; v: string; k?: K; w?: number; h?: number; o?: number; s?: number }> = ({ cx, y, v, k = 'n', w = 150, h = 170, o = 1, s = 1 }) => {
  const [col, soft] = KC[k];
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${col}`, background: soft, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.round(h * 0.58), fontWeight: 900, color: col, opacity: o, transform: s === 1 ? undefined : `scale(${s})` }}>
      {v}
    </div>
  );
};

/** A row of tiles: `s` the digits, `ks` one kind letter per tile (default all 'n'). */
const Row4: React.FC<{ s: string; ks?: string; y: number; cx0?: number; step?: number; w?: number; h?: number; o?: number }> = ({ s, ks, y, cx0 = 400, step = 180, w = 150, h = 170, o = 1 }) => (
  <>
    {s.split('').map((v, i) => (
      <Tile key={i} cx={cx0 + step * i} y={y} v={v} k={((ks ?? '')[i] as K) || 'n'} w={w} h={h} o={o} />
    ))}
  </>
);

const Cross: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <svg width={w} height={h} style={{ position: 'absolute', left: x, top: y }}>
    <line x1={4} y1={h - 4} x2={w - 4} y2={4} stroke={RED} strokeWidth={8} strokeLinecap="round" />
  </svg>
);

const XMark: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 90 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✗</div>
  );
};
const TickMark: React.FC<{ x: number; y: number; from: number; size?: number }> = ({ x, y, from, size = 90 }) => {
  const f = useCurrentFrame();
  const s = pop(f, from);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, transform: `scale(${s})` }}>✓</div>
  );
};

const Pill: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; center?: boolean }> = ({ x, y, text, color = VIO, size = 56, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: center ? 'translateX(-50%)' : undefined, background: color, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
);

/** A chip holding a number (e.g. 1069). */
const Chip: React.FC<{ x: number; y: number; text: string; k?: K; w?: number; h?: number; size?: number; o?: number }> = ({ x, y, text, k = 'n', w = 180, h = 76, size = 52, o = 1 }) => {
  const [col, soft] = KC[k];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${col}`, background: soft, borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: col, opacity: o }}>{text}</div>
  );
};

// ---------- question card, choices ----------

const Q = (h1: number, h2: number, h3: number) => (
  <>
    For how many four-digit numbers <Tex tex="n" size={54} /> is{' '}
    <Mark on={h1}>the sum of the digits of <Tex tex="n" size={54} /></Mark> <Mark on={h2}>twice</Mark> <Mark on={h3}>the sum of the digits of <Tex tex="n + 1" size={54} /></Mark>?
  </>
);

const ChoiceRow: React.FC<{ x: number; y: number; lit?: number; pulse?: (i: number) => number; marks?: Record<number, 'x' | 'ok'> }> = ({ x, y, lit, pulse, marks = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const sc = 1 + (pulse ? 0.14 * Math.sin(Math.PI * ease(f, pulse(i), 18)) : 0) + (lit === i ? 0.1 : 0);
        const mk = marks[i];
        const col = mk === 'x' ? RED : mk === 'ok' ? OK : lit === i ? VIO : C.ink;
        return (
          <div key={i} style={{ background: mk === 'ok' ? 'rgba(33,196,93,0.16)' : C.card, border: `4px solid ${lit === i || mk ? col : 'transparent'}`, borderRadius: 18, padding: '10px 24px', fontSize: 52, fontWeight: 800, color: col, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${sc})`, position: 'relative' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {mk === 'x' && (
              <svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
                <line x1="8%" y1="88%" x2="92%" y2="12%" stroke={RED} strokeWidth={7} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- sum bar ----------

const HATCH = `repeating-linear-gradient(45deg, ${RED} 0 9px, rgba(239,67,67,0.5) 9px 18px)`;
const BX = 360;
const Bar: React.FC<{ y: number; left: number; lost: number; h?: number; labelLeft?: string; labelLost?: string }> = ({ y, left, lost, h = 110, labelLeft = 'left', labelLost = 'lost' }) => (
  <>
    <div style={{ position: 'absolute', left: BX, top: y, width: left, height: h, background: GRN, borderRadius: '16px 0 0 16px' }} />
    <div style={{ position: 'absolute', left: BX + left, top: y, width: lost, height: h, background: HATCH, borderRadius: '0 16px 16px 0' }} />
    <div style={{ position: 'absolute', left: BX + left / 2 - 100, width: 200, top: y - 66, textAlign: 'center', fontSize: 50, fontWeight: 900, color: GRN }}>{labelLeft}</div>
    <div style={{ position: 'absolute', left: BX + left + lost / 2 - 100, width: 200, top: y - 66, textAlign: 'center', fontSize: 50, fontWeight: 900, color: RED }}>{labelLost}</div>
  </>
);

const Line36: React.FC<{ y0: number; y1: number; from: number; to?: number }> = ({ y0, y1, from, to }) => (
  <Show from={from} to={to}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <line x1={BX + 720} y1={y0} x2={BX + 720} y2={y1} stroke={C.ink} strokeWidth={6} strokeDasharray="16 12" />
    </svg>
    <T x={BX + 720} y={y0 - 76} tex="\text{four digits: at most } 9 + 9 + 9 + 9 = 36" size={52} center />
  </Show>
);

// ---------- scenes ----------

const Intro: SceneComponent = () => (
  <>
    <Row4 s="299" y={330} cx0={410} step={156} w={140} h={170} />
    <Row4 s="300" y={330} cx0={1210} step={156} w={140} h={170} />
    <Text x={960} y={350} w={200} size={64} weight={900} color={C.muted} align="center">or</Text>
    <Pill x={566} y={580} text="digit sum  ?" center />
    <Pill x={1366} y={580} text="digit sum  ?" center />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={110} y={140} w={1700} size={54} weight={700} style={fadeUp(f, 4, 12)}>
        {Q(at(scene, 1, 0.12), at(scene, 1, 0.5), at(scene, 1, 0.62))}
      </Text>
      <ChoiceRow x={380} y={520} pulse={(i) => at(scene, 2, 0.25 + 0.15 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Show from={a(0, 0)} to={a(1, 0.0)}>
        <Row4 s="299" y={230} cx0={410} step={156} w={140} h={170} />
        <Row4 s="300" y={230} cx0={1210} step={156} w={140} h={170} />
        <Text x={960} y={250} w={200} size={64} weight={900} color={C.muted} align="center">or</Text>
        <Show from={a(0, 0.3)} up>
          <T x={566} y={470} tex={`2 + 9 + 9 = ${cl(VIO, '20')}`} size={80} center />
        </Show>
        <Show from={a(0, 0.62)} up>
          <T x={1366} y={470} tex={`3 + 0 + 0 = ${cl(VIO, '3')}`} size={80} center />
        </Show>
      </Show>
      <Show from={a(1, 0.1)} up>
        <Text x={BX - 10} y={250} w={1000} size={52} weight={800} color={VIO}>digit sum of n</Text>
        <div style={{ position: 'absolute', left: BX, top: 320, width: 1000, height: 110, background: VIO, borderRadius: 16 }} />
        <Text x={BX - 10} y={500} w={1000} size={52} weight={800} color={VIO}>digit sum of n + 1</Text>
        <div style={{ position: 'absolute', left: BX, top: 570, width: 500, height: 110, background: VIO, borderRadius: 16, opacity: 0.75 }} />
      </Show>
      <Show from={a(1, 0.5)} up>
        <Pill x={BX + 1100} y={420} text="÷ 2" color={RED} size={80} />
      </Show>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1040} size={52} weight={700} style={fadeUp(f, 4)}>
        {Q(99999, 99999, 99999)}
      </Text>
      <ChoiceRow x={90} y={560} />
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

// odometer layout
const YT = 300;
const YB = 620;
type DS = { from: number; top: string; tk: string; bot: string; bk: string; s1?: string; s2?: string; eq?: string };

const SolDrop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const states: DS[] = [
    { from: 0, top: '2346', tk: 'nnnn', bot: '2347', bk: 'nnnn', s1: '15', s2: '16' },
    { from: a(1, 0.05), top: '???9', tk: 'ddda', bot: '????', bk: 'dddd' },
    { from: a(2, 0.05), top: '2349', tk: 'nnna', bot: '2350', bk: 'nnga' },
    { from: a(3, 0.05), top: '2349', tk: 'nnna', bot: '2350', bk: 'nnga', s1: '18', s2: '10', eq: `${cl(RED, `${M}9`)} + ${cl(GRN, '1')} = ${cl(RED, `${M}8`)}` },
    { from: a(4, 0.05), top: '2399', tk: 'nnaa', bot: '2400', bk: 'ngaa', s1: '23', s2: '6', eq: `${cl(RED, `${M}18`)} + ${cl(GRN, '1')} = ${cl(RED, `${M}17`)}` },
    { from: a(5, 0.05), top: '2999', tk: 'naaa', bot: '3000', bk: 'gaaa', s1: '29', s2: '3', eq: `${cl(RED, `${M}27`)} + ${cl(GRN, '1')} = ${cl(RED, `${M}26`)}` },
  ];
  let st = states[0];
  for (const s of states) if (f >= s.from) st = s;
  // state 1 shows the last tile of n as an amber nine
  const topKs = st.tk;
  const table = [
    { t: 'one 9:', v: `${M}8`, from: a(3, 0.4) },
    { t: 'two 9s:', v: `${M}17`, from: a(4, 0.4) },
    { t: 'three 9s:', v: `${M}26`, from: a(5, 0.4) },
  ];
  const pop1 = 1 + 0.08 * Math.sin(Math.PI * ease(f, st.from, 12));
  return (
    <>
      <Row4 s={st.top} ks={topKs} y={YT} />
      <Row4 s={st.bot} ks={st.bk} y={YB} o={st === states[1] ? 0.5 : 1} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M 1080 ${YT + 190} V ${YB - 36}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points={`1080,${YB - 12} 1060,${YB - 44} 1100,${YB - 44}`} fill={VIO} />
      </svg>
      <Text x={1110} y={(YT + YB + 170) / 2 - 40} w={120} size={60} weight={900} color={VIO}>+1</Text>
      {st.s1 && <Pill x={1230} y={YT + 45} text={`sum ${st.s1}`} />}
      {st.s2 && <Pill x={1230} y={YB + 45} text={`sum ${st.s2}`} />}
      {st.eq && (
        <div style={{ transform: `scale(${pop1})`, transformOrigin: '670px 540px' }}>
          <T x={670} y={500} tex={st.eq} size={76} center />
        </div>
      )}
      {st === states[1] && <Text x={110} y={YT + 30} w={240} size={70} weight={900} color={C.muted}>n =</Text>}
      {table.map((r, i) => (
        <Show key={i} from={r.from} up>
          <div style={{ position: 'absolute', left: 1500, top: 320 + i * 100, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800 }}>
            {r.t} <span style={{ color: RED, fontWeight: 900 }}>{r.v}</span>
          </div>
        </Show>
      ))}
    </>
  );
};

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const left = tw(f, [[0, 160], [a(2, 0), 340], [a(3, 0), 520], [a(4, 0), 20]]);
  const lost = tw(f, [[0, 160], [a(2, 0), 340], [a(3, 0), 520], [a(4, 0), 700]]);
  return (
    <>
      <Bar y={520} left={left} lost={lost} />
      {/* line 0 */}
      <Show from={a(0, 0.55)} to={a(1, 0)} up>
        <T x={960} y={230} tex={`${cl(RED, '\\text{lost}')} = ${cl(GRN, '\\text{left}')}`} size={96} center />
      </Show>
      <Show from={a(1, 0.1)} to={a(2, 0)} up>
        <T x={960} y={230} tex={`${cl(RED, '\\text{lost } 8')} = ${cl(GRN, '\\text{left } 8')}`} size={84} center />
        <T x={960} y={700} tex={`8 + 8 = ${cl(VIO, '16')}`} size={88} center />
      </Show>
      <Show from={a(2, 0.1)} to={a(3, 0)} up>
        <T x={960} y={230} tex={`${cl(RED, '\\text{lost } 17')} = ${cl(GRN, '\\text{left } 17')}`} size={84} center />
        <T x={960} y={700} tex={`17 + 17 = ${cl(VIO, '34')}`} size={88} center />
      </Show>
      <Show from={a(3, 0.1)} to={a(4, 0)} up>
        <T x={960} y={700} tex={`26 + 26 = ${cl(VIO, '52')}`} size={88} center />
      </Show>
      <Line36 y0={400} y1={680} from={a(3, 0.5)} to={a(4, 0)} />
      <Show from={0} to={a(4, 0)}><XMark x={BX + 1040 + 110} y={575} from={a(3, 0.85)} /></Show>
      <Show from={a(4, 0.1)} up>
        <T x={960} y={230} tex={`9999 \\to 10000`} size={84} center />
        <T x={960} y={700} tex={`36 \\to 1`} size={88} center />
      </Show>
      <XMark x={BX + 740 + 90} y={575} from={a(4, 0.55)} />
      <Show from={a(4, 0.6)} up>
        <div style={{ position: 'absolute', left: 1330, top: 300, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', lineHeight: 1.8 }}>
          <div>one 9 <span style={{ color: VIO }}>→ 16</span></div>
          <div>two 9s <span style={{ color: VIO }}>→ 34</span></div>
        </div>
      </Show>
    </>
  );
};

const CASE1 = ['1069', '1159', '1249', '1339', '1429', '1519', '1609'];
const CASE2 = ['2059', '2149', '2239', '2329', '2419', '2509'];

const SolOne: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const aTile = f >= a(5, 0) ? 'a' : f >= a(4, 0.1) ? '2' : f >= a(2, 0.25) ? '1' : 'a';
  const stairs = [7, 6, 5, 4, 3, 2, 1];
  return (
    <>
      <Tile cx={400} y={200} v={aTile} k={aTile === 'a' ? 'd' : 'n'} />
      <Tile cx={580} y={200} v="b" k="d" />
      <Tile cx={760} y={200} v="c" k="d" />
      <Tile cx={940} y={200} v="9" k="a" />
      <Show from={a(0, 0.15)} up>
        <T x={1100} y={190} tex={`16 ${M} 9 = 7`} size={76} />
      </Show>
      <Show from={a(0, 0.55)} up>
        <T x={1100} y={300} tex={`a + b + c = ${cl(VIO, '7')}`} size={76} />
      </Show>
      {/* line 1 */}
      <Show from={a(1, 0.15)} to={a(2, 0)} up>
        <T x={140} y={440} tex="c = 9" size={72} />
        <Cross x={120} y={440} w={250} h={90} />
        <T x={520} y={440} tex="7 < 9" size={72} />
      </Show>
      {/* line 2 */}
      <Show from={a(2, 0.1)} to={a(5, 0)} up>
        <T x={140} y={440} tex="a = 0" size={72} />
        <Cross x={120} y={440} w={250} h={90} />
      </Show>
      <Show from={a(2, 0.35)} to={a(4, 0.05)} up>
        <T x={520} y={440} tex={`a = 1 \\to b + c = 6`} size={72} />
      </Show>
      <Show from={a(4, 0.1)} to={a(5, 0)} up>
        <T x={520} y={440} tex={`a = 2 \\to b + c = 5`} size={72} />
      </Show>
      {/* chips */}
      <Show from={a(3, 0)} to={a(5, 0)}>
        {CASE1.map((c, i) => (
          <div key={c} style={{ opacity: ease(f, a(3, 0.25 + 0.07 * i), 8) }}>
            <Chip x={110 + i * 196} y={590} text={c} />
          </div>
        ))}
        <Pill x={1520} y={590} text="7" />
      </Show>
      <Show from={a(4, 0.35)} to={a(5, 0)}>
        {CASE2.map((c, i) => (
          <div key={c} style={{ opacity: ease(f, a(4, 0.5 + 0.07 * i), 8) }}>
            <Chip x={110 + i * 196} y={690} text={c} />
          </div>
        ))}
        <Pill x={1520} y={690} text="6" />
      </Show>
      {/* line 5: staircase */}
      <Show from={a(5, 0.05)} up>
        {stairs.map((h, i) => (
          <div key={i} style={{ opacity: ease(f, a(5, 0.1 + 0.07 * i), 8) }}>
            <div style={{ position: 'absolute', left: 130 + i * 110, top: 750 - h * 36, width: 90, height: h * 36, background: VIO, borderRadius: '10px 10px 0 0', opacity: 0.85 }} />
            <div style={{ position: 'absolute', left: 130 + i * 110, width: 90, top: 750 - h * 36 - 62, textAlign: 'center', fontSize: 50, fontWeight: 900, color: VIO }}>{h}</div>
            <div style={{ position: 'absolute', left: 130 + i * 110, width: 90, top: 762, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.ink }}>{i + 1}</div>
          </div>
        ))}
        <Text x={20} y={762} w={110} size={50} weight={900} color={C.ink}>a =</Text>
      </Show>
      <Show from={a(5, 0.55)} up>
        <T x={920} y={560} tex={`7 + 6 + 5 + 4 + 3 + 2 + 1 = ${cl(OK, '28')}`} size={56} />
        <Text x={940} y={690} w={900} size={56} weight={900} color={VIO}>one 9 → 28</Text>
      </Show>
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const grp = (s: string, ks: string, x: number, from: number, y = 520) => (
    <div style={{ opacity: ease(f, from, 10) }}>
      <Row4 s={s} ks={ks} y={y} cx0={x + 50} step={110} w={100} h={120} />
    </div>
  );
  const three = f >= a(2, 0.3);
  return (
    <>
      <Show from={0} to={a(3, 0.05)}>
        <Row4 s="ab99" ks="ddaa" y={200} />
        <T x={1100} y={190} tex={`34 ${M} 18 = 16`} size={76} />
        <T x={1100} y={300} tex={`a + b = ${cl(VIO, '16')}`} size={76} />
      </Show>
      <Show from={a(1, 0.0)} to={a(3, 0.05)}>
        {grp('8899', 'nnaa', 110, a(1, 0.2))}
        {grp('9799', 'nnaa', 650, a(1, 0.5))}
        {grp(three ? '7999' : '7999', three ? 'naaa' : 'nnaa', 1190, a(1, 0.8))}
        <XMark x={1700} y={580} from={a(2, 0.55)} size={80} />
      </Show>
      <Show from={a(2, 0.3)} to={a(3, 0.05)} up>
        <Text x={1190} y={700} w={440} size={50} weight={900} color={RED} align="center">three 9s</Text>
      </Show>
      <Show from={a(2, 0.7)} to={a(3, 0.05)} up>
        <Text x={110} y={700} w={600} size={56} weight={900} color={VIO}>two 9s → 2</Text>
      </Show>
      <Show from={a(3, 0.15)} to={a(3, 0.45)} up>
        <T x={960} y={230} tex={`28 + 2 = ${cl('transparent', '30')}`} size={120} center />
      </Show>
      <Show from={a(3, 0.45)}>
        <T x={960} y={230} tex={`28 + 2 = ${cl(OK, '30')}`} size={120} center />
      </Show>
      <Show from={a(3, 0.9)} up>
        <Pill x={1640} y={490} text="choice D" color={OK} size={52} center />
      </Show>
      <Confetti x={1640} y={400} start={a(3, 0.96)} seed={7} />
      <Answer x={1640} y={360} value="30" start={a(3, 0.94)} chime={CHIME} />
    </>
  );
};

const Sol2Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ring = (cx: number, from: number, col: string) => (
    <Show from={from}>
      <div style={{ position: 'absolute', left: cx - 95, top: 195, width: 190, height: 210, borderRadius: 30, border: `7px solid ${col}` }} />
    </Show>
  );
  return (
    <>
      <Show from={0} to={a(1, 0)}>
        <Row4 s="????" ks="dddd" y={YT} o={0.4} />
        <Row4 s="????" ks="gggg" y={YB} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M 1080 ${YB - 16} V ${YT + 214}`} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
          <polygon points={`1080,${YT + 190} 1060,${YT + 222} 1100,${YT + 222}`} fill={VIO} />
        </svg>
        <Text x={1110} y={(YT + YB + 170) / 2 - 40} w={200} size={60} weight={900} color={VIO}>{`${M}1`}</Text>
        <Text x={110} y={YT + 40} w={240} size={64} weight={900} color={C.muted}>n</Text>
        <Text x={50} y={YB + 40} w={300} size={64} weight={900} color={GRN}>n + 1</Text>
      </Show>
      <Show from={a(1, 0.05)} to={a(2, 0)} up>
        <Row4 s="???9" ks="ddda" y={190} cx0={250} step={120} w={100} h={120} />
        <T x={780} y={210} tex="\to" size={90} />
        <Row4 s="???0" ks="ddda" y={190} cx0={1050} step={120} w={100} h={120} />
        <Row4 s="??99" ks="ddaa" y={460} cx0={250} step={120} w={100} h={120} />
        <T x={780} y={480} tex="\to" size={90} />
        <Row4 s="??00" ks="ddaa" y={460} cx0={1050} step={120} w={100} h={120} />
      </Show>
      <Show from={a(2, 0.05)} to={a(4, 0)}>
        <Text x={400} y={110} w={800} size={52} weight={900} color={GRN}>digits of n + 1</Text>
        <Row4 s="abc0" ks="ggga" y={200} />
        <T x={1100} y={190} tex={`\\text{left} = ${cl(GRN, '8')}`} size={76} />
        <T x={1100} y={300} tex={`a + b + c = ${cl(GRN, '8')}`} size={76} />
      </Show>
      <Show from={a(3, 0.05)} up>
        {ring(400, a(3, 0.2), OK)}
        {ring(760, a(3, 0.5), OK)}
        <T x={400} y={430} tex={`a \\ge 1`} size={72} center />
        <T x={760} y={430} tex={`c \\ge 1`} size={72} center />
        <Text x={960} y={600} w={1500} size={56} weight={900} color={RED} align="center">c = 0 would make two 0s</Text>
      </Show>
    </>
  );
};

// dots
const SX = (i: number) => 505 + 130 * i;
const DY = 610;
const TRAYX = [600, 960, 1320];
const Dot: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 40, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', background: GRN, opacity: o }} />
);
const Divider: React.FC<{ x: number; o?: number }> = ({ x, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 7, top: DY - 70, width: 14, height: 140, borderRadius: 7, background: VIO, opacity: o }} />
);
const Trays: React.FC<{ counts: number[]; o?: number }> = ({ counts, o = 1 }) => (
  <div style={{ opacity: o }}>
    {TRAYX.map((x, i) => (
      <div key={i}>
        <div style={{ position: 'absolute', left: x - 150, top: 200, width: 300, height: 230, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderTop: 'none', borderRadius: '0 0 28px 28px', background: C.violetSoft }} />
        <div style={{ position: 'absolute', left: x - 150, width: 300, top: 118, textAlign: 'center', fontSize: 64, fontWeight: 900, color: VIO }}>{'abc'[i]}</div>
        {range(counts[i]).map((d) => (
          <Dot key={d} x={x - 100 + (d % 4) * 66} y={250 + Math.floor(d / 4) * 70} r={26} />
        ))}
      </div>
    ))}
  </div>
);

const Sol2Dots: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  // 6 remaining dots re-centred (line 1) and slotted with dividers (line 2)
  const slotsD = [0, 1, 3, 4, 5, 7];
  const fly = ease(f, a(1, 0.3), 24);
  const counts =
    f >= a(2, 0.65) ? [3, 3, 2] : f >= a(2, 0) ? [1, 0, 1] : [0, 0, 0];
  const d1 = f >= a(3, 0.3) ? (f >= a(3, 0.75) ? 6 : 4) : 2;
  const d2 = f >= a(3, 0.55) ? (f >= a(3, 0.75) ? 2 : 6) : 6;
  const inRow = f >= a(2, 0) && f < a(5, 0);
  const dotsOn = f < a(2, 0);
  return (
    <>
      <Show from={0} to={a(5, 0)}>
        <Trays counts={counts} />
      </Show>
      {/* lines 0-1: eight dots */}
      {dotsOn &&
        range(8).map((i) => {
          const gone = (i === 0 || i === 7) && f >= a(1, 0.3);
          // flying dots head to tray a / c
          if (i === 0 || i === 7) {
            const tx = i === 0 ? TRAYX[0] - 100 : TRAYX[2] - 100;
            const x = SX(i) + (tx - SX(i)) * fly;
            const y = DY + (200 - DY) * fly;
            return f >= a(1, 0.3) ? null : <Dot key={i} x={x} y={y} />;
          }
          void gone;
          return <Dot key={i} x={SX(i)} y={DY} />;
        })}
      {dotsOn && f >= a(1, 0.3) && range(2).map((k) => <FlyDot key={k} k={k} from={a(1, 0.3)} />)}
      <Show from={a(0, 0.5)} to={a(1, 0.0)} up>
        <Pill x={960} y={455} text="8 < 9" center />
      </Show>
      <Show from={a(1, 0.55)} to={a(2, 0)} up>
        <T x={960} y={730} tex={`8 ${M} 1 ${M} 1 = ${cl(VIO, '6')}`} size={80} center />
      </Show>
      {/* lines 2-4: slots */}
      <Show from={a(2, 0.05)} to={a(5, 0)}>
        {inRow && f < a(3, 0.05) && slotsD.map((s) => <Dot key={s} x={SX(s)} y={DY} />)}
        {inRow && f >= a(3, 0.05) && range(8).map((s) => <div key={s} style={{ position: 'absolute', left: SX(s) - 36, top: DY - 36, width: 72, height: 72, borderRadius: '50%', border: `5px dashed ${C.muted}`, boxSizing: 'border-box' }} />)}
        {inRow && <Divider x={f < a(3, 0.05) ? SX(2) : SX(d1)} />}
        {inRow && <Divider x={f < a(3, 0.05) ? SX(6) : SX(d2)} />}
      </Show>
      <Show from={a(2, 0.3)} to={a(3, 0)} up>
        <Text x={960} y={470} w={1400} size={56} weight={900} color={VIO} align="center">8 spots in a row</Text>
      </Show>
      <Show from={a(2, 0.72)} to={a(3, 0)} up>
        <Pill x={960} y={730} text="3 3 2 0" center size={60} />
      </Show>
      <Show from={a(3, 0.3)} to={a(3, 0.78)} up>
        <Text x={SX(0) - 60} y={470} w={400} size={50} weight={900} color={VIO}>8 spots</Text>
      </Show>
      <Show from={a(3, 0.55)} to={a(3, 0.78)} up>
        <Text x={SX(4) - 60} y={470} w={400} size={50} weight={900} color={VIO}>7 spots</Text>
      </Show>
      <Show from={a(3, 0.45)} up to={a(5, 0)}>
        <T x={960} y={700} tex={f >= a(4, 0.15) ? `8 \\times 7 \\div 2 = ${cl(OK, '28')}` : `8 \\times 7 \\div 2`} size={88} center />
      </Show>
      <Show from={a(3, 0.8)} to={a(4, 0)} up>
        <Text x={960} y={470} w={1400} size={50} weight={800} color={C.muted} align="center">swap the two: same picture → ÷ 2</Text>
      </Show>
      {/* line 5: two zeros */}
      <Show from={a(5, 0.05)} to={a(6, 0)} up>
        <Row4 s="ab00" ks="ggaa" y={170} />
        <T x={1100} y={190} tex={`a + b = ${cl(GRN, '17')}`} size={80} />
        <Chip x={500} y={500} text="9800" w={260} h={100} size={70} />
        <Chip x={860} y={500} text="8900" w={260} h={100} size={70} />
      </Show>
      <Show from={a(5, 0.45)} to={a(6, 0)} up>
        <Text x={960} y={640} w={1200} size={50} weight={800} color={C.muted} align="center">n + 1 =  9800 or 8900</Text>
      </Show>
      {/* line 6 */}
      <Show from={a(6, 0.05)} to={a(7, 0)} up>
        <Row4 s="a000" ks="gaaa" y={200} cx0={500} step={150} w={120} h={140} />
        <Chip x={1230} y={225} text="10000" w={300} h={100} size={70} k="d" />
        <XMark x={1090} y={270} from={a(6, 0.35)} size={84} />
        <XMark x={1670} y={290} from={a(6, 0.6)} size={84} />
        <Text x={960} y={520} w={1400} size={52} weight={800} color={C.muted} align="center">three or four 0s: not possible</Text>
      </Show>
      {/* line 7 */}
      <Show from={a(7, 0.1)} to={a(8, 0)} up>
        <T x={900} y={270} tex={`28 + 2 = ${cl(OK, '30')}`} size={130} center />
        <TickMark x={1440} y={330} from={a(7, 0.5)} size={110} />
        <div style={{ position: 'absolute', left: 760, top: 500, whiteSpace: 'nowrap', fontSize: 52, fontWeight: 800, color: RED }}>
          <span style={{ position: 'relative', display: 'inline-block', marginRight: 24, padding: '0 14px' }}>
            7 9
            <Cross x={0} y={0} w={110} h={60} />
          </span>
          fake: none here
        </div>
      </Show>
      {/* line 8 */}
      <Show from={a(8, 0.1)} up>
        <div style={{ position: 'absolute', left: 150, top: 300, width: 740, height: 300, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `5px solid ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 58, fontWeight: 900, padding: 30, lineHeight: 1.25 }}>
          List:<br />short cases
        </div>
      </Show>
      <Show from={a(8, 0.45)} up>
        <div style={{ position: 'absolute', left: 1030, top: 300, width: 740, height: 300, boxSizing: 'border-box', borderRadius: 30, background: C.card, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 58, fontWeight: 900, padding: 30, lineHeight: 1.25 }}>
          Dots and dividers:<br />long lists
        </div>
      </Show>
    </>
  );
};

/** One of the two fixed dots flying into tray a (k = 0) or c (k = 1) and staying there. */
const FlyDot: React.FC<{ k: number; from: number }> = ({ k, from }) => {
  const f = useCurrentFrame();
  const p = ease(f, from, 24);
  const sx = k === 0 ? SX(0) : SX(7);
  const tx = (k === 0 ? TRAYX[0] : TRAYX[2]) - 100;
  return <Dot x={sx + (tx - sx) * p} y={DY + (250 - DY) * p} r={40 - 14 * p} />;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const lit = f < a(1, 0) ? 2 : f < a(2, 0) ? 2 : f < a(3, 0) ? 0 : f < a(4, 0) ? 1 : 4;
  const marks: Record<number, 'x' | 'ok'> = {};
  if (f >= a(2, 0.2)) marks[0] = 'x';
  if (f >= a(3, 0.7)) marks[1] = 'x';
  if (f >= a(1, 0.6)) marks[2] = 'x';
  if (f >= a(3, 0.9)) marks[3] = 'ok';
  if (f >= a(4, 0.7)) marks[4] = 'x';
  return (
    <>
      <ChoiceRow x={545} y={110} lit={lit} marks={marks} />
      {/* C */}
      <Show from={a(0, 0.15)} to={a(1, 0)} up>
        <Text x={400} y={330} w={1200} size={64} weight={900} color={VIO}>one 9: 28 <span style={{ color: OK }}>✓</span></Text>
        <div style={{ position: 'absolute', left: 400, top: 470, fontSize: 64, fontWeight: 900, color: C.muted, border: `5px dashed ${C.muted}`, borderRadius: 20, padding: '4px 30px' }}>two 9s: ?</div>
      </Show>
      <Show from={a(1, 0.1)} to={a(2, 0)} up>
        <Row4 s="8899" ks="nnaa" y={290} cx0={410} step={120} w={100} h={130} />
        <T x={880} y={300} tex="\to" size={80} />
        <Row4 s="8900" ks="ngaa" y={290} cx0={1130} step={120} w={100} h={130} />
        <T x={960} y={520} tex={`34 \\to 17`} size={96} center />
        <TickMark x={1640} y={540} from={a(1, 0.5)} size={90} />
      </Show>
      {/* A */}
      <Show from={a(2, 0.1)} to={a(3, 0)} up>
        <Chip x={560} y={330} text="8899" w={300} h={110} size={72} k="o" />
        <Chip x={920} y={330} text="9799" w={300} h={110} size={72} k="o" />
        <T x={960} y={520} tex={`${cl(VIO, '2')} \\text{ numbers}`} size={88} center />
      </Show>
      {/* B */}
      <Show from={a(3, 0.1)} to={a(4, 0)} up>
        <T x={960} y={330} tex={f < a(3, 0.6) ? `28 ${cl(RED, M)} 2 = 26` : `28 ${cl(OK, '+')} 2 = ${cl(OK, '30')}`} size={120} center />
        <Show from={a(3, 0.6)} up>
          <Text x={960} y={520} w={1200} size={52} weight={800} color={C.muted} align="center">add the two, don't take them away</Text>
        </Show>
      </Show>
      {/* E */}
      <Show from={a(4, 0.0)} up>
        <Chip x={540} y={290} text="7999" w={340} h={130} size={84} k="d" />
        <Chip x={1040} y={290} text="9999" w={340} h={130} size={84} k="d" />
        <Cross x={540} y={290} w={340} h={130} />
        <Cross x={1040} y={290} w={340} h={130} />
      </Show>
      <Show from={a(4, 0.35)} up>
        <T x={960} y={f >= a(5, 0.0) ? 690 : 500} tex={`30 + 2 = ${cl(RED, '32')}`} size={96} center />
      </Show>
      <Show from={a(5, 0.1)} up>
        <T x={710} y={450} tex="7999 \to 8000" size={50} center />
        <T x={710} y={535} tex={`34 \\to 8`} size={72} center />
        <T x={1210} y={450} tex="9999 \to 10000" size={50} center />
        <T x={1210} y={535} tex={`36 \\to 1`} size={72} center />
      </Show>
      <XMark x={915} y={575} from={a(5, 0.35)} size={70} />
      <XMark x={1415} y={575} from={a(5, 0.65)} size={70} />
    </>
  );
};

// ---------- variant ----------

const VQ = (
  <>
    For how many four-digit numbers <Tex tex="n" size={54} /> is the sum of the digits of <Tex tex="n" size={54} /> <span style={{ color: RED, fontWeight: 900 }}>three times</span> the sum of the digits of <Tex tex="n + 1" size={54} />?
  </>
);

const Variant: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <Text x={110} y={260} w={1700} size={62} weight={700} style={fadeUp(f, 4, 12)}>{VQ}</Text>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Text x={90} y={130} w={1040} size={52} weight={700} style={fadeUp(f, 4)}>{VQ}</Text>
      <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const barOn = f < a(2, 0);
  const left = tw(f, [[0, 80], [a(5, 0), 260]]);
  const lost = tw(f, [[0, 160], [a(5, 0), 520]]);
  const rowsOn = f >= a(2, 0) && f < a(4, 0);
  return (
    <>
      {/* bar: lines 0-1 and 5 */}
      <Show from={0} to={a(2, 0)}>
        <Bar y={barOn ? 470 : 470} left={left} lost={lost} />
      </Show>
      <Show from={a(5, 0)}>
        <Bar y={470} left={left} lost={lost} labelLeft="" labelLost="" />
      </Show>
      <Show from={a(0, 0.5)} to={a(1, 0)} up>
        <T x={960} y={250} tex={`${cl(RED, '\\text{lost}')} = 2 \\times ${cl(GRN, '\\text{left}')}`} size={96} center />
      </Show>
      <Show from={a(1, 0.1)} to={a(2, 0)} up>
        <T x={960} y={230} tex={`${cl(RED, '8')} = 2 \\times ${cl(GRN, '4')}`} size={96} center />
        <T x={960} y={650} tex={`8 + 4 = ${cl(VIO, '12')}`} size={96} center />
      </Show>
      {/* line 2 */}
      <Show from={a(2, 0.05)} to={a(4, 0)}>
        <Row4 s="abc9" ks="ggga" y={170} />
        <T x={1100} y={160} tex={`12 ${M} 9 = 3`} size={76} />
        <T x={1100} y={270} tex={`a + b + c = ${cl(VIO, '3')}`} size={76} />
      </Show>
      {rowsOn && (
        <>
          {[
            { lab: 'a = 1', nums: ['1029', '1119', '1209'], n: '3', y: 440, from: a(3, 0.1) },
            { lab: 'a = 2', nums: ['2019', '2109'], n: '2', y: 550, from: a(3, 0.4) },
            { lab: 'a = 3', nums: ['3009'], n: '1', y: 660, from: a(3, 0.7) },
          ].map((r) => (
            <div key={r.lab} style={{ opacity: ease(f, r.from, 10) }}>
              <Text x={110} y={r.y + 4} w={250} size={56} weight={900} color={VIO}>{r.lab}</Text>
              {r.nums.map((c, i) => (
                <Chip key={c} x={380 + i * 210} y={r.y} text={c} w={190} h={84} size={54} />
              ))}
              <Pill x={1060} y={r.y + 4} text={r.n} size={52} />
            </div>
          ))}
        </>
      )}
      {/* line 4 */}
      <Show from={a(4, 0.1)} to={a(5, 0)} up>
        <T x={960} y={260} tex={`17 = 2 \\times\\ ?`} size={120} center />
        <Text x={960} y={470} w={1000} size={80} weight={900} color={RED} align="center">odd!</Text>
      </Show>
      <Show from={0} to={a(5, 0)}>
        <XMark x={1500} y={310} from={a(4, 0.5)} size={100} />
      </Show>
      {/* line 5 */}
      <Show from={a(5, 0.05)} up>
        <T x={960} y={100} tex={`26 = 2 \\times 13`} size={70} center />
        <T x={960} y={190} tex={`26 + 13 = 39 > 36`} size={70} center />
      </Show>
      <Line36 y0={440} y1={650} from={a(5, 0.3)} />
      <XMark x={BX + 780 + 140} y={525} from={a(5, 0.5)} size={80} />
      <Show from={a(5, 0.62)} up>
        <T x={960} y={700} tex={`9999 \\to 10000 \\qquad 36 \\to 1`} size={64} center />
      </Show>
      <XMark x={1500} y={730} from={a(5, 0.85)} size={70} />
      {/* line 6 */}
      <Show from={a(6, 0.0)} up>
        <div style={{ position: 'absolute', inset: 0, background: C.bg }} />
      </Show>
      <Show from={a(6, 0.0)} to={a(6, 0.7)} up>
        <T x={960} y={300} tex={`3 + 2 + 1 = ${cl('transparent', '6')}`} size={140} center />
      </Show>
      <Show from={a(6, 0.7)}>
        <T x={960} y={300} tex={`3 + 2 + 1 = ${cl(OK, '6')}`} size={140} center />
      </Show>
      <Confetti x={960} y={620} start={a(6, 0.96)} seed={11} />
      <Answer x={960} y={620} value="6" start={a(6, 0.94)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const flip = f >= a(0, 0.45);
  const steps = [
    ['1', 'nines at the end', a(1, 0.1)],
    ['2', 'digit sum', a(1, 0.45)],
    ['3', 'digits in front', a(1, 0.75)],
  ] as const;
  return (
    <>
      <Row4 s="2349" ks="nnna" y={120} cx0={600} step={150} w={120} h={140} />
      <Row4 s={flip ? '2350' : '????'} ks={flip ? 'nnga' : 'dddd'} y={340} cx0={600} step={150} w={120} h={140} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 440 280 V 330" stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none" />
        <polygon points="440,344 420,312 460,312" fill={VIO} />
      </svg>
      <Text x={340} y={265} w={90} size={50} weight={900} color={VIO}>+1</Text>
      <Show from={a(0, 0.45)} up>
        <T x={1130} y={310} tex={`${cl(RED, `${M}9`)} + ${cl(GRN, '1')}`} size={80} />
      </Show>
      {steps.map(([n, t, from]) => (
        <Show key={n} from={from} up>
          <div style={{ position: 'absolute', left: 430, top: 540 + (Number(n) - 1) * 100, whiteSpace: 'nowrap', fontSize: 62, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 28 }}>
            <span style={{ width: 80, height: 80, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52 }}>{n}</span>
            {t}
          </div>
        </Show>
      ))}
      <SignOff start={a(2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-drop': SolDrop,
  'sol1-half': SolHalf,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol2-back': Sol2Back,
  'sol2-dots': Sol2Dots,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four blank tiles over a full bar, +1, four blank tiles over a half bar with a ghost of the missing half. No digits, no answer.
export const Thumb: React.FC = () => {
  const tiles = (y: number) =>
    range(4).map((i) => <rect key={i} x={14 + i * 166} y={y} width={150} height={104} rx={22} fill={C.violetSoft} stroke={VIO} strokeWidth={8} />);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Where Did', <span key="d">It <span style={{ color: C.red }}>Go?</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {tiles(20)}
        <rect x={14} y={150} width={640} height={60} rx={16} fill={AMB} />
        <path d="M 120 236 V 322" stroke={VIO} strokeWidth={10} strokeLinecap="round" fill="none" />
        <polygon points="120,342 96,304 144,304" fill={VIO} />
        <text x={160} y={286} fontSize={72} fontWeight={900} fill={VIO} fontFamily={NUNITO} dominantBaseline="central">+1</text>
        {tiles(370)}
        <rect x={14} y={500} width={320} height={60} rx={16} fill={AMB} />
        <rect x={338} y={500} width={316} height={60} rx={16} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="16 12" />
      </svg>
    </ThumbFrame>
  );
};
