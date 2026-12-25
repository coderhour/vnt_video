import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';

export const SLUG = '2026-12-25-fives-nines-add-the-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const NEVER = 1e9;
const PUR = '#7b61ff';
const ORG = '#f59f0a';
const GRN = '#21c45d';
const RED = '#ef4343';
const PRIM = '#0cc281';
const GTINT = 'rgba(33,196,93,0.30)';
const RTINT = 'rgba(239,67,67,0.26)';
const INK = C.ink;
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------------------------------------------------------------- building blocks
const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, style, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, ...style }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>{children}</div>;
};

const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 52, color, box }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 190, top: y - 60, width: 380, height: 120, borderRadius: 60, background: GRN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', whiteSpace: 'nowrap' }}>
      {value}
    </div>
  );
};

const Bar: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; end?: number }> = ({ x, y, w, h, color, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: color, borderRadius: h / 2, opacity: o }} />;
};

const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x1, x2, y, start, end, color = INK, size = 48, children }) => (
  <>
    <Bar x={x1 + 4} y={y} w={x2 - x1 - 8} h={8} color={color} start={start} end={end} />
    <Lbl x={(x1 + x2) / 2} y={y - size - 14} w={500} center start={start} end={end} size={size} color={color}>{children}</Lbl>
  </>
);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; color?: string; label?: string; lx?: number; ly?: number }> = ({ x1, y1, x2, y2, start, end, color = PUR, label, lx = 0, ly = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 14);
  const ex = x1 + (x2 - x1) * p, ey = y1 + (y2 - y1) * p;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hd = 22;
  const pts = [[ex, ey], [ex - hd * Math.cos(a - 0.45), ey - hd * Math.sin(a - 0.45)], [ex - hd * Math.cos(a + 0.45), ey - hd * Math.sin(a + 0.45)]].map((q) => q.join(',')).join(' ');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={color} strokeWidth={9} strokeLinecap="round" />
        <polygon points={pts} fill={color} />
      </svg>
      {label && <Lbl x={(x1 + x2) / 2 + lx} y={(y1 + y2) / 2 + ly} start={start + 6} end={end} size={52} color={color}>{label}</Lbl>}
    </>
  );
};

// ---------------------------------------------------------------- the number table
type G = { cols: number; n: number; x0: number; y0: number; cw: number; ch: number };
const G5: G = { cols: 5, n: 40, x0: 140, y0: 170, cw: 110, ch: 82 };
const G4: G = { cols: 4, n: 24, x0: 140, y0: 170, cw: 110, ch: 82 };
const ccx = (g: G, n: number) => g.x0 + ((n - 1) % g.cols) * g.cw + g.cw / 2;
const ccy = (g: G, n: number) => g.y0 + Math.floor((n - 1) / g.cols) * g.ch + g.ch / 2;
type M = Record<number, number>;

/** Table of 1..n in rows. g/st/r/pulse map a number to the frame it turns green / gets the starter outline / turns red / pulses. */
const Grid: React.FC<{ g: G; fill: number; gm?: M; st?: M; rm?: M; pulse?: M; gOff?: number; hide?: number }> = ({ g, fill, gm = {}, st = {}, rm = {}, pulse = {}, gOff = NEVER, hide }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.n).map((k) => {
        const n = k + 1;
        const row = Math.floor(k / g.cols);
        const o = ease(f, fill + row * 5, 8) * (hide === undefined ? 1 : 1 - ease(f, hide, 8));
        if (o <= 0) return null;
        const red = f >= (rm[n] ?? NEVER);
        const green = !red && f >= (gm[n] ?? NEVER) && f < gOff;
        const starter = f >= (st[n] ?? NEVER) && f < gOff;
        const pt = pulse[n] ?? NEVER;
        const sc = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pt) / 14)));
        const bg = red ? RTINT : green ? GTINT : '#fff';
        return (
          <div key={n} style={{ position: 'absolute', left: g.x0 + (k % g.cols) * g.cw, top: g.y0 + row * g.ch, width: g.cw - 4, height: g.ch - 4, boxSizing: 'border-box', background: bg, border: starter ? `7px solid ${PRIM}` : `2px solid ${C.line}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: starter ? 900 : 700, color: INK, opacity: o, transform: `scale(${sc})`, zIndex: sc > 1.02 ? 2 : 0 }}>
            {n}
            {red && <span style={{ position: 'absolute', right: 6, top: 0, fontSize: 24, color: RED, fontWeight: 900 }}>✗</span>}
          </div>
        );
      })}
    </>
  );
};

const CellRing: React.FC<{ g: G; n: number; start: number; end?: number; color?: string }> = ({ g, n, start, end, color = PUR }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: ccx(g, n) - g.cw / 2 - 6, top: ccy(g, n) - g.ch / 2 - 6, width: g.cw + 8, height: g.ch + 8, boxSizing: 'border-box', border: `7px solid ${color}`, borderRadius: 22, opacity: o, transform: `scale(${0.9 + 0.1 * o})`, zIndex: 3 }} />;
};

/** frames for the cells s, s+cols, ... (<= max) spread between t0 and t1 */
const colCells = (s: number, t0: number, t1: number, cols = 5, max = 40): M => {
  const cells: number[] = [];
  for (let n = s; n <= max; n += cols) cells.push(n);
  const m: M = {};
  cells.forEach((n, i) => (m[n] = Math.round(t0 + ((t1 - t0) * i) / Math.max(1, cells.length))));
  return m;
};
const works5 = (n: number) => { for (let b = 0; 9 * b <= n; b++) if ((n - 9 * b) % 5 === 0) return true; return false; };
const ALL5 = range(40).map((k) => k + 1);
const GREEN5: M = Object.fromEntries(ALL5.filter(works5).map((n) => [n, -99]));
const ST5: M = Object.fromEntries([5, 9, 18, 27, 36].map((n) => [n, -99]));
const RED5: M = Object.fromEntries(ALL5.filter((n) => !works5(n)).map((n) => [n, -99]));
const redAt = (cells: number[], t0: number, t1: number): M => Object.fromEntries(cells.map((n, i) => [n, Math.round(t0 + ((t1 - t0) * i) / cells.length)]));

// ---------------------------------------------------------------- ring toss
const RingToss: React.FC<{ x: number; y: number; scale?: number; labels?: [string, string]; start?: number; rings?: [number, number]; pulse?: [number, number]; air?: boolean }> = ({ x, y, scale = 1, labels = ['5', '9'], start = -99, rings = [-99, -99], pulse = [NEVER, NEVER], air = false }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const cols = [PUR, ORG];
  const px = [140, 400];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 560, height: 360, transform: `scale(${scale})`, transformOrigin: 'top left', opacity: o }}>
      <div style={{ position: 'absolute', left: 0, top: 250, width: 560, height: 46, borderRadius: 20, background: '#b98a5b' }} />
      {[0, 1].map((i) => {
        const pl = 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse[i]) / 16)));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: px[i] - 14, top: 110, width: 28, height: 146, borderRadius: 14, background: '#8a6a47' }} />
            <div style={{ position: 'absolute', left: px[i] - 62, top: -20, width: 124, height: 124, borderRadius: '50%', background: cols[i], color: '#fff', fontSize: 80, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pl})`, boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{labels[i]}</div>
          </div>
        );
      })}
      {[0, 1].map((i) => {
        const p = ease(f, rings[i], 16);
        if (f < rings[i]) return null;
        return <div key={i} style={{ position: 'absolute', left: px[i] - 80, top: 190 - (1 - p) * 220, width: 160, height: 56, borderRadius: '50%', border: `16px solid ${cols[i]}`, boxSizing: 'border-box', opacity: Math.min(1, p * 3) }} />;
      })}
      {air && <div style={{ position: 'absolute', left: 215, top: 110, width: 150, height: 54, borderRadius: '50%', border: `15px solid ${PUR}`, boxSizing: 'border-box', transform: 'rotate(-18deg)' }} />}
    </div>
  );
};

// ---------------------------------------------------------------- question card + choices
const CH = ['169', '200', '231', '256', '465'];
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; green?: number; red?: number; w?: number; size?: number; dim?: boolean }> = ({ x, y, start, green, red, w = 300, size = 54, dim }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i;
        const isR = red === i;
        const lit = ease(f, start(i), 10);
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 24), top: y, width: w, height: 88, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', opacity: dim ? 0.45 + 0.55 * lit : 1, background: isG ? GRN : isR ? RTINT : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? GRN : isR ? RED : lit > 0.5 && dim ? PUR : C.line}`, transform: `scale(${1 + 0.06 * Math.sin(Math.PI * lit)})` }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ s: Scene; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ s, hl = true, x = 80, y = 100, w = 1760, size = 48 }) => {
  const h = (i: number, t: number) => (hl ? L(s, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      What is the <Hl on={h(0, 0.15)}>sum</Hl> of all positive integers that <Hl on={h(0, 0.5)}>cannot</Hl> be written as <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`5a+9b`} size={size + 6} /></span>, where <Hl on={h(1, 0.2)}>a and b are nonnegative integers</Hl>?
    </div>
  );
};

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0);
  return (
    <>
      <RingToss x={140} y={200} scale={1.3} rings={[L(scene, 0, 0.25), L(scene, 0, 0.6)]} pulse={[L(scene, 0, 0.3), L(scene, 0, 0.62)]} />
      <div style={{ position: 'absolute', left: 1180, top: 190, width: 340, height: 190, borderRadius: 28, background: '#fff', border: '8px solid #333', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.12)', opacity: ease(useCurrentFrame(), t1 - 6, 8) }}>13</div>
      <Lbl x={1635} y={170} w={200} center start={t1 + 8} size={170} color={RED} style={{ transform: 'none' }}>✗</Lbl>
      <Row x={1180} y={470} tex={T`5+5=10`} start={t1 + 40} />
      <Row x={1180} y={560} tex={T`5+9=14`} start={t1 + 56} />
    </>
  );
};

// ---------------------------------------------------------------- question
export const Question: SceneComponent = ({ scene }) => {
  const pill = [0.12, 0.3, 0.48, 0.66, 0.86].map((t) => L(scene, 2, t));
  return (
    <>
      <QCard s={scene} />
      <Lbl x={760} y={430} start={L(scene, 1, 0.55)} size={56} color={PUR}>a, b = 0, 1, 2, 3, …</Lbl>
      <Choices x={80} y={620} start={(i) => pill[i]} dim />
    </>
  );
};

// ---------------------------------------------------------------- asked
export const Asked: SceneComponent = ({ scene }) => {
  const t1 = L(scene, 1, 0);
  const f = useCurrentFrame();
  return (
    <>
      <RingToss x={100} y={160} start={L(scene, 0, 0.0)} rings={[-99, -99]} />
      <Row x={850} y={190} tex={T`a=\text{how many }5\text{s}`} size={56} start={L(scene, 0, 0.2)} end={t1} color={PUR} />
      <Row x={850} y={290} tex={T`b=\text{how many }9\text{s}`} size={56} start={L(scene, 0, 0.45)} end={t1} color={ORG} />
      <Row x={850} y={420} tex={T`a=1,\ b=1\ \to\ 5+9=14`} size={56} start={L(scene, 0, 0.65)} end={t1} />
      <Card x={850} y={560} w={560} start={L(scene, 0, 0.8)} end={t1} color={PUR} size={52}>0 is allowed</Card>
      <div style={{ position: 'absolute', left: 900, top: 190, width: 260, height: 200, borderRadius: 30, background: RTINT, border: `8px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, opacity: ease(f, t1 + 4, 8), transform: `scale(${pop(f, t1 + 4)})` }}>13<span style={{ position: 'absolute', right: 10, top: 0, fontSize: 56, color: RED }}>✗</span></div>
      <Lbl x={1190} y={250} start={t1 + 14} size={72} color={RED}>a gap</Lbl>
      <Card x={850} y={470} w={900} start={L(scene, 1, 0.6)} color={PRIM} size={56}>Goal: add up ALL the gaps</Card>
    </>
  );
};

// ---------------------------------------------------------------- try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard s={scene} hl={false} x={80} y={110} w={1180} size={44} />
    <Choices x={80} y={560} start={() => -99} w={230} size={46} />
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1-table
export const Table1: SceneComponent = ({ scene }) => {
  const t3 = L(scene, 3, 0);
  const cas = [14, 19, 24, 29, 34, 39];
  const gm: M = Object.fromEntries(cas.map((n, i) => [n, L(scene, 2, 0.1 + 0.13 * i)]));
  return (
    <>
      <Grid g={G5} fill={L(scene, 0, 0.2)} gm={gm} gOff={t3 + 20} />
      <CellRing g={G5} n={14} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.05)} />
      <CellRing g={G5} n={19} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.05)} />
      <Arrow x1={ccx(G5, 14) + 30} y1={ccy(G5, 14) + 10} x2={ccx(G5, 19) + 30} y2={ccy(G5, 19) - 10} start={L(scene, 1, 0.4)} end={L(scene, 2, 0.05)} />
      <Lbl x={730} y={350} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.05)} size={64} color={PUR}>+5 = one row down</Lbl>
      <Row x={800} y={200} tex={T`14=5+9`} size={60} start={L(scene, 1, 0.65)} end={L(scene, 2, 0.05)} />
      <Card x={800} y={250} w={1040} start={L(scene, 2, 0.2)} end={t3} color={GRN} size={52}>14 works, so everything below it works</Card>
      <Card x={800} y={400} w={950} start={t3 + 30} color={PRIM} size={54}>starter = first number that works</Card>
    </>
  );
};

// ---------------------------------------------------------------- sol1-starters
export const Starters: SceneComponent = ({ scene }) => {
  const gm: M = {
    ...colCells(5, L(scene, 1, 0.3), L(scene, 1, 0.95)),
    ...colCells(9, L(scene, 2, 0.35), L(scene, 2, 0.6)),
    ...colCells(18, L(scene, 2, 0.7), L(scene, 2, 0.95)),
    ...colCells(27, L(scene, 3, 0.15), L(scene, 3, 0.4)),
    ...colCells(36, L(scene, 3, 0.55), L(scene, 3, 0.7)),
  };
  const st: M = { 5: L(scene, 1, 0.55), 9: L(scene, 2, 0.3), 18: L(scene, 2, 0.65), 27: L(scene, 3, 0.1), 36: L(scene, 3, 0.5) };
  const t4 = L(scene, 4, 0);
  const col1 = ease(useCurrentFrame(), L(scene, 4, 0.7), 10);
  const nines = [['0 nines', '5'], ['1 nine', '4'], ['2 nines', '3'], ['3 nines', '2'], ['4 nines', '1']];
  return (
    <>
      <Grid g={G5} fill={-99} gm={gm} st={st} />
      <Row x={800} y={170} tex={T`\text{nines: }0,\ 9,\ 18,\ 27,\ 36`} size={56} start={L(scene, 0, 0.3)} />
      <Arrow x1={ccx(G5, 5) + 42} y1={ccy(G5, 5)} x2={ccx(G5, 10) + 42} y2={ccy(G5, 10)} start={L(scene, 0, 0.2)} end={L(scene, 1, 0.1)} label="+5" lx={30} />
      <Arrow x1={ccx(G5, 9) - 20} y1={ccy(G5, 9) + 20} x2={ccx(G5, 18) + 30} y2={ccy(G5, 18) - 28} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} color={ORG} />
      <CellRing g={G5} n={9} color={ORG} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} />
      <CellRing g={G5} n={18} color={ORG} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} />
      <Lbl x={800} y={300} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} size={52} color={ORG}>9 → 18 is +9</Lbl>
      <Lbl x={ccx(G5, 5)} y={112} w={420} center start={L(scene, 1, 0.8)} size={48} color={PRIM}>no gaps</Lbl>
      {nines.map(([a, b], i) => (
        <Row key={i} x={800} y={290 + i * 76} tex={T`\text{${a} }\to\ \text{col }${b}`} size={54} start={t4 + 10 + i * 8} color={i === 4 ? PRIM : INK} />
      ))}
      <div style={{ position: 'absolute', left: G5.x0 - 8, top: G5.y0 - 8, width: G5.cw + 8, height: G5.ch * 8 + 8, boxSizing: 'border-box', border: `8px solid ${PUR}`, borderRadius: 20, opacity: col1 * (1 - ease(useCurrentFrame(), L(scene, 5, 0), 8)) }} />
      <Row x={800} y={700} tex={T`5\text{ nines}=45=\text{nine }5\text{s}\ \to\ \text{col }5`} size={54} start={L(scene, 5, 0.25)} color={PUR} />
    </>
  );
};

// ---------------------------------------------------------------- sol1-gaps
export const Gaps: SceneComponent = ({ scene }) => {
  const rm: M = {
    ...redAt([4], L(scene, 0, 0.55), L(scene, 0, 0.9)),
    ...redAt([3, 8, 13], L(scene, 1, 0.1), L(scene, 1, 0.55)),
    ...redAt([2, 7, 12, 17, 22], L(scene, 2, 0.1), L(scene, 2, 0.85)),
    ...redAt([1, 6, 11, 16, 21, 26, 31], L(scene, 3, 0.1), L(scene, 3, 0.9)),
  };
  const f = useCurrentFrame();
  const t13 = L(scene, 1, 0.6);
  return (
    <>
      <Grid g={G5} fill={-99} gm={GREEN5} st={ST5} rm={rm} pulse={{ 13: t13 }} />
      <Row x={800} y={190} tex={T`4`} size={56} color={RED} start={L(scene, 0, 0.7)} />
      <Row x={800} y={280} tex={T`3,\ 8,\ 13`} size={56} color={RED} start={L(scene, 1, 0.3)} />
      <Row x={800} y={370} tex={T`2,\ 7,\ 12,\ 17,\ 22`} size={56} color={RED} start={L(scene, 2, 0.4)} />
      <Row x={800} y={460} tex={T`1,\ 6,\ 11,\ 16,\ 21,\ 26,\ 31`} size={56} color={RED} start={L(scene, 3, 0.4)} />
      <div style={{ position: 'absolute', left: 1500, top: 180, width: 250, height: 120, borderRadius: 24, background: '#fff', border: '7px solid #333', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontSize: 70, fontWeight: 900, opacity: ease(f, t13 + 4, 8) }}>13<span style={{ color: RED }}>✗</span></div>
    </>
  );
};

// ---------------------------------------------------------------- sol1-sum
export const Sum1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.25), tm = L(scene, 0, 0.6);
  const t2 = L(scene, 2, 0), reveal = endOf(scene, 4);
  const mv = ease(f, tm, 22);
  const bx = 800, u = 18;
  const bar = (n: number, y: number, w: number, c: string) => (
    <>
      <div style={{ position: 'absolute', left: bx, top: y, width: w * u, height: 44, background: c, borderRadius: 10, opacity: ease(f, t0, 8) * (1 - ease(f, t2, 8)) }} />
      <Lbl x={bx - 70} y={y - 4} w={60} center start={t0} end={t2} size={48} color={RED}>{n}</Lbl>
    </>
  );
  return (
    <>
      <Grid g={G5} fill={-99} gm={GREEN5} st={ST5} rm={RED5} />
      {bar(3, 190, 3 + 5 * mv, RED)}
      {bar(8, 260, 8, RED)}
      {bar(13, 330, 13 - 5 * mv, RED)}
      <div style={{ position: 'absolute', left: bx + (13 - 5 * mv) * u, top: 330 + (190 - 330) * mv, width: 5 * u, height: 44, background: PUR, borderRadius: 10, opacity: ease(f, tm - 2, 6) * (1 - ease(f, tm + 26, 6)) }} />
      <Lbl x={bx + 340} y={190} start={tm + 26} end={t2} size={56} color={PUR}>all three = 8</Lbl>
      <Row x={800} y={420} tex={T`\text{sum}=\text{middle}\times\text{how many}`} size={56} start={L(scene, 1, 0.3)} end={t2} />
      <CellRing g={G5} n={8} start={L(scene, 2, 0.05)} end={L(scene, 2, 0.5)} />
      <CellRing g={G5} n={12} start={L(scene, 2, 0.5)} end={L(scene, 3, 0)} />
      <CellRing g={G5} n={16} start={L(scene, 3, 0.05)} end={L(scene, 4, 0)} />
      <Row x={780} y={190} tex={T`3+8+13=8\times3=24`} size={56} start={L(scene, 2, 0.1)} />
      <Row x={780} y={280} tex={T`2+7+12+17+22=12\times5=60`} size={56} start={L(scene, 2, 0.55)} />
      <Row x={780} y={370} tex={T`1+6+11+16+21+26+31`} size={56} start={L(scene, 3, 0.15)} />
      <Row x={840} y={450} tex={T`=16\times7=112`} size={56} start={L(scene, 3, 0.55)} />
      <Row x={780} y={555} tex={T`4+24+60+112=200`} size={64} start={L(scene, 4, 0.64)} box={GRN} />
      <Badge x={1400} y={775} value="200 · B" start={reveal} />
      <Confetti x={1400} y={775} start={reveal} seed={3} />
      <Chime start={reveal} />
    </>
  );
};

// ---------------------------------------------------------------- sol2-stop
const SX = (n: number) => 160 + (n - 26) * 100;
export const Stop2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = L(scene, 5, 0);
  const g: M = {};
  [32, 33, 34, 35, 36].forEach((n, i) => (g[n] = L(scene, 1, 0.3 + 0.14 * i)));
  [37, 38, 39, 40, 41].forEach((n, i) => (g[n] = L(scene, 2, 0.6 + 0.07 * i)));
  const work: [number, string][] = [[32, '32=5+27'], [33, '33=15+18'], [34, '34=25+9'], [35, '35=7\\times5'], [36, '36=4\\times9']];
  const t3 = L(scene, 3, 0), t4 = L(scene, 4, 0);
  const lastGap = f >= L(scene, 4, 0.6);
  return (
    <>
      <Card x={160} y={130} w={460} start={L(scene, 0, 0.2)} color={PUR} size={52}>all numbers</Card>
      <Lbl x={640} y={140} start={L(scene, 0, 0.45)} size={64}>−</Lbl>
      <Card x={700} y={130} w={620} start={L(scene, 0, 0.5)} color={GRN} size={52}>numbers that work</Card>
      <Lbl x={1345} y={140} start={L(scene, 0, 0.75)} size={64}>=</Lbl>
      <Card x={1420} y={130} w={280} start={L(scene, 0, 0.8)} color={RED} size={52}>gaps</Card>
      {range(16).map((k) => {
        const n = 26 + k;
        const green = f >= (g[n] ?? NEVER);
        const isLast = n === 31 && lastGap;
        return (
          <div key={n} style={{ position: 'absolute', left: SX(n), top: 410, width: 96, height: 100, boxSizing: 'border-box', background: isLast ? RTINT : green ? GTINT : '#fff', border: `3px solid ${isLast ? RED : C.line}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: INK, opacity: ease(f, L(scene, 0, 0.9), 10) }}>{n}</div>
        );
      })}
      {work.map(([n, tex], i) => (
        <Row key={n} x={i < 3 ? 160 : 760} y={570 + (i % 3) * 70} tex={tex} size={52} start={L(scene, 1, 0.3 + 0.14 * i)} end={t3} />
      ))}
      <Brace x1={SX(32)} x2={SX(37)} y={360} start={L(scene, 2, 0.15)} end={t3} color={GRN}>5 in a row</Brace>
      <Brace x1={SX(37)} x2={SX(42)} y={360} start={L(scene, 2, 0.55)} end={t3} color={PUR}>+5, +5, … → all</Brace>
      <div style={{ position: 'absolute', left: SX(31) - 6, top: 404, width: 108, height: 112, boxSizing: 'border-box', border: `7px solid ${PUR}`, borderRadius: 20, opacity: win(f, t3 + 4) }} />
      {[0, 9, 18, 27].map((k, i) => (
        <div key={k}>
          <Row x={160} y={570 + i * 66} tex={T`31-${k}=${31 - k}`} size={52} start={L(scene, 3, 0.35 + 0.15 * i)} />
          <Lbl x={560} y={576 + i * 66} start={t4 + 6 + i * 10} size={48} color={RED}>✗</Lbl>
        </div>
      ))}
      <Lbl x={640} y={580} start={t4 + 50} end={t5} size={48} color={RED}>none is a multiple of 5</Lbl>
      <Lbl x={SX(31) + 48} y={330} w={300} center start={L(scene, 4, 0.6)} size={52} color={RED}>last gap</Lbl>
      <Row x={900} y={570} tex={T`5\times9-5-9=31`} size={60} start={t5 + 6} box={PRIM} />
      <Lbl x={900} y={710} start={L(scene, 5, 0.5)} size={48} color={C.muted}>two sizes with no common factor</Lbl>
    </>
  );
};

// ---------------------------------------------------------------- sol2-sum
export const Sum2: SceneComponent = ({ scene }) => {
  const reveal = endOf(scene, 5);
  return (
    <>
      <Grid g={G5} fill={-99} gm={GREEN5} st={ST5} rm={RED5} />
      <Row x={780} y={160} tex={T`1+2+\dots+31=31\times\textcolor{#7b61ff}{16}=496`} size={52} start={L(scene, 0, 0.3)} />
      <Row x={780} y={230} tex={T`\text{0 nines: }5+10+\dots+30=105`} size={50} start={L(scene, 1, 0.3)} />
      <Row x={780} y={300} tex={T`\text{1 nine: }9+14+19+24+29=95`} size={50} start={L(scene, 2, 0.3)} />
      <Row x={780} y={370} tex={T`\text{2 nines: }18+23+28=69`} size={50} start={L(scene, 3, 0.2)} />
      <Row x={780} y={440} tex={T`\text{3 nines: }27`} size={50} start={L(scene, 3, 0.7)} />
      <Row x={780} y={510} tex={T`105+95+69+27=296`} size={52} start={L(scene, 4, 0.3)} />
      <Row x={780} y={600} tex={T`496-296=200`} size={60} start={L(scene, 5, 0.6)} box={GRN} />
      <Badge x={1640} y={655} value="200 · B" start={reveal} />
      <Confetti x={1640} y={655} start={reveal} seed={4} />
      <Chime start={reveal} />
      <Card x={780} y={722} w={1000} start={L(scene, 6, 0.3)} color={PRIM} size={48}>Double-check: two ways, same answer</Card>
    </>
  );
};

// ---------------------------------------------------------------- traps
const NL = (n: number) => 150 + (n - 1) * 52;
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0);
  const idx = [0, 2, 3, 3, 4];
  let cur = 0;
  idx.forEach((_, i) => { if (f >= L(scene, i, 0)) cur = i; });
  const gaps = [1, 2, 3, 4, 6, 7, 8, 11, 12, 13, 16, 17, 21, 22, 26, 31];
  return (
    <>
      <Choices x={80} y={120} start={() => -99} green={1} red={idx[cur]} w={300} size={54} />
      <Card x={160} y={250} w={900} start={L(scene, 0, 0.3)} end={L(scene, 1, 0)} color={RED} size={60}>200 − 31 = 169</Card>
      <Card x={160} y={250} w={900} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)} color={RED} size={60}>200 + 31 = 231</Card>
      <Card x={160} y={250} w={900} start={L(scene, 2, 0.3)} end={t4} color={RED} size={60}>16 gaps × 16 = 256</Card>
      {gaps.map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: NL(n) - (n === 16 ? 24 : 17), top: n === 16 ? 484 : 490, width: n === 16 ? 48 : 34, height: n === 16 ? 48 : 34, borderRadius: '50%', background: RED, border: n === 16 ? `6px solid ${PUR}` : 'none', boxSizing: 'border-box', opacity: ease(f, L(scene, 3, 0.1 + 0.05 * i), 6) * (1 - ease(f, t4, 8)) }} />
      ))}
      {[1, 16, 31].map((n) => (
        <Lbl key={n} x={NL(n)} y={540} w={100} center start={L(scene, 3, 0.1)} end={t4} size={48} color={n === 16 ? PUR : C.muted}>{n}</Lbl>
      ))}
      <Brace x1={NL(1)} x2={NL(15)} y={660} start={L(scene, 3, 0.45)} end={t4} color={RED}>10 below 16</Brace>
      <Brace x1={NL(17)} x2={NL(31)} y={660} start={L(scene, 3, 0.7)} end={t4} color={RED}>5 above 16</Brace>
      <Card x={160} y={250} w={900} start={t4 + 6} color={RED} size={60}>1 + 2 + … + 30 = 465</Card>
      {[5, 9, 10].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 200 + i * 150, top: 420, width: 130, height: 110, boxSizing: 'border-box', borderRadius: 18, background: GTINT, border: `4px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(f, L(scene, 4, 0.4 + 0.12 * i), 8) }}>{n}<span style={{ color: GRN, fontSize: 36, marginLeft: 6 }}>✓</span></div>
      ))}
      <Lbl x={680} y={450} start={L(scene, 4, 0.8)} size={50} color={GRN}>these work, but 465 adds them</Lbl>
    </>
  );
};

// ---------------------------------------------------------------- variant / try2
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <RingToss x={150} y={260} scale={1.2} labels={['4', '7']} start={-99} rings={[L(scene, 0, 0.3), L(scene, 0, 0.6)]} pulse={[L(scene, 0, 0.35), L(scene, 0, 0.65)]} />
    <Card x={860} y={260} w={1000} start={L(scene, 1, 0.1)} color={PUR} size={50}>Sum of all positive integers<br />that cannot be written as <Tex tex={T`4a+7b`} size={56} /> = ?</Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <RingToss x={100} y={190} labels={['4', '7']} start={-99} rings={[-99, -99]} />
    <Card x={80} y={620} w={1100} start={-99} color={PUR} size={46}>Sum of all impossible totals with <Tex tex={T`4a+7b`} size={52} /> = ?</Card>
    <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- variant-answer
export const VAnswer: SceneComponent = ({ scene }) => {
  const reveal = endOf(scene, 5);
  const gm: M = { ...colCells(4, L(scene, 0, 0.55), L(scene, 0, 0.95), 4, 24), ...colCells(7, L(scene, 1, 0.45), L(scene, 1, 0.6), 4, 24), ...colCells(14, L(scene, 1, 0.6), L(scene, 1, 0.8), 4, 24), ...colCells(21, L(scene, 1, 0.8), L(scene, 1, 0.95), 4, 24) };
  const st: M = { 4: L(scene, 0, 0.55), 7: L(scene, 1, 0.4), 14: L(scene, 1, 0.55), 21: L(scene, 1, 0.75) };
  const rm: M = { ...redAt([3], L(scene, 2, 0.05), L(scene, 2, 0.1)), ...redAt([2, 6, 10], L(scene, 2, 0.45), L(scene, 2, 0.9)), ...redAt([1, 5, 9, 13, 17], L(scene, 3, 0.1), L(scene, 3, 0.9)) };
  return (
    <>
      <Grid g={G4} fill={L(scene, 0, 0.1)} gm={gm} st={st} rm={rm} />
      <CellRing g={G4} n={6} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} />
      <CellRing g={G4} n={9} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)} />
      <Row x={760} y={190} tex={T`3`} size={56} color={RED} start={L(scene, 2, 0.15)} />
      <Row x={760} y={280} tex={T`2+6+10=6\times3=18`} size={56} start={L(scene, 4, 0.1)} />
      <Row x={760} y={370} tex={T`1+5+9+13+17=9\times5=45`} size={56} start={L(scene, 4, 0.5)} />
      <Row x={760} y={500} tex={T`3+18+45=66`} size={64} start={L(scene, 5, 0.55)} box={GRN} />
      <Badge x={1400} y={720} value="66" start={reveal} />
      <Confetti x={1400} y={720} start={reveal} seed={5} />
      <Chime start={reveal} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SceneComponent = ({ scene }) => {
  const pulse: M = {};
  [5, 9, 18, 27, 36].forEach((n, i) => (pulse[n] = L(scene, 0, 0.5 + 0.08 * i)));
  Object.keys(RED5).forEach((k, i) => (pulse[+k] = L(scene, 1, 0.1 + 0.015 * i)));
  Object.keys(GREEN5).forEach((k, i) => { if (pulse[+k] === undefined) pulse[+k] = L(scene, 1, 0.5 + 0.01 * i); });
  return (
    <>
      <Grid g={G5} fill={-99} gm={GREEN5} st={ST5} rm={RED5} pulse={pulse} hide={L(scene, 2, 0.05)} />
      <Brace x1={G5.x0} x2={G5.x0 + 5 * G5.cw} y={140} start={L(scene, 0, 0.1)} color={PUR}>rows of 5</Brace>
      <Lbl x={780} y={260} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} size={56} color={PRIM}>starter = first that works</Lbl>
      <Lbl x={780} y={380} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} size={56} color={RED}>above the starter: gap ✗</Lbl>
      <Lbl x={780} y={470} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} size={56} color={GRN}>starter and below: works ✓</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': Table1,
  'sol1-starters': Starters,
  'sol1-gaps': Gaps,
  'sol1-sum': Sum1,
  'sol2-stop': Stop2,
  'sol2-sum': Sum2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: ring toss with a 5-point and a 9-point peg, one ring on each and one in the air. No total, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Can You', <span key="b" style={{ whiteSpace: 'nowrap' }}>Hit <span style={{ color: RED }}>13?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 440 }}>
      <RingToss x={0} y={30} scale={1.12} rings={[-99, -99]} air />
    </div>
  </ThumbFrame>
);
