import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-clock-digits-increasing';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const OK = C.green;
const ERR = C.red;
const VIO = C.violet;
const GRN = C.primary;
const AMB = C.amber;

// Where the voice pauses before the reveal, as a fraction of the line (found with silencedetect).
const P87 = 0.68;
const P65 = 0.9;

// ---------- small building blocks ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Show/hide window: fades in at `a` (omit = visible from the start), out at `b`. */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** A flex row whose items fade in one by one (each at its own frame); hidden items still take their space. */
const Build: React.FC<{ x: number; y: number; items: [number, React.ReactNode][]; center?: boolean; gap?: number; end?: number }> = ({ x, y, items, center, gap = 22, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined, opacity: out }}>
      {items.map(([a, n], i) => {
        const p = ease(f, a, 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

const T: React.FC<{ tex: string; size?: number; color?: string }> = ({ tex, size = 60, color }) => <Tex tex={tex} size={size} color={color} />;

const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto', transform: `scale(${0.7 + 0.3 * p})` }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** A little rounded chip (hour, digit or pair) that can fade, turn red (struck) or green. */
const Chip: React.FC<{ x: number; y: number; t: string; w?: number; h?: number; size?: number; start?: number; fade?: number; bad?: number; ok?: number; base?: number }> = ({ x, y, t, w = 140, h = 80, size = 56, start = 0, fade, bad, ok, base = 1 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  const fd = fade === undefined ? 0 : ease(f, fade, 10);
  const bp = bad === undefined ? 0 : ease(f, bad, 10);
  const op = p * base * (1 - 0.62 * fd);
  const okp = ok === undefined ? 0 : ease(f, ok, 10);
  const border = bp > 0.3 ? ERR : okp > 0.3 ? OK : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bp > 0.3 ? 'rgba(239,67,67,0.12)' : okp > 0.3 ? 'rgba(33,196,93,0.14)' : C.card, border: `5px solid ${border}`, borderRadius: 20, fontSize: size, fontWeight: 800, color: bp > 0.3 ? ERR : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, transform: `translateY(${(1 - p) * 16}px)`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {t}
      {bp > 0 && (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', left: -5, top: -5, opacity: bp }}>
          <line x1={12} y1={h - 14} x2={w - 12} y2={14} stroke={ERR} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** Two always-on limit chips (small, top-right). `pulse` = frame where the hours chip bumps. */
const Limits: React.FC<{ start?: number; pulse?: number }> = ({ start = -1, pulse }) => {
  const f = useCurrentFrame();
  const p = start < 0 ? 1 : ease(f, start, 12);
  const bump = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', right: 60, top: 106, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10, opacity: p }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 36, fontWeight: 800, transform: `scale(${1 + 0.22 * bump})`, transformOrigin: 'right center' }}>hours ≤ 23</div>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 36, fontWeight: 800 }}>minutes ≤ 59</div>
    </div>
  );
};

// ---------- the clock ----------
type Cell = { t: string; color?: string; ring?: string; op?: number; pop?: number };
const CW = 130;
const CH = 180;
const GAP = 16;
const COLW = 48;
const clockW = (n: number) => n * (CW + GAP) + COLW;
const cellX = (i: number, ca: number) => i * (CW + GAP) + (i >= ca ? COLW + GAP : 0);
/** Build cells from a string: digit, `_` blank, `?` unknown (colon is skipped). */
const mk = (s: string, over: Record<number, Partial<Cell>> = {}): Cell[] =>
  s.replace(':', '').split('').map((ch, i) => ({ t: ch === '_' ? '' : ch, ...over[i] }));
const SCATTER = [
  [96, -70, 9],
  [-60, 80, -11],
  [70, 62, 7],
  [-90, -46, -8],
];

const Clock: React.FC<{ x: number; y: number; s?: number; cells: Cell[]; ca?: number; start?: number; op?: number; scatter?: number; colon?: string }> = ({ x, y, s = 1, cells, ca = 2, start, op = 1, scatter = 0, colon = C.muted }) => {
  const f = useCurrentFrame();
  const p = start === undefined ? 1 : ease(f, start, 12);
  const n = cells.length;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: clockW(n), height: CH, transform: `scale(${s})`, transformOrigin: 'top left', opacity: p * op }}>
      {cells.map((c, i) => {
        const sc = SCATTER[i % 4];
        const pp = c.pop === undefined || f < c.pop ? 1 : pop(f, c.pop);
        const ring = c.ring ?? C.line;
        return (
          <div key={i} style={{ position: 'absolute', left: cellX(i, ca) + sc[0] * scatter, top: sc[1] * scatter, width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `7px solid ${ring}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 128, fontWeight: 800, lineHeight: 1, color: c.color ?? C.ink, opacity: c.op ?? 1, transform: `rotate(${sc[2] * scatter}deg) scale(${0.75 + 0.25 * pp})`, boxShadow: ring !== C.line ? `0 0 0 8px ${ring}22` : '0 6px 18px rgba(30,40,80,0.08)' }}>
            {c.t === '' ? <div style={{ width: 54, height: 9, borderRadius: 5, background: C.line, marginTop: 70 }} /> : c.t === '?' ? <span style={{ color: C.muted }}>?</span> : c.t}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: ca * (CW + GAP), top: 0, width: COLW, height: CH, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
        <div style={{ width: 20, height: 20, borderRadius: 10, background: colon }} />
        <div style={{ width: 20, height: 20, borderRadius: 10, background: colon }} />
      </div>
    </div>
  );
};

/** Rising staircase arrow ("climb"), w px wide. */
const Climb: React.FC<{ x: number; y: number; w: number; start: number; color?: string }> = ({ x, y, w, start, color = GRN }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 20);
  return (
    <svg width={w} height={w * 0.16} viewBox="0 0 600 96" style={{ position: 'absolute', left: x, top: y, opacity: Math.min(1, p * 2) }}>
      <path d="M 14 84 H 160 V 56 H 310 V 28 H 560" fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <path d="M 536 8 L 584 28 L 536 48 Z" fill={color} opacity={p > 0.9 ? 1 : 0} />
    </svg>
  );
};

/** Prompt text (plain, so the digits keep their colons). */
const PROMPT = 'A digital clock shows the time from 00:00 to 23:59. How many times in one day are the four digits shown in strictly increasing order from left to right, like 01:23 or 14:59?';

const VALS = ['50', '78', '84', '87', '210'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; read?: Record<number, number> }> = ({ x, y, start, size = 56, read = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, border: `5px solid ${rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; marks?: [number, number] }> = ({ x = 120, y = 150, w = 1680, size = 46, marks }) => (
  <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    {marks ? (
      <>
        A digital clock shows <Mark on={marks[0]}>the time from 00:00 to 23:59</Mark>. How many times in one day are the four digits shown in <Mark on={marks[1]}>strictly increasing order</Mark> from left to right, like 01:23 or 14:59?
      </>
    ) : (
      PROMPT
    )}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const scatter = 1 - ease(f, Math.round(L * 0.42), 18);
  const chip = ease(f, 2, 12);
  const qm = ease(f, Math.round(L * 0.18), 10);
  return (
    <Bg>
      <Clock x={130} y={250} s={1.25} cells={mk('6789')} scatter={scatter} start={-12} />
      <Climb x={130} y={510} w={790} start={Math.round(L * 0.5)} />
      <div style={{ position: 'absolute', left: 1080, top: 285, opacity: chip, transform: `scale(${0.85 + 0.15 * chip})`, background: C.card, borderRadius: 40, padding: '10px 54px', boxShadow: '0 6px 24px rgba(30,40,80,0.1)', fontSize: 170, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 6 }}>
        210<span style={{ color: ERR, opacity: qm }}>?</span>
      </div>
      <Stage>
        <g opacity={ease(f, Math.round(L * 0.78), 10)}>
          <path d="M 190 290 L 860 470 M 860 290 L 190 470" stroke={ERR} strokeWidth={22} strokeLinecap="round" opacity={0.85} />
        </g>
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flip = ease(f, at(scene, 0, 0.55), 6);
  return (
    <Bg>
      <QCard marks={[at(scene, 0, 0.55), at(scene, 1, 0.45)]} />
      <Vis b={at(scene, 1, 0)}>
        <Clock x={170} y={430} s={0.8} cells={mk('0000', {})} start={at(scene, 0, 0.05)} op={1 - flip} />
        <Clock x={170} y={430} s={0.8} cells={mk('2359', {})} op={flip} start={at(scene, 0, 0.55)} />
        <Say x={720} y={470} start={at(scene, 0, 0.55)} size={80} color={C.muted}>from 00:00 to 23:59</Say>
      </Vis>
      <Vis a={at(scene, 1, 0.02)}>
        <Clock x={150} y={430} s={0.78} cells={mk('0123')} start={at(scene, 1, 0.5)} />
        <Climb x={150} y={580} w={490} start={at(scene, 1, 0.62)} />
        <Clock x={810} y={430} s={0.78} cells={mk('1459')} start={at(scene, 1, 0.78)} />
        <Climb x={810} y={580} w={490} start={at(scene, 1, 0.86)} />
      </Vis>
      <ChRow x={330} y={725} start={(i) => 4 + 4 * i} read={{ 0: at(scene, 2, 0.12), 1: at(scene, 2, 0.32), 2: at(scene, 2, 0.5), 3: at(scene, 2, 0.68), 4: at(scene, 2, 0.88) }} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const big = ease(f, at(scene, 2, 0.06), 10) * (1 - ease(f, at(scene, 2, 0.72), 10));
  return (
    <Bg>
      <QCard y={140} w={1380} size={34} />
      <Vis b={at(scene, 2, 0)}>
        <Tag x={170} y={300} start={at(scene, 1, 0.05)} size={52} color={GRN}>each digit &gt; the one before</Tag>
        <Clock x={170} y={430} s={0.85} cells={mk('1123', { 0: { ring: ERR }, 1: { ring: ERR } })} start={at(scene, 1, 0.52)} />
        <Tag x={830} y={500} start={at(scene, 1, 0.78)} color={ERR} size={52}>tie</Tag>
        <MarkIcon ok={false} size={72} x={735} y={493} start={at(scene, 1, 0.82)} />
      </Vis>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 440, display: 'flex', justifyContent: 'center', gap: 70, opacity: big, transform: `translateY(${(1 - big) * 20}px)` }}>
        {['hours ≤ 23', 'minutes ≤ 59'].map((t) => (
          <div key={t} style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '14px 50px', fontSize: 84, fontWeight: 800 }}>{t}</div>
        ))}
      </div>
      <Limits start={at(scene, 2, 0.72)} />
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={140} w={1020} size={40} />
    <ChRow x={130} y={690} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      A 12-hour clock shows 1:00 to 12:59, with no leading zero. How many of these times have digits in strictly increasing order?
    </Card>
    <Clock x={150} y={560} s={0.8} ca={1} cells={mk('???')} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- setup ----------
const CASES = ['0___', '1___', '2___'];
const Setup: SceneComponent = ({ scene }) => {
  const FIRST = range(10);
  return (
    <Bg>
      <Tag x={170} y={175} start={at(scene, 0, 0.3)} size={50} color={GRN}>Split by the first digit</Tag>
      {FIRST.map((d) => (
        <Chip key={d} x={170 + d * 92} y={285} w={84} h={84} size={52} t={String(d)} start={at(scene, 1, 0.02 + 0.015 * d)} bad={d >= 3 ? at(scene, 1, 0.5 + 0.03 * d) : undefined} ok={d < 3 ? at(scene, 1, 0.45) : undefined} />
      ))}
      {CASES.map((c, i) => (
        <Card key={c} x={170 + i * 530} y={410} w={480} start={at(scene, 0, 0.4 + 0.15 * i)} style={{ height: 380, padding: 0 }}>
          <Clock x={50} y={50} s={0.6} cells={mk(c)} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center', fontSize: 50, fontWeight: 800, color: C.muted }}>case {i}</div>
        </Card>
      ))}
      <Limits pulse={at(scene, 1, 0.06)} />
    </Bg>
  );
};

// ---------- case 0 ----------
const Case0: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d5 = f >= at(scene, 5, 0.78) ? '5' : f >= at(scene, 5, 0.5) ? '3' : f >= at(scene, 5, 0.22) ? '2' : f >= at(scene, 2, 0.35) ? '4' : '';
  const c3 = d5 !== '' && f < at(scene, 6, 0.0);
  const ring3 = f >= at(scene, 1, 0.1);
  const cells: Cell[] = [
    { t: '0' },
    { t: '' },
    { t: c3 ? d5 : '', ring: ring3 ? VIO : undefined, color: VIO, pop: d5 === '4' ? at(scene, 2, 0.35) : undefined },
    { t: '' },
  ];
  const left = { b: at(scene, 5, 0.0) };
  const rows: [string, string, string, number, number][] = [
    ['2', '1 \\times 7', '7', 0.3, 0.1],
    ['3', '2 \\times 6', '12', 0.55, 0.3],
    ['4', '3 \\times 5', '15', 0, 0],
    ['5', '4 \\times 4', '16', 0.8, 0.5],
  ];
  const TX = 880;
  const RY = (i: number) => 350 + i * 92;
  return (
    <Bg>
      <Clock x={140} y={265} cells={cells} />
      {/* digit strip under the three climbing cells */}
      {range(9).map((d) => (
        <Chip key={d} x={140 + d * 70} y={475} w={62} h={72} size={46} t={String(d + 1)} start={at(scene, 0, 0.55 + 0.02 * d)} fade={d + 1 >= 6 ? at(scene, 1, 0.55) : undefined} />
      ))}
      <Tag x={860} y={305} start={at(scene, 1, 0.45)} end={at(scene, 3, 0.0)} size={46}>minutes start ≤ 5</Tag>
        {/* ghost digits for the third digits 2, 3, 5 (line 5) */}
        {[[2, 0.22, 0.5], [3, 0.5, 0.78], [5, 0.78, 1.5]].map(([d, a, e]) => (
          <React.Fragment key={d}>
            {range(d - 1).map((i) => (
              <Say key={'f' + i} x={286 + 65 + (i - (d - 2) / 2) * 62} y={190} center start={at(scene, 5, a)} end={e > 1 ? at(scene, 6, 0.0) : at(scene, 5, e)} size={56} color={VIO}>{i + 1}</Say>
            ))}
            {range(9 - d).map((i) => (
              <Say key={'a' + i} x={626 + 65 + (i - (8 - d) / 2) * 62} y={190} center start={at(scene, 5, a)} end={e > 1 ? at(scene, 6, 0.0) : at(scene, 5, e)} size={56} color={VIO}>{d + 1 + i}</Say>
            ))}
          </React.Fragment>
        ))}
      <Vis b={left.b}>
        {/* ghost digits above cells 2 and 4 */}
        {[1, 2, 3].map((d, i) => (
          <Say key={d} x={286 + 65 + (i - 1) * 62} y={190} center start={at(scene, 3, 0.55 + 0.1 * i)} size={56} color={VIO}>{d}</Say>
        ))}
        {[5, 6, 7, 8, 9].map((d, i) => (
          <Say key={d} x={626 + 65 + (i - 2) * 62} y={190} center start={at(scene, 4, 0.1 + 0.09 * i)} size={56} color={VIO}>{d}</Say>
        ))}
        <Tag x={140} y={600} start={at(scene, 3, 0.82)} end={at(scene, 4, 0.3)} size={48}>3 choices</Tag>
        <Tag x={140} y={600} start={at(scene, 4, 0.42)} size={48}>3 choices × 5 choices</Tag>
        <Build x={140} y={690} items={[[at(scene, 4, 0.72), <T key="a" tex="3 \times 5 = 15" size={64} />]]} />
      </Vis>
      {/* table */}
      <Vis a={at(scene, 4, 0.78)}>
        <Say x={TX} y={262} start={at(scene, 4, 0.78)} size={40} color={C.muted}>third digit</Say>
        <Say x={TX + 260} y={262} start={at(scene, 4, 0.78)} size={40} color={C.muted}>front × after</Say>
        {rows.map(([d, prod, res, a5, a6], i) => {
          const isFour = d === '4';
          const aRow = isFour ? at(scene, 4, 0.82) : at(scene, 5, a5);
          const aRes = isFour ? at(scene, 4, 0.9) : at(scene, 6, a6);
          return (
            <div key={d}>
              <Build x={TX + 20} y={RY(i)} gap={30} items={[[aRow, <span key="d" style={{ fontSize: 56, fontWeight: 900, color: VIO }}>{d}</span>]]} />
              <Build x={TX + 260} y={RY(i) + 2} gap={30} items={[[aRow, <T key="p" tex={prod} size={58} />], [aRes, <T key="r" tex={`= ${res}`} size={58} color={OK} />]]} />
            </div>
          );
        })}
      </Vis>
      <Vis a={at(scene, 6, 0.5)}>
        <Build x={140} y={600} items={[[at(scene, 6, 0.52), <T key="s" tex="7 + 12 + 15 + 16 = 50" size={60} />]]} />
        <Tag x={140} y={720} start={at(scene, 6, 0.75)} color={OK} size={52}>case 0: 50</Tag>
      </Vis>
      <Limits />
    </Bg>
  );
};

// ---------- case 1 ----------
const HX = (i: number) => 160 + i * 165;
const Case1: SceneComponent = ({ scene }) => {
  const hours = range(10).map((i) => 10 + i);
  return (
    <Bg>
      <Clock x={140} y={205} s={0.85} cells={mk('1___', { 1: { ring: VIO } })} />
      <Say x={760} y={225} start={at(scene, 0, 0.45)} end={at(scene, 1, 0.1)} size={48} color={VIO}>second digit: bigger than 1</Say>
      <Say x={760} y={225} start={at(scene, 1, 0.45)} size={48} color={ERR}>minutes start at most 5</Say>
      {hours.map((h, i) => (
        <Chip key={h} x={HX(i)} y={400} t={String(h)} start={at(scene, 0, h < 12 ? 0.5 : 0.5 + 0.045 * (h - 12))} fade={h < 12 ? at(scene, 0, 0.62) : undefined} bad={h >= 15 ? at(scene, 1, 0.22 + 0.05 * (h - 15)) : undefined} ok={h >= 12 && h <= 14 ? at(scene, 1, 0.8) : undefined} />
      ))}
      <Say x={HX(2) + 70} y={485} center start={at(scene, 2, 0.88)} size={52} color={OK}>15</Say>
      <Say x={HX(3) + 70} y={485} center start={at(scene, 3, 0.45)} size={52} color={OK}>9</Say>
      <Say x={HX(4) + 70} y={485} center start={at(scene, 3, 0.96)} size={52} color={OK}>4</Say>
      {/* hour 12 */}
      <Vis b={at(scene, 3, 0.02)}>
        {[
          ['12:3_', '6', 0.25, 0.52],
          ['12:4_', '5', 0.33, 0.62],
          ['12:5_', '4', 0.41, 0.72],
        ].map(([r, n, a, b], i) => (
          <Build key={r} x={170} y={590 + i * 85} gap={34} items={[[at(scene, 2, a as number), <span key="r" style={{ fontSize: 54, fontWeight: 800 }}>{r}</span>], [at(scene, 2, b as number), <span key="n" style={{ fontSize: 54, fontWeight: 800, color: VIO }}>→ {n} endings</span>]]} />
        ))}
        <Build x={900} y={655} items={[[at(scene, 2, 0.78), <T key="e" tex="6 + 5 + 4 = 15" size={72} />]]} />
      </Vis>
      {/* hour 13 and 14 */}
      <Vis a={at(scene, 3, 0.05)} b={at(scene, 4, 0.0)}>
        {[
          ['13:4_', '5', 0.12, 0.2],
          ['13:5_', '4', 0.26, 0.32],
        ].map(([r, n, a, b], i) => (
          <Build key={r} x={170} y={590 + i * 85} gap={34} items={[[at(scene, 3, a as number), <span key="r" style={{ fontSize: 54, fontWeight: 800 }}>{r}</span>], [at(scene, 3, b as number), <span key="n" style={{ fontSize: 54, fontWeight: 800, color: VIO }}>→ {n} endings</span>]]} />
        ))}
        <Build x={170} y={765} items={[[at(scene, 3, 0.4), <T key="e" tex="5 + 4 = 9" size={64} />]]} />
        {['14:56', '14:57', '14:58', '14:59'].map((t, i) => (
          <Say key={t} x={1020 + (i % 2) * 330} y={600 + Math.floor(i / 2) * 85} start={at(scene, 3, 0.58 + 0.06 * i)} size={54}>{t}</Say>
        ))}
      </Vis>
      <Vis a={at(scene, 4, 0.0)}>
        <Build x={960} y={600} center items={[[at(scene, 4, 0.02), <T key="e" tex="15 + 9 + 4" size={100} />], [at(scene, 4, 0.55), <T key="f" tex="= 28" size={100} color={OK} />]]} gap={30} />
        <Tag x={960} y={750} center start={at(scene, 4, 0.7)} color={OK} size={52}>case 1: 28</Tag>
      </Vis>
      <Limits />
    </Bg>
  );
};

// ---------- case 2 ----------
const Case2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const labels = ['20', '21', '22', '23', '24+'];
  const flyP = ease(f, at(scene, 2, 0.4), 16);
  // three subtotal badges fly into one sum
  const nums = [
    { v: '50', col: GRN, fx: 290, a: 0.02, tx: 560 },
    { v: '28', col: VIO, fx: 820, a: 0.22, tx: 880 },
    { v: '9', col: AMB, fx: 1350, a: 0.36, tx: 1180 },
  ];
  const tail = at(scene, 2, P87);
  return (
    <Bg>
      <Vis b={at(scene, 2, 0.0)}>
        <Clock x={140} y={205} s={0.85} cells={mk('2___', { 1: { ring: VIO } })} />
        {labels.map((h, i) => (
          <Chip key={h} x={HX(i)} y={400} t={h} start={at(scene, 0, 0.3)} bad={i !== 3 ? at(scene, 0, i < 3 ? 0.4 + 0.07 * i : 0.7) : undefined} ok={i === 3 ? at(scene, 0, 0.88) : undefined} />
        ))}
        <Tag x={HX(3) + 70} y={500} center start={at(scene, 0, 0.82)} end={at(scene, 1, 0.0)} color={OK} size={48}>only 23</Tag>
        <Say x={HX(3) + 70} y={485} center start={at(scene, 1, 0.92)} size={52} color={OK}>9</Say>
        {[
          ['23:4_', '5', 0.25, 0.5],
          ['23:5_', '4', 0.35, 0.62],
        ].map(([r, n, a, b], i) => (
          <Build key={r} x={170} y={620 + i * 85} gap={34} items={[[at(scene, 1, a as number), <span key="r" style={{ fontSize: 54, fontWeight: 800 }}>{r}</span>], [at(scene, 1, b as number), <span key="n" style={{ fontSize: 54, fontWeight: 800, color: VIO }}>→ {n} endings</span>]]} />
        ))}
        <Build x={960} y={650} items={[[at(scene, 1, 0.78), <T key="e" tex="5 + 4 = 9" size={76} />]]} />
      </Vis>
      <Vis a={at(scene, 2, 0.0)}>
        {nums.map((n, i) => {
          const sx = n.fx + (n.tx - n.fx) * flyP;
          const sy = 260 + 160 * flyP;
          const p = ease(f, at(scene, 2, n.a), 10);
          return (
            <div key={n.v}>
              <div style={{ position: 'absolute', left: sx - 130, top: sy, width: 260, textAlign: 'center', fontSize: 130, fontWeight: 900, color: n.col, opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>{n.v}</div>
              <Say x={n.fx} y={445} center start={at(scene, 2, n.a)} end={at(scene, 2, 0.4)} size={44} color={C.muted}>case {i}</Say>
            </div>
          );
        })}
        <Build x={0} y={420} gap={0} items={[[at(scene, 2, 0.5), <div key="p1" style={{ position: 'absolute', left: 690, top: 0, fontSize: 130, fontWeight: 900, color: C.muted }}>+</div>], [at(scene, 2, 0.5), <div key="p2" style={{ position: 'absolute', left: 1020, top: 0, fontSize: 130, fontWeight: 900, color: C.muted }}>+</div>]]} />
        <Build x={1290} y={420} gap={0} items={[[at(scene, 2, 0.5), <span key="eq" style={{ fontSize: 130, fontWeight: 900, color: C.muted }}>=</span>]]} />
        <Say x={1390} y={420} start={tail} size={130} weight={900} color={OK}>87</Say>
      </Vis>
      <Confetti x={1660} y={730} start={at(scene, 2, 0.93)} seed={87} />
      <Answer x={1660} y={730} value="87" start={at(scene, 2, 0.93)} chime={CHIME} />
      <Tag x={960} y={630} center start={at(scene, 2, 0.93)} color={OK} size={54}>Choice D</Tag>
      <Limits />
    </Bg>
  );
};

// ---------- solution 2 ----------
const S2: [string, string, string, number, number][] = [];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dig = f >= at(scene, 6, 0.0) ? '5' : f >= at(scene, 5, 0.0) ? '4' : f >= at(scene, 4, 0.0) ? '3' : f >= at(scene, 3, 0.02) ? '2' : '';
  const cells: Cell[] = [
    { t: '', ring: f >= at(scene, 1, 0.12) && f < at(scene, 8, 0) ? AMB : undefined },
    { t: '', ring: f >= at(scene, 1, 0.12) && f < at(scene, 8, 0) ? AMB : undefined },
    { t: dig, ring: VIO, color: VIO },
    { t: '' },
  ];
  const TXc = 1230;
  const RY = (i: number) => 345 + i * 88;
  const rowA = [at(scene, 1, 0.6), at(scene, 1, 0.7), at(scene, 1, 0.8), at(scene, 1, 0.9)];
  const rows: { d: string; items: [number, string][] }[] = [
    { d: '2', items: [[at(scene, 3, 0.56), '1 \\times 7'], [at(scene, 3, 0.86), '= 7']] },
    { d: '3', items: [[at(scene, 4, 0.58), '3 \\times 6'], [at(scene, 4, 0.88), '= 18']] },
    { d: '4', items: [[at(scene, 5, 0.58), '6 \\times 5'], [at(scene, 5, 0.88), '= 30']] },
    { d: '5', items: [[at(scene, 7, 0.1), '8 \\times 4'], [at(scene, 7, 0.28), '= 32']] },
  ];
  const pairs4 = ['01', '02', '03', '12', '13', '23'];
  const pairs5 = ['01', '02', '03', '04', '12', '13', '14', '23', '24', '34'];
  return (
    <Bg>
      <Vis b={at(scene, 8, 0)}>
        <Tag x={140} y={165} start={at(scene, 0, 0.3)} size={50} color={VIO}>Focus on the third digit</Tag>
        <Clock x={140} y={262} s={0.8} cells={cells} start={-1} />
        <Tag x={140} y={418} start={at(scene, 1, 0.1)} end={at(scene, 3, 0.0)} size={44} color={AMB}>2 smaller digits</Tag>
        <Tag x={500} y={418} start={at(scene, 1, 0.38)} end={at(scene, 3, 0.0)} size={44}>≤ 5</Tag>
        {/* table */}
        <Say x={TXc} y={262} start={at(scene, 2, 0.1)} size={36} color={C.muted}>hours in front × endings after</Say>
        {rows.map((r, i) => (
          <div key={r.d}>
            <Build x={TXc} y={RY(i)} items={[[rowA[i], <div key="d" style={{ width: 66, height: 66, borderRadius: 33, background: VIO, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r.d}</div>]]} />
            <Build x={TXc + 100} y={RY(i) - 2} gap={26} items={r.items.map(([a, t]) => [a, <T key={t} tex={t} size={56} color={t.startsWith('=') ? OK : undefined} />] as [number, React.ReactNode])} />
          </div>
        ))}
        {/* workspace */}
        <Vis a={at(scene, 3, 0.12)} b={at(scene, 4, 0.0)}>
          <Chip x={140} y={470} w={110} t="01" size={50} start={at(scene, 3, 0.2)} ok={at(scene, 3, 0.3)} />
        </Vis>
        <Vis a={at(scene, 4, 0.08)} b={at(scene, 5, 0.0)}>
          {['01', '02', '12'].map((p, i) => (
            <Chip key={p} x={140 + i * 130} y={470} w={110} t={p} size={50} start={at(scene, 4, 0.1 + 0.15 * i)} ok={at(scene, 4, 0.1 + 0.15 * i)} />
          ))}
        </Vis>
        <Vis a={at(scene, 5, 0.08)} b={at(scene, 6, 0.0)}>
          {['0', '1', '2', '3'].map((d, i) => (
            <Chip key={d} x={140 + i * 80} y={440} w={70} h={72} t={d} size={46} start={at(scene, 5, 0.1 + 0.05 * i)} />
          ))}
          {pairs4.map((p, i) => (
            <Chip key={p} x={140 + i * 130} y={535} w={110} t={p} size={50} start={at(scene, 5, 0.4 + 0.03 * i)} ok={at(scene, 5, 0.4 + 0.03 * i)} />
          ))}
        </Vis>
        <Vis a={at(scene, 6, 0.08)} b={at(scene, 7, 0.55)}>
          {['0', '1', '2', '3', '4'].map((d, i) => (
            <Chip key={d} x={140 + i * 80} y={440} w={70} h={72} t={d} size={46} start={at(scene, 6, 0.1 + 0.04 * i)} />
          ))}
          {pairs5.map((p, i) => (
            <Chip key={p} x={140 + (i % 5) * 130} y={535 + Math.floor(i / 5) * 90} w={110} t={p} size={50} start={at(scene, 6, 0.3 + 0.02 * i)} bad={p === '24' || p === '34' ? at(scene, 6, 0.78) : undefined} ok={p === '24' || p === '34' ? undefined : at(scene, 6, 0.3 + 0.02 * i)} />
          ))}
          <Say x={820} y={560} start={at(scene, 6, 0.52)} end={at(scene, 7, 0.0)} size={48} color={VIO}>10 pairs</Say>
          <Say x={820} y={560} start={at(scene, 7, 0.08)} size={48} color={OK}>8 hours</Say>
        </Vis>
        <Build x={140} y={725} items={[[at(scene, 7, 0.55), <T key="s" tex="7 + 18 + 30 + 32 = 87" size={58} />]]} />
        <Vis a={at(scene, 7, 0.8)}>
          <Check2 x={940} y={726} start={at(scene, 7, 0.82)} />
        </Vis>
      </Vis>
      <Vis a={at(scene, 8, 0.0)}>
        <Clock x={640} y={330} cells={mk('__?_', { 2: { ring: VIO, color: VIO } })} />
        <Stage>
          <path d="M 780 320 Q 880 190 1000 312" fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" />
          <path d="M 1018 330 L 972 322 L 1010 292 Z" fill={AMB} />
          <path d="M 1208 320 Q 1160 210 1100 306" fill="none" stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <path d="M 1092 330 L 1090 288 L 1128 306 Z" fill={GRN} />
        </Stage>
        <Say x={700} y={195} start={at(scene, 8, 0.45)} size={44} color={AMB}>smaller digits</Say>
        <Say x={1150} y={195} start={at(scene, 8, 0.55)} size={44} color={GRN}>endings</Say>
        <Tag x={960} y={620} center start={at(scene, 8, 0.4)} size={54}>one digit squeezed from both sides</Tag>
      </Vis>
      <Limits />
    </Bg>
  );
};
const Check2: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, fontSize: 48, fontWeight: 800, color: OK, ...fadeUp(f, start) }}>
      <MarkIcon ok size={54} />
      87 again
    </div>
  );
};

// ---------- traps ----------
const Choice: React.FC<{ letter: string; v: string; start: number }> = ({ letter, v, start }) => (
  <Card x={140} y={170} w={290} start={start} color={ERR} style={{ fontSize: 64, fontWeight: 900, padding: '4px 26px', textAlign: 'center' }}>
    <span style={{ color: C.muted, fontSize: 40, marginRight: 14 }}>{letter}</span>
    {v}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const col = (i: number, lit: boolean, op = 1) => {
    return { i, lit, op };
  };
  void col;
  const flash = (a: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 36)));
  const t4 = [
    ['6', '5 \\times 3', 0.15],
    ['7', '6 \\times 2', 0.4],
    ['8', '7 \\times 1', 0.65],
  ] as const;
  return (
    <Bg>
      {/* A and B: the three columns */}
      <Vis b={at(scene, 2, 0.0)}>
        <Vis b={at(scene, 1, 0.0)}>
          <Choice letter="A" v="50" start={at(scene, 0, 0.02)} />
        </Vis>
        <Vis a={at(scene, 1, 0.0)}>
          <Choice letter="B" v="78" start={at(scene, 1, 0.02)} />
        </Vis>
        {[0, 1, 2].map((i) => {
          const lit = i === 0 || (i === 1 && f >= at(scene, 1, 0.3));
          const missed = i === 2 && f >= at(scene, 1, 0.78);
          const grey = !lit && !missed;
          return (
            <Card key={i} x={300 + i * 530} y={330} w={480} start={at(scene, 0, 0.15 + 0.08 * i)} color={lit ? OK : missed ? ERR : undefined} style={{ height: 340, padding: 0, opacity: grey && f > at(scene, 0, 0.25) ? 0.55 : undefined, transform: missed ? `scale(${1 + 0.05 * flash(at(scene, 1, 0.78))})` : undefined }}>
              <Clock x={50} y={36} s={0.6} cells={mk(CASES[i])} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontSize: 110, fontWeight: 900, color: OK, opacity: lit ? ease(f, i === 0 ? at(scene, 0, 0.45) : at(scene, 1, 0.35), 10) : 0 }}>{i === 0 ? '50' : '28'}</div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 215, textAlign: 'center', fontSize: 64, fontWeight: 900, color: ERR, opacity: i > 0 && !lit && !missed ? ease(f, at(scene, 0, 0.72 + 0.08 * i), 10) : 0 }}>forgot</div>
              <div style={{ position: 'absolute', left: 0, right: 0, top: 215, textAlign: 'center', fontSize: 64, fontWeight: 900, color: ERR, opacity: missed ? 1 : 0 }}>missed</div>
            </Card>
          );
        })}
        <Build x={960} y={735} center items={[[at(scene, 1, 0.55), <T key="e" tex="50 + 28 = 78" size={80} />]]} />
      </Vis>
      {/* C */}
      <Vis a={at(scene, 2, 0.0)} b={at(scene, 4, 0.0)}>
        <Choice letter="C" v="84" start={at(scene, 2, 0.02)} />
        <Say x={160} y={282} start={at(scene, 2, 0.15)} size={38} color={C.muted}>third digit</Say>
        <Say x={400} y={282} start={at(scene, 2, 0.15)} size={38} color={C.muted}>front × after</Say>
        {[
          ['2', '1 \\times 7'],
          ['3', '2 \\times 6'],
          ['4', '3 \\times 5'],
          ['5', '4 \\times 4'],
        ].map(([d, p], i) => (
          <div key={d}>
            <Build x={180} y={345 + i * 92} items={[[at(scene, 2, 0.2 + 0.06 * i), <span key="d" style={{ fontSize: 56, fontWeight: 900, color: VIO }}>{d}</span>]]} />
            <Build x={400} y={347 + i * 92} items={[[at(scene, 2, 0.2 + 0.06 * i), <T key="p" tex={p} size={58} />]]} />
          </div>
        ))}
        <Tag x={500} y={185} start={at(scene, 2, 0.5)} color={C.muted} size={40}>minutes start ≤ 5</Tag>
        <Vis a={at(scene, 2, 0.66)}>
          <Stage>
            <line x1={495} y1={219} x2={880} y2={219} stroke={ERR} strokeWidth={8} strokeLinecap="round" />
          </Stage>
        </Vis>
        {t4.map(([d, p, a], i) => (
          <div key={d}>
            <Build x={900} y={345 + i * 92} items={[[at(scene, 3, a), <span key="d" style={{ fontSize: 56, fontWeight: 900, color: ERR }}>{d}</span>]]} />
            <Build x={1020} y={347 + i * 92} items={[[at(scene, 3, a), <T key="p" tex={p} size={58} color={ERR} />]]} />
          </div>
        ))}
        <Build x={900} y={640} items={[[at(scene, 3, 0.74), <T key="p" tex="+\ 34" size={64} color={ERR} />]]} />
        <Build x={900} y={725} items={[[at(scene, 3, 0.88), <T key="e" tex="50 + 34 = 84" size={76} />]]} />
      </Vis>
      {/* E */}
      <Vis a={at(scene, 4, 0.0)}>
        <Choice letter="E" v="210" start={at(scene, 4, 0.02)} />
        <Clock x={170} y={330} s={0.9} cells={mk('????').map((c, i) => ({ ...c, t: f >= at(scene, 4, 0.42) ? '6789'[i] : '?', color: f >= at(scene, 4, 0.42) ? ERR : undefined, ring: f >= at(scene, 4, 0.42) ? ERR : undefined }))} scatter={1 - ease(f, at(scene, 4, 0.2), 14)} start={at(scene, 4, 0.08)} />
        <MarkIcon ok={false} size={96} x={800} y={380} start={at(scene, 4, 0.82)} />
        <Build x={170} y={580} items={[[at(scene, 5, 0.34), <T key="a" tex="10" size={76} />], [at(scene, 5, 0.5), <T key="b" tex="\times\;9" size={76} />], [at(scene, 5, 0.62), <T key="c" tex="\times\;8" size={76} />], [at(scene, 5, 0.74), <T key="d" tex="\times\;7" size={76} />]]} gap={26} />
        <Build x={170} y={690} items={[[at(scene, 6, 0.18), <T key="a" tex="\div\;(4" size={76} />], [at(scene, 6, 0.3), <T key="b" tex="\times\;3" size={76} />], [at(scene, 6, 0.42), <T key="c" tex="\times\;2" size={76} />], [at(scene, 6, 0.54), <T key="d" tex="\times\;1)" size={76} />], [at(scene, 6, 0.82), <T key="e" tex="= 210" size={76} color={ERR} />]]} gap={26} />
        <Tag x={1260} y={705} start={at(scene, 6, 0.22)} color={C.muted} size={44}>each set, shuffled</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Vis b={at(scene, 1, 0.0)}>
      <Tag x={170} y={200} start={at(scene, 0, 0.05)} size={50} color={GRN}>12-hour clock</Tag>
      <Clock x={170} y={330} s={1} ca={1} cells={mk('123')} start={at(scene, 0, 0.3)} />
      <Clock x={900} y={365} s={0.65} cells={mk('0123')} op={0.5} start={at(scene, 0, 0.78)} />
      <Vis a={at(scene, 0, 0.84)}>
        <Stage>
          <line x1={890} y1={424} x2={1320} y2={424} stroke={ERR} strokeWidth={9} strokeLinecap="round" />
        </Stage>
      </Vis>
    </Vis>
    <Vis a={at(scene, 1, 0.0)}>
      <Card x={120} y={150} w={1680} start={at(scene, 1, 0.02)} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
        A 12-hour clock shows <Mark on={at(scene, 1, 0.35)}>1:00 to 12:59</Mark>, with no leading zero. How many of these times have digits in strictly increasing order?
      </Card>
      <Clock x={170} y={470} s={0.7} ca={1} cells={mk('100')} start={at(scene, 1, 0.38)} />
      <Stage>
        <path d="M 540 540 H 700" stroke={C.muted} strokeWidth={12} strokeLinecap="round" opacity={ease(useCurrentFrame(), at(scene, 1, 0.6), 10)} />
        <path d="M 690 515 L 735 540 L 690 565 Z" fill={C.muted} opacity={ease(useCurrentFrame(), at(scene, 1, 0.6), 10)} />
      </Stage>
      <Clock x={760} y={470} s={0.7} cells={mk('1259')} start={at(scene, 1, 0.68)} />
    </Vis>
  </Bg>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, at(scene, 0, 0.45), 14);
  const tail = at(scene, 2, P65);
  return (
    <Bg>
      <Clock x={140} y={185} s={0.7} ca={1} cells={mk('___')} start={at(scene, 0, 0.1)} />
      <Say x={680} y={225} start={at(scene, 0, 0.3)} size={44} color={C.muted}>same times</Say>
      <Stage>
        <path d="M 640 300 H 900" stroke={C.muted} strokeWidth={12} strokeLinecap="round" opacity={ease(f, at(scene, 0, 0.3), 10)} />
        <path d="M 890 275 L 935 300 L 890 325 Z" fill={C.muted} opacity={ease(f, at(scene, 0, 0.3), 10)} />
      </Stage>
      <Clock x={960} y={185} s={0.7} cells={mk('0___', { 0: { op: 1 - drop } })} start={at(scene, 0, 0.3)} />
      <div style={{ position: 'absolute', left: 1570, top: 215, fontSize: 120, fontWeight: 900, color: OK, opacity: ease(f, at(scene, 0, 0.85), 10) }}>50</div>
      <Chip x={160} y={420} t="10" start={at(scene, 1, 0.2)} bad={at(scene, 1, 0.5)} />
      <Chip x={400} y={420} t="11" start={at(scene, 1, 0.22)} bad={at(scene, 1, 0.7)} />
      <Say x={160} y={510} start={at(scene, 1, 0.52)} size={48} color={ERR}><T tex="0 < 1" size={52} color={ERR} /></Say>
      <Say x={400} y={510} start={at(scene, 1, 0.72)} size={48} color={ERR}><T tex="1 = 1" size={52} color={ERR} /></Say>
      <Chip x={640} y={420} t="12" start={at(scene, 2, 0.02)} ok={at(scene, 2, 0.06)} />
      <Build x={160} y={600} items={[[at(scene, 2, 0.15), <T key="a" tex="6 + 5 + 4" size={72} />], [at(scene, 2, 0.35), <T key="b" tex="= 15" size={72} color={OK} />]]} />
      <Build x={160} y={715} items={[[at(scene, 2, 0.45), <T key="c" tex="50 + 15 =" size={96} />]]} />
      <Say x={760} y={705} start={tail} size={110} weight={900} color={OK}>65</Say>
      <Confetti x={1450} y={560} start={at(scene, 2, 0.97)} seed={65} />
      <Answer x={1520} y={560} value="65" start={at(scene, 2, 0.97)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      {CASES.map((c, i) => (
        <div key={c}>
          <Card x={170 + i * 530} y={400} w={480} start={at(scene, 0, 0.35 + 0.15 * i)} style={{ height: 260, padding: 0 }}>
            <Clock x={50} y={50} s={0.6} cells={mk(c)} />
          </Card>
          <Say x={170 + i * 530 + 240} y={690} center start={at(scene, 0, 0.55 + 0.12 * i)} size={44} color={C.muted}>limits the next digits</Say>
        </div>
      ))}
      <Vis a={at(scene, 1, 0.05)}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', gap: 60, ...fadeUp(f, at(scene, 1, 0.05)) }}>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 66, fontWeight: 800 }}>minutes start ≤ 5</div>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 66, fontWeight: 800 }}>hours ≤ 23</div>
        </div>
      </Vis>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  setup: Setup,
  case0: Case0,
  case1: Case1,
  case2: Case2,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a clock with a climbing staircase and a big "?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b">it's <span style={{ color: ERR }}>210</span>?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <path d="M 40 196 H 150 V 150 H 310 V 104 H 600" fill="none" stroke={GRN} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 576 66 L 650 104 L 576 142 Z" fill={GRN} />
      {['0', '1', '2', '3'].map((d, i) => {
        const x = [16, 168, 372, 524][i];
        return (
          <React.Fragment key={d}>
            <rect x={x} y={240} width={140} height={200} rx={28} fill="#fff" stroke={i === 2 ? VIO : C.line} strokeWidth={i === 2 ? 10 : 7} />
            <text x={x + 70} y={382} textAnchor="middle" fontSize={150} fontWeight={800} fill={i === 2 ? VIO : C.ink}>{d}</text>
          </React.Fragment>
        );
      })}
      <circle cx={338} cy={304} r={11} fill={C.muted} />
      <circle cx={338} cy={376} r={11} fill={C.muted} />
      <circle cx={560} cy={520} r={64} fill={VIO} />
      <text x={560} y={556} textAnchor="middle" fontSize={104} fontWeight={900} fill="#fff">?</text>
      <text x={250} y={552} textAnchor="middle" fontSize={64} fontWeight={800} fill={C.ink}>How many?</text>
    </svg>
  </ThumbFrame>
);
