import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check } from '../../lib/ui';

export const SLUG = '2026-12-25-square-blocks-divide-root';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // value k
const VIO = C.violet; // value k + 1
const AMB = C.amber; // value k + 2
const RED = C.red; // traps only
const GREY = '#9aa5b1';
const BLUE = '#3c83f6'; // inner floor / box size
const MAG = '#d6336c'; // outer floor / full boxes
const TEAL = '#0891b2'; // range n = 1 to 100

// ---------- small pieces ----------
type FBP = { x: number; y: number; start: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode };
const FB: React.FC<FBP> = ({ x, y, start, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      {children}
    </div>
  );
};
const T: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, tex, start, end, size = 60, color, w, align }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align={align}>
    <Tex tex={tex} size={size} color={color} />
  </FB>
);
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, w, align, children }) => (
  <FB x={x} y={y} start={start} end={end} w={w} align={align}>
    <span style={{ fontSize: size, fontWeight: 800, color }}>{children}</span>
  </FB>
);
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, solid, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <div style={{ transform: `scale(${pop(f, start)})`, transformOrigin: 'left center', background: solid ? color : '#fff', border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)' }}>{children}</div>
    </div>
  );
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** SVG group that fades in at `start` (and out at `end`). */
const G: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  if (o <= 0.001) return null;
  return <g opacity={o}>{children}</g>;
};
const col = (on: boolean, color: string, s: string) => (on ? `\\textcolor{${color}}{${s}}` : s);

const Cookie: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 20, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="#e3a95c" stroke="#b9772e" strokeWidth={Math.max(2, r * 0.15)} />
    <circle cx={x - r * 0.32} cy={y - r * 0.25} r={r * 0.14} fill="#7a4a1c" />
    <circle cx={x + r * 0.36} cy={y + r * 0.05} r={r * 0.14} fill="#7a4a1c" />
    <circle cx={x - r * 0.05} cy={y + r * 0.42} r={r * 0.14} fill="#7a4a1c" />
  </g>
);
const PITCH = 52;
const boxW = (k: number) => k * PITCH + 16;
/** A box holding exactly k cookies (left x, top y). */
const BoxOf: React.FC<{ x: number; y: number; k: number; o?: number; color?: string; r?: number }> = ({ x, y, k, o = 1, color = '#6b7a99', r = 20 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={boxW(k)} height={68} rx={14} fill="#eef3fb" stroke={color} strokeWidth={5} />
    {Array.from({ length: k }, (_, i) => (
      <Cookie key={i} x={x + 8 + PITCH / 2 + i * PITCH} y={y + 34} r={r} />
    ))}
  </g>
);
const Dash: React.FC<{ x: number; y1: number; y2: number; o?: number; color?: string }> = ({ x, y1, y2, o = 1, color = '#475569' }) => (
  <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth={6} strokeDasharray="14 10" opacity={o} />
);
const Tile: React.FC<{ x: number; y: number; w?: number; h?: number; label: React.ReactNode; fill?: string; stroke?: string; o?: number; size?: number; color?: string }> = ({ x, y, w = 80, h = 80, label, fill = '#fff', stroke = '#cbd5e1', o = 1, size = 38, color = C.ink }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={w} height={h} rx={14} fill={fill} stroke={stroke} strokeWidth={4} />
    <text x={x + w / 2} y={y + h / 2 + 2} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color}>
      {label}
    </text>
  </g>
);
const NT: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode; anchor?: 'start' | 'middle' }> = ({ x, y, start, end, size = 44, color = C.ink, children, anchor = 'middle' }) => (
  <G start={start} end={end}>
    <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontSize={size} fontWeight={900} fill={color}>
      {children}
    </text>
  </G>
);

const CHOICES = [678, 684, 688, 690, 698];
const sumTex = (a = false, b = false, c = false, top = '100', topHi = false) =>
  `\\sum_{${col(c, TEAL, 'n=1')}}^{${col(c || topHi, c ? TEAL : VIO, top)}} ${col(b, MAG, `\\left\\lfloor \\dfrac{n}{${col(a, BLUE, '\\left\\lfloor \\sqrt{n} \\right\\rfloor')}} \\right\\rfloor`)}`;

/** The question card: the sum, the floor definition and (optionally) the five choices. */
const QCard: React.FC<{ x: number; y: number; w: number; size: number; flags?: [boolean, boolean, boolean]; top?: string; topHi?: boolean; defAt?: number; choices?: boolean }> = ({ x, y, w, size, flags = [false, false, false], top, topHi, defAt = -9999, choices = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, -30) }}>
      <div style={{ textAlign: 'center' }}>
        <Tex tex={sumTex(flags[0], flags[1], flags[2], top, topHi)} size={size} />
      </div>
      <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, textAlign: 'center', marginTop: 14, opacity: ease(f, defAt, 12) }}>
        Here ⌊t⌋ is the greatest integer less than or equal to t.
      </div>
      {choices && (
        <div style={{ display: 'flex', gap: 22, justifyContent: 'center', flexWrap: 'wrap', marginTop: 26 }}>
          {CHOICES.map((c, i) => (
            <div key={i} style={{ background: '#f1f4fa', borderRadius: 18, padding: '8px 26px', fontSize: 48, fontWeight: 800 }}>
              <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
              {c}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <rect x={150} y={230} width={300} height={300} rx={26} fill="#fff" stroke="#cbd5e1" strokeWidth={5} />
        <Cookie x={300} y={380} r={34} />
        <rect x={1000} y={170} width={340} height={340} rx={26} fill="#fff" stroke="#cbd5e1" strokeWidth={5} />
        {Array.from({ length: 100 }, (_, i) => (
          <Cookie key={i} x={1000 + 30 + (i % 10) * 31 + 0.5} y={170 + 30 + Math.floor(i / 10) * 31} r={12} o={ease(f, 4 + i * 0.25, 8)} />
        ))}
        <circle cx={620} cy={400} r={9} fill={GREY} />
        <circle cx={680} cy={400} r={9} fill={GREY} />
        <circle cx={740} cy={400} r={9} fill={GREY} />
        <G start={s(1, 0.05)}>
          <rect x={560} y={630} width={300} height={90} rx={16} fill="#eef3fb" stroke="#6b7a99" strokeWidth={5} />
        </G>
      </Stage>
      <Txt x={150} y={160} start={2} size={56}>Day 1</Txt>
      <Txt x={1000} y={100} start={2} size={56}>Day 100</Txt>
      <T x={1400} y={170} tex="\left\lfloor \dfrac{n}{\left\lfloor \sqrt{n} \right\rfloor} \right\rfloor" size={70} start={10} />
      <Txt x={920} y={650} start={s(1, 0.1)} size={64} color={MAG}>full boxes = ?</Txt>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const w = (a: number, b: number) => f >= a && f < b;
  const flags: [boolean, boolean, boolean] = [w(s(0, 0.3), s(0, 0.55)), w(s(0, 0.6), s(0, 0.9)), w(s(1, 0.1), s(1, 0.95))];
  return <QCard x={100} y={150} w={1720} size={110} flags={flags} defAt={s(2, 0.05)} />;
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const e = s(4, 0);
  const move = ease(f, s(3, 0.12), 40);
  // 11 loose cookies slide into three boxes of three, two stay loose
  const from = (i: number): [number, number] => [1040 + (i % 4) * 56, 250 + Math.floor(i / 4) * 56];
  const to = (i: number): [number, number] => (i < 9 ? [1060 + 8 + 26 + (i % 3) * PITCH, 190 + Math.floor(i / 3) * 110 + 34] : [1420 + (i - 9) * 56, 230]);
  return (
    <>
      <Stage>
        <G start={s(3, 0.05)} end={e}>
          {[0, 1, 2].map((b) => (
            <rect key={b} x={1060} y={190 + b * 110} width={boxW(3)} height={68} rx={14} fill="#eef3fb" stroke="#6b7a99" strokeWidth={5} opacity={move} />
          ))}
        </G>
        <G start={s(3, 0.05)} end={e}>
          {Array.from({ length: 11 }, (_, i) => {
            const a = from(i);
            const b = to(i);
            return <Cookie key={i} x={a[0] + (b[0] - a[0]) * move} y={a[1] + (b[1] - a[1]) * move} r={20} />;
          })}
        </G>
      </Stage>
      <Chip x={100} y={150} start={s(0, 0.45)} end={e} color={C.ink} size={50}>Day n: n cookies</Chip>
      <T x={100} y={270} tex="\text{box size }\left\lfloor \sqrt{n} \right\rfloor" size={58} color={BLUE} start={s(1, 0.3)} end={e} />
      <T x={100} y={370} tex="\left\lfloor \dfrac{n}{\left\lfloor \sqrt{n} \right\rfloor} \right\rfloor=\text{full boxes}" size={58} color={MAG} start={s(1, 0.65)} end={e} />
      <T x={100} y={580} tex="\sqrt{11}\approx 3.32" size={58} start={s(2, 0.25)} end={e} />
      <T x={100} y={660} tex="3^2=9\le 11<16=4^2" size={58} start={s(2, 0.55)} end={e} />
      <Chip x={100} y={750} start={s(2, 0.8)} end={e} color={BLUE} size={48}>box size 3</Chip>
      <Txt x={1400} y={275} start={s(3, 0.5)} end={e} size={40} color={GREY}>left over</Txt>
      <T x={1060} y={520} tex="\left\lfloor \dfrac{11}{3} \right\rfloor=3" size={64} start={s(3, 0.8)} end={e} color={MAG} />
      <FB x={960} y={400} w={0} start={s(4, 0.1)}>
        <div style={{ position: 'absolute', left: -860, top: 0, background: '#fff', border: `6px solid ${MAG}`, borderRadius: 40, padding: '16px 44px', fontSize: 64, fontWeight: 900, color: MAG, whiteSpace: 'nowrap', boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          full boxes: day 1 + day 2 + … + day 100
        </div>
      </FB>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1180} size={78} defAt={-5} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: cut at the squares ----------
const tx = (i: number) => 300 + (i - 1) * 100;
const Cut: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const rev = (i: number): number => {
    if (i <= 3) return s(1, 0.3 + 0.12 * (i - 1));
    if (i === 4) return s(1, 0.78);
    if (i <= 8) return s(2, 0.12 + 0.1 * (i - 5));
    if (i === 9) return s(2, 0.82);
    if (i <= 15) return s(3, 0.04 + 0.05 * (i - 10));
    return s(3, 0.34);
  };
  const size = (i: number) => Math.floor(Math.sqrt(i));
  const sq = [1, 4, 9, 16];
  const cutAt = s(3, 0.5);
  return (
    <>
      <Stage>
        {Array.from({ length: 16 }, (_, j) => {
          const i = j + 1;
          const isSq = sq.includes(i);
          return <Tile key={i} x={tx(i) - 40} y={260} label={i} fill={isSq && scene.frames > 0 ? '#fff' : '#fff'} stroke="#cbd5e1" />;
        })}
        {sq.slice(1).map((v) => (
          <Dash key={v} x={tx(v) - 50} y1={220} y2={500} o={ease(useCurrentFrame(), cutAt + (v - 4) * 2, 10)} />
        ))}
        {Array.from({ length: 16 }, (_, j) => {
          const i = j + 1;
          return <NT key={i} x={tx(i)} y={430} start={rev(i)} size={54} color={BLUE}>{size(i)}</NT>;
        })}
        {sq.map((v, j) => (
          <NT key={v} x={tx(v)} y={560} start={s(3, 0.62 + 0.08 * j)} size={44} color={C.ink}>{`${j + 1}²`}</NT>
        ))}
      </Stage>
      <Txt x={20} y={282} start={0} size={36} color={C.muted}>day</Txt>
      <Txt x={20} y={408} start={0} size={36} color={C.muted}>box size</Txt>
      <T x={tx(4) - 130} y={470} tex="\sqrt{4}=2" size={52} start={s(1, 0.8)} end={s(2, 0)} />
      <T x={tx(9) - 130} y={470} tex="\sqrt{9}=3" size={52} start={s(2, 0.84)} end={s(3, 0)} />
    </>
  );
};

// ---------- solution 1: inside one block ----------
const DAYS = [9, 10, 11, 12, 13, 14, 15];
const colX = (j: number) => 240 + j * 200;
const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const when = [s(0, 0.25), s(1, 0.12), s(1, 0.55), s(2, 0.2), s(2, 0.5), s(2, 0.78), s(3, 0.08)];
  const cnt = (d: number) => Math.floor(d / 3);
  const colorOf = (d: number) => (cnt(d) === 3 ? GRN : cnt(d) === 4 ? VIO : AMB);
  const hi = f >= s(4, 0.05);
  return (
    <>
      <Stage>
        {DAYS.map((d, j) => {
          const nb = cnt(d);
          const left = d % 3;
          const x = colX(j) - boxW(3) / 2;
          const w0 = when[j];
          return (
            <G key={d} start={w0}>
              {Array.from({ length: nb }, (_, b) => (
                <BoxOf key={b} x={x} y={250 + b * 76} k={3} color={hi ? colorOf(d) : '#6b7a99'} />
              ))}
              {Array.from({ length: left }, (_, i) => (
                <Cookie key={i} x={colX(j) + (i - (left - 1) / 2) * PITCH} y={250 + nb * 76 + 30} r={20} />
              ))}
              {left > 0 && (
                <text x={colX(j)} y={250 + nb * 76 + 78} textAnchor="middle" fontSize={32} fontWeight={800} fill={GREY}>
                  left over
                </text>
              )}
            </G>
          );
        })}
        <G start={s(3, 0.55)}>
          <Dash x={1540} y1={200} y2={640} />
        </G>
        {d12Ring(f, s(2, 0.2))}
      </Stage>
      {DAYS.map((d, j) => (
        <FB key={d} x={colX(j) - 100} y={170} w={200} align="center" start={when[j]}>
          <span style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>day {d}</span>
        </FB>
      ))}
      {DAYS.map((d, j) => (
        <FB key={d} x={colX(j) - 100} y={680} w={200} align="center" start={when[j] + 8}>
          <span style={{ fontSize: 68, fontWeight: 900, color: hi ? colorOf(d) : C.ink }}>{cnt(d)}</span>
        </FB>
      ))}
      <Txt x={1560} y={250} start={s(3, 0.6)} size={44} color={GREY} w={300}>{'16 = 4²'}</Txt>
      <Txt x={1560} y={310} start={s(3, 0.6)} size={36} color={GREY} w={300}>new size</Txt>
      <T x={240} y={775} tex="\textcolor{#0cc281}{3\times 3=9}\;+\;\textcolor{#7b61ff}{3\times 4=12}\;+\;\textcolor{#f59f0a}{5}\;=\;26" size={58} start={s(4, 0.15)} />
    </>
  );
};
const d12Ring = (f: number, start: number) => {
  const p = (f - (start + 4)) / 30;
  if (p < 0 || p > 1) return null;
  return <rect x={colX(3) - boxW(3) / 2 - 8} y={250 + 3 * 76 - 8} width={boxW(3) + 16} height={84} rx={18} fill="none" stroke={VIO} strokeWidth={7} opacity={Math.sin(p * Math.PI)} />;
};

// ---------- solution 1: the pattern ----------
const Pattern: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={100} y={140} start={s(0, 0.55)} color={BLUE} size={50}>box size k</Chip>
      <T x={100} y={235} tex="k^2\ \text{cookies}\div k = k\ \text{full boxes}" size={56} start={s(1, 0.4)} />
      <Stage>
        <G start={s(2, 0.3)}>
          <rect x={200} y={360} width={500} height={90} rx={14} fill="rgba(12,194,129,0.18)" stroke={GRN} strokeWidth={6} />
        </G>
        <G start={s(2, 0.65)}>
          <rect x={700} y={360} width={500} height={90} rx={14} fill="rgba(123,97,255,0.16)" stroke={VIO} strokeWidth={6} />
        </G>
        <G start={s(3, 0.35)}>
          <rect x={1200} y={360} width={140} height={90} rx={14} fill="rgba(245,159,10,0.2)" stroke={AMB} strokeWidth={6} />
        </G>
        <G start={s(4, 0.4)}>
          <Dash x={1370} y1={330} y2={480} />
          <rect x={1400} y={360} width={300} height={90} rx={14} fill="#eef3fb" stroke="#cbd5e1" strokeWidth={5} strokeDasharray="10 8" />
        </G>
      </Stage>
      <Txt x={200} y={470} start={s(2, 0.3)} size={46} color={GRN} w={500} align="center">{'k days → k'}</Txt>
      <Txt x={700} y={470} start={s(2, 0.65)} size={46} color={VIO} w={500} align="center">{'k days → k + 1'}</Txt>
      <T x={200} y={540} tex="+k\ \text{cookies}=+1\ \text{box}" size={52} start={s(2, 0.78)} color={C.ink} />
      <T x={1000} y={550} tex="\dfrac{k^2+2k}{k}=k+2" size={54} start={s(3, 0.55)} color={AMB} />
      <Txt x={1140} y={475} start={s(3, 0.35)} size={38} color={AMB} w={330} align="center">{'k² + 2k → k + 2'}</Txt>
      <T x={150} y={640} tex="k^2+2k+1=(k+1)^2" size={58} start={s(4, 0.2)} />
      <Txt x={1450} y={470} start={s(4, 0.5)} size={42} color={GREY} w={300} align="center">new block</Txt>
      <T x={150} y={750} tex="k=3:\ \ 9,\ \ 9+6=15,\ \ 16" size={46} start={s(3, 0.6)} color={C.muted} />
    </>
  );
};

// ---------- solution 1: add the blocks ----------
const kx = (k: number) => 440 + (k - 1) * 150;
const ROWY = [165, 255, 345, 435, 530];
const Total: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const colAt = (k: number): [number, number] => {
    if (k === 1) return [s(0, 0.3), s(0, 0.8)];
    if (k === 2) return [s(1, 0.1), s(1, 0.75)];
    if (k === 3) return [s(2, 0.03), s(2, 0.3)];
    if (k === 4) return [s(2, 0.55), s(2, 0.9)];
    const j = k - 5;
    return [s(3, 0.18 + j * 0.16), s(3, 0.18 + j * 0.16)];
  };
  const tot = (k: number) => k * k + k * (k + 1) + k + 2;
  return (
    <>
      <Txt x={60} y={ROWY[0] + 8} start={0} size={44} color={C.muted}>box size k</Txt>
      <Txt x={60} y={ROWY[1] + 8} start={4} size={44} color={GRN}>k × k</Txt>
      <Txt x={60} y={ROWY[2] + 8} start={4} size={44} color={VIO}>k × (k + 1)</Txt>
      <Txt x={60} y={ROWY[3] + 8} start={4} size={44} color={AMB}>k + 2</Txt>
      <Txt x={60} y={ROWY[4] + 4} start={4} size={44} color={C.ink}>block total</Txt>
      {Array.from({ length: 9 }, (_, j) => {
        const k = j + 1;
        const [a, b] = colAt(k);
        return (
          <div key={k}>
            <FB x={kx(k) - 70} y={ROWY[0]} w={140} align="center" start={a}>
              <span style={{ fontSize: 56, fontWeight: 900, color: BLUE }}>{k}</span>
            </FB>
            <FB x={kx(k) - 70} y={ROWY[1]} w={140} align="center" start={a + 4}>
              <span style={{ fontSize: 54, fontWeight: 900, color: GRN }}>{k * k}</span>
            </FB>
            <FB x={kx(k) - 70} y={ROWY[2]} w={140} align="center" start={a + 8}>
              <span style={{ fontSize: 54, fontWeight: 900, color: VIO }}>{k * (k + 1)}</span>
            </FB>
            <FB x={kx(k) - 70} y={ROWY[3]} w={140} align="center" start={a + 12}>
              <span style={{ fontSize: 54, fontWeight: 900, color: AMB }}>{k + 2}</span>
            </FB>
            <FB x={kx(k) - 70} y={ROWY[4]} w={140} align="center" start={b + (k <= 4 ? 0 : 4)}>
              <span style={{ fontSize: 54, fontWeight: 900, color: C.ink, background: '#fff', border: '4px solid #cbd5e1', borderRadius: 16, padding: '0 8px' }}>{tot(k)}</span>
            </FB>
          </div>
        );
      })}
      <T x={440} y={640} tex="2+2+3+3+4" size={56} start={s(1, 0.4)} end={s(2, 0)} />
      <Stage>
        <G start={s(4, 0.25)}>
          <line x1={380} y1={625} x2={1720} y2={625} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        </G>
      </Stage>
      <T x={440} y={640} tex="\text{days }1\text{ to }99:\ 678" size={56} start={s(4, 0.45)} />
      <FB x={1180} y={640} start={s(5, 0.4)}>
        <div style={{ background: '#fff', border: `5px solid ${GRN}`, borderRadius: 22, padding: '6px 30px', fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>day 100: 100 ÷ 10 = 10</div>
      </FB>
      <T x={440} y={735} tex="678+10=688" size={62} start={s(6, 0.35)} />
      <Chip x={1180} y={730} start={s(6, 0.8)} color={C.green} solid size={54}>C · 688</Chip>
      <Chime at={s(6, 0.88)} />
    </>
  );
};

// ---------- solution 2: stacks of boxes ----------
const CELL = 90;
const SX = 220;
const BASE = 760;
const STACK = [3, 3, 3, 4, 4, 4, 5];
const Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, s(1, 0.35), 12);
  const p = ease(f, s(2, 0.3), 12);
  const am = ease(f, s(2, 0.65), 10);
  return (
    <>
      <Stage>
        {STACK.map((h, j) =>
          Array.from({ length: h }, (_, r) => {
            const inG = j < 3 && r < 3;
            const inP = j >= 3 && r < 4;
            const top = j === 6 && r === 4;
            const fill = top ? `rgba(245,159,10,${0.08 + 0.3 * am})` : inG ? `rgba(12,194,129,${0.08 + 0.2 * g})` : inP ? `rgba(123,97,255,${0.08 + 0.18 * p})` : '#e8edf5';
            return (
              <rect key={`${j}-${r}`} x={SX + j * CELL} y={BASE - (r + 1) * CELL} width={CELL} height={CELL} fill={fill} stroke="#8a97ad" strokeWidth={3} opacity={ease(f, s(0, 0.12 + j * 0.07 + r * 0.025), 8)} />
            );
          }),
        )}
        <rect x={SX} y={BASE - 3 * CELL} width={3 * CELL} height={3 * CELL} fill="none" stroke={GRN} strokeWidth={9} opacity={g} />
        <rect x={SX + 3 * CELL} y={BASE - 4 * CELL} width={4 * CELL} height={4 * CELL} fill="none" stroke={VIO} strokeWidth={9} opacity={p} />
        <rect x={SX + 6 * CELL} y={BASE - 5 * CELL} width={CELL} height={CELL} fill="none" stroke={AMB} strokeWidth={9} opacity={am} />
        {STACK.map((_, j) => (
          <text key={j} x={SX + j * CELL + CELL / 2} y={BASE + 36} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={800} fill={GREY} opacity={ease(f, 4, 10)}>
            {9 + j}
          </text>
        ))}
        <text x={SX - 30} y={BASE + 36} textAnchor="end" dominantBaseline="central" fontSize={34} fontWeight={800} fill={GREY} opacity={ease(f, 4, 10)}>day</text>
      </Stage>
      <T x={1020} y={290} tex="3^2=9" size={80} color={GRN} start={s(1, 0.5)} />
      <T x={1020} y={400} tex="4^2=16" size={80} color={VIO} start={s(2, 0.45)} />
      <T x={1020} y={510} tex="+1" size={80} color={AMB} start={s(2, 0.75)} />
      <T x={1020} y={630} tex="9+16+1=26" size={80} start={s(3, 0.45)} />
    </>
  );
};

// ---------- solution 2: all blocks ----------
const U = 60;
const AllSq: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const grid = (x: number, y: number, n: number, c: string) => (
    <>
      <rect x={x} y={y} width={n * U} height={n * U} fill={c} stroke="#8a97ad" strokeWidth={3} />
      {Array.from({ length: n - 1 }, (_, i) => (
        <g key={i}>
          <line x1={x + (i + 1) * U} y1={y} x2={x + (i + 1) * U} y2={y + n * U} stroke="#8a97ad" strokeWidth={2} />
          <line x1={x} y1={y + (i + 1) * U} x2={x + n * U} y2={y + (i + 1) * U} stroke="#8a97ad" strokeWidth={2} />
        </g>
      ))}
    </>
  );
  return (
    <>
      <Stage>
        <G start={s(0, 0.3)}>
          {grid(150, 300, 4, 'rgba(12,194,129,0.2)')}
          <rect x={150} y={300} width={4 * U} height={4 * U} fill="none" stroke={GRN} strokeWidth={8} />
        </G>
        <G start={s(1, 0.2)}>
          {grid(540, 240, 5, 'rgba(123,97,255,0.18)')}
          <rect x={540} y={240} width={5 * U} height={5 * U} fill="none" stroke={VIO} strokeWidth={8} />
        </G>
        <G start={s(1, 0.4)}>
          <rect x={540 + 4 * U} y={240 - U} width={U} height={U} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={8} />
        </G>
      </Stage>
      <Txt x={150} y={550} start={s(0, 0.5)} size={46} color={GRN} w={4 * U} align="center">k</Txt>
      <Txt x={100} y={400} start={s(0, 0.55)} size={46} color={GRN}>k</Txt>
      <Txt x={540} y={550} start={s(1, 0.3)} size={46} color={VIO} w={5 * U} align="center">{'k + 1'}</Txt>
      <Txt x={405} y={400} start={s(1, 0.35)} size={42} color={VIO}>{'k + 1'}</Txt>
      <T x={980} y={170} tex="\text{block }k=\textcolor{#0cc281}{k^2}+\textcolor{#7b61ff}{(k+1)^2}+\textcolor{#f59f0a}{1}" size={54} start={s(1, 0.6)} />
      <T x={980} y={270} tex="1^2+\cdots+9^2=\dfrac{9\cdot 10\cdot 19}{6}=285" size={50} start={s(2, 0.45)} />
      <T x={980} y={395} tex="2^2+3^2+\cdots+10^2" size={48} start={s(3, 0.4)} />
      <T x={980} y={460} tex="=285-1+100" size={48} start={s(3, 0.6)} />
      <T x={980} y={525} tex="=384" size={54} start={s(4, 0.25)} />
      <T x={980} y={600} tex="9\ \text{extra boxes}:\ +9" size={50} color={AMB} start={s(4, 0.7)} />
      <T x={980} y={670} tex="285+384+9=678" size={54} start={s(5, 0.1)} />
      <T x={980} y={750} tex="678+10=688" size={58} color={C.green} start={s(5, 0.6)} />
      <T x={60} y={620} tex="1^2+\cdots+n^2=\dfrac{n(n+1)(2n+1)}{6}" size={48} start={s(2, 0.8)} color={C.muted} />
      <FB x={60} y={775} start={s(6, 0.1)}>
        <div style={{ background: '#fff', borderRadius: 26, padding: '14px 36px', borderLeft: `14px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 38, fontWeight: 900, color: GRN }}>
          many blocks → sum-of-squares formula
        </div>
      </FB>
      <Chime at={s(5, 0.88)} />
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ y: number; start: number; letter: string; title: string; children: React.ReactNode }> = ({ y, start, letter, title, children }) => (
  <FB x={40} y={y} start={start}>
    <div style={{ width: 920, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '12px 28px', borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{letter}</div>
      <div style={{ fontSize: 64, fontWeight: 900, color: RED, width: 150 }}>{title}</div>
      <div style={{ fontSize: 42, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  </FB>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const p3 = s(4, 0);
  const sk = ease(f, s(3, 0.6), 10);
  return (
    <>
      <TrapCard y={130} start={s(0, 0.3)} letter="A" title="678">
        days 1 to 99 <span style={{ border: `4px dashed ${GREY}`, borderRadius: 14, padding: '0 10px', marginLeft: 8, color: GREY, fontSize: 42 }}>day 100: + 10</span>
      </TrapCard>
      <TrapCard y={265} start={s(1, 0.3)} letter="E" title="698">
        678 + 10 + <span style={{ color: RED }}>10</span>
      </TrapCard>
      <TrapCard y={400} start={s(2, 0.45)} letter="D" title="690">
        678 + 12
      </TrapCard>
      <TrapCard y={535} start={s(4, 0.3)} letter="B" title="684">
        688 − 4
      </TrapCard>
      <Stage>
        <G start={s(3, 0.05)} end={p3}>
          <Tile x={1020} y={230} w={170} h={100} label="day 99" fill="rgba(245,159,10,0.2)" stroke={AMB} size={40} />
          <Tile x={1380} y={230} w={170} h={100} label="day 100" fill="rgba(12,194,129,0.2)" stroke={GRN} size={38} />
          <Dash x={1285} y1={190} y2={380} />
        </G>
        <G start={s(5, 0.05)}>
          {[4, 5, 6, 7, 8].map((d, j) => (
            <Tile key={d} x={1020 + j * 110} y={230} w={90} h={90} label={d} />
          ))}
          <Dash x={1020 + 5 * 110 - 10} y1={190} y2={350} />
          {[0, 1, 2, 3].map((b) => (
            <BoxOf key={b} x={1020 + b * 140} y={440} k={2} r={20} />
          ))}
        </G>
      </Stage>
      <Txt x={1020} y={345} start={s(3, 0.15)} end={p3} size={48} color={AMB}>{'11 = 9 + 2'}</Txt>
      <Txt x={1380} y={345} start={s(3, 0.35)} end={p3} size={48} color={GRN}>{'first of'}</Txt>
      <Txt x={1380} y={400} start={s(3, 0.35)} end={p3} size={48} color={GRN}>{'block 10'}</Txt>
      <FB x={1710} y={225} start={s(3, 0.5)} end={p3}>
        <div style={{ position: 'relative', fontSize: 64, fontWeight: 900, color: RED }}>
          12
          <div style={{ position: 'absolute', left: -8, top: '50%', height: 8, width: `calc(${sk * 100}% + 16px)`, background: RED, borderRadius: 4 }} />
        </div>
      </FB>
      <Txt x={1710} y={300} start={s(3, 0.7)} end={p3} size={64} color={GRN}>10</Txt>
      <Txt x={1020} y={150} start={s(5, 0.15)} size={40} color={C.muted}>day 8, size 2</Txt>
      <Txt x={1020 + 5 * 110 + 20} y={255} start={s(5, 0.3)} size={38} color={GREY}>{'9 = 3²'}</Txt>
      <Txt x={1020} y={535} start={s(5, 0.5)} size={42} color={C.ink}>8 cookies, 4 boxes of 2</Txt>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard x={100} y={150} w={1720} size={110} top="50" topHi defAt={-5} choices={false} />
      <Chip x={560} y={600} start={s(0, 0.7)} color={MAG} size={64}>full boxes in all?</Chip>
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1180} size={78} top="50" topHi defAt={-5} choices={false} />
    <Txt x={300} y={540} start={0} size={52} color={MAG}>full boxes in all?</Txt>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

const VarSolve: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ends = [3, 8, 15, 24, 35, 48];
  const X0 = 200;
  const D = 30;
  return (
    <>
      <Stage>
        {ends.map((e, j) => {
          const a = j === 0 ? 0 : ends[j - 1];
          return (
            <G key={j} start={s(0, 0.12 + 0.1 * j)}>
              <rect x={X0 + a * D} y={170} width={(e - a) * D} height={70} fill={j % 2 ? 'rgba(123,97,255,0.16)' : 'rgba(12,194,129,0.18)'} stroke={j % 2 ? VIO : GRN} strokeWidth={4} />
              <text x={X0 + ((a + e) / 2) * D} y={206} textAnchor="middle" dominantBaseline="central" fontSize={38} fontWeight={900} fill={C.ink}>{j + 1}</text>
              <text x={X0 + e * D - (e === 48 ? 10 : 0)} y={268} textAnchor={e === 48 ? 'end' : 'middle'} dominantBaseline="central" fontSize={38} fontWeight={800} fill={C.muted}>{e}</text>
            </G>
          );
        })}
        <G start={s(0, 0.8)}>
          <Dash x={X0 + 48 * D + 14} y1={150} y2={290} />
          <Tile x={X0 + 48 * D + 24} y={170} w={70} h={70} label="49" size={34} />
          <Tile x={X0 + 48 * D + 104} y={170} w={70} h={70} label="50" size={34} />
        </G>
      </Stage>
      <Txt x={X0 + 48 * D - 60} y={290} start={s(0, 0.85)} size={38} color={C.muted}>{'49 = 7²'}</Txt>
      <T x={200} y={350} tex="1^2+\cdots+6^2=1+4+9+16+25+36=91" size={50} start={s(1, 0.4)} />
      <T x={200} y={430} tex="2^2+\cdots+7^2=91-1+49=139" size={50} start={s(2, 0.4)} />
      <T x={200} y={510} tex="91+139+6=236" size={56} start={s(3, 0.5)} />
      <T x={200} y={590} tex="\text{day }49:\ 49\div 7=7" size={50} start={s(4, 0.1)} />
      <T x={980} y={590} tex="\text{day }50:\ 7\text{ boxes, }1\text{ left over}" size={50} start={s(4, 0.3)} />
      <T x={200} y={680} tex="7+7=14\quad\to\quad 236+14=250" size={60} start={s(4, 0.6)} />
      <Chime at={s(4, 0.88)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const nx = (n: number) => 200 + (n - 1) * 62;
  const sq = [1, 4, 9, 16, 25];
  return (
    <>
      <T x={560} y={150} w={800} align="center" tex="\left\lfloor \sqrt{n} \right\rfloor" size={100} start={s(0, 0.1)} color={BLUE} />
      <Stage>
        <G start={s(0, 0.35)}>
          <line x1={nx(1) - 20} y1={420} x2={nx(25) + 20} y2={420} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {sq.map((v) => (
            <g key={v}>
              <Dash x={nx(v)} y1={350} y2={470} />
              <text x={nx(v)} y={510} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={C.ink}>{v}</text>
            </g>
          ))}
          {[1, 2, 3, 4].map((k) => (
            <text key={k} x={(nx(k * k) + nx((k + 1) ** 2)) / 2} y={380} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={900} fill={BLUE}>{k}</text>
          ))}
        </G>
      </Stage>
      <Check x={400} y={590} start={s(1, 0.1)}>pattern in one block</Check>
      <Check x={400} y={670} start={s(1, 0.4)}>add the blocks</Check>
      <Check x={400} y={750} start={s(1, 0.7)}>check the end</Check>
      <SignOff start={s(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-cut': Cut,
  'sol1-inside': Inside,
  'sol1-pattern': Pattern,
  'sol1-total': Total,
  'sol2-stack': Stack,
  'sol2-all': AllSq,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VarSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: the sum and day 11, no answer ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Full</span>, <span key="b" style={{ whiteSpace: 'nowrap' }}>boxes</span>, <span key="c" style={{ color: RED, whiteSpace: 'nowrap' }}>only?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <Tex tex="\sum_{n=1}^{100}\left\lfloor \dfrac{n}{\left\lfloor \sqrt{n} \right\rfloor} \right\rfloor" size={66} />
      <svg viewBox="0 0 440 320" style={{ width: 560 }}>
        {[0, 1, 2].map((b) => (
          <BoxOf key={b} x={10} y={10 + b * 100} k={3} />
        ))}
        <Cookie x={300} y={44} r={20} />
        <Cookie x={360} y={44} r={20} />
      </svg>
    </div>
  </ThumbFrame>
);
