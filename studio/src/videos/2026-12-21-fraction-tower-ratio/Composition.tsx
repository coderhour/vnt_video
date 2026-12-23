import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-fraction-tower-ratio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const BLU = C.blue;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- the towers ----------
const TOPT = T`\dfrac12+\dfrac13+\dfrac14+\cdots+\dfrac19`;
const BOTT = T`\dfrac81+\dfrac72+\dfrac63+\cdots+\dfrac18`;
const TOPV = T`\dfrac12+\dfrac13+\cdots+\dfrac17`;
const BOTV = T`\dfrac61+\dfrac52+\cdots+\dfrac16`;
const SUM = T`\dfrac12+\dfrac13+\cdots+\dfrac19`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a result shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  const first = Math.min(...parts.map((p) => p[1]));
  if (f < first || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.9), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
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
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 24, background: 'rgba(12,194,129,0.10)', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- the tower: top row / bar / bottom row ----------
const GAPT = 10;
const BAR = 6;
const rowH = (size: number) => Math.round(size * 2.7);
const towerH = (size: number) => 2 * rowH(size) + 2 * GAPT + BAR;

const Tower: React.FC<{
  top: string; bot: string; size: number;
  boxTop?: [number, number]; boxBot?: [number, number];
  sideTop?: React.ReactNode; sideBot?: React.ReactNode; link?: number; linkX?: number;
}> = ({ top, bot, size, boxTop, boxBot, sideTop, sideBot, link, linkX = 400 }) => {
  const f = useCurrentFrame();
  const RH = rowH(size);
  const row = (tex: string, box: [number, number] | undefined, side: React.ReactNode) => {
    const on = box ? ease(f, box[0], 10) * (1 - ease(f, box[1] - 7, 7)) : 0;
    return (
      <div style={{ position: 'relative', height: RH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', padding: '0 20px', borderRadius: 22,
        border: `5px solid ${on > 0.02 ? `rgba(60,131,246,${on})` : 'transparent'}`, background: `rgba(60,131,246,${0.09 * on})` }}>
        <Tex tex={tex} size={size} color={C.ink} />
        {side && <div style={{ position: 'absolute', left: '100%', top: 0, height: '100%', marginLeft: 110, display: 'flex', alignItems: 'center' }}>{side}</div>}
      </div>
    );
  };
  const D = RH + 2 * GAPT + BAR;
  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
      {row(top, boxTop, sideTop)}
      <div style={{ height: BAR, margin: `${GAPT}px 0`, borderRadius: 3, background: C.ink }} />
      {row(bot, boxBot, sideBot)}
      {link !== undefined && f >= link && (
        <div style={{ position: 'absolute', left: `calc(100% + ${linkX}px)`, top: RH / 2, height: D, width: 160, opacity: ease(f, link, 10) }}>
          <svg width={60} height={D} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={30} y1={20} x2={30} y2={D - 20} stroke={VIO} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
            <polygon points="30,0 14,26 46,26" fill={VIO} />
            <polygon points={`30,${D} 14,${D - 26} 46,${D - 26}`} fill={VIO} />
          </svg>
          <div style={{ position: 'absolute', left: 78, top: D / 2 - 45, fontSize: 90, fontWeight: 900, color: VIO }}>?</div>
        </div>
      )}
    </div>
  );
};

const Tag: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: ease(f, start, 8), transform: `scale(${0.9 + 0.1 * ease(f, start, 10)})`, whiteSpace: 'nowrap', background: '#fff', border: `4px solid ${VIO}`, color: VIO, borderRadius: 999, padding: '4px 24px', fontSize: 50, fontWeight: 900 }}>{children}</div>
  );
};

/** Two stacked lines under a tile, e.g. "8+1" then "=9", each fading in at its own frame. */
const Badge2: React.FC<{ cx: number; y: number; a: string; b: string; sa: number; sb: number }> = ({ cx, y, a, b, sa, sb }) => {
  const f = useCurrentFrame();
  if (f < Math.min(sa, sb)) return null;
  const line = (t: string, s: number, dy: number) => (
    <div style={{ position: 'absolute', left: cx, top: y + dy, transform: `translate(-50%, ${(1 - ease(f, s, 10)) * 12}px)`, opacity: ease(f, s, 8), whiteSpace: 'nowrap' }}><Tex tex={t} size={56} color={GRN} /></div>
  );
  return <>{line(a, sa, 0)}{line(b, sb, 66)}</>;
};

/** "What is <tower> ?" card. align 'left' keeps room for the pause ring on the right. */
const QStage: React.FC<{ y: number; size: number; left?: number; k?: number; tower: React.ComponentProps<typeof Tower> }> = ({ y, size, left, k = 1, tower }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: left ?? 0, right: left === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: left === undefined ? 'center' : 'flex-start', opacity: ease(f, 0, 8) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: C.card, borderRadius: 28, padding: '18px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 800,
        transform: `translateY(${(1 - k) * 90}px) scale(${1 + 0.25 * (1 - k)})` }}>
        <span>What is</span>
        <Tower {...tower} size={size} />
        <span>?</span>
      </div>
    </div>
  );
};

// ---------- choices ----------
const CHT = [T`\dfrac1{10}`, T`\dfrac19`, T`\dfrac18`, T`\dfrac29`, T`\dfrac89`];
type CS = { red?: number; cross?: number; green?: number };
const ChoiceRow: React.FC<{ y: number; left?: number; pops?: number[]; pulses?: number[]; st?: Record<number, CS>; end?: number }> = ({ y, left, pops = [0, 0, 0, 0, 0], pulses = [], st = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: left ?? 0, right: left === undefined ? 0 : undefined, top: y, display: 'flex', justifyContent: left === undefined ? 'center' : 'flex-start', gap: 22, opacity: 1 - ease(f, end - 7, 7) }}>
      {CHT.map((c, i) => {
        const s = st[i] ?? {};
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = s.green !== undefined && f >= s.green;
        const red = s.red !== undefined && f >= s.red;
        const pp = pop(f, pops[i]);
        const gp = green ? 0.85 + 0.15 * pop(f, s.green as number) : 1;
        const bc = green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent';
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `5px solid ${bc}`, borderRadius: 20, padding: '0 22px',
            fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, pops[i], 6), transform: `scale(${Math.min(1.12, pp) * (1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : C.muted, fontSize: 50 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} color={green ? '#fff' : red ? RED : C.ink} />
            {green && <span>✓</span>}
            {s.cross !== undefined && f >= s.cross && (
              <div style={{ position: 'absolute', left: -8, top: '50%', width: `${ease(f, s.cross, 12) * 100 + 6}%`, maxWidth: 'calc(100% + 16px)', height: 9, borderRadius: 5, background: RED, transform: 'rotate(-4deg)', transformOrigin: '0 50%' }} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- fraction tiles ----------
const TX = (k: number) => 105 + k * 218;
const TY = 190;
const TH = 160;
const Tile: React.FC<{ x: number; y?: number; n: number; d: number; start: number; ring?: [number, number] }> = ({ x, y = TY, n, d, start, ring }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const r = ring ? ease(f, ring[0], 8) * (1 - ease(f, ring[1] - 7, 7)) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 200, height: TH, boxSizing: 'border-box', background: C.card, borderRadius: 26, border: `5px solid ${r > 0.02 ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 20px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.1, pop(f, start)) * (1 + 0.08 * r)})`, opacity: ease(f, start, 6) }}>
      <Tex tex={T`\dfrac{${n}}{${d}}`} size={70} color={C.ink} />
    </div>
  );
};
const bottomTiles = (start: (k: number) => number, ring: Record<number, [number, number]> = {}) =>
  Array.from({ length: 8 }, (_, k) => <Tile key={k} x={TX(k)} n={8 - k} d={k + 1} start={start(k)} ring={ring[k]} />);

// ---------- intro ----------
const Calc: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1500, top: 330, width: 220, height: 320, boxSizing: 'border-box', background: '#c9cedb', borderRadius: 30, padding: 22, opacity: ease(f, start, 10) * 0.95, transform: `scale(${0.9 + 0.1 * ease(f, start, 12)}) rotate(6deg)`, boxShadow: '0 8px 24px rgba(30,40,80,0.15)' }}>
      <div style={{ height: 80, borderRadius: 14, background: '#59606f' }} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 24 }}>
        {Array.from({ length: 12 }, (_, i) => <div key={i} style={{ width: 40, height: 40, borderRadius: 12, background: '#a5acbd' }} />)}
      </div>
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={820} y={128} center start={0} color={GRN} size={50}>AMC 8-style</Chip>
      <div style={{ position: 'absolute', left: 0, width: 1640, top: 240, display: 'flex', justifyContent: 'center', opacity: ease(f, 0, 6) }}>
        <Tower top={TOPT} bot={BOTT} size={88} />
      </div>
      <Calc start={wf(scene, 0, 'calculator')} />
    </>
  );
};

// ---------- question ----------
const QS = 62;
const QL = 70; // the question card sits left; the right side is for tags / the pause ring
const QCX = QL + 560; // rough centre of the card
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const pulses = [wf(scene, 4, 'choice a'), wf(scene, 4, 'choice b'), wf(scene, 4, 'choice c'), wf(scene, 5, 'choice d'), wf(scene, 5, 'choice e')];
  return (
    <>
      <QStage y={105} size={QS} left={QL} k={k} tower={{ top: TOPT, bot: BOTT, size: QS, boxTop: [wf(scene, 1, 'on top'), at(scene, 2)], boxBot: [wf(scene, 2, 'on the bottom'), at(scene, 3)] }} />
      <Label x={QCX} y={515} start={wf(scene, 3, 'divided by')} size={52} weight={800}>top ÷ bottom = ?</Label>
      <ChoiceRow y={595} left={QL} pops={[8, 13, 18, 23, 28]} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const e = wf(scene, 0, 'eight fractions');
  const note = wf(scene, 0, 'two thousand');
  return (
    <>
      <QStage y={105} size={QS} left={QL} tower={{
        top: TOPT, bot: BOTT, size: QS,
        sideTop: <Tag start={e}>8 fractions</Tag>, sideBot: <Tag start={e + 10}>8 fractions</Tag>, link: wf(scene, 1, 'link'), linkX: 520,
      }} />
      <ChoiceRow y={595} left={QL} />
      <Label x={QCX} y={750} start={note} size={50} color={C.muted}>common denominator for the top: 2520</Label>
      <Win from={wf(scene, 1, "let's not")} to={INF}>
        <div style={{ position: 'absolute', left: QCX - 410, top: 782, width: 820, height: 8, borderRadius: 4, background: RED, opacity: 0.55, transform: 'rotate(-1deg)' }} />
      </Win>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QStage y={150} size={QS} left={QL} tower={{ top: TOPT, bot: BOTT, size: QS }} />
    <ChoiceRow y={600} left={QL} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: split the bottom ----------
const Nine: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const base = wf(scene, 0, 'each bottom');
  const bad = (k: number, a: string, sa: number, b: string, sb: number) => <Badge2 key={k} cx={TX(k) + 100} y={362} a={a} b={b} sa={sa} sb={sb} />;
  return (
    <>
      <Label x={105} y={118} center={false} start={base} size={50} color={C.muted}>the bottom, one fraction at a time</Label>
      {bottomTiles((k) => base + 8 + k * 5, { 1: [wf(scene, 2, 'seven over two'), wf(scene, 2, 'minus') + 40] })}
      {bad(0, T`8+1`, wf(scene, 0, 'eight plus one'), T`=9`, wf(scene, 0, 'one is nine', 2))}
      {bad(1, T`7+2`, wf(scene, 0, 'seven plus two'), T`=9`, wf(scene, 0, 'two is nine', 2))}
      {bad(2, T`6+3`, wf(scene, 1, 'six plus three'), T`=9`, wf(scene, 1, 'nine again'))}
      {[3, 4, 5, 6].map((k, i) => bad(k, T`${8 - k}+${k + 1}`, L1 + 66 + i * 7, T`=9`, L1 + 70 + i * 7))}
      {bad(7, T`1+8`, wf(scene, 1, 'one plus eight'), T`=9`, wf(scene, 1, 'plus eight', 1, 8))}
      <EqSplit x={960} y={520} center size={62} color={C.ink} lastColor={GRN} parts={[[W('numerator + denominator ='), wf(scene, 1, 'every numerator')], [T`9`, wf(scene, 1, 'add to nine', 2)]]} />
      <EqSplit x={105} y={610} size={60} parts={[[T`\dfrac72 =`, wf(scene, 2, 'seven over two')], [gc(T`\dfrac92`), wf(scene, 2, 'is nine over two', 1)], [T`-\dfrac22`, wf(scene, 2, 'minus two over two', 1)]]} />
      <EqSplit x={1130} y={610} size={60} parts={[[T`\dfrac22 =`, wf(scene, 2, 'and two over two')], [T`1`, wf(scene, 2, 'just one', 1)]]} lastColor={VIO} />
    </>
  );
};

const R1 = 505, R2 = 665, SPY = 360;
const Split: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sp = (k: number, parts: Part[]) => <EqSplit key={k} x={TX(k) + 100} y={SPY} center size={52} parts={parts} />;
  const m = (k: number) => gc(T`\dfrac9${k + 1}`);
  const one = vc('1');
  const quick = [1, 3, 4, 5, 6, 7];
  const six = wf(scene, 0, 'six over three');
  return (
    <>
      {bottomTiles(() => -100, { 2: [six, six + 60], 0: [wf(scene, 0, 'eight over one'), wf(scene, 0, 'eight over one') + 70] })}
      {sp(2, [[m(2), wf(scene, 0, 'is nine over three', 1)], [T`-${one}`, wf(scene, 0, 'minus one')]])}
      {sp(0, [[m(0), wf(scene, 0, 'is nine over one', 1)], [T`-${one}`, wf(scene, 0, 'minus one', 0, 0, 1)]])}
      {quick.map((k, i) => sp(k, [[T`${m(k)}-${one}`, L1 + 4 + i * 6]]))}
      <EqSplit x={105} y={R1} size={56} end={six + 90} parts={[[T`\dfrac72 = \dfrac92 - \dfrac22`, 0]]} />
      <EqSplit x={1130} y={R1} size={56} end={six + 90} parts={[[T`\dfrac22 = 1`, 0]]} />
      {/* L2 */}
      <EqSplit x={105} y={R1} size={56} end={wf(scene, 2, 'nine over one')} parts={[
        [W('bottom ='), wf(scene, 1, 'the bottom', 1)], [gc(T`\dfrac91`), wf(scene, 1, 'nine over one')], [gc(T`+\dfrac92`), wf(scene, 1, 'nine over two')],
        [gc(T`+\cdots+\dfrac98`), wf(scene, 1, 'nine over eight')], [T`-${vc('8')}`, wf(scene, 1, 'eight ones')]]} />
      {Array.from({ length: 8 }, (_, i) => {
        const s = wf(scene, 1, 'eight ones') + i * 2;
        return <Chip key={i} x={105 + i * 86} y={R1 + 160} start={s} end={wf(scene, 2, 'away')} color={VIO} size={50}>1</Chip>;
      })}
      <EqSplit x={105} y={R1} size={56} parts={[[T`\dfrac91 =`, wf(scene, 2, 'nine over one')], [T`9`, wf(scene, 2, 'is nine', 1)]]} start={L2} />
      <EqSplit x={560} y={R1 + 30} size={56} parts={[[T`9 -`, wf(scene, 2, 'take')], [vc('8'), wf(scene, 2, 'eight ones')], [T`= 1`, wf(scene, 2, 'one is left')]]} />
      <EqSplit x={1100} y={R1} size={56} parts={[[T`1 =`, wf(scene, 3, 'one is')], [gc(T`\dfrac99`), wf(scene, 3, 'nine over nine')]]} />
      <EqSplit x={105} y={R2} size={54} parts={[
        [W('bottom ='), wf(scene, 3, 'the bottom')], [gc(T`\dfrac92`), wf(scene, 3, 'nine over two')], [gc(T`+\dfrac93`), wf(scene, 3, 'nine over three')],
        [gc(T`+\cdots+\dfrac99`), wf(scene, 3, 'nine over nine', 0, 0, 1)]]} />
    </>
  );
};

// ---------- solution 1: pull out the nine ----------
const LX = 105; // label column
const CXR = 700; // content column for the top / bottom rows
const FS = 50;
const FRH = rowH(FS); // 135
const RY1 = 262, RY2 = 405;
const Factor: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const slide = ease(f, L1 + 8, 26);
  const landed = L1 + 8 + 26;
  const end = lineEnd(scene, 3);
  const pull = wf(scene, 0, 'nine');
  const form2 = wf(scene, 0, 'is nine times', 2);
  const rev = L3 + 6;
  const lit = f >= landed && f < L2;
  const cell: React.CSSProperties = { position: 'absolute', height: FRH, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' };
  return (
    <>
      <ChoiceRow y={120} st={{ 1: { green: rev } }} />
      <Label x={LX} y={RY1 + 32} center={false} start={0} size={54}>top =</Label>
      <Win from={0}><div style={{ ...cell, left: CXR, top: RY1 }}><Tex tex={SUM} size={FS} /></div></Win>
      <Label x={LX} y={RY2 + 32} center={false} start={0} size={54}>bottom =</Label>
      <Win from={0} to={form2}>
        <div style={{ ...cell, left: CXR - 150, top: RY2 }}><Tex tex={T`\textcolor{${f > pull + 2 ? '#0cc281' : '#333333'}}{\dfrac92}+\dfrac93+\cdots+\dfrac99`} size={FS} /></div>
      </Win>
      <Win from={form2}>
        <div style={{ ...cell, left: CXR - 120, width: 70, justifyContent: 'flex-end', top: RY2 }}><Tex tex={T`\textcolor{#0cc281}{9}\times`} size={FS} /></div>
        <div style={{ ...cell, left: CXR - 34, top: RY2, boxSizing: 'border-box', padding: '0 28px 0 28px', borderRadius: 60, borderLeft: `6px solid ${lit ? GRN : C.ink}`, borderRight: `6px solid ${lit ? GRN : C.ink}`,
          borderTop: lit ? `6px solid ${GRN}` : '6px solid transparent', borderBottom: lit ? `6px solid ${GRN}` : '6px solid transparent', background: lit ? 'rgba(12,194,129,0.10)' : 'transparent' }}>
          <Tex tex={SUM} size={FS} />
        </div>
      </Win>
      {/* ghost copy of the top slides onto the bracket */}
      {f >= L1 + 8 && f < landed + 2 && (
        <div style={{ ...cell, left: CXR, top: RY1 + (RY2 - RY1) * slide, opacity: f < landed ? 0.9 : 0 }}><Tex tex={SUM} size={FS} color={GRN} /></div>
      )}
      <EqSplit x={LX} y={565} size={60} parts={[[W('bottom ='), wf(scene, 1, 'the bottom', 1)], [T`9\times`, wf(scene, 1, 'nine times')], [W('top'), wf(scene, 1, 'the top', 1)]]} />
      <Label x={LX} y={700} center={false} start={wf(scene, 2, 'top divided')} size={58}>top ÷ bottom =</Label>
      <div style={{ position: 'absolute', left: LX + 520, top: 640, width: 210, height: 190, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= rev ? 'solid' : 'dashed'} ${f >= rev ? OK : MET}`, opacity: ease(f, wf(scene, 2, 'is'), 8),
        display: 'flex', alignItems: 'center', justifyContent: 'center', background: f >= rev ? 'rgba(33,196,93,0.12)' : 'transparent', transform: `scale(${f >= rev ? 0.85 + 0.15 * pop(f, rev) : 1})` }}>
        {f >= rev && <Tex tex={T`\dfrac19`} size={64} color={OK} />}
      </div>
      <Confetti x={LX + 520} y={735} start={rev} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: grow the top ----------
const C1 = 105, C2 = 640;
const SR = (j: number) => ({ x: j <= 5 ? C1 : C2, y: 322 + ((j - 2) % 4) * 128 });
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5), L6 = at(scene, 6);
  const split = (j: number, a: number, b: number, c: number, last = false) => {
    const { x, y } = SR(j);
    return (
      <EqSplit key={j} x={x} y={y} size={48} end={L5 + 6} parts={[[T`\dfrac9${j} =`, a], [vc('1'), b], [last ? T`+0` : gc(T`+\dfrac{${9 - j}}{${j}}`), c]]} />
    );
  };
  const rowLo = at(scene, 4) + 13;
  const eight = wf(scene, 4, 'eight of them');
  return (
    <>
      <EqSplit x={105} y={150} size={54} end={L5} parts={[[T`9\times\bigg(${SUM}\bigg)`, wf(scene, 0, 'by nine')], [T`=\dfrac92+\dfrac93+\cdots+\dfrac99`, wf(scene, 1, 'is nine over two', 1)]]} />
      <EqSplit x={640} y={322} size={50} end={wf(scene, 2, 'nine over three') + 10} parts={[[T`9\times`, wf(scene, 1, 'nine times')], [T`\dfrac12`, wf(scene, 1, 'one half')], [T`=\dfrac92`, wf(scene, 1, 'is nine over two')]]} />
      {split(2, wf(scene, 1, 'and nine over two', 1), wf(scene, 1, 'is one'), wf(scene, 1, 'seven over two'))}
      {split(3, wf(scene, 2, 'nine over three'), wf(scene, 2, 'is one'), wf(scene, 2, 'six over three'))}
      {split(4, wf(scene, 2, 'nine over four'), wf(scene, 2, 'is one', 0, 0, 1), wf(scene, 2, 'five over four'))}
      {split(5, at(scene, 3) + 10, at(scene, 3) + 14, at(scene, 3) + 18)}
      {split(6, at(scene, 3) + 20, at(scene, 3) + 24, at(scene, 3) + 28)}
      {split(7, at(scene, 3) + 30, at(scene, 3) + 34, at(scene, 3) + 38)}
      {split(8, wf(scene, 3, 'nine over eight'), wf(scene, 3, 'is one'), wf(scene, 3, 'one over eight'))}
      {split(9, wf(scene, 3, 'nine over nine'), wf(scene, 3, 'is one', 0, 0, 1), wf(scene, 3, 'plus zero', 1), true)}
      {/* count the ones */}
      {Array.from({ length: 8 }, (_, i) => {
        const { x, y } = SR(i + 2);
        const s = rowLo + i * 4;
        const o = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 16)));
        return o > 0.01 ? <div key={i} style={{ position: 'absolute', left: x - 12, top: y - 2, width: 500, height: 124, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${VIO}`, background: 'rgba(123,97,255,0.10)', opacity: o }} /> : null;
      })}
      {Array.from({ length: 8 }, (_, i) => {
        const { x, y } = SR(i + 2);
        const t = ease(f, eight, 22);
        if (f < eight || f > eight + 30) return null;
        return <div key={i} style={{ position: 'absolute', left: (x + 125) + (1330 - x - 125) * t, top: (y + 30) + (370 + (i - 4) * 4 - y - 30) * t, width: 56, height: 56, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - ease(f, eight + 20, 8) }}>1</div>;
      })}
      <EqSplit x={1290} y={330} size={54} end={L5 + 70} parts={[[T`${vc('8')}\text{ ones}`, eight + 22], [T`=\dfrac81`, wf(scene, 4, 'eight over one')]]} />
      <EqSplit x={1290} y={520} size={50} end={L5 + 70} parts={[[gc(T`\dfrac72`), wf(scene, 4, 'seven over two')], [T`,\cdots,`, wf(scene, 4, 'down to')], [gc(T`\dfrac18`), wf(scene, 4, 'one over eight')]]} />
      {/* together it is the bottom */}
      <Win from={L5} to={L6}>
        <EqSplit x={105} y={290} size={54} parts={[[W('9 × top ='), wf(scene, 5, 'together')], [T`\dfrac81+\dfrac72+\dfrac63+\cdots+\dfrac18`, wf(scene, 5, 'together')]]} />
        <EqSplit x={105} y={440} size={54} parts={[[W('bottom ='), wf(scene, 5, 'the bottom')], [T`\dfrac81+\dfrac72+\dfrac63+\cdots+\dfrac18`, wf(scene, 5, 'the bottom')]]} />
      </Win>
      <Win from={L5 + 30} to={L6 + 80}>
        <EqSplit x={105} y={640} size={58} parts={[[W('9 × top = bottom'), wf(scene, 5, 'nine times')]]} />
        <EqSplit x={1000} y={600} size={58} parts={[[W('top ÷ bottom ='), wf(scene, 5, "so it's")], [gc(T`\dfrac19`), wf(scene, 5, 'one ninth')]]} />
      </Win>
      {/* when to pick this one */}
      <Win from={L6} to={INF}>
        <Chip x={130} y={230} start={L6 + 4} color={GRN} soft size={56}>Split the bottom</Chip>
        <Chip x={1010} y={230} start={L6 + 10} color={VIO} soft size={56}>Build it from the top</Chip>
        <Label x={960} y={400} start={wf(scene, 6, 'spot the multiplier')} size={64} color={C.ink}>spot the multiplier</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const NL = { x0: 250, x1: 1650, y: 818 };
const nlx = (v: number) => NL.x0 + (v / 0.25) * (NL.x1 - NL.x0);
const XMARK = (c: string, k: string) => <span key={k} style={{ color: c, fontWeight: 900 }}>{c === RED ? '✗' : '✓'}</span>;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const dot = (v: number, s: number, c: string) => (
    <div style={{ position: 'absolute', left: nlx(v) - 17, top: NL.y - 17, width: 34, height: 34, borderRadius: '50%', background: c, transform: `scale(${pop(f, s)})` }} />
  );
  const lab = (v: number, s: number, c: string, tex: string, w = 180) => (
    <div style={{ position: 'absolute', left: nlx(v) - w / 2, top: NL.y - 160, width: w, textAlign: 'center', opacity: ease(f, s, 8) }}><Tex tex={tex} size={52} color={c} /></div>
  );
  const line = wf(scene, 3, 'answer is', 2, 0);
  const lineP = ease(f, line, 22);
  const t11 = wf(scene, 3, 'two over eleven', 2);
  const t29 = wf(scene, 3, 'two ninths');
  const t89 = wf(scene, 3, 'eight ninths');
  const x10 = wf(scene, 7, 'one tenth');
  return (
    <>
      <ChoiceRow y={120} st={{ 1: { green: -50 }, 3: { red: wf(scene, 0, 'two ninths'), cross: wf(scene, 3, 'bigger than', 0, 8) }, 4: { red: wf(scene, 0, 'eight ninths'), cross: wf(scene, 3, 'way bigger') },
        2: { red: wf(scene, 4, 'choice c') }, 0: { red: wf(scene, 6, 'choice a') } }} />
      {/* L1-L4 */}
      <Win from={0} to={L(4)}>
        <EqSplit x={105} y={262} size={56} parts={[[W('top <'), wf(scene, 0, 'top is')], [T`2`, wf(scene, 0, 'under two')]]} />
        <EqSplit x={105} y={350} size={52} parts={[[T`\dfrac12+\dfrac13+\dfrac14+\dfrac15<`, wf(scene, 1, 'first four')], [T`1\dfrac13`, wf(scene, 1, 'less than one', 2)]]} />
        <EqSplit x={105} y={495} size={52} parts={[[T`\dfrac16+\dfrac17+\dfrac18+\dfrac19\le`, wf(scene, 1, 'other four')], [T`\dfrac23`, wf(scene, 1, 'two thirds')]]} />
        <EqSplit x={1000} y={262} size={52} parts={[[T`\dfrac81+\dfrac72=`, wf(scene, 2, 'eight plus seven')], [T`11\dfrac12`, wf(scene, 2, 'eleven and a')]]} />
        <EqSplit x={1000} y={402} size={56} parts={[[W('bottom >'), wf(scene, 2, 'over eleven')], [T`11`, wf(scene, 2, 'over eleven', 1)]]} />
        <EqSplit x={1000} y={480} size={52} parts={[[W('answer <'), wf(scene, 3, 'under two over')], [T`\dfrac2{11}`, wf(scene, 3, 'two over eleven')]]} />
      </Win>
      {/* number line */}
      <Win from={line} to={L(7) + 400}>
        <div style={{ position: 'absolute', left: NL.x0, top: NL.y - 4, width: (NL.x1 - NL.x0) * lineP, height: 8, borderRadius: 4, background: MET }} />
        <div style={{ position: 'absolute', left: NL.x0 - 60, top: NL.y - 90, width: 120, textAlign: 'center', fontSize: 50, fontWeight: 900, color: C.muted }}>0</div>
        {dot(2 / 11, t11, OK)}
        {lab(2 / 11, t11, OK, T`\dfrac2{11}`)}
        {dot(2 / 9, t29, RED)}
        {lab(2 / 9, t29, RED, T`\dfrac29`, 120)}
        <div style={{ position: 'absolute', left: NL.x1 + 8, top: NL.y - 20, width: 150, opacity: ease(f, t89, 10) }}>
          <svg width={150} height={40}><line x1={0} y1={20} x2={120} y2={20} stroke={RED} strokeWidth={8} strokeLinecap="round" /><polygon points="150,20 118,2 118,38" fill={RED} /></svg>
        </div>
        <div style={{ position: 'absolute', left: NL.x1 - 10, top: NL.y - 160, width: 170, textAlign: 'center', opacity: ease(f, t89, 10) }}><Tex tex={T`\dfrac89`} size={52} color={RED} /></div>
        <Label x={1750} y={NL.y - 240} start={wf(scene, 3, 'way bigger')} size={50} color={RED}>way bigger</Label>
        {dot(0.1, x10, VIO)}
        {dot(1 / 9, wf(scene, 7, 'one ninth'), VIO)}
        {dot(0.125, wf(scene, 7, 'one eighth'), VIO)}
        <div style={{ position: 'absolute', left: nlx(0.1125), top: NL.y - 160, transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: ease(f, x10, 10) }}><Tex tex={T`\dfrac1{10},\ \dfrac19,\ \dfrac18`} size={50} color={VIO} /></div>
      </Win>
      <Label x={760} y={465} start={wf(scene, 7, 'size check')} end={L(7) + 600} size={50} color={VIO}>a size check can't tell these apart</Label>
      {/* choice C */}
      <Win from={L(4)} to={L(6)}>
        <EqSplit x={105} y={290} size={56} parts={[[W('bottom ='), wf(scene, 4, 'the bottom', 1)], [T`8\times`, wf(scene, 4, 'eight times')], [W('top'), wf(scene, 4, 'the top', 1)], [XMARK(RED, 'a'), wf(scene, 4, 'the top', 1) + 8]]} color={RED} />
      </Win>
      <Win from={L(5)} to={L(6)}>
        <div style={{ position: 'absolute', left: 105, top: 400, width: 200, height: 150, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L(5), 8) }}><Tex tex={T`\dfrac81`} size={66} /></div>
        <Label x={340} y={450} center={false} start={wf(scene, 5, 'eight is')} size={52} color={VIO}>8 = biggest numerator</Label>
      </Win>
      <Win from={wf(scene, 5, 'but eight')} to={L(7)}>
        <EqSplit x={105} y={585} size={54} parts={[[T`\text{bottom}-8\times\text{top}=`, wf(scene, 5, 'but eight')], [W('top'), wf(scene, 5, 'whole top', 1)]]} lastColor={OK} />
        <Label x={105} y={665} center={false} start={wf(scene, 5, 'one whole')} size={50} color={OK}>one whole top short</Label>
      </Win>
      {/* choice A */}
      <Win from={L(6)} to={INF}>
        <EqSplit x={105} y={290} size={56} parts={[[W('numerator + denominator ='), wf(scene, 6, 'each numerator')], [T`10?`, wf(scene, 6, 'add to ten', 2)], [XMARK(RED, 'b'), wf(scene, 6, 'add to ten', 2, 10)]]} color={RED} />
      </Win>
      <Win from={wf(scene, 7, 'add to nine', 2)} to={INF}>
        <EqSplit x={105} y={375} size={56} parts={[[W('numerator + denominator ='), wf(scene, 7, 'they add')], [T`9`, wf(scene, 7, 'add to nine', 2)], [XMARK(OK, 'c'), wf(scene, 7, 'add to nine', 2, 8)]]} lastColor={OK} />
      </Win>
      <Label x={760} y={555} start={wf(scene, 7, 'only the')} size={56} color={OK}>only the exact match can ✓</Label>
    </>
  );
};

// ---------- variant ----------
const VS = 74;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QStage y={235} size={VS} tower={{ top: TOPV, bot: BOTV, size: VS, boxTop: [wf(scene, 0, 'on top'), at(scene, 1)], boxBot: [wf(scene, 1, 'on the bottom'), at(scene, 1) + 190] }} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QStage y={230} size={QS} left={QL} tower={{ top: TOPV, bot: BOTV, size: QS }} />
    <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
  </>
);

const VX = (k: number) => 315 + k * 218;
const VarSol: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  const reveal = at(scene, 4) + 6;
  return (
    <>
      {Array.from({ length: 6 }, (_, k) => <Tile key={k} x={VX(k)} n={6 - k} d={k + 1} start={-100} />)}
      {Array.from({ length: 6 }, (_, k) => (
        <Badge2 key={k} cx={VX(k) + 100} y={362} a={T`${6 - k}+${k + 1}`} b={T`=7`} sa={wf(scene, 0, 'every numerator') + k * 5} sb={wf(scene, 0, 'to seven', 1)} />
      ))}
      <EqSplit x={105} y={530} size={56} end={L3} parts={[[T`\dfrac61 =`, wf(scene, 1, 'each bottom')], [gc(T`\dfrac71`), wf(scene, 1, 'seven over')], [T`-${vc('1')}`, wf(scene, 1, 'minus one')]]} />
      <EqSplit x={830} y={530} size={56} end={L3} parts={[[T`\dfrac52 =`, wf(scene, 1, 'its denominator')], [gc(T`\dfrac72`), wf(scene, 1, 'its denominator')], [T`-${vc('1')}`, wf(scene, 1, 'minus one')]]} />
      <EqSplit x={105} y={540} size={60} parts={[[W('bottom ='), wf(scene, 3, 'the bottom')], [T`7\times`, wf(scene, 3, 'seven times')], [W('top'), wf(scene, 3, 'the top', 1)]]} />
      <EqSplit x={105} y={690} size={56} end={L3} start={L2} parts={[[T`\dfrac71 - ${vc('6')} =`, wf(scene, 2, 'six ones')], [T`1`, wf(scene, 2, 'the one')]]} />
      <EqSplit x={1000} y={690} size={56} end={at(scene, 4)} parts={[[T`1 =`, wf(scene, 2, 'left over is')], [gc(T`\dfrac77`), wf(scene, 2, 'seven over seven')]]} />
      <Label x={105} y={695} center={false} start={wf(scene, 3, 'answer is')} size={58}>top ÷ bottom =</Label>
      <div style={{ position: 'absolute', left: 105 + 460, top: 625, width: 210, height: 190, boxSizing: 'border-box', borderRadius: 24, border: `6px ${f >= reveal ? 'solid' : 'dashed'} ${f >= reveal ? OK : MET}`, opacity: ease(f, wf(scene, 3, 'answer is'), 8),
        display: 'flex', alignItems: 'center', justifyContent: 'center', background: f >= reveal ? 'rgba(33,196,93,0.12)' : 'transparent', transform: `scale(${f >= reveal ? 0.85 + 0.15 * pop(f, reveal) : 1})` }}>
        {f >= reveal && <Tex tex={T`\dfrac17`} size={64} color={OK} />}
      </div>
      <Confetti x={105 + 460} y={720} start={reveal} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const cancel = wf(scene, 1, 'cancels');
  return (
    <>
      <Chip x={960} y={170} center start={wf(scene, 0, 'big idea')} end={L2} color={VIO} size={56}>Big idea</Chip>
      <Label x={960} y={300} start={wf(scene, 0, 'rewrite')} end={L2} size={74} weight={900} color={GRN}>Rewrite one sum</Label>
      <Label x={960} y={410} start={wf(scene, 0, 'term by term')} end={L2} size={64} weight={800}>term by term</Label>
      <Chip x={960} y={550} center start={wf(scene, 0, 'until it')} end={L2} color={VIO} soft size={62}>until it matches the other</Chip>
      <Win from={wf(scene, 1, 'shared sum')} to={L3 + 8}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 200, display: 'flex', justifyContent: 'center' }}>
          <Tex tex={f >= cancel ? T`\dfrac{\cancel{${SUM}}}{9\times\bigg(\cancel{${SUM}}\bigg)}` : T`\dfrac{${SUM}}{9\times\bigg(${SUM}\bigg)}`} size={60} />
        </div>
        <Label x={960} y={640} start={wf(scene, 1, 'never add')} size={56} color={GRN}>no common denominator needed</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Look for the hidden match!" />
    </>
  );
};


const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-nine': Nine,
  'sol1-split': Split,
  'sol1-factor': Factor,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the tower, top and bottom rows readable at phone size. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 84 }}>Calculator</span>, <span key="u" style={{ color: RED }}>Died?</span>]}>
    <div style={{ background: '#fff', borderRadius: 36, padding: '16px 24px', boxShadow: '0 8px 30px rgba(30,40,80,0.12)' }}>
      <Tower top={T`\dfrac12+\cdots+\dfrac19`} bot={T`\dfrac81+\cdots+\dfrac18`} size={100} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
void fadeUp;
