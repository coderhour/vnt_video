import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-force-three-or-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const OUT = '#cfd4e2';

/** Frame near the end of line i (answer chimes go here, after the spoken number). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the number board ----------
type BoardProps = {
  n: number; a?: number; b?: number; cols?: number; x: number; y: number; scale?: number; step?: number; size?: number; font?: number;
  gAt?: (k: number) => number; vAt?: (k: number) => number; gOff?: (k: number) => number; settle?: number;
  gone?: (k: number) => number; pulse?: (k: number) => number; dim?: (k: number, f: number) => number; ring?: (k: number) => boolean;
  fromCols?: number; moveAt?: number;
};
const Board: React.FC<BoardProps> = ({
  n, a = 3, b = 5, cols = 10, x, y, scale = 1, step = 110, size = 100, font = 52,
  gAt = () => INF, vAt = () => INF, gOff = () => INF, settle = INF, gone = () => INF, pulse = () => INF, dim = () => 1, ring = () => false, fromCols, moveAt = 0,
}) => {
  const f = useCurrentFrame();
  const m = fromCols ? ease(f, moveAt, 30) : 1;
  const pos = (k: number, c: number) => [((k - 1) % c) * step, Math.floor((k - 1) / c) * step];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
      {Array.from({ length: n }, (_, i) => i + 1).map((k) => {
        const [px, py] = pos(k, cols);
        const [qx, qy] = fromCols ? pos(k, fromCols) : [px, py];
        const g = k % a === 0 && f >= gAt(k) && f < gOff(k);
        const v = k % b === 0 && f >= vAt(k);
        const hit = g || v;
        const t0 = Math.max(g ? gAt(k) : -INF, v ? vAt(k) : -INF);
        const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(k)) / 26)));
        const flash = hit ? 0.15 * (1 - ease(f, t0, 10)) : 0;
        const gn = f >= gone(k);
        const bg = g && v ? `linear-gradient(135deg, ${GRN} 50%, ${VIO} 50%)` : g ? GRN : v ? VIO : f >= settle ? '#fff' : NEU;
        return (
          <div key={k} style={{ position: 'absolute', left: qx + (px - qx) * m, top: qy + (py - qy) * m, width: size, height: size, boxSizing: 'border-box', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: font, fontWeight: 900, background: bg, color: hit ? '#fff' : C.ink, border: hit ? '4px solid transparent' : `4px solid ${pl > 0.05 ? AMB : ring(k) ? RED : OUT}`,
            opacity: (gn ? 0.14 : 1) * dim(k, f), transform: `scale(${1 + 0.2 * pl + flash})`, zIndex: pl > 0.05 ? 2 : 1, boxShadow: hit ? '0 3px 10px rgba(30,40,80,0.16)' : 'none' }}>
            {k}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the tray ----------
type Kind = 'miss' | 'g' | 'v' | 'gv';
type Item = { start: number; kind: Kind; drop?: boolean };
const miniBg = (k: Kind) => (k === 'g' ? GRN : k === 'v' ? VIO : k === 'gv' ? `linear-gradient(135deg, ${GRN} 50%, ${VIO} 50%)` : '#fff');
const Tray: React.FC<{ x: number; y: number; h?: number; items: Item[]; label: (n: number) => string; color?: string; end?: number }> = ({ x, y, h = 440, items, label, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cnt = items.filter((it) => f >= it.start).length;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 616, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${C.line}`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: 1 - ease(f, end - 7, 7) }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 56, fontWeight: 900, color }}>{label(cnt)}</div>
      {items.map((it, i) => {
        if (f < it.start) return null;
        const p = it.drop ? 1 - pop(f, it.start) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 20 + (i % 8) * 72, top: 110 + Math.floor(i / 8) * 72 - p * 140, width: 64, height: 64, boxSizing: 'border-box', borderRadius: 14, background: miniBg(it.kind), border: it.kind === 'miss' ? `4px solid ${OUT}` : 'none', opacity: ease(f, it.start, 5), boxShadow: it.kind === 'miss' ? 'none' : '0 2px 6px rgba(30,40,80,0.18)' }} />
        );
      })}
    </div>
  );
};
const misses = (n: number, s0: number, s1: number, k = 0): Item[] => Array.from({ length: n }, (_, i) => ({ start: Math.round(s0 + ((s1 - s0) * i) / Math.max(1, n - 1)), kind: 'miss' as Kind, drop: false })).slice(k);
const isHit = (k: number, a: number, b: number) => k % a === 0 || k % b === 0;

// ---------- the question card ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; hi: number; lo: number; a: number; b: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, hi, a, b, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      Different whole numbers are chosen from 1 to {hi}. What is the {mk(m2, 'fewest')} numbers that must be chosen to be sure that one of them is {mk(m1, `a multiple of ${a} or a multiple of ${b}`)}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {['24', '27', '28', '34', '41'].map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})` }}>{c}</div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => (
  <>
    <Board n={50} x={60} y={190} pulse={(k) => 10 + k * 3} />
    <Tray x={1240} y={190} h={540} items={[]} label={() => 'picks: ?'} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const k = ease(f, L(1, 0.1), 26);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => L(3, t));
  return (
    <>
      <Board n={50} x={60} y={190 + 320 * k} scale={1 - 0.5 * k} />
      <Tray x={1240} y={190} h={540} items={[]} label={() => 'picks: ?'} end={L(1, 0.1) + 12} />
      <QCard w={1800} sz={46} hi={50} lo={1} a={3} b={5} start={L(1, 0.1)} m1={L(2, 0.55)} m2={L(2, 0.08)} />
      <ChoiceRow x={60} y={392} size={60} start={L(1, 0.3)} pulses={pulses} />
      <Chip x={680} y={600} start={L(1, 0.6)} color={GRN} size={56}>1 to 50</Chip>
      <Chip x={680} y={700} start={L(2, 0.12)} color={VIO} size={56}>fewest = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Board n={50} x={60} y={190} gAt={(k) => (k === 3 ? L(0, 0.15) : INF)} gOff={(k) => (k === 3 ? L(1) : INF)} />
      <Chip x={1240} y={230} start={L(0, 0.2)} end={L(1)} color={AMB} size={64}>lucky!</Chip>
      <Label x={1240} y={400} center={false} size={56} color={RED} start={L(0, 0.7)} end={L(1)}>but lucky is not sure</Label>
      <Chip x={1240} y={300} start={L(1, 0.45)} color={VIO} size={60}>no matter which</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} hi={50} lo={1} a={3} b={5} />
    <ChoiceRow x={60} y={430} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const aT = (k: number) => L(2, 0.15) + (k / 3 - 1) * 6;
  const bT = (k: number) => L(3, 0.15) + (k / 5 - 1) * 12;
  const tr: Item[] = [{ start: L(0, 0.5), kind: 'miss' }, { start: L(0, 0.65), kind: 'miss' }, { start: L(0, 0.8), kind: 'miss' }];
  const p1 = [1, 2, 4];
  return (
    <>
      <Board n={50} x={60} y={190} settle={L(3, 0.95)}
        gAt={(k) => (k <= 48 ? aT(k) : INF)} vAt={(k) => bT(k)}
        pulse={(k) => (p1.includes(k) ? L(0, 0.5 + 0.15 * p1.indexOf(k)) : [15, 30, 45].includes(k) ? L(4, 0.25 + 0.15 * (k / 15 - 1)) : !isHit(k, 3, 5) ? L(6, 0.55) : INF)} />
      <Tray x={1240} y={190} h={300} items={tr} label={(n) => `picks: ${n}`} end={L(1)} />
      <Win from={L(1)} to={L(2)}>
        <div style={{ position: 'absolute', left: 1240, top: 200, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${OUT}` }} />
        <Label x={1370} y={225} center={false} size={56} start={L(1, 0.35)}>miss</Label>
        <div style={{ position: 'absolute', left: 1240, top: 340, width: 100, height: 100, boxSizing: 'border-box', borderRadius: 20, background: `linear-gradient(135deg, ${GRN} 50%, ${VIO} 50%)` }} />
        <Label x={1370} y={365} center={false} size={56} start={L(1, 0.65)}>hit</Label>
      </Win>
      <Eq x={1240} y={200} start={L(2, 0.3)} tex={T`3 \times 16 = 48`} color={GRN} />
      <Chip x={1620} y={192} start={L(2, 0.65)} color={GRN} size={56}>16</Chip>
      <Eq x={1240} y={330} start={L(3, 0.25)} tex={T`5 \times 10 = 50`} color={VIO} />
      <Chip x={1620} y={322} start={L(3, 0.6)} color={VIO} size={56}>10</Chip>
      <Label x={1240} y={450} center={false} size={50} color={AMB} start={L(4, 0.7)}>both lists: counted twice</Label>
      <Eq x={1240} y={540} start={L(5, 0.15)} tex={T`16 + 10 - 3 = 23`} />
      <Eq x={1240} y={650} start={L(6, 0.15)} tex={T`50 - 23 = 27`} color={RED} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const missList = Array.from({ length: 50 }, (_, i) => i + 1).filter((k) => !isHit(k, 3, 5));
  const s0 = L(0, 0.25), s1 = L(0, 0.9);
  const startOf = (k: number) => Math.round(s0 + ((s1 - s0) * missList.indexOf(k)) / (missList.length - 1));
  const end = lineEnd(scene, 3);
  const items: Item[] = [...missList.map((k) => ({ start: startOf(k), kind: 'miss' as Kind })), { start: L(3, 0.1), kind: 'g' as Kind, drop: true }];
  return (
    <>
      <Board n={50} x={60} y={190} settle={0} gAt={() => 0} vAt={() => 0} gone={(k) => (!isHit(k, 3, 5) ? startOf(k) : k === 3 ? L(3, 0.1) : INF)} />
      <Tray x={1240} y={190} h={440} items={items} label={(n) => `picks: ${n}`} color={f >= L(3, 0.1) ? OK : C.ink} />
      <Label x={60} y={770} center={false} size={50} color={OK} start={L(1, 0.15)} end={L(2)}>no misses left</Label>
      <Win from={L(2)} to={L(3)}>
        <Eq x={1240} y={650} start={L(2, 0.25)} tex={T`27 + 1 = ?`} />
      </Win>
      <Eq x={1240} y={650} start={L(3, 0.1)} tex={T`27 + 1 = 28`} color={OK} />
      <Chip x={60} y={770} start={L(3, 0.35)} color={OK} size={56}>Choice C ✓</Chip>
      {f >= end && <Confetti x={1550} y={430} start={end} seed={5} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: blocks of fifteen ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const missRow = [1, 2, 4, 7, 8, 11, 13, 14];
  const rev = (k: number) => (k <= 15 ? 0 : k <= 30 ? L(2, 0.45) : k <= 45 ? L(3, 0.1) : L(4, 0.05));
  const extra = [46, 47, 49];
  return (
    <>
      <Board n={50} cols={15} fromCols={10} moveAt={L(0, 0.05)} x={60} y={190} size={100} font={50} step={112} settle={0} gAt={() => 0} vAt={() => 0}
        dim={(k, f) => (k <= 15 ? 1 : 0.2 + 0.8 * ease(f, rev(k), 12))}
        pulse={(k) => (missRow.includes(k) ? L(1, 0.12 + 0.09 * missRow.indexOf(k)) : extra.includes(k) ? L(4, 0.15 + 0.15 * extra.indexOf(k)) : INF)} />
      <Chip x={60} y={680} start={L(1, 0.85)} end={L(3)} color={AMB} size={56}>8 misses</Chip>
      <Chip x={640} y={680} start={L(2, 0.2)} end={L(3)} color={VIO} size={56}>+ 15</Chip>
      <Label x={860} y={690} center={false} size={50} start={L(2, 0.5)} end={L(3)}>miss to miss, hit to hit</Label>
      <Eq x={60} y={680} start={L(3, 0.35)} end={L(5)} tex={T`3 \times 8 = 24`} color={RED} />
      <Chip x={700} y={690} start={L(4, 0.6)} end={L(5)} color={AMB} size={56}>+ 3</Chip>
      <Eq x={60} y={680} start={L(5, 0.1)} end={L(6)} tex={T`24 + 3 = 27`} color={RED} />
      <Eq x={700} y={680} start={L(5, 0.6)} end={L(6)} tex={T`27 + 1 = 28`} color={OK} />
      <Win from={L(6)}>
        <div style={{ position: 'absolute', left: 60, top: 680, boxSizing: 'border-box', background: C.card, border: `5px solid ${VIO}`, borderRadius: 28, padding: '14px 40px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>Long list? One block does the work.</div>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hits23: Item[] = Array.from({ length: 23 }, (_, i) => ({ start: Math.round(L(1, 0.1) + i * 2), kind: (i < 13 ? 'g' : i < 20 ? 'v' : 'gv') as Kind }));
  return (
    <>
      <Win from={0} to={L(1)}>
        <Tray x={60} y={190} h={440} items={misses(27, L(0, 0.05), L(0, 0.5))} label={(n) => `picks: ${n}`} />
        <Chip x={800} y={220} start={L(0, 0.1)} color={RED} size={110}>27</Chip>
        <Label x={800} y={400} center={false} size={56} start={L(0, 0.4)}>all misses, no hit yet</Label>
        <Chip x={800} y={500} start={L(0, 0.75)} color={OK} soft size={56}>one more pick</Chip>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Tray x={60} y={190} h={370} items={hits23} label={(n) => `hits: ${n}`} />
        <Eq x={800} y={220} start={L(1, 0.5)} tex={T`23 + 1 = 24`} color={RED} size={72} />
        <Chip x={800} y={380} start={L(2, 0.1)} color={RED} soft size={52}>✗ counts the hits</Chip>
        <Chip x={800} y={490} start={L(2, 0.6)} color={OK} soft size={52}>✓ run out of misses</Chip>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Board n={50} x={60} y={190} scale={0.6} settle={0} gAt={() => 0} ring={(k) => k % 5 === 0 && k % 3 !== 0} />
        <Eq x={780} y={230} start={L(3, 0.2)} tex={T`50 - 16 = 34`} color={RED} size={72} />
        <Label x={780} y={380} center={false} size={50} start={L(3, 0.55)}>forgets the multiples of 5</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Board n={50} x={60} y={190} scale={0.6} settle={0} vAt={() => 0} ring={(k) => k % 3 === 0 && k % 5 !== 0} />
        <Eq x={780} y={210} start={L(4, 0.3)} tex={T`50 - 10 = 40`} color={RED} size={72} />
        <Eq x={780} y={330} start={L(4, 0.65)} tex={T`40 + 1 = 41`} color={RED} size={72} />
      </Win>
      <Chip x={960} y={260} center start={L(5, 0.1)} color={OK} soft size={72}>41 picks: enough</Chip>
      <Chip x={960} y={400} center start={L(5, 0.55)} color={RED} soft size={72}>but not the fewest</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Board n={40} a={2} b={7} x={60} y={260} />
      <Chip x={1240} y={300} start={L(0, 0.35)} color={GRN} size={56}>1 to 40</Chip>
      <Chip x={1240} y={420} start={L(1, 0.4)} color={VIO} size={52}>multiple of 2 or 7</Chip>
      <Chip x={1240} y={540} start={L(1, 0.8)} color={AMB} size={56}>fewest = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 250, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Different whole numbers are chosen from 1 to 40. What is the fewest numbers that must be chosen to be sure that one of them is a multiple of 2 or a multiple of 7?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  const aT = (k: number) => L(0, 0.12) + (k / 2 - 1) * 4;
  const bT = (k: number) => L(0, 0.58) + (k / 7 - 1) * 8;
  return (
    <>
      <Board n={40} a={2} b={7} x={60} y={200} settle={L(0, 0.95)} gAt={aT} vAt={bT}
        pulse={(k) => (!isHit(k, 2, 7) ? L(1, 0.7) : INF)} />
      <Win from={0} to={L(1)}>
        <Chip x={1240} y={210} start={L(0, 0.35)} color={GRN} size={46}>20 multiples of 2</Chip>
        <Chip x={1240} y={310} start={L(0, 0.7)} color={VIO} size={46}>5 multiples of 7</Chip>
        <Label x={1240} y={410} center={false} size={46} color={AMB} start={L(0, 0.85)}>14 and 28: both</Label>
      </Win>
      <Eq x={1240} y={200} start={L(1, 0.1)} tex={T`20 + 5 - 2 = 23`} />
      <Eq x={1240} y={320} start={L(1, 0.55)} tex={T`40 - 23 = 17`} color={RED} />
      <Win from={L(2)} to={L(3)}>
        <Eq x={1240} y={450} start={L(2, 0.3)} tex={T`17 + 1 = ?`} />
      </Win>
      <Eq x={1240} y={450} start={L(3, 0.1)} tex={T`17 + 1 = 18`} color={OK} />
      <Chip x={1240} y={580} start={L(3, 0.1)} color={OK} size={110}>18</Chip>
      {f >= end && <Confetti x={1550} y={650} start={end} seed={9} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const items: Item[] = [...misses(27, L(0, 0.15), L(0, 0.7)), { start: L(1, 0.25), kind: 'gv', drop: true }];
  return (
    <>
      <Tray x={652} y={170} h={440} items={items} label={() => 'count the misses'} />
      <Chip x={960} y={660} center start={L(1, 0.5)} color={OK} size={56}>+ 1 more pick: a hit</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-count': Count,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): neutral number tiles and a tray with "?". No colors, no counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Luck', <span key="a" style={{ color: RED }}>Isn't</span>, <span key="b" style={{ color: RED }}>Enough</span>]}>
    <div style={{ width: 660, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>
      <div style={{ width: 590, display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {Array.from({ length: 20 }, (_, i) => (
          <div key={i} style={{ width: 106, height: 106, boxSizing: 'border-box', borderRadius: 20, background: NEU, border: `4px solid ${OUT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{i + 1}</div>
        ))}
      </div>
      <div style={{ background: '#fff', border: `6px solid ${C.line}`, borderRadius: 28, padding: '6px 44px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.15)', whiteSpace: 'nowrap' }}>picks: ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
