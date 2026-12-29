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

export const SLUG = '2026-12-24-minus-reverse-396';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // x, the first digit
const OK = C.green;
const VIO = C.violet; // z, the last digit
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3'; // y, the middle digit

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame of the last spoken word of line i. */
const lastW = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + ws[ws.length - 1][1];
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX piece at a fixed x (so a strike or box can sit on it). */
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

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 18, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dimAt < INF ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (dimAt < INF ? 1 - 0.55 * ease(f, dimAt, 10) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- digit tiles: x green, y grey, z violet ----------
const XYZ = [GRN, MET, VIO];
const Tile: React.FC<{ x: number; y: number; s: number; ch: string; color: string; start: number; end?: number; ring?: number; ringColor?: string; ringEnd?: number; out?: number }> = ({
  x, y, s, ch, color, start, end = INF, ring = INF, ringColor = AMB, ringEnd = INF, out = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const gone = ease(f, out, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.7 * gone), transform: `scale(${Math.min(1, pop(f, start)) * (1 - 0.25 * gone)})` }}>
      <div style={{ width: s, height: s, borderRadius: s * 0.2, background: color, color: '#fff', fontSize: s * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.16)' }}>{ch}</div>
      {f >= ring && f < ringEnd && <div style={{ position: 'absolute', left: -9, top: -9, width: s + 18, height: s + 18, boxSizing: 'border-box', border: `8px solid ${ringColor}`, borderRadius: s * 0.26, opacity: ease(f, ring, 8) }} />}
    </div>
  );
};
/** Three tiles in a row (pitch = s * 1.18). */
const Row3: React.FC<{ x: number; y: number; s: number; chars: string[]; order?: number[]; start: number; step?: number; end?: number; rings?: [number, number?][]; out?: number }> = ({
  x, y, s, chars, order = [0, 1, 2], start, step = 5, end = INF, rings = [], out = INF,
}) => (
  <>
    {order.map((o, i) => (
      <Tile key={i} x={x + i * s * 1.18} y={y} s={s} ch={chars[i]} color={XYZ[o]} start={start + i * step} end={end}
        ring={rings[i]?.[0] ?? INF} ringEnd={rings[i]?.[1] ?? INF} out={o === 1 ? out : INF} />
    ))}
  </>
);

/** A pair card: first digit, an empty middle tile, last digit. */
const PCard: React.FC<{ x: number; y: number; a: string; b: string; start: number; end?: number; s?: number; red?: boolean; ghost?: boolean; dimAt?: number }> = ({
  x, y, a, b, start, end = INF, s = 88, red = false, ghost = false, dimAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  const o = ease(f, start, 6) * (ghost ? 0.3 : 1) * (1 - 0.55 * ease(f, dimAt, 10));
  const t = (bg: string, ch: string | null, i: number) => (
    <div key={i} style={{ width: s, height: s, borderRadius: s * 0.2, background: red ? '#fff' : bg, border: red ? `6px solid ${RED}` : 'none', boxSizing: 'border-box', color: red ? RED : '#fff', fontSize: s * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>{ch}</div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: o }}>
      {t(GRN, a, 0)}{t(MET, null, 1)}{t(VIO, b, 2)}
    </div>
  );
};
const PP = 108;

// ---------- question card and the answer chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many three-digit numbers with {mk(m1, 'ones digit not 0')} are exactly {mk(m3, '396')} more than the number formed by {mk(m2, 'reversing their digits')}?
    </div>
  );
};
const CHOICES = ['40', '45', '50', '55', '60'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const around = wf(scene, 0, 'around');
  const sh = wf(scene, 0, 'three hundred');
  return (
    <>
      <Row3 x={560} y={215} s={150} chars={['?', '?', '?']} start={0} />
      <Label x={825} y={395} start={around} size={84} color={AMB}>⇅</Label>
      <Row3 x={560} y={520} s={150} chars={['?', '?', '?']} order={[2, 1, 0]} start={around} />
      <Chip x={1250} y={380} start={sh} color={RED} size={100}>− 396</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'forty'), wf(scene, 3, 'forty five'), wf(scene, 3, 'fifty'), wf(scene, 3, 'fifty five'), wf(scene, 3, 'sixty')];
  return (
    <>
      <QCard y={160} w={1700} sz={56} start={0} m1={wf(scene, 1, 'ones digit not zero')} m2={wf(scene, 2, 'reversing')} m3={wf(scene, 2, 'three hundred')} />
      <ChoiceRow x={60} y={560} size={56} pulses={pulses} start={0} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const zero = wf(scene, 1, 'zero');
  const A = ['1', '2', '3'];
  const nums = ['one', 'two', 'three'];
  const first = nums.map((w) => wf(scene, 0, w));
  const second = [...nums].reverse().map((w) => wf(scene, 0, w, 0, 0, 1));
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={355} size={48} />
      {A.map((d, i) => <Tile key={'a' + i} x={100 + i * 112} y={560} s={96} ch={d} color={XYZ[i]} start={first[i]} />)}
      <Label x={450} y={562} center={false} size={64} color={C.muted} start={wf(scene, 0, 'becomes')}>→</Label>
      {[...A].reverse().map((d, i) => <Tile key={'b' + i} x={560 + i * 112} y={560} s={96} ch={d} color={XYZ[2 - i]} start={second[i]} />)}
      <Row3 x={1200} y={560} s={96} chars={['x', 'y', 'z']} start={at(scene, 1)} rings={[[INF], [INF], [zero]]} />
      <Chip x={1200} y={690} start={zero} color={RED} soft size={52}>ones digit ≠ 0</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={540} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const Place: SceneComponent = ({ scene }) => {
  const num = wf(scene, 0, 'number');
  const dig = wf(scene, 0, 'digits');
  const rev2 = wf(scene, 2, 'reverse');
  const cancels = wf(scene, 3, 'cancels');
  const lx = 600;
  const R1 = 170, R2 = 270, R3 = 400, R4 = 490, R5 = 620, R6 = 740;
  return (
    <>
      <Row3 x={80} y={170} s={120} chars={['?', '?', '?']} start={0} end={dig + 25} />
      <Row3 x={80} y={170} s={120} chars={['x', 'y', 'z']} start={dig} step={9} out={cancels} />
      <Label x={80} y={305} center={false} size={52} color={C.muted} start={num}>N</Label>
      <Row3 x={80} y={420} s={120} chars={['z', 'y', 'x']} order={[2, 1, 0]} start={rev2} step={5} out={cancels} />
      <Label x={80} y={555} center={false} size={52} color={C.muted} start={rev2}>reverse</Label>
      {/* L2, L3: the two expressions */}
      <Eq x={lx + 190} y={R1} start={wf(scene, 1, 'so')} tex="N =" size={56} />
      <Eq x={940} y={R1} start={wf(scene, 1, 'hundred')} tex={T`100x`} size={56} />
      <Eq x={1130} y={R1} start={wf(scene, 1, 'ten')} tex={T`+\,10y`} size={56} />
      <Eq x={1360} y={R1} start={lastW(scene, 1)} tex={T`+\,z`} size={56} />
      <Eq x={lx + 47} y={R2} start={rev2} tex={T`\text{reverse} =`} size={56} />
      <Eq x={940} y={R2} start={wf(scene, 2, 'hundred')} tex={T`100z`} size={56} />
      <Eq x={1130} y={R2} start={wf(scene, 2, 'ten')} tex={T`+\,10y`} size={56} />
      <Eq x={1360} y={R2} start={lastW(scene, 2)} tex={T`+\,x`} size={56} />
      {/* L4: the 10y cancels in both */}
      <Strike x={1120} y={R1 + 36} w={200} start={cancels} />
      <Strike x={1120} y={R2 + 36} w={200} start={cancels + 6} />
      {/* L5 */}
      <Eq x={lx} y={R3} start={wf(scene, 4, 'leaves')} tex={T`N - \text{reverse} =`} size={56} />
      <Eq x={1045} y={R3} start={wf(scene, 4, 'ninety')} tex={T`99x`} size={56} />
      <Eq x={1175} y={R3} start={wf(scene, 4, 'minus')} tex={T`-\,99z`} size={56} />
      <Eq x={973} y={R4} start={wf(scene, 4, 'times')} tex={T`= 99\,(x - z)`} size={56} />
      {/* L6 */}
      <Eq x={1345} y={R4} start={wf(scene, 5, 'three hundred')} tex={T`= 396`} size={56} />
      <EqSplit x={lx} y={R5} size={56} parts={[[T`4 \times 99 =`, wf(scene, 5, 'four')], [T`400 - 4 =`, wf(scene, 5, 'four hundred')], [T`396`, wf(scene, 5, 'three hundred')]]} />
      <Eq x={lx} y={R6} start={lastW(scene, 5)} tex={T`x - z = 4`} size={64} color={OK} />
      <Box x={lx - 24} y={R6 - 4} w={372} h={98} start={lastW(scene, 5)} />
    </>
  );
};

// ---------- solution 1: counting ----------
const LX = 100, LY = 165;
const Count: SceneComponent = ({ scene }) => {
  const P: [string, string, string][] = [['9', '5', 'nine and five'], ['8', '4', 'eight and four'], ['7', '3', 'seven and three'], ['6', '2', 'six and two'], ['5', '1', 'five and one']];
  const z0 = wf(scene, 1, 'four and zero');
  const d0 = wf(scene, 2, 'zero');
  const d9 = wf(scene, 2, 'nine');
  const g = wf(scene, 4, 'fifty');
  const end = lineEnd(scene, 4);
  return (
    <>
      {P.map(([a, b, ph], k) => <PCard key={k} x={LX} y={LY + k * PP} a={a} b={b} start={wf(scene, 0, ph)} />)}
      <Eq x={LX + 340} y={LY + 125} start={0} tex={T`x - z = 4`} size={64} color={OK} />
      <PCard x={LX} y={LY + 5 * PP} a="4" b="0" red start={z0} />
      <Chip x={LX + 330} y={LY + 5 * PP + 14} start={wf(scene, 1, "can't")} color={RED} soft size={48}>ones digit ≠ 0</Chip>
      <Chip x={LX + 330} y={LY + 14} start={wf(scene, 1, 'five pairs')} color={GRN} size={56}>5 pairs</Chip>
      {/* L3: all ten middle digits, 0 to 9 */}
      <Label x={1000} y={165} center={false} size={52} color={C.muted} start={wf(scene, 2, 'middle')}>middle digit</Label>
      {Array.from({ length: 10 }, (_, k) => <Tile key={'m' + k} x={1000 + k * 84} y={255} s={76} ch={String(k)} color={MET} start={Math.round(d0 + (k * (d9 - d0)) / 9)} />)}
      <Chip x={1000} y={375} start={wf(scene, 2, 'ten choices')} color={VIO} soft size={56}>10 choices</Chip>
      <EqSplit x={1000} y={520} size={76} parts={[[T`5 \times 10 =`, wf(scene, 3, 'five times ten')], [T`50`, g]]} lastColor={OK} />
      <ChoiceRow x={850} y={690} size={52} start={g - 8} greenAt={g} />
      <Confetti x={1650} y={500} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: add it back ----------
const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L7 = at(scene, 6);
  const BXC = 330, TS = 130, BP = TS * 1.18; // BP = the tile pitch of Row3
  const cx = (c: number) => BXC + c * BP;
  const R0 = 290, R1 = 435, R2 = 600;
  const onesA = wf(scene, 1, 'ones');
  const carryA = wf(scene, 2, 'carries');
  const tensA = wf(scene, 4, 'tens');
  const hundA = wf(scene, 5, 'hundreds');
  const rx = 930;
  const dig = (ch: string, c: number, start: number) => (
    <Label key={ch} x={cx(c) + TS / 2} y={R1 + 10} start={start} size={96} weight={900}>{ch}</Label>
  );
  const col = (c: number, s: number, e: number) => <Box key={s} x={cx(c) - 11} y={R0 - 14} w={TS + 22} h={R2 + TS - R0 + 28} start={s} end={e} color={AMB} />;
  const rows = [200, 295, 390, 485, 580, 675];
  return (
    <>
      <Row3 x={cx(0)} y={R0} s={TS} chars={['z', 'y', 'x']} order={[2, 1, 0]} start={wf(scene, 0, 'reverse')} step={4} />
      <Label x={cx(0) - 80} y={R1 + 14} start={wf(scene, 0, 'plus')} size={96} color={C.muted}>+</Label>
      <Chip x={rx} y={180} start={0} end={onesA} color={OK} size={64}>C 50 ✓</Chip>
      <Eq x={rx} y={320} start={wf(scene, 0, 'another')} end={onesA} tex={T`N - \text{reverse} = 396`} size={64} />
      <EqSplit x={rx} y={430} end={onesA} size={64} parts={[[T`\text{reverse}`, wf(scene, 0, 'reverse')], [T`+\,396`, wf(scene, 0, 'three hundred')], [T`= N`, wf(scene, 0, 'makes')]]} />
      {dig('3', 0, wf(scene, 0, 'three hundred'))}
      {dig('9', 1, wf(scene, 0, 'ninety'))}
      {dig('6', 2, wf(scene, 0, 'six'))}
      <div style={{ position: 'absolute', left: cx(0) - 110, top: R1 + TS + 16, width: 3 * BP + 110, height: 8, borderRadius: 4, background: C.ink, opacity: ease(f, wf(scene, 0, 'makes'), 10) }} />
      <Row3 x={cx(0)} y={R2} s={TS} chars={['x', 'y', 'z']} start={wf(scene, 0, 'makes')} step={4} />
      {col(2, onesA, carryA)}
      {col(1, tensA, hundA)}
      {col(0, hundA, L7)}
      <Chip x={cx(1) + TS / 2} center y={172} start={carryA} end={tensA} color={AMB} size={56}>carry 1</Chip>
      <Chip x={cx(1) + TS / 2} center y={172} start={wf(scene, 4, 'carried')} end={hundA} color={AMB} size={56}>carry 1</Chip>
      <Chip x={cx(0) + TS / 2} center y={172} start={wf(scene, 5, 'carried')} end={L7} color={AMB} size={56}>carry 1</Chip>
      <Eq x={rx} y={rows[0]} start={wf(scene, 1, 'plus')} end={L7} tex={T`x + 6 \text{ ends in } z`} size={56} />
      <Eq x={rx} y={rows[1]} start={wf(scene, 2, 'bigger')} end={L7} tex={T`x > z`} size={56} />
      <Eq x={rx} y={rows[2]} start={wf(scene, 3, 'is z')} end={L7} tex={T`x + 6 = z + 10`} size={56} />
      <Eq x={rx} y={rows[3]} start={wf(scene, 3, 'four more')} end={L7} tex={T`x = z + 4`} size={56} color={OK} />
      <Eq x={rx} y={rows[4]} start={wf(scene, 4, 'plus nine')} end={L7} tex={T`y + 9 + 1 = y + 10`} size={56} />
      <Chip x={rx + 580} y={rows[4] - 6} start={wf(scene, 4, 'works')} end={L7} color={OK} soft size={48}>any y works</Chip>
      <Eq x={rx} y={rows[5]} start={wf(scene, 5, 'plus three')} end={L7} tex={T`z + 3 + 1 = z + 4`} size={56} />
      <Eq x={rx + 535} y={rows[5]} start={wf(scene, 5, "that's")} end={L7} tex={T`= x\ \checkmark`} size={56} color={OK} />
      {/* L7 */}
      <Chip x={rx} y={200} start={wf(scene, 6, 'five pairs')} color={GRN} size={56}>5 pairs</Chip>
      <Chip x={rx} y={310} start={wf(scene, 6, 'ten middle')} color={VIO} soft size={56}>10 middle digits</Chip>
      <EqSplit x={rx} y={440} size={76} parts={[[T`5 \times 10 =`, wf(scene, 6, 'ten middle')], [T`50`, wf(scene, 6, 'fifty')]]} lastColor={OK} />
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 330;
const CPOS = [[50, 150], [990, 150], [50, 500], [990, 500]];
const Head: React.FC<{ x: number; y: number; start: number; val: string; strike?: number }> = ({ x, y, start, val, strike = INF }) => (
  <>
    <Chip x={x + 28} y={y + 16} start={start} color={RED} size={56}>{val}</Chip>
    <Strike x={x + 20} y={y + 50} w={190} start={strike} color={C.ink} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [B, E, A, D] = CPOS;
  const cs = 72;
  return (
    <>
      {/* B 45 */}
      <Card x={B[0]} y={B[1]} w={CW} h={CH} start={wf(scene, 0, 'traps')} dimAt={L(1)} dim={0.45} />
      <Win from={wf(scene, 0, 'forty five')} dimAt={L(1)}>
        <Head x={B[0]} y={B[1]} start={wf(scene, 0, 'forty five')} val="B 45" strike={wf(scene, 0, 'works')} />
        <Chip x={B[0] + 300} y={B[1] + 16} start={wf(scene, 0, 'zero')} color={RED} soft size={48}>middle ≠ 0 ✗</Chip>
        <EqSplit x={B[0] + 28} y={B[1] + 122} size={56} parts={[[T`602`, wf(scene, 0, 'six hundred two')], [T`-\,206 = 396`, wf(scene, 0, 'works')]]} lastColor={OK} />
        <Chip x={B[0] + 28} y={B[1] + 222} start={wf(scene, 0, 'fine')} color={OK} soft size={48}>602 works ✓</Chip>
      </Win>
      {/* E 60 */}
      <Card x={E[0]} y={E[1]} w={CW} h={CH} start={wf(scene, 1, 'sixty')} dimAt={L(2)} dim={0.45} />
      <Win from={wf(scene, 1, 'sixty')} dimAt={L(2)}>
        <Head x={E[0]} y={E[1]} start={wf(scene, 1, 'sixty')} val="E 60" strike={wf(scene, 1, 'bans')} />
        <PCard x={E[0] + 28} y={E[1] + 122} s={cs} a="4" b="0" red start={wf(scene, 1, 'four and zero')} />
        <Chip x={E[0] + 300} y={E[1] + 118} start={wf(scene, 1, 'sixth pair')} color={RED} soft size={48}>a sixth pair</Chip>
        <Label x={E[0] + 28} y={E[1] + 230} center={false} size={48} color={RED} start={wf(scene, 1, 'bans')}>ones digit ≠ 0</Label>
      </Win>
      {/* A 40 */}
      <Card x={A[0]} y={A[1]} w={CW} h={CH} start={wf(scene, 2, 'forty')} dimAt={L(3)} dim={0.45} />
      <Win from={wf(scene, 2, 'forty')} dimAt={L(3)}>
        <Head x={A[0]} y={A[1]} start={wf(scene, 2, 'forty')} val="A 40" strike={wf(scene, 2, 'times ten')} />
        <PCard x={A[0] + 28} y={A[1] + 122} s={cs} a="9" b="5" ghost start={wf(scene, 2, 'nine and five')} />
        <Chip x={A[0] + 300} y={A[1] + 118} start={wf(scene, 2, 'missed')} color={RED} soft size={48}>missed one pair</Chip>
        <EqSplit x={A[0] + 28} y={A[1] + 218} size={56} parts={[[T`4 \times 10 =`, wf(scene, 2, 'four pairs')], [T`40`, wf(scene, 2, 'times ten')]]} />
      </Win>
      {/* D 55 */}
      <Card x={D[0]} y={D[1]} w={CW} h={CH} start={wf(scene, 3, 'fifty five')} />
      <Win from={wf(scene, 3, 'fifty five')}>
        <Head x={D[0]} y={D[1]} start={wf(scene, 3, 'fifty five')} val="D 55" strike={wf(scene, 3, "can't")} />
        <Chip x={D[0] + 28} y={D[1] + 116} start={wf(scene, 3, 'every pair')} color={VIO} soft size={48}>every pair → 10 numbers</Chip>
        <Chip x={D[0] + 28} y={D[1] + 222} start={wf(scene, 3, 'end in zero')} color={RED} soft size={48}>count ends in 0</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Row3 x={80} y={330} s={130} chars={['x', 'y', 'z']} start={0} />
      <Label x={298} y={468} size={64} color={AMB} start={wf(scene, 1, 'more')}>⇅</Label>
      <Row3 x={80} y={560} s={130} chars={['z', 'y', 'x']} order={[2, 1, 0]} start={wf(scene, 1, 'reverse')} step={5} />
      <Chip x={600} y={190} start={wf(scene, 0, 'zero')} color={RED} soft size={52}>ones digit ≠ 0</Chip>
      <Eq x={600} y={330} start={wf(scene, 1, 'ninety three')} tex={T`N - \text{reverse} = 693`} size={64} />
      <div style={{ position: 'absolute', left: 600, top: 470, opacity: ease(f, wf(scene, 1, 'how many'), 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many 3-digit N?</div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Row3 x={80} y={330} s={130} chars={['x', 'y', 'z']} start={-100} />
    <Row3 x={80} y={560} s={130} chars={['z', 'y', 'x']} order={[2, 1, 0]} start={-100} />
    <Label x={298} y={468} size={64} color={AMB} start={-100}>⇅</Label>
    <Chip x={600} y={190} start={0} color={RED} soft size={52}>ones digit ≠ 0</Chip>
    <Eq x={600} y={330} start={-100} tex={T`N - \text{reverse} = 693`} size={64} />
    <div style={{ position: 'absolute', left: 600, top: 470, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 56, fontWeight: 900 }}>How many 3-digit N?</div>
    <Countdown scene={scene} seconds={5} x={1600} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const RX = 960;
  return (
    <>
      <Eq x={RX} y={190} start={wf(scene, 0, 'six hundred')} tex={T`693 =`} size={56} />
      <Eq x={RX + 190} y={190} start={wf(scene, 0, 'is seven', 1)} tex={T`7 \times 99`} size={56} />
      <Eq x={RX} y={290} start={wf(scene, 0, 'seven more')} tex={T`x - z = 7`} size={56} color={OK} />
      <PCard x={100} y={165} a="7" b="0" red start={wf(scene, 1, 'seven and zero')} />
      <Chip x={440} y={179} start={wf(scene, 1, 'out')} color={RED} soft size={48}>ones digit ≠ 0</Chip>
      <PCard x={100} y={165 + PP} a="8" b="1" start={wf(scene, 1, 'eight and one')} />
      <PCard x={100} y={165 + 2 * PP} a="9" b="2" start={wf(scene, 1, 'nine and two')} />
      <Chip x={100} y={165 + 3 * PP + 10} start={wf(scene, 1, 'would pass')} color={RED} soft size={48}>first digit &gt; 9 ✗</Chip>
      <Chip x={440} y={165 + PP + 30} start={wf(scene, 2, 'two pairs')} color={GRN} size={56}>2 pairs</Chip>
      <Chip x={RX} y={400} start={wf(scene, 2, 'ten choices')} color={VIO} soft size={56}>10 choices</Chip>
      <EqSplit x={RX} y={530} size={76} parts={[[T`2 \times 10 =`, wf(scene, 2, 'we have')], [T`20`, wf(scene, 3, 'twenty')]]} lastColor={OK} />
      <Chip x={RX} y={660} start={wf(scene, 3, 'twenty')} color={OK} size={64}>20 numbers</Chip>
      <Confetti x={1500} y={450} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const cancel = wf(scene, 0, 'cancels');
  const left = wf(scene, 1, 'left');
  return (
    <>
      <Row3 x={560} y={165} s={140} chars={['x', 'y', 'z']} start={0} out={cancel} rings={[[left, undefined], [INF], [left, undefined]]} />
      <Label x={560 + 3 * 165 + 50} y={192} center={false} size={72} color={C.muted} start={0}>N</Label>
      <Label x={500} y={345} start={0} size={96} weight={900} color={C.muted}>−</Label>
      <Row3 x={560} y={340} s={140} chars={['z', 'y', 'x']} order={[2, 1, 0]} start={4} out={cancel} rings={[[left, undefined], [INF], [left, undefined]]} />
      <Label x={560 + 3 * 165 + 50} y={367} center={false} size={72} color={C.muted} start={4}>reverse</Label>
      <Chip x={960} y={535} center start={cancel} color={RED} soft size={56}>the middle digit cancels</Chip>
      <Eq x={960} y={640} center start={wf(scene, 1, 'ninety')} tex={T`99\,(x - z)`} size={110} />
      <SignOff start={at(scene, 2, 0.1)} text="Flip your own number!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-place': Place,
  'sol1-count': Count,
  sol2: Add,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): blank digit tiles over their mirror image. No digits, no answer.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: number) => <div key={k} style={{ width: 120, height: 120, borderRadius: 24, background: c, boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }} />;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Flip And', <span key="u" style={{ color: RED }}>Shrink</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 16 }}>{XYZ.map((c, i) => tile(c, i))}</div>
        <div style={{ fontSize: 90, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ display: 'flex', gap: 16 }}>{[...XYZ].reverse().map((c, i) => tile(c, i))}</div>
        <div style={{ marginTop: 14, background: RED, color: '#fff', borderRadius: 999, padding: '2px 40px', fontSize: 96, fontWeight: 900 }}>− 396</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
