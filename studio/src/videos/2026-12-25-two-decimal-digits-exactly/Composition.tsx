import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-two-decimal-digits-exactly';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);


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

const KEEP = C.primary;
const GREY = '#9aa3ad';
const ERR = C.red;
const OK = C.green;
const VIO = C.violet;

/** Red strike-through that draws itself from `start`. */
const Cross: React.FC<{ start: number; color?: string; children: React.ReactNode }> = ({ start, color = ERR, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span style={{ opacity: 1 - 0.55 * p }}>{children}</span>
      <span style={{ position: 'absolute', left: -6, right: -6, top: '50%', height: 7, marginTop: -3, background: color, borderRadius: 4, transform: `scaleX(${p})`, transformOrigin: 'left' }} />
    </span>
  );
};

// ---------- question card + choices ----------
const VALS = ['40', '81', '89', '90', '99'];

const Chips: React.FC<{ y: number; x0?: number; pitch?: number; cw?: number; start?: number; lit?: number; litAt?: number; size?: number }> = ({ y, x0 = 437, pitch = 214, cw = 190, start = -99, lit, litAt = 0, size = 46 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map((v, i) => {
        const on = lit === i && f >= litAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + i * pitch, top: y, width: cw, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? OK : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: on ? 'scale(1.08)' : undefined, ...fadeUp(f, start, 10) }}>
            <span style={{ color: on ? '#fff' : C.muted, fontSize: size * 0.7, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ start?: number; y?: number; w?: number; fs?: number; a?: number; b?: number; d?: number; e?: number }> = ({ start = -99, y = 110, w = 1680, fs = 48, a = 1e9, b = 1e9, d = 1e9, e = 1e9 }) => (
  <Card x={120} y={y} w={w} start={start} style={{ padding: '22px 40px' }}>
    <div style={{ fontSize: fs, fontWeight: 600, lineHeight: 1.4 }}>
      How many fractions <Mark on={a}>between 0 and 1</Mark> are <Mark on={b}>in simplest form</Mark>, have <Mark on={d}>a denominator of at most 100</Mark>, and equal a decimal with{' '}
      <Mark on={e}>exactly two digits after the decimal point</Mark>?
    </div>
  </Card>
);

/** Digit boxes (n empty slots, optionally filled / struck). */
const Slots: React.FC<{ n: number; sw: number; sh: number; fill?: { d: string; at: number }[]; fs?: number; color?: string; glow?: number }> = ({ n, sw, sh, fill = [], fs = 80, color = GREY, glow = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const d = fill[i];
        const p = d ? ease(f, d.at, 10) : 0;
        return (
          <div key={i} style={{ width: sw, height: sh, boxSizing: 'border-box', borderRadius: 22, border: `5px dashed ${glow ? KEEP : '#c3c9d4'}`, background: glow ? 'rgba(12,194,129,0.12)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color }}>
            {d && <span style={{ opacity: p, transform: `translateY(${(1 - p) * -50}px)` }}>{d.d}</span>}
          </div>
        );
      })}
    </>
  );
};

// ---------- hundredths grid ----------
type GridP = {
  x0?: number; y0?: number; cell?: number; pitch?: number;
  appear?: (k: number) => number;
  pulse?: [number, number];
  bigAt?: number;
  strike?: (k: number) => number; // frame the multiple of 10 is struck (1e9 = never)
  unstrikeAt?: number;
  greenAt?: number;
  litA?: number; litB?: number; // cells 1-9 outlined
  slotAt?: number; slotEnd?: number; // empty slot of 100, shown in [slotAt, slotEnd)
  text?: boolean;
};
const Hundredths: React.FC<GridP> = ({ x0 = 120, y0 = 112, cell = 66, pitch = 72, appear = () => -99, pulse, bigAt, strike = () => 1e9, unstrikeAt = 1e9, greenAt = 1e9, litA = 1e9, litB = 1e9, slotAt = 1e9, slotEnd = 1e9, text = true }) => {
  const f = useCurrentFrame();
  const pl = pulse ? ease(f, pulse[0], 8) * (1 - ease(f, pulse[1], 8)) : 0;
  return (
    <>
      {range(99).map((i) => {
        const k = i + 1;
        const x = x0 + pitch * (i % 10);
        const y = y0 + pitch * Math.floor(i / 10);
        const o = ease(f, appear(k), 8);
        if (o < 0.01) return null;
        const mult = k % 10 === 0;
        const struck = mult && f >= strike(k) && f < unstrikeAt;
        const green = f >= greenAt && !mult;
        const lit = k < 10 && f >= litA && f < litB;
        const big = k === 60 && bigAt !== undefined && f >= bigAt;
        const pulsing = mult && pl > 0.05;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: cell * 0.18, background: struck ? 'rgba(239,67,67,0.14)' : green ? 'rgba(12,194,129,0.28)' : big || pulsing ? 'rgba(123,97,255,0.18)' : C.card, border: lit ? `5px solid ${VIO}` : struck ? `4px solid ${ERR}` : pulsing || big ? `5px solid ${VIO}` : green ? `3px solid ${KEEP}` : '2px solid #e0e4ec', opacity: o, transform: `scale(${big ? 1.3 : 1 + (pulsing ? 0.05 * pl : 0)})`, zIndex: big ? 5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell * 0.5, fontWeight: 800, color: struck ? ERR : C.ink }}>
            {text && (struck ? <span style={{ textDecoration: 'line-through' }}>{k}</span> : k)}
          </div>
        );
      })}
      {f >= slotAt && f < slotEnd && (
        <div style={{ position: 'absolute', left: x0 + pitch * 9, top: y0 + pitch * 9, width: cell, height: cell, boxSizing: 'border-box', borderRadius: cell * 0.18, border: `5px dashed ${ERR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: cell * 0.4, fontWeight: 800, color: ERR, opacity: ease(f, slotAt, 10) }}>100</div>
      )}
    </>
  );
};
/** One numbered cell of a tops strip: struck red from `st`, green when `on`. */
const NumCell: React.FC<{ k: number; x: number; y: number; start: number; on?: boolean; st?: number; h?: number }> = ({ k, x, y, start, on, st = 1e9, h = 80 }) => {
  const f = useCurrentFrame();
  const out = f >= st;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 80, height: h, boxSizing: 'border-box', borderRadius: 14, background: out ? 'rgba(239,67,67,0.14)' : on ? OK : C.card, border: out ? `4px solid ${ERR}` : '2px solid #e0e4ec', color: out ? ERR : on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 800, ...fadeUp(f, start, 8) }}>{k}</div>
  );
};
const GRID_DONE = { strike: () => -99, greenAt: -99 };

// ---------- intro ----------
const FracCard: React.FC<{ tex: string; x: number }> = ({ tex, x }) => (
  <Card x={x} y={260} w={420} start={-99} style={{ textAlign: 'center', padding: '24px 20px' }}>
    <Tex tex={tex} size={150} />
  </Card>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { c } = mk(scene);
  return (
    <Bg>
      <FracCard tex="\dfrac{3}{4}" x={330} />
      <FracCard tex="\dfrac{3}{5}" x={1170} />
      <div style={{ position: 'absolute', left: 960 - 55, top: 340, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.08 * pulseAt(f, c(0, 'whose'), 30)})` }}>?</div>
      <Rw x={960} y={780} c>
        <W size={64} color={VIO} start={c(0, 'whose')}>whose decimal is longer?</W>
      </Rw>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const { c } = mk(scene);
  return (
    <Bg>
      <QCard a={c(1, 'between')} b={c(1, 'simplest')} d={c(1, 'denominator')} e={c(2, 'exactly')} />
      <Chips y={420} />
      <Rw x={960} y={680} c gap={14}>
        <W size={80} weight={900} color={GREY} start={c(2, 'exactly')}>0.</W>
        <Fx start={c(2, 'exactly')} style={{ display: 'inline-flex', gap: 14 }}>
          <Slots n={2} sw={110} sh={130} glow={1} />
        </Fx>
      </Rw>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const z = c(2, 'leave');
  const zo = 1 - ease(f, z, 16);
  return (
    <Bg>
      <Vis a={l(0, 0.02)}>
        <Rw x={620} y={200} c><X tex="\dfrac{3}{4} = 0.75" size={80} start={c(0, 'zero point')} /></Rw>
        <Rw x={1300} y={200} c gap={10}>
          <W size={80} weight={900} color={GREY} start={c(0, 'zero point')}>0.</W>
          <Slots n={2} sw={100} sh={120} color={KEEP} fill={[{ d: '7', at: c(0, 'seven') }, { d: '5', at: c(0, 'five') }]} />
        </Rw>
        <Rw x={1650} y={200} c gap={14}><Tick start={c(0, 'two digits')} /></Rw>
        <Rw x={1300} y={300} c><Lbl color={OK} start={c(0, 'two digits')} size={40}>2 digits</Lbl></Rw>
      </Vis>
      <Vis a={l(1, 0.02)}>
        <Rw x={620} y={450} c><X tex="\dfrac{3}{5} = 0.6" size={80} start={c(1, 'zero point')} /></Rw>
        <Rw x={1300} y={450} c gap={10}>
          <W size={80} weight={900} color={GREY} start={c(1, 'zero point')}>0.</W>
          <Slots n={1} sw={100} sh={120} color={ERR} fill={[{ d: '6', at: c(1, 'six') }]} />
        </Rw>
        <Rw x={1650} y={450} c><Tick ok={false} start={c(1, 'only one')} /></Rw>
        <Rw x={1300} y={550} c><Lbl color={ERR} start={c(1, 'only one')} size={40}>1 digit</Lbl></Rw>
      </Vis>
      <Vis a={l(2, 0.02)}>
        <Rw x={960} y={730} c gap={0}>
          <W size={80} start={c(2, 'zero point')}>0.6</W>
          <span style={{ fontSize: 80, fontWeight: 800, opacity: zo, transform: `translateY(${(1 - zo) * 30}px)`, color: zo < 0.99 ? ERR : C.ink }}>0</span>
        </Rw>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard start={0} w={1180} fs={42} y={110} />
    <Chips y={500} x0={130} pitch={206} cw={186} start={4} size={44} />
    <Rw x={650} y={720} c gap={14}>
      <W size={80} weight={900} color={GREY} start={6}>0.</W>
      <Fx start={6} style={{ display: 'inline-flex', gap: 14 }}><Slots n={2} sw={100} sh={120} /></Fx>
    </Rw>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-hundredths ----------
const Sol1Hundredths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const flip = c(0, 'start from');
  const g0 = l(2, 0.3);
  const strikeT = (k: number) => c(5, 'ten') + (k / 10 - 1) * 14;
  const nStruck = range(9).filter((i) => f >= strikeT((i + 1) * 10)).length;
  return (
    <Bg>
      <Hundredths appear={(k) => g0 + k * 1.1} pulse={[l(4, 0.05), l(5, 0)]} bigAt={l(4, 0.4)} strike={strikeT} greenAt={c(6, 'leaves')} />
      <Rw x={1410} y={130} c gap={20}>
        <div style={{ position: 'relative', height: 70, width: 700 }}>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: 1 - ease(f, flip, 10) }}><W size={46} color={GREY} weight={800}>fractions → decimals</W></div>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: ease(f, flip, 10) }}><W size={46} color={VIO} weight={800}>decimals → fractions</W></div>
        </div>
      </Rw>
      <Rw x={1410} y={270} c><X tex="0.75 = \dfrac{75}{100}" size={68} start={l(1, 0.45)} /></Rw>
      <Rw x={1410} y={420} c><Lbl color={C.muted} start={l(3, 0.05)} size={44}>99 numbers</Lbl></Rw>
      <Rw x={1410} y={545} c><X tex="\dfrac{60}{100} = \dfrac{6}{10} = 0.6" size={64} start={c(4, 'sixty')} /></Rw>
      <Vis a={l(5, 0.05)}>
        <Rw x={1410} y={675} c><Lbl color={ERR} size={44}>crossed out: {nStruck}</Lbl></Rw>
      </Vis>
      <Vis a={c(6, 'minus')}>
        <Rw x={1410} y={780} c><X tex="99 - 9 = 90" size={68} color={OK} start={c(6, 'minus')} /></Rw>
        <Rw x={1410} y={850} c><W size={40} color={OK} start={c(6, 'leaves')}>decimals</W></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-fractions ----------
const Sol1Fractions: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  const pairs = [
    ['0.75', '\\dfrac{3}{4}'],
    ['0.07', '\\dfrac{7}{100}'],
  ];
  return (
    <Bg>
      <Hundredths {...GRID_DONE} />
      <Rw x={1060} y={150} c><W size={50} color={VIO} start={l(0, 0.1)}>decimals</W></Rw>
      <Rw x={1440} y={150} c><W size={50} color={VIO} start={l(0, 0.1)}>fractions</W></Rw>
      <Rw x={1250} y={150} c><W size={60} color={GREY} start={c(0, 'match')} end={l(1, 0.03)}>?</W></Rw>
      <Rw x={1250} y={150} c><X tex="\leftrightarrow" size={60} color={KEEP} start={l(1, 0.06)} /></Rw>
      <Vis b={l(2, 0)}>
        {pairs.map(([a, b], i) => {
          const t = c(1, 'each') + i * 26;
          const y = 320 + i * 220;
          return (
            <React.Fragment key={i}>
              <Rw x={1060} y={y} c><X tex={a} size={64} start={t} /></Rw>
              <Rw x={1250} y={y} c><X tex="\leftrightarrow" size={60} color={KEEP} start={t + 8} /></Rw>
              <Rw x={1440} y={y} c><X tex={b} size={64} start={t + 12} /></Rw>
            </React.Fragment>
          );
        })}
      </Vis>
      <Rw x={1250} y={320} c gap={30}>
        <X tex="\dfrac{75}{100} \to \dfrac{3}{4}" size={68} start={l(2, 0.45)} />
        <Lbl color={VIO} start={c(2, 'becomes') - 8} size={42}>÷ 25</Lbl>
      </Rw>
      <Vis a={l(3, 0.05)}>
        <Rw x={1250} y={510} c><Lbl color={OK} size={48} start={c(3, 'rule')}>bottom ≤ 100 ✓</Lbl></Rw>
        <Rw x={1250} y={600} c><W size={48} color={OK} start={c(3, 'throws')}>throws out 0</W></Rw>
      </Vis>
      <Rw x={1250} y={740} c><W size={52} color={OK} start={c(4, 'ninety')}>90 decimals = 90 fractions</W></Rw>
      <Badge x={1730} y={420} value="D" start={c(4, 'answer')} />
      <Chime at={l(4, 0.93)} />
    </Bg>
  );
};

// ---------- sol1-check ----------
const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const a0 = c(0, 'first');
  const a1 = l(1, 0.05);
  const d1 = f < a0 ? 0 : f < a0 + 44 ? Math.floor((f - a0) / 4) % 10 : 0;
  const d2 = f < a1 ? 0 : f < a1 + 36 ? 1 + (Math.floor((f - a1) / 4) % 9) : 7;
  const box = (d: number, show: boolean, color: string, label: string, labelAt: number) => (
    <div style={{ position: 'relative', width: 150, height: 180, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${show ? color : '#c3c9d4'}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, color }}>
      {show ? d : ''}
      <div style={{ position: 'absolute', left: '50%', top: 200, transform: 'translateX(-50%)', fontSize: 40, lineHeight: 1.3 }}><Lbl color={color} start={labelAt} size={40}>{label}</Lbl></div>
    </div>
  );
  return (
    <Bg>
      <Rw x={960} y={300} c gap={24}>
        <W size={120} weight={900} color={GREY} start={0}>0.</W>
        <Fx start={0} style={{ marginRight: 90 }}>{box(d1, f >= a0, KEEP, '10 choices', c(0, 'ten choices'))}</Fx>
        <Fx start={0}>{box(d2, f >= a1, VIO, '9 choices', a1 + 6)}</Fx>
      </Rw>
      <Vis a={a1}>
        <Rw x={1500} y={300} c gap={16}>
          <Cross start={c(1, "can't")}><W size={90} weight={900} color={C.ink}>0</W></Cross>
          <W size={44} color={ERR} start={c(1, "can't")}>not last</W>
        </Rw>
      </Vis>
      <Rw x={960} y={640} c><X tex="10 \times 9 = 90 \;\checkmark" size={84} start={c(1, 'ten times')} /></Rw>
    </Bg>
  );
};

// ---------- sol2-bottoms ----------
const BINS = [['4', '\\dfrac{3}{4}'], ['20', '\\dfrac{7}{20}'], ['25', '\\dfrac{6}{25}'], ['100', '\\dfrac{7}{100}']];
const DIVS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
const Sol2Bottoms: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const chipAt = (i: number) => c(2, ['one', 'two', 'four', 'five', 'ten', 'twenty,', 'twenty-five', 'fifty', 'one hundred'][i], i === 5 ? 0 : 0) ;
  const out = [0, 1, 3, 4]; // indices of 1, 2, 5, 10
  const strikeAt = (i: number) => c(3, ['one', 'two', '', 'five', 'ten'][i === 3 ? 3 : i === 4 ? 4 : i]) + 0;
  const good = f >= l(4, 0.3);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        {BINS.map(([b, t], i) => {
          const p = ease(f, l(0, 0.35) + i * 16, 14);
          return (
            <div key={i}>
              <div style={{ position: 'absolute', left: 140 + i * 420, top: 160, width: 340, height: 380, boxSizing: 'border-box', borderRadius: 26, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.07)' }} />
              <div style={{ position: 'absolute', left: 140 + i * 420, top: 175, width: 340, textAlign: 'center', fontSize: 44, fontWeight: 800, color: VIO }}>bottom {b}</div>
              <div style={{ position: 'absolute', left: 140 + i * 420, top: 262 + (1 - p) * -90, width: 340, textAlign: 'center', opacity: p }}>
                <Tex tex={t} size={88} />
              </div>
            </div>
          );
        })}
      </Vis>
      <Vis a={l(1, 0.05)}>
        <Rw x={960} y={225} c gap={30}>
          <X tex="\dfrac{k}{100} \to \dfrac{\text{top}}{\text{bottom}}" size={72} start={l(1, 0.1)} />
          <Lbl color={VIO} start={c(1, 'bottom must')} size={42}>bottom divides 100</Lbl>
        </Rw>
      </Vis>
      {DIVS.map((d, i) => {
        const x = 100 + i * 190;
        const isOut = out.includes(i);
        const st = isOut ? [c(3, 'one'), c(3, 'two'), 0, c(3, 'five'), c(3, 'ten')][i] : 1e9;
        const glow = !isOut && good;
        return (
          <div key={d} style={{ position: 'absolute', left: x, top: 380, width: 160, height: 100, boxSizing: 'border-box', borderRadius: 20, background: glow ? OK : C.card, border: glow ? 'none' : f >= st ? `4px solid ${ERR}` : '2px solid #e0e4ec', color: glow ? '#fff' : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, chipAt(i), 10), transform: glow ? `scale(${1 + 0.06 * pulseAt(f, l(4, 0.3), 24)})` : undefined }}>
            {f >= st ? <Cross start={st}>{d}</Cross> : d}
          </div>
        );
      })}
      <Vis a={c(3, 'one, two')}>
        <Rw x={180} y={550} c><W size={40} color={ERR} start={c(3, 'one, two')}><div style={{ textAlign: 'center', lineHeight: 1.15 }}>whole<br />numbers</div></W></Rw>
        <Rw x={600} y={655} c><X tex="\dfrac{1}{2} = \dfrac{5}{10} = 0.5" size={60} start={c(3, 'also divide')} /></Rw>
        <Rw x={1340} y={655} c><X tex="\dfrac{3}{5} = \dfrac{6}{10} = 0.6" size={60} start={c(3, 'never')} /></Rw>
      </Vis>
      <Vis a={l(4, 0.5)}>
        <Rw x={960} y={785} c><Lbl color={OK} size={42} start={l(4, 0.5)}>not in tenths → 2 digits</Lbl></Rw>
      </Vis>
      <div style={{ opacity: 0 * strikeAt(0) }} />
    </Bg>
  );
};

// ---------- sol2-tops ----------
const ROWS = ['4', '20', '50', '100', '25'];
const RY = (i: number) => 220 + i * 70;
const Sol2Tops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const lit = (k: number) => [1, 3, 7, 9].includes(k % 10);
  const strip20Start = c(2, 'so no even');
  const strip25Start = c(6, 'start with');
  const crossAt = c(6, 'cross out');
  return (
    <Bg>
      {/* header */}
      {[['bottom', 190], ['factors', 540], ['tops', 1010], ['count', 1600]].map(([t, x]) => (
        <Rw key={t as string} x={x as number} y={150} c><W size={40} color={C.muted} start={0}>{t}</W></Rw>
      ))}
      {ROWS.map((b, i) => (
        <Rw key={b} x={190} y={RY(i)} c><W size={54} weight={900} start={0}>{b}</W></Rw>
      ))}
      {/* factors */}
      <Rw x={540} y={RY(0)} c><W size={46} start={l(1, 0.3)}>2 × 2</W></Rw>
      <Rw x={540} y={RY(1)} c><W size={46} start={c(2, 'twenty')}>2 × 2 × 5</W></Rw>
      <Rw x={540} y={RY(2)} c><W size={46} start={c(2, 'fifty')}>2 × 5 × 5</W></Rw>
      <Rw x={540} y={RY(3)} c><W size={46} start={c(2, 'one hundred')}>2 × 2 × 5 × 5</W></Rw>
      <Rw x={540} y={RY(4)} c><W size={46} start={c(6, 'twenty-five')}>5 × 5</W></Rw>
      {/* tops */}
      <Rw x={1010} y={RY(0)} c gap={30}>
        <W size={50} color={OK} start={l(1, 0.3)}>1</W>
        <W size={50} start={l(1, 0.3)}><Cross start={c(1, 'one or')}>2</Cross></W>
        <W size={50} color={OK} start={l(1, 0.3)}>3</W>
      </Rw>
      {[1, 2, 3].map((i) => (
        <Rw key={i} x={1010} y={RY(i)} c><W size={44} color={OK} start={l(3, 0.3)}>end in 1, 3, 7, 9</W></Rw>
      ))}
      <Rw x={1010} y={RY(4)} c><W size={44} color={OK} start={l(7, 0.1)}>1–24, not 5, 10, 15, 20</W></Rw>
      {/* counts */}
      <Rw x={1600} y={RY(0)} c><W size={52} color={OK} start={c(1, 'two fractions')}>2</W></Rw>
      <Rw x={1600} y={RY(1)} c><X tex="2 \times 4 = 8" size={52} start={c(4, 'eight')} /></Rw>
      <Rw x={1600} y={RY(2)} c><X tex="5 \times 4 = 20" size={52} start={c(4, 'gets twenty')} /></Rw>
      <Rw x={1600} y={RY(3)} c><X tex="10 \times 4 = 40" size={52} start={c(5, 'forty')} /></Rw>
      <Rw x={1600} y={RY(4)} c><X tex="24 - 4 = 20" size={52} start={c(7, 'twenty')} /></Rw>
      {/* [0] example */}
      <Vis a={l(0, 0.3)} b={l(2, 0)}>
        <Rw x={900} y={690} c gap={26}>
          <X tex="\dfrac{15}{20} = \dfrac{3}{4}" size={68} start={c(0, 'share')} />
          <Lbl color={ERR} size={36} start={c(0, 'share')}>shared 5</Lbl>
          <Lbl color={VIO} size={36} start={c(0, 'share') + 12}>counted under 4</Lbl>
        </Rw>
      </Vis>
      {/* strip for 20 */}
      <Vis a={strip20Start} b={l(6, 0)}>
        {range(20).map((i) => {
          const k = i + 1;
          const st = k % 2 === 0 ? strip20Start + 6 + k * 2 : k % 5 === 0 ? c(2, 'ending') : 1e9;
          return <NumCell key={k} k={k} x={240 + (i % 10) * 88} y={590 + Math.floor(i / 10) * 88} start={strip20Start + k} st={st} on={f >= l(3, 0.2) && lit(k)} />;
        })}
        <Rw x={1380} y={674} c><Lbl color={OK} size={44} start={l(3, 0.4)}>4 in every 10</Lbl></Rw>
      </Vis>
      {/* strip for 25 */}
      <Vis a={strip25Start}>
        {range(24).map((i) => {
          const k = i + 1;
          const st = k % 5 === 0 ? crossAt + (k / 5 - 1) * 10 : 1e9;
          return <NumCell key={k} k={k} x={240 + (i % 10) * 88} y={570 + Math.floor(i / 10) * 80} h={72} start={strip25Start + k} st={st} on={f >= l(7, 0.1)} />;
        })}
        <Rw x={1400} y={686} c><Lbl color={ERR} size={44} start={crossAt}>5, 10, 15, 20 out</Lbl></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- sol2-answer ----------
const Sol2Answer: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  const parts = [
    { v: '2', b: '4', at: c(0, 'two') },
    { v: '8', b: '20', at: c(0, 'eight') },
    { v: '20', b: '25', at: c(0, 'twenty') },
    { v: '20', b: '50', at: c(0, 'twenty', 1) },
    { v: '40', b: '100', at: c(0, 'forty') },
  ];
  return (
    <Bg>
      <Rw x={960} y={330} c gap={16}>
        {parts.map((p, i) => (
          <React.Fragment key={i}>
            {i > 0 && <X tex="+" size={64} start={p.at - 6} />}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
              <W size={84} weight={900} start={p.at}>{p.v}</W>
              <Lbl color={VIO} size={30} start={p.at}>bottom {p.b}</Lbl>
            </div>
          </React.Fragment>
        ))}
        <X tex="= 90 \;\checkmark" size={80} color={OK} start={c(0, 'ninety')} />
      </Rw>
      <Rw x={960} y={620} c><Lbl color={VIO} size={46} start={c(1, 'limit')}>the limit cuts some out → sort by bottom</Lbl></Rw>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const A = [['4', '2'], ['20', '8'], ['25', '20'], ['50', '20']];
  const tens = ['10', '20', '30', '40', '50', '60', '70', '80', '90', '100'];
  return (
    <Bg>
      {/* A */}
      <Vis b={l(1, 0)}>
        <Rw x={960} y={150} c><Lbl color={ERR} size={46} start={l(0, 0.05)}>Choice A: 40</Lbl></Rw>
        {A.map(([b, n], i) => (
          <div key={i} style={{ position: 'absolute', left: 120 + i * 300, top: 260, width: 270, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#e6e9ef', color: GREY, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, c(0, 'smaller') - 10 + i * 8, 10) }}>{b}: {n}</div>
        ))}
        <div style={{ position: 'absolute', left: 1320, top: 260, width: 280, height: 100, boxSizing: 'border-box', borderRadius: 20, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, c(0, 'only'), 10) }}>100: 40</div>
        <Rw x={900} y={520} c><X tex="\dfrac{75}{100} = \dfrac{3}{4}" size={80} start={c(0, 'three over four')} /></Rw>
        <Rw x={900} y={680} c><W size={44} color={ERR} start={c(0, 'misses')}>skipped: bottoms 4, 20, 25, 50</W></Rw>
      </Vis>
      {/* grid for B, C, E */}
      <Vis a={l(1, 0)}>
        <Hundredths {...GRID_DONE} litA={l(2, 0.1)} litB={l(3, 0)} slotAt={l(4, 0.1)} slotEnd={l(5, 0)} unstrikeAt={c(5, 'every')} />
      </Vis>
      {/* B */}
      <Vis a={l(1, 0.02)} b={l(3, 0)}>
        <Rw x={1330} y={130} c><Lbl color={ERR} size={44} start={l(1, 0.05)}>Choice B: 81</Lbl></Rw>
        <Rw x={1330} y={290} c gap={12}>
          <W size={90} weight={900} color={GREY} start={l(1, 0.1)}>0.</W>
          <Fx start={l(1, 0.1)} style={{ display: 'inline-flex', gap: 14 }}><Slots n={2} sw={100} sh={120} /></Fx>
        </Rw>
        <Rw x={1330} y={450} c><X tex="9 \times 9 = 81" size={76} start={c(1, 'nine times')} /></Rw>
        <Rw x={1330} y={620} c><X tex="\dfrac{7}{100} = 0.07" size={64} start={c(2, 'seven')} /></Rw>
        <Rw x={1330} y={785} c><X tex="+ 9 \to 90" size={70} color={OK} start={c(2, 'zero point')} /></Rw>
      </Vis>
      {/* C */}
      <Vis a={l(3, 0.02)} b={l(5, 0)}>
        <Rw x={1330} y={130} c><Lbl color={ERR} size={44} start={l(3, 0.05)}>Choice C: 89</Lbl></Rw>
        <Rw x={1330} y={290} c><X tex="99 - 10 = 89" size={76} start={c(3, 'ten numbers')} /></Rw>
        <div style={{ position: 'absolute', left: 1020, top: 400 }}>
          {tens.map((t, i) => (
            <div key={t} style={{ position: 'absolute', left: (i % 5) * 126, top: Math.floor(i / 5) * 76, width: 112, height: 62, boxSizing: 'border-box', borderRadius: 14, background: 'rgba(239,67,67,0.14)', border: `3px solid ${ERR}`, color: ERR, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, textDecoration: 'line-through', opacity: ease(f, l(3, 0.45) + i * 8, 8) }}>{t}</div>
          ))}
        </div>
        <Vis a={l(4, 0.02)}>
          <Rw x={1330} y={670} c><X tex="\dfrac{100}{100} = 1" size={64} start={c(4, 'one hundred over')} /></Rw>
          <Rw x={1330} y={800} c><Lbl color={ERR} size={40} start={c(4, 'never')}>not on the list</Lbl></Rw>
        </Vis>
      </Vis>
      {/* E */}
      <Vis a={l(5, 0.02)}>
        <Rw x={1330} y={130} c><Lbl color={ERR} size={44} start={l(5, 0.05)}>Choice E: 99</Lbl></Rw>
        <Rw x={1330} y={330} c><X tex="\dfrac{10}{100} = \dfrac{1}{10} = 0.1" size={68} start={c(5, 'ten over')} /></Rw>
        <Rw x={1330} y={520} c><X tex="99 - 9 = 90" size={76} start={c(5, 'one digit')} /></Rw>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start?: number; w?: number; fs?: number; flip?: number; a?: number; b?: number; d?: number; ul?: boolean }> = ({ start = -99, w = 1680, fs = 48, flip = 1e9, a = 1e9, b = 1e9, d = 1e9, ul }) => {
  const f = useCurrentFrame();
  const p = ease(f, flip, 10);
  return (
    <Card x={120} y={110} w={w} start={start} style={{ padding: '22px 40px' }}>
      <div style={{ fontSize: fs, fontWeight: 600, lineHeight: 1.4 }}>
        How many fractions <Mark on={a}>between 0 and 1</Mark> are <Mark on={b}>in simplest form</Mark>, have{' '}
        {ul ? <span style={{ textDecoration: 'underline', textDecorationColor: VIO, textDecorationThickness: 6, textUnderlineOffset: 8, fontWeight: 800 }}>a denominator of at most 100</span> : <Mark on={d}>a denominator of at most 100</Mark>}, and equal a decimal with exactly{' '}
        {f < flip ? <span>two</span> : <span style={{ color: VIO, fontWeight: 900, display: 'inline-block', transform: `scale(${1 + 0.15 * (1 - p)})` }}>THREE</span>} digits after the decimal point?
      </div>
    </Card>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const { l, c } = mk(scene);
  return (
    <Bg>
      <VCard flip={c(0, 'three')} a={c(1, 'between')} b={c(1, 'simplest')} d={c(1, 'denominator')} />
      <Rw x={960} y={560} c gap={14}>
        <W size={90} weight={900} color={GREY} start={c(0, 'three')}>0.</W>
        <Fx start={c(0, 'three')} style={{ display: 'inline-flex', gap: 14 }}><Slots n={3} sw={100} sh={120} glow={1} /></Fx>
      </Rw>
      <Rw x={960} y={730} c><Lbl color={VIO} size={52} start={c(2, 'more')}>more than 90, or fewer?</Lbl></Rw>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard start={0} w={1180} fs={42} flip={0} ul />
    <Rw x={650} y={600} c gap={14}>
      <W size={80} weight={900} color={GREY} start={4}>0.</W>
      <Fx start={4} style={{ display: 'inline-flex', gap: 14 }}><Slots n={3} sw={90} sh={110} /></Fx>
    </Rw>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-sol ----------
const VDIV = [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 125, 200, 250, 500, 1000];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { l, c } = mk(scene);
  const hundred = [1, 2, 4, 5, 10, 20, 25, 50, 100];
  const pulses = [c(2, 'eight'), c(2, 'forty'), c(2, 'one hundred twenty')];
  const fenceAt = c(2, 'too big');
  const red = [125, 200, 250, 500, 1000];
  const stripAt = l(5, 0.1);
  return (
    <Bg>
      <Rw x={960} y={130} c gap={24}>
        <X tex="\dfrac{k}{1000}" size={80} start={l(0, 0.05)} />
        <Lbl color={VIO} size={42} start={c(0, 'bottom')}>bottom divides 1000</Lbl>
      </Rw>
      {VDIV.map((d, i) => {
        const x = 64 + i * 112;
        const g = hundred.includes(d) && f >= l(1, 0.15);
        const r = red.includes(d) && f >= l(3, 0.15);
        const keep = (d === 8 || d === 40) && f >= l(3, 0.15);
        const pi = d === 8 ? 0 : d === 40 ? 1 : d === 125 ? 2 : -1;
        const pu = pi >= 0 ? pulseAt(f, pulses[pi], 26) : 0;
        return (
          <div key={d} style={{ position: 'absolute', left: x, top: 290, width: 104, height: 88, boxSizing: 'border-box', borderRadius: 16, background: keep ? OK : r ? 'rgba(239,67,67,0.14)' : g ? '#e6e9ef' : C.card, border: r ? `4px solid ${ERR}` : pu > 0.05 ? `6px solid ${VIO}` : '2px solid #e0e4ec', color: keep ? '#fff' : r ? ERR : g ? GREY : C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d < 1000 ? 42 : 34, fontWeight: 900, transform: `scale(${1 + 0.15 * pu})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, l(0, 0.35) + i * 5, 8) }}>
            {g ? <Cross start={l(1, 0.15) + (i % 9) * 3} color={GREY}>{d}</Cross> : d}
          </div>
        );
      })}
      <Vis a={fenceAt}>
        <div style={{ position: 'absolute', left: 64 + 11 * 112 - 4, top: 250 + (1 - ease(f, fenceAt, 14)) * -60, width: 8, height: 170, background: VIO, borderRadius: 4 }} />
        <Tag x={64 + 11 * 112 - 6} y={430} c start={fenceAt + 6} size={36}>bottom ≤ 100</Tag>
      </Vis>
      <Vis a={l(4, 0.05)}>
        <Rw x={120} y={520} gap={30}>
          <Lbl color={KEEP} size={40} start={l(4, 0.05)}>bottom 8</Lbl>
          <X tex="\dfrac{1}{8},\ \dfrac{3}{8},\ \dfrac{5}{8},\ \dfrac{7}{8}" size={56} start={c(4, 'odd')} />
          <X tex="\to 4" size={56} color={OK} start={c(4, 'four')} />
        </Rw>
      </Vis>
      <Vis a={l(5, 0.02)}>
        <Rw x={120} y={650}><Lbl color={KEEP} size={40} start={l(5, 0.02)}>bottom 40</Lbl></Rw>
        {range(10).map((i) => (
          <NumCell key={i} k={i + 1} x={120 + i * 88} y={705} start={stripAt + i * 2} on={f >= c(5, 'one') && [1, 3, 7, 9].includes(i + 1)} />
        ))}
        <Rw x={1130} y={745} c><Lbl color={VIO} size={44} start={c(5, 'four tens')}>× 4 tens</Lbl></Rw>
        <Rw x={1480} y={745} c><X tex="4 \times 4 = 16" size={68} start={c(5, 'sixteen')} /></Rw>
      </Vis>
      <Vis a={c(6, 'four plus')}>
        <Rw x={1480} y={590} c gap={36}>
          <X tex="4 + 16 = 20" size={76} color={OK} start={c(6, 'four plus')} />
          <Lbl color={VIO} size={44} start={c(6, 'way')}>20 &lt; 90</Lbl>
        </Rw>
      </Vis>
      <Chime at={l(6, 0.93)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const { l } = mk(scene);
  return (
    <Bg>
      <Card x={140} y={140} w={1640} start={l(0, 0.1)} style={{ padding: '24px 40px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Tex tex="\dfrac{k}{10},\ \dfrac{k}{100},\ \dfrac{k}{1000}" size={72} />
        <div style={{ fontSize: 52, fontWeight: 800, color: KEEP }}>1, 2, 3 digits</div>
      </Card>
      <Card x={140} y={400} w={1640} start={l(1, 0.1)} style={{ padding: '24px 40px', height: 400 }}>
        <div style={{ position: 'absolute', left: 40, top: 30 }}>
          <Hundredths x0={0} y0={0} cell={32} pitch={36} {...GRID_DONE} text={false} appear={() => l(1, 0.2)} />
        </div>
        <div style={{ position: 'absolute', left: 480, top: 90, fontSize: 56, fontWeight: 800, lineHeight: 1.4 }}>
          cross out the ones that <span style={{ color: ERR }}>end sooner</span>
        </div>
        <div style={{ position: 'absolute', left: 480, top: 230, fontSize: 56, fontWeight: 800 }}>
          then: <span style={{ color: VIO }}>bottom ≤ limit?</span>
        </div>
      </Card>
      <SignOff start={l(2, 0.1)} text="You have got this!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-hundredths': Sol1Hundredths,
  'sol1-fractions': Sol1Fractions,
  'sol1-check': Sol1Check,
  'sol2-bottoms': Sol2Bottoms,
  'sol2-tops': Sol2Tops,
  'sol2-answer': Sol2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Which</span>, <span key="b">Ones</span>, <span key="c" style={{ color: ERR }}>Fit?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 100, fontWeight: 900, color: GREY }}>0.</span>
        <Slots n={2} sw={96} sh={124} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        {['\\dfrac{3}{4}', '\\dfrac{3}{5}', '\\dfrac{7}{20}', '\\dfrac{1}{8}'].map((t) => (
          <div key={t} style={{ width: 200, height: 190, background: C.card, borderRadius: 24, boxShadow: '0 6px 24px rgba(30,40,80,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Tex tex={t} size={56} />
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

void clamp;
