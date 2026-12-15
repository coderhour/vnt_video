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

export const SLUG = '2026-12-14-six-in-front';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const GT = 'rgba(12, 194, 129, 0.16)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase (space-separated, hyphens kept as in words.json) in line i; nth = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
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

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const NN = vc(T`N`);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- digit tiles ----------
const TW = 150, TH = 180, TG = 14;
type Kind = 'g' | 'v' | 'n';
const tileStyle = (kind: Kind): React.CSSProperties => ({
  boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 116, fontWeight: 900,
  background: kind === 'g' ? GT : kind === 'v' ? VT : NEU, color: kind === 'g' ? GRN : kind === 'v' ? VIO : C.ink,
  fontStyle: kind === 'v' ? 'italic' : 'normal', border: `6px solid ${kind === 'g' ? GRN : kind === 'v' ? VIO : '#cfd4e2'}`,
});
const TileBox: React.FC<{ x: number; y: number; w?: number; label: string; kind: Kind; opacity?: number }> = ({ x, y, w = TW, label, kind, opacity = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: TH, opacity, ...tileStyle(kind) }}>{label}</div>
);

/** [front][two digits] on a 3-tile footprint (478 wide). `two` = the two single tiles (strings) until `morphAt`, then one wide N tile. */
const FOOT = 3 * TW + 2 * TG;
const Tiles: React.FC<{ cx: number; y: number; scale?: number; front: string; two?: [string, string]; morphAt?: number }> = ({ cx, y, scale = 1, front, two, morphAt = INF }) => {
  const f = useCurrentFrame();
  const m = ease(f, morphAt, 10);
  const X = cx - (FOOT * scale) / 2;
  return (
    <div style={{ position: 'absolute', left: X, top: y, width: FOOT, height: TH, transformOrigin: '0 0', transform: `scale(${scale})` }}>
      <TileBox x={0} y={0} label={front} kind="g" />
      {two && <TileBox x={TW + TG} y={0} label={two[0]} kind="n" opacity={1 - m} />}
      {two && <TileBox x={2 * (TW + TG)} y={0} label={two[1]} kind="n" opacity={1 - m} />}
      <TileBox x={TW + TG} y={0} w={2 * TW + TG} label="N" kind="v" opacity={two ? m : 1} />
    </div>
  );
};

// ---------- question card and the choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Writing {mk(m1, <>the digit 6 in front of a two-digit number <V>N</V></>)} makes a three-digit number. For {mk(m3, 'how many')} two-digit numbers <V>N</V> is that three-digit number {mk(m2, <>a multiple of <V>N</V></>)}?
    </div>
  );
};
const CHOICES = ['9', '10', '11', '12', '13'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ opacity: 0.6, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- two piles: left = hundreds, right = N (labels can change over time) ----------
const PW = 380;
const Piles: React.FC<{ y: number; h?: number; left: string; leftAt: number; right: [string, number][]; cxL?: number; cxR?: number; end?: number; size?: number }> = ({
  y, h = 170, left, leftAt, right, cxL = 560, cxR = 1360, end = INF, size = 110,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cur = [...right].filter(([, s]) => f >= s).pop();
  const rs = right[0][1];
  const op = 1 - ease(f, end - 7, 7);
  return (
    <>
      {f >= leftAt && (
        <div style={{ position: 'absolute', left: cxL - PW / 2, top: y, width: PW, height: h, boxSizing: 'border-box', borderRadius: 28, background: GT, border: `6px solid ${GRN}`, color: GRN, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, leftAt)})`, opacity: op }}>{left}</div>
      )}
      {f >= rs - 4 && f >= leftAt && (
        <div style={{ position: 'absolute', left: (cxL + cxR) / 2 - 40, top: y + h / 2 - 50, width: 80, textAlign: 'center', fontSize: 96, fontWeight: 900, color: C.muted, opacity: ease(f, rs - 4, 8) * op }}>+</div>
      )}
      {cur && (
        <div style={{ position: 'absolute', left: cxR - PW / 2, top: y, width: PW, height: h, boxSizing: 'border-box', borderRadius: 28, background: VT, border: `6px solid ${VIO}`, color: VIO, fontSize: size, fontWeight: 900, fontStyle: cur[0] === 'N' ? 'italic' : 'normal', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, cur[1])})`, opacity: op }}>{cur[0]}</div>
      )}
    </>
  );
};

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; size?: number }> = ({ x, y, start, end = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.2)' }}>✓</div>
  );
};

// ---------- factor-pair ladder rows ----------
const Num: React.FC<{ v: number | string; ring?: number; pulse?: number; hl?: number; color?: string }> = ({ v, ring = INF, pulse = INF, hl = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  const on = f >= ring;
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 24)));
  const sc = (on ? Math.min(1.1, pop(f, ring)) : 1) * (1 + 0.14 * pl);
  const h = f >= hl;
  return (
    <span style={{ display: 'inline-block', padding: '0 16px', borderRadius: 999, border: `6px solid ${on ? OK : 'transparent'}`, background: h && !on ? 'rgba(245,159,10,0.28)' : 'transparent', color, transform: `scale(${sc})` }}>{v}</span>
  );
};
const LRow: React.FC<{ x: number; y: number; a: number; b: number; start: number; ringA?: number; ringB?: number; pulse?: number; hlA?: number; hlB?: number; size?: number }> = ({
  x, y, a, b, start, ringA = INF, ringB = INF, pulse = INF, hlA = INF, hlB = INF, size = 56,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6, fontSize: size, fontWeight: 800, opacity: ease(f, start, 8), transform: `translateX(${(1 - ease(f, start, 10)) * -24}px)` }}>
      <Num v={a} ring={ringA} pulse={pulse} hl={hlA} />
      <span style={{ color: C.muted }}>×</span>
      <Num v={b} ring={ringB} pulse={pulse} hl={hlB} />
    </div>
  );
};

// ---------- the eleven numbers strip ----------
const ELEVEN = [10, 12, 15, 20, 24, 25, 30, 40, 50, 60, 75];
const NumStrip: React.FC<{ x: number; y: number; start: number; end?: number; greyAt?: number; greenEnds?: [number, number]; size?: number }> = ({
  x, y, start, end = INF, greyAt = INF, greenEnds = [INF, INF], size = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {ELEVEN.map((n, i) => {
        const endIdx = i === 0 ? 0 : i === 10 ? 1 : -1;
        const grey = endIdx >= 0 && f >= greyAt && f < greenEnds[endIdx];
        const green = endIdx >= 0 && f >= greenEnds[endIdx];
        return (
          <div key={n} style={{ width: 100, height: 72, boxSizing: 'border-box', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 800,
            background: green ? GT : '#fff', color: grey ? '#b9bfcc' : green ? GRN : C.ink, border: `4px solid ${green ? OK : grey ? '#dfe3ec' : '#cfd4e2'}`, transform: `scale(${green ? pop(f, greenEnds[endIdx]) : 1})` }}>
            {n}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const k = ease(f, six, 16);
  const s0 = 721, s2 = 885, s5 = 1049; // three-tile positions
  const t2 = 803, t5 = 967; // two-tile positions
  const Y = 250;
  const e1 = wf(scene, 0, 'six hundred twenty-five'); // "six hundred twenty-five" spoken
  const e2 = wf(scene, 0, 'twenty-five', 0, 0, 2);
  const e3 = wf(scene, 0, 'times');
  return (
    <>
      <TileBox x={t2 + (s2 - t2) * k} y={Y} label="2" kind="n" />
      <TileBox x={t5 + (s5 - t5) * k} y={Y} label="5" kind="n" />
      {f >= six - 2 && <TileBox x={-220 + (s0 + 220) * k} y={Y} label="6" kind="g" opacity={ease(f, six - 2, 6)} />}
      <EqSplit x={960} y={520} center size={96} parts={[[T`625 =`, e1], [T`25`, e2], [T`\times 25`, e3 + 4]]} lastColor={C.ink} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'nine'), wf(scene, 3, 'ten'), wf(scene, 3, 'eleven'), wf(scene, 3, 'twelve'), wf(scene, 3, 'thirteen')];
  return (
    <>
      <Tiles cx={960} y={300 - 150 * k} scale={1 - 0.5 * k} front="6" two={['2', '5']} morphAt={wf(scene, 1, 'two-digit')} />
      <QCard x={60} y={262} w={1800} m1={wf(scene, 1, 'write')} m2={wf(scene, 2, 'multiple')} m3={wf(scene, 2, 'how many')} />
      <ChoiceRow x={300} y={560} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a2 = wf(scene, 1, 'twenty-five');
  const ten = wf(scene, 1, 'ten');
  const ninety = wf(scene, 1, 'ninety-nine');
  const BX0 = 300, BX1 = 1620;
  const bx = (n: number) => BX0 + ((n - 10) / 89) * (BX1 - BX0);
  return (
    <>
      <QCard x={60} y={150} w={1800} />
      <ChoiceRow x={60} y={410} />
      <Chip x={60} y={500} start={wf(scene, 0, 'goes')} color={GRN} soft size={48}>multiple of <V>N</V> → <V>N</V> goes in evenly, nothing left over</Chip>
      <Chip x={60} y={590} start={a2} color={OK} soft size={48}>25 works ✓ (625 = 25 × 25)</Chip>
      <div style={{ position: 'absolute', left: BX0, top: 750, width: (BX1 - BX0) * ease(f, ten, 20), height: 12, borderRadius: 6, background: VIO }} />
      <Label x={60} y={705} start={ten} center={false} size={48} color={VIO}><V>N</V>:</Label>
      <Label x={BX0} y={775} start={ten} size={48} color={C.ink}>10</Label>
      <Label x={BX1} y={775} start={ninety} size={48} color={C.ink}>99</Label>
      {f >= a2 + 20 && <div style={{ position: 'absolute', left: bx(25) - 14, top: 736, width: 28, height: 40, borderRadius: 14, background: OK, opacity: ease(f, a2 + 20, 8) }} />}
      <Label x={bx(25)} y={680} start={a2 + 20} size={48} color={OK}>25</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} />
    <ChoiceRow x={60} y={570} />
    <Tiles cx={680} y={680} scale={0.6} front="6" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const six = wf(scene, 0, 'six hundred');
  const swap = f >= six;
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cxL = 560, cxR = 1360;
  return (
    <>
      {/* L1: 625 = 600 + 25 */}
      <Win from={0} to={L2}>
        <div style={{ position: 'absolute', left: 960 - 330, top: 230, width: 660, display: 'flex', gap: TG, justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ width: swap ? 2 * TW + TG : TW, height: TH, transform: `scale(${swap ? pop(f, six) : 1})`, ...tileStyle('g') }}>{swap ? '600' : '6'}</div>
          <div style={{ width: TW, height: TH, ...tileStyle('n') }}>2</div>
          <div style={{ width: TW, height: TH, ...tileStyle('n') }}>5</div>
        </div>
        <EqSplit x={960} y={500} center size={84} parts={[[T`625 =`, w(0, 'becomes', 0, -14)], [T`600`, w(0, 'six hundred', 0, 0, 1)], [T`+ 25`, w(0, 'plus')]]} />
      </Win>
      {/* L2-L6: the two piles */}
      <Piles y={230} left="600" leftAt={w(1, 'six hundred')} right={[['N', w(1, 'n')], ['25', w(4, 'twenty-five')], ['11', w(5, 'eleven')]]} cxL={cxL} cxR={cxR} />
      {/* L3: right pile works */}
      <Win from={L3} to={L4}>
        <Tick x={cxR + PW / 2 - 10} y={250} start={w(2, 'always')} />
        <EqSplit x={cxR} y={470} center size={72} parts={[[T`${NN} \div ${NN} =`, w(2, 'fits')], [T`1`, w(2, 'once')]]} />
      </Win>
      {/* L4: the whole sum splits evenly when N goes into 600 */}
      <Win from={L4} to={L5}>
        <div style={{ position: 'absolute', left: cxL - PW / 2, top: 430, width: cxR + PW / 2 - (cxL - PW / 2), height: 40, boxSizing: 'border-box', borderLeft: `8px solid ${GRN}`, borderRight: `8px solid ${GRN}`, borderBottom: `8px solid ${GRN}`, borderRadius: '0 0 24px 24px', opacity: ease(f, w(3, 'splits'), 10) }} />
        <Label x={960} y={485} start={w(3, 'splits')} size={56} color={GRN}>splits evenly</Label>
        <div style={{ position: 'absolute', left: cxL + PW / 2 - 90, top: 150, width: 80, height: 80, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, w(3, 'goes'))})`, opacity: f >= w(3, 'goes') ? 1 : 0 }}>?</div>
        <Label x={960} y={600} start={w(3, 'n goes')} size={64} color={C.ink}><V>N</V> goes into 600?</Label>
      </Win>
      {/* L5: Tobin's 25 */}
      <Win from={L5} to={L6}>
        <EqSplit x={cxL} y={440} center size={60} parts={[[T`600 \div 25 =`, w(4, 'goes')], [T`24`, w(4, 'twenty-four')]]} />
        <EqSplit x={cxR} y={440} center size={60} parts={[[T`25 \div 25 =`, w(4, 'one')], [T`1`, w(4, 'more')]]} />
        <EqSplit x={960} y={600} center size={76} parts={[[T`24 + 1 =`, w(4, 'makes')], [T`25`, w(4, 'twenty-five', 0, 0, 1)]]} lastColor={OK} />
      </Win>
      {/* L6: eleven leaves a remainder of 6 */}
      <Win from={L6} to={INF}>
        <EqSplit x={960} y={450} center size={60} parts={[[T`611 \div 11 \;\to\;`, w(5, 'six hundred eleven')], [T`\text{remainder } ${rc(6)}`, w(5, 'leaves', 1)]]} />
        <EqSplit x={960} y={570} center size={60} parts={[[T`600 \div 11 \;\to\;`, w(5, 'so', 0, 0)], [T`\text{remainder } ${rc(6)}`, w(5, 'alone')]]} />
        <Chip x={960} y={680} center start={w(5, 'alone')} color={RED} soft size={52}>11 ✗</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: factor pairs ----------
const PAIRS: [number, number][] = [[1, 600], [2, 300], [3, 200], [4, 150], [5, 120], [6, 100], [8, 75], [10, 60], [12, 50], [15, 40], [20, 30], [24, 25]];
const SolPairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const starts = [w(1, 'one times'), w(1, 'two times'), w(1, 'three times'), w(2, 'four times'), w(2, 'five times'), w(2, 'six times'), w(3, 'eight times'), w(3, 'ten times'), w(3, 'twelve times'), w(4, 'fifteen times'), w(4, 'twenty times'), w(4, 'twenty-four times')];
  // ring frames per number (order as spoken in line 7)
  const ringOf: Record<number, number> = {
    75: w(6, 'seventy-five'), 10: w(6, 'ten'), 60: w(6, 'sixty'), 12: w(6, 'twelve'), 50: w(6, 'fifty'), 15: w(6, 'fifteen'),
    40: w(6, 'forty'), 20: w(6, 'twenty'), 30: w(6, 'thirty'), 24: w(6, 'twenty-four'), 25: w(6, 'twenty-five'),
  };
  const pulse = at(scene, 7, 0.0) + 2;
  const end = lineEnd(scene, 8);
  const L7 = at(scene, 6);
  return (
    <>
      <Label x={140} y={165} start={w(0, 'two-digit')} center={false} size={56} weight={900}>two-digit divisors of 600</Label>
      <EqSplit x={140} y={246} size={56} parts={[[T`a \times b = 600`, w(0, 'factor')]]} />
      {PAIRS.map(([a, b], k) => (
        <LRow key={k} x={k < 6 ? 140 : 640} y={330 + (k % 6) * 74} a={a} b={b} start={starts[k]} ringA={ringOf[a] ?? INF} ringB={ringOf[b] ?? INF} pulse={pulse} />
      ))}
      {/* remainder ghosts */}
      <Chip x={1150} y={330} start={w(5, 'seven')} end={L7} color={RED} soft size={56}>7</Chip>
      <Chip x={1150} y={430} start={w(5, 'eleven')} end={L7} color={RED} soft size={56}>11</Chip>
      <Label x={1290} y={382} start={w(5, 'remainder')} end={L7} center={false} size={56} color={RED}>← remainder</Label>
      <div style={{ position: 'absolute', left: 620, top: 772, width: 440 * ease(f, w(5, 'flip', 0, -20), 14), height: 0, borderTop: `6px dashed ${VIO}`, opacity: f >= w(5, 'flip', 0, -20) ? 1 : 0 }} />
      <Label x={1090} y={712} start={w(5, 'flip', 0, -20)} center={false} size={52} color={VIO}>← pairs flip</Label>
      <Win from={end} to={INF}>
        <Badge x={1500} y={520} value="11" start={end} />
      </Win>
      <ChoiceRow x={420} y={800} start={end} greenAt={end} />
      {f >= end && <Confetti x={1500} y={520} start={end} seed={3} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: primes ----------
const GRID1 = [[1, 2, 4, 8], [5, 10, 20, 40], [25, 50, 100, 200]];
const GRID2 = [[3, 6, 12, 24], [15, 30, 60, 120], [75, 150, 300, 600]];
const CW = 150, CH = 80;
const Cell: React.FC<{ x: number; y: number; v: number; start: number; ring: number }> = ({ x, y, v, start, ring }) => {
  const f = useCurrentFrame();
  const on = f >= ring;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW - 10, height: CH - 8, boxSizing: 'border-box', borderRadius: 16, border: `${on ? 6 : 3}px solid ${on ? OK : '#cfd4e2'}`, background: on ? GT : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: C.ink, transform: `scale(${on ? Math.min(1.08, pop(f, ring)) : 1})` }}>
      <span style={{ opacity: ease(f, start, 8) }}>{v}</span>
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L8 = at(scene, 7);
  const L3 = at(scene, 2);
  const X1 = 330, X2 = 1000, Y0 = 410;
  const two = [w(1, 'two', 0, 0, 0), w(1, 'two', 0, 0, 1), w(1, 'two', 0, 0, 2)];
  const hdrAcross = [w(3, 'one', 0, 0, 0), w(3, 'two'), w(3, 'four'), w(3, 'eight')];
  const hdrDown = [w(3, 'one', 0, 0, 1), w(3, 'five'), w(3, 'twenty-five')];
  const fill1 = w(4, 'twelve');
  const ring1: Record<string, number> = { '1,1': w(4, 'ten'), '1,2': w(4, 'twenty'), '1,3': w(4, 'forty'), '2,0': w(4, 'twenty-five'), '2,1': w(4, 'fifty') };
  const slide = ease(f, w(5, 'multiply'), 22);
  const fill2 = w(5, 'three');
  const ring2: Record<string, number> = { '1,0': w(5, 'fifteen'), '2,0': w(5, 'seventy-five'), '1,1': w(5, 'thirty'), '0,2': w(5, 'twelve'), '1,2': w(5, 'sixty'), '0,3': w(5, 'twenty-four') };
  return (
    <>
      <Win from={0} to={L2 + 8}>
        <Label x={960} y={260} start={w(0, 'six hundred')} size={150} weight={900} color={GRN}>600</Label>
      </Win>
      {/* factor row */}
      <EqSplit x={140} y={175} size={64} parts={[
        [T`600 =`, L2],
        [vc(2), two[0]],
        [T`\times ${vc(2)}`, two[1]],
        [T`\times ${vc(2)}`, two[2]],
        [T`\times \textcolor{#f59f0a}{3}`, w(1, 'three')],
        [T`\times ${gc(5)}`, w(1, 'five', 0, 0, 0)],
        [T`\times ${gc(5)}`, w(1, 'five', 0, 0, 1)],
      ]} />
      {/* L3: bins */}
      <Win from={L3} to={L4}>
        <Chip x={420} y={420} center start={w(2, 'twos')} color={VIO} size={56}>some 2s</Chip>
        <Chip x={960} y={420} center start={w(2, 'maybe')} color={AMB} size={56}>maybe the 3</Chip>
        <Chip x={1500} y={420} center start={w(2, 'fives')} color={GRN} size={56}>some 5s</Chip>
      </Win>
      {/* L4-L7: grids */}
      <Win from={L4} to={L8}>
        {[1, 2, 4, 8].map((v, c) => (
          <Label key={`h${c}`} x={X1 + c * CW + 70} y={335} start={hdrAcross[c]} size={56} color={VIO}>{v}</Label>
        ))}
        {[1, 5, 25].map((v, r) => (
          <Label key={`r${r}`} x={X1 - 60} y={Y0 + r * CH + 6} start={hdrDown[r]} size={56} color={GRN}>{v}</Label>
        ))}
        {GRID1.map((row, r) => row.map((v, c) => (
          <Cell key={`a${r}${c}`} x={X1 + c * CW} y={Y0 + r * CH} v={v} start={fill1 + (r * 4 + c) * 3} ring={ring1[`${r},${c}`] ?? INF} />
        )))}
        {f >= w(5, 'multiply') && (
          <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(1 - slide) * 400}px)`, opacity: slide }}>
            <Label x={X2 + 2 * CW} y={335} start={0} size={56} color={AMB}>× 3</Label>
            {GRID2.map((row, r) => row.map((v, c) => (
              <Cell key={`b${r}${c}`} x={X2 + c * CW} y={Y0 + r * CH} v={v} start={fill2 + (r * 4 + c) * 3} ring={ring2[`${r},${c}`] ?? INF} />
            )))}
          </div>
        )}
        <Chip x={X1} y={690} start={w(4, 'five')} end={w(6, 'five')} color={OK} size={52}>5 two-digit</Chip>
        <Chip x={X2} y={690} start={w(6, 'six')} end={w(6, 'five')} color={OK} size={52}>6 more</Chip>
        <EqSplit x={960} y={680} center size={80} parts={[[T`5 +`, w(6, 'five')], [T`6 =`, w(6, 'plus', 0, 0)], [T`11`, w(6, 'eleven')]]} lastColor={OK} />
      </Win>
      <Win from={L8} to={INF}>
        <Chip x={960} y={470} center start={w(7, 'when', 0, 0, 1)} color={VIO} soft size={64}>Pick it when: lots of factors</Chip>
        <Label x={960} y={600} start={w(7, 'hunting')} size={60} weight={800} color={C.muted}>pair hunting is slow</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapChip: React.FC<{ x: number; y: number; letter: string; v: string; start: number; strikeAt: number; end?: number }> = ({ x, y, letter, v, start, strikeAt, end = INF }) => (
  <>
    <Chip x={x} y={y} start={start} end={end} color={RED} soft size={64}><span style={{ opacity: 0.7 }}>{letter}</span> {v}</Chip>
    <Strike x={x - 6} y={y + 44} w={190} start={strikeAt} end={end} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5);
  const bothTwo: [number, number][] = [[10, 60], [12, 50], [15, 40], [20, 30], [24, 25]];
  return (
    <>
      {/* B: 10 */}
      <Card x={60} y={150} w={1800} h={680} start={0} end={L3} />
      <Win from={0} to={L3}>
        <TrapChip x={130} y={190} letter="B" v="10" start={w(0, 'ten')} strikeAt={w(0, 'kept')} />
        {bothTwo.map(([a, b], k) => (
          <LRow key={k} x={560} y={200 + k * 76} a={a} b={b} start={w(0, 'both') + k * 8} />
        ))}
        <LRow x={1180} y={300} a={8} b={75} start={w(1, 'seventy-five', 0, -6)} pulse={w(1, 'seventy-five')} />
        <Label x={1180} y={390} start={w(1, 'eight')} center={false} size={52} color={RED}>partner just 8</Label>
        <EqSplit x={1180} y={500} size={64} parts={[[T`8 \times 75 =`, w(1, 'eight', 0, 4, 1)], [T`600`, w(1, 'six hundred')]]} lastColor={OK} />
      </Win>
      {/* A: 9 */}
      <Card x={60} y={150} w={1800} h={680} start={L3} end={L5} />
      <Win from={L3} to={L5}>
        <TrapChip x={130} y={190} letter="A" v="9" start={w(2, 'nine')} strikeAt={w(2, 'missed')} />
        <NumStrip x={330} y={330} start={w(2, 'both')} greyAt={w(2, 'both')} greenEnds={[w(3, 'sixty-one'), w(3, 'nine')]} />
        <Label x={330} y={440} start={w(2, 'ten')} center={false} size={48} color={C.muted}>ends: 10 and 75</Label>
        <EqSplit x={330} y={540} size={60} parts={[[T`610 =`, w(3, 'six hundred', 0, 0, 0)], [T`61 \times 10`, w(3, 'sixty-one')]]} />
        <EqSplit x={330} y={650} size={60} parts={[[T`675 =`, w(3, 'six hundred', 0, 0, 1)], [T`9 \times 75`, w(3, 'nine')]]} />
      </Win>
      {/* D: 12 */}
      <Card x={60} y={150} w={1800} h={680} start={L5} end={L6} />
      <Win from={L5} to={L6}>
        <TrapChip x={130} y={190} letter="D" v="12" start={w(4, 'twelve')} strikeAt={w(4, 'counted')} />
        <NumStrip x={330} y={330} start={L5 + 4} />
        <Chip x={1050} y={470} start={w(4, 'one hundred')} color={RED} soft size={56}>100</Chip>
        <Chip x={1230} y={470} start={w(4, 'divides')} color={RED} soft size={56}>divides 600</Chip>
        <Chip x={1050} y={580} start={w(4, 'three')} color={RED} size={56}>3 digits ✗</Chip>
      </Win>
      {/* E: 13 */}
      <Card x={60} y={150} w={1800} h={680} start={L6} />
      <Win from={L6} to={INF}>
        <TrapChip x={130} y={190} letter="E" v="13" start={w(5, 'thirteen')} strikeAt={w(5, 'counted')} />
        <NumStrip x={330} y={330} start={L6 + 4} />
        <Chip x={430} y={500} start={w(5, 'one hundred')} color={RED} soft size={56}>100 ✗</Chip>
        <Chip x={430} y={620} start={w(5, 'eight', 0, 0, 0)} color={RED} soft size={56}>8 ✗</Chip>
        <Label x={720} y={632} start={w(5, 'one digit')} center={false} size={56} color={RED}>one digit</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Tiles cx={960} y={250} front="4" two={undefined} />
      <div style={{ position: 'absolute', left: 60, top: 470, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, wf(scene, 0, 'write'), 8) }}>
        Write the digit 4 in front of a two-digit number <V>N</V>. For how many two-digit <V>N</V> is the new number a multiple of <V>N</V>?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 260, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      Write the digit 4 in front of a two-digit number <V>N</V>. For how many two-digit <V>N</V> is the new number a multiple of <V>N</V>?
    </div>
    <Tiles cx={680} y={620} scale={0.7} front="4" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 4);
  const vp: [number, number][] = [[5, 80], [8, 50], [10, 40], [16, 25], [20, 20]];
  const st = [w(1, 'five times'), w(1, 'eight times'), w(1, 'ten times'), w(1, 'sixteen times'), w(1, 'twenty times')];
  const r4: Record<number, number> = { 80: w(3, 'eighty'), 50: w(3, 'fifty'), 10: w(3, 'ten'), 40: w(3, 'forty'), 16: w(3, 'sixteen'), 25: w(3, 'twenty-five'), 20: w(3, 'twenty') };
  return (
    <>
      <Piles y={150} h={120} size={84} left="400" leftAt={w(0, 'four hundred')} right={[['N', w(0, 'n')]]} />
      <Tick x={1360 + PW / 2 - 10} y={160} start={w(0, 'divide')} size={72} />
      {vp.map(([a, b], k) => (
        <LRow key={k} x={260} y={330 + k * 78} a={a} b={b} start={st[k]}
          ringA={r4[a] ?? INF} ringB={k === 4 ? INF : r4[b] ?? INF}
          hlA={k === 4 ? w(2, 'twenty') : INF} hlB={k === 0 ? w(2, 'eighty') : INF} />
      ))}
      <Win from={w(2, 'eighty')} to={at(scene, 3)}>
        <Label x={760} y={330} start={w(2, 'eighty')} center={false} size={48} color={AMB}>← don't forget 80</Label>
      </Win>
      <Label x={760} y={330 + 4 * 78 + 4} start={w(2, 'once')} center={false} size={52} color={VIO}>← counts once</Label>
      <Badge x={1500} y={540} value="7" start={end} />
      <Confetti x={1500} y={540} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={170} center size={64} parts={[[T`${NN} \text{ divides } ${NN}`, w(0, 'itself')]]} />
        <EqSplit x={960} y={280} center size={64} parts={[[T`${NN} \text{ divides } 600 + ${NN}`, w(0, 'divides', 0, 0, 1)]]} />
        <EqSplit x={960} y={390} center size={64} parts={[[T`\text{exactly when } ${NN} \text{ divides } 600`, w(0, 'exactly')]]} lastColor={GRN} />
        <Piles y={530} h={130} size={80} left="600" leftAt={w(0, 'six hundred', 0, 0, 0)} right={[['N', w(0, 'n', 0, 0, 1)]]} cxL={620} cxR={1300} />
      </Win>
      <Label x={960} y={190} start={w(1, 'count')} end={L3 + 400} size={64} weight={900} color={GRN}>count divisors in the range</Label>
      <Label x={960} y={290} start={w(1, 'check')} end={L3 + 400} size={64} weight={900} color={VIO}>check both ends</Label>
      <NumStrip x={380} y={430} start={w(1, 'count')} end={L3 + 400} greyAt={INF} greenEnds={[w(1, 'both'), w(1, 'both', 0, 6)]} />
      <SignOff start={at(scene, 2, 0.1)} text="Pick a digit, see what still divides!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-pairs': SolPairs,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the [6][N] tiles with a "÷ N ?" chip. No 600, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which N', <span key="u" style={{ color: RED }}>Survive?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ ...tileStyle('g'), width: 150, height: 210, fontSize: 140 }}>6</div>
        <div style={{ ...tileStyle('v'), width: 300, height: 210, fontSize: 140 }}>N</div>
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)' }}>÷ N ?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
