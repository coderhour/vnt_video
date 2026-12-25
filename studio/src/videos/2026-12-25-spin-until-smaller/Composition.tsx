import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-spin-until-smaller';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const COL: Record<number, string> = { 1: '#0cc281', 2: '#7b61ff', 3: '#f59e0b', 4: '#3b82f6' };
const RED = C.red;
const OK = C.green;
const GREY = '#9aa3b5';
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 22;
const vis = (f: number, a: number, b = INF) => ease(f, a, 10) * (1 - ease(f, b - 7, 7));
const lerp = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], clamp);

// ---------- small building blocks ----------
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number tile (110 px rounded square, white digit), centred on (x, y). `stop` = frame the red STOP outline + tag appear. */
const Tile: React.FC<{ x: number; y: number; n?: number | string; start?: number; end?: number; size?: number; dim?: number; stop?: number; glow?: number; dashed?: boolean; bg?: string; ring?: string }> = ({
  x, y, n, start = 0, end = INF, size = 110, dim = 1, stop = INF, glow = INF, dashed, bg, ring,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const st = f >= stop;
  const col = typeof n === 'number' ? COL[n] : GREY;
  const gl = f >= glow ? 0.6 + 0.4 * Math.sin((f - glow) / 5) : 0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: size * 0.2, background: dashed ? '#fff' : bg ?? col, color: dashed ? C.muted : '#fff', border: st ? `7px solid ${RED}` : dashed ? `5px dashed ${C.muted}` : ring ? `7px solid ${ring}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, opacity: vis(f, start, end) * dim, transform: `scale(${pop(f, start)})`, boxShadow: gl > 0 ? `0 0 0 ${10 * gl}px ${col}55, 0 0 ${40 * gl}px ${col}` : '0 4px 12px rgba(30,40,80,0.12)' }}>
      {n}
      {st && (
        <div style={{ position: 'absolute', top: -size * 0.2, left: '50%', transform: `translateX(-50%) scale(${pop(f, stop)})`, background: RED, color: '#fff', borderRadius: 999, padding: '0 14px', fontSize: Math.max(24, size * 0.27), fontWeight: 900, lineHeight: 1.35, whiteSpace: 'nowrap' }}>STOP</div>
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; dashed?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 40, center = false, soft = false, dashed = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: vis(f, start, end), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px ${dashed ? 'dashed' : 'solid'} ${color}` : 'none', borderRadius: 999, padding: '4px 24px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ n: number; x: number; y: number; start: number; end?: number; size?: number }> = ({ n, x, y, start, end, size = 36 }) => (
  <Chip x={x} y={y} start={start} end={end} color={COL[n]} size={size}>after a {n}</Chip>
);

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: vis(f, start, end) }}>{children}</div>;
};

/** Maths at (x, y) = top-left (or top-centre). `stages`: [tex, startFrame][], the latest stage shows, in place. */
const EqSeq: React.FC<{ x: number; y: number; stages: [string, number][]; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, stages, size = 60, color = C.ink, center = false, end = INF }) => {
  const f = useCurrentFrame();
  const first = stages[0][1];
  if (f < first || f >= end) return null;
  let cur = stages[0][0];
  for (const [t, s] of stages) if (f >= s) cur = t;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, first, 12)) * 16}px)`, opacity: vis(f, first, end) }}>
      <Tex tex={cur} size={size} color={color} />
    </div>
  );
};
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => (
  <EqSeq x={x} y={y} stages={[[tex, start]]} size={size} color={color} center={center} end={end} />
);

/** A pulsing rounded frame (a glow around a row, a ring around a piece). */
const Ring: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dashed?: boolean; pulse?: boolean }> = ({ x, y, w, h, start, end = INF, color = OK, dashed, pulse = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = pulse ? 1 + 0.03 * Math.sin((f - start) / 4) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, opacity: vis(f, start, end), transform: `scale(${g})` }} />;
};

const Badge: React.FC<{ x: number; y: number; start: number; letter: string; tex: string }> = ({ x, y, start, letter, tex }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <span style={{ fontSize: 120, fontWeight: 900 }}>{letter}</span>
      <Tex tex={tex} size={64} color="#fff" />
    </div>
  );
};

/** Curved or straight arrow along an SVG path (inside <Stage>), faded in at `start`. */
const Curve: React.FC<{ id: string; d: string; color: string; start: number; end?: number; dash?: boolean; w?: number }> = ({ id, d, color, start, end = INF, dash, w = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <g opacity={vis(f, start, end)}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={color} />
        </marker>
      </defs>
      <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '4 14' : undefined} markerEnd={`url(#${id})`} />
    </g>
  );
};

// ---------- the spinner ----------
const Spin: React.FC<{ cx: number; cy: number; R: number; k?: 3 | 4; deg: number; glow?: number; pulse?: number[]; o?: number }> = ({ cx, cy, R, k = 3, deg, glow = 0, pulse = [], o = 1 }) => {
  const P = (a: number, r = R): [number, number] => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const step = 360 / k;
  const sector = (i: number) => {
    const [x0, y0] = P(i * step);
    const [x1, y1] = P((i + 1) * step);
    return `M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`;
  };
  const tip = P(deg, R * 0.74);
  const bx = P(deg, R * 0.74 - R * 0.16);
  const nx = Math.cos((deg * Math.PI) / 180), ny = Math.sin((deg * Math.PI) / 180);
  return (
    <g opacity={o}>
      {range(k).map((i) => {
        const p = pulse[i] ?? 0;
        const g = i + 1 === glow ? 1 : 0;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) scale(${1 + 0.07 * p + 0.03 * g}) translate(${-cx} ${-cy})`}>
            {(p > 0.05 || g > 0) && <path d={sector(i)} fill={COL[i + 1]} stroke={COL[i + 1]} strokeWidth={26} strokeLinejoin="round" opacity={0.35} />}
            <path d={sector(i)} fill={COL[i + 1]} stroke="#fff" strokeWidth={6} strokeLinejoin="round" />
            <text x={P(i * step + step / 2, R * 0.58)[0]} y={P(i * step + step / 2, R * 0.58)[1]} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={R * 0.42} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
          </g>
        );
      })}
      <line x1={cx} y1={cy} x2={bx[0]} y2={bx[1]} stroke={C.ink} strokeWidth={R * 0.055} strokeLinecap="round" />
      <path d={`M${tip[0]} ${tip[1]} L${bx[0] + nx * R * 0.1} ${bx[1] + ny * R * 0.1} L${bx[0] - nx * R * 0.1} ${bx[1] - ny * R * 0.1} Z`} fill={C.ink} />
      <circle cx={cx} cy={cy} r={R * 0.075} fill={C.ink} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

// ---------- question card, choices ----------
const CH = ['\\dfrac{9}{4}', '\\dfrac{19}{8}', '\\dfrac{25}{8}', '\\dfrac{27}{8}', '\\dfrac{7}{2}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number }> = ({ x, y, start, size = 54 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: size * 0.7, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={size} />
        </div>
      ))}
    </div>
  );
};
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ mSmall?: number; mExp?: number }> = ({ mSmall = INF, mExp = INF }) => {
  const f = useCurrentFrame();
  const s = 46;
  return (
    <div style={{ position: 'absolute', left: 60, top: 120, width: 1130, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: s, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, -20, 8) }}>
      <div>A spinner lands on 1, 2 or 3, each with chance <Tex tex="\dfrac{1}{3}" size={s + 4} />.</div>
      <div>It is spun again and again, and it stops at the first spin whose number is {mk(mSmall, 'smaller than the number on the spin just before it')}.</div>
      <div>What is the {mk(mExp, 'expected number of spins, counting the last one')}?</div>
    </div>
  );
};
const VCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = 44;
  return (
    <div style={{ position: 'absolute', left: 590, top: 140, width: 720, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px 22px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: s, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 10) }}>
      <div>A spinner has four equal parts: 1, 2, 3 and 4.</div>
      <div>It is spun again and again, and it stops at the first spin that is <span style={{ color: RED, fontWeight: 900 }}>BIGGER</span> than the spin just before it.</div>
      <div>What is the expected number of spins, counting the last one?</div>
    </div>
  );
};

// ---------- right-panel tracker: E_3, E_2, E_1 ----------
const TV = ['\\dfrac{3}{2}', '\\dfrac{9}{4}', '\\dfrac{27}{8}'];
const TX = [1130, 1385, 1640]; // tracker columns E_3, E_2, E_1 (left to right), y 104..250
/** `done` columns already filled, the next one fills at `fillAt`; `appear` = the 3 frames the columns show up (else all visible). `pulse` = a column that pulses from `pulseAt`. */
const Tracker: React.FC<{ done: number; fillAt?: number; appear?: number[]; pulse?: number; pulseAt?: number }> = ({ done, fillAt = INF, appear, pulse = -1, pulseAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(3).map((i) => {
        const n = 3 - i;
        const a = appear ? appear[i] : -20;
        const filled = i < done || (i === done && f >= fillAt);
        const pp = i === pulse && f >= pulseAt ? 1 + 0.1 * Math.sin(Math.min(1, (f - pulseAt) / 24) * Math.PI) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: TX[i], top: 104, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4, opacity: ease(f, a, 10), transform: `translateY(${(1 - ease(f, a, 10)) * 18}px) scale(${pp})`, transformOrigin: '0 0', whiteSpace: 'nowrap' }}>
            <div style={{ background: COL[n], color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 32, fontWeight: 900 }}>after a {n}</div>
            <Tex tex={`E_{${n}} = ${filled ? TV[i] : '?'}`} size={48} color={filled ? C.ink : C.muted} />
          </div>
        );
      })}
    </>
  );
};

/** One "each 1/k" label above a tree's fork (a label per branch covers the arrows). */
const Each: React.FC<{ k: 3 | 4; y: number; start: number }> = ({ k, y, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 345, top: y, display: 'flex', alignItems: 'center', gap: 12, fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap', opacity: vis(f, start) }}>each <Tex tex={`\\dfrac{1}{${k}}`} size={50} /></div>;
};

// ---------- the tree: start tile -> fork -> three branch tiles ----------
const SX = 190, SY = 470, BX = 640, BY = [300, 470, 640]; // outcomes 3, 2, 1 top to bottom
const outcomeY = (m: number) => BY[3 - m];
type TreeP = { n: number; arrow: number; frac: number; stopAt?: number; loopAt?: number; valueAt?: number; values?: Record<number, string>; dim?: number; sLabel?: string };
const Tree: React.FC<TreeP> = ({ n, arrow, frac, stopAt = INF, loopAt = INF, valueAt = INF, values = {}, dim = 1, sLabel }) => {
  const f = useCurrentFrame();
  const loopD: Record<number, string> = {
    3: `M ${BX} ${BY[0] - 58} C 600 110, ${SX} 110, ${SX} ${SY - 64}`,
    2: `M ${BX} ${BY[1] + 58} C 600 590, ${SX} 590, ${SX} ${SY + 64}`,
    1: `M ${BX} ${BY[2] + 58} C 600 800, ${SX} 800, ${SX} ${SY + 64}`,
  };
  return (
    <div style={{ opacity: dim }}>
      <Stage>
        <Curve id={`ar${n}`} d={`M ${SX + 62} ${SY} L ${SX + 150} ${SY}`} color={C.ink} start={arrow} />
        {[3, 2, 1].map((m) => (
          <Curve key={m} id={`br${n}${m}`} d={`M ${SX + 160} ${SY} L ${BX - 66} ${outcomeY(m)}`} color={COL[m]} start={frac} w={6} />
        ))}
        <Curve id={`lp${n}`} d={loopD[n]} color={COL[n]} start={loopAt} dash />
      </Stage>
      <Tile x={SX} y={SY} n={n} start={Math.max(0, arrow - 12)} size={110} dashed={sLabel !== undefined} />
      {sLabel && <Label x={SX} y={SY + 66} start={arrow - 12} size={36} color={C.muted}>{sLabel}</Label>}
      <Label x={SX + 105} y={SY - 100} start={arrow} size={36} color={C.ink}>1 spin</Label>
      <Each k={3} y={215} start={frac} />
      {[3, 2, 1].map((m) => {
        const y = outcomeY(m);
        const stops = m < n;
        const t = (frac + 4 + (3 - m) * 4);
        return (
          <div key={m}>
            <Tile x={BX} y={y} n={m} start={t} size={104} stop={stops ? stopAt : INF} />
            {stops && <Label x={BX + 70} y={y - 26} start={stopAt + 6} size={42} color={RED} center={false}>0 more</Label>}
            {!stops && m !== n && values[m] && (
              <div style={{ position: 'absolute', left: BX + 68, top: y - 40, opacity: vis(f, valueAt), whiteSpace: 'nowrap' }}>
                <Tex tex={values[m]} size={54} color={COL[m]} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t0 = c(0, 0.72);
  const trap = f >= t0;
  const shake = trap ? Math.sin((f - t0) * 1.6) * 14 * Math.max(0, 1 - (f - t0) / 24) : 0;
  return (
    <>
      <Stage>
        <Spin cx={560} cy={440} R={270} deg={334} glow={3} />
      </Stage>
      <div style={{ position: 'absolute', left: 1280, top: 215, transform: `translateX(-50%) translateX(${shake}px)`, background: trap ? RED : COL[3], color: '#fff', borderRadius: 999, padding: '8px 44px', fontSize: 66, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 18px rgba(30,40,80,0.15)' }}>{trap ? 'trap!' : 'lucky?'}</div>
      {[1, 3, 3].map((n, i) => <Tile key={i} x={1000 + 150 * i} y={540} n={n} size={110} start={c(1, 0.08 + 0.18 * i)} />)}
      <Tile x={1450} y={540} dashed n="?" size={110} start={c(1, 0.62)} />
      <Label x={1225} y={640} start={c(1, 0.72)} size={66}>average = ?</Label>
    </>
  );
};

const CHOICE_START = (s: Scene) => (i: number) => [at(s, 3, 0.1), at(s, 3, 0.4), at(s, 3, 0.7), at(s, 4, 0.05), at(s, 4, 0.6)][i];
const SPY = 400;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = [0.1, 0.4, 0.7].map((t, i) => Math.sin(Math.PI * lerp(f, c(0, t), c(0, t) + 24)) * (f >= c(0, t) ? 1 : 0) * (i < 3 ? 1 : 0));
  return (
    <>
      <QCard mSmall={c(1, 0.4)} mExp={c(2, 0.3)} />
      <ChoiceRow x={60} y={640} start={CHOICE_START(scene)} />
      <Stage>
        <Spin cx={1560} cy={SPY} R={170} deg={334} pulse={pl} />
      </Stage>
      <div style={{ position: 'absolute', left: 1800, top: SPY - 130, opacity: vis(f, c(0, 0.2)) }}><Tex tex="\dfrac{1}{3}" size={56} color={COL[1]} /></div>
      <div style={{ position: 'absolute', left: 1530, top: SPY + 190, opacity: vis(f, c(0, 0.5)) }}><Tex tex="\dfrac{1}{3}" size={56} color={COL[2]} /></div>
      <div style={{ position: 'absolute', left: 1260, top: SPY - 130, opacity: vis(f, c(0, 0.78)) }}><Tex tex="\dfrac{1}{3}" size={56} color={COL[3]} /></div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const X = [300, 530, 760, 990], Y = 500;
  const N = [1, 3, 3, 2];
  const tt = [0.05, 0.19, 0.33, 0.47].map((t) => c(2, t));
  return (
    <>
      <Stage>
        <Spin cx={1640} cy={260} R={130} deg={334} />
        <Curve id="smaller" d={`M ${X[2]} ${Y - 70} Q ${(X[2] + X[3]) / 2} ${Y - 170} ${X[3]} ${Y - 70}`} color={RED} start={c(2, 0.55)} />
      </Stage>
      <div style={{ position: 'absolute', left: 120, top: 125, opacity: vis(f, c(1, 0.1)), fontSize: 56, fontWeight: 800 }}>
        <span style={{ color: OK, fontWeight: 900 }}>expected</span> = average over many, many games
      </div>
      {N.map((n, i) => <Tile key={i} x={X[i]} y={Y} n={n} start={tt[i]} stop={i === 3 ? c(2, 0.7) : INF} />)}
      {N.map((_, i) => <Label key={i} x={X[i]} y={Y + 70} start={tt[i] + 4} size={50} color={C.muted}>{i + 1}</Label>)}
      <Label x={(X[2] + X[3]) / 2} y={Y - 232} start={c(2, 0.55)} size={52} color={RED} weight={900}>smaller</Label>
      <Label x={1560} y={Y - 80} start={c(2, 0.88)} size={90} color={OK} weight={900}>4 spins</Label>
      <Ring x={X[1] - 70} y={Y - 74} w={X[2] - X[1] + 140} h={148} start={c(3, 0.03)} end={c(3, 0.45)} color={GREY} dashed pulse={false} />
      <Label x={(X[1] + X[2]) / 2} y={Y + 150} start={c(3, 0.08)} end={c(3, 0.45)} size={52} color={C.ink}>tie: keep going</Label>
      <Ring x={X[2] - 70} y={Y - 80} w={X[3] - X[2] + 140} h={160} start={c(3, 0.5)} color={RED} pulse={false} />
      <Label x={(X[2] + X[3]) / 2} y={Y + 150} start={c(3, 0.55)} size={52} color={RED}>smaller: stop</Label>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow x={60} y={640} start={() => -20} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

const SolMemory: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const dim = 1 - 0.75 * ease(f, c(0, 0.4), 12);
  return (
    <>
      {[2, 2, 3].map((n, i) => <Tile key={i} x={300 + 170 * i} y={470} n={n} start={c(0, 0.04 + 0.1 * i)} dim={i < 2 ? dim : 1} glow={i === 2 ? c(0, 0.45) : INF} />)}
      <Tile x={810} y={470} dashed n="?" start={c(0, 0.3)} />
      <Label x={640} y={545} start={c(0, 0.5)} size={46} color={COL[3]}>last number</Label>
      <Tracker done={0} appear={[c(1, 0.4), c(1, 0.58), c(1, 0.76)]} />
    </>
  );
};

const RX = 900;
const RY = [332, 478, 624, 770]; // right-panel rows (a row with fractions is about 105 px tall)
const TAGY = 262;
/** Small loop arrow from the boxed "a third of itself" back up to the row's own tag. */
const Loop: React.FC<{ x: number; color: string; start: number; end?: number }> = ({ x, color, start, end }) => (
  <Stage>
    <Curve id={`lo${color.slice(1)}`} d={`M ${x} ${RY[0] + 6} C ${x} ${TAGY + 40}, ${x - 60} ${TAGY + 25}, ${RX + 215} ${TAGY + 25}`} color={color} start={start} end={end} w={6} />
  </Stage>
);
const SolThree: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const row1: [string, number][] = [
    ['E_3 = 1 + \\cdots', c(0, 0.5)],
    ['E_3 = 1 + \\fcolorbox{#f59e0b}{#fff7e6}{$\\dfrac{1}{3} E_3$}', c(1, 0.6)],
    ['E_3 = 1 + \\dfrac{1}{3} E_3', c(3, 0)],
  ];
  const bx = 120, by = 730, bw = 640;
  return (
    <>
      <Tree n={3} arrow={c(0, 0.25)} frac={c(0, 0.5)} stopAt={c(2, 0.5)} loopAt={c(1, 0.4)} dim={f >= c(4, 0.1) ? 0.3 : 1} />
      <Tag n={3} x={RX} y={TAGY} start={c(0, 0.3)} />
      <EqSeq x={RX} y={RY[0]} stages={row1} size={52} />
      <Loop x={1255} color={COL[3]} start={c(1, 0.65)} end={c(3, 0)} />
      <Ring x={RX - 18} y={RY[0] - 8} w={700} h={150} start={c(3, 0.1)} end={c(4, 0.1)} />
      <Eq x={RX} y={RY[1]} start={c(4, 0.15)} tex="E_3 - \dfrac{1}{3} E_3 = 1" size={52} />
      <Eq x={1440} y={RY[1]} start={c(4, 0.5)} tex="\dfrac{2}{3} E_3 = 1" size={52} />
      <Eq x={RX} y={RY[2]} start={c(5, 0.12)} tex="E_3 = 1 \times \dfrac{3}{2} = \dfrac{3}{2}" size={52} />
      {/* bar cut into three thirds, one third removed, the two left bracketed "= 1" */}
      <div style={{ opacity: vis(f, c(4, 0.55)) }}>
        {range(3).map((i) => (
          <div key={i} style={{ position: 'absolute', left: bx + (bw / 3) * i + 3, top: by, width: bw / 3 - 6, height: 56, borderRadius: 12, boxSizing: 'border-box', background: i < 2 ? COL[3] : '#fff', border: i < 2 ? 'none' : `5px dashed ${RED}`, opacity: i === 2 ? 1 - 0.6 * ease(f, c(4, 0.7), 12) : 1 }} />
        ))}
        <div style={{ position: 'absolute', left: bx + 6, top: by + 66, width: (bw / 3) * 2 - 12, height: 14, borderLeft: `5px solid ${C.ink}`, borderRight: `5px solid ${C.ink}`, borderBottom: `5px solid ${C.ink}`, borderRadius: '0 0 10px 10px', boxSizing: 'border-box' }} />
        <div style={{ position: 'absolute', left: bx + (bw / 3) * 2 + 20, top: by + 50, fontSize: 52, fontWeight: 900 }}>= 1</div>
      </div>
      <Tracker done={0} fillAt={c(5, 0.8)} pulse={0} pulseAt={c(5, 0.8)} />
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const row1: [string, number][] = [
    ['E_2 = 1 + \\cdots', c(0, 0.5)],
    ['E_2 = 1 + \\cdots + \\fcolorbox{#7b61ff}{#f0edff}{$\\dfrac{1}{3} E_2$}', c(1, 0.45)],
    ['E_2 = 1 + \\dfrac{1}{2} + \\dfrac{1}{3} E_2', c(3, 0.12)],
  ];
  return (
    <>
      <Tree n={2} arrow={c(0, 0.2)} frac={c(0, 0.45)} stopAt={c(0, 0.7)} loopAt={c(1, 0.3)} valueAt={c(2, 0.2)} values={{ 3: '\\dfrac{3}{2}' }} />
      <Tag n={2} x={RX} y={TAGY} start={c(0, 0.3)} />
      <EqSeq x={RX} y={RY[0]} stages={row1} size={52} />
      <Loop x={1355} color={COL[2]} start={c(1, 0.5)} end={c(3, 0.12)} />
      <Eq x={RX} y={RY[1]} start={c(2, 0.55)} tex="\dfrac{1}{3} \cdot \dfrac{3}{2} = \dfrac{1}{2}" size={52} color={COL[3]} />
      <Eq x={1330} y={RY[1]} start={c(3, 0.55)} tex="\dfrac{2}{3} E_2 = \dfrac{3}{2}" size={52} />
      <Eq x={RX} y={RY[2]} start={c(4, 0.1)} tex="E_2 = \dfrac{3}{2} \times \dfrac{3}{2} = \dfrac{9}{4}" size={52} />
      <Tracker done={1} fillAt={c(4, 0.8)} pulse={1} pulseAt={c(4, 0.8)} />
      <Ring x={TX[0] - 16} y={96} w={230} h={178} start={c(2, 0.2)} end={c(3, 0)} color={COL[3]} />
    </>
  );
};

const SolOne: SceneComponent = ({ scene }) => {
  const c = (i: number, t = 0) => at(scene, i, t);
  const main: [string, number][] = [
    ['E_1 = 1 + \\cdots', c(0, 0.5)],
    ['E_1 = 1 + \\dfrac{3}{4} + \\dfrac{1}{2} + \\fcolorbox{#0cc281}{#e8faf3}{$\\dfrac{1}{3} E_1$}', c(2, 0.12)],
    ['E_1 = \\dfrac{9}{4} + \\dfrac{1}{3} E_1', c(2, 0.4)],
    ['\\dfrac{2}{3} E_1 = \\dfrac{9}{4}', c(2, 0.7)],
  ];
  return (
    <>
      <Tree n={1} arrow={c(0, 0.2)} frac={c(0, 0.45)} loopAt={c(0, 0.75)} valueAt={c(1, 0.05)} values={{ 3: '\\dfrac{3}{2}', 2: '\\dfrac{9}{4}' }} />
      <Tag n={1} x={RX} y={TAGY} start={c(0, 0.3)} />
      <EqSeq x={RX} y={RY[0]} stages={main} size={52} />
      <Loop x={1560} color={COL[1]} start={c(2, 0.2)} end={c(2, 0.4)} />
      <Label x={RX} y={RY[1] + 30} start={c(0, 0.6)} end={c(1, 0)} size={44} color={RED} center={false}>no way to stop here</Label>
      <Eq x={RX} y={RY[1]} start={c(1, 0.3)} tex="\dfrac{1}{3} \cdot \dfrac{9}{4} = \dfrac{3}{4}" size={52} color={COL[2]} />
      <Eq x={1330} y={RY[1]} start={c(1, 0.7)} tex="\dfrac{1}{3} \cdot \dfrac{3}{2} = \dfrac{1}{2}" size={52} color={COL[3]} />
      <Eq x={RX} y={RY[2]} start={c(3, 0.12)} tex="E_1 = \dfrac{9}{4} \times \dfrac{3}{2} = \dfrac{27}{8}" size={52} />
      <Tracker done={2} fillAt={c(3, 0.8)} pulse={2} pulseAt={c(3, 0.8)} />
    </>
  );
};

const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const main: [string, number][] = [
    ['1 + \\cdots', c(1, 0.1)],
    ['1 + \\dfrac{19}{8}', c(3, 0.1)],
    ['1 + \\dfrac{19}{8} = \\dfrac{27}{8}', c(3, 0.48)],
  ];
  const V: Record<number, string> = { 1: '\\dfrac{27}{8}', 2: '\\dfrac{9}{4}', 3: '\\dfrac{3}{2}' };
  const SYY = 470;
  return (
    <>
      <Stage>
        <Curve id="s0" d={`M ${SX + 62} ${SYY} L ${SX + 150} ${SYY}`} color={C.ink} start={c(1, 0.05)} />
        {[1, 2, 3].map((m) => <Curve key={m} id={`s${m}`} d={`M ${SX + 160} ${SYY} L ${BX - 66} ${BY[m - 1]}`} color={COL[m]} start={c(1, 0.2)} w={6} />)}
      </Stage>
      <Tile x={SX} y={SYY} dashed n="?" start={c(0, 0.3)} />
      <Label x={SX} y={SYY + 66} start={c(0, 0.3)} size={36} color={C.muted}>first spin</Label>
      <Label x={SX + 105} y={SYY - 100} start={c(1, 0.05)} size={36}>1 spin</Label>
      <Each k={3} y={215} start={c(1, 0.25)} />
      {[1, 2, 3].map((m, i) => (
        <div key={m}>
          <Tile x={BX} y={BY[m - 1]} n={m} size={104} start={c(1, 0.3 + 0.1 * i)} />
          <EqSeq x={BX + 68} y={BY[m - 1] - 52} size={54} color={COL[m]} stages={m === 1 ? [[V[m], c(1, 0.45 + 0.1 * i)]] : [[V[m], c(1, 0.45 + 0.1 * i)], [m === 2 ? '\\dfrac{18}{8}' : '\\dfrac{12}{8}', c(2, 0.12 + 0.1 * m)]]} />
        </div>
      ))}
      <Tag n={1} x={RX} y={TAGY} start={c(0, 0.2)} end={c(1, 0)} />
      <Chip x={RX} y={TAGY} start={c(1, 0.05)} color={C.violet} size={36}>new game</Chip>
      <EqSeq x={RX} y={RY[0]} stages={main} size={52} />
      <Eq x={RX} y={RY[1]} start={c(2, 0.05)} tex="\dfrac{27}{8} + \dfrac{18}{8} + \dfrac{12}{8} = \dfrac{57}{8}" size={52} />
      <Eq x={RX} y={RY[2]} start={c(2, 0.62)} tex="\dfrac{1}{3} \cdot \dfrac{57}{8} = \dfrac{19}{8}" size={52} />
      <Badge x={1690} y={640} start={lineEnd(scene, 3)} letter="D" tex="\dfrac{27}{8}" />
      <Chime start={lineEnd(scene, 3)} />
      <Tracker done={3} pulse={2} pulseAt={c(0, 0.1)} />
    </>
  );
};

const TwoCard: React.FC<{ x: number; label: string; tex: string; start: number; color: string; dashed?: boolean }> = ({ x, label, tex, start, color, dashed }) => (
  <div style={{ position: 'absolute', left: x, top: 150, width: 640, height: 200, boxSizing: 'border-box', background: C.card, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    <span style={{ fontSize: 52, fontWeight: 900, color }}>{label}</span>
    <Tex tex={tex} size={56} />
  </div>
);
const Sol2Same: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const a = vis(f, c(0, 0.1)), e = vis(f, c(0, 0.5));
  const merge = ease(f, c(2, 0.25), 14);
  const detail = vis(f, c(1, 0.05), c(2, 0.25));
  return (
    <>
      <div style={{ opacity: a * (1 - merge) }}>
        <TwoCard x={140} label="after a 1" tex="\dfrac{27}{8}" start={c(0)} color={COL[1]} />
        <TwoCard x={1140} label="new game" tex="\dfrac{27}{8}" start={c(0)} color={C.violet} dashed />
      </div>
      <div style={{ position: 'absolute', left: 960, top: 190, transform: 'translateX(-50%)', fontSize: 110, fontWeight: 900, opacity: e * (1 - merge) }}>=</div>
      {/* L1: the first spin from either start is safe */}
      <div style={{ opacity: detail }}>
        <Stage>
          <path d="M 330 520 L 460 520" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <path d="M 1230 520 L 1360 520" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        </Stage>
        <Tile x={260} y={520} n={1} size={100} />
        <Tile x={1160} y={520} dashed n="?" size={100} />
        <Label x={260} y={585} start={0} size={34} color={C.muted}>after a 1</Label>
        <Label x={1160} y={585} start={0} size={34} color={C.muted}>new game</Label>
        {[0, 1, 2].map((i) => <Tile key={i} x={560 + 130 * i} y={520} n={i + 1} size={90} />)}
        {[0, 1, 2].map((i) => <Tile key={i} x={1560 + 130 * i - 100} y={520} n={i + 1} size={90} />)}
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 560 + 130 * i - 24, top: 585, fontSize: 60, color: OK, fontWeight: 900 }}>✓</div>)}
        {[0, 1, 2].map((i) => <div key={i} style={{ position: 'absolute', left: 1460 + 130 * i - 24, top: 585, fontSize: 60, color: OK, fontWeight: 900 }}>✓</div>)}
        <Label x={690} y={660} start={0} size={46} color={OK}>all three outcomes safe</Label>
        <Label x={1590} y={660} start={0} size={46} color={OK}>all three outcomes safe</Label>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 360, transform: `translateX(-50%) scale(${pop(f, c(2, 0.25))})`, opacity: merge, background: C.card, border: `6px solid ${OK}`, borderRadius: 36, padding: '20px 48px', display: 'flex', alignItems: 'center', gap: 28, fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.1)' }}>
        <span style={{ color: C.violet }}>new game</span> = <span style={{ color: COL[1] }}>after a 1</span>
      </div>
    </>
  );
};

const CX = [290, 570, 830, 1090]; // compare columns
const Sol2Compare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const TOP = 190, BOT = 360, R3 = 650;
  const slide = lerp(f, c(3, 0.15), c(3, 0.5));
  const t3 = f >= c(3, 0.5);
  const fadeOld = 1 - ease(f, c(4, 0), 10);
  const band = (x: number, w: number) => <Ring x={x - 12} y={TOP - 14} w={w} h={BOT - TOP + 150} start={c(1, 0.12)} end={c(2, 0.1)} color={OK} />;
  const cell = (x: number, y: number, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * fadeOld }}><Tex tex={tex} size={52} /></div>
  );
  const s0 = c(0, 0.05);
  const NEXT: [number, number, string, number][] = [
    [CX[0], TOP, 'E_2 =', 0.06], [500, TOP, '1', 0.06], [CX[1] + 20, TOP, '+ \\dfrac{1}{3} E_3', 0.06], [CX[2] + 20, TOP, '+ \\dfrac{1}{3} E_2', 0.06],
    [CX[0], BOT, 'E_3 =', 0.22], [500, BOT, '1', 0.22], [CX[1] + 20, BOT, '+ \\dfrac{1}{3} E_3', 0.22],
  ];
  const px = 1090 + (CX[0] - 1090) * slide, py = TOP + (R3 - TOP) * slide;
  return (
    <>
      <div style={{ opacity: fadeOld }}>
        <Tag n={1} x={60} y={TOP + 22} start={s0} size={30} />
        <Tag n={2} x={60} y={BOT + 22} start={s0 + 8} size={30} />
      </div>
      {cell(CX[0], TOP, 'E_1 =', s0)}{cell(500, TOP, '1', s0)}{cell(CX[1] + 20, TOP, '+ \\dfrac{1}{3} E_2', s0)}{cell(CX[2] + 20, TOP, '+ \\dfrac{1}{3} E_3', s0)}
      {f < c(3, 0.15) ? cell(CX[3] + 20, TOP, '+ \\dfrac{1}{3} E_1', s0) : null}
      {f >= c(3, 0.15) && f < c(3, 0.5) && <div style={{ position: 'absolute', left: px + 20, top: py, opacity: 1 - 0.3 * slide }}><Tex tex="\dfrac{1}{3} E_1" size={52} color={RED} /></div>}
      {cell(CX[0], BOT, 'E_2 =', s0 + 8)}{cell(500, BOT, '1', s0 + 8)}{cell(CX[1] + 20, BOT, '+ \\dfrac{1}{3} E_2', s0 + 8)}{cell(CX[2] + 20, BOT, '+ \\dfrac{1}{3} E_3', s0 + 8)}
      {band(480, 90)}{band(CX[1], 250)}{band(CX[2], 250)}
      <Ring x={CX[3] + 6} y={TOP - 14} w={250} h={150} start={c(2, 0.2)} end={c(3, 0.15)} color={RED} />
      <Label x={CX[3] + 130} y={TOP + 150} start={c(2, 0.3)} end={c(3, 0.15)} size={44} color={RED}>extra piece</Label>
      {t3 && <EqSeq x={CX[0]} y={R3} stages={[['\\dfrac{2}{3} E_1 = E_2', c(3, 0.5)], ['E_1 = \\dfrac{3}{2} E_2', c(5, 0.12)]]} size={56} />}
      {/* L4: the same comparison one step down, in the same columns */}
      <Tag n={2} x={60} y={TOP + 22} start={c(4, 0.06)} size={30} />
      <Tag n={3} x={60} y={BOT + 22} start={c(4, 0.22)} size={30} />
      {NEXT.map(([x, y, tex, s]) => <Eq key={`${x}${y}`} x={x} y={y} start={c(4, s)} tex={tex} size={52} />)}
      <Ring x={CX[2] + 6} y={TOP - 14} w={250} h={150} start={c(4, 0.62)} color={RED} />
      <Label x={CX[2] + 280} y={TOP + 26} start={c(4, 0.66)} size={44} color={RED} center={false}>extra piece</Label>
      <EqSeq x={960} y={R3} stages={[['\\dfrac{2}{3} E_2 = E_3', c(4, 0.8)], ['E_2 = \\dfrac{3}{2} E_3', c(5, 0.35)]]} size={56} />
    </>
  );
};

const Sol2Chain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const xs = [380, 960, 1540];
  const V = ['E_3 = \\dfrac{3}{2}', 'E_2 = \\dfrac{9}{4}', 'E_1 = \\dfrac{27}{8}'];
  const T0 = [0.08, 0.3, 0.5];
  return (
    <>
      <Stage>
        {[0, 1].map((i) => <Curve key={i} id={`ch${i}`} d={`M ${xs[i] + 190} 290 L ${xs[i + 1] - 190} 290`} color={C.ink} start={c(0, T0[i + 1] - 0.06)} />)}
      </Stage>
      {xs.map((x, i) => (
        <div key={i}>
          <Tag n={3 - i} x={x - 100} y={140} start={c(0, T0[i])} size={34} />
          <div style={{ position: 'absolute', left: x, top: 230, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, c(0, T0[i]), 10) }}><Tex tex={V[i]} size={60} color={C.ink} /></div>
        </div>
      ))}
      {[0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: (xs[i] + xs[i + 1]) / 2, top: 125, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, c(0, T0[i + 1] - 0.06), 10) }}><Tex tex="\times \dfrac{3}{2}" size={52} color={COL[3]} /></div>
      ))}
      <Eq x={900} y={410} center start={c(0, 0.66)} tex="\left(\dfrac{3}{2}\right)^3 = \dfrac{27}{8}" size={72} />
      <Badge x={1600} y={560} start={lineEnd(scene, 0)} letter="D" tex="\dfrac{27}{8}" />
      <Chime start={lineEnd(scene, 0)} />
      <Chip x={960} y={700} center start={c(1, 0.45)} color={C.violet} size={50}>rows almost the same? compare first</Chip>
    </>
  );
};

// ---------- traps ----------
const GX = [60, 990], GY = [112, 400], GW = 870, GH = [272, 440];
const TrapCard: React.FC<{ col: number; row: number; letter: string; val: string; start: number; focus: boolean; children: React.ReactNode }> = ({ col, row, letter, val, start, focus, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: GX[col], top: GY[row], width: GW, height: GH[row], boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '10px 30px', transform: `scale(${pop(f, start)})`, opacity: focus ? 1 : 0.62, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, height: 64 }}>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '0 22px', fontSize: 44, fontWeight: 900 }}>{letter}</div>
        <span style={{ fontSize: 56, fontWeight: 900, color: RED }}>{val}</span>
      </div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cur = [0, 1, 2, 3, 4].filter((i) => f >= c(i, 0)).length - 1;
  const sp = c(4, 0.1);
  const flip = f >= sp ? [1, 2, 3].filter((_, i) => f >= sp + 14 * i).length : 0;
  const final = f >= c(4, 0.45);
  return (
    <>
      <TrapCard col={0} row={0} letter="B" val="19/8" start={c(0, 0)} focus={cur <= 0}>
        <div style={{ position: 'relative', height: 200, marginTop: 6 }}>
          <div style={{ position: 'absolute', left: 10, top: 10 }}><Tex tex="\textcolor{#ef4343}{\cancel{1}} + \dfrac{19}{8}" size={64} /></div>
          <Chip x={400} y={60} start={c(0, 0.5)} color={RED} size={38} soft>first spin missing</Chip>
        </div>
      </TrapCard>
      <TrapCard col={1} row={0} letter="A" val="9/4" start={c(1, 0)} focus={cur === 1}>
        <div style={{ position: 'relative', height: 200, marginTop: 6 }}>
          <div style={{ position: 'absolute', left: 6, top: 4, opacity: ease(f, c(1, 0.3), 10) }}><Tex tex="\dfrac{3}{2} \xrightarrow{\times \frac{3}{2}} \dfrac{9}{4} \; \textcolor{#ef4343}{\xrightarrow{\times \frac{3}{2}} \; ?}" size={52} /></div>
          <Chip x={340} y={-62} start={c(1, 0.55)} color={COL[2]} size={34}>after a 2 only</Chip>
        </div>
      </TrapCard>
      <TrapCard col={0} row={1} letter="C" val="25/8" start={c(2, 0)} focus={cur === 2}>
        <div style={{ position: 'relative', height: 340 }}>
          <div style={{ position: 'absolute', left: 4, top: 0, opacity: ease(f, c(2, 0.2), 10) }}><Tex tex="E_1 = 1 + \dfrac{3}{4} + \textcolor{#ef4343}{\cancel{\dfrac{1}{2}}} + \dfrac{1}{3} E_1" size={44} /></div>
          <Tag n={3} x={520} y={-62} start={c(2, 0.3)} size={30} />
          <div style={{ position: 'absolute', left: 584, top: 0, whiteSpace: 'nowrap', opacity: ease(f, c(2, 0.5), 10) }}><Tex tex="E_1 \to \dfrac{21}{8}" size={48} /></div>
          <div style={{ position: 'absolute', left: 4, top: 165, opacity: ease(f, c(2, 0.65), 10) }}><Tex tex="1 + \dfrac{1}{3}\left(\dfrac{21}{8} + \dfrac{18}{8} + \dfrac{12}{8}\right) = \dfrac{25}{8}" size={46} /></div>
        </div>
      </TrapCard>
      <TrapCard col={1} row={1} letter="E" val="7/2" start={c(3, 0)} focus={cur >= 3}>
        <div style={{ position: 'relative', height: 310 }}>
          {!final && (
            <>
              <Tile x={60} y={70} n="" size={90} bg={GREY} start={c(3, 0.2)} />
              <Tile x={190} y={70} n={flip ? flip : ''} size={90} bg={flip ? COL[flip] : GREY} start={c(3, 0.3)} />
              <div style={{ position: 'absolute', left: 280, top: 12, opacity: ease(f, c(3, 0.45), 10) }}><Tex tex="+ \dfrac{3}{2}" size={64} /></div>
            </>
          )}
          {final && [1, 2, 3].map((m, i) => (
            <div key={m}>
              <Tile x={60 + 140 * i} y={50} n={m} size={80} start={c(4, 0.45)} />
              <div style={{ position: 'absolute', left: 60 + 140 * i - 34, top: 100, opacity: ease(f, c(4, 0.55 + 0.1 * i), 8) }}>
                {m === 3 ? <Tex tex="\tfrac{3}{2}" size={72} color={OK} /> : <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>✗</span>}
              </div>
            </div>
          ))}
          <div style={{ position: 'absolute', left: 6, top: 215, opacity: ease(f, c(3, 0.55), 10) }}><Tex tex="2 + \dfrac{3}{2} = \dfrac{7}{2}" size={52} /></div>
        </div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = [0.45, 0.6, 0.75, 0.9].map((t) => Math.sin(Math.PI * lerp(f, c(0, t), c(0, t) + 20)));
  return (
    <>
      <Stage>
        <Spin cx={330} cy={440} R={200} k={4} deg={167} pulse={pl} />
      </Stage>
      <Label x={1600} y={140} start={c(1, 0.05)} size={96} color={RED} weight={900}>BIGGER</Label>
      <Tile x={1450} y={400} n={3} start={c(1, 0.4)} />
      <Tile x={1740} y={400} n={4} start={c(1, 0.6)} stop={c(1, 0.75)} />
      <Stage><Curve id="big" d="M 1515 400 L 1670 400" color={RED} start={c(1, 0.5)} /></Stage>
      <VCard start={c(2, 0)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage><Spin cx={330} cy={440} R={200} k={4} deg={167} /></Stage>
    <VCard start={-20} />
    <Countdown scene={scene} seconds={5} x={1620} y={470} tick={TICK} />
  </>
);

/** Row 1's right side, green wherever it stands for E_1. */
const FOUR = '\\dfrac{4 \\cdot 4 \\cdot 4 \\cdot 4}{3 \\cdot 3 \\cdot 3 \\cdot 3}';
const ONE_ROW = '1 + \\dfrac{1}{4} E_1';
const VA_BX = 640, VA_Y = [230, 380, 530, 680];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const LX = [980, 1250, 1520, 1790], LY = 715;
  const treeO = (1 - ease(f, c(2, 0), 10) * 0.75) * (1 - ease(f, c(4, 0), 10));
  const fin = f >= c(4, 0.05);
  return (
    <>
      <div style={{ opacity: treeO }}>
        <Stage>
          <Curve id="v0" d={`M ${SX + 62} 460 L ${SX + 150} 460`} color={C.ink} start={c(0, 0.15)} />
          {[1, 2, 3, 4].map((m) => <Curve key={m} id={`v${m}`} d={`M ${SX + 160} 460 L ${VA_BX - 62} ${VA_Y[m - 1]}`} color={COL[m]} start={c(0, 0.3)} w={6} />)}
          <Curve id="vloop" d={`M ${VA_BX} ${VA_Y[0] - 56} C 600 90, ${SX} 90, ${SX} 396`} color={COL[1]} start={c(0, 0.75)} dash />
        </Stage>
        <Tile x={SX} y={460} n={1} start={c(0, 0.1)} />
        <Label x={SX + 105} y={360} start={c(0, 0.15)} size={36}>1 spin</Label>
        <Each k={4} y={185} start={c(0, 0.35)} />
        {[1, 2, 3, 4].map((m) => (
          <div key={m}>
            <Tile x={VA_BX} y={VA_Y[m - 1]} n={m} size={96} start={c(0, 0.35 + 0.05 * m)} stop={m > 1 ? c(0, 0.6) : INF} />
          </div>
        ))}
      </div>
      <div style={{ opacity: 1 - ease(f, c(4, 0), 10) }}>
        <Tag n={1} x={890} y={134} start={c(1, 0.05)} size={34} />
        <EqSeq x={1110} y={105} stages={[['E_1 = 1 + \\dfrac{1}{4} E_1', c(1, 0.1)], [`E_1 = \\textcolor{#0cc281}{${ONE_ROW}}`, c(2, 0.02)]]} size={48} />
        <EqSeq x={1540} y={105} stages={[['\\dfrac{3}{4} E_1 = 1', c(1, 0.54)], ['E_1 = \\dfrac{4}{3}', c(1, 0.83)]]} size={48} />
        <Tag n={2} x={890} y={279} start={c(2, 0.05)} size={34} />
        <Eq x={1110} y={230} start={c(2, 0.08)} tex={`E_2 = \\fcolorbox{#0cc281}{#e8faf3}{$\\textcolor{#0cc281}{${ONE_ROW}}$} + \\dfrac{1}{4} E_2`} size={48} />
        <Eq x={1187} y={395} start={c(2, 0.2)} tex="= \fcolorbox{#0cc281}{#e8faf3}{$\textcolor{#0cc281}{E_1}$} + \dfrac{1}{4} E_2" size={48} />
        <Eq x={1590} y={395} start={c(2, 0.62)} tex="E_2 = \dfrac{4}{3} E_1" size={48} />
      </div>
      {range(4).map((i) => (
        <div key={i}>
          <Tile x={LX[i]} y={LY} n={i + 1} size={84} start={c(2, 0.62 + 0.08 * i)} />
          <div style={{ position: 'absolute', left: LX[i], top: LY - 185, transform: 'translateX(-50%)', opacity: ease(f, c(2, 0.65 + 0.08 * i), 10), whiteSpace: 'nowrap' }}>
            <Tex tex={['\\dfrac{4}{3}', '\\dfrac{16}{9}', '\\dfrac{64}{27}', f >= c(4, 0.52) ? '\\dfrac{256}{81}' : '?'][i]} size={52} color={COL[i + 1]} />
          </div>
          {i < 3 && (
            <>
              <Stage><Curve id={`lad${i}`} d={`M ${LX[i] + 56} ${LY} L ${LX[i + 1] - 56} ${LY}`} color={C.ink} start={c(2, 0.68 + 0.08 * i)} /></Stage>
              <div style={{ position: 'absolute', left: (LX[i] + LX[i + 1]) / 2, top: LY - 185, transform: 'translateX(-50%)', opacity: ease(f, c(2, 0.68 + 0.08 * i), 10), whiteSpace: 'nowrap' }}><Tex tex="\times \dfrac{4}{3}" size={48} /></div>
            </>
          )}
        </div>
      ))}
      <Chip x={1560} y={768} center start={c(3, 0.2)} color={COL[4]} size={44}>new game = after a 4</Chip>
      <EqSeq x={90} y={190} size={62} stages={[
        ['\\left(\\dfrac{4}{3}\\right)^4', c(4, 0.1)],
        [`\\left(\\dfrac{4}{3}\\right)^4 = ${FOUR}`, c(4, 0.25)],
        [`\\left(\\dfrac{4}{3}\\right)^4 = ${FOUR} = \\dfrac{256}{81}`, c(4, 0.52)],
        [`\\left(\\dfrac{4}{3}\\right)^4 = ${FOUR} = \\dfrac{256}{81} \\approx 3.16`, c(4, 0.83)],
      ]} />
      {fin && <Badge x={1560} y={330} start={lineEnd(scene, 4)} letter="" tex="\dfrac{256}{81}" />}
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const xs = [400, 960, 1520];
  const V = ['\\dfrac{27}{8}', '\\dfrac{9}{4}', '\\dfrac{3}{2}'];
  const o = 1 - ease(f, c(2, 0), 10);
  return (
    <>
      <div style={{ opacity: o }}>
        <Stage>
          <Curve id="rc1" d={`M ${xs[2] - 40} 290 Q ${(xs[2] + xs[1]) / 2} 180 ${xs[1] + 40} 290`} color={C.ink} start={c(1, 0.1)} />
          <Curve id="rc2" d={`M ${xs[1] - 40} 290 Q ${(xs[1] + xs[0]) / 2} 180 ${xs[0] + 40} 290`} color={C.ink} start={c(1, 0.5)} />
        </Stage>
        {xs.map((x, i) => (
          <div key={i}>
            <Tile x={x} y={360} n={i + 1} size={110} start={c(0, 0.05 + 0.2 * i)} />
            <Tag n={i + 1} x={x - 100} y={440} start={c(0, 0.15 + 0.2 * i)} size={34} />
            <div style={{ position: 'absolute', left: x, top: 510, transform: 'translateX(-50%)', opacity: ease(f, c(0, 0.2 + 0.2 * i), 10), whiteSpace: 'nowrap' }}><Tex tex={V[i]} size={70} color={COL[i + 1]} /></div>
          </div>
        ))}
      </div>
      <Stage><Spin cx={560} cy={430} R={250} deg={334} glow={3} o={ease(f, c(2, 0), 12)} /></Stage>
      <div style={{ position: 'absolute', left: 960, top: 300, opacity: ease(f, c(2, 0.15), 12), fontSize: 56, fontWeight: 800, width: 800 }}>
        <Tag n={3} x={0} y={0} start={c(2, 0.15)} />
        <div style={{ marginTop: 80 }}>only <Tex tex="\dfrac{3}{2}" size={72} color={COL[3]} /> more spins</div>
      </div>
      <SignOff start={c(2, 0.6)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-memory': SolMemory,
  'sol1-three': SolThree,
  'sol1-two': SolTwo,
  'sol1-one': SolOne,
  'sol1-start': SolStart,
  'sol2-same': Sol2Same,
  'sol2-compare': Sol2Compare,
  'sol2-chain': Sol2Chain,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the three-part spinner, arrow resting on the 3, and four tiles 1, 3, 3, 2 with a STOP on the 2. No answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Game', <span key="h" style={{ color: C.red }}>Length?</span>]}>
    <svg width={660} height={660} viewBox="0 0 660 660">
      <Spin cx={330} cy={270} R={245} deg={334} />
      {[1, 3, 3, 2].map((n, i) => {
        const x = 330 - 202 + i * 135;
        return (
          <g key={i}>
            <rect x={x - 50} y={540} width={100} height={100} rx={20} fill={COL[n]} stroke={i === 3 ? C.red : 'none'} strokeWidth={8} />
            <text x={x} y={592} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={62} textAnchor="middle" dominantBaseline="central">{n}</text>
            {i === 3 && (
              <g>
                <rect x={x - 46} y={512} width={92} height={36} rx={18} fill={C.red} />
                <text x={x} y={531} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={26} textAnchor="middle" dominantBaseline="central">STOP</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
