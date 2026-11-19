import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-17-terminating-three-digits';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const B2 = C.blue; // factor 2
const A5 = C.amber; // factor 5
const KEEP = C.primary; // exactly 3 digits
const GREY = '#9aa3ad';
const ERR = C.red;
const OK = C.green;
const VIO = C.violet;
const tc = (col: string, s: string) => `\\textcolor{${col}}{${s}}`;
const NN = tc(VIO, 'n');
const MM = tc(VIO, 'm');
const T2 = tc(B2, '2');
const T5 = tc(A5, '5');

// ---------- helpers ----------
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** l(i, t) = frame of line i (t = fraction in); c(i, word) = frame where `word` is about to be said in line i. */
const mk = (s: Scene) => {
  const l = (i: number, t = 0) => at(s, i, t);
  const c = (i: number, w: string, nth = 0, bias = 0) => {
    const text = s.lines[i].text.toLowerCase();
    let idx = -1;
    for (let k = 0; k <= nth; k++) idx = text.indexOf(w.toLowerCase(), idx + 1);
    if (idx < 0) return l(i, 0.5);
    return l(i, Math.min(0.97, Math.max(0, (idx / text.length) * 0.9 + 0.04 + bias)));
  };
  return { l, c };
};

const Fx: React.FC<{ start?: number; end?: number; dy?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ start = -99, end, dy = 16, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <span style={{ display: 'inline-block', opacity: o, transform: `translateY(${(1 - o) * dy}px)`, whiteSpace: 'nowrap', ...style }}>{children}</span>;
};

/** Show-and-hide window for a block of absolutely positioned things. */
const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Rw: React.FC<{ x: number; y: number; c?: boolean; gap?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, c, gap = 26, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', transform: c ? 'translate(-50%,-50%)' : 'translateY(-50%)', ...style }}>{children}</div>
);

const X: React.FC<{ tex: string; size?: number; color?: string; start?: number; end?: number }> = ({ tex, size = 56, color, start, end }) => (
  <Fx start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Fx>
);

const W: React.FC<{ size?: number; color?: string; weight?: number; start?: number; end?: number; children: React.ReactNode }> = ({ size = 46, color = C.ink, weight = 800, start, end, children }) => (
  <Fx start={start} end={end} style={{ fontSize: size, fontWeight: weight, color }}>
    {children}
  </Fx>
);

const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 40, c, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

/** Inline pill (for flex rows). */
const Lbl: React.FC<{ color: string; size?: number; start?: number; children: React.ReactNode }> = ({ color, size = 36, start, children }) => (
  <Fx start={start} style={{ background: color, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: size, fontWeight: 800 }}>
    {children}
  </Fx>
);

const pulseAt = (f: number, a: number, dur = 20) => (f < a || f > a + dur ? 0 : Math.sin(Math.PI * ((f - a) / dur)));

const Tick: React.FC<{ size?: number; start?: number; ok?: boolean }> = ({ size = 54, start = 0, ok = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ opacity: p, transform: `scale(${0.6 + 0.4 * p})`, flex: 'none' }}>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the question card + choices ----------
const VALS = ['2', '3', '4', '6', '7'];

const QCard: React.FC<{ start?: number; y?: number; w?: number; a?: number; b?: number }> = ({ start = -99, y = 150, w = 1680, a = 1e9, b = 1e9 }) => (
  <Card x={120} y={y} w={w} start={start} style={{ padding: '22px 40px' }}>
    <div style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.4 }}>
      For how many positive whole numbers <Tex tex="n" size={50} /> is <Tex tex="1/n" size={50} /> a <Mark on={a}>terminating decimal</Mark> with{' '}
      <Mark on={b}>exactly 3 digits after the decimal point</Mark>?
    </div>
  </Card>
);

const Chips: React.FC<{ y: number; x0?: number; pitch?: number; cw?: number; start?: number; pulse?: number[]; lit?: number; litAt?: number; bad?: { i: number; at: number }[]; size?: number }> = ({ y, x0 = 437, pitch = 214, cw = 190, start = -99, pulse = [], lit, litAt = 0, bad = [], size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        const isBad = bad.some((b) => b.i === i && f >= b.at);
        const pl = pulse[i] !== undefined && f >= pulse[i] && f < pulse[i] + 24;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch, top: y, width: cw, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? OK : isBad ? 'rgba(239,67,67,0.10)' : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: pl ? `6px solid ${VIO}` : isBad ? `4px solid ${ERR}` : undefined, transform: on || pl ? 'scale(1.08)' : undefined, ...fadeUp(f, start, 10) }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};

/** Figure A: 1/n = 0.[ ][ ][ ] with `slots` empty boxes. fill = digits dropped in; glow = [from, to] frames. */
const Slots: React.FC<{ n: number; sw: number; sh: number; glow?: [number, number]; fill?: { d: string; at: number }[]; fs?: number; color?: string }> = ({ n, sw, sh, glow, fill = [], fs = 80, color = GREY }) => {
  const f = useCurrentFrame();
  const g = glow ? ease(f, glow[0], 10) * (1 - ease(f, glow[1], 10)) : 0;
  return (
    <>
      {range(n).map((i) => {
        const d = fill[i];
        const p = d ? ease(f, d.at, 10) : 0;
        return (
          <div key={i} style={{ width: sw, height: sh, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${g > 0.3 ? KEEP : '#c3c9d4'}`, background: g > 0.3 ? 'rgba(12,194,129,0.12)' : '#fff', boxShadow: g > 0.3 ? `0 0 0 ${8 * g}px rgba(12,194,129,0.22)` : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color }}>
            {d && <span style={{ opacity: p, transform: `translateY(${(1 - p) * -50}px)` }}>{d.d}</span>}
          </div>
        );
      })}
    </>
  );
};

const FigA: React.FC<{ x: number; y: number; n?: number; size?: number; sw?: number; sh?: number; start?: number; glow?: [number, number]; tagAt?: number; tag?: string }> = ({ x, y, n = 3, size = 80, sw = 110, sh = 130, start = -99, glow, tagAt, tag }) => (
  <>
    <Rw x={x} y={y} c gap={14}>
      <Fx start={start}>
        <Tex tex={`\\dfrac{1}{${NN}} = 0.`} size={size} />
      </Fx>
      <Fx start={start} style={{ display: 'inline-flex', gap: 14 }}>
        <Slots n={n} sw={sw} sh={sh} glow={glow} />
      </Fx>
    </Rw>
    {tag && <Tag x={x + size * 1.9} y={y + sh / 2 + 18} c start={tagAt ?? start} color={GREY} size={40}>{tag}</Tag>}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const qAt = c(0, 'believe');
  return (
    <Bg>
      <QCard />
      {[640, 960, 1280].map((x, i) => {
        const p = ease(f, qAt + i * 6, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: x - 36, top: 346 - 22 * p, width: 72, height: 72, borderRadius: '50%', background: '#e6e9ef', color: GREY, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p }}>
            ?
          </div>
        );
      })}
      <Chips y={360} />
      <Rw x={1610} y={620} c>
        <X tex="\dfrac{1}{250} = 0.004" size={64} start={c(0, 'zero point')} />
      </Rw>
      <Rw x={1610} y={745} c>
        <Lbl color={KEEP} start={c(0, 'counts')} size={40}>3 digits!</Lbl>
      </Rw>
      <FigA x={960} y={650} start={-99} tag="exactly 3 digits" />
      <div style={{ opacity: 0 * l(0) * f }} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  return (
    <Bg>
      <QCard a={c(1, 'terminating')} b={c(2, 'exactly')} />
      <Chips y={360} pulse={[c(3, 'two'), c(3, 'three'), c(3, 'four'), c(3, 'six'), c(3, 'seven')]} />
      <FigA x={960} y={650} glow={[l(2, 0.1), l(3, 0)]} tag="exactly 3 digits" />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const t1 = l(0, 0.45);
  const t2 = c(1, 'and the threes');
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={-99} style={{ padding: '12px 40px', textAlign: 'center' }}>
        <div style={{ fontSize: 46, fontWeight: 700 }}>
          How many <Tex tex="n" size={48} /> make <Tex tex="1/n" size={48} /> stop after exactly 3 digits?
        </div>
      </Card>
      {/* L1: 1/8 = 0.125 */}
      <Vis a={l(0, 0.05)}>
        <Rw x={560} y={352} c>
          <X tex="\dfrac{1}{8} = 0.125" size={76} start={c(0, 'one over eight')} />
        </Rw>
        <Rw x={1400} y={352} c gap={10}>
          <W size={80} weight={900} color={GREY} start={t1 - 8}>0.</W>
          <Slots n={3} sw={100} sh={120} fill={[{ d: '1', at: c(0, 'zero point') + 10 }, { d: '2', at: c(0, 'zero point') + 24 }, { d: '5', at: c(0, 'zero point') + 38 }]} color={KEEP} />
        </Rw>
        <Rw x={1400} y={444} c gap={16}>
          <Tick start={c(0, 'it stops')} />
          <W size={48} color={KEEP} start={c(0, 'it stops')}>stops</W>
        </Rw>
      </Vis>
      {/* L2: 1/3 = 0.333... */}
      <Vis a={l(1, 0.05)}>
        <Rw x={560} y={570} c>
          <X tex="\dfrac{1}{3} = 0.333\ldots" size={76} start={c(1, 'one over three')} />
        </Rw>
        <Rw x={1190} y={570} gap={10}>
          <W size={80} weight={900} color={GREY} start={l(1, 0.3)}>0.</W>
          {['3', '3', '3'].map((d, i) => (
            <div key={i} style={{ width: 100, height: 120, boxSizing: 'border-box', borderRadius: 22, border: '5px dashed #c3c9d4', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: GREY, opacity: ease(f, l(1, 0.32 + i * 0.05), 8) }}>
              {d}
            </div>
          ))}
        </Rw>
        {range(4).map((i) => {
          const p = ease(f, t2 + i * 9, 40);
          return (
            <div key={i} style={{ position: 'absolute', left: 1510 + i * 70 + p * 60, top: 530, fontSize: 80, fontWeight: 900, color: GREY, opacity: ease(f, t2 + i * 9, 6) * (1 - p) * 0.9 }}>
              3
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 1800, top: 550, fontSize: 80, fontWeight: 900, color: GREY, opacity: ease(f, t2 + 36, 10) }}>…</div>
        <Tag x={1400} y={660} c start={c(1, 'it never stops')} color={GREY} size={40}>never stops</Tag>
      </Vis>
      {/* L3: goal */}
      <Vis a={l(2, 0.05)}>
        <Card x={260} y={745} w={1400} start={l(2, 0.1)} color={KEEP} style={{ padding: '10px 30px', textAlign: 'center' }}>
          <div style={{ fontSize: 48, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, whiteSpace: 'nowrap' }}>
            <Tex tex="1/n" size={52} /> stops after exactly 3 digits <span style={{ color: KEEP }}>→</span> how many <Tex tex="n" size={52} />?
          </div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard start={0} w={1180} />
    <Chips y={470} x0={130} pitch={206} cw={186} start={4} size={44} />
    <FigA x={650} y={690} size={64} sw={90} sh={110} start={6} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- thousandths ----------
const Thousandths: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  return (
    <Bg>
      <Rw x={960} y={175} c>
        <W size={60} color={C.ink} start={l(0, 0.45)}>Think in thousandths</W>
      </Rw>
      {/* L2 */}
      <Vis a={l(1, 0.02)}>
        <Rw x={960} y={370} c gap={50} style={{ alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, marginTop: 50 }}>
            <X tex="0.125" size={76} start={c(1, 'zero point')} />
            <Lbl color={KEEP} start={c(1, 'three digits') } size={38}>3 digits</Lbl>
          </div>
          <div style={{ marginTop: 56 }}>
            <X tex="=" size={76} start={c(1, 'is one hundred')} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <X tex="\dfrac{125}{1000}" size={70} start={c(1, 'one hundred twenty')} />
            <Lbl color={KEEP} start={c(1, 'over one thousand')} size={38}>3 zeros</Lbl>
          </div>
        </Rw>
      </Vis>
      {/* L3 */}
      <Rw x={900} y={625} c gap={30}>
        <X tex={`\\dfrac{1}{${NN}} = \\dfrac{${MM}}{1000}`} size={62} start={l(2, 0.12)} />
        <Lbl color={VIO} start={c(2, 'some whole number')}>m = a whole number</Lbl>
      </Rw>
      {/* L4 */}
      <Rw x={760} y={775} c gap={36}>
        <X tex={`${NN} \\times ${MM} = 1000`} size={64} start={l(3, 0.28)} />
        <Lbl color={KEEP} start={c(3, 'so n divides')} size={42}>n divides 1000</Lbl>
      </Rw>
    </Bg>
  );
};

// ---------- divisors ----------
const PAIRS: [number, number][] = [[1, 1000], [2, 500], [4, 250], [5, 200], [8, 125], [10, 100], [20, 50], [25, 40]];
const Divisors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const starts = [c(1, 'one and'), c(1, 'two and'), c(1, 'four and'), c(1, 'five and'), c(2, 'eight and'), c(2, 'ten and'), c(2, 'twenty and'), c(2, 'twenty-five and')];
  const flash = 0;
  return (
    <Bg>
      <Rw x={960} y={175} c>
        <W size={60} start={l(0, 0.2)}>Divisor pairs of 1000</W>
      </Rw>
      {PAIRS.map(([a, b], i) => {
        const col = i < 4 ? 0 : 1;
        const r = i % 4;
        const hot = i === 7 ? flash : 0;
        return (
          <Card key={i} x={405 + col * 650} y={250 + r * 100} w={460} start={starts[i]} style={{ height: 82, padding: '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, border: hot ? `5px solid ${A5}` : undefined, transform: `scale(${1 + 0.08 * hot})` }}>
            {a} <span style={{ color: C.muted, margin: '0 18px' }}>×</span> {b}
          </Card>
        );
      })}
      <Card x={420} y={655} w={1080} start={c(3, 'nothing')} style={{ padding: '4px 20px', textAlign: 'center', background: '#eef0f4' }}>
        <div style={{ fontSize: 44, fontWeight: 700, color: C.muted }}>26, 27, …, 39: none divide 1000</div>
      </Card>
      <Rw x={960} y={785} c>
        <X tex="8 \text{ pairs} \to 16 \text{ divisors}" size={60} start={c(3, 'eight pairs')} />
      </Rw>
    </Bg>
  );
};

// ---------- check ----------
const NS = [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000];
const DEC: Record<number, string> = { 1: '1', 2: '0.5', 4: '0.25', 5: '0.2', 8: '0.125', 10: '0.1', 20: '0.05', 25: '0.04', 40: '0.025', 50: '0.02', 100: '0.01', 125: '0.008', 200: '0.005', 250: '0.004', 500: '0.002', 1000: '0.001' };
const SHORT = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const KEEPERS = [8, 40, 125, 200, 250, 500, 1000];

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const fillAt = (i: number) => l(1, 0.2 + (i * 0.5) / 16);
  const greyAt = (n: number) => l(2, 0.08 + SHORT.indexOf(n) * 0.065);
  const keepAt = (n: number) => [c(3, 'eight'), c(3, 'forty'), c(3, 'one hundred twenty'), c(3, 'two hundred,'), c(3, 'two hundred fifty'), c(3, 'five hundred'), c(3, 'one thousand')][KEEPERS.indexOf(n)];
  const finale = ease(f, l(5, 0.02), 14);
  const ansAt = c(5, 'seven');
  return (
    <Bg>
      <Rw x={960} y={175} c style={{ opacity: 1 - finale }}>
        <W size={56} start={l(0, 0.1)}>Divides 1000 isn't enough</W>
      </Rw>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.99 * finale }}>
        {NS.map((n, i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const x = 85 + col * 440;
          const y = 250 + row * 118;
          const filled = n === 2 ? f >= c(0, 'zero point five') : f >= fillAt(i);
          const shortG = SHORT.includes(n) ? ease(f, greyAt(n), 10) : 0;
          const kp = KEEPERS.includes(n) ? ease(f, keepAt(n), 10) : 0;
          const zoom = n === 250 ? pulseAt(f, l(4, 0.35), 40) : 0;
          const showAt = l(0, 0.1) + i * 2;
          const o = ease(f, showAt, 10);
          return (
            <div key={n} style={{ position: 'absolute', left: x, top: y, width: 410, height: 96, boxSizing: 'border-box', borderRadius: 22, background: kp ? 'rgba(12,194,129,0.14)' : C.card, border: `${kp ? 6 : 3}px solid ${kp ? KEEP : '#dde1e8'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 800, color: shortG ? GREY : C.ink, opacity: o * (1 - 0.6 * shortG), transform: `scale(${1 + 0.22 * zoom})`, zIndex: zoom > 0 ? 5 : 0 }}>
              <span>
                1/{n}
                {filled && <span style={{ opacity: n === 2 ? ease(f, c(0, 'zero point five'), 8) : ease(f, fillAt(i), 8) }}> = {n === 250 && f >= l(4, 0.3) ? <span>0.<span style={{ borderBottom: `7px solid ${ERR}`, paddingBottom: 0 }}>00</span>4</span> : DEC[n]}</span>}
              </span>
            </div>
          );
        })}
        <Tag x={85 + 1 * 440 + 330} y={250 + 0 * 118 - 26} start={c(0, 'one digit')} color={GREY} size={32}>1 digit</Tag>
        <Tag x={960} y={745} c start={l(1, 0.12)} end={l(2, 0.04)} color={C.ink} size={38}>16 divisors: keep exactly 3 digits</Tag>
        <Tag x={960} y={745} c start={c(2, "that's nine")} end={l(3, 0.0)} color={GREY} size={44}>9 stop too early</Tag>
        <Tag x={960} y={745} c start={l(3, 0.05)} end={l(4, 0)} color={KEEP} size={44}>exactly 3 digits</Tag>
        <Tag x={960} y={745} c start={l(4, 0.45)} end={l(5, 0)} color={ERR} size={44}>the zeros count!</Tag>
      </div>
      {/* L7 */}
      {finale > 0.02 && (
        <>
          <Rw x={620} y={420} c style={{ opacity: finale }}>
            <X tex="16 - 9 = 7" size={104} start={l(5, 0.05)} />
          </Rw>
          <Confetti x={1320} y={420} start={ansAt} seed={7} />
          <Badge x={1320} y={420} value="7" start={ansAt} />
          <div style={{ position: 'absolute', left: 1130, top: 610, width: 380, height: 96, boxSizing: 'border-box', borderRadius: 22, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, opacity: ease(f, c(5, 'choice e'), 10) }}>
            <span style={{ opacity: 0.8, fontSize: 40, marginRight: 14 }}>E</span>7
          </div>
          <Chime at={l(5, 0.93)} />
        </>
      )}
    </Bg>
  );
};

// ---------- the twos-and-fives grid (Figure B) ----------
type CellSt = { bg?: string; border?: string; bw?: number; color?: string; o?: number; s?: number; cross?: boolean; z?: number };
const V4 = (a: number, b: number) => 2 ** a * 5 ** b;
const hdr = (a: number, w: string) => `${a} ${w}${a === 1 ? '' : 's'}`;

const Grid: React.FC<{
  n?: number; x: number; y: number; cw?: number; ch?: number; gap?: number; fs?: number; hfs?: number;
  show?: (a: number, b: number) => number; vals?: boolean;
  st?: (a: number, b: number, f: number) => CellSt;
  rowH?: (a: number) => number; colH?: (b: number) => number; badge?: boolean;
}> = ({ n = 4, x, y, cw = 150, ch = 110, gap = 10, fs = 56, hfs = 40, show = () => -99, vals = true, st, rowH = () => -99, colH = () => -99, badge = false }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((b) => (
        <div key={`c${b}`} style={{ position: 'absolute', left: x + b * (cw + gap), top: y - 58, width: cw, textAlign: 'center', fontSize: hfs, fontWeight: 800, color: A5, whiteSpace: 'nowrap', opacity: ease(f, colH(b), 10) }}>
          {hdr(b, 'five')}
        </div>
      ))}
      {range(n).map((a) => (
        <div key={`r${a}`} style={{ position: 'absolute', left: x - 330, top: y + a * (ch + gap), width: 310, height: ch, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: hfs, fontWeight: 800, color: B2, whiteSpace: 'nowrap', opacity: ease(f, rowH(a), 10) }}>
          {hdr(a, 'two')}
        </div>
      ))}
      {range(n * n).map((k) => {
        const a = Math.floor(k / n);
        const b = k % n;
        const o0 = ease(f, show(a, b), 10);
        const s = st ? st(a, b, f) : {};
        return (
          <div key={k} style={{ position: 'absolute', left: x + b * (cw + gap), top: y + a * (ch + gap), width: cw, height: ch, boxSizing: 'border-box', borderRadius: 18, background: s.bg ?? C.card, border: `${s.bw ?? 3}px solid ${s.border ?? '#dde1e8'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 800, color: s.color ?? C.ink, opacity: o0 * (s.o ?? 1), transform: `scale(${s.s ?? 1})`, zIndex: s.z ?? 0, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
            {vals && V4(a, b)}
            {badge && a > 0 && b === 0 && <span style={{ position: 'absolute', left: 4, top: -2, fontSize: 24, color: B2 }}>×2</span>}
            {badge && b > 0 && <span style={{ position: 'absolute', left: 4, top: -2, fontSize: 24, color: A5 }}>×5</span>}
            {s.cross && (
              <svg width={cw} height={ch} style={{ position: 'absolute', left: -3, top: -3 }}>
                <path d={`M16 14 L${cw - 16} ${ch - 14} M${cw - 16} 14 L16 ${ch - 14}`} stroke={ERR} strokeWidth={9} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

const GX = 520;
const GY = 230;
const isRing = (a: number, b: number) => a === 3 || b === 3;

const GridScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const gone = c(4, 'start with one') - 6;
  const dn = c(4, 'going down');
  const ac = c(4, 'going across');
  const show = (a: number, b: number) => (a === 0 && b === 0 ? c(4, 'start with one') : b === 0 ? dn + 8 + (a - 1) * 9 : ac + 6 + (a * 3 + b - 1) * 4);
  const six = l(5, 0.3);
  return (
    <Bg>
      <Rw x={960} y={180} c style={{ opacity: 1 - ease(f, gone, 8) }}>
        <W size={60} start={l(0, 0.2)}>Twos and fives</W>
      </Rw>
      {/* L2 */}
      <Vis a={l(1, 0.02)} b={gone}>
        <Rw x={960} y={330} c gap={34}>
          <X tex="1000 = 10 \times 10 \times 10" size={72} start={c(1, 'one thousand is')} />
        </Rw>
        <Rw x={960} y={460} c gap={34}>
          <X tex={`10 = ${T2} \\times ${T5}`} size={72} start={c(1, 'each ten')} />
        </Rw>
      </Vis>
      {/* L3 */}
      <Vis a={l(2, 0.02)} b={gone}>
        <Rw x={960} y={600} c gap={30}>
          <X tex={`1000 = ${T2} \\times ${T2} \\times ${T2} \\times ${T5} \\times ${T5} \\times ${T5}`} size={64} start={l(2, 0.1)} />
        </Rw>
      </Vis>
      <Vis a={l(2, 0.35)} b={gone}>
        <Rw x={868} y={700} c><Lbl color={B2} start={c(2, 'three twos')} size={40}>three 2s</Lbl></Rw>
        <Rw x={1290} y={700} c><Lbl color={A5} start={c(2, 'three fives')} size={40}>three 5s</Lbl></Rw>
      </Vis>
      {/* L4 */}
      <Vis a={l(3, 0.02)} b={gone}>
        <Rw x={960} y={795} c gap={16}>
          <W size={50} start={l(3, 0.1)}>a divisor =</W>
          <W size={50} color={B2} start={c(3, 'zero to three twos')}>(0 to 3 twos)</W>
          <W size={50} start={c(3, 'and zero')}>×</W>
          <W size={50} color={A5} start={c(3, 'and zero')}>(0 to 3 fives)</W>
        </Rw>
      </Vis>
      {/* L5-L6 */}
      <Grid x={GX} y={GY} show={show} badge rowH={(a) => dn + a * 6} colH={(b) => ac + b * 4}
        st={(a, b, ff) => (ff >= six ? { s: 1 + 0.1 * pulseAt(ff, six + (a + b) * 2, 22), border: KEEP, bw: 3 } : {})} />
      <Vis a={six}>
        <Rw x={1560} y={440} c>
          <X tex="4 \times 4 = 16" size={84} start={six} />
        </Rw>
        <Rw x={1560} y={560} c>
          <W size={46} color={C.muted} start={six + 6}>the same 16 divisors</W>
        </Rw>
      </Vis>
    </Bg>
  );
};

/** A tile for a prime factor (2 blue / 5 amber); `ghost` = a faint "extra" one. */
const Tile: React.FC<{ x: number; y: number; v: 2 | 5; start: number; ghost?: boolean }> = ({ x, y, v, start, ghost }) => {
  const f = useCurrentFrame();
  const col = v === 2 ? B2 : A5;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, boxSizing: 'border-box', borderRadius: 20, background: ghost ? 'rgba(245,159,10,0.08)' : '#fff', border: `5px ${ghost ? 'dashed' : 'solid'} ${col}`, color: col, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, start, 10) * (ghost ? 0.7 : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 16}px)` }}>
      {v}
    </div>
  );
};

const Link: React.FC<{ x1: number; x2: number; y: number; start: number; color?: string; depth?: number }> = ({ x1, x2, y, start, color = GREY, depth = 56 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  const len = Math.abs(x2 - x1) + depth * 2;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }}>
      <path d={`M${x1} ${y} C${x1} ${y + depth * 1.4} ${x2} ${y + depth * 1.4} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={len * 2} strokeDashoffset={len * 2 * (1 - p)} opacity={0.9} />
    </svg>
  );
};

const Bigger: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const hi = (a: number, b: number) => (a === 3 && b === 1 ? { border: VIO, bw: 7, s: 1 + 0.1 * pulseAt(f, l(0, 0.3), 24) + 0.04, z: 3 } : { o: 0.55 });
  const tx = 1240;
  const ty = 300;
  const px = (i: number) => tx + 40 + i * 100;
  const eqGone = l(3, 0);
  return (
    <Bg>
      <Grid x={GX} y={GY} rowH={() => -99 + 0} colH={() => -99} show={() => -99} st={hi} />
      {/* L1 + L2: the factor tiles of 40 */}
      <Vis b={eqGone}>
        <Rw x={tx} y={ty - 100} c={false}>
          <W size={50} start={l(0, 0.25)}>40 =</W>
        </Rw>
        {([2, 2, 2, 5] as const).map((v, i) => (
          <Tile key={i} x={px(i) - 42} y={ty} v={v} start={l(0, 0.3 + i * 0.1)} />
        ))}
        <Vis b={l(2, 0)}>
        <Link x1={px(2)} x2={px(3)} y={ty + 90} start={c(1, 'every two')} />
        {([5, 5] as const).map((v, i) => (
          <Tile key={i} x={px(4 + i) - 42} y={ty} v={v} ghost start={c(1, 'two more fives')} />
        ))}
        <Link x1={px(1)} x2={px(4)} y={ty + 90} start={c(1, 'every five')} depth={80} />
        <Link x1={px(0)} x2={px(5)} y={ty + 90} start={c(1, 'every five') + 8} depth={110} />
        <Tag x={tx + 100} y={ty + 240} start={c(1, 'two more fives')} color={A5} size={40}>two more 5s</Tag>
        </Vis>
      </Vis>
      {/* L3 */}
      <Vis a={l(2, 0.02)} b={eqGone}>
        <Rw x={tx} y={530} gap={14}>
          <X tex="\dfrac{1}{40} = \dfrac{1 \times 25}{40 \times 25}" size={52} start={l(2, 0.05)} />
        </Rw>
        <Rw x={tx} y={705} gap={20}>
          <X tex="= \dfrac{25}{1000} = 0.025" size={52} start={c(2, 'twenty-five over')} />
          <Lbl color={A5} start={l(2, 0.3)} size={34}>25 = 5 × 5</Lbl>
        </Rw>
      </Vis>
      {/* L4 */}
      <Card x={tx - 10} y={260} w={640} start={eqGone + 4} color={KEEP} style={{ padding: '24px 28px' }}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>
          Only <span style={{ color: B2 }}>2s</span> and <span style={{ color: A5 }}>5s</span> in n: digits after the point = the <span style={{ color: KEEP }}>bigger</span> count
        </div>
        <div style={{ marginTop: 14, fontSize: 38, fontWeight: 700, color: C.muted, opacity: ease(f, l(3, 0.55), 12) }}>
          1/8: three <span style={{ color: B2 }}>2s</span>, no <span style={{ color: A5 }}>5s</span> → 0.125
        </div>
      </Card>
    </Bg>
  );
};

const Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const rowT = [c(1, 'eight'), c(1, 'forty'), c(1, 'two hundred'), c(1, 'one thousand')];
  const colT = [c(2, 'one hundred'), c(2, 'two hundred fifty'), c(2, 'five hundred'), c(2, 'one thousand')];
  const cornerAt = c(3, 'one thousand');
  const blockAt = l(4, 0.1);
  const st = (a: number, b: number, ff: number): CellSt => {
    let s: CellSt = {};
    const inL = isRing(a, b);
    if (inL && ff >= l(0, 0.45)) s = { bg: 'rgba(12,194,129,0.16)', border: KEEP, bw: 6 };
    let pz = 0;
    if (a === 3) pz = Math.max(pz, pulseAt(ff, rowT[b], 24));
    if (b === 3) pz = Math.max(pz, pulseAt(ff, colT[a], 24));
    if (a === 3 && b === 3) pz = Math.max(pz, pulseAt(ff, cornerAt, 30));
    if (a === 3 && b === 3 && ff >= cornerAt) s = { ...s, border: ERR, bw: 8, bg: 'rgba(12,194,129,0.28)' };
    if (!inL && ff >= blockAt) s = { ...s, border: GREY, bw: 5, bg: '#eef0f4', color: GREY };
    return { ...s, s: 1 + 0.12 * pz, z: pz > 0 ? 3 : 0 };
  };
  return (
    <Bg>
      <Grid x={GX} y={GY} rowH={() => -99} colH={() => -99} st={st} />
      <Tag x={GX - 95} y={GY + 3 * 120 + 28} c start={l(1, 0.1)} color={B2} size={40}>3 twos</Tag>
      <Tag x={GX + 3 * 160 + 10} y={GY - 66} start={l(2, 0.1)} color={A5} size={40}>3 fives</Tag>
      <Vis a={cornerAt}>
        <Tag x={1180} y={GY + 3 * 120 + 28} start={cornerAt + 4} color={ERR} size={36}>in both</Tag>
      </Vis>
      <Vis a={cornerAt}>
        <Rw x={1560} y={270} c>
          <X tex="4 + 4 - 1 = 7" size={76} start={c(3, 'four plus')} />
        </Rw>
      </Vis>
      <Vis a={l(4, 0.05)}>
        <Rw x={1560} y={410} c>
          <X tex="16 - 9 = 7" size={76} start={c(4, 'sixteen minus')} />
        </Rw>
        <Tag x={1560} y={495} c start={l(4, 0.12)} color={GREY} size={36}>3 by 3: 2 or fewer of each</Tag>
      </Vis>
      <Card x={1210} y={700} w={670} start={l(5, 0.3)} color={KEEP} style={{ padding: '14px 20px', textAlign: 'center' }}>
        <div style={{ fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}>digit count grows → use a grid</div>
      </Card>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const redAt: Record<number, number> = { 8: c(0, 'two times two'), 125: c(0, 'five times five'), 1000: c(0, 'ten times ten') };
  const w40 = c(0, 'forty');
  const w200 = c(1, 'two hundred');
  const cEnd = c(2, 'the right column');
  const dAt = l(3, 0);
  const st = (a: number, b: number, ff: number): CellSt => {
    const v = V4(a, b);
    let s: CellSt = {};
    // B (lines 0-1)
    if (ff < l(1, 0)) {
      if (redAt[v] !== undefined && ff >= redAt[v]) s = { border: ERR, bw: 6, bg: 'rgba(239,67,67,0.10)' };
      if (v === 40 && ff >= w40) s = { border: OK, bw: 7, bg: 'rgba(33,196,93,0.18)', s: 1 + 0.1 * pulseAt(ff, w40, 24) };
    } else if (ff < l(2, 0)) {
      // A (line 1)
      if ((v === 8 || v === 125) && ff >= c(1, 'eight')) s = { border: ERR, bw: 6, bg: 'rgba(239,67,67,0.10)' };
      if (v === 200 && ff >= w200) s = { border: OK, bw: 7, bg: 'rgba(33,196,93,0.18)', s: 1 + 0.1 * pulseAt(ff, w200, 24) };
    } else if (ff < dAt) {
      // C (line 2)
      if (a === 3 && ff >= c(2, 'bottom row')) s = { border: ERR, bw: 6, bg: 'rgba(239,67,67,0.10)' };
      if (b === 3 && a < 3 && ff >= cEnd) s = { border: OK, bw: 6, bg: 'rgba(33,196,93,0.16)' };
    } else {
      // D (line 3)
      if (isRing(a, b)) s = { border: KEEP, bw: 6, bg: 'rgba(12,194,129,0.14)' };
      if (a === 3 && b === 3 && ff >= c(3, 'one thousand')) s = { ...s, cross: true, o: 0.75 };
    }
    return s;
  };
  const px = 1230;
  const Pan: React.FC<{ a: number; b: number; letter: string; v: string; children?: React.ReactNode }> = ({ a, b, letter, v, children }) => (
    <Vis a={a} b={b}>
      <Card x={px} y={200} w={640} start={a} color={ERR} style={{ padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 22 }}>
        <span style={{ color: C.muted, fontSize: 46, fontWeight: 800 }}>{letter}</span>
        <span style={{ fontSize: 66, fontWeight: 900, color: ERR }}>{v}</span>
      </Card>
      {children}
    </Vis>
  );
  return (
    <Bg>
      <Grid x={GX} y={GY} cw={150} ch={110} show={() => -99} rowH={() => -99} colH={() => -99} st={st} />
      {/* B */}
      <Pan a={l(0, 0.02)} b={l(1, 0)} letter="B" v="3">
        <Rw x={px} y={370} gap={0}><X tex="2 \times 2 \times 2" size={52} start={c(0, 'two times two')} /></Rw>
        <Rw x={px} y={450} gap={0}><X tex="5 \times 5 \times 5" size={52} start={c(0, 'five times five')} /></Rw>
        <Rw x={px} y={530} gap={0}><X tex="10 \times 10 \times 10" size={52} start={c(0, 'ten times ten')} /></Rw>
        <Rw x={px} y={660} gap={18}>
          <X tex="\dfrac{1}{40} = 0.025" size={50} start={w40} />
          <Lbl color={OK} start={w40} size={36}>works too!</Lbl>
        </Rw>
      </Pan>
      {/* A */}
      <Pan a={l(1, 0.02)} b={l(2, 0)} letter="A" v="2">
        <Rw x={px} y={380} gap={0}><Lbl color={B2} start={c(1, 'all twos')} size={42}>all 2s</Lbl></Rw>
        <Rw x={px} y={470} gap={0}><Lbl color={A5} start={c(1, 'all fives')} size={42}>all 5s</Lbl></Rw>
        <Rw x={px} y={640} gap={0}><Lbl color={OK} start={w200} size={42}>200 counts too</Lbl></Rw>
      </Pan>
      {/* C */}
      <Pan a={l(2, 0.02)} b={dAt} letter="C" v="4">
        <Rw x={px} y={380} gap={0}><Lbl color={B2} start={c(2, 'bottom row')} size={42}>3 twos: 8, 40, 200, 1000</Lbl></Rw>
        <Rw x={px} y={520} gap={0}><Lbl color={A5} start={cEnd + 4} size={42}>3 fives counts too</Lbl></Rw>
      </Pan>
      {/* D */}
      <Pan a={dAt + 2} b={1e9} letter="D" v="6">
        <Rw x={px} y={390} gap={0}><X tex="3 + 3 = 6" size={68} start={c(3, 'three plus three')} /></Rw>
        <Card x={px} y={520} w={640} start={c(3, 'count that')} color={KEEP} style={{ padding: '14px 24px' }}>
          <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>row + column: count the corner <span style={{ color: KEEP }}>once</span></div>
        </Card>
      </Pan>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start?: number; w?: number }> = ({ start = -99, w = 1680 }) => (
  <Card x={120} y={150} w={w} start={start} style={{ padding: '22px 40px' }}>
    <div style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.4 }}>
      For how many positive whole numbers <Tex tex="n" size={52} /> does <Tex tex="1/n" size={52} /> stop after exactly{' '}
      <span style={{ color: VIO, fontWeight: 900 }}>4</span> digits?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  return (
    <Bg>
      <VCard start={2} />
      <FigA x={960} y={560} n={4} start={l(0, 0.35)} glow={[c(0, 'exactly'), l(0, 1)]} tag="exactly 4 digits" />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={0} w={1180} />
    <FigA x={650} y={600} n={4} size={64} sw={90} sh={110} start={4} tag="exactly 4 digits" />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const gone = l(1, 0);
  const g5 = { x: 500, y: 215, cw: 140, ch: 100, gap: 10, fs: 40, hfs: 36 };
  const inner = (a: number, b: number) => a < 4 && b < 4;
  const st = (a: number, b: number, ff: number): CellSt => {
    let s: CellSt = {};
    if (ff >= l(2, 0.35) && !inner(a, b)) s = { bg: 'rgba(12,194,129,0.16)', border: KEEP, bw: 6 };
    if (a === 4 && b === 4 && ff >= l(3, 0.2)) s = { ...s, s: 1 + 0.08 * pulseAt(ff, l(3, 0.2), 30), border: ERR, bw: 7 };
    return s;
  };
  const ansAt = c(3, 'nine');
  return (
    <Bg>
      <Vis b={gone}>
        <Rw x={960} y={290} c>
          <X tex={`\\dfrac{1}{${NN}} = \\dfrac{${MM}}{10000}`} size={68} start={l(0, 0.1)} />
        </Rw>
        <Rw x={960} y={520} c gap={22} style={{ alignItems: 'flex-start' }}>
          <div style={{ marginTop: 6 }}><X tex="10000 =" size={64} start={c(0, 'ten thousand')} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <X tex={`${T2} \\times ${T2} \\times ${T2} \\times ${T2}`} size={64} start={c(0, 'four twos')} />
            <Lbl color={B2} start={c(0, 'four twos')} size={38}>four 2s</Lbl>
          </div>
          <div style={{ marginTop: -8 }}><X tex="\times" size={64} start={c(0, 'times')} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            <X tex={`${T5} \\times ${T5} \\times ${T5} \\times ${T5}`} size={64} start={c(0, 'four fives')} />
            <Lbl color={A5} start={c(0, 'four fives')} size={38}>four 5s</Lbl>
          </div>
        </Rw>
      </Vis>
      <Grid n={5} {...g5} vals={false} show={(a, b) => l(1, 0.35) + (a + b) * 3} rowH={(a) => l(1, 0.3) + a * 4} colH={(b) => l(1, 0.45) + b * 4} st={st} />
      <Vis a={l(1, 0.5)}>
        <Rw x={1560} y={300} c><X tex="5 \times 5" size={80} start={l(1, 0.55)} /></Rw>
      </Vis>
      <Vis a={c(3, 'five plus')}>
        <Rw x={1560} y={440} c><X tex="5 + 5 - 1 = 9" size={72} start={c(3, 'five plus')} /></Rw>
      </Vis>
      <Confetti x={1560} y={625} start={ansAt} seed={11} />
      <Badge x={1560} y={625} value="9" start={ansAt} />
      <Chime at={l(3, 0.93)} />
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- recap ----------
const MiniL: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 40px)', gap: 6, opacity: ease(f, start, 12) }}>
      {range(16).map((k) => {
        const a = Math.floor(k / 4);
        const b = k % 4;
        const on = isRing(a, b);
        return <div key={k} style={{ width: 40, height: 40, borderRadius: 8, background: on ? KEEP : '#e6e9ef' }} />;
      })}
    </div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const { l } = mk(scene);
  return (
    <Bg>
      <Card x={140} y={150} w={1640} start={l(0, 0.1)} style={{ padding: '28px 40px' }}>
        <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
          3 digits <span style={{ color: KEEP }}>→</span> thousandths <span style={{ color: KEEP }}>→</span> <Tex tex="n" size={54} /> divides 1000
        </div>
      </Card>
      <Card x={140} y={400} w={1640} start={l(1, 0.1)} style={{ padding: '28px 40px', display: 'flex', alignItems: 'center', gap: 40 }}>
        <div style={{ flex: 1, fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>
          Count the <span style={{ color: B2 }}>2s</span> and <span style={{ color: A5 }}>5s</span>: digits = the <span style={{ color: KEEP }}>bigger</span> count
        </div>
        <MiniL start={l(1, 0.3)} />
      </Card>
      <SignOff start={l(2, 0.1)} text="Try five digits next!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  thousandths: Thousandths,
  divisors: Divisors,
  check: Check,
  grid: GridScene,
  bigger: Bigger,
  ring: Ring,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Think</span>, <span key="b">it's <span style={{ color: ERR }}>3?</span></span>]}>
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
      <Tex tex={`\\dfrac{1}{${NN}} = 0.`} size={84} />
      <div style={{ display: 'flex', gap: 8 }}>
        <Slots n={3} sw={88} sh={112} />
      </div>
    </div>
  </ThumbFrame>
);

void clamp;
