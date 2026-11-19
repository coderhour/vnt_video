import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-mean-90-median-88';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const TOP = C.primary; // top five / 100s
const MID = C.violet; // middle two / median
const GRY = '#64748b'; // 2nd-5th
const LOW = '#f59e0b'; // lowest
const OK = C.green; // the answer
const RED = C.red; // traps
const MUTED = C.muted;
const INK = C.ink;
const EMPTY = '#cfd5e2';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const ordOf = (i: number) => (i === 0 ? '1st' : i === 1 ? '2nd' : i === 2 ? '3rd' : `${i + 1}th`);

// ---------- tiles ----------
type Lay = { x0: number; y: number; w: number; h: number; g: number; fs: number; os: number };
const L12: Lay = { x0: 103, y: 340, w: 130, h: 140, g: 14, fs: 64, os: 38 };
const L9: Lay = { x0: 221, y: 340, w: 150, h: 140, g: 16, fs: 68, os: 38 };
const MINI: Lay = { x0: 305, y: 335, w: 100, h: 96, g: 10, fs: 48, os: 0 };
const tx = (l: Lay, i: number) => l.x0 + i * (l.w + l.g);
const tcx = (l: Lay, i: number) => tx(l, i) + l.w / 2;

type T = { v?: string; c?: string; at?: number; dy?: number; soft?: boolean; o?: number };

const Tiles: React.FC<{ lay: Lay; n: number; specs: (T | undefined)[]; ord?: boolean; o?: number }> = ({ lay, n, specs, ord = true, o = 1 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const sp = specs[i] ?? {};
        const when = sp.at ?? -999;
        const filled = sp.v !== undefined && f >= when;
        const x = tx(lay, i);
        const y = lay.y + (sp.dy ?? 0);
        const bump = filled ? Math.sin(Math.PI * cv((f - when) / 10, 0, 1)) : 0;
        const c = sp.c ?? EMPTY;
        const cxx = x + lay.w / 2;
        const cyy = y + lay.h / 2;
        const bg = filled ? (sp.soft ? `${c}2e` : c) : C.card;
        const fg = filled ? (sp.soft ? c : '#fff') : MUTED;
        return (
          <g key={i} opacity={sp.o ?? 1} transform={`translate(${cxx} ${cyy}) scale(${1 + 0.16 * bump}) translate(${-cxx} ${-cyy})`}>
            <rect x={x} y={y} width={lay.w} height={lay.h} rx={lay.h > 120 ? 22 : 16} fill={bg} stroke={c} strokeWidth={lay.h > 120 ? 6 : 5} />
            <text x={cxx} y={cyy + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={lay.fs} fill={fg}>
              {filled ? sp.v : '?'}
            </text>
          </g>
        );
      })}
      {ord &&
        lay.os > 0 &&
        Array.from({ length: n }, (_, i) => (
          <text key={i} x={tcx(lay, i)} y={lay.y + lay.h + 38} textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={lay.os} fill={MUTED}>
            {ordOf(i)}
          </text>
        ))}
    </g>
  );
};

/** Bracket with ticks; dir 1 = ticks point down (bracket above the tiles), -1 = up (below). */
const Brk: React.FC<{ x1: number; x2: number; y: number; dir?: 1 | -1; color: string; o?: number; w?: number }> = ({ x1, x2, y, dir = 1, color, o = 1, w = 8 }) =>
  o <= 0 ? null : <path d={`M ${x1} ${y + 16 * dir} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y + 16 * dir}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const ArrV: React.FC<{ x: number; y: number; len?: number; up: boolean; color: string; o?: number; w?: number }> = ({ x, y, len = 46, up, color, o = 1, w = 9 }) => {
  if (o <= 0) return null;
  const y0 = up ? y + len : y;
  const y1 = up ? y : y + len;
  const h = 18;
  const hy = up ? y1 + h : y1 - h;
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y0} x2={x} y2={y1} />
      <path d={`M ${x - 17} ${hy} L ${x} ${y1} L ${x + 17} ${hy}`} />
    </g>
  );
};

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = INK, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={color === '#fff' ? 'none' : C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 24 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.32} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 26 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

// ---------- HTML helpers ----------
const Parts: React.FC<{ x: number; y: number; items: { start: number; node: React.ReactNode }[]; end?: number; gap?: number; center?: boolean }> = ({ x, y, items, end, gap = 18, center = false }) => {
  const f = useCurrentFrame();
  const o = end !== undefined ? fadeTo(f, end, 0, 10) : 1;
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: o }}>
      {items.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, size = 50, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  const inner = (
    <div style={{ background: solid ? color : C.card, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, opacity: o, transform: `translateY(${(1 - ease(f, start, 10)) * 24}px)` }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 700, top: y, width: 1400, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

const TotalChip: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1380} y={108} start={start} color={INK} size={46} pad={26}>
    total = 1080
  </Chip>
);

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 46, color = INK, w = 1400, align = 'center', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tick: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={12} layout="none">
    <Audio src={TICK} volume={0.2} />
  </Sequence>
);

/** Fades a block of SVG in at `from` and out at `to`. */
const WinG: React.FC<{ from: number; to?: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};

// ---------- choice row ----------
const CHOICES = ['28', '40', '52', '64', '76'];
type Mk = { i: number; from: number; to?: number; color: string; fill?: boolean };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: Mk[]; o?: number }> = ({ x, y, start, pulse, size = 56, marks = [], o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${MID}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = INK;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8) * (m.to !== undefined ? fadeTo(f, m.to, 0, 8) : 1);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            if (m.fill) {
              bg = m.color;
              fg = '#fff';
            }
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '4px 20px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: size * 0.64, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card ----------
const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: number[] }> = ({ x, y, w, size = 48, start = 0, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number) => m[i] ?? -999;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <ColMark on={k(0)} bg={C.primarySoft}>Twelve students</ColMark> took a test. Each score is a <ColMark on={k(1)} bg={C.primarySoft}>whole number from 0 to 100</ColMark>. The <ColMark on={k(2)} bg="rgba(51,51,51,0.14)">mean score is 90</ColMark> and the <ColMark on={k(3)} bg={C.violetSoft}>median is 88</ColMark>. What is the <ColMark on={k(4)} bg="rgba(245,158,11,0.26)">lowest possible score</ColMark> of the student who scored lowest?
    </div>
  );
};

// ---------- test papers (intro) ----------
const Paper: React.FC<{ cx: number; cy: number; ang: number; pivotY: number; sx?: number; sc?: number; hot?: boolean; zero?: boolean }> = ({ cx, cy, ang, pivotY, sx = 0, sc = 1, hot = false }) => (
  <g transform={`translate(${sx} 0) rotate(${ang} ${cx} ${pivotY}) translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
    <rect x={cx - 85} y={cy - 110} width={170} height={220} rx={14} fill="#fff" stroke="#d5d9e4" strokeWidth={4} />
    {[-52, -22, 8, 38, 68].map((d) => (
      <line key={d} x1={cx - 55} y1={cy + d} x2={cx + (d === 68 ? 10 : 55)} y2={cy + d} stroke="#e3e6ee" strokeWidth={6} strokeLinecap="round" />
    ))}
    <circle cx={cx + 42} cy={cy - 66} r={hot ? 34 : 28} fill={hot ? LOW : RED} />
    <text x={cx + 42} y={cy - 64} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={hot ? 44 : 36} fill="#fff">
      ?
    </text>
  </g>
);

/** Fan of twelve papers; the bottom one (i = 0) slides out to the right when `slide` goes 0 → 1. */
const Papers: React.FC<{ cx: number; cy: number; scale: number; slide: number; slideDx?: number; o?: number }> = ({ cx, cy, scale, slide, slideDx = 520, o = 1 }) => {
  const pivot = cy + 300;
  const angs = Array.from({ length: 12 }, (_, i) => (i - 5.5) * 5);
  return (
    <g opacity={o} transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
      {angs.map((a, i) => (i === 0 && slide > 0.001 ? null : <Paper key={i} cx={cx} cy={cy} ang={a} pivotY={pivot} />))}
      {slide > 0.001 && <Paper cx={cx} cy={cy} ang={angs[0] * (1 - slide)} pivotY={pivot} sx={slide * slideDx} sc={1 + 0.2 * slide} hot={slide > 0.4} />}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const slide = ease(f, s(0, 0.55), 18);
  return (
    <>
      <Stage>
        <Papers cx={820} cy={500} scale={1} slide={slide} />
      </Stage>
      <Chip x={820} y={150} start={2} color={INK} size={60} pad={36} cx>
        class average: 90
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  return (
    <>
      <Stage>
        <Papers cx={lerp(820, 150, p)} cy={lerp(500, 400, p)} scale={lerp(1, 0.38, p)} slide={1} slideDx={lerp(520, 270, p) / lerp(1, 0.38, p) / 1} />
      </Stage>
      <Chip x={820} y={150} start={-30} color={INK} size={60} pad={36} cx end={0}>
        class average: 90
      </Chip>
      <QCard x={330} y={150} w={1450} size={48} start={6} m={[s(0, 0.2), s(0, 0.62), s(1, 0.12), s(1, 0.6), s(2, 0.3)]} />
      <ChoiceRow x={330} y={540} start={(i) => 12 + i * 3} pulse={(i) => [s(3, 0.3), s(3, 0.47), s(3, 0.62), s(3, 0.76), s(3, 0.88)][i]} />
      <div style={{ position: 'absolute', left: 330, top: 700, ...fadeUp(f, s(4, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: MID }}>Vantee</span>
        <span style={{ fontSize: 40, fontWeight: 700, color: MUTED, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const row = ease(f, s(1, 0.0), 12);
  const [m1, m2] = [tx(L12, 5), tx(L12, 6) + L12.w];
  return (
    <>
      <Parts
        x={470}
        y={215}
        end={s(1, 0.0)}
        items={[
          { start: s(0, 0.25), node: <Tex tex="12 \times 90" size={92} /> },
          { start: s(0, 0.62), node: <Tex tex="= 1080" size={92} color={INK} /> },
        ]}
      />
      <TotalChip start={s(0, 0.85)} />
      <Stage>
        <Tiles lay={L12} n={12} specs={[{ c: LOW }]} o={row} />
        <Brk x1={m1} x2={m2} y={316} color={MID} o={row} />
        <ArrV x={tcx(L12, 0)} y={264} len={46} up={false} color={LOW} o={ease(f, s(2, 0.15), 10)} />
      </Stage>
      <Note x={960} y={246} start={s(1, 0.5)} color={MID} size={46}>
        median = average of 6th and 7th
      </Note>
      <Note x={960} y={560} start={s(2, 0.1)} size={54} color={LOW} w={1300}>
        lowest as SMALL as possible
      </Note>
      <Note x={960} y={630} start={s(2, 0.55)} size={44} color={MUTED} w={1300}>
        total and median stay the same
      </Note>
      <ChoiceRow x={560} y={700} start={() => -30} size={44} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1020} size={42} start={-30} />
    <ChoiceRow x={100} y={640} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

// ---- Solution 1 ----
const TOP100 = (at0: number[]): (T | undefined)[] => Array.from({ length: 12 }, (_, i) => (i >= 7 ? { v: '100', c: TOP, at: at0[i - 7] ?? -999 } : undefined));

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fillAt = [0.52, 0.62, 0.72, 0.82, 0.92].map((t) => s(1, t));
  const specs: (T | undefined)[] = [{ c: LOW }, ...Array.from({ length: 6 }, () => ({ c: EMPTY }) as T)];
  const t100 = TOP100(fillAt);
  for (let i = 7; i < 12; i++) specs[i] = t100[i];
  specs[5] = { c: MID };
  specs[6] = { c: MID };
  const up = ease(f, s(0, 0.25), 10) * fadeTo(f, s(1, 0.05), 0, 10);
  const [b1, b2] = [tx(L12, 7), tx(L12, 11) + L12.w];
  return (
    <>
      <TotalChip start={-30} />
      <Chip x={960} y={150} start={s(0, 0.1)} color={TOP} size={46} pad={26} cx end={s(1, 0.0)}>
        make the others BIG
      </Chip>
      <Stage>
        <Tiles lay={L12} n={12} specs={specs} />
        {Array.from({ length: 11 }, (_, k) => k + 1).map((i) => (
          <ArrV key={i} x={tcx(L12, i)} y={274} len={44} up color={TOP} o={up} />
        ))}
        <ArrV x={tcx(L12, 0)} y={274} len={44} up={false} color={LOW} o={up} />
        <Brk x1={b1} x2={b2} y={316} color={TOP} o={ease(f, s(1, 0.2), 10)} />
      </Stage>
      <Note x={tcx(L12, 0)} y={594} start={s(0, 0.6)} end={s(1, 0.0)} size={46} color={LOW} w={600} align="left">
        <span style={{ marginLeft: -30 }}>leftover → lowest</span>
      </Note>
      <Note x={(b1 + b2) / 2} y={246} start={s(1, 0.22)} size={46} color={TOP} w={700}>
        top five: 8th–12th
      </Note>
      {fillAt.map((a) => (
        <Tick key={a} at={a} />
      ))}
      <Parts
        x={1180}
        y={585}
        items={[
          { start: s(2, 0.15), node: <Tex tex="5 \times 100" size={66} color={TOP} /> },
          { start: s(2, 0.55), node: <Tex tex="= 500" size={66} color={TOP} /> },
        ]}
      />
    </>
  );
};

const MID88 = (a: number): T[] => [
  { v: '88', c: MID, at: a },
  { v: '88', c: MID, at: a },
];

const Sol1Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const settle = s(3, 0.72);
  const ghost = f >= s(4, 0.12) && f < s(4, 0.93);
  const dip = 38 * Math.sin(Math.PI * cv((f - s(3, 0.2)) / (s(3, 0.62) - s(3, 0.2)), 0, 1));
  const specs: (T | undefined)[] = Array.from({ length: 12 }, () => undefined);
  specs[0] = { c: LOW };
  for (let i = 1; i <= 4; i++) specs[i] = { c: GRY };
  const rest = f >= s(4, 0.93) ? 0 : settle;
  const m = ghost ? [{ v: '87', c: MID, at: s(4, 0.12), soft: true } as T, { v: '89', c: MID, at: s(4, 0.12), soft: true } as T] : MID88(rest);
  if (!ghost && f < settle) {
    m[0] = { c: MID };
    m[1] = { c: MID, dy: dip };
  }
  specs[5] = m[0];
  specs[6] = m[1];
  for (let i = 7; i < 12; i++) specs[i] = { v: '100', c: TOP, at: -999 };
  const ceilY = 318 + 14 * ease(f, s(4, 0.12), 8) * fadeTo(f, s(4, 0.93), 0, 8);
  const ceil = ease(f, s(2, 0.45), 14);
  const gf = ease(f, s(4, 0.12), 8) * fadeTo(f, s(4, 0.93), 0, 8);
  const hi = ease(f, s(2, 0.55), 8);
  return (
    <>
      <TotalChip start={-30} />
      <Stage>
        <Tiles lay={L12} n={12} specs={specs} />
        <Brk x1={tx(L12, 5)} x2={tx(L12, 6) + L12.w} y={316} color={MID} o={ease(f, s(0, 0.1), 10) * fadeTo(f, s(2, 0.45), 0, 10)} />
        {/* the ceiling: from the top of the 6th tile out over the 2nd–5th */}
        <g opacity={ceil * fadeTo(f, s(3, 0.0), 0, 10)}>
          <line x1={tx(L12, 5) - 4} y1={318} x2={tx(L12, 5) - 4 - (tx(L12, 5) - tx(L12, 1)) * ceil} y2={318} stroke={GRY} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" />
        </g>
        {ceil > 0 && f >= s(3, 0.0) && <line x1={tx(L12, 1)} y1={ceilY} x2={tx(L12, 5) - 4} y2={ceilY} stroke={GRY} strokeWidth={8} strokeDasharray="22 14" strokeLinecap="round" opacity={fadeTo(f, s(3, 0.62), 0, 10)} />}
        {Array.from({ length: 4 }, (_, k) => k + 1).map((i) => (
          <rect key={i} x={tx(L12, i) - 8} y={332} width={L12.w + 16} height={L12.h + 16} rx={26} fill="none" stroke={GRY} strokeWidth={6} opacity={hi * fadeTo(f, s(3, 0.0), 0, 10)} />
        ))}
        <XS x={tcx(L12, 6) + 120} y={dip > 4 ? 410 : 410} o={cv((dip - 4) / 12, 0, 1) * fadeTo(f, s(3, 0.66), 0, 8)} />
                {Array.from({ length: 4 }, (_, k) => k + 1).map((i) => (
          <Lbl key={i} x={tcx(L12, i)} y={296} text="−1" color={GRY} size={52} o={gf} />
        ))}
        <Lbl x={tcx(L12, 0)} y={296} text="+4 ↑" color={LOW} size={54} o={gf} />
      </Stage>
      <Note x={tx(L12, 1)} y={246} start={s(2, 0.5)} end={s(3, 0.0)} size={46} color={GRY} w={760} align="left">
        2nd–5th can't pass the 6th
      </Note>
      <Note x={960} y={246} start={s(0, 0.1)} end={s(2, 0.45)} size={46} color={MID} w={700}>
        median
      </Note>
      <Parts
        x={470}
        y={582}
        end={s(2, 0.45)}
        items={[
          { start: s(0, 0.1), node: <Tex tex="6\text{th} + 7\text{th} =" size={60} color={MID} /> },
          { start: s(0, 0.45), node: <Tex tex="2 \times 88" size={60} color={MID} /> },
          { start: s(0, 0.8), node: <Tex tex="= 176" size={60} color={MID} /> },
        ]}
      />
      <Chip x={620} y={690} start={s(1, 0.45)} end={s(2, 0.45)} color={MID} size={56} cx>
        <Tex tex="88 + 88" size={56} />
      </Chip>
      <Chip x={1300} y={690} start={s(1, 0.7)} end={s(2, 0.45)} color={MID} size={56} cx>
        <Tex tex="87 + 89" size={56} />
      </Chip>
      <Parts
        x={420}
        y={600}
        end={s(4, 0.0)}
        items={[
          { start: s(3, 0.05), node: <Tex tex="6\text{th} > 88" size={62} /> },
          { start: s(3, 0.25), node: <Tex tex="\rightarrow \; 7\text{th} < 88" size={62} /> },
        ]}
      />
      <Note x={1560} y={606} start={s(3, 0.4)} end={s(4, 0.0)} size={50} color={RED} w={500}>
        out of order!
      </Note>
      <Note x={tcx(L12, 0) + 30} y={604} start={s(4, 0.35)} end={s(4, 0.94)} size={54} color={LOW} w={700} align="left">
        <span style={{ marginLeft: -40 }}>lowest goes UP</span>
      </Note>
    </>
  );
};

const Sol1Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = [0.3, 0.38, 0.46, 0.54].map((t) => s(0, t));
  const reveal = s(2, 0.7);
  const specs: (T | undefined)[] = Array.from({ length: 12 }, () => undefined);
  specs[0] = f >= reveal ? { v: '52', c: OK, at: reveal } : { c: LOW };
  for (let i = 1; i <= 4; i++) specs[i] = { v: '88', c: GRY, at: g[i - 1] };
  specs[5] = { v: '88', c: MID, at: -999 };
  specs[6] = { v: '88', c: MID, at: -999 };
  for (let i = 7; i < 12; i++) specs[i] = { v: '100', c: TOP, at: -999 };
  const l4 = s(3, 0.0);
  const [x1, x6, x7, x11] = [tx(L12, 1), tx(L12, 6) + L12.w, tx(L12, 7), tx(L12, 11) + L12.w];
  return (
    <>
      <TotalChip start={-30} />
      <Confetti x={tcx(L12, 0)} y={400} start={s(2, 0.7)} seed={52} />
      <Stage>
        <Tiles lay={L12} n={12} specs={specs} />
        <Brk x1={x1} x2={x6} y={566} dir={-1} color={GRY} o={ease(f, l4 + 6, 10)} />
        <Brk x1={x7} x2={x11} y={566} dir={-1} color={TOP} o={ease(f, s(3, 0.3), 10)} />
        <CK x={1862} y={140} o={ease(f, s(3, 0.82), 8)} />
      </Stage>
      {g.map((a) => (
        <Tick key={a} at={a} />
      ))}
      <Parts
        x={247}
        y={575}
        end={s(2, 0.0)}
        items={[
          { start: s(0, 0.62), node: <Tex tex="4 \times 88" size={62} color={GRY} /> },
          { start: s(0, 0.85), node: <Tex tex="= 352" size={62} color={GRY} /> },
        ]}
      />
      <Parts
        x={247}
        y={670}
        end={s(2, 0.0)}
        items={[
          { start: s(1, 0.22), node: <Tex tex="500" size={62} color={TOP} /> },
          { start: s(1, 0.34), node: <Tex tex="+" size={62} /> },
          { start: s(1, 0.4), node: <Tex tex="176" size={62} color={MID} /> },
          { start: s(1, 0.52), node: <Tex tex="+" size={62} /> },
          { start: s(1, 0.58), node: <Tex tex="352" size={62} color={GRY} /> },
          { start: s(1, 0.75), node: <Tex tex="= 1028" size={62} /> },
        ]}
      />
      <Note x={1150} y={680} start={s(1, 0.1)} end={s(2, 0.0)} size={46} color={MUTED} w={600} align="left">
        the other eleven
      </Note>
      <Parts
        x={960}
        center
        y={555}
        end={l4}
        items={[
          { start: s(2, 0.12), node: <Tex tex="1080 - 1028" size={92} /> },
          { start: s(2, 0.68), node: <Tex tex="= 52" size={92} color={OK} /> },
        ]}
      />
      <Chime at={s(2, 0.92)} />
      <ChoiceRow x={560} y={725} start={() => s(2, 0.0)} size={44} marks={[{ i: 2, from: s(2, 0.8), color: OK, fill: true }]} o={ease(f, s(2, 0.0), 10) * fadeTo(f, l4, 0, 10)} />
      <Note x={(x1 + x6) / 2} y={590} start={s(3, 0.1)} size={48} color={GRY} w={700}>
        six 88s
      </Note>
      <Note x={(x7 + x11) / 2} y={590} start={s(3, 0.32)} size={48} color={TOP} w={700}>
        five 100s
      </Note>
      <Parts
        x={420}
        y={652}
        items={[
          { start: s(3, 0.55), node: <Tex tex="(88 + 88) \div 2 = 88" size={62} color={MID} /> },
          { start: s(3, 0.65), node: <svg width={56} height={56} viewBox="-28 -28 56 56"><CK x={0} y={0} s={26} /></svg> },
        ]}
      />
    </>
  );
};

// ---- Solution 2: bars on a 0-100 scale ----
const BASE = 700;
const SC = 4;
const yv = (v: number) => BASE - SC * v;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const line = ease(f, s(0, 0.3), 24);
  const gr = (a: number) => ease(f, a, 16);
  const Bar: React.FC<{ i: number; v: number; color: string; a: number }> = ({ i, v, color, a }) => {
    const p = gr(a);
    if (p <= 0) return null;
    return <rect x={tx(L12, i)} y={BASE - SC * v * p} width={L12.w} height={SC * v * p} rx={8} fill={color} opacity={0.92} />;
  };
  const hang = ease(f, s(3, 0.6), 14);
  const fin = ease(f, s(4, 0.62), 16);
  const xs = tx(L12, 0);
  return (
    <>
      <Chip x={1000} y={128} start={s(0, 0.1)} end={s(1, 0.0)} color={INK} size={44} pad={26} cx>
        mean = balance point
      </Chip>
      <Note x={960} y={205} start={s(0, 0.55)} end={s(1, 0.0)} size={50} color={MUTED} w={900}>
        ups and downs cancel
      </Note>
      <Stage>
        <line x1={90} y1={BASE} x2={1830} y2={BASE} stroke={EMPTY} strokeWidth={5} />
        <line x1={96} y1={yv(90)} x2={96 + 1734 * line} y2={yv(90)} stroke={INK} strokeWidth={6} strokeDasharray="18 12" opacity={0.85} />
        <Lbl x={92} y={yv(90) - 2} text="90" size={42} anchor="end" color={INK} o={line} />
        {Array.from({ length: 5 }, (_, k) => k + 7).map((i) => (
          <Bar key={i} i={i} v={100} color={TOP} a={s(1, 0.1 + (i - 7) * 0.04)} />
        ))}
        {Array.from({ length: 6 }, (_, k) => k + 1).map((i) => (
          <Bar key={i} i={i} v={88} color={i >= 5 ? MID : GRY} a={s(2, 0.05 + (i - 1) * 0.03)} />
        ))}
        {/* the hanging lowest bar: starts at the 90 line, drops 38 */}
        <rect x={xs} y={yv(90)} width={L12.w} height={(yv(52) - yv(90)) * hang} rx={8} fill={fin > 0.5 ? OK : LOW} opacity={0.95} />
        {hang > 0 && <rect x={xs} y={yv(90)} width={L12.w} height={BASE - yv(90)} rx={8} fill="none" stroke={EMPTY} strokeWidth={4} strokeDasharray="10 10" />}
        {fin > 0 && <rect x={xs} y={yv(52)} width={L12.w} height={(BASE - yv(52)) * fin} rx={8} fill={OK} />}
        {Array.from({ length: 5 }, (_, k) => k + 7).map((i) => (
          <Lbl key={i} x={tcx(L12, i)} y={yv(100) - 30} text="+10" color={TOP} size={50} o={gr(s(1, 0.4))} />
        ))}
        {Array.from({ length: 6 }, (_, k) => k + 1).map((i) => (
          <Lbl key={i} x={tcx(L12, i)} y={yv(90) - 26} text="−2" color={i >= 5 ? MID : GRY} size={46} o={gr(s(2, 0.45))} />
        ))}
        <Lbl x={tcx(L12, 0)} y={(yv(90) + yv(52)) / 2} text="−38" color="#fff" size={54} o={hang * (1 - fin)} />
        <Lbl x={tcx(L12, 0)} y={(yv(52) + BASE) / 2 + 20} text="52" color="#fff" size={72} o={fin} />
        {Array.from({ length: 12 }, (_, i) => (
          <Lbl key={i} x={tcx(L12, i)} y={BASE + 40} text={ordOf(i)} color={MUTED} size={36} weight={800} o={1} />
        ))}
      </Stage>
      <Chip x={1464} y={128} start={s(1, 0.55)} end={s(3, 0.0)} color={TOP} size={50} pad={22} cx>
        <Tex tex="5 \times 10 = 50" size={50} /> up
      </Chip>
      <Chip x={680} y={128} start={s(2, 0.65)} end={s(3, 0.0)} color={MID} size={50} pad={22} cx>
        <Tex tex="6 \times 2 = 12" size={50} /> down
      </Chip>
      <Chip x={960} y={128} start={s(3, 0.2)} end={s(4, 0.0)} color={INK} size={52} pad={26} cx>
        <Tex tex="50 - 12 = 38" size={52} />
      </Chip>
      <Chip x={960} y={128} start={s(4, 0.1)} color={OK} size={56} pad={28} cx solid>
        <Tex tex="90 - 38 = 52" size={56} color="#fff" />
      </Chip>
      <Note x={960} y={772} start={s(5, 0.35)} size={44} color={MUTED} w={1500}>
        scores close to the mean → small numbers, quick
      </Note>
      <Chime at={s(4, 0.92)} />
    </>
  );
};

// ---- traps ----
const Card: React.FC<{ from: number; to?: number; border?: string; children: React.ReactNode; y?: number; h?: number }> = ({ from, to, border = RED, children, y = 150, h = 610 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (to !== undefined ? fadeTo(f, to, 0, 10) : 1);
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>
      <div style={{ position: 'absolute', left: 120, top: y, width: 1680, height: h, background: C.card, borderRadius: 30, border: `6px solid ${border}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      {children}
    </div>
  );
};

const Head: React.FC<{ letter: string; val: string; sub: string; y?: number }> = ({ letter, val, sub, y = 172 }) => (
  <div style={{ position: 'absolute', left: 170, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
    <div style={{ width: 74, height: 74, borderRadius: '50%', background: RED, color: '#fff', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <div style={{ fontSize: 80, fontWeight: 900, color: RED }}>{val}</div>
    <svg width={56} height={56} viewBox="-30 -30 60 60">
      <XS x={0} y={0} s={20} />
    </svg>
    <div style={{ fontSize: 46, fontWeight: 800, color: INK, marginLeft: 10 }}>{sub}</div>
  </div>
);

/** The solution-1 list as a small row. */
const solRow = (over: Record<number, T>): (T | undefined)[] => {
  const a: (T | undefined)[] = [];
  for (let i = 0; i < 12; i++) a[i] = i === 0 ? { c: LOW } : i <= 4 ? { v: '88', c: GRY, at: -999 } : i <= 6 ? { v: '88', c: MID, at: -999 } : { v: '100', c: TOP, at: -999 };
  for (const k of Object.keys(over)) a[Number(k)] = over[Number(k)];
  return a;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const flip = Math.floor((f - s(0, 0.55)) / 26) % 2 === 0;
  const l1 = fadeTo(f, s(1, 0.0), 0, 10);
  const pts = [28, 40, 52, 64, 76];
  const nx = (i: number) => 360 + i * 300;
  // B: tile 7 jumps to 100, then 40 appears
  const bSpecs = solRow({ 0: f >= s(4, 0.12) ? { v: '40', c: RED, at: s(4, 0.12) } : { c: LOW }, 6: f >= s(3, 0.12) ? { v: '100', c: TOP, at: s(3, 0.12) } : { v: '88', c: MID, at: -999 } });
  // D: tile 8 drops to 88 (wrong middle pair 7th/8th); then 64 and the 6 | 6 split
  const dMid = f >= s(6, 0.62);
  const dSpecs = solRow({ 0: f >= s(6, 0.1) ? { v: '64', c: RED, at: s(6, 0.1) } : { c: LOW }, 5: { v: '88', c: dMid ? MID : GRY, at: -999 }, 6: { v: '88', c: dMid ? MID : GRY, at: -999 }, 7: { v: '88', c: GRY, at: -999 } });
  // E: only the 6th and 7th matter
  const eSpecs: (T | undefined)[] = Array.from({ length: 12 }, () => undefined);
  eSpecs[0] = { c: LOW };
  eSpecs[6] = { v: '100', c: TOP, at: s(7, 0.2) };
  eSpecs[5] = f >= s(7, 0.62) ? { v: '76', c: MID, at: s(7, 0.62) } : { c: MID };
  const mb = MINI.y;
  return (
    <>
      {/* L1: the five choices are twelve apart */}
      <Stage>
        <g opacity={l1}>
          <line x1={nx(0)} y1={340} x2={nx(4)} y2={340} stroke={EMPTY} strokeWidth={6} />
          {pts.map((v, i) => (
            <g key={v} opacity={ease(f, s(0, 0.12 + i * 0.05), 8)}>
              <circle cx={nx(i)} cy={340} r={20} fill={i === 2 ? OK : MUTED} />
              <Lbl x={nx(i)} y={410} text={String(v)} size={64} color={i === 2 ? OK : INK} />
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => (
            <g key={i} opacity={ease(f, s(0, 0.22 + i * 0.08), 8)}>
              <path d={`M ${nx(i) + 22} 318 Q ${nx(i) + 150} 236 ${nx(i + 1) - 22} 318`} fill="none" stroke={LOW} strokeWidth={7} strokeLinecap="round" />
              <Lbl x={nx(i) + 150} y={250} text="+12" size={50} color={LOW} />
            </g>
          ))}
          <g opacity={ease(f, s(0, 0.55), 12)}>
            <rect x={tx(L12, 0) + 300} y={520} width={130} height={140} rx={22} fill={flip ? TOP : GRY} />
            <text x={tx(L12, 0) + 365} y={592} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill="#fff">
              {flip ? '100' : '88'}
            </text>
            <path d={`M ${tx(L12, 0) + 460} 560 L ${tx(L12, 0) + 520} 560 M ${tx(L12, 0) + 500} 544 L ${tx(L12, 0) + 520} 560 L ${tx(L12, 0) + 500} 576`} stroke={MUTED} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </Stage>
      <Parts x={700} y={535} end={s(1, 0.0)} items={[{ start: s(0, 0.7), node: <Tex tex="100 - 88 = 12" size={64} /> }]} />
      <Note x={960} y={700} start={s(0, 0.82)} end={s(1, 0.0)} size={52} color={LOW} w={1200}>
        lowest moves by 12
      </Note>

      {/* A: 28 */}
      <Card from={s(1, 0.0)} to={s(3, 0.0)}>
        <Head letter="A" val="28" sub="if you used the median for the total" />
        <Parts x={190} y={340} items={[{ start: s(1, 0.55), node: <Tex tex="12 \times 88 = 1056" size={76} /> }]} />
        <Parts x={190} y={450} items={[{ start: s(2, 0.12), node: <Tex tex="1056 - 1028 = 28" size={76} color={RED} /> }]} />
        <Note x={190} y={570} start={s(2, 0.55)} size={52} color={INK} w={1500} align="left">
          but the TOTAL comes from the mean
        </Note>
      </Card>

      {/* B: 40 */}
      <Card from={s(3, 0.0)} to={s(5, 0.0)}>
        <Head letter="B" val="40" sub="if the 7th score jumped to 100 too" />
        <Stage>
          <Tiles lay={MINI} n={12} specs={bSpecs} ord={false} />
          <Brk x1={tx(MINI, 5)} x2={tx(MINI, 6) + MINI.w} y={MINI.y - 18} color={MID} o={ease(f, s(4, 0.5), 10)} />
          <Lbl x={tcx(MINI, 6)} y={mb + MINI.h + 30} text="7th" color={MUTED} size={38} weight={800} o={ease(f, s(3, 0.05), 8)} />
        </Stage>
        <Parts x={190} y={480} items={[{ start: s(3, 0.5), node: <Tex tex="6 \times 100 + 5 \times 88 = 1040" size={58} /> }]} />
        <Parts x={190} y={548} items={[{ start: s(4, 0.1), node: <Tex tex="1080 - 1040 = 40" size={58} color={RED} /> }]} />
        <Parts
          x={190}
          y={614}
          items={[
            { start: s(4, 0.45), node: <Tex tex="(88 + 100) \div 2 = 94" size={58} color={MID} /> },
            { start: s(4, 0.8), node: <Tex tex="\neq 88" size={58} color={RED} /> },
          ]}
        />
      </Card>

      {/* D: 64 */}
      <Card from={s(5, 0.0)} to={s(7, 0.0)}>
        <Head letter="D" val="64" sub="if the 7th and 8th were the middle pair" />
        <Stage>
          <Tiles lay={MINI} n={12} specs={dSpecs} ord={false} />
          <Brk x1={tx(MINI, 6)} x2={tx(MINI, 7) + MINI.w} y={MINI.y - 18} color={RED} o={ease(f, s(5, 0.1), 10) * fadeTo(f, s(6, 0.3), 0, 10)} />
          <rect x={tx(MINI, 5) - 8} y={MINI.y - 10} width={2 * MINI.w + MINI.g + 16} height={MINI.h + 20} rx={22} fill="none" stroke={OK} strokeWidth={7} opacity={ease(f, s(6, 0.62), 10)} />
          <line x1={tx(MINI, 6) - MINI.g / 2} y1={MINI.y - 26} x2={tx(MINI, 6) - MINI.g / 2} y2={MINI.y + MINI.h + 26} stroke={INK} strokeWidth={5} strokeDasharray="8 8" opacity={ease(f, s(6, 0.35), 10)} />
          <Lbl x={tcx(MINI, 6)} y={mb + MINI.h + 30} text="7th" color={MUTED} size={38} weight={800} o={ease(f, s(5, 0.05), 8) * fadeTo(f, s(6, 0.3), 0, 8)} />
          <Lbl x={tcx(MINI, 7)} y={mb + MINI.h + 30} text="8th" color={MUTED} size={38} weight={800} o={ease(f, s(5, 0.05), 8) * fadeTo(f, s(6, 0.3), 0, 8)} />
          <Brk x1={tx(MINI, 0)} x2={tx(MINI, 5) + MINI.w} y={mb + MINI.h + 22} dir={-1} color={MUTED} o={ease(f, s(6, 0.4), 10)} />
          <Brk x1={tx(MINI, 6)} x2={tx(MINI, 11) + MINI.w} y={mb + MINI.h + 22} dir={-1} color={MUTED} o={ease(f, s(6, 0.45), 10)} />
          <Lbl x={(tx(MINI, 0) + tx(MINI, 5) + MINI.w) / 2} y={mb + MINI.h + 62} text="6" color={MUTED} size={44} o={ease(f, s(6, 0.4), 10)} />
          <Lbl x={(tx(MINI, 6) + tx(MINI, 11) + MINI.w) / 2} y={mb + MINI.h + 62} text="6" color={MUTED} size={44} o={ease(f, s(6, 0.45), 10)} />
          <Lbl x={(tx(MINI, 5) + tx(MINI, 6) + MINI.w) / 2} y={mb - 38} text="6th and 7th" color={OK} size={44} o={ease(f, s(6, 0.62), 10)} />
        </Stage>
        <Parts x={190} y={545} items={[{ start: s(5, 0.5), node: <Tex tex="4 \times 100 + 7 \times 88 = 1016" size={58} /> }]} />
        <Parts x={190} y={617} items={[{ start: s(6, 0.1), node: <Tex tex="1080 - 1016 = 64" size={58} color={RED} /> }]} />
      </Card>

      {/* E: 76 */}
      <Card from={s(7, 0.0)} to={s(9, 0.0)}>
        <Head letter="E" val="76" sub="if the 7th score were 100" />
        <Stage>
          <Tiles lay={MINI} n={12} specs={eSpecs} ord={false} />
          <Lbl x={tcx(MINI, 5)} y={mb + MINI.h + 30} text="6th" color={MUTED} size={38} weight={800} />
          <Lbl x={tcx(MINI, 6)} y={mb + MINI.h + 30} text="7th" color={MUTED} size={38} weight={800} />
          <ArrV x={tcx(MINI, 5)} y={mb + MINI.h + 66} len={40} up color={MID} o={ease(f, s(8, 0.1), 10)} />
          <ArrV x={tcx(MINI, 0)} y={mb + MINI.h + 66} len={40} up color={LOW} o={ease(f, s(8, 0.45), 10)} />
        </Stage>
        <Note x={tcx(MINI, 5)} y={mb + MINI.h + 112} start={s(8, 0.1)} size={44} color={MID} w={500}>
          a middle score
        </Note>
        <Note x={tcx(MINI, 0)} y={mb + MINI.h + 112} start={s(8, 0.45)} size={44} color={LOW} w={500}>
          the lowest one
        </Note>
        <Parts x={190} y={620} items={[{ start: s(7, 0.35), node: <Tex tex="176 - 100 = 76" size={72} /> }]} />
      </Card>

      {/* habit */}
      <Card from={s(9, 0.1)} border={TOP} y={250} h={360}>
        <Note x={960} y={312} start={s(9, 0.25)} size={66} color={INK} w={1500}>
          Make one score small,
        </Note>
        <Note x={960} y={410} start={s(9, 0.5)} size={66} color={TOP} w={1500}>
          make the others as big as the rules allow.
        </Note>
      </Card>
    </>
  );
};

// ---- variant ----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: 160, width: 1320, background: C.card, borderRadius: 30, padding: '24px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.05)) }}>
        <div style={{ fontSize: 72, fontWeight: 900, color: TOP, marginBottom: 6 }}>Your turn!</div>
        <div style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.4 }}>
          <span style={{ opacity: ease(f, s(0, 0.25), 10) }}>
            <b>9 students</b> take a test.
          </span>
          <br />
          <span style={{ opacity: ease(f, s(0, 0.55), 10) }}>
            Scores are <b>whole numbers from 0 to 100</b>.
          </span>
        </div>
      </div>
      <Stage>
        <Tiles lay={{ ...L9, y: 650 }} n={9} specs={[]} ord={false} o={ease(f, s(0, 0.4), 12)} />
      </Stage>
      <Chip x={620} y={500} start={s(1, 0.15)} color={INK} size={56} pad={30} cx>
        mean = 90
      </Chip>
      <Chip x={1100} y={500} start={s(1, 0.28)} color={MID} size={56} pad={30} cx>
        median = 86
      </Chip>
      <Chip x={1500} y={500} start={s(1, 0.6)} color={LOW} size={56} pad={30} cx>
        lowest = ?
      </Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 100, top: 190, width: 1020, background: C.card, borderRadius: 30, padding: '24px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      <b style={{ color: TOP }}>Your turn!</b> <b>9 students</b>, whole-number scores from 0 to 100. The mean is 90 and the median is 86. What is the lowest possible score?
    </div>
    <Countdown scene={scene} seconds={5} x={1500} y={480} tick={TICK} />
  </>
);

const V9 = { ...L9, y: 330 };
const vBase = 700;
const vsc = 4;
const vy = (v: number) => vBase - vsc * v;

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const reveal = s(3, 0.72);
  const specs: (T | undefined)[] = Array.from({ length: 9 }, () => undefined);
  specs[0] = f >= reveal ? { v: '66', c: OK, at: reveal } : { c: LOW };
  specs[4] = { v: '86', c: MID, at: s(0, 0.7) };
  const a2 = [0.4, 0.5, 0.6, 0.7].map((t) => s(1, t));
  for (let i = 5; i < 9; i++) specs[i] = { v: '100', c: TOP, at: a2[i - 5] };
  const a3 = [0.15, 0.27, 0.39].map((t) => s(2, t));
  for (let i = 1; i <= 3; i++) specs[i] = { v: '86', c: GRY, at: a3[i - 1] };
  const tiles = fadeTo(f, s(4, 0.0), 0, 10);
  const bars = ease(f, s(4, 0.0), 12);
  const hang = ease(f, s(5, 0.55), 14);
  return (
    <>
      <Stage>
        <Tiles lay={V9} n={9} specs={specs} o={tiles} />
        <Brk x1={tx(V9, 4)} x2={tx(V9, 4) + V9.w} y={V9.y - 22} color={MID} o={ease(f, s(0, 0.5), 10) * fadeTo(f, s(1, 0.0), 0, 10) * tiles} />
        <Brk x1={tx(V9, 1)} x2={tx(V9, 4) + V9.w} y={V9.y - 22} color={GRY} o={ease(f, s(2, 0.5), 10) * tiles} />
        {/* bars + dashed 90 line */}
        <g opacity={bars}>
          <line x1={90} y1={vBase} x2={1830} y2={vBase} stroke={EMPTY} strokeWidth={5} />
          <line x1={96} y1={vy(90)} x2={1830} y2={vy(90)} stroke={INK} strokeWidth={6} strokeDasharray="18 12" opacity={0.85} />
          <Lbl x={92} y={vy(90) - 2} text="90" size={42} anchor="end" />
          {Array.from({ length: 4 }, (_, k) => k + 5).map((i) => (
            <g key={i}>
              <rect x={tx(V9, i)} y={vy(100)} width={V9.w} height={vsc * 100} rx={8} fill={TOP} opacity={0.92} />
              <Lbl x={tcx(V9, i)} y={vy(100) - 30} text="+10" color={TOP} size={50} o={ease(f, s(4, 0.35), 10)} />
            </g>
          ))}
          {Array.from({ length: 4 }, (_, k) => k + 1).map((i) => (
            <g key={i}>
              <rect x={tx(V9, i)} y={vy(86)} width={V9.w} height={vsc * 86} rx={8} fill={i === 4 ? MID : GRY} opacity={0.92} />
              <Lbl x={tcx(V9, i)} y={vy(90) - 26} text="−4" color={i === 4 ? MID : GRY} size={46} o={ease(f, s(4, 0.8), 10)} />
            </g>
          ))}
          <rect x={tx(V9, 0)} y={vy(90)} width={V9.w} height={(vy(66) - vy(90)) * hang} rx={8} fill={OK} opacity={0.95} />
          {hang > 0 && <rect x={tx(V9, 0)} y={vy(66)} width={V9.w} height={(vBase - vy(66)) * hang} rx={8} fill={OK} />}
          <Lbl x={tcx(V9, 0)} y={(vy(66) + vBase) / 2} text="66" color="#fff" size={72} o={hang} />
          {Array.from({ length: 9 }, (_, i) => (
            <Lbl key={i} x={tcx(V9, i)} y={vBase + 40} text={ordOf(i)} color={MUTED} size={36} weight={800} />
          ))}
        </g>
      </Stage>
      <Note x={tcx(V9, 4)} y={V9.y - 84} start={s(0, 0.5)} end={s(1, 0.0)} size={46} color={MID} w={500}>
        5th = 86
      </Note>
            <Parts x={220} y={580} end={s(3, 0.0)} items={[{ start: s(0, 0.12), node: <Tex tex="9 \times 90 = 810" size={64} /> }]} />
      <Parts x={220} y={660} end={s(3, 0.0)} items={[{ start: s(1, 0.7), node: <Tex tex="4 \times 100 = 400" size={64} color={TOP} /> }]} />
      <Parts x={220} y={740} end={s(3, 0.0)} items={[{ start: s(2, 0.75), node: <Tex tex="4 \times 86 = 344" size={64} color={GRY} /> }]} />
      <Parts
        x={960}
        center
        y={620}
        end={s(4, 0.0)}
        items={[
          { start: s(3, 0.12), node: <Tex tex="810 - 400 - 344" size={84} /> },
          { start: s(3, 0.68), node: <Tex tex="= 66" size={84} color={OK} /> },
        ]}
      />
      <Confetti x={tcx(V9, 0)} y={420} start={s(3, 0.72)} seed={66} />
      <Chime at={s(3, 0.93)} />
      <Chip x={1464} y={128} start={s(4, 0.3)} end={s(5, 0.0)} color={TOP} size={50} pad={22} cx>
        <Tex tex="4 \times 10 = 40" size={50} /> up
      </Chip>
      <Chip x={700} y={128} start={s(4, 0.7)} end={s(5, 0.0)} color={MID} size={50} pad={22} cx>
        <Tex tex="4 \times 4 = 16" size={50} /> down
      </Chip>
      <Chip x={960} y={128} start={s(5, 0.1)} end={s(5, 0.5)} color={INK} size={56} pad={26} cx>
        <Tex tex="40 - 16 = 24" size={56} />
      </Chip>
      <Chip x={960} y={128} start={s(5, 0.5)} color={OK} size={56} pad={28} cx solid>
        <Tex tex="90 - 24 = 66" size={56} color="#fff" />
      </Chip>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, background: C.card, borderRadius: 28, padding: '20px 50px', borderLeft: `14px solid ${LOW}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 48, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.15)) }}>
        Make one score small → push the others as high as allowed.
      </div>
      <Stage>
        <Tiles lay={{ ...L12, y: 410 }} n={12} specs={[{ c: LOW }]} ord={false} o={ease(f, at(scene, 0, 0.35), 12)} />
        {Array.from({ length: 11 }, (_, k) => k + 1).map((i) => (
          <ArrV key={i} x={tcx(L12, i)} y={342} len={44} up color={TOP} o={ease(f, at(scene, 0, 0.55), 10)} />
        ))}
        <ArrV x={tcx(L12, 0)} y={342} len={44} up={false} color={LOW} o={ease(f, at(scene, 0, 0.55), 10)} />
      </Stage>
      <Chip x={960} y={585} start={at(scene, 1, 0.18)} color={INK} size={46} pad={26} cx>
        mean → the total
      </Chip>
      <Chip x={960} y={672} start={at(scene, 1, 0.45)} color={MID} size={46} pad={26} cx>
        median → caps below the middle
      </Chip>
      <Chip x={960} y={759} start={at(scene, 1, 0.78)} color={TOP} size={46} pad={26} cx>
        100 → caps the rest
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Go ace that next test!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-middle': Sol1Middle,
  'sol1-low': Sol1Low,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the twelve-score row with the lowest as a big orange "?". No answer, no choices.
export const Thumb: React.FC = () => {
  const w = 46;
  const g = 6;
  const bigW = 92;
  const xs = (i: number) => (i === 0 ? 10 : 10 + bigW + g + (i - 1) * (w + g));
  const ww = (i: number) => (i === 0 ? bigW : w);
  const y = 250;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How low', 'can it', <span key="g" style={{ color: LOW }}>go?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        {Array.from({ length: 12 }, (_, i) => {
          const h = i === 0 ? 210 : 130;
          const yy = i === 0 ? y - 40 : y;
          const c = i === 0 ? LOW : i === 5 || i === 6 ? MID : EMPTY;
          return (
            <g key={i}>
              <rect x={xs(i)} y={yy} width={ww(i)} height={h} rx={14} fill={i === 0 ? LOW : C.card} stroke={c} strokeWidth={6} />
              <text x={xs(i) + ww(i) / 2} y={yy + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={i === 0 ? 90 : 40} fill={i === 0 ? '#fff' : MUTED}>
                ?
              </text>
            </g>
          );
        })}
        <Brk x1={xs(5)} x2={xs(6) + w} y={y - 18} color={MID} w={9} />
        <text x={(xs(5) + xs(6) + w) / 2} y={y - 62} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={MID}>
          median 88
        </text>
        <ArrV x={xs(0) + bigW / 2} y={y + 190} len={110} up={false} color={LOW} w={16} />
        <rect x={190} y={470} width={320} height={86} rx={43} fill={C.card} stroke={INK} strokeWidth={6} />
        <text x={350} y={514} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={INK}>
          mean 90
        </text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void Brk;
