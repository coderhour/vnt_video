import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-up-up-down-down';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GRN = C.primary, VIO = C.violet, INK = C.ink, RED = C.red, OK = C.green, AMB = C.amber;
const NEVER = 1e9;
const CH = ['1596', '1890', '2142', '2520', '2891'];
const L = at;

/** 0 → 1 → 0 pulse between frames a and b. */
const pulse = (f: number, a: number, b: number) => {
  const x = (f - a) / (b - a);
  return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0;
};
/** Opacity window: fades in at `a`, out at `b`. */
const win = (f: number, a: number, b = NEVER) => ease(f, a, 10) * (1 - ease(f, b, 10));

// ------------------------------------------------------------------ pieces
type Tl = { t: string; color?: string; glow?: number; op?: number; bad?: boolean; strike?: boolean };
type Sg = { t: string; color?: string; op?: number };
const COL5 = [GRN, GRN, INK, VIO, VIO];
const COL4 = [GRN, INK, VIO, VIO];
const LV5 = [0, 90, 180, 90, 0];
const LV4 = [0, 180, 90, 0];

/** The digit roof: tiles placed by rank (outer lowest, middle highest), signs between neighbours. */
const Roof: React.FC<{ cx: number; base: number; s?: number; pitch?: number; tiles: Tl[]; signs?: Sg[]; op?: number; lv?: number[] }> = ({ cx, base, s = 1, pitch = 240, tiles, signs, op = 1, lv: lvIn }) => {
  const n = tiles.length;
  const lv = lvIn ?? (n === 5 ? LV5 : LV4);
  const cols = n === 5 ? COL5 : COL4;
  const xs = tiles.map((_, i) => cx + (i - (n - 1) / 2) * pitch * s);
  const ys = tiles.map((_, i) => base - (60 + lv[i]) * s);
  const T = 120 * s;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
      {tiles.map((t, i) => {
        const col = t.bad ? RED : t.color ?? cols[i];
        const empty = t.t === '';
        const g = t.glow ?? 0;
        return (
          <div
            key={i}
            style={{
              position: 'absolute', left: xs[i] - T / 2, top: ys[i] - T / 2, width: T, height: T, boxSizing: 'border-box', borderRadius: 26 * s,
              border: `${Math.max(4, 7 * s)}px ${empty ? 'dashed' : 'solid'} ${col}`, background: empty ? 'transparent' : '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, 78 * s), fontWeight: 900, color: t.t === '?' ? C.muted : col,
              opacity: t.op ?? 1, transform: `scale(${1 + 0.16 * g})`, boxShadow: g > 0 ? `0 0 ${40 * g}px ${col}` : '0 4px 14px rgba(30,40,80,0.08)',
              outline: t.t === '0' && !t.bad ? `${Math.max(4, 7 * s)}px solid ${AMB}` : 'none', outlineOffset: 5,
            }}
          >
            <span style={{ textDecoration: t.strike ? 'line-through' : 'none', textDecorationThickness: 8, textDecorationColor: RED }}>{t.t}</span>
          </div>
        );
      })}
      {(signs ?? []).map((g, i) => (
        <div key={i} style={{ position: 'absolute', left: (xs[i] + xs[i + 1]) / 2 - 50, width: 100, top: (ys[i] + ys[i + 1]) / 2 - 40, textAlign: 'center', fontSize: Math.max(44, 70 * s), fontWeight: 900, color: g.color ?? C.muted, opacity: g.op ?? 1 }}>
          {g.t}
        </div>
      ))}
    </div>
  );
};
const SG5 = (op = 1): Sg[] => ['<', '<', '>', '>'].map((t) => ({ t, op }));

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: win(f, start, end) }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={OK} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: win(f, start, end) }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; strike?: boolean; box?: string }> = ({ x, y, tex, start, end, size = 56, color, w, strike, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const st: React.CSSProperties = w ? { left: x - w / 2, width: w, textAlign: 'center' } : { left: x };
  return (
    <div style={{ position: 'absolute', top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...st, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff', width: undefined, left: x } : {}) }}>
      <span style={{ textDecoration: strike ? 'line-through' : 'none', textDecorationColor: RED, textDecorationThickness: 7 }}>
        <Tex tex={tex} size={size} color={color} />
      </span>
    </div>
  );
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 44, color = INK, w = 900, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, lineHeight: 1.25 }}>{children}</div>;
};

const Pillx: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, whiteSpace: 'nowrap' }}>{children}</div>;
};

/** Pair chip: two digits already in forced order. */
const Chip: React.FC<{ x: number; y: number; a: string; b: string; color: string; start: number; end?: number; arrow?: 'up' | 'down'; dashed?: boolean; glow?: number; sm?: boolean }> = ({ x, y, a, b, color, start, end, arrow, dashed, glow = 0, sm }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: sm ? 64 : 76, boxSizing: 'border-box', padding: sm ? '0 14px' : '0 24px', display: 'flex', alignItems: 'center', gap: sm ? 8 : 14, background: '#fff', border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 22, fontSize: sm ? 48 : 54, fontWeight: 900, color, opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.1 * glow})`, whiteSpace: 'nowrap', boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${color}` : 'none' }}>
      <span>{a}</span><span>{b}</span>
      {arrow && <span style={{ fontSize: 44 }}>{arrow === 'up' ? '↗' : '↘'}</span>}
    </div>
  );
};

/** Row of single digit chips, e.g. the digits available on a side. */
const Pool: React.FC<{ x: number; y: number; label: string; digits: { t: string; struck?: boolean }[]; start: number; end?: number; color?: string }> = ({ x, y, label, digits, start, end, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, opacity: o, whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginRight: 8 }}>{label}</span>
      {digits.map((d, i) => (
        <span key={i} style={{ width: 70, height: 70, borderRadius: 18, border: `5px solid ${d.struck ? RED : color}`, background: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: d.struck ? RED : color, textDecoration: d.struck ? 'line-through' : 'none', outline: d.t === '0' && !d.struck ? `5px solid ${AMB}` : 'none', outlineOffset: 4 }}>{d.t}</span>
      ))}
    </div>
  );
};

const QBody: React.FC<{ hl?: [string, string] }> = ({ hl = [INK, INK] }) => (
  <>
    How many five-digit positive integers <Tex tex="\overline{abcde}" size={50} /> have digits with <Tex tex="a<b<c" size={50} color={hl[0]} /> and <Tex tex="c>d>e" size={50} color={hl[1]} />?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 50, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0) }}>{children}</div>
  );
};

const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; greenT?: number }> = ({ x, y, start, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 18, padding: '10px 26px', fontSize: 46, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

type Row = { c: string[]; t: number; color?: string };
/** Case table: header + rows that fade in on their own frame; `rings` pulse amber around one cell. */
const Table: React.FC<{ x: number; y: number; head: string[]; rows: Row[]; rowH?: number; cw?: number[]; rings?: { r: number; c: number; a: number; b: number }[] }> = ({ x, y, head, rows, rowH = 80, cw = [200, 230, 230, 230], rings = [] }) => {
  const f = useCurrentFrame();
  const xs = cw.map((_, i) => cw.slice(0, i).reduce((a, b) => a + b, 0));
  const W = cw.reduce((a, b) => a + b, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: W, display: 'flex', fontSize: 34, fontWeight: 800, color: C.muted, ...fadeUp(f, Math.min(...rows.map((r) => r.t)) - 8) }}>
        {head.map((h, i) => <div key={i} style={{ width: cw[i], textAlign: 'center' }}>{h}</div>)}
      </div>
      {rows.map((r, ri) => {
        const o = ease(f, r.t, 12);
        return (
          <div key={ri} style={{ position: 'absolute', left: x, top: y + 54 + ri * rowH, width: W, height: rowH - 10, display: 'flex', alignItems: 'center', background: r.color ?? '#fff', borderRadius: 18, opacity: o, transform: `translateX(${(1 - o) * 30}px)`, boxShadow: '0 3px 10px rgba(30,40,80,0.07)' }}>
            {r.c.map((v, i) => (
              <div key={i} style={{ width: cw[i], textAlign: 'center', fontSize: 50, fontWeight: 900, color: i === r.c.length - 1 ? GRN : i === 0 ? INK : i === 1 ? GRN : VIO }}>{v}</div>
            ))}
          </div>
        );
      })}
      {rings.map((g, k) => {
        const p = pulse(f, g.a, g.b);
        if (p <= 0) return null;
        const ri = g.r;
        return <div key={k} style={{ position: 'absolute', left: x + xs[g.c] + 6, top: y + 54 + ri * rowH, width: cw[g.c] - 12, height: rowH - 10, borderRadius: 18, border: `7px solid ${AMB}`, opacity: Math.min(1, p * 2), boxSizing: 'border-box' }} />;
      })}
    </>
  );
};
const THEAD = ['middle', 'left pairs', 'right pairs', 'numbers'];
const R3: Row = { c: ['3', '1', '3', '3'], t: -99 };
const R4: Row = { c: ['4', '3', '6', '18'], t: -99 };
const R5: Row = { c: ['5', '6', '10', '60'], t: -99 };
const R6: Row = { c: ['6', '10', '15', '150'], t: -99 };
const R7: Row = { c: ['7', '15', '21', '315'], t: -99 };
const R8: Row = { c: ['8', '21', '28', '588'], t: -99 };
const R9: Row = { c: ['9', '28', '36', '1008'], t: -99 };
const at0 = (r: Row, t = -99): Row => ({ ...r, t });

/** Five group boxes of Solution 2. `vals[i]` = frame its number appears (-99 = already there), NEVER = empty. */
const BOX_L = ['5 different, no 0', '5 different, with 0', '4 different, no 0', '4 different, with 0', '3 different'];
const BOX_V = ['756', '378', '756', '168', '84'];
const Boxes: React.FC<{ x: number; y: number; vals: number[]; w?: number; h?: number; labelSize?: number; dashed?: number[]; dashT?: number }> = ({ x, y, vals, w = 880, h = 100, labelSize = 40, dashed = [], dashT = NEVER }) => {
  const f = useCurrentFrame();
  const dz = ease(f, dashT, 10);
  return (
    <>
      {BOX_L.map((l, i) => {
        const o = ease(f, vals[i], 12);
        const isD = dashed.includes(i) && dz > 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * (h + 22), width: w, height: h, boxSizing: 'border-box', borderRadius: 22, border: `6px ${isD ? 'dashed' : 'solid'} ${isD ? RED : C.line}`, background: isD ? 'rgba(239,67,67,0.08)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px' }}>
            <span style={{ fontSize: labelSize, fontWeight: 800, color: C.muted }}>{l}</span>
            <span style={{ fontSize: 64, fontWeight: 900, color: isD ? RED : GRN, opacity: o, transform: `scale(${0.8 + 0.2 * o})` }}>{BOX_V[i]}</span>
          </div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strikeT = L(scene, 0, 0.8);
  const sk = ease(f, strikeT, 10);
  const shake = pulse(f, L(scene, 1, 0), L(scene, 1, 0.5)) * Math.sin((f - L(scene, 1, 0)) * 1.4) * 9;
  const blink = pulse(f, L(scene, 1, 0.45), L(scene, 1, 0.95));
  return (
    <>
      <div style={{ position: 'absolute', left: 660, width: 600, top: 130, textAlign: 'center', fontSize: 170, fontWeight: 900, color: sk > 0.5 ? RED : INK, transform: `translateX(${shake}px)`, ...fadeUp(f, 4) }}>
        <span style={{ position: 'relative' }}>
          1596
          <span style={{ position: 'absolute', left: -12, top: '50%', height: 12, width: `${sk * 104}%`, background: RED, borderRadius: 6 }} />
        </span>
      </div>
      <Roof cx={960} base={760} tiles={[0, 1, 2, 3, 4].map((i) => ({ t: '?', glow: i === 4 ? blink : 0 }))} signs={SG5()} />
    </>
  );
};

const LET = ['a', 'b', 'c', 'd', 'e'];
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number) => pulse(f, L(scene, 0, 0.35 + 0.12 * i), L(scene, 0, 0.35 + 0.12 * i + 0.2));
  const h1 = pulse(f, L(scene, 1, 0.1), L(scene, 1, 0.5));
  const h2 = pulse(f, L(scene, 1, 0.5), L(scene, 1, 0.95));
  const c1 = f >= L(scene, 1, 0.1) && f < L(scene, 1, 0.5) ? GRN : f >= L(scene, 1, 0.5) && f < L(scene, 1, 0.95) ? INK : INK;
  const c2 = f >= L(scene, 1, 0.5) && f < L(scene, 1, 0.95) ? VIO : INK;
  const tiles = LET.map((t, i) => ({ t, glow: Math.max(g(i), i <= 2 ? h1 * 0.6 : h2 * 0.6) }));
  return (
    <>
      <QCard x={80} y={125} w={1760}><QBody hl={[c1, c2]} /></QCard>
      <Roof cx={960} base={640} s={0.75} tiles={tiles} signs={SG5().map((s, i) => ({ ...s, color: (i < 2 && h1 > 0) ? GRN : (i >= 2 && h2 > 0) ? VIO : C.muted }))} />
      <Pillx x={1440} y={430} start={L(scene, 2, 0.1)} color={VIO} size={50}>How many?</Pillx>
      <ChoiceRow x={335} y={745} start={(i) => L(scene, 3, 0.05 + 0.17 * i)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x2 = ease(f, L(scene, 2, 0), 12);
  const p = pulse(f, L(scene, 1, 0.1), L(scene, 1, 0.45)) + pulse(f, L(scene, 1, 0.45), L(scene, 1, 0.8)) * 0;
  const good: Tl[] = ['3', '7', '9', '7', '2'].map((t, i) => ({ t, op: 1 - x2, glow: (i === 1 || i === 3) ? p : 0 }));
  const bad: Tl[] = ['3', '7', '7', '2', '1'].map((t) => ({ t, op: x2 }));
  return (
    <>
      <Roof cx={960} base={640} tiles={good} signs={SG5(1 - x2)} />
      <Roof cx={960} base={640} tiles={bad} signs={[{ t: '<' }, { t: '<', color: RED }, { t: '>' }, { t: '>' }].map((s) => ({ ...s, op: x2 }))} />
      <Eq x={640} y={130} w={560} tex="3<7<9" start={L(scene, 0, 0.45)} end={L(scene, 2, 0)} size={64} color={GRN} />
      <Eq x={1280} y={130} w={560} tex="9>7>2" start={L(scene, 0, 0.6)} end={L(scene, 2, 0)} size={64} color={VIO} />
      <Tick x={960} y={215} start={L(scene, 0, 0.8)} end={L(scene, 2, 0)} />
      <Lbl x={480} y={700} w={400} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} color={GRN} size={46}>left side</Lbl>
      <Lbl x={1160} y={700} w={400} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} color={VIO} size={46}>right side</Lbl>
      <Eq x={960} y={130} w={500} tex="7<7" start={L(scene, 2, 0.35)} size={72} color={RED} />
      <Cross x={1240} y={170} start={L(scene, 2, 0.4)} />
    </>
  );
};

const MiniChoices: React.FC = () => <ChoiceRow x={80} y={330} start={() => -99} />;
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={125} w={1130} size={42}><QBody /></QCard>
    <MiniChoices />
    <Roof cx={600} base={760} s={0.55} tiles={LET.map((t) => ({ t }))} signs={SG5().map((s) => s)} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

const RS = 0.6, RCX = 500, RB = 560;
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const glow0 = pulse(f, L(scene, 0, 0.2), L(scene, 0, 0.7));
  const s1 = f >= t1 && f < t2, s2 = f >= t2 && f < t3, s3 = f >= t3;
  const tiles: Tl[] = s1
    ? [{ t: '0', strike: true, bad: true }, { t: '1' }, { t: '2' }, { t: '' }, { t: '' }]
    : s2
    ? [{ t: '1' }, { t: '2' }, { t: '3' }, { t: '' }, { t: '' }]
    : s3
    ? [{ t: '1' }, { t: '2' }, { t: '3' }, { t: '' }, { t: '' }]
    : [{ t: '?' }, { t: '?' }, { t: '?', glow: glow0 }, { t: '?' }, { t: '?' }];
  const smaller = ease(f, L(scene, 0, 0.55), 12) * (1 - ease(f, t1, 8));
  return (
    <>
      <Roof cx={RCX} base={RB} s={RS} tiles={tiles} signs={SG5().map((s) => ({ ...s, op: f >= t1 ? 0 : 1 }))} />
      {[0, 1, 3, 4].map((i) => <Lbl key={i} x={RCX + (i - 2) * 144 - 70} y={RB + 14 - 0} w={140} size={36} color={C.muted} start={L(scene, 0, 0.55)} end={t1}>smaller</Lbl>)}
      <Pool x={60} y={650} label="below 2:" digits={[{ t: '0', struck: true }, { t: '1' }]} start={t1 + 20} end={t2} />
      <Lbl x={60} y={745} w={880} start={L(scene, 1, 0.55)} end={t2} color={RED} size={40}>no zero in front, and a slot stays empty</Lbl>
      <Cross x={RCX - 250} y={RB - 60 * RS - 40} start={L(scene, 1, 0.5)} end={t2} size={56} />
      <Pillx x={60} y={650} start={t2} end={t3} color={INK} size={40}>middle = 3</Pillx>
      <Chip x={60} y={735} a="1" b="2" color={GRN} start={L(scene, 2, 0.5)} end={t3} arrow="up" />
      <Pool x={60} y={640} label="right digits:" digits={[{ t: '0' }, { t: '1' }, { t: '2' }]} start={t3} />
      <Chip x={60} y={725} a="1" b="0" color={VIO} start={L(scene, 3, 0.35)} arrow="down" />
      <Chip x={270} y={725} a="2" b="0" color={VIO} start={L(scene, 3, 0.5)} arrow="down" />
      <Chip x={480} y={725} a="2" b="1" color={VIO} start={L(scene, 3, 0.62)} arrow="down" />
      <Eq x={980} y={130} tex="12310" start={L(scene, 3, 0.4)} size={60} color={INK} />
      <Eq x={1260} y={130} tex="12320" start={L(scene, 3, 0.54)} size={60} color={INK} />
      <Eq x={1540} y={130} tex="12321" start={L(scene, 3, 0.68)} size={60} color={INK} />
      <Table x={980} y={290} head={THEAD} rows={[{ c: ['3', '1', '3', '3'], t: L(scene, 3, 0.8) }]} />
    </>
  );
};

const Order: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const o0 = 1 - ease(f, t1 - 8, 10);
  return (
    <>
      <div style={{ opacity: o0 }}>
        <Roof cx={680} base={420} s={0.75} pitch={170} lv={[0, 0]} tiles={[{ t: '1', color: INK }, { t: '3', color: INK }]} />
        <Tick x={680} y={440} start={L(scene, 0, 0.2)} end={t1} />
        <Roof cx={1240} base={420} s={0.75} pitch={170} lv={[0, 0]} tiles={[{ t: '3', color: INK }, { t: '1', color: INK }]} />
        <Cross x={1240} y={440} start={L(scene, 0, 0.45)} end={t1} />
        <Lbl x={430} y={540} w={500} size={48} color={OK} start={L(scene, 0, 0.2)} end={t1}>up: fits the left</Lbl>
        <Lbl x={1000} y={540} w={500} size={48} color={RED} start={L(scene, 0, 0.45)} end={t1}>must go up</Lbl>
      </div>
      <Chip x={430} y={300} a="1" b="2" color={GRN} start={t1 + 6} arrow="up" />
      <Lbl x={400} y={400} w={400} size={44} color={GRN} start={t1 + 10}>left side: up</Lbl>
      <Chip x={1080} y={300} a="2" b="1" color={VIO} start={L(scene, 1, 0.25)} arrow="down" />
      <Lbl x={1040} y={400} w={420} size={44} color={VIO} start={L(scene, 1, 0.25)}>right side: down</Lbl>
      <Pillx x={760} y={560} start={L(scene, 1, 0.6)} color={VIO} size={56}>count pairs</Pillx>
    </>
  );
};

const FourScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const roofO = 1 - ease(f, t2 - 6, 8) + ease(f, t3, 8);
  const rows = ['1 2', '1 3', '2 3'];
  const cols = ['1 0', '2 0', '3 0', '2 1', '3 1', '3 2'];
  const cell = (r: number, c: number) => ease(f, L(scene, 2, 0.25 + 0.04 * (r * 6 + c)), 8);
  const bad = f >= t3;
  return (
    <>
      <Roof cx={RCX} base={RB} s={RS} op={Math.min(1, roofO)} signs={f < t2 ? SG5() : f >= t3 ? SG5() : []}
        tiles={bad ? [{ t: '0', bad: true }, { t: '2' }, { t: '4' }, { t: '' }, { t: '' }] : [{ t: '' }, { t: '' }, { t: '4' }, { t: '' }, { t: '' }]} />
      <Pillx x={60} y={150} start={-99} end={t2} color={INK} size={40}>middle = 4</Pillx>
      <Pool x={60} y={650} label="left digits:" digits={[{ t: '1' }, { t: '2' }, { t: '3' }]} start={5} end={t1} />
      <Chip x={60} y={735} a="1" b="2" color={GRN} start={L(scene, 0, 0.5)} end={t1} />
      <Chip x={240} y={735} a="1" b="3" color={GRN} start={L(scene, 0, 0.62)} end={t1} />
      <Chip x={420} y={735} a="2" b="3" color={GRN} start={L(scene, 0, 0.74)} end={t1} />
      <Pool x={60} y={600} label="right:" digits={[{ t: '0' }, { t: '1' }, { t: '2' }, { t: '3' }]} start={t1} end={t2} />
      <Lbl x={520} y={768} w={440} size={40} color={VIO} start={L(scene, 1, 0.68)} end={t2}>1 0 and 0 1: same pair</Lbl>
      <Eq x={60} y={690} tex="4\times 3=12" start={L(scene, 1, 0.45)} end={t2} size={50} />
      <Eq x={60} y={760} tex="12\div 2=6" start={L(scene, 1, 0.68)} end={t2} size={50} />
      {cols.map((c, i) => <Chip key={i} x={560 + (i % 3) * 150} y={603 + Math.floor(i / 3) * 80} sm a={c[0]} b={c[2]} color={VIO} start={L(scene, 1, 0.68 + 0.04 * i)} end={t2} />)}
      {/* 3 x 6 grid */}
      {rows.map((r, ri) => <Chip key={ri} x={60} y={250 + ri * 96} sm a={r[0]} b={r[2]} color={GRN} start={t2 - 4} end={t3} />)}
      {cols.map((c, ci) => <Chip key={ci} x={200 + ci * 120} y={150} sm a={c[0]} b={c[2]} color={VIO} start={t2 - 4} end={t3} />)}
      {rows.map((_, ri) => cols.map((_, ci) => (
        <div key={`${ri}${ci}`} style={{ position: 'absolute', left: 200 + ci * 120 + 6, top: 250 + ri * 96, width: 90, height: 64, borderRadius: 16, background: GRN, opacity: cell(ri, ci) * (1 - ease(f, t3, 8)) * 0.85, transform: `scale(${cell(ri, ci)})` }} />
      )))}
      <Eq x={60} y={570} tex="3\times 6=18" start={L(scene, 2, 0.7)} end={t3} size={72} color={GRN} />
      <Lbl x={60} y={680} w={860} size={42} color={C.muted} start={L(scene, 2, 0.7)} end={t3}>every left pair meets every right pair</Lbl>
      <Table x={980} y={130} head={THEAD} rows={[at0(R3), { c: ['4', '3', '6', '18'], t: L(scene, 2, 0.85) }]} />
      <Lbl x={60} y={650} w={900} size={46} color={RED} start={L(scene, 3, 0.3)}>sorted, 0 lands in the front tile</Lbl>
      <Cross x={RCX - 250} y={RB - 60 * RS - 40} start={L(scene, 3, 0.4)} size={56} />
      <Lbl x={RCX + 150} y={RB - 60 * RS - 160} w={400} size={40} color={RED} start={L(scene, 3, 0.4)}>0 2 4 …</Lbl>
    </>
  );
};

const TableScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const steps = [{ n: 5, p: 10, d: '' }, { n: 6, p: 15, d: '+5' }, { n: 7, p: 21, d: '+6' }, { n: 8, p: 28, d: '+7' }, { n: 9, p: 36, d: '+8' }];
  return (
    <>
      <Pillx x={60} y={150} start={-99} end={L(scene, 1, 0)} color={INK} size={40}>middle = 5</Pillx>
      <Pool x={60} y={230} label="left:" digits={[{ t: '1' }, { t: '2' }, { t: '3' }, { t: '4' }]} start={4} end={L(scene, 1, 0)} />
      <Pool x={60} y={430} label="right:" digits={[{ t: '0' }, { t: '1' }, { t: '2' }, { t: '3' }, { t: '4' }]} start={10} end={L(scene, 1, 0)} />
      <Eq x={60} y={315} tex="4\times 3\div 2=6" start={L(scene, 0, 0.33)} end={L(scene, 1, 0)} size={56} />
      <Eq x={60} y={515} tex="5\times 4\div 2=10" start={L(scene, 0, 0.62)} end={L(scene, 1, 0)} size={56} />
      <Eq x={60} y={640} tex="6\times 10=60" start={L(scene, 0, 0.8)} end={L(scene, 1, 0)} size={64} color={GRN} />
      <Lbl x={60} y={150} w={880} size={42} color={C.muted} start={L(scene, 1, 0.02)}>digits → pairs</Lbl>
      {steps.map((s, i) => (
        <Eq key={i} x={60} y={215 + i * 84} tex={`${s.n}\\to ${s.p}${s.d ? `\\;(${s.d})` : ''}`} start={L(scene, 1, [0.1, 0.45, 0.64, 0.81, 0.92][i])} size={56} color={i === 0 ? INK : GRN} />
      ))}
      <Lbl x={60} y={650} w={880} size={40} color={VIO} start={L(scene, 2, 0.35)}>right count = next row's left count</Lbl>
      <Table x={980} y={130} head={THEAD}
        rows={[at0(R3), at0(R4), { ...R5, t: L(scene, 0, 0.8) }, { ...R6, t: L(scene, 2, 0.3) }, { ...R7, t: L(scene, 2, 0.75) }, { ...R8, t: L(scene, 3, 0.35) }, { ...R9, t: L(scene, 3, 0.8) }]}
        rings={[{ r: 2, c: 2, a: L(scene, 2, 0.35), b: L(scene, 2, 0.65) }, { r: 3, c: 1, a: L(scene, 2, 0.35), b: L(scene, 2, 0.65) }]} />
      <div style={{ opacity: 0 }}>{f}{t2}{t3}</div>
    </>
  );
};

const AddScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = [3, 18, 60, 150, 315, 588, 1008];
  const hlRows = [
    { a: L(scene, 0, 0.1), b: L(scene, 0, 0.5), r: [0, 1, 2] },
    { a: L(scene, 0, 0.6), b: L(scene, 0, 1), r: [3] },
    { a: L(scene, 1, 0.05), b: L(scene, 1, 0.4), r: [4] },
    { a: L(scene, 1, 0.45), b: L(scene, 1, 0.9), r: [5] },
    { a: L(scene, 2, 0.1), b: L(scene, 2, 0.5), r: [6] },
  ];
  const rev = ease(f, L(scene, 2, 0.6), 12);
  return (
    <>
      {nums.map((n, i) => {
        const hl = hlRows.reduce((m, h) => (h.r.includes(i) ? Math.max(m, pulse(f, h.a, h.b + 20)) : m), 0);
        return (
          <div key={i} style={{ position: 'absolute', left: 80, top: 125 + i * 80, width: 640, height: 70, display: 'flex', alignItems: 'center', gap: 30, background: '#fff', borderRadius: 18, border: `5px solid ${hl > 0.2 ? AMB : C.line}`, boxSizing: 'border-box', padding: '0 30px', fontSize: 48, fontWeight: 900 }}>
            <span style={{ color: C.muted, fontSize: 38, width: 230 }}>middle {i + 3}</span>
            <span style={{ color: GRN }}>{n}</span>
          </div>
        );
      })}
      <Eq x={800} y={150} tex="3+18+60=81" start={L(scene, 0, 0.4)} size={60} />
      <Eq x={800} y={260} tex="81+150=231" start={L(scene, 0, 0.8)} size={60} />
      <Eq x={800} y={370} tex="231+315=546" start={L(scene, 1, 0.2)} size={60} />
      <Eq x={800} y={480} tex="546+588=1134" start={L(scene, 1, 0.7)} size={60} />
      <Eq x={800} y={590} tex="1134+1008=" start={L(scene, 2, 0.12)} size={60} />
      <div style={{ position: 'absolute', left: 1330, top: 590, width: 250, height: 84, borderRadius: 20, border: `6px dashed ${rev > 0 ? OK : C.line}`, background: rev > 0 ? OK : 'transparent', color: '#fff', fontSize: 66, fontWeight: 900, textAlign: 'center', lineHeight: '72px', opacity: ease(f, L(scene, 2, 0.12), 10) }}>
        <span style={{ opacity: rev }}>2142</span>
      </div>
      <ChoiceRow x={340} y={740} start={() => -99} green={2} greenT={L(scene, 2, 0.62)} />
      <Chime start={L(scene, 2, 0.93)} />
    </>
  );
};

const Five: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const ex: [string, string[]][] = [['5', ['1', '4', '9', '6', '2']], ['4', ['3', '7', '9', '7', '2']], ['3', ['1', '2', '3', '2', '1']]];
  const s1 = f >= t1 && f < t3, s3 = f >= t3;
  const free = L(scene, 4, 0.1);
  const cyc = f >= free ? ['1', '4', '6'][Math.floor(((f - free) / (L(scene, 4, 0.8) - free)) * 3) % 3] ?? '1' : '';
  const rest = cyc ? ['1', '4', '6'].filter((d) => d !== cyc) : ['', ''];
  const intro = 1 - ease(f, t1 - 6, 8);
  return (
    <>
      <div style={{ opacity: intro }}>
        {ex.map(([n, d], i) => (
          <div key={i}>
            <Lbl x={30} y={190 + i * 215} w={90} size={80} weight={900} color={VIO} start={L(scene, 0, 0.3 + 0.2 * i)}>{n}</Lbl>
            <Roof cx={520} base={310 + i * 215} s={0.5} op={ease(f, L(scene, 0, 0.3 + 0.2 * i), 12)} tiles={d.map((t) => ({ t }))} signs={SG5()} />
          </div>
        ))}
      </div>
      <Roof cx={RCX} base={RB} s={RS} op={ease(f, t1, 10)}
        tiles={s3
          ? [{ t: rest[0] }, { t: rest[1] }, { t: '9' }, { t: cyc }, { t: '0' }]
          : [{ t: '' }, { t: '' }, { t: '9' }, { t: '' }, { t: '' }]} signs={f >= t1 ? SG5() : []} />
      {s1 && f < L(scene, 2, 0) && ['1 2', '1 4', '1 6', '2 4', '2 6', '4 6'].map((c, i) => <Chip key={i} x={60 + (i % 3) * 180} y={650 + Math.floor(i / 3) * 90} a={c[0]} b={c[2]} color={GRN} start={L(scene, 1, 0.45 + 0.07 * i)} end={L(scene, 2, 0)} />)}
      <Pool x={60} y={150} label="set:" digits={['1', '2', '4', '6', '9'].map((t) => ({ t }))} start={t1 + 4} end={t3} />
      <Pool x={60} y={150} label="set:" digits={['0', '1', '4', '6', '9'].map((t) => ({ t }))} start={t3 + 4} />
      <Eq x={60} y={650} tex="\dfrac{9\cdot 8\cdot 7\cdot 6}{4\cdot 3\cdot 2\cdot 1}=126" start={L(scene, 2, 0.1)} end={L(scene, 2, 0.8)} size={52} />
      <Lbl x={760} y={668} w={230} size={36} color={C.muted} start={L(scene, 2, 0.35)} end={L(scene, 2, 0.8)}>leave out 4</Lbl>
      <Eq x={60} y={650} tex="126\times 6=756" start={L(scene, 2, 0.8)} end={t3} size={64} color={GRN} />
      <Lbl x={60} y={650} w={900} size={48} start={L(scene, 3, 0.2)} end={t4}>4 from 9: 126 sets</Lbl>
      <Lbl x={60} y={740} w={900} size={40} color={AMB} start={L(scene, 3, 0.5)} end={t4}>0 goes last: one free slot beside it</Lbl>
      <Eq x={60} y={700} tex="126\times 3=378" start={L(scene, 4, 0.62)} size={64} color={GRN} />
      <Lbl x={60} y={740} w={900} size={40} color={GRN} start={L(scene, 4, 0.1)} end={L(scene, 4, 0.62)}>1, 4 or 6 takes the slot: 3 ways</Lbl>
      <Boxes x={990} y={130} vals={[L(scene, 2, 0.85), L(scene, 4, 0.7), NEVER, NEVER, NEVER]} />
    </>
  );
};

const FourSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const split = ease(f, L(scene, 0, 0.7), 14);
  const sw = ease(f, L(scene, 1, 0.55), 12);
  return (
    <>
      <Pool x={60} y={150} label="set:" digits={['2', '3', '7', '9'].map((t) => ({ t }))} start={4} end={t2} />
      <Pool x={60} y={150} label="set:" digits={['0', '2', '7', '9'].map((t) => ({ t }))} start={t2 + 4} />
      <Roof cx={RCX} base={RB} s={RS} op={1 - ease(f, t3 - 8, 8)}
        tiles={f < t1
          ? [{ t: '', op: 1 }, { t: split > 0.5 ? '7' : '', glow: pulse(f, L(scene, 0, 0.7), L(scene, 0, 0.95)) }, { t: '9' }, { t: split > 0.5 ? '7' : '' }, { t: '' }]
          : f < t2
          ? (sw < 0.5 ? [{ t: '3' }, { t: '7' }, { t: '9' }, { t: '7' }, { t: '2' }] : [{ t: '2' }, { t: '7' }, { t: '9' }, { t: '7' }, { t: '3' }])
          : [f >= L(scene, 2, 0.6) ? { t: '0', bad: true } : { t: '' }, { t: '' }, { t: '9' }, { t: '' }, { t: '0' }]}
        signs={SG5()} />
      {f < t1 && ['2', '3', '7'].map((d, i) => <Pool key={d} x={60 + i * 0} y={650} label="twin?" digits={['2', '3', '7'].map((t) => ({ t }))} start={L(scene, 0, 0.35)} end={t1} />).slice(0, 1)}
      <Lbl x={60} y={740} w={900} size={40} color={VIO} start={L(scene, 0, 0.72)} end={t1}>the twin 7 sits on both sides</Lbl>
      <Eq x={60} y={650} tex="3\times 2=6" start={L(scene, 1, 0.6)} end={t2} size={56} />
      <Lbl x={440} y={655} w={520} size={48} start={L(scene, 1, 0.7)} end={t2}>4 from 9: 126 sets</Lbl>
      <Eq x={60} y={730} tex="126\times 6=756" start={L(scene, 1, 0.8)} end={t2} size={56} color={GRN} />
      <Eq x={60} y={630} tex="\dfrac{9\cdot 8\cdot 7}{3\cdot 2\cdot 1}=84" start={L(scene, 2, 0.15)} end={t3} size={52} />
      <Lbl x={60} y={770} w={900} size={40} color={RED} start={L(scene, 2, 0.6)} end={t3}>0 as the twin: it would sit in front too</Lbl>
      <Cross x={RCX - 250} y={RB - 60 * RS - 40} start={L(scene, 2, 0.65)} end={t3} size={56} />
      <Roof cx={RCX} base={400} s={0.5} op={ease(f, t3, 10)} tiles={['2', '7', '9', '7', '0'].map((t) => ({ t }))} signs={SG5()} />
      <Roof cx={RCX} base={620} s={0.5} op={ease(f, L(scene, 3, 0.35), 10)} tiles={['2', '7', '9', '2', '0'].map((t) => ({ t }))} signs={SG5()} />
      <Eq x={60} y={700} tex="84\times 2=168" start={L(scene, 3, 0.7)} size={60} color={GRN} />
      <Boxes x={990} y={130} vals={[-99, -99, L(scene, 1, 0.85), L(scene, 3, 0.8), NEVER]} />
    </>
  );
};

const Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0);
  const fade = 1 - ease(f, t1, 10);
  return (
    <>
      <div style={{ opacity: fade }}>
        <div style={{ position: 'absolute', left: RCX - 2, top: RB - 330, width: 0, height: 360, borderLeft: `6px dashed ${AMB}`, opacity: ease(f, L(scene, 0, 0.35), 12) }} />
        <Roof cx={RCX} base={RB} s={RS} tiles={['1', '2', '3', '2', '1'].map((t) => ({ t }))} signs={SG5()} />
        <Lbl x={60} y={650} w={900} size={42} color={C.muted} start={L(scene, 0, 0.45)}>both sides match: 84 sets, one number each</Lbl>
        <Boxes x={990} y={130} vals={[-99, -99, -99, -99, L(scene, 0, 0.8)]} />
      </div>
      <Eq x={900} y={330} w={1500} tex="756+378+756+168+84=2142" start={t1 + 10} end={t2} size={76} />
      <Tick x={1760} y={365} start={L(scene, 1, 0.75)} end={t2} size={80} />
      <div style={{ position: 'absolute', left: 560, top: 440, width: 800, ...fadeUp(f, t2 + 4), background: '#fff', border: `6px solid ${VIO}`, borderRadius: 26, padding: '16px 34px', fontSize: 52, fontWeight: 800, textAlign: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        Pick this when repeated digits matter.
      </div>
    </>
  );
};

const SQ = (arr: number[]) => arr.map((n) => `${n}^2`).join('+');
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number) => L(scene, i, 0);
  const head = (txt: string, a: number, b: number) => <Pillx x={60} y={125} start={a} end={b} color={RED} size={52}>{txt}</Pillx>;
  const RX = 1430;
  return (
    <>
      {/* A */}
      {head('A  1596', T(0), T(2))}
      <Pool x={60} y={230} label="right side:" digits={[{ t: '0', struck: true }, { t: '1' }, { t: '2' }, { t: '3' }]} start={T(0) + 15} end={T(2)} />
      <Eq x={60} y={380} tex="3\times 3=9" start={L(scene, 1, 0.15)} end={T(2)} size={64} color={RED} />
      <Eq x={560} y={380} tex="3\times 6=18" start={L(scene, 1, 0.3)} end={T(2)} size={64} color={OK} strike />
      <Roof cx={RX} base={520} s={0.6} signs={SG5()} op={win(f, L(scene, 1, 0.45), T(2))} tiles={['1', '3', '4', '2', '0'].map((t) => ({ t }))} />
      <Tick x={RX} y={270} start={L(scene, 1, 0.55)} end={T(2)} />
      <Eq x={60} y={640} tex={`${SQ([1, 3, 6, 10, 15, 21, 28])}=1596`} start={L(scene, 1, 0.65)} end={T(2)} size={52} color={RED} />
      {/* E */}
      {head('E  2891', T(2), T(4))}
      <Pool x={60} y={230} label="left side:" digits={[{ t: '0' }, { t: '1' }, { t: '2' }, { t: '3' }]} start={T(2) + 10} end={T(4)} />
      <Eq x={60} y={330} tex={`${SQ([3, 6, 10, 15, 21, 28, 36])}=2891`} start={L(scene, 2, 0.45)} end={T(4)} size={52} color={RED} />
      <Roof cx={RX} base={640} s={0.6} signs={SG5()} op={win(f, L(scene, 3, 0.1), T(4))} tiles={[{ t: '0', bad: true }, { t: '1' }, { t: '4' }, { t: '2' }, { t: '1' }]} />
      <Eq x={RX} y={700} w={600} tex="01421=1421" start={L(scene, 3, 0.35)} end={T(4)} size={64} color={RED} />
      <Cross x={RX - 250} y={640 - 60 * 0.6 - 40} start={L(scene, 3, 0.4)} end={T(4)} size={56} />
      {/* B */}
      {head('B  1890', T(4), T(5))}
      <div style={{ opacity: win(f, T(4), T(5)) }}>
        <Boxes x={990} y={130} w={880} h={88} labelSize={36} vals={[-99, -99, -99, -99, -99]} dashed={[3, 4]} dashT={L(scene, 4, 0.35)} />
      </div>
      <Eq x={60} y={330} tex="2142-168-84=1890" start={L(scene, 4, 0.6)} end={T(5)} size={64} color={RED} />
      {/* D */}
      {head('D  2520', T(5), NEVER)}
      <Roof cx={RX} base={560} s={0.6} signs={SG5()} op={win(f, T(5) + 20, NEVER)} tiles={[{ t: '0', bad: true }, { t: '4' }, { t: '9' }, { t: '6' }, { t: '1' }]} />
      <Cross x={RX - 250} y={560 - 60 * 0.6 - 40} start={T(5) + 30} size={56} />
      <Lbl x={60} y={250} w={900} size={44} color={RED} start={T(5) + 20}>5 different, with 0: zero on the left too</Lbl>
      <Eq x={60} y={420} tex="126\times 6=756" start={L(scene, 6, 0.15)} size={60} color={RED} />
      <Eq x={560} y={420} tex="126\times 3=378" start={L(scene, 6, 0.28)} size={60} color={OK} />
      <Eq x={60} y={540} tex="2142+378=2520" start={L(scene, 6, 0.6)} size={64} color={RED} />
    </>
  );
};

const VCard: React.FC<{ hl?: [string, string]; size?: number; x?: number; y?: number; w?: number }> = ({ hl = [INK, INK], size = 50, x = 80, y = 125, w = 1760 }) => (
  <QCard x={x} y={y} w={w} size={size}>
    How many four-digit positive integers <Tex tex="\overline{abcd}" size={Math.max(50, size)} /> have digits with <Tex tex="a<b" size={Math.max(50, size)} color={hl[0]} /> and <Tex tex="b>c>d" size={Math.max(50, size)} color={hl[1]} />?
  </QCard>
);
const R4t: Sg[] = [{ t: '<' }, { t: '>' }, { t: '>' }];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h1 = pulse(f, L(scene, 0, 0.45), L(scene, 0, 1.0));
  const h2 = pulse(f, L(scene, 1, 0.2), L(scene, 1, 0.95));
  const tiles = ['a', 'b', 'c', 'd'].map((t, i) => ({ t, glow: i < 2 ? h1 * 0.6 : 0 }) as Tl).map((t, i) => (i >= 1 ? { ...t, glow: Math.max(t.glow ?? 0, h2 * 0.6) } : t));
  return (
    <>
      <VCard hl={[h1 > 0 ? GRN : INK, h2 > 0 ? VIO : INK]} />
      <Roof cx={960} base={720} s={0.9} tiles={tiles} signs={R4t.map((s, i) => ({ ...s, color: i === 0 && h1 > 0 ? GRN : i > 0 && h2 > 0 ? VIO : C.muted }))} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={80} y={125} w={1130} size={42} />
    <Roof cx={600} base={620} s={0.8} tiles={['a', 'b', 'c', 'd'].map((t) => ({ t }))} signs={R4t} />
    <Countdown scene={scene} seconds={5} x={1500} y={520} tick={TICK} />
  </>
);

const VarAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const data: [string, string, string, string, number][] = [
    ['2', '1', '1', '1', L(scene, 1, 0.5)],
    ['3', '2', '3', '6', L(scene, 2, 0.2)],
    ['4', '3', '6', '18', L(scene, 2, 0.45)],
    ['5', '4', '10', '40', L(scene, 2, 0.7)],
    ['6', '5', '15', '75', L(scene, 3, 0.25)],
    ['7', '6', '21', '126', L(scene, 3, 0.65)],
    ['8', '7', '28', '196', L(scene, 4, 0.3)],
    ['9', '8', '36', '288', L(scene, 4, 0.7)],
  ];
  const t5 = L(scene, 5, 0);
  const rev = ease(f, L(scene, 5, 0.7), 12);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, t5 - 6, 8) }}>
        <Roof cx={RCX} base={RB} s={0.7} tiles={['', '', '', ''].map((_, i) => ({ t: i === 1 ? '?' : '', glow: i === 1 ? pulse(f, L(scene, 0, 0.1), L(scene, 0, 0.5)) : 0 }))} signs={R4t} />
        <Lbl x={60} y={620} w={420} size={44} color={GRN} start={L(scene, 0, 0.4)}>left: not 0</Lbl>
        <Lbl x={440} y={620} w={540} size={44} color={VIO} start={L(scene, 0, 0.55)}>right pair: 0 is allowed</Lbl>
        <Eq x={60} y={720} tex="1210" start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} size={64} />
      </div>
      <Table x={980} y={110} head={['second', 'left', 'right pairs', 'numbers']} cw={[170, 170, 270, 270]} rowH={72}
        rows={data.map(([a, b, c, d, t]) => ({ c: [a, b, c, d], t }))} />
      <Eq x={60} y={250} tex="\begin{aligned}1+6+18+40+{}&\\75+126+196+288&=\end{aligned}" start={t5 + 10} size={56} />
      <div style={{ position: 'absolute', left: 60, top: 470, width: 260, height: 90, borderRadius: 20, border: `6px dashed ${rev > 0 ? OK : C.line}`, background: rev > 0 ? OK : 'transparent', color: '#fff', fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '78px', opacity: ease(f, t5 + 10, 10) }}>
        <span style={{ opacity: rev }}>750</span>
      </div>
      <Chime start={L(scene, 5, 1)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pulse(f, L(scene, 0, 0.1), L(scene, 0, 0.35));
  return (
    <>
      <Roof cx={960} base={620} tiles={[{ t: '?' }, { t: '?' }, { t: '?', glow: g }, { t: '?' }, { t: '?' }]} signs={SG5()} />
      <Chip x={470} y={160} a="1" b="2" color={GRN} start={L(scene, 0, 0.5)} arrow="up" />
      <Chip x={1150} y={160} a="2" b="1" color={VIO} start={L(scene, 0, 0.7)} arrow="down" />
      <Tick x={1500} y={500} start={L(scene, 1, 0.2)} />
      <Lbl x={1160} y={690} w={560} size={44} color={OK} start={L(scene, 1, 0.2)}>0 on the right: fine</Lbl>
      <Cross x={540} y={500} start={L(scene, 1, 0.45)} />
      <Lbl x={240} y={690} w={560} size={44} color={RED} start={L(scene, 1, 0.45)}>0 in front: no</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-middle': Middle,
  'sol1-order': Order,
  'sol1-four': FourScene,
  'sol1-table': TableScene,
  'sol1-add': AddScene,
  'sol2-five': Five,
  'sol2-four': FourSol,
  'sol2-three': Three,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the digit roof 3 7 9 7 2 with its signs; no answer, no zero. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Where Can', <span key="a" style={{ color: RED, whiteSpace: 'nowrap' }}>0 Go?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      <Roof cx={330} base={420} s={0.76} pitch={185} tiles={['3', '7', '9', '7', '2'].map((t) => ({ t }))} signs={SG5()} />
    </div>
  </ThumbFrame>
);
void [clamp, pop];
export type { Scene };
