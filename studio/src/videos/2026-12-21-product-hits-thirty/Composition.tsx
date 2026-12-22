import { Fragment as Frag } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-product-hits-thirty';

const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = '#f59e0b';
const GREY = '#8d9ab3';
type P = [number, number];

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; color?: string }> = ({ x, y, parts, size = 60, center = false, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; center?: boolean; soft?: boolean; pulse?: number; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, center = false, soft = false, pulse, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 28)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p * (1 + 0.2 * pl)})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '8px 30px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 12)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const Box: React.FC<{ x: number; y: number; w?: number; h?: number; tex: string; start: number; end?: number; color?: string; dashed?: boolean; size?: number }> = ({ x, y, w = 420, h = 110, tex, start, end = INF, color = GRN, dashed = false, size = 50 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- ticket grid (6 columns x 5 rows, numbers 1-30) ----------
type TS = { o?: number; lift?: number; grey?: number; ring?: boolean; tag?: string };
const TW = 110, TH = 80, TG = 16, TX0 = 120, TY0 = 150;
const tpos = (n: number): P => [TX0 + ((n - 1) % 6) * (TW + TG), TY0 + Math.floor((n - 1) / 6) * (TH + TG)];
const TicketGrid: React.FC<{ state?: (n: number) => TS; start?: number; end?: number }> = ({ state, start = -10, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 8, 8));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {range(30).map((i) => {
        const n = i + 1;
        const [x, y] = tpos(n);
        const s = state?.(n) ?? {};
        const lift = s.lift ?? 0, g = s.grey ?? 0;
        const lit = lift > 0.5;
        return (
          <div key={n} style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            background: lit ? GRN : '#fff7e6', border: `5px solid ${lit ? GRN : AMB}`, color: lit ? '#fff' : C.ink,
            opacity: (s.o ?? 1) * (1 - 0.62 * g), filter: `grayscale(${g})`, transform: `translateY(${-4 * lift}px) scale(${1 + 0.12 * lift})`,
            boxShadow: lift > 0 ? `0 0 0 ${10 * lift}px ${GRN}55, 0 10px 24px rgba(12,194,129,0.35)` : '0 3px 10px rgba(30,40,80,0.08)' }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- Venn (three equal circles; schematic, NOT to scale) ----------
const VC: Record<string, P> = { a: [560, 370], b: [840, 370], c: [700, 610] };
const VR = 210;
const VCOL: Record<string, string> = { a: GRN, b: VIO, c: AMB };
type RK = 'abc' | 'ab' | 'ac' | 'bc' | 'a' | 'b' | 'c' | 'Lab' | 'Lac' | 'Lbc';
const REG: Record<RK, { in: string[]; out: string[] }> = {
  abc: { in: ['a', 'b', 'c'], out: [] },
  ab: { in: ['a', 'b'], out: ['c'] }, ac: { in: ['a', 'c'], out: ['b'] }, bc: { in: ['b', 'c'], out: ['a'] },
  a: { in: ['a'], out: ['b', 'c'] }, b: { in: ['b'], out: ['a', 'c'] }, c: { in: ['c'], out: ['a', 'b'] },
  Lab: { in: ['a', 'b'], out: [] }, Lac: { in: ['a', 'c'], out: [] }, Lbc: { in: ['b', 'c'], out: [] },
};
const SPOT: Record<string, P> = { abc: [700, 450], ab: [700, 270], ac: [575, 540], bc: [825, 540], a: [440, 330], b: [960, 330], c: [700, 720] };
type Tint = { r: RK; color: string; from: number; to?: number; op?: number; pulse?: number };
type VenOpt = { id: string; cx?: number; cy?: number; s?: number };
const vp = (o: VenOpt, x: number, y: number): P => [(o.cx ?? 700) + (x - 700) * (o.s ?? 1), (o.cy ?? 490) + (y - 490) * (o.s ?? 1)];

const Venn: React.FC<VenOpt & { start?: number; end?: number; names?: boolean; nameSize?: number; namePos?: Record<string, P>; counts?: Record<string, string>; countStart?: number; tints?: Tint[] }> = ({
  id, cx = 700, cy = 490, s = 1, start = -10, end = INF, names = true, nameSize = 56, namePos, counts, countStart = 0, tints = [],
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const o = { id, cx, cy, s };
  const R = VR * s;
  const draw = ease(f, start, 22);
  const np: Record<string, P> = namePos ?? { a: [255, 170], b: [1150, 170], c: [1130, 740] };
  const sw = Math.max(6, 9 * s);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <defs>
          {Object.keys(VC).map((k) => {
            const [x, y] = vp(o, ...VC[k]);
            return <clipPath key={k} id={`${id}-c${k}`}><circle cx={x} cy={y} r={R} /></clipPath>;
          })}
          {tints.map((t, i) => REG[t.r].out.length > 0 && (
            <mask key={i} id={`${id}-m${i}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
              <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
              {REG[t.r].out.map((k) => { const [x, y] = vp(o, ...VC[k]); return <circle key={k} cx={x} cy={y} r={R} fill="#000" />; })}
            </mask>
          ))}
        </defs>
        {Object.keys(VC).map((k) => { const [x, y] = vp(o, ...VC[k]); return <circle key={k} cx={x} cy={y} r={R * draw} fill={VCOL[k]} fillOpacity={0.06} />; })}
        {tints.map((t, i) => {
          if (f < t.from) return null;
          const to = t.to ?? INF;
          const pl = t.pulse === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t.pulse) / 30)));
          const op = (t.op ?? 0.32) * ease(f, t.from, 8) * (1 - ease(f, to - 7, 7)) * (1 + 0.9 * pl);
          if (op <= 0.001) return null;
          let g: React.ReactNode = <rect x={0} y={0} width={1920} height={1080} fill={t.color} opacity={Math.min(0.85, op)} />;
          for (const k of REG[t.r].in) g = <g clipPath={`url(#${id}-c${k})`}>{g}</g>;
          return REG[t.r].out.length > 0 ? <g key={i} mask={`url(#${id}-m${i})`}>{g}</g> : <g key={i}>{g}</g>;
        })}
        {Object.keys(VC).map((k) => { const [x, y] = vp(o, ...VC[k]); return <circle key={k} cx={x} cy={y} r={R * draw} fill="none" stroke={VCOL[k]} strokeWidth={sw} />; })}
      </svg>
      {names && (['a', 'b', 'c'] as const).map((k) => {
        const [x, y] = vp(o, ...np[k]);
        const cnt = counts?.[k];
        return (
          <div key={k} style={{ position: 'absolute', left: x - 220, top: y, width: 440, textAlign: 'center', whiteSpace: 'nowrap', fontSize: nameSize, fontWeight: 900, color: VCOL[k], opacity: ease(f, start + 8, 10) }}>
            no {k === 'a' ? 2 : k === 'b' ? 3 : 5}
            {cnt && <span style={{ color: C.ink, opacity: ease(f, countStart, 10) }}> · {cnt}</span>}
          </div>
        );
      })}
    </div>
  );
};

/** A number sitting in one Venn region. */
const RV: React.FC<VenOpt & { r: string; text: string; start: number; end?: number; color?: string; size?: number }> = ({ r, text, start, end = INF, color = C.ink, size = 66, ...o }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = vp(o, ...SPOT[r]);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - size * 0.6, width: 240, textAlign: 'center', fontSize: size, fontWeight: 900, color, lineHeight: 1.2, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7) }}>{text}</div>
  );
};

// ---------- choices ----------
const CHOICES = ['406', '441', '1285', '1341', '2775'];
const ChoiceRow: React.FC<{ y: number; start: (i: number) => number; hit?: number; size?: number }> = ({ y, start, hit, size = 60 }) => {
  const f = useCurrentFrame();
  const xs = [260, 610, 960, 1310, 1660];
  return (
    <>
      {CHOICES.map((c, i) => {
        const s = start(i);
        if (f < s) return null;
        const p = pop(f, s);
        const flash = 1 - ease(f, s + 8, 36);
        const win = hit !== undefined && f >= hit;
        const right = win && i === 2;
        return (
          <div key={i} style={{ position: 'absolute', left: xs[i] - 150, top: y, width: 300, boxSizing: 'border-box', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, background: right ? OK : '#fff', color: right ? '#fff' : C.ink,
            border: `6px solid ${right ? OK : flash > 0.05 ? VIO : C.line}`, borderRadius: 26, padding: '12px 0', fontSize: size, fontWeight: 900, opacity: win && !right ? 0.4 : 1, transform: `scale(${p * (1 + 0.12 * flash + (right ? 0.1 * pop(f, hit!) : 0))})`, boxShadow: flash > 0.05 ? `0 0 0 ${8 * flash}px ${VIO}44` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: right ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            {c}
            {right && <span>{'✓'}</span>}
          </div>
        );
      })}
    </>
  );
};

const QText: React.FC<{ y: number; size?: number; start?: number; mark?: [number, number] }> = ({ y, size = 64, start = -14, mark }) => (
  <Label x={960} y={y} start={start} w={1700} size={size} weight={800}>
    How many <Tex tex={T`3`} size={size} />-element subsets of <Tex tex={T`\{1,2,3,\ldots,30\}`} size={size} /> have a{' '}
    {mark ? <Mark on={mark[0]}>product</Mark> : 'product'} {mark ? <Mark on={mark[1]}>divisible by 30</Mark> : 'divisible by 30'}?
  </Label>
);

const TotalChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', right: 40, top: 108, background: '#fff', border: `4px solid ${C.ink}`, borderRadius: 999, padding: '8px 28px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${pop(f, start)})`, transformOrigin: '100% 50%', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      All grabs: <span style={{ color: VIO }}>4060</span>
    </div>
  );
};

/** A pile row: coloured name chip + KaTeX. */
const PRow: React.FC<{ x: number; y: number; k: 'a' | 'b' | 'c'; start: number; end?: number; tex: string; size?: number }> = ({ x, y, k, start, end = INF, tex, size = 48 }) => (
  <>
    <Chip x={x} y={y + 6} start={start - 4} end={end} color={VCOL[k]} size={48}>no {k === 'a' ? 2 : k === 'b' ? 3 : 5}</Chip>
    <Eq x={x + 170} y={y} start={start} end={end} tex={tex} size={size} />
  </>
);

const Strip: React.FC<{ x: number; y: number; n: number; perRow: number; cell: number; hit: number[]; show: number; mark: number; end?: number }> = ({ x, y, n, perRow, cell, hit, show, mark, end = INF }) => {
  const f = useCurrentFrame();
  if (f < show || f >= end) return null;
  const h = Math.min(cell - 8, 84);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, show, 10) * (1 - ease(f, end - 7, 7)) }}>
      {range(n).map((i) => {
        const v = i + 1, r = Math.floor(i / perRow), c = i % perRow;
        const isHit = hit.includes(v), on = isHit && f >= mark, dim = !isHit && f >= mark;
        return (
          <div key={i} style={{ position: 'absolute', left: x + c * cell, top: y + r * (h + 10), width: cell - 8, height: h, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: on ? OK : '#fff', border: `4px solid ${on ? OK : GREY}`, color: on ? '#fff' : C.ink, opacity: dim ? 0.3 : 1, transform: `scale(${on ? 1 + 0.12 * (1 - ease(f, mark, 20)) : 1})` }}>
            {v}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const lifts: Record<number, number> = { 5: a(0, 0.66), 6: a(0, 0.76), 7: a(0, 0.86) };
  return (
    <>
      <TicketGrid start={-10} state={(n) => (lifts[n] !== undefined ? { lift: ease(f, lifts[n], 12) } : {})} />
      <Chip x={1440} y={190} start={a(0, 0.7)} color={GRN} center size={56}>you grab 3</Chip>
      <Box x={1440} y={400} w={720} h={140} tex={T`5\times6\times7=\,?`} size={78} start={a(1, 0.45)} color={VIO} />
      <Label x={1440} y={520} start={a(1, 0.72)} size={72} color={VIO} weight={900}>multiple of 30?</Label>
    </>
  );
};

const QBlock: React.FC<{ scene: Scene; early: boolean; hit?: number }> = ({ scene, early, hit }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QText y={170} mark={early ? undefined : [a(0, 0.78), a(0, 0.88)]} start={early ? -14 : 0} />
      <ChoiceRow y={560} hit={hit} start={(i) => (early ? -10 : i < 3 ? a(1, 0.05 + i * 0.3) : a(2, 0.05 + (i - 3) * 0.45))} />
    </>
  );
};
const Question: SceneComponent = ({ scene }) => <QBlock scene={scene} early={false} />;
const Name: SceneComponent = ({ scene }) => <QBlock scene={scene} early />;

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const slots: P[] = [[560, 440], [960, 440], [1360, 440]];
  const mv = (k: number) => ease(f, a(2, 0.55 + k * 0.12), 20);
  return (
    <>
      <Win to={a(1, 0)}>
        <Chip x={960} y={230} start={a(0, 0.12)} color={VIO} soft center size={72}>order doesn't matter</Chip>
        <Chip x={960} y={400} start={a(0, 0.5)} color={GRN} soft center size={72}>no repeats</Chip>
      </Win>
      <Win from={a(1, 0)}>
        <Eq x={960} y={140} start={a(1, 0.15)} tex={T`30=2\times3\times5`} size={110} center />
        {['a 2', 'a 3', 'a 5'].map((t, i) => (
          <Box key={i} x={slots[i][0]} y={slots[i][1]} w={340} h={120} tex={T`\text{needs ${t}}`} size={58} color={[GRN, VIO, AMB][i]} dashed start={a(1, 0.6 + i * 0.08)} />
        ))}
        {/* ticket 6 brings a 2 and a 3 */}
        <div style={{ position: 'absolute', left: 960 - 80, top: 640, width: 160, height: 110, boxSizing: 'border-box', borderRadius: 20, background: '#fff7e6', border: `6px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${pop(f, a(2, 0.1))})`, opacity: f >= a(2, 0.1) ? 1 : 0 }}>6</div>
        {[0, 1].map((k) => {
          const p = mv(k);
          const [sx, sy] = [960 + (k ? 60 : -60), 640], [ex, ey] = [slots[k][0], slots[k][1] - 78];
          const x = sx + (ex - sx) * p, y = sy + (ey - sy) * p;
          if (f < a(2, 0.4)) return null;
          return <div key={k} style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: [GRN, VIO][k], color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.2)', opacity: ease(f, a(2, 0.4 + k * 0.12), 6) }}>{k ? 3 : 2}</div>;
        })}
      </Win>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; q: React.ReactNode; choices: boolean }> = ({ scene, q, choices }) => (
  <>
    <Label x={960} y={choices ? 140 : 110} start={-14} w={1700} size={52} weight={800}>{q}</Label>
    {choices && <ChoiceRow y={265} start={() => -10} size={52} />}
    {!choices && range(10).map((i) => {
      const x = 960 - 4.5 * 150 + i * 150;
      return <div key={i} style={{ position: 'absolute', left: x - 55, top: 240, width: 110, height: 80, boxSizing: 'border-box', borderRadius: 16, background: '#fff7e6', border: `5px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{i + 1}</div>;
    })}
    <Countdown scene={scene} seconds={5} x={960} y={640} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices q={<>3-element subsets of <Tex tex={T`\{1,\dots,30\}`} size={52} />: product divisible by 30?</>} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} choices={false} q={<>3 numbers from 1 to 10: product divisible by 30?</>} />;

// -- Solution 1
const SolTotal: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const orders = ['5 6 7', '5 7 6', '6 5 7', '6 7 5', '7 5 6', '7 6 5'];
  return (
    <>
      {[30, 29, 28].map((n, i) => (
        <Frag key={n}>
          <Box x={560 + i * 400} y={260} w={300} h={120} tex={`${n}`} size={72} color={VIO} start={a(0, 0.3 + i * 0.22)} />
          {i < 2 && <Label x={760 + i * 400} y={226} start={a(0, 0.4 + i * 0.22)} size={72} color={GREY}>{'×'}</Label>}
        </Frag>
      ))}
      {orders.map((o, i) => (
        <Chip key={i} x={260 + i * 280} y={410} center soft color={AMB} start={a(1, 0.2 + i * 0.09)} size={48}>{o}</Chip>
      ))}
      <Label x={960} y={500} start={a(1, 0.75)} size={84} color={RED} weight={900}>{'÷'} 6</Label>
      <Eq x={960} y={640} start={a(2, 0.35)} tex={T`\dbinom{30}{3}=\dfrac{30\cdot29\cdot28}{6}=4060`} size={66} center />
      <TotalChip start={a(2, 0.88)} />
    </>
  );
};

const SolFlip: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TotalChip start={-5} />
      {['2', '3', '5'].map((n, i) => (
        <Box key={n} x={560 + i * 400} y={280} w={340} h={120} tex={T`\text{a ${n}\,?}`} size={64} color={[GRN, VIO, AMB][i]} dashed start={a(0, 0.45 + i * 0.12)} />
      ))}
      <Label x={960} y={420} start={a(1, 0.3)} w={1700} size={68} color={RED} weight={900}>LOSES = missing a 2, OR a 3, OR a 5</Label>
      <Eq x={960} y={620} start={a(2, 0.4)} tex={T`\text{winners}=4060-\text{losers}`} size={84} center />
    </>
  );
};

const SolPiles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const ramp = (t: number) => ease(f, t, 14);
  const grey = (n: number) => {
    if (f >= a(3, 0)) return { grey: n % 5 === 0 ? ramp(a(3, 0.3)) : 0 };
    if (f >= a(2, 0)) return { grey: n % 3 === 0 ? ramp(a(2, 0.35)) : 0 };
    return { grey: n % 2 === 0 ? ramp(a(0, 0.3)) : 0 };
  };
  return (
    <>
      <TotalChip start={-5} />
      <TicketGrid start={-10} state={(n) => grey(n)} />
      <Label x={490} y={660} start={a(0, 0.7)} end={a(2, 0)} size={64} color={GRN}>15 left</Label>
      <Label x={490} y={660} start={a(2, 0.7)} end={a(3, 0)} size={64} color={VIO}>20 left</Label>
      <Label x={490} y={660} start={a(3, 0.65)} size={64} color={AMB}>24 left</Label>
      <PRow x={1010} y={230} k="a" start={a(1, 0.45)} tex={T`\dbinom{15}{3}=\dfrac{15\cdot14\cdot13}{6}=455`} />
      <PRow x={1010} y={420} k="b" start={a(2, 0.65)} tex={T`\dbinom{20}{3}=1140`} />
      <PRow x={1010} y={580} k="c" start={a(3, 0.7)} tex={T`\dbinom{24}{3}=2024`} />
    </>
  );
};

const SolDouble: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mv = ease(f, a(1, 0.35), 26);
  const [sx, sy] = [1380, 560], [ex, ey] = [700, 270];
  return (
    <>
      <TotalChip start={-5} />
      <Venn id="d1" start={0} counts={{ a: '455', b: '1140', c: '2024' }} countStart={a(0, 0.1)} tints={[{ r: 'ab', color: RED, from: a(1, 0.4), op: 0.3, pulse: a(1, 0.45) }]} />
      <Eq x={1080} y={330} start={a(0, 0.5)} tex={T`455+1140+2024=3619`} size={52} />
      <Label x={1380} y={470} start={a(1, 0.1)} end={a(1, 0.35)} size={52} color={GREY}>no 2 AND no 3</Label>
      {f >= a(1, 0.15) && (
        <div style={{ position: 'absolute', left: sx + (ex - sx) * mv, top: sy + (ey - sy) * mv - 36, transform: 'translateX(-50%)', background: '#fff', border: `4px solid ${RED}`, borderRadius: 999, padding: '2px 18px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, a(1, 0.15), 8), boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
          {'{1, 5, 7}'}
        </div>
      )}
      <Chip x={1380} y={600} start={a(1, 0.8)} color={RED} center size={64}>counted {'×'}2</Chip>
    </>
  );
};

const SolPairs: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TotalChip start={-5} />
      <Venn id="p1" start={-5} namePos={{ a: [255, 170], b: [1040, 150], c: [330, 750] }} tints={[
        { r: 'Lab', color: GRN, from: a(1, 0.8), op: 0.3 },
        { r: 'Lac', color: AMB, from: a(2, 0.85), op: 0.3 },
        { r: 'Lbc', color: VIO, from: a(3, 0.85), op: 0.3 },
      ]} />
      {/* strips */}
      <Strip x={1110} y={260} n={6} perRow={6} cell={116} hit={[1, 5]} show={a(0, 0.55)} mark={a(1, 0.2)} end={a(2, 0)} />
      <Label x={1450} y={385} start={a(1, 0.4)} end={a(2, 0)} size={56} color={GRN}>{'×'} 5 blocks {'→'} 10 numbers</Label>
      <Eq x={1110} y={470} start={a(1, 0.8)} end={a(2, 0)} tex={T`\dbinom{10}{3}=120`} size={66} />
      <Strip x={1110} y={260} n={10} perRow={10} cell={76} hit={[1, 3, 7, 9]} show={a(2, 0.05)} mark={a(2, 0.3)} end={a(3, 0)} />
      <Label x={1450} y={385} start={a(2, 0.55)} end={a(3, 0)} size={56} color={AMB}>{'×'} 3 blocks {'→'} 12 numbers</Label>
      <Eq x={1110} y={470} start={a(2, 0.85)} end={a(3, 0)} tex={T`\dbinom{12}{3}=220`} size={66} />
      <Strip x={1110} y={250} n={15} perRow={8} cell={95} hit={[1, 2, 4, 7, 8, 11, 13, 14]} show={a(3, 0.05)} mark={a(3, 0.22)} end={a(4, 0)} />
      <Label x={1450} y={450} start={a(3, 0.5)} end={a(4, 0)} size={56} color={VIO}>{'×'} 2 blocks {'→'} 16 numbers</Label>
      <Eq x={1110} y={540} start={a(3, 0.82)} end={a(4, 0)} tex={T`\dbinom{16}{3}=560`} size={66} />
      {/* results so far */}
      <EqSplit x={1110} y={750} end={a(4, 0)} size={56} parts={[[T`120`, a(2, 0.15)], [T`+\,220`, a(3, 0.15)]]} />
      {/* L5 */}
      <Eq x={1110} y={260} start={a(4, 0.1)} tex={T`120+220+560=900`} size={66} />
      <Eq x={1110} y={440} start={a(4, 0.5)} tex={T`3619-900`} size={110} />
    </>
  );
};

const SolMiddle: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const nums = [1, 7, 11, 13, 17, 19, 23, 29];
  const f = useCurrentFrame();
  return (
    <>
      <TotalChip start={-5} />
      <Venn id="m1" start={-5} namePos={{ a: [255, 170], b: [1040, 150], c: [330, 750] }} tints={[
        { r: 'Lab', color: GRN, from: -5, op: 0.12 }, { r: 'Lac', color: AMB, from: -5, op: 0.12 }, { r: 'Lbc', color: VIO, from: -5, op: 0.12 },
        { r: 'abc', color: RED, from: a(0, 0.25), op: 0.38, pulse: a(0, 0.3) },
      ]} />
      {nums.map((n, i) => {
        const s = a(1, 0.3 + i * 0.085);
        if (f < s) return null;
        const x = 1110 + (i % 4) * 150, y = 215 + Math.floor(i / 4) * 98;
        return <div key={n} style={{ position: 'absolute', left: x, top: y, width: 128, height: 88, boxSizing: 'border-box', borderRadius: 16, background: '#fff', border: `5px solid ${RED}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>{n}</div>;
      })}
      <Eq x={1110} y={420} start={a(2, 0.4)} tex={T`\dbinom{8}{3}=56`} size={56} />
      <Label x={1110} y={598} start={a(2, 0.65)} size={48} center={false} color={C.ink}>
        <span style={{ color: OK }}>+3</span> (piles) <span style={{ color: RED }}>{'−'}3</span> (overlaps) = 0
      </Label>
      <EqSplit x={1110} y={672} size={52} parts={[[T`3619-900+56`, a(3, 0.3)], [T`=2775`, a(3, 0.78)]]} />
      <Chip x={1110} y={745} start={a(3, 0.82)} color={RED} soft size={52}>losers</Chip>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 1);
  return (
    <>
      <TotalChip start={-5} />
      <EqSplit x={780} y={230} center size={120} parts={[[T`4060-2775=`, a(0, 0.12)], [T`\textcolor{#21c45d}{1285}`, a(0, 0.74)]]} />
      <ChoiceRow y={560} start={() => -10} hit={a(1, 0.6)} />
      <Badge x={1640} y={290} value="C" start={end} />
      <Confetti x={1640} y={290} start={end} seed={21} />
      <Chime start={end} />
    </>
  );
};

// -- Solution 2
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn id="s2" start={0} namePos={{ a: [255, 170], b: [1150, 170], c: [330, 750] }} tints={[
        { r: 'abc', color: RED, from: a(1, 0.45), op: 0.3, pulse: a(1, 0.5) },
        { r: 'ab', color: GRN, from: a(2, 0.4), op: 0.28, pulse: a(2, 0.45) },
        { r: 'ac', color: AMB, from: a(3, 0.3), op: 0.28, pulse: a(3, 0.35) },
        { r: 'bc', color: VIO, from: a(4, 0.3), op: 0.28, pulse: a(4, 0.35) },
      ]} />
      <RV id="s2" r="abc" text="56" start={a(1, 0.7)} />
      <RV id="s2" r="ab" text="64" start={a(2, 0.8)} />
      <RV id="s2" r="ac" text="164" start={a(3, 0.75)} size={60} />
      <RV id="s2" r="bc" text="504" start={a(4, 0.75)} size={60} />
      <EqSplit x={1100} y={250} size={62} parts={[[T`120-56=`, a(2, 0.3)], [T`64`, a(2, 0.75)]]} />
      <EqSplit x={1100} y={390} size={62} parts={[[T`220-56=`, a(3, 0.25)], [T`164`, a(3, 0.7)]]} />
      <EqSplit x={1100} y={530} size={62} parts={[[T`560-56=`, a(4, 0.25)], [T`504`, a(4, 0.7)]]} />
    </>
  );
};

const Sol2Outer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn id="s3" start={-5} namePos={{ a: [255, 170], b: [1150, 170], c: [330, 750] }} tints={[
        { r: 'a', color: GRN, from: a(0, 0.3), to: a(1, 0), op: 0.3 }, { r: 'ab', color: GRN, from: a(0, 0.3), to: a(1, 0), op: 0.3 }, { r: 'ac', color: GRN, from: a(0, 0.3), to: a(1, 0), op: 0.3 }, { r: 'abc', color: GRN, from: a(0, 0.3), to: a(1, 0), op: 0.3 },
        { r: 'b', color: VIO, from: a(1, 0.3), to: a(2, 0), op: 0.3 }, { r: 'ab', color: VIO, from: a(1, 0.3), to: a(2, 0), op: 0.3 }, { r: 'bc', color: VIO, from: a(1, 0.3), to: a(2, 0), op: 0.3 }, { r: 'abc', color: VIO, from: a(1, 0.3), to: a(2, 0), op: 0.3 },
        { r: 'c', color: AMB, from: a(2, 0.3), to: a(3, 0), op: 0.3 }, { r: 'ac', color: AMB, from: a(2, 0.3), to: a(3, 0), op: 0.3 }, { r: 'bc', color: AMB, from: a(2, 0.3), to: a(3, 0), op: 0.3 }, { r: 'abc', color: AMB, from: a(2, 0.3), to: a(3, 0), op: 0.3 },
      ]} />
      <RV id="s3" r="abc" text="56" start={-5} />
      <RV id="s3" r="ab" text="64" start={-5} />
      <RV id="s3" r="ac" text="164" start={-5} size={60} />
      <RV id="s3" r="bc" text="504" start={-5} size={60} />
      <RV id="s3" r="a" text="171" start={a(0, 0.85)} color={GRN} />
      <RV id="s3" r="b" text="516" start={a(1, 0.8)} color={VIO} size={60} />
      <RV id="s3" r="c" text="1300" start={a(2, 0.8)} color={AMB} size={60} />
      {/* the seven pieces pulse */}
      <EqSplit x={1060} y={250} size={48} end={a(4, 0)} parts={[[T`455-64-164-56=`, a(0, 0.2)], [T`171`, a(0, 0.8)]]} />
      <EqSplit x={1060} y={330} size={48} end={a(4, 0)} parts={[[T`1140-64-504-56=`, a(1, 0.2)], [T`516`, a(1, 0.75)]]} />
      <EqSplit x={1060} y={410} size={48} end={a(4, 0)} parts={[[T`2024-164-504-56=`, a(2, 0.2)], [T`1300`, a(2, 0.75)]]} />
      <EqSplit x={1060} y={530} size={48} end={a(4, 0)} parts={[[T`56+64+164+504=788`, a(3, 0.25)]]} />
      <EqSplit x={1060} y={610} size={48} end={a(4, 0)} parts={[[T`171+516+1300=1987`, a(3, 0.45)]]} />
      <EqSplit x={1060} y={715} size={56} end={a(4, 0)} parts={[[T`788+1987=2775`, a(3, 0.7)]]} />
      <Chip x={1660} y={720} start={a(3, 0.8)} end={a(4, 0)} color={RED} soft size={52}>losers</Chip>
      <Chip x={1490} y={330} start={a(4, 0.35)} center color={VIO} soft size={52}>see every piece</Chip>
      <Chip x={1490} y={450} start={a(4, 0.6)} center color={GRN} soft size={52}>check the signs</Chip>
    </>
  );
};

// -- Traps
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const small = { id: 'tr', cx: 440, cy: 480, s: 0.52 };
  const smallNames = { namePos: { a: [330, 130], b: [1070, 130], c: [1030, 830] } as Record<string, P>, nameSize: 48 };
  return (
    <>
      {/* A */}
      <Win to={a(2, 0)}>
        <Card x={160} y={140} w={1600} h={680} start={0} />
        <Chip x={220} y={170} start={a(0, 0.05)} color={RED} size={64}>A  406</Chip>
        <Eq x={220} y={310} start={a(0, 0.3)} tex={T`\dbinom{29}{2}=\dfrac{29\cdot28}{2}=406`} size={70} />
        <Label x={220} y={520} start={a(0, 0.5)} center={false} size={56} color={RED}>only grabs with 30</Label>
        <Eq x={220} y={620} start={a(1, 0.3)} tex={T`5\times6\times7=210=30\times7`} size={70} />
        <Chip x={1330} y={620} start={a(1, 0.75)} color={OK} size={56}>{'✓'} no 30!</Chip>
      </Win>
      {/* B */}
      <Win from={a(2, 0)} to={a(3, 0)}>
        <Card x={160} y={140} w={1600} h={680} start={a(2, 0)} />
        <Venn {...small} {...smallNames} names={false} start={a(2, 0.05)} tints={[{ r: 'ab', color: RED, from: a(2, 0.55), op: 0.35, pulse: a(2, 0.6) }, { r: 'ac', color: RED, from: a(2, 0.55), op: 0.35 }, { r: 'bc', color: RED, from: a(2, 0.55), op: 0.35 }]} />
        <Chip x={740} y={210} start={a(2, 0.05)} color={RED} size={64}>B  441</Chip>
        <Eq x={740} y={360} start={a(2, 0.45)} tex={T`4060-3619=441`} size={76} />
        <Label x={740} y={520} start={a(2, 0.7)} center={false} w={880} size={56} color={RED}>double counts never fixed</Label>
      </Win>
      {/* D */}
      <Win from={a(3, 0)} to={a(4, 0)}>
        <Card x={160} y={140} w={1600} h={680} start={a(3, 0)} />
        <Venn {...small} {...smallNames} names={false} start={a(3, 0.05)} tints={[{ r: 'Lab', color: GRN, from: a(3, 0.2), op: 0.22 }, { r: 'Lac', color: AMB, from: a(3, 0.2), op: 0.22 }, { r: 'Lbc', color: VIO, from: a(3, 0.2), op: 0.22 }, { r: 'abc', color: '#ffffff', from: a(3, 0.6), op: 0.95, pulse: a(3, 0.65) }]} />
        <Chip x={740} y={210} start={a(3, 0.05)} color={RED} size={64}>D  1341</Chip>
        <Eq x={740} y={360} start={a(3, 0.4)} tex={T`4060-(3619-900)=1341`} size={58} />
        <Label x={740} y={520} start={a(3, 0.7)} center={false} w={880} size={56} color={RED}>middle never added back</Label>
      </Win>
      {/* E */}
      <Win from={a(4, 0)}>
        <Card x={160} y={140} w={1600} h={680} start={a(4, 0)} />
        <Chip x={220} y={210} start={a(4, 0.05)} color={RED} size={64}>E  2775</Chip>
        <Eq x={220} y={360} start={a(4, 0.35)} tex={T`2775=\text{losers}`} size={84} />
        <Label x={220} y={520} start={a(4, 0.6)} center={false} w={1400} size={56} color={RED}>forgot to subtract from 4060</Label>
      </Win>
    </>
  );
};

// -- Variant
const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      {range(10).map((i) => {
        const x = 960 - 4.5 * 160 + i * 160;
        const s = a(0, 0.5 + i * 0.03);
        return <div key={i} style={{ position: 'absolute', left: x - 60, top: 230, width: 120, height: 90, boxSizing: 'border-box', borderRadius: 18, background: '#fff7e6', border: `5px solid ${AMB}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, s, 8), transform: `scale(${0.8 + 0.2 * pop(f, s)})` }}>{i + 1}</div>;
      })}
      <Label x={960} y={450} start={a(1, 0.1)} w={1700} size={72} weight={800}>3 numbers from 1 to 10: product <Mark on={a(1, 0.5)}>divisible by 30</Mark>?</Label>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const o = { id: 'v1', cx: 390, cy: 490, s: 0.7 };
  const e6 = a(5, 0);
  const X = 740;
  const VRow: React.FC<{ y: number; label: string; k: 'a' | 'b' | 'c' | 'x'; nums: string; tex: string; start: number; end?: number }> = ({ y, label, k, nums, tex, start, end = e6 }) => (
    <>
      <Chip x={X} y={y + 12} start={start} end={end} color={k === 'x' ? RED : VCOL[k]} size={48}>{label}</Chip>
      <Label x={X + 300} y={y + 18} start={start + 3} end={end} size={48} center={false} color={GREY} weight={800}>{nums}</Label>
      <Eq x={X + 780} y={y - 6} start={start + 6} end={end} tex={tex} size={50} />
    </>
  );
  return (
    <>
      <Venn {...o} start={-5} nameSize={48} namePos={{ a: [330, 150], b: [1070, 150], c: [1030, 820] }} tints={[
        { r: 'ab', color: GRN, from: a(2, 0.5), op: 0.3 }, { r: 'ac', color: AMB, from: a(3, 0.35), op: 0.3 }, { r: 'bc', color: VIO, from: a(3, 0.7), op: 0.3 },
        { r: 'abc', color: RED, from: a(4, 0.3), op: 0.25, pulse: a(4, 0.35) },
      ]} />
      <RV {...o} r="abc" text="0" start={a(4, 0.75)} end={e6} size={110} color={RED} />
      <EqSplit x={X} y={150} end={a(1, 0)} size={64} parts={[[T`\dbinom{10}{3}=120`, a(0, 0.5)]]} />
      <VRow y={150} k="a" label="no 2" end={a(2, 0)} nums="1, 3, 5, 7, 9" tex={T`\dbinom{5}{3}=10`} start={a(1, 0.2)} />
      <VRow y={320} k="b" label="no 3" end={a(2, 0)} nums="1, 2, 4, 5, 7, 8, 10" tex={T`\dbinom{7}{3}=35`} start={a(1, 0.5)} />
      <VRow y={490} k="c" label="no 5" end={a(2, 0)} nums="1, 2, 3, 4, 6, 7, 8, 9" tex={T`\dbinom{8}{3}=56`} start={a(1, 0.78)} />
      <VRow y={150} k="a" label="no 2,3" nums="1, 5, 7" tex={T`\dbinom{3}{3}=1`} start={a(2, 0.4)} />
      <VRow y={320} k="c" label="no 2,5" nums="1, 3, 7, 9" tex={T`\dbinom{4}{3}=4`} start={a(3, 0.25)} />
      <VRow y={490} k="b" label="no 3,5" nums="1, 2, 4, 7, 8" tex={T`\dbinom{5}{3}=10`} start={a(3, 0.62)} />
      <VRow y={660} k="x" label="middle" nums="1, 7" tex={T`\dbinom{2}{3}=0`} start={a(4, 0.45)} />
      {/* L6 */}
      <EqSplit x={X} y={150} size={60} parts={[[T`10+35+56=101`, a(5, 0.08)]]} />
      <EqSplit x={X} y={260} size={60} parts={[[T`1+4+10=15`, a(5, 0.2)]]} />
      <EqSplit x={X} y={380} size={72} parts={[[T`101-15+0=`, a(5, 0.35)], [T`86`, a(5, 0.5)]]} />
      <Chip x={1440} y={392} start={a(5, 0.52)} color={RED} soft size={52}>losers</Chip>
      <EqSplit x={X} y={540} size={90} color={OK} parts={[[T`120-86=`, a(5, 0.62)], [T`\textcolor{#21c45d}{34}`, a(5, 0.88)]]} />
      <Badge x={1560} y={640} value="34" start={lineEnd(scene, 5)} />
      <Confetti x={1560} y={640} start={lineEnd(scene, 5)} seed={34} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const steps: [string, string][] = [['+ piles', GRN], ['− overlaps', RED], ['+ middle', VIO], ['total − losers', OK]];
  return (
    <>
      <Win to={a(1, 0)}>
        <Venn id="r1" cx={470} cy={480} s={0.75} start={0} nameSize={48} namePos={{ a: [330, 140], b: [1070, 140], c: [1030, 810] }} />
        <Card x={870} y={170} w={960} h={470} start={a(0, 0.1)} color={VIO} />
        <div style={{ position: 'absolute', left: 900, top: 200, width: 900, textAlign: 'center', ...fadeUp(f, a(0, 0.15)) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: VIO, letterSpacing: 2 }}>KEY IDEA</div>
          <div style={{ fontSize: 62, fontWeight: 900, lineHeight: 1.2, marginTop: 20 }}>Product needs several primes</div>
          <div style={{ fontSize: 66, fontWeight: 900, lineHeight: 1.2, marginTop: 14, color: GRN, opacity: ease(f, a(0, 0.45), 12) }}>{'→'} count the grabs that <span style={{ color: RED }}>MISS</span> one</div>
        </div>
      </Win>
      <Win from={a(1, 0)}>
        {steps.map(([t, c], i) => (
          <Chip key={i} x={i % 2 ? 1180 : 740} y={i < 2 ? 280 : 440} center color={c} start={a(1, 0.05 + i * 0.22)} size={64}>{t}</Chip>
        ))}
      </Win>
      <SignOff start={a(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: Name,
  asked: Asked,
  try1: Pause1,
  'sol1-total': SolTotal,
  'sol1-flip': SolFlip,
  'sol1-piles': SolPiles,
  'sol1-double': SolDouble,
  'sol1-pairs': SolPairs,
  'sol1-middle': SolMiddle,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  'sol2-outer': Sol2Outer,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the ticket grid with 5, 6, 7 lifted and ticket 30 circled. No answer, no choices, no 210.
export const Thumb: React.FC = () => {
  const w = 96, h = 76, g = 10;
  const pos = (n: number): P => [24 + ((n - 1) % 6) * (w + g), 80 + Math.floor((n - 1) / 6) * (h + g)];
  const lit = [5, 6, 7];
  const [x30, y30] = pos(30);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="a"><span style={{ color: RED }}>406</span>?</span>]}>
      <svg width={700} height={560} viewBox="0 0 700 560">
        {range(30).map((i) => {
          const n = i + 1;
          const [x, y] = pos(n);
          const on = lit.includes(n);
          const dy = on ? -4 : 0;
          return (
            <g key={n} transform={`translate(0 ${dy})`}>
              {on && <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={22} fill={GRN} opacity={0.3} />}
              <rect x={x} y={y} width={w} height={h} rx={16} fill={on ? GRN : '#fff7e6'} stroke={on ? GRN : AMB} strokeWidth={6} />
              <text x={x + w / 2} y={y + h / 2 + 19} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={56} fill={on ? '#fff' : '#333'}>{n}</text>
            </g>
          );
        })}
        <ellipse cx={x30 + w / 2} cy={y30 + h / 2} rx={w / 2 + 20} ry={h / 2 + 18} fill="none" stroke={RED} strokeWidth={10} />
        <circle cx={x30 + w + 6} cy={y30 - 14} r={34} fill={RED} />
        <text x={x30 + w + 6} y={y30 + 1} textAnchor="middle" fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={50} fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
