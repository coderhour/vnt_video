import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-which-bases-divide';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // m = 2b + 3
const AMB = C.amber; // a term being removed
const GRN = C.primary; // constants that survive
const OK = C.green;
const RED = C.red;
const r = String.raw;
const pc = (s: string) => r`{\color{#7b61ff}${s}}`; // purple tex
const gc = (s: string) => r`{\color{#0cc281}${s}}`;
const ac = (s: string) => r`{\color{#f59f0a}${s}}`;
const M = pc('m');
const T = (s: string, size = 48, color?: string) => <Tex tex={s} size={size} color={color} />;
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

/** Absolutely placed block: fades up at `start`, optionally out at `out`, dims at `dim`, strikes at `strike`. */
const Box: React.FC<{ x: number; y: number; start: number; out?: number; dim?: number; strike?: number; sc?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, out, dim, strike, sc = RED, center, w = 1800, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)) * (dim === undefined ? 1 : fadeTo(f, dim, 0.3, 10));
  if (o <= 0) return null;
  const p = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: center ? x - w / 2 : x, top: y, width: center ? w : undefined, textAlign: 'center', whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      <span style={{ position: 'relative', display: 'inline-block' }}>
        {children}
        {p > 0 && <span style={{ position: 'absolute', left: -8, top: '50%', height: 9, width: `calc(${p * 100}% + 16px)`, marginTop: -4, background: sc, borderRadius: 5 }} />}
      </span>
    </div>
  );
};
type EP = { w?: number; x: number; y: number; start: number; tex: string; size?: number; color?: string; center?: boolean; out?: number; dim?: number; strike?: number; sc?: string };
const E: React.FC<EP> = ({ tex, size = 56, color, ...p }) => <Box {...p}>{T(tex, size, color)}</Box>;

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string }> = ({ x, y, w, h, start, out, border }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, opacity: o }} />;
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 42, out, center, children }) => (
  <Box x={x} y={y} start={start} out={out} center={center}>
    <div style={{ background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 10 }}>{children}</div>
  </Box>
);
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; out?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.muted, size = 38, out, center, children }) => (
  <Box x={x} y={y} start={start} out={out} center={center}>
    <div style={{ fontSize: size, fontWeight: 800, color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 22px', background: C.card }}>{children}</div>
  </Box>
);
const Swap: React.FC<{ x: number; y: number; start: number; tex: string; out?: number }> = ({ x, y, start, tex, out }) => (
  <Box x={x} y={y} start={start} out={out}>
    <div style={{ background: PUR, color: '#fff', borderRadius: 24, padding: '8px 30px', fontSize: 52, fontWeight: 900 }}>{T(tex, 56)}</div>
  </Box>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['51', '117', '126', '128', '132'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; okAt?: number }> = ({ x, y, start, size = 64, okAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const good = i === 4 && okAt !== undefined && f >= okAt;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: good ? OK : C.card, color: good ? '#fff' : C.ink, borderRadius: 20, padding: '10px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: good ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figure A: place-value columns ----------
const DigitBox: React.FC<{ x: number; y: number; d: string; start: number; color?: string; dim?: number }> = ({ x, y, d, start, color = C.ink, dim }) => (
  <Box x={x - 100} y={y - 75} start={start} dim={dim}>
    <div style={{ width: 200, height: 150, boxSizing: 'border-box', background: C.card, border: `6px solid ${color === C.ink ? C.line : color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color }}>{d}</div>
  </Box>
);
const SubB: React.FC<{ x: number; y: number; start: number; out?: number }> = ({ x, y, start, out }) => (
  <E x={x} y={y} start={start} out={out} tex="_b" size={80} />
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sw = ease(f, c(1, 0.05), 14);
  const rem = pop(f, c(0, 0.55), 30);
  const top = 1 - ease(f, c(1, 0.2), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: (1 - sw) * top }}>{T(r`10103 \div 23`, 200)}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: sw * top, transform: `translateX(${(1 - sw) * -20}px)` }}>{T(r`10103_b \div ${pc('23_b')}`, 200)}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontSize: 100, fontWeight: 900, color: RED, opacity: (1 - sw) * Math.min(1, rem) * top, transform: `scale(${0.6 + 0.4 * rem})` }}>remainder 6</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.ink, opacity: sw * top }}>remainder ?</div>
      <div style={{ opacity: ease(f, c(1, 0.2), 14) }}>
        <Panel x={120} y={110} w={1680} h={270} start={-20} />
        <div style={{ position: 'absolute', left: 170, top: 135, width: 1580, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>
          What is the sum of all integers {T(r`b \ge 4`, 56)} for which the base-{T('b', 56)} number {T('10103_b', 56)} is divisible by the base-{T('b', 56)} number {T(pc('23_b'), 56)}?
        </div>
      </div>
      <Box x={360} y={640} start={c(1, 0.5)}><div style={{ background: C.card, borderRadius: 28, padding: '14px 50px', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', width: 560, textAlign: 'center' }}>a few</div></Box>
      <Box x={1000} y={640} start={c(1, 0.6)}><div style={{ background: C.card, borderRadius: 28, padding: '14px 0', fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', width: 560, textAlign: 'center', boxSizing: 'border-box', whiteSpace: 'nowrap' }}>endlessly many</div></Box>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Panel x={120} y={110} w={1680} h={270} start={-20} />
      <div style={{ position: 'absolute', left: 170, top: 135, width: 1580, fontSize: 56, fontWeight: 700, lineHeight: 1.5 }}>
        What is the <Mark on={c(1, 0.4)}>sum of all</Mark> integers <Mark on={c(0, 0.75)}>{T(r`b \ge 4`, 56)}</Mark> for which the base-{T('b', 56)} number <Mark on={c(0, 0.5)}>{T('10103_b', 56)}</Mark> is <Mark on={c(1, 0.7)}>divisible</Mark> by the base-{T('b', 56)} number <Mark on={c(0, 0.6)}>{T(pc('23_b'), 56)}</Mark>?
      </div>
      <ChoiceRow x={160} y={600} size={72} start={(i) => (i < 3 ? c(3, 0.45 + 0.15 * i) : c(4, 0.35 + 0.2 * (i - 3)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = [460, 660, 860, 1060, 1260];
  const HD = [r`b^4`, r`b^3`, r`b^2`, r`b`, r`1`];
  const D = ['1', '0', '1', '0', '3'];
  return (
    <>
      {X.map((x, i) => (
        <E key={`h${i}`} x={x} y={175} center w={200} start={c(0, 0.08 + 0.15 * (4 - i))} tex={HD[i]} size={64} color={C.muted} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Chip key={`x${i}`} x={X[i] + 100} y={92} center start={c(0, 0.2 + 0.15 * (3 - i))} color={PUR} size={34}>
          ×b
        </Chip>
      ))}
      {X.map((x, i) => (
        <DigitBox key={i} x={x} y={330} d={D[i]} start={4 + i * 2} dim={i === 1 || i === 3 ? c(2, 0.15) : undefined} />
      ))}
      <SubB x={1380} y={290} start={4} />
      <DigitBox x={1060} y={580} d="2" start={c(1, 0.1)} color={PUR} />
      <DigitBox x={1260} y={580} d="3" start={c(1, 0.1)} color={PUR} />
      <SubB x={1380} y={540} start={c(1, 0.1)} />
      <E x={120} y={540} start={c(1, 0.35)} tex={r`${pc('23_b')} = ${pc('2b + 3')}`} size={64} />
      <E x={960} y={662} center start={c(2, 0.2)} tex={r`10103_b = b^4 + b^2 + 3`} size={58} />
      <Box x={960} y={745} center start={c(3, 0.15)}>
        <div style={{ background: C.card, borderRadius: 999, padding: '8px 44px', fontSize: 46, fontWeight: 900, border: `5px solid ${GRN}` }}>find EVERY base → add them</div>
      </Box>
    </>
  );
};

const QSMALL = (
  <>
    Sum of all {T(r`b \ge 4`, 50)} with {T('10103_b', 50)} divisible by {T(pc('23_b'), 50)}?
  </>
);
const Pause1: SceneComponent = () => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, fontSize: 50, fontWeight: 800, lineHeight: 1.5, ...fadeUp(f, 6) }}>{QSMALL}</div>
      <ChoiceRow x={120} y={420} size={50} start={() => 10} />
    </>
  );
};
const PauseScene: React.FC<{ scene: Scene; q: React.ReactNode }> = ({ scene, q }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 150, width: 1000, fontSize: 50, fontWeight: 800, lineHeight: 1.5, ...fadeUp(f, 6) }}>{q}</div>
      <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
    </>
  );
};
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Pause1 scene={scene} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <PauseScene scene={scene} q={<>Sum of all bases {T(r`b \ge 6`, 50)} with {T('1000_b', 50)} divisible by {T(pc('25_b'), 50)}?</>} />
);

const Card2: React.FC<{ x: number; y: number; w: number; start: number; out?: number; head: React.ReactNode; color: string; ok: boolean; rows: string[]; r0: number }> = ({ x, y, w, start, out, head, color, ok, rows, r0 }) => (
  <>
    <Panel x={x} y={y} w={w} h={430} start={start} out={out} border={color} />
    <Box x={x + 36} y={y + 24} start={start + 4} out={out}>
      <div style={{ fontSize: 56, fontWeight: 900, color }}>{head}</div>
    </Box>
    {rows.map((t, i) => (
      <E key={i} x={x + 36} y={y + 120 + i * 92} start={r0 + i * 22} out={out} tex={t} size={50} color={i === 2 ? (ok ? C.green : RED) : undefined} />
    ))}
    <Box x={x + w - 130} y={y + 24} start={r0 + 60} out={out}>
      <svg width={80} height={80} viewBox="0 0 80 80">
        <circle cx={40} cy={40} r={40} fill={ok ? C.green : RED} />
        {ok ? <path d="M20 42 L34 56 L60 26" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M24 24 L56 56 M56 24 L24 56" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" />}
      </svg>
    </Box>
  </>
);

const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o4 = c(3, 0);
  const run = ease(f, c(2, 0.05), 80);
  return (
    <>
      <Card2 x={100} y={130} w={880} start={c(0, 0)} out={o4} head="base 4" color={OK} ok r0={c(0, 0.2)} rows={[r`10103_4 = 256 + 16 + 3 = 275`, r`23_4 = 2\cdot 4 + 3 = 11`, r`275 = 11 \times 25`]} />
      <Card2 x={1010} y={130} w={820} start={c(1, 0)} out={o4} head="base 5" color={RED} ok={false} r0={c(1, 0.2)} rows={[r`625 + 25 + 3 = 653`, r`23_5 = 13`, r`653 = 13 \times 50 + 3`]} />
      {[6, 7, 8, 9].map((b, i) => {
        const o = ease(f, c(2, 0.02 + 0.08 * i), 10) * (1 - ease(f, c(2, 0.75), 14));
        return (
          <div key={b} style={{ position: 'absolute', left: 140 + i * 170 + run * 700, top: 650, opacity: o, background: C.card, color: C.muted, borderRadius: 24, padding: '8px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            base {b}
          </div>
        );
      })}
      <Box x={1560} y={650} start={c(2, 0.2)} out={c(2, 0.75)}><div style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>…</div></Box>
      <E x={960} y={160} center start={o4 + 6} tex={r`${M} = 2b + 3`} size={84} />
      <E x={960} y={330} center start={o4 + 20} tex={r`N = b^4 + b^2 + 3`} size={84} />
      <Box x={960} y={540} center start={c(3, 0.5)}>
        <div style={{ fontSize: 72, fontWeight: 900 }}>When does {T(M, 76)} divide {T('N', 76)}?</div>
      </Box>
    </>
  );
};

const SolRules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sl = ease(f, c(0, 0.45), 30);
  const blocks = range(4);
  return (
    <>
      <Panel x={100} y={120} w={850} h={570} start={4} />
      <Panel x={980} y={120} w={850} h={570} start={c(1, 0)} />
      <E x={140} y={150} start={8} tex={r`\pm\ \text{any multiple of}\ ${M}`} size={56} />
      <Stage>
        {blocks.map((i) => {
          const gone = i === 1;
          const x = 150 + i * 150 - (i > 1 ? sl * 150 : 0);
          const y = 360 - (gone ? sl * 190 : 0);
          return <rect key={i} x={x} y={y} width={138} height={100} rx={14} fill={PUR} opacity={ease(f, 10 + i * 3, 10) * (gone ? 1 - sl : 1)} />;
        })}
        <rect x={150 + 4 * 150 - sl * 150} y={360} width={110} height={100} rx={14} fill={AMB} opacity={ease(f, 22, 10)} />
      </Stage>
      <E x={219} y={470} center start={c(0, 0.15)} tex={M} size={52} />
      <Box x={805 - sl * 150} y={480} center start={c(0, 0.25)}><div style={{ fontSize: 38, fontWeight: 800, color: AMB }}>leftover</div></Box>
      <Tag x={330} y={600} start={c(0, 0.75)} color={GRN}>same remainder</Tag>
      <E x={1020} y={150} start={c(1, 0.05)} tex={r`\times\, 2`} size={56} />
      <E x={1080} y={300} start={c(1, 0.2)} tex={r`2b`} size={90} />
      <Tag x={1070} y={420} start={c(1, 0.3)} color={AMB}>even</Tag>
      <E x={1290} y={300} start={c(1, 0.45)} tex={r`+\,3`} size={90} />
      <E x={1500} y={300} start={c(1, 0.6)} tex={r`\to\ ${M}`} size={90} />
      <Tag x={1560} y={420} start={c(1, 0.7)} color={PUR}>odd</Tag>
      <Box x={1080} y={530} start={c(2, 0.1)} strike={c(2, 0.45)} sc={AMB}><span style={{ fontSize: 80, fontWeight: 900, color: C.muted }}>2</span></Box>
      <Box x={1170} y={520} start={c(2, 0.1)}><span style={{ fontSize: 80 }}>{T(r`\times\ N`, 90)}</span></Box>
      <Tag x={1450} y={530} start={c(2, 0.3)} color={PUR}>m (odd)</Tag>
      <E x={140} y={735} start={c(2, 0.55)} tex={r`${M} \mid 2N \iff ${M} \mid N`} size={64} />
    </>
  );
};

// ---------- figure B: the chop ladder ----------
type Chop = { pre: string; mv1: string; preB: string; mvB: string; A: string[]; B: string[]; R: string[]; lead: number; grey: string };
const CHOPS: Chop[] = [
  { pre: r`2N =`, mv1: r`\times 2`, preB: r`b^3\!\cdot\! ${M} =`, mvB: r`-\ b^3\!\cdot\! ${M}`, A: ['2b^4', '', '+2b^2', '', '+6'], B: ['2b^4', '+3b^3', '', '', ''], R: ['', '-3b^3', '+2b^2', '', '+6'], lead: 0, grey: r`-3b^3 + 2b^2 + 6` },
  { pre: '', mv1: r`\times 2`, preB: r`3b^2\!\cdot\! ${M} =`, mvB: r`+\ 3b^2\!\cdot\! ${M}`, A: ['', '-6b^3', '+4b^2', '', '+12'], B: ['', '+6b^3', '+9b^2', '', ''], R: ['', '', '13b^2', '', '+12'], lead: 1, grey: r`13b^2 + 12` },
  { pre: '', mv1: r`\times 2`, preB: r`13b\!\cdot\! ${M} =`, mvB: r`-\ 13b\!\cdot\! ${M}`, A: ['', '', '26b^2', '', '+24'], B: ['', '', '26b^2', '+39b', ''], R: ['', '', '', '-39b', '+24'], lead: 2, grey: r`-39b + 24` },
  { pre: '', mv1: r`\times 2`, preB: r`39\!\cdot\! ${M} =`, mvB: r`+\ 39\!\cdot\! ${M}`, A: ['', '', '', '-78b', '+48'], B: ['', '', '', '+78b', '+117'], R: ['', '', '', '', '165'], lead: 3, grey: r`165` },
];
const COLX = [840, 1040, 1240, 1440, 1640];
const YA = 360, YB = 480, YR = 620;
type Timing = { k: number; tA?: number; tB?: number; tX?: number; tR?: number; toGrey?: number; grey?: boolean; tP?: number };
const ChopBlock: React.FC<Timing> = ({ k, tA = -999, tB = -999, tX = 99999, tR = -999, toGrey, grey, tP }) => {
  const f = useCurrentFrame();
  const d = CHOPS[k];
  const full = grey ? 0 : toGrey === undefined ? 1 : 1 - ease(f, toGrey, 12);
  const gOp = grey ? 1 : toGrey === undefined ? 0 : ease(f, toGrey + 6, 12);
  const cancel = ease(f, tX, 10);
  const gone = 1 - 0.65 * ease(f, tX + 16, 10); // cancelled terms stay, dimmed + struck
  const big = k === 3;
  const cell = (row: string[], y: number, t0: number, isRes: boolean) =>
    row.map((tx, j) => {
      if (!tx) return null;
      const lead = !isRes && j === d.lead;
      const s = fadeUp(f, isRes ? tR + 4 * j : t0);
      const o = (s.opacity as number) * (lead ? gone : 1) * full;
      if (o <= 0) return null;
      const isBig = big && isRes;
      return (
        <div key={`${y}-${j}`} style={{ position: 'absolute', left: COLX[j] - 100, top: y - (isBig ? 14 : 0), width: 200, textAlign: 'center', whiteSpace: 'nowrap', transform: `${s.transform} scale(${isBig ? 0.6 + 0.4 * pop(f, tR, 30) : 1})`, opacity: o }}>
          {lead && <div style={{ position: 'absolute', left: 10, right: 10, top: 6, bottom: 0, background: AMB, opacity: 0.28 * cancel, borderRadius: 16 }} />}
          <span style={{ position: 'relative' }}>{T(tx, isBig ? 110 : 60, isBig ? OK : isRes ? (j === 4 ? GRN : C.ink) : lead && cancel > 0.5 ? AMB : C.ink)}</span>
          {lead && cancel > 0 && <div style={{ position: 'absolute', left: 30, top: 42, height: 8, width: `${cancel * 140}px`, background: AMB, borderRadius: 4 }} />}
        </div>
      );
    });
  const pill = (y: number, t: number, tex: string) => {
    const s = fadeUp(f, t);
    const o = (s.opacity as number) * full;
    return o > 0 ? (
      <div style={{ position: 'absolute', left: 120, top: y - 4, width: 320, textAlign: 'center', opacity: o, transform: s.transform }}>
        <span style={{ display: 'inline-block', background: C.card, border: `6px solid ${AMB}`, borderRadius: 999, padding: '4px 30px' }}>{T(tex, 48)}</span>
      </div>
    ) : null;
  };
  const pre = (y: number, t: number, tex: string) => {
    const s = fadeUp(f, t);
    const o = (s.opacity as number) * full;
    return tex && o > 0 ? <div style={{ position: 'absolute', left: 470, top: y, width: 270, textAlign: 'right', opacity: o, transform: s.transform }}>{T(tex, 52)}</div> : null;
  };
  const ring = tP === undefined ? 0 : win(f, tP, tP + 24);
  return (
    <>
      {gOp > 0 && (
        <div style={{ position: 'absolute', left: 480, top: 128 + k * 64, opacity: gOp, whiteSpace: 'nowrap' }}>{T(d.grey, 48, '#5b6475')}</div>
      )}
      {pill(YA + 6, tA, d.mv1)}
      {pre(YA + 4, tA, d.pre)}
      {cell(d.A, YA, tA, false)}
      {ring > 0 && <div style={{ position: 'absolute', left: COLX[1] - 86, top: YA + 8, width: 52, height: 52, borderRadius: '50%', border: `7px solid ${AMB}`, opacity: ring, transform: `scale(${1 + 0.4 * (1 - ring)})` }} />}
      {pill(YB + 6, tB, d.mvB)}
      {pre(YB + 4, tB, d.preB)}
      {cell(d.B, YB, tB, false)}
      <Stage>
        <line x1={760} y1={YR - 22} x2={1760} y2={YR - 22} stroke={C.ink} strokeWidth={5} strokeLinecap="round" opacity={ease(f, tB + 6, 10) * full} />
      </Stage>
      {cell(d.R, YR, tR, true)}
    </>
  );
};
const MPill: React.FC<{ start?: number }> = ({ start = 4 }) => <Chip x={1330} y={120} start={start} color={PUR} size={46}>{T(r`m = 2b + 3`, 50)}</Chip>;

const Chop1: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <MPill />
      <ChopBlock k={0} tA={c(0, 0.1)} tB={c(1, 0.15)} tX={c(1, 0.6)} tR={c(1, 0.72)} toGrey={c(2, 0)} />
      <ChopBlock k={1} tA={c(2, 0.12)} tB={c(2, 0.6)} tX={c(3, 0.25)} tR={c(3, 0.42)} tP={c(2, 0.35)} />
    </>
  );
};
const Chop2: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <MPill start={-20} />
      <ChopBlock k={0} grey />
      <ChopBlock k={1} tA={-99} tB={-99} tX={-99} tR={-99} toGrey={2} />
      <ChopBlock k={2} tA={c(0, 0.15)} tB={c(0, 0.35)} tX={c(0, 0.5)} tR={c(0, 0.6)} toGrey={c(1, 0.2)} />
      <ChopBlock k={3} tA={c(1, 0.3)} tB={c(1, 0.6)} tX={c(2, 0.08)} tR={c(2, 0.3)} />
    </>
  );
};

// ---------- figure C: divisor table ----------
const TX = 900, TY = 300, TS = 84;
const MS = [11, 15, 33, 55, 165];
const BS = [4, 6, 15, 26, 81];
const Table: React.FC<{ hs: number; mS: number[]; bS?: number[] }> = ({ hs, mS, bS }) => (
  <>
    <E x={1080} y={215} center w={400} start={hs} tex={r`${M} = 2b + 3`} size={52} />
    <E x={1560} y={215} center w={400} start={hs + 4} tex={r`b = (m - 3) \div 2`} size={48} />
    {MS.map((m, i) => (
      <Box key={m} x={TX} y={TY + i * TS} start={mS[i]}>
        <div style={{ width: 880, height: 80, boxSizing: 'border-box', background: C.card, borderRadius: 20, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }} />
      </Box>
    ))}
    {MS.map((m, i) => (
      <E key={`m${m}`} x={1080} y={TY + i * TS + 2} center w={300} start={mS[i]} tex={pc(String(m))} size={58} />
    ))}
    {bS &&
      MS.map((m, i) => (
        <E key={`b${m}`} x={1560} y={TY + i * TS + 2} center w={400} start={bS[i]} tex={r`\to\ \ ${gc(String(BS[i]))}`} size={58} />
      ))}
  </>
);
const PairCard: React.FC<{ x: number; y: number; w?: number; start: number; a: number; b: number; strikeA?: number; lit?: 'a' | 'b'; size?: number; out?: number }> = ({ x, y, w = 560, start, a, b, strikeA, lit, size = 60, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  const sp = strikeA === undefined ? 0 : ease(f, strikeA, 12);
  const litC = (k: 'a' | 'b') => (lit === k ? PUR : C.ink);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${lit ? PUR : C.line}`, borderRadius: 22, padding: '4px 0', textAlign: 'center', opacity: o, transform: s.transform, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.65 * sp }}>
        {T(String(a), size, litC('a'))}
        {sp > 0 && <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: C.muted, borderRadius: 4, transform: `scaleX(${sp})`, transformOrigin: 'left' }} />}
      </span>
      <span style={{ margin: '0 22px' }}>{T(r`\times`, size)}</span>
      {T(String(b), size, litC('b'))}
    </div>
  );
};
const PAIRS: [number, number][] = [[1, 165], [3, 55], [5, 33], [11, 15]];

const SolList: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const chk = ease(f, c(3, 0.55), 12);
  return (
    <>
      <E x={100} y={120} start={c(0, 0.1)} tex={r`${M} \mid N \iff ${M} \mid 165`} size={56} />
      <E x={100} y={215} start={c(1, 0.05)} tex={r`165 = 3 \times 5 \times 11`} size={56} />
      {PAIRS.map(([a, b], i) => (
        <PairCard key={a} x={100} y={330 + i * 112} w={560} start={c(1, 0.35 + 0.15 * i)} a={a} b={b} strikeA={a < 11 ? c(2, 0.45 + 0.1 * i) : undefined} />
      ))}
      <E x={900} y={120} start={c(2, 0.05)} tex={r`b \ge 4 \Rightarrow ${M} \ge 2\cdot 4 + 3 = 11`} size={50} />
      <Table hs={c(3, 0)} mS={MS.map((_, i) => c(3, 0.08 + 0.1 * i))} />
      <Box x={TX} y={745} start={c(3, 0.45)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `5px solid ${GRN}`, borderRadius: 24, padding: '6px 30px', fontSize: 50, fontWeight: 900 }}>
          <span style={{ opacity: chk }}>
            <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </span>
          a few
          <span style={{ fontSize: 40, color: PUR }}>5 values of m</span>
        </div>
      </Box>
    </>
  );
};

const SolSum: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const bS = [c(1, 0.3), c(1, 0.55), c(1, 0.8), c(2, 0.2), c(2, 0.65)];
  return (
    <>
      <E x={100} y={150} start={c(0, 0.15)} tex={r`b = (m - 3) \div 2`} size={64} />
      <E x={100} y={250} start={c(0, 0.5)} tex={r`${M} = 2b + 3`} size={56} />
      <Table hs={-20} mS={[-20, -20, -20, -20, -20]} bS={bS} />
      <E x={100} y={450} start={c(3, 0.1)} tex={r`4 + 6 + 15 + 26 + 81`} size={48} />
      <E x={650} y={450} start={c(3, 0.5)} tex={r`= ${gc('132')}`} size={48} />
      <ChoiceRow x={150} y={750} size={52} start={() => 4} okAt={c(3, 0.86)} />
      <Chime start={c(3, 0.88)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Idea: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={960} y={120} center start={c(0, 0.45)} tex={r`${M} = 2b + 3 \ \to\ 2b = ${M} - 3`} size={64} />
      <Swap x={420} y={215} start={c(1, 0.3)} tex={r`2b \rightsquigarrow -3`} />
      <Box x={900} y={225} start={c(1, 0.6)}><span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>ignoring multiples of m</span></Box>
      <E x={420} y={320} start={c(2, 0.15)} tex={r`(${M} - 3)^2 = ${M}^2 - 6${M} + ${gc('9')}`} size={64} />
      <Stage>
        <path d="M 815 408 Q 815 428 835 428 L 945 428 Q 965 428 965 448 Q 965 428 985 428 L 1095 428 Q 1115 428 1115 408" fill="none" stroke={PUR} strokeWidth={6} opacity={ease(useCurrentFrame(), c(2, 0.45), 10)} transform="translate(0 0)" />
      </Stage>
      <Tag x={965} y={460} center start={c(2, 0.5)} color={PUR} size={34}>multiple of m</Tag>
      <E x={1420} y={455} start={c(2, 0.8)} tex={r`${gc('9')} = (-3)^2`} size={52} />
      <E x={420} y={540} start={c(3, 0.05)} tex={r`b^4 = b \cdot b \cdot b \cdot b`} size={54} out={c(3, 0.3)} />
      <E x={420} y={540} start={c(3, 0.3)} tex={r`16\,b^4 = ${ac('2')}b \cdot ${ac('2')}b \cdot ${ac('2')}b \cdot ${ac('2')}b`} size={54} />
      <E x={420} y={630} start={c(3, 0.65)} tex={r`16N = 16b^4 + 16b^2 + 48`} size={60} />
      <E x={420} y={730} start={c(4, 0.15)} tex={r`16 = 2 \cdot 2 \cdot 2 \cdot 2`} size={56} />
      <Tag x={1180} y={742} start={c(4, 0.45)} color={GRN}>4 safe doublings</Tag>
    </>
  );
};

const Sol2Swap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={420} y={130} start={c(0, 0.3)} tex={r`16b^4 = (2b)^4`} size={60} />
      <E x={420} y={215} start={c(1, 0.1)} tex={r`16b^2 = 4(2b)^2`} size={56} />
      <E x={1100} y={215} start={c(1, 0.5)} tex={r`16 \cdot 3 = 48`} size={56} />
      <E x={960} y={310} center start={c(1, 0.8)} tex={r`16N = (2b)^4 + 4(2b)^2 + 48`} size={64} />
      <Swap x={120} y={416} start={c(2, 0.05)} tex={r`2b \rightsquigarrow -3`} />
      <E x={780} y={410} start={c(2, 0.1)} tex={r`(-3)^4 + 4(-3)^2 + 48`} size={64} />
      <E x={780} y={505} start={c(2, 0.6)} tex={r`81 + 36 + 48`} size={64} />
      <E x={780} y={600} start={c(3, 0.1)} tex={r`= ${gc('165')}`} size={74} />
      {BS.map((b, i) => (
        <Chip key={b} x={1250 + i * 110} y={612} start={c(3, 0.45 + 0.08 * i)} color={GRN} size={40}>{b}</Chip>
      ))}
      <Panel x={120} y={690} w={800} h={110} start={c(4, 0.1)} />
      <Panel x={980} y={690} w={800} h={110} start={c(4, 0.45)} />
      <E x={160} y={712} start={c(4, 0.15)} tex={r`\text{Chop: like long division}`} size={46} />
      <E x={1020} y={712} start={c(4, 0.5)} tex={r`\text{Swap: fast for big powers}`} size={46} />
    </>
  );
};

// ---------- traps ----------
const TRAPS = [
  { c: 'A', v: '51', eq: r`4 + 6 + 15 + 26 = 51`, lost: 4, pair: 0, lit: 'b' as const },
  { c: 'B', v: '117', eq: r`4 + 6 + 26 + 81 = 117`, lost: 2, pair: 2, lit: 'b' as const },
  { c: 'C', v: '126', eq: r`4 + 15 + 26 + 81 = 126`, lost: 1, pair: 3, lit: 'b' as const },
  { c: 'D', v: '128', eq: r`6 + 15 + 26 + 81 = 128`, lost: 0, pair: -1, lit: 'b' as const },
];
const Traps: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      {TRAPS.map((t, i) => {
        const s = c(i, 0.04);
        const out = i < 3 ? c(i + 1, 0) - 4 : undefined;
        return (
          <Fragment key={i}>
            <Box x={120} y={130} start={s} out={out}>
              <div style={{ background: RED, color: '#fff', borderRadius: 28, padding: '6px 40px', fontSize: 78, fontWeight: 900 }}>
                {t.c} · {t.v}
              </div>
            </Box>
            <E x={120} y={270} start={c(i, 0.18)} out={out} tex={t.eq} size={64} />
            {BS.map((b, j) => (
              <Box key={b} x={120 + j * 150} y={420} start={c(i, 0.32 + 0.04 * j)} out={out} strike={j === t.lost ? c(i, 0.55) : undefined} sc={RED}>
                <div style={{ width: 120, textAlign: 'center', background: C.card, border: `6px solid ${j === t.lost ? RED : GRN}`, borderRadius: 22, fontSize: 56, fontWeight: 900, padding: '4px 0' }}>{b}</div>
              </Box>
            ))}
            <Box x={120 + t.lost * 150} y={530} start={c(i, 0.62)} out={out}><div style={{ width: 120, textAlign: 'center', fontSize: 40, fontWeight: 800, color: RED }}>lost</div></Box>
            {t.pair >= 0 &&
              PAIRS.map(([a, b], k) => (
                <PairCard key={k} x={1000} y={150 + k * 105} w={560} start={c(i, 0.3 + 0.08 * k)} out={out} a={a} b={b} lit={k === t.pair ? t.lit : undefined} />
              ))}
            {t.pair < 0 && (
              <>
                <Box x={1000} y={170} start={c(i, 0.35)} out={out}><span style={{ fontSize: 46, fontWeight: 800 }}>digits in base 4</span></Box>
                {[0, 1, 2, 3].map((d) => (
                  <Box key={d} x={1000 + d * 150} y={260} start={c(i, 0.45 + 0.06 * d)} out={out}>
                    <div style={{ width: 120, textAlign: 'center', background: d === 3 ? OK : C.card, color: d === 3 ? '#fff' : C.ink, border: `6px solid ${d === 3 ? OK : C.line}`, borderRadius: 22, fontSize: 70, fontWeight: 900, padding: '4px 0' }}>{d}</div>
                  </Box>
                ))}
              </>
            )}
          </Fragment>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = [660, 860, 1060, 1260];
  const HD = [r`b^3`, r`b^2`, r`b`, r`1`];
  const o1 = c(1, 0) - 4;
  return (
    <>
      <E x={960} y={240} center start={c(0, 0.45)} out={o1} tex={r`1000 \div 25 = 40`} size={170} />
      <Box x={960} y={470} center start={c(0, 0.6)} out={o1}><span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>in base ten</span></Box>
      {X.map((x, i) => (
        <E key={`h${i}`} x={x} y={175} center w={200} start={c(1, 0.05 + 0.1 * (3 - i))} tex={HD[i]} size={64} color={C.muted} />
      ))}
      {['1', '0', '0', '0'].map((d, i) => <DigitBox key={i} x={X[i]} y={330} d={d} start={c(1, 0.05)} />)}
      <SubB x={1380} y={290} start={c(1, 0.05)} />
      <DigitBox x={1060} y={580} d="2" start={c(1, 0.3)} color={PUR} />
      <DigitBox x={1260} y={580} d="5" start={c(1, 0.3)} color={PUR} />
      <SubB x={1380} y={540} start={c(1, 0.3)} />
      <E x={330} y={330} center w={400} start={c(1, 0.5)} tex={r`b \ge 6`} size={72} />
      <Box x={960} y={730} center start={c(1, 0.75)}>
        <div style={{ background: C.card, borderRadius: 999, padding: '8px 44px', fontSize: 50, fontWeight: 900, border: `5px solid ${GRN}` }}>sum of all bases = ?</div>
      </Box>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <E x={120} y={110} start={c(0, 0.15)} tex={r`${pc('25_b')} = ${pc('2b + 5')}`} size={64} />
      <Swap x={1150} y={100} start={c(0, 0.6)} tex={r`2b \rightsquigarrow -5`} />
      <Tag x={120} y={225} start={c(1, 0.1)} color={PUR} size={42}>2b + 5 is odd</Tag>
      <E x={560} y={215} start={c(1, 0.4)} tex={r`1000_b = b^3`} size={58} />
      <E x={1150} y={215} start={c(1, 0.65)} tex={r`8b^3 = (2b)^3`} size={58} />
      <E x={120} y={320} start={c(2, 0.15)} tex={r`(-5)^3 = -125`} size={64} />
      <E x={1000} y={320} start={c(2, 0.55)} tex={r`${pc('2b + 5')} \mid 125`} size={64} />
      {[1, 5, 25, 125].map((d, i) => (
        <Box key={d} x={120 + i * 190} y={450} start={c(3, 0.1 + 0.08 * i)} strike={d < 25 ? c(3, 0.5 + 0.1 * i) : undefined} sc={C.muted}>
          <div style={{ width: 160, textAlign: 'center', background: C.card, border: `6px solid ${d < 25 ? C.line : PUR}`, borderRadius: 22, fontSize: 60, fontWeight: 900, padding: '4px 0', color: d < 25 ? C.muted : PUR }}>{d}</div>
        </Box>
      ))}
      <E x={960} y={455} start={c(3, 0.4)} tex={r`b \ge 6 \Rightarrow 2\cdot 6 + 5 = 17`} size={50} />
      <E x={120} y={580} start={c(4, 0.1)} tex={r`(25 - 5) \div 2 = 10`} size={58} />
      <E x={960} y={580} start={c(4, 0.3)} tex={r`(125 - 5) \div 2 = 60`} size={58} />
      <E x={120} y={700} start={c(4, 0.55)} tex={r`10 + 60 = ${gc('70')}`} size={86} />
      <Chime start={c(4, 0.86)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const T4 = [r`b^4`, r`b^3`, r`b^2`, r`b`];
  return (
    <>
      {T4.map((t, i) => (
        <E key={i} x={200 + i * 280} y={170} start={c(0, 0.05 + 0.1 * i)} tex={t + r`\ \to`} size={90} dim={c(0, 0.3 + 0.15 * i)} />
      ))}
      <E x={1330} y={160} start={c(0, 0.1)} tex={gc('165')} size={110} />
      <E x={960} y={400} center start={c(1, 0.1)} tex={r`${M} = 11,\ 15,\ 33,\ 55,\ 165`} size={66} />
      <E x={960} y={510} center start={c(1, 0.45)} tex={r`\downarrow`} size={66} />
      <E x={960} y={600} center start={c(1, 0.5)} tex={r`b = ${gc('4,\\ 6,\\ 15,\\ 26,\\ 81')}`} size={66} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-test': SolTest,
  'sol1-rules': SolRules,
  'sol1-chop1': Chop1,
  'sol1-chop2': Chop2,
  'sol1-list': SolList,
  'sol1-sum': SolSum,
  'sol2-idea': Sol2Idea,
  'sol2-swap': Sol2Swap,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Few or / Forever?", the division 10103_b over 23_b. No remainder, choice or base number.
const BCirc: React.FC = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 76, height: 76, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 56, fontWeight: 900, marginLeft: 14, verticalAlign: 'middle' }}>b</span>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Few or', <span style={{ color: RED }}>Forever?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1 }}>
        10103
        <BCirc />
      </div>
      <div style={{ width: 560, height: 14, background: C.ink, borderRadius: 7 }} />
      <div style={{ fontSize: 170, fontWeight: 900, lineHeight: 1, color: PUR }}>
        23
        <BCirc />
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
