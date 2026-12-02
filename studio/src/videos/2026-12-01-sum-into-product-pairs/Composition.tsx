import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-sum-into-product-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const EDGE = '#cfd4e2';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;

const L = (s: Scene, i: number, t = 0) => at(s, i, t);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800 }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** A boxed result that pops in (the strong beat). */
const Boxed: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode; pad?: string }> = ({ x, y, start, end = INF, color = GRN, children, pad = '10px 36px' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', padding: pad, background: '#fff', border: `6px solid ${color}`, borderRadius: 28, boxShadow: '0 8px 28px rgba(30,40,80,0.12)', transform: `scale(${Math.min(1.06, pop(f, start))})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />;
};

const Tick: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 90 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color, lineHeight: 1, transform: `scale(${pop(f, start)})`, opacity: ease(f, start, 6) }}>✓</div>;
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; lim?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, lim = 50, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'ordered')} pairs <Tex tex="(a,b)" size={sz} /> of positive integers with {mk(m2, <span style={{ whiteSpace: 'nowrap' }}><Tex tex={`a \\le ${lim}`} size={sz} /> and <Tex tex={`b \\le ${lim}`} size={sz} /></span>)} have {mk(m3, <><Tex tex="a+b" size={sz} /> dividing <Tex tex="ab" size={sz} /></>)}?
    </div>
  );
};

const CHOICES = ['71', '73', '96', '117', '142'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number }> = ({ x, y, size, pulses = [], start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        return (
          <div key={i} style={{ background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the pair ladder board ----------
type Item = { t: string; at: number; kind?: 'ghost' | 'glow' | 'dots' | 'grey' };
type Row = { lab: string; labAt: number; items: Item[]; n: number; nAt: number; color: string; pulseAt?: number };
const wTex = (t: string, size: number) => t.split('').reduce((a, ch) => a + size * (/[0-9]/.test(ch) ? 0.5 : /[()]/.test(ch) ? 0.39 : ch === ',' ? 0.28 : 0.5), 0);

const Board: React.FC<{ rows: Row[]; y0: number; pitch: number; size: number; labW: number; countX: number; boardR: number }> = ({ rows, y0, pitch, size, labW, countX, boardR }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => {
        if (f < r.labAt) return null;
        const y = y0 + i * pitch;
        const h = pitch - 8;
        let x = 50 + labW;
        const pulse = r.pulseAt === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - r.pulseAt) / 22)));
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left: 40, top: y, width: boardR - 40, height: h, borderRadius: 16, background: '#fff', border: `3px solid ${EDGE}`, opacity: ease(f, r.labAt, 8) }} />
            <div style={{ position: 'absolute', left: 60, top: y, height: h, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, r.labAt, 8), color: C.ink }}>
              <Tex tex={r.lab} size={size} />
            </div>
            {r.items.map((it, j) => {
              const w = it.kind === 'dots' ? 56 : wTex(it.t, size) + 30;
              const px = x;
              x += w + 8;
              if (f < it.at) return null;
              const p = ease(f, it.at, 8);
              if (it.kind === 'dots') {
                return <div key={j} style={{ position: 'absolute', left: px, top: y, height: h, width: w, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, color: C.muted, opacity: p }}>…</div>;
              }
              const ghost = it.kind === 'ghost' || it.kind === 'grey';
              const col = ghost ? (it.kind === 'grey' ? C.muted : RED) : r.color;
              return (
                <div key={j} style={{ position: 'absolute', left: px, top: y + 4, width: w, height: h - 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 14, border: `4px ${ghost ? 'dashed' : 'solid'} ${it.kind === 'glow' ? AMB : col}`, background: it.kind === 'glow' ? 'rgba(245,159,10,0.18)' : ghost ? 'rgba(239,67,67,0.06)' : '#fff', color: col, opacity: p * (ghost ? 0.75 : 1), transform: `scale(${Math.min(1, 0.8 + 0.2 * pop(f, it.at))})`, boxShadow: it.kind === 'glow' ? '0 0 22px rgba(245,159,10,0.7)' : 'none' }}>
                  <Tex tex={it.t} size={size} />
                  {it.kind === 'ghost' && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-8deg)' }} />}
                </div>
              );
            })}
            {f >= r.nAt && (
              <div style={{ position: 'absolute', left: countX, top: y + 3, height: h - 6, minWidth: 100, padding: '0 14px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 999, background: r.color, color: '#fff', fontSize: size, fontWeight: 900, opacity: ease(f, r.nAt, 8), transform: `scale(${Math.min(1.05, pop(f, r.nAt)) * (1 + 0.18 * pulse)})` }}>
                ×{r.n}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, L(scene, 0, 1.0), 18);
  return (
    <>
      <EqSplit x={960} y={130} center size={130} parts={[[T`21 + 28`, 3], [T`= ${gc(49)}`, L(scene, 0, 0.35)]]} />
      <EqSplit x={960} y={320} center size={130} parts={[[T`21 \times 28`, L(scene, 0, 0.78)], [T`= 588`, L(scene, 0, 0.95)]]} />
      <EqSplit x={960} y={510} center size={130} parts={[[T`588 \div ${gc(49)}`, L(scene, 0, 1.05)], [T`= 12`, L(scene, 0, 1.15)], [<span key="k" style={{ color: OK, fontSize: 130, fontWeight: 900 }}>✓</span>, L(scene, 0, 1.25)]]} />
      {f >= L(scene, 0, 1.0) && (
        <div style={{ position: 'absolute', left: 960, top: 700, transform: 'translateX(-50%)', whiteSpace: 'nowrap', padding: '4px 30px' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${p * 100}%`, background: C.primarySoft, borderRadius: 16 }} />
          <span style={{ position: 'relative' }}><Tex tex={T`${gc(49)} \mid 588`} size={130} /></span>
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = scene;
  const pulses = [L(s, 3, 0.18), L(s, 3, 0.34), L(s, 3, 0.5), L(s, 3, 0.66), L(s, 3, 0.86)];
  return (
    <>
      <Win from={0}>
        <QCard y={170} w={1800} sz={56} m1={L(s, 1, 0.4)} m2={L(s, 1, 0.8)} m3={L(s, 2, 0.3)} />
      </Win>
      <ChoiceRow x={120} y={560} size={56} pulses={pulses} start={L(s, 3, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <QCard y={125} w={1800} sz={44} m1={L(s, 1, 0.1)} m2={L(s, 1, 0.6)} />
      {/* L0: (3, 6) works */}
      <Chip x={60} y={330} start={L(s, 0, 0.1)} color={GRN} soft size={56}><Tex tex="(3,6)" size={56} /></Chip>
      <Eq x={330} y={330} start={L(s, 0, 0.3)} tex={T`3 + 6 = 9`} size={56} />
      <Eq x={760} y={330} start={L(s, 0, 0.55)} tex={T`3 \times 6 = 18`} size={56} />
      <Eq x={1260} y={330} start={L(s, 0, 0.8)} tex={T`9 \mid 18`} size={56} />
      <Tick x={1520} y={324} start={L(s, 0, 0.88)} size={70} />
      {/* L1: ordered, and equal pairs */}
      <Eq x={60} y={480} start={L(s, 1, 0.1)} tex={T`(3,6) \leftrightarrow (6,3)`} size={64} />
      <Chip x={900} y={485} start={L(s, 1, 0.3)} color={VIO} soft size={52}>2 pairs</Chip>
      <Chip x={60} y={640} start={L(s, 1, 0.62)} color={GRN} soft size={56}><Tex tex="(2,2)" size={56} /></Chip>
      <Eq x={330} y={640} start={L(s, 1, 0.7)} tex={T`2 + 2 = 4`} size={56} />
      <Eq x={760} y={640} start={L(s, 1, 0.8)} tex={T`4 \mid 4`} size={56} />
      <Tick x={1000} y={634} start={L(s, 1, 0.88)} size={70} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Gcd: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Eq x={160} y={150} start={L(s, 0, 0.2)} tex={T`g = \gcd(a, b)`} size={84} />
      <Label x={1000} y={165} center={false} start={L(s, 0, 0.55)} color={C.muted} size={48}>greatest common divisor</Label>
      <Eq x={160} y={310} start={L(s, 1, 0.15)} tex={T`a = g \cdot x`} size={84} />
      <Eq x={160} y={430} start={L(s, 1, 0.4)} tex={T`b = g \cdot y`} size={84} />
      <Chip x={900} y={365} start={L(s, 1, 0.7)} color={VIO} soft size={56}><Tex tex={T`\gcd(x, y) = 1`} size={60} /></Chip>
      <Eq x={160} y={560} start={L(s, 2, 0.1)} tex={T`21 = 7 \cdot 3`} size={72} />
      <Eq x={160} y={670} start={L(s, 2, 0.2)} tex={T`28 = 7 \cdot 4`} size={72} />
      <EqSplit x={800} y={615} size={72} parts={[[T`g = 7,`, L(s, 2, 0.4)], [T`x = 3,`, L(s, 2, 0.6)], [T`y = 4`, L(s, 2, 0.8)]]} />
    </>
  );
};

const Key: SceneComponent = ({ scene }) => {
  const s = scene;
  const xyOut = L(s, 4, 0.3);
  return (
    <>
      {/* left column */}
      <Eq x={80} y={140} start={L(s, 0, 0.15)} tex={T`a + b = g\,(x + y)`} size={60} />
      <Eq x={80} y={240} start={L(s, 0, 0.55)} tex={T`ab = g^2\, xy`} size={60} />
      <Eq x={80} y={380} start={L(s, 1, 0.05)} end={L(s, 1, 0.45)} tex={T`g\,(x + y) \mid g \cdot g\, xy`} size={60} />
      <Eq x={80} y={380} start={L(s, 1, 0.45)} tex={T`\cancel{g}\,(x + y) \mid \cancel{g} \cdot g\, xy`} size={60} />
      <Eq x={80} y={500} start={L(s, 1, 0.7)} end={xyOut} tex={T`(x + y) \mid g\, ${rc('xy')}`} size={64} />
      <Boxed x={80} y={640} start={xyOut + 6} color={OK}>
        <Tex tex={T`(x + y) \mid g`} size={96} color={OK} />
      </Boxed>
      {/* right column */}
      <Eq x={1000} y={140} start={L(s, 2, 0.1)} tex={T`d \mid (x + y)`} size={56} />
      <Eq x={1000} y={225} start={L(s, 2, 0.3)} tex={T`d \mid x`} size={56} />
      <Eq x={1000} y={320} start={L(s, 2, 0.55)} tex={T`d \mid (x + y) - x = y`} size={56} />
      <Eq x={1000} y={450} start={L(s, 3, 0.1)} tex={T`\gcd(x, y) = 1`} size={56} />
      <Eq x={1000} y={540} start={L(s, 3, 0.4)} tex={T`\gcd(x + y,\ x) = 1`} size={56} />
      <Eq x={1000} y={630} start={L(s, 3, 0.7)} tex={T`\gcd(x + y,\ y) = 1`} size={56} />
      <Eq x={1000} y={735} start={L(s, 4, 0.1)} tex={T`\gcd(x + y,\ xy) = 1`} size={56} color={C.ink} />
    </>
  );
};

const Family: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Eq x={960} y={150} center start={L(s, 0, 0.25)} tex={T`g = k\,(x + y)`} size={100} />
      <Boxed x={280} y={290} start={L(s, 1, 0.1)} color={GRN} pad="14px 40px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Tex tex={T`a = k\, x\,(x + y)`} size={76} />
          <Tex tex={T`b = k\, y\,(x + y)`} size={76} />
        </div>
      </Boxed>
      <Eq x={160} y={600} start={L(s, 2, 0.05)} tex={T`x = 3,\ y = 4,\ k = 1`} size={64} />
      <Eq x={160} y={720} start={L(s, 2, 0.35)} tex={T`a = 1 \cdot 3 \cdot 7 = 21`} size={68} />
      <Tick x={800} y={716} start={L(s, 2, 0.5)} size={64} />
      <Eq x={960} y={720} start={L(s, 2, 0.65)} tex={T`b = 1 \cdot 4 \cdot 7 = 28`} size={68} />
      <Tick x={1610} y={716} start={L(s, 2, 0.85)} size={64} />
    </>
  );
};

// ---------- the counting ladder ----------
const Count: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const pc = (t: number, i: number) => L(s, 10, 0.02 + i * 0.075) + 0 * t;
  const rows: Row[] = [
    { lab: T`(1,1) \to (2,2)`, labAt: L(s, 1, 0.3), color: VIO, n: 25, nAt: L(s, 2, 0.88),
      items: [
        { t: '(2,2)', at: L(s, 1, 0.7) },
        { t: '(4,4)', at: L(s, 2, 0.1) },
        { t: '', kind: 'dots', at: L(s, 2, 0.3) },
        { t: '(50,50)', at: L(s, 2, 0.6) },
      ] },
    { lab: T`(1,2) \to (3,6)`, labAt: L(s, 3, 0.1), color: GRN, n: 8, nAt: L(s, 3, 0.88),
      items: [
        { t: '(3,6)', at: L(s, 3, 0.25) },
        { t: '(6,12)', at: L(s, 3, 0.35) },
        { t: '', kind: 'dots', at: L(s, 3, 0.45) },
        { t: '(24,48)', at: L(s, 3, 0.58) },
        { t: '(27,54)', kind: 'ghost', at: L(s, 3, 0.72) },
      ] },
    { lab: T`(1,3) \to (4,12)`, labAt: L(s, 4, 0.1), color: GRN, n: 4, nAt: L(s, 4, 0.85),
      items: [
        { t: '(4,12)', at: L(s, 4, 0.25) },
        { t: '(8,24)', at: L(s, 4, 0.4) },
        { t: '(12,36)', at: L(s, 4, 0.55) },
        { t: '(16,48)', at: L(s, 4, 0.7) },
      ] },
    { lab: T`(1,4) \to (5,20)`, labAt: L(s, 5, 0.05), color: GRN, n: 2, nAt: L(s, 5, 0.3),
      items: [{ t: '(5,20)', at: L(s, 5, 0.1) }, { t: '(10,40)', at: L(s, 5, 0.22) }] },
    { lab: T`(1,5) \to (6,30)`, labAt: L(s, 5, 0.4), color: GRN, n: 1, nAt: L(s, 5, 0.6),
      items: [{ t: '(6,30)', at: L(s, 5, 0.45) }] },
    { lab: T`(1,6) \to (7,42)`, labAt: L(s, 5, 0.65), color: GRN, n: 1, nAt: L(s, 5, 0.9),
      items: [{ t: '(7,42)', at: L(s, 5, 0.7) }] },
    { lab: T`(2,3) \to (10,15)`, labAt: L(s, 6, 0.05), color: GRN, n: 3, nAt: L(s, 6, 0.8),
      items: [{ t: '(10,15)', at: L(s, 6, 0.15) }, { t: '(20,30)', at: L(s, 6, 0.4) }, { t: '(30,45)', at: L(s, 6, 0.65) }] },
    { lab: T`(2,5) \to (14,35)`, labAt: L(s, 7, 0.05), color: GRN, n: 1, nAt: L(s, 7, 0.2),
      items: [{ t: '(14,35)', at: L(s, 7, 0.1) }] },
    { lab: T`(3,4) \to (21,28)`, labAt: L(s, 7, 0.45), color: GRN, n: 1, nAt: L(s, 7, 0.7),
      items: [{ t: '(21,28)', kind: 'glow', at: L(s, 7, 0.5) }] },
    { lab: T`(3,5) \to (24,40)`, labAt: L(s, 8, 0.1), color: GRN, n: 1, nAt: L(s, 8, 0.25),
      items: [{ t: '(24,40)', at: L(s, 8, 0.15) }] },
    { lab: T`(4,5) \to (36,45)`, labAt: L(s, 8, 0.5), color: GRN, n: 1, nAt: L(s, 8, 0.7),
      items: [{ t: '(36,45)', at: L(s, 8, 0.55) }] },
  ];
  // L10: pulse the unequal counts in row order (the equal row is skipped)
  rows.forEach((r, i) => { if (i > 0) r.pulseAt = pc(0, i - 1); });
  const nums = [8, 4, 2, 1, 1, 3, 1, 1, 1, 1];
  const ghosts = [[T`(1,7) \to (8,56)`, 0.05], [T`(2,7) \to (18,63)`, 0.2], [T`(3,7) \to (30,70)`, 0.4], [T`(5,6) \to (30,66)`, 0.6]] as [string, number][];
  const end12 = L(s, 12, 0);
  const sumParts: Part[] = nums.map((n, i) => [i === 0 ? `${n}` : `+ ${n}`, pc(0, i)] as Part);
  sumParts.push([T`= ${gc(23)}`, L(s, 10, 0.88)]);
  return (
    <>
      <Win from={L(s, 0, 0.1)}>
        <Label x={60} y={140} center={false} start={L(s, 0, 0.1)} end={L(s, 1, 0.3)} color={C.muted} size={46}>base pair → ladder</Label>
        <Label x={60} y={210} center={false} start={L(s, 0, 0.45)} end={L(s, 1, 0.3)} color={VIO} size={60}>×1, ×2, ×3, …</Label>
      </Win>
      <Board rows={rows} y0={128} pitch={62} size={40} labW={385} countX={1135} boardR={1280} />
      {/* right area */}
      <Label x={1315} y={130} center={false} start={L(s, 1, 0.3)} color={C.muted} size={40}>bigger number ≤ 50</Label>
      <Win from={L(s, 9, 0)} to={L(s, 11, 0)}>
        {ghosts.map(([g, t], i) => (
          <div key={i} style={{ position: 'absolute', left: 1315, top: 185 + i * 62, opacity: ease(f, L(s, 9, t), 8), color: RED, whiteSpace: 'nowrap', border: `4px dashed ${RED}`, borderRadius: 14, padding: '0 16px', background: 'rgba(239,67,67,0.06)' }}>
            <Tex tex={g} size={40} />
          </div>
        ))}
        <Label x={1315} y={440} center={false} start={L(s, 9, 0.75)} color={RED} size={42}>bigger number &gt; 50</Label>
      </Win>
      <Win from={L(s, 10, 0)} to={end12}>
        <EqSplit x={1315} y={520} size={40} parts={sumParts.slice(0, 5)} />
        <EqSplit x={1315} y={585} size={40} parts={sumParts.slice(5)} />
      </Win>
      <Win from={L(s, 11, 0)} to={end12}>
        <Eq x={1315} y={200} start={L(s, 11, 0.15)} tex={T`(3,6) \leftrightarrow (6,3)`} size={52} />
        <Eq x={1315} y={300} start={L(s, 11, 0.55)} tex={T`23 \times 2 = ${gc(46)}`} size={64} />
      </Win>
      <Win from={end12}>
        <Eq x={1315} y={200} start={end12 + 2} tex={T`23 \times 2 = 46`} size={60} />
        <EqSplit x={1315} y={300} size={80} parts={[[T`46 + 25 =`, L(s, 12, 0.15)], [T`${gc(71)}`, L(s, 12, 0.74)]]} />
        <Chip x={1590} y={700} center start={L(s, 12, 0.97)} color={OK} size={56}>Choice A</Chip>
      </Win>
      <Answer x={1590} y={560} value="71" start={L(s, 12, 1.0)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2 ----------
const Setup: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Eq x={100} y={130} start={L(s, 0, 0.12)} tex={T`\dfrac{ab}{a + b} = m`} size={72} />
      <Eq x={100} y={340} start={L(s, 0, 0.6)} tex={T`ab = ma + mb`} size={64} />
      <Eq x={100} y={445} start={L(s, 1, 0.1)} tex={T`ab - ma - mb = 0`} size={64} />
      <Eq x={100} y={550} start={L(s, 1, 0.55)} tex={T`ab - ma - mb ${vc('+ m^2')} = ${vc('m^2')}`} size={64} />
      <Boxed x={100} y={680} start={L(s, 2, 0.25)} color={OK}>
        <Tex tex={T`(a - m)(b - m) = m^2`} size={84} color={OK} />
      </Boxed>
      <Eq x={1060} y={150} start={L(s, 3, 0.08)} tex={T`ab = mb + ma > mb`} size={56} />
      <Eq x={1060} y={240} start={L(s, 3, 0.4)} tex={T`\Rightarrow\ a > m`} size={56} />
      <Eq x={1060} y={330} start={L(s, 3, 0.7)} tex={T`\text{likewise}\ b > m`} size={56} />
      <Chip x={1060} y={450} start={L(s, 3, 0.85)} color={OK} soft size={46}>both brackets &gt; 0</Chip>
    </>
  );
};

const SPLIT_M: [number, number, string, string][] = [
  [1, 36, T`1 \times 36`, '(7,42)'],
  [2, 18, T`2 \times 18`, '(8,24)'],
  [3, 12, T`3 \times 12`, '(9,18)'],
  [4, 9, T`4 \times 9`, '(10,15)'],
];
const TABLE: [number, number][] = [[2, 1], [3, 1], [4, 2], [5, 1], [6, 4], [8, 2], [9, 1], [10, 2], [12, 4], [14, 1], [15, 1], [16, 1], [18, 1], [20, 1]];

const Split: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const t2 = L(s, 6, 0);
  return (
    <>
      {/* L0-L1: the general split and the equal pairs */}
      <Win from={0} to={L(s, 2, 0)}>
        <Eq x={100} y={150} start={L(s, 0, 0.2)} tex={T`m^2 = \square \times \square`} size={72} />
        <Eq x={100} y={270} start={L(s, 1, 0.12)} tex={T`m^2 = m \times m`} size={64} />
        <Eq x={100} y={380} start={L(s, 1, 0.3)} tex={T`a - m = m,\quad b - m = m`} size={64} />
        <Eq x={100} y={490} start={L(s, 1, 0.5)} tex={T`a = b = 2m`} size={72} color={VIO} />
        <Eq x={100} y={620} start={L(s, 1, 0.7)} tex={T`(2,2),\ (4,4),\ \ldots,\ (50,50)`} size={60} />
        <Chip x={1150} y={720} start={L(s, 1, 0.78)} color={VIO} soft size={52}><Tex tex={T`1 \le m \le 25`} size={56} /></Chip>
        <Chip x={1500} y={490} start={L(s, 1, 0.85)} color={VIO} size={80}>25</Chip>
      </Win>
      {/* L2-L5: m = 6 */}
      <Win from={L(s, 2, 0)} to={t2}>
        <Eq x={100} y={140} start={L(s, 2, 0.2)} tex={T`m = 6`} size={72} />
        <Eq x={100} y={250} start={L(s, 2, 0.6)} tex={T`m^2 = 36`} size={72} />
        <Eq x={760} y={140} start={L(s, 3, 0.05)} tex={T`(a - 6)(b - 6) = 36`} size={64} />
        {SPLIT_M.map(([a, b, tex, pair], i) => {
          const y = 390 + i * 100;
          const tS = [L(s, 3, 0.2), L(s, 3, 0.4), L(s, 3, 0.6), L(s, 3, 0.8)][i];
          const tP = [L(s, 4, 0.3), L(s, 4, 0.75), L(s, 5, 0.12), L(s, 5, 0.5)][i];
          return (
            <div key={i}>
              <Eq x={100} y={y} start={tS} tex={tex} size={64} />
              <Eq x={560} y={y} start={tP - 8} tex={T`\xrightarrow{\ +6\ }`} size={64} />
              <Eq x={880} y={y} start={tP} tex={T`(${a + 6},\ ${b + 6})`} size={64} color={C.ink} />
              <Tick x={1240} y={y - 2} start={tP + 10} size={60} />
            </div>
          );
        })}
        <Chip x={1450} y={560} start={L(s, 5, 0.75)} color={OK} soft size={48}>all ≤ 50</Chip>
      </Win>
      {/* L6-L8: the table, 23, 71 */}
      <Win from={t2}>
        <Label x={100} y={130} center={false} start={t2 + 4} color={C.muted} size={44}>every m: how many unequal pairs</Label>
        {TABLE.map(([m, n], i) => {
          const col = i % 7, row = Math.floor(i / 7);
          const st = L(s, 6, 0.04 + i * 0.045);
          return (
            <div key={m} style={{ position: 'absolute', left: 100 + col * 258, top: 200 + row * 130, width: 245, height: 116, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, padding: "0 16px", whiteSpace: 'nowrap', opacity: ease(f, st, 8), transform: `scale(${Math.min(1, 0.8 + 0.2 * pop(f, st))})` }}>
              <Tex tex={`m = ${m}`} size={42} />
              <span style={{ fontSize: 56, fontWeight: 900, color: GRN }}>{n}</span>
            </div>
          );
        })}
        <EqSplit x={100} y={470} size={60} parts={[[T`1 + 1 + 2 + 1 + 4 + 2 + \cdots`, L(s, 6, 0.55)], [T`= ${gc(23)}`, L(s, 6, 0.9)]]} />
        <Eq x={960} y={580} center start={L(s, 7, 0.2)} tex={T`2 \times 23 + 25 = ${gc(71)}`} size={100} />
        <Tick x={1520} y={570} start={L(s, 7, 0.8)} size={100} />
        <Chip x={960} y={740} center start={L(s, 8, 0.45)} color={VIO} soft size={50}>use it when m is fixed, like m = 6</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; h?: number; children: React.ReactNode }> = ({ x, y, title, start, act, h = 290, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = act.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.45) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  const A = [0, 1, 2, 3, 4].map((i) => L(s, i, 0));
  return (
    <>
      <TrapCard x={50} y={125} h={340} title="C 96" start={A[0]} act={[[A[0], A[2]]]}>
        <Label x={30} y={92} center={false} start={L(s, 0, 0.3)} color={RED} size={44}>equal pairs counted twice</Label>
        <EqSplit x={30} y={150} size={60} parts={[[T`71 + 25`, L(s, 1, 0.1)], [T`= 96`, L(s, 1, 0.3)]]} lastColor={RED} />
        <Eq x={30} y={238} start={L(s, 1, 0.5)} tex={T`(2,2) \leftrightarrow (2,2)`} size={52} />
        <Label x={560} y={246} center={false} start={L(s, 1, 0.7)} color={RED} size={44}>same pair!</Label>
      </TrapCard>
      <TrapCard x={990} y={125} h={340} title="E 142" start={A[2]} act={[[A[2], A[3]]]}>
        <Label x={30} y={92} center={false} start={L(s, 2, 0.3)} color={RED} size={44}>both orders counted twice</Label>
        <EqSplit x={30} y={170} size={64} parts={[[T`71 \times 2`, L(s, 2, 0.6)], [T`= 142`, L(s, 2, 0.85)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={50} y={490} h={290} title="D 117" start={A[3]} act={[[A[3], A[4]]]}>
        <Label x={30} y={92} center={false} start={L(s, 3, 0.2)} color={RED} size={44}>flipped the 46 again</Label>
        <EqSplit x={30} y={160} size={64} parts={[[T`71 + 46`, L(s, 3, 0.6)], [T`= 117`, L(s, 3, 0.85)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={990} y={490} h={290} title="B 73" start={A[4]} act={[[A[4], INF]]}>
        <Label x={30} y={92} center={false} start={L(s, 4, 0.2)} color={RED} size={44}>just too many</Label>
        <Chip x={30} y={160} start={L(s, 4, 0.6)} color={OK} soft size={56}>✓ 71 from both methods</Chip>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard y={200} w={1800} sz={60} lim={30} m2={L(scene, 0, 0.45)} />
    <Eq x={960} y={520} center start={L(scene, 0, 0.5)} tex={T`a \le 30,\quad b \le 30`} size={110} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={52} y={150} lim={30} />
    <Eq x={560} y={560} center start={6} tex={T`a \le 30,\quad b \le 30`} size={72} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const end = L(s, 4, 0.92);
  const rows: Row[] = [
    { lab: T`(1,1) \to (2,2)`, labAt: L(s, 0, 0.05), color: VIO, n: 15, nAt: L(s, 0, 0.75),
      items: [{ t: '(2,2)', at: L(s, 0, 0.1) }, { t: '(4,4)', at: L(s, 0, 0.25) }, { t: '', kind: 'dots', at: L(s, 0, 0.4) }, { t: '(30,30)', at: L(s, 0, 0.55) }] },
    { lab: T`(1,2) \to (3,6)`, labAt: L(s, 1, 0.05), color: GRN, n: 5, nAt: L(s, 1, 0.5),
      items: [{ t: '(3,6)', at: L(s, 1, 0.1) }, { t: '(6,12)', at: L(s, 1, 0.2) }, { t: '', kind: 'dots', at: L(s, 1, 0.3) }, { t: '(15,30)', at: L(s, 1, 0.4) }] },
    { lab: T`(1,3) \to (4,12)`, labAt: L(s, 1, 0.6), color: GRN, n: 2, nAt: L(s, 1, 0.9),
      items: [{ t: '(4,12)', at: L(s, 1, 0.65) }, { t: '(8,24)', at: L(s, 1, 0.78) }] },
    { lab: T`(1,4) \to (5,20)`, labAt: L(s, 2, 0.04), color: GRN, n: 1, nAt: L(s, 2, 0.14),
      items: [{ t: '(5,20)', at: L(s, 2, 0.06) }] },
    { lab: T`(1,5) \to (6,30)`, labAt: L(s, 2, 0.2), color: GRN, n: 1, nAt: L(s, 2, 0.3),
      items: [{ t: '(6,30)', at: L(s, 2, 0.22) }] },
    { lab: T`(2,3) \to (10,15)`, labAt: L(s, 2, 0.4), color: GRN, n: 2, nAt: L(s, 2, 0.6),
      items: [{ t: '(10,15)', at: L(s, 2, 0.42) }, { t: '(20,30)', at: L(s, 2, 0.5) }] },
    { lab: T`(3,4) \to (21,28)`, labAt: L(s, 2, 0.7), color: GRN, n: 1, nAt: L(s, 2, 0.82),
      items: [{ t: '(21,28)', kind: 'glow', at: L(s, 2, 0.72) }] },
  ];
  const sumParts: Part[] = [[`5`, L(s, 3, 0.1)], [`+ 2`, L(s, 3, 0.2)], [`+ 1`, L(s, 3, 0.3)], [`+ 1`, L(s, 3, 0.38)], [`+ 2`, L(s, 3, 0.46)], [`+ 1`, L(s, 3, 0.54)], [T`= ${gc(12)}`, L(s, 3, 0.62)]];
  const over = ['(7,42)', '(14,35)', '(24,40)', '(36,45)'];
  return (
    <>
      <Label x={50} y={128} center={false} start={L(s, 0, 0)} color={C.muted} size={40}>bigger number ≤ 30</Label>
      <div style={{ position: 'absolute', left: 0, top: 70, width: 1, height: 1 }} />
      <Board rows={rows} y0={180} pitch={84} size={46} labW={430} countX={1190} boardR={1340} />
      <Win from={L(s, 2, 0.88)} to={L(s, 4, 0)}>
        <Label x={1380} y={180} center={false} start={L(s, 2, 0.88)} color={RED} size={42}>over 30</Label>
        {over.map((o, i) => (
          <div key={i} style={{ position: 'absolute', left: 1380 + (i % 2) * 260, top: 250 + Math.floor(i / 2) * 80, whiteSpace: 'nowrap', border: `4px dashed ${C.muted}`, borderRadius: 14, padding: '0 14px', color: C.muted, opacity: 0.8 }}>
            <Tex tex={o} size={44} />
            <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 6, borderRadius: 3, background: RED, transform: 'rotate(-8deg)' }} />
          </div>
        ))}
      </Win>
      <Win from={L(s, 3, 0)} to={L(s, 4, 0)}>
        <EqSplit x={1380} y={440} size={40} parts={sumParts.slice(0, 4)} />
        <EqSplit x={1380} y={505} size={40} parts={sumParts.slice(4)} />
        <Eq x={1380} y={600} start={L(s, 3, 0.75)} tex={T`12 \times 2 = ${gc(24)}`} size={64} />
      </Win>
      <Win from={L(s, 4, 0)}>
        <Eq x={1380} y={230} start={L(s, 4, 0.05)} tex={T`12 \times 2 = 24`} size={56} />
        <EqSplit x={1380} y={330} size={72} parts={[[T`24 + 15 =`, L(s, 4, 0.12)], [T`${gc(39)}`, L(s, 4, 0.81)]]} />
      </Win>
      <Answer x={1620} y={640} value="39" start={end} chime={CHIME} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  return (
    <>
      <Win from={0} to={L(s, 2, 0.05)}>
        <Eq x={960} y={250} center start={L(s, 0, 0.2)} tex={T`a = g x,\quad b = g y,\quad \gcd(x, y) = 1`} size={76} />
        <EqSplit x={960} y={460} center size={84} parts={[[T`\gcd(x + y,\ xy) = 1`, L(s, 1, 0.15)], [T`\Rightarrow`, L(s, 1, 0.5)], [T`${gc('(x + y) \\mid g')}`, L(s, 1, 0.6)]]} />
      </Win>
      <SignOff start={at(s, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-gcd': Gcd,
  'sol1-key': Key,
  'sol1-family': Family,
  'sol1-count': Count,
  'sol2-setup': Setup,
  'sol2-split': Split,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the hook equation and a few ladder chips. No answer, no choices.
const TChip: React.FC<{ t: string; color?: string }> = ({ t, color = GRN }) => (
  <div style={{ border: `5px solid ${color}`, background: '#fff', borderRadius: 20, padding: '2px 22px', boxShadow: '0 5px 14px rgba(30,40,80,0.14)' }}>
    <Tex tex={t} size={64} color={color} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Count the', <span key="p" style={{ color: RED }}>Pairs!</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
      <Tex tex={T`21 + 28 = ${gc(49)}`} size={78} />
      <Tex tex={T`${gc(49)} \mid 21 \times 28`} size={78} />
      <div style={{ display: 'flex', gap: 18, marginTop: 10 }}>
        <TChip t="(3,6)" />
        <TChip t="(10,15)" />
      </div>
      <div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
        <TChip t="(21,28)" color={AMB} />
        <div style={{ width: 96, height: 96, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);
