import { staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-lamps-flipped-by-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const ORG = '#ff9f1c';
const YEL = '#ffd23f';
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

/** Frame (scene-relative) just before the end of line i: answer chimes go here. */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; center?: boolean; color?: string }> = ({ x, y, tex, start, size = 72, center = true, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', opacity: ease(f, start, 8), fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, color, size = 56, center = true, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, center = true, w, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, width: size, height: size, borderRadius: '50%', background: RED, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900 }}>✕</div>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color, opacity: ease(f, start, 8) }}>
      <svg width={64} height={64} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={color} /><path d="M14 28 L24 38 L41 17" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
      {children}
    </div>
  );
};


// ---------- lamp grid ----------
const X0 = 330, Y0 = 175, P = 68, RR = 26;
const lampXY = (n: number): [number, number] => [X0 + ((n - 1) % 10) * P, Y0 + Math.floor((n - 1) / 10) * P];
const sqDivs = (n: number) => { let c = 0; for (let k = 1; k * k <= n; k++) if (n % (k * k) === 0) c++; return c; };
const sqPart = (n: number) => { let b = 1; for (let k = 1; k * k <= n; k++) if (n % (k * k) === 0) b = k * k; return b; };
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const mult = (m: number, N = 100) => range(1, Math.floor(N / m)).map((k) => k * m);
const free = (N: number) => range(1, N).filter((n) => sqPart(n) === 1);

type Ev = { t: number; on: boolean; color?: string };
type Evs = Record<number, Ev[]>;
const addEv = (evs: Evs, n: number, t: number, on: boolean, color = YEL) => { (evs[n] ||= []).push({ t, on, color }); };
const lightAll = (evs: Evs, ns: number[], t0: number, step: number, color: string) => ns.forEach((n, i) => addEv(evs, n, Math.round(t0 + i * step), true, color));
type Ring = { n: number; from: number; to?: number; color?: string };
type Tag = { n: number; from: number; to?: number; color?: string };

const LampGrid: React.FC<{ N?: number; evs?: Evs; rings?: Ring[]; tags?: Tag[]; dim?: number[]; dimFrom?: number }> = ({ N = 100, evs = {}, rings = [], tags = [], dim = [], dimFrom = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {range(1, N).map((n) => {
          const [x, y] = lampXY(n);
          const list = evs[n] || [];
          let e: Ev | undefined;
          for (const v of list) if (f >= v.t && (!e || v.t >= e.t)) e = v;
          const on = e ? (e.on ? ease(f, e.t, 8) : 1 - ease(f, e.t, 8)) : 0;
          const col = e?.color ?? YEL;
          const op = dim.includes(n) ? 1 - 0.65 * ease(f, dimFrom, 10) : 1;
          return (
            <g key={n} opacity={op}>
              {on > 0.02 && <circle cx={x} cy={y} r={RR + 9} fill={col} opacity={0.35 * on} />}
              <circle cx={x} cy={y} r={RR} fill={on > 0.5 ? col : '#f3f3f3'} stroke={on > 0.5 ? '#e0a800' : '#d6d6d6'} strokeWidth={on > 0.5 ? 3 : 5} />
            </g>
          );
        })}
        {rings.map((r, i) => {
          if (f < r.from || f >= (r.to ?? INF)) return null;
          const [x, y] = lampXY(r.n);
          const k = 1 + 0.12 * Math.sin((f - r.from) / 3);
          return <circle key={i} cx={x} cy={y} r={(RR + 8) * k} fill="none" stroke={r.color ?? RED} strokeWidth={6} opacity={ease(f, r.from, 5)} />;
        })}
      </svg>
      {tags.map((t, i) => {
        if (f < t.from || f >= (t.to ?? INF)) return null;
        const [x, y] = lampXY(t.n);
        const below = t.n <= 10;
        const col = t.color ?? C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: below ? y + 34 : y - 90, transform: `translateX(-50%) scale(${pop(f, t.from)})`, display: 'flex', flexDirection: below ? 'column-reverse' : 'column', alignItems: 'center', opacity: ease(f, t.from, 5) }}>
            <div style={{ background: '#fff', border: `5px solid ${col}`, borderRadius: 16, padding: '0 14px', fontSize: 48, fontWeight: 900, color: col, lineHeight: '58px', whiteSpace: 'nowrap' }}>{t.n}</div>
            <div style={{ width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', ...(below ? { borderBottom: `12px solid ${col}` } : { borderTop: `12px solid ${col}` }) }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card / choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; children: React.ReactNode }> = ({ x = 60, y = 170, w, sz, start = 0, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '18px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, opacity: ease(f, start, 8) }}>
      {children}
    </div>
  );
};
const CH: [string, string][] = [['A', '10'], ['B', '61'], ['C', '66'], ['D', '67'], ['E', '68']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number }> = ({ x, y, size = 48, start = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, whiteSpace: 'nowrap' }}>
      {CH.map(([l, v], i) => {
        const s = start(i);
        if (f < s) return <div key={l} style={{ width: 0 }} />;
        return (
          <div key={l} style={{ background: C.card, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${pop(f, s)})`, opacity: ease(f, s, 6) }}>
            <span style={{ color: VIO, marginRight: 10 }}>{l}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
const ROUNDS = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];

const Head: React.FC<{ x?: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x = 1030, y, start, color = RED, children }) => (
  <Label x={x} y={y} start={start} size={60} weight={900} color={color} center={false}>{children}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t0 = at(scene, 0, 0.55);
  const evs: Evs = {};
  lightAll(evs, range(1, 100), t0, 0.45, YEL);
  mult(4).forEach((n, i) => addEv(evs, n, Math.round(L1 + 12 + i * 1.6), false));
  const q = at(scene, 1, 0.62);
  return (
    <>
      <LampGrid evs={evs} />
      <Win from={t0 - 8} to={L1}>
        <Chip x={1440} y={250} start={t0 - 8} color={GRN} size={64}>helper</Chip>
        <Label x={1440} y={370} start={t0} size={80} weight={900} color={C.ink}>round m = 1</Label>
        <Label x={1440} y={480} start={t0 + 6} size={56} weight={800} color={MET}>flip every lamp</Label>
      </Win>
      <Win from={L1}>
        <Chip x={1440} y={250} start={L1} color={GRN} size={64}>helper</Chip>
        <Label x={1440} y={370} start={L1 + 4} size={80} weight={900} color={C.ink}>round m = 4</Label>
        <Label x={1440} y={480} start={L1 + 10} size={56} weight={800} color={MET}>multiples of 4 flip</Label>
        <Label x={1440} y={560} start={q} size={300} weight={900} color={VIO}>?</Label>
      </Win>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const f = useCurrentFrame();
  const chipAt = (i: number) => at(scene, 1, 0.05 + 0.085 * i);
  const act = (i: number) => (ROUNDS[i] === 4 && f >= L2 ? VIO : GRN);
  const rings: Ring[] = mult(4).map((n) => ({ n, from: at(scene, 2, 0.4), to: L3, color: VIO }));
  return (
    <>
      <LampGrid rings={rings} />
      <QCard x={1000} y={170} w={880} sz={44} start={0}>
        Lamps <Mark on={at(scene, 0, 0.3)}>1 to 100</Mark> start off. For each perfect square <Mark on={L1 + 20}>m = 1, 4, 9, …, 100</Mark>, flip every lamp whose number is a <Mark on={at(scene, 2, 0.35)}>multiple of m</Mark>. How many lamps are on at the end?
      </QCard>
      {ROUNDS.map((m, i) => {
        if (f < chipAt(i)) return null;
        const hot = m === 4 && f >= L2 - 4 && f < L3;
        const colx = i % 5, rowy = Math.floor(i / 5);
        return (
          <div key={m} style={{ position: 'absolute', left: 1000 + colx * 176, top: 520 + rowy * 84, width: 160, textAlign: 'center', transform: `scale(${hot ? 1.1 + 0.05 * Math.sin((f - L2) / 3) : pop(f, chipAt(i))})`, background: hot ? VIO : '#fff', color: hot ? '#fff' : C.ink, border: `4px solid ${hot ? VIO : '#c9cedb'}`, borderRadius: 999, fontSize: 48, fontWeight: 900, lineHeight: '64px' }}>{m}</div>
        );
      })}
      <Win from={L3} to={L4}>
        <Label x={1000} y={700} start={L3 + 4} size={56} weight={900} color={C.ink} center={false}>off</Label>
        <Label x={1130} y={700} start={L3 + 10} size={56} weight={900} color={MET} center={false}>⇄</Label>
        <Label x={1230} y={700} start={L3 + 16} size={56} weight={900} color="#c99700" center={false}>on</Label>
      </Win>
      <ChoiceRow x={1000} y={720} start={(i) => (i < 3 ? at(scene, 4, 0.1 + 0.27 * i) : at(scene, 5, 0.1 + 0.3 * (i - 3)))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <LampGrid />
      <Card x={1000} y={170} w={880} h={120} start={0} color={GRN} />
      <Label x={1440} y={206} start={4} size={52} weight={900} w={800} color={C.ink}>odd number of flips → <span style={{ background: YEL, borderRadius: 14, padding: '0 14px' }}>ON</span></Label>
      <Card x={1000} y={340} w={880} h={160} start={L1} color={VIO} />
      <Label x={1440} y={370} start={L1 + 6} size={48} weight={800} w={800} color={C.ink}>flips(n) = number of perfect squares dividing n</Label>
      <Card x={1000} y={550} w={880} h={160} start={L2} color={OK} />
      <Label x={1440} y={580} start={L2 + 6} size={48} weight={900} w={800} color={OK}>Goal: lamps with an ODD number of square divisors</Label>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={50}>
      Lamps 1 to 100 start off. For each perfect square m = 1, 4, 9, …, 100, flip every lamp whose number is a multiple of m. How many are on at the end?
    </QCard>
    <ChoiceRow x={70} y={500} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const evs: Evs = {};
  addEv(evs, 12, at(scene, 0, 0.55), true);
  addEv(evs, 12, at(scene, 1, 0.45), false);
  const tags: Tag[] = [{ n: 12, from: 6, to: L2 }];
  return (
    <>
      <LampGrid evs={evs} tags={tags} rings={[{ n: 12, from: 6, to: L2, color: VIO }]} />
      <Win from={0} to={L2}>
        <Label x={1030} y={190} start={8} size={64} weight={900} center={false}>Squares dividing 12:</Label>
        <Chip x={1100} y={300} start={at(scene, 0, 0.5)} color={GRN} size={64}>1</Chip>
        <Chip x={1260} y={300} start={at(scene, 0, 0.8)} color={VIO} size={64}>4</Chip>
        <Label x={1030} y={430} start={L1 + 4} size={72} weight={900} color={RED} center={false}>2 flips → OFF</Label>
      </Win>
      <Win from={L2}>
        <Eq x={1030} y={175} tex={T`n = \boxed{\text{square part}} \times \text{rest}`} start={at(scene, 2, 0.4)} size={64} center={false} />
        <Label x={1030} y={290} start={at(scene, 2, 0.5)} size={48} color={MET} center={false}>square part = biggest square factor</Label>
        <Label x={1030} y={400} start={L3 + 6} size={72} weight={900} center={false}>12 = 4 × <Mark on={L4 + 4}>3</Mark></Label>
        <Label x={1030} y={500} start={at(scene, 3, 0.55)} size={72} weight={900} color={VIO} center={false}>48 = <span style={{ border: `5px solid ${VIO}`, borderRadius: 12, padding: '0 10px' }}>16</span> × <Mark on={L4 + 4}>3</Mark></Label>
        <Label x={1030} y={610} start={L4 + 8} size={50} weight={800} color={C.ink} center={false} w={840}>rest 3: no square factor except 1</Label>
        <Card x={1000} y={690} w={880} h={150} start={L5} color={OK} />
        <Label x={1440} y={712} start={L5 + 6} size={48} weight={900} w={800} color={C.ink}>flips = squares dividing the square part</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: table ----------
const TBL = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100];
const sqList = (n: number) => range(1, 10).map((k) => k * k).filter((s) => n % s === 0);
const SolTable: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const showAt = (m: number) => (m === 1 ? L3 : [4, 9, 25, 49].includes(m) ? L1 : m === 16 || m === 81 ? L2 : L3);
  const badgeColor = (m: number) => (m === 1 ? GRN : m === 16 ? VIO : m === 81 ? ORG : MET);
  return (
    <>
      {TBL.map((m, i) => {
        const x = 53 + (i % 5) * 366, y = 170 + Math.floor(i / 5) * 250;
        const a = at(scene, 0, 0.08 + 0.07 * i);
        const s = showAt(m);
        const odd = [1, 16, 81].includes(m);
        const op = f >= L4 ? (odd ? 1 : 0.35) : 1;
        const bc = badgeColor(m);
        if (f < a) return null;
        return (
          <div key={m} style={{ position: 'absolute', left: x, top: y, width: 350, height: 230, boxSizing: 'border-box', background: '#fff', border: `5px solid ${odd && f >= L4 ? bc : '#d5d9e6'}`, borderRadius: 26, boxShadow: odd && f >= L4 ? `0 0 28px ${bc}` : '0 4px 14px rgba(30,40,80,0.07)', opacity: Math.min(ease(f, a, 8), op), transform: `scale(${pop(f, a)})` }}>
            <div style={{ position: 'absolute', left: 24, top: 14, fontSize: 72, fontWeight: 900, color: odd ? bc : C.ink }}>{m}</div>
            {f >= s && (
              <>
                <div style={{ position: 'absolute', right: 20, top: 24, width: 76, height: 76, borderRadius: '50%', background: bc, color: '#fff', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '76px', transform: `scale(${pop(f, s + 6)})` }}>{sqList(m).length}</div>
                <div style={{ position: 'absolute', left: 24, top: 130, fontSize: 44, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, s, 8) }}>{`{${sqList(m).join(', ')}}`}</div>
              </>
            )}
          </div>
        );
      })}
      <Card x={400} y={690} w={1120} h={140} start={L4 + 10} color={OK} />
      <Label x={960} y={708} start={L4 + 16} size={64} weight={900} color={C.ink}>ON ⇔ square part is <span style={{ color: GRN }}>1</span>, <span style={{ color: VIO }}>16</span> or <span style={{ color: ORG }}>81</span></Label>
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const evs: Evs = {};
  lightAll(evs, [16, 32, 48, 80, 96], L(0, 0.6), 7, VIO);
  addEv(evs, 81, L(2, 0.35), true, ORG);
  lightAll(evs, free(100), L(9, 0.45), 1.1, GRN);
  const rings: Ring[] = [{ n: 64, from: L(1, 0.3), to: L(5), color: RED }];
  const tags: Tag[] = [{ n: 64, from: L(1, 0.3), to: L(5), color: RED }, { n: 81, from: L(2, 0.1), to: L(3), color: ORG }];
  const overlap = (s: string, y: number, a: number) => <Chip x={1520} y={y} start={a} color={RED} soft size={48}>{s}</Chip>;
  return (
    <>
      <LampGrid evs={evs} rings={rings} tags={tags} />
      <Win from={0} to={L(5)}>
        <Eq x={1030} y={170} tex={T`\textcolor{#7b61ff}{16 \times 1,\ 2,\ 3,\ 5,\ 6}`} start={L(0, 0.3)} size={64} center={false} />
        <Eq x={1030} y={260} tex={T`\textcolor{#7b61ff}{16,\ 32,\ 48,\ 80,\ 96}`} start={L(0, 0.55)} size={64} center={false} />
        <Chip x={1030} y={350} start={L(0, 0.85)} color={VIO} size={52} center={false}>5 lamps</Chip>
        <Eq x={1030} y={450} tex={T`16 \times 4 = 64`} start={L(1, 0.25)} size={64} center={false} color={RED} />
        <Cross x={1500} y={478} start={L(1, 0.5)} size={70} />
        <Label x={1030} y={540} start={L(1, 0.6)} size={48} color={RED} center={false}>square part = 64: out</Label>
        <Chip x={1030} y={630} start={L(2, 0.3)} color={ORG} size={52} center={false}>81 → 1 lamp</Chip>
        <Label x={1030} y={715} start={L(3, 0.2)} size={48} weight={900} color={GRN} center={false} w={850}>square part 1: no square above 1 divides it</Label>
      </Win>
      <Win from={L(5)} to={L(7)}>
        <Label x={1030} y={170} start={L(5, 0.05)} size={52} color={MET} center={false}>squares to check:</Label>
        {[4, 9, 25, 49].map((m, i) => <Chip key={m} x={1030 + i * 150} y={240} start={L(5, 0.2 + 0.12 * i)} color={GRN} size={64} center={false}>{m}</Chip>)}
        <Label x={1030} y={360} start={L(5, 0.6)} size={48} color={MET} center={false} w={850}>16, 36, 64, 100 are multiples of 4; 81 is a multiple of 9</Label>
        {[['4', '25'], ['9', '11'], ['25', '4'], ['49', '2']].map(([m, c], i) => (
          <Label key={m} x={1030} y={480 + i * 80} start={L(6, 0.1 + 0.2 * i)} size={58} weight={900} center={false}>multiples of {m}: <span style={{ color: VIO }}>{c}</span></Label>
        ))}
      </Win>
      <Win from={L(7)} to={L(10)}>
        {[['4', '25'], ['9', '11'], ['25', '4'], ['49', '2']].map(([m, c], i) => (
          <Label key={m} x={1030} y={175 + i * 80} start={L(7)} size={58} weight={900} center={false}>{m} → <span style={{ color: VIO }}>{c}</span></Label>
        ))}
        {overlap('36 = 4·9', 190, L(7, 0.22))}
        {overlap('72 = 4·9·2', 280, L(7, 0.42))}
        {overlap('100 = 4·25', 370, L(7, 0.62))}
        <Label x={1520} y={455} start={L(7, 0.75)} size={48} weight={900} color={RED}>counted twice</Label>
        <Eq x={1030} y={580} tex={T`25 + 11 + 4 + 2 - 3 = 39`} start={L(8, 0.35)} size={60} center={false} />
        <Eq x={1030} y={710} tex={T`100 - 39 = \textcolor{#0cc281}{61}`} start={L(9, 0.35)} size={84} center={false} />
      </Win>
      <Win from={L(10)}>
        <Eq x={1030} y={200} tex={T`\textcolor{#0cc281}{61} + \textcolor{#7b61ff}{5} + \textcolor{#ff9f1c}{1} = 67`} start={L(10, 0.12)} size={88} center={false} />
        <Label x={1500} y={440} start={lineEnd(scene, 10) - 6} size={56} weight={900} color={OK}>Answer D</Label>
        <Answer x={1500} y={620} value="67" start={lineEnd(scene, 10)} chime={CHIME} />
        <Confetti x={1500} y={620} start={lineEnd(scene, 10)} seed={11} />
      </Win>
    </>
  );
};

// ---------- solution 2: pairing ----------
const Tok: React.FC<{ x: number; y: number; v: number; start: number; glow?: boolean }> = ({ x, y, v, start, glow }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 100, height: 100, borderRadius: 22, background: glow ? YEL : NEU, border: glow ? '5px solid #e0a800' : 'none', boxShadow: glow ? `0 0 30px ${YEL}` : undefined, color: C.ink, fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: glow ? '90px' : '100px', transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>{v}</div>
  );
};
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; start: number; color: string }> = ({ x1, x2, y, depth, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const len = (x2 - x1) * 1.6 + depth * 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M ${x1} ${y} C ${x1} ${y + depth * 1.3}, ${x2} ${y + depth * 1.3}, ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ease(f, start, 18))} />
    </svg>
  );
};
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const evs: Evs = {};
  addEv(evs, 48, L(5, 0.8), true);
  const tags: Tag[] = [{ n: 72, from: L(1, 0.05), to: L(4), color: C.ink }, { n: 48, from: L(4, 0.05), to: L(6), color: C.ink }];
  const tx = (i: number) => 1040 + i * 150;
  return (
    <>
      <LampGrid evs={evs} tags={tags} rings={[{ n: 72, from: L(1, 0.05), to: L(4), color: VIO }, { n: 48, from: L(4, 0.05), to: L(6), color: VIO }]} />
      <Win from={0} to={L(4)}>
        <Label x={1030} y={170} start={L(0, 0.3)} size={56} weight={900} color={VIO} center={false}>pair up the squares</Label>
        <Eq x={1030} y={250} tex={T`72 = 36 \times 2`} start={L(1, 0.3)} size={64} center={false} />
        {[1, 4, 9, 36].map((v, i) => <Tok key={v} x={tx(i)} y={360} v={v} start={L(1, 0.5 + 0.1 * i)} />)}
        <Arc x1={tx(0) + 50} x2={tx(3) + 50} y={470} depth={95} start={L(2, 0.25)} color={GRN} />
        <Arc x1={tx(1) + 50} x2={tx(2) + 50} y={470} depth={45} start={L(2, 0.5)} color={VIO} />
        <Label x={1030} y={640} start={L(2, 0.35)} size={48} weight={900} color={GRN} center={false}>1 × 36 = 36</Label>
        <Label x={1420} y={640} start={L(2, 0.6)} size={48} weight={900} color={VIO} center={false}>4 × 9 = 36</Label>
        <Label x={1030} y={730} start={L(3, 0.3)} size={56} weight={900} color={RED} center={false}>all paired → even → OFF</Label>
      </Win>
      <Win from={L(4)} to={L(6)}>
        <Eq x={1030} y={190} tex={T`48 = 16 \times 3`} start={L(4, 0.45)} size={64} center={false} />
        {[1, 4, 16].map((v, i) => <Tok key={v} x={tx(i)} y={310} v={v} start={L(4, 0.55 + 0.1 * i)} glow={v === 4 && f >= L(5, 0.5)} />)}
        <Arc x1={tx(0) + 50} x2={tx(2) + 50} y={420} depth={80} start={L(4, 0.8)} color={GRN} />
        <Label x={1030} y={570} start={L(4, 0.85)} size={48} weight={900} color={GRN} center={false}>1 × 16 = 16</Label>
        <Label x={1030} y={650} start={L(5, 0.2)} size={48} weight={900} color={VIO} center={false}>4 × 4 = 16: pairs with itself</Label>
        <Label x={1030} y={740} start={L(5, 0.6)} size={56} weight={900} color="#c99700" center={false}>odd → ON</Label>
      </Win>
      <Win from={L(6)}>
        <Label x={1030} y={175} start={L(6, 0.3)} size={52} weight={900} center={false}>square part = (perfect square)²</Label>
        {[['1 × 1 = 1', GRN], ['4 × 4 = 16', VIO], ['9 × 9 = 81', ORG]].map(([s, c], i) => (
          <Label key={s} x={1030} y={290 + i * 100} start={L(7, 0.2 + 0.22 * i)} size={76} weight={900} color={c} center={false}>{s}</Label>
        ))}
        <Card x={1000} y={620} w={880} h={190} start={L(8, 0.1)} color={VIO} />
        <Label x={1440} y={645} start={L(8, 0.2)} size={52} weight={900} w={800} color={C.ink}>Many lamps? Pair up the squares.</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = L(3), t2 = L(4), t3 = L(5);
  const evs: Evs = {};
  addEv(evs, 2, L(2, 0.5), true);
  addEv(evs, 2, t1, false);
  const tags: Tag[] = [{ n: 2, from: L(2, 0.35), to: t1, color: C.ink }, { n: 81, from: t2 + 20, to: t3, color: ORG }, { n: 64, from: L(6, 0.3), color: RED }];
  const aside = (s: number) => <Chip x={1755} y={185} start={s} color={MET} soft size={40}>D · 67 ✓</Chip>;
  return (
    <>
      <LampGrid evs={evs} tags={tags} rings={[{ n: 2, from: L(2, 0.35), to: t1, color: RED }, { n: 64, from: L(6, 0.3), color: RED }]} />
      <Win from={0} to={t1}>
        <Card x={1000} y={160} w={880} h={680} start={0} />
        <Head y={175} start={6}>Choice A · 10</Head>
        <Label x={1030} y={250} start={L(0, 0.5)} size={52} weight={800} center={false} w={820}>Locker puzzle: every number flips its multiples, so only squares stay on</Label>
        <Label x={1030} y={470} start={L(1, 0.4)} size={52} weight={800} color={RED} center={false} w={820}>Here only the squares do the flipping</Label>
        <Label x={1030} y={625} start={L(2, 0.4)} size={52} weight={900} center={false} w={820}>lamp 2: flipped by 1 only → ON</Label>
        <Label x={1030} y={725} start={L(2, 0.75)} size={52} weight={900} color={RED} center={false} w={700}>2 is not a square</Label>
        <Cross x={1790} y={755} start={L(2, 0.8)} size={80} />
        {aside(L(0, 0.9))}
      </Win>
      <Win from={t1} to={t2}>
        <Card x={1000} y={160} w={880} h={680} start={t1} />
        <Head y={175} start={t1 + 6}>Choice B · 61</Head>
        <Label x={1030} y={300} start={L(3, 0.2)} size={56} weight={900} color={GRN} center={false}>only square part 1</Label>
        <Label x={1030} y={430} start={L(3, 0.55)} size={56} weight={900} color={VIO} center={false}>forgets square part 16</Label>
        <Cross x={1800} y={455} start={L(3, 0.6)} size={80} />
        <Label x={1030} y={560} start={L(3, 0.75)} size={56} weight={900} color={ORG} center={false}>forgets square part 81</Label>
        <Cross x={1800} y={585} start={L(3, 0.8)} size={80} />
        {aside(t1 + 6)}
      </Win>
      <Win from={t2} to={t3}>
        <Card x={1000} y={160} w={880} h={680} start={t2} />
        <Head y={175} start={t2 + 6}>Choice C · 66</Head>
        <Eq x={1030} y={320} tex={T`61 + 5 = 66`} start={L(4, 0.25)} size={96} center={false} />
        <Label x={1030} y={500} start={L(4, 0.5)} size={56} weight={900} color={ORG} center={false}>lamp 81 left out</Label>
        <Cross x={1700} y={530} start={L(4, 0.6)} size={80} />
        {aside(t2 + 6)}
      </Win>
      <Win from={t3}>
        <Card x={1000} y={160} w={880} h={680} start={t3} />
        <Head y={175} start={t3 + 6}>Choice E · 68</Head>
        <Eq x={1030} y={290} tex={T`61 + 6 + 1 = 68`} start={L(5, 0.3)} size={88} center={false} />
        <Label x={1030} y={410} start={L(5, 0.55)} size={52} weight={900} color={RED} center={false} w={820}>counts lamp 64 too</Label>
        <Label x={1030} y={510} start={L(6, 0.15)} size={52} weight={800} center={false} w={820}>squares dividing 64: 1, 4, 16, 64</Label>
        <Label x={1030} y={640} start={L(6, 0.5)} size={64} weight={900} color={RED} center={false}>4 flips → OFF</Label>
        <Cross x={1790} y={670} start={L(6, 0.6)} size={80} />
        {aside(t3 + 6)}
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
  <>
    <LampGrid N={50} />
    <Chip x={1000} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={1000} y={290} w={880} sz={46} start={4}>
      <Mark on={at(scene, 0, 0.2)}>50 lamps</Mark> now. The rounds go up to 49. How many are on at the end?
    </QCard>
    {[1, 4, 9, 16, 25, 36, 49].map((m, i) => (
      <div key={m} style={{ position: 'absolute', left: 1000 + i * 126, top: 560, width: 112, textAlign: 'center', background: '#fff', border: `4px solid ${VIO}`, borderRadius: 999, color: VIO, fontSize: 48, fontWeight: 900, lineHeight: '64px', opacity: ease(f, at(scene, 0, 0.35 + 0.05 * i), 6) }}>{m}</div>
    ))}
  </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56} center={false}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52}>
      50 lamps, rounds 1, 4, 9, 16, 25, 36, 49. How many are on at the end?
    </QCard>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const evs: Evs = {};
  lightAll(evs, [16, 32, 48], L(0, 0.3), 8, VIO);
  lightAll(evs, free(50), L(3, 0.5), 1.4, GRN);
  return (
    <>
      <LampGrid N={50} evs={evs} />
      <Win from={0} to={L(3)}>
        <Eq x={1030} y={170} tex={T`\textcolor{#7b61ff}{16,\ 32,\ 48}`} start={L(0, 0.25)} size={72} center={false} />
        <Label x={1030} y={270} start={L(0, 0.6)} size={56} weight={900} color={ORG} center={false}>81 &gt; 50</Label>
        <Cross x={1300} y={298} start={L(0, 0.7)} size={70} />
        {[['4', '12'], ['9', '5'], ['25', '2'], ['49', '1']].map(([m, c], i) => (
          <Label key={m} x={1030} y={380 + i * 75} start={L(1, 0.1 + 0.2 * i)} size={56} weight={900} center={false}>{m} → <span style={{ color: VIO }}>{c}</span></Label>
        ))}
        <Chip x={1580} y={380} start={L(2, 0.1)} color={RED} soft size={48}>36 = 4·9</Chip>
        <Label x={1580} y={470} start={L(2, 0.2)} size={48} weight={900} color={RED}>counted twice</Label>
        <Eq x={1030} y={700} tex={T`12 + 5 + 2 + 1 - 1 = 19`} start={L(2, 0.6)} size={60} center={false} />
      </Win>
      <Win from={L(3)}>
        <Eq x={1030} y={230} tex={T`50 - 19 = \textcolor{#0cc281}{31}`} start={L(3, 0.1)} size={96} center={false} />
        <Eq x={1030} y={400} tex={T`31 + 3 = 34`} start={L(3, 0.5)} size={96} center={false} color={OK} />
        <Answer x={1620} y={690} value="34" start={lineEnd(scene, 3)} chime={CHIME} />
        <Confetti x={1620} y={690} start={lineEnd(scene, 3)} seed={5} />
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <Label x={960} y={220} start={at(scene, 0, 0.05)} size={76} weight={900} w={1700}>flips = squares dividing the square part</Label>
        <Label x={960} y={440} start={at(scene, 0, 0.5)} size={60} weight={800} color={VIO} w={1700}>1, 4, 9, … that divide it</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Label x={960} y={190} start={at(scene, 1, 0.1)} size={64} weight={900} w={1700}>ODD ⇔ square part = (perfect square) × itself</Label>
        <Chip x={400} y={420} start={at(scene, 1, 0.4)} color={GRN} size={72}>1 × 1 = 1</Chip>
        <Chip x={960} y={420} start={at(scene, 1, 0.55)} color={VIO} size={72}>4 × 4 = 16</Chip>
        <Chip x={1520} y={420} start={at(scene, 1, 0.7)} color={ORG} size={72}>9 × 9 = 81</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-split': SolSplit,
  'sol1-table': SolTable,
  'sol1-count': SolCount,
  sol2: SolPair,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): lamps 1-10 in their true final states (on: 1,2,3,5,6,7,10; off: 4,8,9). No answer, no choices.
const THUMB_ON = [1, 2, 3, 5, 6, 7, 10];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "It's", <span key="u" style={{ color: RED }}>10?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      {range(1, 10).map((n) => {
        const on = THUMB_ON.includes(n);
        const x = ((n - 1) % 5) * 130 + 65, y = Math.floor((n - 1) / 5) * 170 + 90;
        return (
          <div key={n} style={{ position: 'absolute', left: x - 55, top: y - 55, width: 110, height: 110, borderRadius: '50%', boxSizing: 'border-box', background: on ? YEL : '#f3f3f3', border: `6px solid ${on ? '#e0a800' : '#d6d6d6'}`, boxShadow: on ? `0 0 40px 8px rgba(255,210,63,0.55)` : undefined, color: on ? C.ink : '#a5a9b5', fontSize: 56, fontWeight: 900, textAlign: 'center', lineHeight: '98px' }}>{n}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 330, top: 450, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap' }}>flip by 1, 4, 9, 16, …</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
