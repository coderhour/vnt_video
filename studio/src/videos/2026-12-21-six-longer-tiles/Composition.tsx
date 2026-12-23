import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-six-longer-tiles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = C.ink;
const TEAL_T = 'rgba(12, 194, 129, 0.22)';
const VIO_T = 'rgba(123, 97, 255, 0.20)';
const RED_T = 'rgba(239, 67, 67, 0.12)';
const GREY = '#e9ebf2';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken word (nth occurrence) in line i, from words.json. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [w, t] of WS(s, i)) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + t + off;
    }
  }
  return s.lines[i].from + off; // never throw: a timing shift must not break the Player
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = INK, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.86, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; italic?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = INK, weight = 800, center = true, italic = false, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.15, fontSize: size, fontWeight: weight, fontStyle: italic ? 'italic' : 'normal', color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A box (figure part). `pp` = pop in, else fade. */
const Sq: React.FC<{ x: number; y: number; w: number; h: number; fill?: string; border?: string; bw?: number; dash?: boolean; start?: number; end?: number; pp?: boolean; radius?: number; children?: React.ReactNode; fs?: number; fc?: string }> = ({
  x, y, w, h, fill = 'transparent', border = INK, bw = 4, dash = false, start = 0, end = INF, pp = false, radius = 4, children, fs = 48, fc = INK,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, pp ? 6 : 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: bw ? `${bw}px ${dash ? 'dashed' : 'solid'} ${border}` : 'none', borderRadius: radius, opacity: o,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: fc, transform: pp ? `scale(${Math.min(1.08, pop(f, start))})` : undefined }}>
      {children}
    </div>
  );
};

const Circle: React.FC<{ cx: number; cy: number; d: number; fill: string; start: number; end?: number; border?: string; bw?: number; fs?: number; fc?: string; children?: React.ReactNode }> = ({
  cx, cy, d, fill, start, end = INF, border = 'transparent', bw = 0, fs = 48, fc = '#fff', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: '50%', boxSizing: 'border-box', background: fill, border: bw ? `${bw}px solid ${border}` : 'none', color: fc, fontSize: fs, fontWeight: 900,
      display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; rot?: number }> = ({ x, y, w, start, end = INF, rot = -2 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: `rotate(${rot}deg)`, transformOrigin: '0 50%' }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the generic off-scale rectangle ----------
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const pulseAt = (f: number, starts: number[]) => starts.reduce((m, s) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)))), 0);
const GenRect: React.FC<{ x: number; y: number; w: number; h: number; nAt?: number; n6At?: number; pulses?: number[]; label6?: string; ls?: number }> = ({ x, y, w, h, nAt = 0, n6At = 0, pulses = [], label6 = 'n + 6', ls = 56 }) => {
  const f = useCurrentFrame();
  const p = 1 + 0.18 * pulseAt(f, pulses);
  return (
    <>
      <Sq x={x} y={y} w={w} h={h} fill={GREY} bw={4} />
      <Label x={x + w / 2} y={y + h + 8} size={ls} italic start={nAt}><span style={{ display: 'inline-block', transform: `scale(${p})` }}>n</span></Label>
      <Label x={x - 62} y={y + h / 2 - ls / 2} size={ls} italic start={n6At} rot={-90}><span style={{ display: 'inline-block', transform: `scale(${p})` }}>{label6}</span></Label>
    </>
  );
};

// ---------- question card + choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, <>whole numbers <Tex tex="n" size={sz} /> from 1 to 50</>)} is {mk(m4, '3 the side')} of the {mk(m3, 'largest square tile, with a whole-number side')}, that covers {mk(m2, <>an <Tex tex="n" size={sz} /> by <Tex tex="(n + 6)" size={sz} /> rectangle</>)} exactly?
    </div>
  );
};
const CH = [8, 9, 16, 17, 25];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; green?: number; red?: Record<number, number>; start?: number }> = ({ x, y, size = 48, pulses = [], green = INF, red = {}, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const isG = i === 0 && f >= green;
        const isR = red[i] !== undefined && f >= red[i];
        const gp = isG ? pop(f, green) : 1;
        return (
          <div key={i} style={{ background: isG ? OK : isR ? RED_T : C.card, color: isG ? '#fff' : isR ? RED : INK, border: `4px solid ${isG ? OK : isR ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: isG ? '#fff' : isR ? RED : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{isG ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- number strip 1..50 ----------
const SX0 = 120, SX1 = 1800;
const spx = (v: number) => SX0 + ((v - 1) * (SX1 - SX0)) / 49;
const NumStrip: React.FC<{ y: number; start: number; end?: number }> = ({ y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: SX0, top: y - 4, width: (SX1 - SX0) * p, height: 8, borderRadius: 4, background: '#8d9ab3' }} />
      {Array.from({ length: 50 }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: spx(k + 1) - 1.5, top: y - 11, width: 3, height: 22, borderRadius: 2, background: '#b9c1d3', opacity: spx(k + 1) - SX0 <= (SX1 - SX0) * p ? 1 : 0 }} />
      ))}
    </div>
  );
};

// ---------- intro ----------
const R0 = { x: 300, y: 150, w: 380, h: 560 };
const Intro: SceneComponent = ({ scene }) => {
  const three = wd(scene, 0, 'three');
  const six = wd(scene, 0, 'six');
  return (
    <>
      <GenRect {...R0} n6At={six} nAt={wd(scene, 0, 'wide')} />
      <Sq x={R0.x + 4} y={R0.y + R0.h - 154} w={150} h={150} dash border={VIO} bw={6} fs={80} fc={VIO}>?</Sq>
      <EqSplit x={860} y={290} size={80} parts={[[T`3`, three], [W('= largest tile'), wd(scene, 0, 'largest')], [W('?'), wd(scene, 0, 'tile')]]} />
      <Chip x={860} y={460} start={six} color={VIO} soft size={64}>6 longer than wide</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const x = lerp(R0.x, 150, k), y = lerp(R0.y, 270, k), w = lerp(R0.w, 285, k), h = lerp(R0.h, 420, k);
  const pulses = ['eight', 'nine', 'sixteen', 'seventeen', 'twenty-five'].map((wv) => wd(scene, 4, wv));
  const jer = wd(scene, 1, 'jerome');
  return (
    <>
      <GenRect x={x} y={y} w={w} h={h} pulses={[wd(scene, 2, 'n'), wd(scene, 2, 'n', 1)]} />
      <Chip x={x + w / 2} y={170} center start={jer} color={VIO} soft size={52}>Jerome</Chip>
      <QCard x={520} y={150} w={1360} m1={wd(scene, 1, 'whole')} m2={wd(scene, 2, 'rectangle')} m3={wd(scene, 3, 'largest')} m4={wd(scene, 4, 'three')} />
      <ChoiceRow x={520} y={440} size={54} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const SmallRect: React.FC<{ x: number; y: number; w?: number; h?: number; label6?: string }> = ({ x, y, w = 190, h = 280, label6 }) => <GenRect x={x} y={y} w={w} h={h} label6={label6} />;
const Asked: SceneComponent = ({ scene }) => (
  <>
    <SmallRect x={150} y={170} />
    <QCard x={420} y={140} w={1460} />
    <ChoiceRow x={420} y={460} size={48} />
    <EqSplit x={120} y={580} parts={[[W('tile covers exactly'), wd(scene, 0, 'gaps')], [T`\iff`, wd(scene, 0, 'must')], [W('its side divides both sides'), wd(scene, 0, 'divide')]]} />
    <EqSplit x={120} y={665} parts={[[W('largest tile ='), wd(scene, 1, 'largest')], [T`\mathrm{GCF}(n,\,n+6)`, wd(scene, 1, 'greatest')]]} />
    <EqSplit x={120} y={750} parts={[[T`\mathrm{GCF}(n,\,n+6) =`, wd(scene, 1, 'need')], [<span key="e" style={{ textDecoration: 'underline', textDecorationThickness: 5, textUnderlineOffset: 8 }}>exactly</span>, wd(scene, 1, 'exactly')], [T`3`, wd(scene, 1, 'three')]]} />
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <SmallRect x={150} y={170} />
    <QCard x={420} y={140} w={960} />
    <ChoiceRow x={420} y={580} size={48} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: follow the gap ----------
const BraceR: React.FC<{ x: number; y: number; h: number; start: number }> = ({ x, y, h, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 22, height: h * ease(f, start, 12), boxSizing: 'border-box', borderTop: `6px solid ${VIO}`, borderBottom: `6px solid ${VIO}`, borderRight: `6px solid ${VIO}` }} />;
};
const GX = 200, GY = 150, GW = 400, STH = 160, SQH = 400, TS = 80;
const Gap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = wd(scene, 0, 'split');
  const a = wd(scene, 1, 'along');
  const steps = [0, 1, 2, 3, 4].map((k) => a + k * 8).concat([wd(scene, 1, 'plus'), wd(scene, 1, 'plus') + 12]);
  const chips = [
    { v: '1', cx: 850, sz: 18, s: wd(scene, 2, 'one') },
    { v: '2', cx: 990, sz: 36, s: wd(scene, 2, 'two') },
    { v: '3', cx: 1130, sz: 54, s: wd(scene, 2, 'three') },
    { v: '6', cx: 1290, sz: 108, s: wd(scene, 2, 'six') },
  ];
  const glow3 = wd(scene, 3, 'three');
  const flip6 = wd(scene, 4, 'six');
  return (
    <>
      <Sq x={GX} y={GY} w={GW} h={STH + SQH} fill="#fff" bw={0} />
      <Sq x={GX} y={GY} w={GW} h={STH} fill={VIO_T} bw={0} start={wd(scene, 0, 'strip')} />
      <Sq x={GX} y={GY + STH} w={GW} h={SQH} fill={TEAL_T} bw={0} start={wd(scene, 0, 'square')} />
      <Sq x={GX} y={GY} w={GW} h={STH + SQH} bw={4} />
      {f >= split && <div style={{ position: 'absolute', left: GX, top: GY + STH - 2, width: GW * ease(f, split, 14), height: 0, borderTop: `5px dashed ${INK}` }} />}
      <Label x={GX + GW / 2} y={GY + STH + SQH + 8} italic start={wd(scene, 0, 'n')}>n</Label>
      <Label x={GX - 50} y={GY + STH + SQH / 2 - 32} italic start={wd(scene, 0, 'n', 1)}>n</Label>
      <Label x={GX - 50} y={GY + STH / 2 - 32} start={wd(scene, 0, 'six')} color={VIO}>6</Label>
      {/* the ghost tile steps up the long side, dot to dot */}
      {steps.map((s, k) => {
        const e = steps[k + 1] ?? INF;
        const top = GY + STH + SQH - TS * (k + 1);
        return (
          <div key={k}>
            <Sq x={GX} y={top} w={TS} h={TS} start={s} end={e} dash border={VIO} bw={5} fill="rgba(123,97,255,0.10)" />
            <Sq x={GX} y={top} w={TS} h={TS} start={e} dash border={VIO} bw={3} />
          </div>
        );
      })}
      <BraceR x={GX + GW + 18} y={GY} h={STH} start={wd(scene, 1, 'difference')} />
      {/* right panel */}
      <EqSplit x={760} y={150} parts={[[T`(n + 6) - n`, wd(scene, 1, 'difference')], [T`= 6`, wd(scene, 1, 'six', 1)]]} />
      <EqSplit x={760} y={220} parts={[[W('tile side divides'), wd(scene, 2, 'divide')], [T`6`, wd(scene, 2, 'six')]]} />
      {chips.map((c, i) => {
        const hot = i === 2 && f >= glow3;
        const bad = i === 3 && f >= flip6;
        return (
          <div key={c.v}>
            <Circle cx={c.cx} cy={350} d={76} fill={bad ? RED_T : NEU} border={bad ? RED : hot ? AMB : 'transparent'} bw={bad || hot ? 6 : 0} fc={bad ? RED : INK} start={c.s}>{c.v}</Circle>
            <Sq x={c.cx - c.sz / 2} y={505 - c.sz} w={c.sz} h={c.sz} start={c.s} fill={hot ? 'rgba(245,159,10,0.30)' : bad ? RED_T : TEAL_T} border={bad ? RED : hot ? AMB : GRN} bw={3} radius={2} />
          </div>
        );
      })}
      <EqSplit x={760} y={527} parts={[[W('largest tile:'), wd(scene, 2, 'largest')], [T`1,\ 2,\ 3\ \text{or}\ 6`, wd(scene, 2, 'one', 1)]]} />
      <EqSplit x={760} y={600} parts={[[T`3`, wd(scene, 3, 'three', 1)], [W('divides'), wd(scene, 3, 'divide')], [T`n`, wd(scene, 3, 'n')]]} />
      <EqSplit x={760} y={672} parts={[[T`3`, wd(scene, 3, 'then')], [W('divides'), wd(scene, 3, 'divides')], [T`n + 6`, wd(scene, 3, 'n', 1)]]} />
      <EqSplit x={1200} y={679} size={50} color={GRN} parts={[[T`6`, wd(scene, 3, 'six', 1)], [W('is a multiple of'), wd(scene, 3, 'multiple')], [T`3`, wd(scene, 3, 'three', 2)]]} />
      <EqSplit x={760} y={744} parts={[[T`2`, wd(scene, 4, 'two')], [W('does not divide'), wd(scene, 4, 'not')], [T`n`, wd(scene, 4, 'n')]]} />
      <EqSplit x={1400} y={310} size={52} color={RED} parts={[[W('n even'), wd(scene, 4, 'even')], [W('→ 6 fits'), wd(scene, 4, 'six')]]} />
      <EqSplit x={1400} y={385} size={52} color={RED} parts={[[W('beats 3'), wd(scene, 4, 'beat')]]} />
    </>
  );
};

// ---------- solution 1: check three rectangles to scale ----------
const U = 28;
const BOT = 560;
const Check: SceneComponent = ({ scene }) => {
  const c1 = 360, c2 = 960, c3 = 1560;
  // rectangle 1: 6 x 12, two tiles of side 6
  const r1 = { w: 6 * U, h: 12 * U };
  const r2 = { w: 9 * U, h: 15 * U };
  const r3 = { w: 3 * U, h: 9 * U };
  const t1 = [wd(scene, 0, 'tiles', 0, -4), wd(scene, 0, 'tiles', 0, 8)];
  const sweep2 = wd(scene, 1, 'three');
  const t3 = [wd(scene, 2, 'three', 2), wd(scene, 2, 'tiles', 0, -2), wd(scene, 2, 'tiles', 0, 8)];
  return (
    <>
      {/* 6 x 12 */}
      <Sq x={c1 - r1.w / 2} y={BOT - r1.h} w={r1.w} h={r1.h} fill={GREY} start={wd(scene, 0, 'six', 1)} pp />
      {t1.map((s, k) => <Sq key={k} x={c1 - r1.w / 2} y={BOT - r1.w * (k + 1)} w={r1.w} h={r1.w} fill={VIO_T} border={VIO} bw={5} start={s} pp />)}
      <EqSplit x={c1} y={BOT + 14} center parts={[[T`6`, wd(scene, 0, 'six', 1)], [T`\times 12`, wd(scene, 0, 'twelve')]]} />
      <Label x={c1} y={BOT + 90} size={48} start={wd(scene, 0, 'two')}>2 tiles of side 6</Label>
      <Chip x={c1} y={BOT + 172} center start={wd(scene, 0, 'three')} color={RED} size={52}>6 beats 3</Chip>
      {/* 9 x 15 */}
      <Sq x={c2 - r2.w / 2} y={BOT - r2.h} w={r2.w} h={r2.h} fill={GREY} start={wd(scene, 1, 'nine', 1)} pp />
      {Array.from({ length: 15 }, (_, k) => {
        const col = k % 3, row = Math.floor(k / 3);
        return <Sq key={k} x={c2 - r2.w / 2 + col * 3 * U} y={BOT - 3 * U * (row + 1)} w={3 * U} h={3 * U} fill={TEAL_T} border={GRN} bw={3} start={sweep2 + k * 2} radius={2} />;
      })}
      <EqSplit x={c2} y={BOT + 14} center parts={[[T`9`, wd(scene, 1, 'nine', 1)], [T`\times 15`, wd(scene, 1, 'fifteen')]]} />
      <Chip x={c2 - 90} y={BOT + 90} center start={wd(scene, 1, 'two')} color={RED} soft size={48}>2 ✗</Chip>
      <Chip x={c2 + 90} y={BOT + 90} center start={wd(scene, 1, 'six')} color={RED} soft size={48}>6 ✗</Chip>
      <Chip x={c2} y={BOT + 172} center start={sweep2 + 2} color={OK} size={52}>3 wins</Chip>
      {/* 3 x 9 */}
      <Sq x={c3 - r3.w / 2} y={BOT - r3.h} w={r3.w} h={r3.h} fill={GREY} start={wd(scene, 2, 'three', 1)} pp />
      {t3.map((s, k) => <Sq key={k} x={c3 - r3.w / 2} y={BOT - r3.w * (k + 1)} w={r3.w} h={r3.w} fill={TEAL_T} border={GRN} bw={5} start={s} pp />)}
      <EqSplit x={c3} y={BOT + 14} center parts={[[T`3`, wd(scene, 2, 'three', 1)], [T`\times 9`, wd(scene, 2, 'nine')]]} />
      <EqSplit x={c3} y={BOT + 90} center size={56} color={OK} parts={[[W('3 tiles'), wd(scene, 2, 'tiles')], [W('of side 3'), wd(scene, 2, 'three', 3, -4)]]} />
    </>
  );
};

// ---------- solution 1: the list ----------
const LIST = [3, 9, 15, 21, 27, 33, 39, 45];
const ListScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const SY = 640, CY = 545;
  const L4 = at(scene, 3);
  const cs = ['three', 'nine', 'fifteen', 'twenty-one', 'twenty-seven', 'thirty-three', 'thirty-nine', 'forty-five'].map((w) => wd(scene, 1, w));
  const sw0 = wd(scene, 2, 'values');
  const eightAt = L4 + 3;
  const chime = lineEnd(scene, 3);
  const f51 = wd(scene, 2, 'fifty-one');
  const past = wd(scene, 2, 'past');
  const slide = ease(f, f51 - 4, 16);
  return (
    <>
      <ChoiceRow x={120} y={150} size={48} green={eightAt} />
      <EqSplit x={120} y={270} parts={[[T`n =`, wd(scene, 0, 'n')], [W('odd multiple of'), wd(scene, 0, 'odd')], [T`3`, wd(scene, 0, 'three')]]} />
      <EqSplit x={120} y={355} parts={[[W('start at'), wd(scene, 0, 'start')], [T`3`, wd(scene, 0, 'three', 1)], [W('→ add'), wd(scene, 0, 'add')], [T`6`, wd(scene, 0, 'six')], [W('each time'), wd(scene, 0, 'each')]]} />
      <NumStrip y={SY} start={at(scene, 1)} />
      {LIST.map((v, k) => {
        const sweep = f >= sw0 + k * 2 && f < sw0 + k * 2 + 6;
        return (
          <div key={v}>
            <Circle cx={spx(v)} cy={CY} d={84} fill={GRN} start={cs[k]}>{v}</Circle>
            {sweep && <div style={{ position: 'absolute', left: spx(v) - 52, top: CY - 52, width: 104, height: 104, borderRadius: '50%', border: `6px solid ${AMB}` }} />}
          </div>
        );
      })}
      <Label x={SX1} y={SY + 26} size={56} start={past}>50</Label>
      {f >= f51 - 4 && (
        <div style={{ position: 'absolute', left: spx(51) - 42 + (1 - slide) * 90, top: CY - 42 - (1 - slide) * 120, width: 84, height: 84, borderRadius: '50%', boxSizing: 'border-box', background: f >= past ? RED_T : '#fff', border: `5px dashed ${f >= past ? RED : '#8d9ab3'}`, color: f >= past ? RED : INK, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: slide }}>51</div>
      )}
      <Strike x={spx(51) - 52} y={CY - 4} w={104} start={past} rot={-30} />
      <Label x={1690} y={SY + 100} size={52} color={RED} start={past}>past 50</Label>
      <Badge x={1560} y={330} value="8" start={eightAt} />
      <Confetti x={1560} y={330} start={eightAt} seed={5} />
      <Chime start={chime} />
    </>
  );
};

// ---------- solution 2: the pattern of six ----------
const TX0 = 640, TCW = 100;
const tcx = (k: number) => TX0 + k * TCW;
const TILE_ROW = [1, 2, 3, 2, 1, 6];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const hdr = (k: number) => wd(scene, 0, 'one') + Math.round((k * (wd(scene, 0, 'twelve') + 6 - wd(scene, 0, 'one'))) / 11);
  // line 1 has "one" (from one to six) before the list: skip those
  const t1 = [wd(scene, 1, 'one', 1), wd(scene, 1, 'two'), wd(scene, 1, 'three'), wd(scene, 1, 'two', 1), wd(scene, 1, 'one', 2), wd(scene, 1, 'six', 1)];
  const t2 = [wd(scene, 2, 'one'), wd(scene, 2, 'two'), wd(scene, 2, 'three'), wd(scene, 2, 'two', 1), wd(scene, 2, 'one', 1), wd(scene, 2, 'six')];
  const rep = wd(scene, 2, 'repeats');
  const fiftyOut = wd(scene, 4, 'fifty');
  // strip of blocks
  const BX = 120, BU = 28, BY = 670, BH = 70;
  const blockStart = (b: number) => wd(scene, 4, 'block') + b * 4;
  const dotStart = (b: number) => wd(scene, 4, 'three') + b * 5;
  return (
    <>
      {/* the table */}
      <Sq x={100} y={165} w={470} h={76} fill="#fff" bw={0} start={wd(scene, 0, 'table')} />
      <Label x={110} y={176} center={false} size={52} italic start={wd(scene, 0, 'table')}>n</Label>
      <Label x={110} y={261} center={false} size={48} start={wd(scene, 0, 'table')}>largest tile</Label>
      {Array.from({ length: 12 }, (_, k) => (
        <div key={k}>
          <Sq x={tcx(k) - 44} y={165} w={88} h={76} fill="#fff" border="#cfd4e2" bw={3} radius={14} start={wd(scene, 0, 'table')} fs={52}>
            <span style={{ opacity: ease(f, hdr(k), 6) }}>{k + 1}</span>
          </Sq>
          <Sq x={tcx(k) - 44} y={250} w={88} h={76} fill={(k % 6 === 2 && f >= (k < 6 ? t1 : t2)[2]) ? TEAL_T : NEU} border={(k % 6 === 2 && f >= (k < 6 ? t1 : t2)[2]) ? GRN : '#cfd4e2'} bw={3} radius={14} start={wd(scene, 0, 'table')} fs={52}>
            <span style={{ opacity: ease(f, (k < 6 ? t1 : t2)[k % 6], 6) }}>{TILE_ROW[k % 6]}</span>
          </Sq>
        </div>
      ))}
      {[0, 1].map((b) => (
        <div key={b}>
          <Sq x={tcx(b * 6) - 44} y={340} w={5 * TCW + 88} h={8} start={rep} bw={0} fill={VIO} radius={4} />
        </div>
      ))}
      <EqSplit x={tcx(5) + 50} y={365} center size={52} color={VIO} parts={[[W('repeats every'), wd(scene, 2, 'repeats')], [T`6`, wd(scene, 2, 'six', 1)]]} />
      {/* L4 rows */}
      <Win from={wd(scene, 3, 'factors')} to={fiftyOut}>
        <EqSplit x={120} y={455} size={52} parts={[[W('factors of'), wd(scene, 3, 'factors')], [T`6`, wd(scene, 3, 'six')], [W('that divide'), wd(scene, 3, 'divide')], [T`n`, wd(scene, 3, 'n')]]} />
        <EqSplit x={120} y={535} size={52} parts={[[T`n \to n + `, wd(scene, 3, 'adding')], [T`6`, wd(scene, 3, 'six', 1)], [W('same tile'), wd(scene, 3, 'never')]]} />
      </Win>
      {/* L5-L6: blocks of six */}
      <Win from={blockStart(0) - 2} to={L7}>
        {Array.from({ length: 8 }, (_, b) => (
          <div key={b}>
            <Sq x={BX + b * 6 * BU} y={BY} w={6 * BU} h={BH} fill={b % 2 ? 'rgba(123,97,255,0.16)' : 'rgba(12,194,129,0.14)'} border="#aab2c6" bw={3} radius={0} start={blockStart(b)} />
            <Circle cx={BX + b * 6 * BU + 2.5 * BU} cy={BY - 34} d={36} fill={GRN} start={dotStart(b)} />
          </div>
        ))}
        <Label x={BX + 3 * BU} y={BY + BH + 10} size={52} color={VIO} start={wd(scene, 4, 'six')}>6</Label>
        <Label x={BX + 24 * BU} y={BY + BH + 10} size={52} start={wd(scene, 4, 'eight')}>8 blocks</Label>
        <Label x={BX + 48 * BU - 20} y={BY - 112} size={52} start={wd(scene, 4, 'forty-eight')}>48</Label>
        <Sq x={BX + 48 * BU} y={BY} w={112} h={BH} fill="#f4f5fa" border="#aab2c6" dash bw={3} radius={0} start={wd(scene, 4, 'plus')} />
        <Label x={BX + 48 * BU + 76} y={BY - 112} size={52} color={AMB} start={wd(scene, 4, 'two')}>+2</Label>
        <EqSplit x={BX + 48 * BU + 56} y={BY + BH + 10} center size={52} parts={[[W('49,'), wd(scene, 5, 'forty-nine')], [W('50'), wd(scene, 5, 'fifty')]]} />
        <Sq x={BX + 48 * BU} y={BY} w={56} h={BH} start={wd(scene, 5, 'one')} fill="rgba(245,159,10,0.2)" border={AMB} bw={3} radius={0} fs={48}>1</Sq>
        <Sq x={BX + 48 * BU + 56} y={BY} w={56} h={BH} start={wd(scene, 5, 'two')} fill="rgba(245,159,10,0.2)" border={AMB} bw={3} radius={0} fs={48}>2</Sq>
      </Win>
      <EqSplit x={120} y={455} size={56} parts={[[T`8`, wd(scene, 5, 'eight')], [W('blocks →'), wd(scene, 5, 'blocks')], [W('eight'), wd(scene, 5, 'eight', 1)], [<span key="t" style={{ color: GRN }}>3s</span>, wd(scene, 5, 'threes')]]} />
      <Chip x={960} y={600} center start={wd(scene, 6, 'when', 1)} color={VIO} soft size={56}>Pick it when the range is long</Chip>
      <Chip x={960} y={700} center start={wd(scene, 6, 'pattern')} color={VIO} soft size={56}>and a pattern repeats</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const red = { 2: wd(scene, 0, 'sixteen'), 4: wd(scene, 2, 'twenty-five'), 3: wd(scene, 3, 'seventeen'), 1: wd(scene, 5, 'nine') };
  const SY = 520;
  const mult = Array.from({ length: 16 }, (_, k) => 3 * (k + 1));
  const m0 = wd(scene, 0, 'three');
  const odds = Array.from({ length: 25 }, (_, k) => 2 * k + 1);
  const o0 = wd(scene, 2, 'odd');
  const st = wd(scene, 6, 'ninth');
  const SY2 = 690;
  return (
    <>
      <ChoiceRow x={120} y={150} size={48} red={red} />
      {/* L1-L3: the strip */}
      <Win from={0} to={L4}>
        <NumStrip y={SY} start={wd(scene, 0, 'counts')} />
        <Label x={SX1} y={SY + 24} size={52} start={wd(scene, 0, 'fifty')}>50</Label>
      </Win>
      <Win from={m0 - 2} to={L3}>
        {mult.map((v, k) => <Circle key={v} cx={spx(v)} cy={SY} d={40} fill={GRN} start={m0 + Math.round(k * 1.8)} />)}
        <Label x={spx(3)} y={SY + 24} size={52} color={GRN} start={wd(scene, 0, 'three', 1)}>3</Label>
        <Label x={spx(48)} y={SY - 74} size={52} color={GRN} start={wd(scene, 0, 'forty-eight')}>48</Label>
        {[[6, 'six'], [12, 'twelve'], [18, 'eighteen']].map(([v, w]) => (
          <div key={v as number}>
            <Sq x={spx(v as number) - 40} y={SY - 160} w={80} h={80} fill={VIO_T} border={VIO} bw={5} start={wd(scene, 1, w as string)} pp radius={6} />
            <Label x={spx(v as number)} y={SY - 70} size={52} color={RED} start={wd(scene, 1, w as string)}>{v as number}</Label>
          </div>
        ))}
        <Chip x={spx(12)} y={SY - 270} center start={wd(scene, 1, 'six', 1)} color={RED} size={52}>6 fits</Chip>
      </Win>
      <Win from={o0 - 2} to={L4}>
        {odds.map((v, k) => <Circle key={v} cx={spx(v)} cy={SY} d={32} fill={VIO} start={o0 + Math.round(k * 1.4)} />)}
        {[[1, 'one'], [5, 'five'], [7, 'seven']].map(([v, w]) => (
          <Label key={v as number} x={spx(v as number)} y={SY - 80} size={52} color={RED} start={wd(scene, 2, w as string, 0, w === 'one' ? 0 : 0)}>{v as number}</Label>
        ))}
        <Chip x={spx(4)} y={SY - 190} center start={wd(scene, 2, 'only')} color={RED} size={52}>1 × 1 tile</Chip>
      </Win>
      {/* L4-L5: seventeen */}
      <EqSplit x={120} y={300} parts={[[T`17 =`, wd(scene, 3, 'seventeen')], [W('odd, and'), wd(scene, 3, 'odd')], [T`3`, wd(scene, 3, 'three')], [W('does NOT divide'), wd(scene, 3, 'does')], [T`n`, wd(scene, 3, 'divide') + 6]]} />
      <EqSplit x={120} y={390} parts={[[W('largest tile ='), wd(scene, 4, 'largest')], [T`1`, wd(scene, 4, 'one')], [W(', not'), wd(scene, 4, 'not')], [T`3`, wd(scene, 4, 'three')]]} color={RED} />
      {/* L6-L7: nine */}
      <Win from={wd(scene, 5, 'fifty')} to={INF}>
        <EqSplit x={1020} y={300} parts={[[T`50`, wd(scene, 5, 'fifty')], [T`\div 6`, wd(scene, 5, 'six')], [W('= 8 and a bit'), wd(scene, 5, 'eight')]]} />
        <EqSplit x={1020} y={390} parts={[[W('round up'), wd(scene, 5, 'rounded')], [T`\to 9`, wd(scene, 5, 'up')]]} color={RED} />
      </Win>
      <Win from={st - 2} to={INF}>
        <NumStrip y={SY2} start={st} />
        {LIST.map((v, k) => <Circle key={v} cx={spx(v)} cy={SY2} d={40} fill={GRN} start={st + k * 5} />)}
        <Label x={spx(3)} y={SY2 + 24} size={52} color={GRN} start={wd(scene, 6, 'three')}>3</Label>
        <Circle cx={spx(51)} cy={SY2 - 90} d={90} fill={RED_T} border={RED} bw={5} fc={RED} start={wd(scene, 6, 'fifty-one')}>51</Circle>
        <Label x={SX1} y={SY2 + 24} size={52} start={wd(scene, 6, 'past')}>50</Label>
        <Label x={1690} y={SY2 + 84} size={52} color={RED} start={wd(scene, 6, 'past')}>past 50</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VR = { x: 260, y: 150, w: 380, h: 620 };
const VCard: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; c?: number; d?: number; narrow?: boolean }> = ({ x, y, w, h, a = 0, b = 0, c = 0, d = 0, narrow = false }) => (
  <>
    <Sq x={x} y={y} w={w} h={h} fill="#fff" border={C.line} bw={4} radius={28} start={0} />
    <EqSplit x={x + 40} y={y + 30} parts={[[T`n`, a], [W('from'), a], [T`1`, b], [W('to'), b], [T`70`, c]]} />
    {narrow ? (
      <>
        <EqSplit x={x + 40} y={y + 120} parts={[[W('Largest square tile'), d]]} />
        <EqSplit x={x + 40} y={y + 195} parts={[[W('exactly'), d], [T`5`, d]]} />
      </>
    ) : (
      <EqSplit x={x + 40} y={y + 130} parts={[[W('Largest square tile exactly'), d], [T`5`, d]]} />
    )}
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const nAt = wd(scene, 0, 'n');
  return (
    <>
      <GenRect {...VR} nAt={nAt} n6At={wd(scene, 0, 'plus')} label6="n + 10" />
      <Chip x={820} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
      <Sq x={820} y={235} w={1040} h={300} fill="#fff" border={C.line} radius={28} start={0} />
      <EqSplit x={870} y={265} parts={[[T`n`, wd(scene, 0, 'from')], [W('from'), wd(scene, 0, 'from')], [T`1`, wd(scene, 0, 'one')], [W('to'), wd(scene, 0, 'one') + 6], [T`70`, wd(scene, 0, 'seventy')]]} />
      <EqSplit x={870} y={395} parts={[[W('Largest square tile exactly'), wd(scene, 1, 'largest')], [T`5`, wd(scene, 1, 'five')]]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <GenRect x={170} y={200} w={228} h={372} label6="n + 10" />
    <Chip x={540} y={150} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard x={540} y={245} w={820} h={340} narrow />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const FX = 200, FY = 150, FW = 360, FST = 140, FSQ = 360;
  const split = wd(scene, 0, 'gap');
  const ten = wd(scene, 0, 'ten');
  const chips = [
    { v: '1', cx: 850, sz: 18, s: wd(scene, 0, 'one') },
    { v: '2', cx: 990, sz: 36, s: wd(scene, 0, 'two') },
    { v: '5', cx: 1130, sz: 90, s: wd(scene, 0, 'five') },
    { v: '10', cx: 1330, sz: 180, s: wd(scene, 0, 'ten', 1) },
  ];
  const lst = ['five', 'fifteen', 'twenty-five', 'thirty-five', 'forty-five', 'fifty-five', 'sixty-five'];
  const vals = [5, 15, 25, 35, 45, 55, 65];
  const sev = wd(scene, 3, 'seventy');
  const end = lineEnd(scene, 5);
  const badge = at(scene, 5) + 4;
  const tile = 80;
  const g0 = wd(scene, 2, 'five');
  return (
    <>
      {/* L1: gap figure */}
      <Win from={0} to={L3}>
        <Sq x={FX} y={FY} w={FW} h={FST + FSQ} fill="#fff" bw={0} />
        <Sq x={FX} y={FY} w={FW} h={FST} fill={VIO_T} bw={0} start={split} />
        <Sq x={FX} y={FY + FST} w={FW} h={FSQ} fill={TEAL_T} bw={0} start={split} />
        <Sq x={FX} y={FY} w={FW} h={FST + FSQ} bw={4} />
        {f >= split && <div style={{ position: 'absolute', left: FX, top: FY + FST - 2, width: FW * ease(f, split, 14), borderTop: `5px dashed ${INK}` }} />}
        <Label x={FX - 50} y={FY + FST / 2 - 32} start={ten} color={VIO}>10</Label>
        <Label x={FX - 50} y={FY + FST + FSQ / 2 - 32} italic start={split}>n</Label>
        <Label x={FX + FW / 2} y={FY + FST + FSQ + 8} italic start={split}>n</Label>
      </Win>
      <Win from={0} to={L3}>
        {chips.map((c) => (
          <div key={c.v}>
            <Circle cx={c.cx} cy={340} d={76} fill={NEU} fc={INK} start={c.s}>{c.v}</Circle>
            <Sq x={c.cx - c.sz / 2} y={560 - c.sz} w={c.sz} h={c.sz} start={c.s} fill={TEAL_T} border={GRN} bw={3} radius={2} />
          </div>
        ))}
      </Win>
      {/* L2 rows */}
      <EqSplit x={760} y={590} parts={[[T`5`, wd(scene, 1, 'five')], [W('divides'), wd(scene, 1, 'divide')], [T`n`, wd(scene, 1, 'n')]]} />
      <EqSplit x={760} y={660} parts={[[T`2`, wd(scene, 1, 'two')], [W('does not divide'), wd(scene, 1, 'not')], [T`n`, wd(scene, 1, 'n', 1)]]} />
      <EqSplit x={760} y={730} color={GRN} parts={[[T`n =`, wd(scene, 1, 'n', 1, 8)], [W('odd multiple of'), wd(scene, 1, 'odd')], [T`5`, wd(scene, 1, 'five', 1)]]} />
      {/* L3: 15 x 25 */}
      <Win from={wd(scene, 2, 'fifteen') - 2} to={INF}>
        <Sq x={200} y={170} w={3 * tile} h={5 * tile} fill={GREY} start={wd(scene, 2, 'fifteen')} pp />
        {Array.from({ length: 15 }, (_, k) => (
          <Sq key={k} x={200 + (k % 3) * tile} y={170 + 4 * tile - Math.floor(k / 3) * tile} w={tile} h={tile} fill={TEAL_T} border={GRN} bw={3} radius={2} start={g0 + k * 2} />
        ))}
        <EqSplit x={320} y={590} center parts={[[T`15`, wd(scene, 2, 'fifteen')], [T`\times 25`, wd(scene, 2, 'twenty-five')]]} />
        <Chip x={200} y={675} start={wd(scene, 2, 'fits')} color={OK} size={52}>5 fits</Chip>
        <Chip x={420} y={675} start={wd(scene, 2, 'ten')} color={RED} soft size={52}>10 ✗</Chip>
      </Win>
      {/* L4 */}
      {vals.map((v, k) => <Circle key={v} cx={820 + k * 105} cy={300} d={92} fill={GRN} start={wd(scene, 3, lst[k])} fs={48}>{v}</Circle>)}
      <Circle cx={820 + 7 * 105} cy={300} d={92} fill={RED_T} border={RED} bw={5} fc={RED} start={sev} fs={48}>70</Circle>
      <Strike x={820 + 7 * 105 - 55} y={297} w={110} start={wd(scene, 3, 'even')} rot={-25} />
      <Label x={820 + 7 * 105} y={370} size={52} color={RED} start={wd(scene, 3, 'even')}>even</Label>
      <Badge x={1660} y={590} value="7" start={badge} />
      <Confetti x={1660} y={590} start={badge} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const FX = 160, FY = 230;
  const t = wd(scene, 0, 'common');
  return (
    <>
      <Sq x={FX} y={FY} w={230} h={90} fill={VIO_T} bw={0} start={t} />
      <Sq x={FX} y={FY + 90} w={230} h={230} fill={TEAL_T} bw={0} start={t} />
      <Sq x={FX} y={FY} w={230} h={320} bw={4} start={t} />
      <div style={{ position: 'absolute', left: FX, top: FY + 90 - 2, width: 230, borderTop: `4px dashed ${INK}` }} />
      <EqSplit x={480} y={230} parts={[[W('Common factor of two numbers'), wd(scene, 0, 'common')]]} />
      <EqSplit x={480} y={320} color={VIO} parts={[[W('→ divides their difference'), wd(scene, 0, 'also')]]} />
      <EqSplit x={160} y={620} parts={[[W('List the factors of the gap first'), wd(scene, 1, 'list')]]} color={GRN} />
      <EqSplit x={160} y={710} parts={[[W('largest tile is one of them'), wd(scene, 1, 'largest')]]} />
      <SignOff start={L3 + 3} text="Try a gap of your own tonight. Cheers, puzzlers!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gap': Gap,
  'sol1-check': Check,
  'sol1-list': ListScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale n by n + 6 rectangle, two small tiles, a bigger dashed "?" tile. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Nothing', <span key="b" style={{ color: RED }}>Bigger</span>, 'Fits?']}>
    <div style={{ position: 'relative', width: 640, height: 600 }}>
      <div style={{ position: 'absolute', left: 190, top: 20, width: 300, height: 440, background: GREY, border: `7px solid ${INK}`, boxSizing: 'border-box', borderRadius: 6 }} />
      <div style={{ position: 'absolute', left: 197, top: 380, width: 80, height: 80, background: TEAL_T, border: `6px solid ${GRN}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 277, top: 380, width: 80, height: 80, background: TEAL_T, border: `6px solid ${GRN}`, boxSizing: 'border-box' }} />
      <div style={{ position: 'absolute', left: 372, top: 120, width: 190, height: 190, border: `8px dashed ${VIO}`, background: 'rgba(123,97,255,0.12)', boxSizing: 'border-box', transform: 'rotate(8deg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 340, top: 470, width: 0, transform: 'translateX(-50%)', textAlign: 'center', fontSize: 64, fontWeight: 900, fontStyle: 'italic', whiteSpace: 'nowrap' }}>n</div>
      <div style={{ position: 'absolute', left: 140, top: 215, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 64, fontWeight: 900, fontStyle: 'italic', whiteSpace: 'nowrap' }}>n + 6</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
