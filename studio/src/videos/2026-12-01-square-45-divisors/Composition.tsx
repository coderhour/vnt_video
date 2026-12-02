import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-square-45-divisors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = C.blue;
const EDGE = '#cfd4e2';

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const P1 = gc('+1');

/** Scene-relative frame at fraction t of line i. */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; op?: number }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; op?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: (1 - ease(f, end - 7, 7)) * op }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 48, fontWeight: 800, color: C.ink }}>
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

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

/** Soft bar (underline etc.) that grows left to right. */
const Bar: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color: string; end?: number }> = ({ x, y, w, h = 12, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 14), height: h, borderRadius: h / 2, background: color }} />;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

// ---------- factor tiles: a prime as a coloured tile with its exponent ----------
const PCOL: Record<string, string> = { '2': GRN, '3': VIO, '5': AMB, '7': BLU };
const tileColor = (p: string | number) => PCOL[String(p)] ?? ({ p: '#7d8699', q: '#7d8699', r: '#7d8699' } as Record<string, string>)[String(p)] ?? '#4f9aa8';

const FT: React.FC<{ x: number; y: number; prime: string | number; exp?: number | string; exp2?: number | string; swAt?: number; start: number; end?: number; size?: number }> = ({
  x, y, prime, exp, exp2, swAt = INF, start, end = INF, size = 130,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sw = f >= swAt;
  const e = sw && exp2 !== undefined ? exp2 : exp;
  const bump = sw ? 1 + 0.18 * Math.sin(Math.PI * Math.min(1, (f - swAt) / 20)) : 1;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: 26, background: tileColor(prime), color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.62, fontWeight: 900, boxShadow: '0 6px 18px rgba(30,40,80,0.16)', transform: `scale(${pop(f, start) * bump})`, opacity: ease(f, start, 6) * (1 - ease(f, (end === INF ? INF : end - 7), 7)) }}>
      <span>{prime}</span>
      {e !== undefined && <sup style={{ fontSize: size * 0.4, fontWeight: 900, lineHeight: 1, marginTop: -size * 0.35, marginLeft: 4 }}>{e}</sup>}
    </div>
  );
};

/** A numeric chip for the staircase and result lists. */
type Kind = 'ok' | 'bad' | 'plain' | 'ghost';
const NumChip: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; h?: number; size?: number; kind?: Kind; children: React.ReactNode }> = ({ x, y, start, end = INF, w, h = 70, size = 48, kind = 'plain', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const col = kind === 'ok' ? OK : kind === 'bad' || kind === 'ghost' ? RED : C.ink;
  const bg = kind === 'ok' ? 'rgba(33,196,93,0.14)' : kind === 'bad' || kind === 'ghost' ? 'rgba(239,67,67,0.08)' : '#fff';
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', padding: w ? 0 : '0 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', borderRadius: 16, border: `4px ${kind === 'ghost' ? 'dashed' : 'solid'} ${kind === 'plain' ? EDGE : col}`, background: bg, color: col, fontSize: size, fontWeight: 800, opacity: ease(f, start, 8) * (kind === 'ghost' ? 0.7 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${Math.min(1, 0.8 + 0.2 * pop(f, start))})` }}>
      {children}
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many positive integers {mk(m1, <Tex tex={T`n \le 400`} size={sz} />)} does {mk(m2, <><Tex tex="n^2" size={sz} /> have exactly 45 positive divisors</>)}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many <Tex tex="n" size={sz} /> {mk(m1, <>up to 100</>)} does <Tex tex="n^2" size={sz} /> have exactly {mk(m2, '27')} divisors?
    </div>
  );
};

const CHOICES = ['24', '27', '30', '33', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Tile: React.FC<{ x: number; y: number; tex: string; start?: number; size?: number; w?: number; h?: number }> = ({ x, y, tex, start = 0, size = 110, w = 230, h = 160 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 30, background: '#fff', border: `5px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

/** The rule chip: (exponent + 1) x (exponent + 1). */
const RuleCard: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number }> = ({ x, y, start = -10, end = INF, size = 48 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `5px solid ${GRN}`, borderRadius: 28, padding: '8px 30px', whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <Tex tex={T`(\text{exponent} ${P1}) \times (\text{exponent} ${P1})`} size={size} />
    </div>
  );
};

// ---------- the shape table (compact, left) ----------
const SHAPES = [T`p^{22}`, T`p^{7}q`, T`p^{4}q^{2}`, T`p^{2}qr`];
const ShapeTable: React.FC<{ counts: [number | string, number][]; active?: number; head?: number }> = ({ counts, active = -1, head = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={60} y={150} center={false} start={head} size={48} color={C.muted}>shape</Label>
      <Label x={410} y={150} center={false} start={head} size={48} color={C.muted}>how many</Label>
      {SHAPES.map((s, i) => {
        const c = counts[i];
        const shown = c && f >= c[1];
        const on = active === i;
        return (
          <div key={i} style={{ position: 'absolute', left: 40, top: 215 + i * 92, width: 580, height: 80, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${on ? VIO : EDGE}`, display: 'flex', alignItems: 'center', opacity: ease(f, head, 8), boxShadow: on ? '0 6px 20px rgba(123,97,255,0.25)' : 'none' }}>
            <div style={{ width: 380, paddingLeft: 30 }}><Tex tex={s} size={56} /></div>
            <div style={{ width: 150, textAlign: 'center', fontSize: 60, fontWeight: 900, color: shown ? (c[0] === 0 ? RED : OK) : C.muted, opacity: shown ? ease(f, c[1], 8) : 0.5 }}>{shown ? c[0] : '?'}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(f / 5);
  const b = L(scene, 1, 0.12);
  return (
    <>
      <Eq x={960} y={150} center start={3} tex={T`n \le 400`} size={120} />
      <Tile x={300} y={360} tex="n" start={L(scene, 0, 0.3)} size={100} w={190} />
      <div style={{ position: 'absolute', left: 520, top: 380, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, L(scene, 0, 0.45), 8) }}>→</div>
      <Tile x={680} y={360} tex="n^2" start={L(scene, 0, 0.45)} size={100} w={230} />
      <div style={{ position: 'absolute', left: 960, top: 380, fontSize: 110, fontWeight: 900, color: C.muted, opacity: ease(f, L(scene, 0, 0.7), 8) }}>→</div>
      <Chip x={1130} y={395} start={L(scene, 0, 0.7)} color={OK} size={84}>45 divisors</Chip>
      <Chip x={470} y={600} center start={b} color={GRN} soft size={68}>More than 25</Chip>
      <Chip x={1450} y={600} center start={L(scene, 1, 0.35)} color={VIO} soft size={68}>Fewer than 25</Chip>
      <div style={{ position: 'absolute', left: 960, top: 560, transform: `translateX(-50%) scale(${pulse})`, fontSize: 140, fontWeight: 900, color: AMB, opacity: ease(f, L(scene, 1, 0.35), 8) }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [L(scene, 3, 0.35), L(scene, 3, 0.6), L(scene, 3, 0.85), L(scene, 4, 0.2), L(scene, 4, 0.7)];
  return (
    <>
      <Eq x={560} y={104} start={0} tex={T`n \le 400`} size={56} />
      <Eq x={1100} y={104} start={0} tex={T`n^2 \to ${gc(45)}\text{ divisors}`} size={56} />
      <Win from={0}>
        <QCard y={230} w={1800} sz={56} m1={L(scene, 1, 0.7)} m2={L(scene, 2, 0.45)} />
      </Win>
      <ChoiceRow x={120} y={560} size={56} pulses={pulses} start={L(scene, 3, 0)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = L(scene, 0, 0.05), not = L(scene, 0, 0.42), rng = L(scene, 0, 0.66);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={60} y={335} size={48} />
      <Eq x={560} y={470} center start={sq} tex="n^2" size={150} color={C.ink} />
      <Bar x={400} y={645} w={320} start={sq + 6} color={GRN} />
      <Label x={560} y={680} start={sq + 10} color={GRN} size={48}>count these divisors</Label>
      <Eq x={1260} y={470} center start={not - 8} tex="n" size={150} color={C.muted} />
      <Strike x={1170} y={560} w={190} start={not} />
      <Label x={1260} y={680} start={not + 6} color={RED} size={48}>not n</Label>
      {f >= rng && (
        <div style={{ position: 'absolute', left: 1180, top: 440, opacity: 0 }} />
      )}
      <Bar x={160} y={770} w={1600} h={14} start={rng} color={VIO} />
      <Label x={160} y={788} start={rng} center={false} color={VIO} size={52}>1</Label>
      <Label x={1760} y={788} start={rng + 14} center color={VIO} size={52}>400</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={450} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the divisor rule ----------
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = L(scene, 3, 0), L4 = L(scene, 4, 0), L5 = L(scene, 5, 0), L6 = L(scene, 6, 0);
  const sw = L(scene, 3, 0.32);
  const p2 = [L(scene, 1, 0.2), L(scene, 1, 0.27), L(scene, 1, 0.34), L(scene, 1, 0.41)];
  const p3 = [L(scene, 1, 0.68), L(scene, 1, 0.75), L(scene, 1, 0.82)];
  const GX = 1250, GY = 420;
  const rowsV = [1, 2, 4, 8], colsV = [1, 3, 9];
  const hdr = L(scene, 1, 0.9);
  return (
    <>
      {/* L0: 72 = 2^3 x 3^2 */}
      <Win from={0} to={L3}>
        <Eq x={100} y={160} start={L(scene, 0, 0.2)} tex={T`72 =`} size={90} />
        <FT x={330} y={140} prime={2} exp={3} start={L(scene, 0, 0.45)} />
        <Eq x={485} y={160} start={L(scene, 0, 0.6)} tex={T`\times`} size={80} />
        <FT x={580} y={140} prime={3} exp={2} start={L(scene, 0, 0.72)} />
        {/* L1: powers of 2 and 3 */}
        <Label x={100} y={330} start={L(scene, 1, 0.1)} center={false} size={48} color={GRN}>powers of 2</Label>
        {rowsV.map((v, i) => <NumChip key={`a${i}`} x={440 + i * 100} y={322} w={88} start={p2[i]} size={52}>{v}</NumChip>)}
        <Label x={100} y={398} start={L(scene, 1, 0.45)} center={false} size={48} color={C.muted}>exponent 0 to 3</Label>
        <Label x={100} y={480} start={L(scene, 1, 0.55)} center={false} size={48} color={VIO}>powers of 3</Label>
        {colsV.map((v, i) => <NumChip key={`b${i}`} x={440 + i * 100} y={472} w={88} start={p3[i]} size={52}>{v}</NumChip>)}
        <Label x={100} y={548} start={L(scene, 1, 0.9)} center={false} size={48} color={C.muted}>exponent 0 to 2</Label>
        {/* grid of products (fills in L2) */}
        {colsV.map((v, c) => <Label key={`h${c}`} x={GX + 80 + c * 156} y={GY - 78} start={hdr} size={56} color={VIO}>{v}</Label>)}
        {rowsV.map((v, r) => <Label key={`g${r}`} x={GX - 56} y={GY + 12 + r * 88} start={hdr} size={56} color={GRN}>{v}</Label>)}
        {rowsV.map((rv, r) => colsV.map((cv, c) => {
          const s = L(scene, 2, 0.02) + (r * 3 + c) * 8;
          if (f < s) return null;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: GX + c * 156, top: GY + r * 88, width: 150, height: 80, boxSizing: 'border-box', borderRadius: 14, background: '#fff', border: `4px solid ${EDGE}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 8) }}>{rv * cv}</div>
          );
        }))}
        {/* L2: 4 x 3 = 12 and the rule */}
        <EqSplit x={100} y={630} size={72} parts={[[T`4 \times 3`, L(scene, 2, 0.12)], [T`= 12`, L(scene, 2, 0.5)]]} lastColor={OK} />
        <EqSplit x={100} y={730} size={60} parts={[[T`d(72) =`, L(scene, 2, 0.72)], [T`(3 ${P1})`, L(scene, 2, 0.76)], [T`(2 ${P1})`, L(scene, 2, 0.8)]]} />
      </Win>
      <RuleCard x={790} y={140} start={L(scene, 2, 0.58)} end={L(scene, 6, 0) + 150} size={48} />
      {/* L3: squaring */}
      <Win from={L3}>
        <Eq x={100} y={285} start={L3} end={sw} tex={T`72 =`} size={90} />
        <Eq x={100} y={285} start={sw} tex={T`72^2 =`} size={90} />
        <FT x={420} y={265} prime={2} exp={3} exp2={6} swAt={sw} start={L3 + 4} />
        <Eq x={580} y={285} start={L3 + 8} tex={T`\times`} size={80} />
        <FT x={680} y={265} prime={3} exp={2} exp2={4} swAt={sw} start={L3 + 10} />
        {/* L4: exponents double */}
        <Chip x={485} y={430} center start={L(scene, 4, 0.08)} color={AMB} size={48}>× 2</Chip>
        <Chip x={745} y={430} center start={L(scene, 4, 0.14)} color={AMB} size={48}>× 2</Chip>
        <Label x={485} y={500} start={L(scene, 4, 0.58)} color={VIO} size={52}>6 even</Label>
        <Label x={745} y={500} start={L(scene, 4, 0.7)} color={VIO} size={52}>4 even</Label>
        {/* L5: even + 1 = odd */}
        <Eq x={1000} y={300} start={L(scene, 5, 0.12)} tex={T`\text{even} + 1 = \text{odd}`} size={72} color={VIO} />
        <EqSplit x={1000} y={420} size={64} parts={[[T`6 ${P1} =`, L(scene, 5, 0.5)], [T`7`, L(scene, 5, 0.58)]]} lastColor={OK} />
        <EqSplit x={1000} y={510} size={64} parts={[[T`4 ${P1} =`, L(scene, 5, 0.7)], [T`5`, L(scene, 5, 0.78)]]} lastColor={OK} />
        {/* L6: 7 x 5 = 35 */}
        <EqSplit x={100} y={680} size={72} parts={[[T`d(72^2) =`, L6 + 8], [T`7 \times 5`, L(scene, 6, 0.28)], [T`= 35`, L(scene, 6, 0.55)], [<span key="k" style={{ color: OK, fontSize: 72, fontWeight: 900 }}>✓</span>, L(scene, 6, 0.75)]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- solution 1: shapes from 45 ----------
const Split: SceneComponent = ({ scene }) => {
  const L3 = L(scene, 3, 0);
  const rowsY = [300, 400, 500, 600];
  const facs = [T`45`, T`15 \times 3`, T`9 \times 5`, T`5 \times 3 \times 3`];
  const facAt = [L(scene, 1, 0.08), L(scene, 1, 0.3), L(scene, 1, 0.55), L(scene, 1, 0.78)];
  const shapeAt = [L(scene, 3, 0.45), L(scene, 4, 0.5), L(scene, 5, 0.5), L(scene, 6, 0.55)];
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={100} y={150} start={L(scene, 0, 0.1)} tex={T`45 = \text{odd} \times \text{odd} \times \cdots`} size={64} />
      <Label x={100} y={235} start={L(scene, 0, 0.6)} center={false} color={VIO} size={48}>each factor bigger than 1</Label>
      {facs.map((t, i) => <Eq key={i} x={110} y={rowsY[i]} start={facAt[i]} tex={t} size={64} />)}
      {/* L2: undo a factor */}
      <Win from={L(scene, 2, 0)} to={L3}>
        <Eq x={1060} y={290} start={L(scene, 2, 0.1)} tex={T`2a ${P1} = 9`} size={68} />
        <Eq x={1060} y={400} start={L(scene, 2, 0.5)} tex={T`9 \xrightarrow{\;-1\;} 8 \xrightarrow{\;\div 2\;} 4`} size={60} />
        <Eq x={1060} y={510} start={L(scene, 2, 0.85)} tex={T`a = ${vc(4)}`} size={68} />
      </Win>
      {/* shapes */}
      {[0, 1, 2, 3].map((i) => f >= shapeAt[i] - 10 && (
        <div key={i} style={{ position: 'absolute', left: 640, top: rowsY[i] + 6, opacity: ease(f, shapeAt[i] - 10, 8) }}>
          <Tex tex={T`\Rightarrow`} size={56} color={C.muted} />
        </div>
      ))}
      <Eq x={780} y={rowsY[0]} start={shapeAt[0]} tex={SHAPES[0]} size={72} />
      <Eq x={780} y={rowsY[1]} start={shapeAt[1]} tex={SHAPES[1]} size={72} />
      <Eq x={780} y={rowsY[2]} start={shapeAt[2]} tex={SHAPES[2]} size={72} />
      <Eq x={780} y={rowsY[3]} start={shapeAt[3]} tex={SHAPES[3]} size={72} />
      <Label x={1080} y={rowsY[1] + 8} start={shapeAt[1] + 14} center={false} color={RED} size={48}>p ≠ q</Label>
      <Label x={1080} y={rowsY[3] + 8} start={shapeAt[3] + 14} center={false} color={VIO} size={48}>three different primes</Label>
    </>
  );
};

// ---------- solution 1: the three small shapes ----------
const Small: SceneComponent = ({ scene }) => {
  const L1 = L(scene, 1, 0), L3 = L(scene, 3, 0);
  const counts: [number | string, number][] = [[0, L(scene, 0, 0.88)], [1, L(scene, 2, 0.88)], [3, L(scene, 4, 0.94)]];
  const active = (() => 0)();
  void active;
  return (
    <>
      <SmallTable scene={scene} counts={counts} />
      {/* L0 */}
      <Win from={0} to={L1}>
        <EqSplit x={720} y={200} size={64} parts={[[T`2^{22} =`, L(scene, 0, 0.25)], [T`4\,194\,304`, L(scene, 0, 0.45)], [T`${rc('> 400')}`, L(scene, 0, 0.68)]]} />
        <Label x={720} y={300} start={L(scene, 0, 0.82)} center={false} color={RED} size={56}>none</Label>
      </Win>
      {/* L1, L2 */}
      <Win from={L1} to={L3}>
        <Eq x={720} y={190} start={L(scene, 1, 0.08)} tex={T`2^7 = 128`} size={64} />
        <EqSplit x={720} y={290} size={64} parts={[[T`128 \times 3 =`, L(scene, 1, 0.32)], [T`384`, L(scene, 1, 0.42)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 64 }}>✓</span>, L(scene, 1, 0.5)]]} lastColor={OK} />
        <EqSplit x={720} y={390} size={64} parts={[[T`128 \times 5 =`, L(scene, 1, 0.68)], [T`640`, L(scene, 1, 0.78)], [<span key="k" style={{ color: RED, fontWeight: 900, fontSize: 64 }}>✗</span>, L(scene, 1, 0.84)]]} lastColor={RED} />
        <EqSplit x={720} y={520} size={64} parts={[[T`3^7 =`, L(scene, 2, 0.2)], [T`2187`, L(scene, 2, 0.32)], [<span key="k" style={{ color: RED, fontWeight: 900, fontSize: 64 }}>✗</span>, L(scene, 2, 0.45)]]} lastColor={RED} />
        <Chip x={720} y={640} start={L(scene, 2, 0.75)} color={OK} soft size={52}>one number: 384</Chip>
      </Win>
      {/* L3 */}
      <Win from={L3}>
        <EqSplit x={720} y={190} size={64} parts={[[T`16 \times 9 =`, L(scene, 3, 0.2)], [T`144`, L(scene, 3, 0.34)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 64 }}>✓</span>, L(scene, 3, 0.42)]]} lastColor={OK} />
        <EqSplit x={720} y={290} size={64} parts={[[T`16 \times 25 =`, L(scene, 3, 0.55)], [T`400`, L(scene, 3, 0.72)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 64 }}>✓</span>, L(scene, 3, 0.8)]]} lastColor={OK} />
        <Label x={1330} y={300} start={L(scene, 3, 0.86)} center={false} color={OK} size={48}>400 counts: n ≤ 400</Label>
        {/* L4 */}
        <EqSplit x={720} y={410} size={64} parts={[[T`81 \times 4 =`, L(scene, 4, 0.1)], [T`324`, L(scene, 4, 0.22)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 64 }}>✓</span>, L(scene, 4, 0.3)]]} lastColor={OK} />
        <NumChip x={720} y={530} start={L(scene, 4, 0.42)} size={48} kind="ghost"><Tex tex={T`16 \times 49 = 784`} size={48} /></NumChip>
        <NumChip x={720} y={620} start={L(scene, 4, 0.52)} size={48} kind="ghost"><Tex tex={T`81 \times 25 = 2025`} size={48} /></NumChip>
        <NumChip x={720} y={710} start={L(scene, 4, 0.62)} size={48} kind="ghost"><Tex tex={T`625 \times 4 = 2500`} size={48} /></NumChip>
        <Chip x={1400} y={620} start={L(scene, 4, 0.8)} color={OK} soft size={52}>three numbers</Chip>
      </Win>
    </>
  );
};
const SmallTable: React.FC<{ scene: Scene; counts: [number | string, number][] }> = ({ scene, counts }) => {
  const f = useCurrentFrame();
  const act = f < L(scene, 2, 0) + 0 ? 0 : -1;
  const a = f < L(scene, 3, 0) ? (f < L(scene, 0, 1) ? 0 : 1) : 2;
  void act;
  return <ShapeTable counts={counts} active={a} head={0} />;
};

// ---------- solution 1: the big shape ----------
const STEP = 8;
const QRow: React.FC<{ x: number; y: number; q: number; items: number[]; ghost?: number; start: number; step?: number; count?: boolean; ghostAt?: number }> = ({ x, y, q, items, ghost, start, step = STEP, count = true, ghostAt }) => {
  const end = start + items.length * step;
  return (
    <>
      <Eq x={x} y={y + 2} start={start - 6} tex={T`${q} \times`} size={60} />
      {items.map((v, i) => <NumChip key={v} x={x + 130 + i * 88} y={y} w={78} start={start + i * step} kind="ok" size={48}>{v}</NumChip>)}
      {ghost !== undefined && <NumChip x={x + 130 + items.length * 88} y={y} w={78} start={ghostAt ?? end + 6} kind="ghost" size={48}>{ghost}</NumChip>}
      {count && <Eq x={x + 130 + (items.length + 1) * 88 + 20} y={y + 2} start={end + 4} tex={T`= ${gc(items.length)}`} size={60} />}
    </>
  );
};

const Big: SceneComponent = ({ scene }) => {
  const s = scene;
  const X = 720;
  const counts: [number | string, number][] = [[0, 0], [1, 0], [3, 0], [26, L(s, 9, 0.92)]];
  const TO = (i: number) => L(s, i, 0);
  const active = 3;
  return (
    <>
      <ShapeTable counts={counts} active={active} head={0} />
      {/* p = 2 */}
      <Win from={0} to={TO(5)}>
        <Eq x={X} y={150} start={L(s, 0, 0.08)} end={TO(1) + 20} tex={T`n = p^2\, q\, r`} size={64} />
        <Eq x={X} y={250} start={L(s, 0, 0.55)} end={TO(1) + 20} tex={T`p = 2:\; p^2 = 4`} size={64} />
        <Eq x={X} y={150} start={L(s, 1, 0.12)} tex={T`p = 2:\; 4qr \le 400 \Rightarrow qr \le 100`} size={56} />
        <Label x={X} y={232} start={L(s, 1, 0.6)} center={false} color={AMB} size={48}>q and r: odd primes (2 is taken)</Label>
        <QRow x={X} y={330} q={3} items={[5, 7, 11, 13, 17, 19, 23, 29, 31]} ghost={37} start={L(s, 2, 0.12)} step={Math.round((L(s, 2, 0.6) - L(s, 2, 0.12)) / 9)} ghostAt={L(s, 2, 0.88)} />
        <QRow x={X} y={430} q={5} items={[7, 11, 13, 17, 19]} ghost={23} start={L(s, 3, 0.08)} step={14} />
        <QRow x={X} y={530} q={7} items={[11, 13]} ghost={17} start={L(s, 3, 0.62)} step={14} />
        <EqSplit x={X} y={640} size={72} parts={[[T`9`, L(s, 4, 0.1)], [T`+ 5`, L(s, 4, 0.3)], [T`+ 2`, L(s, 4, 0.5)], [T`= 16`, L(s, 4, 0.7)]]} lastColor={OK} />
      </Win>
      {/* p = 3 */}
      <Win from={TO(5)} to={TO(7)}>
        <Eq x={X} y={150} start={L(s, 5, 0.15)} tex={T`p = 3:\; 9qr \le 400 \Rightarrow qr \le 44`} size={56} />
        <Label x={X} y={232} start={L(s, 5, 0.7)} center={false} color={AMB} size={52}>q can be 2!</Label>
        <QRow x={X} y={330} q={2} items={[5, 7, 11, 13, 17, 19]} ghost={23} start={L(s, 6, 0.1)} step={13} />
        <QRow x={X} y={430} q={5} items={[7]} start={L(s, 6, 0.6)} step={13} />
        <EqSplit x={X} y={540} size={72} parts={[[T`6 + 1`, L(s, 6, 0.72)], [T`= 7`, L(s, 6, 0.88)]]} lastColor={OK} />
      </Win>
      {/* p = 5 */}
      <Win from={TO(7)} to={TO(8)}>
        <Eq x={X} y={150} start={L(s, 7, 0.08)} tex={T`p = 5:\; 25qr \le 400 \Rightarrow qr \le 16`} size={56} />
        <QRow x={X} y={330} q={2} items={[3, 7]} ghost={11} start={L(s, 7, 0.4)} step={30} />
      </Win>
      {/* p = 7 */}
      <Win from={TO(8)} to={TO(9)}>
        <Eq x={X} y={150} start={L(s, 8, 0.08)} tex={T`p = 7:\; 49qr \le 400 \Rightarrow qr \le 8`} size={56} />
        <QRow x={X} y={330} q={2} items={[3]} ghost={5} start={L(s, 8, 0.4)} step={30} />
      </Win>
      {/* p = 11 and the 26 */}
      <Win from={TO(9)} to={TO(10)}>
        <Eq x={X} y={150} start={L(s, 9, 0.08)} tex={T`p = 11:\; 121qr \le 400 \Rightarrow qr \le 3`} size={56} />
        <Label x={X} y={232} start={L(s, 9, 0.3)} center={false} color={RED} size={52}>no room: none</Label>
        <EqSplit x={X} y={340} size={72} parts={[[T`16`, L(s, 9, 0.58)], [T`+ 7`, L(s, 9, 0.66)], [T`+ 2`, L(s, 9, 0.74)], [T`+ 1`, L(s, 9, 0.82)], [T`= 26`, L(s, 9, 0.9)]]} lastColor={OK} />
      </Win>
      {/* the total */}
      <Win from={TO(10)}>
        <EqSplit x={X} y={330} size={80} parts={[[T`0`, L(s, 10, 0.2)], [T`+ 1`, L(s, 10, 0.3)], [T`+ 3`, L(s, 10, 0.4)], [T`+ 26`, L(s, 10, 0.5)], [T`= 30`, L(s, 10, 0.68)]]} lastColor={OK} />
        <Label x={1580} y={735} start={L(s, 10, 0.86)} color={OK} size={56}>Choice C</Label>
        <Confetti x={1580} y={600} start={L(s, 10, 0.9)} seed={30} />
      </Win>
      <Answer x={1580} y={600} value="30" start={L(s, 10, 0.88)} chime={CHIME} />
    </>
  );
};

// ---------- solution 2: three primes, times one ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = scene;
  const T1 = L(s, 2, 0), T2 = L(s, 3, 0), T3 = L(s, 4, 0), T3b = L(s, 5, 0), T4 = L(s, 6, 0), T5 = L(s, 7, 0);
  const trip = (x: number, y: number, n: number, a: number[], at0: number, step: number) => (
    <>
      <Eq x={x} y={y} start={at0} tex={`${n} = ${a.join(' \\cdot ')}`} size={72} />
      {a.map((p, i) => (
        <EqSplit key={i} x={x + i * 560} y={y + 130} size={60} parts={[[T`${n} \times ${p} =`, at0 + 20 + i * step], [`${n * p}`, at0 + 30 + i * step]]} lastColor={OK} />
      ))}
    </>
  );
  const cards: [number, number[], number[]][] = [
    [66, [2, 3, 11], [132, 198]], [70, [2, 5, 7], [140, 350]], [78, [2, 3, 13], [156, 234]], [102, [2, 3, 17], [204, 306]], [114, [2, 3, 19], [228, 342]],
  ];
  const small: [number, string, number][] = [
    [105, '3·5·7', 315], [110, '2·5·11', 220], [130, '2·5·13', 260], [138, '2·3·23', 276], [154, '2·7·11', 308],
    [170, '2·5·17', 340], [174, '2·3·29', 348], [182, '2·7·13', 364], [186, '2·3·31', 372], [190, '2·5·19', 380],
  ];
  return (
    <>
      {/* L0, L1 */}
      <Win from={0} to={T1}>
        <Eq x={960} y={170} center start={L(s, 0, 0.2)} tex={T`n = p^2\, q\, r`} size={88} />
        <Eq x={960} y={330} center start={L(s, 0, 0.6)} tex={T`n = (p\, q\, r) \times p`} size={88} />
        <Chip x={960} y={500} center start={L(s, 1, 0.2)} color={VIO} soft size={52}>three different primes × one of them</Chip>
      </Win>
      {/* L2: 30 */}
      <Win from={T1} to={T2}>
        {trip(120, 220, 30, [2, 3, 5], L(s, 2, 0.12), 55)}
        <Chip x={960} y={560} center start={L(s, 2, 0.88)} color={OK} soft size={60}>3 numbers</Chip>
      </Win>
      <Win from={T2} to={T3}>
        {trip(120, 220, 42, [2, 3, 7], L(s, 3, 0.1), 40)}
        <Chip x={960} y={560} center start={L(s, 3, 0.85)} color={OK} soft size={60}>3 more</Chip>
      </Win>
      {/* L4: ten with two ways */}
      <Win from={T3} to={T3b}>
        <Chip x={960} y={200} center start={L(s, 4, 0.3)} color={VIO} soft size={64}>at least 2 more, so pqr ≤ 200</Chip>
        <Eq x={960} y={400} center start={L(s, 4, 0.6)} tex={T`p\,q\,r \le 200`} size={110} />
        <Label x={960} y={600} start={L(s, 4, 0.8)} color={C.muted} size={52}>list every product of 3 different primes</Label>
      </Win>
      <Win from={T3b} to={T4}>
        {cards.map(([n, a, r], i) => {
          const st = L(s, 5, 0.04 + i * 0.16);
          return (
            <div key={n}>
              <NumChip x={190 + i * 360} y={190} w={150} h={84} start={st} size={56}>{n}</NumChip>
              <Eq x={265 + i * 360} y={290} center start={st + 4} tex={a.join('\\cdot')} size={52} />
              <NumChip x={90 + i * 360} y={390} w={150} h={76} start={st + 8} kind="ok" size={52}>{r[0]}</NumChip>
              <NumChip x={90 + i * 360 + 170} y={390} w={150} h={76} start={st + 14} kind="ok" size={52}>{r[1]}</NumChip>
            </div>
          );
        })}
        <Chip x={960} y={560} center start={L(s, 5, 0.88)} color={OK} soft size={60}>2 each: 10 numbers</Chip>
      </Win>
      {/* L5: ten with one way */}
      <Win from={T4} to={T5}>
        {small.map(([n, fac, r], i) => {
          const st = L(s, 6, 0.02 + i * 0.04);
          const col = i % 5, row = Math.floor(i / 5);
          return <NumChip key={n} x={50 + col * 370} y={170 + row * 100} w={350} h={84} start={st} kind="ok" size={48}><Tex tex={`${n} \\to ${r}`} size={50} /></NumChip>;
        })}
        <Chip x={960} y={400} center start={L(s, 6, 0.5)} color={OK} soft size={60}>1 way each: 10 numbers</Chip>
        <NumChip x={960 - 380} y={520} w={760} h={90} start={L(s, 6, 0.78)} kind="ghost" size={48}><Tex tex={T`195 = 3\cdot 5\cdot 13 \to 585`} size={52} /></NumChip>
        <Label x={960} y={635} start={L(s, 6, 0.85)} color={RED} size={48}>too big: 0 ways</Label>
      </Win>
      {/* L6 */}
      <Win from={T5}>
        <EqSplit x={960} y={250} center size={90} parts={[[T`6`, L(s, 7, 0.1)], [T`+ 10`, L(s, 7, 0.2)], [T`+ 10`, L(s, 7, 0.3)], [T`= 26`, L(s, 7, 0.4)], [<span key="k" style={{ color: OK, fontSize: 90, fontWeight: 900 }}>✓</span>, L(s, 7, 0.5)]]} lastColor={OK} />
        <Chip x={960} y={450} center start={L(s, 7, 0.55)} color={OK} soft size={56}>Solution 1 also gave 26</Chip>
        <Label x={960} y={580} start={L(s, 7, 0.75)} color={C.muted} size={52}>a second sort catches slips</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; title: string; start: number; act: [number, number][]; h?: number; w?: number; children: React.ReactNode }> = ({ x, y, title, start, act, h = 290, w = 880, children }) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const on = act.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (on ? 1 : 0.4) }}>
      <div style={{ position: 'absolute', left: 24, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 30px', fontSize: 52, fontWeight: 900 }}>{title}</div>
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = scene;
  const A = [0, 1, 2, 3, 4, 5].map((i) => L(s, i, 0));
  return (
    <>
      <TrapCard x={60} y={125} title="B 27" start={A[0]} act={[[A[0], A[1]]]}>
        <Label x={30} y={100} center={false} start={L(s, 0, 0.38)} color={RED} size={48}>missed the split 9 × 5</Label>
        <EqSplit x={30} y={175} size={64} parts={[[T`26`, L(s, 0, 0.7)], [T`+ 1`, L(s, 0, 0.82)], [T`= 27`, L(s, 0, 0.92)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={980} y={125} title="B 27" start={A[1]} act={[[A[1], A[2]]]}>
        <Label x={30} y={100} center={false} start={L(s, 1, 0.1)} color={RED} size={48}>stopped the squared prime at 3</Label>
        <EqSplit x={30} y={175} size={64} parts={[[T`16`, L(s, 1, 0.5)], [T`+ 7`, L(s, 1, 0.62)], [T`+ 3`, L(s, 1, 0.76)], [T`+ 1`, L(s, 1, 0.86)], [T`= 27`, L(s, 1, 0.94)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={60} y={430} title="A 24" start={A[2]} act={[[A[2], A[3]]]}>
        <Label x={30} y={100} center={false} start={L(s, 2, 0.3)} color={RED} size={48}>forgot q can be 2 when p = 3</Label>
        <EqSplit x={30} y={175} size={64} parts={[[T`30`, L(s, 2, 0.75)], [T`- 6`, L(s, 2, 0.84)], [T`= 24`, L(s, 2, 0.94)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={980} y={430} title="D 33" start={A[3]} act={[[A[3], A[4]]]}>
        <Label x={30} y={92} center={false} start={L(s, 3, 0.3)} color={RED} size={48}>9 × 5 and 5 × 9 counted apart</Label>
        <EqSplit x={30} y={140} size={48} parts={[[T`p^4q^2 \text{ and } p^2q^4:\ 144,\ 400,\ 324`, L(s, 3, 0.6)]]} />
        <EqSplit x={30} y={198} size={56} parts={[[T`30`, L(s, 3, 0.78)], [T`+ 3`, L(s, 3, 0.86)], [T`= 33`, L(s, 3, 0.94)]]} lastColor={RED} />
      </TrapCard>
      <TrapCard x={60} y={735} h={100} w={1800} title="E 36" start={A[4]} act={[[A[4], INF]]}>
        <Label x={300} y={14} center={false} start={L(s, 4, 0.3)} color={RED} size={50}>too many: both sorts say 30</Label>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard y={200} w={1800} sz={60} m1={L(scene, 0, 0.45)} m2={L(scene, 0, 0.8)} />
    <Eq x={960} y={520} center start={L(scene, 0, 0.8)} tex={T`n \le 100,\quad n^2 \to ${gc(27)}\text{ divisors}`} size={84} />
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={52} y={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const s = scene;
  const ys = [160, 260, 360];
  const end = L(s, 3, 0.9);
  return (
    <>
      {/* L0: splits */}
      <Eq x={100} y={ys[0]} start={L(s, 0, 0.2)} tex={T`27`} size={64} />
      <Eq x={100} y={ys[1]} start={L(s, 0, 0.5)} tex={T`9 \times 3`} size={64} />
      <Eq x={100} y={ys[2]} start={L(s, 0, 0.78)} tex={T`3 \times 3 \times 3`} size={64} />
      {/* L1: shapes */}
      {ys.map((y, i) => <Eq key={i} x={520} y={y + 2} start={L(s, 1, [0.25, 0.58, 0.88][i])} tex={T`\Rightarrow`} size={56} />)}
      <Eq x={620} y={ys[0]} start={L(s, 1, 0.25)} tex={T`p^{13}`} size={68} />
      <Eq x={620} y={ys[1]} start={L(s, 1, 0.58)} tex={T`p^{4}q`} size={68} />
      <Eq x={620} y={ys[2]} start={L(s, 1, 0.88)} tex={T`p\,q\,r`} size={68} />
      {/* L2: small shapes */}
      <EqSplit x={1000} y={ys[0]} size={56} parts={[[T`2^{13} =`, L(s, 2, 0.1)], [T`8192`, L(s, 2, 0.18)], [<span key="k" style={{ color: RED, fontWeight: 900, fontSize: 56 }}>✗</span>, L(s, 2, 0.24)]]} lastColor={RED} />
      <EqSplit x={1000} y={ys[1] - 8} size={56} parts={[[T`16 \times 3 =`, L(s, 2, 0.38)], [T`48`, L(s, 2, 0.46)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 56 }}>✓</span>, L(s, 2, 0.5)]]} lastColor={OK} />
      <EqSplit x={1000} y={ys[1] + 62} size={56} parts={[[T`16 \times 5 =`, L(s, 2, 0.6)], [T`80`, L(s, 2, 0.68)], [<span key="k" style={{ color: OK, fontWeight: 900, fontSize: 56 }}>✓</span>, L(s, 2, 0.72)]]} lastColor={OK} />
      <EqSplit x={1000} y={ys[1] + 132} size={56} parts={[[T`16 \times 7 =`, L(s, 2, 0.7)], [T`112`, L(s, 2, 0.76)], [<span key="k" style={{ color: RED, fontWeight: 900, fontSize: 56 }}>✗</span>, L(s, 2, 0.8)]]} lastColor={RED} />
      <EqSplit x={1000} y={ys[1] + 202} size={56} parts={[[T`81 \times 2 =`, L(s, 2, 0.88)], [T`162`, L(s, 2, 0.93)], [<span key="k" style={{ color: RED, fontWeight: 900, fontSize: 56 }}>✗</span>, L(s, 2, 0.97)]]} lastColor={RED} />
      {/* L3: three primes */}
      <Label x={100} y={520} start={L(s, 3, 0.02)} center={false} color={C.muted} size={48}>three primes</Label>
      {[30, 42, 66, 70, 78].map((v, i) => <NumChip key={v} x={100 + i * 170} y={590} w={150} start={L(s, 3, 0.18 + i * 0.08)} kind="ok" size={52}>{v}</NumChip>)}
      {[102, 105, 110].map((v, i) => <NumChip key={v} x={100 + i * 170} y={690} w={150} start={L(s, 3, 0.58 + i * 0.05)} kind="ghost" size={52}>{v}</NumChip>)}
      <Label x={640} y={705} start={L(s, 3, 0.7)} center={false} color={RED} size={48}>over 100</Label>
      <EqSplit x={1130} y={620} size={88} parts={[[T`2 + 5`, L(s, 3, 0.62)], [T`= 7`, L(s, 3, 0.84)]]} lastColor={OK} />
      <Answer x={1620} y={650} value="7" start={end} chime={CHIME} />
      <Confetti x={1620} y={650} start={end} seed={7} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = scene;
  const f = useCurrentFrame();
  const L1 = L(s, 1, 0), L2 = L(s, 2, 0);
  const box = (x: number, start: number, color: string, children: React.ReactNode) => (
    <div style={{ position: 'absolute', left: x, top: 300, width: 500, height: 230, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 52, fontWeight: 800, lineHeight: 1.25, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.05, pop(f, start))})`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
  );
  return (
    <>
      <Win from={0} to={L1}>
        <Eq x={960} y={170} center start={L(s, 0, 0.1)} tex={T`n = p^{a}\, q^{b} \cdots`} size={72} />
        <Eq x={960} y={290} center start={L(s, 0, 0.3)} tex={T`n^2 = p^{${vc('2a')}}\, q^{${vc('2b')}} \cdots`} size={72} />
        <Eq x={960} y={420} center start={L(s, 0, 0.55)} tex={T`d(n^2) = (2a ${P1})(2b ${P1}) \cdots`} size={72} />
        <Chip x={960} y={580} center start={L(s, 0, 0.8)} color={VIO} soft size={56}>every factor is odd</Chip>
      </Win>
      <Win from={L1} to={L2 + 10}>
        {box(90, L(s, 1, 0.1), GRN, <>1. Split 45 into odd factors</>)}
        <Label x={640} y={375} start={L(s, 1, 0.4)} color={AMB} size={90}>→</Label>
        {box(690, L(s, 1, 0.4), VIO, <>2. Turn each split into a shape</>)}
        <Label x={1240} y={375} start={L(s, 1, 0.7)} color={AMB} size={90}>→</Label>
        {box(1290, L(s, 1, 0.7), OK, <>3. Count each shape</>)}
      </Win>
      <SignOff start={at(s, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  rule: Rule,
  'sol1-split': Split,
  'sol1-small': Small,
  'sol1-big': Big,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the split tree of 45 into odd factors. No answer.
const FTile: React.FC<{ v: number; w?: number }> = ({ v, w = 118 }) => {
  const col = v === 3 ? VIO : v === 5 ? AMB : v === 9 ? '#4f9aa8' : '#4f9aa8';
  return <div style={{ width: w, height: 104, borderRadius: 22, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900, boxShadow: '0 5px 14px rgba(30,40,80,0.16)' }}>{v}</div>;
};
const Times = () => <div style={{ fontSize: 56, fontWeight: 900, color: C.muted }}>×</div>;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['More Than', <span key="u"><span style={{ color: RED }}>25</span>?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      <div style={{ fontSize: 64, fontWeight: 900 }}><Tex tex="n^2" size={72} />: <span style={{ color: OK }}>45</span></div>
      <div style={{ width: 150, height: 104, borderRadius: 22, background: '#fff', border: `5px solid ${OK}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900 }}>45</div>
      <div style={{ width: 8, height: 26, background: EDGE }} />
      {[[15, 3], [9, 5], [5, 3, 3]].map((row, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {row.map((v, j) => <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>{j > 0 && <Times />}<FTile v={v} /></div>)}
        </div>
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
